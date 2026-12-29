// Sleeping to get well (koala, passive). Rules only, no graphics.
// u.nap = {k, at, end}: `lull` getting drowsy, everything still works · `sleep` nothing works but the wake button, life comes back · `wake` getting up, still helpless.
import { HEROES } from './data.js';
export const canNap=u=>!!u&&!!HEROES[u.hero]?.p.nap;
export const asleep=u=>!!u.nap&&u.nap.k!=='lull';
const tell=(S,u,k,d=0)=>S.emit('nap',{id:u.id,k,d,x:u.x,z:u.z});
/** The button: lie down, change one's mind, or get up. */
export function nap(S,u){if(!canNap(u)||u.dead||u.held)return false;const v=HEROES[u.hero].p.v,n=u.nap;
  if(!n){if(u.ride||u.stun>0||u.mute>0)return false;u.nap={k:'lull',at:S.t,end:S.t+v.lull};tell(S,u,'lull',v.lull);return true}
  if(n.k==='lull'){u.nap=null;tell(S,u,'off');return true}
  if(n.k==='sleep'){u.nap={k:'wake',at:n.at,end:S.t+v.wake};tell(S,u,'wake',v.wake);return true}
  return false}
/** An attack, a stun or a push ends it at once, whatever stage it is in. */
export function rouse(S,u){const n=u.nap;if(!n)return;u.nap=null;if(n.k!=='lull')u.act=Math.min(u.act,.05);tell(S,u,n.k==='lull'?'off':'start')}
export function stepNap(S,u){const n=u.nap;if(!n)return;if(u.lastHit>n.at||u.stun>0||u.ride){rouse(S,u);return}
  if(n.k==='lull'){if(S.t<n.end||u.act>0||u.push||u.air>S.t)return;u.nap={k:'sleep',at:n.at,next:S.t+1};u.recall=0;tell(S,u,'sleep')}
  else if(n.k==='sleep'){if(S.t>=n.next){n.next+=1;S.heal(u,u,u.maxhp*HEROES[u.hero].p.v.h)}}
  else if(S.t>=n.end){u.nap=null;u.act=0;tell(S,u,'up');return}
  u.act=Math.max(u.act,.1);u.actMove=false} // busy: no step, no blow, no skill, no recall
