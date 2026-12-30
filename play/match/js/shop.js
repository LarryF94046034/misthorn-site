// In-match equipment UI: gold pill, one-tap recommended purchase and the shop. It only reads the simulation and calls buy/sell/license.
// Same layout as the lobby page (godot/ui/pages/forge.gd): tabs per kind of equipment that swipe sideways, tags of which several can be chosen, item grid, crafting tree, details, six slots.
// Second view: the whole order of purchase side by side, every item with its tree; a tap on the number moves it to another place.
import { ANSWER, ITEMS, ITEM_IDS, BAG, PARTS, TAGS, PAGES as KINDS, price, pageOf, marks, canUse, sole, clash } from './items.js';
import { walks, rideIn, RIDES, RIDE_IDS, RIGS, RIG_IDS, rideSkills, rideDamage, rideFormula, rigBlock, gunDamage, ANY, PASS, passCost, holds } from './rides.js';
import { TAGGED, MAGIC, tagHtml } from './skilltags.js';
import { HEROES } from './data.js';
import { num, pct } from './say.js';
import { swiping } from './swipe.js';
const $=i=>document.getElementById(i),img=id=>`assets/ui/i_it_${id}.webp`,lic=k=>`assets/ui/i_lic_${k}.webp`,isRide=id=>id===ANY||id in RIDES,ride=id=>id===ANY?{...PASS,tier:3,cost:passCost(me.hero)}:RIDES[id],licName=id=>id===ANY?PASS.name:RIDES[id].name+'駕照',isRig=id=>id in RIGS,rig=k=>`assets/ui/i_rig_${k}.webp`,NO={own:'已裝備',ride:'搭乘直升機時才能購買',full:'飛彈已滿'};
export const STAT={atk:'攻擊',ap:'魔能',hp:'生命',arm:'物防',mr:'魔防',as:'攻速',crit:'暴擊率',critd:'暴擊傷害',sp:'技能傷害',cdr:'冷卻縮減',ms:'移動速度',ls:'吸血',pen:'物防穿透',mpen:'魔防穿透',mp:'魔力',mpr:'每秒回魔'};
const flat=new Set(['atk','ap','hp','arm','mr','mp','mpr']),TIER={1:'素材',2:'部件',3:'成品',4:'專屬裝備'};
export const statText=st=>Object.entries(st).map(([k,v])=>`${STAT[k]} +${(flat.has(k)?num:pct)(v)}`);
const ALL=KINDS.map(k=>[k,{rec:'推薦',all:'全部'}[k]||PARTS[k]]);
let PAGES=ALL; // without the licences on maps that have no vehicles
let me=null,sim=null,page=0,root=null,sel=null,slot=-1,D={},sig='',built=null;
const tags=new Set(); // an item has to carry every chosen tag
let view=0,rank=null,moved=null; // view 1: the order of purchase. rank: item whose new place is being chosen. moved: item that is on its way there
const mmss=t=>`${t/60|0}:${String(Math.ceil(t%60)%60).padStart(2,'0')}`;
const fits=i=>[...tags].every(t=>ITEMS[i].tags.includes(t)),SHELF=['phys','mag','fight','def','boots','jungle','roam','own','part'];
/** Why an item is of little use: skills grow with attack or with 魔能, never with both. */
export const idle=(h,id)=>{const s=ITEMS[id].st,m=MAGIC[h].has('a');return s.ap&&!m?`${HEROES[h].name}的招式不吃魔能`:s.atk&&m?`${HEROES[h].name}的招式吃魔能，攻擊只加普攻`:''};
/** Items of one page: own hero first on the personal page, then finished items before cheaper ones. */
function list(k){if(k==='ride')return passCost(me.hero)?[ANY,...RIDE_IDS]:RIDE_IDS;if(k==='rig')return RIG_IDS;if(k==='rec')return me.route.filter(fits);if(k==='all')return(MAGIC[me.hero].has('a')?['mag','phys',...SHELF.slice(2)]:SHELF).filter(p=>PAGES.some(([q])=>q===p)).flatMap(p=>list(p).filter(i=>!ITEMS[i].hero||ITEMS[i].hero===me.hero));const l=ITEM_IDS.filter(i=>pageOf(i)===k&&fits(i));return k==='own'?l.sort((a,b)=>(ITEMS[b].hero===me.hero)-(ITEMS[a].hero===me.hero)):k==='part'?l.sort((a,b)=>ITEMS[b].tier-ITEMS[a].tier):l}
export function shopInit(deps){D=deps;view=D.store.get('shopview',0)?1:0;$('quick').onclick=()=>{const b=next();if(b&&!b.wait&&D.act.buy(b.id)){D.sfx('buy');tick(true)}else D.sfx('deny')};$('gold').onclick=()=>toggle();
  $('shop').onclick=e=>{const t=e.target.closest('[data-page],[data-tag],[data-item],[data-node],[data-bag],[data-act],[data-view],[data-jump],[data-rank],[data-to]');if(!t||!me||drag.moved)return;const d=t.dataset;
    if(d.view)show(+d.view);else if(d.jump){D.sfx('ui');focus(d.jump)}else if(d.rank){D.sfx('ui');rank=rank===d.rank?null:d.rank;order()}
    else if(d.to){const id=rank,to=+d.to;rank=null;if(id&&to!==me.route.indexOf(id)&&D.act.order(id,to)){moved=id;D.sfx('buy')}else D.sfx('ui');if(sig!==state())refresh();else order()}
    else if(d.page){D.sfx('ui');go(+d.page)}else if(d.tag){if(d.tag==='all')tags.clear();else if(!tags.delete(d.tag))tags.add(d.tag);D.sfx('ui');fill();mark()}else if(d.item){pick(d.item)}else if(d.node){const c=t.closest('[data-col]');if(c)root=c.dataset.col;sel=d.node;slot=-1;D.sfx('ui');side();if(view){foot();order()}}
    else if(d.bag){const i=+d.bag;if(me.bag[i]){pick(me.bag[i]);slot=i;side();foot();if(view&&me.route.includes(root))focus(root)}}
    else if(d.act==='buy'){D.sfx((isRide(sel)?D.act.license(sel):isRig(sel)?D.act.rig(sel):D.act.buy(sel))?'buy':'deny');refresh()}else if(d.act==='sell'){if(D.act.sell(slot)){D.sfx('buy');slot=-1}refresh()}else if(d.act==='auto'){D.onAuto(D.act.auto(!me.auto));D.sfx('ui');foot()}else if(d.act==='close')toggle(false)}}
export function shopBind(s,m){sim=s;me=m;PAGES=ALL.filter(([k])=>!s||(s.mode.rides||k!=='ride'&&k!=='rig')&&!(s.mode.fleet&&k==='ride')&&!(m&&walks(m)&&(k==='ride'||k==='rig'))&&(s.camps.length||k!=='jungle'));root=sel=m?.route[0]||null;slot=-1;page=0;tags.clear();sig='';built=rank=moved=null;toggle(false)}
export const shopOpen=()=>$('shop').classList.contains('on');
export function toggle(on=!shopOpen()){on=on&&!!me;$('shop').classList.toggle('on',on);if(on){D.sfx('ui');if(built!==me)build();show(view,false);refresh();go(page,false);if(view)focus(goal()||me.route[0],false)}}
const next=()=>sim.next(me),skip=k=>sim.barred(k)||clash(me.bag,k,price(me.bag,k).used),goal=()=>me.route.find(k=>!me.bag.includes(k)&&!me.sold.includes(k)&&!skip(k));
function pick(id){root=sel=id;slot=-1;D.sfx('ui');mark();side();foot();if(view)order()}
// ---------------------------------------------------------------- frame, tabs and sideways paging
function build(){built=me;$('shop').innerHTML=`<div class="shh"><h2>出裝</h2><div class="vw"><button data-view="0">分類</button><button data-view="1">合成樹</button></div><div class="ost"></div><div class="tabs">${PAGES.map(([,n],i)=>`<button data-page="${i}">${n}</button>`).join('')}</div><b id="shg"></b><button class="ico" data-act="close" aria-label="關閉商店">×</button></div>
  <div class="shc">${[['all','全部'],...Object.entries(TAGS)].map(([k,n])=>`<button data-tag="${k}" class="tag t-${k}">${n}</button>`).join('')}</div>
  <div class="shb"><div class="pgw"><p id="shn"></p><div class="pages">${PAGES.map(([k])=>`<div class="grid" data-k="${k}"></div>`).join('')}</div></div><div class="tree"></div><div class="det"></div></div><div class="ord"></div><div class="osb"></div><div class="shf"></div>`;
  const P=$('shop').querySelector('.pages');P.addEventListener('scroll',()=>{if(anim||drag.on)return;const i=Math.round(P.scrollLeft/Math.max(1,P.clientWidth));if(i!==page){page=i;mark()}},{passive:true});
  // Sideways moves of finger and mouse are followed here, up and down is left to the browser (--pan). The page may be turned by 90 degrees on an upright phone, hence D.along.
  P.addEventListener('dragstart',e=>e.preventDefault());P.addEventListener('pointerdown',e=>{drag.moved=false;stop(P);Object.assign(drag,{on:true,x:D.along(e),l:P.scrollLeft})});P.addEventListener('pointermove',e=>{if(!drag.on||!drag.moved&&swiping())return;const dx=D.along(e)-drag.x;if(!drag.moved&&Math.abs(dx)<7)return;drag.moved=true;P.style.scrollSnapType='none';P.scrollLeft=drag.l-dx});
  const up=()=>{if(!drag.on)return;drag.on=false;if(!drag.moved)return;const d=(P.scrollLeft-drag.l)/P.clientWidth;go(Math.max(0,Math.min(PAGES.length-1,page+(Math.abs(d)>.16?Math.sign(d):0))));setTimeout(()=>drag.moved=false,0)};P.addEventListener('pointerup',up);P.addEventListener('pointerleave',up);P.addEventListener('pointercancel',up);fill();bindOrder()}
const drag={on:false,moved:false,x:0,l:0};let anim=0;
function stop(P){if(anim)cancelAnimationFrame(anim);anim=0;P.style.scrollSnapType=''}
function go(i,smooth=true){const P=$('shop').querySelector('.pages');page=i;glide(P,i*P.clientWidth,smooth);mark()}
/** Timed slide instead of the browser's smooth scrolling, which can stall half way while the match keeps the main thread busy. */
function glide(P,b,smooth=true){stop(P);b=Math.max(0,Math.min(P.scrollWidth-P.clientWidth,b));const a=P.scrollLeft;if(smooth&&a!==b){P.style.scrollSnapType='none';const t0=performance.now(),f=t=>{const k=Math.min(1,Math.max(0,(t-t0)/240));P.scrollLeft=a+(b-a)*(1-(1-k)**3);if(k<1)anim=requestAnimationFrame(f);else stop(P)};anim=requestAnimationFrame(f)}else P.scrollLeft=b}
const cell=id=>{if(isRide(id)){const R=ride(id);return`<button data-item="${id}" class="t${R.tier+1}"><img src="${lic(id)}" alt=""><span>${R.name}</span><i data-lic="${id}"></i></button>`}
  if(isRig(id))return`<button data-item="${id}" class="t3"><img src="${rig(id)}" alt=""><span>${RIGS[id].name}</span><i data-rig="${id}"></i></button>`;
  const it=ITEMS[id],mine=canUse(me.hero,id);return`<button data-item="${id}" class="t${it.tier}${mine?'':' far'}"><img src="${img(id)}" alt=""><em>${marks(it.tags).map(t=>`<u class="t-${t}"></u>`).join('')}</em>${it.hero?`<s style="background-image:url(assets/ui/p_${it.hero}.webp)"></s>`:''}<span>${it.name}</span><i data-cost="${id}"></i></button>`};
function fill(){for(const g of $('shop').querySelectorAll('.grid')){const l=list(g.dataset.k);g.innerHTML=l.length?l.map(cell).join(''):`<p class="none">${tags.size>1?'沒有同時符合這些標籤的裝備':'這一頁沒有這個標籤的裝備'}</p>`}}
/** Highlights only; the grids are not rebuilt, so scroll positions survive. */
function mark(){const s=$('shop');s.classList.toggle('rd',['ride','rig'].includes(PAGES[page][0]));s.querySelectorAll('[data-page]').forEach((b,i)=>{const on=i===page;if(on&&!b.classList.contains('on')){const T=b.parentNode;T.scrollLeft=b.offsetLeft-T.clientWidth/2+b.offsetWidth/2}b.classList.toggle('on',on)});s.querySelectorAll('[data-tag]').forEach(b=>b.classList.toggle('on',b.dataset.tag==='all'?!tags.size:tags.has(b.dataset.tag)));
  s.querySelectorAll('.grid button').forEach(b=>{const k=b.dataset.item;b.classList.toggle('on',k===root);b.classList.toggle('own',me.bag.includes(k)||me.lic.includes(k)||me.lic.includes(ANY)&&isRide(k)||me.rig.includes(k))})}
const state=()=>me.bag.join()+me.lic.join()+me.rig.join()+(isRig(sel)?rigBlock({...me,gold:1e9},sel):'')+me.auto+me.route.join()+me.sold.join();
function refresh(){sig=state();mark();side();foot();if(view)order(true);tick(true)}
// ---------------------------------------------------------------- crafting tree
/** Lays out the recipe: leaves share the width evenly, every parent sits above the middle of its parts. */
function layout(id,whole=false){const N=[],E=[],have=[...me.bag];let leaf=0;const walk=(k,d,up)=>{const n={k,d,own:false};if(d||whole){const i=have.indexOf(k);if(i>=0){have.splice(i,1);n.own=true}}n.own||=!!up?.own;N.push(n);const c=ITEMS[k].from.map(f=>walk(f,d+1,n));n.x=c.length?c.reduce((a,b)=>a+b.x,0)/c.length:leaf+++.5;for(const b of c)E.push([n,b]);return n};walk(id,0,null);for(const n of N)n.x/=leaf;return{N,E,deep:Math.max(...N.map(n=>n.d))}}
/** Lines and pictures of a recipe. In the order of purchase the item itself can be there already, so it is marked too. */
function treeHtml(id,whole=false){const{N,E,deep}=layout(id,whole),Y=d=>(whole?[18,52.5,84.5]:[13,50,86])[d]+(deep<2&&d?10:0),on=n=>n.k===sel&&(!whole||id===root);
  return`<div class="tr">${deep?`<svg viewBox="0 0 100 100" preserveAspectRatio="none">${E.map(([a,b])=>`<path class="${b.own?'own':''}" d="M${a.x*100} ${Y(a.d)}V${(Y(a.d)+Y(b.d))/2}H${b.x*100}V${Y(b.d)}"/>`).join('')}</svg>`:''}${N.map(n=>`<button data-node="${n.k}" class="d${n.d} ${n.own?'own':''} ${on(n)?'on':''}" style="left:${n.x*100}%;top:${Y(n.d)}%"><img src="${img(n.k)}" alt="${ITEMS[n.k].name}"><i>${n.own?'已有':ITEMS[n.k].cost}</i></button>`).join('')}${deep?'':'<p class="none">基礎素材，直接購買</p>'}</div>`}
function tree(){const el=$('shop').querySelector('.tree');if(isRig(root)){const v=RIGS[root].v,g=root==='gun',L=g?[['每次傷害',Math.round(gunDamage(me))],['攻擊間隔',(v.every/(1+me.it.as*v.as)).toFixed(1)+' 秒'],['射程',Math.max(v.range,HEROES[me.hero].range)],['安裝','直排輪以外的載具']]:[['補充','+'+v.n+' 枚飛彈'],['最多攜帶',RIDES[RIGS[root].only].ammo+' 枚'],['使用',RIDES[RIGS[root].only].name]];el.innerHTML=`<div class="rh"><img src="${rig(root)}" alt=""><h4>載具輔具</h4></div><dl>${L.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><p class="rn">${g?`傷害 = ${v.d} + 等級×${v.l} + 攻擊×${v.a}，分成 ${v.n} 發。裝備的攻速有${v.as*100}%生效。`:'按下購買就會立刻裝上，不佔裝備欄。'}</p>`;return}
  if(root===ANY){el.innerHTML=`<div class="rh"><img src="${lic(root)}" alt=""><h4>${HEROES[me.hero].name}專屬</h4></div><dl><dt>可搭乘</dt><dd>${RIDE_IDS.length} 種載具</dd></dl>`;return}
  if(isRide(root)){const R=RIDES[root];el.innerHTML=`<div class="rh"><img src="${lic(root)}" alt=""><h4>${R.rank}載具</h4></div><dl><dt>額外血量</dt><dd>${R.hp}</dd><dt>移動速度</dt><dd>+${Math.round(R.ms*100)}%</dd><dt>最早出現</dt><dd>第 ${R.every/60} 分鐘</dd><dt>下次出現</dt><dd id="shr"></dd></dl>${rideSkills(root).map((s,i)=>`<div class="rsk"><img src="assets/ui/i_${s.icon}.webp" alt=""><p><b>${s.name}</b>${s.desc}</p></div>${tagHtml(TAGGED[['ride','ride2','ride3'][i]][root])}`).join('')}`;return}
  const into=ITEM_IDS.filter(k=>ITEMS[k].from.includes(root)&&canUse(me.hero,k));
  el.innerHTML=`<h4>合成樹</h4>${treeHtml(root)}
  <div class="into">${into.length?`<span>可合成</span>${into.map(k=>`<button data-item="${k}"><img src="${img(k)}" alt="${ITEMS[k].name}"></button>`).join('')}`:''}</div>`}
// ---------------------------------------------------------------- the whole order of purchase
const leaves=k=>ITEMS[k].from.length?ITEMS[k].from.reduce((n,f)=>n+leaves(f),0):1,part=c=>$('shop').querySelector(c);
function show(v,save=true){view=v;rank=null;$('shop').classList.toggle('vo',!!v);$('shop').querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('on',+b.dataset.view===v));if(!save)return;D.store.set('shopview',v);D.sfx('ui');
  if(v){const k=goal()||me.route[0];root=sel=k;slot=-1}refresh();if(v)focus(root,false);else go(page,false)}
/** Brings an item of the order to the middle. */
function focus(id,smooth=true){const P=part('.ord'),c=P.querySelector(`[data-col="${id}"]`);if(c)glide(P,c.offsetLeft-(P.clientWidth-c.offsetWidth)/2,smooth)}
function column(id,i){const own=me.bag.includes(id),p=price(me.bag,id),st=own?'已有':me.sold.includes(id)?'已賣出':sim.barred(id)?'這張地圖沒有野怪':skip(id)?'已有同類裝備':id===goal()?`下一件，還要 ${p.cost}`:`還要 ${p.cost}`;
  return`<header><button data-rank="${id}" aria-label="${ITEMS[id].name}，第 ${i+1} 格，點一下換位置"><b>${i+1}</b></button><p><strong>${ITEMS[id].name}</strong><small>${st}</small></p></header>${treeHtml(id,true)}
  ${rank===id?`<div class="rk"><p>移到第幾格</p><div>${me.route.map((_,n)=>`<button data-to="${n}" class="${n===i?'on':''}">${n+1}</button>`).join('')}</div><small>${D.keep?'打完會存回出裝':'只影響這一場'}</small></div>`:''}`}
/** Puts the cells into the order of the route. Cells that end up somewhere else slide there from where they were; that runs in the compositor, so a busy match does not make it stutter. */
function place(P,key,cls,html,slide){const was=new Map([...P.children].map(c=>[c.dataset[key],c])),from=new Map([...was].map(([k,c])=>[k,c.offsetLeft])),x=P.scrollLeft;
  me.route.forEach((id,i)=>{let c=was.get(id);if(!c){c=document.createElement(key==='col'?'section':'button');c.dataset[key]=id;if(key==='col')c.style.setProperty('--n',leaves(id))}const h=html(id,i),k=cls(id);if(c._h!==h){c._h=h;c.innerHTML=h}if(c.className!==k)c.className=k;if(P.children[i]!==c)P.insertBefore(c,P.children[i]||null)});P.scrollLeft=x;
  if(slide)for(const[k,a]of from){const c=was.get(k),d=a-c.offsetLeft;if(d){c.style.zIndex=k===moved?2:'';c.animate?.([{transform:`translateX(${d}px)`},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'})}}}
function order(slide=false){const g=goal(),c=id=>`${id===g?'nx':''} ${me.bag.includes(id)?'own':''} ${me.sold.includes(id)?'sold':''} ${id===root?'on':''}`;
  place(part('.ord'),'col',c,column,slide);place(part('.ost'),'jump',c,(id,i)=>`<img src="${img(id)}" alt="${ITEMS[id].name}"><b>${i+1}</b>`,slide);
  if(slide&&moved&&me.route.includes(moved)){focus(moved);moved=null}}
/** Free sideways dragging that comes to rest with a whole item at the left edge. */
function bindOrder(){const P=part('.ord');let v=0,t=0,lx=0;P.addEventListener('dragstart',e=>e.preventDefault());P.addEventListener('wheel',e=>{stop(P);P.scrollLeft+=e.deltaY||e.deltaX;e.preventDefault()},{passive:false});
  P.addEventListener('pointerdown',e=>{drag.moved=false;stop(P);v=0;t=e.timeStamp;lx=D.along(e);Object.assign(drag,{on:true,x:lx,l:P.scrollLeft})});
  P.addEventListener('pointermove',e=>{if(!drag.on)return;const x=D.along(e),dx=x-drag.x;if(!drag.moved){if(Math.abs(dx)<7)return;drag.moved=true;try{P.setPointerCapture(e.pointerId)}catch{}}const dt=Math.max(1,e.timeStamp-t);v=v*.6+(x-lx)/dt*.4;lx=x;t=e.timeStamp;P.scrollLeft=drag.l-dx});
  const up=e=>{if(!drag.on)return;drag.on=false;if(!drag.moved)return;if(e.timeStamp-t>90)v=0;const to=P.scrollLeft-v*220,end=P.scrollWidth-P.clientWidth;let b=end;if(to<end-20)for(const c of P.children)if(Math.abs(c.offsetLeft-to)<Math.abs(b-to))b=c.offsetLeft;glide(P,b);setTimeout(()=>drag.moved=false,0)};
  for(const n of['pointerup','pointercancel'])P.addEventListener(n,up);P.addEventListener('pointerleave',e=>{if(!drag.moved)drag.on=false})}
/** One line about the chosen part, with the button to buy it. */
function bar(){const it=ITEMS[sel],own=slot>=0&&me.bag[slot]===sel,p=price(me.bag,sel);part('.osb').innerHTML=`<img src="${img(sel)}" alt=""><p><strong>${it.name}</strong><span>${statText(it.st).join('　')}</span><small>${it.desc||''}</small></p>${own?`<button class="sec" data-act="sell">賣出 ${Math.round(it.cost*.6)}</button>`:canUse(me.hero,sel)?`<button class="pri sm" data-act="buy" id="shbuy">購買 ${p.cost}</button>`:''}`}
function side(){if(view&&ITEMS[sel]){part('.det').innerHTML='';bar();return}part('.osb').innerHTML='';tree();const el=$('shop').querySelector('.det');if(isRig(sel)){const G=RIGS[sel],b=rigBlock(me,sel),no=NO[b];el.innerHTML=`<h3>${G.name}</h3><p>${G.desc}</p>${sel==='gun'?'<p>不佔裝備欄，買一次整場都有效。</p>':''}${no?`<button class="sec" disabled>${no}</button>`:`<button class="pri sm" data-act="buy" id="shbuy">購買 ${G.cost}</button>`}`;return}
  if(isRide(sel)){const R=ride(sel),has=me.lic.includes(sel)||me.lic.includes(ANY);el.innerHTML=`<h3>${licName(sel)}</h3><p>${R.desc}</p>${sel!==ANY&&rideFormula(sel)?`<p class="st">技能傷害 ${Math.round(rideDamage(sel,me))}<small>${rideFormula(sel).replaceAll(' ','')}</small></p>`:''}<p>碰到載具就會搭乘。${R.mend?`血量用完也不會損毀，${R.mend} 秒後回滿。`:'載具被打爆時，你會暈眩 2 秒。'}</p>${has?'<button class="sec" disabled>已持有駕照</button>':`<button class="pri sm" data-act="buy" id="shbuy">購買 ${R.cost}</button>`}`;return}
  const it=ITEMS[sel],own=slot>=0&&me.bag[slot]===sel,p=price(me.bag,sel),mine=canUse(me.hero,sel),no=idle(me.hero,sel);
  el.innerHTML=`<h3>${it.name}</h3><div class="tl"><u>${TIER[it.tier]}${it.tier===3||it.part==='boots'?'・'+PARTS[it.part]:''}</u>${it.tags.filter(t=>t!=='both'&&t!=='spec').map(t=>`<u class="t-${t}">${TAGS[t]}</u>`).join('')}</div>${sole(sel)==='role'?'<p class="who">打野和輔助裝備只能帶一件</p>':sole(sel)==='life'?'<p class="who">救命裝備只能帶一件</p>':''}${no?`<p class="who">${no}</p>`:''}${it.hero?`<p class="who"><img src="assets/ui/p_${it.hero}.webp" alt="">${HEROES[it.hero].name}專屬</p>`:it.only?`<p class="who">${it.only}專用</p>`:''}<p class="st">${statText(it.st).join('<br>')}</p>${it.desc?`<p>${it.desc}</p>`:''}${own?`<button class="sec" data-act="sell">賣出 ${Math.round(it.cost*.6)}</button>`:mine?`<button class="pri sm" data-act="buy" id="shbuy">購買 ${p.cost}</button>`:`<button class="sec" disabled>只有${it.only||HEROES[it.hero].name}能購買</button>`}`}
/** One line about the opponents, from the same numbers the bots go by (Sim.needs). */
function advice(){const n=sim.needs(me.team),l=[];if(n.magic>=ANSWER.magic)l.push('敵方魔法傷害多，可先出魔防');else if(n.magic<=.2)l.push('敵方多是物理傷害，可先出物防');if(n.heal>=ANSWER.heal)l.push('敵方回復多，可帶重傷裝備');const e=$('shn'),t=l.join('　');if(e&&e.textContent!==t)e.textContent=t}
function foot(){advice();$('shop').querySelector('.shf').innerHTML=`<span>裝備欄</span><div class="bag">${Array.from({length:BAG},(_,i)=>`<button data-bag="${i}" class="${i===slot?'on':''}" aria-label="${me.bag[i]?ITEMS[me.bag[i]].name:'空格'}">${me.bag[i]?`<img src="${img(me.bag[i])}" alt="">`:''}</button>`).join('')}</div><div class="lics">${(sim.mode.rides?RIDE_IDS:[]).map(k=>`<img class="${holds(me,k)?'':'no'}" src="${lic(k)}" alt="${RIDES[k].name}駕照${holds(me,k)?'':'（未持有）'}">`).join('')}${sim.mode.rides?`<img class="${me.rig.includes('gun')?'':'no'}" src="${rig('gun')}" alt="${RIGS.gun.name}${me.rig.includes('gun')?'':'（未持有）'}">`:''}</div><button class="tg ${me.auto?'on':''}" data-act="auto">自動購買：${me.auto?'開':'關'}</button>`}
/** Called by the HUD about twelve times a second: touches the DOM only where a value changed. */
export function tick(){if(!me)return;const g=Math.floor(me.gold),e=$('goldn');if(e._v!==g){e._v=g;e.textContent=g}
  const b=next(),q=$('quick'),show=!!b&&!b.wait&&!me.auto&&!shopOpen(),k=show?b.id:'';if(q._k!==k){q._k=k;q.classList.toggle('on',show);if(show)q.innerHTML=`<img src="${img(b.id)}" alt=""><span>${ITEMS[b.id].name}<b>${b.cost}</b></span>`}
  if(!shopOpen())return;if(sig!==state()){slot=-1;refresh();return}const s=$('shg');if(s._v!==g){s._v=g;s.textContent=g}
  const put=(c,t,no)=>{if(c._v!==t){c._v=t;c.textContent=t}c.classList.toggle('no',no)};
  for(const c of $('shop').querySelectorAll('[data-cost]')){const k=c.dataset.cost,has=me.bag.includes(k)&&ITEMS[k].tier>1,p=price(me.bag,k).cost;put(c,has?'已有':p,!has&&p>me.gold)}
  for(const c of $('shop').querySelectorAll('[data-lic]')){const k=c.dataset.lic,has=me.lic.includes(k)||me.lic.includes(ANY);put(c,has?'已持有':ride(k).cost,!has&&ride(k).cost>me.gold)}
  for(const c of $('shop').querySelectorAll('[data-rig]')){const k=c.dataset.rig,has=me.rig.includes(k);put(c,has?'已裝備':RIGS[k].cost,!has&&!!rigBlock(me,k))}
  const r=$('shr');if(r&&root in RIDES){const s=rideIn(sim,root,me.team);put(r,s===0?'已經停在場上':s<1e4?mmss(Math.max(0,s))+' 後':'這場沒有排到',false)};
  const y=$('shbuy');if(y)y.classList.toggle('no',(isRide(sel)?ride(sel).cost:isRig(sel)?RIGS[sel].cost:price(me.bag,sel).cost)>me.gold)}
export const itemImg=img;
