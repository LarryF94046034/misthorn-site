// Kits of the eighth roster (numbers in roster8.js, pictures in fxdata8.js). The hooks are described at the top of kits.js.
import { BLOW } from './blow.js';
import { flockOf, spotOf, afloat, steerFlock } from './flock.js';
import { dsin, dcos } from './dmath.js';
import { hyp, D_, P, hitAll, allies, weakest, count, aim, line, friendAt, power } from './kitlib.js';
import { fx, HIT, run, own, cone, charge, jump, near2 } from './kits3.js';
import { away, inside, walked, open, shut, lapse, free } from './kits4.js';
import { shots, later, keep, heroFirst, touch } from './kits7.js';
import { unseat, taint } from './rides.js';
/** Scorpion: layers of poison on one enemy, per caster. One clock per enemy ticks once a second for as long as layers remain. */
function sting(S,u,t,n){const p=P(u),m=t.venoms||={},life=t.lives||0,o=m[u.id],on=o&&o.t>S.t&&o.life===life,q=on?o:m[u.id]={n:0,life};q.n=Math.min(p.max,q.n+n);q.t=S.t+p.t;if(on)return;fx(S,t,'scorpion_p',{d:p.t});
  const go=()=>{if(t.dead||m[u.id]!==q||S.t>q.t+.3)return;S.hurt(u,t,(p.d+p.l*u.lvl+p.a*power(u))*q.n,{skill:true,fx:'burn'});S.at(1,go,null)};S.at(1,go,null)}
const layers=(S,u,t)=>{const o=t.venoms?.[u.id];return o&&o.t>S.t&&o.life===(t.lives||0)?o.n:0};
/** Several shots of one cast that know how often each enemy was already hit. */
const tally=()=>{const m=new Map();return e=>{const n=m.get(e)||0;m.set(e,n+1);return n}};
/** Donkey: goods in the order they fall out of the pack; the first friend who walks over one keeps it. */
const GOODS=['apple','shoes','lid'];
function pickUp(S,u,a,g){const p=P(u);if(g==='apple')S.heal(u,a,p.h+p.hl*u.lvl);else if(g==='shoes')run(a,p.ms,p.t);else S.shield(a,(p.shield+p.sl*u.lvl)*S.mercy(u),p.t);fx(S,a,'donkey_got',{})}
const FACES=[['atkK','atk'],['dr','dr'],['ms','ms']];

export const KITS8={
 // ---------------- tanks
 whale:{
  tick(S,u){const p=P(u);if(S.t-u.lastHit>p.t)u.fat=0;else if(u.lastHit>(u.fatAt||-9)+p.every){u.fatAt=u.lastHit;u.fat=Math.min(p.max,(u.fat||0)+1);if(u.fat===p.max)fx(S,u,'whale_p',{});u.fatT=S.t+.4;S.buff_(u,'blubber',{dr:p.dr*u.fat},.6)}else if(u.fat&&keep(S,u,'fatT'))S.buff_(u,'blubber',{dr:p.dr*u.fat},.6)},
  s1(S,u,c){u.act=.4;const {v,I,ax,az}=c;S.zone({k:'warn',x:ax,z:az,r:I.r,dur:.45,team:u.team});S.at(.45,()=>{fx(S,u,'whale_s1',{x:ax,z:az,r:I.r});for(const e of S.foes(u,ax,az,I.r)){S.hurt(u,e,D_(v,c),HIT);S.lift(e,v.lift);S.cc(e,'stun',v.lift);fx(S,e,'tossed',{d:v.lift})}},null)},
  s3(S,u,c){u.act=.5;const {v,I}=c;S.at(.2,()=>{fx(S,u,'whale_s3',{r:I.r});for(const a of allies(S,u,I.r))if(!a.held){S.heal(u,a,own(v,c));fx(S,a,'whale_heard',{})}for(const e of S.foes(u,u.x,u.z,I.r)){S.cc(e,'slow',v.t,v.slow);if(e.kind==='hero'){S.buff_(e,'awed',{atkK:-v.weak},v.t);fx(S,e,'whale_awed',{d:v.t})}}},u,false)},
  s2(S,u,c){const {v,I}=c,T=.7,p=jump(S,u,c,T);u.act=T+.25;u.immune=Math.max(u.immune,T);S.zone({k:'warn',x:p[0],z:p[1],r:I.r,dur:T,team:u.team});fx(S,u,'whale_leap',{d:T});S.at(T,()=>{fx(S,u,'whale_s2',{x:p[0],z:p[1],r:I.r});for(const e of S.foes(u,p[0],p[1],I.r)){S.hurt(u,e,D_(v,c),HIT);if(e.ride&&!e.dead&&!(e.immune>0||e.safe>S.t)&&unseat(S,e,v.bar))fx(S,e,'unseated',{});if(hyp(e.x-p[0],e.z-p[1])<I.r*.55+e.r)S.cc(e,'stun',v.stun);else S.cc(e,'slow',v.t,v.slow)}},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<8.4&&(near.length>=2||c.hp/c.maxhp<.5))return S.cast(u,1,...aim(S,u,c,1e3,.7,D));if(S.ready(u,0)&&d<7.4)return S.cast(u,0,...aim(S,u,c,1e3,.45,D));if(S.ready(u,3)&&d<5&&(near.length>=2||allies(S,u,5.4).some(a=>a.hp/a.maxhp<.65)))return S.cast(u,3,u.x,u.z)}},
 camel:{
  tick(S,u,dt){const p=P(u);u.water??=0;if(u.water<p.max){u.waterT=(u.waterT||0)+dt;if(u.waterT>=p.every-1e-6){u.waterT=0;u.water++}}if(u.water&&u.hp/u.maxhp<p.hp){const n=u.water;u.water=0;u.waterT=0;S.heal(u,u,u.maxhp*p.heal*n);fx(S,u,'camel_p',{})}},
  s1(S,u,c){u.act=.5;const {nx,nz,v,I}=c;S.at(.26,()=>{fx(S,u,'camel_s1',{nx,nz,r:I.r});for(const e of cone(S,u,nx,nz,I.r,.25)){S.hurt(u,e,D_(v,c),HIT);S.shove(e,nx,nz,v.push,.2);S.cc(e,'slow',v.t,v.slow)}},u)},
  s3(S,u,c){const {v,I}=c;u.act=.1;run(u,v.ms,v.dur);fx(S,u,'camel_s3',{d:v.dur});let last=[1e9,0];const n=Math.round(v.dur*5);for(let i=0;i<=n;i++)S.at(i*.2,()=>{if(hyp(u.x-last[0],u.z-last[1])<1.5)return;last=[u.x,u.z];S.zone({k:'camel_s3',x:u.x,z:u.z,r:I.r,dur:2.6,u,every:.25,fn:w=>{for(const a of inside(S,u,w))if(a!==u)run(a,v.ally,.6);for(const e of S.foes(u,w.x,w.z,w.r))S.cc(e,'slow',.4,v.slow)}})},u,false)},
  s2(S,u,c){u.act=.45;const {v,I}=c,x=u.x,z=u.z,seen=new Set();S.at(.25,()=>{fx(S,u,'camel_s2',{x,z,r:I.r});S.zone({k:'camel_s2',x,z,r:I.r,dur:v.dur,u,every:.5,fn:w=>{for(const a of inside(S,u,w))S.heal(u,a,own(v,c));for(const e of S.foes(u,w.x,w.z,w.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',.7,v.slow);if(!seen.has(e)){seen.add(e);S.cc(e,'blind',v.blind)}}}})},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<4.8&&al.length&&(near.length>=2||u.hp/u.maxhp<.55))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)&&d<3.8)return S.cast(u,0,...aim(S,u,c,1e3,.26,D));if(S.ready(u,3)&&d>4&&d<11)return S.cast(u,3,u.x,u.z)}},
 // ---------------- fighters
 komodo:{
  hit(S,u){const p=P(u),full=u.heat>=p.max&&u.heatT>S.t;u.heat=u.heatT>S.t?Math.min(p.max,u.heat+1):1;u.heatT=S.t+p.t;if(u.heat>=p.max&&!full)fx(S,u,'komodo_p',{d:p.t})},
  cast(S,u){if(!(u.heat>=P(u).max&&u.heatT>S.t))return;u.heat=0;u.blazeT=S.t+1.1},
  dmg(S,u,t,skill){return skill&&u.blazeT>S.t?1+P(u).dmg:1},
  s1(S,u,c){u.act=.65;const {nx,nz,v,I}=c;for(let i=0;i<v.n;i++)S.at(.12+i*.14,()=>{fx(S,u,'komodo_s1',{nx,nz,r:I.r});hitAll(S,u,cone(S,u,nx,nz,I.r,.55),D_(v,c),'burn')},u)},
  s3(S,u,c){u.act=.5;const {nx,nz,v,I}=c,T=.24;S.dash(u,nx,nz,I.range,T);fx(S,u,'komodo_dash',{d:T});S.at(T+.03,()=>{fx(S,u,'komodo_s3',{nx,nz,r:I.r});const l=S.foes(u,u.x,u.z,I.r);for(const e of l){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow)}away(S,u,l,u.x,u.z,v.push)},u,false)},
  s2(S,u,c){const {v,I}=c;u.act=.2;S.buff_(u,'dragon',{as:v.as,ls:v.ls},v.dur);fx(S,u,'komodo_s2',{r:I.r,d:v.dur});const n=Math.round(v.dur*2);for(let i=1;i<=n;i++)S.at(i*.5,()=>hitAll(S,u,S.foes(u,u.x,u.z,I.r),D_(v,c),'burn'),u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<4&&(near.length>=2||c.hp/c.maxhp<.7))return S.cast(u,1,u.x,u.z);if(S.ready(u,3)&&d<6.4&&d>2)return S.cast(u,3,...aim(S,u,c,19,.02,D));if(S.ready(u,0)&&d<4.3)return S.cast(u,0,...aim(S,u,c,1e3,.3,D))}},
 baboon:{
  cast(S,u){u.face=((u.face??-1)+1)%3;u.maskT=0;fx(S,u,['baboon_red','baboon_black','baboon_white'][u.face],{})},
  tick(S,u){if(u.face==null||!keep(S,u,'maskT'))return;const p=P(u),all=u.allFaces>S.t,st={};FACES.forEach(([to,from],i)=>{if(all||i===u.face)st[to]=p[from]});S.buff_(u,'mask',st,.6)},
  s1(S,u,c){u.act=.5;const {nx,nz,v,I}=c;for(let i=0;i<v.n;i++)S.at(.13+i*.2,()=>{fx(S,u,'baboon_s1',{nx,nz,r:I.r,i});for(const e of line(S,u,u.x,u.z,nx,nz,I.range,I.r)){S.hurt(u,e,D_(v,c),HIT);if(i===v.n-1){S.shove(e,nx,nz,v.push,.18);S.cc(e,'slow',v.t,v.slow)}}},u)},
  s3(S,u,c){u.act=.42;const {nx,nz,v,I}=c,T=.36;S.lift(u,T);S.dash(u,nx,nz,I.range,T);fx(S,u,'baboon_leap',{nx,nz,d:T});S.at(T,()=>{fx(S,u,'baboon_s3',{r:I.r});S.shield(u,u.maxhp*v.shield,v.dur);hitAll(S,u,S.foes(u,u.x,u.z,I.r),D_(v,c));u.cd=0},u,false)},
  s2(S,u,c){u.act=.6;const {v,I}=c;S.at(.32,()=>{fx(S,u,'baboon_s2',{r:I.r,d:v.dur});u.allFaces=S.t+v.dur;u.maskT=0;for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'stun',v.stun)}},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<4.2&&(near.length>=2||c.hp/c.maxhp<.65))return S.cast(u,1,u.x,u.z);if(S.ready(u,3)&&d<6.6&&d>3)return S.cast(u,3,...aim(S,u,c,15,.05,D));if(S.ready(u,0)&&d<5)return S.cast(u,0,...aim(S,u,c,1e3,.2,D))}},
 // ---------------- assassins
 scorpion:{dives:true,
  hit(S,u,t){sting(S,u,t,1)},
  s1(S,u,c){u.act=.36;const {nx,nz,v,I}=c;S.at(.14,()=>S.shoot({k:'scorpion_s1',...shots(u,u.x,u.z,nx,nz,I,26,{stop:true,on:e=>{S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow);if(!e.dead)sting(S,u,e,v.n);fx(S,e,'scorpion_prick',{nx,nz})}}),park:(r,p)=>taint(S,p.u,r,v.sap)}),u)},
  // out of a fight: poison a vehicle the enemy might take
  care(S,u,al,near){if(near.length||!S.ready(u,0)||u.mp<u.maxmp*.6)return;const R=S.info(u,0).range*.9,r=S.rides.find(r=>r.own!==u.team&&r.taint?.team!==u.team&&hyp(r.x-u.x,r.z-u.z)<R);if(r)S.cast(u,0,r.x,r.z)},
  s3(S,u,c){const {nx,nz,v,I}=c,T=.4;u.act=T+.08;u.immune=Math.max(u.immune,T);fx(S,u,'scorpion_dive',{d:T});S.dash(u,nx,nz,I.range,T);S.at(T,()=>{fx(S,u,'scorpion_s3',{r:I.r});hitAll(S,u,S.foes(u,u.x,u.z,I.r),D_(v,c));S.buff_(u,'sandborn',{as:v.as},v.dur);u.cd=0},u,false)},
  s2(S,u,c){u.act=.4;const {nx,nz,v}=c;u.immune=Math.max(u.immune,.28);fx(S,u,'scorpion_s2',{nx,nz,d:.28});charge(S,u,c,.28,e=>{if(e.kind!=='hero')return false;const n=layers(S,u,e);S.hurt(u,e,D_(v,c)*(1+v.per*n),HIT);fx(S,e,'scorpion_s2_hit',{nx,nz});if(e.dead)u.cds[1]*=1-v.back;u.cd=0;return true},.3)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<6.2&&(layers(S,u,c)>=3||c.hp/c.maxhp<.5))return S.cast(u,1,...aim(S,u,c,23,.02,D));if(S.ready(u,0)&&d<7.2)return S.cast(u,0,...aim(S,u,c,26,.14,D));if(S.ready(u,3)&&d<6.6&&d>2.4)return S.cast(u,3,...aim(S,u,c,15,.02,D))}},
 civet:{dives:true,
  tick(S,u){lapse(S,u,1)},
  struck(S,u,t){if(t.kind!=='hero'||t.dead)return;if(!(t.scent?.[u.id]>S.t))fx(S,t,'civet_p',{d:P(u).t});(t.scent||={})[u.id]=S.t+P(u).t},
  first(S,u,t){return t?.scent?.[u.id]>S.t?1+P(u).dmg:1},
  hit(S,u,t){if(!(t.scent?.[u.id]>S.t))return;t.scent[u.id]=0;run(u,P(u).ms,1.5);fx(S,t,'civet_bloom',{})},
  s1(S,u,c){u.act=.36;const {nx,nz,v,I}=c,hits=new Set();S.at(.14,()=>{for(let i=0;i<v.n;i++){const a=(i-(v.n-1)/2)*.24,s=dsin(a),k=dcos(a),x=nx*k+nz*s,z=nz*k-nx*s;S.shoot({k:'civet_s1',...shots(u,u.x,u.z,x,z,I,24,{stop:true,hits,on:e=>{S.hurt(u,e,D_(v,c),HIT);fx(S,e,'civet_cut',{nx:x,nz:z})}})})}},u)},
  s3(S,u,c){u.act=.2;const {nx,nz,v,I}=c,x=u.x,z=u.z,seen=new Set();fx(S,u,'civet_s3',{x,z,r:I.r});S.dash(u,nx,nz,I.range,.18);S.zone({k:'civet_s3',x,z,r:I.r,dur:v.dur,u,every:.25,fn:w=>{for(const e of S.foes(u,w.x,w.z,w.r)){S.cc(e,'slow',.4,v.slow);if(!seen.has(e)){seen.add(e);S.cc(e,'blind',v.blind)}}}})},
  s2(S,u,c){const {v,I}=c,back=u.again>S.t,x=u.x,z=u.z,o=u.scentAt;let {nx,nz}=c,L=I.range;if(back){shut(S,u,1);const d=hyp(o[0]-x,o[1]-z);if(d>16)return;nx=(o[0]-x)/(d||1);nz=(o[1]-z)/(d||1);L=d}
   const T=back?Math.max(.12,Math.min(.3,L/30)):.24;u.act=T+.08;u.immune=Math.max(u.immune,T);fx(S,u,'civet_s2',{nx,nz,d:T});S.dash(u,nx,nz,Math.max(.1,L),T);S.at(T*.6,()=>{for(const e of line(S,u,x,z,nx,nz,L,I.r)){S.hurt(u,e,D_(v,c),HIT);fx(S,e,'civet_s2_hit',{nx,nz})}u.cd=0},u,false);
   if(!back){u.scentAt=[x,z];S.zone({k:'civet_shadow',x,z,r:.9,dur:v.again,u,every:9,fn:()=>{}});open(S,u,1,I,v.again)}},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(u.again>S.t){const o=u.scentAt,m=(c.x-u.x)*(o[0]-u.x)+(c.z-u.z)*(o[1]-u.z);if(S.ready(u,1)&&(m>0&&d<5||u.again-S.t<.6||u.hp/u.maxhp<.35))return S.cast(u,1,...o)}else if(S.ready(u,1)&&d<6.2&&(c.hp/c.maxhp<.7||near.length>1))return S.cast(u,1,...aim(S,u,c,29,.02,D));if(S.ready(u,0)&&d<7)return S.cast(u,0,...aim(S,u,c,24,.14,D));if(S.ready(u,3)&&d<3&&u.hp/u.maxhp<.45)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z)}},
 // ---------------- mages
 firefly:{poke:[1e3,.42],
  tick(S,u,dt){const p=P(u);u.lights??=p.max;if(u.lights<p.max&&(u.lightT=(u.lightT||0)+dt)>=p.every){u.lightT=0;u.lights++;fx(S,u,'firefly_p',{})}},
  struck(S,u,t){if(u.lighting||t.kind!=='hero'||t.dead||!(u.lights>0)||(t.litBy?.[u.id]||0)>S.t)return;(t.litBy||={})[u.id]=S.t+.35;u.lights--;const p=P(u);S.shoot({k:'firefly_p',u,x:u.x,z:u.z,home:t,sp:20,life:1.4,one:true,end:()=>{if(t.dead)return;u.lighting=true;S.hurt(u,t,p.d+p.l*u.lvl+p.a*power(u),HIT);u.lighting=false}})},
  s1(S,u,c){u.act=.38;const {v,I,ax,az}=c;S.at(.18,()=>S.shoot({k:'firefly_s1',u,x:u.x,z:u.z,lob:1.4,tx:ax,tz:az,life:.38,end:()=>{fx(S,u,'firefly_s1_hit',{x:ax,z:az,r:I.r});hitAll(S,u,S.foes(u,ax,az,I.r),D_(v,c));S.zone({k:'firefly_s1',x:ax,z:az,r:I.r,dur:v.dur,u,every:.5,fn:w=>{if(w.n)for(const e of S.foes(u,w.x,w.z,w.r)){S.hurt(u,e,own(v,c,'dd','ddl','dda'),HIT);S.cc(e,'slow',.6,v.slow)}}})}}),u)},
  s3(S,u,c){u.act=.16;const {nx,nz,v,I}=c,x=u.x,z=u.z;fx(S,u,'firefly_s3',{x,z,r:I.r});for(const e of S.foes(u,x,z,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'blind',v.blind)}S.dash(u,nx,nz,I.range,.1);S.at(.1,()=>fx(S,u,'firefly_p',{}),u,false)},
  s2(S,u,c){u.act=.5;const {v,I,ax,az}=c,g=v.dur/v.n;S.zone({k:'firefly_s2',x:ax,z:az,r:I.r,dur:v.dur+.5,u,every:9,fn:()=>{}});for(let i=0;i<v.n;i++)S.at(.45+i*g,()=>{const l=S.foes(u,ax,az,I.r).filter(e=>S.visible(e,u.team)),h=l.filter(e=>e.kind==='hero'),q=h.length?h:l;let x,z;if(q.length&&i%3<2){const e=q[Math.floor(S.rnd()*q.length)];x=e.x;z=e.z}else{const a=S.rnd()*6.283,d=I.r*.8*Math.sqrt(S.rnd());x=ax+dsin(a)*d;z=az+dcos(a)*d}
   fx(S,u,'firefly_s2_hit',{x,z,r:v.blast});hitAll(S,u,S.foes(u,x,z,v.blast),D_(v,c))},null)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&d<2.8)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z);if(S.ready(u,1)&&d<10&&(count(near,c.x,c.z,4)>=2||c.hp/c.maxhp<.6||c.stun>.4||c.root>.4))return S.cast(u,1,...aim(S,u,c,1e3,.8,D));if(S.ready(u,0)&&d<8.8)return S.cast(u,0,...aim(S,u,c,1e3,.56,D))}},
 alpaca:{poke:[24,.2],
  struck(S,u,t){const p=P(u);if(t.kind!=='hero'||u.knitT>S.t)return;u.knitT=S.t+p.every;S.shield(u,p.shield+p.sl*u.lvl+p.sa*power(u),p.t);fx(S,u,'alpaca_p',{d:p.t})},
  s1(S,u,c){u.act=.42;const {nx,nz,v,I}=c;S.at(.18,()=>{const x=u.x,z=u.z;S.shoot({k:'alpaca_s1',...shots(u,x,z,nx,nz,I,24,{pierce:true,on:e=>S.hurt(u,e,D_(v,c),HIT),end:p=>{const L=hyp(p.x-x,p.z-z);S.at(.15,()=>{fx(S,u,'alpaca_line',{pts:[[x,z],[p.x,p.z]]});for(const e of line(S,u,x,z,nx,nz,L,I.r)){S.hurt(u,e,D_(v,c)*v.k,HIT);S.cc(e,'slow',v.t,v.slow);fx(S,e,'alpaca_snap',{nx,nz})}},null)}})})},u)},
  s3(S,u,c){u.act=.42;const {nx,nz,v,I}=c,T=.4;S.dash(u,nx,nz,I.range,T);fx(S,u,'alpaca_s3',{nx,nz,d:T+v.dur});S.at(T,()=>{for(const a of allies(S,u,I.r))if(!a.held){S.shield(a,own(v,c,'shield','sl','sa')*S.mercy(u),v.dur);run(a,v.ms,v.dur);fx(S,a,'alpaca_wrap',{})}},u,false)},
  s2(S,u,c){u.act=.55;const {v,I,ax,az}=c;S.zone({k:'warn',x:ax,z:az,r:I.r,dur:.65,team:u.team});fx(S,u,'alpaca_fall',{x:ax,z:az,r:I.r,d:.65});S.at(.65,()=>{fx(S,u,'alpaca_s2',{x:ax,z:az,r:I.r});for(const e of S.foes(u,ax,az,I.r)){S.hurt(u,e,D_(v,c),HIT);if(e.kind==='hero'&&!e.dead&&!(e.immune>0||e.safe>S.t)&&unseat(S,e,v.bar))fx(S,e,'unseated',{});S.cc(e,'root',v.root)}S.zone({k:'alpaca_s2',x:ax,z:az,r:I.r,dur:v.dur,u,every:.5,fn:w=>{if(w.n)hitAll(S,u,S.foes(u,w.x,w.z,w.r),own(v,c,'dd','ddl','dda'))}})},null)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&d<3)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z);if(S.ready(u,1)&&d<10&&(count(near,c.x,c.z,4)>=2||c.hp/c.maxhp<.6))return S.cast(u,1,...aim(S,u,c,1e3,.65,D));if(S.ready(u,0)&&d<8.2)return S.cast(u,0,...aim(S,u,c,24,.18,D))}},
 // ---------------- archers
 pelican:{poke:[24,.2],
  hit(S,u,t){const p=P(u);u.fish=((u.fish||0)+1)%p.n;if(u.fish)return;const x=t.x,z=t.z;fx(S,t,'pelican_p',{r:p.r});for(const e of S.foes(u,x,z,p.r))S.hurt(u,e,u.atk*p.k,{fx:'moon'})},
  s1(S,u,c){u.act=.42;const {nx,nz,v,I}=c,seen=tally();S.at(.18,()=>{fx(S,u,'pelican_spit',{nx,nz});for(let i=0;i<v.n;i++){const a=(i-(v.n-1)/2)*.15,s=dsin(a),k=dcos(a),x=nx*k+nz*s,z=nz*k-nx*s;S.shoot({k:'pelican_s1',...shots(u,u.x,u.z,x,z,I,24,{stop:true,on:e=>{S.hurt(u,e,D_(v,c)*(seen(e)?v.more:1),HIT);fx(S,e,'pelican_slap',{})}})})}},u)},
  s3(S,u,c){const {nx,nz,v,I}=c,T=.5;u.act=T+.05;S.lift(u,T);S.dash(u,nx,nz,I.range,T);fx(S,u,'pelican_s3',{nx,nz,d:T});for(let i=0;i<v.n;i++)S.at(.08+i*.17,()=>{const bx=u.x,bz=u.z;S.shoot({k:'pelican_barrel',u,x:bx,z:bz,lob:.8,tx:bx,tz:bz,life:.3,end:()=>{fx(S,u,'pelican_s3_hit',{x:bx,z:bz,r:I.r});for(const e of S.foes(u,bx,bz,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow)}}})},u,false)},
  s2(S,u,c){u.act=.6;const {nx,nz,v,I}=c,x=u.x,z=u.z,seen=tally(),L=(I.range-1.5)/(v.n-1);S.zone({k:'warn',x:x+nx*I.range*.5,z:z+nz*I.range*.5,r:I.r,dur:.5,team:u.team});fx(S,u,'pelican_s2',{nx,nz});for(let i=0;i<v.n;i++)S.at(.3+i*.12,()=>{const bx=x+nx*(1.5+L*i),bz=z+nz*(1.5+L*i);S.shoot({k:'pelican_barrel',u,x:bx-nx*2,z:bz-nz*2,lob:4,tx:bx,tz:bz,life:.32,end:()=>{fx(S,u,'pelican_s2_hit',{x:bx,z:bz,r:I.r});for(const e of S.foes(u,bx,bz,I.r)){S.hurt(u,e,D_(v,c)*(seen(e)?v.more:1),HIT);S.cc(e,'slow',v.t,v.slow)}}})},null)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&d<3.2)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z);if(S.ready(u,1)&&d<10.5&&(near.length>=2||c.hp/c.maxhp<.6||c.root>.3||c.stun>.3))return S.cast(u,1,...aim(S,u,c,14,.5,D));if(S.ready(u,0)&&d<7)return S.cast(u,0,...aim(S,u,c,24,.18,D))}},
 antelope:{poke:[32,.18],
  tick(S,u){const p=P(u);if(u.leapt&&u.leapt<=S.t){u.leapt=0;u.stride=Math.min(u.stride,u.paced)}if(u.stride>=p.step||u.ride)return void walked(u,'strideAt');u.stride=(u.stride||0)+walked(u,'strideAt');if(u.stride>=p.step)fx(S,u,'antelope_p',{})},
  hit(S,u,t){const p=P(u);if(!(u.stride>=p.step))return;u.stride=u.leapt=0;S.at(.08,()=>{if(!t.dead)S.shoot({k:'antelope_p',u,x:u.x,z:u.z,home:t,sp:34,life:1,one:true,end:()=>{if(!t.dead)S.hurt(u,t,u.atk*p.k,{fx:'moon'})}})},u,false)},
  s1(S,u,c){u.act=.42;const {nx,nz,v,I}=c;S.at(.18,()=>{for(const k of[1,-1])S.shoot({k:'antelope_s1',...shots(u,u.x+nz*v.side*k,u.z-nx*v.side*k,nx,nz,I,32,{pierce:true,on:e=>{S.hurt(u,e,D_(v,c),HIT);fx(S,e,'antelope_cut',{nx,nz})}})})},u)},
  s3(S,u,c){u.act=.42;const {nx,nz,v,I}=c,T=.4;u.slowT=0;S.lift(u,T);S.dash(u,nx,nz,I.range,T);fx(S,u,'antelope_s3',{nx,nz,d:T});S.at(T,()=>{S.buff_(u,'bound',{as:v.as},v.dur);const p=P(u);if(!(u.stride>=p.step)){u.paced=u.stride||0;u.stride=p.step;u.leapt=S.t+BLOW}u.cd=0;fx(S,u,'antelope_p',{})},u,false)},
  s2(S,u,c){u.act=.95;const {nx,nz,v,I}=c;for(let i=0;i<v.n;i++)S.at(.25+i*.32,()=>{fx(S,u,'antelope_s2',{nx,nz});S.shoot({k:'antelope_s2',...shots(u,u.x,u.z,nx,nz,I,20,{pierce:true,on:e=>{S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow);fx(S,e,'antelope_cut',{nx,nz})}})})},u)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&d<3.4)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z);if(S.ready(u,1)&&d<9.5&&(near.length>=2||c.hp/c.maxhp<.6))return S.cast(u,1,...aim(S,u,c,20,.4,D));if(S.ready(u,0)&&d<9)return S.cast(u,0,...aim(S,u,c,32,.18,D))}},
 // ---------------- supports
 dolphin:{support:true,
  tick(S,u){const p=P(u);if(S.t<(u.pingT??=S.t+1))return;u.pingT=S.t+p.every;fx(S,u,'dolphin_p',{r:p.r});let n=0;for(const e of S.foes(u,u.x,u.z,p.r))if(e.kind==='hero'&&e.bush&&!e.held){e.seen=S.t+p.t-1.2;fx(S,e,'dolphin_found',{d:p.t});n++}if(n)run(u,p.ms,p.t)},
  s1(S,u,c){u.act=.4;const {nx,nz,v,I}=c;S.at(.18,()=>{const sp=16,got=new Set(),p=S.shoot({k:'dolphin_s1',...shots(u,u.x,u.z,nx,nz,I,sp,{pierce:true,on:e=>{S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow);fx(S,e,'dolphin_splash',{})}})}),n=Math.round(p.life*15);for(let i=0;i<=n;i++)S.at(i/15,()=>{for(const a of S.heroes)if(a.team===u.team&&!a.dead&&!a.held&&!got.has(a)&&hyp(a.x-p.x,a.z-p.z)<I.r+.6){got.add(a);S.heal(u,a,own(v,c));fx(S,a,'dolphin_soak',{})}},null)},u)},
  s3(S,u,c){u.act=.25;const {v,I}=c,a=friendAt(S,u,c.ax,c.az,I.range,{self:true})||u;if(a!==u)S.face(u,a.x,a.z);free(a);S.shield(a,own(v,c,'shield','sl','sa')*S.mercy(u),v.dur);run(a,v.ms,v.dur);fx(S,a,'dolphin_s3',{d:v.dur})},
  s2(S,u,c){const {v,I}=c;u.act=.3;fx(S,u,'dolphin_s2',{r:I.r,d:v.n*.7});for(let i=0;i<v.n;i++)S.at(.25+i*.7,()=>{const end=i===v.n-1;fx(S,u,end?'dolphin_s2_hit':'dolphin_tide',{r:I.r});for(const a of allies(S,u,I.r))if(!a.held)S.heal(u,a,own(v,c));for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',.8,v.slow);if(end){S.lift(e,v.lift);S.cc(e,'stun',v.lift);fx(S,e,'tossed',{d:v.lift})}}},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<6.2&&(near.length>=2||allies(S,u,6).some(a=>a.hp/a.maxhp<.5)))return S.cast(u,1,u.x,u.z);if(S.ready(u,3)){const w=allies(S,u,8).filter(a=>a.stun>.3||a.root>.3||a.hp/a.maxhp<.5&&S.t-a.lastHit<1.5)[0];if(w)return S.cast(u,3,w.x,w.z)}if(S.ready(u,0)&&d<8)return S.cast(u,0,...aim(S,u,c,16,.18,D))},
  care(S,u){if(!S.ready(u,0))return;const w=weakest(S,u,7).find(a=>a!==u);if(w&&w.hp/w.maxhp<.6)S.cast(u,0,w.x,w.z)}},
 donkey:{support:true,
  cast(S,u){const p=P(u),g=GOODS[u.good=((u.good??-1)+1)%3],q=S.valid(u.x+dsin(u.dir+2.4)*1.6,u.z+dcos(u.dir+2.4)*1.6,u);let taken=false;S.zone({k:'donkey_'+g,x:q[0],z:q[1],r:1,dur:p.dur,u,every:.1,fn:w=>{if(taken||w.t<.3)return;const a=inside(S,u,{...w,r:1.1}).sort((a,b)=>a.hp/a.maxhp-b.hp/b.maxhp)[0];if(!a)return;taken=true;w.dur=0;pickUp(S,u,a,g)}})},
  s1(S,u,c){u.act=.38;const {v,I,ax,az}=c;S.at(.16,()=>S.shoot({k:'donkey_s1',u,x:u.x,z:u.z,lob:1.5,tx:ax,tz:az,life:.4,end:()=>{fx(S,u,'donkey_s1_hit',{x:ax,z:az,r:I.r});for(const a of inside(S,u,{x:ax,z:az,r:I.r}))S.heal(u,a,own(v,c));for(const e of S.foes(u,ax,az,I.r)){S.hurt(u,e,D_(v,c),HIT);S.wound(e,v.wound)}}}),u)},
  s3(S,u,c){u.act=.35;const {nx,nz,v,I,ax,az}=c,m=new Map();S.at(.18,()=>{for(let i=-2;i<=2;i++){const q=S.valid(ax+nz*i*1.5,az-nx*i*1.5,u);if(hyp(q[0]-ax,q[1]-az)>4)continue;S.zone({k:'donkey_s3',x:q[0],z:q[1],nx,nz,r:I.r,dur:v.dur,u,every:.1,fn:w=>touch(S,m,S.foes(u,w.x,w.z,w.r),.8,e=>{S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',1,v.slow);const side=(e.x-w.x)*nx+(e.z-w.z)*nz>=0?1:-1;S.shove(e,nx*side,nz*side,v.push,.2);fx(S,e,'donkey_bump',{})})})}fx(S,u,'donkey_s3',{x:ax,z:az})},u)},
  s2(S,u,c){u.act=.45;const {v,I}=c;S.at(.2,()=>{fx(S,u,'donkey_s2',{r:I.r,d:v.dur});for(const a of allies(S,u,I.r))if(!a.held){S.shield(a,own(v,c,'shield','sl','sa')*S.mercy(u),v.dur);S.buff_(a,'sale',{as:v.as,ms:v.ms},v.dur);if(a!==u)for(const s of[0,3])a.cds[s]=Math.max(0,a.cds[s]-v.cut);fx(S,a,'donkey_deal',{})}},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<8&&al.length&&(near.length>=2||allies(S,u,6.4).some(a=>a.hp/a.maxhp<.5)))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)){const w=weakest(S,u,8)[0];if(w&&w.hp/w.maxhp<.65)return S.cast(u,0,w.x,w.z)}if(S.ready(u,3)&&d<6)return S.cast(u,3,(u.x+c.x*2)/3,(u.z+c.z*2)/3)},
  care(S,u){if(!S.ready(u,0))return;const w=weakest(S,u,8)[0];if(w&&w.hp/w.maxhp<.6)S.cast(u,0,w.x,w.z)}},
 // ---------------- drivers
 platypus:{poke:[1e3,.44],
  tick(S,u,dt){const p=P(u),r=u.ride;if(r){if(r.hp>0&&r.hp<r.maxhp)r.hp=Math.min(r.maxhp,r.hp+r.maxhp*p.fix*dt)}else if(keep(S,u,'tuneT'))S.buff_(u,'tuned',{as:p.as},.6)},
  dmg(S,u,t,skill){return skill&&u.ride?1+P(u).dmg:1},
  s1(S,u,c){u.act=.4;const {v,I,ax,az}=c;S.at(.18,()=>S.shoot({k:'platypus_s1',u,x:u.x,z:u.z,lob:1.7,tx:ax,tz:az,life:.42,end:()=>{fx(S,u,'platypus_s1_hit',{x:ax,z:az,r:I.r});for(const e of S.foes(u,ax,az,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'root',v.root)}S.zone({k:'platypus_s1',x:ax,z:az,r:I.r,dur:v.dur,u,every:.25,fn:w=>{for(const e of S.foes(u,w.x,w.z,w.r))S.cc(e,'slow',.4,v.slow)}})}}),u)},
  s3(S,u,c){u.act=.42;const {nx,nz,v,I}=c,x=u.x,z=u.z,T=.4;fx(S,u,'platypus_boom',{x,z,r:I.r});const l=S.foes(u,x,z,I.r);hitAll(S,u,l,D_(v,c));away(S,u,l,x,z,v.push);S.lift(u,T);S.dash(u,nx,nz,I.range,T);fx(S,u,'platypus_s3',{nx,nz,d:T})},
  s2(S,u,c){u.act=.45;const {nx,nz,v,I}=c;S.at(.28,()=>{fx(S,u,'platypus_s2',{nx,nz});const sp=10;S.shoot({k:'platypus_s2',u,x:u.x+nx*1.2,z:u.z+nz*1.2,vx:nx*sp,vz:nz*sp,r:I.r,life:I.range/sp,line:true,pierce:true,hits:new Set(),dmg:0,on:(e,q)=>{const saw=()=>{if(q.over||e.dead||hyp(e.x-q.x,e.z-q.z)>I.r+e.r+.5)return;S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',.6,v.slow);fx(S,e,'platypus_saw',{nx,nz});S.at(.3,saw)};saw()},end:q=>{q.over=true;fx(S,u,'platypus_s2_hit',{x:q.x,z:q.z,r:v.blast});for(const e of S.foes(u,q.x,q.z,v.blast)){S.hurt(u,e,v.boom+v.bl*c.L+v.ba*c.A,HIT);S.cc(e,'stun',v.stun)}}})},u)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&d<2.8)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z);if(S.ready(u,1)&&d<11&&(near.length>=2||c.hp/c.maxhp<.55||c.root>.3))return S.cast(u,1,...aim(S,u,c,10,.3,D));if(S.ready(u,0)&&d<8.2)return S.cast(u,0,...aim(S,u,c,1e3,.6,D))}},
 duck:{
  tick(S,u){const p=P(u);if(u.slowT>0&&u.slow>p.cap)u.slow=p.cap;if(u.ride&&keep(S,u,'dryT'))S.buff_(u,'dry',{dr:p.dr},.6)},
  s1(S,u,c){u.act=.46;const {nx,nz,v,I}=c;S.at(.2,()=>{fx(S,u,'duck_s1',{nx,nz,r:I.r});for(const e of cone(S,u,nx,nz,I.r,.2)){S.hurt(u,e,D_(v,c),HIT);S.shove(e,nx,nz,v.push,.2);S.cc(e,'slow',v.t,v.slow)}},u)},
  s3(S,u,c){u.act=.38;const {nx,nz,v,I}=c;S.at(.16,()=>S.shoot({k:'duck_s3',...shots(u,u.x,u.z,nx,nz,I,24,{pierce:true,on:e=>{if(e.kind!=='hero'||u.towing>S.t)return;u.towing=S.t+v.t;S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow);fx(S,e,'duck_tied',{d:v.t});later(S,e,v.t,()=>{const d=near2(e,u);if(u.dead||d>15)return;fx(S,e,'duck_tow',{pts:[[u.x,u.z],[e.x,e.z]]});if(d>2)S.shove(e,u.x-e.x,u.z-e.z,Math.min(v.pull,d-1.6),.26)})}})}),u)},
  // The ducks peck in turn, not all at once. Heroes come first; a duck only reaches what is on its own side.
  s2(S,u,c){u.act=.3;u.actMove=false;const {v,I}=c;S.at(.2,()=>{const F=u.flock=flockOf(v.n,v.raft,u.dir),life=u.lives||0;let x=u.x,z=u.z;fx(S,u,'duck_s2',{r:I.r,d:v.dur});
   S.zone({k:'duck_s2',one:true,x,z,r:I.r,dur:v.dur,u,every:.1,flock:F,fn:w=>{if(u.flock!==F||u.dead||(u.lives||0)!==life||!afloat(F)){w.done=true;w.dur=w.t;if(u.flock===F)u.flock=null;return}
    steerFlock(F,u.x-x,u.z-z,.1);w.x=x=u.x;w.z=z=u.z;const k=w.n-1;for(let i=0;i<F.n;i++)if(F.hp[i]>0&&k%v.beat===i*2%v.beat){const [a,b]=spotOf(F,i,x,z),e=S.foes(u,a,b,v.reach).filter(q=>S.visible(q,u.team)).sort((p,q)=>(q.kind==='hero')-(p.kind==='hero')||near2(p,{x:a,z:b})-near2(q,{x:a,z:b}))[0];
     if(e){F.hop[i]={t:S.t,x:e.x,z:e.z};S.hurt(u,e,D_(v,c),HIT);fx(S,e,'duck_bump',{})}}}});later(S,u,v.dur,()=>{if(u.flock===F)u.flock=null})},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<5&&(near.length>=2||c.hp/c.maxhp<.6||u.hp/u.maxhp<.6))return S.cast(u,1,u.x,u.z);if(S.ready(u,3)&&d<8&&d>3)return S.cast(u,3,...aim(S,u,c,24,.16,D));if(S.ready(u,0)&&d<4)return S.cast(u,0,...aim(S,u,c,1e3,.2,D))}}};
