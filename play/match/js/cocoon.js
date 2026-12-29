// The silk cocoon around the moth (blender/cocoon.py). Pictures only, and driven by the state of the hero (u.cocoon, see kits6.js) instead of an event,
// so it is right as well after a reconnect or in a replay. Cocoons are pooled: making one means cloning a skinned model.
import { Actor, loadGLB } from './actor.js';
let model,scene;const idle=[],WRAP=.34,SIZE=1.5;
/** Fetched together with the moth, nobody else needs it. */
export const loadCocoon=s=>loadGLB('moth_cocoon').then(g=>{model=g;scene=s});
function make(){const a=new Actor(model,{shells:0,headScale:1});scene.add(a.root);return{a,hp:0,shake:0,t:0}}
/** Takes the cocoon away, whatever state its owner is in. */
export function bare(v){const s=v.shell;if(!s)return;v.shell=null;v.wrapped=false;s.a.root.visible=false;idle.push(s)}
/** Once per picture and hero. `vis`: whether this player may see the hero. While v.wrapped is set the hero itself is not drawn. */
export function cocoon(v,t,dt,vis){const u=v.u,C=u.cocoon;if(!C){bare(v);return}if(!v.shell){if(!model)return;v.shell=Object.assign(idle.pop()||make(),{hp:u.hp,shake:0,t:0})}
  const s=v.shell,r=s.a.root,k=Math.min(1,(t-C.at)/WRAP),left=C.end-t;s.t+=dt;if(u.hp<s.hp-1)s.shake=1;s.hp=u.hp;s.shake=Math.max(0,s.shake-dt*4);
  // a slow breath, quicker shortly before it opens; a jolt when it is hit
  const wake=left<.9?1-left/.9:0,b=Math.sin(s.t*(3+wake*24))*(.012+wake*.035),q=s.shake*Math.sin(s.t*52)*.13,e=k*k*(3-2*k);
  v.wrapped=k>.7;r.visible=vis;r.position.copy(v.actor.root.position);r.rotation.set(q,v.dir+(1-e)*5,q*.6+wake*Math.sin(s.t*17)*.07);r.scale.set(SIZE*(e*.98+.02+b),SIZE*(e*.98+.02-b),SIZE*(e*.98+.02+b));
  s.a.flash.value.set(1,.86,.5,s.shake*.6+wake*.25+(t<u.safe?.22:0))}
