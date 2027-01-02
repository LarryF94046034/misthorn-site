// Plays the picture recipes of fxdata3.js in the match. New skills only add rows there; this file knows the few words the rows are written in.
import * as THREE from 'three';
import { W } from './world.js';
import { emit, decal, slash, pillar, flash, mover, rr } from './vfx.js';
import { extendFX, extendZones, SWING, HITC } from './skillfx2.js';
import { FXR, FXZ, FXP, FXA, FXH, MODEL } from './fxdata.js';
import { trunk } from './trunk.js';
import { pincer } from './pincer.js';
import { jelly } from './glowjelly.js';
const H=(x,z)=>W.height(x,z),EMPTY=()=>new THREE.Group(),TAU=6.2831853;
const GEO={},MAT={};let AQUA; // the see-through water of skillfx2.js
// ---- things thrown or raised, "shape|colour|glow|size|length"; geometry and material are shared by every cast
const flat=g=>{const n=g.index?g.toNonIndexed():g;n.computeVertexNormals();return n};
const join=L=>{const V=[],C=[];for(const [g,c] of L){const q=new THREE.Color(c);for(const v of g.toNonIndexed().attributes.position.array)V.push(v);for(let i=g.toNonIndexed().attributes.position.count;i--;)C.push(q.r,q.g,q.b)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();return g};
const SHAPE={
 // a whirl of open rings, wide at the top
 funnel:(r,l)=>{const L=[];for(let i=0;i<8;i++){const t=i/7;L.push(new THREE.TorusGeometry(r*(.22+.78*t*t+.1*Math.sin(i*2)),.05+.05*t,5,20,4.6).rotateX(Math.PI/2+.16).rotateY(i*1.9).translate(Math.sin(i*1.4)*.10,(t-.42)*l,0))}const V=[];for(const g of L)for(const v of g.toNonIndexed().attributes.position.array)V.push(v);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));return g},
 // a thrown hoop, lying flat
 ring:(r,l)=>new THREE.TorusGeometry(r,l,6,22).rotateX(Math.PI/2),
 orb:r=>new THREE.IcosahedronGeometry(r,2),dart:(r,l)=>new THREE.ConeGeometry(r,l,6).rotateX(Math.PI/2),can:(r,l)=>new THREE.CylinderGeometry(r,r,l,10),
 drill:(r,l)=>{const p=[new THREE.Vector2(0,-l*.5)];for(let i=0;i<7;i++){const t=i/7;p.push(new THREE.Vector2(r*(1-t)*(i%2?.72:1),(t-.5)*l))}p.push(new THREE.Vector2(0,l*.5));return flat(new THREE.LatheGeometry(p,7)).rotateX(Math.PI/2)}};
const PROP={ // standing props, one draw call each
 cane:()=>join([0,1,2,3].flatMap(i=>[[new THREE.CylinderGeometry(.085-i*.008,.095-i*.008,.47,7).translate(0,.24+i*.48,0),i%2?'#7fb84a':'#93cc58'],[new THREE.CylinderGeometry(.105-i*.008,.105-i*.008,.045,7).translate(0,.48+i*.48,0),'#c8e08a']]).concat([[new THREE.ConeGeometry(.08,.5,5).translate(0,2.12,0),'#a8dc6a'],...[0,1,2].map(i=>[new THREE.ConeGeometry(.10,.62,3).scale(1,1,.25).rotateZ(1.9).translate(.3,0,0).rotateY(i*2.1).translate(0,1.2+i*.3,0),'#6fb03e'])])),
 // a paper kite: two flat pyramids, a wooden cross, a tail of bows
 kite:()=>join([[new THREE.ConeGeometry(.95,.85,4).scale(1,1,.14).translate(0,.42,0),'#f0683a'],[new THREE.ConeGeometry(.95,1.55,4).rotateX(Math.PI).scale(1,1,.14).translate(0,-.77,0),'#ffc05a'],[new THREE.CylinderGeometry(.028,.028,2.44,5).translate(0,-.35,.15),'#8a5a34'],[new THREE.CylinderGeometry(.028,.028,1.92,5).rotateZ(Math.PI/2).translate(0,.0,.15),'#8a5a34'],...[0,1,2,3].flatMap(i=>[-1,1].map(q=>[new THREE.ConeGeometry(.11,.24,4).scale(1,1,.3).rotateZ(q*1.571).translate(q*.12+Math.sin(i*1.9)*.16,-1.75-i*.32,0),i%2?'#fff0d0':'#e8483c']))]),
 // a little sailing ship, bow towards +z, riding low
 ship:()=>join([[new THREE.BoxGeometry(1.5,.8,2.4).translate(0,-.4,-.2),'#a8683a'],[new THREE.ConeGeometry(1.06,1.5,4).rotateY(Math.PI/4).rotateX(Math.PI/2).scale(1,.54,1).translate(0,-.4,1.74),'#a8683a'],[new THREE.BoxGeometry(1.66,.16,2.6).translate(0,.04,-.2),'#ffc45a'],[new THREE.BoxGeometry(1.5,.6,.7).translate(0,.4,-1.1),'#c98a50'],[new THREE.CylinderGeometry(.07,.09,3.2,6).translate(0,1.6,0),'#7a4a2a'],[new THREE.SphereGeometry(1,8,5).scale(1.05,.62,.26).translate(0,1.25,.3),'#fff0d8'],[new THREE.SphereGeometry(1,8,5).scale(.72,.42,.2).translate(0,2.3,.25),'#ff7a5a'],[new THREE.ConeGeometry(.2,.7,3).rotateX(-Math.PI/2).translate(0,3.1,-.4),'#4ab8ff']]),
 // a bamboo shoot: brown sheaths one inside the other, a green tip
 sprout:()=>join([[new THREE.ConeGeometry(.30,.62,7).translate(0,.31,0),'#8a6238'],[new THREE.ConeGeometry(.24,.66,7).rotateY(.5).translate(0,.52,0),'#a87c48'],[new THREE.ConeGeometry(.17,.62,7).translate(0,.76,0),'#c2a060'],[new THREE.ConeGeometry(.09,.46,6).translate(0,1.0,0),'#a8e05a'],...[0,1,2].map(i=>[new THREE.ConeGeometry(.07,.36,3).scale(1,1,.3).rotateZ(-.7).translate(.24,.52+i*.12,0).rotateY(i*2.1),'#8fd04a'])]),
 rock:()=>join([[new THREE.ConeGeometry(.55,1.9,5).translate(0,.75,0),'#75675a']]),
 snow:()=>join([[new THREE.IcosahedronGeometry(.5,1).translate(0,.2,0),'#e4eef8'],[new THREE.ConeGeometry(.24,1.2,5).rotateZ(.2).translate(.12,.8,0),'#b4defa']]),
 peel:()=>join([[new THREE.CylinderGeometry(.05,.09,.16,6).translate(0,.30,0),'#a8852a'],...[0,1,2,3].flatMap(i=>[[new THREE.ConeGeometry(.12,.52,4).scale(1,1,.3).rotateX(-1.95).translate(0,.16,.26).rotateY(i*1.571+.4),'#ffd83a']])]),
 // a tail feather that leans outwards (+z): quill, vane, and the eye near the tip
 plume:()=>{const lean=g=>g.rotateX(.42);return join([[lean(new THREE.CylinderGeometry(.018,.03,1.0,5).translate(0,.5,0)),'#e8dcb0'],[lean(new THREE.IcosahedronGeometry(1,1).scale(.27,.62,.05).translate(0,1.02,0)),'#1fa88a'],[lean(new THREE.IcosahedronGeometry(1,1).scale(.17,.21,.065).translate(0,1.22,0)),'#ffd060'],[lean(new THREE.IcosahedronGeometry(1,1).scale(.10,.13,.08).translate(0,1.23,0)),'#2f5fe0']])},
 plate:()=>join([[new THREE.BoxGeometry(.52,.66,.07),'#b8894a'],[new THREE.BoxGeometry(.40,.54,.10),'#8d97a3'],[new THREE.CylinderGeometry(.09,.09,.14,8).rotateX(Math.PI/2),'#ffd070']]),
 crate:()=>join([[new THREE.BoxGeometry(.62,.46,.62).translate(0,.23,0),'#b98450'],[new THREE.BoxGeometry(.66,.07,.66).translate(0,.44,0),'#96683a'],[new THREE.BoxGeometry(.64,.49,.13).translate(0,.24,0),'#e0483c'],[new THREE.BoxGeometry(.13,.49,.64).translate(0,.24,0),'#e0483c'],[new THREE.TorusGeometry(.10,.035,5,8).scale(1,.8,1).translate(.10,.55,0),'#ff6a55'],[new THREE.TorusGeometry(.10,.035,5,8).scale(1,.8,1).translate(-.10,.55,0),'#ff6a55']]),
 junk:()=>join([[new THREE.CylinderGeometry(.14,.14,.30,9).rotateZ(1.3).translate(.05,.10,0),'#d0524a'],[new THREE.CylinderGeometry(.145,.145,.05,9).rotateZ(1.3).translate(.19,.14,0),'#c8d0d4'],[new THREE.BoxGeometry(.26,.10,.20).rotateY(.6).translate(-.18,.05,.12),'#5a9fb8'],[new THREE.TorusGeometry(.11,.04,5,8).rotateX(1.4).translate(0,.05,-.2),'#c79a4a']])};
/** Parts listed in fxmodels.js become props of the same kind. */
const PART={ball:r=>new THREE.SphereGeometry(r,10,7),cone:(r,h,n)=>new THREE.ConeGeometry(r,h,n),rod:(r,h,n)=>new THREE.CylinderGeometry(r,r,h,n),box:(w,h,d)=>new THREE.BoxGeometry(w,h,d),ring:(r,t)=>new THREE.TorusGeometry(r,t,6,16).rotateX(Math.PI/2)};
for(const k in MODEL)PROP[k]=()=>join(MODEL[k].map(([s,z,c,p=[0,0,0],q=[0,0,0],f=[1,1,1]])=>[PART[s](...z).scale(...f).rotateX(q[0]).rotateY(q[1]).rotateZ(q[2]).translate(...p),c]));
/** glow: how much of its own colour a prop gives off, so that it can be seen at night and in the fog. */
const lit=glow=>MAT['lit'+glow]||=(()=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75,flatShading:true});if(glow){m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*${glow.toFixed(2)};`)};m.customProgramCacheKey=()=>'lit'+glow}return m})();
const prop=(k,glow=0)=>{const g=GEO[k]||=PROP[k](),m=lit(glow),o=new THREE.Mesh(g,m);o.castShadow=true;return o};
function thing(spec){const [s,c,k,r,l]=spec.split('|');if(s==='none')return EMPTY();if(PROP[s])return prop(s);if(s==='bubble'){const b=new THREE.Mesh(GEO[spec]||=new THREE.IcosahedronGeometry(+r,3),AQUA.bub);b.frustumCulled=false;return b}const g=GEO[spec]||=SHAPE[s](+r,+l),m=MAT[spec]||=+k?new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(+k)}):new THREE.MeshStandardMaterial({color:c,roughness:.4,metalness:.35,emissive:c,emissiveIntensity:.18});const o=new THREE.Mesh(g,m);o.frustumCulled=false;return o}
// ---- the words. E = {x,z,x2,z2,nx,nz,r,d,pts,foe}, v = the view of the hero the event belongs to
function place(o,E,v){const h=v?.actor?.root.position;let x=E.x,z=E.z,y;if(o.w==='h'&&h){x=h.x;z=h.z;y=h.y}else if(o.w==='q'){x=E.x2;z=E.z2}else if(o.w==='c'){const a=Math.atan2(E.nx||0,E.nz||0)+rr(-o.arc,o.arc),q=(o.R??1)*(E.r||1);return[x+Math.sin(a)*q,y??H(x,z),z+Math.cos(a)*q]}
  const e=o.w==='a'||o.w==='b'?o.w:o.e;if(e){const a=Math.random()*TAU,q=(e==='b'?1:Math.sqrt(Math.random()))*(o.R??1)*(E.r||1);x+=Math.cos(a)*q;z+=Math.sin(a)*q}
  if(o.fw){x+=(E.nx||0)*o.fw;z+=(E.nz||0)*o.fw}return[x,y??H(x,z),z]}
const size=(o,E,k=1)=>o.r??(o.R!=null?o.R*(E.r||1):k),span=(o,E,k)=>o.dur??(o.D?o.D*(E.d||1):k),tint=(o,E)=>E.foe&&o.cf||o.c;
/** Runs f over and over for a while; stops early when its hero falls or leaves. */
const loop=(dur,rate,f,v,E)=>{const life=v?.u?.lives||0;mover({m:EMPTY(),f:(o,dt)=>{if(v&&(v.u?.dead||(v.u?.lives||0)!==life||v.u?.held||E?.P?.done))return false;o.a=(o.a||0)+dt*rate;if(v&&!v.actor?.root.visible){o.a=0;return o.t<dur}while(o.a>1){o.a--;f()}return o.t<dur}})};
const OP={
 shock(o,E,v){const [x,,z]=place(o,E,v);decal({k:'shock',x,z,r:size(o,E),c:tint(o,E),dur:span(o,E,.45)})},
 crack(o,E,v){const [x,,z]=place(o,E,v);decal({k:'crack',x,z,r:size(o,E),c:o.c,dur:span(o,E,2)})},
 ring(o,E,v){const [x,,z]=place(o,E,v),q=decal({k:o.k,x,z,r:size(o,E),c:tint(o,E),dur:span(o,E,1),a:o.a,follow:o.F?v?.actor:null});if(E.P)mover({m:EMPTY(),f:m=>{if(E.P.done)q.dead=true;return!q.dead&&m.t<q.dur}})},
 lane(o,E){const m=E.len/2;decal({k:'line',x:E.x+E.nx*m,z:E.z+E.nz*m,r:size(o,E),r2:m,yaw:Math.atan2(E.nx,E.nz)+Math.PI,c:tint(o,E),dur:span(o,E,.5),a:o.a})},
 dust(o,E,v){const [x,y,z]=place(o,E,v),s=o.s||.9,q=o.v||3;emit({x,y:y+.15,z,n:o.n,r:size(o,E,.6),v:q,v0:q*.3,up:1.2,life:.8,s:s*.6,s1:s*1.9,t:2,c:o.c||'#b8a184',a:.55,add:.05,drag:3,spin:1})},
 sparks(o,E,v){const [x,y,z]=place(o,E,v),q=o.v||8;emit({x,y:y+(o.y??.6),z,n:o.n,t:1,st:1,s:.17,v:q,v0:q*.3,up:5,life:.4,c:o.c,c1:o.c1||o.c,glow:2.4,grav:9})},
 emit(o,E,v){const [x,y,z]=place(o,E,v),q={...o,x,y:y+(o.y||0),z};if(o.w==='c')q.r=0;else if(o.R!=null&&!o.e&&o.w!=='a'&&o.w!=='b')q.r=o.R*(E.r||1);else if(o.w==='a'||o.w==='b'||o.e)q.r=o.r||0;if(o.dirf!=null)q.dir=Math.atan2(E.nx||0,E.nz||0)+o.dirf;emit(q)},
 slash(o,E,v){const [X,Y,Z]=place(o,E,v),yaw=Math.atan2(E.nx||0,E.nz||0),n=o.n||1;for(let i=0;i<n;i++){const r=size(o,E)*(1+(o.Rn||0)*i),f=(o.dfw||0)*i;slash({x:X+(E.nx||0)*f,y:Y+(o.y||1),z:Z+(E.nz||0)*f,r,r0:o.r0??(o.r0k?r*o.r0k:undefined),ang:o.ang,c:o.c,c2:E.foe&&o.cf||o.c2,dur:o.dur,delay:(o.delay||0)*i,yaw:yaw+(o.ya||0)+(o.dya||0)*i+(o.rya?rr(-3.14,3.14)*o.rya:0),roll:(o.roll||0)+(o.droll||0)*i,tilt:o.rtilt?rr(-o.rtilt,o.rtilt):o.tilt||0,d:o.dd?(i%2?-1:1):o.d||(i%2?-1:1),follow:o.F?v?.actor:null})}},
 // two rows of teeth closing on each other
 bite(o,E,v){const [x,y,z]=place(o,E,v),yaw=Math.atan2(E.nx||0,E.nz||0);for(const s of[-1,1]){slash({x,y:y+1,z,r:o.r,r0:o.r*.5,ang:2.6,c:o.c,c2:o.c2,dur:o.dur,yaw,roll:s*1.1,tilt:s*.5,d:s});slash({x,y:y+1,z,r:o.r*.85,r0:o.r*.6,ang:2,c:'#ffffff',c2:o.c2,dur:o.dur*.8,yaw:yaw+s*.4,roll:s*.7,tilt:s*.8,d:-s})}},
 pillar(o,E,v){const [x,,z]=place(o,E,v);pillar({x,z,r:size(o,E),h:o.h,c:tint(o,E),dur:span(o,E,.8),follow:o.F?v?.actor:null})},
 // props around a point that grow, stand and sink again. up: how far they climb meanwhile, bob: how far they float up and down, spin: turning on the spot, g: glow,
 // roll: set upright, pitch: tipped towards the camera, yaw: where they look, from facing outwards (-1.57 = along their way when they circle)
 stand(o,E,v){let D=span(o,E,1);const [X,,Z]=place(o,E,v),n=o.n,sk=o.sink||.25,R=size(o,E),off=Math.random()*TAU;for(let i=0;i<n;i++){const j=o.jit||0,a=off+i/n*TAU+j*rr(-.4,.4),q=n===1?0:R*(1-j*Math.random()*.9),s=o.size*rr(.8,1.15),m=prop(o.p,o.g),w=rr(0,.12),life=v?.u?.lives||0;
   mover({m,f:o_=>{if(E.P?.done&&D>o_.t+sk)D=o_.t+sk;const t=o_.t-w,k=t<=0?0:t<.12?t/.12:Math.min(1,Math.max(0,(D-t)/sk)),b=a+(o.turn||0)*o_.t,p=o.F&&v?.actor?v.actor.root.position:null;if(o.F&&(v?.u?.dead||(v?.u?.lives||0)!==life))return false;const x=(p?p.x:X)+Math.cos(b)*q,z=(p?p.z:Z)+Math.sin(b)*q;m.visible=k>0&&(!p||v.actor.root.visible);m.position.set(x,(p?p.y:H(x,z))+(o.y||-.05)+(o.up||0)*Math.max(0,t)/D+(o.bob||0)*Math.sin(o_.t*2.4+i*1.9),z);m.rotation.set((o.pitch||0)+(o.lean||0)*Math.sin(b),(n===1&&o.yaw!=null?0:o.turn?Math.PI/2-b:a*3)+(o.yaw||0)+(o.spin||0)*o_.t,(o.roll||0)-(o.lean||0)*Math.cos(b));m.scale.set(s*Math.max(.01,k),s*Math.max(.01,k),s*Math.max(.01,k));return t<D}})}},
 // something falling out of the sky onto the point
 drop(o,E){const m=prop(o.p),y=H(E.x,E.z);m.scale.setScalar(o.size||1);mover({m,f:q=>{const k=Math.min(1,q.t/o.dur);m.position.set(E.x+(1-k)*1.2,y+(1-k)*o.h,E.z-(1-k)*.8);m.rotation.set(q.t*14,q.t*9,0);emit({x:m.position.x,y:m.position.y,z:m.position.z,s:.3,s1:.05,v:0,life:.18,c:o.c||'#c0ffe8',glow:1.4});return k<1}})},
 // lightning: a jagged row of glowing dots, along the event's points or down from the sky
 bolt(o,E){const L=o.w==='sky'?[[E.x+rr(-1,1),H(E.x,E.z)+9,E.z-1.5],[E.x,H(E.x,E.z)+.1,E.z]]:E.pts.map(p=>[p[0],H(p[0],p[1])+1.05,p[1]]);for(let s=1;s<L.length;s++){const A=L[s-1],B=L[s],d=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]),k=Math.max(3,Math.round(d/.75));let p=A;for(let i=1;i<=k;i++){const f=i/k,j=i===k?0:.32,q=[A[0]+(B[0]-A[0])*f+rr(-j,j),A[1]+(B[1]-A[1])*f+rr(-j,j),A[2]+(B[2]-A[2])*f+rr(-j,j)];for(let u=0;u<5;u++){const g=u/5;emit({x:p[0]+(q[0]-p[0])*g,y:p[1]+(q[1]-p[1])*g,z:p[2]+(q[2]-p[2])*g,s:.46*(o.s||1),s1:.14,v:0,life:.28,c:'#ffffff',c1:o.c,glow:2.6})}p=q}emit({x:B[0],y:B[1],z:B[2],s:1*(o.s||1),s1:.2,v:0,life:.15,c:o.c,glow:2})}},
 loop(o,E,v){loop(span(o,E,1),o.rate,()=>{for(const s of o.do)step(s,E,v)},v,E)},
 // a long cane planted part of the way: it leans with the hero that swings over it, then tips over
 vault(o,E,v){const r=v?.actor?.root;if(!r)return;const m=prop('cane'),D=span(o,E,.5),x=E.x+(E.x2-E.x)*.42,z=E.z+(E.z2-E.z)*.42,y=H(x,z),d=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);mover({m,f:q=>{const k=q.t/D;if(k<.8&&r.visible)d.set(r.position.x-x,r.position.y+1.5-y,r.position.z-z);else{d.x+=(E.nx||0)*.12;d.y-=.10;d.z+=(E.nz||0)*.12}const L=d.length()||1,s=k<.8?1:Math.max(.01,1-(k-.8)/.5);m.position.set(x,y-.05,z);m.quaternion.setFromUnitVectors(up,d.clone().divideScalar(L));m.scale.set(.8*s,L*1.12/2.3*s,.8*s);return k<1.3}})},
 hop(o,E,v){if(v?.actor)v.actor.hop={t:0,d:span(o,E,.4),h:o.h}},
 perch(o,E,v){if(v?.actor)v.actor.perch={h:o.h,end:span(o,E,1),t:0,P:E.P}},
 // The hero hangs from a kite until the time is over or the rules cut the string. Both strings run to the hand that is higher.
 kite(o,E,v){const A=v?.actor;if(!A)return;const u=v.u,D=span(o,E,3),off=()=>u&&'fly' in u&&!u.fly,m=prop('kite'),s=[0,1].map(()=>{const q=new THREE.Mesh(GEO.string||=new THREE.CylinderGeometry(.014,.014,1,4).translate(0,.5,0),MAT.string||=new THREE.MeshBasicMaterial({color:'#fff4dc'}));q.frustumCulled=false;return q}),g=new THREE.Group(),a=new THREE.Vector3(),b=new THREE.Vector3(),d=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);g.add(m,...s);A.perch={h:o.h,end:D,t:0,P:{get done(){return off()}}};
  let left=0;mover({m:g,f:(q,dt)=>{const free=off()||q.t>D||u?.dead;if(free)left+=dt;const r=A.root,in_=Math.min(1,q.t/.25);g.visible=r.visible||left>0;
   if(!free){const y=r.rotation.y,w=Math.sin(q.t*2.6);A.bones.handL?.getWorldPosition(a);A.bones.handR?.getWorldPosition(b);if(!A.bones.handL||b.y>a.y)a.copy(b);m.position.set(r.position.x-Math.sin(y)*.9+Math.cos(y)*w*.3,r.position.y+1.6+2.7*in_+Math.sin(q.t*3.7)*.12,r.position.z-Math.cos(y)*.9-Math.sin(y)*w*.3);m.rotation.set(.62,y,w*.16,'YXZ');m.scale.setScalar(.4+.6*in_)}else{m.position.y+=dt*5;m.rotation.z+=dt*3;m.scale.setScalar(Math.max(.01,1-left/.45))} // let go, it flies off
   s.forEach((l,i)=>{l.visible=!free;if(free)return;b.set(i?.42:-.42,-.05,.1).applyEuler(m.rotation).add(m.position);d.subVectors(b,a);const n=d.length()||1;l.position.copy(a);l.scale.set(1,n,1);l.quaternion.setFromUnitVectors(up,d.divideScalar(n))});return left<.45}})},
 pincer(o,E,v,ctx,V){if(E.T)pincer(v,E.T,V,v?.actor?.look||0)},
 jelly(o,E){jelly(o,E)},
 ducks(){}, // drawn by ducks.js from the state of the hero; only the lobby plays this word
 trunk(o,E,v,ctx,V){if(E.T)trunk(v,E.T,V,v?.actor?.look||0)},
 flash(o,E){flash(E.x,2,E.z,o.c,o.i,o.d||.35,11)},
 shake(o,E,v,ctx){ctx?.shake(o.k,E.x,E.z)}};
function step(s,E,v,ctx,V){const [k,o]=s;if(o.wait){let done=false;mover({m:EMPTY(),f:q=>{if(E.cut&&E.P.done)return false;if(q.t<o.wait)return true;if(!done){done=true;OP[k](o,E,v,ctx)}return false}})}else OP[k](o,E,v,ctx,V)}
/** Plays a recipe by name. */
export function show(name,E,v,ctx,V){const R=FXR[name];if(R)for(const s of R)step(s,E,v,ctx,V)}
/** Hooks the third roster into the tables of the match. */
export function initSkillFX3(){extendFX(({G,PM,TR,STEP,EV,END,MAKE})=>{AQUA=G.m;
  for(const [k,P] of Object.entries(FXP)){PM[k]=null;MAKE[k]=()=>thing(P.m);STEP[k]=P.step;if(P.end)END[k]=P.end;TR[k]=(o,m)=>{if(P.turn){m.rotation.x+=P.turn[0]*P.step;m.rotation.y+=P.turn[1]*P.step;m.rotation.z+=P.turn[2]*P.step}for(const [,q] of P.do)emit({...o,...q,x:o.x,y:o.y+(q.y||0),z:o.z})}}
  EV.fx=(e,v,p,ctx,V)=>show(e.k,{...e,foe:v?.u&&v.u.team!==ctx.team},v,ctx,V)});
 const Z={};for(const k in FXZ)Z[k]=(z,ctx)=>{const E={x:z.x,z:z.z,nx:z.nx,nz:z.nz,r:z.r,d:z.dur,foe:z.u?.team!==ctx.team,P:z.one?z:null};for(const s of FXZ[k])step(s,E,null,ctx)};extendZones(Z);
 for(const k in FXA){const [c,c2,r,a,n]=FXA[k];SWING[k]=[c,c2,r,a,n]}Object.assign(HITC,FXH)}
