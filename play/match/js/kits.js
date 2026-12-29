// Hero kits (second roster here, first in kits1.js, third in kits3.js). Each kit is a small plug-in for the simulation, so adding a hero never touches sim.js:
//  s1 / s3 / s2(S,u,c)  the three casts. c = {ax,az aim point, nx,nz direction, I table entry, v numbers, L level, A attack}
//  hit(S,u,t,crit)      a basic attack landed          cast(S,u,slot)  any signature skill was used
//  tick(S,u,dt)         every step                     dmg(S,u,t,skill) factor on damage dealt
//  slay(S,u,t)          this hero gave t, a minion or a monster, the last hit       flee(S,u,near)  bots: a way out, true when used
//  last(S,u)            this hero is about to go down; returns true when it does not after all
//  first(S,u,t)         factor on a basic attack       struck(S,u,t)   a skill of this hero hurt t       kill(S,u)  got a kill
//  taken(S,u,by,o)      factor on damage this hero receives from `by`; o as given to Sim.hurt
//  stunned(S,u,t)       this hero, or the vehicle under it, stunned t
//  cleave / poke / support / dives: melee splash share, [speed, delay] of s1 for bots, bots keep s1 for allies, bots prefer soft targets
//  care(S,u,al,near)    bot upkeep outside of fights
//  ai(S,u,c,near,al,D)  bot decision in a fight; returns true once something was cast
import { BLOW } from './blow.js';
import { dsin, dcos, datan2 } from './dmath.js';
import { HEROES } from './data.js';
import { hyp, D_, P, hitAll, E, line, allies, weakest, count, aim } from './kitlib.js';
import { KITS1 } from './kits1.js';
import { KITS3 } from './kits3.js';
import { KITS4 } from './kits4.js';
import { KITS5 } from './kits5.js';
import { KITS6 } from './kits6.js';
import { KITS7 } from './kits7.js';
import { KITS8 } from './kits8.js';
export const KITS={...KITS1,...KITS3,...KITS4,...KITS5,...KITS6,...KITS7,...KITS8,
 boar:{
  cast(S,u){S.shield(u,u.maxhp*P(u).shield,3)},
  s1(S,u,c){u.act=.72;const {nx,nz,v,I}=c;S.at(.34,()=>{const x=u.x,z=u.z;E(S,u,'fissure',{nx,nz,len:I.range});for(let i=0;i<4;i++)S.at(i*.07,()=>{const a=I.range/4*i;for(const e of line(S,u,x+nx*a,z+nz*a,nx,nz,I.range/4,I.r))if(!(e.fz>S.t)){e.fz=S.t+.5;S.hurt(u,e,D_(v,c),{skill:true});S.cc(e,'slow',v.t,v.slow)}},u,false)},u)},
  s3(S,u,c){u.act=.62;const {nx,nz,v,I}=c,done=new Set();E(S,u,'rush',{nx,nz,d:.38});S.dash(u,nx,nz,I.range,.38);u.immune=Math.max(u.immune,.38);for(let i=0;i<=8;i++)S.at(i*.045,()=>{for(const e of S.foes(u,u.x+nx*.7,u.z+nz*.7,I.r))if(!done.has(e)){done.add(e);S.hurt(u,e,D_(v,c),{skill:true});S.shove(e,nx,nz,Math.max(1,I.range*(1-i/9)),.3);S.cc(e,'stun',v.stun)}},u,false)},
  s2(S,u,c){u.act=1.35;const {v,I}=c;S.zone({k:'warn',x:u.x,z:u.z,r:I.r,dur:1.2,team:u.team});for(let i=0;i<3;i++)S.at(.4+i*.4,()=>{const r=I.r*(.55+.225*i);E(S,u,'quake',{r,n:i});const l=S.foes(u,u.x,u.z,r);hitAll(S,u,l,D_(v,c)*(i===2?1.5:1));for(const e of l)if(i===2){S.shove(e,e.x-u.x,e.z-u.z,1.6,.25);if(e.push)S.lift(e,.25);S.cc(e,'stun',v.stun)}else S.cc(e,'slow',.6,.4)},u,false)},
  ai(S,u,c,near,al,D){const d=hyp(c.x-u.x,c.z-u.z);if(S.ready(u,1)&&(count(near,u.x,u.z,5)>=2||d<3.6&&c.hp/c.maxhp<.6))return S.cast(u,1,c.x,c.z);if(S.ready(u,3)&&d<6.4&&d>1.4)return S.cast(u,3,...aim(S,u,c,22,.05,D));if(S.ready(u,0)&&d<7)return S.cast(u,0,...aim(S,u,c,26,.34,D))}},
 turtle:{
  tick(S,u){const p=P(u);if(S.t-u.lastHit>p.every&&S.t>(u.shellAt||0)){u.shellAt=S.t+p.every;S.shield(u,u.maxhp*p.shield,12)}},
  s1(S,u,c){u.act=.5;const {nx,nz,v,I}=c;S.dash(u,nx,nz,I.range*.6,.18);S.at(.17,()=>{E(S,u,'bash',{nx,nz});const l=S.foes(u,u.x+nx*1.3,u.z+nz*1.3,I.r);hitAll(S,u,l,D_(v,c));for(const e of l){S.shove(e,nx,nz,1.2,.14);S.cc(e,'stun',v.stun)}},u,false)},
  s3(S,u,c){u.act=.35;const {v,I}=c,m=weakest(S,u,I.range).find(h=>h!==u);for(const a of m?[u,m]:[u]){S.shield(a,(v.shield+v.sl*c.L)*S.mercy(u),2.5);S.emit('watershield',{id:a.id,d:2.5});const l=a.lives||0;S.at(2.5,()=>{if(a.dead||(a.lives||0)!==l)return;S.emit('splash',{id:a.id,x:a.x,z:a.z,r:I.r});hitAll(S,u,S.foes(u,a.x,a.z,I.r),D_(v,c))},null)}},
  s2(S,u,c){u.act=.8;const {v,I}=c;S.at(.35,()=>S.zone({k:'dome',x:u.x,z:u.z,r:I.r,dur:v.dur,u,every:.25,fn:z=>{for(const a of S.heroes)if(a.team===u.team&&!a.dead&&hyp(a.x-z.x,a.z-z.z)<z.r)S.buff_(a,'dome',{dr:v.dr},.4);for(const e of S.foes(u,z.x,z.z,z.r)){S.hurt(u,e,(v.d+v.l*c.L)/2,{skill:true});S.cc(e,'slow',.4,v.slow)}}}),u,false)},
  ai(S,u,c,near,al,D){const d=hyp(c.x-u.x,c.z-u.z);if(S.ready(u,1)&&near.length>=2&&al.length>=2&&d<6)return S.cast(u,1,u.x,u.z);if(S.ready(u,3)&&al.some(a=>a.hp/a.maxhp<.75&&S.t-a.lastHit<2))return S.cast(u,3,u.x,u.z);if(S.ready(u,0)&&d<4.2)return S.cast(u,0,...aim(S,u,c,24,.05,D))}},
 tiger:{
  hit(S,u){const p=P(u);u.stk=S.t<(u.stkT||0)?Math.min(p.max,(u.stk||0)+1):1;u.stkT=S.t+3.5;S.buff_(u,'claws',{as:p.as*u.stk},3.5);if(u.stk>=p.max)S.heal(u,u,u.maxhp*p.heal)},
  s1(S,u,c){u.act=.5;const {v,I}=c,p=S.valid(c.ax,c.az,u),T=.3;E(S,u,'leapfx',{d:T});S.lift(u,T);u.push={vx:(p[0]-u.x)/T,vz:(p[1]-u.z)/T,t:T,own:true};S.at(T,()=>{E(S,u,'pounce',{x:p[0],z:p[1],r:I.r});const l=S.foes(u,p[0],p[1],I.r);hitAll(S,u,l,D_(v,c));for(const e of l)S.cc(e,'slow',v.t,v.slow);u.cd=0},u,false)},
  s3(S,u,c){u.act=.6;const {v,I}=c;S.at(.28,()=>{E(S,u,'growl',{r:I.r});const l=S.foes(u,u.x,u.z,I.r);hitAll(S,u,l,D_(v,c));for(const e of l)S.buff_(e,'sunder',{armK:-v.arm},v.t);S.heal(u,u,(v.heal+v.hl*c.L)*Math.min(4,l.length))},u)},
  s2(S,u,c){u.act=.4;const {v}=c;u.stun=u.root=u.slowT=0;u.immune=Math.max(u.immune,.8);S.buff_(u,'rage',{as:v.as,ms:v.ms,ls:v.ls},v.dur);E(S,u,'rage',{dur:v.dur})},
  ai(S,u,c,near,al,D){const d=hyp(c.x-u.x,c.z-u.z);if(S.ready(u,1)&&d<4.5&&(near.length>1||c.hp/c.maxhp<.7))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)&&d<7.6&&d>2.6)return S.cast(u,0,...aim(S,u,c,1e3,.3,D));if(S.ready(u,3)&&d<3.6)return S.cast(u,3,u.x,u.z)}},
 wolf:{
  dmg(S,u,t){const p=P(u);return t.hp/t.maxhp<p.hp?1+p.dmg:1},
  s1(S,u,c){u.act=.5;const {nx,nz,v,I}=c;S.at(.2,()=>{E(S,u,'crescent',{nx,nz,r:I.r});for(const e of S.foes(u,u.x,u.z,I.r)){const dx=e.x-u.x,dz=e.z-u.z,d=hyp(dx,dz)||1;if((dx*nx+dz*nz)/d<-.1)continue;S.hurt(u,e,D_(v,c)*(d>I.r*.55?1+v.edge:1),{skill:true,fx:'moon'})}},u)},
  s3(S,u,c){u.act=.26;const {nx,nz,v,I}=c;S.dash(u,nx,nz,I.range,.16);S.at(.13,()=>{E(S,u,'stepcut',{nx,nz});hitAll(S,u,S.foes(u,u.x,u.z,I.r+.6),D_(v,c),'moon')},u,false);if(!(u.again>S.t)){u.again=S.t+v.again;u.againS=3;u.againD=v.again;u.cds[3]=.35;u.stepCd=S.t+I.cd}else{u.again=0;u.cds[3]=Math.max(1,(u.stepCd||0)-S.t)}},
  tick(S,u){if(u.again&&u.again<=S.t){u.again=0;u.cds[3]=Math.max(u.cds[3],(u.stepCd||0)-S.t)}},
  s2(S,u,c){u.act=.9;const {v,I}=c,p=S.valid(c.ax,c.az,u),T=.32;S.zone({k:'warn',x:p[0],z:p[1],r:I.r+.4,dur:.62,team:u.team});S.at(.3,()=>{u.push={vx:(p[0]-u.x)/T,vz:(p[1]-u.z)/T,t:T,own:true};u.immune=Math.max(u.immune,T);S.lift(u,T);E(S,u,'leapfx',{d:T,big:1})},u);S.at(.62,()=>{E(S,u,'execute',{x:p[0],z:p[1],r:I.r+.4});let kill=false;for(const e of S.foes(u,p[0],p[1],I.r+.4)){S.hurt(u,e,D_(v,c)*(1+v.miss*(1-e.hp/e.maxhp)),{skill:true,fx:'moon'});if(e.dead&&e.kind==='hero')kill=true}if(kill)u.cds[1]*=.5},u,false)},
  ai(S,u,c,near,al,D){const d=hyp(c.x-u.x,c.z-u.z),h=c.hp/c.maxhp;if(S.ready(u,1)&&d<7&&(h<.5||c.stun>.3))return S.cast(u,1,...aim(S,u,c,1e3,.6,D));if(S.ready(u,0)&&d<3.8)return S.cast(u,0,c.x,c.z);if(S.ready(u,3)&&d<7.5&&d>2.4)return S.cast(u,3,...aim(S,u,c,30,.05,D))}},
 cat:{
  tick(S,u){const hid=u.bush||u.hide>S.t;if(hid)u.ambT=S.t+P(u).t},
  hit(S,u,t){},
  first(S,u){if(u.ambT>S.t){u.ambT=0;E(S,u,'ambush',{});return 1+P(u).dmg}return 1},
  s1(S,u,c){u.act=.34;const {v,I}=c,a=datan2(c.nx,c.nz),H=new Set();S.at(.14,()=>{for(const k of[-1,0,1]){const b=a+k*.17,x=dsin(b),z=dcos(b);S.shoot({k:'knife',u,x:u.x+x*.6,z:u.z+z*.6,vx:x*26,vz:z*26,r:I.r,life:I.range/26,line:true,pierce:true,hits:H,dmg:D_(v,c),on:e=>S.cc(e,'slow',v.t,v.slow)})}},u)},
  s3(S,u,c){const {v}=c;u.act=.12;S.at(.1,()=>{u.hide=S.t+v.dur;u.seen=-99;u.haste=v.ms;u.hasteT=v.dur;E(S,u,'vanish',{d:v.dur})},u,false)},
  s2(S,u,c){const {v,I}=c;u.act=.16*v.n+.2;u.resist=v.dr;u.immune=Math.max(u.immune,u.act);E(S,u,'shadows',{r:I.r,dur:u.act});let last=null;for(let i=0;i<v.n;i++)S.at(.1+i*.16,()=>{const l=S.foes(u,u.x,u.z,I.r).filter(e=>S.visible(e,u.team)||e.seen>S.t-2);if(!l.length)return;l.sort((a,b)=>(a.kind==='hero'?0:50)+(a===last?8:0)+a.hp/a.maxhp*4-((b.kind==='hero'?0:50)+(b===last?8:0)+b.hp/b.maxhp*4));const e=last=l[0],q=i*2.4,p=S.valid(e.x+dsin(q)*1.4,e.z+dcos(q)*1.4,u);E(S,u,'blinkcut',{x2:p[0],z2:p[1],to:e.id});u.x=p[0];u.z=p[1];S.face(u,e.x,e.z);S.hurt(u,e,D_(v,c),{skill:true,fx:'pink'})},u,false);S.at(u.act,()=>{u.resist=0},u,false)},
  ai(S,u,c,near,al,D){const d=hyp(c.x-u.x,c.z-u.z);if(S.ready(u,3)&&d>5&&d<13)return S.cast(u,3,u.x,u.z);if(u.hide>S.t&&d>2.6)return true;if(S.ready(u,1)&&d<4.5&&(c.hp/c.maxhp<.65||near.length>1))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)&&d<7.4)return S.cast(u,0,...aim(S,u,c,26,.14,D))}},
 crane:{poke:[22,.3],
  chill(S,u,e){const p=P(u);if(e.kind!=='hero'&&e.kind!=='mon'&&e.kind!=='minion')return;e.frost=S.t<(e.frostT||0)?(e.frost||0)+1:1;e.frostT=S.t+p.t;if(e.frost>=p.n){e.frost=0;S.cc(e,'root',p.root);S.emit('frozen',{id:e.id,d:p.root})}},
  s1(S,u,c){u.act=.55;const {nx,nz,v,I}=c;S.at(.3,()=>S.shoot({k:'icicle',u,x:u.x+nx*.8,z:u.z+nz*.8,vx:nx*22,vz:nz*22,r:I.r,life:I.range/22,line:true,stop:true,hits:new Set(),dmg:0,end:p=>{S.emit('icehit',{x:p.x,z:p.z,r:v.boom});for(const e of S.foes(u,p.x,p.z,v.boom)){S.hurt(u,e,D_(v,c),{skill:true,fx:'ice'});S.cc(e,'slow',v.t,v.slow);KITS.crane.chill(S,u,e)}}}),u)},
  s3(S,u,c){u.act=.42;const {v,I}=c;S.at(.18,()=>{E(S,u,'frostring',{r:I.r});for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c),{skill:true,fx:'ice'});S.cc(e,'root',v.root);S.emit('frozen',{id:e.id,d:v.root})}u.haste=v.ms;u.hasteT=2},u)},
  s2(S,u,c){u.act=.9;const {v,I,ax,az}=c;S.at(.4,()=>S.zone({k:'blizzard',x:ax,z:az,r:I.r,dur:v.dur,u,every:.4,fn:z=>{for(const e of S.foes(u,z.x,z.z,z.r)){S.hurt(u,e,D_(v,c),{skill:true,fx:'ice'});S.cc(e,'slow',.6,v.slow)}}}),u);S.at(.4+v.dur,()=>{S.emit('iceburst',{x:ax,z:az,r:I.r});for(const e of S.foes(u,ax,az,I.r)){S.hurt(u,e,v.end+v.el*c.L+c.A*v.enda,{skill:true,fx:'ice'});S.cc(e,'stun',v.stun)}},null)},
  ai(S,u,c,near,al,D){const d=hyp(c.x-u.x,c.z-u.z);if(S.ready(u,3)&&d<3.8)return S.cast(u,3,u.x,u.z);if(S.ready(u,1)&&d<10&&(count(near,c.x,c.z,4)>=2||c.root>0||c.hp/c.maxhp<.5))return S.cast(u,1,...aim(S,u,c,1e3,.5,D));if(S.ready(u,0)&&d<9)return S.cast(u,0,...aim(S,u,c,22,.3,D))}},
 raven:{poke:[17,.3],
  dmg(S,u,t,skill){return skill?(1+P(u).per*(u.souls||0))*(t.markBy===u&&t.markT>S.t?1+HEROES.raven.s1.v.mark:1):1},
  fallen(S,u,t){if(hyp(t.x-u.x,t.z-u.z)<14&&(u.souls||0)<P(u).max){u.souls=(u.souls||0)+1;E(S,u,'soul',{x2:t.x,z2:t.z,n:u.souls})}},
  s1(S,u,c){u.act=.55;const {nx,nz,v,I}=c;S.at(.28,()=>S.shoot({k:'crows',u,x:u.x+nx,z:u.z+nz,vx:nx*17,vz:nz*17,r:I.r,life:I.range/17,line:true,pierce:true,hits:new Set(),dmg:D_(v,c),on:e=>{e.markBy=u;e.markT=S.t+v.t}}),u)},
  s3(S,u,c){u.act=.22;const {v,I}=c,x=u.x,z=u.z,p=S.valid(x+c.nx*I.range,z+c.nz*I.range,u);S.zone({k:'warn',x,z,r:I.r,dur:.7,team:u.team});E(S,u,'swap',{x2:p[0],z2:p[1]});u.x=p[0];u.z=p[1];S.at(.7,()=>{S.emit('shadowboom',{x,z,r:I.r});for(const e of S.foes(u,x,z,I.r)){S.hurt(u,e,D_(v,c),{skill:true,fx:'blood'});S.cc(e,'slow',1.4,v.slow)}},null)},
  s2(S,u,c){u.act=.9;const {v,I,ax,az}=c;S.at(.45,()=>S.zone({k:'vortex',x:ax,z:az,r:I.r,dur:v.dur,u,every:.3,fn:z=>{for(const e of S.foes(u,z.x,z.z,z.r)){S.hurt(u,e,D_(v,c),{skill:true,fx:'blood'});const dx=z.x-e.x,dz=z.z-e.z,d=hyp(dx,dz);if(d>.7)S.shove(e,dx,dz,Math.min(d,.75),.2);S.cc(e,'slow',.4,.25)}}}),u);S.at(.45+v.dur,()=>{S.emit('shadowboom',{x:ax,z:az,r:I.r*.8,big:1});for(const e of S.foes(u,ax,az,I.r*.8))S.hurt(u,e,v.end+v.el*c.L+c.A*v.enda,{skill:true,fx:'blood'})},null)},
  ai(S,u,c,near,al,D){const d=hyp(c.x-u.x,c.z-u.z);if(S.ready(u,3)&&d<3.6&&u.hp/u.maxhp<.6)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z);if(S.ready(u,1)&&d<9.5&&(count(near,c.x,c.z,4.4)>=2||c.hp/c.maxhp<.55))return S.cast(u,1,...aim(S,u,c,1e3,.45,D));if(S.ready(u,0)&&d<9.4)return S.cast(u,0,...aim(S,u,c,17,.28,D))}},
 frog:{poke:[15,.3],support:true,
  tick(S,u,dt){if((u.dewT=(u.dewT||0)-dt)>0)return;u.dewT=.5;for(const a of allies(S,u,P(u).r))if(a.hp<a.maxhp)S.heal(u,a,a.maxhp*P(u).regen*.5)},
  s1(S,u,c){u.act=.5;const {nx,nz,v,I}=c;S.at(.26,()=>S.shoot({k:'bubble',u,x:u.x+nx*.8,z:u.z+nz*.8,vx:nx*15,vz:nz*15,r:I.r,life:I.range/15,line:true,stop:true,hits:new Set(),dmg:D_(v,c),on:e=>{S.cc(e,'stun',v.stun);S.emit('bubbled',{id:e.id,d:v.stun})}}),u)},
  s3(S,u,c){u.act=.42;const {v,I}=c;let from=u;weakest(S,u,I.range).slice(0,v.n).forEach((a,i)=>S.at(.2+i*.14,()=>{if(a.dead)return;S.emit('lotus',{id:from.id,to:a.id});from=a;S.heal(u,a,D_({d:v.h,l:v.l,a:v.a},c))},null))},
  s2(S,u,c){u.act=1;const {nx,nz,v,I}=c;S.at(.5,()=>{const H=new Set(),T=I.range/14;E(S,u,'drumwave',{nx,nz,len:I.range,r:I.r,d:T});S.shoot({k:'wave',u,x:u.x,z:u.z,vx:nx*14,vz:nz*14,r:I.r,life:T,line:true,pierce:true,hits:new Set(),dmg:D_(v,c),on:e=>{S.shove(e,nx,nz,v.push,.35);S.cc(e,'slow',1.4,.4)}});for(let i=0;i<8;i++)S.at(i*T/8,()=>{const x=u.x+nx*I.range*i/8,z=u.z+nz*I.range*i/8;for(const a of S.heroes)if(a.team===u.team&&!a.dead&&!H.has(a)&&hyp(a.x-x,a.z-z)<I.r+1){H.add(a);S.heal(u,a,v.h+v.hl*c.L+(v.ha||0)*c.A);a.haste=v.ms;a.hasteT=2.5}},u,false)},u)},
  ai(S,u,c,near,al,D){const d=hyp(c.x-u.x,c.z-u.z);if(S.ready(u,1)&&d<11&&(near.length>=2||al.some(a=>a.hp/a.maxhp<.5)))return S.cast(u,1,...aim(S,u,c,14,.5,D));if(S.ready(u,0)&&d<9)return S.cast(u,0,...aim(S,u,c,15,.26,D))},
  care(S,u,al){if(S.ready(u,3)&&al.some(a=>a.hp/a.maxhp<.72))S.cast(u,3,u.x,u.z)}},
 hedgehog:{
  hit(S,u,t){if(u.combo%4===0&&t.kind!=='tower'&&t.kind!=='core')S.hurt(u,t,Math.min(t.maxhp*P(u).hp,t.kind==='hero'?999:120),{fx:'spike'})},
  first(S,u){if(u.rolled>S.t){u.rolled=0;return 1+HEROES.hedgehog.s3.v.dmg}return 1},
  s1(S,u,c){S.buff_(u,'rapid',{as:c.v.as},c.v.dur);E(S,u,'rapid',{dur:c.v.dur})},
  s3(S,u,c){u.act=.26;S.dash(u,c.nx,c.nz,c.I.range,.24);E(S,u,'rollfx',{d:.26});u.rolled=S.t+BLOW;u.cd=0},
  s2(S,u,c){u.act=1;const {v,I}=c,a=datan2(c.nx,c.nz);for(let w=0;w<2;w++)S.at(.3+w*.35,()=>{const H=new Map();E(S,u,'volley',{nx:c.nx,nz:c.nz});for(let i=0;i<v.n;i++){const b=a+(i-(v.n-1)/2)*.105+(w?.05:0),x=dsin(b),z=dcos(b);S.shoot({k:'spike',u,x:u.x+x*.7,z:u.z+z*.7,vx:x*27,vz:z*27,r:I.r,life:I.range/27,line:true,pierce:true,hits:new Set(),dmg:0,on:e=>{const n=H.get(e)||0;H.set(e,n+1);S.hurt(u,e,D_(v,c)*(n?.35:1),{skill:true,fx:'spike'});S.cc(e,'slow',1,v.slow)}})}},u)},
  ai(S,u,c,near,al,D){const d=hyp(c.x-u.x,c.z-u.z);if(S.ready(u,3)&&d<3.4){return S.cast(u,3,u.x*2-c.x,u.z*2-c.z)}if(S.ready(u,1)&&d<9&&(near.length>=2||c.hp/c.maxhp<.6))return S.cast(u,1,...aim(S,u,c,27,.35,D));if(S.ready(u,0)&&d<8.4)return S.cast(u,0,c.x,c.z)}},
 squirrel:{
  farm(S,u){const p=P(u);if((u.hoard||0)<p.max){u.hoard=Math.min(p.max,(u.hoard||0)+p.per);u.base.atk+=p.per;S.recalc(u)}},
  s1(S,u,c){u.act=.55;const {v,I,ax,az}=c;S.at(.28,()=>S.shoot({k:'cone',u,x:u.x,z:u.z,lob:1,tx:ax,tz:az,life:.42,end:()=>{S.emit('conehit',{x:ax,z:az,r:I.r});for(const e of S.foes(u,ax,az,I.r)){S.hurt(u,e,D_(v,c),{skill:true,fx:'leaf'});S.cc(e,'slow',v.t,v.slow)}}}),u)},
  s3(S,u,c){u.act=.32;const {v,I,ax,az}=c;S.at(.16,()=>{const mine=S.zones.filter(z=>z.k==='trap'&&z.u===u&&!z.done);if(mine.length>=v.n)mine[0].dur=0;S.zone({k:'trap',x:ax,z:az,r:I.r,dur:v.dur,u,veiled:!!S.inBush({x:ax,z:az}),every:.15,fn:z=>{if(z.done||z.t<.5)return;const l=S.foes(u,z.x,z.z,z.r);if(!l.some(e=>e.kind==='hero'||e.kind==='mon'))return;z.done=true;z.dur=0;S.emit('trapped',{x:z.x,z:z.z,r:z.r});for(const e of S.foes(u,z.x,z.z,z.r+.6)){S.hurt(u,e,D_(v,c),{skill:true,fx:'leaf'});S.cc(e,'root',v.root);e.seen=S.t+1.5}}})},u)},
  s2(S,u,c){u.act=.8;const {v,I,ax,az}=c;S.zone({k:'warn',x:ax,z:az,r:I.r,dur:1.15,team:u.team});S.emit('giantcone',{x:ax,z:az,d:1.15});S.at(1.15,()=>{S.emit('conehit',{x:ax,z:az,r:I.r,big:1});for(const e of S.foes(u,ax,az,I.r)){S.hurt(u,e,D_(v,c),{skill:true,fx:'leaf'});S.shove(e,e.x-ax,e.z-az,v.push,.25);S.cc(e,'stun',.5)}},null)},
  ai(S,u,c,near,al,D){const d=hyp(c.x-u.x,c.z-u.z);if(S.ready(u,3)&&d<4.5)return S.cast(u,3,(c.x+u.x)/2,(c.z+u.z)/2);if(S.ready(u,1)&&d<15&&(count(near,c.x,c.z,3.4)>=2||c.root>.5||c.stun>.4||c.hp/c.maxhp<.45))return S.cast(u,1,...aim(S,u,c,1e3,.9,D));if(S.ready(u,0)&&d<9.4)return S.cast(u,0,...aim(S,u,c,22,.3,D))}}};
