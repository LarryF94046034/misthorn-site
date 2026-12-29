// The long trunk of the elephant's first skill (blender/trunk.py): it rolls out after the throw, winds around whoever it catches and draws them in.
// Pictures only. The simulation decides the hit and the pull; `T` is the note its skill passes along: T.q the throw, T.hit the one caught, T.end the throw is over.
import * as THREE from 'three';
import { Actor, loadGLB } from './actor.js';
import { mover } from './vfx.js';
import { skinOf } from './skins.js';
import { W } from './world.js';
let model;const idle={},TINY=.01,WIND=.24,GRIP=.10,HOLD=.42,BACK=.24,A=new THREE.Vector3(),B=new THREE.Vector3();
/** Fetched together with the elephant, nobody else needs it. */
export const loadTrunk=()=>loadGLB('elephant_trunk').then(g=>{model=g});
const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
function take(skin){const o=(idle[skin]||=[]).pop();if(o)return o;const a=new Actor(model,{shells:0,headScale:1,skin:skinOf('elephant',skin)}),m={a,skin,reach:a.clips.reach,coil:a.clips.coil};
  // the clips are read by distance, not by time: they stand still and are moved by hand
  for(const c of[m.reach,m.coil]){c.play();c.timeScale=0}a.root.rotation.order='YXZ';return m}
/** One metre of reach is one second of a clip; k is how tightly the end is wound around somebody. */
function pose(m,d,k){d=Math.min(9.9,Math.max(0,d));m.reach.time=m.coil.time=d;m.reach.setEffectiveWeight(1-k);m.coil.setEffectiveWeight(k);m.a.mixer.update(0)}
/** v = the view of the elephant, T = the note of the skill, V = finds the view of a unit. */
export function trunk(v,T,V,skin=0){const own=v?.actor?.bones.strap1;if(!model||!own||v.trunk)return;v.trunk=true;
  const m=take(skin),u=v.u,life=u.lives||0;let d=0,k=0,back=-1,far=0,yaw=Math.atan2(T.nx,T.nz),held=0;
  const over=()=>{own.scale.setScalar(1);v.trunk=false;idle[m.skin].push(m);return false};
  mover({m:m.a.root,f:(o,dt)=>{if(u.dead||u.held||(u.lives||0)!==life||o.t>3)return over();
    // stunned before the throw: roll up again
    if(back<0&&!T.q&&(u.stun>0&&o.t>.05||o.t>WIND+.25))back=0;
    own.scale.setScalar(TINY);own.getWorldPosition(A);let tx=A.x+T.nx,tz=A.z+T.nz,ty=A.y,hit=T.hit&&V(T.hit.id);if(T.hit&&(T.hit.dead||!hit?.actor))hit=null;
    if(back>=0){back+=dt;d=far*(1-ease(back/BACK));k=Math.max(0,k-dt*9)}
    else if(!T.q)d=.45*ease(o.t/WIND);
    else if(T.hit){held+=dt;if(!hit||held>GRIP+HOLD)back=0;else{const p=hit.actor.root.position,c=hit.actor.bones.spine;if(c)c.getWorldPosition(B);else B.set(p.x,p.y+.6,p.z);tx=B.x;ty=B.y+.12;tz=B.z;k=ease(held/GRIP);d=Math.hypot(tx-A.x,tz-A.z)}far=d}
    else{tx=T.q.x;tz=T.q.z;ty=W.height(tx,tz)+1.05;d=Math.max(d,(tx-A.x)*T.nx+(tz-A.z)*T.nz);far=d;if(T.end)back=0}
    if(back>=BACK)return over();
    if(hit||T.q&&back<0){const q=Math.atan2(tx-A.x,tz-A.z);yaw+=Math.atan2(Math.sin(q-yaw),Math.cos(q-yaw))*Math.min(1,dt*30);m.pitch=-Math.atan2(ty-A.y,Math.max(.8,d))}
    const r=m.a.root;r.visible=v.actor.root.visible;r.position.copy(A);r.rotation.set(m.pitch||0,yaw,0);r.scale.setScalar(back>=0?1-.55*ease(back/BACK):.55+.45*ease(o.t/.12));pose(m,d,k);return true}})}
