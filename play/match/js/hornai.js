// Bot brain for 霧角爭奪. hornPlan hands out jobs to a team twice a second, hornThink carries them out. Dodging, retreating and emergency spells are shared with the other maps (ai.js).
import { KITS } from './kits.js';
import { go, fight, kite, poke, skillAt } from './ai.js';
import { GROUND, WAIT } from './horns.js';
const hyp=(x,z)=>Math.sqrt(x*x+z*z);
/** Jobs: k kind, x, z place, w how urgent, n how many heroes it is worth. Every hero gets the one that is worth most to it, the nearer the better. */
export function hornPlan(S,T){const P=S.plans[T],H=S.horn,C=H.C,own=H.altars[T],n=H.at(T),J=[];P.at=S.t+.5+S.rnd()*.2;const job=(k,x,z,w,n,ref=null)=>J.push({k,x,z,w,n,ref});
  if(H.fog)if(H.fog.team===T)job('guard',own.x,own.z,30,9);else{const a=H.altars[H.fog.team];job('break',a.x,a.z,30,9,a)}
  else{if(n>=C.need){job('blow',own.x,own.z,24,1);job('guard',own.x,own.z,14,2)}else if(n)job('guard',own.x,own.z,n>1?6.5:3.2,1);
    for(const h of H.list)if(h.st===GROUND)job('fetch',h.x,h.z,9.5,2);else if(h.st===WAIT&&h.at-S.t<11)job('fetch',h.x,h.z,6,2);
    for(const o of S.teams)if(o!==T){const k=H.at(o),a=H.altars[o];if(k)job('steal',a.x,a.z,k>=C.need?20:k>1?8.5:5,k>=C.need?9:2,a)}}
  for(const u of S.heroes)if(u.horn&&!u.dead)if(u.team===T)job('escort',u.x,u.z,6,1,u);else job('chase',u.x,u.z,H.at(u.team)>=C.need-1?13:8,2,u);
  const free=S.heroes.filter(h=>h.team===T&&!h.human&&!h.dead&&!h.horn);
  while(free.length){let b=null,s=-1e9,f=0;free.forEach((u,i)=>{for(const j of J){if(j.n<=0)continue;const v=j.w-hyp(j.x-u.x,j.z-u.z)/6+(u.ai.job?.k===j.k?1.2:0);if(v>s){s=v;b=j;f=i}}});const u=free.splice(f,1)[0];u.ai.job=b;if(b)b.n--}}
/** Returns after setting u.in. near: enemies that are seen close by, al: friends close by, eP, aP: their strength. */
export function hornThink(S,u,{near,al,eP,aP,D,hp}){const H=S.horn,I=u.in,a=u.ai,own=H.altars[u.team],here=c=>hyp(c.x-u.x,c.z-u.z);
  if(u.horn){go(S,u,own.x,own.z,2.6);if(near.length)poke(S,u,near[0],D);return}
  const j=a.job,ref=j?.ref,x=ref?ref.x:j?j.x:own.x,z=ref?ref.z:j?j.z:own.z,busy=j&&(j.k==='fetch'||j.k==='blow')&&hyp(x-u.x,z-u.z)<9;
  if(!busy&&hp<.6)for(const p of S.packs)if(p.on&&here(p)<13&&!near.some(h=>here(h)<5)){go(S,u,p.x,p.z,.3);return}
  if(j?.k==='chase'&&ref.horn){if(here(ref)<14&&S.visible(ref,u.team)){fight(S,u,ref,near,al,D);return}go(S,u,x,z,1);return}
  if(j?.k==='break'){const d=here(ref);if(d<u.range+ref.r){const c=near.find(h=>h.team===ref.team&&here(h)<u.range+h.r&&h.hp/h.maxhp<.35);if(c){fight(S,u,c,near,al,D);return}u.tgt=ref;I.atk=true;I.x=I.z=0;skillAt(S,u,ref,.2);return}
    const c=near.find(h=>h.team===ref.team&&here(h)<4);if(c&&S.rnd()<.6)fight(S,u,c,near,al,D);else go(S,u,x,z,.4);return}
  if(j?.k==='blow'&&!near.some(h=>here(h)<8)){if(go(S,u,x,z,2.4)){I.x=I.z=0;S.sound(u)}return}
  // an enemy close by: fight when it looks good, or when there is something here to hold
  const hold=j&&(j.k==='guard'||j.k==='blow')&&hyp(own.x-u.x,own.z-u.z)<14;
  if(near.length&&!(busy&&hyp(x-u.x,z-u.z)<3.5)){const c=near.map(h=>({h,s:here(h)+h.hp/h.maxhp*6-(h.horn?8:0)-(h.steal>0?5:0)})).sort((p,q)=>p.s-q.s)[0].h;
    if((hold||aP*[.9,1.05,1.12][D]>eP||c.hp/c.maxhp<.3)&&(here(c)<7.5||hold)){fight(S,u,c,near,al,D);return}
    if(u.ranged&&here(c)<u.range+c.r){u.tgt=c;I.atk=true;kite(S,u,c);poke(S,u,c,D);return}}
  if(!j){go(S,u,own.x+S.fwd[u.team][0]*4,own.z+S.fwd[u.team][1]*4,1.5);return}
  if(j.k==='guard'){const s=(u.slot-1)*2.6,[fx,fz]=S.fwd[u.team];go(S,u,x+fx*3.4-fz*s,z+fz*3.4+fx*s,1.2);return}
  if(j.k==='escort'){go(S,u,x,z,2.6);return}
  if(j.k==='steal'){const d=hyp(x-u.x,z-u.z);if(d<H.C.zone-.9){I.x=I.z=0;return}}
  go(S,u,x,z,j.k==='fetch'?.3:.6)}
