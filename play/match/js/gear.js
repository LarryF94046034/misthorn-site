// Accessories on heroes in a match. Appearance only: nothing here touches the simulation, so a model that arrives late or not at all changes nothing for anybody.
// assets/gear.json is written by tools/gear_fit.py: `kinds` = for each kind its accessories [id, spot] in the order of a card's numbers (no spot = tailored, see wear.js), the rest = where things sit on each hero.
// Weapons and effects stay in the hall: they are not even in that list. The same sums as godot/town/gear.gd, except for FLUFF.
import * as THREE from 'three';
import { clone } from '../vendor/SkeletonUtils.js';
import { loadGLB } from './actor.js';
import { rimPatch } from './fur.js';
import { wear } from './wear.js';
const SPOT={brow:[['brow','head']],crown:[['crown','head']],temple:[['temple','head']],breast:[['breast','chest']],back:[['back','chest']],waist:[['waist','hips']],hip:[['hip','hips']],
  hand:[['hand','handL']],wrist:[['wrist','foreR']],wrists:[['wrist','foreL'],['wrist','foreR']],ankle:[['ankle','shinL']],ankles:[['ankle','shinL'],['ankle','shinR']]};
const BROW=[.36,.33],WAIST=[.24,.22],WRIST=.080,ANKLE=.085,FLUFF=1.1/* the fur is longer in a match, and the camera sees the back of the head */,rad=Math.PI/180;
let fitP;const fitData=()=>fitP||=fetch('assets/gear.json').then(r=>r.json()).catch(()=>null);
import { decode } from './outfit.js';
export { decode };
function where(rest,fit,at,bone){const v=fit[at],m=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();let k=fit.size;
  if(at==='brow'||at==='crown'||at==='waist'){const r=at==='waist'?WAIST:BROW,f=at==='waist'?1:FLUFF;return m.compose(p.set(0,v[0],v[1]),q.setFromAxisAngle(s.set(1,0,0),v[4]*rad),new THREE.Vector3(v[2]*f/r[0],k,v[3]*f/r[1]))}
  if(at==='wrist'||at==='ankle'){const a=new THREE.Vector3().setFromMatrixPosition(rest(bone)),b=new THREE.Vector3().setFromMatrixPosition(rest((at==='wrist'?'hand':'foot')+bone.slice(-1))),r=v[1]/(at==='wrist'?WRIST:ANKLE);
    q.setFromUnitVectors(new THREE.Vector3(0,1,0),a.clone().sub(b).normalize());if(bone.endsWith('R'))q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI));return m.compose(a.lerp(b,v[0]),q,s.set(r,Math.max(k,r*.8),r))}
  if(at==='back')k=Math.max(k,fit.shoulder/.30);return m.compose(p.set(v[0],v[1],v[2]),q.setFromAxisAngle(s.set(0,1,0),v[3]*rad),new THREE.Vector3(k,k,k))}
/** Puts the accessories of `mask` on an actor as soon as their models are there. */
export async function dress(actor,hero,card){
  if(!card)return;const D=await fitData();if(!D||!D[hero])return;const on=decode(D.kinds,card);
  try{await wear(actor,hero,await loadGLB(hero),on.filter(a=>!a[1]).map(a=>a[0]))}catch(e){console.warn('clothes',e.message)}
  let sk;actor.model.traverse(o=>{if(o.isSkinnedMesh)sk||=o.skeleton});const rest=n=>sk.boneInverses[sk.bones.findIndex(b=>b.name===n)].clone().invert();
  await Promise.all(on.filter(a=>a[1]).map(async([id,spot])=>{let g;try{g=await loadGLB('acc_'+id)}catch{return}
    for(const [at,bone] of SPOT[spot]){const o=clone(g.scene),b=actor.bones[bone];if(!b)continue;
      o.traverse(x=>{if(!x.isMesh)return;const n=x.material.name;x.material=x.material.clone();actor.mats.push(x.material);x.frustumCulled=false;x.castShadow=false;x.receiveShadow=true;x.layers.enable(1);
        if(n==='glow'){x.material.emissive=new THREE.Color(1,1,1);x.material.emissiveMap=x.material.map;x.material.emissiveIntensity=1.5}else rimPatch(x.material,.7,{uFlash:actor.flash})});
      const hold=new THREE.Group();hold.name='gear';hold.matrixAutoUpdate=false;hold.matrix.copy(rest(bone).invert().multiply(where(rest,D[hero],at,bone)));hold.add(o);b.add(hold)}}))}
