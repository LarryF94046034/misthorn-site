// How near a match is to its end, read from the buildings. The replay (reel.js) is only worth computing once an end is in sight: before that it would cost battery and heat for a clip that will be replaced anyway.
// Measured with bots: the core itself often loses its life within the last 1 to 20 seconds, much too late to begin. The towers tell it 70 seconds ahead or more, hence they decide when to start and the core how much to hurry.
export const CALM=0,NEAR=1,OPEN=2,LAST=3;
const HURT=.5,CLOCK=[90,45]; // share of its life below which a core will not stand much longer · seconds before the time limit of the horn mode
/** CALM: nothing to prepare · NEAR: one side has a lane with a single tower left · OPEN: a core can be attacked · LAST: a core is half gone, or it is over. Only reads. */
export function verge(S){
  if(S.over)return LAST;if(S.horn)return horns(S);
  let v=CALM;for(const c of S.solid){if(c.kind!=='core')continue;if(!S.guarded(c))v=Math.max(v,c.hp<c.maxhp*HURT?LAST:OPEN);else if(v<NEAR&&S.lanes.some((_,l)=>S.alive(c.team,l)<=1))v=NEAR}
  return v}
/** No towers there: horns in the camps, the fog that decides it, and the clock. */
function horns(S){const H=S.horn,C=H.C,left=C.limit-S.t,most=Math.max(...S.teams.map(t=>H.at(t)));return H.fog?LAST:most>=C.need||left<CLOCK[1]?OPEN:most>=C.need-1||left<CLOCK[0]?NEAR:CALM}
