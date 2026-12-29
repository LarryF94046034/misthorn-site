// Quick messages, calls on the map and emotes: what can be said, and how often. No free text, so nothing needs a filter and everybody reads it in their own words.
import { UNLOCK } from './data.js';
// Messages go to the own team only; emotes float over the hero and are seen by everybody who sees the hero. Shared by the match, the lobby (export_data.mjs) and Node.
// only: just where it means something ('horn', 'ride', 'rift'); no: not in that mode.
// The number of an entry travels between devices and is stored in saves: add new ones at the end, never reorder.
// call: marks a place on the map (the hero's own one unless another was picked). bots: computer players of the own side act on it.
export const SAY=[
  {id:'att',name:'進攻',text:'發起進攻！',icon:'q_att',call:'#ffb04a',bots:'go'},
  {id:'back',name:'撤退',text:'快撤退！',icon:'q_back',call:'#ff5a4a',bots:'back'},
  {id:'grp',name:'集合',text:'到這裡集合！',icon:'q_grp',call:'#4fe3d0',bots:'go'},
  {id:'help',name:'求援',text:'需要支援！',icon:'q_help',call:'#ff7ad0',bots:'go'},
  {id:'way',name:'趕去',text:'我馬上到',icon:'q_go'},
  {id:'def',no:'horn',name:'守塔',text:'守住防禦塔！',icon:'q_def',call:'#8fc8ff',bots:'go'},
  {id:'push',no:'horn',name:'推塔',text:'一起推塔！',icon:'q_push',call:'#ffb04a',bots:'go'},
  {id:'bush',name:'草叢',text:'小心草叢！',icon:'q_bush',call:'#9fe060'},
  {id:'miss',name:'消失',text:'敵人不見了',icon:'q_miss',call:'#ffe06a'},
  {id:'boss',only:'rift',name:'古獸',text:'準備打苔背古獸',icon:'q_go'},
  {id:'horn',only:'horn',name:'霧角',text:'去搶霧角！',icon:'q_go'},
  {id:'ride',only:'ride',name:'載具',text:'去搶載具！',icon:'q_go'},
  {id:'ult',name:'大招',text:'大招好了',icon:'q_att',ult:true},
  {id:'low',name:'回補',text:'我先回去補血',icon:'q_def'},
  {id:'farm',name:'發育',text:'先發育，別急',icon:'q_msg'},
  {id:'thx',name:'謝謝',text:'謝謝！',icon:'q_msg'},
  {id:'nice',name:'稱讚',text:'幹得好！',icon:'q_msg'},
  {id:'sorry',name:'抱歉',text:'抱歉，我的錯',icon:'q_msg'},
  {id:'mine',name:'交給我',text:'交給我',icon:'q_msg'},
  {id:'ok',name:'收到',text:'收到',icon:'q_msg'},
  {id:'up',name:'打氣',text:'別放棄，還能贏！',icon:'q_msg'},
  {id:'wait',name:'等等',text:'等等我',icon:'q_msg'}];
export const EMO=[['hi','嗨'],['joy','開心'],['laugh','大笑'],['cry','哭哭'],['mad','生氣'],['shock','嚇到'],['love','愛你'],['good','讚'],['cool','耍帥'],['sleep','想睡'],['think','疑惑'],['sweat','冒汗'],['please','拜託'],['cheer','慶祝'],['fear','發抖'],['smug','得意']].map(([id,name])=>({id,name}));
export const PINGS=['att','back','grp']; // always at hand, the rest is chosen in the lobby
export const SAYS=8,EMOS=6,SAY_SET=['help','way','bush','miss','ult','thx','nice','sorry'],EMO_SET=['hi','laugh','good','cry','mad','shock'];
export const sayNo=id=>SAY.findIndex(s=>s.id===id),emoNo=id=>EMO.findIndex(s=>s.id===id);
/** A saved choice, whatever it looks like, as exactly n known ids. */
export const chosen=(list,all,n,std)=>{const ok=[...new Set((Array.isArray(list)?list:[]).filter(i=>all.some(a=>a.id===i)))];for(const i of[...std,...all.map(a=>a.id)])if(ok.length<n&&!ok.includes(i))ok.push(i);return ok.slice(0,n)};
/** The messages that make sense in this match; gaps are filled, those made for the mode first. */
export function fitting(ids,S){const is=k=>k==='ride'?!!S.mode.rides&&!S.mode.fleet:S.mode.id===k,ok=s=>(!s.only||is(s.only))&&(!s.no||!is(s.no)),A=SAY.filter(s=>ok(s)&&!PINGS.includes(s.id)),L=ids.filter(i=>A.some(s=>s.id===i));for(const s of[...A.filter(s=>s.only&&s.only!=='ride'),...A])if(L.length<ids.length&&!L.includes(s.id))L.push(s.id);return L}
// gap: seconds between two, max: how many in a row, back: seconds until one more is free again, show/pin: how long an emote / a mark stays, heed: how long bots act on a call, far: from how far they come
export const TALK={gap:.8,max:4,back:3.5,show:2.8,pin:6,line:5,heed:8,far:48};
/** What a hero may still say. Counted inside the simulation, so every device counts alike and a changed client cannot flood the others. */
export function mayTalk(S,u){const b=u.say;return!b||(Math.min(TALK.max,b.n+(S.t-b.t)/TALK.back)>=1&&S.t-b.t>=TALK.gap)}
/** k: 'm' message, 'f' emote. Changes nothing but the budget and, for calls of a player, what the bots of the side do for a moment. */
export function talk(S,u,k,i,x,z){const what=(k==='f'?EMO:SAY)[i];if(!what||k==='f'&&u.dead||!mayTalk(S,u))return false;const b=u.say||{n:TALK.max,t:S.t};u.say={n:Math.min(TALK.max,b.n+(S.t-b.t)/TALK.back)-1,t:S.t};
  if(k==='f'){S.emit('emote',{id:u.id,i});return true}
  const here=!Number.isFinite(x)||!Number.isFinite(z),m=S.map,X=here?u.x:Math.max(m.x0,Math.min(m.x0+(m.nx-1)*m.cell,x)),Z=here?u.z:Math.max(m.z0,Math.min(m.z0+(m.nz-1)*m.cell,z));
  S.emit('say',{id:u.id,team:u.team,i,x:X,z:Z,n:what.ult?(u.lvl<UNLOCK.s2?-1:Math.ceil(Math.max(0,u.cds[1]||0))):0});
  if(what.bots&&u.human){S.call[u.team]={k:what.bots,x:X,z:Z,until:S.t+TALK.heed};
    if(what.bots==='go'){let who=null,bd=TALK.far;for(const h of S.heroes)if(h.team===u.team&&!h.human&&!h.dead&&!h.held&&h.hp>h.maxhp*.45){const d=Math.sqrt((h.x-X)**2+(h.z-Z)**2);if(d<bd){bd=d;who=h}}if(who)talk(S,who,'m',sayNo(bd>9?'way':'ok'))}}
  return true}
