// The bamboo fence a player draws on the ground (panda, ultimate). Rules only, no graphics.
// It holds enemies back like a wall for a moment and then bursts. Only plain arithmetic and square roots in here: every device of a match has to get the same fence.
import { hyp } from './kitlib.js';
export const GAP=1,         // metres between two posts
  MAX_PTS=12,               // corners of a drawn line that travel to the other devices
  SHORT=1.5;                // anything shorter is a tap, not a line
/** Posts along a drawn line: every corner within `range` of (x,z), the whole not longer than `len`, one post every GAP metres. Null when it is too short to be meant. */
export function posts(x,z,line,range,len){const p=[];for(const [a,b] of line){const dx=a-x,dz=b-z,d=hyp(dx,dz),k=d>range?range/d:1;p.push([x+dx*k,z+dz*k])}
  if(p.length<2)return null;const out=[p[0]];let left=GAP,sum=0;
  for(let i=1;i<p.length;i++){let [ax,az]=p[i-1];const [bx,bz]=p[i];let d=hyp(bx-ax,bz-az);while(d>=left&&d>0){const f=left/d;ax+=(bx-ax)*f;az+=(bz-az)*f;d-=left;sum+=left;left=GAP;out.push([ax,az]);if(sum>=len-1e-6)return out}left-=d;sum+=d}
  const e=p[p.length-1],q=out[out.length-1];if(sum<SHORT)return null;if(hyp(e[0]-q[0],e[1]-q[1])>GAP*.4)out.push(e);return out}
/** A line for those who do not draw: across the way to (ax,az), both ends bent back towards the caster. */
export function across(x,z,ax,az,len){const dx=ax-x,dz=az-z,d=hyp(dx,dz),nx=d?dx/d:0,nz=d?dz/d:1,h=len/2,l=[]; /* aimed at one's own feet it needs a direction too */ for(let i=-3;i<=3;i++){const s=i/3*h*.96,b=(i/3)*(i/3)*h*.28;l.push([ax-nz*s-nx*b,az+nx*s-nz*b])}return l}
/** Distance from a point to the fence, and the nearest point on it. */
export function reach(f,x,z){let bd=1e9,bx=0,bz=0;const p=f.pts;for(let i=1;i<p.length;i++){const [ax,az]=p[i-1],ex=p[i][0]-ax,ez=p[i][1]-az,L=ex*ex+ez*ez||1,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/L)),px=ax+ex*t,pz=az+ez*t,d=hyp(x-px,z-pz);if(d<bd){bd=d;bx=px;bz=pz}}return{d:bd,x:bx,z:bz}}
export function raise(S,f){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const [x,z] of f.pts){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}f.box=[x0-3,x1+3,z0-3,z1+3];S.fences.push(f);return f}
/** Moves an enemy by (dx,dz), but not across the fence. In short strides, because a dash covers more than the thickness of the fence in one step.
 *  Whoever is in the air, or flies, passes over it; blinking and digging through is fine as well. */
export function stride(S,u,dx,dz){const l=hyp(dx,dz),F=u.air>S.t?[]:S.fences.filter(f=>{const b=f.box;return f.team!==u.team&&f.until>S.t&&u.x>b[0]-l&&u.x<b[1]+l&&u.z>b[2]-l&&u.z<b[3]+l}),n=F.length?Math.max(1,Math.ceil(l/.35)):1;
  for(let i=0;i<n;i++){u.x+=dx/n;u.z+=dz/n;for(const f of F)for(let k=0;k<2;k++){const q=reach(f,u.x,u.z),R=f.r+u.r*.7;if(q.d>=R)break;let nx=u.x-q.x,nz=u.z-q.z,d=q.d;if(d<1e-4){nx=-dx||1;nz=-dz;d=hyp(nx,nz)}u.x=q.x+nx/d*R;u.z=q.z+nz/d*R}}}
