// "The next basic attack is stronger" after a skill: every such bonus lasts equally long and shows the same sign above the hero, so both are kept in one place.
/** Seconds between the skill and the end of the bonus. It ends earlier with the attack that uses it. */
export const BLOW=2;
/** Where the kits and items write down until when theirs holds. */
const UNTIL=['echo','vaultT','adr','zap','plume','spur','dodge','snap','rolled','inkT','mockT','leapt'];
/** Seconds left of the longest one, 0 without any. */
export function blowLeft(u,t){let m=0;for(const k of UNTIL){const d=(u[k]||0)-t;if(d>m)m=d}return m}
