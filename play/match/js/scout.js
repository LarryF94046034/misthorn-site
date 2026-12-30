// Looking around with the minimap: while a finger (or the mouse) is held on it, the camera shows that place instead of the own hero, and lets go of it again afterwards.
// The rules know nothing of this. What the own team does not see stays unseen: main.js asks `blind` before it draws anything there, and `dark` covers the ground.
import {SIGHT} from './data.js';
const NX=48,NY=27,EDGE=.78,DARK=.62; // grid of the shade; where the light begins to fade, as a part of how far somebody sees; how dark it gets
export function makeScout(){
  const c=document.createElement('canvas');c.width=NX;c.height=NY;const g=c.getContext('2d'),im=g.createImageData(NX,NY);let k=0,left=0,sim=null,team=0;const near=[];
  const S={on:false,id:null,x:0,z:0,who:null,soft:false,pace:0, // who: the ally whose view is shown instead of a place; soft: the camera glides there and back, however far it is, at `pace`, which grows from nothing so that it starts gently
    /** m: the map, x, z: the place that was touched */
    look(m,x,z){const e=8;S.x=Math.min(Math.max(x,m.x0+e),m.x0+(m.nx-1)*m.cell-e);S.z=Math.min(Math.max(z,m.z0+e),m.z0+(m.nz-1)*m.cell-e)},
    start(id,m,x,z){S.on=true;S.id=id;S.look(m,x,z)},
    /** Takes the view of the living ally nearest to the place that was touched. Nobody there: the place itself, as usual. */
    follow(heroes,me){let b=null,d=1e9;for(const h of heroes)if(h.team===me.team&&h!==me&&!h.dead&&!h.held){const q=(h.x-S.x)**2+(h.z-S.z)**2;if(q<d){d=q;b=h}}if(b!==S.who)S.pace=0;S.who=b;if(b)S.soft=true},
    stop(){if(S.on){S.on=false;S.id=null;S.who=null;S.pace=0;left=S.soft?1.2:.3}},
    /** Once per frame. s: the match, t: the own team */
    tick(dt,s,t){sim=s;team=t;left-=dt;S.pace=Math.min(9,S.pace+dt*18);if(!S.on&&left<=0)S.soft=false;k=Math.min(1,Math.max(0,k+dt*(S.on||S.soft?8:-8)))},
    /** The camera may jump instead of gliding across half the map: under way, and just after letting go. */
    get jump(){return S.on||left>0},
    /** Nobody of the own team sees this place, and it is only on the screen because the camera has been moved there. */
    blind(x,z){return(S.on||S.soft)&&!sim.sees(team,x,z)},
    /** Shade over everything the team does not see. at(x,y): the place on the ground under a point of the screen */
    dark(o,w,h,at,focus){if(k<=0||!sim)return;near.length=0;
      for(const u of sim.units)if(u.team===team&&!u.dead&&SIGHT[u.kind]){const r=sim.reach(u);if(Math.abs(u.x-focus.x)<r+45&&Math.abs(u.z-focus.z)<r+40)near.push(u.x,u.z,r)}
      const d=im.data;for(let j=0,q=0;j<NY;j++)for(let i=0;i<NX;i++,q+=4){const p=at((i+.5)/NX*w,(j+.5)/NY*h);let v=1;
        if(p)for(let n=0;n<near.length&&v>0;n+=3){const r=near[n+2],l=Math.hypot(near[n]-p.x,near[n+1]-p.z)/r;if(l<1)v=Math.min(v,Math.max(0,(l-EDGE)/(1-EDGE)))}
        d[q]=6;d[q+1]=11;d[q+2]=12;d[q+3]=255*DARK*k*v*v*(3-2*v)}
      g.putImageData(im,0,0);o.imageSmoothingEnabled=true;o.imageSmoothingQuality='high';o.drawImage(c,0,0,w,h)}};
  return S}
