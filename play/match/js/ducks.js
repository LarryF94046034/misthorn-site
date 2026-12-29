// The giant rubber ducks around `duck` (blender/rubberduck.py). Pictures only, and driven by the state of the hero (u.flock, see flock.js) instead of an event,
// so they are right as well after a reconnect or in a replay. Ducks are pooled: making one means cloning a skinned model.
import { Actor, loadGLB } from './actor.js';
import { emit, decal } from './vfx.js';
import { W } from './world.js';
const TAU=6.2831853,SIZE=1.22,RING=1.95,HOP=.38;
let model,scene;const idle=[];
/** Fetched together with the hero, nobody else needs it. */
export const loadDucks=s=>loadGLB('rubber_duck').then(g=>{model=g;scene=s});
const make=()=>{const a=new Actor(model,{shells:0,headScale:1});scene.add(a.root);return{a}};
/** Takes the ducks away, whatever state their owner is in. */
export function shoo(v){const s=v.ducks;if(!s)return;v.ducks=null;s.ring.dead=true;for(const d of s.L){d.a.root.visible=false;idle.push(d)}}
/** Once per picture and hero. `vis`: whether this player may see the hero; `foe` only colours the ring. */
export function escort(v,t,dt,vis,foe){const F=v.u.flock;let s=v.ducks;if(s&&!F&&!s.out){s.out=1e-6;s.ring.dead=true}if(!F&&!s||!model)return;const p=v.actor.root.position;
  if(!s||F&&s.F!==F){shoo(v);s=v.ducks={F,t:0,a:F.a,out:0,L:F.hp.map((h,i)=>Object.assign(idle.pop()||make(),{hop:F.hop[i],h:9,hurt:F.hurt[i],q:9,s:0,w:Math.random()*6})),ring:decal({k:'circle',x:p.x,z:p.z,r:RING+1.05,c:foe?'#ff6a4a':'#ffe05a',dur:30,a:.42,follow:v.actor})}}
  s.t+=dt;if(s.out)s.out+=dt;const G=s.F;s.a+=Math.atan2(Math.sin(G.a-s.a),Math.cos(G.a-s.a))*Math.min(1,dt*9);
  s.L.forEach((d,i)=>{const r=d.a.root,b=s.a+i*TAU/G.n,live=G.hp[i]>0&&!s.out,B=d.a.bones;if(G.hop[i]!==d.hop){d.hop=G.hop[i];d.h=0}if(G.hurt[i]!==d.hurt){d.hurt=G.hurt[i];d.q=0}d.h+=dt;d.q+=dt;
    // up with a little overshoot, away at once when it bursts (the splash hides it), and a quick shrink when the time is over
    d.s=live?Math.min(1,s.t*3.4-i*.12):G.hp[i]<=0?0:Math.max(0,d.s-dt*4);r.visible=vis&&d.s>.02;if(!r.visible)return;
    let x=p.x+Math.sin(b)*RING,z=p.z+Math.cos(b)*RING,y=0,yaw=b,lean=0;const k=d.h/HOP;
    if(k<1&&d.hop){const m=Math.sin(k*Math.PI),dx=d.hop.x-x,dz=d.hop.z-z,l=Math.hypot(dx,dz)||1,f=Math.min(1.1,l*.5)*m;x+=dx/l*f;z+=dz/l*f;y=m*.42;const e=Math.atan2(dx,dz)-b;yaw+=Math.atan2(Math.sin(e),Math.cos(e))*Math.min(1,m*1.6);lean=Math.sin(k*TAU)*-.34}
    // it loses air with its life, so everybody sees which side gives way next
    const full=Math.max(0,G.hp[i])/G.max,beat=Math.sin(s.t*7+d.w),over=d.s*(1+Math.sin(d.s*Math.PI)*.28),q=d.q<.4?Math.sin(d.q*26)*(1-d.q/.4)*.20:0,K=SIZE*over;y+=Math.abs(beat)*.09;
    r.position.set(x,W.height(x,z)+y,z);r.rotation.set(lean,yaw,beat*.07,'YXZ');r.scale.set(K*(1+q),K*(1-q-(1-Math.abs(beat))*.04)*(.68+.32*full),K*(1+q));
    if(B.head){B.head.rotation.x=k<1?Math.sin(k*Math.PI)*.55:Math.sin(s.t*3.5+d.w)*.06;B.head.rotation.z=Math.sin(s.t*2.4+d.w*2)*.10}
    if((d.f=(d.f||0)+dt)>.16){d.f=0;emit({x:x-Math.sin(yaw)*.5,y:r.position.y+.12,z:z-Math.cos(yaw)*.5,r:.4,t:0,s:.32,s1:.1,v:1.2,up:1.8,grav:9,life:.4,c:'#f0fcff',c1:'#5ab8f0',glow:1.2})}});
  if(s.out>.3)shoo(v)}
