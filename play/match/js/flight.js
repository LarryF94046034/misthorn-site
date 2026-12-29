// Carried by a kite (red panda). Rules only, no graphics.
// u.fly = {t, until, by}: off the ground for a few seconds, steering with the stick; neither blow nor skill until the feet touch the ground again. Any hold or push cuts the string.
/** Someone sitting in a vehicle, held by somebody, up in a tree or in the middle of a flurry cannot be picked up. */
export const canFly=u=>!u.dead&&!u.held&&!u.ride&&!u.fly&&!u.perch&&!u.flurry&&!u.charge;
export function takeOff(S,u,by,d,ms){u.fly={t:S.t,until:S.t+d,by};u.recall=0;u.act=Math.min(u.act,.05);u.tgt=null;S.buff_(u,'kite',{ms},d);S.lift(u,.1);S.emit('fly',{id:u.id,by:by.id,x:u.x,z:u.z,d})}
export function touchDown(S,u){if(!u.fly)return;u.fly=null;if(u.bf.kite){delete u.bf.kite;S.recalc(u)}S.emit('flyend',{id:u.id,x:u.x,z:u.z})}
/** Every step while it lasts. */
export function stepFlight(S,u){if(S.t>=u.fly.until){touchDown(S,u);return}u.air=Math.max(u.air,S.t+.1)}
