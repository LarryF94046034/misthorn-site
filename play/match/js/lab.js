// The custom training match: every number of every hero can be set, before the match and in the middle of it. Rules only, no DOM (labtest.mjs).
// Nothing of this touches the ordinary rules. outfit() wraps three methods of one single simulation, so a match without it computes exactly what it always did.
// The chosen numbers act like a seventh item without a limit: they are added to what the bag gives. Levels, items and buffs therefore still count on top of them.
// Every change during the match goes through tweak(), as an action on the tape (tape.js); otherwise the replay would show another match.
import { HEROES, ORDER, BLESS, MONS, SPELLS, WOUND } from './data.js';
import { ITEMS, BAG, sumStats, canUse, clash } from './items.js';
import { RIDES, RIDE_IDS, ANY, walks, seat } from './rides.js';
export const TOP=10,GOLD_MAX=99999,PLACES=5; // highest level of a hero · most gold · heroes per side
const clamp=(v,a,b)=>v<a?a:v>b?b:v,num=(v,a,b,d)=>Number.isFinite(v)?clamp(v,a,b):d;
/** What can be set. it: the entry of the bag's sum the bonus is added to · lo, hi: limits of the result · step: of the buttons · pct: shown in percent · get: the result as the match uses it */
export const STATS={
 hp:{it:'hp',lo:1,hi:99999,step:500,get:u=>u.maxhp},
 mp:{it:'mp',lo:0,hi:9999,step:100,get:u=>u.maxmp||0,has:u=>!!u.base.mp},
 atk:{it:'atk',lo:0,hi:9999,step:50,get:u=>u.atk},
 ap:{it:'ap',lo:0,hi:9999,step:50,get:u=>u.ap},
 arm:{it:'arm',lo:0,hi:2000,step:20,get:u=>u.arm},
 mr:{it:'mr',lo:0,hi:2000,step:20,get:u=>u.mr},
 as:{it:'as',lo:.05,hi:2.6,step:.1,get:u=>u.as},
 ms:{it:'ms',lo:0,hi:15,step:.5,get:u=>u.ms*(1+u.msK)},
 crit:{it:'crit',lo:0,hi:1,step:.1,pct:1,get:u=>u.it.crit},
 critd:{it:'critd',lo:0,hi:10,step:.1,pct:1,get:u=>u.it.critd},
 sp:{it:'sp',lo:0,hi:10,step:.1,pct:1,get:u=>u.sp},
 cdr:{it:'cdr',lo:0,hi:.9,step:.1,pct:1,get:u=>u.it.cdr},
 ls:{it:'ls',lo:0,hi:1,step:.1,pct:1,get:u=>u.ls},
 pen:{it:'pen',lo:0,hi:1,step:.1,pct:1,get:u=>u.pen},
 mpen:{it:'mpen',lo:0,hi:1,step:.1,pct:1,get:u=>u.mpen},
 dr:{lo:0,hi:.95,step:.1,pct:1,get:u=>u.dr}};
export const STAT_IDS=Object.keys(STATS);
/** Yes or no for one hero. bot: only for those nobody plays. */
export const FLAGS={god:{},free:{},red:{},blue:{},wound:{},lock:{},again:{},gun:{},idle:{bot:true}};
const RUSH=.2,EVERY=15,SHIELD=10,BACK=3; // seconds a protection reaches ahead · steps between two looks at the lasting effects · seconds between two shields · seconds until a lost vehicle comes back
const WIDE=1e6; // no bonus is larger
// ---------------- the saved form: {me, skill:[own, other side], boss:[…], heroes:[ten entries]}
// Entry: {h, lvl, gold, bag, auto, lic, ride, rideHp, spell, shield, add:{stat: bonus}, and the FLAGS}. Whatever is missing is as in an ordinary match.
const vehicles=h=>Object.keys(RIDES).filter(k=>HEROES[h].p.afoot?false:RIDES[k].only?RIDES[k].only===h:true);
/** Vehicles this hero can sit in. */
export const ridesFor=vehicles;
/** As much of a list of items as this hero can carry at the same time. */
export function fit(h,l){const out=[];for(const id of Array.isArray(l)?l:[])if(Object.hasOwn(ITEMS,id)&&canUse(h,id)&&out.length<BAG&&!(ITEMS[id].tier>2&&out.includes(id))&&!clash(out,id))out.push(id);return out}
/** Anything that was saved, possibly by another version, as an entry the match can rely on. */
export function cleanOne(e,h){const o={h};if(!e||typeof e!=='object')return o;
  if(e.lvl!=null)o.lvl=Math.round(num(e.lvl,1,TOP,1));if(e.gold!=null)o.gold=Math.round(num(e.gold,0,GOLD_MAX,0));if(Array.isArray(e.bag))o.bag=fit(h,e.bag);if(typeof e.auto==='boolean')o.auto=e.auto;
  if(Array.isArray(e.lic))o.lic=[...new Set(e.lic.filter(k=>k===ANY||RIDE_IDS.includes(k)))];if(vehicles(h).includes(e.ride)){o.ride=e.ride;if(e.rideHp!=null)o.rideHp=Math.round(num(e.rideHp,1,99999,1000))}
  if(Object.hasOwn(SPELLS,e.spell))o.spell=e.spell;if(e.shield>0)o.shield=Math.round(num(e.shield,0,99999,0));for(const k in FLAGS)if(e[k]===true)o[k]=true;
  const a={};for(const k of STAT_IDS){const v=num(e.add?.[k],-WIDE,WIDE,0);if(v)a[k]=v}if(Object.keys(a).length)o.add=a;return o}
/** picks: [[5 heroes],[5]] for the places without a usable hero. no: heroes that are closed at the moment. */
export function clean(s,picks,no=[]){const ok=h=>ORDER.includes(h)&&!no.includes(h),P=picks.flat();s=s&&typeof s==='object'?s:{};
  return{me:clamp(s.me|0,0,PLACES-1),skill:[0,1].map(t=>Math.round(num(s.skill?.[t],0,2,1))),boss:[0,1].map(t=>s.boss?.[t]===true),heroes:P.map((p,i)=>{const e=s.heroes?.[i];return cleanOne(e,ok(e?.h)?e.h:p)})}}
export const picksOf=s=>[0,1].map(t=>s.heroes.slice(t*PLACES,(t+1)*PLACES).map(e=>e.h));
/** Is anything of this entry not as in an ordinary match? */
export const touched=e=>Object.keys(e).some(k=>k!=='h');
// ---------------- the numbers
const plus=(raw,add)=>{const o={...raw};for(const k in add){const D=STATS[k];if(!D.it)continue;o[k]=(raw[k]||0)+add[k];if(D.pct)o[k]=clamp(o[k],D.lo,D.hi)}return o};
// The bag's sum is made anew with every purchase; the bonus goes on again before anything is computed from it.
function wear(u){const L=u.lab;if(u.it!==L.it){L.raw=u.it;L.it=u.it=plus(L.raw,L.add)}}
function settle(u){const L=u.lab;if(L.add.dr)u.dr=clamp(u.dr+L.add.dr,-1,.95);u.atk=Math.max(0,u.atk);u.msK=Math.max(-1,u.msK);u.arm=Math.max(0,u.arm);u.mr=Math.max(0,u.mr);
  if(u.maxhp<1){u.maxhp=1;if(!u.dead)u.hp=1}if(u.maxmp!=null){u.maxmp=Math.max(0,u.maxmp);u.mp=clamp(u.mp,0,u.maxmp)}}
const redo=(S,u)=>{u.it=u.lab.raw||u.it;u.lab.it=null;S.recalc(u)};
/** Changes the bonuses and keeps the share of life and mana the hero has left. */
function bonus(S,u,add){const h=u.hp/u.maxhp,m=u.maxmp?u.mp/u.maxmp:1;for(const k in add)if(add[k])u.lab.add[k]=add[k];else delete u.lab.add[k];redo(S,u);if(!u.dead)u.hp=Math.max(1,u.maxhp*h);if(u.maxmp)u.mp=u.maxmp*m}
/** The bonus with which this stat becomes `want`. Items like those that turn life into attack make the way there a curve, so it is searched for; where the result stops at a limit, the bonus nearest to zero is taken. */
function solve(S,u,k,want){const D=STATS[k],L=u.lab,{hp,mp}=u,now=L.add[k]||0,at=v=>{L.add[k]=v;redo(S,u);return D.get(u)};want=clamp(want,D.lo,D.hi);const v0=at(now),up=want>v0,eps=1e-7*Math.max(1,want);if(Math.abs(want-v0)<=eps){u.hp=hp;if(u.maxmp)u.mp=mp;return now}
  let a=now,d=D.hi>100?16:.05,b=now;for(let i=0;i<40;i++){b=now+(up?d:-d);const v=at(b);if(up?v>=want-eps:v<=want+eps)break;a=b;d*=2;if(d>WIDE)break}
  for(let i=0;i<60;i++){const m=(a+b)/2,v=at(m);if(up?v>=want-eps:v<=want+eps)b=m;else a=m}at(now);u.hp=hp;if(u.maxmp)u.mp=mp;return Math.round(b*1e4)/1e4}
/** Up like in the match, and down again by the same steps. Heroes that collect attack for good keep what they have collected. */
function level(S,u,n){const L=u.lab,lock=L.lock,D=HEROES[u.hero],b=u.base,h=u.hp/u.maxhp;L.lock=false;while(u.lvl<n)S.xp(u,S.need(u.lvl)-u.xp);
  while(u.lvl>n){u.lvl--;b.hp-=D.hpL;b.atk-=D.atkL;b.arm-=D.armL;b.mr-=D.mrL;if(b.mp){b.mp-=D.mpL;b.mpr-=D.mprL}b.as/=1.025}
  u.xp=0;L.lock=lock;S.recalc(u);if(!u.dead)u.hp=Math.max(1,u.maxhp*Math.min(1,h))}
function off(S,u,k){if(k==='god')u.safe=0;else if(k==='idle')u.ai.next=0;else if(k==='wound')u.woundT=0;else if(k==='gun')u.rig=u.rig.filter(r=>r!=='gun');else if((k==='red'||k==='blue')&&u.bf[k]){delete u.bf[k];S.recalc(u)}}
const full=u=>{if(u.dead)return;u.hp=u.maxhp;if(u.maxmp)u.mp=u.maxmp;if(u.ride){u.ride.hp=u.ride.maxhp;u.ride.back=0}};
/** Once, now. */
const ONCE={
 heal:(S,u)=>full(u),
 low:(S,u)=>{if(!u.dead)u.hp=Math.max(1,u.maxhp*.2)},
 ready:(S,u)=>{u.cds.fill(0);if(u.maxmp)u.mp=u.maxmp;if(u.ride&&RIDES[u.ride.k].ammo)u.ride.n=RIDES[u.ride.k].ammo},
 rise:(S,u)=>{if(u.dead)u.resp=S.t},
 here:(S,u)=>{const p=S.player;if(!p||u===p||u.dead||u.held)return;const s=u.team===p.team?-2.5:4.5,f=S.fwd[p.team],q=S.valid(p.x+f[0]*s,p.z+f[1]*s,u);u.x=q[0];u.z=q[1];u.push=null;u.recall=0;u.ai.path=null;S.emit('tele',{id:u.id})}};
export const ONCE_IDS=Object.keys(ONCE);
/** Sets something for a hero (i: its place in S.heroes) or, with i null, for the whole match: {skill:[team, 0..2]} or {boss:[team, on]}. Refuses what is no use. */
export function tweak(S,i,p){if(!S.lab||!p)return false;
  if(i==null){if(p.skill)S.skill[p.skill[0]?1:0]=clamp(p.skill[1]|0,0,2);if(p.boss){const T=p.boss[0]?1:0;S.lab.boss[T]=!!p.boss[1];S.buff[T]=p.boss[1]?S.t+MONS.boss.life:0}return true}
  const u=S.heroes[i],L=u?.lab;if(!L)return false;
  if(p.reset){for(const k in FLAGS)if(L[k]){L[k]=false;off(S,u,k)}if(L.shield){L.shield=0;u.shield=0}bonus(S,u,Object.fromEntries(STAT_IDS.map(k=>[k,0])))}
  if(p.lvl!=null)level(S,u,Math.round(num(p.lvl,1,TOP,u.lvl)));
  if(p.gold!=null)u.gold=num(p.gold,0,GOLD_MAX,u.gold);
  if(p.bag){u.bag=fit(u.hero,p.bag);const h=u.hp/u.maxhp;u.it=sumStats(u.bag);S.recalc(u);if(!u.dead)u.hp=Math.max(1,u.maxhp*h)}
  if(p.auto!=null)u.auto=!!p.auto;
  if(p.lic)u.lic=p.lic.filter(k=>k===ANY||RIDE_IDS.includes(k));
  for(const k in FLAGS)if(typeof p[k]==='boolean'&&!(FLAGS[k].bot&&u.human)){L[k]=p[k];if(!p[k])off(S,u,k)}
  if(p.shield!=null){L.shield=num(p.shield,0,99999,0);L.shAt=0;u.shield=0}
  if(p.add)bonus(S,u,Object.fromEntries(STAT_IDS.filter(k=>k in p.add).map(k=>[k,num(p.add[k],-WIDE,WIDE,0)])));
  if(p.set&&STATS[p.set[0]]&&Number.isFinite(p.set[1]))bonus(S,u,{[p.set[0]]:solve(S,u,...p.set)});
  if('ride' in p){L.ride=p.ride&&vehicles(u.hero).includes(p.ride)?p.ride:null;if(L.ride&&!RIDES[L.ride].only&&!u.lic.includes(ANY)&&!u.lic.includes(L.ride))u.lic.push(L.ride);L.rideHp=0}
  if(p.rideHp!=null)L.rideHp=num(p.rideHp,1,99999,1000);if('ride' in p)seat(S,u,L.ride,L.rideHp);else if(p.rideHp!=null&&u.ride){u.ride.maxhp=u.ride.hp=L.rideHp;u.ride.back=0}
  if(p.do&&ONCE[p.do])ONCE[p.do](S,u);keep(S,u,true);return true}
// ---------------- what lasts
/** Renews the lasting effects. now: at once, not only at the next look. */
function keep(S,u,now){const L=u.lab,t=S.t;if(L.idle&&!u.human){u.ai.next=1e9;u.in.x=u.in.z=0;u.in.atk=false}if(u.dead)return;if(L.god)u.safe=Math.max(u.safe,t+RUSH);
  if(L.free){for(let i=0;i<u.cds.length;i++)if(u.cds[i]>0)u.cds[i]=0;if(u.maxmp)u.mp=u.maxmp;const n=u.ride&&RIDES[u.ride.k].ammo;if(n)u.ride.n=n}
  if(!now&&S.lab.n%EVERY)return;for(const k of['red','blue'])if(L[k])S.buff_(u,k,{},BLESS.life);if(L.gun&&!u.rig.includes('gun'))u.rig.push('gun');if(L.wound){u.wound=Math.max(u.woundT>t?u.wound:0,WOUND.full);u.woundT=t+1}
  if(L.shield&&t>=(L.shAt||0)){L.shAt=t+SHIELD;S.shield(u,L.shield,SHIELD+1)}
  // a vehicle that was destroyed or left behind by a defeat comes back; one the hero got off from stands near by and does not
  if(L.again&&L.ride&&!u.ride&&!u.spare&&!u.held&&!S.rides.some(r=>r.k===L.ride&&Math.abs(r.x-u.x)+Math.abs(r.z-u.z)<30))seat(S,u,L.ride,L.rideHp,BACK)}
/** Turns an ordinary simulation into a custom one. set: as made by clean(), its heroes in the order of S.heroes. */
export function outfit(S,set){const step=S.step,recalc=S.recalc,xp=S.xp;S.lab={n:0,boss:[false,false]};for(const u of S.heroes)u.lab={add:{}};
  S.recalc=function(u){wear(u);recalc.call(S,u);settle(u)};S.xp=function(u,a){if(!u.lab.lock)xp.call(S,u,a)};
  S.step=function(){step.call(S);if(S.over)return;S.lab.n++;for(const u of S.heroes)keep(S,u,false);if(S.lab.n%EVERY===0)S.lab.boss.forEach((on,T)=>{if(on)S.buff[T]=S.t+MONS.boss.life})};
  set.skill.forEach((v,t)=>tweak(S,null,{skill:[t,v]}));set.boss.forEach((v,t)=>v&&tweak(S,null,{boss:[t,true]}));
  set.heroes.forEach((e,i)=>{const{h,spell,...p}=e,u=S.heroes[i];if(spell)u.spell=spell;tweak(S,i,p);full(u)});S.ev.length=0;return S}
/** The bonuses of a hero, for saving. */
export const addsOf=u=>({...u.lab.add});
