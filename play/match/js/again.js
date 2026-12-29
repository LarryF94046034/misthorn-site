// Skills that can be used several times before their cooldown starts: how much of the time for the next use is left. Read by the skill buttons only.
import { HEROES, SLOT } from './data.js';
/** [seconds left, whole time] of the open window of slot s, or null when none is open. */
export function windowOf(u,s,t){let left=0,all=0;
  if(s===SLOT.S3&&u.blades){left=u.blades.until-t;all=HEROES[u.hero].s3.v.again}
  else if(s===SLOT.ULT&&u.perch){left=u.perch.end-t;all=u.perch.span}
  else if(u.againS===s&&u.again>t){left=u.again-t;all=u.againD}
  return left>0&&all>0?[left,Math.max(left,all)]:null}
/** Skills that are paid for with something the hero collects: how many are left, or null for all others. */
export const stockOf=(u,s)=>s===SLOT.S1&&u.hero==='spider'?u.webs||0:s===SLOT.S3&&u.hero==='jellyfish'?(u.jellies||[]).filter(w=>!w.done&&w.t<w.dur).length:null;
