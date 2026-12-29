// Somebody held in a giant pincer (crab, first skill): the one caught goes wherever the pincer goes, and neither of the two may strike or cast meanwhile.
// Rules only, no graphics. Unlike a captive of the saucer (u.held) the one caught stays in sight and can still be hit.
import { TICK } from './data.js';
import { dsin, dcos } from './dmath.js';
import { hyp } from './kitlib.js';
import { halt } from './rides.js';
const REEL=22,          // metres per second at which the pincer draws its catch to its place in front of the holder
  GAP=1.1,              // free space between the two
  LOST=9;               // further apart than this (a flash, a teleport): the pincer has lost its catch
/** Returns the one really caught, or null when nobody can be held: bosses and buildings are too large, and some heroes are immune at the moment. */
export function grab(S,u,e,d){const t=S.meant(e);if(t.dead||t.held||!t.ms||t.boss||t.gripBy||u.grip)return null;if(t.immune>0){S.emit('immune',{id:t.id});return null}
  if(t.solo)d*=.6;if(t.it?.fx.tough)d*=1-t.it.fx.tough;S.breakOff(t);if(t.charge)halt(S,t);t.push=null;t.act=0;t.recall=0;u.act=0;
  u.grip={t,until:S.t+d,d};t.gripBy=u;S.grips.push(u);mind(u);mind(t);return t}
/** Silence lasts a little longer than one step and is renewed each step, so that it ends together with the grip. */
const mind=u=>{u.mute=Math.max(u.mute,TICK*2)};
export function letGo(S,u){const t=u.grip?.t;u.grip=null;if(t?.gripBy===u)t.gripBy=null}
/** After everybody has moved. Whoever stuns the holder, or makes the caught one immune, opens the pincer. */
export function stepGrips(S){for(const u of S.grips){const G=u.grip;if(!G)continue;const t=G.t;
    if(S.t>=G.until||u.dead||t.dead||u.held||t.held||u.stun>0||t.immune>0||hyp(t.x-u.x,t.z-u.z)>LOST){letGo(S,u);continue}
    mind(u);mind(t);t.root=Math.max(t.root,TICK*2);t.push=null;
    // the place in front of the holder; shorter where a wall is in the way, so that nobody is pushed into a rock
    const nx=dsin(u.dir),nz=dcos(u.dir),far=u.r+t.r+GAP;let r=far;while(r>.4&&(S.sd(u.x+nx*r,u.z+nz*r)>-t.r*.7||S.solid.some(s=>!s.dead&&hyp(s.x-u.x-nx*r,s.z-u.z-nz*r)<s.r+t.r*.7)))r-=.3;
    const gx=u.x+nx*r-t.x,gz=u.z+nz*r-t.z,g=hyp(gx,gz),s=Math.min(g,REEL*TICK);if(g>1e-6){t.x+=gx/g*s;t.z+=gz/g*s}}
  S.grips=S.grips.filter(u=>u.grip)}
