// Keys of the computer version. The game only knows its own names of the actions (the first column); this table stands between them and the keyboard, so nothing else has to know what the player has chosen.
// The right and the middle mouse button count as keys (`mouse2`, `mouse1`).
// Kept in the browser of this computer: it has nothing to do with the account, and a phone has no use for it.
export const ACTS=[['w','向上走'],['s','向下走'],['a','向左走'],['d','向右走'],[' ','普通攻擊'],['q','技能一'],['e','技能二'],['r','大招'],['f','戰技'],['c','治癒'],['v','閃現'],['b','回城'],['p','商店'],
  ['t','載具技能一'],['y','載具技能二'],['x','搭潛艇'],['g','下車'],['1','優先打塔'],['z','自動打英雄'],['3','訊息：進攻'],['4','訊息：撤退'],['5','訊息：集合'],['m','其他訊息'],['k','表情'],['n','機器人載具'],['u','更換載具'],['h','號角'],['l','睡眠'],['o','取消瞄準']];
/** Two layouts to start from; an action that is not listed lies on the key of its own name.
 * wasd: as in League of Legends with WASD: right button, E and R for the skills, Q and F for the two spells, C cancels. Everything needed in a fight is within reach of the left hand, and Shift and Ctrl stay free: in a browser they open sticky keys and close the tab.
 * click: the layout from before, for players who walk with the right button. */
export const SETS={wasd:{q:'mouse2',f:'q',v:'f',c:'v',o:'c',y:'g',g:'x',x:'z',z:'2',l:'y'},click:{}};
const OWN=new Set(ACTS.map(a=>a[0])),FIXED=new Set(['escape','enter','tab','shift','control','alt','meta','capslock','contextmenu','process','unidentified','dead']);
let mine={},back={},set='wasd';
const at=k=>mine[k]??SETS[set][k]??k,index=()=>{back={};for(const[k]of ACTS)back[at(k)]=k};
/** v: {set, own: {action: key}}. Before there were two layouts only the changes to `click` were saved, so whoever had changed something keeps that layout.
 * What was saved may be damaged: unknown keys are dropped, and two actions on one key would make one of them unusable. */
export function keysLoad(v){const o=v&&typeof v==='object'?v:{},own=o.set?o.own||{}:o;mine={};set=SETS[o.set]?o.set:Object.keys(own).length?'click':'wasd';for(const[k]of ACTS)if(typeof own[k]==='string'&&own[k]!==at(k)&&usable(own[k]))mine[k]=own[k];if(new Set(ACTS.map(([k])=>at(k))).size<ACTS.length)mine={};index()}
export const keysSaved=()=>({set,own:{...mine}});
/** Starts again from one of the layouts. */
export const keysSet=n=>keysLoad({set:n});
/** Which layout is in use, as long as nothing has been changed. */
export const keysNow=()=>Object.keys(mine).length?'':set;
export const usable=k=>k.length>0&&k.length<12&&!FIXED.has(k)&&!/^f\d+$/.test(k);
/** The key that was pressed. While a Chinese input method is on, the browser only reports "Process", so its place on the keyboard has to tell. */
export function rawKey(e){const k=(e.key||'').toLowerCase(),m=/^(?:Key([A-Z])|Digit(\d))$/.exec(e.code||'');return m&&(k==='process'||k.length===1&&k.charCodeAt(0)>127)?(m[1]||m[2]).toLowerCase():e.code==='Space'?' ':k}
/** The game's own key for a pressed one. A key whose action has moved away does nothing any more. */
export const canon=k=>back[k]??(OWN.has(k)?'':k);
/** Puts an action on a key. Whatever was there gets the key that has become free, so no action is ever without one. */
export function bind(act,key){if(!OWN.has(act)||!usable(key))return false;const was=at(act),other=back[key];if(other===act)return true;const put=(a,k)=>{if(k===(SETS[set][a]??a))delete mine[a];else mine[a]=k};put(act,key);if(other)put(other,was);index();return true}
/** The mouse button as a key: '' for the left one, which always attacks and confirms. */
export const mouseKey=e=>e.button===2?'mouse2':e.button===1?'mouse1':'';
const NAMES={' ':'空白鍵',mouse2:'右鍵',mouse1:'中鍵',arrowup:'↑',arrowdown:'↓',arrowleft:'←',arrowright:'→',backspace:'⌫',delete:'Del',insert:'Ins',home:'Home',end:'End',pageup:'PgUp',pagedown:'PgDn'};
const label=k=>NAMES[k]||k.toUpperCase().replace(/[<>&"]/g,c=>`&#${c.charCodeAt(0)};`);
/** What to write on a button. */
export const cap=act=>label(at(act));
/** The right button walks when it has no action of its own. */
export const rightWalks=()=>!back.mouse2;
/** 'WASD' or what the player has made of it. */
export const walkCap=()=>['w','a','s','d'].map(cap).join('')+(rightWalks()?' 或右鍵':'');
export const kbd=act=>`<kbd data-cap="${act}">${cap(act)}</kbd>`;
/** After a change the labels that are on the screen follow, without building the buttons again. */
export const relabel=()=>{for(const e of document.querySelectorAll('kbd[data-cap]'))e.innerHTML=cap(e.dataset.cap)};
index();
