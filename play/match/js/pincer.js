// The giant pincer of the crab's first skill (blender/pincer.py): shoots out on a chain of shell segments, snaps shut, and stays around whoever it has caught.
// Pictures only. `T` is the note its skill passes along: T.shut the snap, T.hit the one caught, T.G the grip as the rules see it (grip.js).
import * as THREE from 'three';
import { Actor, loadGLB } from './actor.js';
import { mover } from './vfx.js';
import { skinOf } from './skins.js';
import { W } from './world.js';
let model;const idle={},TINY=.01,OUT=.2,SNAP=.07,STAY=.16,BACK=.22,WIDE=.62,LINKS=6,A=new THREE.Vector3();
/** Fetched together with the crab, nobody else needs it. */
export const loadPincer=()=>loadGLB('crab_pincer').then(g=>{model=g});
const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
function take(skin){const o=(idle[skin]||=[]).pop();if(o)return o;const a=new Actor(model,{shells:0,headScale:1,skin:skinOf('crab',skin)});a.root.rotation.order='YXZ';return{a,skin}}
/** d: how far the middle of the jaws is from the shoulder · open: 1 wide, 0 shut. The bones hang directly on the root, so a pose is a handful of numbers. */
function pose(m,d,open){const B=m.a.bones,wrist=Math.max(.05,d-1.02);B.palm.position.set(0,0,wrist);B.jawL.position.set(.20,0,wrist+.34);B.jawR.position.set(-.20,0,wrist+.34);B.jawL.rotation.set(0,WIDE*open,0);B.jawR.rotation.set(0,-WIDE*open,0);
  for(let i=0;i<LINKS;i++){const f=(i+.5)/LINKS;B['link'+i].position.set(0,-.10*Math.sin(f*Math.PI)*Math.min(1,wrist),wrist*f);B['link'+i].scale.set(1,1,Math.max(.3,Math.min(1.25,wrist/LINKS/.42)))}}
/** v = the view of the crab, T = the note of the skill, V = finds the view of a unit. */
export function pincer(v,T,V,skin=0){const own=v?.actor?.bones.prop2;if(!model||!own||v.pincer)return;v.pincer=true;
  const m=take(skin),u=v.u,life=u.lives||0;let far=0,back=-1,shut=0,yaw=Math.atan2(T.nx,T.nz),pitch=0,open=.35,rest=0;
  const over=()=>{own.scale.setScalar(1);v.pincer=false;idle[m.skin].push(m);return false};
  mover({m:m.a.root,f:(o,dt)=>{if(u.dead||u.held||(u.lives||0)!==life||o.t>4)return over();
    if(back<0&&!T.shut&&(u.stun>0&&o.t>.05||o.t>OUT+.2))back=0; // stunned before the snap
    own.scale.setScalar(TINY);own.getWorldPosition(A);
    const hit=T.hit&&!T.hit.dead&&T.G&&u.grip===T.G?V(T.hit.id):null;let d,want=Math.atan2(T.nx,T.nz),ty=A.y-.12;
    if(T.shut)shut+=dt;
    if(back>=0){back+=dt;d=far*(1-ease(back/BACK));open=Math.max(.15,open)}
    else if(!T.shut){d=(T.len-.2)*ease(o.t/OUT);open=Math.min(1,.35+o.t/OUT*.9);far=d}
    else if(hit?.actor){const p=hit.actor.root.position,c=hit.actor.bones.spine;d=Math.hypot(p.x-A.x,p.z-A.z);want=Math.atan2(p.x-A.x,p.z-A.z);ty=c?c.getWorldPosition(B_).y:p.y+.8;
      open=(1-ease(shut/SNAP))*.9+.16+.05*Math.sin(o.t*21);far=d;rest=shut} // it closes on a body, not on itself, and the body struggles
    else{d=far;open=1-ease(shut/SNAP);if(shut>rest+STAY)back=0}
    if(back>=BACK)return over();
    yaw+=Math.atan2(Math.sin(want-yaw),Math.cos(want-yaw))*Math.min(1,dt*(T.shut?26:60));const q=-Math.atan2(ty-A.y,Math.max(.8,d));pitch+=(q-pitch)*Math.min(1,dt*20);
    const r=m.a.root;r.visible=v.actor.root.visible;r.position.copy(A);r.rotation.set(pitch,yaw,0);r.scale.setScalar(back>=0?1-.6*ease(back/BACK):.45+.55*ease(o.t/.14));pose(m,d/Math.max(.3,r.scale.x),open);return true}})}
const B_=new THREE.Vector3();
