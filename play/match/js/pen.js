// Drawing on the ground: the way a skill with aim 'draw' is pointed. A press on the button takes out the pen, one stroke of a finger or the mouse places the skill, a second press puts the pen away.
// The posts shown while drawing are the ones the match will make of the line, see grove.js.
import { decal } from './vfx.js';
import { posts, MAX_PTS } from './grove.js';
const FINE=.3; // metres between two samples of the stroke
/** The same line with n corners, evenly spread: that is all that has to reach the other players. */
export function thin(p,n){if(p.length<=n)return p;const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const T=L[L.length-1],o=[];let i=1;for(let k=0;k<n;k++){const t=T*k/(n-1);while(i<p.length-1&&L[i]<t)i++;const f=(t-L[i-1])/(L[i]-L[i-1]||1);o.push([p[i-1][0]+(p[i][0]-p[i-1][0])*f,p[i-1][1]+(p[i][1]-p[i-1][1])*f])}return o}
export class Pen{
  /** ground(x,y): the place under a point of the screen · done(s,x,z,line): the stroke is finished, `line` is null after a mere tap · turned(on): the pen came out or went away */
  constructor({ground,done,turned}){this.ground=ground;this.done=done;this.turned=turned;this.s=-1;this.line=null;this.id=null;this.marks=[];this.rim=null}
  get on(){return this.s>=0}
  take(s,I){this.s=s;this.I=I;this.line=null;this.id=null;this.turned(true)}
  drop(){if(!this.on)return;this.s=-1;this.line=null;this.id=null;this.clear();this.turned(false)}
  clear(){for(const m of this.marks)m.free();this.marks.length=0;this.rim?.free();this.rim=null}
  down(id,x,y){if(!this.on||this.id!=null)return false;const g=this.ground(x,y);if(!g)return false;this.id=id;this.line=[[g.x,g.z]];return true}
  move(id,x,y){if(!this.on||this.id!==id)return false;const g=this.ground(x,y),l=this.line[this.line.length-1];if(g&&Math.hypot(g.x-l[0],g.z-l[1])>FINE&&this.line.length<400)this.line.push([g.x,g.z]);return true}
  /** ok: false when the system took the finger away; the pen stays out for another try */
  up(id,me,ok=true){if(!this.on||this.id!==id)return false;const raw=this.line,s=this.s,I=this.I;this.id=null;this.line=null;if(!ok)return true;const p=posts(me.x,me.z,raw,I.range,I.v.len);this.drop();const m=p?p[p.length>>1]:raw[0];this.done(s,m[0],m[1],p&&thin(p,MAX_PTS));return true}
  /** Every frame: the reach around the hero, and the posts of the stroke so far. */
  show(me,p){if(!this.on)return;const I=this.I;this.rim||=decal({k:'range',x:p.x,z:p.z,r:I.range,c:'#a8f07a',hold:true});this.rim.u.xf.value.set(p.x,p.z,I.range,I.range);
    const q=this.line?(posts(me.x,me.z,this.line,I.range,I.v.len)||[]):[];while(this.marks.length>q.length)this.marks.pop().free();q.forEach((a,i)=>{const m=this.marks[i]||=decal({k:'unit',x:a[0],z:a[1],r:.62,c:'#c8ff8a',hold:true});m.u.xf.value.set(a[0],a[1],.62,.62)})}}
