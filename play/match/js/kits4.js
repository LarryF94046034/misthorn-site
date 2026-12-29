// Kits of the fourth roster (numbers in roster4.js, pictures in fxdata4.js). The hooks are described at the top of kits.js.
import { dsin, dcos, datan2 } from './dmath.js';
import { hyp, D_, P, hitAll, allies, weakest, count, aim, line, power } from './kitlib.js';
import { nap, stepNap } from './nap.js';
import { fx, HIT, run, own, cone, charge, jump, near2 } from './kits3.js';
import { mark, onMark } from './bounce.js';
import { unseat, surf, riderAt, RIDES } from './rides.js';
/** Did an enemy hero hurt u after the moment `since`? */
export const hurtBy=(S,u,since)=>S.heroes.some(h=>h.team!==u.team&&u.dmgBy[h.id]>since);
export const friend=(S,u,r)=>weakest(S,u,r).find(h=>h!==u&&!h.held);
/** Takes control effects off an ally. */
export const free=t=>{t.stun=Math.min(t.stun,0);t.root=Math.min(t.root,0);t.mute=Math.min(t.mute,0);t.blind=Math.min(t.blind,0);t.slowT=0};
export const away=(S,u,l,x,z,push,dur=.2)=>{for(const e of l)S.shove(e,e.x-x,e.z-z,push,dur)};
/** An area heal that also reaches allies in the area `z`. */
export const inside=(S,u,z)=>S.heroes.filter(a=>a.team===u.team&&!a.dead&&!a.held&&hyp(a.x-z.x,a.z-z.z)<z.r);
/** Bots steer themselves towards `t` during skills that let them walk. */
export const steer=(S,u,t)=>{if(u.human||!t)return;const d=near2(t,u)||1;S.face(u,t.x,t.z);u.in.x=(t.x-u.x)/d;u.in.z=(t.z-u.z)/d};
/** Distance a walker covered; jumps such as recall count as nothing. */
export const walked=(u,key)=>{const o=u[key],d=o?hyp(u.x-o[0],u.z-o[1]):0;if(o){o[0]=u.x;o[1]=u.z}else u[key]=[u.x,u.z];return d<1.5?d:0};
/** Seconds the hero has been standing on one spot. */
export const still=(u,dt)=>{u.idle=walked(u,'idleAt')>.012?0:(u.idle||0)+dt;return u.idle};
/** Second press of a skill inside its window: `open` starts the window, `shut` puts the full cooldown back. */
export const open=(S,u,s,I,t)=>{u.again=S.t+t;u.againS=s;u.againD=t;u.fullCd=S.t+u.cds[s];u.cds[s]=.3};
export const shut=(S,u,s)=>{u.again=0;u.cds[s]=Math.max(u.cds[s],(u.fullCd||0)-S.t)};
export const lapse=(S,u,s)=>{if(u.again&&u.again<=S.t)shut(S,u,s)};

/** Peacock: every skill hit leaves an eye; the third one opens. */
function eye(S,u,t){if(t.dead)return;const p=P(u),m=t.eyes||={},o=m[u.id],n=o&&o.t>S.t?o.n+1:1;if(n<p.n){m[u.id]={n,t:S.t+p.t};fx(S,t,'eye',{d:p.t});return}
  delete m[u.id];S.at(.12,()=>{if(t.dead)return;fx(S,t,'eyes_open',{r:1.8});u.blooming=true;S.hurt(u,t,p.d+p.l*u.lvl+p.a*power(u),HIT);u.blooming=false;S.cc(t,'slow',1,p.slow)},u,false)}
/** Capybara: healing above full health becomes a shield. */
function warm(S,u,a,h){const real=h*S.mercy(u)*S.mended(a),over=real-(a.maxhp-a.hp);S.heal(u,a,h);if(over>4){const s=over*P(u).k;if(s>a.shield)S.shield(a,s,4)}}

export const KITS4={
 // ---------------- tanks
 rhino:{
  // Every enemy stunned adds to the shield; a limit keeps a whole wave from making the hero untouchable.
  stunned(S,u){const p=P(u),m=u.maxhp;S.shield(u,Math.max(u.shield,Math.min(u.shield+m*p.shield,m*p.max)),p.t);if(u.hornAt!==S.t){u.hornAt=S.t;fx(S,u,'rhino_p',{})}},
  s1(S,u,c){u.act=.55;const {nx,nz,v,I}=c;S.at(.24,()=>{fx(S,u,'rhino_s1',{nx,nz,r:I.r});for(const e of cone(S,u,nx,nz,I.r,.4)){S.hurt(u,e,D_(v,c),HIT);S.lift(e,v.lift);S.cc(e,'stun',v.lift,0,u);fx(S,e,'tossed',{d:v.lift})}},u)},
  s3(S,u,c){u.act=.4;const {v,I}=c;S.at(.18,()=>{fx(S,u,'rhino_s3',{r:I.r,d:v.dur});for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'stun',v.stun,0,u);S.cc(e,'slow',v.t,v.slow)}S.buff_(u,'thick',{dr:v.dr},v.dur)},u,false)},
  s2(S,u,c){const {nx,nz,v,I}=c,T=.72;u.act=T+.35;u.immune=Math.max(u.immune,T+.2);fx(S,u,'rhino_s2',{nx,nz,d:T});
   charge(S,u,c,T,e=>{S.hurt(u,e,D_(v,c),HIT);const side=(e.x-u.x)*nz-(e.z-u.z)*nx>=0?1:-1;S.shove(e,nz*side+nx*.5,-nx*side+nz*.5,v.push,.25);fx(S,e,'rhino_s2_ram',{nx,nz})});
   S.at(T+.06,()=>{const r=I.r+1.7;fx(S,u,'rhino_s2_hit',{r});const l=S.foes(u,u.x,u.z,r);hitAll(S,u,l,own(v,c,'end','endl','enda'));for(const e of l)S.cc(e,'stun',v.stun,0,u)},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<12&&d>3&&(near.length>=2||c.hp/c.maxhp<.5)&&al.length)return S.cast(u,1,...aim(S,u,c,18,.1,D));if(S.ready(u,0)&&d<3.4)return S.cast(u,0,...aim(S,u,c,1e3,.24,D));if(S.ready(u,3)&&d<3.6)return S.cast(u,3,u.x,u.z)}},
 elephant:{
  dmg(S,u,t){const p=P(u);return t.kind==='hero'&&u.dmgBy[t.id]>S.t-p.t?1+p.dmg:1},
  s1(S,u,c){u.act=.55;const {nx,nz,v,I}=c,T={nx,nz};fx(S,u,'elephant_s1_up',{nx,nz,T});S.at(.24,()=>{fx(S,u,'elephant_s1',{nx,nz});T.q=S.shoot({k:'elephant_s1',body:true,u,x:u.x+nx*.8,z:u.z+nz*.8,vx:nx*24,vz:nz*24,r:I.r,life:I.range/24,line:true,stop:true,hits:new Set(),dmg:0,on:e=>{S.hurt(u,e,D_(v,c),HIT);const d=near2(e,u);S.shove(e,u.x-e.x,u.z-e.z,Math.max(0,d-u.r-e.r-.6),.26);S.cc(e,'stun',v.stun);T.hit=e;fx(S,e,'grabbed',{to:u.id})},end:()=>{T.end=true}})},u)},
  s3(S,u,c){u.act=.75;u.actMove=true;const {v,I}=c;for(let i=0;i<2;i++)S.at(.2+i*.4,()=>{fx(S,u,'elephant_s3',{r:I.r,i});const l=S.foes(u,u.x,u.z,I.r);for(const e of l){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow)}if(l.length)S.heal(u,u,own(v,c,'heal','hl'))},u,false);S.at(.76,()=>{u.actMove=false},u,false)},
  s2(S,u,c){const {v,I}=c,g=.38,T=.2+v.n*g;u.act=T+.35;u.immune=Math.max(u.immune,T+.2);S.zone({k:'warn',x:u.x,z:u.z,r:I.r,dur:T,team:u.team});for(let i=0;i<v.n;i++)S.at(.2+i*g,()=>{fx(S,u,'elephant_s2',{r:I.r,i});for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c),HIT);const d=near2(e,u);if(d>u.r+e.r+v.pull)S.shove(e,u.x-e.x,u.z-e.z,v.pull,.2);S.cc(e,'slow',g+.1,.45)}},u,false);
   S.at(T+.1,()=>{fx(S,u,'elephant_s2_hit',{r:I.r});const l=S.foes(u,u.x,u.z,I.r);hitAll(S,u,l,own(v,c,'end','endl','enda'));for(const e of l)S.cc(e,'stun',v.stun);away(S,u,l,u.x,u.z,v.push,.28)},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&(count(near,u.x,u.z,5.6)>=2||d<4&&c.hp/c.maxhp<.5))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)&&d<7&&d>1.8)return S.cast(u,0,...aim(S,u,c,24,.24,D));if(S.ready(u,3)&&d<3.6)return S.cast(u,3,u.x,u.z)}},
 pangolin:{
  tick(S,u){const p=P(u);let last=0;for(const h of S.heroes)if(h.team!==u.team&&u.dmgBy[h.id]>last)last=u.dmgBy[h.id];if(last>(u.scaleT||0)){u.scaleN=last-(u.scaleT||0)<p.t?Math.min(p.max,(u.scaleN||0)+1):1;u.scaleT=last;S.buff_(u,'scales',{armK:p.arm*u.scaleN,mrK:p.arm*u.scaleN},p.t)}},
  s1(S,u,c){u.act=.5;const {nx,nz,v}=c;fx(S,u,'pangolin_s1',{nx,nz,d:.36});charge(S,u,c,.36,e=>{S.hurt(u,e,D_(v,c),HIT);S.shove(e,nx,nz,v.push,.22);fx(S,e,'pangolin_hit',{nx,nz});if(e.kind!=='hero')return false;S.cc(e,'stun',v.stun);return true})},
  s3(S,u,c){const {v,I}=c;u.act=v.dur;u.actMove=true;S.buff_(u,'curl',{dr:v.dr,ms:-.35},v.dur);fx(S,u,'pangolin_s3',{d:v.dur,r:I.r});for(let i=1;i<=6;i++)S.at(v.dur*i/6,()=>S.heal(u,u,u.maxhp*v.heal/6),u,false);S.at(v.dur,()=>{u.actMove=false;fx(S,u,'pangolin_s3_hit',{r:I.r});const l=S.foes(u,u.x,u.z,I.r);hitAll(S,u,l,D_(v,c));away(S,u,l,u.x,u.z,v.push)},u,false)},
  s2(S,u,c){const {v,I}=c,next=new Map();u.act=v.dur;u.actMove=true;u.stun=u.root=u.slowT=0;u.immune=Math.max(u.immune,v.dur);S.buff_(u,'wheel',{ms:v.ms},v.dur);fx(S,u,'pangolin_s2',{d:v.dur,r:I.r});const n=Math.round(v.dur/.1);
   for(let i=0;i<n;i++)S.at(.1+i*.1,()=>{for(const e of S.foes(u,u.x,u.z,I.r))if(!(next.get(e)>S.t)){next.set(e,S.t+v.every);S.hurt(u,e,D_(v,c),HIT);S.cc(e,'stun',v.stun);S.shove(e,e.x-u.x,e.z-u.z,v.push,.2);fx(S,e,'pangolin_hit',{nx:0,nz:1})}if(i%3===0)steer(S,u,S.pick(u,12,true,2))},u,false);
   S.at(v.dur,()=>{u.actMove=false},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<7&&(near.length>=2||u.hp/u.maxhp<.45||c.hp/c.maxhp<.5))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)&&d<6.6&&d>1.4)return S.cast(u,0,...aim(S,u,c,19,.02,D));if(S.ready(u,3)&&d<3.4&&S.t-u.lastHit<1.2)return S.cast(u,3,u.x,u.z)}},
 // ---------------- assassins
 bat:{dives:true,
  hit(S,u,t){const p=P(u);if(t.kind==='tower'||t.kind==='core')return;S.heal(u,u,u.atk*p.heal*(t.hp/t.maxhp<p.hp?2:1))},
  s1(S,u,c){const {nx,nz,v,I}=c,t=u.again>S.t?u.echoOn:null;
   if(t&&!t.dead&&!t.held&&near2(t,u)<I.range*1.9){shut(S,u,0);u.echoOn=null;const d=near2(t,u)||1,T=.2,x=(t.x-u.x)/d,z=(t.z-u.z)/d,q=S.valid(t.x-x*(t.r+u.r+.2),t.z-z*(t.r+u.r+.2),u);u.act=.24;S.face(u,t.x,t.z);u.push={vx:(q[0]-u.x)/T,vz:(q[1]-u.z)/T,t:T,own:true};fx(S,u,'bat_s1_go',{nx:x,nz:z,d:T});S.at(T,()=>{if(t.dead||near2(t,u)>4)return;S.hurt(u,t,own(v,c,'dd','ddl','dda'),HIT);fx(S,t,'bat_s1_cut',{});u.cd=0},u,false);return}
   if(u.again){shut(S,u,0);if(u.cds[0]>.5)return}
   u.act=.3;S.at(.14,()=>S.shoot({k:'bat_s1',u,x:u.x+nx*.6,z:u.z+nz*.6,vx:nx*25,vz:nz*25,r:I.r,life:I.range/25,line:true,stop:true,hits:new Set(),dmg:0,on:e=>{S.hurt(u,e,D_(v,c),HIT);if(e.dead||e.team===u.team)return;u.echoOn=e;open(S,u,0,I,v.again);fx(S,e,'echoed',{d:v.again})}}),u)},
  tick(S,u){lapse(S,u,0)},
  // The blow comes first, so what it takes away still counts against it. Control immunity keeps a rider in the seat, like against any other hold.
  s3(S,u,c){u.act=.55;S.buff_(u,'stance',{},.55);const {nx,nz,v,I}=c;fx(S,u,'bat_s3_up',{nx,nz});S.at(.22,()=>{fx(S,u,'bat_s3',{nx,nz,r:I.range});for(const e of cone(S,u,nx,nz,I.range,.5)){if(e.safe>S.t)continue;S.hurt(u,e,D_(v,c),HIT);if(e.dead||e.kind!=='hero')continue;if(S.strip(e))fx(S,e,'stripped',{});if(e.immune>0||e.dead)continue;if(unseat(S,e,v.bar))fx(S,e,'unseated',{});fx(S,e,'deafened',{d:v.bar})}},u)},
  s2(S,u,c){const {v,I}=c;u.act=.15;S.buff_(u,'swarm',{dr:v.dr,ms:v.ms},v.dur);fx(S,u,'bat_s2',{r:I.r,d:v.dur});for(let i=0;i<v.n;i++)S.at(.15+i*v.dur/v.n,()=>{let got=0;for(const e of S.foes(u,u.x,u.z,I.r))got+=S.hurt(u,e,D_(v,c),HIT);if(got)S.heal(u,u,got*v.ls)},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,0)&&u.again>S.t&&u.echoOn&&!u.echoOn.dead&&(u.hp/u.maxhp>.35||u.echoOn.hp/u.echoOn.maxhp<.3))return S.cast(u,0,u.echoOn.x,u.echoOn.z);if(S.ready(u,3)&&d<7.6){const r=near.find(e=>e.ride&&near2(e,u)<7.6),e=r||(c.shield>0||c.hide>S.t||Object.keys(c.bf).length||count(near,c.x,c.z,3.5)>1||d<4?c:null);if(e)return S.cast(u,3,...aim(S,u,e,1e3,.22,D))}
   if(S.ready(u,1)&&d<3.6&&(near.length>1||c.hp/c.maxhp<.75||u.hp/u.maxhp<.5))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)&&!(u.again>S.t)&&d<8)return S.cast(u,0,...aim(S,u,c,25,.14,D))}},
 chameleon:{dives:true,
  tick(S,u,dt){const p=P(u);if(u.act>0||u.stun>0||u.ride||S.t-u.lastHit<1){u.idle=0;if(u.mimic){u.mimic=false;u.hide=0;u.ambush=S.t+p.t}return}
   if(still(u,dt)>=p.wait){if(!u.mimic){u.mimic=true;fx(S,u,'chameleon_p',{})}u.hide=S.t+.2;u.seen=-99}else if(u.mimic){u.mimic=false;u.hide=0;u.ambush=S.t+p.t}},
  first(S,u){const p=P(u);if(u.ambush>S.t||u.mimic){u.ambush=0;fx(S,u,'chameleon_cut',{});return 1+p.dmg}return 1},
  s1(S,u,c){u.act=.42;const {nx,nz,v,I}=c;S.at(.12,()=>{let got=false;fx(S,u,'chameleon_s1',{nx,nz});S.shoot({k:'chameleon_s1',body:true,u,x:u.x+nx*.6,z:u.z+nz*.6,vx:nx*32,vz:nz*32,r:I.r,life:I.range/32,line:true,stop:true,hits:new Set(),dmg:0,on:e=>{got=true;const d=near2(e,u)||1,T=Math.max(.12,d/30),x=(e.x-u.x)/d,z=(e.z-u.z)/d,q=S.valid(e.x-x*(e.r+u.r+.2),e.z-z*(e.r+u.r+.2),u);u.push={vx:(q[0]-u.x)/T,vz:(q[1]-u.z)/T,t:T,own:true};S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow);fx(S,e,'chameleon_s1_hit',{to:u.id});u.cd=0},end:()=>{if(!got)u.cds[0]*=1-v.back}})},u)},
  s3(S,u,c){u.act=.24;const {nx,nz,v,I}=c,x=u.x,z=u.z;S.dash(u,nx,nz,I.range,.22);fx(S,u,'chameleon_s3',{x,z,nx,nz,d:v.hide});S.at(.05,()=>{u.hide=S.t+v.hide;u.seen=-99},u,false);S.zone({k:'warn',x,z,r:I.r,dur:v.hide,team:u.team});S.at(v.hide,()=>{fx(S,u,'chameleon_s3_hit',{x,z,r:I.r});for(const e of S.foes(u,x,z,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'stun',v.stun)}},null)},
  s2(S,u,c){const {v,I,ax,az}=c,t=S.foes(u,ax,az,3.4).filter(e=>S.visible(e,u.team)).sort((a,b)=>(b.kind==='hero')-(a.kind==='hero')||hyp(a.x-ax,a.z-az)-hyp(b.x-ax,b.z-az))[0],T=.42;u.act=T+.25;u.immune=Math.max(u.immune,T);u.resist=.8;u.hide=S.t+T;u.seen=-99;fx(S,u,'chameleon_s2',{d:T});if(!t)S.zone({k:'warn',x:ax,z:az,r:I.r,dur:T,team:u.team});
   S.at(T,()=>{u.resist=0;u.hide=0;let x=ax,z=az;if(t&&!t.dead&&near2(t,u)<I.range*1.6){x=t.x-dsin(t.dir)*(t.r+u.r+.3);z=t.z-dcos(t.dir)*(t.r+u.r+.3)}[u.x,u.z]=S.valid(x,z,u);if(t)S.face(u,t.x,t.z);fx(S,u,'chameleon_s2_hit',{r:I.r});let kill=false;for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c)*(e===t||!t?1:.5),HIT);if(e.dead&&e.kind==='hero')kill=true;else if(e.kind==='hero')S.buff_(e,'dazzled',{atkK:-v.weak},v.t)}if(kill){u.hide=S.t+v.hide;u.seen=-99}},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<9&&(c.hp/c.maxhp<.7||al.length>1))return S.cast(u,1,c.x,c.z);if(S.ready(u,0)&&d<7.5&&d>2)return S.cast(u,0,...aim(S,u,c,32,.12,D));if(S.ready(u,3)&&d<2.6&&u.hp/u.maxhp<.6)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z)}},
 stoat:{dives:true,
  first(S,u,t){const p=P(u),last=u.drawn??-9;u.drawn=S.t;if(S.t-last<p.wait)return 1;fx(S,t,'stoat_p',{});S.cc(t,'slow',p.t,p.slow);return 1+p.dmg},
  s1(S,u,c){u.act=.26;const {nx,nz,v,I}=c,second=u.again>S.t;let got=false;if(second)shut(S,u,0);fx(S,u,'stoat_s1',{nx,nz,d:.2});charge(S,u,c,.2,e=>{S.hurt(u,e,D_(v,c),HIT);fx(S,e,'stoat_cut',{nx,nz});if(e.kind==='hero'&&!second&&!got){got=true;open(S,u,0,I,v.again)}},.3)},
  tick(S,u){lapse(S,u,0);const b=u.blades;if(b&&b.until<=S.t){u.blades=null;u.cds[3]=Math.max(u.cds[3],b.full-S.t)}},
  // Three strokes for one cooldown, which runs from the first. Every stroke leaves an arc in front of the place it was made from.
  s3(S,u,c){const {nx,nz,v,I}=c,b=u.blades||={left:v.n,full:S.t+u.cds[3]};if(--b.left>0){b.until=S.t+v.again;u.cds[3]=v.gap}else{u.blades=null;u.cds[3]=Math.max(v.gap,b.full-S.t)}
   u.act=.3;S.at(.1,()=>{const x=u.x,z=u.z;fx(S,u,'stoat_s3',{nx,nz,r:I.range,d:v.dur});const m=mark(S,{u,x,z,nx,nz,r:I.range*.78,half:I.r,open:.5,until:S.t+v.dur}),cut=new Map();for(const e of cone(S,u,nx,nz,I.range,.42)){cut.set(e,S.t);S.hurt(u,e,D_(v,c),HIT)}
    // looked at often, so nobody slips across between two cuts, but each mark cuts the same enemy only every half second
    for(let i=1;i<=Math.round(v.dur/.1);i++)S.at(i*.1,()=>{for(const e of S.foes(u,x,z,m.r+m.half))if(onMark(m,e)&&!(S.t-cut.get(e)<v.every-.01)){cut.set(e,S.t);S.hurt(u,e,own(v,c,'dd','ddl','dda'),HIT);fx(S,e,'stoat_cut',{nx,nz})}},null)},u)},
  s2(S,u,c){const {nx,nz,v,I}=c;u.act=.85;fx(S,u,'stoat_s2',{nx,nz,len:I.range,r:I.r,d:.45});S.at(.45,()=>{const x=u.x,z=u.z,L=S.foes(u,x+nx*I.range/2,z+nz*I.range/2,I.range/2+I.r).filter(e=>{const a=e.x-x,b=e.z-z,f=a*nx+b*nz;return f>-I.r&&f<I.range+I.r&&Math.abs(a*nz-b*nx)<I.r+e.r*.6});u.immune=Math.max(u.immune,.15);S.dash(u,nx,nz,I.range,.12);fx(S,u,'stoat_s2_go',{x,z,nx,nz,len:I.range});for(const e of L){S.cc(e,'slow',v.t,v.slow);const life=e.lives||0;S.at(v.wait,()=>{if(e.dead||(e.lives||0)!==life)return;fx(S,e,'stoat_s2_hit',{nx,nz});S.hurt(u,e,D_(v,c),HIT)},null)}},u)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)){const p=S.proj.find(p=>p.team!==u.team&&p.lob==null&&!p.body&&(p.home?p.home===u:(u.x-p.x)*p.vx+(u.z-p.z)*p.vz>0)&&p.u.kind==='hero'&&near2(p,u)<9);if(p&&(u.blades||D>0))return S.cast(u,3,p.x,p.z);if(d<4.4)return S.cast(u,3,...aim(S,u,c,1e3,.1,D))}if(S.ready(u,1)&&d<8.6&&d>1.5&&(c.hp/c.maxhp<.65||count(near,c.x,c.z,2.5)>=2||c.stun>.3))return S.cast(u,1,...aim(S,u,c,1e3,.45,D));if(S.ready(u,0)&&d<5.4&&(d>1.6||u.again>S.t))return S.cast(u,0,...aim(S,u,c,28,.02,D))}},
 jackal:{dives:true,
  tick(S,u,dt){if((u.lawT=(u.lawT||0)-dt)>0)return;u.lawT=.25;const p=P(u);if(S.heroes.some(e=>e.team!==u.team&&!e.dead&&e.hp/e.maxhp<p.hp&&near2(e,u)<p.r&&S.visible(e,u.team)))S.buff_(u,'verdict',{ms:p.ms},.5)},
  dmg(S,u,t){const p=P(u);return t.kind==='hero'&&t.hp/t.maxhp<p.hp?1+p.dmg:1},
  s1(S,u,c){u.act=.5;const {nx,nz,v,I}=c;for(let i=0;i<v.n;i++)S.at(.14+i*.2,()=>{fx(S,u,'jackal_s1',{nx,nz,r:I.r,i});for(const e of cone(S,u,nx,nz,I.r,.1)){S.hurt(u,e,D_(v,c),HIT);if(i===v.n-1&&near2(e,u)>2)S.shove(e,u.x-e.x,u.z-e.z,v.pull,.16)}},u)},
  s3(S,u,c){const {v,I}=c,T=.3,p=S.valid(c.ax,c.az,u),sand=(x,z)=>S.zone({k:'jackal_s3',x,z,r:I.r,dur:v.dur,u,every:.5,fn:w=>{for(const e of S.foes(u,w.x,w.z,w.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',.7,v.slow)}}});u.act=T+.04;u.immune=Math.max(u.immune,T);u.push={vx:(p[0]-u.x)/T,vz:(p[1]-u.z)/T,t:T,own:true};fx(S,u,'jackal_s3',{d:T});sand(u.x,u.z);S.at(T,()=>sand(p[0],p[1]),u,false)},
  s2(S,u,c){const {v,I}=c,T=.32,p=S.valid(c.ax,c.az,u);u.act=T+.3;u.immune=Math.max(u.immune,T);S.lift(u,T);u.push={vx:(p[0]-u.x)/T,vz:(p[1]-u.z)/T,t:T,own:true};fx(S,u,'jackal_s2',{d:T});S.at(T,()=>{fx(S,u,'jackal_s2_hit',{r:I.r});const base=u.dealt;for(const e of S.foes(u,u.x,u.z,I.r)){S.hurt(u,e,D_(v,c),HIT);if(e.dead||e.kind!=='hero')continue;const life=e.lives||0;fx(S,e,'weighed',{d:v.dur});
     S.at(v.dur,()=>{if(e.dead||(e.lives||0)!==life)return;fx(S,e,'judged',{r:1.8});S.hurt(u,e,Math.max(1,(u.dealt-base)*v.share),HIT)},null)}},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<7.6&&(c.hp/c.maxhp<.75||al.length>1))return S.cast(u,1,...aim(S,u,c,1e3,.32,D));if(S.ready(u,0)&&d<4)return S.cast(u,0,c.x,c.z);if(S.ready(u,3)&&(d<6&&d>3&&c.hp/c.maxhp<.5))return S.cast(u,3,c.x,c.z);if(S.ready(u,3)&&d<4&&u.hp/u.maxhp<.35)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z)}},
 // ---------------- mage
 peacock:{
  struck(S,u,t){if(!u.blooming)eye(S,u,t)},
  hit(S,u,t){if(t.kind!=='tower'&&t.kind!=='core'&&!(t.safe>S.t))eye(S,u,t)},
  // the ring reaches further than he wants to stand: a few steps short of the enemy is close enough
  spot(u,c,keep=3.4){const d=near2(c,u)||1,k=Math.max(-6,Math.min(6,d-keep))/d;return[u.x+(c.x-u.x)*k,u.z+(c.z-u.z)*k]},
  s1(S,u,c){const {v,I}=c,T=.32,a0=datan2(c.nx,c.nz);u.act=T+.08;jump(S,u,c,T);fx(S,u,'peacock_s1',{d:T});S.at(T,()=>{const got=new Map();fx(S,u,'peacock_s1_hit',{r:I.r});for(let i=0;i<v.n;i++){const b=a0+i*Math.PI*2/v.n,x=dsin(b),z=dcos(b);S.shoot({k:'peacock_s1',u,x:u.x+x*.4,z:u.z+z*.4,vx:x*22,vz:z*22,r:.55,life:(I.r-.4)/22,line:true,pierce:true,hits:new Set(),dmg:0,on:e=>{const n=got.get(e)||0;if(n>=v.most)return;got.set(e,n+1);S.hurt(u,e,D_(v,c)*(n?v.more:1),HIT)}})}},u,false)},
  s3(S,u,c){const {v}=c;u.act=.25;S.shield(u,v.shield+v.sl*c.L+(v.sa||0)*c.A,v.dur);S.buff_(u,'fan',{dr:v.dr},v.dur);fx(S,u,'peacock_s3',{d:v.dur})},
  s2(S,u,c){const {nx,nz,v,I}=c,a=datan2(nx,nz),got=new Map(),W=.95;u.act=.35+v.dur;fx(S,u,'peacock_s2',{nx,nz,d:.35+v.dur});for(let i=0;i<v.n;i++)S.at(.35+i*v.dur/v.n,()=>{const b=a-W/2+W*i/(v.n-1),x=dsin(b),z=dcos(b);S.face(u,u.x+x,u.z+z);fx(S,u,'peacock_ray',{nx:x,nz:z,len:I.range,r:I.r});for(const e of S.foes(u,u.x+x*I.range/2,u.z+z*I.range/2,I.range/2+I.r)){const p=e.x-u.x,q=e.z-u.z,f=p*x+q*z;if(f<-.4||f>I.range+.6||Math.abs(p*z-q*x)>I.r+e.r*.6)continue;const n=got.get(e)||0;if(n>=3)continue;got.set(e,n+1);S.hurt(u,e,D_(v,c)*(n?v.more:1),HIT);S.cc(e,'slow',.8,v.slow)}},u)},
  ai(S,u,c,near,al,D){const d=near2(c,u);const low=u.hp/u.maxhp<.45;if(S.ready(u,3)&&(S.t-u.lastHit<1&&d<9||d<3.5))return S.cast(u,3,u.x,u.z);if(S.ready(u,1)&&d<10&&(near.length>=2||c.stun>.4||c.root>.4||c.hp/c.maxhp<.5))return S.cast(u,1,...aim(S,u,c,1e3,.6,D));if(S.ready(u,0)&&(d<9||low&&d<5))return S.cast(u,0,...this.spot(u,c,low?5:3.4))}},
 // ---------------- archer
 meerkat:{poke:[30,.2],
  tick(S,u,dt){const p=P(u);if(still(u,dt)>=p.wait){if(!u.posted){u.posted=true;fx(S,u,'meerkat_p',{})}}else u.posted=false},
  first(S,u){return u.posted?1+P(u).dmg:1},
  s1(S,u,c){u.act=.55;const {nx,nz,v,I}=c;for(let i=0;i<v.n;i++)S.at(.16+i*.13,()=>{fx(S,u,'meerkat_shot',{nx,nz});S.shoot({k:'meerkat_s1',u,x:u.x+nx*.9,z:u.z+nz*.9,vx:nx*34,vz:nz*34,r:I.r,life:I.range/34,line:true,stop:true,hits:new Set(),dmg:D_(v,c)})},u)},
  s3(S,u,c){u.act=.3;const {v,I}=c;S.at(.14,()=>{fx(S,u,'meerkat_s3',{r:I.r,d:v.dur});const l=S.foes(u,u.x,u.z,I.r);hitAll(S,u,l,D_(v,c));away(S,u,l,u.x,u.z,v.push);S.buff_(u,'foxhole',{dr:v.dr,as:v.as},v.dur)},u,false)},
  s2(S,u,c){const {nx,nz,v,I}=c;u.act=.45+v.n*v.gap;fx(S,u,'meerkat_s2',{nx,nz,len:I.range,r:I.r,d:.45+(v.n-1)*v.gap});for(let i=0;i<v.n;i++)S.at(.45+i*v.gap,()=>{let x=nx,z=nz;const t=S.heroes.filter(e=>{if(e.team===u.team||e.dead||e.held||!S.visible(e,u.team))return false;const d=near2(e,u);return d<I.range&&((e.x-u.x)*nx+(e.z-u.z)*nz)/(d||1)>.8}).sort((a,b)=>a.hp/a.maxhp-b.hp/b.maxhp)[0];if(t){const k=near2(t,u)/42*.7,dx=t.x+t.vx*k-u.x,dz=t.z+t.vz*k-u.z,d=hyp(dx,dz)||1;x=dx/d;z=dz/d}S.face(u,u.x+x,u.z+z);fx(S,u,'meerkat_s2_shot',{nx:x,nz:z});
    S.shoot({k:'meerkat_s2',u,x:u.x+x,z:u.z+z,vx:x*42,vz:z*42,r:I.r,life:I.range/42,line:true,pierce:true,hits:new Set(),dmg:0,on:e=>{if(e.kind!=='hero')return;S.hurt(u,e,D_(v,c)*(1+v.miss*(1-e.hp/e.maxhp)),HIT);S.cc(e,'slow',.8,v.slow);fx(S,e,'meerkat_s2_hit',{nx:x,nz:z})}})},u)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,3)&&d<3.4)return S.cast(u,3,u.x,u.z);if(S.ready(u,1)&&d<17&&d>5&&(c.hp/c.maxhp<.55||c.stun>.4))return S.cast(u,1,c.x,c.z);if(S.ready(u,0)&&d<9.4)return S.cast(u,0,...aim(S,u,c,34,.28,D));if(S.ready(u,3)&&d<8&&near.length>1)return S.cast(u,3,u.x,u.z)}},
 // ---------------- supports
 koala:{support:true,
  tick:stepNap,
  s1(S,u,c){u.act=.45;const {nx,nz,v,I}=c;S.at(.2,()=>{const sp=16,T=I.range/sp,x0=u.x,z0=u.z,pass=()=>{const H=new Set([u]);return(px,pz)=>{for(const a of S.heroes)if(a.team===u.team&&!a.dead&&!a.held&&!H.has(a)&&hyp(a.x-px,a.z-pz)<I.r+.8){H.add(a);S.heal(u,a,own(v,c));fx(S,a,'chimed',{})}}},go=pass(),back=pass(),on=e=>{S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow)};
    S.shoot({k:'koala_s1',u,x:x0+nx*.6,z:z0+nz*.6,vx:nx*sp,vz:nz*sp,r:I.r,life:T,line:true,pierce:true,hits:new Set(),dmg:0,on});for(let i=1;i<=6;i++)S.at(i*T/6,()=>go(x0+nx*I.range*i/6,z0+nz*I.range*i/6),null);
    S.at(T,()=>{const x=x0+nx*I.range,z=z0+nz*I.range,d=hyp(u.x-x,u.z-z)||1,a=(u.x-x)/d,b=(u.z-z)/d,R=Math.max(.15,d/sp);S.shoot({k:'koala_s1',u,x,z,vx:a*sp,vz:b*sp,r:I.r,life:R,line:true,pierce:true,hits:new Set(),dmg:0,on});for(let i=1;i<=6;i++)S.at(i*R/6,()=>back(x+a*d*i/6,z+b*d*i/6),null)},u,false)},u)},
  s3(S,u,c){const {v,I}=c,a=friend(S,u,I.range),give=()=>{const s=own(v,c,'shield','sl','sa');for(const t of a&&!a.dead?[u,a]:[u]){S.shield(t,s*S.mercy(u),v.dur);fx(S,t,'koala_s3_hit',{d:v.dur})}};if(!a){u.act=.2;give();return}const d=near2(a,u)||1,T=.26,q=S.valid(a.x-(a.x-u.x)/d*1.3,a.z-(a.z-u.z)/d*1.3,u);u.act=T+.05;fx(S,u,'koala_s3',{d:T});if(d>1.6){S.lift(u,T);u.push={vx:(q[0]-u.x)/T,vz:(q[1]-u.z)/T,t:T,own:true}}S.at(T,give,u,false)},
  s2(S,u,c){u.act=.5;const {v,I}=c;S.at(.24,()=>{fx(S,u,'koala_s2',{r:I.r,d:v.dur});for(const a of allies(S,u,I.r+1))free(a);const n=Math.round(v.dur*2);for(let i=0;i<n;i++)S.at(i*.5,()=>{for(const a of allies(S,u,I.r))if(!a.held)S.heal(u,a,own(v,c));for(const e of S.foes(u,u.x,u.z,I.r))S.cc(e,'slow',.7,v.slow)},u,false)},u,false)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<9&&al.some(a=>a.hp/a.maxhp<.55||a.stun>.6))return S.cast(u,1,u.x,u.z);if(S.ready(u,0)&&d<8)return S.cast(u,0,...aim(S,u,c,16,.2,D))},
  care(S,u,al,near){const f=u.hp/u.maxhp,quiet=!near.length&&S.t-u.lastHit>4;if(u.nap){if(u.nap.k==='sleep'&&(f>.95||near.length))nap(S,u);return}if(quiet&&f<.68&&!(u.recall>0)&&!u.ride&&!S.horn&&near2({x:S.map.spawns[u.team][0],z:S.map.spawns[u.team][1]},u)>12){nap(S,u);return}
    if(S.ready(u,3)&&al.some(a=>a!==u&&a.hp/a.maxhp<.7&&S.t-a.lastHit<3))S.cast(u,3,u.x,u.z)}},
 capybara:{support:true,
  s1(S,u,c){u.act=.5;const {v,I,ax,az}=c;S.at(.2,()=>S.shoot({k:'capybara_s1',u,x:u.x,z:u.z,lob:1,tx:ax,tz:az,life:.42,end:()=>{fx(S,u,'capybara_s1',{x:ax,z:az,r:I.r});for(const e of S.foes(u,ax,az,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow)}for(const a of inside(S,u,{x:ax,z:az,r:I.r}))warm(S,u,a,own(v,c))}}),u)},
  // one long splash: whoever is wide awake now runs, friend or not in trouble
  s3(S,u,c){u.act=.45;const {nx,nz,v,I}=c;S.at(.2,()=>{const x=u.x,z=u.z,wet=h=>{const dx=h.x-x,dz=h.z-z,f=dx*nx+dz*nz;return f>-I.r&&f<I.range+I.r&&Math.abs(dx*nz-dz*nx)<I.r+h.r*.6};fx(S,u,'capybara_s3',{nx,nz,len:I.range,r:I.r});
   for(const e of line(S,u,x,z,nx,nz,I.range,I.r)){S.hurt(u,e,D_(v,c),HIT);S.cc(e,'slow',v.t,v.slow)}
   for(const a of S.heroes)if(a.team===u.team&&!a.dead&&!a.held&&(a===u||wet(a))){if(a!==u)free(a);run(a,v.ms,v.dur);fx(S,a,'capybara_s3_hit',{d:v.dur})}},u)},
  s2(S,u,c){u.act=.6;const {v,I,ax,az}=c;S.zone({k:'warn',x:ax,z:az,r:I.r,dur:.6,team:u.team});S.at(.6,()=>{fx(S,u,'capybara_s2',{x:ax,z:az,r:I.r});for(const e of S.foes(u,ax,az,I.r)){S.hurt(u,e,D_(v,c),HIT);S.lift(e,v.lift);S.cc(e,'stun',v.lift);fx(S,e,'lifted',{d:v.lift})}S.zone({k:'capybara_s2',x:ax,z:az,r:I.r,dur:v.dur,u,every:.5,fn:z=>{for(const a of inside(S,u,z))warm(S,u,a,own(v,c))}})},null)},
  ai(S,u,c,near,al,D){const d=near2(c,u);if(S.ready(u,1)&&d<9&&(near.length>=2||al.some(a=>a.hp/a.maxhp<.45)))return S.cast(u,1,...aim(S,u,c,1e3,.6,D));if(S.ready(u,0)&&d<8.4)return S.cast(u,0,...aim(S,u,c,1e3,.6,D));if(S.ready(u,3)&&d<7.5)return S.cast(u,3,...aim(S,u,c,1e3,.2,D))},
  care(S,u,al){const w=S.ready(u,3)&&al.find(a=>a!==u&&(a.stun>.5||a.root>.5||a.mute>.5||a.blind>1)&&near2(a,u)<8);if(w)S.cast(u,3,w.x,w.z);else if(S.ready(u,0)){const a=al.find(a=>a.hp/a.maxhp<.5&&near2(a,u)<8);if(a)S.cast(u,0,a.x,a.z)}}},
 // ---------------- driver
 penguin:{poke:[17,.24],
  tick(S,u){const p=P(u),on=!!u.ride;if(u.rode&&!on&&!u.dead){S.shield(u,u.maxhp*p.shield,p.t);run(u,p.ms,p.t);fx(S,u,'penguin_p',{})}u.rode=on},
  dmg(S,u){return u.ride?1+P(u).dmg:1},
  s1(S,u,c){u.act=.45;const {nx,nz,v,I}=c;S.at(.24,()=>{const x=u.x,z=u.z;S.shoot({k:'penguin_s1',u,x:x+nx,z:z+nz,vx:nx*17,vz:nz*17,r:I.r,life:I.range/17,line:true,pierce:true,hits:new Set(),dmg:0,on:e=>{S.hurt(u,e,D_(v,c)*(1+v.far*Math.min(1,hyp(e.x-x,e.z-z)/I.range)),HIT);S.cc(e,'slow',v.t,v.slow)},end:p=>fx(S,u,'penguin_s1_hit',{x:p.x,z:p.z,r:1.6})})},u)},
  s3(S,u,c){u.act=.42;const {nx,nz,v}=c;fx(S,u,'penguin_s3',{nx,nz,d:.36});charge(S,u,c,.36,e=>{S.hurt(u,e,D_(v,c),HIT);S.shove(e,nx,nz,v.push,.24);S.cc(e,'stun',v.stun)})},
  s2(S,u,c){u.act=.35;const {v,I,ax,az}=c,h=riderAt(S,u,ax,az,I.range);fx(S,u,'penguin_s2',{d:v.dur});if(h)S.emit('surf',{id:u.id,from:h.id,x:u.x,z:u.z});surf(S,u,h,v.dur)},
  // worth it for a better vehicle than the one it has; the board alone is a way out
  ai(S,u,c,near,al,D){const d=near2(c,u),tier=u.ride?RIDES[u.ride.k].tier:0;if(S.ready(u,1)){const h=riderAt(S,u,u.x,u.z,S.info(u,1).range),t=h?RIDES[h.ride.k].tier:0;if(t>Math.max(1,tier)||!tier&&u.hp/u.maxhp<.35)return S.cast(u,1,h?h.x:u.x,h?h.z:u.z)}
   if(S.ready(u,0)&&d<9)return S.cast(u,0,...aim(S,u,c,17,.24,D));if(S.ready(u,3)&&d<3)return S.cast(u,3,u.x*2-c.x,u.z*2-c.z)}}};
