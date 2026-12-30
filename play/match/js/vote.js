// Giving up together. Only in matches of five against five people: one player asks, three votes of the same team end the match. Part of the rules, so every device counts alike.
// Bots have no vote. No DOM in here.
// from: seconds of the match before anybody can ask · secs: how long a vote is open · wait: seconds until the same team can ask again · need: votes for giving up
export const VOTE={from:180,secs:30,wait:60,need:3};
const FRESH=()=>({on:false,n:0,until:0,next:0,said:{}});
/** For the constructor of Sim: one ballot per team, or null where nobody can give up. */
export const ballots=(M,yields)=>yields&&M.size===5&&M.teams===2?[FRESH(),FRESH()]:null;
export const voters=(S,team)=>S.heroes.filter(h=>h.team===team&&h.human);
/** Why this player cannot ask now: 'off', 'on' (a vote is open), 'soon', 'wait', 'few' (not enough people left in the team), or '' when they can. */
export function voteBlock(S,u){const v=S.votes?.[u.team];return!v||S.over?'off':v.on?'on':S.t<VOTE.from?'soon':S.t<v.next?'wait':voters(S,u.team).length<VOTE.need?'few':''}
/** A vote of a player; the first one for giving up opens it. Nobody can change their mind. */
export function vote(S,u,yes){const v=S.votes?.[u.team];if(!v||S.over||!u.human)return false;
  if(!v.on){if(!yes||voteBlock(S,u))return false;v.on=true;v.n++;v.until=S.t+VOTE.secs;v.said={};S.emit('vote',{team:u.team,id:u.id,k:'open'})}
  if(v.said[u.id]!=null)return false;v.said[u.id]=yes?1:0;return true}
/** {yes, no, left} of the open vote. Whoever has left the match does not count any more. */
export function tally(S,team){const v=S.votes[team],r={yes:0,no:0,left:0};for(const h of voters(S,team))r[v.said[h.id]==null?'left':v.said[h.id]?'yes':'no']++;return r}
/** Every step. Ends as soon as the outcome is certain. */
export function stepVotes(S){for(let T=0;T<S.votes.length;T++){const v=S.votes[T];if(!v.on)continue;const{yes,left}=tally(S,T);
  if(yes>=VOTE.need){v.on=false;S.over={win:1-T,t:S.t,why:'yield'};S.emit('over',{win:1-T});return true}
  if(yes+left<VOTE.need||S.t>=v.until){v.on=false;v.next=S.t+VOTE.wait;S.emit('vote',{team:T,k:'fail'})}}
  return false}
