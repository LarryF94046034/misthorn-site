// What the players of a team decide and look up together during a match: the vote about giving up, and the table with the score and the items of everybody. The rules of the vote are in vote.js.
import { HEROES } from './data.js';import { BAG } from './items.js';
import { VOTE, voteBlock, tally, voters } from './vote.js';
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),clock=s=>`${s/60|0}:${String(Math.ceil(s)%60).padStart(2,'0')}`;
let D,mine=0,seen='',next=0;
/** d: {sim(), me(), side(team), tname(team), img(hero), item(id), vote(yes), sfx, opt} */
export function teamInit(d){D=d;
  $('vote').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;D.sfx('ui');cast(b.dataset.v==='1')};
  $('kda').onclick=()=>{D.sfx('ui');boardOpen()};const b=$('board');b.addEventListener('pointerdown',e=>e.stopPropagation());b.onclick=()=>{D.sfx('ui');boardClose()}}
// ---------------- giving up
const ballot=()=>D.sim()?.votes?.[D.me().team];
function cast(yes){const v=ballot();if(!v?.on||mine===v.n)return;mine=v.n;D.vote(yes);voteTick()}
/** Asking for it is a vote for it. The answer of the others is seen above the map. */
export function voteAsk(){if(voteBlock(D.sim(),D.me()))return;mine=ballot().n+1;D.vote(true)}
const WHY={on:()=>'投票進行中',soon:()=>`投降（${clock(VOTE.from-D.sim().t)} 後）`,wait:()=>`投降（${clock(ballot().next-D.sim().t)} 後）`,few:()=>'投降（隊友不足三人）'};
/** The button of the pause sheet; nothing where nobody can give up. */
export function voteButton(){const k=voteBlock(D.sim(),D.me());return k==='off'?'':`<button class="sec" id="giveup"${k?' disabled':''}>${k?WHY[k]():'投降'}</button>`}
export function voteBind(){const b=$('giveup');if(b)b.onclick=()=>{D.sfx('ui');voteAsk();D.close()}}
/** A new match: nothing of the last one is left. */
export function teamReset(){mine=0;seen='';voteTick();boardClose()}
export function voteTick(){const e=$('vote'),v=ballot(),S=D.sim();if(!v?.on||S.over){if(seen){seen='';e.classList.remove('on');$('hud').classList.remove('voting')}return}
  const me=D.me(),said=v.said[me.id];if(said==null&&mine!==v.n&&D.opt.noyield){mine=v.n;D.vote(false)}
  const{yes,no}=tally(S,me.team),all=voters(S,me.team).length,done=said!=null||mine===v.n,h=[v.n,yes,no,all,done,said,D.opt.noyield].join();
  if(h!==seen){seen=h;e.innerHTML=`<div><b>投降投票</b><span>${'<i class="y"></i>'.repeat(yes)}${'<i class="n"></i>'.repeat(no)}${'<i></i>'.repeat(Math.max(0,all-yes-no))}</span><em></em></div>${done?`<p>${said===1?'你投了投降':said===0&&D.opt.noyield?'已自動投不投降':said===0?'你投了不投降':'已送出'}，滿 ${VOTE.need} 票才會投降</p>`:'<div><button data-v="0">不投降</button><button data-v="1" class="y">投降</button></div>'}`;e.classList.add('on');$('hud').classList.add('voting')}
  const s=Math.max(0,Math.ceil(v.until-S.t))+' 秒',t=e.querySelector('em');if(t.textContent!==s)t.textContent=s}
// ---------------- score and items of everybody
export const boardOn=()=>$('board').classList.contains('on');
export function boardOpen(){if(!D.sim()||!D.me()||D.sim().over)return;$('board').classList.add('on');next=0;boardTick(0)}
export function boardClose(){$('board').classList.remove('on')}
/** Twice a second while it is open; the match goes on behind it. */
export function boardTick(dt){if(!boardOn())return;const S=D.sim();if(S.over){boardClose();return}next-=dt;if(next>0)return;next=.5;
  const own=D.me().team,N=S.teams.length,team=T=>{const L=S.heroes.filter(h=>h.team===T),sum=k=>L.reduce((n,h)=>n+(h[k]||0),0);
    return`<section class="t${D.side(T)}"><h3>${D.tname(T)}<span>擊倒 ${S.score[T]}</span></h3>${L.map(h=>`<div class="bp${h===D.me()?' me':''}${h.dead?' x':''}"><u><img src="${D.img(h.hero)}" alt=""><b>${h.lvl}</b></u><p>${HEROES[h.hero].name}<small${h.nick&&h!==D.me()?' translate="no"':''}>${h===D.me()?'你':h.nick?esc(h.nick):'機器人'}</small></p><strong>${h.k} / ${h.d} / ${h.a}<small>${S.horn?`帶回 ${h.brought||0}`:`小兵 ${h.cs}`}</small></strong><span>${Array.from({length:BAG},(_,i)=>h.bag[i]?`<img src="${D.item(h.bag[i])}" alt="">`:'<i></i>').join('')}</span></div>`).join('')}</section>`};
  const html=S.teams.map((_,i)=>team((own+i)%N)).join('');const b=$('bdt');if(b._h!==html){b._h=html;b.innerHTML=html;b.className=N>2?'trio':S.heroes.length<=2?'duo':''}}
