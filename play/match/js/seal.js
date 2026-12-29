// What a device says about a finished match between people, so that the server can compare it with what the others say (server/witness.py). All of them compute the same match, hence honest devices say the same.
// Taken in the step that decides the match: afterwards missiles still fly for as long as each device likes to look at the ruins. Only reads.
import { TICK } from './data.js';
import { digest } from './duel.js';
const worth=u=>u.k*3+u.a*1.6-u.d*1.4+u.dealt/4500+u.healed/6000; // as on the result page
/** seed: number of the match. ids: account of every seat. ban: accounts that have left. who: everybody still playing, as this device sees them: account, team, defeats of others, best of the match.
 *  Whoever has left is played by a bot and is not in there. Two devices that lost each other therefore do not name each other, and may honestly see different ends. */
export function seal(S,{seed,players,seat,ids,ban=[]}){const me=players[seat],best=S.heroes.reduce((a,b)=>worth(b)>worth(a)?b:a);
  return{seed:seed>>>0,n:Math.round(S.over.t/TICK),won:S.over.win,side:me.team,sum:digest(S),k:me.k,who:players.flatMap((u,s)=>s!==seat&&u.human&&ids[s]&&!ban.includes(ids[s])?[[ids[s],u.team,u.k,u===best]]:[])}}
