// Clothes tailored to each hero (blender/wear.py). Appearance only. Every pattern has the same vertices, texture and weights for everybody; <hero>.bin holds the positions for one hero,
// then two bytes per vertex of the hero's own model that says which clothes cover it, and where a hat sits. All pieces somebody wears become one mesh = one draw;
// pieces from different atlas pages need one mesh per page. A page is only loaded when it is needed. Same files and sums as godot/town/wear.gd.
import * as THREE from 'three';
import { rimPatch } from './fur.js';
const DIR='assets/wear/',BIT={hat:1,eye:2,neck:4,cloth:8,pants:16,shoes:32,pads:256},bin=f=>fetch(DIR+f).then(r=>{if(!r.ok)throw Error(f);return r.arrayBuffer()});
let baseP;const base=()=>baseP||=Promise.all([fetch(DIR+'wear.json').then(r=>r.json()),bin('base.bin')]);
const pages={},page=n=>pages[n]||=new THREE.TextureLoader().loadAsync(DIR+(n?'wear_'+(n+1)+'.webp':'wear.webp')).then(t=>{t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.anisotropy=4;return t});
const TUCK=.72,PRESS=.28; // hidden corners end up this far out inside the hat, 1 = its rim; what lies right under a brim is pressed down by this much
const cuts={},cut=h=>cuts[h]||=bin(h+'.bin'),bare=new Map();
const HATS=1|512;
/** The same shape without the triangles that lie under clothes, so that nothing pokes through and hidden fur costs nothing. Shared by everybody with the same hero and the same kinds of clothes.
 *  Along the edge of a hat the triangles stay and their hidden corners move inside the crown: ears, manes and fringes then run into the hat instead of ending in spikes (the light meshes have large triangles).
 *  Covered vertices have no hair, so the coat gets shorter towards any seam instead of standing up through it. */
function strip(geo,codes,at,bits,[hz,hy,hx,hd]){const key=geo.uuid+bits;let g=bare.get(key);if(g)return g;
  const hat=bits&HATS,fur=bits|(bits&1)<<7|(bits&512)<<1,own={},A=geo.attributes,n=A.position.count;
  if(A._comb){const c=own._comb=A._comb.clone();for(let i=0;i<n;i++)if(codes[at+i]&fur)c.setXYZ(i,0,0,0)}
  if(hat){const p=own.position=A.position.clone();for(let i=0;i<n;i++)if(codes[at+i]&hat){const x=p.getX(i),y=p.getY(i)-hz,z=p.getZ(i)+hy,k=TUCK/Math.max(TUCK,Math.hypot(x/hx,y/hx,z/hd));p.setXYZ(i,x*k,hz+y*k,z*k-hy)}else if(bits&1&&codes[at+i]&128)p.setY(i,Math.min(p.getY(i),hz-hx*PRESS))}
  const one=(q,bits)=>{const I=q.index.array,out=new I.constructor(I.length);let n=0;for(let i=0;i<I.length;i+=3){let c=0,h=0;for(let k=0;k<3;k++){const v=codes[at+I[i+k]];if(v&bits)c++;if(v&hat)h++}if(c<2||h&&h<3&&c===h){out[n++]=I[i];out[n++]=I[i+1];out[n++]=I[i+2]}}
    const r=new THREE.BufferGeometry();for(const k in q.attributes)r.setAttribute(k,own[k]||q.attributes[k]);r.setIndex(new THREE.BufferAttribute(out.slice(0,n),1));r.boundingBox=q.boundingBox;r.boundingSphere=q.boundingSphere;return r};
  // under a hat the coat (`hair`) loses a little more than the skin: strands growing just below the brim would come through it
  const both=q=>{const r=one(q,bits);if(bits&513)r.userData.hair=one(q,fur);return r};g=both(geo);if(geo.userData.lod)g.userData.lod=geo.userData.lod.map(both);bare.set(key,g);return g}
/** In the seat of a vehicle some faces of a costume are not drawn: a tail would stick through the seat, and what lies below the belt is hidden anyway. They come last in the mesh, so it only takes a shorter range. */
export function saddle(actor,on){actor.seated=on;for(const g of actor.costume||[])g.setDrawRange(0,on?g.userData.calm:Infinity)}
/** Puts the tailored pieces among `ids` on an actor. Returns the ids that are not tailored. */
export async function wear(actor,hero,gltf,ids){
  const [T,B]=await base(),mine=ids.filter(i=>T.items[i]);if(!mine.length)return ids;const used=[...new Set(mine.map(i=>T.items[i].page||0))].sort((a,b)=>a-b),[F,...maps]=await Promise.all([cut(hero),...used.map(page)]),bodies=[];actor.model.traverse(o=>{if(o.isSkinnedMesh&&o.name!=='furshell'&&o.material.name!=='eye')bodies.push(o)});
  // ---- what lies underneath: the codes follow the parts of the model in the order of the file; eyes are never covered and have none
  let bits=0;for(const i of mine)bits|=BIT[T.items[i].kind]|(T.items[i].hide||0);const tail=F.byteLength-8,codes=new Uint16Array(F.slice(T.verts*9,tail)),head=[...new Int16Array(F.slice(tail))].map(v=>v/T.scale),order=[];gltf.scene.traverse(o=>{if(o.isSkinnedMesh&&o.material.name!=='eye')order.push(o)});
  const at=new Map(),rank=o=>{const a=gltf.parser.associations.get(o);return a.meshes*1000+(a.primitives||0)};let n=0;for(const o of [...order].sort((a,b)=>rank(a)-rank(b))){at.set(o.geometry,n);n+=o.geometry.attributes.position.count}
  if(n!==codes.length)return ids.filter(i=>!T.items[i]); // clothes made for another version of the model
  const lod=actor.lod;for(const o of bodies){const e=actor.lods.find(e=>e.o===o),full=e?e.full:o.geometry,g=strip(full,codes,at.get(full),bits,head);if(e)e.full=g;o.geometry=g;const f=actor.furs.find(f=>f.userData.of===o);if(f){for(const k of['position','_comb'])f.geometry.setAttribute(k,g.attributes[k]);f.geometry.setIndex((g.userData.hair||g).index)}}
  actor.lod=null;actor.setLod(lod);
  // ---- the clothes
  const own=bodies[0],bone=T.bones.map(b=>own.skeleton.bones.findIndex(x=>x.name===b)),high=mine.some(i=>T.items[i].high)/* trousers end inside high boots */,worn=k=>mine.some(i=>T.items[i].kind===k),shirt=worn('cloth')/* belts and watches would stick out of a coat */,pads=worn('pads')/* and capes out of shoulder pads */,from=t=>(t.kind==='cloth'?pads:shirt)&&t.trim||0,to=t=>t.f[1]-(high&&t.low||0),P=new Uint8Array(F),U=new Uint16Array(B,0,T.verts*2),W=new Uint8Array(B,T.verts*4,T.verts*8),I=new Uint16Array(B,T.verts*12);
  used.forEach((p,j)=>{const L=mine.map(i=>T.items[i]).filter(t=>(t.page||0)===p),V=L.reduce((s,t)=>s+t.v[1],0);
  const pos=new Float32Array(V*3),nrm=new Int8Array(V*3),uv=new Uint16Array(V*2),si=new Uint8Array(V*4),sw=new Uint8Array(V*4),idx=new Uint16Array(L.reduce((s,t)=>s+to(t)-from(t),0));let v=0,q=0;const late=[];
  for(const t of L){const [a,c]=t.v;/* steps from one vertex to the next, sorted by byte */for(let k=0;k<3;k++)for(let i=0,x=0,y=0,o=a*9+k*2*c,m=a*9+(6+k)*c;i<c;i++){x+=(P[o+i]|P[o+c+i]<<8)<<16>>16;y+=P[m+i]<<24>>24;pos[(v+i)*3+k]=x/T.scale;nrm[(v+i)*3+k]=y*2}
    for(let i=0;i<c;i++){for(let k=0;k<4;k++){si[(v+i)*4+k]=bone[W[(a+i)*8+k]];sw[(v+i)*4+k]=W[(a+i)*8+4+k]}}
    uv.set(U.subarray(a*2,(a+c)*2),v*2);const cut=t.trim||0,put=(a,b)=>{for(let i=a;i<b;i++)idx[q++]=v+I[t.f[0]+i]};put(from(t),cut);put(cut+(t.calm||0),to(t));if(t.calm)late.push([v,t.f[0]+cut,t.calm]);v+=c}
  const calm=q;for(const [v,a,n] of late)for(let i=0;i<n;i++)idx[q++]=v+I[a+i];
  const g=new THREE.BufferGeometry(),A=(k,a,s,z)=>g.setAttribute(k,new THREE.BufferAttribute(a,s,z));A('position',pos,3);A('normal',nrm,3,true);A('uv',uv,2,true);A('skinIndex',si,4);A('skinWeight',sw,4,true);g.setIndex(new THREE.BufferAttribute(idx,1));g.userData.calm=calm;(actor.costume||=[]).push(g);
  const m=new THREE.SkinnedMesh(g,rimPatch(new THREE.MeshStandardMaterial({map:maps[j],roughness:.82,metalness:0,name:'cloth'}),.7,{uFlash:actor.flash}));m.name='outfit';m.position.copy(own.position);m.quaternion.copy(own.quaternion);m.scale.copy(own.scale);m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;m.layers.enable(1);
  own.parent.add(m);m.bind(own.skeleton,own.bindMatrix);actor.mats.push(m.material)});if(actor.seated)saddle(actor,true);return ids.filter(i=>!T.items[i])}
