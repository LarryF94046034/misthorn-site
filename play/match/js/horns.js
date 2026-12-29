// Rules of 霧角爭奪 (three teams of three): horns appear in turn, are carried to the own camp, can be stolen there, and three of them call the fog that has to be survived to win.
// Part of the deterministic simulation: no DOM, no graphics, no Math.random. Numbers: MODES.horn.horn in modes.js.
const hyp=(x,z)=>Math.sqrt(x*x+z*z);
export const WAIT=0,GROUND=1,CARRIED=2,HOME=3; // where a horn is: not there yet, lying on the ground, with a hero, in a camp
const DROP=1.4; // seconds in which somebody who has put a horn down cannot pick one up
/** One horn: i number, st state, x, z, at: when it appears or returns, by: who carries it, team: whose camp it is in, spot: its place on the map. */
export function initHorns(S){const C=S.mode.horn,sp=S.map.horns,order=[...sp.keys()].slice(1);for(let i=order.length-1;i>0;i--){const j=S.rnd()*(i+1)|0;[order[i],order[j]]=[order[j],order[i]]}
  // the first and the last one appear in the middle, the others at the outer places in random order
  const places=Array.from({length:C.count},(_,i)=>i===0||i===C.count-1?0:order[(i-1)%order.length]);
  S.horn={C,list:places.map((s,i)=>({i,st:WAIT,x:sp[s][0],z:sp[s][1],at:C.first+i*C.every,by:null,team:-1,spot:s})),fog:null,made:S.teams.map(()=>0),
    altars:S.map.altars.map(([x,z],t)=>S.add({kind:'core',altar:true,team:t,x,z,r:1.5,hp:C.altar.hp,arm:C.altar.arm,atk:0,range:0,as:1})),
    /** Horns in the camp of a team. */
    at(t){let n=0;for(const h of this.list)if(h.st===HOME&&h.team===t)n++;return n},
    /** Whether a hero stands in the camp of a team. */
    in(u,t){const a=this.altars[t];return hyp(u.x-a.x,u.z-a.z)<C.zone},
    can(u){return!u.dead&&!u.horn&&!this.fog&&this.in(u,u.team)&&this.at(u.team)>=C.need},
    use(u){if(u.dead)return false;if(u.horn){dropHorn(S,u);return true}if(!this.can(u)||u.blow>0||u.stun>0)return false;u.blow=C.blow;u.blowAt=S.t;S.emit('blow',{id:u.id,x:u.x,z:u.z,d:C.blow});return true}}}
/** The carrier loses the horn: beaten, or put down on purpose. */
export function dropHorn(S,u){const h=u.horn;if(!h)return;u.horn=null;u.hornT=S.t+DROP;Object.assign(h,{st:GROUND,by:null,x:u.x,z:u.z,at:S.t+S.horn.C.back});S.emit('horndrop',{id:u.id,i:h.i,x:h.x,z:h.z})}
function take(S,u,h){Object.assign(h,{st:CARRIED,by:u,team:-1});u.horn=h;u.hide=0;u.recall=0;u.steal=0;u.blow=0}
const quietSince=(u,t)=>u.lastHit<t&&u.stun<=0;
export function stepHorns(S){if(S.over)return;const H=S.horn,C=H.C,t=S.t,dt=1/30;
  for(const h of H.list){
    if(h.st===WAIT){if(t>=h.at){h.st=GROUND;h.at=Infinity;S.emit('hornup',{i:h.i,x:h.x,z:h.z})}continue}
    if(h.st===GROUND){if(t>=h.at){const [x,z]=S.map.horns[h.spot];S.emit('hornback',{i:h.i,x,z,x0:h.x,z0:h.z});h.x=x;h.z=z;h.at=Infinity}
      // whoever is closest gets it, so that no team has an advantage from its place in the list
      let b=null,bd=C.touch;for(const u of S.heroes){if(u.dead||u.horn||u.hornT>t)continue;const d=hyp(u.x-h.x,u.z-h.z)-u.r;if(d<bd){bd=d;b=u}}
      if(b){take(S,b,h);S.emit('horntake',{id:b.id,i:h.i,x:h.x,z:h.z})}continue}
    if(h.st===CARRIED){const u=h.by;h.x=u.x;h.z=u.z;if(H.in(u,u.team)&&!(H.fog?.team===u.team)){u.horn=null;Object.assign(h,{st:HOME,by:null,team:u.team});H.made[u.team]++;u.brought=(u.brought||0)+1;for(const a of S.heroes)if(a.team===u.team)S.earn(a,C.pay.home,a===u?u:null);S.emit('hornhome',{id:u.id,i:h.i,team:u.team,n:H.at(u.team),x:u.x,z:u.z})}}}
  for(const u of S.heroes){if(u.dead){u.steal=u.blow=0;continue}
    if(u.blow>0){if(u.mx||u.mz||u.in.x||u.in.z||!quietSince(u,u.blowAt)||u.act>0||!H.can(u)){u.blow=0;S.emit('blowstop',{id:u.id})}else if((u.blow-=dt)<=0){u.blow=0;startFog(S,u)}continue}
    let from=-1;if(!u.horn&&!H.fog)for(const T of S.teams)if(T!==u.team&&H.in(u,T)&&H.at(T))from=T;
    if(from<0||u.stun>0||t-u.lastHit<.35){u.steal=0;continue}
    if((u.steal=(u.steal||0)+dt)>=C.steal){const h=H.list.find(h=>h.st===HOME&&h.team===from);take(S,u,h);S.earn(u,C.pay.steal,u);u.stolen=(u.stolen||0)+1;S.emit('hornsteal',{id:u.id,i:h.i,team:from,x:u.x,z:u.z})}}
  if(H.fog){if(t>=H.fog.until)win(S,H.fog.team,'fog')}else if(t>=C.limit)win(S,ranking(S)[0],'time')}
function startFog(S,u){const H=S.horn,C=H.C,a=H.altars[u.team];a.maxhp=a.hp=C.altar.hp+C.altar.hpT*S.t;a.dmgBy={};H.fog={team:u.team,by:u.id,from:S.t,until:S.t+C.fog};S.emit('fog',{id:u.id,team:u.team,x:a.x,z:a.z,d:C.fog})}
/** The altar of the team that blew has been brought down: its horns fly back to different places and everything begins again. */
export function breakFog(S,a,by){const H=S.horn,C=H.C;a.hp=a.maxhp;if(!H.fog)return;H.fog=null;const free=[...S.map.horns.keys()];for(let i=free.length-1;i>0;i--){const j=S.rnd()*(i+1)|0;[free[i],free[j]]=[free[j],free[i]]}let k=0;
  for(const h of H.list)if(h.st===HOME&&h.team===a.team){const s=free[k++%free.length],[x,z]=S.map.horns[s];Object.assign(h,{st:WAIT,team:-1,spot:s,x,z,at:S.t+2+k*.6});S.emit('hornfly',{i:h.i,x0:a.x,z0:a.z,x,z,d:2+k*.6})}
  const T=by?.team;if(S.teams.includes(T))for(const h of S.heroes)if(h.team===T)S.earn(h,C.pay.stop,h===by?h:null);S.emit('fogbreak',{team:a.team,by:by?.id,to:T,x:a.x,z:a.z})}
function win(S,team,why){S.over={win:team,t:S.t,why,rank:why==='fog'?[team,...ranking(S).filter(t=>t!==team)]:ranking(S)};S.emit('over',{win:team})}
/** Teams from best to worst: horns in the camp, horns brought home in the whole match, defeats dealt out, damage. The last one is never equal in practice. */
export function ranking(S){const H=S.horn,v=S.teams.map(t=>[H.at(t),H.made[t],S.score[t],S.heroes.reduce((n,h)=>n+(h.team===t?h.dealt:0),0)]);return[...S.teams].sort((a,b)=>{for(let i=0;i<4;i++)if(v[a][i]!==v[b][i])return v[b][i]-v[a][i];return a-b})}
/** In the fog only the team that blew sees clearly; for everybody else a hero is hidden unless one of them is close to it. */
export function veiled(S,u,team){const F=S.horn.fog;if(!F||F.team===team)return false;const r=S.horn.C.sight;for(const h of S.heroes)if(h.team===team&&!h.dead&&hyp(h.x-u.x,h.z-u.z)<r)return false;return true}
