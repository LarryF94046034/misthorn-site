// Fills both teams with bots so that every side has a sensible line-up and no hero appears twice.
import { HEROES, ORDER } from './data.js';
// wanted roles per slot, best first. Slots map to lanes in ai.js: middle, top, bottom, bottom support, jungle
const WANT=[['法師','駕駛','刺客'],['坦克','戰士'],['射手','駕駛'],['輔助','坦克','法師'],['刺客','戰士','駕駛']];
/** rnd: ()=>0..1. me, foe: the hero, or a list of heroes, chosen by players of team 0 and team 1; players may pick the same one, bots never repeat it.
 *  third: the same for a third team; leave it out when there are two. Returns {picks:[[5],[5]], slot, slots}: slots[team][n] is the place of that team's n-th player, slot is the place of the first player of team 0. */
const mix=(rnd,disabled=[])=>{const l=ORDER.filter(h=>!disabled.includes(h));for(let i=l.length-1;i>0;i--){const j=rnd()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l},turn=(l,rnd)=>{const k=l.length===2?+!(rnd()<.5):rnd()*l.length|0;return[...l.slice(k),...l.slice(0,k)]};
/** For the modes in which nobody chooses: every place gets a hero by chance, and no hero appears twice in the whole match. drive: leave out those who cannot ride, for matches in which everybody drives.
 *  fight: places [team, place] of players who do not want to come up with a supporter; they get the next hero nobody has instead, all other places stay the same. Returns picks[team][place]. */
export function deal(rnd,teams,size,drive=false,fight=[],disabled=[]){const l=mix(rnd,disabled).filter(h=>!drive||!HEROES[h].p.afoot),picks=Array.from({length:teams},(_,t)=>l.slice(t*size,(t+1)*size)),rest=l.slice(teams*size).filter(h=>HEROES[h].role!=='輔助');
  for(const [t,i] of fight)if(HEROES[picks[t][i]].role==='輔助'&&rest.length)picks[t][i]=rest.shift();return picks}
export function draft(rnd,me=null,size=5,foe=null,third,disabled=[]){const pool=mix(rnd,disabled),used=new Set(),lists=third===undefined?[me,foe]:[me,foe,third],picks=lists.map(()=>Array(size).fill(null)),all=[...picks.keys()];
  const slots=lists.map((l,t)=>(l?[l].flat():[]).slice(0,size).map(h=>{const r=HEROES[h].role;let best=9,at=picks[t].indexOf(null);WANT.slice(0,size).forEach((w,i)=>{const k=w.indexOf(r);if(!picks[t][i]&&k>=0&&k<best){best=k;at=i}});picks[t][at]=h;used.add(h);return at}));
  // fill first choices for both teams before anyone falls back to a second choice, so neither side drains a role
  for(let k=0;k<3;k++)for(let i=0;i<size;i++)for(const t of turn(all,rnd)){if(picks[t][i])continue;const h=pool.find(h=>!used.has(h)&&HEROES[h].role===WANT[i][k]);if(h&&(k>0||rnd()<.75)){picks[t][i]=h;used.add(h)}}
  for(const t of all)for(let i=0;i<size;i++)if(!picks[t][i]){const h=pool.find(h=>!used.has(h));picks[t][i]=h;used.add(h)}
  return{picks,slot:slots[0][0]??0,slots}}
