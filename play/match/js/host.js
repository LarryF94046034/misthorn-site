// Bridge to the Godot lobby. The match page never knows which shell it runs in: Android WebView, a desktop browser started by Godot, or no shell at all.
const q=new URLSearchParams(location.search);
export const hosted=q.has('host');
/** Settings chosen in the lobby: {hero,spell,diff,route[],skin,name,quality,vol,auto}. They travel in the hash, which is never sent to a server. */
export const cfg=(()=>{if(!hosted)return{};try{return JSON.parse(decodeURIComponent(location.hash.slice(1)))||{}}catch{return{}}})();
// The web version shows this page in a frame of its own site and answers itself (game/web/lobby/app.js).
if(q.get('host')==='web'&&parent!==window)try{window.MistHost=parent.mistWeb(window)}catch{}
const HOST='/__host?key='+(q.get('key')||'');
/** The game on this computer has gone on without this page (410): another match has begun, or the player has given this one up there. */
let over=false,onOver=null;const ended=r=>{if(r.status===410&&!over){over=true;onOver?.()}return r};
export const whenOver=f=>{onOver=f;if(over)setTimeout(f)};
export function send(type,data={}){if(!hosted||over)return;const s=JSON.stringify({type,...data});try{if(window.MistHost)window.MistHost.post(s);else fetch(HOST,{method:'POST',body:s,keepalive:true}).then(ended).catch(()=>{})}catch{}}
const inbox={};let polling=false;
/** Messages from the lobby. The phone shell calls mistMsg directly; a desktop browser has to ask for them. */
export function listen(type,fn){inbox[type]=fn;if(!hosted||window.MistHost||polling)return;polling=true;const ask=async()=>{try{if(over)return;const r=ended(await fetch(HOST));if(r.ok)for(const m of await r.json())window.mistMsg(m)}catch{}setTimeout(ask,400)};ask()}
window.mistMsg=m=>{if(m&&Object.hasOwn(inbox,m.type))inbox[m.type](m)};
let pool='';
/** Which music the lobby should play. Only changes are sent. */
export function music(p){if(p!==pool){pool=p;send('music',{pool:p})}}
