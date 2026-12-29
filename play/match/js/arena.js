// A ring that only its owner and one opponent may stand in (gorilla, ultimate). Rules only, no graphics.
// Plain arithmetic and square roots from kitlib.js, because every device of a match has to push everybody to the same place.
import { hyp } from './kitlib.js';
const OUT=14,          // metres per second at which somebody who does not belong inside is moved to the edge
  BAND=1.4,            // this close to the edge counts as trying to walk or dash in: stopped at once
  TURNS=[[1,0],[.866,.5],[.866,-.5],[.5,.866],[.5,-.866],[0,1],[0,-1],[-.5,.866],[-.5,-.866],[-.866,.5],[-.866,-.5],[-1,0]]; // ways out, the shortest first
/** foe: the opponent, or null: then the first enemy hero who touches the ring becomes it. */
export function build(S,u,x,z,r,dur,foe){const a={x,z,r,u,foe,until:S.t+dur};S.arenas.push(a);return a}
const mayEnter=(a,u)=>u===a.u||u===a.foe;
/** After every step of a unit. Bosses are too large to be moved; buildings never move at all. */
export function keepOut(S,u,dt){if(u.boss)return;for(const a of S.arenas){if(a.until<=S.t||mayEnter(a,u))continue;const R=a.r+u.r*.7;let dx=u.x-a.x,dz=u.z-a.z,d=hyp(dx,dz);if(d>=R)continue;
  if(!a.foe&&u.kind==='hero'&&u.team!==a.u.team&&!u.dead){a.foe=u;continue}
  if(d<1e-3){dx=1;dz=0;d=1}dx/=d;dz/=d;
  // the edge may lie inside a rock: then the nearest free place along it
  let ex=a.x+dx*R,ez=a.z+dz*R,free=false;for(const [c,s] of TURNS){const nx=dx*c-dz*s,nz=dx*s+dz*c;if(S.sd(a.x+nx*R,a.z+nz*R)<-u.r){ex=a.x+nx*R;ez=a.z+nz*R;free=true;break}}
  if(!free)continue;const gx=ex-u.x,gz=ez-u.z,g=hyp(gx,gz),s=g<BAND?g:Math.min(g,OUT*dt);if(g>1e-6){u.x+=gx/g*s;u.z+=gz/g*s}}}
