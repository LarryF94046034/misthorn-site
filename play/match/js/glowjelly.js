// The glowing jellyfish that drift around (blender/glowjelly.py). Pictures only: E.P is the zone as the rules see it (kits6.js), which may end early or move.
// One skinned mesh each, pooled, and never more than three per hero.
import { Actor, loadGLB } from './actor.js';
import { mover, decal } from './vfx.js';
import { W } from './world.js';
let model;const idle=[],IN=.4,OUT=.4;
/** Fetched together with the hero, nobody else needs it. */
export const loadJelly=()=>loadGLB('glow_jelly').then(g=>{model=g});
const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
/** o.size, o.h = how high it hovers. E is shared with the sparks of the same zone, so they come along. */
export function jelly(o,E){const z=E.P;if(!model||!z)return;const a=idle.pop()||new Actor(model,{shells:0,headScale:1}),r=a.root,B=a.bones,s0=Math.random()*6,yaw=Math.atan2(E.nx||0,E.nz||0);let out=0,x=E.x,h=E.z,lean=0;
  const ring=decal({k:'circle',x,z:h,r:E.r,c:E.foe?'#ff6a9a':'#a8c8ff',dur:E.d,a:.34,follow:a});
  mover({m:r,f:(q,dt)=>{const t=q.t;if(z.done||t>E.d-OUT)out+=dt;if(out>=OUT){ring.dead=true;idle.push(a);return false}
    // the rules move it ten times a second, the picture glides after it; when she trades places with it, it goes out where she stood
    const f=Math.min(1,dt*9),px=x;if(z.done){x=z.x;h=z.z}else{x+=(z.x-x)*f;h+=(z.z-h)*f}E.x=x;E.z=h;lean+=((dt>0&&Math.abs(x-px)+Math.abs(z.x-x)>.002?.20:0)-lean)*Math.min(1,dt*3);
    const beat=Math.sin(t*3.4+s0),k=ease(t/IN)*(1-ease(out/OUT))*o.size;
    r.position.set(x,W.height(x,h)+o.h+Math.sin(t*1.7+s0)*.14,h);r.rotation.set(lean,yaw,0);r.scale.set(k*(1+beat*.06),k*(1-beat*.07),k*(1+beat*.06));
    if(B.mid){B.mid.rotation.x=lean*.9+Math.sin(t*2.3+s0)*.13;B.mid.rotation.z=Math.sin(t*1.9+s0*2)*.12;B.tip.rotation.x=lean*.8+Math.sin(t*2.3+s0-1.1)*.22;B.tip.rotation.z=Math.sin(t*1.9+s0*2-1.1)*.20}
    return true}})}
