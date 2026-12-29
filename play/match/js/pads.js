// Where the buttons of a match are. The table holds the places they have by themselves (the same numbers as in css/ui.css), the lobby's editor (godot/ui/pad_editor.gd) draws from it,
// and a player's own layout only names the buttons that were moved: {id: [side, across, edge, down, size]}.
// side: 0 left, 1 middle, 2 right. edge: 0 top, 2 bottom. across/down: from there to the middle of the button, in the units of the page (--u), so a layout fits every screen. size: percent.
// Phone and computer have a layout each. Nothing here reaches the simulation.
export const DEVICES=['touch','desk'],SIZES=[70,150];
/** id: [name, side, across, edge, down, width, height, when, only on this device]. when: '' always, 'foot' or 'ride' only then. The places of the middle group differ: see `desk`. */
export const PADS={
 stick:['移動搖桿',0,118,2,100,124,124,'','touch'],
 k9:['普通攻擊',2,78,2,66,104,104,''],k0:['技能一',2,177,2,47,66,66,''],k3:['技能二',2,167,2,121,66,66,''],k1:['大招',2,97,2,167,74,74,''],k2:['戰技',2,236,2,104,52,52,''],
 pr1:['攻擊防禦塔',2,123,2,27,36,36,''],pr2:['攻擊英雄',2,33,2,27,36,36,''],
 k4:['治療',1,48,2,37,48,48,''],k5:['閃現',1,104,2,37,48,48,''],recall:['回城',1,-206,2,37,48,48,''],blow:['吹響號角',1,-51,2,98,110,44,'foot'],
 in:['上車',2,174,2,196,72,72,'foot'],zz:['睡眠',2,241,2,165,58,58,'foot'],
 k6:['載具技能一',2,174,2,194,64,64,'ride'],k7:['載具技能二',2,241,2,225,58,58,'ride'],off:['下車',2,237,2,163,46,46,'ride'],
 mini:['小地圖',0,76,0,76,132,132,''],wheels:['機器人載具',0,201,0,32,99,44,''],gold:['金幣與商店',0,47,0,227,75,34,''],quick:['推薦購買',0,152,0,229,100,49,''],deal:['交換與撿取',0,157,0,285,110,49,''],
 tools:['戰績與選單',2,92,0,27,163,38,''],talk:['快捷訊息',2,30,0,167,41,221,''],
};
/** The middle group stands a little further right on a computer. */
export const DESK={k4:62,k5:118,recall:-192,blow:-37};
/** What the style sheet does to a button that was never moved. l: the joystick keeps its distance from the notch. c: the second column beside the map moves with the map. p: the pad moves with the right edge. m: the middle row hangs at a share of the width, not at the middle. */
export const WITH={stick:'l',wheels:'c',quick:'c',deal:'c',recall:'m',blow:'m',k4:'m',k5:'m',...Object.fromEntries(['k9','k0','k1','k2','k3','k6','k7','pr1','pr2','in','zz','off'].map(k=>[k,'p']))},MID={touch:[-.055,51.3],desk:[-.04,37.3]};
/** How far an untouched button stands from its place in the table, to the right, in units. */
export const drift=(id,dev,{W,u,sl=0,sr=0})=>{const g=WITH[id];return g==='l'?sl/u:g==='c'?Math.max(10,sl/u)-10:g==='p'?12-Math.max(12,sr/u):g==='m'?MID[dev][0]*W/u+MID[dev][1]:0};
/** Pixels of a button where the page has it by itself. */
export const homeBox=(id,dev,scr)=>{const v=home(id,dev);v[1]+=(v[0]===2?-1:1)*drift(id,dev,scr);return boxOf(id,v,scr)};
export const home=(id,dev)=>{const p=PADS[id];return[p[1],dev==='desk'&&DESK[id]!=null?DESK[id]:p[2],p[3],p[4],100]};
const num=(v,a,b)=>Number.isFinite(v)?Math.min(b,Math.max(a,Math.round(v))):null;
/** A layout as it may be used: known buttons, numbers within reason. It comes from a save. */
export function cleanPads(o,dev){const out={};if(o&&typeof o==='object')for(const id in PADS){const a=o[id];if(!Array.isArray(a)||PADS[id][8]&&PADS[id][8]!==dev)continue;const v=[num(a[0],0,2),num(a[1],-1500,1500),num(a[2],0,2),num(a[3],0,900),num(a[4]??100,...SIZES)];if(v.every(x=>x!=null)&&v[2]!==1)out[id]=v}return out}
/** The layout for a hero: the hero's own, else that of the class, else the common one. null: none was made. */
export function padsFor(all,dev,hero,role){const s=all?.[dev];if(!s||typeof s!=='object')return null;const o=s['h:'+hero]||s['r:'+role]||s.all;return o?cleanPads(o,dev):null}
/** Pixels of a button on a screen: {l,t,w,h,s}. It never leaves the screen or the safe area. */
export function boxOf(id,v,{W,H,u,sl=0,sr=0,st=0,sb=0}){const s=v[4]/100,w=PADS[id][5]*s*u,h=PADS[id][6]*s*u,x=(v[0]===0?0:v[0]===1?W/2:W)+(v[0]===2?-1:1)*v[1]*u,y=v[2]===0?v[3]*u:H-v[3]*u,fit=(c,n,a,b)=>Math.max(a,Math.min(b-n,c-n/2));return{l:fit(x,w,sl,W-sr),t:fit(y,h,st,H-sb),w,h,s}}
const FREE=['recall','blow','k4','k5'],PANEL=262,TALL=226;
/** Puts the buttons of the page where the player wants them; everything else keeps the place the style sheet gives it. Returns the middle of the joystick's home, or null.
 *  Buttons of the middle group move into #pad, because their own row is laid out by its contents. */
export function placePads(own,scr,doc=document){const $=i=>doc.getElementById(i),pad=$('pad'),me=$('me'),{W,H,u,sl=0,sr=0,st=0,sb=0}=scr,left=W-Math.max(12*u,sr)-14*u-PANEL*u,top=H-Math.max(14*u,sb)-TALL*u;let stick=null;
  for(const id in PADS){const el=$(id);if(!el)continue;const v=own?.[id];el.classList.toggle('mv',!!v);
    if(FREE.includes(id)){const at=v?pad:me;if(el.parentNode!==at){if(v||id==='k4'||id==='k5')at.append(el);else at.prepend(el)}}
    if(!v){el.style.removeProperty('--u');for(const k of['--mx','--my','--mr','--mb'])el.style.removeProperty(k);continue}
    const b=boxOf(id,v,scr),inPad=el.parentNode===pad,ox=inPad?left:0,oy=inPad?top:0,pw=inPad?PANEL*u:W,ph=inPad?TALL*u:H;
    if(id==='stick'){el.style.setProperty('--u',u*b.s+'px');stick=[b.l+b.w/2,b.t+b.h/2,b.s];el.style.setProperty('--mx',stick[0]+'px');el.style.setProperty('--my',stick[1]+'px');continue}
    // the side it hangs on stays put when a word on it grows
    el.style.setProperty('--u',u*b.s+'px');el.style.setProperty('--mx',v[0]===2?'auto':b.l-ox+'px');el.style.setProperty('--mr',v[0]===2?pw-(b.l+b.w-ox)+'px':'auto');el.style.setProperty('--my',b.t-oy+'px')}
  // the middle row was put back one by one: call, way home, picture, bars, spells
  if(me&&!own?.recall&&!own?.blow&&$('blow')?.nextElementSibling!==$('recall')&&$('blow')?.parentNode===me)me.prepend($('blow'));if(me&&!own?.k4&&!own?.k5&&$('k5'))me.append($('k5'));
  // and what stays of it does not close up: a button that was moved leaves its gap, so that nothing moves but what the player moved
  if(me){const gap=k=>k*56*u+'px',a=own?.k4,b=own?.k5;me.style.paddingLeft=gap(own?.recall?1:0);me.style.paddingRight=gap(b?(a?2:1):0);if($('k5'))$('k5').style.marginLeft=a&&!b?gap(1):''}
  const t=own?.talk,p=$('tpan');if(p){p.classList.toggle('mv',!!t);if(t){const b=boxOf('talk',t,scr),r=b.l+b.w/2>W/2;p.style.setProperty('--mx',r?'auto':b.l+b.w+8*u+'px');p.style.setProperty('--mr',r?W-b.l+8*u+'px':'auto');p.style.setProperty('--my',Math.min(b.t,H-250*u)+'px')}}
  return stick}
