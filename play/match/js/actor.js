import * as THREE from 'three';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { clone as skClone } from '../vendor/SkeletonUtils.js';
import { furMesh, rimPatch } from './fur.js';
import { dye } from './skins.js';
const loader = new GLTFLoader().register(p=>{p.textureLoader=new THREE.TextureLoader(p.options.manager);return{name:'img-textures'}}), cache = {};
// lighter index lists (same vertices) made by lod.mjs
let lodP;const lodData=()=>lodP||=Promise.all([fetch('assets/lod.json').then(r=>r.json()),fetch('assets/lod.bin').then(r=>r.arrayBuffer())]).catch(()=>[{},null]);
/** For a page that only ever shows one hero close by: spares it the 18 MB of lighter meshes. */
export const noLod=()=>{lodP=Promise.resolve([{},null])};
const withLod=async n=>{const [g,[J,B]]=await Promise.all([loader.loadAsync(`assets/${n}.glb`),lodData()]);const L=J[n];if(L)g.scene.traverse(o=>{if(!o.isMesh)return;const a=g.parser.associations.get(o),e=a&&L[a.meshes+'_'+(a.primitives||0)];if(!e||e.v!==o.geometry.attributes.position.count)return;
  o.geometry.userData.lod=e.L.map(([at,c,sz])=>{const q=new THREE.BufferGeometry();q.setIndex(new THREE.BufferAttribute(sz===2?new Uint16Array(B,at,c):new Uint32Array(B,at,c),1));for(const k in o.geometry.attributes)q.setAttribute(k,o.geometry.attributes[k]);q.boundingSphere=o.geometry.boundingSphere;q.boundingBox=o.geometry.boundingBox;return q})});return g};
export const loadGLB = async n => cache[n] ||= withLod(n);
const SPR = { // spring chains: stiffness, damping, gravity droop, max angle
  ear:[90,9,.0,.5], tail:[42,6,.0,.6], scarf:[26,4.2,.25,.9], coat:[44,6,.12,.7], strap:[40,5,.2,.8], lop:[34,5,.18,.8] };
const v1=new THREE.Vector3(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),e1=new THREE.Euler();
/** Cloning gives every part of a body (fur, eyes, cloth) a skeleton of its own with the very same bones. With one for all, the bones are computed and sent to the GPU once per picture instead of three to five times. */
function oneSkeleton(model){ const have=[]; model.traverse(o=>{ if(!o.isSkinnedMesh) return; const s=o.skeleton, same=have.find(h=>h.bones.length===s.bones.length&&h.bones.every((b,i)=>b===s.bones[i])&&h.boneInverses.every((m,i)=>m.equals(s.boneInverses[i]))); if(same) o.skeleton=same; else have.push(s); }); }
export class Actor {
  constructor(gltf, { shells=16, len=.085, density=120, headScale=1.12, scale=1, lod=0, skin=null }={}) {
    this.root = new THREE.Group(); this.model = skClone(gltf.scene); oneSkeleton(this.model); this.root.add(this.model); this.model.scale.setScalar(scale);
    this.flash={value:new THREE.Vector4(1,1,1,0)}; this.furs=[]; this.lods=[]; this.mats=[]; this.bones={}; const add=[];
    this.model.traverse(o=>{ if(o.isBone) this.bones[o.name]=o; if(!o.isMesh) return; if(o.geometry.userData.lod) this.lods.push({o,full:o.geometry}); o.frustumCulled=false; o.castShadow=false; o.layers.enable(1); o.receiveShadow=true;
      const n=o.material.name; o.material=o.material.clone(); this.mats.push(o.material);
      if(skin&&n!=='eye'&&o.material.map) o.material.map=dye(o.material.map,skin);
      if(n==='eye'){ o.material.roughness=.08; o.material.envMapIntensity=1.4; o.material.emissive=new THREE.Color(1,1,1); o.material.emissiveMap=o.material.map; o.material.emissiveIntensity=.22; o.layers.disable(1); }
      else if(n==='glow'){ o.material.emissive=new THREE.Color(1,1,1); o.material.emissiveMap=o.material.map; o.material.emissiveIntensity=1.5; this.glow=o.material; }
      else rimPatch(o.material,.7,{uFlash:this.flash});
      if(n==='fur'&&shells>0) add.push([o,furMesh(o,{shells,len,density,flash:this.flash})]); });
    for(const [o,f] of add){ o.parent.add(f); f.userData.of=o; this.furs.push(f); const e=this.lods.find(e=>e.o===o); if(e) e.fur=f; }
    this.setLod(lod);
    if(this.bones.head) this.bones.head.scale.setScalar(headScale);
    this.mixer = new THREE.AnimationMixer(this.model); this.clips={}; for(const c of gltf.animations) this.clips[c.name]=this.mixer.clipAction(c);
    this.springs=[]; for(const n in this.bones){ const k=Object.keys(SPR).find(k=>n.startsWith(k)); if(k) this.springs.push({b:this.bones[n],p:SPR[k],x:0,z:0,vx:0,vz:0,rest:this.bones[n].quaternion.clone(),last:new THREE.Vector3(),vel:new THREE.Vector3(),k,ph:n.charCodeAt(n.length-1)*.9+(n.includes('R')?1:0)}); }
    this.blink=1+Math.random()*3; this.t=Math.random()*9; this.lastP=new THREE.Vector3(); this.velS=new THREE.Vector3(); this.first=true;
  }
  // Close-ups need the full mesh, distant views do not. Only the index list changes, vertices stay shared, so switching costs no memory.
  setLod(l){ if(this.lod===l) return; this.lod=l; for(const {o,full,fur} of this.lods){ o.geometry=l?full.userData.lod[l-1]:full; if(fur) fur.geometry.setIndex((o.geometry.userData.hair||o.geometry).index); } }
  setShells(n){ for(const f of this.furs){ f.geometry.instanceCount=n; f.material.userData.u.uShells.value=n; f.visible=n>0; } }
  play(name,{fade=.14,loop=true,speed=1,restart=false}={}){ const a=this.clips[name]; if(!a) return; if(this.cur===a&&!restart){a.timeScale=speed;return a;}
    a.reset(); a.setLoop(loop?THREE.LoopRepeat:THREE.LoopOnce); a.clampWhenFinished=!loop; a.timeScale=speed; a.enabled=true; a.setEffectiveWeight(1);
    if(this.cur&&this.cur!==a) a.crossFadeFrom(this.cur,fade,false); a.play(); this.cur=a; this.curName=name; return a; }
  /** Lays a stance over the clips. The clips get their own turns back first: the mixer only writes bones whose value changed. */
  hold(dt,mix){ const h=this.stance; if(!h) return mix(); for(const [b,q] of h.was) b.quaternion.copy(q); mix(); h.k=THREE.MathUtils.clamp(h.k+(h.on?dt/.12:-dt/.16),0,1);
    h.was.length=0; const k=h.k*h.k*(3-2*h.k); for(const n in h.pose){ const b=this.bones[n]; if(b){ h.was.push([b,b.quaternion.clone()]); b.quaternion.slerp(q1.fromArray(h.pose[n]),k); } } if(!h.on&&!h.k){ for(const [b,q] of h.was) b.quaternion.copy(q); this.stance=null; } }
  update(dt){ dt=Math.min(dt,.05); this.t+=dt; this.hold(dt,()=>this.mixer.update(dt)); this.model.updateMatrixWorld(true);
    // secondary motion
    const inv=q1; this.root.getWorldQuaternion(inv).invert(); this.root.getWorldPosition(v1); if(this.first){this.lastP.copy(v1);}
    const vx=v1.clone().sub(this.lastP).divideScalar(Math.max(dt,1e-3)); this.lastP.copy(v1); if(vx.length()>40)vx.set(0,0,0); this.velS.lerp(vx,1-Math.exp(-dt*10)); const lv=this.velS.clone().applyQuaternion(inv);
    for(const s of this.springs){ const w=s.b.getWorldPosition(v1); if(this.first) s.last.copy(w); const vw=w.clone().sub(s.last).divideScalar(Math.max(dt,1e-3)); s.last.copy(w); if(vw.length()>40)vw.set(0,0,0);
      const acc=vw.clone().sub(s.vel).applyQuaternion(inv).clampLength(0,14); s.vel.lerp(vw,.5); const [k,d,g,mx]=s.p, back=s.k==='ear'?.06:.11;
      const tx=lv.z*back*-1*(s.k==='ear'?-1:-1)+Math.sin(this.t*1.9+s.ph)*.05, tz=lv.x*.05+Math.sin(this.t*1.3+s.ph*2)*.05;
      s.vx+=(-k*(s.x-tx)-d*s.vx+acc.z*3+acc.y*2.)*dt; s.vz+=(-k*(s.z-tz)-d*s.vz-acc.x*3)*dt; s.x=THREE.MathUtils.clamp(s.x+s.vx*dt,-mx,mx); s.z=THREE.MathUtils.clamp(s.z+s.vz*dt,-mx,mx);
      if(!this.animated?.has(s.b.name)) s.b.quaternion.copy(s.rest); s.b.quaternion.multiply(q2.setFromEuler(e1.set(s.x,0,s.z))); }
    this.first=false;
    this.blink-=dt; const L=this.bones.lidL,R=this.bones.lidR; if(L){ let c=this.closed||0; if(this.blink<.13) c=Math.max(c,Math.sin(Math.max(0,this.blink)/.13*Math.PI)); if(this.blink<0)this.blink=1.6+Math.random()*4; L.quaternion.setFromEuler(e1.set(c*1.25,0,0)); R.quaternion.copy(L.quaternion); }
    for(const f of this.furs) f.material.userData.u.uForce.value.set(-lv.x*.07,0,-lv.z*.07).clampLength(0,.7);
    const fl=this.flash.value; fl.w=Math.max(0,fl.w-dt*5); }
}
