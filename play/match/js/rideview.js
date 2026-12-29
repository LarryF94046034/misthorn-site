// How vehicles look: models waiting on the plots, riders with split upper and lower body, wheels, suspension and all vehicle effects.
// Reads the simulation only. The seats and pedals of blender/ride_clips.py and blender/rides.py fit every hero, so the vehicle simply hangs on the rider's root.
import { saddle } from './wear.js';
import * as THREE from 'three';
import { Actor, loadGLB } from './actor.js';
import { W, TEAMCLOTH } from './world.js';
import { emit, decal, slash, pillar, flash, mover, rr } from './vfx.js';
import { extendFX } from './skillfx2.js';
import { RIDES, RIDE_MODELS, RIGS, YARD, revs, holds } from './rides.js';
import { FEET } from './feet.js';
import { LIVERIES, modelOf, wornOn } from './liveries.js';
import { extendZones } from './skillfx2.js';
// metres covered by one loop of the `roll` clip (idle: speed of a clip that always runs), half the wheel base, how far the body leans in a turn, smoke, room for the life bar, colour, show: how much larger it is while it waits, height above the ground for those that fly, where the machine gun stands (x, y, z of the model; z is forward)
const LOOK={boat:{idle:1,base:1,lean:.02,bar:.75,c:'#8ad8ff',gun:[0,.44,.56]},moto:{gun:[0,.93,.52],roll:4.15,base:.9,lean:-.06,smoke:1.25,bar:.35,c:'#ff9a4a'},snow:{roll:3.4,base:.5,lean:-.10,bar:.3,gun:[0,.10,.62],c:'#a8ecff'},sub:{idle:1.3,base:1.1,lean:.008,bar:.55,c:'#5fe0d8',gun:[0,.60,.66]},mech:{roll:2.5,base:.5,lean:.02,bar:1.5,c:'#ffd24a',gun:[.74,2.16,-.12]},skate:{show:2.7,roll:3.0,base:.35,lean:-.075,bar:.2,c:'#8ff5d8'},coach:{roll:7.5,base:1.5,lean:.012,bar:1.05,c:'#e0a868',gun:[0,1.29,-.50]},ufo:{idle:1,base:1.1,lean:.09,bar:1.1,c:'#ff9ae0',hover:1.55,gun:[0,.80,.66]},cata:{roll:2.17,base:1.2,lean:.01,bar:.8,c:'#c8d86a',gun:[0,.50,.98]},board:{roll:3.4,base:.42,lean:-.085,bar:.25,gun:[0,.195,.50],c:'#a8ff9a'},heli:{gun:[0,.84,.72],idle:1.7,base:1.2,lean:.075,bar:.95,c:'#c79bff'},bike:{gun:[0,.80,.66],roll:6.03,base:.8,lean:-.055,bar:.25,c:'#7ff5c8'},car:{gun:[0,.725,.62],roll:4.34,base:.9,lean:.022,smoke:1.35,bar:.1,c:'#ffb04a'},tank:{gun:[.33,1.06,.02],roll:2.6,base:1.3,lean:.008,smoke:1.5,bar:.95,c:'#ff6a4d'}};
const STANDING=new Set(['skate','board','snow']); // ridden upright: a costume stays complete
const NEUTRAL=new THREE.Color('#e8d9a8'),SCALE=1.28,MOUNT=.40,FADE=.16,H=(x,z)=>Math.max(W.height(x,z),-.62);
let scene,Q,G={},pool={},parked=new Map();
export const rideColor=k=>LOOK[k].c,rideBar=k=>LOOK[k].bar;
const HOVER=1.15,CLIMB=2.6; // height of the helicopter over the ground, metres per second up and down
// missiles that have been fired are missing on the model
const arm=(a,n)=>{for(let i=0;i<6;i++)a.bones['m'+i]?.scale.setScalar(i<6-n?.001:1)};
/** Liveries of the players of this match. Ten players can wear many, so a model is fetched only once its owner holds the licence, usually minutes before getting on, or sits in the vehicle or is promised one (without a licence: `fleet` in modes.js). Until it is here, and if it cannot be loaded, the vehicle looks as usual. */
const coming=new Set();
const loadLiveries=ids=>{for(const id of ids)if(!G[id]&&!coming.has(id)){coming.add(id);loadGLB(modelOf(id)).then(g=>{G[id]=g},()=>coming.delete(id))}};
/** The vehicle of a single hero comes together with that hero. */
export const loadOwnRide=k=>loadGLB('ride_'+k).then(g=>{G[k]=g});
export const loadRides=tick=>RIDE_MODELS.map(k=>loadGLB('ride_'+k).then(g=>{G[k]=g;tick()}));
function take(k,team,scale){const a=(pool[k]||=[]).pop()||Object.assign(new Actor(G[k],{lod:Q.lod,shells:0,headScale:1}),{k});a.model.scale.setScalar(scale);for(const m of a.mats)if(m.name==='team')m.color.copy(team<2?TEAMCLOTH[team]:NEUTRAL);a.root.rotation.set(0,0,0);a.root.position.set(0,0,0);a.root.visible=a.model.visible=true;a.first=true;a.busy=0;for(const s of['sR','sL'])if(a.bones[s])a.bones[s].matrixAutoUpdate=true;const n=a.clips.idle?'idle':'roll';a.play(n,{fade:0,speed:n==='idle'?1:0});a.model.position.y=0;return a}
// a machine that walks has clips of its own and is animated like a hero
const act=(v,n)=>{const a=v.ride?.a,c=a?.clips[n];if(!c)return;a.play(n,{loop:false,restart:true,fade:.06});a.busy=c.getClip().duration-.05};
const give=a=>{if(a.gun){give(a.gun);a.gun=null}a.root.removeFromParent();pool[a.k].push(a)};
// the machine gun stands on the vehicle; small ones carry it a little smaller
function mount(r,team,on){if(on===!!r.a.gun)return;if(!on){give(r.a.gun);r.a.gun=null;return}const g=r.a.gun=take('gun',team,RIDES[r.k].tier>1?1:.8),p=LOOK[r.k].gun;g.root.position.set(...p);g.spin=0;r.a.model.add(g.root)}
// ---------------------------------------------------------------- waiting vehicles
/** Only vehicles near the camera get a model. */
export function syncParked(sim,focus,dt){for(const [id,v] of parked)if(!sim.rides.includes(v.r)||Math.max(Math.abs(v.r.x-focus.x),Math.abs(v.r.z-focus.z))>38){give(v.a);v.d.free();parked.delete(id)}
  for(const r of sim.rides){let v=parked.get(r.id);if(!v){if(Math.max(Math.abs(r.x-focus.x),Math.abs(r.z-focus.z))>34)continue;const L=LOOK[r.k],a=take(r.k,2,SCALE*(L.show||1));a.root.position.set(r.x,H(r.x,r.z),r.z);a.root.rotation.y=r.dir;scene.add(a.root);v={r,a,d:decal({k:'range',x:r.x,z:r.z,r:1.7+RIDES[r.k].tier*.35,c:L.c,hold:true,a:.9}),t:0};parked.set(r.id,v)}
    v.a.update(dt);if(LOOK[r.k].show){v.a.root.position.y=H(r.x,r.z)+.35+Math.sin(performance.now()*.002)*.12;v.a.root.rotation.y+=dt*.8}if(RIDES[r.k].ammo)arm(v.a,r.n);if((v.t+=dt)>.22){v.t=0;const q=1.6+RIDES[r.k].tier*.3,g=rr(0,6.28);emit({x:r.x+Math.cos(g)*q,y:H(r.x,r.z)+.1,z:r.z+Math.sin(g)*q,t:3,s:.26,s1:0,up:1.6,up0:.8,v:.1,life:1.1,c:LOOK[r.k].c,glow:1.8})}}}
// ---------------------------------------------------------------- platforms at the respawn points
let pads=[];
/** One platform per side. The arrows only turn, and the light only burns, while the vehicle beside it can still be swapped. */
export function syncPads(sim,focus,dt){if(!sim.yards.length)return;if(!pads.length)pads=sim.yards.map((y,t)=>{const a=take('pad',t,YARD.reach/1.12);a.root.position.set(y.pad[0],H(...y.pad),y.pad[1]);a.root.visible=false;scene.add(a.root);return{a,d:null,t:0}});
  pads.forEach((v,t)=>{const [x,z]=sim.yards[t].pad,near=Math.max(Math.abs(x-focus.x),Math.abs(z-focus.z))<34;v.a.root.visible=near;if(!near)return;const on=sim.rides.some(r=>r.own===t&&r.rolls>0);v.a.update(on?dt:0);
    if(on!==!!v.d){v.d?.free();v.d=on?decal({k:'range',x,z,r:YARD.reach+.35,c:'#c79bff',hold:true,a:.9}):null}if(on&&(v.t+=dt)>.18){v.t=0;const g=rr(0,6.28);emit({x:x+Math.cos(g)*YARD.reach,y:H(x,z)+.15,z:z+Math.sin(g)*YARD.reach,t:3,s:.24,s1:0,up:1.8,up0:.8,v:.1,life:1.1,c:'#c79bff',glow:1.8})}})}
export function clearRides(){for(const v of pads){v.d?.free();give(v.a)}pads=[];for(const v of parked.values()){give(v.a);v.d.free()}parked.clear()}
export const parkedRoots=()=>[...parked.values()].map(v=>v.a.root);
// ---------------------------------------------------------------- inline skates
// They are worn, not ridden: each one is fastened to its foot and goes wherever that foot goes, whatever clip the hero is playing. Only while getting on and off they stand on the ground by themselves.
const SOLE={deck:.128,x:.125,mid:.02},M1=new THREE.Matrix4(),M2=new THREE.Matrix4(); // SKATE in blender/ride_clips.py and the middle of its sole
/** From the resting skate to the resting foot, both in the space of the model. */
function laces(v){const [sx,sl,fw,sole]=FEET[v.u.hero]||FEET.fox,find=(m,n)=>{let r=null;m.traverse(o=>{const i=!r&&o.isSkinnedMesh?o.skeleton.bones.findIndex(b=>b.name===n):-1;if(i>=0)r=[o.skeleton.bones[i],o.skeleton.boneInverses[i]]});return r};
  return['R','L'].map(q=>{const [foot,fi]=find(v.actor.model,'foot'+q),[bone,bi]=find(v.ride.a.model,'s'+q),f=new THREE.Vector3().setFromMatrixPosition(M1.copy(fi).invert()),x=q==='R'?-SOLE.x:SOLE.x;
    const fit=new THREE.Matrix4().makeTranslation(f.x,sole,f.z+fw-SOLE.mid*sl).multiply(M1.makeScale(sx,sl,sl)).multiply(M2.makeTranslation(-x,-SOLE.deck,0)).multiply(M1.copy(bi).invert());
    // standing by itself: the same size, wheels on the ground
    return{foot,bone,on:fi.clone().multiply(fit),off:new THREE.Matrix4().makeTranslation(0,SOLE.deck*sl-sole,0).multiply(fit)}})}
/** After the clips of this frame. */
export function wearSkates(v){const r=v.ride;if(r?.k!=='skate')return;r.laces||=laces(v);const w=r.worn||0,A=r.a.model;A.updateWorldMatrix(true,false);
  for(const {foot,bone,on,off} of r.laces){const p=bone.parent;p.updateWorldMatrix(true,false);bone.matrixAutoUpdate=false;M1.multiplyMatrices(foot.matrixWorld,on);if(w<1){M2.multiplyMatrices(A.matrixWorld,off);for(let i=0;i<16;i++)M1.elements[i]=M2.elements[i]+(M1.elements[i]-M2.elements[i])*w}
    bone.matrix.copy(M2.copy(p.matrixWorld).invert()).multiply(M1);bone.updateMatrixWorld(true)}}
// ---------------------------------------------------------------- riders
// While riding, the legs belong to the vehicle and the upper body stays free for attacks and skills. Clips are split once per hero model.
const LOWER=/^(hips|thigh|shin|foot)/,halves=new WeakMap();
function split(base){const key=base.idle.getClip();let h=halves.get(key);if(!h){h={lo:{},up:{}};for(const n in base){const c=base[n].getClip(),cut=low=>new THREE.AnimationClip(n+(low?'_lo':'_up'),c.duration,c.tracks.filter(t=>LOWER.test(t.name)===low));h.up[n]=cut(false);if(n.startsWith('r_'))h.lo[n]=cut(true)}halves.set(key,h)}return h}
function sit(v){const a=v.actor,r=v.ride,h=split(r.base),n='r_'+r.k,C={};for(const k in h.up)C[k]=a.mixer.clipAction(h.up[k]);C.idle=C.run=C[n];r.lo=a.mixer.clipAction(h.lo[n]);
  // on skates there is a second pose for standing still; the two are mixed by speed
  if(h.lo[n+'0']){C.idle=C[n+'0'];r.st=a.mixer.clipAction(h.lo[n+'0']);r.st.reset().setLoop(THREE.LoopRepeat).setEffectiveWeight(1).play();r.go=0}a.cur?.fadeOut(FADE);for(const x of[r.lo,C.idle])x.reset().setLoop(THREE.LoopRepeat).setEffectiveWeight(1).fadeIn(FADE).play();a.clips=C;a.cur=C.idle;a.busy=0;r.seated=true}
// one second of climbing out: the whole body plays the clip, which ends beside the vehicle
function climb(v){const a=v.actor,r=v.ride;if(!r.seated)sit(v);r.lo.fadeOut(.1);r.st?.fadeOut(.1);a.cur?.fadeOut(.1);const c=r.off=r.base.dismount;c.reset().setLoop(THREE.LoopOnce).setEffectiveWeight(1).fadeIn(.1).play();c.clampWhenFinished=true;a.cur=c;a.busy=9;a.cut=0}
// back into the seat after a hit
function stay(v){const r=v.ride;r.off=null;sit(v)}
export function getOff(v){const a=v.actor,r=v.ride;if(!r)return;give(r.a);saddle(a,false);
  // the clip has already carried the body to where the hero stands now, so nothing may blend or slide here
  if(r.off&&!v.u.dead&&!v.u.ride){a.mixer.stopAllAction();a.clips=r.base;a.cur=null;a.play('idle',{fade:0});a.busy=0;a.first=true;const u=v.u;v.x=v.px=u.x;v.z=v.pz=u.z;a.root.position.x=u.x;a.root.position.z=u.z;v.dir=u.dir}
  else if(r.seated){r.lo.fadeOut(FADE);r.st?.fadeOut(FADE);a.cur?.fadeOut(FADE);a.clips=r.base;const i=a.cur=r.base.idle;i.reset().setLoop(THREE.LoopRepeat).setEffectiveWeight(1).fadeIn(FADE).play();a.busy=0}a.root.rotation.x=a.root.rotation.z=0;v.fall=r.h||0;v.ride=null}
/** The skin has arrived while its owner is already driving: only the model is exchanged, rider and movement go on. */
function repaint(v){const r=v.ride,old=r.a,a=take(r.lv,v.u.team,v.actor.model.scale.x);a.model.position.copy(old.model.position);a.model.rotation.copy(old.model.rotation);v.actor.root.add(a.root);give(old);r.a=a;r.laces=null}
/** Called for every hero before its clip of this frame is chosen. `once` plays a clip a single time. */
export function syncRider(v,dt,mov,once){const u=v.u,a=v.actor;if(u.liv?.length){const n=u.lic.length+!!u.surf,k=u.ride?.k||u.spare?.k;if(v.lics!==n||v.lk!==k){v.lics=n;v.lk=k;loadLiveries(u.liv.filter(id=>LIVERIES[id].ride===k||holds(u,LIVERIES[id].ride)))}}if(v.fall>0){v.fall-=dt*7;a.root.position.y+=Math.max(0,v.fall)}
  if((u.ride?.k||null)!==(v.ride?.k||null)){getOff(v);if(u.ride){const lv=wornOn(u.liv,u.ride.k),va=take(G[lv]?lv:u.ride.k,u.team,a.model.scale.x);a.root.rotation.order='YXZ';a.root.add(va.root);v.ride={k:u.ride.k,lv,a:va,base:a.clips,t:MOUNT,x:0,z:0,dir:v.dir};saddle(a,!STANDING.has(u.ride.k));once(a,'mount',9)}}
  const r=v.ride;if(!r)return;if(r.lv&&r.a.k!==r.lv&&G[r.lv])repaint(v);r.mov=mov;const L=LOOK[r.k],R=a.root.rotation;if(!r.seated&&(r.t-=dt)<=0)sit(v);if(u.off>0){if(!r.off)climb(v)}else if(r.off)stay(v);
  mount(r,u.team,!!u.gun);const HV=L.hover||HOVER;
  if(RIDES[r.k].fly){const up=u.off>0||u.dead?0:HV;r.h=THREE.MathUtils.clamp(up,(r.h||0)-CLIMB*1.6*dt,(r.h||0)+CLIMB*dt);a.root.position.y+=r.h+(r.h/HV)*Math.sin(performance.now()*.0022)*.07}
  const s=Math.sin(v.dir)*L.base,c=Math.cos(v.dir)*L.base,pitch=Math.atan2(H(v.x-s,v.z-c)-H(v.x+s,v.z+c),2*L.base),turn=Math.atan2(Math.sin(v.dir-r.dir),Math.cos(v.dir-r.dir))/Math.max(dt,.001),k=1-Math.exp(-dt*9);r.dir=v.dir;r.x+=(THREE.MathUtils.clamp(pitch,-.45,.45)-r.x)*k;r.z+=(THREE.MathUtils.clamp(turn,-6,6)*L.lean-r.z)*k;R.x=r.x+(RIDES[r.k].fly?r.nose=(r.nose||0)+(Math.min(.2,mov*.022)-(r.nose||0))*k*.4:0);R.z=r.z;
  // the tail swings out during a drift and comes back at the end
  if(r.drift){const q=(r.drift.t+=dt)/r.drift.d;if(q>=1.25)r.drift=null;else R.y+=Math.sin(Math.min(1,q/1.25)*Math.PI)*1.75*r.drift.s}
  const roll=r.a.clips.roll;if(r.a.clips.idle){if((r.a.busy-=dt)<=0){const go=mov>.3;r.a.play(go?'roll':'idle',{fade:.16,speed:go?Math.min(2.1,mov/L.roll):1})}}else roll.timeScale=L.idle?L.idle:mov>.3?Math.min(3,mov/L.roll):0;if(r.seated&&!r.off){r.lo.timeScale=1;if(r.k==='bike'||r.st)r.lo.time=roll.time;if(r.st){r.go+=((mov>.6?1:0)-r.go)*Math.min(1,dt*9);r.lo.setEffectiveWeight(r.go);r.st.setEffectiveWeight(1-r.go);const q=a.clips.run;if(a.cur===q)q.time=r.lo.time}else{const up=a.clips.idle;if(a.cur===up)up.time=r.lo.time}}
  if(r.k==='skate')r.worn=THREE.MathUtils.clamp((r.worn||0)+(r.seated&&!r.off?dt:-dt)*8,0,1);
  if(r.k==='heli'){if(a.root.visible&&(r.sm=(r.sm||0)+dt)>.09){r.sm=0;const g=rr(0,6.28),y=H(v.x,v.z);emit({x:v.x+Math.cos(g)*1.3,y:y+.12,z:v.z+Math.sin(g)*1.3,t:2,s:.35,s1:1.3,dir:Math.atan2(Math.cos(g),Math.sin(g)),spread:.3,v:3.4,v0:2,up:.5,life:.6,c:'#c8bfa8',a:.3,add:0,spin:1})}}
  else if(r.k==='skate'){if(mov>1&&a.root.visible&&!u.ride?.back&&(r.sm=(r.sm||0)+dt)>.022){r.sm=0;const s=Math.sin(v.dir),c=Math.cos(v.dir);for(const q of[-1,1])emit({x:v.x-s*.2+c*.17*q,y:a.root.position.y+.07,z:v.z-c*.2-s*.17*q,t:6,s:.24,s1:.04,v:0,life:.5,c:'#d8fff0',c1:'#3fc8a0',glow:1.8})}}
  else if(r.k==='snow'){if(mov>1&&a.root.visible&&(r.sm=(r.sm||0)+dt)>.05){r.sm=0;const s=Math.sin(v.dir),c=Math.cos(v.dir),q=Math.sign(R.z)||1;emit({x:v.x-s*.6+c*.2*q,y:a.root.position.y+.08,z:v.z-c*.6-s*.2*q,n:2,t:2,s:.2,s1:.7,dir:v.dir+q*1.5,spread:.5,v:1.6,up:.9,life:.5,c:'#f2fbff',a:.55,add:0,spin:1})}}
  else if(r.k==='ufo'){r.a.model.rotation.y+=dt*.5;if(a.root.visible&&(r.sm=(r.sm||0)+dt)>.12){r.sm=0;const g=rr(0,6.28);emit({x:v.x+Math.cos(g)*1.3,y:a.root.position.y+.4,z:v.z+Math.sin(g)*1.3,t:3,s:.24,s1:0,v:.1,up:-1.4,up0:-.8,life:.7,c:(LIVERIES[r.lv]?.sparks||['#ff9ae0','#a8fff0','#ffe08a'])[Math.random()*3|0],glow:1.8})}}
  // it swims through the ground: earth wells up along the hull and stays behind as a furrow
  else if(r.k==='sub'){if(a.root.visible&&(r.sm=(r.sm||0)+dt)>(mov>.5?.06:.3)){r.sm=0;const s=Math.sin(v.dir),c=Math.cos(v.dir),y=a.root.position.y;for(const q of[-1,1]){const f=rr(-1.2,1.3),w=.78;emit({x:v.x+s*f+c*w*q,y:y+.06,z:v.z+c*f-s*w*q,t:2,s:.3,s1:mov>.5?1.2:.7,dir:v.dir+q*1.4,spread:.4,v:mov>.5?1.5:.4,up:.5,life:.8,c:'#8a7350',a:.5,add:0,spin:1});if(mov>.5)emit({x:v.x+s*1.5+c*.4*q,y:y+.1,z:v.z+c*1.5-s*.4*q,t:4,s:.17,v:2,v0:.6,dir:v.dir+q*1.2,spread:.6,up:3,grav:12,life:.55,c:'#6a5434',c1:'#8fae4c',add:0,spin:8})}}}
  // a bow wave to both sides, and some foam around the hull while it lies still
  else if(r.k==='boat'){if(a.root.visible&&(r.sm=(r.sm||0)+dt)>(mov>1?.03:.2)){r.sm=0;const s=Math.sin(v.dir),c=Math.cos(v.dir),y=a.root.position.y+.22;for(const q of[-1,1])if(mov>1){emit({x:v.x+s*1.25+c*.3*q,y:y+.1,z:v.z+c*1.25-s*.3*q,n:2,t:0,s:.5,s1:.16,dir:v.dir+q*1.75,spread:.35,v:3.2,v0:1.6,up:2.8,up0:1.4,grav:9,life:.55,c:'#f4feff',c1:'#6ac8ea',glow:1.6});emit({x:v.x+s*rr(-.9,.9)+c*.62*q,y,z:v.z+c*rr(-.9,.9)-s*.62*q,t:2,s:.4,s1:1.1,dir:v.dir+q*1.6,spread:.3,v:1.1,up:.3,life:.7,c:'#e8fbff',a:.6,add:.15,spin:.8})}else emit({x:v.x+s*rr(-1,1.1)+c*.66*q,y,z:v.z+c*rr(-1,1.1)-s*.66*q,t:2,s:.25,s1:.8,v:.3,up:.15,life:.9,c:'#dff6ff',a:.6,add:.1,spin:.6})}}
  else if(r.k==='mech'){if(mov>1&&a.root.visible&&(r.sm=(r.sm||0)+dt)>.24){r.sm=0;dust(v.x,v.z)}}
  else if(L.smoke){r.a.model.position.y=Math.sin(performance.now()*.055)*.007;if(a.root.visible&&(r.sm=(r.sm||0)+dt)>(mov>1?.07:.2)){r.sm=0;const t=r.k==='tank',b=L.smoke;emit({x:v.x-Math.sin(v.dir)*b,y:a.root.position.y+(t?1.15:.75),z:v.z-Math.cos(v.dir)*b,t:2,s:t?.32:.24,s1:t?1.1:.8,v:.5,up:1.4,up0:.7,life:.8,c:t?'#5a5650':'#d8d4cc',a:.42,add:0,spin:1})}}}
export function updateRider(v,dt,seen){const r=v.ride;if(!r)return;r.a.model.visible=seen;if(!seen)return;r.a.flash.value.copy(v.actor.flash.value);r.a.update(dt);if(r.lv)shine(v,dt);if(v.u.ride?.n!=null&&RIDES[r.k].ammo)arm(r.a,v.u.ride.n);
  const g=r.a.gun;if(g){g.flash.value.copy(v.actor.flash.value);g.spin=Math.max(0,g.spin-dt*2);if(g.bones.spin)g.bones.spin.rotateY(g.spin*dt*34)}
  // the stone leaves the spoon in the middle of the throw and lies there again shortly before the next one
  if(r.k==='cata'){r.fly=r.fly==null?9:r.fly+dt;r.a.bones.stone?.scale.setScalar(r.fly>.42&&v.u.cds[6]>1.2?.001:1)}}
// ---------------------------------------------------------------- legendary liveries
// What accompanies each series: at = its light while standing and driving, go = the trail it leaves. Numbers of the emitter in vfx.js; W and D are half the breadth and length of the vehicle.
const SIZE={bike:[.55,.95],board:[.40,.65],skate:[.40,.35],snow:[.42,.85],car:[.80,1.2],coach:[.85,1.6],moto:[.55,1.1],tank:[1.05,1.4],heli:[1.1,1.4],ufo:[1.3,1.3],cata:[.95,1.3],sub:[.75,1.4],mech:[1.0,.8]};
const LEGEND={
  fire:{at:{t:6,s:.42,s1:.06,up:1.9,up0:.8,v:.2,life:.75,c:'#ffd86a',c1:'#ff3a1a',glow:2.1},go:{t:6,s:.75,s1:.12,up:.9,v:.3,life:.6,c:'#ffe08a',c1:'#e8281a',glow:2.2}},
  sea:{at:{t:5,s:.20,s1:.34,up:1.3,up0:.5,v:.15,life:1.1,c:'#c8fff8',c1:'#5ac8ff',glow:1.4},go:{t:0,s:.42,s1:.9,up:.5,v:.5,life:.7,c:'#7ae8ff',c1:'#2a7ad8',glow:1.2,a:.7}},
  star:{at:{t:3,s:.34,s1:0,up:.8,up0:.2,v:.2,life:1.1,c:'#fff0b8',c1:'#a87aff',glow:2.2,spin:2},go:{t:0,s:.55,s1:.08,up:.1,v:.1,life:.9,c:'#b89aff',c1:'#3ac8ff',glow:1.7,a:.8}},
  ice:{at:{t:3,s:.26,s1:.05,up:-.5,up0:-1,v:.25,life:1.2,c:'#ffffff',c1:'#8ae8ff',glow:1.7,spin:1.5,top:1},go:{t:2,s:.35,s1:1.1,up:.5,v:.3,life:.8,c:'#a8fff0',c1:'#b89aff',glow:1.2,a:.5}},
  gold:{at:{t:1,s:.34,s1:.05,up:1.4,up0:.5,v:.3,life:.9,c:'#fff6c8',c1:'#ffa82a',glow:2.4,spin:2},go:{t:3,s:.5,s1:.08,up:.7,v:.4,life:.8,c:'#ffe89a',c1:'#ff8a2a',glow:2,spin:2}}};
/** Light, trail and circling pieces of a legendary livery. Runs after the clips of the frame: no clip moves the bone `aura`. */
function shine(v,dt){const r=v.ride,l=LIVERIES[r.lv]?.legend;if(!l||r.a.k!==r.lv)return;const L=LEGEND[l],[wd,dp]=SIZE[r.k],b=r.a.bones.aura,mov=v.ride.mov||0;r.au=(r.au||0)+dt;if(b){b.rotation.set(0,0,r.au*1.1);b.scale.setScalar(1+.05*Math.sin(r.au*2.2))}
  if(!v.actor.root.visible)return;const s=Math.sin(v.dir),c=Math.cos(v.dir),y=v.actor.root.position.y,put=(o,f,w,h)=>emit({...o,x:v.x+s*f+c*w,y:y+h,z:v.z+c*f-s*w});
  if((r.lt=(r.lt||0)+dt)>(Q.name==='low'?.24:.11)){r.lt=0;const g=rr(0,6.28);put(L.at,Math.cos(g)*dp*1.1,Math.sin(g)*wd*1.2,L.at.top?1.5:.12)}
  if(mov>1&&(r.lg=(r.lg||0)+dt)>(Q.name==='low'?.09:.045)){r.lg=0;const q=r.side=-(r.side||1);put(L.go,-dp*.95,wd*.55*q,.16)}}
const dust=(x,z)=>emit({x,y:H(x,z)+.1,z,n:3,r:.4,t:2,s:.3,s1:1,v:.8,up:.7,life:.6,c:'#b8a184',a:.45,add:0,spin:1});
// ---------------------------------------------------------------- effects
const MZ=new THREE.Vector3();
/** viewOf: id -> what stands for that unit in the picture; simOf: the running match */
export function initRideView(s,q,mineOf,viewOf,simOf){scene=s;Q=q;extendFX(({G:geo,PM,TR,STEP,EV,CAST,fx})=>{const {shock,crack,dust,sparks,motes,loop}=fx;
  geo.cone=new THREE.CylinderGeometry(.30,1,1,28,1,true).translate(0,.5,0);geo.m.cone=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
  const pr=[[0,-.62],[.26,-.62],[.30,-.5],[.30,.12],[.25,.38],[.14,.62],[0,.78]].map(p=>new THREE.Vector2(...p));geo.shellR=new THREE.LatheGeometry(pr,16).rotateX(Math.PI/2);geo.m.shellR=new THREE.MeshStandardMaterial({color:'#e8a84a',roughness:.3,metalness:.8,emissive:'#ff6a1a',emissiveIntensity:.9});
  PM.shell=['shellR','shellR',1.7];STEP.shell=.014;TR.shell=o=>{emit({...o,t:6,s:1.5,s1:.2,r:.25,c:'#ffd070',c1:'#ff3a06',glow:2.4,life:.3});emit({...o,t:2,s:.9,s1:2.4,r:.3,c:'#6b625c',a:.6,add:0,life:.9,up:.6});emit({...o,t:1,st:1,s:.2,c:'#ffd070',c1:'#ff5a10',v:4,up:3,life:.35,glow:2.6})};
  CAST.ride=()=>{};
  EV.mount=(e,v,p)=>{const c=LOOK[e.k].c;shock(p.x,p.z,2.6,c,.4);dust(p.x,p.z,10,.9);motes(p.x,p.y+.4,p.z,14,c,{t:3,v:2.4,up:3})};
  EV.reroll=e=>{const c=LOOK[e.k].c,y=H(e.x,e.z);shock(e.x,e.z,3,'#c79bff',.5);dust(e.x,e.z,14,1);motes(e.x,y+.4,e.z,22,c,{t:3,v:2.8,up:3.6})};
  EV.dismount=(e,v,p)=>dust(p.x,p.z,7,.6);
  EV.getoff=(e,v,p)=>{const c=LOOK[e.k].c;motes(p.x,p.y+.4,p.z,8,c,{t:3,v:1.6,up:2});emit({x:p.x,y:p.y+.5,z:p.z,n:6,t:2,s:.4,s1:1.2,v:1.6,up:.8,life:.6,c:'#e8e2d4',a:.4,add:0,spin:1})};
  EV.getoffstop=(e,v,p)=>sparks(e.x,e.z,6,'#ffe0a0','#ff8a2a',5);
  // the vehicle bursts into planks, brass and steam
  EV.crash=(e,v,p,ctx)=>{const {x,z}=e,n=RIDES[e.k].tier,y=H(x,z);crack(x,z,1.6+n*.7,'#ff8a2a',2.2);shock(x,z,2.4+n,'#ffd080',.45);emit({x,y:y+.7,z,n:10+n*6,r:.6,t:6,s:.8+n*.25,s1:.15,v:4+n,v0:1,up:4,life:.5,c:'#ffd070',c1:'#ff3a06',glow:2.3});emit({x,y:y+.6,z,n:12+n*8,r:.7,t:4,s:.42,v:6+n,v0:2,up:8,up0:3,grav:16,life:1.1,c:'#8a5a34',c1:'#4a3020',add:0,spin:9});sparks(x,z,12+n*6,'#ffe0a0','#ff8a2a',9);emit({x,y:y+.6,z,n:8+n*3,r:.9,t:2,s:1,s1:2.8,v:1.8,up:2.4,life:1.2,c:'#e4ddd0',a:.6,add:0,spin:1});flash(x,2,z,'#ff8a2a',44+n*8,.45,11);ctx.shake(.22+n*.12,x,z)};
  EV.sprint=(e,v,p)=>{shock(e.x,e.z,2.4,'#7ff5c8',.35);const u=v.u;loop(()=>u.ride?.k==='bike'?e.d:0,34,()=>v.actor.root.visible&&emit({x:p.x-Math.sin(u.dir)*.9,y:p.y+rr(.2,1.7),z:p.z-Math.cos(u.dir)*.9,r:.5,t:1,st:1,s:.16,s1:.03,dir:u.dir+Math.PI,spread:.12,v:9,v0:5,life:.3,c:'#c8fff0',c1:'#4fd8a8',glow:2}))};
  // the wheels leave a glowing ribbon, which shows the winding path
  EV.weave=(e,v,p)=>{shock(e.x,e.z,2.2,'#a8ff9a',.35);const u=v.u;loop(()=>u.weave?e.d:0,60,()=>{if(!v.actor.root.visible)return;const s=Math.sin(u.dir),c=Math.cos(u.dir);for(const q of[-1,1])emit({x:p.x-s*.45+c*.16*q,y:p.y+.1,z:p.z-c*.45-s*.16*q,t:6,s:.34,s1:.05,v:0,life:.75,c:'#d8ffc0',c1:'#3fc86a',glow:2.1});if(Math.random()<.5)emit({x:p.x-s*.6,y:p.y+.12,z:p.z-c*.6,t:1,st:1,s:.12,v:3.4,up:2,life:.28,c:'#ffe9a0',c1:'#8aff6a',glow:2.4})})};
  // ---- coach: hoof beats, dust on both sides and a bow wave of light
  EV.ram=(e,v,p,ctx)=>{const yaw=Math.atan2(e.nx,e.nz);shock(p.x,p.z,3,'#ffd890',.35);loop(e.d,60,()=>{if(!v.actor.root.visible)return;for(const q of[-1,1])emit({x:p.x+e.nx*1.6+e.nz*.7*q,y:p.y+.15,z:p.z+e.nz*1.6-e.nx*.7*q,t:2,s:.5,s1:1.9,dir:yaw+Math.PI-q*.6,spread:.3,v:3,up:1.2,life:.7,c:'#cdbb98',a:.6,add:0,spin:1});emit({x:p.x+e.nx*2.2,y:p.y+rr(.3,1.4),z:p.z+e.nz*2.2,r:.7,t:1,st:1,s:.18,dir:yaw+Math.PI,spread:.5,v:9,v0:4,life:.24,c:'#fff0c0',c1:'#ffa040',glow:2.2})});for(let i=0;i<3;i++)slash({x:p.x+e.nx*1.6,y:p.y+.7,z:p.z+e.nz*1.6,r:e.r*1.1,r0:e.r*.6,ang:2.2,c:'#fff4d8',c2:'#ffb04a',dur:.24,delay:i*e.d/3,yaw,d:i%2?1:-1,follow:v.actor});ctx.shake(.2,p.x,p.z)};
  EV.ramhit=(e,v,p,ctx)=>{sparks(e.x,e.z,14,'#fff0c0','#ff9a3a',9);shock(e.x,e.z,1.7,'#ffe0a0',.3);dust(e.x,e.z,8,.8);ctx.shake(.3,e.x,e.z)};
  // ---- motorcycle: fire from the pipes and streaks of wind, both growing with the speed; it rears up a little at the start
  const bolt=(Z)=>{const u=Z.u,own=Z.team===mineOf(),D=decal({k:'arrow',x:u.x,z:u.z,r:1,c:own?'#ffb060':'#ff5a3a',hold:true,a:.0});let a=0;
    mover({m:new THREE.Object3D(),f:(o,dt)=>{const v=viewOf(u.id);if(Z.t>=Z.dur||!u.charge||!v){D.free();return false}const k=revs(simOf(),u),s=Math.sin(v.dir),c=Math.cos(v.dir),p=v.actor.root.position,vis=v.actor.root.visible;D.u.xf.value.set(v.x+s*(1.9+k*.6),v.z+c*(1.9+k*.6),.8,.9+k*.7);D.u.yaw.value=v.dir+Math.PI;D.u.al.value=vis?.22+.4*k:0;if(!vis)return true;
      v.actor.root.rotation.x-=.16*Math.max(0,1-o.t*2.2);a+=dt*(46+60*k);while(a>1){a--;for(const q of[-1,1]){const x=v.x-s*1.25+c*.28*q,z=v.z-c*1.25-s*.28*q;emit({x,y:p.y+.5,z,t:6,s:.55+.6*k,s1:.12,dir:v.dir+Math.PI,spread:.2,v:3+4*k,v0:1,life:.22,c:k>.8?'#d8f4ff':'#ffe08a',c1:k>.8?'#4a9aff':'#ff4a08',glow:2.4})}
        if(k>.35)emit({x:v.x+s*1.2,y:p.y+rr(.2,1.9),z:v.z+c*1.2,r:.9,t:1,st:1,s:.10+.10*k,s1:.02,dir:v.dir+Math.PI,spread:.12,v:9+9*k,v0:5,life:.26,c:'#fff4dc',c1:'#ffa040',glow:2});if(Math.random()<.4)emit({x:v.x-s*.9,y:p.y+.12,z:v.z-c*.9,t:2,s:.4,s1:1.4,v:1,up:.9,life:.7,c:'#cfc2a8',a:.5,add:0,spin:1})}return true}})};
  EV.rev=(e,v,p,ctx)=>{shock(p.x,p.z,2.4,'#ffb060',.35);dust(p.x,p.z,12,1);ctx.shake(.1,p.x,p.z)};
  EV.brake=(e,v,p)=>{const yaw=Math.atan2(e.nx,e.nz);for(const q of[-1,1])emit({x:p.x+e.nz*.2*q,y:p.y+.1,z:p.z-e.nx*.2*q,n:8,r:.3,t:2,s:.4,s1:1.6,dir:yaw+q*.5,spread:.5,v:3.4,v0:1,up:.7,life:.7,c:'#d8cfbc',a:.55,add:0,spin:1})};
  EV.bump=(e,v,p,ctx)=>{const {x,z,k}=e,y=H(x,z);crack(x,z,1.5+1.3*k,'#ff8a2a',1.8);shock(x,z,2.2+2*k,'#ffe0a0',.4);sparks(x,z,14+18*k,'#fff0c0','#ff7a1a',8+6*k);dust(x,z,10+12*k,1.3);emit({x,y:y+.8,z,n:8+14*k|0,r:.5,t:6,s:.6+.5*k,s1:.12,v:6+4*k,v0:1,up:3,life:.42,c:'#ffe09a',c1:'#ff4a08',glow:1.7});flash(x,1.8,z,'#ffb050',30+40*k,.35,11);ctx.shake(.2+.45*k,x,z)};
  // ---- snowboard: the path is drawn spot by spot, each one melts on its own
  EV.ski=(e,v,p)=>{shock(p.x,p.z,2.2,'#c8f4ff',.35);motes(p.x,p.y+.3,p.z,14,'#dff8ff',{t:3,v:2,up:2})};
  const snow=Z=>{const own=Z.team===mineOf(),c=own?'#e2f6ff':'#e6c4ff',spots=new Map();let a=0;
    mover({m:new THREE.Object3D(),f:(o,dt)=>{const now=simOf().t;for(const q of Z.pts)if(!spots.has(q))spots.set(q,{d:decal({k:'snow',x:q.x,z:q.z,r:Z.w*1.25,c,hold:true,a:0,seed:Math.random(),yaw:rr(0,6.28)}),t:0});
      for(const [q,s] of spots){s.t+=dt;const left=q.t-now;if(left<=0||Z.t>=Z.dur){s.d.free();spots.delete(q);continue}s.d.u.al.value=.5*Math.min(1,s.t*6)*Math.min(1,left/1.2)}
      a+=dt*Math.min(26,Z.pts.length*1.6);while(a>1&&Z.pts.length){a--;const q=Z.pts[Math.random()*Z.pts.length|0],g=rr(0,6.28),r=Math.sqrt(Math.random())*Z.w;emit({x:q.x+Math.cos(g)*r,y:H(q.x,q.z)+.1,z:q.z+Math.sin(g)*r,t:3,s:.17,s1:.03,v:.15,up:.9,up0:.3,life:1,c:'#ffffff',c1:c,glow:1.7})}
      return Z.t<Z.dur||spots.size>0}})};
  extendZones({bolt,snow});
  // ---- saucer: a cone of light that follows it, then the captive goes up
  extendZones({beam(Z){const own=Z.team===mineOf(),c=own?'#8ffff0':'#ff8ad0',D=decal({k:'fill',x:Z.x,z:Z.z,r:Z.r,c,hold:true,a:.8}),m=new THREE.Mesh(geo.cone,geo.m.cone.clone());m.material.color.set(c);m.renderOrder=17;let a=0;
    mover({m,f:(o,dt)=>{const on=Z.t<Z.dur&&!Z.gone;o.k=(o.k||0)+(on?dt*5:-dt*6);const k=THREE.MathUtils.clamp(o.k,0,1);o.k=k;const y=H(Z.x,Z.z);m.position.set(Z.x,y,Z.z);m.scale.set(Z.r*(.35+.65*k),3,Z.r*(.35+.65*k));m.material.opacity=.34*k*(.88+.12*Math.sin(o.t*30));D.u.xf.value.set(Z.x,Z.z,Z.r,Z.r);D.u.al.value=.8*k;
      a+=dt*26;while(a>1){a--;const g=rr(0,6.28),q=Math.sqrt(Math.random())*Z.r;emit({x:Z.x+Math.cos(g)*q,y:y+.1,z:Z.z+Math.sin(g)*q,t:3,s:.22,s1:0,v:0,up:4.4,up0:2.6,life:.7,c:'#ffffff',c1:c,glow:2})}
      if(!on&&k<=0){D.free();m.material.dispose();return false}return true}})}});
  EV.abduct=(e,v,p,ctx)=>{const {x,z}=e;pillar({x,z,r:1.5,h:5,c:'#a8fff0',dur:.6});shock(x,z,2.6,'#c8fff4',.4);motes(x,H(x,z)+.5,z,26,'#c8fff4',{t:3,v:1.6,up:7});flash(x,2.2,z,'#8ffff0',46,.5,11);ctx.shake(.2,x,z)};
  EV.freed=(e,v,p)=>{const {x,z}=e;dust(x,z,12,1);shock(x,z,2,'#c8fff4',.35);motes(x,H(x,z)+1.6,z,12,'#ff9ae0',{t:3,v:1.8,up:-1})};
  // ---- submarine: passengers, ten seconds of rising bubbles, then it is gone here and comes up there
  EV.aboard=(e,v)=>{const b=v.u.held?.by,x=b?.x??e.x,z=b?.z??e.z;motes(x,H(x,z)+.9,z,12,'#8ff5e4',{t:3,v:1.6,up:3});shock(x,z,1.8,'#8ff5e4',.3)};
  EV.ashore=(e,v,p)=>{dust(e.x,e.z,8,.7);if(e.hit)sparks(e.x,e.z,10,'#ffe0a0','#ff8a2a',7)};
  const bubbles=(x,z,r,n,c)=>emit({x,y:H(x,z)+.1,z,n,r,t:3,s:.30,s1:.05,v:.3,up:3.2,up0:1.4,life:.9,c:'#ffffff',c1:c,glow:1.9});
  EV.dive=(e,v)=>{const u=v.u,own=u.team===mineOf(),c=own?'#7ff5e4':'#ff8a6a',on=()=>u.ride?.dive?.x===e.x2&&u.ride.dive.z===e.z2;let D=null;
    mover({m:new THREE.Object3D(),f:(o,dt)=>{if(!on()||o.t>e.d+.3){D?.free();return false}o.a=(o.a||0)+dt*16;if(o.a<1)return true;o.a--;const k=o.t/e.d;if(v.actor.root.visible){bubbles(v.x,v.z,1.4,k>.7?2:1,c);if(Math.random()<.12)shock(v.x,v.z,2.6,c,.5)}
      // the other side is warned only in the last seconds
      if(!own&&e.d-o.t>e.warn)return true;if(!D)D=decal({k:'range',x:e.x2,z:e.z2,r:2.6,c,hold:true,a:.9});if(Math.random()<.4)bubbles(e.x2,e.z2,1.8,1,c);return true}})};
  EV.surface=(e,v,p,ctx)=>{for(const [x,z,k] of[[e.x,e.z,.7],[e.x2,e.z2,1]]){const y=H(x,z);pillar({x,z,r:2*k,h:5*k,c:'#8ff5e4',dur:.6});shock(x,z,4.4*k,'#c8fff4',.5);crack(x,z,2.6*k,'#3fc8b0',2.4);dust(x,z,22,1.6,'#8a7350',5,1);emit({x,y:y+.3,z,n:22,r:1,t:4,s:.26,v:5,v0:1,up:9,up0:4,grav:18,life:1,c:'#6a5434',c1:'#8fae4c',add:0,spin:9});bubbles(x,z,1.8,20,'#7ff5e4');flash(x,1.8,z,'#7ff5e4',40*k,.45,10)}ctx.shake(.4,e.x2,e.z2)};
  // ---- golden machine: a dash that leaves light behind, six cuts in turn from right and left
  EV.thrust=(e,v,p,ctx)=>{act(v,'dash');const yaw=Math.atan2(e.nx,e.nz);shock(e.x,e.z,2.8,'#ffe08a',.35);dust(e.x,e.z,12,.9);loop(e.d+.06,70,()=>{if(!v.actor.root.visible)return;for(const q of[-1,1])emit({x:p.x-e.nx*.4+e.nz*.8*q,y:p.y+rr(.5,2.2),z:p.z-e.nz*.4-e.nx*.8*q,t:6,s:.5,s1:.06,v:0,life:.45,c:'#fff0b0',c1:'#ffa020',glow:2.3});emit({x:p.x-e.nx*.6,y:p.y+rr(.2,2),z:p.z-e.nz*.6,r:.6,t:1,st:1,s:.16,dir:yaw+Math.PI,spread:.2,v:9,v0:4,life:.28,c:'#fff6c8',c1:'#ffb030',glow:2.3})});ctx.shake(.12,p.x,p.z)};
  EV.combo=(e,v)=>act(v,'combo');
  EV.cut=(e,v,p,ctx)=>{const yaw=Math.atan2(e.nx,e.nz),d=e.i%2?1:-1,A={x:p.x+e.nx*.4,z:p.z+e.nz*.4,follow:v.actor,c:'#ffe9a8',c2:'#ff9a1a'};if(e.end){for(const q of[-1,1])slash({...A,y:p.y+1.5,r:4.7,r0:2.7,ang:2.6,dur:.34,yaw,d:q});const x=p.x+e.nx*2.6,z=p.z+e.nz*2.6;crack(x,z,2.6,'#ffc040',2);shock(x,z,3.6,'#ffe9a0',.4);dust(x,z,14,1.4);flash(x,2,z,'#ffc040',44,.35,10);ctx.shake(.42,x,z)}else slash({...A,y:p.y+rr(1.1,1.9),r:4.1,r0:2.5,ang:2.4,dur:.24,yaw:yaw+rr(-.12,.12),d});
    if(e.hit)sparks(p.x+e.nx*2.2,p.z+e.nz*2.2,e.end?22:9,'#fff6c8','#ff9a2a',e.end?11:8,1.1)};
  // ---- catapult: the arm, a slow mossy rock high in the air, and a crater
  geo.stoneR=new THREE.IcosahedronGeometry(.42,1);geo.m.stoneR=new THREE.MeshStandardMaterial({color:'#8d9468',roughness:.95,flatShading:true});PM.stone=['stoneR','stoneR',1.5];STEP.stone=.03;
  TR.stone=(o,m)=>{m.rotation.x+=.12;m.rotation.z+=.07;emit({...o,t:2,s:.4,s1:1.1,r:.3,c:'#b8ab90',a:.42,add:0,life:.9,up:.1});if(Math.random()<.4)emit({...o,t:4,s:.2,r:.3,v:.6,up:-.5,grav:5,life:1,c:'#8fae4c',add:0,spin:6})};
  EV.fling=(e,v,p,ctx)=>{const r=v.ride;if(r){r.fly=0;r.a.clips.fire?.reset().setLoop(THREE.LoopOnce).play()}setTimeout(()=>{dust(p.x,p.z,12,1.4);emit({x:p.x,y:p.y+2,z:p.z,n:8,t:2,s:.5,s1:1.6,v:2,up:1,life:.7,c:'#cfc6b0',a:.5,add:0,spin:1});ctx.shake(.22,p.x,p.z)},380)};
  EV.stonehit=(e,v,p,ctx)=>{const {x,z,r}=e,y=H(x,z);crack(x,z,r*1.25,'#d8c070',3);shock(x,z,r*1.9,'#fff0c0',.5);shock(x,z,r*1.2,'#ffc060',.35);dust(x,z,26,r*.9,'#b8a888',6,1);emit({x,y:y+.4,z,n:30,r:r*.4,t:0,s:.30,s1:.2,v:8,v0:2,up:13,up0:5,grav:20,life:1.2,c:'#7d8468',c1:'#4a4436',add:0,drag:.3});emit({x,y:y+.5,z,n:14,r:r*.5,t:2,s:1.4,s1:3.8,v:2.4,up:3.4,life:1.4,c:'#8a806c',a:.65,add:0,spin:.8});sparks(x,z,16,'#fff0c0','#ffb040',11);flash(x,2.4,z,'#ffd080',55,.4,13);ctx.shake(.9,x,z)};
  // ---- skates run dry and come back, machine gun, refill
  EV.rideout=(e,v,p)=>sparks(e.x,e.z,10,'#d8fff0','#3fae8e',6);EV.rideback=(e,v,p)=>{motes(p.x,p.y+.2,p.z,14,'#8ff5d8',{t:3,v:1.4,up:3});shock(p.x,p.z,1.5,'#8ff5d8',.3)};
  geo.slug=new THREE.CapsuleGeometry(.055,.42,2,6).rotateX(Math.PI/2);geo.m.slug=new THREE.MeshBasicMaterial({color:'#ffe9a0'});PM.bullet=['slug','slug',1];STEP.bullet=.02;TR.bullet=o=>emit({...o,s:.22,s1:.03,c:'#fff0b0',c1:'#ff7a1a',glow:2,life:.12,v:0});
  EV.gun=(e,v,p,ctx)=>{const g=v.ride?.a.gun;if(g)g.spin=1.4;for(let i=0;i<e.n;i++)setTimeout(()=>{if(!v.ride||!v.actor.root.visible)return;const q=v.ride.a.gun;if(!q)return;q.model.getWorldPosition(MZ);const s=Math.sin(v.dir),c=Math.cos(v.dir),x=MZ.x+s*.9,z=MZ.z+c*.9,y=MZ.y+.42;emit({x,y,z,n:3,t:6,s:.62,s1:.1,dir:v.dir,spread:.25,v:5,v0:1,life:.11,c:'#fff4c0',c1:'#ff7a1a',glow:2.7});emit({x:MZ.x,y,z:MZ.z,t:4,s:.12,v:2.4,up:3,grav:12,life:.5,c:'#e8b04a',add:0,spin:12});flash(x,y,z,'#ffc060',16,.09,5)},40+i*e.gap*1000);ctx.shake(.07,p.x,p.z)};
  EV.rig=(e,v,p)=>{const c=e.k==='gun'?'#ffc060':'#ff8a6a';motes(p.x,p.y+.5,p.z,16,c,{t:3,v:2,up:3});shock(p.x,p.z,1.9,c,.35)};
  // ---- missiles
  const mp=[[0,-.62],[.13,-.6],[.15,-.5],[.16,.22],[.11,.44],[0,.62]].map(p=>new THREE.Vector2(...p));geo.missile=new THREE.LatheGeometry(mp,12).rotateX(Math.PI/2);geo.m.missile=new THREE.MeshStandardMaterial({color:'#f0e8d4',roughness:.4,metalness:.2,emissive:'#d8432a',emissiveIntensity:.55});
  PM.missile=['missile','missile',1.05];STEP.missile=.016;TR.missile=o=>{emit({...o,t:6,s:.62,s1:.08,r:.08,c:'#fff0b0',c1:'#ff4a08',glow:2.5,life:.22});emit({...o,t:2,s:.34,s1:1.1,r:.08,c:'#e4ddd2',a:.5,add:0,life:.75,up:.35})};
  // ---- submarine: a fat mine with horns that bubbles along the ground
  geo.mine=new THREE.IcosahedronGeometry(.36,1);geo.m.mine=new THREE.MeshStandardMaterial({color:'#5a7484',roughness:.35,metalness:.6,emissive:'#1f8a9a',emissiveIntensity:.5,flatShading:true});
  PM.mine=['mine','mine',.7];STEP.mine=.018;TR.mine=o=>{emit({...o,t:5,s:.16,s1:.5,r:.3,v:.5,up:.8,c:'#c8faff',life:.7,glow:1.5});emit({...o,t:0,s:.5,s1:.1,r:.2,v:.6,up:1.2,grav:5,c:'#8fe8ff',c1:'#2f8fb0',life:.4,glow:1.3})};
  EV.minefire=(e,v,p,ctx)=>{const yaw=Math.atan2(e.nx,e.nz),x=e.x+e.nx*1.4,z=e.z+e.nz*1.4,y=H(e.x,e.z)+.7;emit({x,y,z,n:14,t:0,s:.4,s1:.12,dir:yaw,spread:.5,v:7,v0:2,up:3,grav:10,life:.5,c:'#e8fcff',c1:'#4fc0d8',glow:1.4});shock(x,z,1.8,'#8ff5ff',.3);ctx.shake(.12,x,z)};
  EV.minehit=(e,v,p,ctx)=>{const {x,z,r}=e,y=H(x,z);shock(x,z,r*1.2,'#d8fbff',.45);crack(x,z,r*.7,'#5fd0e8',1.8);emit({x,y:y+.6,z,n:26,r:r*.3,t:0,s:.7,s1:.2,v:6,v0:1,up:9,up0:4,grav:16,life:.8,c:'#f0feff',c1:'#3fa8d0',glow:1.4});emit({x,y:y+.8,z,n:12,r:.5,t:6,s:1.2,s1:.2,v:5,up:3,life:.45,c:'#ffe89a',c1:'#ff5a1a',glow:2.2});emit({x,y:y+.5,z,n:12,r:r*.5,t:5,s:.2,s1:.7,v:2,up:2,life:.9,c:'#c8faff',glow:1.4});flash(x,2,z,'#8ff0ff',50,.35,10);ctx.shake(.34,x,z)};
  EV.ridegone=(e,v,p)=>{const y=H(e.x,e.z);shock(e.x,e.z,2.4,'#c8f4ff',.35);emit({x:e.x,y:y+.7,z:e.z,n:18,r:.7,t:0,s:.4,s1:.1,v:4,up:5,grav:12,life:.6,c:'#ffffff',c1:'#4fc0f0',glow:1.4})};
  // ---- fishing: the float flies out on its line, bobs until something bites, and the fish comes back in an arc
  geo.float=new THREE.SphereGeometry(.17,12,8);geo.m.float=new THREE.MeshStandardMaterial({color:'#ff6a3a',roughness:.4,emissive:'#ff5a2a',emissiveIntensity:.35});geo.m.line=new THREE.LineBasicMaterial({color:'#f4fbff',transparent:true,opacity:.75});
  geo.fish=new THREE.SphereGeometry(.26,10,7).scale(.55,.8,1.35);{const t=new THREE.ConeGeometry(.24,.34,4).rotateX(Math.PI/2).scale(.35,1,1).translate(0,0,-.44),P=[...geo.fish.toNonIndexed().attributes.position.array,...t.toNonIndexed().attributes.position.array];geo.fish=new THREE.BufferGeometry();geo.fish.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.fish.computeVertexNormals()}
  const FISH=['#cfe8f4','#ff9a5a','#ffd23a'],TIP=new THREE.Vector3(-.36,1.57,1.64),tip=(v,o)=>{const r=v.ride; // end of the rod as modelled (rides5.py), carried along by its bone
    if(!r.rod){r.a.root.traverse(m=>{if(m.isSkinnedMesh&&!r.rod){const i=m.skeleton.bones.findIndex(b=>b.name==='rod');if(i>=0){r.rod=m.skeleton.bones[i];r.end=TIP.clone().applyMatrix4(m.skeleton.boneInverses[i])}}})}return r.rod?o.copy(r.end).applyMatrix4(r.rod.matrixWorld):o.copy(v.actor.root.position)},ripple=(x,z,r)=>{shock(x,z,r,'#c8f4ff',.6);emit({x,y:H(x,z)+.12,z,n:4,t:0,s:.2,s1:.06,v:1.2,up:2.4,grav:9,life:.45,c:'#f0fcff',c1:'#6ac8ea'})},A=new THREE.Vector3();
  EV.bait=(e,v)=>{act(v,'fire');const y=H(e.x2,e.z2),g=new THREE.Group(),f=new THREE.Mesh(geo.float,geo.m.float),N=9,q=new Float32Array(N*3),l=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(q,3)),geo.m.line);l.frustumCulled=false;g.add(f,l);let n=0;
    mover({m:g,f:o=>{const T=o.t-.2;if(o.t>=e.d||v.ride?.k!=='boat'||v.u.dead){l.geometry.dispose();return false}g.visible=T>0&&v.actor.root.visible;if(T<=0)return true;tip(v,A);const k=Math.min(1,T/.4),bite=e.d-o.t<.6;
      f.position.set(A.x+(e.x2-A.x)*k,A.y+(y+.10-A.y)*k+Math.sin(k*Math.PI)*1.7,A.z+(e.z2-A.z)*k);if(k>=1){f.position.y+=Math.sin(o.t*(bite?26:3.2))*(bite?.12:.045);if(o.t>n&&g.visible){ripple(e.x2,e.z2,bite?1.3:.9);n=o.t+(bite?.2:1)}}
      for(let i=0;i<N;i++){const t=i/(N-1);q[i*3]=A.x+(f.position.x-A.x)*t;q[i*3+1]=A.y+(f.position.y-A.y)*t-Math.sin(t*Math.PI)*(k<1?.2:bite?.05:.42);q[i*3+2]=A.z+(f.position.z-A.z)*t}l.geometry.attributes.position.needsUpdate=true;return true}})};
  EV.catch=(e,v,p)=>{act(v,'fire');const c=FISH[e.i],y=H(e.x,e.z),m=new THREE.Mesh(geo.fish,geo.m['fish'+e.i]||=new THREE.MeshStandardMaterial({color:c,roughness:.25,metalness:e.i>1?.6:.1,emissive:c,emissiveIntensity:e.i>1?.55:.15}));m.scale.setScalar([.8,1.15,1.5][e.i]);if(!v.actor.root.visible)return;ripple(e.x,e.z,1.6+e.i*.5);
    mover({m,f:(o,dt)=>{const k=o.t/.75;if(k>=1){motes(p.x,p.y+.9,p.z,6+e.i*8,e.i?'#ffd86a':'#c8f4ff',{t:3,v:2,up:2.4});if(e.i>1){flash(p.x,1.6,p.z,'#ffd23a',34,.4,8);shock(p.x,p.z,2.6,'#ffe89a',.45)}return false}
      m.position.set(e.x+(p.x-e.x)*k,y+(p.y+.6-y)*k+Math.sin(k*Math.PI)*2.4,e.z+(p.z-e.z)*k);m.rotation.set(-1.2+k*2.2,Math.atan2(p.x-e.x,p.z-e.z),Math.sin(o.t*30)*.35);if((o.w=(o.w||0)+dt)>.03){o.w=0;emit({x:m.position.x,y:m.position.y,z:m.position.z,t:0,s:.2,s1:.04,v:.6,up:-.4,grav:6,life:.5,c:e.i>1?'#fff0a8':'#e8fbff',c1:e.i>1?'#ffb02a':'#6ac8ea',glow:1.3})}return true}})};
  EV.nofish=(e,v)=>{if(v.actor.root.visible)ripple(e.x,e.z,1.2)};
  // a vehicle about to blow up: the circle goes with it and beats faster and faster
  extendZones({fuse(Z){const own=Z.team===mineOf(),c=own?'#ffb04a':'#ff3a2a',A=decal({k:'circle',x:Z.x,z:Z.z,r:Z.r,c,hold:true}),B=decal({k:'fill',x:Z.x,z:Z.z,r:Z.r,c,hold:true,a:.5});
    mover({m:new THREE.Object3D(),f:()=>{const k=Math.min(1,Z.t/Z.dur);if(k>=1){A.free();B.free();return false}A.u.xf.value.set(Z.x,Z.z,Z.r,Z.r);B.u.xf.value.set(Z.x,Z.z,Z.r*k,Z.r*k);B.u.al.value=.35+.4*Math.abs(Math.sin(k*k*14));return true}})}});
  EV.missile=(e,v,p,ctx)=>{const y=p.y+.65;emit({x:e.x,y,z:e.z,n:7,t:2,s:.4,s1:1.4,v:2.4,up:.6,life:.6,c:'#e8e2d6',a:.55,add:0,spin:1});flash(e.x,y+.4,e.z,'#ffb050',22,.2,7);ctx.shake(.1,e.x,e.z)};
  EV.missilehit=(e,v,p,ctx)=>{const {x,z}=e,y=H(x,z);crack(x,z,2.1,'#ff7a1a',2);shock(x,z,3,'#ffe0a0',.4);emit({x,y:y+.9,z,n:18,r:.6,t:6,s:1.4,s1:.2,v:5,v0:1,up:4,life:.5,c:'#ffe08a',c1:'#ff2a04',glow:2.5});sparks(x,z,16,'#ffe0a0','#ff5a10',10);emit({x,y:y+.7,z,n:9,r:.6,t:2,s:1,s1:2.6,v:1.8,up:2.4,life:1.1,c:'#5c544c',a:.6,add:0,spin:.8});flash(x,2.4,z,'#ff8a2a',60,.4,12);ctx.shake(.4,x,z)};
  EV.drift=(e,v,p,ctx)=>{const s=Math.random()<.5?1:-1;if(v.ride)v.ride.drift={t:0,d:e.d,s};const yaw=Math.atan2(e.nx,e.nz);for(let i=0;i<4;i++)slash({x:p.x,y:p.y+.45,z:p.z,r:e.r*1.05,r0:e.r*.55,ang:3.6,c:'#fff0d0',c2:'#ff8a2a',dur:.34,delay:i*e.d/5,yaw:yaw+i*1.6*s,d:s,follow:v.actor});
    loop(e.d+.1,55,()=>{const a=v.actor.root.rotation.y;for(const q of[-1,1]){const x=p.x-Math.sin(a)*.95+Math.cos(a)*.62*q,z=p.z-Math.cos(a)*.95-Math.sin(a)*.62*q;emit({x,y:p.y+.12,z,t:2,s:.5,s1:1.7,v:1.1,up:1,life:.8,c:'#e0d6c6',a:.6,add:0,spin:1});emit({x,y:p.y+.1,z,t:1,st:1,s:.13,v:4,up:2.4,life:.26,c:'#ffd070',c1:'#ff5a10',glow:2.6})}});ctx.shake(.14,p.x,p.z)};
  EV.cannon=(e,v,p,ctx)=>{v.ride?.a.clips.fire?.reset().setLoop(THREE.LoopOnce).play();setTimeout(()=>{const yaw=Math.atan2(e.nx,e.nz),x=p.x+e.nx*2.6,z=p.z+e.nz*2.6,y=p.y+1.25;emit({x,y,z,n:16,t:6,s:1.5,s1:.2,dir:yaw,spread:.35,v:9,v0:2,up:1,life:.32,c:'#fff0b0',c1:'#ff4a08',glow:2.8});emit({x,y,z,n:12,t:2,s:.8,s1:2.6,dir:yaw,spread:.8,v:4,v0:1,up:1.4,life:1,c:'#cfc6b8',a:.6,add:0,spin:1});for(const q of[-1,1])emit({x,y,z,n:5,t:2,s:.6,s1:1.8,dir:yaw+q*1.5,spread:.25,v:6,v0:3,life:.6,c:'#e8e0d0',a:.5,add:0});shock(p.x,p.z,4.4,'#ffd890',.35);dust(p.x,p.z,14,1.8,'#c0a888',5,1);flash(x,2,z,'#ffb050',60,.3,13);ctx.shake(.4,p.x,p.z)},210)};
  EV.shellhit=(e,v,p,ctx)=>{const {x,z,r}=e,y=H(x,z);crack(x,z,r*1.05,'#ff7a1a',3);shock(x,z,r*1.35,'#ffe0a0',.55);shock(x,z,r*.9,'#ff8a2a',.4);pillar({x,z,r:r*.42,h:6.5,c:'#ff9a3a',dur:.55});emit({x,y:y+.6,z,n:34,r:r*.5,t:6,s:2.1,s1:.3,v:7,v0:1,up:6,life:.6,c:'#ffe08a',c1:'#ff2a04',glow:2.5});emit({x,y:y+.4,z,n:26,r:r*.4,t:0,s:.26,s1:.2,v:8,v0:2,up:12,up0:5,grav:20,life:1.1,c:'#5a4632',add:0,drag:.3});sparks(x,z,26,'#ffe0a0','#ff5a10',13);emit({x,y:y+.5,z,n:18,r:r*.6,t:2,s:1.6,s1:4,v:2.6,up:3,life:1.5,c:'#5c544c',a:.62,add:0,spin:.8});flash(x,2.6,z,'#ff8a2a',85,.55,16);ctx.shake(.75,x,z)}})}
