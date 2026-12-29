// Marks on the ground that throw enemy projectiles back. Rules only, no graphics.
// A thrown-back projectile keeps everything its skill does. The skill was written for its first owner, though, so while such a projectile takes effect
// `Sim.mir` says who has to be read as whom: {from: first owner, by: whoever threw it back, t0: first target, to: new target, nx, nz: new direction}.
// Everything it sets off (delayed effects, areas, further projectiles) inherits that, exactly like the skill tags in `Sim.ctx`.
import { hyp } from './kitlib.js';
import { TICK } from './data.js';
/** An arc of radius r around (x,z), open to both sides of the direction (nx,nz) as far as the cosine `open`; `half`: half its width in metres. */
export function mark(S,o){S.marks.push(o);return o}
/** Does somebody stand on the arc? */
export function onMark(m,e){const x=e.x-m.x,z=e.z-m.z,d=hyp(x,z);return Math.abs(d-m.r)<m.half+e.r&&d>.01&&(x*m.nx+z*m.nz)/d>m.open}
const heading=p=>{const x=p.home?p.home.x-p.x:p.vx,z=p.home?p.home.z-p.z:p.vz,l=hyp(x,z)||1;return[x/l,z/l,p.home?p.sp:l]};
/** Does the tip of the projectile touch the arc? Fast ones cover a metre per step, so the way of the last step counts too. */
function touches(m,p){const [vx,vz,sp]=heading(p),t=Math.min(p.r||.2,.8),x=p.x+vx*t-m.x,z=p.z+vz*t-m.z,d=hyp(x,z);return Math.abs(d-m.r)<m.half+sp*TICK/2&&d>.01&&(x*m.nx+z*m.nz)/d>m.open}
/** Turns a projectile around if it runs into a mark of another side. Returns true when it is gone instead, because nobody is left to send it to. */
export function bounce(S,p){if(!S.marks.length)return false;
  // thrown over everything in a high arc, still held by its owner (hooks, tongues, trunks), or on its way to a friend
  if(p.lob!=null||p.body||(p.home&&p.home.team===p.team))return false;
  const m=S.marks.find(m=>m.until>S.t&&m.u.team!==p.team&&touches(m,p));if(!m)return false;
  const last=p.u,o=p.mir,mir={from:o?o.from:last,by:m.u};S.emit('fx',{id:m.u.id,k:'bounced',x:p.x,z:p.z,nx:-m.nx,nz:-m.nz});
  if(p.home){if(last.dead||last.held||!S.foe(m.u,last))return true;mir.t0=o?.t0||p.home;mir.to=last;p.home=last}else{p.vx=-p.vx;p.vz=-p.vz;p.hits=new Set()}
  [mir.nx,mir.nz]=heading(p);p.mir=mir;p.u=m.u;p.team=m.u.team;p.sx=p.x;p.sz=p.z;p.t=0;p.id=S.id++;return false}
