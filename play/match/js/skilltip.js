// Holding a skill button (or its key) for five seconds shows what the skill does; letting go lets the text fade.
// The timer belongs to the press, not to the aiming, so a skill that is still locked or cooling down can be read as well.
import { SLOT } from './data.js';
import { TAGGED, tagHtml, EVO } from './skilltags.js';
import { facts, worth } from './formula.js';
const HOLD=5000,KEYS={[SLOT.S1]:'s1',[SLOT.S3]:'s3',[SLOT.ULT]:'s2'},WORD={s1:'技能一',s3:'技能二',s2:'大招'};
let box,timer=0,by=null,on=false;
/** The text for one slot of hero u. Numbers follow the stage and the item the hero has right now. */
export function tipHtml(sim,u,s){const I=sim.info(u,s);if(!I)return'';const k=KEYS[s],n=k?sim.stage(u,s):0,name=n?EVO[u.hero]?.[k]?.[n-1]?.[0]||I.name:I.name,A=u.mag?u.ap:u.atk;
  const rows=k?facts(u.hero,k,I).map(([a,b])=>{const w=worth(b,u.lvl,A);return`<dt>${a}</dt><dd>${b}${w!==b?`<i>目前 ${w.replace(/（.*/,'')}</i>`:''}</dd>`}).join(''):'';
  return`<b>${name}</b><em>${k?WORD[k]:s>=SLOT.RIDE?'載具技能':'通用技能'}${I.cd?`・冷卻 ${Math.round(I.cd*10)/10} 秒`:''}</em>${k?tagHtml(TAGGED[u.hero][k]):''}<p>${I.desc||''}</p>${rows?`<dl class="fx">${rows}</dl>`:''}`}
/** Starts counting. `who` is the pointer or key that has to be let go again. `html()` is only asked for when the time is up. */
export function hold(who,html){drop();by=who;timer=setTimeout(()=>{const t=html();if(!t)return;box||=document.getElementById('tip');box.innerHTML=t+'<small>放開不會施放</small>';box.classList.add('on');on=true},HOLD)}
/** The thumb moves: this press aims, it does not ask. */
export const still=who=>{if(who===by&&!on)clearTimeout(timer)};
/** Ends the press. Returns true when its text was showing, so that the release does not also cast. */
export function drop(who){if(who!==undefined&&who!==by)return false;clearTimeout(timer);const was=on;on=false;by=null;box?.classList.remove('on');return was}
