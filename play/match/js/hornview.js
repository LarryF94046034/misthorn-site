// What 霧角爭奪 looks like: the horns, the light above them, the altars' circles, and the bowls with healing dew that the smaller maps have. Reads the simulation, changes nothing.
import * as THREE from 'three';
import { loadGLB } from './actor.js';
import { time, rimPatch } from './fur.js';
import { W } from './world.js';
import { decal, emit, crystalMat } from './vfx.js';
import { WAIT, GROUND, CARRIED, HOME } from './horns.js';
const CRADLE=[90,210,330].map(a=>[Math.cos(a*Math.PI/180)*.92,-Math.sin(a*Math.PI/180)*.92]),SOON=10; // as modelled in blender/env.py (altar) · seconds in which the place of the next horn already glows
let scene,model=null,items=[],dew=[],rings=[],fly=new Map();
export async function loadHorns(s,map){scene=s;if(map.altars)model=await loadGLB('misthorn')}
const beamMat=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uT:time,c:{value:new THREE.Color('#ffd27a')},a:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 u;uniform vec3 c;uniform float a,uT;void main(){float s=.65+.35*sin(u.x*18.85+uT*1.4)*sin(u.y*9.-uT*2.2);gl_FragColor=vec4(c*1.6,a*s*pow(1.-u.y,1.7)*smoothstep(0.,.04,u.y)*.55);}'});
const geo=new THREE.CylinderGeometry(.62,.36,7.5,18,1,true).translate(0,3.75,0);
function make(){const g=new THREE.Group(),m=model.scene.clone(true);m.traverse(o=>{if(!o.isMesh)return;o.material=o.material.clone();const t=o.material;if(t.name==='glow'){t.color.set('#ffd98a');t.emissive=new THREE.Color('#ffc45a');t.emissiveMap=t.map;t.emissiveIntensity=3}else rimPatch(t,.8)});g.add(m);const b=new THREE.Mesh(geo,beamMat());b.renderOrder=16;b.frustumCulled=false;scene.add(g,b);return{g,m,b,x:0,y:0,z:0}}
/** At the start of a match. col(team): colour of a side as the player sees it. */
export function startHorns(sim,col){clearHorns();for(const p of sim.packs){const m=new THREE.Mesh(new THREE.SphereGeometry(.30,18,12),crystalMat('#8dff9a'));m.position.set(p.x,W.height(p.x,p.z)+1.15,p.z);W.put(m,p.x,p.z);dew.push(m)}
  if(!sim.horn)return;items=sim.horn.list.map(make);rings=sim.horn.altars.map(a=>decal({k:'range',x:a.x,z:a.z,r:sim.horn.C.zone,c:col(a.team),a:.7,hold:true}))}
export function clearHorns(){for(const i of items){scene.remove(i.g,i.b);i.b.material.dispose();i.m.traverse(o=>o.isMesh&&o.material.dispose())}for(const m of dew){m.removeFromParent();m.geometry.dispose();m.material.dispose()}items=[];dew=[];rings=[];fly.clear()} // the circles are freed with all other marks on the ground
/** The horns of a broken fog fly to their new places. */
export function hornFly(e,t){fly.set(e.i,{...e,t})}
export function syncHorns(sim,views,dt,col){for(let i=0;i<dew.length;i++){const on=sim.packs[i].on,m=dew[i];m.visible=on;if(on){m.position.y=W.height(m.position.x,m.position.z)+1.15+Math.sin(time.value*2+i)*.08;if(Math.random()<dt*3&&W.near(m.position.x,m.position.z))emit({x:m.position.x,y:m.position.y,z:m.position.z,r:.4,s:.14,s1:0,up:1.4,life:.9,v:.1,c:'#9affa8',glow:2})}}
  const H=sim.horn;if(!H)return;const slot=sim.teams.map(()=>0);
  H.list.forEach((h,k)=>{const it=items[k],{g,b}=it,left=h.at-sim.t,f=fly.get(k);let x=h.x,z=h.z,y=W.height(x,z),a=0,c='#ffd27a',s=1.25,rx=0,ry=time.value*1.1;g.visible=true;
    if(h.st===GROUND){y=Math.max(y,-.24)+1.05+Math.sin(time.value*2.2+k)*.12;a=1;if(Math.random()<dt*9&&W.near(x,z))emit({x,y,z,r:.7,s:.20,s1:0,up:1.6,life:1,v:.1,c:'#ffd98a',glow:2.4})}
    else if(h.st===CARRIED){const v=views.get(h.by.id);if(v){x=v.x;z=v.z;y=v.actor.root.position.y}y+=h.by.r>.8?4.3:3.9;c=col(h.by.team);a=.55;s=1.05;if(Math.random()<dt*12)emit({x,y,z,r:.3,s:.16,s1:0,up:-.6,life:.7,v:.1,c,glow:2})}
    else if(h.st===HOME){const A=H.altars[h.team],n=slot[h.team]++,p=CRADLE[n%3];x=A.x+p[0];z=A.z+p[1];y=W.height(A.x,A.z)+1.32+(n>2?.75:0);ry=Math.atan2(p[0],p[1])+Math.PI/2;s=.95;rx=.15}
    else if(f&&sim.t-f.t<f.d){const q=(sim.t-f.t)/f.d;x=f.x0+(f.x-f.x0)*q;z=f.z0+(f.z-f.z0)*q;y=1.6+Math.sin(q*Math.PI)*9;ry=time.value*9;if(Math.random()<dt*50)emit({x,y,z,s:.4,s1:.05,life:.8,v:.2,c:'#ffd98a',glow:2.2})}
    else{g.visible=false;a=left<SOON?.32+.16*Math.sin(time.value*4):0}
    g.position.set(x,y,z);g.rotation.set(rx,ry,0);g.scale.setScalar(s);b.visible=a>0;b.position.set(x,h.st===CARRIED?y+.3:W.height(x,z),z);b.scale.set(1,h.st===CARRIED?.45:1,1);b.material.uniforms.a.value=a;b.material.uniforms.c.value.set(c)})}
export { WAIT, GROUND, CARRIED, HOME, SOON };
