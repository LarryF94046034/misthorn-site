// Bot brain: laning, trading, objectives, retreating. Writes only to u.in and calls sim.cast like a player would.
import { KITS } from './kits.js';
import { SLOT, HEROES, MANA } from './data.js';
import { botRide, botSkill, botBoard } from './rides.js';
import { hornPlan, hornThink } from './hornai.js';
import { TALK } from './talk.js';
const {MEND,FLASH}=SLOT;
const hyp=(x,z)=>Math.sqrt(x*x+z*z);
const POW=u=>(u.hp*(1+u.shield/u.maxhp)+(u.ride?.hp||0))*(u.atk+30)*(1+.05*u.lvl);
export function go(S,u,x,z,stop=.6){const a=u.ai,d=hyp(x-u.x,z-u.z);if(d<stop){u.in.x=u.in.z=0;return true}
  if(S.clear(u.x,u.z,x,z)){a.path=null;u.in.x=(x-u.x)/d;u.in.z=(z-u.z)/d;return false}
  // far targets are re-planned rarely: the ground does not change and a small shift of the goal hardly bends a long path
  const far=d>35;if(!a.path||S.t>a.rt||hyp(a.px-x,a.pz-z)>(far?9:2.5)){a.path=S.route(u.x,u.z,x,z);a.px=x;a.pz=z;a.rt=S.t+(far?6:1.6)+S.rnd()*.4}
  while(a.path.length>1&&hyp(a.path[0][0]-u.x,a.path[0][1]-u.z)<.9)a.path.shift();const p=a.path[0],l=hyp(p[0]-u.x,p[1]-u.z)||1;u.in.x=(p[0]-u.x)/l;u.in.z=(p[1]-u.z)/l;if(l<.5&&a.path.length<=1)a.path=null;return false}
/** Follows a call of a player for a few seconds; false: something nearer matters more. */
function heed(S,u,C,near,hp,dive){const d=hyp(C.x-u.x,C.z-u.z),T=u.team;
  if(C.k==='back'){if(d>24||!near.length)return false;const w=S.solid.filter(e=>e.kind==='tower'&&e.team===T&&!e.dead).sort((p,q)=>hyp(p.x-u.x,p.z-u.z)-hyp(q.x-u.x,q.z-u.z))[0],[bx,bz]=S.map.spawns[T],x=w?w.x:bx,z=w?w.z:bz,l=hyp(bx-x,bz-z)||1;go(S,u,x+(bx-x)/l*Math.min(2.5,l),z+(bz-z)/l*Math.min(2.5,l),1.5);return true}
  if(d<4||d>TALK.far||hp<.45||near.length||dive(C.x,C.z)&&!dive(u.x,u.z)&&d<14)return false;go(S,u,C.x,C.z,3);return true}
export function think(S,u){const a=u.ai,D=S.skill[u.team],I=u.in;if(S.t<a.next)return;a.next=S.t+[.34,.22,.13][D]+S.rnd()*.08;I.atk=false;
  if(u.recall>0){if(S.t-u.lastHit>1){I.x=I.z=0;return}}
  if(u.blow>0){I.x=I.z=0;return}
  if(u.grip){go(S,u,...S.map.spawns[u.team],3);return} // drags its catch towards its own side
  // dazzled, or hanging from a kite: nothing to aim at, so it makes for its own side
  if(u.blind>.2||u.fly){I.recall=false;go(S,u,...S.map.spawns[u.team],3);return}
  const home=S.mode.recall; // without a way home nobody walks back to the spawn to rest
  const T=u.team,hp=u.hp/u.maxhp,[bx,bz]=S.map.spawns[T],[fx,fz]=S.fwd[T]; // f: towards the enemy base
  const vis=S.heroes.filter(h=>h.team!==T&&!h.dead&&S.visible(h,T)),near=vis.filter(h=>hyp(h.x-u.x,h.z-u.z)<12),al=S.heroes.filter(h=>h.team===T&&!h.dead&&!h.held&&hyp(h.x-u.x,h.z-u.z)<12);
  const eT=S.units.filter(e=>(e.kind==='tower'||e.kind==='core')&&e.team!==T&&!e.dead),dive=(x,z)=>eT.find(t=>hyp(t.x-x,t.z-z)<t.range+1&&(t.kind!=='core'||!S.guarded(t)));
  const safe=t=>S.units.some(m=>m.kind==='minion'&&m.team===T&&!m.dead&&hyp(m.x-t.x,m.z-t.z)<t.range)&&t.tgt!==u;
  // dodge telegraphs
  for(const z of S.zones){const bad=z.team!==T&&z.k==='warn'||(z.u&&z.u.team!==T&&!z.veiled&&z.k!=='panda_shoot');if(!bad)continue;const dx=u.x-z.x,dz=u.z-z.z,d=hyp(dx,dz);if(d<z.r+.5&&(z.dodge?.[u.id]??((z.dodge||={})[u.id]=S.rnd()<[.25,.6,.88][D]))){const l=d||1;let nx=dx/l,nz=dz/l;if(d<.2){nx=-fx;nz=-fz}if(S.sd(u.x+nx*2,u.z+nz*2)>-.4){[nx,nz]=[-nz,nx]}I.x=nx;I.z=nz;if(u.spell==='dash'&&d<z.r*.5&&S.ready(u,2)&&S.rnd()<.3*D)S.cast(u,2,u.x+nx*5,u.z+nz*5);return}}
  const eP=near.reduce((s,h)=>s+POW(h),0),aP=al.reduce((s,h)=>s+POW(h),0),tw=dive(u.x,u.z),threat=near.length&&eP>aP*1.35;
  // survival spells
  if(hp<.42&&near.length&&S.t-u.lastHit<1.5&&S.rnd()<[.3,.7,1][D]){if(u.spell!=='dash')S.cast(u,2,u.x,u.z);else if(hp<.28)S.cast(u,2,u.x-fx*5,u.z-fz*5)}
  if(hp<.5&&S.t-u.lastHit<2.5&&near.length&&S.rnd()<[.25,.6,1][D])S.cast(u,MEND,u.x,u.z);
  if(hp<.24&&near.length&&S.t-u.lastHit<1&&S.ready(u,FLASH)&&S.rnd()<[.1,.45,.9][D]){const c=near[0],l=hyp(u.x-c.x,u.z-c.z)||1;S.cast(u,FLASH,u.x+(u.x-c.x)/l*4-fx*2,u.z+(u.z-c.z)/l*4-fz*2)}
  KITS[u.hero].care?.(S,u,al,near);
  // helpless inside a water prison: walk out of reach until it bursts
  if(u.mute>.25&&near.length&&!S.horn){const w=S.solid.find(e=>e.kind==='tower'&&e.team===T&&!e.dead)||{x:bx,z:bz};go(S,u,w.x-fx*4,w.z-fz*4,1.5);return}
  a.goal=null;if(botSkill(S,u,near,D))return;if(hp<.3&&near.length&&KITS[u.hero].flee?.(S,u,near))return;
  // retreat / recall
  if(!home&&!S.horn){if(hp<.27||a.st==='back'&&hp<.5){a.st='back';const p=S.packs.filter(p=>p.on&&S.half(T,p.x,p.z)<4&&!dive(p.x,p.z)).sort((p,q)=>hyp(p.x-u.x,p.z-u.z)-hyp(q.x-u.x,q.z-u.z))[0];
      if(p&&!near.some(h=>hyp(h.x-p.x,h.z-p.z)<6)){go(S,u,p.x,p.z,.3);return}if(near.length){const c=near.find(h=>hyp(h.x-u.x,h.z-u.z)<u.range+h.r&&h.hp/h.maxhp<hp);if(c){fight(S,u,c,near,al,D);return}
        const w=S.solid.find(e=>e.kind==='tower'&&e.team===T&&!e.dead)||{x:bx,z:bz};go(S,u,w.x-fx*4,w.z-fz*4,1.5);return}}else a.st='lane'}
  else if(hp<.27||(a.st==='back'&&(hp<.86||u.mp<u.maxmp*.8))||home&&!near.length&&u.mp<u.maxmp*MANA.low){a.st='back';const db=hyp(u.x-bx,u.z-bz);if(!near.length&&db>14&&S.t-u.lastHit>2.5&&!tw&&home){I.x=I.z=0;I.recall=true;return}
    if(S.orb.on&&!near.length&&hyp(u.x-S.orb.x,u.z-S.orb.z)<16){go(S,u,S.orb.x,S.orb.z);return}
    if(near.length&&hp<.27){const c=near.find(h=>hyp(h.x-u.x,h.z-u.z)<u.range+h.r&&h.hp/h.maxhp<hp*.7);if(c){fight(S,u,c,near,al,D);return}}go(S,u,bx,bz,2);return}
  else if(a.st==='back')a.st='lane';
  const C=S.call[T];if(C&&S.t<C.until&&!S.horn&&heed(S,u,C,near,hp,dive))return;
  if(S.horn){hornThink(S,u,{near,al,eP,aP,D,hp});return}
  if(tw&&tw.tgt===u&&!(near[0]&&near[0].hp<u.atk*1.6)){go(S,u,bx,bz,2);I.atk=true;return}
  if(threat&&hp<.75){let ft={x:bx,z:bz},fd=1e9;for(const e of S.solid)if(e.kind==='tower'&&e.team===T&&!e.dead){const d=hyp(e.x-u.x,e.z-u.z)+Math.max(0,S.half(T,e.x-u.x,e.z-u.z))*2;if(d<fd){fd=d;ft=e}}const hd=hyp(bx-ft.x,bz-ft.z)||1;go(S,u,ft.x+(bx-ft.x)/hd*2.8,ft.z+(bz-ft.z)/hd*2.8,1.5);const c=S.pick(u,u.range);if(c&&u.cd<=0&&u.ranged){u.tgt=c;I.atk=true}return}
  // fight
  if(near.length){const c=near.map(h=>({h,s:hyp(h.x-u.x,h.z-u.z)+h.hp/h.maxhp*7-(KITS[u.hero].dives&&h.arm<32?3:0)})).sort((p,q)=>p.s-q.s)[0].h,t=dive(c.x,c.z);
    if((!t||(safe(t)&&aP>eP)||c.hp<u.atk*2.2&&hp>.5)&&(aP*[.85,1.05,1.15][D]>eP||c.hp/c.maxhp<.3)){fight(S,u,c,near,al,D);return}
    if(u.ranged&&hyp(c.x-u.x,c.z-u.z)<u.range+c.r&&!t){u.tgt=c;I.atk=true;kite(S,u,c,near);poke(S,u,c,D);return}}
  if(S.mode.rides&&botBoard(S,u,near))return;
  // a vehicle standing nearby is worth a short walk
  if(S.rides.length&&!near.length&&hp>.5){const r=botRide(S,u);if(r&&!dive(r.x,r.z)){a.goal=r.id;go(S,u,r.x,r.z,.2);return}}
  // objectives
  const B=S.boss.u,mates=S.heroes.filter(h=>h.team===T&&!h.dead).length,foesUp=S.heroes.filter(h=>h.team!==T&&!h.dead).length;
  if(B&&!B.dead&&mates>=2&&(mates>foesUp||S.t>180)&&(hyp(B.x-u.x,B.z-u.z)<(S.plans[T].group?90:35))&&(B.tgt?.team===T||(S.t/9|0)%5===T*2||mates-foesUp>=2)&&hp>.6&&u.lvl>=4){const d=hyp(B.x-u.x,B.z-u.z);if(d<u.range+B.r){u.tgt=B;I.atk=true;I.x=I.z=0;skillAt(S,u,B,.5)}else go(S,u,B.x-fx*2,B.z-fz*2,.5);return}
  const jg=S.plans[T].jungler===u,lane=Math.min(u.lane??1,S.lanes.length-1);if(jg||a.camp||(u.slot===2&&S.size<5)){let c=a.camp;if(!c||!c.live.length){a.camp=null;c=null;if((a.cl||0)<S.t){a.cl=S.t+5;const f=S.camps.filter(k=>k.live.length&&S.half(T,k.x,k.z)<4&&(!k.gift||u.lvl>1)).sort((p,q)=>hyp(p.x-u.x,p.z-u.z)-(p.gift?30:0)-hyp(q.x-u.x,q.z-u.z)+(q.gift?30:0))[0];if(f&&hp>.55&&hyp(f.x-u.x,f.z-u.z)<(jg?120:28)&&!S.solid.some(e=>e.kind==='tower'&&e.team===T&&!e.dead&&S.t-e.lastHit<3&&hyp(e.x-u.x,e.z-u.z)<60))c=a.camp=f}}
    if(c){const m=c.live[0];if(hyp(m.x-u.x,m.z-u.z)<u.range+m.r){u.tgt=m;I.atk=true;I.x=I.z=0;skillAt(S,u,m,.3)}else go(S,u,m.x,m.z,.3);return}}
  if(S.orb.on&&hp<.7&&hyp(u.x-S.orb.x,u.z-S.orb.z)<22){go(S,u,S.orb.x,S.orb.z);return}
  // lane: stay with front minions, last hit, siege
  const e=S.pick(u,u.range+2.5,false),blk=e&&dive(e.x,e.z);if(e&&(e.kind==='minion'||e.kind==='turret'||e.kind==='hero'||((e.kind==='tower'||e.kind==='core')&&safe(e)))&&!(e.kind==='minion'&&blk&&!safe(blk))){u.tgt=e;if(hyp(e.x-u.x,e.z-u.z)<=u.range+e.r){I.atk=true;I.x=I.z=0;if(e.kind==='minion'&&u.lvl>1&&!KITS[u.hero].support){const n=S.foes(u,e.x,e.z,2.6).length;if(n>=3&&S.rnd()<.35)skillAt(S,u,e,0)}if(u.ranged&&near[0])kite(S,u,near[0],near)}else go(S,u,e.x,e.z,.2);return}
  // walk to the front of the lane: just behind the leading minions, or at the most forward tower still standing
  const L=S.lanes[lane],end=L.length-1,F=S.front(T,lane),base=S.post(T,lane),k0=Math.max(0,F>=base-1?F-(u.ranged?1:0):base+1),k=T?end-Math.min(end,k0):Math.min(end,k0),p=L[k],n=L[Math.min(end,k+1)],m=L[Math.max(0,k-1)],l=hyp(n[0]-m[0],n[1]-m[1])||1,o=(u.slot%3-1)*1.9;
  let tx=p[0]-(n[1]-m[1])/l*o,tz=p[1]+(n[0]-m[0])/l*o;
  const tt=dive(tx,tz);if(tt&&!safe(tt)){const d=hyp(bx-tt.x,bz-tt.z)||1,q=S.lanes[lane][Math.max(0,Math.min(end,k+(T?1:-1)*4))];tx=q[0];tz=q[1];if(dive(tx,tz)){tx=tt.x+(bx-tt.x)/d*(tt.range+2.2);tz=tt.z+(bz-tt.z)/d*(tt.range+2.2)}}go(S,u,tx,tz,.9)}
// Team plan, renewed every few seconds: who holds which lane, and when to stop laning and push together.
const ROLE={3:[1,0,2],5:[1,0,2,2,1]}; // starting lane by slot (0 top, 1 middle, 2 bottom); with five, slot 4 roams the jungle
export { lead };
export function plan(S,T){if(S.horn){hornPlan(S,T);return}const P=S.plans[T];P.at=S.t+5+S.rnd();const H=S.heroes.filter(h=>h.team===T),n=S.lanes.length,bots=H.filter(h=>!h.human),me=H.find(h=>h.human);
  const near=u=>{let b=0,bd=1e9;for(let l=0;l<n;l++)for(let i=0;i<S.lanes[l].length;i+=3){const p=S.lanes[l][i],d=hyp(p[0]-u.x,p[1]-u.z);if(d<bd){bd=d;b=l}}return b};
  const lost=S.towersLost[0]+S.towersLost[1];P.jungler=S.size>=5&&S.camps.length?bots.find(h=>h.slot===4)||null:null;
  P.group=S.t>270||lost>=3;
  if(!P.group){ // laning: keep the default lanes, but swap when the player walks into someone's lane
    const def=ROLE[S.size]||ROLE[5];for(const h of H)h.lane=Math.min(n-1,def[h.slot%def.length]??1);
    if(me&&!me.dead&&S.half(T,me.x-S.map.cores[T][0],me.z-S.map.cores[T][1])>25){const l=near(me),d=me.lane;if(l!==d){me.lane=l;const o=bots.find(h=>h.lane===l&&h!==P.jungler);if(o)o.lane=d}}return}
  // grouping: push where the enemy has least left and our minions stand furthest, and send someone to the lane in most danger
  let best=0,bs=-1e9,bad=-1,bv=.34;for(let l=0;l<n;l++){const len=S.lanes[l].length,f=S.front(T,l)/len,e=S.front(1-T,l)/len,s=(3-S.alive(1-T,l))*1.0+f*1.3+(P.main===l?.5:0)+(me&&!me.dead&&near(me)===l?.6:0);if(s>bs){bs=s;best=l}const v=1-e-.08*S.alive(T,l);if(v<bv){bv=v;bad=l}}
  P.main=best;if(bad===best)bad=-1;for(const h of H)h.lane=best;
  if(bad>=0){const L=S.lanes[bad],i=T?S.front(1-T,bad):L.length-1-S.front(1-T,bad),p=L[Math.max(0,Math.min(L.length-1,i))],D=bots.filter(h=>!h.dead).sort((a,b)=>hyp(a.x-p[0],a.z-p[1])-hyp(b.x-p[0],b.z-p[1]));for(const h of D.slice(0,S.size>=5?2:1))h.lane=bad}
  if(P.jungler&&S.t>420)P.jungler=null}
export function kite(S,u,c){const d=hyp(c.x-u.x,c.z-u.z),want=u.ranged?Math.min(u.range*.88,7):1.4,cr=(c.range>4?.9:1.05)*want;const I=u.in;if(d<cr-1.0&&u.cd>.12){const l=d||1;let nx=(u.x-c.x)/l,nz=(u.z-c.z)/l;if(S.sd(u.x+nx*1.6,u.z+nz*1.6)>-.5){const s=((u.id+(S.t/2|0))%2)*2-1;[nx,nz]=[-nz*s,nx*s]}I.x=nx;I.z=nz}else if(d>u.range+c.r-.3)go(S,u,c.x,c.z,.2);else{const s=((u.id*3+(S.t*.8|0))%2)*2-1,k=S.skill[u.team]*.32;I.x=-(c.z-u.z)/d*s*k;I.z=(c.x-u.x)/d*s*k}}
function lead(S,u,c,sp,del,D){const k=[.0,.55,.95][D],t=del+hyp(c.x-u.x,c.z-u.z)/sp,e=[1.6,.75,.25][D];return[c.x+c.vx*t*k+(S.rnd()-.5)*e*2,c.z+c.vz*t*k+(S.rnd()-.5)*e*2]}
export function poke(S,u,c,D){if(S.rnd()>[.12,.35,.6][D]||u.lvl<2||u.hero==='rabbit'||!u.ranged||KITS[u.hero].spot||KITS[u.hero].noPoke||u.mp<u.maxmp*MANA.spare||S.info(u,0).aim==='self')return;if(hyp(c.x-u.x,c.z-u.z)<S.info(u,0).range-.5)S.cast(u,0,...lead(S,u,c,...(KITS[u.hero].poke||[20,.3]),D))}
export function skillAt(S,u,m,p){const K=KITS[u.hero];if(K.support||u.mp<u.maxmp*MANA.spare||S.rnd()<p)return;if(hyp(m.x-u.x,m.z-u.z)<Math.max(3,S.info(u,0).range))S.cast(u,0,...(K.spot?.(u,m)||[m.x,m.z]))}
export function fight(S,u,c,near,al,D){const d=hyp(c.x-u.x,c.z-u.z),I=u.in;u.tgt=c;I.atk=true;kite(S,u,c);if(u.act>0||S.rnd()>[.35,.75,1][D])return;const ch=c.hp/c.maxhp;
  if(ch<.18&&d>u.range+c.r+.4&&d<u.range+4.2&&u.hp/u.maxhp>.45&&S.ready(u,FLASH)&&S.rnd()<[0,.2,.6][D])S.cast(u,FLASH,c.x,c.z);
  if(!KITS[u.hero].ai(S,u,c,near,al,D)&&u.spell==='dash'&&S.ready(u,2)&&!u.ranged&&d>4&&d<8&&ch<.4)S.cast(u,2,c.x,c.z)}
