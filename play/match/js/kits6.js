// Kits of the sixth roster (numbers in roster6.js, pictures in fxdata6.js). The hooks are described at the top of kits.js.
import { dsin, dcos, datan2 } from './dmath.js';
import { hyp, D_, P, hitAll, allies, weakest, count, aim, line, friendAt, power } from './kitlib.js';
import { fx, HIT, run, own, cone, charge, jump, near2 } from './kits3.js';
import { HEROES, TICK } from './data.js';
import { build } from './arena.js';
import { grab } from './grip.js';
import { unseat } from './rides.js';
import { dropHorn } from './horns.js';
import { weave, calling, shootWeb } from './silk.js';
import { BLOW } from './blow.js';
import { hurtBy, away, inside, walked, open, shut, lapse } from './kits4.js';
const base=(u,k='s1')=>HEROES[u.hero][k].v;
const shots=(u,x,z,nx,nz,I,sp,o)=>({u,x:x+nx*.8,z:z+nz*.8,vx:nx*sp,vz:nz*sp,r:I.r,life:I.range/sp,line:true,hits:new Set(),dmg:0,...o});
/** Tells the player, at most once a second, why a skill did not start. */
const cant=(S,u,why)=>{if(u.noShot>S.t)return;u.noShot=S.t+1;S.emit('noshot',{id:u.id,why})};
/** Skills that rain down many hits: the first one on an enemy counts in full, later ones only a share, so that the total stays in reach of the other ultimates. */
const softer=(got,e,k)=>{if(got.has(e))return k;got.add(e);return 1};
/** Something that should happen to `t` later, but only in the same life. */
const later=(S,t,d,fn)=>{const life=t.lives||0;S.at(d,()=>{if(!t.dead&&(t.lives||0)===life)fn()},null)};
/** Moth: dust that piles up on whoever her skills touch. */
function dust(S,u,t){if(t.dead)return;const p=P(u),m=t.dust||={},o=m[u.id],n=o&&o.t>S.t?o.n+1:1;if(n<p.n){m[u.id]={n,t:S.t+p.t};if(n===1)fx(S,t,'dusted',{d:p.t});return}
  delete m[u.id];S.at(.15,()=>{fx(S,t,'moth_p',{r:p.r});u.flaring=true;hitAll(S,u,S.foes(u,t.x,t.z,p.r),p.d+p.l*u.lvl+p.a*power(u));u.flaring=false},u,false)}
/** Moth: a cloud of powder on the ground. It leaves dust once per enemy, not with every tick. */
const cloud=(S,u,k,x,z,r,dur,D,slow)=>{const got=new Set();S.zone({k,x,z,r,dur,u,every:.5,fn:w=>{for(const e of S.foes(u,w.x,w.z,w.r)){u.flaring=got.has(e);S.hurt(u,e,D,HIT);u.flaring=false;got.add(e);if(slow)S.cc(e,'slow',.7,slow)}}})};
/** Bee: whoever is healed keeps a drop of honey as a shield. */
const honey=(S,u,a,h)=>{const p=P(u),s=h*S.mercy(u)*p.k;S.heal(u,a,h);if(s>a.shield)S.shield(a,s,p.t)};

/** Jellyfish: the lights she has let go and that are still on the field, the oldest first. */
const adrift=u=>(u.jellies||[]).filter(w=>!w.done&&w.t<w.dur);
/** One of them goes out before its time. */
const burst=(S,u,w)=>{w.done=true;w.dur=w.t;fx(S,u,'jelly_gone',{x:w.x,z:w.z})};

export const KITS6={
 // ---------------- tanks
 gorilla:{
  tick(S,u){const p=P(u);let last=0;for(const h of S.heroes)if(h.team!==u.team&&u.dmgBy[h.id]>last)last=u.dmgBy[h.id];if(last>(u.beatT||0)){const n=last-(u.beatT||0)<p.t?Math.min(p.max,(u.beats||0)+1):1;if(n===p.max&&u.beats!==n)fx(S,u,'gorilla_full',{});u.beats=n;u.beatT=last}},
  hit(S,u,t){const p=P(u);if(!(u.beats>=p.max))return;u.beats=0;fx(S,t,'gorilla_upper',{nx:dsin(u.dir),nz:dcos(u.dir)});S.hurt(u,t,p.ud+p.ul*u.lvl+p.ua*power(u),HIT);fx(S,u,'gorilla_p',{x:t.x,z:t.z,r:p.r});hitAll(S,u,S.foes(u,t.x,t.z,p.r),p.d+p.l*u.lvl+p.a*power(u));S.heal(u,u,u.maxhp*p.hp)},
  s1(S,u,c){u.act=.6;const {nx,nz,v,I}=c;S.at(.3,()=>{const x=u.x,z=u.z,step=I.range/v.n;for(let i=0;i<v.n;i++)S.at(i*.13,()=>{const f=step*i,r=I.r*(.8+.35*i);fx(S,u,'gorilla_s1',{x:x+nx*(f+step*.5),z:z+nz*(f+step*.5),nx,nz,r,i});for(const e of line(S,u,x+nx*f,z+nz*f,nx,nz,step,r)){S.hurt(u,e,D_(v,c),HIT);if(i===v.n-1){S.lift(e,v.lift);S.cc(e,'stun',v.lift);fx(S,e,'tossed',{d:v.lift})}}},u,false)},u)},
  s3(S,u,c){u.act=.4;const {v,I}=c;S.at(.18,()=>{fx(S,u,'gorilla_s3',{r:I.r,d:v.dur});S.buff_(u,'glare',{dr:v.dr},v.dur);for(const e of S.foes(u,u.x,u.z,I.r))if(e.kind==='hero'){S.buff_(e,'cowed',{atkK:-v.weak},v.dur);fx(S,e,'cowed',{d:v.dur})}},u,false)},
  s2(S,u,c){const {v,I}=c,T=.5,p=jump(S,u,c,T);u.act=T+.1;u.immune=Math.max(u.immune,T);S.zone({k:'warn',x:p[0],z:p[1],r:I.r,dur:T,team:u.team});fx(S,u,'gorilla_leap',{d:T});
   S.at(T,()=>{const x=p[0],z=p[1];fx(S,u,'gorilla_s2',{x,z,r:I.r,d:v.dur});S.buff_(u,'arena',{dr:v.guard,ls:v.thirst,atkN:v.might},v.dur);build(S,u,x,z,I.r,v.dur,S.foes(u,x,z,I.r).filter(e=>e.kind==='hero').sort((a,b)=>near2(a,{x,z})-near2(b,{x,z}))[0]||null);for(const e of S.foes(u,x,z,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'stun',v.stun)}
    S.zone({k:'gorilla_s2',x,z,r:I.r,dur:v.dur,u,every:.1,fn:w=>{const beat=w.n%8===7;if(beat)fx(S,u,'gorilla_beat',{x:w.x,z:w.z,r:w.r});for(const e of S.foes(u,w.x,w.z,w.r)){S.cc(e,'slow',.25,v.slow);if(beat)S.hurt(u,e,own(v,c,'tick','tl','ta'),HIT)}}})},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<7.5&&(near.length>=2||c.hp/c.maxhp<.5)&&al.length)return S.cast(u,1,...aim(S,u,c,1e3,.45,D));if(S.ready(u,3)&&d<4.6)return S.cast(u,3,u.x,u.z);if(S.ready(u,0)&&d<6.5)return S.cast(u,0,...aim(S,u,c,1e3,.42,D))}},
 crab:{
  taken(S,u,by){const x=by.x-u.x,z=by.z-u.z,d=hyp(x,z)||1;return(dsin(u.dir)*x+dcos(u.dir)*z)/d>.2?1-P(u).dr:1},
  s1(S,u,c){u.act=.45;const {nx,nz,v,I}=c,T={nx,nz,len:I.range};fx(S,u,'crab_s1_up',{nx,nz,T});S.at(.2,()=>{T.shut=true;fx(S,u,'crab_s1',{nx,nz});const e=line(S,u,u.x,u.z,nx,nz,I.range,I.r).sort((a,b)=>(b.kind==='hero')-(a.kind==='hero')||near2(a,u)-near2(b,u))[0];if(!e)return;S.hurt(u,e,D_(v,c),HIT);const t=grab(S,u,e,v.grip);fx(S,e,'crab_grip',{nx,nz});if(t){T.hit=t;T.G=u.grip}},u)},
  s3(S,u,c){u.act=.34;const {nx,nz,v}=c,dir=u.dir;S.shield(u,u.maxhp*v.shield,v.dur);fx(S,u,'crab_s3',{nx,nz,d:.3});charge(S,u,c,.3,e=>{S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow);fx(S,e,'crab_bump',{nx,nz})},.3);if(dir!==u.dir)S.at(.31,()=>{const t=S.pick(u,8,true,2);if(t)S.face(u,t.x,t.z)},u,false)},
  s2(S,u,c){const {v,I}=c;u.act=.5;u.immune=Math.max(u.immune,.5);const x=u.x,z=u.z;S.zone({k:'warn',x,z,r:I.r,dur:1.5,team:u.team});for(let i=0;i<v.n;i++)S.at(.35+i*.55,()=>{const r=I.r*(i+1)/v.n;fx(S,u,'crab_s2',{x,z,r,i});const l=S.foes(u,x,z,r);for(const e of l){S.hurt(u,e,D_(v,c),HIT);S.lift(e,v.lift);S.cc(e,'stun',v.lift);fx(S,e,'tossed',{d:v.lift})}},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<4&&(near.length>=2||c.hp/c.maxhp<.5))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)&&d<4.8)return S.cast(u,0,...aim(S,u,c,1e3,.2,D));if(S.ready(u,3)&&d<5&&(d>2||u.hp/u.maxhp<.6))return S.cast(u,3,...aim(S,u,c,16,.02,D))}},
 // ---------------- fighters
 zebra:{
  first(S,u){return u.combo%2?1:1+P(u).dmg},
  hit(S,u,t){const p=P(u),white=u.combo%2;fx(S,t,white?'zebra_white':'zebra_black',{});if(white)S.heal(u,u,u.maxhp*p.heal);if(!(u.stripe>S.t)||t.dead)return;const v=base(u,'s2');later(S,t,.12,()=>{fx(S,t,'zebra_echo',{});S.hurt(u,t,u.atk*(u.stripeK||v.share),{fx:'moon'})})},
  s1(S,u,c){u.act=.62;const {nx,nz,v,I}=c;for(let i=0;i<v.n;i++)S.at(.14+i*.17,()=>{fx(S,u,'zebra_s1',{nx,nz,r:I.r,i});for(const e of cone(S,u,nx,nz,I.r,.35)){S.hurt(u,e,D_(v,c)*(i===v.n-1?1.4:1),HIT);if(i===v.n-1)S.cc(e,'slow',v.t,v.slow)}},u)},
  s3(S,u,c){u.act=.32;const {nx,nz,v,I}=c,x=u.x,z=u.z;fx(S,u,'zebra_s3',{nx,nz,d:.28});charge(S,u,c,.28,e=>{S.hurt(u,e,D_(v,c),HIT);fx(S,e,'zebra_white',{})},.3);for(let i=0;i<4;i++){const q=S.valid(x+nx*I.range*i/3.2,z+nz*I.range*i/3.2,u);S.zone({k:'zebra_s3',x:q[0],z:q[1],nx,nz,r:I.r,dur:v.dur,u,every:.25,fn:w=>{for(const a of inside(S,u,w))run(a,v.ms,.4);for(const e of S.foes(u,w.x,w.z,w.r))S.cc(e,'slow',.4,v.slow)}})}},
  s2(S,u,c){const {v}=c;u.act=.2;u.stripe=S.t+v.dur;u.stripeK=v.share;S.buff_(u,'stripes',{as:v.as,dr:v.dr},v.dur);fx(S,u,'zebra_s2',{d:v.dur})},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<3.4&&(near.length>=2||c.hp/c.maxhp<.75))return S.cast(u,1,u.x,u.z);if(S.ready(u,3)&&d<6.6&&d>2.6)return S.cast(u,3,...aim(S,u,c,21,.02,D));if(S.ready(u,0)&&d<3.2)return S.cast(u,0,...aim(S,u,c,1e3,.2,D))}},
 lobster:{
  tick(S,u){const p=P(u);if(u.hp/u.maxhp<p.hp&&!(u.moltT>S.t)){u.moltT=S.t+p.cd;S.shield(u,Math.max(u.shield,u.maxhp*p.shield),p.dur);S.buff_(u,'molt',{as:p.as},p.dur);fx(S,u,'lobster_p',{d:p.dur})}},
  first(S,u){if(!(u.snap>S.t))return 1;u.snap=0;return 1+(u.snapK||0)},
  s1(S,u,c){u.act=.45;const {nx,nz,v,I}=c;S.at(.2,()=>{fx(S,u,'lobster_s1',{nx,nz,r:I.r});for(const e of cone(S,u,nx,nz,I.r,.35)){S.hurt(u,e,D_(v,c)*(1+v.miss*(1-e.hp/e.maxhp)),HIT);fx(S,e,'lobster_cut',{nx,nz})}},u)},
  s3(S,u,c){u.act=.28;const {nx,nz,v,I}=c;fx(S,u,'lobster_s3',{r:I.r});for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow)}S.dash(u,nx,nz,I.range,.26);u.snap=S.t+BLOW;u.snapK=v.dmg},
  s2(S,u,c){const {v,I}=c;u.act=.25;S.buff_(u,'boil',{ls:v.ls,ms:v.ms},v.dur);fx(S,u,'lobster_s2',{r:I.r,d:v.dur});const n=Math.round(v.dur*2);for(let i=1;i<=n;i++)S.at(i*.5,()=>hitAll(S,u,S.foes(u,u.x,u.z,I.r),D_(v,c),'burn'),u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<3.6&&(near.length>=2||u.hp/u.maxhp<.65||c.hp/c.maxhp<.6))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)&&d<3.4)return S.cast(u,0,...aim(S,u,c,1e3,.2,D));if(S.ready(u,3)&&d<2.6&&u.hp/u.maxhp<.35)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z);if(S.ready(u,3)&&d<6.5&&d>3.4)return S.cast(u,3,c.x,c.z)}},
 // ---------------- assassins
 spider:{dives:true,slay:weave,kill:weave,
  can(S,u,k){if(k!=='s1')return true;if(!calling(u)&&u.webs>0)return true;cant(S,u,calling(u)?'webwait':'web');return false},
  s1(S,u,c){const {v,I}=c;shootWeb(S,u,c.ax,c.az,I.r,v)},
  s3(S,u,c){u.act=.4;const {nx,nz,v,I}=c;S.at(.14,()=>{const T={};fx(S,u,'spider_s3',{nx,nz});S.shoot({k:'spider_s3',...shots(u,u.x,u.z,nx,nz,I,34,{stop:true,on:e=>{T.hit=e;S.hurt(u,e,D_(v,c),HIT);const d=near2(e,u),m=Math.max(.1,d-u.r-e.r-.4),ux=(e.x-u.x)/(d||1),uz=(e.z-u.z)/(d||1);S.dash(u,ux,uz,m,Math.max(.12,m/34));fx(S,e,'spider_pull',{pts:[[u.x,u.z],[e.x,e.z]]});u.cd=0},end:()=>{if(!T.hit)u.cds[3]*=1-v.miss}})})},u)},
  s2(S,u,c){u.act=.5;const {nx,nz,v}=c;u.immune=Math.max(u.immune,.34);fx(S,u,'spider_s2',{nx,nz,d:.3});charge(S,u,c,.3,e=>{if(e.kind!=='hero')return false;S.hurt(u,e,D_(v,c)*.35,HIT);S.cc(e,'stun',v.stun);fx(S,e,'spider_cocoon',{d:v.stun});later(S,e,v.stun,()=>{if(u.dead)return;fx(S,e,'spider_s2_hit',{});S.hurt(u,e,D_(v,c)*.65*(1+v.miss*(1-e.hp/e.maxhp)),HIT)});u.cd=0;return true},.3)},
  flee(S,u,near){if(!S.ready(u,0)||calling(u)||!u.webs)return false;const e=near[0],d=near2(e,u);return d<7&&S.cast(u,0,u.x+(u.x-e.x)*8/(d||1),u.z+(u.z-e.z)*8/(d||1))},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<5.6&&(c.hp/c.maxhp<.7||near.length>1))return S.cast(u,1,...aim(S,u,c,20,.02,D));if(S.ready(u,3)&&d<8.2&&d>2)return S.cast(u,3,...aim(S,u,c,34,.14,D));// a web carries her right into the enemies: far away only for somebody weakened; close by it holds whoever she is fighting, best with one left for the way out
   const hp=u.hp/u.maxhp,back=near.length>al.length?.6:.4;if(S.ready(u,0)&&!calling(u)&&u.webs>0){if(hp<back&&d<5.5)return S.cast(u,0,u.x+(u.x-c.x)*8/(d||1),u.z+(u.z-c.z)*8/(d||1));if(d<3.6?!(c.slowT>.3)&&(u.webs>1||c.hp/c.maxhp<.5):d<8.5&&c.hp/c.maxhp<.6&&hp>.45&&near.length<=al.length+1)return S.cast(u,0,...aim(S,u,c,1e3,d<3.6?.2:.6,D))}}},
 swallow:{dives:true,
  tick(S,u){const p=P(u);if(u.swift)return;u.flown=(u.flown||0)+walked(u,'flownAt');if(u.flown>=p.need){u.flown=0;u.swift=true;fx(S,u,'swallow_p',{})}if(u.again&&u.again<=S.t)shut(S,u,0)},
  first(S,u){return u.swift?1+P(u).dmg:1},
  dmg(S,u,t){return t.air>S.t?1+P(u).air:1},
  hit(S,u,t){if(!u.swift)return;u.swift=false;u.flown=0;const p=P(u);run(u,p.ms,p.t);fx(S,t,'swallow_cut',{nx:dsin(u.dir),nz:dcos(u.dir)})},
  s1(S,u,c){u.act=.26;const {nx,nz,v,I}=c,second=u.again>S.t;let got=false;fx(S,u,'swallow_s1',{nx,nz,d:.22});charge(S,u,c,.22,e=>{S.hurt(u,e,D_(v,c),HIT);fx(S,e,'swallow_cut',{nx,nz});if(e.kind==='hero')got=true},.3);if(second){shut(S,u,0);return}S.at(.24,()=>{if(got)open(S,u,0,I,v.again)},u,false)},
  s3(S,u,c){const {v,I}=c;u.act=v.dur;u.safe=S.t+v.dur;fx(S,u,'swallow_s3',{r:I.r,d:v.dur});S.at(v.dur,()=>{fx(S,u,'swallow_s3_hit',{r:I.r});for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow)}},u,false)},
  s2(S,u,c){const {nx,nz,v,I}=c,x=u.x,z=u.z,T=.3;u.act=T*2+.12;u.immune=Math.max(u.immune,T*2+.1);fx(S,u,'swallow_s2',{nx,nz,d:T*2+.1});charge(S,u,c,T,e=>{S.hurt(u,e,D_(v,c),HIT);fx(S,e,'swallow_cut',{nx,nz})},.3);
   S.at(T+.07,()=>{const dx=x-u.x,dz=z-u.z,d=hyp(dx,dz);if(d<.4)return;const bx=dx/d,bz=dz/d;charge(S,u,{nx:bx,nz:bz,I:{...I,range:d}},T,e=>{S.hurt(u,e,D_(v,c)*v.back,HIT);fx(S,e,'swallow_cut',{nx:bx,nz:bz})},.3);if(u.push)u.push.t=T-.01},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<7.5&&(c.hp/c.maxhp<.65||near.length>1))return S.cast(u,1,...aim(S,u,c,28,.02,D));if(S.ready(u,0)&&d<5.5)return S.cast(u,0,...aim(S,u,c,25,.02,D));if(S.ready(u,3)&&d<3&&S.t-u.lastHit<1)return S.cast(u,3,u.x,u.z)}},
 // ---------------- mages
 moth:{poke:[19,.22],
  // instead of going down: a cocoon that nobody can hurt at first, then a small target that must last until it opens
  last(S,u){const p=P(u);if(u.cocoon||u.cocoonT>S.t)return false;const d=p.safe+p.hatch;S.breakOff(u);if(u.ride)unseat(S,u,d);if(u.horn)dropHorn(S,u);
   // whatever was about to happen by her own hand does not happen any more, and nothing sticks to silk
   S.q=S.q.filter(e=>e.u!==u);u.push=null;u.stun=u.root=u.mute=u.blind=u.slowT=u.hasteT=0;u.recall=u.hide=0;u.shield=0;
   u.cocoon={at:S.t,end:S.t+d,d};u.cocoonT=S.t+p.rest;u.hp=u.maxhp*p.egg;u.safe=S.t+p.safe;u.immune=Math.max(u.immune,d);u.act=d;u.actMove=false;u.hornT=Math.max(u.hornT||0,S.t+d);S.emit('cocoon',{id:u.id,x:u.x,z:u.z,d});fx(S,u,'moth_spin',{});return true},
  // friends may mend the cocoon, but never beyond its size
  tick(S,u){const C=u.cocoon;if(!C)return;const p=P(u);u.hp=Math.min(u.hp,u.maxhp*p.egg);if(S.t<C.end){u.act=Math.max(u.act,.05);return}u.cocoon=null;u.act=0;u.hp=u.maxhp*p.back;fx(S,u,'moth_hatch',{})},
  struck(S,u,t){if(!u.flaring&&t.kind!=='minion')dust(S,u,t)},
  s1(S,u,c){u.act=.42;const {nx,nz,v,I}=c;S.at(.22,()=>S.shoot({k:'moth_s1',...shots(u,u.x,u.z,nx,nz,I,19,{stop:true,end:p=>{fx(S,u,'moth_s1_hit',{x:p.x,z:p.z,r:v.cloud});cloud(S,u,'moth_cloud',p.x,p.z,v.cloud,v.dur,own(v,c,'dd','ddl','dda'),0)},on:e=>S.hurt(u,e,D_(v,c),HIT)})}),u)},
  s3(S,u,c){u.act=.26;const {nx,nz,v,I}=c;fx(S,u,'moth_s3',{nx,nz,d:.24});cloud(S,u,'moth_cloud',u.x,u.z,I.r,v.dur,D_(v,c),v.slow);S.dash(u,nx,nz,I.range,.24)},
  s2(S,u,c){u.act=.55;const {v,I,ax,az}=c;S.zone({k:'warn',x:ax,z:az,r:I.r,dur:.4,team:u.team});S.at(.4,()=>{fx(S,u,'moth_s2',{x:ax,z:az,r:I.r,d:v.dur});const got=new Set();S.zone({k:'moth_s2',x:ax,z:az,r:I.r,dur:v.dur,u,every:.4,fn:w=>{for(const e of S.foes(u,w.x,w.z,w.r)){u.flaring=got.has(e);S.hurt(u,e,D_(v,c),HIT);u.flaring=false;got.add(e);const d=hyp(e.x-w.x,e.z-w.z);if(d>.6)S.shove(e,w.x-e.x,w.z-e.z,Math.min(d-.3,v.pull),.2)}}});
    S.at(v.dur+.05,()=>{fx(S,u,'moth_s2_hit',{x:ax,z:az,r:I.r});hitAll(S,u,S.foes(u,ax,az,I.r),own(v,c,'end','endl','enda'))},null)},null)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&d<3.2)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z);if(S.ready(u,1)&&d<10&&(count(near,c.x,c.z,3.6)>=2||c.hp/c.maxhp<.6||c.stun>.4||c.root>.4))return S.cast(u,1,...aim(S,u,c,1e3,.6,D));if(S.ready(u,0)&&d<8.8)return S.cast(u,0,...aim(S,u,c,19,.22,D))}},
 jellyfish:{noPoke:true, // what she lets go is slow: it is placed, not thrown at somebody
  hit(S,u,t){const p=P(u),l=S.foes(u,t.x,t.z,p.r).filter(e=>e!==t).sort((a,b)=>(b.kind==='hero')-(a.kind==='hero')||near2(a,t)-near2(b,t)).slice(0,p.n);for(const e of l){fx(S,t,'jelly_arc',{pts:[[t.x,t.z],[e.x,e.z]]});S.hurt(u,e,u.atk*p.k,{fx:'spark'})}},
  can(S,u,k){if(k!=='s3'||adrift(u).length)return true;cant(S,u,'jelly');return false},
  s1(S,u,c){u.act=.32;const {nx,nz,v,I}=c;S.at(.16,()=>{const L=adrift(u),life=u.lives||0,p=S.valid(u.x+nx*.9,u.z+nz*.9,u);while(L.length>=v.n)burst(S,u,L.shift());fx(S,u,'jellyfish_s1',{nx,nz});
   // it drifts as far as the skill reaches, or up to a wall, and hovers there for the rest of its time
   L.push(S.zone({k:'jelly_drift',one:true,x:p[0],z:p[1],nx,nz,r:I.r,dur:v.dur,left:I.range,u,every:.1,fn:w=>{if(u.dead||(u.lives||0)!==life)return burst(S,u,w);if(w.left>0){const d=v.drift*.1,x=w.x+nx*d,z=w.z+nz*d;w.left-=d;if(S.sd(x,z)<-.6&&S.solid.every(q=>q.dead||hyp(q.x-x,q.z-z)>q.r+.8)){w.x=x;w.z=z}else w.left=0}
    if(w.n%5===0)for(const e of S.foes(u,w.x,w.z,w.r)){fx(S,e,'jelly_bolt',{pts:[[w.x,w.z],[e.x,e.z]]});S.hurt(u,e,D_(v,c),HIT)}}}));u.jellies=L},u)},
  s3(S,u){const L=adrift(u),w=L[Math.min(L.length-1,Math.floor(S.rnd()*L.length))];if(!w)return;u.act=.12;const x=u.x,z=u.z,p=S.valid(w.x,w.z,u);w.x=x;w.z=z;burst(S,u,w);u.push=null;u.x=p[0];u.z=p[1];fx(S,u,'jelly_trade',{pts:[[x,z],p]});fx(S,u,'jelly_swap',{})},
  s2(S,u,c){u.act=.5;const {v,I,ax,az}=c,got=new Set();S.at(.3,()=>{fx(S,u,'jellyfish_s2',{x:ax,z:az,r:I.r,d:v.dur});S.zone({k:'jellyfish_s2',x:ax,z:az,r:I.r,dur:v.dur,u,every:9,fn:()=>{}});for(let i=0;i<v.n;i++)S.at(.1+i*(v.dur-.3)/v.n,()=>{const l=S.foes(u,ax,az,I.r).sort((a,b)=>(b.kind==='hero')-(a.kind==='hero')||got.has(a)-got.has(b)||a.id-b.id);if(!l.length)return;const e=l[i%Math.min(l.length,3)],a=i*2.4;S.shoot({k:'jellyfish_s2',u,x:ax+dsin(a)*I.r*.7,z:az+dcos(a)*I.r*.7,home:e,sp:13,life:2,one:true,end:()=>{if(e.dead)return;S.hurt(u,e,D_(v,c)*softer(got,e,.5),HIT);S.cc(e,'slow',v.t,v.slow);fx(S,e,'jelly_zap',{})}})},null)},u,false)},
  flee(S,u,near){const L=adrift(u),e=near[0],d=near2(e,u);return S.ready(u,3)&&L.length>0&&L.every(w=>near2(w,e)>d+2.5)&&S.cast(u,3,u.x,u.z)},
  care(S,u,al,near){if(near.length||!S.ready(u,0)||u.mp<u.maxmp*.55||adrift(u).length>1)return;const l=S.foes(u,u.x,u.z,8).filter(e=>e.kind==='minion'||e.kind==='mon');if(l.length>2)S.cast(u,0,l[1].x,l[1].z)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<10&&(count(near,c.x,c.z,4)>=2||c.hp/c.maxhp<.6))return S.cast(u,1,...aim(S,u,c,1e3,.6,D));if(S.ready(u,0)&&d<8.4)return S.cast(u,0,c.x,c.z)}},
 // ---------------- archers
 giraffe:{poke:[30,.26],
  tick(S,u){const A=u.perch;
   // in the air the stick turns the bow; the direction is fixed a moment before each arrow, when the others see its line
   if(A){const I=u.in,m=A.turn*TICK;if(u.human&&hyp(I.x,I.z)>.3){let d=datan2(I.x,I.z)-A.a;d=datan2(dsin(d),dcos(d));A.a+=Math.max(-m,Math.min(m,d))}u.dir=A.a;if(S.t>=A.end-1e-6||u.stun>0){u.perch=null;A.land()}}
   if(u.tallL===u.lvl)return;u.tallL=u.lvl;const p=P(u);u.range=HEROES.giraffe.range+Math.min(p.max,p.r*(u.lvl-1))},
  s1(S,u,c){u.act=.5;const {nx,nz,v,I}=c;S.at(.28,()=>{const x=u.x,z=u.z;fx(S,u,'giraffe_shot',{nx,nz});S.shoot({k:'giraffe_s1',...shots(u,x,z,nx,nz,I,30,{stop:true,on:e=>{const f=Math.min(1,hyp(e.x-x,e.z-z)/I.range);S.hurt(u,e,D_(v,c)*(1+v.far*f),HIT);fx(S,e,'giraffe_s1_hit',{r:1+f})}})})},u)},
  s3(S,u,c){u.act=.42;const {nx,nz,v,I}=c;S.at(.18,()=>{fx(S,u,'giraffe_s3',{nx,nz,r:I.r});for(const e of cone(S,u,nx,nz,I.r,.1)){S.hurt(u,e,D_(v,c),HIT);S.shove(e,e.x-u.x,e.z-u.z,v.push,.24);S.cc(e,'slow',v.t,v.slow)}},u)},
  s2(S,u,c){const {v,I}=c,got=new Set(),life=u.lives||0,A=u.perch={from:S.t+.6,end:S.t+v.dur,span:v.dur,a:datan2(c.nx,c.nz),turn:v.turn,land(){A.done=true;u.act=Math.min(u.act,.12);u.air=S.t}},up=()=>!A.done&&!u.dead&&(u.lives||0)===life;
   u.act=v.dur;S.lift(u,v.dur);fx(S,u,'giraffe_s2',{d:v.dur,P:A});
   for(let i=0;i<v.n;i++){const t=v.first+i*v.gap;let nx,nz;
    S.at(t-.35,()=>{if(!up())return;const e=u.human?null:S.pick(u,I.range,true,2)||S.pick(u,I.range);if(e){const [x,z]=aim(S,u,e,v.sp,.35,1);A.a=datan2(x-u.x,z-u.z)}nx=dsin(A.a);nz=dcos(A.a);fx(S,u,'giraffe_aim',{nx,nz,len:I.range,r:I.r})},u,false);
    S.at(t,()=>{if(!up()||nx==null)return;fx(S,u,'giraffe_bow',{nx,nz});S.shoot({k:'giraffe_s2',...shots(u,u.x,u.z,nx,nz,I,v.sp,{pierce:true,on:e=>{S.hurt(u,e,D_(v,c)*softer(got,e,v.more),HIT);fx(S,e,'giraffe_s2_hit',{r:I.r})}})})},u,false)}},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&d<3.4)return S.cast(u,3,c.x,c.z);if(S.ready(u,1)&&d<14&&(near.length>=2||c.hp/c.maxhp<.5||c.stun>.4||c.root>.4))return S.cast(u,1,...aim(S,u,c,1e3,.8,D));if(S.ready(u,0)&&d<12)return S.cast(u,0,...aim(S,u,c,30,.28,D))}},
 kingfisher:{poke:[38,.18],
  first(S,u,t){const p=P(u);return t.hp/t.maxhp>p.hp?1+p.dmg:1},
  s1(S,u,c){u.act=.42;const {nx,nz,v,I}=c;S.at(.2,()=>{fx(S,u,'kingfisher_shot',{nx,nz});S.shoot({k:'kingfisher_s1',...shots(u,u.x,u.z,nx,nz,I,38,{pierce:true,on:e=>{S.hurt(u,e,D_(v,c),HIT);fx(S,e,'kingfisher_cut',{nx,nz});if(e.kind==='hero')u.cds[0]=Math.max(.3,u.cds[0]-v.back)}})})},u)},
  s3(S,u,c){u.act=.26;const {nx,nz,v,I}=c,x=u.x,z=u.z;S.dash(u,nx,nz,I.range,.24);S.buff_(u,'skim',{as:v.as},v.t);fx(S,u,'kingfisher_s3',{nx,nz,d:.24});for(let i=0;i<3;i++){const q=S.valid(x+nx*I.range*i/2.4,z+nz*I.range*i/2.4,u);S.zone({k:'kingfisher_s3',x:q[0],z:q[1],r:I.r,dur:v.dur,u,every:.25,fn:w=>{for(const e of S.foes(u,w.x,w.z,w.r))S.cc(e,'slow',.4,v.slow)}})}},
  s2(S,u,c){const {v,I}=c;u.act=v.dur;u.actMove=true;S.buff_(u,'volleyrun',{ms:v.ms},v.dur);fx(S,u,'kingfisher_s2',{d:v.dur});for(let i=0;i<v.n;i++)S.at(.15+i*(v.dur-.2)/v.n,()=>{if(u.stun>0)return;const l=S.foes(u,u.x,u.z,I.range).filter(e=>S.visible(e,u.team)),H=l.filter(e=>e.kind==='hero'),e=(H.length?H:l).sort((a,b)=>near2(a,u)-near2(b,u))[0];if(e)S.shoot({k:'kingfisher_s2',u,x:u.x,z:u.z,home:e,sp:34,life:1,one:true,end:()=>{if(!e.dead)S.hurt(u,e,D_(v,c),HIT)}})},u,false);S.at(v.dur,()=>{u.actMove=false},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&d<3.4)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z);if(S.ready(u,1)&&d<7.6&&(near.length>=2||c.hp/c.maxhp<.7))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)&&d<9.6)return S.cast(u,0,...aim(S,u,c,38,.2,D))}},
 // ---------------- supports
 bee:{support:true,
  s1(S,u,c){u.act=.4;const {nx,nz,v,I}=c;S.at(.18,()=>{const x=u.x,z=u.z,sp=20;let done=false;const p=S.shoot({k:'bee_s1',...shots(u,x,z,nx,nz,I,sp,{stop:true,on:e=>{if(done)return;done=true;S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow);fx(S,e,'bee_stuck',{d:v.t})}})});
    // friends are checked along the way, just ahead of the ball, so that whoever stands closer gets it
    const n=Math.round(I.range/sp/.034);for(let i=1;i<=n;i++)S.at(i*.034,()=>{if(done)return;const a=S.heroes.find(h=>h!==u&&h.team===u.team&&!h.dead&&!h.held&&hyp(h.x-p.x,h.z-p.z)<I.r+h.r);if(!a)return;done=true;p.life=0;p.on=null;honey(S,u,a,own(v,c));fx(S,a,'honeyed',{})},null)},u)},
  s3(S,u,c){u.act=.25;const {v,I}=c,a=friendAt(S,u,c.ax,c.az,I.range,{self:true})||u;if(a!==u)S.face(u,a.x,a.z);S.shield(a,own(v,c,'shield','sl','sa')*S.mercy(u),v.dur);fx(S,a,'bee_s3',{r:I.r,d:v.dur});const life=a.lives||0,n=Math.round(v.dur*2);for(let i=1;i<=n;i++)S.at(i*.5,()=>{if(a.dead||a.held||(a.lives||0)!==life)return;hitAll(S,u,S.foes(u,a.x,a.z,I.r),D_(v,c),'sting')},null)},
  s2(S,u,c){u.act=.5;const {v,I,ax,az}=c;S.at(.28,()=>{fx(S,u,'bee_s2',{x:ax,z:az,r:I.r,d:v.dur});S.zone({k:'bee_s2',x:ax,z:az,r:I.r,dur:v.dur,u,every:.5,fn:w=>{for(const a of inside(S,u,w)){honey(S,u,a,own(v,c));S.buff_(a,'hive',{dr:v.dr},.75)}for(const e of S.foes(u,w.x,w.z,w.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',.7,v.slow)}}})},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<8&&(near.length>=2||al.some(a=>a.hp/a.maxhp<.5))){const w=weakest(S,u,7)[0]||u;return S.cast(u,1,w.x,w.z)}if(S.ready(u,3)){const w=al.filter(a=>near2(a,u)<7.5&&S.t-a.lastHit<1.5).sort((a,b)=>a.hp/a.maxhp-b.hp/b.maxhp)[0];if(w)return S.cast(u,3,w.x,w.z)}if(S.ready(u,0)&&d<7.6)return S.cast(u,0,...aim(S,u,c,20,.18,D))},
  care(S,u,al){if(!S.ready(u,0))return;const w=al.filter(a=>a!==u&&a.hp/a.maxhp<.7&&near2(a,u)<7).sort((a,b)=>a.hp/a.maxhp-b.hp/b.maxhp)[0];if(w)S.cast(u,0,w.x,w.z)}},
 hamster:{support:true,
  tick(S,u,dt){const p=P(u);if((u.nuts||0)<p.max&&(u.nutT=(u.nutT||0)+dt)>=p.every){u.nutT=0;u.nuts=(u.nuts||0)+1}if(!u.nuts||u.tossT>S.t)return;u.tossT=S.t+.5;const a=allies(S,u,p.r).filter(h=>!h.held&&h.hp/h.maxhp<p.hp&&S.t-h.lastHit<8).sort((a,b)=>a.hp/a.maxhp-b.hp/b.maxhp)[0];if(!a)return;u.nuts--;u.tossT=S.t+1.5;const h=p.h+p.hl*u.lvl+p.ha*power(u);S.shoot({k:'hamster_p',u,x:u.x,z:u.z,lob:1,tx:a.x,tz:a.z,life:.35,end:()=>{if(a.dead||a.held)return;S.heal(u,a,h);fx(S,a,'snacked',{})}})},
  s1(S,u,c){u.act=.28;const {v,I}=c,a=friendAt(S,u,c.ax,c.az,I.range,{self:true})||u;if(a!==u)S.face(u,a.x,a.z);S.at(.12,()=>S.shoot({k:'hamster_s1',u,x:u.x,z:u.z,lob:1,tx:a.x,tz:a.z,life:.26,end:()=>{if(a.dead||a.held)return;S.heal(u,a,own(v,c));run(a,v.ms,v.t);fx(S,a,'hamster_s1',{d:v.t})}}),u,false)},
  s3(S,u,c){u.act=.45;const {nx,nz,v}=c;fx(S,u,'hamster_s3',{nx,nz,d:.4});charge(S,u,c,.4,e=>{S.hurt(u,e,D_(v,c),HIT);if(e.kind!=='hero')return false;S.cc(e,'stun',v.stun);S.shove(e,nx,nz,1.2,.18);fx(S,e,'hamster_s3_hit',{nx,nz});return true})},
  s2(S,u,c){u.act=.45;const {v,I}=c;S.at(.25,()=>{fx(S,u,'hamster_s2',{r:I.r});for(const a of allies(S,u,I.r))if(!a.held){S.heal(u,a,own(v,c));S.shield(a,a.maxhp*v.shield*S.mercy(u),v.dur);S.buff_(a,'feast',{as:v.as},v.dur);fx(S,a,'feasted',{d:v.dur})}},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&(al.filter(a=>a.hp/a.maxhp<.6&&near2(a,u)<6.5).length>=2||u.hp/u.maxhp<.35))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)){const w=weakest(S,u,8)[0];if(w&&w.hp/w.maxhp<.7)return S.cast(u,0,w.x,w.z)}if(S.ready(u,3)&&d<6&&al.length>1)return S.cast(u,3,...aim(S,u,c,16,.02,D))},
  care(S,u){if(!S.ready(u,0))return;const w=weakest(S,u,8)[0];if(w&&w.hp/w.maxhp<.65)S.cast(u,0,w.x,w.z)}},
 // ---------------- drivers
 pig:{poke:[1e3,.62],
  tick(S,u,dt){const r=u.ride;if(!r||r.hp<=0)return;const p=P(u);if(u.hp<u.maxhp)u.hp=Math.min(u.maxhp,u.hp+u.maxhp*p.heal*dt*S.mended(u));if(r.hp<r.maxhp)r.hp=Math.min(r.maxhp,r.hp+r.maxhp*p.fix*dt);if(!(u.draftT>S.t)){u.draftT=S.t+.4;S.buff_(u,'updraft',{ms:p.ms},.6)}},
  s1(S,u,c){u.act=.35;const {v,I,ax,az}=c;S.zone({k:'warn',x:ax,z:az,r:I.r,dur:.62,team:u.team});fx(S,u,'pig_call',{});S.at(.62,()=>{fx(S,u,'pig_s1_hit',{x:ax,z:az,r:I.r});hitAll(S,u,S.foes(u,ax,az,I.r),D_(v,c));for(const a of S.heroes)if(a.team===u.team&&!a.dead&&!a.held&&hyp(a.x-ax,a.z-az)<I.r+.8){S.heal(u,a,own(v,c));fx(S,a,'snacked',{})}},null)},
  s3(S,u,c){u.act=.3;const {v,I}=c;S.at(.12,()=>{fx(S,u,'pig_s3',{r:I.r,d:v.t});const l=S.foes(u,u.x,u.z,I.r);hitAll(S,u,l,D_(v,c));away(S,u,l,u.x,u.z,v.push,.24);run(u,v.ms,v.t)},u,false)},
  s2(S,u,c){u.act=.45;const {nx,nz,v,I}=c,x=u.x,z=u.z,got=new Set();fx(S,u,'pig_s2',{nx,nz,len:I.range});for(let i=0;i<v.n;i++){const f=2+i*(I.range-2)/(v.n-1),tx=x+nx*f,tz=z+nz*f,t=.55+i*.14;S.zone({k:'warn',x:tx,z:tz,r:I.r,dur:t,team:u.team});S.at(t,()=>{fx(S,u,'pig_s2_hit',{x:tx,z:tz,r:I.r});for(const e of S.foes(u,tx,tz,I.r)){S.hurt(u,e,D_(v,c)*softer(got,e,.6),HIT);S.cc(e,'slow',v.t,v.slow)}},null)}},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&d<3.2)return S.cast(u,3,u.x,u.z);if(S.ready(u,1)&&d<11&&(near.length>=2||c.hp/c.maxhp<.55||c.stun>.4))return S.cast(u,1,...aim(S,u,c,1e3,.8,D));if(S.ready(u,0)&&d<8.8)return S.cast(u,0,...aim(S,u,c,1e3,.62,D))}},
 cheetah:{
  tick(S,u,dt){const p=P(u);if(u.stun>0||u.root>0){u.rev=0;return}const moved=walked(u,'revAt')>.02;u.stop=moved?0:(u.stop||0)+dt;if(u.stop>.6)u.rev=0;else if(moved){const was=u.rev||0;u.rev=Math.min(p.t,was+dt);if(was<p.t&&u.rev>=p.t){u.geared=true;fx(S,u,'cheetah_p',{})}}if(u.rev>=p.t&&!(u.revB>S.t)){u.revB=S.t+.25;S.buff_(u,'topgear',{ms:p.ms},.4)}},
  first(S,u){if(!u.geared)return 1;u.geared=false;return 1+P(u).dmg},
  s1(S,u,c){u.act=.36;const {nx,nz,v,I}=c;fx(S,u,'cheetah_s1',{nx,nz,d:.22,r:I.r});S.dash(u,nx,nz,I.range,.22);S.at(.2,()=>{fx(S,u,'cheetah_s1_hit',{r:I.r});for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow)}},u,false)},
  s3(S,u,c){const {v,I}=c;u.act=.08;let done=false;run(u,v.ms,v.dur);fx(S,u,'cheetah_s3',{d:v.dur});const n=Math.round(v.dur/.1);for(let i=1;i<=n;i++)S.at(i*.1,()=>{if(done)return;const e=S.foes(u,u.x+dsin(u.dir)*.6,u.z+dcos(u.dir)*.6,I.r+(u.ride?.8:0)).find(e=>e.kind==='hero');if(!e)return;done=true;S.hurt(u,e,D_(v,c),HIT);S.cc(e,'stun',v.stun);fx(S,e,'cheetah_ram',{nx:dsin(u.dir),nz:dcos(u.dir)})},u,false)},
  can(S,u,k){if(k!=='s2'||!u.ride)return true;cant(S,u,'foot');return false},
  s2(S,u,c){const {v,I}=c,T=.28,g=.15,p=jump(S,u,c,T),all=T+v.n*g;u.act=all+.2;u.immune=Math.max(u.immune,all+.1);S.buff_(u,'lap',{dr:.4},all+.1);S.zone({k:'warn',x:p[0],z:p[1],r:I.r,dur:all,team:u.team});fx(S,u,'cheetah_s2',{x:p[0],z:p[1],r:I.r,d:all});
   for(let i=0;i<v.n;i++)S.at(T+i*g,()=>{const a=(i+1)*1.05,q=S.valid(p[0]+dsin(a)*I.r*.6,p[1]+dcos(a)*I.r*.6,u);u.push={vx:(q[0]-u.x)/g,vz:(q[1]-u.z)/g,t:g,own:true};fx(S,u,'cheetah_lap',{x:p[0],z:p[1],r:I.r,i});hitAll(S,u,S.foes(u,p[0],p[1],I.r),D_(v,c))},u,false);
   S.at(all+.05,()=>{fx(S,u,'cheetah_s2_hit',{x:p[0],z:p[1],r:I.r});hitAll(S,u,S.foes(u,p[0],p[1],I.r),own(v,c,'end','endl','enda'))},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&!u.ride&&d<7&&(near.length>=2||c.hp/c.maxhp<.6))return S.cast(u,1,...aim(S,u,c,1e3,.3,D));if(S.ready(u,3)&&d<8&&d>2.5)return S.cast(u,3,c.x,c.z);if(S.ready(u,0)&&d<5.4)return S.cast(u,0,...aim(S,u,c,20,.02,D))}}};
