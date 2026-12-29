// The five giant rubber ducks around `duck` (kits8.js). They stand in a ring, go wherever the hero goes, and the ring turns so that one of them always leads the way.
// Each has a life of its own and takes the damage that comes from its side; a duck that has burst leaves a gap.
import { dsin, dcos, datan2 } from './dmath.js';
const TAU=6.283185307179586,RING=1.95,TURN=4;
/** u.flock = {a: direction of the first duck, hp: [life of each], max, hop: [last peck of each], hurt: [when each was last hit]} */
export const flockOf=(n,life,a)=>({a,n,max:life,hp:Array(n).fill(life),hop:Array(n).fill(null),hurt:Array(n).fill(-9)});
export const spotOf=(F,i,x,z)=>{const a=F.a+i*TAU/F.n;return[x+dsin(a)*RING,z+dcos(a)*RING]};
export const afloat=F=>F.hp.some(h=>h>0);
/** Turns the ring towards the way the hero went since the last call. */
export function steerFlock(F,dx,dz,dt){if(dx*dx+dz*dz<1e-4)return;let d=datan2(dx,dz)-F.a;d=datan2(dsin(d),dcos(d));const m=TURN*dt;F.a+=Math.max(-m,Math.min(m,d))}
/** Damage on its way to t, coming from `by`: the duck on that side takes what it can. Returns what is left for the hero. */
export function fend(S,t,by,amt){const F=t.flock;if(!F||by===t)return amt;const g=datan2(by.x-t.x,by.z-t.z)-F.a,i=((Math.round(g/TAU*F.n)%F.n)+F.n)%F.n;if(F.hp[i]<=0)return amt;
  const s=Math.min(F.hp[i],amt);F.hp[i]-=s;F.hurt[i]=S.t;if(F.hp[i]<=0){const [x,z]=spotOf(F,i,t.x,t.z);S.emit('fx',{k:'duck_pop',id:t.id,x,z})}return amt-s}
