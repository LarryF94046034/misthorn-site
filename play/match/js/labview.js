// The page of the custom training match: both line-ups on the left, and for the chosen hero its level, numbers, items, vehicle and effects. The same page before the match and in the middle of it.
// It always works on a simulation: before the match on one that never runs, so every number shown is the one the match will really use. What is changed goes out as a patch (lab.js) and is kept in the saved settings as well.
import { HEROES, ORDER, ROLES, SPELLS, BLESS, WOUND } from './data.js';
import { ITEMS, BAG, PARTS, pageOf, canUse, clash } from './items.js';
import { RIDES, RIDE_IDS, ANY, PASS, RIGS } from './rides.js';
import { STATS, STAT_IDS, TOP, PLACES, GOLD_MAX, clean, cleanOne, picksOf, fit, ridesFor, addsOf, touched } from './lab.js';
const TABS=[['hero','英雄'],['num','數值'],['bag','裝備'],['ride','載具'],['buff','增益'],['all','整場']],LANES=['中路','上路','下路','下路輔助','野區'],
 NAME={hp:'生命上限',mp:'魔力上限',atk:'攻擊',ap:'魔能',arm:'物防',mr:'魔防',as:'攻速',ms:'移動速度',crit:'暴擊率',critd:'暴擊傷害',sp:'技能傷害',cdr:'冷卻縮減',ls:'吸血',pen:'物防穿透',mpen:'魔防穿透',dr:'減傷'},
 SHELF=['phys','mag','fight','def','boots','jungle','roam','own','part'];
const img=h=>`assets/ui/p_${h}.webp`,item=k=>`assets/ui/i_it_${k}.webp`,lic=k=>`assets/ui/i_lic_${k}.webp`;
let D,S=null,set=null,at=0,tab='hero',role='',shelf='phys',el=null,told='';
/** d: {store, sfx, disabled, live(): is the match running, act(i, patch): one recorded action, sim(): the running match, preview(set): a simulation that never runs, start(), again(), fresh(): a new line-up as [[5],[5]]} */
export function labInit(d){D=d}
const live=()=>D.live(),save=()=>D.store.set('lab',set),unit=()=>S.heroes[at],own=()=>at===set.me;
/** The settings with which a match begins. hero: the one chosen in the lobby. */
export function labSet(hero){const picks=D.fresh(hero),was=D.store.get('lab',null);set=clean(was||{me:Math.max(0,picks[0].indexOf(hero))},picks,D.disabled);const l=set.heroes,m=l[set.me];
  if(hero&&m.h!==hero&&!D.disabled.includes(hero)){const i=l.findIndex(e=>e.h===hero);if(i>=0)l[i]=cleanOne(l[i],m.h);l[set.me]=cleanOne(m,hero)} // whoever had this hero takes the one that is left
  at=set.me;save();return set}
export const labNow=()=>set||labSet();
/** Draws the page into an element. */
export function labPage(e){el=e;labNow();S=live()?D.sim():D.preview(set);told='';el.innerHTML='<div class="lab"><div class="lbh"></div><div class="lbb"><div class="lbt"></div><div class="lbm"></div></div><div class="lbf"></div></div>';
  const q=el.querySelector('.lab');q.addEventListener('click',click);q.addEventListener('change',typed);q.addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur();if(e.key!=='Escape')e.stopPropagation()});q.addEventListener('keyup',e=>e.stopPropagation());
  // a tap on anything else closes the keyboard and keeps what was typed
  q.addEventListener('pointerdown',e=>{const a=document.activeElement;if(a?.tagName==='INPUT'&&a!==e.target)a.blur()},true);draw(true)}
const whole=v=>Math.round(v).toLocaleString('en-US'),show=(k,v)=>STATS[k].pct?Math.round(v*100)+'%':k==='as'||k==='ms'?(Math.round(v*100)/100).toString():whole(v);
const sw=(k,n,on,more='')=>`<button class="lsw${on?' on':''}" data-sw="${k}" role="switch" aria-checked="${!!on}"><i></i><span><b>${n}</b>${more?`<small>${more}</small>`:''}</span></button>`;
const step=(k,n,v,o={})=>`<div class="lst${o.on?' on':''}"><span>${n}</span><button data-step="${k}" data-d="-1" aria-label="${`減少${n}`}">−</button><input data-num="${k}" inputmode="decimal" autocomplete="off" enterkeyhint="done" value="${v}" aria-label="${n}"><button data-step="${k}" data-d="1" aria-label="${`增加${n}`}">＋</button>${o.back?`<button class="bk" data-back="${k}" aria-label="${`還原${n}`}">↺</button>`:'<u></u>'}</div>`;
const chip=(a,k,n,on)=>`<button class="lch${on?' on':''}" data-${a}="${k}">${n}</button>`;
function draw(all){head();team();main(all);foot()}
function head(){el.querySelector('.lbh').innerHTML=`<h2>人機自訂</h2><div class="ltb" role="tablist">${TABS.map(([k,n])=>`<button role="tab" data-tab="${k}" class="${k===tab?'on':''}">${n}</button>`).join('')}</div>`}
function team(){const col=t=>`<div class="c${t}"><h4>${t?'敵方':'己方'}</h4>${S.heroes.slice(t*PLACES,(t+1)*PLACES).map((u,n)=>{const i=t*PLACES+n;return`<button data-at="${i}" class="${i===at?'on':''}${touched(set.heroes[i])?' ed':''}"><img src="${img(u.hero)}" alt=""><b>${u.lvl}</b><span>${HEROES[u.hero].name}<small>${i===set.me?'你':LANES[n]}</small></span></button>`}).join('')}</div>`;el.querySelector('.lbt').innerHTML=col(0)+col(1)}
const PAGE={
 hero(u,e){const L=u.lab;return`<div class="lgr">${step('lvl','等級',u.lvl,{on:e.lvl!=null})}${step('gold','金幣',Math.round(u.gold),{on:e.gold!=null})}</div>
  <div class="lsg">${sw('lock','固定等級',L.lock,'經驗再多也不升級')}${sw('auto','自動買裝備',u.auto,'有錢就照推薦順序買')}${own()?'':sw('idle','站著不動',L.idle,'不移動也不攻擊')}</div>
  ${live()?`<h4>立刻執行</h4><div class="lcs">${[['heal','補滿狀態'],['low','剩兩成血'],['ready','技能就緒'],['rise','立刻重生'],...(own()?[]:[['here','叫到我身邊']])].map(([k,n])=>chip('do',k,n)).join('')}</div><p class="lnt">英雄、戰技和由誰操作要在開戰前選，按「套用並重開」會回到開戰前的頁面。</p>`
  :`<h4>戰技</h4><div class="lcs">${Object.entries(SPELLS).map(([k,s])=>chip('spell',k,s.name,(e.spell||u.spell)===k)).join('')}${at<PLACES&&!own()?'<button class="lch go" data-me>由我操作這位</button>':''}</div>
  <h4>換英雄</h4><div class="lcs">${['',...ROLES].map(r=>chip('role',r,r||'全部',r===role)).join('')}</div><div class="lhs">${ORDER.filter(h=>(!role||HEROES[h].role===role)&&!D.disabled.includes(h)).map(h=>`<button data-h="${h}" class="${h===u.hero?'on':''}"><img src="${img(h)}" alt="" loading="lazy"><span>${HEROES[h].name}</span></button>`).join('')}</div>`}`},
 num(u,e){return`<p class="lnt">數字是這位英雄現在的實際數值。之後升級、買裝備或得到增益，會再往上加。</p><div class="lgr">${STAT_IDS.filter(k=>!STATS[k].has||STATS[k].has(u)).map(k=>step(k,NAME[k],show(k,STATS[k].get(u)),{on:!!u.lab.add[k],back:!!u.lab.add[k]})).join('')}</div>`},
 bag(u){const l=Object.keys(ITEMS).filter(k=>pageOf(k)===shelf&&canUse(u.hero,k)).sort((a,b)=>ITEMS[b].tier-ITEMS[a].tier||ITEMS[b].cost-ITEMS[a].cost);return`<div class="lbg">${Array.from({length:BAG},(_,i)=>{const k=u.bag[i];return`<button data-out="${i}" ${k?`aria-label="${`拿掉${ITEMS[k].name}`}"`:'disabled'}>${k?`<img src="${item(k)}" alt="">`:''}</button>`}).join('')}<p>${told||'點下面的裝備放進去，點格子裡的裝備拿掉。不用花金幣。'}</p></div>
  <div class="lcs">${SHELF.map(k=>chip('shelf',k,PARTS[k],k===shelf)).join('')}</div><div class="lhs it">${l.map(k=>`<button data-in="${k}" class="${u.bag.includes(k)?'on':''}"><img src="${item(k)}" alt="" loading="lazy"><span>${ITEMS[k].name}</span></button>`).join('')}</div>`},
 ride(u){const l=ridesFor(u.hero);if(!l.length)return`<p class="lnt">${HEROES[u.hero].name}不能搭乘載具。</p>`;const k=u.ride?.k||(u.spare&&u.lab.ride)||'';
  return`<div class="lhs rd"><button data-ride="" class="${k?'':'on'}"><em>✕</em><span>不搭載具</span></button>${l.map(r=>`<button data-ride="${r}" class="${k===r?'on':''}"><img src="${RIDES[r].only?`assets/ui/i_${RIDES[r].skill.icon}.webp`:lic(r)}" alt=""><span>${RIDES[r].name}</span></button>`).join('')}</div>
  ${k?`<div class="lgr">${step('rideHp','載具血量',Math.round(u.ride?.maxhp||u.lab.rideHp||RIDES[k].hp),{on:!!u.lab.rideHp})}</div>`:''}
  <div class="lsg">${sw('again','載具自動補上',u.lab.again,'被打爆或倒下後，再送來同一輛')}${sw('gun',RIGS.gun.name,u.lab.gun||u.rig.includes('gun'),'搭乘時普攻改成掃射')}${sw('any',PASS.name,u.lic.includes(ANY),'所有載具都能搭')}</div>
  <h4>駕照</h4><div class="lcs">${RIDE_IDS.map(r=>chip('lic',r,RIDES[r].name,u.lic.includes(r)||u.lic.includes(ANY))).join('')}</div>`},
 buff(u){const L=u.lab;return`<div class="lsg">${sw('god','無敵',L.god,'不會受到任何傷害')}${sw('free','技能不用等',L.free,'沒有冷卻時間，魔力和飛彈用不完')}${sw('red',BLESS.red.gift,L.red,BLESS.red.does)}${sw('blue',BLESS.blue.gift,L.blue,BLESS.blue.does)}${sw('wound','重傷',L.wound,`受到的治療減少 ${Math.round(WOUND.full*100)}%`)}</div><div class="lgr">${step('shield','護盾',Math.round(L.shield||0),{on:!!L.shield})}</div><p class="lnt">這裡的效果會一直持續，倒下重生後也在。護盾每 10 秒補滿一次。</p>`},
 all(){const lv=t=>`<div class="seg txt">${['簡單','普通','困難'].map((n,i)=>`<button data-skill="${t}${i}" class="${S.skill[t]===i?'on':''}">${n}</button>`).join('')}</div>`;return`<div class="lal"><span>己方機器人強度</span>${lv(0)}<span>敵方機器人強度</span>${lv(1)}</div><div class="lsg">${sw('boss0','己方古獸之力',S.lab.boss[0],'全隊傷害提高，小兵變強')}${sw('boss1','敵方古獸之力',S.lab.boss[1],'敵方全隊傷害提高，小兵變強')}</div>
  <div class="lcs">${live()?'':'<button class="lch" data-act="mix">隨機換一組英雄</button>'}<button class="lch" data-act="wipe">全部還原</button></div><p class="lnt">設定會存在這台裝置，下次打開還在。自訂對戰沒有獎勵，也不計戰績。</p>`}};
function main(top){const m=el.querySelector('.lbm'),y=m.scrollTop,x=[...m.querySelectorAll('.lcs')].map(c=>c.scrollLeft);m.dataset.tab=tab;m.innerHTML=PAGE[tab](unit(),set.heroes[at]);if(!top){m.scrollTop=y;m.querySelectorAll('.lcs').forEach((c,i)=>c.scrollLeft=x[i]||0)}else m.scrollTop=0}
function foot(){const c=tab==='all'?'':`<span>這一頁套用到</span>${chip('copy','0','己方全隊')}${chip('copy','1','敵方全隊')}${chip('copy','2','所有人')}<button class="lch" data-act="reset">還原${HEROES[unit().hero].name}</button>`;
  el.querySelector('.lbf').innerHTML=`${c}<em></em>${live()?'<button class="sec" data-act="again">套用並重開</button><button class="pri" data-close>繼續對戰</button>':'<button class="sec" data-exit>返回城鎮</button><button class="pri" data-act="go">開始對戰</button>'}`}
// ---------------- changes
const ENTRY=['lvl','gold','bag','auto','lic','ride','rideHp','shield','god','free','red','blue','wound','lock','again','gun','idle'];
/** One change of one hero: into the match, and into the settings for the next one. */
function put(i,p){D.act(i,p);const u=S.heroes[i],e=set.heroes[i];for(const k of ENTRY)if(k in p){if(p[k]===null||p[k]===false&&k!=='auto'||k==='shield'&&!p[k]||k==='lic'&&!u.lic.length)delete e[k];else e[k]=k==='bag'?[...u.bag]:k==='lic'?[...u.lic]:p[k]}
  if('ride' in p){if(!('rideHp' in p))delete e.rideHp;if(p.ride)e.lic=[...u.lic]}if(p.set||p.add||p.reset){const a=addsOf(u);if(Object.keys(a).length)e.add=a;else delete e.add}
  if(p.reset){for(const k of ENTRY)delete e[k]}save()}
const fresh=()=>{S=D.preview(set)};
/** A new hero, somebody else's place or a full reset need a new simulation; only possible before the match. */
function rebuild(top){save();fresh();draw(top)}
const COPY={hero:u=>({lvl:u.lvl,gold:Math.round(u.gold),lock:!!u.lab.lock,auto:u.auto,idle:!!u.lab.idle}),num:u=>({add:Object.fromEntries(STAT_IDS.map(k=>[k,u.lab.add[k]||0]))}),bag:u=>({bag:[...u.bag]}),
 ride:u=>({lic:[...u.lic],ride:u.ride?.k||null,...(u.ride&&u.lab.rideHp?{rideHp:u.lab.rideHp}:{}),again:!!u.lab.again,gun:!!u.lab.gun}),buff:u=>({god:!!u.lab.god,free:!!u.lab.free,red:!!u.lab.red,blue:!!u.lab.blue,wound:!!u.lab.wound,shield:u.lab.shield||0})};
function copy(to){const u=unit(),p=COPY[tab](u);S.heroes.forEach((h,i)=>{if(h===u||to<2&&h.team!==to)return;const q={...p};if(i===set.me)delete q.idle;if(q.bag)q.bag=fit(h.hero,q.bag);if('ride' in q&&q.ride&&!ridesFor(h.hero).includes(q.ride)){q.ride=null;delete q.rideHp}put(i,q)})}
function number(k,v){const u=unit();if(!Number.isFinite(v))return;if(k==='lvl')put(at,{lvl:Math.max(1,Math.min(TOP,Math.round(v)))});else if(k==='gold')put(at,{gold:Math.max(0,Math.min(GOLD_MAX,Math.round(v)))});else if(k==='shield')put(at,{shield:Math.max(0,Math.round(v))});else if(k==='rideHp')put(at,{rideHp:Math.max(1,Math.round(v))});else if(STATS[k])put(at,{set:[k,v]});void u}
const current=k=>{const u=unit();return k==='lvl'?u.lvl:k==='gold'?u.gold:k==='shield'?u.lab.shield||0:k==='rideHp'?u.ride?.maxhp||u.lab.rideHp||0:STATS[k].get(u)},STEP={lvl:1,gold:500,shield:200,rideHp:500};
function typed(e){const k=e.target.dataset?.num;if(!k)return;const t=e.target.value.replace(/[０-９．]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/[,%\s]/g,''),v=t===''?NaN:+t;number(k,STATS[k]?.pct?v/100:v);draw()}
function click(e){const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;if('close' in d||'exit' in d)return;const u=unit(),e0=set.heroes[at];e.stopPropagation();D.sfx('ui');
  if(d.tab){tab=d.tab;told='';draw(true)}else if(d.at){at=+d.at;told='';if(tab==='all')tab='hero';draw(true)}
  else if(d.step){const k=d.step,v=current(k),s=STATS[k]?.step||STEP[k],n=+d.d;number(k,Math.round((n>0?Math.floor(v/s+1e-6)+1:Math.ceil(v/s-1e-6)-1)*s*1e4)/1e4);draw()}
  else if(d.back){put(at,{add:{[d.back]:0}});draw()}
  else if(d.sw){const k=d.sw,on=!b.classList.contains('on');if(k==='boss0'||k==='boss1'){const t=+k[4];set.boss[t]=on;D.act(null,{boss:[t,on]});save()}else if(k==='any')put(at,{lic:on?[ANY]:[]});else put(at,{[k]:on});draw()}
  else if(d.do){D.act(at,{do:d.do});draw()}
  else if(d.role!=null){role=d.role;main()}else if(d.shelf){shelf=d.shelf;main()}
  else if(d.spell){e0.spell=d.spell;u.spell=d.spell;save();main()}
  else if('me' in d){const l=set.heroes;[l[set.me],l[at]].forEach(x=>delete x.idle);set.me=at;rebuild()}
  else if(d.h){set.heroes[at]=cleanOne(e0,d.h);rebuild()}
  else if(d.in){const k=d.in,it=ITEMS[k];if(u.bag.includes(k)&&it.tier>2)told=`${it.name}已經在裡面了。`;else if(clash(u.bag,k)){const l=u.bag.filter(x=>!clash([x],k));put(at,{bag:[...l,k]});told=`${it.name}換掉了同類的裝備。`}else if(u.bag.length>=BAG)told='六格都滿了，先拿掉一件。';else{put(at,{bag:[...u.bag,k]});told=`${it.name}：${it.desc||''}`}draw()}
  else if(d.out){told='';put(at,{bag:u.bag.filter((_,i)=>i!==+d.out)});draw()}
  else if(d.ride!=null){put(at,{ride:d.ride||null});draw()}
  else if(d.lic){const l=u.lic.includes(ANY)?[...RIDE_IDS]:u.lic;put(at,{lic:l.includes(d.lic)?l.filter(x=>x!==d.lic):[...l,d.lic]});draw()}
  else if(d.skill){const t=+d.skill[0],v=+d.skill[1];set.skill[t]=v;D.act(null,{skill:[t,v]});save();main()}
  else if(d.copy){copy(+d.copy);draw();b.blur()}
  else if(d.act==='reset'){if(live()){put(at,{reset:true});draw()}else{set.heroes[at]={h:u.hero};rebuild()}}
  else if(d.act==='wipe'){if(live()){S.heroes.forEach((_,i)=>put(i,{reset:true}));[0,1].forEach(t=>{set.boss[t]=false;D.act(null,{boss:[t,false]})});save();draw()}else{set=clean({me:set.me,heroes:set.heroes.map(x=>({h:x.h}))},picksOf(set),D.disabled);rebuild()}}
  else if(d.act==='mix'){const p=D.fresh(set.heroes[set.me].h).flat(),keep=set.heroes[set.me];const l=p.filter(h=>h!==keep.h);set.heroes=set.heroes.map((x,i)=>i===set.me?keep:cleanOne(x,l.shift()));rebuild()}
  else if(d.act==='go')D.start();else if(d.act==='again')D.again()}
