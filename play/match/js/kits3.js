// Kits of the third roster (numbers in roster3.js). The hooks are described at the top of kits.js.
// Everything visible is announced with one kind of event, `fx` with a name; skillfx3.js looks the name up in a table, so a new skill needs no new code there.
import { BLOW } from './blow.js';
import { dsin, dcos } from './dmath.js';
import { HEROES } from './data.js';
import { unseat } from './rides.js';
import { hyp, D_, P, hitAll, line, allies, weakest, friendAt, count, aim, power } from './kitlib.js';
import { posts, across, reach, raise } from './grove.js';
export const fx=(S,u,k,o)=>S.emit('fx',{k,id:u.id,x:u.x,z:u.z,...o});
export const HIT={skill:true};
/** Faster for a while, without cutting short something stronger. */
export const run=(u,by,t)=>{u.haste=Math.max(u.hasteT>0?u.haste:0,by);u.hasteT=Math.max(u.hasteT,t)};
export const own=(v,c,a='h',l='hl',k='ha')=>v[a]+v[l]*c.L+(v[k]||0)*c.A;
/** Enemies in front of the caster. `open` is the cosine of half the opening. */
export const cone=(S,u,nx,nz,r,open)=>S.foes(u,u.x,u.z,r).filter(e=>{const x=e.x-u.x,z=e.z-u.z,d=hyp(x,z);return d<e.r+.9||(x*nx+z*nz)/d>open});
/** A charge along the ground. `on(enemy)` runs once per enemy; when it returns true the charge ends there. */
export function charge(S,u,c,T,on,ahead=.7){const {nx,nz,I}=c,done=new Set();let over=false;S.dash(u,nx,nz,I.range,T);const n=Math.max(4,Math.round(T/.045));
  for(let i=0;i<=n;i++)S.at(T*i/n,()=>{if(over)return;for(const e of S.foes(u,u.x+nx*ahead,u.z+nz*ahead,I.r))if(!done.has(e)){done.add(e);if(on(e)){over=true;if(u.push?.own)u.push=null;return}}},u,false)}
/** A jump to a spot; returns where it will land. */
export function jump(S,u,c,T){const p=S.valid(c.ax,c.az,u);S.lift(u,T);u.push={vx:(p[0]-u.x)/T,vz:(p[1]-u.z)/T,t:T,own:true};return p}
/** Poison: every enemy carries at most one dose per caster, a new one only starts the time again. */
function poison(S,u,t){const p=P(u),D=p.d+p.l*u.lvl+p.a*power(u),m=t.tox||={},life=t.lives||0;if(m[u.id]>S.t){m[u.id]=S.t+p.t;return}m[u.id]=S.t+p.t;fx(S,t,'venom',{d:p.t});
  const go=()=>{if(t.dead||(t.lives||0)!==life||S.t>m[u.id]+.3)return;u.dosing=true;S.hurt(u,t,D,{skill:true,fx:'poison'});u.dosing=false;S.at(1,go,null)};S.at(1,go,null)}
export const near2=(c,u)=>hyp(c.x-u.x,c.z-u.z);
export const KITS3={
 // ---------------- drivers
 otter:{poke:[22,.3],
  struck(S,u){const p=P(u);run(u,p.ms*(u.ride?2:1),p.t)},
  s1(S,u,c){u.act=.5;const {nx,nz,v,I}=c;S.at(.24,()=>S.shoot({k:'otter_s1',u,x:u.x+nx*.8,z:u.z+nz*.8,vx:nx*22,vz:nz*22,r:I.r,life:I.range/22,line:true,stop:true,hits:new Set(),dmg:0,end:p=>{fx(S,u,'otter_s1_hit',{x:p.x,z:p.z,r:v.boom});for(const e of S.foes(u,p.x,p.z,v.boom)){S.hurt(u,e,D_(v,c),HIT);S.shove(e,e.x-p.x+nx,e.z-p.z+nz,v.push,.2)}}}),u)},
  s3(S,u,c){u.act=.3;const {nx,nz,v,I}=c,x=u.x,z=u.z;S.dash(u,nx,nz,I.range,.26);fx(S,u,'otter_s3',{nx,nz,d:.26});for(let i=1;i<=3;i++){const q=S.valid(x+nx*I.range*i/3.4,z+nz*I.range*i/3.4,u);S.zone({k:'otter_s3',x:q[0],z:q[1],r:I.r,dur:v.dur,u,every:.5,fn:w=>{for(const a of S.heroes)if(a.team===u.team&&!a.dead&&hyp(a.x-w.x,a.z-w.z)<w.r)run(a,v.ms,.7);
    for(const e of S.foes(u,w.x,w.z,w.r)){S.cc(e,'slow',.6,v.slow);if(!(e.wet>S.t)){e.wet=S.t+.45;S.hurt(u,e,D_(v,c),HIT)}}}})}},
  s2(S,u,c){u.act=.75;const {nx,nz,v,I}=c;S.at(.38,()=>{fx(S,u,'otter_s2',{nx,nz});S.shoot({k:'otter_s2',u,x:u.x+nx,z:u.z+nz,vx:nx*11,vz:nz*11,r:I.r,life:I.range/11,line:true,pierce:true,hits:new Set(),dmg:0,on:e=>{S.hurt(u,e,D_(v,c),HIT);S.lift(e,v.lift);S.cc(e,'stun',v.lift);fx(S,e,'lifted',{d:v.lift})}})},u)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<11&&(near.length>=2||c.hp/c.maxhp<.55))return S.cast(u,1,...aim(S,u,c,11,.4,D));if(S.ready(u,0)&&d<9)return S.cast(u,0,...aim(S,u,c,22,.24,D));if(S.ready(u,3)&&d<3.6)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z)}},
 goat:{
  tick(S,u,dt){if((u.fixT=(u.fixT||0)-dt)>0)return;u.fixT=1;const p=P(u),r=u.ride,k=S.t-u.lastHit<3?.4:1;if(r){if(r.hp>0&&r.hp<r.maxhp){r.hp=Math.min(r.maxhp,r.hp+r.maxhp*p.fix*k);fx(S,u,'repair',{})}}else if(u.hp<u.maxhp)u.hp=Math.min(u.maxhp,u.hp+u.maxhp*p.heal*k)},
  s1(S,u,c){u.act=.55;const {v,I}=c;S.at(.24,()=>{fx(S,u,'goat_s1',{r:I.r});for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow)}},u)},
  s3(S,u,c){u.act=.45;const {nx,nz,v}=c;fx(S,u,'goat_s3',{nx,nz,d:.3});u.immune=Math.max(u.immune,.3);charge(S,u,c,.3,e=>{S.hurt(u,e,D_(v,c),HIT);S.shove(e,nx,nz,v.push,.24);S.cc(e,'stun',v.stun);fx(S,e,'goat_s3_hit',{nx,nz})})},
  s2(S,u,c){u.act=.6;const {v,I}=c,r=u.ride;u.stun=u.root=u.slowT=0;u.immune=Math.max(u.immune,.8);S.shield(u,v.shield+v.sl*c.L+v.sp*u.maxhp,v.dur);S.buff_(u,'overhaul',{dr:v.dr},v.dur);if(r&&!r.back)r.hp=Math.min(r.maxhp,r.hp+r.maxhp*v.fix);fx(S,u,'goat_s2',{r:I.r,d:v.dur});S.at(.32,()=>{fx(S,u,'goat_s2_hit',{r:I.r});const l=S.foes(u,u.x,u.z,I.r);hitAll(S,u,l,D_(v,c));for(const e of l)S.shove(e,e.x-u.x,e.z-u.z,1.2,.2)},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<4.6&&(near.length>=2||u.hp/u.maxhp<.6))return S.cast(u,1,u.x,u.z);if(S.ready(u,3)&&d<6&&d>1.5)return S.cast(u,3,...aim(S,u,c,19,.03,D));if(S.ready(u,0)&&d<3.3)return S.cast(u,0,u.x,u.z)}},
 mole:{poke:[20,.25],
  hit(S,u,t){if(t.kind!=='hero')return;const p=P(u);t.bored=S.t<(t.boredT||0)?Math.min(p.max,(t.bored||0)+1):1;t.boredT=S.t+p.t;S.buff_(t,'bored',{armK:-p.arm*t.bored},p.t)},
  s1(S,u,c){u.act=.5;const {nx,nz,v,I}=c;S.at(.24,()=>S.shoot({k:'mole_s1',u,x:u.x+nx,z:u.z+nz,vx:nx*18,vz:nz*18,r:I.r,life:I.range/18,line:true,pierce:true,hits:new Set(),dmg:0,on:e=>{S.hurt(u,e,D_(v,c),HIT);S.lift(e,v.lift);S.cc(e,'stun',v.lift);S.cc(e,'slow',v.t,v.slow);fx(S,e,'mole_s1_hit',{})}}),u)},
  s3(S,u,c){const {v,I}=c,T=v.time,p=S.valid(c.ax,c.az,u);u.act=T+.12;u.immune=Math.max(u.immune,T+.1);u.resist=v.dr;fx(S,u,'mole_s3',{x2:p[0],z2:p[1],d:T});S.at(.12,()=>{u.push={vx:(p[0]-u.x)/(T-.14),vz:(p[1]-u.z)/(T-.14),t:T-.14,own:true}},u,false);
   S.at(T,()=>{u.resist=0;fx(S,u,'mole_s3_hit',{r:I.r});for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'stun',v.stun)}},u,false)},
  s2(S,u,c){u.act=.7;const {v,I,ax,az}=c;S.zone({k:'warn',x:ax,z:az,r:I.r,dur:.8,team:u.team});S.at(.8,()=>{fx(S,u,'mole_s2',{x:ax,z:az,r:I.r});for(const e of S.foes(u,ax,az,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'root',v.root)}
    S.zone({k:'mole_s2',x:ax,z:az,r:I.r,dur:v.dur,u,every:.5,fn:z=>{if(z.t<.4)return;for(const e of S.foes(u,z.x,z.z,z.r)){S.hurt(u,e,(v.dot+v.dotl*c.L)/2,HIT);S.cc(e,'slow',.6,v.slow)}}})},null)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<10&&(count(near,c.x,c.z,4)>=2||c.root>.3||c.stun>.3||c.hp/c.maxhp<.5))return S.cast(u,1,...aim(S,u,c,1e3,.8,D));if(S.ready(u,3)&&d<3.2&&u.hp/u.maxhp<.5)return S.cast(u,3,u.x*4-c.x*3,u.z*4-c.z*3);if(S.ready(u,0)&&d<9)return S.cast(u,0,...aim(S,u,c,18,.24,D))}},
 monkey:{dives:true,
  cast(S,u){u.adr=S.t+BLOW},
  first(S,u){if(u.adr>S.t){u.adr=0;fx(S,u,'monkey_p',{});return 1+P(u).dmg}return 1},
  s1(S,u,c){u.act=.32;const {nx,nz,v}=c;let paid=false;fx(S,u,'monkey_s1',{nx,nz,d:.26});charge(S,u,c,.26,e=>{S.hurt(u,e,D_(v,c),HIT);if(e.kind==='hero'&&!paid){paid=true;u.cds[0]*=1-v.back}},.3)},
  s3(S,u,c){u.act=.3;const {v,I,ax,az}=c;S.at(.14,()=>S.shoot({k:'monkey_s3',u,x:u.x,z:u.z,lob:1,tx:ax,tz:az,life:.35,end:()=>S.zone({k:'monkey_s3',x:ax,z:az,r:I.r,dur:v.dur,u,every:.25,fn:z=>{for(const a of S.heroes)if(a.team===u.team&&!a.dead&&hyp(a.x-z.x,a.z-z.z)<z.r){S.buff_(a,'smoke',{dr:v.dr},.4);run(a,v.ms,.4)}for(const e of S.foes(u,z.x,z.z,z.r))S.cc(e,'slow',.4,v.slow)}})}),u)},
  s2(S,u,c){u.act=.15;const {v,I}=c,g=v.dur/v.n;S.buff_(u,'joyride',{ms:v.ms,as:v.as},v.dur);fx(S,u,'monkey_s2',{r:I.r,d:v.dur});for(let i=0;i<v.n;i++)S.at(.1+i*g,()=>hitAll(S,u,S.foes(u,u.x,u.z,I.r),D_(v,c)),u,false);
   S.at(v.dur,()=>{fx(S,u,'monkey_s2_hit',{r:I.r*1.25});const l=S.foes(u,u.x,u.z,I.r*1.25);hitAll(S,u,l,own(v,c,'end','endl','enda'));for(const e of l)S.shove(e,e.x-u.x,e.z-u.z,1.4,.2)},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<4.5&&(near.length>1||c.hp/c.maxhp<.7))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)&&d<6.5&&d>2)return S.cast(u,0,...aim(S,u,c,23,.02,D));if(S.ready(u,3)&&d<5&&(al.length>1||u.hp/u.maxhp<.5))return S.cast(u,3,c.x,c.z)}},
 // ---------------- warriors
 lion:{
  tick(S,u,dt){if((u.prT=(u.prT||0)-dt)>0)return;u.prT=.25;const p=P(u);let n=0;for(const h of S.heroes)if(h.team!==u.team&&!h.dead&&hyp(h.x-u.x,h.z-u.z)<p.r&&S.visible(h,u.team))n++;u.pride=Math.min(p.max,n)},
  dmg(S,u){return 1+P(u).per*(u.pride||0)},
  s1(S,u,c){u.act=.5;const {nx,nz,v,I}=c;S.at(.24,()=>{fx(S,u,'lion_s1',{nx,nz,len:I.range,r:I.r});for(const e of line(S,u,u.x,u.z,nx,nz,I.range,I.r)){S.hurt(u,e,D_(v,c),HIT);const life=e.lives||0,B=own(v,c,'burn','burnl','burna');fx(S,e,'burning',{d:v.n});for(let i=1;i<=v.n;i++)S.at(i,()=>{if((e.lives||0)===life)S.hurt(u,e,B,{skill:true,fx:'fire'})},null)}},u)},
  s3(S,u,c){u.act=.5;const {v,I}=c,T=.32,p=jump(S,u,c,T);fx(S,u,'lion_s3',{x2:p[0],z2:p[1],d:T});S.at(T,()=>{fx(S,u,'lion_s3_hit',{x:p[0],z:p[1],r:I.r});const l=S.foes(u,p[0],p[1],I.r);hitAll(S,u,l,D_(v,c));if(l.length)S.shield(u,(v.shield+v.sl*c.L)*Math.min(4,l.length),3.5);u.cd=0},u,false)},
  s2(S,u,c){u.act=.35;const {v,I}=c;S.buff_(u,'corona',{dr:v.dr},v.dur);fx(S,u,'lion_s2',{r:I.r,d:v.dur});for(let t=.25;t<=v.dur;t+=.5)S.at(t,()=>{for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c),{skill:true,fx:'fire'});S.cc(e,'slow',.6,v.slow)}},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<4.4&&(near.length>1||c.hp/c.maxhp<.7))return S.cast(u,1,u.x,u.z);if(S.ready(u,3)&&d<7.4&&d>2.6)return S.cast(u,3,...aim(S,u,c,1e3,.32,D));if(S.ready(u,0)&&d<5)return S.cast(u,0,...aim(S,u,c,1e3,.24,D))}},
 bear:{
  dmg(S,u){return 1+P(u).max*(1-u.hp/u.maxhp)},
  s1(S,u,c){u.act=.55;const {nx,nz,v,I}=c;S.at(.28,()=>{fx(S,u,'bear_s1',{nx,nz,r:I.r});for(const e of cone(S,u,nx,nz,I.r,.45)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'stun',v.stun)}},u)},
  s3(S,u,c){u.act=.42;const {nx,nz,v}=c;fx(S,u,'bear_s3',{nx,nz,d:.26});charge(S,u,c,.26,e=>{S.hurt(u,e,D_(v,c),HIT);S.cc(e,'stun',v.stun);S.heal(u,u,own(v,c,'heal'));fx(S,e,'bear_s3_hit',{d:v.stun});return true})},
  s2(S,u,c){u.act=.95;const {nx,nz,v,I}=c;u.immune=Math.max(u.immune,.7);for(let i=0;i<v.n;i++)S.at(.24+i*.24,()=>{const f=(i+.55)*I.range/v.n,x=u.x+nx*f,z=u.z+nz*f,end=i===v.n-1,r=I.r+.18*i;fx(S,u,'bear_s2',{x,z,nx,nz,r,end});for(const e of S.foes(u,x,z,r)){S.hurt(u,e,D_(v,c)*(end?1+v.last:1),HIT);if(end){S.shove(e,nx,nz,v.push,.28);S.cc(e,'stun',v.stun)}else S.cc(e,'slow',.6,.35)}},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<6&&(near.length>1||c.hp/c.maxhp<.65||c.stun>.2))return S.cast(u,1,...aim(S,u,c,1e3,.4,D));if(S.ready(u,3)&&d<5.6&&d>1.8)return S.cast(u,3,...aim(S,u,c,20,.03,D));if(S.ready(u,0)&&d<3.3)return S.cast(u,0,c.x,c.z)}},
 croc:{
  hit(S,u,t){if(t.kind==='tower'||t.kind==='core')return;const p=P(u);u.bites=(u.bites||0)+1;if(u.bites%p.every)return;const a=S.hurt(u,t,Math.min((t.maxhp-Math.max(0,t.hp))*p.miss,t.kind==='hero'?999:140),{fx:'blood'});S.heal(u,u,a*p.heal);fx(S,t,'croc_p',{})},
  s1(S,u,c){u.act=.5;const {v,I}=c;S.at(.24,()=>{fx(S,u,'croc_s1',{r:I.r});for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c),HIT);S.shove(e,e.x-u.x,e.z-u.z,v.push,.2)}},u)},
  s3(S,u,c){u.act=.4;const {nx,nz,v}=c;fx(S,u,'croc_s3',{nx,nz,d:.3});charge(S,u,c,.3,e=>{S.hurt(u,e,D_(v,c),HIT);S.cc(e,'root',v.root);fx(S,e,'croc_s3_hit',{d:v.root});return true})},
  s2(S,u,c){u.act=.7;const {nx,nz,v,I}=c;fx(S,u,'croc_s2',{nx,nz,d:.34});S.at(.34,()=>{const l=cone(S,u,nx,nz,I.range,.4).sort((a,b)=>(a.kind==='hero'?0:50)+near2(a,u)-(b.kind==='hero'?0:50)-near2(b,u)),e=l[0],f=e?near2(e,u):2;fx(S,u,'croc_s2_hit',{x:u.x+nx*f,z:u.z+nz*f,nx,nz,hit:!!e});if(!e)return;S.hurt(u,e,D_(v,c)*(1+v.miss*(1-e.hp/e.maxhp)),{skill:true,fx:'blood'});S.cc(e,'stun',v.stun);if(e.dead&&e.kind==='hero')S.heal(u,u,u.maxhp*v.eat)},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<4.2&&(c.hp/c.maxhp<.6||c.root>.3))return S.cast(u,1,...aim(S,u,c,1e3,.34,D));if(S.ready(u,3)&&d<6&&d>2)return S.cast(u,3,...aim(S,u,c,19,.03,D));if(S.ready(u,0)&&d<3.4)return S.cast(u,0,u.x,u.z)}},
 rooster:{
  hit(S,u,t){const p=P(u);u.beats=(u.beats||0)+1;if(u.beats%p.every===0)S.at(.13,()=>{if(t.dead)return;fx(S,t,'rooster_p',{});S.hurt(u,t,u.atk*p.k,{fx:'feather'})},u,false)},
  s1(S,u,c){u.act=.3;const {nx,nz,v}=c;fx(S,u,'rooster_s1',{nx,nz,d:.24});charge(S,u,c,.24,e=>{S.hurt(u,e,D_(v,c),HIT)},.4);S.buff_(u,'kick',{as:v.as},v.t)},
  s3(S,u,c){u.act=.5;const {v,I}=c;S.at(.24,()=>{fx(S,u,'rooster_s3',{r:I.r});for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow)}for(const a of allies(S,u,I.r+1.5)){S.buff_(a,'dawn',{as:v.as},v.dur);run(a,v.ms,v.dur)}},u)},
  s2(S,u,c){const {v,I}=c,T=v.n*v.gap+.2,F=u.flurry={};u.act=T;u.actMove=true;u.safe=S.t+T;for(let i=0;i<v.n;i++)S.at(.1+i*v.gap,()=>{if(u.flurry!==F||u.held)return;const nx=dsin(u.dir),nz=dcos(u.dir),end=i===v.n-1;fx(S,u,end?'rooster_s2_end':'rooster_s2',{nx,nz,r:I.r,i});for(const e of cone(S,u,nx,nz,I.r,.35)){S.hurt(u,e,D_(v,c)*(end?v.last:1),{skill:true,fx:'feather'});if(end){S.shove(e,nx,nz,1.4,.2);S.cc(e,'stun',v.stun)}}
    const l=S.pick(u,I.r+2,true,2);if(l&&!u.human){const d=near2(l,u)||1;S.face(u,l.x,l.z);u.in.x=(l.x-u.x)/d;u.in.z=(l.z-u.z)/d}},u,false);S.at(T,()=>{if(u.flurry===F){u.flurry=null;u.actMove=false}},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<3.2&&(c.hp/c.maxhp<.75||near.length>1))return S.cast(u,1,c.x,c.z);if(S.ready(u,0)&&d<5.6&&d>1.8)return S.cast(u,0,...aim(S,u,c,19,.02,D));if(S.ready(u,3)&&d<4.8)return S.cast(u,3,u.x,u.z)}},
 // ---------------- mages
 sheep:{poke:[1e3,.22],
  cast(S,u){u.zap=S.t+BLOW},
  hit(S,u,t){if(!(u.zap>S.t)||t.kind==='tower'||t.kind==='core')return;u.zap=0;const p=P(u),D=p.d+p.l*u.lvl+p.a*power(u),l=[t,...S.foes(u,t.x,t.z,p.r).filter(e=>e!==t).sort((a,b)=>near2(a,t)-near2(b,t)).slice(0,p.n)];fx(S,u,'sheep_arc',{pts:l.map(e=>[e.x,e.z])});for(const e of l)S.hurt(u,e,D,{skill:true,fx:'volt'});if(t.ride&&!t.dead&&!(t.safe>S.t)&&!(t.immune>0)&&unseat(S,t,p.bar))fx(S,t,'unseated',{})},
  s1(S,u,c){u.act=.45;const {nx,nz,v,I}=c;S.at(.22,()=>{const L=line(S,u,u.x,u.z,nx,nz,I.range,I.r).sort((a,b)=>near2(a,u)-near2(b,u)),first=L[0],pts=[[u.x,u.z]];if(!first){fx(S,u,'sheep_s1',{pts:[...pts,[u.x+nx*I.range,u.z+nz*I.range]]});return}
    const done=[first];let at=first;while(done.length<=v.n){const e=S.foes(u,at.x,at.z,v.jump).filter(e=>!done.includes(e)).sort((a,b)=>near2(a,at)-near2(b,at))[0];if(!e)break;done.push(at=e)}fx(S,u,'sheep_s1',{pts:[...pts,...done.map(e=>[e.x,e.z])]});let k=1;for(const e of done){S.hurt(u,e,D_(v,c)*k,{skill:true,fx:'volt'});k*=v.keep}},u)},
  s3(S,u,c){u.act=.35;const {v,I}=c;S.shield(u,v.shield+v.sl*c.L+(v.sa||0)*c.A,3);S.at(.12,()=>{fx(S,u,'sheep_s3',{r:I.r});for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c),{skill:true,fx:'volt'});S.shove(e,e.x-u.x,e.z-u.z,v.push,.24);S.cc(e,'slow',v.t,v.slow)}},u)},
  s2(S,u,c){u.act=.8;const {v,I,ax,az}=c;S.at(.36,()=>{S.zone({k:'sheep_s2',x:ax,z:az,r:I.r,dur:v.dur,u,every:v.every,fn:z=>{const l=S.foes(u,z.x,z.z,z.r);for(let i=0;i<v.n&&l.length;i++){const e=l.splice(S.rnd()*l.length|0,1)[0];fx(S,u,'sheep_bolt',{x:e.x,z:e.z});S.hurt(u,e,D_(v,c),{skill:true,fx:'volt'})}}});
    S.at(v.dur,()=>{fx(S,u,'sheep_s2_end',{x:ax,z:az,r:I.r});for(const e of S.foes(u,ax,az,I.r)){S.hurt(u,e,own(v,c,'end','endl','enda'),{skill:true,fx:'volt'});S.cc(e,'stun',v.stun)}},null)},u)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&d<3.4)return S.cast(u,3,u.x,u.z);if(S.ready(u,1)&&d<10.5&&(count(near,c.x,c.z,4)>=2||c.root>0||c.hp/c.maxhp<.5))return S.cast(u,1,...aim(S,u,c,1e3,.5,D));if(S.ready(u,0)&&d<8.8)return S.cast(u,0,...aim(S,u,c,1e3,.22,D))}},
 snake:{poke:[19,.3],
  struck(S,u,t){if(!u.dosing)poison(S,u,t)},
  s1(S,u,c){u.act=.5;const {nx,nz,v,I}=c;S.at(.26,()=>S.shoot({k:'snake_s1',u,x:u.x+nx*.8,z:u.z+nz*.8,vx:nx*19,vz:nz*19,r:I.r,life:I.range/19,line:true,stop:true,hits:new Set(),dmg:D_(v,c),end:p=>{fx(S,u,'snake_s1_hit',{x:p.x,z:p.z,r:v.pool});S.zone({k:'snake_s1',x:p.x,z:p.z,r:v.pool,dur:v.dur,u,every:.5,fn:z=>{if(z.t<.4)return;for(const e of S.foes(u,z.x,z.z,z.r)){S.hurt(u,e,(v.dot+v.dotl*c.L+(v.dota||0)*c.A)/2,{skill:true,fx:'poison'});S.cc(e,'slow',.6,v.slow)}}})}}),u)},
  s3(S,u,c){u.act=.5;const {nx,nz,v,I}=c;S.at(.26,()=>{fx(S,u,'snake_s3',{nx,nz,r:I.r});for(const e of cone(S,u,nx,nz,I.r,.72)){S.hurt(u,e,D_(v,c),{skill:true,fx:'poison'});S.cc(e,'root',v.root);fx(S,e,'gazed',{d:v.root})}},u)},
  s2(S,u,c){u.act=.8;const {v,I,ax,az}=c;S.at(.4,()=>S.zone({k:'snake_s2',x:ax,z:az,r:I.r,dur:v.dur,u,every:.5,fn:z=>{for(const e of S.foes(u,z.x,z.z,z.r)){const sick=e.tox?.[u.id]>S.t;S.hurt(u,e,D_(v,c)*(sick?1+v.more:1),{skill:true,fx:'poison'});S.cc(e,'slow',.6,v.slow)}}}),u)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&d<5.2)return S.cast(u,3,...aim(S,u,c,1e3,.26,D));if(S.ready(u,1)&&d<10&&(count(near,c.x,c.z,4)>=2||c.root>0||c.hp/c.maxhp<.5))return S.cast(u,1,...aim(S,u,c,1e3,.5,D));if(S.ready(u,0)&&d<8.6)return S.cast(u,0,...aim(S,u,c,19,.26,D))}},
 // ---------------- archers
 hawk:{poke:[30,.26],
  first(S,u,t){const p=P(u),same=u.lockOn===t&&S.t<(u.lockT||0);u.lock=same?Math.min(p.max,(u.lock||0)+1):0;u.lockOn=t;u.lockT=S.t+p.t;return(1+p.per*u.lock)*(t.huntBy===u&&t.huntT>S.t?1+HEROES.hawk.s1.v.mark:1)},
  s1(S,u,c){u.act=.42;const {nx,nz,v,I}=c;S.at(.22,()=>S.shoot({k:'hawk_s1',u,x:u.x+nx*.8,z:u.z+nz*.8,vx:nx*30,vz:nz*30,r:I.r,life:I.range/30,line:true,stop:true,hits:new Set(),dmg:D_(v,c),on:e=>{e.huntBy=u;e.huntT=S.t+v.t;e.seen=S.t+v.t-1;fx(S,e,'hunted',{d:v.t})}}),u)},
  s3(S,u,c){const {v}=c;u.act=.1;S.lift(u,v.dur);S.buff_(u,'soar',{as:v.as},v.dur);run(u,v.ms,v.dur);fx(S,u,'hawk_s3',{d:v.dur})},
  s2(S,u,c){u.act=.95;const {nx,nz,v,I}=c;fx(S,u,'hawk_s2',{nx,nz,len:I.range,r:I.r,d:.7});S.at(.7,()=>{const x=u.x,z=u.z;fx(S,u,'hawk_s2_go',{nx,nz});S.shoot({k:'hawk_s2',u,x:x+nx,z:z+nz,vx:nx*44,vz:nz*44,r:I.r,life:I.range/44,line:true,pierce:true,hits:new Set(),dmg:0,on:e=>{S.hurt(u,e,D_(v,c)*(1+v.far*Math.min(1,hyp(e.x-x,e.z-z)/I.range)),HIT);S.cc(e,'stun',v.stun);fx(S,e,'hawk_s2_hit',{})}})},u)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&(d<3.6||u.hp/u.maxhp<.45))return S.cast(u,3,u.x,u.z);if(S.ready(u,1)&&d<18&&d>4&&(c.stun>.3||c.root>.4||c.hp/c.maxhp<.55))return S.cast(u,1,...aim(S,u,c,44,.7,D));if(S.ready(u,0)&&d<10)return S.cast(u,0,...aim(S,u,c,30,.22,D))}},
 raccoon:{poke:[25,.24],
  hit(S,u,t){if(t.kind!=='hero')return;const p=P(u);u.pick4=(u.pick4||0)+1;if(u.pick4%p.every===0){S.earn(u,p.gold,t);fx(S,t,'raccoon_p',{to:u.id})}},
  s1(S,u,c){u.act=.42;const {nx,nz,v,I}=c;S.at(.2,()=>{const done=new Set(),hop=(e,n,k)=>{done.add(e);S.hurt(u,e,D_(v,c)*k,HIT);fx(S,e,'raccoon_s1_hit',{});if(!n)return;const t=S.foes(u,e.x,e.z,v.jump).filter(q=>!done.has(q)).sort((a,b)=>near2(a,e)-near2(b,e))[0];if(t)S.shoot({k:'raccoon_s1',u,x:e.x,z:e.z,home:t,sp:22,life:2,one:true,end:()=>hop(t,n-1,k*v.keep)})};
    S.shoot({k:'raccoon_s1',u,x:u.x+nx*.8,z:u.z+nz*.8,vx:nx*25,vz:nz*25,r:I.r,life:I.range/25,line:true,stop:true,hits:new Set(),dmg:0,on:e=>hop(e,v.n,1)})},u)},
  s3(S,u,c){u.act=.3;const {nx,nz,v,I}=c,x=u.x,z=u.z;S.dash(u,-nx,-nz,v.back,.24);S.at(.24,()=>S.face(u,x,z),u,false);fx(S,u,'raccoon_s3',{nx:-nx,nz:-nz,d:.24});S.zone({k:'raccoon_s3',x:x+nx*.6,z:z+nz*.6,r:I.r,dur:v.dur,u,every:.5,fn:w=>{for(const e of S.foes(u,w.x,w.z,w.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',.7,v.slow)}}})},
  s2(S,u,c){u.act=.75;const {v,I,ax,az}=c;S.zone({k:'warn',x:ax,z:az,r:I.r,dur:.5,team:u.team});for(let i=0;i<v.n;i++)S.at(.5+i*v.dur/v.n,()=>{const a=S.rnd()*6.2831853,q=Math.sqrt(S.rnd())*(I.r-.6),x=ax+dsin(a)*q,z=az+dcos(a)*q;fx(S,u,'raccoon_s2',{x,z,r:v.hit,i});for(const e of S.foes(u,x,z,v.hit)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',.8,v.slow)}},null)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&d<3.6)return S.cast(u,3,c.x,c.z);if(S.ready(u,1)&&d<12.5&&(count(near,c.x,c.z,3.6)>=2||c.root>.4||c.stun>.4||c.hp/c.maxhp<.5))return S.cast(u,1,...aim(S,u,c,1e3,.8,D));if(S.ready(u,0)&&d<9)return S.cast(u,0,...aim(S,u,c,25,.2,D))}},
 // ---------------- supports
 panda:{support:true,noPoke:true, // its first skill moves the hero
 
  brew(S,u,a,h){S.heal(u,a,h);const p=P(u);S.buff_(a,'tea',{dr:p.dr},p.t)},
  // a short run-up, then over the pole; where it stood a shoot comes up, a snack for one teammate
  s1(S,u,c){const T=.52,{v}=c;u.act=.16+T+.12;S.at(.16,()=>{const p=jump(S,u,c,T);fx(S,u,'panda_s1',{x2:p[0],z2:p[1],nx:c.nx,nz:c.nz,d:T});S.at(T,()=>{const mine=S.zones.filter(z=>z.k==='panda_shoot'&&z.u===u&&!z.done);if(mine.length>=v.n){mine[0].done=true;mine[0].dur=0}
      fx(S,u,'panda_s1_hit',{x:p[0],z:p[1]});S.zone({k:'panda_shoot',one:true,x:p[0],z:p[1],r:v.near,dur:v.dur,u,every:.1,fn:z=>{if(z.done||z.t<.25)return;for(const a of S.heroes)if(a!==u&&a.team===u.team&&!a.dead&&!a.held&&a.hp<a.maxhp-1&&hyp(a.x-z.x,a.z-z.z)<z.r+a.r*.5){z.done=true;z.dur=0;fx(S,a,'panda_eat',{});this.brew(S,u,a,own(v,c));return}}})},u,false)},u)},
  s3(S,u,c){u.act=.35;const {v,I}=c,a=friendAt(S,u,c.ax,c.az,I.range);if(a)S.face(u,a.x,a.z);S.at(.16,()=>{for(const h of a&&!a.dead?[a,u]:[u]){fx(S,h,'panda_s3',{from:u.id});this.brew(S,u,h,own(v,c));run(h,v.ms,v.t)}},u,false)},
  s2(S,u,c){u.act=.5;const {v,I,ax,az}=c,pts=(c.line&&posts(u.x,u.z,c.line,I.range,v.len))||posts(u.x,u.z,across(u.x,u.z,ax,az,v.len),I.range+v.len,v.len),m=pts[pts.length>>1];S.face(u,m[0],m[1]);
    S.at(.22,()=>{const f=raise(S,{team:u.team,pts,r:.5,until:S.t+v.dur});pts.forEach((p,i)=>{if(S.sd(p[0],p[1])<.2)S.emit('fx',{k:'panda_cane',id:u.id,x:p[0],z:p[1],d:v.dur,i})});
      S.at(v.dur,()=>{pts.forEach((p,i)=>S.emit('fx',{k:'panda_s2_hit',id:u.id,x:p[0],z:p[1],r:I.r,i}));S.emit('fx',{k:'panda_burst',id:u.id,x:m[0],z:m[1]});const M=pts.reduce((q,p)=>[q[0]+p[0]/pts.length,q[1]+p[1]/pts.length],[0,0]),R=Math.max(...pts.map(p=>hyp(p[0]-M[0],p[1]-M[1])))+I.r;for(const e of S.foes(u,M[0],M[1],R))if(reach(f,e.x,e.z).d<I.r+e.r*.5)S.hurt(u,e,D_(v,c),HIT)},null)},u)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<9&&(near.length>=2||c.hp/c.maxhp<.35||u.hp/u.maxhp<.45)){const f=u.hp<c.hp*.6?.45:Math.min(1.25,1+1.2/d);return S.cast(u,1,u.x+(c.x-u.x)*f,u.z+(c.z-u.z)*f)}
    if(S.ready(u,0)&&u.hp/u.maxhp<.35&&d<4.5){const [bx,bz]=S.map.spawns[u.team],l=hyp(bx-u.x,bz-u.z)||1;return S.cast(u,0,u.x+(bx-u.x)/l*6,u.z+(bz-u.z)/l*6)}},
  care(S,u,al){const a=al.filter(a=>a!==u&&!a.held).sort((p,q)=>p.hp/p.maxhp-q.hp/q.maxhp)[0];if(S.ready(u,3)&&(a&&a.hp/a.maxhp<.7||u.hp/u.maxhp<.45)){const t=a&&near2(a,u)<9?a:u;return S.cast(u,3,t.x,t.z)}
    if(S.ready(u,0)&&a&&a.hp/a.maxhp<.6&&near2(a,u)<6.5&&near2(a,u)>2)S.cast(u,0,a.x,a.z)}},
 mouse:{support:true,
  tick(S,u,dt){if((u.ringT=(u.ringT||0)-dt)>0)return;u.ringT=.5;const p=P(u);for(const a of allies(S,u,p.r))if(a!==u)S.buff_(a,'chime',{ms:p.ms,as:p.as},.8)},
  s1(S,u,c){u.act=.5;const {nx,nz,v,I}=c;S.at(.24,()=>{const x=u.x,z=u.z,sp=17,T=I.range/sp,H=new Set([u]);S.shoot({k:'mouse_s1',u,x:x+nx*.8,z:z+nz*.8,vx:nx*sp,vz:nz*sp,r:I.r,life:T,line:true,pierce:true,hits:new Set(),dmg:D_(v,c),on:e=>S.cc(e,'slow',v.t,v.slow)});
    for(let i=0;i<8;i++)S.at(i*T/8,()=>{const px=x+nx*I.range*i/8,pz=z+nz*I.range*i/8;for(const a of S.heroes)if(a.team===u.team&&!a.dead&&!H.has(a)&&hyp(a.x-px,a.z-pz)<I.r+.9){H.add(a);S.heal(u,a,own(v,c));fx(S,a,'chimed',{})}},null)},u)},
  s3(S,u,c){u.act=.35;const {v,I}=c;S.at(.14,()=>{for(const a of weakest(S,u,I.range).filter(h=>!h.held).slice(0,v.n)){S.shield(a,own(v,c,'shield','sl','sa')*S.mercy(u),v.dur);S.buff_(a,'petals',{as:v.as},v.dur);fx(S,a,'mouse_s3',{d:v.dur})}},u,false)},
  s2(S,u,c){u.act=.8;const {v,I}=c;fx(S,u,'mouse_s2',{r:I.r,d:.42});S.at(.42,()=>{fx(S,u,'mouse_s2_hit',{r:I.r});for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'stun',v.stun);fx(S,e,'asleep',{d:v.stun})}for(const a of allies(S,u,I.r+1.5)){S.heal(u,a,own(v,c));run(a,v.ms,2.5)}},u)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<5.6&&(count(near,u.x,u.z,6)>=2||u.hp/u.maxhp<.5))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)&&d<9)return S.cast(u,0,...aim(S,u,c,17,.24,D))},
  care(S,u,al){if(S.ready(u,3)&&al.some(a=>a.hp/a.maxhp<.75&&S.t-a.lastHit<3))S.cast(u,3,u.x,u.z)}}};
