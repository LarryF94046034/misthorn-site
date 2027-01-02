// Deterministic fixed-step MOBA simulation. No DOM, no three.js: runs in the browser or in Node.
import { fend } from './flock.js';
import { dsin, dcos, datan2 } from './dmath.js';
import { HEROES, SPELLS, COMMON, SLOT, SLOTS, TICK, AI_SPELL, SOLO, TOWERS, CORE, LANDMARKS, NEUTRAL, SIGHT, UNLOCK, WOUND, BLESS, MONS, MANA, manaCost } from './data.js';
import { think, plan, lead } from './ai.js';
import { KITS } from './kits.js';
import { ITEMS, FX, GOLD, BAG, ROUTE, DUTY, price, nextBuy, sumStats, canUse, tuned, pageOf, clash, hunter, counter } from './items.js';
import { CTX, freed, EVO_AT, MAGIC, magicShare, stageAt, evolved } from './skilltags.js';
import { RIDES, initRides, muster, stepRides, reroll, absorb, rideCast, buyLicense, buyRig, leave, autoLicense, rideReady, board, rideCtx, rideSkill, weave, leap, stretch, gunfire, brake, halt, PARKED } from './rides.js';
import { modeOf } from './modes.js';
import { ballots, stepVotes } from './vote.js';
import { bounce } from './bounce.js';
import { stride } from './grove.js';import { keepOut } from './arena.js';import { stepGrips } from './grip.js';
import { rouse } from './nap.js';
import { stepFlight, touchDown } from './flight.js';
import { initHorns, stepHorns, dropHorn, breakFog, veiled } from './horns.js';
import { BLOW } from './blow.js';
import { itemHit, itemStrike, itemBlow, itemLeap, itemHeld, itemSecond, rescue, itemKill } from './itemfx.js';
const SWING=.2; // share of 魔能 that goes into the basic attack of a hero with magic attacks
const HOME=.45; // speed bonus when leaving the spawn: the walk to the front is long on this map
const KEY={[SLOT.S1]:'s1',[SLOT.ULT]:'s2',[SLOT.S3]:'s3'}; // table entry of each signature skill slot
/** What a building brings along from its table (data.js). */
const strength=(b,M)=>({hp:b.hp*M.build,atk:b.atk,arm:b.arm,mr:b.mr,as:b.as,range:b.range});
const KIND=[null,u=>u.kind==='tower'||u.kind==='core',u=>u.kind==='hero']; // what a player can tell the basic attack to go for
const hyp=(x,z)=>Math.sqrt(x*x+z*z), clamp=(v,a,b)=>v<a?a:v>b?b:v;
const GIFTS=['blue','red'];
export class Sim{
  constructor(map,walk,{seed=1,picks=[['yak','fox','owl'],['deer','rabbit','badger']],spells=null,player=-1,diff=1,allyDiff=diff,solo=false,boost=null,route=null,evo=EVO_AT,mode='rift',fleet=null,yields=false}={}){ // fleet: which vehicle everybody gets, in the modes that have one; without it the match draws
    const M=this.mode=modeOf(mode),N=M.teams,all=v=>Array(N).fill(v);this.teams=[...Array(N).keys()];this.evo=evo;this.evoN=0;this.votes=ballots(M,yields);this.ctx=null; // ctx: tags of the skill that is taking effect right now, null for everything else
    this.solo=solo?(boost||SOLO[diff]):null;this.skill=this.teams.map(t=>t?diff:allyDiff); // skill: bot level per team
    this.map=map;this.walk=walk;this.t=0;this.s=seed>>>0||1;this.units=[];this.proj=[];this.zones=[];this.marks=[];this.fences=[];this.arenas=[];this.grips=[];this.mir=null;this.q=[];this.ev=[];this.id=1;this.over=null;this.score=all(0);this.towersLost=all(0);this.diff=diff;this.wave=0;this.nextWave=6;this.buff=all(0);this.calm=all(false);this.call=all(null);initRides(this,fleet); // calm: sides whose bots leave the vehicles to the players; call: what a player asked the bots of the side to do, see talk.js
    const c=map.cell;this.gx=Math.floor((map.nx-1)*c)+1;this.gz=Math.floor((map.nz-1)*c)+1;
    for(const [x,z,t] of map.cores)this.add({kind:'core',team:t,x,z,r:3.1,...strength(CORE,M)});
    for(const [x,z,t,lane,tier] of map.towers)this.add({kind:'tower',team:t,x,z,r:1.35,...strength(TOWERS[tier],M),lane,tier});
    this.lanes=map.lanes;this.heroes=[];this.size=Math.max(...picks.map(l=>l.length));this.plans=this.teams.map(()=>({at:0}));
    // fwd: unit vector from a base towards the enemy (with three teams: towards the middle), used for formations and for telling the two halves of the map apart
    this.fwd=this.teams.map(t=>{const a=map.spawns[t],b=N===2?map.spawns[1-t]:[0,0],d=hyp(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/d,(b[1]-a[1])/d]});
    picks.forEach((l,t)=>l.forEach((h,i)=>this.heroes.push(this.hero(h,t,l.length===1?1:i,spells&&t===0&&i===0?spells:AI_SPELL[h]))));this.player=player>=0?this.heroes[player]:null;
    for(const h of this.heroes){h.human=h===this.player;if(h.human&&route?.length)h.route=route;this.recalc(h);while(h.lvl<M.lvl)this.xp(h,this.need(h.lvl))}
    this.camps=[...map.camps.map(([x,z])=>({x,z,at:MONS.camp.first,live:[]})),...(map.buffs||[]).map(([x,z,gift])=>({x,z,gift,at:BLESS.first,live:[]}))];this.boss={at:MONS.boss.first,u:null};this.orb={at:40,on:false,x:map.spring?.[0]??0,z:map.spring?.[1]??0};if(!map.spring)this.boss.at=this.orb.at=Infinity;
    if(this.size>=5&&this.camps.length&&N===2)for(const h of this.heroes)if(h.slot===4&&!h.human)h.route=hunter(h.hero); // this place roams the jungle, see plan() in ai.js
    this.packs=(map.packs||[]).map(([x,z])=>({x,z,at:25,on:false})); // healing herbs beside a lane without a way home
    if(M.horn)initHorns(this);if(M.fleet)muster(this);this.bake();this.ev.length=0;
  }
  rnd(){this.s=(this.s*1664525+1013904223)>>>0;return this.s/4294967296}
  add(o){const u=Object.assign({id:this.id++,dir:o.team===1?-Math.PI/2:Math.PI/2,vx:0,vz:0,shield:0,shT:0,stun:0,root:0,mute:0,blind:0,safe:0,slow:0,slowT:0,haste:0,hasteT:0,immune:0,resist:0,cd:0,act:0,actMove:false,dead:false,ms:0,arm:0,mx:0,mz:0,hide:0,dr:0,pen:0,mpen:0,wound:0,woundT:0,msK:0,brake:0,lastHit:-99,seen:-99,air:0,dmgBy:{},push:null,tgt:null},o);u.mr??=u.arm;u.maxhp=u.hp;this.units.push(u);return u}
  hero(h,t,i,sp){const d=HEROES[h],[x,z]=this.home(t,i);const u=this.add({kind:'hero',hero:h,team:t,slot:i,x,z,dir:datan2(...this.fwd[t]),r:d.r,hp:d.hp,atk:d.atk,arm:d.arm,mr:d.mr,as:d.as,range:d.range,ms:d.ms,lvl:1,mag:MAGIC[h].has('a'),xp:0,cds:Array(SLOTS).fill(0),spell:sp,gold:this.mode.gold,earned:0,bag:[],sold:[],got:[],lic:[],rig:[],gun:false,surf:null,fly:null,held:null,heldT:0,prio:0,ride:null,rideLock:0,off:0,route:ROUTE[h],auto:true,bf:{},it:sumStats([]),k:0,d:0,a:0,cs:0,dealt:0,dealtM:0,healed:0,resp:0,streak:0,ranged:d.range>4,recall:0,in:{x:0,z:0,atk:false},ai:{next:0,st:'lane'}});const B=this.solo&&t===0?(u.solo=true,this.solo):{hp:1,atk:1};u.base={hp:d.hp*B.hp,atk:d.atk*B.atk,arm:d.arm,mr:d.mr,as:d.as,mp:d.mp||0,mpr:d.mpr||0,ap:(B.atk-1)*d.atk*.6};return u}
  // ---------------- stats: level base + equipment + timed buffs, recomputed only when one of them changes
  recalc(u){const b=u.base,I=u.it,F={as:0,ms:0,ls:0,dr:0,atkN:0,armK:0,mrK:0,atkK:0,brake:0,sk:0};for(const k in u.bf)for(const s in F)F[s]+=u.bf[k].st[s]||0;const m=b.hp+I.hp+(I.fx.grow?Math.min(FX.grow.max,(u.hunted||0)*I.fx.grow):0),old=u.maxhp;u.maxhp=m;if(m>old&&!u.dead)u.hp+=m-old;u.hp=Math.min(u.hp,m);
    // 魔能: what the skills of a hero with magic attacks grow with. Buffs of attack raise it as well, so a friend who strengthens the team is worth the same to everybody.
    const pool=b.mp?b.mp+I.mp:0;u.ap=Math.max(0,(I.ap+(I.fx.tide?Math.min(FX.tide.max,pool/FX.tide.per*I.fx.tide):0)+(I.fx.harvest?Math.min(FX.harvest.n,u.k+u.a)*I.fx.harvest:0)+(u.mag?b.ap+F.atkN:0))*(1+(I.fx.amp||0))*(1+F.atkK));
    u.atk=(b.atk+I.atk+(I.fx.brawn?I.hp*I.fx.brawn:0)+F.atkN)*(1+F.atkK)+(u.mag?u.ap*SWING:0);u.arm=(b.arm+I.arm)*(1+F.armK);u.mr=(b.mr+I.mr)*(1+F.mrK);u.as=Math.max(.05,Math.min(2.6,b.as*(1+I.as+F.as)));u.msK=I.ms+F.ms;u.ls=I.ls+F.ls;u.dr=F.dr;u.brake=F.brake;u.pen=I.pen;u.mpen=I.mpen;u.sp=I.sp+F.sk;if(b.mp){const p=pool,was=u.maxmp||0;u.maxmp=p;u.mp=Math.min(p,(u.mp||0)+Math.max(0,p-was));u.mpr=b.mpr+I.mpr}}
  /** Mana of a skill for this hero right now; 0 when it needs none. */
  cost(u,s){return u.maxmp&&KEY[s]?Math.round(manaCost(u.hero,KEY[s],u.lvl)*(1-(u.it.fx.thrift||0))):0}
  /** Gives back a share of the pool. */
  refresh(u,k){if(u.maxmp)u.mp=Math.min(u.maxmp,u.mp+u.maxmp*k)}
  /** Timed stat change (sk: skill damage). Same key refreshes instead of stacking; units without a stat sheet (minions) only take the defence part. */
  buff_(u,k,st,d){if(u.kind!=='hero'){if(st.armK&&!(u.sunT>this.t)){u.sunT=this.t+d;const a=u.arm*-st.armK,m=u.mr*-(st.mrK||0);u.arm-=a;u.mr-=m;this.at(d,()=>{u.arm+=a;u.mr+=m},null)}return}const o=u.bf[k],same=o&&Object.keys(o.st).length===Object.keys(st).length&&Object.keys(st).every(s=>o.st[s]===st[s]);u.bf[k]={st,t:this.t+d};if(!same)this.recalc(u)}
  /** Takes the helpful effects off a hero: timed bonuses, shield, speed and stealth. Whatever weakens it stays. */
  strip(u){let n=0;for(const k in u.bf){const s=u.bf[k].st;if(Object.keys(s).some(x=>x!=='brake'&&s[x]>0)){delete u.bf[k];n++}}if(n)this.recalc(u);if(u.shield>0){u.shield=0;n++}if(u.hasteT>0&&u.haste>0){u.hasteT=0;n++}if(u.hide>this.t){u.hide=0;n++}return n}
  /** Blessings of the two old beasts. They live among the timed buffs without numbers of their own, so they end with them and with death. */
  bless(u,k,d){this.buff_(u,k,{},Math.max(d,this.blessed(u,k)?u.bf[k].t-this.t:0));this.emit('blessing',{id:u.id,k,d})}
  blessed(u,k){return u.bf?.[k]?.t>this.t}
  /** Red blessing on a basic attack. The fire only lasts longer with more hits, it does not burn faster. */
  ember(u,t){const B=BLESS.red;this.cc(t,'slow',B.slowT,B.slow[u.ranged?1:0]);t.emberT=this.t+B.n+.2;if(t.emberBy)return;t.emberBy=u;const life=t.lives||0;
    const go=()=>{const by=t.emberBy;if(t.dead||(t.lives||0)!==life||t.emberT<this.t){t.emberBy=null;return}this.hurt(by,t,B.burn[0]+B.burn[1]*(by.lvl-1),{magic:true,near:true,fx:'burn'});if(t.dead)t.emberBy=null;else this.at(1,go,null)};this.at(1,go,null)}
  mercy(u){return 1+(u.it?.fx.mercy||0)}
  /** Share of any healing that reaches a hero: less while it has grievous wounds. */
  mended(u){return u.woundT>this.t?1-u.wound:1}
  /** Grievous wounds. A weaker one never prolongs a stronger one. */
  wound(t,v){if(t.kind!=='hero'||t.dead)return;const on=t.woundT>this.t;if(on&&v<t.wound)return;t.wound=v;t.woundT=this.t+WOUND.t;if(!on)this.emit('wound',{id:t.id,d:WOUND.t})}
  // ---------------- gold and equipment
  earn(u,a,at){u.gold+=a;u.earned+=a;if(u.human&&at)this.emit('gold',{to:u.id,amt:Math.round(a),x:at.x,z:at.z})}
  /** Tags a skill of this hero takes effect with. */
  tagged(u,c){return u.it?.fx.soar?freed(c):c}
  /** Items for the jungle are of no use on maps without monsters. */
  barred(id){return!this.camps.length&&!!ITEMS[id].hunt}
  next(u){return nextBuy(u.bag,u.route,u.gold,u.sold,this.camps.length?null:id=>this.barred(id))}
  buy(u,id){const it=ITEMS[id];if(!it||!canUse(u.hero,id)||this.barred(id))return false;const p=price(u.bag,id);if(p.cost>u.gold||u.bag.length-p.used.length>=BAG||(it.tier>2&&u.bag.includes(id))||clash(u.bag,id,p.used))return false;u.gold-=p.cost;u.bag=u.bag.filter((_,i)=>!p.used.includes(i));u.bag.push(id);u.sold=u.sold.filter(k=>k!==id);if(pageOf(id)!=='part')u.got.push(id);u.it=sumStats(u.bag);this.recalc(u);this.emit('buy',{id:u.id,item:id});return true}
  sell(u,i){const id=u.bag[i];if(!id)return false;u.gold+=Math.round(ITEMS[id].cost*.6);u.bag.splice(i,1);if(u.route.includes(id))u.sold.push(id);u.it=sumStats(u.bag);this.recalc(u);return true}
  /** Moves an item to another place in the order of purchase; the ones in between make room. The lists are shared (ROUTE), so a new one is made. */
  order(u,id,to){const r=u.route.filter(k=>k!==id);if(r.length===u.route.length||!(to>=0&&to<=r.length))return false;r.splice(to,0,id);u.route=r;u.sold=u.sold.filter(k=>k!==id);return true}
  license(u,k){return this.mode.rides&&!this.mode.fleet&&buyLicense(this,u,k)}
  rig(u,k){return this.mode.rides&&!u.held&&buyRig(this,u,k)}
  /** Horn mode: puts down the horn the hero carries, or blows the horns of the own camp. */
  sound(u){return!!this.horn&&this.horn.use(u)}
  dismount(u){return leave(this,u)}
  /** The button of a skill that lasts while it is held has been released. */
  letgo(u){brake(this,u)}
  /** Gets into the submarine of a team-mate standing close by. */
  /** Whether the bots on the side of `u` go for licences and vehicles. */
  wheels(u,on){if(!this.mode.rides||this.mode.fleet||this.calm[u.team]===!on)return false;this.calm[u.team]=!on;this.emit('wheels',{id:u.id,team:u.team,on:!!on});return true}
  board(u){return this.mode.rides&&board(this,u)}
  /** Pays for another vehicle at the own respawn point. */
  reroll(u){return this.mode.rides&&reroll(this,u)}
  shop(u){if(this.mode.rides&&autoLicense(this,u))return;
    // Bots look at what the other side does every half minute and move defence and healing reduction forward. A player's own order is never touched.
    if(!u.human&&u.hero&&!(u.lookT>this.t)){u.lookT=this.t+30;u.plan||=u.route;const n=this.needs(u.team);u.route=counter(u.plan,u.bag,n)}
    for(let n=0;n<4;n++){const b=this.next(u);if(!b||b.wait||!this.buy(u,b.id))return}}
  /** What the other sides are like: share of magic in their damage, and how much they heal compared with the damage they take. Before anything has happened their skills are the guess. */
  needs(team){let d=0,m=0,h=0,taken=0;for(const e of this.heroes)if(e.team!==team){d+=e.dealt+600;m+=e.dealtM+600*magicShare(e.hero);h+=e.healed}else taken+=e.dealt;return{magic:m/d,heal:h/(taken+1500)}}
  lead(u,c,sp,del,D){return lead(this,u,c,sp,del,D)}
  home(t,i){const [x,z]=this.map.spawns[t],[fx,fz]=this.fwd[t],o=(i-(this.size-1)/2)*2.3,f=2.6-Math.abs(o)*.4;return[x+fx*f-fz*o,z+fz*f+fx*o]}
  half(t,x,z){return x*this.fwd[t][0]+z*this.fwd[t][1]} // <0: own half of the map
  sd(x,z){const m=this.map,u=clamp((x-m.x0)/m.cell,0,m.nx-1.01),v=clamp((z-m.z0)/m.cell,0,m.nz-1.01),i=u|0,j=v|0,a=u-i,b=v-j,k=j*m.nx+i,w=this.walk;return((w[k]*(1-a)+w[k+1]*a)*(1-b)+(w[k+m.nx]*(1-a)+w[k+m.nx+1]*a)*b)/16}
  bake(){this.solid=[...this.units.filter(u=>u.kind==='tower'||u.kind==='core'),...LANDMARKS.map(l=>{const p=this.map.plots.find(p=>p[0]===l.plot);return{x:p[1],z:p[2],r:l.r}})];const X=this.gx,Z=this.gz,m=this.map;this.nav=new Uint8Array(X*Z);for(let j=0;j<Z;j++)for(let i=0;i<X;i++)this.nav[j*X+i]=this.sd(m.x0+i,m.z0+j)<-.75?1:0;for(const s of this.solid)this.stamp(s,0);
    // scratch buffers for the path search, reused so that routing never allocates; `mark` says which search a cell belongs to
    this.gs=new Float32Array(X*Z);this.fr=new Int32Array(X*Z);this.mark=new Uint32Array(X*Z);this.srch=0}
  stamp(s,v){const X=this.gx,m=this.map,R=s.r+.75;for(let j=Math.ceil(s.z-R-m.z0);j<=s.z+R-m.z0;j++)for(let i=Math.ceil(s.x-R-m.x0);i<=s.x+R-m.x0;i++)if(hyp(m.x0+i-s.x,m.z0+j-s.z)<R)this.nav[j*X+i]=v&&this.sd(m.x0+i,m.z0+j)<-.75?1:0}
  clear(ax,az,bx,bz){const d=hyp(bx-ax,bz-az),n=Math.ceil(d/.7);for(let i=1;i<=n;i++){const x=ax+(bx-ax)*i/n,z=az+(bz-az)*i/n;if(this.sd(x,z)>-.45)return false;for(const s of this.solid)if(!s.dead&&hyp(s.x-x,s.z-z)<s.r+.55)return false}return true}
  route(ax,az,bx,bz){ // A* on a 1 m grid; the heuristic is slightly greedy because on a map this size a near-shortest path is found several times faster
    const X=this.gx,Z=this.gz,m=this.map,nv=this.nav;const near=(x,z)=>{let i=Math.round(x-m.x0),j=Math.round(z-m.z0),b=-1,bd=1e9;for(let r=0;r<7&&b<0;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){const a=i+di,c=j+dj;if(a<0||c<0||a>=X||c>=Z||!nv[c*X+a])continue;const d=di*di+dj*dj;if(d<bd){bd=d;b=c*X+a}}return b};
    const s=near(ax,az),e=near(bx,bz);if(s<0||e<0)return[[bx,bz]];const ex=e%X,ez=e/X|0,g=this.gs,from=this.fr,mk=this.mark,id=++this.srch,H=[],K=1.35;g[s]=0;from[s]=-1;mk[s]=id;from[e]=-1;const push=(k,f)=>{let i=H.length;H.push([f,k]);while(i){const p=(i-1)>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}},pop=()=>{const t=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let a=2*i+1,b=a+1,c=i;if(a<H.length&&H[a][0]<H[c][0])c=a;if(b<H.length&&H[b][0]<H[c][0])c=b;if(c===i)break;[H[c],H[i]]=[H[i],H[c]];i=c}}return t};
    push(s,0);let it=0;while(H.length&&it++<30000){const [f,k]=pop();if(k===e)break;const x=k%X,z=k/X|0;if(f>g[k]+K*hyp(x-ex,z-ez)+.01)continue;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a=x+di,c=z+dj;if(a<0||c<0||a>=X||c>=Z)continue;const n=c*X+a;if(!nv[n]||(di&&dj&&(!nv[z*X+a]||!nv[c*X+x])))continue;const w=g[k]+(di&&dj?1.414:1);if(mk[n]!==id||w<g[n]){mk[n]=id;g[n]=w;from[n]=k;push(n,w+K*hyp(a-ex,c-ez))}}}
    const P=[];let k=e;if(from[k]<0&&k!==s)return[[bx,bz]];while(k!==s&&k>=0){P.push([m.x0+k%X,m.z0+(k/X|0)]);k=from[k]}P.reverse();const o=[];let cx=ax,cz=az,i=0;while(i<P.length){let j=i;for(let t=Math.min(P.length-1,i+14);t>i;t--)if(this.clear(cx,cz,P[t][0],P[t][1])){j=t;break}o.push(P[j]);cx=P[j][0];cz=P[j][1];i=j+1}return o.length?o:[[bx,bz]]}
  emit(t,o={}){this.ev.push({t,...o})}
  at(dt,fn,u,intr=true){this.q.push({t:this.t+dt,fn,u,intr,c:this.ctx,m:this.mir,life:u?u.lives||0:0})}
  inBush(u){for(const b of this.map.bushes){const dx=(u.x-b[0])/b[2];if(dx>1||dx<-1)continue;const dz=(u.z-b[1])/b[3];if(dx*dx+dz*dz<1)return b[4]==null?b:this.map.bushes[b[4]]}return null} // a long strip consists of several, and all of them count as its first
  /** Whether anyone of `team` looks at this spot. Hiding is a different matter, see visible(). */
  reach(e){return SIGHT[e.kind]*(1+(e.it?.fx.beacon||0))}
  sees(team,x,z){for(const e of this.units)if(e.team===team&&!e.dead&&hyp(e.x-x,e.z-z)<this.reach(e))return true;return false}
  /** Heroes have to be in sight; tall grass and stealth shorten that to a few steps, unless the hero has just given itself away. */
  visible(u,team){if(u.team===team||u.kind!=='hero')return true;if(u.held)return false;if(this.horn){if(u.horn)return true;if(veiled(this,u,team))return false}if(!(u.hide>this.t)&&(!u.bush||this.t-u.seen<1.2))return this.sees(team,u.x,u.z);for(const e of this.units)if(e.team===team&&!e.dead&&hyp(e.x-u.x,e.z-u.z)<(e.kind==='hero'&&e.bush===u.bush?6:2.6))return true;return false}
  /** In grass or stealth and noticed by no other team. */
  hidden(u){return(!!u.bush||u.hide>this.t)&&!u.dead&&this.teams.every(T=>T===u.team||!this.visible(u,T))}
  foe(a,b){if(this.mir&&a===this.mir.from)a=this.mir.by;return a.team!==b.team&&!b.dead&&!b.held&&!(b.kind==='core'&&this.guarded(b))&&!(b.kind==='tower'&&b.tier&&this.alive(b.team,b.lane)>3-b.tier)}
  alive(t,lane){let n=0;for(const u of this.solid)if(u.kind==='tower'&&u.team===t&&u.lane===lane&&!u.dead)n++;return n}
  guarded(c){if(c.altar)return this.horn.fog?.team!==c.team;return this.lanes.every((_,l)=>this.alive(c.team,l)>0)} // the core opens once any one lane has lost all its towers
  near(x,z,r,f){const o=[];for(const u of this.units)if(!u.dead&&hyp(u.x-x,u.z-z)<r+u.r*.6&&f(u))o.push(u);return o}
  foes(u,x,z,r,build=false){const w=this.ctx?.reach;return this.near(x,z,r,e=>this.foe(u,e)&&(build||(e.kind!=='tower'&&e.kind!=='core'))&&(!w||(w==='air')===e.air>this.t))}
  /** Off the ground for d seconds: `ground` skills miss, `air` skills hit. Large and fixed units stay where they are. */
  lift(u,d){u=this.meant(u);if(!u.dead&&u.ms&&!u.boss)u.air=Math.max(u.air,this.t+d)}
  // brake: a hero slows itself down for a stance; unlike a slow it can be neither shortened nor cleansed
  speed(u){return u.ms*(1+u.msK)*(1-u.brake)*(u.ride?1+RIDES[u.ride.k].ms:1)*(1+(u.hasteT>0?u.haste:0))*(1-(u.slowT>0?Math.min(1,u.slow):0))*(u.horn?1-this.mode.horn.slow:1)*(u.kind==='hero'?this.mode.pace:1)}
  // Lane progress in waypoints counted from team t's own base: its leading minion, and its most forward standing tower.
  front(t,l){const L=this.lanes[l].length-1;let b=-1;for(const m of this.units)if(m.kind==='minion'&&m.team===t&&m.lane===l&&!m.dead){const k=(t?L-m.wp:m.wp)-1;if(k>b)b=k}return b}
  post(t,l){const c=this.posts||={},n=this.alive(t,l),k=t+'_'+l+'_'+n;if(k in c)return c[k];const P=this.lanes[l],L=P.length-1,w=this.solid.find(u=>u.kind==='tower'&&u.team===t&&u.lane===l&&u.tier===3-n)||{x:P[t?L:0][0],z:P[t?L:0][1]};let b=0,bd=1e9;P.forEach((p,i)=>{const d=hyp(p[0]-w.x,p[1]-w.z);if(d<bd){bd=d;b=i}});return c[k]=t?L-b:b}
  // ---------------- damage & effects
  /** What a thrown-back projectile meant for its first target reaches the new one instead, see bounce.js. */
  meant(t){const m=this.mir;return m&&t===m.t0?m.to:t}
  hurt(src,t,amt,o={}){const was=src,R=this.mir;if(R){t=this.meant(t);if(src===R.from)src=R.by}if(!t||t.dead||t.held)return 0;if(t.safe>this.t){this.emit('parry',{id:t.id});return 0}if(t.kind==='core'&&this.guarded(t))return 0;const own=src?.owner||src;
    if((t.kind==='tower'||t.kind==='core')&&!t.altar){if(src&&src.kind==='hero'){amt*=o.skill?.45:.85;if(!this.units.some(u=>u.kind==='minion'&&u.team===src.team&&!u.dead&&hyp(u.x-t.x,u.z-t.z)<10))amt*=.25}amt*=1+Math.max(0,(this.t-this.mode.siege)/170)}
    if(own&&own.team!==NEUTRAL&&this.buff[own.team]>this.t)amt*=1+MONS.boss.dmg;if(src?.kind==='minion'&&t.kind==='hero')amt*=.62;
    if(own?.kind==='hero'){const k=KITS[own.hero];if(k?.dmg&&!o.ride)amt*=k.dmg(this,own,t,!!o.skill);if(o.skill)amt*=1+own.sp;const X=own.it.fx;if(X.exec&&t.hp<t.maxhp*FX.exec.at)amt*=1+X.exec;if(own.auraT>this.t)amt*=1+own.auraV;if(X.rage&&own.hp<own.maxhp*FX.rage.at)amt*=1+X.rage;if(o.crit&&t.it?.fx.guard)amt*=1-t.it.fx.guard;if(o.skill&&X.chill)this.cc(t,'slow',FX.chill.t,X.chill);if(t.kind==='mon'&&own.it.hunt)amt*=1+own.it.hunt.dmg;if(o.skill&&X.chase&&t.kind==='hero')this.hurry(own,X.chase,FX.chase.t)}
    if(t.kind==='hero'&&own&&own!==t){const g=KITS[t.hero].taken;if(g)amt*=g(this,t,own,o);if(t.flock&&(amt=fend(this,t,own,amt))<=0){t.recall=0;return 0}}
    if(t.wardT>this.t)amt*=1-t.wardV;if(o.skill&&t.it?.fx.calm)amt*=1-t.it.fx.calm;
    const magic=o.magic??(!o.ride&&was?.kind==='hero'&&(o.skill?this.ctx?!!this.ctx.magic:MAGIC[was.hero].has('p'):MAGIC[was.hero].has('a')));
    amt*=100/(100+Math.max(0,magic?t.mr:t.arm)*(1-((magic?own?.mpen:own?.pen)||0)))*(1-t.resist)*(1-t.dr);amt=Math.max(1,amt);let a=amt;if(t.shield>0){const s=Math.min(t.shield,a);t.shield-=s;a-=s}if(t.ride&&a>0){const k=(1+(this.ctx?.ride||0))+(own?.kind==='hero'&&HEROES[own.hero].p.v.ride||0);a=absorb(this,t,a*k)/k}t.hp-=a;t.lastHit=this.t;t.recall=0;t.lastBy=own;if(t.kind==='hero'){t.seen=this.t;if(magic&&t.it.fx.hush&&t.hp>0&&t.hp<t.maxhp*FX.hush.at&&!(t.hushT>this.t)){t.hushT=this.t+FX.hush.cd;this.shield(t,t.maxhp*t.it.fx.hush,FX.hush.d)}const v=t.it.fx.last;if(v&&t.hp>0&&t.hp<t.maxhp*FX.last.at&&!(t.lastUsed>this.t)){t.lastUsed=this.t+FX.last.cd;this.shield(t,t.maxhp*v,FX.last.d)}}
    if(own){if(own.kind==='hero'){t.dmgBy[own.id]=this.t;if(t.kind==='hero'){own.dealt+=amt;if(magic)own.dealtM+=amt;if(own.it.wound)this.wound(t,own.it.wound)}own.seen=this.t}if(own.kind==='hero'&&t.kind==='hero'&&!o.near)for(const w of this.units)if(w.kind==='tower'&&w.team===t.team&&!w.dead&&hyp(w.x-own.x,w.z-own.z)<w.range)w.aggro={u:own,t:this.t+2.5}}
    if(t.kind==='mon'&&own&&!t.tgt)t.tgt=own;
    this.emit('hit',{id:t.id,src:src?.id,amt:Math.round(amt),skill:!!o.skill,magic:!!magic,crit:!!o.crit,x:t.x,z:t.z,fx:o.fx});if(own?.kind==='hero')itemHit(this,own,t,amt,o,magic);if(t.kind==='hero'&&rescue(this,t))return amt;if(t.hp<=0){if(!(t.kind==='hero'&&KITS[t.hero].last?.(this,t)))this.die(t,own)}else if(o.skill&&own?.kind==='hero')KITS[own.hero].struck?.(this,own,t);return amt}
  hurry(u,v,d=2){u.haste=Math.max(u.hasteT>0?u.haste:0,v);u.hasteT=Math.max(u.hasteT,d)}
  heal(src,t,a){if(t.dead||(this.mir&&src===this.mir.from))return;if(src!==t)a*=this.mercy(src||{});a*=(1+(t.it?.fx.grace||0))*this.mended(t);const b=Math.min(a,t.maxhp-t.hp);t.hp+=b;if(src?.healed!=null)src.healed+=b;if(b>4)this.emit('heal',{id:t.id,amt:Math.round(b)})}
  shield(t,a,d){t.shield=Math.max(t.shield,a);t.shT=d;this.emit('shield',{id:t.id,d})}
  cc(t,k,d,v=0,by=null){t=this.meant(t);if(t.dead||t.held||t.kind==='tower'||t.kind==='core'||t.kind==='turret')return;if(t.immune>0)return this.emit('immune',{id:t.id});if(t.boss)d*=.4;if(t.solo)d*=.6;if(t.it?.fx.tough&&k!=='slow')d*=1-t.it.fx.tough;if(k!=='slow'&&k!=='blind'){this.breakOff(t);if(t.kind==='hero')itemHeld(this,t)}if(k==='stun'){t.stun=Math.max(t.stun,d);t.recall=0;this.emit('stun',{id:t.id,d});if(by)KITS[by.hero]?.stunned?.(this,by,t)}else if(k==='root')t.root=Math.max(t.root,d);else if(k==='mute'){ // may walk, but neither strike nor cast
    t.mute=Math.max(t.mute,d);t.recall=0;this.emit('bubbled',{id:t.id,d:t.mute,jail:1})}else if(k==='blind'){ // everything still works, but nothing can be seen
    if(t.kind==='hero'){t.blind=Math.max(t.blind,d);this.emit('blind',{id:t.id,d:t.blind})}}else{t.slow=Math.max(t.slowT>0?t.slow:0,v);t.slowT=Math.max(t.slowT,d)}}
  /** A flurry (u.flurry, set by the kit) protects from harm but not from control: any hold or push ends it, and the protection with it. */
  breakOff(t){if(t.nap)rouse(this,t);if(t.fly)touchDown(this,t);if(!t.flurry)return;t.flurry=null;t.safe=0;t.act=0;t.actMove=false}
  shove(t,dx,dz,dist,dur){const R=this.mir;t=this.meant(t);if(R&&dx*R.nx+dz*R.nz<0&&Math.abs(dx*R.nz-dz*R.nx)<1e-6){dx=-dx;dz=-dz}if(t.dead||t.held||t.kind==='tower'||t.kind==='core'||t.kind==='turret'||t.boss||t.immune>0)return;this.breakOff(t);const l=hyp(dx,dz)||1;t.push={vx:dx/l*dist/dur,vz:dz/l*dist/dur,t:dur}}
  xp(u,a){if(u.lvl>=10)return;u.xp+=a;while(u.lvl<10&&u.xp>=this.need(u.lvl)){u.xp-=this.need(u.lvl);u.lvl++;const d=HEROES[u.hero],B=u.solo?this.solo:{hp:1,atk:1};const b=u.base;b.hp+=d.hpL*B.hp;b.atk+=d.atkL*B.atk;b.ap+=(B.atk-1)*d.atkL*.6;b.arm+=d.armL;b.mr+=d.mrL;if(b.mp){b.mp+=d.mpL;b.mpr+=d.mprL}b.as*=1.025;this.recalc(u);u.hp=Math.min(u.maxhp,u.hp+u.maxhp*.08);this.emit('level',{id:u.id,lvl:u.lvl})}}
  need(l){return 60+l*42}
  die(t,by){if(t.altar){breakFog(this,t,by);return}t.hp=0;t.dead=true;t.ride=t.held=t.flurry=t.perch=t.nap=t.fly=t.surf=t.cocoon=t.flock=null;t.safe=0;t.off=0;t.weave=null;t.charge=null;t.air=0;t.deadAt=this.t;t.lives=(t.lives||0)+1;t.push=null;t.stun=t.root=t.mute=t.blind=t.slowT=t.hasteT=t.resist=t.woundT=0;t.shield=0;t.act=0;if(t.horn)dropHorn(this,t);this.emit('die',{id:t.id,by:by?.id,kind:t.kind,x:t.x,z:t.z});
    const T=by?.team??(this.teams.length===2?1-t.team:-1),M=this.mode,val=t.kind==='hero'?70+t.lvl*14:t.boss?MONS.boss.xp:t.gift?BLESS.xp:t.kind==='mon'?MONS.camp.xp:t.kind==='minion'?(t.rng?17:21):t.kind==='tower'?TOWERS[t.tier].xp:0;
    const sh=this.heroes.filter(h=>h.team===T&&!h.dead&&(h===by||t.kind==='tower'||t.boss||hyp(h.x-t.x,h.z-t.z)<13));for(const h of sh)this.xp(h,M.xp*val*(sh.length===1?1:sh.length===2?.72:sh.length===3?.6:.5));
    this.bounty(t,by,T,sh);if(by?.kind==='hero'&&(t.kind==='minion'||t.kind==='mon'||t.boss))KITS[by.hero].slay?.(this,by,t);
    if(t.kind==='hero'){for(const h of this.heroes)if(h.team!==t.team&&!h.dead)KITS[h.hero]?.fallen?.(this,h,t);const left=GIFTS.filter(k=>this.blessed(t,k)).map(k=>[k,t.bf[k].t-this.t]);t.hide=0;t.bf={};this.recalc(t);t.d++;t.streak=0;t.resp=this.t+(M.resp[0]+t.lvl*M.resp[1]+Math.max(0,this.t-M.late)/40)*(t.solo?.6:1);const L=Object.entries(t.dmgBy).filter(([,x])=>this.t-x<9).sort((a,b)=>b[1]-a[1]).map(([i])=>this.heroes.find(h=>h.id==i)).filter(Boolean);let K=by?.kind==='hero'?by:L[0];
      if(K&&K.team!==t.team){K.k++;K.streak++;this.score[K.team]++;for(const h of L)if(h!==K&&h.team===K.team){h.a++;this.refresh(h,MANA.assist);itemKill(this,h)}itemKill(this,K);KITS[K.hero].kill?.(this,K);if(!K.dead)for(const [k,d] of left)this.bless(K,k,Math.max(d,BLESS.least));this.heal(K,K,K.maxhp*(K.solo?.2:.08));this.refresh(K,MANA.kill)}else{K=null;if(this.teams.length===2)this.score[1-t.team]++}
      const n=K?this.heroes.filter(h=>h.team===t.team&&h.dead).length:0;if(K){K.multi=this.t-(K.mk||-99)<10?(K.multi||1)+1:1;K.mk=this.t}this.emit('kill',{id:t.id,by:K?.id,own:!K&&!!t.wreck,multi:K?.multi||1,streak:K?.streak||0,ace:n===this.heroes.filter(h=>h.team===t.team).length,first:this.score.reduce((a,b)=>a+b)===1});t.dmgBy={}}
    else if(t.kind==='minion'){if(by?.kind==='hero')by.cs++}
    else if(t.kind==='tower'){this.towersLost[t.team]++;this.emit('tower',{team:t.team,by:by?.id,id:t.id});this.stamp(t,1)}
    else if(t.boss){this.buff[T]=this.t+MONS.boss.life;this.boss={at:this.t+MONS.boss.every,u:null};this.emit('boss',{team:T})}
    else if(t.kind==='mon'&&t.camp){t.camp.live=t.camp.live.filter(u=>u!==t);if(!t.camp.live.length)t.camp.at=this.t+(t.gift?BLESS.every:MONS.camp.every);if(by?.kind==='hero'){this.heal(by,by,by.maxhp*MONS.camp.heal);if(t.gift)this.bless(by,t.gift,BLESS.life)}}
    else if(t.kind==='core'){this.over={win:1-t.team,t:this.t};this.emit('over',{win:1-t.team})}}
  /** Living heroes of the same side within `r` metres, the hero itself included. */
  mates(u,r){return this.heroes.filter(a=>a.team===u.team&&!a.dead&&!a.held&&hyp(a.x-u.x,a.z-u.z)<r)}
  // Gold for a death: the last hit pays most, helpers nearby share the rest, buildings pay the whole team.
  bounty(t,by,T,sh){const G=GOLD,hero=by?.kind==='hero'?by:null;if(t.kind==='minion'){const v=(t.rng?.85:1)*G.last*(1+Math.min(.6,this.t/1200));
      // Whoever hunts or supports leaves the minions to others: half the gold, and a supporter's last hit counts in full for the nearest team-mate.
      const I=hero?.it,cut=I&&(I.aid||I.hunt&&this.t<DUTY.early)?DUTY.farm:1,pal=I?.aid?sh.filter(h=>h!==hero).sort((a,b)=>hyp(a.x-hero.x,a.z-hero.z)-hyp(b.x-hero.x,b.z-hero.z)||a.id-b.id)[0]:null;
      for(const h of sh)this.earn(h,h===hero?v*cut:h===pal?v:v*G.share/Math.max(1,sh.length-(hero?1:0)),h===hero||h===pal?t:null);if(hero)KITS[hero.hero]?.farm?.(this,hero)}
    else if(t.boss)for(const h of this.heroes){if(h.team===T)this.earn(h,MONS.boss.gold,h)}
    else if(t.kind==='mon'){if(hero){const I=hero.it.hunt;this.earn(hero,(t.gift?BLESS.gold:MONS.camp.gold)+(I?I.gold:0),t);if(I){this.heal(hero,hero,hero.maxhp*I.heal);hero.hunted=(hero.hunted||0)+1;if(hero.it.fx.grow)this.recalc(hero)}KITS[hero.hero]?.farm?.(this,hero)}}
    else if(t.kind==='tower')for(const h of this.heroes){if(h.team===T)this.earn(h,TOWERS[t.tier].gold,h)}
    else if(t.kind==='hero'){const L=this.heroes.filter(h=>h.team!==t.team&&this.t-(t.dmgBy[h.id]??-99)<9),K=hero||L[0];if(K&&K.team!==t.team)this.earn(K,G.kill+Math.min(5,t.streak)*G.shutdown,t);for(const h of L)if(h!==K)this.earn(h,G.assist,t)}}
  // ---------------- casting
  face(u,x,z){if(hyp(x-u.x,z-u.z)>.05)u.dir=datan2(x-u.x,z-u.z)}
  // up in the trees (u.perch) the same button lets the hero drop at any time
  ready(u,s){if(u.perch&&s===SLOT.ULT)return this.t>=u.perch.from;return!u.dead&&!u.held&&!u.fly&&(s<SLOT.RIDE||(!!u.ride&&rideSkill(u.ride.k,s)?.passive===false))&&u.cds[s]<=0&&u.stun<=0&&u.mute<=0&&u.act<=0&&!(KEY[s]&&u.lvl<UNLOCK[KEY[s]])&&!(u.maxmp&&u.mp<this.cost(u,s))}
  info(u,s){if(s>=SLOT.RIDE)return u.ride&&rideSkill(u.ride.k,s);const I=this.table(u,s),n=this.stage(u,s),own=this.own(u,s),far=u.ride?leap(u,KEY[s]||(s===SLOT.FLASH?'flash':s===SLOT.SPELL?u.spell:'')):0;if(!n&&!own&&!far)return I;
    // bots ask for this many times a second, so the finished entry is kept until the stage or the item changes
    const c=(u.tune||={})[s];if(c&&c.n===n&&c.own===own&&c.far===far)return c.I;const e=n?evolved(u.hero,KEY[s],I,n):I,q=own?tuned(e,own):e,o=far?stretch(q,far):q;u.tune[s]={n,own,far,I:o};return o}
  own(u,s){const o=u.it?.own;return o&&o.s===KEY[s]?o:null}
  stage(u,s){return KEY[s]?stageAt(u.hero,KEY[s],this.t,this.evo):0}
  table(u,s){return s===SLOT.SPELL?SPELLS[u.spell]:s===SLOT.MEND?COMMON.mend:s===SLOT.FLASH?COMMON.flash:HEROES[u.hero][s===SLOT.S3?'s3':s?'s2':'s1']}
  /** line: what the player has drawn on the ground, [[x,z], …], for skills that are aimed that way (aim 'draw'). */
  cast(u,s,ax,az,line=null){if(!this.ready(u,s)||(s>=SLOT.RIDE&&!rideReady(this,u,s)))return false;if(u.perch&&s===SLOT.ULT){u.perch.end=this.t;return true}
    const can=KEY[s]&&KITS[u.hero].can;if(can&&!can(this,u,KEY[s],ax,az))return false;if(u.charge)halt(this,u);const cost=this.cost(u,s);if(cost){u.mp-=cost;if(u.it.fx.well)this.shield(u,cost*u.it.fx.well,FX.well.d)}const keep=this.ctx;this.ctx=this.tagged(u,s>=SLOT.RIDE?rideCtx(u.ride.k,s):KEY[s]?CTX[u.hero][KEY[s]]:null);this.release(u,s,ax,az,line);this.ctx=keep;return true}
  release(u,s,ax,az,line){const kit=KITS[u.hero],sig=s!==SLOT.SPELL&&s!==SLOT.MEND&&s!==SLOT.FLASH&&s<SLOT.RIDE,I=this.info(u,s),X=u.it.fx;let dx=ax-u.x,dz=az-u.z,d=hyp(dx,dz);if(d<.01){dx=dsin(u.dir);dz=dcos(u.dir);d=1}const nx=dx/d,nz=dz/d;if((I.aim==='spot'||I.aim==='draw')&&d>I.range){ax=u.x+nx*I.range;az=u.z+nz*I.range}
    u.cds[s]=I.cd*(1-.012*(u.lvl-1))*(1-(sig?u.it.cdr:0))*(sig&&this.blessed(u,'blue')?1-BLESS.blue.cd:1)*(1-(this.own(u,s)?.cd||0))*(s===SLOT.ULT&&X.ultcd?1-X.ultcd:1)*(s===SLOT.MEND&&X.mendup?1-X.mendup:1);if(u.hide>this.t&&s!==SLOT.MEND&&s!==SLOT.FLASH&&!(kit&&s===SLOT.S3))u.hide=0;u.recall=0;u.seen=this.t;if(I.aim!=='self')this.face(u,u.x+nx,u.z+nz);const L=u.lvl,A=u.mag?u.ap:u.atk,E=(t,o)=>this.emit(t,{id:u.id,x:u.x,z:u.z,...o});this.emit('cast',{id:u.id,s,ax,az,nx,nz,hero:u.hero,spell:s===2?u.spell:s===SLOT.MEND?'mend':s===SLOT.FLASH?'flash':s>=SLOT.RIDE?'ride':null});
    if(s>=SLOT.RIDE){rideCast(this,u,{ax,az,nx,nz,I,v:I.v},s);return}
    if(s===SLOT.MEND){const v=I.v,a=(v.h+u.maxhp*v.p+10*L)*(1+(X.mendup||0));this.heal(u,u,a);u.haste=Math.max(u.hasteT>0?u.haste:0,v.ms);u.hasteT=Math.max(u.hasteT,1.5);const life=u.lives||0;for(let i=1;i<=v.over;i++)this.at(i,()=>{if((u.lives||0)===life)this.heal(u,u,a/v.over)},null);return}
    if(s===SLOT.FLASH){const p=this.valid(u.x+nx*I.range,u.z+nz*I.range,u);E('blink',{x2:p[0],z2:p[1]});u.x=p[0];u.z=p[1];u.push=null;return}
    if(sig){if(u.it.fx.echo)u.echo=this.t+BLOW;kit.cast?.(this,u,s);kit[s===SLOT.S3?'s3':s?'s2':'s1'](this,u,{ax,az,nx,nz,I,v:I.v,L,A,line});return}
    if(u.spell==='dash'){this.dash(u,nx,nz,I.range,.20);u.haste=.3;u.hasteT=1.8}
    else{u.stun=u.root=u.mute=u.blind=u.slowT=0;u.immune=1.5;this.shield(u,100+u.maxhp*.17,3)}}
  /** Where a hero who wants to get to x, z ends up: right there, a little further when that is just inside a low wall, or as far back as needed. */
  valid(x,z,u){const free=(a,b)=>this.sd(a,b)<-.5&&this.solid.every(s=>s.dead||hyp(s.x-a,s.z-b)>s.r+.8);if(free(x,z))return[x,z];const dx=u.x-x,dz=u.z-z,D=hyp(dx,dz);
    if(D>1)for(const o of[.6,1.2]){const a=x-dx/D*o,b=z-dz/D*o;if(free(a,b))return[a,b]}
    for(let i=1;i<=20;i++){const a=x+dx*i/20,b=z+dz*i/20;if(free(a,b))return[a,b]}return[u.x,u.z]}
  dash(u,nx,nz,dist,dur){const p=this.valid(u.x+nx*dist,u.z+nz*dist,u);u.push={vx:(p[0]-u.x)/dur,vz:(p[1]-u.z)/dur,t:dur,own:true};this.emit('dash',{id:u.id,nx,nz,d:dur})}
  zone(z){z.id=this.id++;z.c=this.ctx;const R=z.m=this.mir;if(R&&z.u===R.from)z.u=R.by;if(R&&z.team===R.from.team)z.team=R.by.team;z.t=0;z.n=0;this.zones.push(z);this.emit('zone',{z});return z}
  shoot(p){const R=this.mir;if(R){p.mir=R;if(p.u===R.from)p.u=R.by}p.id=p.id||this.id++;p.t=0;p.sx=p.x;p.sz=p.z;p.team=p.u.team;p.c=this.ctx;this.proj.push(p);return p}
  // ---------------- basic attack
  canHit(u,t){return t&&!t.dead&&this.foe(u,t)&&hyp(t.x-u.x,t.z-u.z)<=u.range+t.r&&this.visible(t,u.team)}
  /** only: 1 buildings, 2 heroes, 0 everything */
  pick(u,rng=u.range,heroFirst=true,only=0){let b=null,bs=1e9;for(const e of this.units){if((only&&!KIND[only](e))||!this.foe(u,e))continue;const d=hyp(e.x-u.x,e.z-u.z)-e.r;if(d>rng||!this.visible(e,u.team))continue;let s=d;if(e.kind==='hero')s=heroFirst?-20+d*.5+e.hp/e.maxhp*6:d;else if(e.kind==='minion')s=d+e.hp/e.maxhp*2;else if(e.kind==='turret')s=d+1;else if(e.kind==='mon')s=d+4;else s=d+3;if(s<bs){bs=s;b=e}}return b}
  attack(u,t){if(u.cd>0||u.act>0||u.stun>0||u.mute>0||u.charge||u.fly||!this.canHit(u,t))return false;this.face(u,t.x,t.z);if(u.gun){gunfire(this,u,t);return true}const hero=u.kind==='hero',w=hero?HEROES[u.hero].wind/Math.max(1,u.as):u.kind==='minion'?.28:u.kind==='mon'?.42:.0,rate=u.as*(hero&&u.hasteT>0?1.1:1);u.cd=1/rate;u.act=hero?w+.06:w+.05;u.recall=0;u.combo=(u.combo||0)+1;if(hero){u.seen=this.t;u.hide=0}this.emit('atk',{id:u.id,to:t.id,n:u.combo,spd:Math.max(1,u.as)});
    const go=()=>{if(t.dead)return;const crit=hero&&(u.combo%4===0||u.it.crit>0&&this.rnd()<u.it.crit);let d=u.atk*(crit?1.5+u.it.critd:1);if(hero){d*=KITS[u.hero].first?.(this,u,t)||1;if(u.echo>this.t){u.echo=0;d*=1+(u.it.fx.echo||0)}d*=itemBlow(this,u,t);const P=u.it.fx.pounce;if(P&&t.kind==='hero'&&!(u.pounceT>this.t)){u.pounceT=this.t+FX.pounce.cd;d*=1+P;this.cc(t,'slow',FX.pounce.t,FX.pounce.slow)}}if(u.kind==='tower'&&t.kind==='hero'){const w=TOWERS[u.tier];u.heat=t===u.heatT?Math.min(w.top,(u.heat||1)+w.heat):1;u.heatT=t;d*=u.heat}else if(u.kind==='tower')d*=TOWERS[u.tier].mob;else if(u.kind==='core')d*=CORE.mob;
      if(u.range>4){const sp={tower:19,core:19,minion:13,turret:26,hero:{deer:30,owl:18,rabbit:17,badger:27,crane:18,raven:17,frog:16,hedgehog:32,squirrel:24}[u.hero]||HEROES[u.hero]?.shot}[u.kind]||16;this.shoot({k:u.kind==='hero'?'a_'+u.hero:u.kind==='minion'?'a_min':u.kind==='turret'?'a_turret':'a_tower',u,x:u.x+dsin(u.dir)*.7,z:u.z+dcos(u.dir)*.7,home:t,sp,life:3,one:true,end:()=>{const a=this.hurt(u,t,d,{crit});if(hero)this.landed(u,t,a,crit)}})}
      else if(hyp(t.x-u.x,t.z-u.z)<u.range+t.r+1.2){const a=this.hurt(u,t,d,{crit});if(hero)this.landed(u,t,a,crit);const cl=KITS[u.hero]?.cleave;if(cl)for(const e of this.foes(u,t.x,t.z,1.8))if(e!==t)this.hurt(u,e,d*cl)}};
    if(w)this.at(w,go,u);else go();return true}
  // Everything that happens because a hero's basic attack connected: life steal, item effects, passives.
  landed(u,t,a,crit){if(this.mir)return;const X=u.it.fx,big=t.kind==='tower'||t.kind==='core';if(!big){if(u.ls>0){const h=a*u.ls,over=h*this.mended(u)-(u.maxhp-u.hp);this.heal(u,u,h);if(X.over&&over>0){u.shield=Math.min(u.maxhp*X.over,u.shield+over);u.shT=Math.max(u.shT,FX.over.d)}}
      if(X.stagger&&crit)this.cc(t,'slow',FX.stagger.t,X.stagger);if(X.cleave)for(const e of this.foes(u,t.x,t.z,FX.cleave.r))if(e!==t)this.hurt(u,e,a*X.cleave);if(X.burn)this.hurt(u,t,Math.min(t.maxhp*X.burn,FX.burn.max));if(X.wind)this.hurry(u,X.wind,FX.wind.t);if(this.blessed(u,'red')&&!t.dead)this.ember(u,t);itemStrike(this,u,t,crit)
      if(t.kind==='hero'&&t.it.fx.thorn&&!t.dead)this.hurt(t,u,a*t.it.fx.thorn);if(t.kind==='hero'&&t.it.barb&&!t.dead)this.wound(u,t.it.barb)}KITS[u.hero]?.hit?.(this,u,t,crit)}
  // ---------------- main step
  step(){if(this.over){this.t+=TICK;this.stepProj();return}
    const dt=TICK;this.t+=dt;const t=this.t;if(this.votes&&stepVotes(this))return;
    if(t>=this.nextWave){this.nextWave=t+this.mode.wave;this.wave++;for(const T of this.teams)for(let l=0;l<this.lanes.length;l++)for(let i=0;i<5;i++){const rng=i>2,s=1+.07*this.wave+.004*this.wave*this.wave,b=(this.buff[T]>t?1+MONS.boss.wave:1)*(this.solo&&!T?this.solo.wave:1),L=this.lanes[l],k=T?L.length-3:2,p=L[k],q=L[T?k-1:k+1],D=hyp(q[0]-p[0],q[1]-p[1]),dx=(q[0]-p[0])/D,dz=(q[1]-p[1])/D,f=2.4-i*1.05,o=i%2?.8:-.8;this.add({kind:'minion',rng,team:T,lane:l,x:p[0]+dx*f-dz*o,z:p[1]+dz*f+dx*o,dir:datan2(dx,dz),r:.42,hp:(rng?215:330)*s*b,atk:(rng?26:20)*s*b,arm:rng?0:12,as:rng?.75:.9,range:rng?5.6:1.25,ms:4.3,wp:T?k-1:k+1})}}
    for(const T of this.teams)if(t>=this.plans[T].at)plan(this,T);
    for(const c of this.camps)if(!c.live.length&&t>=c.at){c.at=1e9;const B=c.gift?BLESS:MONS.camp;if(c.gift){const [H,h]=B.hp,[A,a]=B.atk;c.live.push(this.add({kind:'mon',gift:c.gift,team:NEUTRAL,x:c.x,z:c.z,r:1.1,hp:H+t*h,atk:A+t*a,arm:B.arm,as:B.as,range:2.2,ms:B.ms,camp:c,hx:c.x,hz:c.z}));this.emit('gift',{k:c.gift,x:c.x,z:c.z})}else for(const s of[-1,1]){const m=this.add({kind:'mon',team:NEUTRAL,x:c.x+s*.95,z:c.z,r:.6,hp:B.hp+t*B.hpT,atk:B.atk+t*B.atkT,arm:B.arm,as:B.as,range:1.7,ms:B.ms,camp:c,hx:c.x+s*.95,hz:c.z,rng:s>0});c.live.push(m)}}
    if(!this.boss.u&&t>=this.boss.at){const B=MONS.boss,sd=this.rnd()<.5?1:-1,x=this.map.boss[0]*sd,z=this.map.boss[1]*sd;this.orb.x=this.map.spring[0]*sd;this.orb.z=this.map.spring[1]*sd;this.boss.u=this.add({kind:'mon',boss:true,team:NEUTRAL,x,z,r:1.5,hp:B.hp+t*B.hpT,atk:B.atk+t*B.atkT,arm:B.arm,as:B.as,range:3.1,ms:B.ms,hx:x,hz:z,dir:0});this.emit('bossup')}
    if(!this.orb.on&&t>=this.orb.at){this.orb.on=true;this.emit('orb',{on:true})}
    if(this.evoN<this.evo.length&&this.evo[this.evoN]!=null&&t>=this.evo[this.evoN])this.emit('evolve',{n:++this.evoN});
    if(this.mode.rides)stepRides(this);if(this.horn)stepHorns(this);
    for(const p of this.packs)if(!p.on){if(t>=p.at){p.on=true;this.emit('pack',{on:true,x:p.x,z:p.z})}}else for(const h of this.heroes)if(!h.dead&&(h.hp<h.maxhp||h.maxmp&&h.mp<h.maxmp*.8||this.mode.fleet&&h.ride?.hp<h.ride?.maxhp)&&hyp(h.x-p.x,h.z-p.z)<1.5){p.on=false;p.at=t+50;if(this.mode.fleet&&h.ride)h.ride.hp=Math.min(h.ride.maxhp,h.ride.hp+h.ride.maxhp*this.mode.fleet.mend);this.heal(h,h,h.maxhp*.24);this.refresh(h,.24);h.haste=Math.max(h.hasteT>0?h.haste:0,.2);h.hasteT=Math.max(h.hasteT,2);this.emit('pack',{on:false,x:p.x,z:p.z,id:h.id});break}
    if(this.orb.on)for(const h of this.heroes)if(!h.dead&&!h.held&&hyp(h.x-this.orb.x,h.z-this.orb.z)<1.6){this.orb.on=false;this.orb.at=t+45;this.heal(h,h,h.maxhp*.35);this.refresh(h,.35);h.haste=.25;h.hasteT=4;for(const a of this.heroes)if(a!==h&&a.team===h.team&&!a.dead&&hyp(a.x-h.x,a.z-h.z)<8)this.heal(h,a,a.maxhp*.2);this.emit('orb',{on:false,id:h.id});break}
    const Q=this.q;this.q=[];const due=[];for(const e of Q)(e.t<=t?due:this.q).push(e);due.sort((a,b)=>a.t-b.t);for(const e of due){if(e.u&&((e.u.lives||0)!==e.life||(e.intr&&(e.u.stun>0||e.u.mute>0||e.u.held))))continue;this.ctx=e.c;this.mir=e.m;e.fn()}this.ctx=this.mir=null;
    for(const u of this.units){if(u.dead){if(u.kind==='hero'&&t>=u.resp)this.respawn(u);continue}
      u.cd-=dt;u.act-=dt;u.stun-=dt;u.root-=dt;u.mute-=dt;u.blind-=dt;u.slowT-=dt;u.hasteT-=dt;u.immune-=dt;if(u.shield>0&&(u.shT-=dt)<=0)u.shield=0;if(u.kind==='turret'&&t>u.until){u.dead=true;u.deadAt=t;this.emit('die',{id:u.id,kind:'turret',x:u.x,z:u.z});continue}
      if(u.cds)for(let i=0;i<SLOTS;i++)u.cds[i]-=dt;u.mx=u.mz=0;
      if(u.held){this.earn(u,this.mode.tick*dt);u.vx=u.held.by.vx;u.vz=u.held.by.vz;continue} // carried along by stepRides
      if(u.kind==='hero')this.stepHero(u,dt);else if(u.kind==='minion')this.stepMinion(u);else if(u.kind==='mon')this.stepMon(u,dt);else this.stepTower(u);
      this.move(u,dt)}
    this.sep();if(this.grips.length)stepGrips(this);this.stepProj();
    if(this.marks.length)this.marks=this.marks.filter(m=>m.until>t);
    if(this.fences.length)this.fences=this.fences.filter(f=>f.until>t);if(this.arenas.length)this.arenas=this.arenas.filter(a=>a.until>t&&!a.u.dead);
    this.zones=this.zones.filter(z=>{this.ctx=z.c;this.mir=z.m;z.t+=dt;if(z.every)while(z.n*z.every<z.t&&z.n*z.every<z.dur){z.n++;z.fn(z)}return z.t<z.dur});this.ctx=this.mir=null;
    if((t*30|0)%60===0)this.units=this.units.filter(u=>!u.dead||u.kind==='hero'||u.kind==='tower'||u.kind==='core'||t-u.deadAt<2)}
  respawn(u){u.dead=false;u.hp=u.maxhp;if(u.maxmp)u.mp=u.maxmp;[u.x,u.z]=this.home(u.team,u.slot);u.stun=u.root=u.mute=u.blind=u.act=0;u.resist=0;u.actMove=false;u.ai.path=null;u.ai.st='lane';u.dir=datan2(...this.fwd[u.team]);this.emit('spawn',{id:u.id})}
  stepHero(u,dt){const M=this.mode,[bx,bz]=this.map.spawns[u.team],db=hyp(u.x-bx,u.z-bz);if(u.maxmp&&u.mp<u.maxmp)u.mp=Math.min(u.maxmp,u.mp+(u.mpr+(this.blessed(u,'blue')?u.maxmp*BLESS.blue.mp:0)+u.maxmp*(db<8.5?M.heal:this.t-u.lastHit>6?M.rest:0))*dt);if(db<8.5){if(!(u.hasteT>0&&u.haste>HOME)){u.haste=HOME;u.hasteT=7}if(u.hp<u.maxhp)u.hp=Math.min(u.maxhp,u.hp+u.maxhp*M.heal*dt)}else if(this.t-u.lastHit>6)u.hp=Math.min(u.maxhp,u.hp+u.maxhp*M.rest*dt);for(const T of this.teams)if(T!==u.team){const [ex,ez]=this.map.spawns[T];if(hyp(u.x-ex,u.z-ez)<8)this.hurt(null,u,u.maxhp*.4*dt+4);if(u.dead)return}
    let gone=false;for(const k in u.bf)if(u.bf[k].t<=this.t){delete u.bf[k];gone=true}if(gone)this.recalc(u);this.earn(u,M.tick*dt);if(M.xpTick)this.xp(u,M.xpTick*dt);
    if((u.shopT=(u.shopT||0)-dt)<=0){u.shopT=1;if(u.auto)this.shop(u);else if(M.rides&&(u.wantLic?.length||u.wantRig?.length))autoLicense(this,u);const X=u.it.fx;const rg=k=>(X[k]||0)*(this.t-u.lastHit<FX[k].calm?FX[k].hurt:1),mend=rg('regen')+rg('step');if(mend)u.hp=Math.min(u.maxhp,u.hp+u.maxhp*mend*this.mended(u));if(X.aura)for(const a of this.heroes)if(a.team===u.team&&hyp(a.x-u.x,a.z-u.z)<FX.aura.r){a.auraT=this.t+1.2;a.auraV=X.aura}
      if(X.ward)for(const a of this.mates(u,FX.ward.r)){a.wardT=this.t+1.2;a.wardV=X.ward}if(u.it.aid&&!u.dead&&this.mates(u,DUTY.near).length>1)this.earn(u,u.it.aid);
      if(X.tend&&!u.dead&&!(u.tendT>this.t)){let b=null;for(const a of this.mates(u,FX.tend.r))if(a.hp<a.maxhp*.92&&(!b||a.hp/a.maxhp<b.hp/b.maxhp))b=a;if(b){u.tendT=this.t+FX.tend.every;this.heal(u,b,b.maxhp*X.tend)}}itemSecond(this,u)}
    KITS[u.hero]?.tick?.(this,u,dt);if(u.fly)stepFlight(this,u);u.bush=this.inBush(u);if(!u.human)think(this,u);const I=u.in;
    if(u.recall>0){if(I.x||I.z||I.atk){u.recall=0;this.emit('recall',{id:u.id,on:false})}else if((u.recall-=dt)<=0){u.recall=0;[u.x,u.z]=this.home(u.team,u.slot);this.emit('tele',{id:u.id});return}}
    if(I.recall){I.recall=false;if(M.recall&&!u.fly&&u.act<=0&&u.stun<=0&&u.mute<=0&&db>9){u.recall=4;this.emit('recall',{id:u.id,on:true})}}
    if(I.atk){let T=u.tgt;const ok=T&&!T.dead&&this.foe(u,T)&&this.visible(T,u.team),P=u.human?u.prio:0;
      // a player who has asked for buildings or heroes only: that kind comes first as long as one is within a few steps, whatever else is nearer
      const want=P?(ok&&KIND[P](T)&&hyp(T.x-u.x,T.z-u.z)-T.r<=u.range+.3?T:this.pick(u,u.range,true,P)||this.pick(u,u.range+3.5,true,P)):null;if(want)T=u.tgt=want;else if(!ok||(u.human&&(hyp(T.x-u.x,T.z-u.z)-T.r>u.range+.3||(T.kind!=='hero'&&this.t-(u.pk||0)>.5)))){u.pk=this.t;if(u.human||!ok)T=u.tgt=this.pick(u,u.range)||(u.human?this.pick(u,u.range+3.5):null)}
      if(T){if(this.canHit(u,T))this.attack(u,T);else if(u.human&&!I.x&&!I.z&&u.act<=0){const d=hyp(T.x-u.x,T.z-u.z);if(d-T.r>u.range*.95){u.mx=(T.x-u.x)/d;u.mz=(T.z-u.z)/d}}}}
    const l=hyp(I.x,I.z);if(l>.08){u.mx=I.x/Math.max(1,l);u.mz=I.z/Math.max(1,l)}}
  stepMinion(u){const t=this.t; // marching minions look around a few times a second, not every step: there are over a hundred of them
    if(u.tgt&&(u.tgt.dead||!this.foe(u,u.tgt)||hyp(u.tgt.x-u.x,u.tgt.z-u.z)>8.5))u.tk=0;if((u.tk||0)<t){u.tk=t+(u.tgt?.6:.25)+this.rnd()*.1;let b=null,bs=1e9;for(const e of this.units){if(!this.foe(u,e)||e.kind==='mon'||!this.visible(e,u.team))continue;const d=hyp(e.x-u.x,e.z-u.z)-e.r;if(d>7)continue;const s=d+(e.kind==='hero'?3.5:e.kind==='minion'?0:1.5);if(s<bs){bs=s;b=e}}u.tgt=b}
    const T=u.tgt;if(T){const d=hyp(T.x-u.x,T.z-u.z);if(d<=u.range+T.r){this.attack(u,T);return}if(u.act<=0){u.mx=(T.x-u.x)/d;u.mz=(T.z-u.z)/d}return}
    const L=this.lanes[u.lane],p=L[u.wp];if(!p)return;const d=hyp(p[0]-u.x,p[1]-u.z);if(d<2.4)u.wp=clamp(u.wp+(u.team?-1:1),0,L.length-1);u.mx=(p[0]-u.x)/(d||1);u.mz=(p[1]-u.z)/(d||1)}
  stepMon(u,dt){let T=u.tgt;const leash=u.boss?9.5:7;if(T&&(T.dead||T.kind!=='hero'||hyp(T.x-u.hx,T.z-u.hz)>leash||hyp(u.x-u.hx,u.z-u.hz)>leash)){T=u.tgt=this.heroes.find(h=>!h.dead&&h.id in u.dmgBy&&hyp(h.x-u.hx,h.z-u.hz)<leash&&this.t-u.dmgBy[h.id]<3)||null}
    if(T){const d=hyp(T.x-u.x,T.z-u.z);if(u.boss&&(u.sp=(u.sp??5)-dt)<=0&&u.act<=0&&d<5){u.sp=MONS.boss.gap;u.act=1.1;const x=T.x,z=T.z;this.zone({k:'warn',x,z,r:3.2,dur:.95,team:NEUTRAL});this.emit('bosscast',{id:u.id});this.at(.95,()=>{this.emit('slam',{id:u.id,x,z,r:3.2});for(const e of this.near(x,z,3.2,h=>h.team!==NEUTRAL&&h.kind==='hero')){this.hurt(u,e,u.atk*MONS.boss.slam,{skill:true});this.cc(e,'stun',MONS.boss.stun)}},u,false);return}
      if(d<=u.range+T.r)this.attack(u,T);else if(u.act<=0){u.mx=(T.x-u.x)/d;u.mz=(T.z-u.z)/d}}
    else{const d=hyp(u.hx-u.x,u.hz-u.z);if(d>.4){u.mx=(u.hx-u.x)/d;u.mz=(u.hz-u.z)/d}else if(u.hp<u.maxhp&&this.t-u.lastHit>4){u.hp=Math.min(u.maxhp,u.hp+u.maxhp*.08*dt);u.dmgBy={}}}}
  stepTower(u){if(u.altar)return;let T=u.tgt;if(u.aggro&&u.aggro.t>this.t&&!u.aggro.u.dead&&this.canHit(u,u.aggro.u))T=u.aggro.u;else if(!this.canHit(u,T)){T=null;if((u.tk||0)<=this.t){u.tk=this.t+.15;let bs=1e9;for(const e of this.units){if(e.kind==='mon'||!this.canHit(u,e))continue;const s=hyp(e.x-u.x,e.z-u.z)+(e.kind==='hero'?50:e.kind==='turret'?20:0);if(s<bs){bs=s;T=e}}}}u.tgt=T;if(T){if(u.kind==='turret')u.dir=datan2(T.x-u.x,T.z-u.z);this.attack(u,T)}}
  move(u,dt){if(!u.ms)return;if(u.push?.own&&u.kind==='hero')itemLeap(this,u);let vx=0,vz=0;if(u.push){vx=u.push.vx;vz=u.push.vz;if((u.push.t-=dt)<=0)u.push=null}else if(u.stun<=0&&u.root<=0&&(u.act<=0||u.actMove)){const s=this.speed(u);vx=u.mx*s;vz=u.mz*s;if(u.weave||u.charge)[vx,vz]=weave(this,u,vx,vz);if(vx||vz){const a=datan2(vx,vz);let d=a-u.dir;d=datan2(dsin(d),dcos(d));if(!(u.actMove))u.dir+=d*Math.min(1,dt*16)}}
    u.vx=vx;u.vz=vz;if(this.fences.length)stride(this,u,vx*dt,vz*dt);else{u.x+=vx*dt;u.z+=vz*dt}if(this.arenas.length)keepOut(this,u,dt);const lim=-Math.min(.62,u.r);
    // whoever dashes or leaps gets across a low wall: valid() has already found a place to land. Pushed by somebody else, a hero stops at the wall
    if(!u.push?.own)for(let k=0;k<2;k++){const s=this.sd(u.x,u.z);if(s>lim){const e=.35,gx=this.sd(u.x+e,u.z)-this.sd(u.x-e,u.z),gz=this.sd(u.x,u.z+e)-this.sd(u.x,u.z-e),l=hyp(gx,gz)||1;u.x-=gx/l*(s-lim);u.z-=gz/l*(s-lim)}}
    for(const s of this.solid){if(s.dead)continue;const dx=u.x-s.x,dz=u.z-s.z,d=hyp(dx,dz),R=s.r+u.r*.7;if(d<R){const l=d||1;u.x=s.x+dx/l*R;u.z=s.z+dz/l*R;if(u.kind==='minion'){u.x+=-dz/l*dt*3*(u.team?-1:1);u.z+=dx/l*dt*3*(u.team?-1:1)}}}}
  sep(){const U=this.units.filter(u=>!u.dead&&!u.held&&u.ms&&!u.push);for(let i=0;i<U.length;i++)for(let j=i+1;j<U.length;j++){const a=U[i],b=U[j];const dx=b.x-a.x,dz=b.z-a.z;if(Math.abs(dx)>2.5||Math.abs(dz)>2.5)continue;const R=(a.r+b.r)*(a.kind==='hero'&&b.kind==='hero'?.75:.85),d=hyp(dx,dz);if(d<R&&d>1e-4){const p=(R-d)*.35/d,wa=a.kind==='hero'?.25:a.boss?0:1,wb=b.kind==='hero'?.25:b.boss?0:1,w=wa+wb||1;a.x-=dx*p*wa/w*2;a.z-=dz*p*wa/w*2;b.x+=dx*p*wb/w*2;b.z+=dz*p*wb/w*2}}}
  stepProj(){const dt=TICK,P=this.proj;this.proj=[];for(const p of P){this.mir=null;this.ctx=p.c;p.t+=dt;let done=p.t>=p.life;if(p.lob!=null){const f=Math.min(1,p.t/p.life);p.x=p.sx+(p.tx-p.sx)*f;p.z=p.sz+(p.tz-p.sz)*f}else if(p.home){const h=p.home;if(h.dead&&p.one){done=true;p.end=null}const dx=h.x-p.x,dz=h.z-p.z,d=hyp(dx,dz),s=p.sp*dt;if(d<=s+.35){p.x=h.x;p.z=h.z;done=true}else{p.x+=dx/d*s;p.z+=dz/d*s}}else{p.x+=p.vx*dt;p.z+=p.vz*dt}
      if(!done&&bounce(this,p)){this.emit('pend',{id:p.id,k:p.k,x:p.x,z:p.z});continue}this.mir=p.mir||null;
      if(p.line)for(const e of this.foes(p.u,p.x,p.z,p.r+(p.vx?hyp(p.vx,p.vz)*dt*.4:0)))if(!p.hits.has(e)){p.hits.add(e);if(p.dmg)this.hurt(p.u,e,p.dmg,{skill:true});p.on?.(e,p);if(p.stop){done=true;break}}
      if(p.park&&!done){const r=this.rides.find(r=>hyp(r.x-p.x,r.z-p.z)<p.r+PARKED);if(r&&p.park(r,p))done=true} // a few shots also find vehicles nobody sits in
      if(p.solid&&!done&&this.solid.some(s=>!s.dead&&this.foe(p.u,s)&&hyp(s.x-p.x,s.z-p.z)<s.r+p.r))done=true;
      if(done){this.emit('pend',{id:p.id,k:p.k,x:p.x,z:p.z});p.end?.(p)}else this.proj.push(p)}this.ctx=this.mir=null}
}
