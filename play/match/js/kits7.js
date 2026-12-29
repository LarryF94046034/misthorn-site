// Kits of the seventh roster (numbers in roster7.js, pictures in fxdata7.js). The hooks are described at the top of kits.js.
import { BLOW } from './blow.js';
import { dsin, dcos } from './dmath.js';
import { hyp, D_, P, hitAll, allies, weakest, count, aim, line, friendAt, power } from './kitlib.js';
import { fx, HIT, run, own, cone, charge, jump, near2 } from './kits3.js';
import { HEROES } from './data.js';
import { CTX } from './skilltags.js';
import { launch } from './rides.js';
import { away, inside, walked, open, shut, lapse, free } from './kits4.js';
export const base=(u,k='s1')=>HEROES[u.hero][k].v;
export const shots=(u,x,z,nx,nz,I,sp,o)=>({u,x:x+nx*.8,z:z+nz*.8,vx:nx*sp,vz:nz*sp,r:I.r,life:I.range/sp,line:true,hits:new Set(),dmg:0,...o});
export const cant=(S,u,why)=>{if(u.noShot>S.t)return;u.noShot=S.t+1;S.emit('noshot',{id:u.id,why})};
/** Something that should happen to `t` later, but only in the same life. */
export const later=(S,t,d,fn)=>{const life=t.lives||0;S.at(d,()=>{if(!t.dead&&(t.lives||0)===life)fn()},null)};
/** Passives that are simply there are renewed a few times a second, not every step. */
export const keep=(S,u,key,every=.4)=>{if(u[key]>S.t)return false;u[key]=S.t+every;return true};
export const heroFirst=u=>(a,b)=>(b.kind==='hero')-(a.kind==='hero')||near2(a,u)-near2(b,u);
/** Salamander: an enemy carries at most one flame per caster; another hit only starts its time again. */
function kindle(S,u,t){const p=P(u),D=p.d+p.l*u.lvl+p.a*power(u),m=t.cinder||={},life=t.lives||0,lit=m[u.id]>S.t;m[u.id]=S.t+p.t;if(lit)return;fx(S,t,'burning',{d:p.t});
  const go=()=>{if(t.dead||(t.lives||0)!==life||S.t>m[u.id]+.3)return;u.flaring=true;S.hurt(u,t,D,{skill:true,fx:'burn'});u.flaring=false;S.at(1,go,null)};S.at(1,go,null)}
/** Swan: whoever she heals or shields becomes light on the feet. */
const grace=(S,u,a)=>{const p=P(u);run(a,p.ms,p.t)};
/** Everyone on an enemy team who is close, each at most once per `gap` seconds: for skills that keep touching. */
export const touch=(S,m,l,gap,on)=>{for(const e of l)if(!((m.get(e)||0)>S.t)){m.set(e,S.t+gap);on(e)}};

export const KITS7={
 // ---------------- tanks
 moose:{
  tick(S,u){const p=P(u);if(u.wool){if(u.shield<=0){u.wool=0;fx(S,u,'moose_p',{r:p.r});for(const e of S.foes(u,u.x,u.z,p.r))S.cc(e,'slow',p.t,p.slow)}else if(S.t>u.wool)u.wool=0}
   if(S.t-u.lastHit>p.every&&S.t>(u.woolAt||0)){u.woolAt=S.t+p.every;S.shield(u,u.maxhp*p.shield,12);if(!u.wool)fx(S,u,'moose_wool',{});u.wool=S.t+11.9}},
  // a skill that hurts somebody grows some of the fur back, but not once for every enemy and every tick of the aurora
  struck(S,u){const p=P(u);if(S.t<(u.growAt||0))return;u.growAt=S.t+p.gap;S.shield(u,u.maxhp*p.gain,6);if(!u.wool)fx(S,u,'moose_wool',{});u.wool=Math.max(u.wool||0,S.t+5.9)},
  taken(S,u,by,o){return o.ride&&u.shield>0?1-P(u).wheel:1},
  s1(S,u,c){u.act=.5;const {nx,nz,v,I}=c;S.at(.24,()=>{fx(S,u,'moose_s1',{nx,nz,r:I.r});for(const e of cone(S,u,nx,nz,I.r,.15)){S.hurt(u,e,D_(v,c),HIT);S.lift(e,v.lift);S.cc(e,'stun',v.lift);fx(S,e,'tossed',{d:v.lift})}},u)},
  s3(S,u,c){u.act=.4;const {nx,nz,v,I}=c,x=u.x,z=u.z;fx(S,u,'moose_s3',{nx,nz,d:.36});charge(S,u,c,.36,e=>{const side=(e.x-u.x)*nz-(e.z-u.z)*nx>=0?1:-1;S.hurt(u,e,D_(v,c),HIT);S.shove(e,nz*side+nx*.3,-nx*side+nz*.3,v.push,.2);fx(S,e,'moose_bump',{nx,nz})},.4);
   for(let i=0;i<4;i++){const q=S.valid(x+nx*I.range*i/3.2,z+nz*I.range*i/3.2,u);S.zone({k:'moose_s3',x:q[0],z:q[1],nx,nz,r:I.r,dur:v.dur,u,every:.25,fn:w=>{for(const e of S.foes(u,w.x,w.z,w.r))S.cc(e,'slow',.4,v.slow)}})}},
  s2(S,u,c){u.act=.45;const {v,I}=c;S.at(.2,()=>{fx(S,u,'moose_s2',{r:I.r,d:v.dur});for(const e of S.foes(u,u.x,u.z,I.r)){S.cc(e,'root',v.root);fx(S,e,'moose_frozen',{d:v.root})}const n=Math.round(v.dur*2);for(let i=0;i<=n;i++)S.at(i*.5,()=>{for(const e of S.foes(u,u.x,u.z,I.r)){if(i)S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',.7,v.slow)}if(i<n)for(const a of allies(S,u,I.r))if(!a.held)S.buff_(a,'aurora',{dr:v.dr},.75)},u,false)},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<4.6&&(near.length>=2||c.hp/c.maxhp<.5))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)&&d<3.8)return S.cast(u,0,...aim(S,u,c,1e3,.24,D));if(S.ready(u,3)&&d<6.6&&d>2)return S.cast(u,3,...aim(S,u,c,18,.02,D))}},
 snail:{
  tick(S,u){const p=P(u);if(u.ride||u.air>S.t)return;u.oozed=(u.oozed||0)+walked(u,'oozeAt');if(u.oozed<p.step)return;u.oozed=0;S.ctx=S.tagged(u,CTX.snail.p);S.zone({k:'snail_p',x:u.x,z:u.z,r:p.r,dur:p.dur,u,every:.1,fn:w=>{for(const e of S.foes(u,w.x,w.z,w.r))S.cc(e,'slow',.45,e.ride?p.wheel:p.slow)}});S.ctx=null},
  s1(S,u,c){u.act=.36;const {nx,nz,v}=c;fx(S,u,'snail_s1',{nx,nz,d:.32});charge(S,u,c,.32,e=>{S.hurt(u,e,D_(v,c),HIT);if(e.kind!=='hero')return false;S.cc(e,'stun',v.stun);S.shove(e,nx,nz,1.2,.18);fx(S,e,'snail_bash',{nx,nz});return true})},
  s3(S,u,c){const {v,I}=c;u.act=v.dur;S.buff_(u,'tucked',{dr:v.dr},v.dur);fx(S,u,'snail_s3',{d:v.dur});for(let i=1;i<=4;i++)S.at(v.dur*i/4,()=>S.heal(u,u,u.maxhp*v.heal/4),u,false);S.at(v.dur,()=>{fx(S,u,'snail_s3_hit',{r:I.r});for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow)}},u,false)},
  s2(S,u,c){u.act=.45;const {v,I}=c,x=u.x,z=u.z;S.at(.25,()=>{fx(S,u,'snail_s2',{x,z,r:I.r,d:v.dur});S.zone({k:'snail_s2',x,z,r:I.r,dur:v.dur,u,every:.5,fn:w=>{for(const a of inside(S,u,w)){S.heal(u,a,own(v,c));S.buff_(a,'lodger',{dr:v.dr},.75)}for(const e of S.foes(u,w.x,w.z,w.r))S.cc(e,'slow',.7,v.slow)}})},u,false);
   S.at(.25+v.dur,()=>{fx(S,u,'snail_s2_hit',{x,z,r:I.r});const l=S.foes(u,x,z,I.r);hitAll(S,u,l,D_(v,c));away(S,u,l,x,z,v.push,.25)},null)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<5&&al.length&&(near.length>=2||u.hp/u.maxhp<.5||al.some(a=>a.hp/a.maxhp<.5)))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)&&d<5.2)return S.cast(u,0,...aim(S,u,c,17,.02,D));if(S.ready(u,3)&&u.hp/u.maxhp<.55&&d<4.5&&S.t-u.lastHit<1.5)return S.cast(u,3,u.x,u.z)}},
 // ---------------- fighters
 bull:{
  tick(S,u){if(!keep(S,u,'furyT'))return;const p=P(u),n=Math.min(p.max,Math.floor((1-u.hp/u.maxhp)*10+1e-6));if(n>0)S.buff_(u,'fury',{as:p.as*n,ls:p.ls*n},.6);if(n>=5&&(u.furyN||0)<5)fx(S,u,'bull_p',{});u.furyN=n},
  s1(S,u,c){u.act=.55;const {v,I}=c;for(let i=0;i<v.n;i++)S.at(.14+i*.24,()=>{fx(S,u,'bull_s1',{r:I.r,i});let n=0;for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c),HIT);if(e.kind==='hero')n++}if(n)S.heal(u,u,u.maxhp*v.heal*n)},u)},
  s3(S,u,c){u.act=.38;const {nx,nz,v}=c;fx(S,u,'bull_s3',{nx,nz,d:.34});charge(S,u,c,.34,e=>{S.hurt(u,e,D_(v,c),HIT);if(e.kind!=='hero')return false;S.cc(e,'stun',v.stun);S.shove(e,nx,nz,2.2,.22);fx(S,e,'bull_ram',{nx,nz});return true})},
  s2(S,u,c){const {v,I}=c,T=.45,p=jump(S,u,c,T);u.act=T+.2;u.immune=Math.max(u.immune,T);S.zone({k:'warn',x:p[0],z:p[1],r:I.r,dur:T,team:u.team});fx(S,u,'bull_leap',{d:T});S.at(T,()=>{fx(S,u,'bull_s2',{x:p[0],z:p[1],r:I.r});let won=false;for(const e of S.foes(u,p[0],p[1],I.r)){S.hurt(u,e,D_(v,c)*(1+v.miss*(1-e.hp/e.maxhp)),HIT);if(e.dead){if(e.kind==='hero')won=true}else S.cc(e,'slow',v.t,v.slow)}if(won){S.heal(u,u,u.maxhp*v.heal);fx(S,u,'bull_bow',{})}},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<6.4&&(c.hp/c.maxhp<.55||near.length>=2))return S.cast(u,1,...aim(S,u,c,1e3,.45,D));if(S.ready(u,3)&&d<6.8&&d>2.4)return S.cast(u,3,...aim(S,u,c,20,.02,D));if(S.ready(u,0)&&d<3.2)return S.cast(u,0,u.x,u.z)}},
 hyena:{
  tick(S,u){const n=u.k+u.a;if(u.feastT>S.t&&n>u.feastN){const v=base(u,'s2');u.feastT+=v.more;S.buff_(u,'wild',u.feastSt,u.feastT-S.t);fx(S,u,'hyena_s2',{r:2.4,d:u.feastT-S.t})}u.feastN=n;
   if(!keep(S,u,'packT'))return;const p=P(u),m=Math.min(p.max,S.mates(u,p.r).length-1);if(m>0)S.buff_(u,'pack',{atkK:p.atk*m},.6);if(m>(u.packN||0))fx(S,u,'hyena_p',{});u.packN=m},
  s1(S,u,c){u.act=.42;const {nx,nz,v,I}=c;S.at(.18,()=>S.shoot({k:'hyena_s1',...shots(u,u.x,u.z,nx,nz,I,24,{stop:true,on:e=>{S.hurt(u,e,D_(v,c),HIT);fx(S,e,'hyena_cut',{nx,nz});const l=S.foes(u,e.x,e.z,v.r).filter(t=>t!==e&&S.visible(t,u.team)).sort(heroFirst(e)).slice(0,v.n);for(const t of l)S.shoot({k:'hyena_s1',u,x:e.x,z:e.z,home:t,sp:22,life:1,one:true,end:()=>{if(t.dead)return;S.hurt(u,t,D_(v,c)*v.k,HIT);fx(S,t,'hyena_cut',{nx,nz})}})}})}),u)},
  s3(S,u,c){u.act=.34;const {nx,nz,v}=c;fx(S,u,'hyena_s3',{nx,nz,d:.26});charge(S,u,c,.26,e=>{if(e.kind!=='hero'&&e.kind!=='mon')return false;S.hurt(u,e,D_(v,c),HIT);S.wound(e,v.wound);fx(S,e,'hyena_bite',{d:v.dur});for(let i=1;i<=v.dur;i++)later(S,e,i,()=>S.hurt(u,e,own(v,c,'dd','ddl','dda'),HIT));u.cd=0;return true},.3)},
  s2(S,u,c){const {v,I}=c;u.act=.2;u.feastSt={as:v.as,ms:v.ms,ls:v.ls};u.feastT=S.t+v.dur;S.buff_(u,'wild',u.feastSt,v.dur);fx(S,u,'hyena_s2',{r:I.r,d:v.dur})},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<4&&(near.length>=2||c.hp/c.maxhp<.7))return S.cast(u,1,u.x,u.z);if(S.ready(u,3)&&d<5&&d>1)return S.cast(u,3,...aim(S,u,c,19,.02,D));if(S.ready(u,0)&&d<7.6)return S.cast(u,0,...aim(S,u,c,24,.18,D))}},
 // ---------------- assassins
 octopus:{dives:true,
  first(S,u){if(!(u.inkT>S.t))return 1;u.inkT=0;return 1+(u.inkK||0)},
  hit(S,u,t){const p=P(u);u.arms=(u.arms||0)+1;if(u.arms<p.n)return;u.arms=0;for(let i=0;i<p.hits;i++)later(S,t,.07+i*.08,()=>{fx(S,t,'octopus_p',{i});S.hurt(u,t,u.atk*p.k,{fx:'moon'})})},
  s1(S,u,c){u.act=.36;const {nx,nz,v,I}=c;S.at(.14,()=>S.shoot({k:'octopus_s1',...shots(u,u.x,u.z,nx,nz,I,22,{stop:true,on:e=>{S.hurt(u,e,D_(v,c),HIT);S.cc(e,'blind',v.blind);S.cc(e,'slow',v.blind,v.slow);fx(S,e,'octopus_ink',{d:v.blind})}})}),u)},
  s3(S,u,c){const {v}=c;u.act=.12;S.at(.1,()=>{u.hide=S.t+v.dur;u.seen=-99;run(u,v.ms,v.dur);u.inkT=S.t+v.dur+BLOW;u.inkK=v.dmg;fx(S,u,'octopus_s3',{})},u,false)},
  s2(S,u,c){const {nx,nz,v,I}=c,T=.24,g=.125;u.act=T+v.n*g+.1;u.immune=Math.max(u.immune,T);S.buff_(u,'eight',{dr:v.dr},T+v.n*g+.1);fx(S,u,'octopus_s2',{nx,nz,r:I.r,d:T+v.n*g});charge(S,u,{...c,I:{...I,r:1}},T,e=>e.kind==='hero',.5);for(let i=0;i<v.n;i++)S.at(T+.04+i*g,()=>{fx(S,u,'octopus_arm',{r:I.r,i,nx,nz});for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',.4,v.slow)}},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&d>5&&d<12)return S.cast(u,3,u.x,u.z);if(u.hide>S.t&&d>2.6)return true;if(S.ready(u,1)&&d<5.6&&(c.hp/c.maxhp<.7||near.length>1))return S.cast(u,1,...aim(S,u,c,25,.02,D));if(S.ready(u,0)&&d<7.8)return S.cast(u,0,...aim(S,u,c,22,.14,D))}},
 lynx:{dives:true,
  tick(S,u){const p=P(u);lapse(S,u,1);if(!u.bush)return;if(S.t>(u.poached||0))u.ambL=S.t+p.t;if(keep(S,u,'snowT'))S.buff_(u,'snowfoot',{ms:p.ms},.6)},
  first(S,u){return u.ambL>S.t?1+P(u).dmg:1},
  hit(S,u,t){if(!(u.ambL>S.t))return;const p=P(u);u.ambL=0;u.poached=S.t+p.every;fx(S,t,'lynx_p',{});if(t.kind==='hero')S.cc(t,'root',p.root)},
  dmg(S,u,t){return t===u.prey&&u.preyT>S.t?1+(u.preyK||0):1},
  s1(S,u,c){const {v,I}=c,T=.32,p=jump(S,u,c,T);u.act=T+.1;fx(S,u,'lynx_leap',{d:T});S.at(T,()=>{fx(S,u,'lynx_s1',{x:p[0],z:p[1],r:I.r});for(const e of S.foes(u,p[0],p[1],I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow)}u.cd=0},u,false)},
  s3(S,u,c){u.act=.42;const {nx,nz,v,I}=c;for(let i=0;i<v.n;i++)S.at(.12+i*.17,()=>{fx(S,u,'lynx_s3',{nx,nz,r:I.r,i});for(const e of cone(S,u,nx,nz,I.r,.3))S.hurt(u,e,D_(v,c)*(e.slowT>0||e.root>0?1+v.more:1),HIT)},u)},
  s2(S,u,c){const {nx,nz,v,I}=c,t=u.prey;if(u.again>S.t){shut(S,u,1);if(!t||t.dead||t.held||near2(t,u)>14)return;const d=near2(t,u),ux=(t.x-u.x)/(d||1),uz=(t.z-u.z)/(d||1),T=Math.max(.12,Math.min(.34,d/30));u.act=T+.1;u.immune=Math.max(u.immune,T);S.face(u,t.x,t.z);fx(S,u,'lynx_s2',{nx:ux,nz:uz,d:T});S.dash(u,ux,uz,Math.max(.1,d-u.r-t.r-.3),T);S.at(T,()=>{if(t.dead||near2(t,u)>3.4)return;fx(S,t,'lynx_s2_hit',{nx:ux,nz:uz});S.hurt(u,t,D_(v,c),HIT);u.cd=0},u,false);return}
   u.act=.38;u.immune=Math.max(u.immune,.3);fx(S,u,'lynx_s2',{nx,nz,d:.3});charge(S,u,c,.3,e=>{if(e.kind!=='hero')return false;S.hurt(u,e,D_(v,c),HIT);u.prey=e;u.preyT=S.t+v.again;u.preyK=v.mark;fx(S,e,'lynx_s2_hit',{nx,nz});if(!e.dead)fx(S,e,'lynx_mark',{d:v.again});open(S,u,1,I,v.again);return true},.3)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(u.again>S.t){if(S.ready(u,1)&&u.prey&&!u.prey.dead&&near2(u.prey,u)<11&&(near2(u.prey,u)>2.6||u.again-S.t<1.4))return S.cast(u,1,u.prey.x,u.prey.z)}else if(S.ready(u,1)&&d<7&&(c.hp/c.maxhp<.75||near.length>1))return S.cast(u,1,...aim(S,u,c,25,.02,D));if(S.ready(u,0)&&d<7&&d>2)return S.cast(u,0,...aim(S,u,c,1e3,.32,D));if(S.ready(u,3)&&d<3.2)return S.cast(u,3,...aim(S,u,c,1e3,.12,D))}},
 // ---------------- mages
 salamander:{poke:[1e3,.42],
  struck(S,u,t){if(!u.flaring)kindle(S,u,t)},
  s1(S,u,c){u.act=.4;const {v,I,ax,az}=c;S.at(.18,()=>S.shoot({k:'salamander_s1',u,x:u.x,z:u.z,lob:1.6,tx:ax,tz:az,life:.4,end:()=>{fx(S,u,'salamander_s1_hit',{x:ax,z:az,r:I.r});hitAll(S,u,S.foes(u,ax,az,I.r),D_(v,c),'burn');S.zone({k:'salamander_s1',x:ax,z:az,r:I.r*.9,dur:v.dur,u,every:.5,fn:w=>{if(w.n)hitAll(S,u,S.foes(u,w.x,w.z,w.r),own(v,c,'dd','ddl','dda'),'burn')}})}}),u)},
  s3(S,u,c){u.act=.35;const {nx,nz,v,I,ax,az}=c,m=new Map();S.at(.2,()=>{for(let i=-2;i<=2;i++){const q=S.valid(ax+nz*i*1.6,az-nx*i*1.6,u);if(hyp(q[0]-ax,q[1]-az)>4)continue;S.zone({k:'salamander_s3',x:q[0],z:q[1],nx,nz,r:I.r,dur:v.dur,u,every:.1,fn:w=>touch(S,m,S.foes(u,w.x,w.z,w.r),.5,e=>{S.hurt(u,e,D_(v,c),{skill:true,fx:'burn'});S.cc(e,'slow',.8,v.slow)})})}fx(S,u,'salamander_s3',{x:ax,z:az})},u)},
  s2(S,u,c){u.act=.55;const {v,I,ax,az}=c,g=.5;S.zone({k:'warn',x:ax,z:az,r:I.r,dur:.5+(v.n-1)*g,team:u.team});S.zone({k:'salamander_s2',x:ax,z:az,r:I.r,dur:.6+(v.n-1)*g,u,every:9,fn:()=>{}});for(let i=0;i<v.n;i++)S.at(.5+i*g,()=>{const end=i===v.n-1;fx(S,u,end?'salamander_s2_hit':'salamander_s2',{x:ax,z:az,r:I.r});for(const e of S.foes(u,ax,az,I.r)){S.hurt(u,e,D_(v,c)*(end?2:1),{skill:true,fx:'burn'});if(end){S.lift(e,v.lift);S.cc(e,'stun',v.lift);fx(S,e,'tossed',{d:v.lift})}}},null)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&d<4.4)return S.cast(u,3,(u.x+c.x)/2,(u.z+c.z)/2);if(S.ready(u,1)&&d<10&&(count(near,c.x,c.z,4)>=2||c.hp/c.maxhp<.6||c.stun>.4||c.root>.4))return S.cast(u,1,...aim(S,u,c,1e3,.7,D));if(S.ready(u,0)&&d<8.8)return S.cast(u,0,...aim(S,u,c,1e3,.58,D))}},
 seahorse:{poke:[24,.2],
  cast(S,u){const p=P(u),q=S.valid(u.x+dsin(u.dir+2)*1.3,u.z+dcos(u.dir+2)*1.3,u);S.zone({k:'seahorse_p',x:q[0],z:q[1],r:.9,dur:p.dur,u,every:1,fn:w=>{const e=S.foes(u,w.x,w.z,p.reach).filter(e=>S.visible(e,u.team)).sort(heroFirst(w))[0];if(e)S.shoot({k:'seahorse_p',u,x:w.x,z:w.z,home:e,sp:16,life:1.2,one:true,end:()=>{if(!e.dead)S.hurt(u,e,p.d+p.l*u.lvl+p.a*power(u),HIT)}})}})},
  s1(S,u,c){u.act=.42;const {nx,nz,v,I}=c;S.at(.18,()=>{const x=u.x,z=u.z,done=new Set(),n=5,L=I.range/n;for(let i=0;i<n;i++)S.at(i*.07,()=>{fx(S,u,'seahorse_s1',{x:x+nx*L*(i+.5),z:z+nz*L*(i+.5),nx,nz,r:I.r});for(const e of line(S,u,x+nx*L*i,z+nz*L*i,nx,nz,L,I.r))if(!done.has(e)){done.add(e);S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow)}},u,false)},u)},
  s3(S,u,c){u.act=.35;const {v,I,ax,az}=c;S.zone({k:'warn',x:ax,z:az,r:I.r,dur:.45,team:u.team});S.at(.45,()=>{fx(S,u,'seahorse_s3',{x:ax,z:az,r:I.r});for(const e of S.foes(u,ax,az,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'root',v.root);fx(S,e,'rooted',{d:v.root})}},null)},
  s2(S,u,c){u.act=.3;const {v,I}=c;S.shield(u,own(v,c,'shield','sl','sa'),v.dur);fx(S,u,'seahorse_s2',{r:I.r,d:v.dur});const n=Math.round(v.dur*2);for(let i=1;i<=n;i++)S.at(i*.5,()=>{const l=S.foes(u,u.x,u.z,I.r).filter(e=>S.visible(e,u.team)).sort(heroFirst(u)).slice(0,v.n);for(const e of l)S.shoot({k:'seahorse_s2',u,x:u.x,z:u.z,home:e,sp:22,life:1,one:true,end:()=>{if(!e.dead)S.hurt(u,e,D_(v,c),HIT)}})},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<6.8&&(near.length>=2||c.hp/c.maxhp<.65||u.hp/u.maxhp<.5))return S.cast(u,1,u.x,u.z);if(S.ready(u,3)&&d<8)return S.cast(u,3,...aim(S,u,c,1e3,.45,D));if(S.ready(u,0)&&d<8)return S.cast(u,0,...aim(S,u,c,24,.2,D))}},
 // ---------------- archers
 lemur:{poke:[22,.2],
  hit(S,u,t){const p=P(u),full=u.beat>=p.max&&u.beatT>S.t;u.beat=u.beatT>S.t?Math.min(p.max,u.beat+1):1;u.beatT=S.t+p.t;S.buff_(u,'rhythm',{as:p.as*u.beat},p.t);if(u.beat===p.max&&!full)fx(S,u,'lemur_p',{});if(full&&!t.dead)S.shoot({k:'lemur_ring',u,x:u.x,z:u.z,home:t,sp:24,life:1.2,one:true,end:()=>{if(!t.dead)S.hurt(u,t,u.atk*p.k,{fx:'moon'})}})},
  s1(S,u,c){u.act=.42;const {nx,nz,v,I}=c;S.at(.2,()=>S.shoot({k:'lemur_s1',...shots(u,u.x,u.z,nx,nz,I,22,{pierce:true,on:e=>{S.hurt(u,e,D_(v,c),HIT);fx(S,e,'lemur_cut',{nx,nz})},end:p=>{if(u.dead)return;const dx=u.x-p.x,dz=u.z-p.z,d=hyp(dx,dz);if(d<1)return;const bx=dx/d,bz=dz/d;S.shoot({k:'lemur_s1',...shots(u,p.x-bx*.8,p.z-bz*.8,bx,bz,{r:I.r,range:d},22,{pierce:true,on:e=>{S.hurt(u,e,D_(v,c)*v.back,HIT);fx(S,e,'lemur_cut',{nx:bx,nz:bz})}})})}})}),u)},
  s3(S,u,c){u.act=.34;const {nx,nz,v,I}=c,T=.32;S.lift(u,T);fx(S,u,'lemur_s3',{nx,nz,d:T});S.dash(u,nx,nz,I.range,T);S.at(T,()=>{const p=P(u);run(u,v.ms,v.t);u.beat=p.max;u.beatT=S.t+p.t;S.buff_(u,'rhythm',{as:p.as*p.max},p.t);fx(S,u,'lemur_p',{})},u,false)},
  // `jig`: until when somebody dances. It is a stun like any other, only the pictures differ; how long it really holds is decided by Sim.cc
  s2(S,u,c){const {v,I}=c;u.act=v.dur;u.actMove=false;u.jig=S.t+v.dur;fx(S,u,'lemur_s2',{r:I.r,d:v.dur});S.at(.12,()=>{for(const e of S.foes(u,u.x,u.z,I.r)){if(e.immune>0)continue;const had=e.stun;S.cc(e,'stun',v.dur-.12,0,u);if(e.stun<=had)continue;e.jig=S.t+e.stun;S.emit('jig',{id:e.id,by:u.id,d:e.stun});if(e.kind==='hero')fx(S,e,'lemur_groove',{d:e.stun})}},u)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&d<3.4)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z);if(S.ready(u,1)&&!(c.stun>0)&&count(near,u.x,u.z,5.4)>=(allies(S,u,10).length>1?1:2)&&(near.length>=2||c.hp/c.maxhp<.6))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)&&d<8.6)return S.cast(u,0,...aim(S,u,c,22,.2,D))}}, // he cannot follow up himself, so somebody else has to be there
 seal:{poke:[30,.22],
  first(S,u){const p=P(u);return(u.darts||0)%p.n===p.n-1?1+p.dmg:1},
  hit(S,u,t){const p=P(u);if((u.darts=((u.darts||0)+1)%p.n)===0){S.cc(t,'slow',p.t,p.slow);fx(S,t,'seal_p',{})}},
  s1(S,u,c){u.act=.45;const {nx,nz,v,I}=c;S.at(.22,()=>S.shoot({k:'seal_s1',...shots(u,u.x,u.z,nx,nz,I,30,{stop:true,on:e=>{S.hurt(u,e,D_(v,c),HIT);const d=near2(e,u);fx(S,e,'seal_pull',{pts:[[u.x,u.z],[e.x,e.z]]});if(d>2)S.shove(e,u.x-e.x,u.z-e.z,Math.min(v.pull,d-1.6),.24)}})}),u)},
  s3(S,u,c){u.act=.32;const {nx,nz,v,I}=c,x=u.x,z=u.z;S.dash(u,nx,nz,I.range,.28);fx(S,u,'seal_s3',{nx,nz,d:.28});for(let i=0;i<3;i++){const q=S.valid(x+nx*I.range*i/2.4,z+nz*I.range*i/2.4,u);S.zone({k:'seal_s3',x:q[0],z:q[1],r:I.r,dur:v.dur,u,every:.25,fn:w=>{for(const e of S.foes(u,w.x,w.z,w.r))S.cc(e,'slow',.4,v.slow)}})}
   S.at(.29,()=>{const e=S.foes(u,u.x,u.z,9).filter(e=>S.visible(e,u.team)).sort(heroFirst(u))[0];if(!e)return;S.face(u,e.x,e.z);S.shoot({k:'seal_dart',u,x:u.x,z:u.z,home:e,sp:30,life:1,one:true,end:()=>{if(e.dead)return;S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',1,v.slow);fx(S,e,'seal_p',{})}})},u,false)},
  // the boat itself and everything that can be done with it: rides.js
  can(S,u,k){if(k==='s2'&&u.noRide>S.t){cant(S,u,'bar');return false}return true},
  s2(S,u,c){u.act=.4;fx(S,u,'seal_s2',{});S.at(.3,()=>launch(S,u,'boat',c.v.hull,c.v.haul),u)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&!u.ride&&d<11&&!(u.noRide>S.t))return S.cast(u,1,u.x,u.z);if(S.ready(u,3)&&d<3.4)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z);if(S.ready(u,0)&&d<9.6&&d>3)return S.cast(u,0,...aim(S,u,c,30,.22,D))},
  care(S,u){if(!u.ride&&!(u.noRide>S.t)&&S.ready(u,1)&&!S.rides.some(r=>r.of===u.id&&r.hp>200&&near2(r,u)<20))S.cast(u,1,u.x,u.z)}},
 // ---------------- supports
 swan:{support:true,
  s1(S,u,c){u.act=.3;const {v,I}=c,a=friendAt(S,u,c.ax,c.az,I.range,{self:true})||u;if(a!==u)S.face(u,a.x,a.z);S.at(.12,()=>{if(a.dead||a.held)return;const d=near2(a,u);if(a!==u&&d>3&&!a.ride&&!a.push&&!a.charge&&!a.fly&&!a.perch){fx(S,a,'swan_pull',{pts:[[u.x,u.z],[a.x,a.z]]});S.dash(a,(u.x-a.x)/d,(u.z-a.z)/d,Math.min(v.pull,d-1.6),.26)}S.heal(u,a,own(v,c));grace(S,u,a);fx(S,a,'swan_s1',{})},u,false)},
  s3(S,u,c){u.act=.25;const {v,I}=c,a=friendAt(S,u,c.ax,c.az,I.range,{self:true})||u,amt=own(v,c,'shield','sl','sa')*S.mercy(u);if(a!==u)S.face(u,a.x,a.z);S.shield(a,amt,v.dur+.1);grace(S,u,a);fx(S,a,'swan_s3',{d:v.dur});later(S,a,v.dur,()=>{const left=Math.min(a.shield,amt);if(left<1)return;a.shield-=left;S.heal(u,a,left*v.back);fx(S,a,'swan_s3_hit',{})})},
  s2(S,u,c){u.act=.5;const {v,I,ax,az}=c;S.at(.28,()=>{fx(S,u,'swan_s2',{x:ax,z:az,r:I.r,d:v.dur});S.zone({k:'swan_s2',x:ax,z:az,r:I.r,dur:v.dur,u,every:.5,fn:w=>{for(const a of inside(S,u,w)){S.heal(u,a,own(v,c));run(a,v.ms,.7)}for(const e of S.foes(u,w.x,w.z,w.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',.7,v.slow)}}})},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<9&&(near.length>=2||al.some(a=>a.hp/a.maxhp<.5))){const w=weakest(S,u,7)[0]||u;return S.cast(u,1,w.x,w.z)}if(S.ready(u,3)){const w=al.filter(a=>near2(a,u)<7.5&&S.t-a.lastHit<1.5).sort((a,b)=>a.hp/a.maxhp-b.hp/b.maxhp)[0];if(w)return S.cast(u,3,w.x,w.z)}if(S.ready(u,0)){const w=weakest(S,u,8)[0];if(w&&w.hp/w.maxhp<.6)return S.cast(u,0,w.x,w.z)}},
  care(S,u){if(!S.ready(u,0))return;const w=weakest(S,u,8)[0];if(w&&w.hp/w.maxhp<.6)S.cast(u,0,w.x,w.z)}},
 hen:{support:true,
  tick(S,u){if(!keep(S,u,'broodT'))return;const p=P(u);for(const a of allies(S,u,p.r))if(a!==u&&!a.held&&a.hp/a.maxhp<p.hp){if(!a.bf.brood)fx(S,a,'hen_p',{});S.buff_(a,'brood',{dr:p.dr},.6)}},
  s1(S,u,c){u.act=.38;const {v,I,ax,az}=c;S.at(.16,()=>S.shoot({k:'hen_s1',u,x:u.x,z:u.z,lob:1.5,tx:ax,tz:az,life:.4,end:()=>{fx(S,u,'hen_s1_hit',{x:ax,z:az,r:I.r});for(const e of S.foes(u,ax,az,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow);S.cc(e,'blind',v.blind);if(e.kind==='hero')fx(S,e,'yolked',{d:v.blind})}}}),u)},
  s3(S,u,c){u.act=.35;const {v,I}=c;S.at(.16,()=>{fx(S,u,'hen_s3',{r:I.r});for(const a of allies(S,u,I.r))if(!a.held){S.heal(u,a,own(v,c));fx(S,a,'snacked',{})}const l=S.foes(u,u.x,u.z,I.r);hitAll(S,u,l,D_(v,c));away(S,u,l,u.x,u.z,v.push,.22)},u,false)},
  s2(S,u,c){u.act=.3;const {v,I}=c,a=friendAt(S,u,c.ax,c.az,I.range,{self:true})||u,life=a.lives||0,end=S.t+v.dur;if(a!==u)S.face(u,a.x,a.z);S.shield(a,own(v,c,'shield','sl','sa')*S.mercy(u),v.dur);fx(S,a,'hen_s2',{d:v.dur});
   const hatch=k=>{S.heal(u,a,own(v,c)*k);if(k===1)free(a);fx(S,a,'hen_s2_hit',{})},watch=()=>{if(a.dead||a.held||(a.lives||0)!==life)return;if(a.hp/a.maxhp<v.hp)return hatch(1);if(S.t>=end)return hatch(.5);S.at(.066,watch,null)};watch()},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)){const w=weakest(S,u,7.5).find(a=>S.t-a.lastHit<1.5&&a.hp/a.maxhp<.5);if(w)return S.cast(u,1,w.x,w.z)}if(S.ready(u,3)&&(d<3.6||allies(S,u,5).some(a=>a.hp/a.maxhp<.6)))return S.cast(u,3,u.x,u.z);if(S.ready(u,0)&&d<8.8)return S.cast(u,0,...aim(S,u,c,1e3,.56,D))},
  care(S,u){if(S.ready(u,3)&&allies(S,u,4.8).some(a=>a.hp/a.maxhp<.6))S.cast(u,3,u.x,u.z)}},
 // ---------------- drivers
 parrot:{poke:[34,.2],
  cast(S,u){const p=P(u),r=u.ride;u.mockT=S.t+BLOW;fx(S,u,'parrot_p',{});if(r&&r.hp>0)r.hp=Math.min(r.maxhp,r.hp+r.maxhp*p.fix)},
  first(S,u){if(!(u.mockT>S.t))return 1;u.mockT=0;return 1+P(u).dmg},
  s1(S,u,c){u.act=.38;const {nx,nz,v,I}=c;S.at(.18,()=>{fx(S,u,'parrot_shot',{nx,nz});S.shoot({k:'parrot_s1',...shots(u,u.x,u.z,nx,nz,I,34,{stop:true,on:e=>{S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow);const x=e.x+nx*2,z=e.z+nz*2;fx(S,e,'parrot_spray',{nx,nz});for(const t of S.foes(u,x,z,2))if(t!==e)S.hurt(u,t,D_(v,c)*v.k,HIT)}})})},u)},
  s3(S,u,c){u.act=.36;const {nx,nz,v}=c;S.shield(u,u.maxhp*v.shield,v.dur);S.lift(u,.32);fx(S,u,'parrot_s3',{nx,nz,d:.32});charge(S,u,c,.32,e=>{S.hurt(u,e,D_(v,c),HIT);fx(S,e,'parrot_kick',{nx,nz})},.4)},
  s2(S,u,c){u.act=.45;const {nx,nz,v,I}=c;S.at(.3,()=>{const x=u.x-nx*2,z=u.z-nz*2,sp=15,got=new Set();fx(S,u,'parrot_s2',{nx,nz});const p=S.shoot({k:'parrot_s2',u,x,z,vx:nx*sp,vz:nz*sp,r:I.r,life:(I.range+2)/sp,line:true,pierce:true,hits:new Set(),dmg:0,on:e=>{S.hurt(u,e,D_(v,c),HIT);S.shove(e,nx,nz,v.push,.3);S.cc(e,'stun',v.stun);fx(S,e,'parrot_splash',{})}}),n=Math.round(p.life*10);
    for(let i=0;i<=n;i++)S.at(i*.1,()=>{for(const a of S.heroes)if(a.team===u.team&&!a.dead&&!a.held&&!got.has(a)&&hyp(a.x-p.x,a.z-p.z)<I.r+1.4){got.add(a);run(a,v.ms,v.t);fx(S,a,'parrot_board',{})}},null)},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&d<3)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z);if(S.ready(u,1)&&d<11&&(near.length>=2||c.hp/c.maxhp<.55))return S.cast(u,1,...aim(S,u,c,15,.4,D));if(S.ready(u,0)&&d<8.7)return S.cast(u,0,...aim(S,u,c,34,.18,D))}},
 armadillo:{
  tick(S,u){const p=P(u),was=u.spareOf;if(was&&!u.ride&&was.hp<=0){S.shield(u,u.maxhp*p.shield,p.t);run(u,p.ms,p.t);fx(S,u,'armadillo_p',{d:p.t})}u.spareOf=u.ride;if(!u.ride&&keep(S,u,'plateT'))S.buff_(u,'plates',{dr:p.dr},.6)},
  s1(S,u,c){u.act=.36;const {nx,nz,v}=c;fx(S,u,'armadillo_s1',{nx,nz,d:.32});charge(S,u,c,.32,e=>{S.hurt(u,e,D_(v,c),HIT);S.shove(e,e.x-u.x+nx,e.z-u.z+nz,v.push,.2);S.cc(e,'slow',v.t,v.slow);fx(S,e,'armadillo_bump',{nx,nz})},.3)},
  s3(S,u,c){u.act=.3;const {v}=c,r=u.ride;S.at(.12,()=>{S.buff_(u,'patched',{dr:v.dr},v.dur);if(r&&r===u.ride&&r.hp>0){r.hp=Math.min(r.maxhp,r.hp+r.maxhp*v.fix);fx(S,u,'repair',{})}else S.heal(u,u,own(v,c));fx(S,u,'armadillo_s3',{d:v.dur})},u,false)},
  can(S,u,k){if(k!=='s2'||!u.ride)return true;cant(S,u,'foot');return false},
  s2(S,u,c){const {v,I}=c,m=new Map();u.act=.15;run(u,v.ms,v.dur);S.buff_(u,'wheel',{dr:v.dr},v.dur);fx(S,u,'armadillo_s2',{r:I.r,d:v.dur});const n=Math.round(v.dur*10);for(let i=1;i<=n;i++)S.at(i*.1,()=>touch(S,m,S.foes(u,u.x,u.z,I.r),.8,e=>{S.hurt(u,e,D_(v,c),HIT);S.lift(e,v.lift);S.cc(e,'stun',v.lift);fx(S,e,'armadillo_bump',{nx:dsin(u.dir),nz:dcos(u.dir)})}),u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&!u.ride&&d<6&&(near.length>=2||c.hp/c.maxhp<.65))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)&&d<5.8&&d>1.2)return S.cast(u,0,...aim(S,u,c,19,.02,D));if(S.ready(u,3)&&S.t-u.lastHit<1.5&&(u.ride?u.ride.hp/u.ride.maxhp<.75:u.hp/u.maxhp<.7))return S.cast(u,3,u.x,u.z)}}};
