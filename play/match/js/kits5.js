// Kits of the fifth roster (numbers in roster5.js, pictures in fxdata5.js). The hooks are described at the top of kits.js.
import { BLOW } from './blow.js';
import { dsin, dcos } from './dmath.js';
import { hyp, D_, P, hitAll, allies, weakest, count, aim, line, friendAt, power } from './kitlib.js';
import { fx, HIT, run, own, cone, charge, jump, near2 } from './kits3.js';
import { HEROES } from './data.js';
import { rig } from './rides.js';
import { canFly, takeOff } from './flight.js';
import { hurtBy, free, away, inside, steer, walked, still, open, shut, lapse } from './kits4.js';
/** Damage over time once a second. `m` is where the target keeps the end of the effect, so that a new dose only starts the time again. */
function burn(S,u,t,D,n){if(t.dead)return;const m=t.burns||={},life=t.lives||0,on=m[u.id]>S.t;m[u.id]=S.t+n;fx(S,t,'burning',{d:n});if(on)return;
  const go=()=>{if(t.dead||(t.lives||0)!==life||S.t>m[u.id]+.3)return;S.hurt(u,t,D,{skill:true,fx:'burn'});S.at(1,go,null)};S.at(1,go,null)}
/** Shark: a wound that gets deeper with every bite. */
function bleed(S,u,t){const p=P(u),m=t.cuts||={},o=m[u.id],life=t.lives||0,on=o&&o.t>S.t&&o.life===life,n=on?Math.min(p.max,o.n+1):1;m[u.id]={n,t:S.t+p.t,life};if(!on||n===p.max&&o.n<n)fx(S,t,'bleeding',{d:p.t});if(on)return;
  const go=()=>{const c=m[u.id];if(t.dead||(t.lives||0)!==life||S.t>c.t+.05)return;S.hurt(u,t,(p.d+p.l*u.lvl+p.a*power(u))*c.n,{skill:true,fx:'bleed'});S.at(1,go,null)};S.at(1,go,null)}
const bleeds=(S,u,t)=>t.cuts?.[u.id]?.t>S.t&&t.cuts[u.id].life===(t.lives||0);
/** Repairs the vehicle of `a` by a share of its full health. */
const mend=(a,k)=>{const r=a.ride;if(r&&r.hp>0&&r.hp<r.maxhp)r.hp=Math.min(r.maxhp,r.hp+r.maxhp*k)};
/** Red panda: whoever he helps gets a tail wind. */
const breeze=(S,u,a)=>{const p=P(u);if(a!==u)run(a,p.ms,p.t)};
/** Tells the player, at most once a second, why a skill did not start. */
const cant=(S,u,why)=>{if(u.noShot>S.t)return;u.noShot=S.t+1;S.emit('noshot',{id:u.id,why})};
/** Red panda: whom the kite picks up. */
export const flyer=(S,u,x,z,R)=>friendAt(S,u,x,z,R,{self:true,fits:canFly});
/** The unchanged numbers of a skill, for hooks that run outside of a cast. */
const base=(u,k='s1')=>HEROES[u.hero][k].v;
const shots=(u,x,z,nx,nz,I,sp,o)=>({u,x:x+nx*.8,z:z+nz*.8,vx:nx*sp,vz:nz*sp,r:I.r,life:I.range/sp,line:true,hits:new Set(),dmg:0,...o});

export const KITS5={
 // ---------------- tanks
 hippo:{
  tick(S,u,dt){if(u.hp>=u.maxhp)return;u.hp=Math.min(u.maxhp,u.hp+u.maxhp*P(u).heal*dt*S.mended(u));if(!(u.mudT>S.t)){u.mudT=S.t+3;fx(S,u,'hippo_p',{})}},
  s1(S,u,c){u.act=.55;const {nx,nz,v,I}=c;S.at(.26,()=>{fx(S,u,'hippo_s1',{nx,nz,r:I.r});for(const e of cone(S,u,nx,nz,I.r,.35)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow)}},u)},
  s3(S,u,c){u.act=.7;const {nx,nz,v,I}=c;S.at(.36,()=>{fx(S,u,'hippo_s3',{nx,nz});S.shoot({k:'hippo_s3',...shots(u,u.x,u.z,nx,nz,I,13,{pierce:true,on:e=>{S.hurt(u,e,D_(v,c),HIT);S.shove(e,nx,nz,v.push,.36);fx(S,e,'lifted',{d:.36});const life=e.lives||0;S.at(.36,()=>{if(!e.dead&&(e.lives||0)===life){S.cc(e,'stun',v.stun);fx(S,e,'hippo_s3_hit',{r:1.6})}},null)}})})},u)},
  // the ball is slow enough to walk away from; whoever it touches carries the water along
  s2(S,u,c){u.act=.75;const {nx,nz,v,I}=c;S.at(.42,()=>{fx(S,u,'hippo_s2',{nx,nz});S.shoot({k:'hippo_s2',...shots(u,u.x,u.z,nx,nz,I,v.sp,{pierce:true,on:e=>{S.hurt(u,e,D_(v,c),HIT);if(e.dead)return;S.cc(e,'mute',v.mute);fx(S,e,'hippo_s2_hit',{r:1.6})}})})},u)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<8&&(near.length>=2||c.hp/c.maxhp<.6))return S.cast(u,1,...aim(S,u,c,6.5,.42,D));if(S.ready(u,3)&&d<8)return S.cast(u,3,...aim(S,u,c,13,.36,D));if(S.ready(u,0)&&d<3.5)return S.cast(u,0,...aim(S,u,c,1e3,.26,D))}},
 walrus:{
  cast(S,u){const p=P(u);u.floe=u.floeT>S.t?Math.min(p.max,u.floe+1):1;u.floeT=S.t+p.t;S.buff_(u,'floe',{armK:p.arm*u.floe,mrK:p.arm*u.floe},p.t);fx(S,u,'walrus_p',{d:p.t})},
  s1(S,u,c){u.act=.5;const {nx,nz,v,I}=c;S.at(.22,()=>{const x=u.x,z=u.z;fx(S,u,'walrus_s1',{nx,nz,len:I.range,r:I.r});for(const e of line(S,u,x,z,nx,nz,I.range,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',.8,v.slow)}
    for(let i=0;i<4;i++){const f=1+i*(I.range-1.2)/3;S.zone({k:'walrus_s1',x:x+nx*f,z:z+nz*f,r:I.r+.35,dur:v.dur,u,every:.25,fn:w=>{for(const e of S.foes(u,w.x,w.z,w.r))S.cc(e,'slow',.4,v.slow)}})}},u)},
  s3(S,u,c){u.act=.5;const {nx,nz,v,I}=c;S.at(.2,()=>{fx(S,u,'walrus_s3',{nx,nz,r:I.r});for(const e of cone(S,u,nx,nz,I.r,.3)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow);if(e.kind==='hero'){S.buff_(e,'chilled',{atkK:-v.weak},v.t);fx(S,e,'chilled',{d:v.t})}}},u)},
  s2(S,u,c){u.act=.55;u.immune=Math.max(u.immune,.55);const {v,I}=c;S.at(.3,()=>{const got=new Set();let last=new Set();fx(S,u,'walrus_s2',{r:I.r,d:v.dur});hitAll(S,u,S.foes(u,u.x,u.z,I.r),D_(v,c));
    S.zone({k:'walrus_s2',x:u.x,z:u.z,r:I.r,dur:v.dur,u,every:.1,fn:w=>{const now=new Set(S.foes(u,w.x,w.z,w.r));for(const e of last)if(!now.has(e)&&!e.dead&&!e.held&&!got.has(e)&&hyp(e.x-w.x,e.z-w.z)<w.r+3){got.add(e);S.hurt(u,e,own(v,c,'end','endl','enda'),HIT);S.shove(e,w.x-e.x,w.z-e.z,1.2,.12);S.cc(e,'stun',v.stun);fx(S,e,'frozen',{d:v.stun})}last=now}})},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<4.4&&(near.length>=2||c.hp/c.maxhp<.5)&&al.length)return S.cast(u,1,u.x,u.z);if(S.ready(u,0)&&d<7.6)return S.cast(u,0,...aim(S,u,c,1e3,.22,D));if(S.ready(u,3)&&d<4.4)return S.cast(u,3,...aim(S,u,c,1e3,.2,D))}},
 // ---------------- assassins
 leopard:{dives:true,
  first(S,u,t){if(t.kind!=='hero')return 1;const d=near2(t,u)||1;if((dsin(t.dir)*(u.x-t.x)+dcos(t.dir)*(u.z-t.z))/d>-.35)return 1;fx(S,t,'leopard_p',{});return 1+P(u).dmg},
  kill(S,u){u.cds[0]*=1-base(u).back},
  s1(S,u,c){u.act=.28;const {nx,nz,v}=c;fx(S,u,'leopard_s1',{nx,nz,d:.22});charge(S,u,c,.22,e=>{S.hurt(u,e,D_(v,c),HIT);fx(S,e,'leopard_cut',{nx,nz})},.3)},
  tick(S,u){const P=u.perch;if(P&&S.t>=P.end-1e-6){u.perch=null;S.ctx=P.c;P.land();S.ctx=null}},
  s3(S,u,c){const {v,I}=c;u.act=.1;u.hide=S.t+.3;u.seen=-99;S.zone({k:'leopard_s3',x:u.x,z:u.z,r:I.r,dur:v.dur,u,every:.1,fn:w=>{for(const e of S.foes(u,w.x,w.z,w.r)){S.cc(e,'slow',.3,v.slow);if(e.kind==='hero')S.buff_(e,'fogged',{as:-v.dull},.3)}if(u.dead||u.ride||hyp(u.x-w.x,u.z-w.z)>w.r)return;run(u,v.ms,.3);S.buff_(u,'mist',{as:v.as},.3);if(S.t-u.seen>.7){u.hide=S.t+.3;u.seen=-99}}})},
  // `perch` ends by itself or when the button is pressed again, see Sim.cast; the pictures watch it too
  s2(S,u,c){const {v,I}=c,P=u.perch={from:S.t+.25,end:S.t+v.dur,span:v.dur,c:S.ctx,land(){P.done=true;u.act=Math.min(u.act,.12);u.actMove=false;u.resist=0;u.hide=0;u.air=S.t;delete u.bf.canopy;S.recalc(u);fx(S,u,'leopard_s2_hit',{r:I.r});for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'root',v.root);fx(S,e,'rooted',{d:v.root})}}};
   u.act=v.dur;u.actMove=true;u.stun=u.root=u.slowT=0;u.immune=Math.max(u.immune,v.dur+.1);u.resist=.95;S.lift(u,v.dur);S.buff_(u,'canopy',{ms:v.ms},v.dur);u.hide=S.t+v.dur;u.seen=-99;fx(S,u,'leopard_s2',{r:I.r,d:v.dur,P});
   for(let i=1;i<Math.round(v.dur/.1);i++)S.at(i*.1,()=>{if(P.done)return;u.hide=S.t+.2;u.seen=-99;if(u.human)return;const t=S.pick(u,9,true,2);if(!t)return;if(near2(t,u)>1)steer(S,u,t);if(i>4&&near2(t,u)<I.r*.55)P.end=S.t},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<7&&(c.hp/c.maxhp<.7||near.length>1||u.hp/u.maxhp<.4))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)&&d<5.6)return S.cast(u,0,...aim(S,u,c,26,.02,D));if(S.ready(u,3)&&d<4)return S.cast(u,3,u.x,u.z)}},
 shark:{dives:true,
  hit(S,u,t){if(t.kind!=='tower'&&t.kind!=='core'&&!t.dead)bleed(S,u,t)},
  s1(S,u,c){u.act=.42;const {nx,nz,v}=c;u.immune=Math.max(u.immune,.36);fx(S,u,'shark_s1',{nx,nz,d:.36});charge(S,u,c,.36,e=>{S.hurt(u,e,D_(v,c),HIT);fx(S,e,'shark_bite',{nx,nz});if(e.kind!=='hero')return false;S.lift(e,v.lift);S.cc(e,'stun',v.lift);fx(S,e,'tossed',{d:v.lift});u.cd=0;return true})},
  s3(S,u,c){u.act=.36;const {v,I}=c;S.at(.12,()=>{fx(S,u,'shark_s3',{r:I.r});let h=0;for(const e of S.foes(u,u.x,u.z,I.r)){const k=bleeds(S,u,e)?2:1;h+=S.hurt(u,e,D_(v,c),HIT)*v.ls*k}if(h)S.heal(u,u,h)},u)},
  s2(S,u,c){u.act=.35;const {v,I,ax,az}=c;S.at(.2,()=>{fx(S,u,'shark_s2',{x:ax,z:az,r:I.r});S.zone({k:'shark_s2',x:ax,z:az,r:I.r,dur:v.dur,u,every:.5,fn:w=>{for(const e of S.foes(u,w.x,w.z,w.r)){S.hurt(u,e,D_(v,c),HIT);const d=hyp(e.x-w.x,e.z-w.z);if(d>.8)S.shove(e,w.x-e.x,w.z-e.z,Math.min(d-.4,v.pull),.22)}if(!u.dead&&hyp(u.x-w.x,u.z-w.z)<w.r+.5)S.buff_(u,'tidehunt',{ms:v.ms,as:v.as},.75)}})},u)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<6.5&&(near.length>1||c.hp/c.maxhp<.7))return S.cast(u,1,...aim(S,u,c,1e3,.3,D));if(S.ready(u,0)&&d<6.8&&d>1.8)return S.cast(u,0,...aim(S,u,c,19,.02,D));if(S.ready(u,3)&&d<2.9)return S.cast(u,3,u.x,u.z)}},
 // ---------------- mages
 axolotl:{poke:[18,.24],
  tick(S,u,dt){if((u.gillT=(u.gillT||0)-dt)>0)return;u.gillT=1;const p=P(u);if(u.hp<u.maxhp&&!hurtBy(S,u,S.t-p.wait)){u.hp=Math.min(u.maxhp,u.hp+u.maxhp*p.heal*S.mended(u));fx(S,u,'axolotl_p',{})}},
  s1(S,u,c){u.act=.42;const {nx,nz,v,I}=c;S.at(.22,()=>S.shoot({k:'axolotl_s1',...shots(u,u.x,u.z,nx,nz,I,18,{stop:true,on:e=>{S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.wait,v.slow);const at={x:e.x,z:e.z},life=e.lives||0;fx(S,e,'bubbled',{d:v.wait,r:.9});S.at(v.wait,()=>{const q=e.dead||(e.lives||0)!==life?at:e;fx(S,u,'axolotl_s1_hit',{x:q.x,z:q.z,r:v.boom});hitAll(S,u,S.foes(u,q.x,q.z,v.boom),own(v,c,'dd','ddl','dda'))},null)}})}),u)},
  s3(S,u,c){u.act=.28;const {nx,nz,v,I}=c,x=u.x,z=u.z;S.dash(u,nx,nz,I.range,.26);S.heal(u,u,own(v,c));fx(S,u,'axolotl_s3',{nx,nz,d:.26});S.zone({k:'axolotl_s3',x,z,r:I.r,dur:v.dur,u,every:.5,fn:w=>{for(const e of S.foes(u,w.x,w.z,w.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',.7,v.slow)}}})},
  s2(S,u,c){u.act=.55;const {v,I,ax,az}=c;S.zone({k:'warn',x:ax,z:az,r:I.r,dur:.6,team:u.team});S.at(.6,()=>{const l=S.foes(u,ax,az,I.r),far=I.r+1.5;fx(S,u,'axolotl_s2',{x:ax,z:az,r:I.r,d:v.hold});for(const e of l){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'stun',v.hold);fx(S,e,'lifted',{d:v.hold})}S.at(v.hold,()=>{fx(S,u,'axolotl_s2_hit',{x:ax,z:az,r:I.r});hitAll(S,u,l.filter(e=>!e.dead&&!e.held&&hyp(e.x-ax,e.z-az)<far),own(v,c,'end','endl','enda'))},null)},null)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&d<3.2)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z);if(S.ready(u,1)&&d<10.5&&(count(near,c.x,c.z,3.2)>=2||c.hp/c.maxhp<.6||c.stun>.4||c.root>.4))return S.cast(u,1,...aim(S,u,c,1e3,.6,D));if(S.ready(u,0)&&d<8.8)return S.cast(u,0,...aim(S,u,c,18,.22,D))}},
 flamingo:{poke:[1e3,.45],
  cast(S,u){const p=P(u);u.beat=(u.beat||0)+1;if(u.beat>=p.n){u.beat=0;u.plume=S.t+BLOW;fx(S,u,'flamingo_p',{})}},
  hit(S,u,t){if(!(u.plume>S.t))return;u.plume=0;const p=P(u),D=p.d+p.l*u.lvl+p.a*power(u),l=S.foes(u,t.x,t.z,5).sort((a,b)=>(b.kind==='hero')-(a.kind==='hero')||near2(a,t)-near2(b,t)).slice(0,p.max);for(const e of l)S.shoot({k:'flamingo_p',u,x:u.x,z:u.z,home:e,sp:20,life:2,one:true,end:()=>{if(!e.dead)S.hurt(u,e,D,HIT)}})},
  s1(S,u,c){u.act=.42;const {v,I,ax,az}=c;S.zone({k:'warn',x:ax,z:az,r:I.r,dur:.5,team:u.team});S.at(.5,()=>{fx(S,u,'flamingo_s1',{x:ax,z:az,r:I.r});for(const e of S.foes(u,ax,az,I.r)){S.hurt(u,e,D_(v,c),HIT);burn(S,u,e,own(v,c,'dd','ddl','dda'),v.n)}},null)},
  s3(S,u,c){u.act=.28;const {nx,nz,v,I}=c,x=u.x,z=u.z;S.dash(u,nx,nz,I.range,.28);run(u,v.ms,1.5);fx(S,u,'flamingo_s3',{nx,nz,d:.28});for(let i=0;i<3;i++){const q=S.valid(x+nx*I.range*i/2.4,z+nz*I.range*i/2.4,u);S.zone({k:'flamingo_s3',x:q[0],z:q[1],r:I.r,dur:v.dur,u,every:.5,fn:w=>{for(const e of S.foes(u,w.x,w.z,w.r))if(!(e.scorch>S.t)){e.scorch=S.t+.45;S.hurt(u,e,D_(v,c),HIT)}}})}},
  s2(S,u,c){const {v,I}=c;u.act=v.dur;u.actMove=true;S.buff_(u,'dance',{ms:v.ms,dr:v.dr},v.dur);fx(S,u,'flamingo_s2',{r:I.r*.4,d:v.dur});
   for(let i=0;i<v.n;i++)S.at(.2+i*(v.dur-.3)/v.n,()=>{if(u.stun>0)return;const l=S.foes(u,u.x,u.z,I.r).filter(e=>S.visible(e,u.team)),H=l.filter(e=>e.kind==='hero'),q=(H.length?H:l).sort((a,b)=>near2(a,u)-near2(b,u)),e=q[i%Math.min(3,q.length||1)];if(e)S.shoot({k:'flamingo_s2',u,x:u.x,z:u.z,home:e,sp:17,life:2,one:true,end:()=>{if(!e.dead)S.hurt(u,e,D_(v,c),HIT)}})},u,false);S.at(v.dur,()=>{u.actMove=false},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&d<3.2)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z);if(S.ready(u,1)&&d<6.4&&(near.length>=2||c.hp/c.maxhp<.6))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)&&d<9)return S.cast(u,0,...aim(S,u,c,1e3,.5,D))}},
 // ---------------- archers
 gecko:{poke:[30,.2],
  first(S,u,t){const p=P(u);if(u.combo%4)return 1;S.cc(t,'slow',p.t,p.slow);fx(S,t,'gecko_p',{});return 1+p.dmg},
  hit(S,u,t){if(!(u.volley>S.t))return;const v=base(u,'s2'),l=S.foes(u,t.x,t.z,4).filter(e=>e!==t).sort((a,b)=>(b.kind==='hero')-(a.kind==='hero')||near2(a,t)-near2(b,t)).slice(0,u.volleyN||v.n);for(const e of l)S.shoot({k:'gecko_s2',u,x:t.x,z:t.z,home:e,sp:28,life:1,one:true,end:()=>{if(!e.dead)S.hurt(u,e,u.atk*(u.volleyK||v.share),{fx:'leaf'})}})},
  s1(S,u,c){u.act=.45;const {nx,nz,v,I}=c;S.at(.24,()=>{const x=u.x,z=u.z;fx(S,u,'gecko_shot',{nx,nz});S.shoot({k:'gecko_s1',...shots(u,x,z,nx,nz,I,34,{stop:true,on:e=>{S.hurt(u,e,D_(v,c),HIT);if(hyp(e.x-x,e.z-z)>v.far){S.cc(e,'root',v.root);fx(S,e,'rooted',{d:v.root})}else S.cc(e,'slow',v.t,v.slow)}})})},u)},
  s3(S,u,c){u.act=.26;const {nx,nz,v,I}=c;S.dash(u,nx,nz,I.range,.24);fx(S,u,'gecko_s3',{nx,nz,d:v.hide});S.buff_(u,'climb',{as:v.as},v.dur);S.at(.05,()=>{u.hide=S.t+v.hide;u.seen=-99},u,false)},
  s2(S,u,c){const {v}=c;u.act=.15;u.volley=S.t+v.dur;u.volleyN=v.n;u.volleyK=v.share;S.buff_(u,'volley',{as:v.as},v.dur);fx(S,u,'gecko_s2',{d:v.dur})},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&d<3.6)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z);if(S.ready(u,1)&&d<8.2&&(near.length>=2||c.hp/c.maxhp<.7))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)&&d<11&&d>2)return S.cast(u,0,...aim(S,u,c,34,.24,D))}},
 toucan:{poke:[1e3,.45],
  first(S,u,t){const p=P(u);u.fruit=((u.fruit??-1)+1)%3;if(u.fruit===0)S.cc(t,'slow',p.t,p.slow);return u.fruit===2?1+p.dmg:1},
  hit(S,u,t){const p=P(u);fx(S,t,['fruit_banana','fruit_berry','fruit_coconut'][u.fruit||0],{r:2});if(u.fruit===1)for(const e of S.foes(u,t.x,t.z,2))if(e!==t)S.hurt(u,e,u.atk*p.splash,{fx:'leaf'})},
  s1(S,u,c){u.act=.45;const {nx,nz,v,I}=c;S.at(.22,()=>{const got=new Set(),lob=(x,z,tx,tz,i)=>S.shoot({k:'toucan_s1',u,x,z,lob:1,tx,tz,life:i?.34:.42,end:()=>{fx(S,u,'toucan_s1',{x:tx,z:tz,r:I.r});for(const e of S.foes(u,tx,tz,I.r)){S.hurt(u,e,D_(v,c)*(got.has(e)?v.k:1),HIT);got.add(e);S.cc(e,'stun',v.stun)}if(i+1<v.n)lob(tx,tz,tx+nx*v.hop,tz+nz*v.hop,i+1)}});lob(u.x,u.z,c.ax,c.az,0)},u)},
  s3(S,u,c){u.act=.28;const {nx,nz,v,I}=c,x=u.x,z=u.z;S.dash(u,nx,nz,I.range,.26);fx(S,u,'toucan_s3',{d:.26});
   S.zone({k:'toucan_s3',x,z,r:I.r,dur:v.dur,u,every:.1,fn:w=>{if(w.done||w.t<.3)return;const e=S.foes(u,w.x,w.z,w.r).sort((a,b)=>(b.kind==='hero')-(a.kind==='hero'))[0];if(!e||e.kind==='minion')return;w.done=true;w.dur=0;fx(S,u,'toucan_s3_hit',{x:w.x,z:w.z,r:w.r});S.hurt(u,e,D_(v,c),HIT);S.shove(e,e.vx||dsin(e.dir),e.vz||dcos(e.dir),1.6,.3);S.cc(e,'stun',v.stun);fx(S,e,'tossed',{d:.4})}})},
  s2(S,u,c){const {nx,nz,v,I}=c;u.act=.3+v.n*.11;const x=u.x,z=u.z;for(let i=0;i<v.n;i++){const f=2.4+i*(I.range-2.4)/(v.n-1),s=(i%2?1:-1)*.7,tx=x+nx*f+nz*s,tz=z+nz*f-nx*s,t=.25+i*.11;S.zone({k:'warn',x:tx,z:tz,r:I.r,dur:t+.5,team:u.team});S.at(t,()=>S.shoot({k:'toucan_s2',u,x:u.x,z:u.z,lob:1,tx,tz,life:.5,end:()=>{fx(S,u,'toucan_s2',{x:tx,z:tz,r:I.r});for(const e of S.foes(u,tx,tz,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow)}}}),u,false)}},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&d<3.4)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z);if(S.ready(u,1)&&d<12&&(near.length>=2||c.hp/c.maxhp<.5||c.stun>.4||c.root>.4))return S.cast(u,1,...aim(S,u,c,1e3,.8,D));if(S.ready(u,0)&&d<9)return S.cast(u,0,...aim(S,u,c,1e3,.64,D))}},
 // ---------------- supports
 cow:{support:true,
  tick(S,u,dt){if((u.bellT=(u.bellT||0)-dt)>0)return;u.bellT=1;const p=P(u);for(const a of allies(S,u,p.r))if(!a.held&&a.hp<a.maxhp)S.heal(u,a,p.h+p.hl*u.lvl+(p.ha||0)*power(u))},
  s1(S,u,c){u.act=.48;const {nx,nz,v,I}=c;S.at(.22,()=>{fx(S,u,'cow_s1',{nx,nz,r:I.r});for(const e of cone(S,u,nx,nz,I.r,.45)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow)}for(const a of allies(S,u,I.r)){const x=a.x-u.x,z=a.z-u.z,d=hyp(x,z);if(!a.held&&(a===u||d<1.5||(x*nx+z*nz)/d>.45)){S.heal(u,a,own(v,c)*(a===u?.6:1));fx(S,a,'milked',{})}}},u)},
  s3(S,u,c){u.act=.3;const {v,I}=c;S.at(.14,()=>{fx(S,u,'cow_s3',{r:I.r});for(const a of allies(S,u,I.r))if(!a.held){S.shield(a,own(v,c,'shield','sl','sa')*S.mercy(u),v.dur);fx(S,a,'cow_guard',{d:v.dur})}for(const e of S.foes(u,u.x,u.z,I.r))S.cc(e,'slow',v.t,v.slow)},u,false)},
  // one glass for one friend; alone she drinks it herself
  s2(S,u,c){u.act=.35;const {v,I}=c,a=friendAt(S,u,c.ax,c.az,I.range)||u;if(a!==u)S.face(u,a.x,a.z);S.at(.18,()=>{const t=a.dead||a.held?u:a;S.shield(t,t.maxhp*v.shield*S.mercy(u),v.dur);S.buff_(t,'topmilk',{as:v.as,ms:v.ms,sk:v.sk},v.dur);fx(S,t,'cow_s2',{d:v.dur,from:u.id})},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<9){const w=al.filter(a=>a!==u&&near2(a,u)<S.info(u,1).range).sort((a,b)=>(b.atk*(b.hp/b.maxhp>.25?1:.5))-(a.atk*(a.hp/a.maxhp>.25?1:.5)))[0];if(w&&(near.length>=2||c.hp/c.maxhp<.7||w.hp/w.maxhp<.6)||!w&&u.hp/u.maxhp<.4)return S.cast(u,1,w?w.x:u.x,w?w.z:u.z)}if(S.ready(u,3)&&d<6)return S.cast(u,3,u.x,u.z);if(S.ready(u,0)&&d<5.8)return S.cast(u,0,...aim(S,u,c,1e3,.22,D))},
  care(S,u,al){const w=al.filter(a=>a!==u&&a.hp/a.maxhp<.7&&near2(a,u)<5.6).sort((a,b)=>a.hp/a.maxhp-b.hp/b.maxhp)[0];if(w&&S.ready(u,0))S.cast(u,0,w.x,w.z)}},
 redpanda:{support:true,
  s1(S,u,c){u.act=.42;const {nx,nz,v,I}=c;S.at(.2,()=>S.shoot({k:'redpanda_s1',...shots(u,u.x,u.z,nx,nz,I,21,{stop:true,on:e=>{S.hurt(u,e,D_(v,c),HIT);S.lift(e,v.lift);S.cc(e,'stun',v.lift);fx(S,e,'lifted',{d:v.lift});fx(S,e,'redpanda_s1_hit',{})}})}),u)},
  can(S,u,k,x,z){if(k!=='s3'||flyer(S,u,x,z,HEROES.redpanda.s3.range))return true;cant(S,u,'fly');return false},
  s3(S,u,c){u.act=.3;const {v,I}=c,a=flyer(S,u,c.ax,c.az,I.range);if(a!==u)S.face(u,a.x,a.z);fx(S,u,'redpanda_s3',{});S.at(.16,()=>{if(!canFly(a))return;takeOff(S,a,u,v.dur,v.ms);fx(S,a,'kite',{d:v.dur});breeze(S,u,a)},u,false)},
  s2(S,u,c){u.act=.55;const {v,I,ax,az}=c;S.zone({k:'warn',x:ax,z:az,r:I.r,dur:.45,team:u.team});S.at(.45,()=>{fx(S,u,'redpanda_s2',{x:ax,z:az,r:I.r});const l=S.foes(u,ax,az,I.r);hitAll(S,u,l,D_(v,c));away(S,u,l,ax,az,v.push,.28);S.zone({k:'redpanda_s2',x:ax,z:az,r:I.r,dur:v.dur,u,every:.5,fn:w=>{for(const e of S.foes(u,w.x,w.z,w.r))S.cc(e,'slow',.7,v.slow);for(const a of inside(S,u,w)){S.heal(u,a,own(v,c));S.buff_(a,'kitewind',{as:v.as,ms:v.ms},.75);breeze(S,u,a)}}})},null)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<9&&(near.length>=2||al.some(a=>a.hp/a.maxhp<.45))){const w=al.filter(a=>near2(a,u)<9).sort((a,b)=>a.hp/a.maxhp-b.hp/b.maxhp)[0];return w&&w.hp/w.maxhp<.45?S.cast(u,1,w.x,w.z):S.cast(u,1,...aim(S,u,c,1e3,.45,D))}if(S.ready(u,0)&&d<9)return S.cast(u,0,...aim(S,u,c,21,.2,D))},
  // a way out for whoever is about to fall; players are only picked up when it is really close
  care(S,u,al,near){if(!S.ready(u,3)||!near.length)return;const w=al.find(a=>canFly(a)&&a.hp/a.maxhp<(a.human?.28:.38)&&S.t-a.lastHit<1.6&&near2(a,u)<8);if(w)S.cast(u,3,w.x,w.z)}},
 // ---------------- drivers
 dog:{poke:[24,.22],
  hit(S,u,t){const p=P(u);if(u.kitT>S.t||(t.kind!=='hero'&&t.kind!=='mon'))return;u.kitT=S.t+p.cd;for(const a of allies(S,u,p.r))if(!a.held){S.heal(u,a,p.h+p.hl*u.lvl+(p.ha||0)*power(u));mend(a,p.fix);fx(S,a,'chimed',{})}},
  s1(S,u,c){u.act=.45;const {v,I,ax,az}=c;S.at(.22,()=>{S.zone({k:'warn',x:ax,z:az,r:I.r,dur:.5,team:u.team});S.shoot({k:'dog_s1',u,x:u.x,z:u.z,lob:1,tx:ax,tz:az,life:.5,end:()=>{fx(S,u,'dog_s1_hit',{x:ax,z:az,r:I.r});for(const e of S.foes(u,ax,az,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'blind',v.blind);if(e.kind==='hero'&&e.blind>0)fx(S,e,'dazzled',{d:e.blind})}}})},u)},
  s3(S,u,c){u.act=.36;const {nx,nz,v,I}=c,done=new Set([u]);fx(S,u,'dog_s3',{nx,nz,d:.32});charge(S,u,c,.32,e=>{S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow)});for(let i=0;i<=6;i++)S.at(.32*i/6,()=>{for(const a of allies(S,u,I.r+.8))if(!done.has(a)&&!a.held){done.add(a);S.heal(u,a,own(v,c));fx(S,a,'chimed',{})}},u,false);S.at(.32,()=>S.heal(u,u,own(v,c)*.5),u,false)},
  s2(S,u,c){const {v,I}=c,n=Math.round(v.dur*2);u.act=.3;fx(S,u,'dog_s2',{r:I.r,d:v.dur});for(let i=0;i<n;i++)S.at(.1+i*.5,()=>{for(const a of allies(S,u,I.r))if(!a.held){S.buff_(a,'siren',{ms:v.ms,as:v.as,sk:v.sk},.75);S.heal(u,a,own(v,c));mend(a,v.fix/2)}for(const e of S.foes(u,u.x,u.z,I.r))S.cc(e,'slow',.7,v.slow)},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<9&&(near.length>=2&&al.length>1||u.hp/u.maxhp<.45||al.some(a=>a.hp/a.maxhp<.4&&near2(a,u)<6)))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)&&d<9.2)return S.cast(u,0,...aim(S,u,c,1e3,.72,D));if(S.ready(u,3)&&d<3)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z)}},
 sloth:{
  tick(S,u,dt){const p=P(u);if(u.stun>0||u.root>0){u.warm=0;return}const moved=walked(u,'warmAt')>.01;u.rest=moved?0:(u.rest||0)+dt;if(u.rest>=1){u.warm=0;return}if(moved)u.warm=Math.min(p.max,(u.warm||0)+dt*(u.ride?p.ride:1));const n=Math.floor(u.warm||0);if(n!==u.warmN){if(n===p.max)fx(S,u,'sloth_p',{});u.warmN=n}if(n&&(u.warmT||0)<S.t){u.warmT=S.t+.25;S.buff_(u,'warm',{ms:p.ms*n},.4)}},
  s1(S,u,c){u.act=.5;const {nx,nz,v,I}=c;S.at(.26,()=>S.shoot({k:'sloth_s1',...shots(u,u.x,u.z,nx,nz,I,16,{stop:true,on:e=>{S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow);fx(S,e,'sloth_s1_hit',{r:1.7});if(e.kind==='hero')fx(S,e,'asleep',{d:.9})}})}),u)},
  s3(S,u,c){const {v}=c;u.act=v.dur;S.buff_(u,'nap',{dr:v.dr},v.dur);fx(S,u,'sloth_s3',{d:v.dur});for(let i=1;i<=4;i++)S.at(v.dur*i/4,()=>S.heal(u,u,u.maxhp*v.heal/4),u,false);S.at(v.dur,()=>{run(u,v.ms,v.t);fx(S,u,'sloth_s3_hit',{d:v.t})},u,false)},
  can(S,u,k){if(k!=='s2'||u.ride&&u.ride.hp>0&&!u.ride.fuse)return true;cant(S,u,'ride');return false},
  s2(S,u,c){u.act=.2;fx(S,u,'sloth_s2',{r:c.I.r,d:c.v.wait});rig(S,u,c.I)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&u.ride&&d<3.6){const D3=u.ride.hp*3*.72,dead=near.filter(e=>near2(e,u)<4.2&&e.hp+e.shield+(e.ride?.hp||0)<D3).length,self=u.hp+u.shield>D3;if(dead&&(self||dead>=2||u.hp/u.maxhp<.3&&u.ride.hp<u.ride.maxhp*.5))return S.cast(u,1,u.x,u.z)}
   if(S.ready(u,0)&&d<7.6)return S.cast(u,0,...aim(S,u,c,16,.26,D));if(S.ready(u,3)&&u.hp/u.maxhp<.5&&(d>4||u.hp/u.maxhp<.35))return S.cast(u,3,u.x,u.z)}},
 // ---------------- fighters
 horse:{
  tick(S,u){lapse(S,u,0);if(u.gallop>S.t)u.slowT=0},
  first(S,u,t){const p=P(u);let k=near2(t,u)>p.far?1+p.dmg:1;if(u.spur>S.t){const v=u.spurV;u.spur=0;k*=1+v.dmg;S.cc(t,'stun',v.stun);fx(S,t,'horse_kick',{})}return k},
  s1(S,u,c){u.act=.32;const {nx,nz,v,I}=c,n=u.again>S.t?u.thrust||0:0;if(n===0){u.thrust=1;open(S,u,0,I,v.again)}else if(n===1){u.thrust=2;u.again=S.t+v.again;u.cds[0]=.3}else{u.thrust=0;shut(S,u,0)}
   S.at(.12,()=>{const last=n===2;fx(S,u,last?'horse_s1_last':'horse_s1',{nx,nz,len:I.range,r:I.r});for(const e of line(S,u,u.x,u.z,nx,nz,I.range,I.r)){S.hurt(u,e,D_(v,c)*(last?1+v.more:1),HIT);if(last){S.lift(e,v.lift);S.cc(e,'stun',v.lift);fx(S,e,'tossed',{d:v.lift})}}},u)},
  s3(S,u,c){const {v}=c;u.act=.05;u.slowT=0;u.gallop=S.t+v.dur;run(u,v.ms,v.dur);u.spur=S.t+BLOW;u.spurV=v;u.cd=0;fx(S,u,'horse_s3',{d:v.dur})},
  s2(S,u,c){const {nx,nz,v,I}=c,T=.8,t0=S.t;u.act=T+.2;u.immune=Math.max(u.immune,T+.1);fx(S,u,'horse_s2',{nx,nz,d:T});charge(S,u,c,T,e=>{S.hurt(u,e,D_(v,c),HIT);const k=Math.max(.05,1-(S.t-t0)/T);S.shove(e,nx,nz,I.range*k*.92,T*k);fx(S,e,'horse_ram',{nx,nz})});
   S.at(T+.03,()=>{fx(S,u,'horse_s2_hit',{r:I.r+1.4});const l=S.foes(u,u.x+nx,u.z+nz,I.r+1.4);hitAll(S,u,l,own(v,c,'end','endl','enda'));for(const e of l)S.cc(e,'stun',v.stun)},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<10&&d>2&&(near.length>=2||c.hp/c.maxhp<.6)&&(al.length>1||c.hp/c.maxhp<.45))return S.cast(u,1,...aim(S,u,c,14,.02,D));if(S.ready(u,0)&&d<4.8)return S.cast(u,0,...aim(S,u,c,1e3,.12,D));if(S.ready(u,3)&&d<8&&(d>3||u.hp/u.maxhp<.35))return S.cast(u,3,u.x,u.z)}},
 kangaroo:{
  tick(S,u){lapse(S,u,0)},
  first(S,u,t){const p=P(u);let k=1;u.jab=(u.jab||0)+1;if(u.jab>=p.n){u.jab=0;k+=p.dmg;S.shove(t,t.x-u.x,t.z-u.z,p.push,.12);fx(S,t,'kangaroo_p',{})}if(u.dodge>S.t){u.dodge=0;k+=u.dodgeK;fx(S,t,'kangaroo_cross',{})}return k},
  s1(S,u,c){const {v,I}=c,T=.36,second=u.again>S.t;if(second)shut(S,u,0);u.act=T+.05;jump(S,u,c,T);fx(S,u,'kangaroo_s1',{d:T});S.at(T,()=>{fx(S,u,'kangaroo_s1_hit',{r:I.r});let got=false;for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow);if(e.kind==='hero')got=true}if(got&&!second)open(S,u,0,I,v.again)},u,false)},
  s3(S,u,c){const {v}=c;S.buff_(u,'stance',{dr:v.dr,brake:v.brake},v.dur);u.dodge=S.t+BLOW;u.dodgeK=v.dmg;u.cd=0;fx(S,u,'kangaroo_s3',{d:v.dur})},
  s2(S,u,c){const {nx,nz,v,I}=c,g=.14,T=.12+v.n*g;u.act=T+.3;u.immune=Math.max(u.immune,T+.2);fx(S,u,'kangaroo_s2',{nx,nz,d:T});for(let i=0;i<v.n;i++)S.at(.12+i*g,()=>{fx(S,u,'kangaroo_jab',{nx,nz,r:I.r,i});for(const e of cone(S,u,nx,nz,I.r,.35)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',g+.15,.5)}},u,false);
   S.at(T+.08,()=>{fx(S,u,'kangaroo_s2_hit',{nx,nz,r:I.r});for(const e of cone(S,u,nx,nz,I.r+.3,.3)){S.hurt(u,e,own(v,c,'end','endl','enda'),HIT);S.lift(e,v.lift);S.cc(e,'stun',v.lift);fx(S,e,'tossed',{d:v.lift})}},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<3.7&&(near.length>=2||c.hp/c.maxhp<.7))return S.cast(u,1,...aim(S,u,c,1e3,.3,D));if(S.ready(u,0)&&d<6.4&&(d>2||u.again>S.t))return S.cast(u,0,c.x,c.z);if(S.ready(u,3)&&d<4&&S.t-u.lastHit<1)return S.cast(u,3,u.x,u.z)}}};
