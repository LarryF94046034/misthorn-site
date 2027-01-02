// What the player sees and presses of the quick messages: the column of buttons, the two panels, the lines beside the map, the marks in the world and on the map, emotes over the heads, and who is muted.
// Knows nothing of the rules; those are in talk.js. main.js hands in what it needs once (talkInit) and binds every match (talkBind).
import { SAY, EMO, PINGS, SAYS, EMOS, SAY_SET, EMO_SET, TALK, chosen, fitting, mayTalk, sayNo, emoNo } from './talk.js';
import { HEROES } from './data.js';import { kbd } from './keys.js';
const $=i=>document.getElementById(i),pic=n=>`assets/ui/${n}.webp`,esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let D,S,me,team,open='',hold=0,pins=[],faces=new Map,muted=new Set,opt={say:1,emo:'all'},mine={say:[],emo:[]};const imgs={};
const img=n=>{let i=imgs[n];if(!i){i=imgs[n]=new Image;i.src=pic(n)}return i},ready=i=>i.complete&&i.naturalWidth;
/** d: {cfg, store, sfx, send(k,i,x,z), place(name, then), spot(), note(text)} */
export function talkInit(d){D=d;opt={say:d.store.get('talk',1),emo:d.store.get('emo','all')};mine={say:chosen(d.cfg.say,SAY.filter(s=>!PINGS.includes(s.id)),SAYS,SAY_SET),emo:chosen(d.cfg.emo,EMO,EMOS,EMO_SET)};
  $('talk').innerHTML=PINGS.map((p,n)=>{const s=SAY[sayNo(p)];return`<button data-p="${p}" style="--c:${s.call}" aria-label="${s.name}，按住可在地圖上標記"><img src="${pic(s.icon)}" alt="">${kbd(['3','4','5'][n])}</button>`}).join('')+`<button data-o="say" aria-label="快捷訊息"><img src="${pic('q_msg')}" alt="">${kbd('m')}</button><button data-o="emo" aria-label="表情"><img src="${pic('e_hi')}" alt="">${kbd('k')}</button>`;
  for(const b of $('talk').children){const p=b.dataset.p,was={};
    b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!me)return;b.classList.add('dn');was.open=open===b.dataset.o;was.held=false;if(p)hold=setTimeout(()=>{was.held=true;b.classList.remove('dn');mark(p)},320);else panel(b.dataset.o)});
    // released on an entry of the panel: chosen in one stroke; released on the button itself: the panel stays open
    const up=e=>{clearTimeout(hold);if(!b.classList.contains('dn'))return;b.classList.remove('dn');if(e.type==='pointercancel')return;if(p){if(!was.held)say(p);return}const t=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-t]');if(t)pick(t.dataset.t);else if(was.open)panel('')};
    b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.onclick=e=>{if(!e.detail&&me)p?say(p):panel(open===b.dataset.o?'':b.dataset.o)}}
  $('tpan').onclick=e=>{const t=e.target.closest('[data-t]');if(t)pick(t.dataset.t)};
  document.addEventListener('pointerdown',e=>{if(open&&!e.target.closest?.('#talk,#tpan'))panel('')},true)}
/** A new match. alone: nobody else on the own side, so there is nobody to talk to. */
export function talkBind(sim,hero){S=sim;me=hero;team=hero.team;pins=[];faces.clear();muted=new Set;$('says').innerHTML='';panel('');const alone=!sim.heroes.some(u=>u!==hero&&u.team===team);for(const b of $('talk').children)b.hidden=alone&&b.dataset.o!=='emo'}
function panel(k){if(open===k)return;open=k;const e=$('tpan');e.className=k;for(const b of $('talk').children)b.classList.toggle('on',!!k&&b.dataset.o===k);if(!k)return;D.sfx('ui');
  const L=k==='say'?fitting(mine.say,S).map(i=>({i,t:SAY[sayNo(i)].text,p:SAY[sayNo(i)].icon})):mine.emo.map(i=>({i,t:EMO[emoNo(i)].name,p:'e_'+i}));
  e.innerHTML=L.map((x,n)=>`<button data-t="${x.i}"><img src="${pic(x.p)}" alt=""><span>${x.t}</span><kbd>${n+1}</kbd></button>`).join('')}
const pick=id=>{const k=open;panel('');k==='emo'?send('f',emoNo(id)):say(id)};
function send(k,i,x,z){if(!me||S.over)return;if(!mayTalk(S,me)){D.sfx('deny');D.note('訊息太快了，等一下再傳');return}if(k==='f'&&me.dead)return;D.send(k,i,x,z)}
const say=(id,at)=>send('m',sayNo(id),at?.[0],at?.[1]);
const mark=p=>{panel('');D.place(`點選要標記「${SAY[sayNo(p)].name}」的位置，點其他地方取消`,(x,z)=>say(p,[x,z]))};
/** true: the key belonged to the messages. On a keyboard the calls go to the place under the mouse. */
export function talkKey(k,raw=k){const n=+k;if(open){const n=+raw;if(k==='escape'){panel('');return true}if(n>=1){const b=$('tpan').children[n-1];if(b){pick(b.dataset.t);return true}}}
  if(!me)return false;const b=k==='m'?'say':k==='k'?'emo':n>=3&&n<=5?PINGS[n-3]:'';if(!b)return false;const e=[...$('talk').children].find(x=>(x.dataset.o||x.dataset.p)===b);if(e.hidden)return true;if(e.dataset.o)panel(open===b?'':b);else say(b,D.spot());return true}
const ultText=n=>n<0?'大招還沒解鎖':n?`大招還要 ${n} 秒`:'大招好了';
export function talkEvent(e){const u=S.heroes.find(h=>h.id===e.id);if(!u||muted.has(u.id))return;const own=u.team===team;
  if(e.t==='emote'){if(opt.emo==='off'||opt.emo==='team'&&!own)return;faces.set(u.id,{n:'e_'+EMO[e.i].id,at:S.t});if(S.visible(u,team))D.sfx('emote',Math.min(1,D.vol(u.x,u.z)));return}
  if(!own||!opt.say&&u!==me)return;const s=SAY[e.i],l=document.createElement('div');l.className='sl';l.style.setProperty('--c',s.call||'#d8cfae');
  l.innerHTML=`<img src="${pic('p_'+u.hero)}" alt=""><b${u.nick&&u!==me?' translate="no"':''}>${u===me?'你':esc(u.nick||HEROES[u.hero].name)}</b><i style="background-image:url(${pic(s.icon)})"></i><span>${s.ult?ultText(e.n):s.text}</span>`;const b=$('says');while(b.children.length>2)b.firstChild.remove();b.append(l);setTimeout(()=>l.remove(),TALK.line*1000);
  if(s.call){pins=pins.filter(p=>p.id!==u.id);pins.push({id:u.id,x:e.x,z:e.z,c:s.call,n:s.icon,at:S.t})}D.sfx(s.call?s.id==='back'?'pingbad':'ping':'msg',.9)}
/** Marks on the small map; X and Z turn metres into its pixels. */
export function talkMap(x,X,Z){for(const p of pins){const q=(S.t-p.at)%1.1/1.1,a=X(p.x),b=Z(p.z),i=img(p.n);x.strokeStyle=p.c;x.lineWidth=3;x.globalAlpha=1-q;x.beginPath();x.arc(a,b,8+q*16,0,7);x.stroke();x.globalAlpha=1;x.fillStyle='rgba(12,16,12,.8)';x.beginPath();x.arc(a,b,10,0,7);x.fill();x.lineWidth=2;x.stroke();if(ready(i))x.drawImage(i,a-8,b-8,16,16)}}
/** Marks in the world, or at the rim of the free middle of the screen when the place is out of sight. v: {prj, y(x,z), u, w, h, fx, fz} */
export function talkDraw(O,v){pins=pins.filter(p=>S.t-p.at<TALK.pin);
  for(const p of pins){const t=S.t-p.at;let [x,y,k]=v.prj(p.x,v.y(p.x,p.z)+.3,p.z);const off=!k||x<v.w*.12||x>v.w*.86||y<v.h*.12||y>v.h*.84,i=img(p.n),r=19*v.u*(t<.18?.5+t/.18*.7:1.2-Math.min(.2,(t-.18)*1.2));O.globalAlpha=Math.min(1,(TALK.pin-t)*2);
    if(off){const dx=p.x-v.fx,dz=(p.z-v.fz)*.8,l=Math.hypot(dx,dz)||1;x=v.w/2+dx/l*v.w*.30;y=v.h/2+dz/l*v.h*.29;const a=Math.atan2(y-v.h/2,x-v.w/2);O.fillStyle=p.c;O.beginPath();O.moveTo(x+Math.cos(a)*r*1.62,y+Math.sin(a)*r*1.62);O.lineTo(x+Math.cos(a+.5)*r*1.12,y+Math.sin(a+.5)*r*1.12);O.lineTo(x+Math.cos(a-.5)*r*1.12,y+Math.sin(a-.5)*r*1.12);O.fill()}
    else{const q=t%1.1/1.1;O.strokeStyle=p.c;O.lineWidth=3*v.u;const g=O.globalAlpha;O.globalAlpha=g*(1-q);O.beginPath();O.ellipse(x,y,(16+q*44)*v.u,(10+q*28)*v.u,0,0,7);O.stroke();O.globalAlpha=g;const h=S.heroes.find(h=>h.id===p.id);if(!h.dead&&Math.hypot(h.x-p.x,h.z-p.z)<1.6)x-=62*v.u; /* beside a hero who called to its own place, not over it */y-=40*v.u;O.fillStyle=p.c;O.beginPath();O.moveTo(x-7*v.u,y+r*.8);O.lineTo(x+7*v.u,y+r*.8);O.lineTo(x,y+r+13*v.u);O.fill()}
    O.fillStyle='rgba(14,20,15,.86)';O.strokeStyle=p.c;O.lineWidth=2.5*v.u;O.beginPath();O.arc(x,y,r,0,7);O.fill();O.stroke();if(ready(i))O.drawImage(i,x-r*.78,y-r*.78,r*1.56,r*1.56);O.globalAlpha=1}}
/** White speech bubble whose tail ends at 0,0; w wide and h high above it. The faces in it are made for white. */
export function bubble(O,w,h,k){const t=11*k,r=Math.min(w,h)*.34,l=-w/2,b=-t,a=b-h;O.beginPath();O.moveTo(l+r,a);O.arcTo(l+w,a,l+w,b,r);O.arcTo(l+w,b,l,b,r);O.lineTo(9*k,b);O.quadraticCurveTo(5*k,-4*k,0,0);O.quadraticCurveTo(-3*k,-5*k,-6*k,b);O.arcTo(l,b,l,a,r);O.arcTo(l,a,l+w,a,r);O.closePath();O.lineJoin='round';O.lineWidth=7*k;O.strokeStyle='rgba(20,14,8,.28)';O.stroke();O.lineWidth=4*k;O.strokeStyle='#3a2216';O.stroke();O.fillStyle='#fff';O.fill()}
/** The emote of a hero whose name is drawn at x,y. */
export function talkFace(O,u,x,y,k){const f=faces.get(u.id);if(!f)return;const t=S.t-f.at;if(t>TALK.show){faces.delete(u.id);return}const i=img(f.n);if(!ready(i))return;const z=t<.16?.3+t/.16*.86:1.16-Math.min(.16,(t-.16)*1.1),s=60*k;O.save();O.globalAlpha=Math.min(1,(TALK.show-t)*4);O.translate(x,y);O.scale(z,z);bubble(O,74*k,64*k,k);const hop=Math.abs(Math.sin(Math.min(t,1.6)*5))*3*k;O.translate(0,-43*k-hop);O.rotate(Math.sin(t*9)*.07*Math.max(0,1-t/1.6));O.drawImage(i,-s/2,-s/2,s,s);O.restore()}
let was=null;export function talkTick(){const w=!mayTalk(S,me);if(w!==was){was=w;$('talk').classList.toggle('wait',w)}}
/** Lines of the pause sheet. people: heroes other players steer. */
export const talkSheet=people=>`<span>隊友訊息</span><div class="seg txt" id="tsay">${[[1,'顯示'],[0,'關閉']].map(([k,n])=>`<button data-k="${k}" class="${opt.say===k?'on':''}">${n}</button>`).join('')}</div><span>表情</span><div class="seg txt" id="temo">${[['all','全部'],['team','只看隊友'],['off','關閉']].map(([k,n])=>`<button data-k="${k}" class="${opt.emo===k?'on':''}">${n}</button>`).join('')}</div>${people.length?`<span>靜音玩家</span><div class="mutes" id="tmute">${people.map(u=>`<button data-u="${u.id}" class="${muted.has(u.id)?'on':''}" aria-pressed="${muted.has(u.id)}"><img src="${pic('p_'+u.hero)}" alt=""><span>${esc(u.nick||HEROES[u.hero].name)}</span></button>`).join('')}</div>`:''}`;
export function talkSheetBind(){const seg=(id,f)=>{const s=$(id);if(s)s.onclick=e=>{const b=e.target.closest('button');if(!b)return;f(b.dataset.k);for(const o of s.children)o.classList.toggle('on',o===b)}};seg('tsay',k=>{opt.say=+k;D.store.set('talk',opt.say)});seg('temo',k=>{opt.emo=k;D.store.set('emo',k)});
  const m=$('tmute');if(m)m.onclick=e=>{const b=e.target.closest('button');if(!b)return;const id=+b.dataset.u,on=!muted.has(id);on?muted.add(id):muted.delete(id);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);if(on){faces.delete(id);pins=pins.filter(p=>p.id!==id)}}}
