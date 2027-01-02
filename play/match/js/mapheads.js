// Which heroes the minimap shows, where, and in which order. The rules decide who is seen (Sim.visible); this only keeps the picture honest and calm:
// an enemy who leaves the sight of the team fades at the place where they were last seen, and never moves on from there, so nothing is given away and nothing flickers.
// The bright area of the map is as large as the sight itself. A portrait therefore never stands in what looks like darkness.
import {SIGHT} from './data.js';
export const FADE=.45; // seconds until the portrait of somebody who got out of sight is gone
/** How far this unit sees for the minimap. Under the fog of the horn only heroes see, and not far. */
export function lit(sim,u,team){if(u.team!==team||u.dead||!SIGHT[u.kind])return 0;const F=sim.horn?.fog,r=sim.reach(u);return F&&F.team!==team?u.kind==='hero'?Math.min(r,sim.horn.C.sight):0:r}
export function makeHeads(){
  const last=new Map(),out=[];let now=0;
  /** Entries {u,x,z,a}, the ones to be drawn on top last: enemies, then allies, then the own hero. */
  return(sim,team,me)=>{
    if(sim.t<now)last.clear(); // another match, or a replay
    now=sim.t;out.length=0;
    for(const u of sim.heroes){let p=last.get(u);const sees=!u.dead&&!u.held&&sim.visible(u,team);
      if(sees){if(!p)last.set(u,p={u,x:0,z:0,a:1,t:0});p.x=u.x;p.z=u.z;p.t=now;p.a=1}
      else if(!p)continue;
      else if(u.dead||u.team===team||now-p.t>=FADE){last.delete(u);continue}
      else p.a=1-(now-p.t)/FADE;
      out.push(p)}
    return out.sort((a,b)=>(a.u===me)-(b.u===me)||(a.u.team===team)-(b.u.team===team)||a.u.id-b.u.id)}}
