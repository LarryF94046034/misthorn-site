// Vehicles: they appear on the open plots, belong to nobody, and anyone holding the matching licence gets on by touching one.
// Rules only, no graphics; the numbers are exported to the lobby by tools/export_data.mjs. The simulation calls the functions below.
import { dsin, dcos, datan2 } from './dmath.js';
import { hyp } from './kitlib.js';
import { SLOT, SOLID_KINDS, HEROES, TICK, DRIVER } from './data.js';
import { CTX } from './skilltags.js';
// every: a kind can only be part of deliveries at multiples of this many seconds, see `planRides` · hp: extra life carried on top of the hero's own · ms: movement bonus · fly: hovers, so `ground` skills miss it · ammo: shots it can carry
// aim `hold`: lasts for as long as the button is held, see `throttle`
// skill2: a second skill, on its own button · skill3: only a passive one, it has no button · seats: team-mates it can carry
// mend: never destroyed, once its life is used up it comes back after this many seconds (all light vehicles) · feet: worn on the feet, there is no place for a gun · far: how much longer the hero's own movement skills get
export const RIDES={
 bike:{name:'風鈴單車',rank:'初階',tier:1,cost:150,every:180,hp:200,mend:20,ms:.20,desc:'輕巧的藤編自行車。血量不多，但趕路最划算。',
  skill:{name:'全力衝刺',icon:'r_bike',cd:12,range:0,r:1.6,aim:'self',v:{ms:.65,dur:3},desc:'猛踩踏板，3 秒內移動速度額外提高 65%。'}},
 board:{name:'藤紋滑板',rank:'初階',tier:1,cost:150,every:180,hp:200,mend:20,ms:.16,desc:'踩著發光藤紋的長板。比單車慢一點，但左右蛇行很難被瞄準。',
  skill:{name:'蛇行疾滑',icon:'r_board',cd:11,range:0,r:1.6,aim:'dir',v:{ms:.8,dur:3,sway:.85,turn:7.5},desc:'朝指定方向左右扭曲蛇行 3 秒，速度額外提高 80%，途中可以用搖桿改變方向。'}},
 skate:{name:'晨露直排輪',rank:'初階',tier:1,cost:150,every:180,hp:200,mend:20,ms:.14,feet:true,far:.45,desc:'穿在腳上的直排輪，位移技能會滑得更遠。',
  skill:{name:'順勢滑行',icon:'r_skate',cd:0,range:0,r:1.6,aim:'self',passive:true,v:{far:.45},desc:'被動：衝刺、撲擊、閃現和疾風步這類位移技能，距離增加 45%。'}},
 snow:{name:'霜葉滑雪板',rank:'初階',tier:1,cost:150,every:180,hp:300,mend:20,ms:.15,desc:'結著霜的寬葉長板，沒有雪也滑得動。比其他初階載具耐打一些。',
  skill:{name:'滑雪',icon:'r_snow',cd:13,range:0,r:1.25,aim:'self',v:{dur:4,last:5,slow:.35,ms:.3},desc:'4 秒內沿著移動路線鋪出一道雪路，每一段留 5 秒。敵方英雄踩在雪路上緩速 35%，己方英雄加速 30%。'}},
 car:{name:'蒸汽跑車',rank:'高階',tier:2,cost:450,every:360,hp:1000,ms:.38,desc:'銅管嘶嘶作響的敞篷車，所有載具裡跑得最快。',
  skill:{name:'甩尾',icon:'r_car',cd:11,range:7,r:2.9,aim:'dir',v:{d:115,l:16,gear:{atk:.6,ms:2.5},push:3,slow:.35,t:1.4,dur:.55},desc:'朝指定方向甩尾滑行，撞開沿途的敵人，造成傷害並緩速 1.4 秒。'}},
 coach:{name:'雙鬃馬車',rank:'高階',tier:2,cost:450,every:360,hp:1500,ms:.26,desc:'兩匹藤鬃木馬拉著的廂車。沒有跑車快，但車身厚實得多。',
  skill:{name:'奔蹄衝撞',icon:'r_coach',cd:13,range:10,r:2.3,aim:'dir',v:{d:150,l:20,gear:{atk:.6,hp:.05},stun:1,push:1.6,dur:.62},desc:'朝指定方向加速衝撞，撞上的敵人受到傷害並暈眩 1 秒。'}},
 moto:{name:'鐵角重機',rank:'高階',tier:2,cost:450,every:360,hp:900,ms:.22,desc:'牛角把手的大排氣量機車。平常跑得不算快，催滿油門時誰也追不上。',
  skill:{name:'油門衝撞',icon:'r_moto',cd:11,range:0,r:1.3,aim:'hold',v:{d:200,l:26,gear:{atk:.8,ms:3},low:.35,up:1.35,ramp:2.5,max:4.5,min:.5,turn:2.8,wide:1.9,stun:1,push:3.2},desc:'按住技能往前衝，2.5 秒內逐漸加速，最快多 135%，用搖桿轉向。撞到敵人就會停下，衝得越快，傷害、擊退和暈眩（最多 1 秒）越高。放開技能或衝滿 4.5 秒會煞車。'}},
 tank:{name:'苔岩戰車',rank:'頂級',tier:3,cost:900,every:540,hp:5000,ms:.10,desc:'披著樹皮裝甲的重型戰車，扛得住整隊人的集火。',
  skill:{name:'重砲轟擊',icon:'r_tank',cd:9,range:15,r:4.6,aim:'dir',v:{d:260,l:32,gear:{atk:.9,hp:.06,arm:.6,mr:.6},stun:.6,push:2.2,shell:1.5,sp:24},desc:'朝指定方向發射巨大砲彈，碰到敵人或飛到盡頭時大範圍爆炸，造成傷害並暈眩 0.6 秒。'}},
 heli:{name:'鴉羽直升機',rank:'頂級',tier:3,cost:900,every:540,hp:7000,ms:.28,fly:true,ammo:6,desc:'掛著六枚飛彈的武裝直升機。飛在半空中，只有「地面」標籤的技能打不到它。',
  skill:{name:'追蹤飛彈',icon:'r_heli',cd:1.5,range:16,r:1.6,aim:'self',v:{d:500,l:0,gear:{atk:1.5,hp:.1},sp:19},desc:'自動鎖定附近的敵人並追蹤到命中，優先鎖定英雄，不會鎖定建築。最多帶 6 枚，射完要買飛彈補充箱。'}},
 ufo:{name:'星菇幽浮',rank:'頂級',tier:3,cost:900,every:540,hp:3000,ms:.24,fly:true,desc:'會發光的巨菇飛碟，飄在半空中。血量不高，但能把敵方英雄抓走。',
  skill:{name:'綁架光束',icon:'r_ufo',cd:14,range:0,r:2.7,aim:'self',v:{beam:3.5,lit:1,hold:30},desc:'向正下方的影子照射光束 3.5 秒，可以邊飛邊照。敵方英雄被連續照到超過 1 秒就會被吸進幽浮，囚禁最多 30 秒。再按一次可以提前放人。'}},
 cata:{name:'古木投石車',rank:'頂級',tier:3,cost:900,every:540,hp:4000,ms:.05,desc:'慢吞吞的攻城巨木，石頭能丟到地圖上的任何地方。',
  skill:{name:'千斤落石',icon:'r_cata',cd:16,range:400,r:2.2,aim:'map',v:{d:10000,l:0,gear:{atk:2,hp:.2},sp:11,min:1.4,warn:2.2,wall:.3},desc:'在地圖上指定一個地點，投出飛得很慢的巨石。範圍很小，但砸中的傷害極高；對建築的傷害是三成。'}},
 sub:{name:'霧螺潛艇',rank:'頂級',tier:3,cost:900,every:540,hp:4500,ms:.08,seats:2,desc:'半截露出地面的螺殼潛艇，下半身在土裡游動。能載兩位隊友、發射水雷飛彈，還能潛到地圖上的任何地方。',
  skill:{name:'潛行傳送',icon:'r_sub',cd:40,range:400,r:2.4,aim:'map',v:{wait:10,warn:3},desc:'在地圖上指定一個地點，10 秒後連同搭乘的隊友一起傳送過去。倒數時可以繼續移動；離艇或潛艇被打爆會取消。'},
  skill2:{name:'水雷飛彈',icon:'r_sub3',cd:20,range:13,r:2.4,aim:'dir',v:{d:1000,l:0,gear:{atk:1.5,hp:.1},sp:15,head:.9},desc:'朝指定方向發射一枚水雷飛彈，碰到敵人或飛到盡頭時爆炸，傷害範圍內的敵人；打不到建築。一次只裝一枚，20 秒後補上下一枚。'},
  skill3:{name:'隊友搭載',icon:'r_sub2',cd:0,range:0,r:3.4,aim:'self',passive:true,v:{seats:2,reach:3.4},desc:'被動：最多載兩位隊友，隊友靠近後按「上車」就能搭乘。搭乘者不會獲得載具的加成；潛艇受到攻擊時，搭乘者會全部彈出。'}},
 mech:{name:'曜金機甲',rank:'頂級',tier:3,cost:900,every:540,hp:5500,ms:.20,desc:'鹿角頭冠的黃金機甲，駕駛坐在胸口。近身戰沒有對手，但打不到遠處的敵人。',
  skill:{name:'流光突進',icon:'r_mech',cd:5,range:10,r:1.6,aim:'dir',v:{dur:.3},desc:'朝指定方向快速位移，可以穿過敵人。'},
  skill2:{name:'曜金連斬',icon:'r_mech2',cd:8,range:4.2,r:3.5,aim:'dir',v:{d:95,l:13,gear:{atk:.35,hp:.012},n:6,gap:.17,last:2,push:1.6},desc:'朝前方連續揮出 6 刀，可以邊走邊砍，每一刀都造成傷害；最後一刀傷害加倍並擊退敵人。'}}};
// Belongs to one hero alone (`only`): it comes with a skill of that hero instead of being delivered, and there is no licence for it.
RIDES.boat={name:'霜潮漁船',rank:'專屬',only:'seal',tier:2,cost:0,every:0,hp:800,ms:.16,desc:'霜鏢自己的漁船，靠一圈浪花在地面上滑行。只有霜鏢能開。',
 skill:{name:'拋竿釣魚',icon:'r_boat',cd:14,range:9,r:1.5,aim:'spot',v:{wait:3,line:14,fish:[['小銀魚',28,.55],['大頭鱈',50,.33],['黃金魚',120,.12]],near:8,rest:60,less:.7,least:.25},
  desc:'把魚餌拋到指定的地方，任何地面都釣得到。3 秒後自動起竿，依魚的大小獲得額外金幣。等待時可以移動和戰鬥，但離魚餌太遠、下船或船被打爆，魚就跑了。同一處連續釣，魚會越來越小，換地方或等 1 分鐘就會恢復。'}};
for(const R of Object.values(RIDES))for(const s of[R.skill,R.skill2,R.skill3])if(s)s.passive=!!s.passive;
/** The skills of a vehicle in the order of their buttons, and the one behind a slot. */
export const rideSkills=k=>[RIDES[k].skill,RIDES[k].skill2,RIDES[k].skill3].filter(Boolean);
export const rideSkill=(k,s)=>RIDES[k][s===SLOT.RIDE2?'skill2':'skill'];
export const rideCtx=(k,s)=>CTX[s===SLOT.RIDE2?'ride2':'ride'][k];
// the skill that does the damage, if any
const strike=k=>rideSkills(k).find(s=>s.v.gear);
/** What can be bought for vehicles besides the licences. gun: stays with the hero and sits on every vehicle that is not worn · refill: used up at once.
 *  gun: one burst of `n` bullets every `every` seconds instead of the hero's own attack; `as`: how much of the attack speed from equipment counts. */
export const RIGS={
 gun:{name:'旋轉機槍',cost:700,desc:'裝在載具上的旋轉機槍。搭乘時普通攻擊改成機槍掃射：單次傷害很高，但每次射擊間隔較長。直排輪不能安裝。',v:{d:80,l:12,a:1.75,n:4,gap:.08,every:1.9,as:.5,range:7.2,sp:34}},
 refill:{name:'飛彈補充箱',cost:500,desc:'替正在搭乘的直升機補上 3 枚飛彈，最多帶 6 枚。只有直升機能用。',v:{n:3},only:'heli'}};
export const RIG_IDS=Object.keys(RIGS);
/** The licence for everything. Only heroes whose passive names a price for it (`p.v.any`) can buy it. */
export const ANY='any',PASS={name:'萬能駕照',desc:'一張駕照就能搭乘所有載具，不必再買其他駕照。'};
export const passCost=hero=>HEROES[hero]?.p.v.any||0;
/** May this hero drive the kind `k`? A licence for everything, bought or lent for the moment (u.surf), covers all kinds. */
/** Some heroes cannot ride at all, neither as a driver nor as a passenger. */
export const walks=u=>!!HEROES[u.hero].p.afoot;
export const holds=(u,k)=>RIDES[k]?.only?RIDES[k].only===u.hero:!walks(u)&&(!!u.surf||u.lic.includes(k)||u.lic.includes(ANY));
/** Price of a licence for this hero; 0 when it cannot be bought. */
export const licenseCost=(u,k)=>k===ANY?passCost(u.hero):RIDES[k]?.cost||0;
/** The kinds everybody can get a licence for, and those of a single hero. */
export const RIDE_IDS=Object.keys(RIDES).filter(k=>!RIDES[k].only),OWN_IDS=Object.keys(RIDES).filter(k=>RIDES[k].only);
/** Every model a match needs, vehicles first. Those of OWN_IDS are fetched together with their hero. */
export const RIDE_MODELS=[...RIDE_IDS,'gun','crate','pad'];
export const CRASH_STUN=2;     // seconds the rider is stunned when the vehicle is destroyed
export const LEAVE=1;          // seconds it takes to get off; any hit in between interrupts it
const SIDE=.95;                // where the rider lands, to the left and in hero sizes: OFF in blender/ride_clips.py
const RESPITE=12;              // seconds after a release in which the same hero cannot be carried off again
const TOUCH=1.5,LOCK=2.5;      // how close counts as touching · pause after getting off, so that nobody jumps straight back on
/** The open grounds in the two far corners of the map, between the outer lanes. Every delivery leaves one vehicle on each; the two of a corner are always of the same kind, so no side is ahead. */
export const SITES=[['W1','N1'],['E1','S1']];
/** The heavy vehicle at each respawn point, of the same kind on all sides and only for its own team. at: first delivery, and the time between two · cost, rolls: standing on the platform beside it, a player can swap it for another kind this often · car, pad: metres in front of the respawn point and to its side */
export const YARD={at:540,cost:200,rolls:2,car:[-4.6,0],pad:[-1.2,6.2],reach:1.9};
const OFFER=7;                 // metres from which a licence is recommended
const STEP=180,PLANNED=12;     // seconds between deliveries · how many are drawn in advance
const tierOf=n=>n%3?n%2?1:2:3, KINDS=[1,2,3].map(t=>RIDE_IDS.filter(k=>RIDES[k].tier===t));
const draw=(S,t,not)=>{const l=KINDS[t-1].filter(k=>k!==not);return l[S.rnd()*l.length|0]};
/** The whole schedule is drawn at the start, so that the shop can tell when a kind arrives and nobody buys a licence in vain. */
const planRides=S=>Array.from({length:PLANNED},(_,i)=>{const tier=tierOf(i+1),a=draw(S,tier);return{at:(i+1)*STEP,tier,k:[a,draw(S,tier,a)]}});
export const initRides=(S,k)=>{const F=S.mode.fleet;S.rides=[];S.ridePlan=S.mode.rides&&!F?planRides(S):[];S.rideN=0;S.yards=[];S.fleet=F?KINDS[2].includes(k)?k:draw(S,3):null};
/** A match in which everybody drives the same heavy vehicle: all get in before it begins. */
export const muster=S=>{for(const u of S.heroes)if(!walks(u))board1(S,u,{k:S.fleet})};
const board1=(S,u,{k,keep})=>mount(S,u,{k,x:u.x,z:u.z,dir:u.dir,hp:RIDES[k].hp,n:RIDES[k].ammo||0,...keep});
// Nothing is delivered there. Whoever is without a vehicle for any reason gets a new one in time, and the missiles are reloaded.
function stepFleet(S){const F=S.mode.fleet;for(const u of S.heroes){if(!u.ride&&!u.spare&&!u.held&&!u.dead&&!walks(u))promise(S,u,S.fleet);
  const r=u.ride,full=r&&RIDES[r.k].ammo;if(!full||r.n>=full)u.loadT=0;else if((u.loadT=(u.loadT||0)+TICK)>=F.reload){u.loadT=0;r.n++}}}
// needs the directions of the bases, which are not known yet when the schedule is drawn
const yards=S=>S.teams.map(t=>{const [x,z]=S.map.spawns[t],[fx,fz]=S.fwd[t],p=([a,b])=>[x+fx*a-fz*b,z+fz*a+fx*b];return{at:YARD.at,car:p(YARD.car),pad:p(YARD.pad)}});
/** Seconds until a delivery brings the kind `k`, 0 while one is waiting, Infinity when none is planned. */
export function rideIn(S,k,team=-1){if(S.rides.some(r=>r.k===k&&(r.own==null||r.own===team)))return 0;for(let i=S.rideN;i<S.ridePlan.length;i++)if(S.ridePlan[i].k.includes(k))return S.ridePlan[i].at-S.t;return Infinity}
const park=(S,k,x,z,more)=>{const r={id:S.id++,k,x,z,dir:datan2(-x,-z),hp:RIDES[k].hp,n:RIDES[k].ammo||0,...more};S.rides.push(r);return r};
// one vehicle per place: a lighter one that nobody wanted makes room, an equal or better one stays
function deliver(S,k,x,z,more){const old=S.rides.filter(r=>hyp(r.x-x,r.z-z)<3&&!RIDES[r.k].only);if(old.some(r=>RIDES[r.k].tier>=RIDES[k].tier))return false;S.rides=S.rides.filter(r=>!old.includes(r));park(S,k,x,z,more);return true}
function deliveries(S){const p=S.ridePlan[S.rideN];
  if(p&&S.t>=p.at){S.rideN++;const up=[];SITES.forEach((l,c)=>{for(const n of l){const [,x,z]=S.map.plots.find(q=>q[0]===n);if(deliver(S,p.k[c],x,z)&&!up.includes(p.k[c]))up.push(p.k[c])}});if(up.length)S.emit('rideup',{k:up[0],k2:up[1]||'',tier:p.tier})}
  if(!S.yards.length)S.yards=yards(S);
  if(S.t<S.yards[0].at)return;const k=draw(S,3);S.yards.forEach((y,t)=>{y.at+=YARD.at;if(deliver(S,k,...y.car,{own:t,rolls:YARD.rolls}))S.emit('yardup',{team:t,k})})}
/** The vehicle at the own respawn point that can still be swapped, for a hero standing on the platform. */
export function swap(S,u){if(u.dead||u.held)return null;const y=S.yards[u.team];return y&&hyp(u.x-y.pad[0],u.z-y.pad[1])<YARD.reach?S.rides.find(r=>r.own===u.team&&r.rolls>0)||null:null}
export function reroll(S,u){const r=swap(S,u);if(!r||u.gold<YARD.cost)return false;u.gold-=YARD.cost;S.rides=S.rides.filter(x=>x!==r);const n=park(S,draw(S,3,r.k),r.x,r.z,{own:u.team,rolls:r.rolls-1});S.emit('reroll',{id:u.id,k:n.k,x:n.x,z:n.z,left:n.rolls});return true}
/** Puts a hero into a vehicle at once, or with k null out of the one it is in, and nothing is left standing about. Whoever is down or carried off gets it as soon as possible. hp: another life than usual · wait: seconds until it comes. For the custom training match (lab.js). */
export function seat(S,u,k,hp=0,wait=0){if(u.ride){const r=u.ride;u.ride=null;u.off=u.offWish=0;u.weave=null;S.emit('ridegone',{id:u.id,k:r.k,x:u.x,z:u.z})}u.spare=null;if(!k||walks(u))return;const keep={hp:hp||RIDES[k].hp,max:hp||undefined,n:RIDES[k].ammo||0,of:RIDES[k].only?u.id:null};if(wait||u.dead||u.held)u.spare={k,at:S.t+wait,keep};else board1(S,u,{k,keep})}
const allowed=(r,u)=>(r.own==null||r.own===u.team)&&(r.of==null||r.of===u.id);
/** The nearest vehicle this hero could take if only it had the licence. */
export function offer(S,u){if(walks(u)||u.dead||u.held||u.off>0)return null;const cur=u.ride?RIDES[u.ride.k].tier:0;let b=null,bd=OFFER;for(const r of S.rides){const d=hyp(r.x-u.x,r.z-u.z);if(d<bd&&RIDES[r.k].tier>cur&&!holds(u,r.k)&&allowed(r,u)){b=r;bd=d}}return b}
export function buyLicense(S,u,k){const cost=licenseCost(u,k);if(!cost||walks(u)||u.lic.includes(k)||u.lic.includes(ANY)||u.gold<cost)return false;u.gold-=cost;u.lic.push(k);S.emit('license',{id:u.id,k});return true}
export function stepRides(S){if(S.mode.fleet)stepFleet(S);else deliveries(S);
  for(const u of S.heroes){if(u.held)stepHeld(S,u);const r=u.ride;if(r?.back&&S.t>=r.back)heal(S,u,r);if(r?.dive&&S.t>=r.dive.at)surface(S,u,r);if(u.surf&&S.t>=u.surf.until)land(S,u);if(tainted(u)&&S.t>=r.taint.next)sap(S,u,r);if(u.ride)stepOff(S,u);else if(u.spare)stepSpare(S,u);arm(u)}
  for(const r of S.rides)if(r.back&&S.t>=r.back){r.back=0;r.hp=RIDES[r.k].hp}
  if(!S.rides.length)return;for(const u of S.heroes){if(u.dead||u.held||u.off>0||u.stun>0||u.rideLock>S.t||u.fly||u.ride?.copy||walks(u))continue;const cur=u.ride?RIDES[u.ride.k].tier:0;
    for(const r of S.rides)if(RIDES[r.k].tier>cur&&allowed(r,u)&&hyp(r.x-u.x,r.z-u.z)<TOUCH+u.r){if(yields(S,u))break;if(holds(u,r.k)){mount(S,u,r);break}if(!(u.noLic>S.t)){u.noLic=S.t+4;S.emit('nolic',{id:u.id,k:r.k})}}}}
function mount(S,u,r){if(u.ride)drop(S,u);u.spare=null;S.rides=S.rides.filter(x=>x!==r);u.ride={k:r.k,of:r.of??null,haul:r.haul||1,hp:r.hp,maxhp:r.max||RIDES[r.k].hp,n:r.n,back:r.back||0,got:null,crew:[],dive:null,copy:!!r.copy,fuse:r.fuse||null,taint:r.taint||null};if(tainted(u)){r.taint.next=S.t+1;S.emit('tainted',{id:u.id,by:r.taint.by,k:r.k})}u.off=u.offWish=0;u.weave=null;u.cds[SLOT.RIDE]=Math.max(0,(r.cd?.[0]||0)-S.t);u.cds[SLOT.RIDE2]=Math.max(0,(r.cd?.[1]||0)-S.t);u.recall=0;u.dir=r.dir;S.emit('mount',{id:u.id,k:r.k,x:r.x,z:r.z})}
/** The rider wants to get off. It starts as soon as the current blow is over, so a tap during an attack is not lost. */
export function leave(S,u){if(u.held?.ally){ashore(S,u,false);return true}if(!u.ride||u.dead||u.off>0)return false;u.offWish=S.t+.8;return true}
// Getting off: one second standing still. A hit or a stun in that time puts the rider back into the seat.
function stepOff(S,u){const R=RIDES[u.ride.k];if(u.off>0){if(u.stun>0||u.lastHit>u.offAt){u.off=0;u.act=0;S.emit('getoffstop',{id:u.id,x:u.x,z:u.z});return}
    if((u.off=LEAVE-(S.t-u.offAt))>1e-6)return;u.off=0;u.act=0;drop(S,u,S.mode.fleet?.away);const w=SIDE*HEROES[u.hero].scale,p=S.valid(u.x+dcos(u.dir)*w,u.z-dsin(u.dir)*w,u);u.x=p[0];u.z=p[1];return}
  // with everybody in the air, half of the heroes could not use their skills: in such a match they fly low
  if(R.fly&&!S.mode.fleet)u.air=Math.max(u.air,S.t+.1);
  if(u.offWish>S.t&&u.act<=0&&u.stun<=0){halt(S,u);u.offWish=0;u.off=LEAVE;u.offAt=S.t;u.act=LEAVE+.1;u.actMove=false;u.recall=0;u.weave=null;u.push=null;S.emit('getoff',{id:u.id,k:u.ride.k,x:u.x,z:u.z,d:LEAVE})}}
/** The vehicle stays behind with the life, the ammunition and the cooldowns it has left. In a match where everybody has one of their own it leaves instead, and comes back after `away` seconds, or as soon as the driver can get in again. */
function drop(S,u,away=0){const r=u.ride;u.ride=null;u.weave=null;u.rideLock=S.t+LOCK;if(r.copy||S.mode.fleet&&r.of!=null){S.emit('ridegone',{id:u.id,k:r.k,x:u.x,z:u.z});return}
  if(S.mode.fleet){u.spare={k:r.k,at:S.t+away,keep:{hp:r.hp,n:r.n,back:r.back,cd:[S.t+u.cds[SLOT.RIDE],S.t+u.cds[SLOT.RIDE2]]}};S.emit('ridegone',{id:u.id,k:r.k,x:u.x,z:u.z});return}
  S.rides.push({id:S.id++,k:r.k,of:r.of,haul:r.haul,max:r.maxhp,x:u.x,z:u.z,dir:u.dir,hp:r.hp,n:r.n,back:r.back,fuse:r.fuse,taint:r.taint,cd:[S.t+u.cds[SLOT.RIDE],S.t+u.cds[SLOT.RIDE2]]});S.emit('dismount',{id:u.id,k:r.k,x:u.x,z:u.z})}
/** Shaken off by a skill: the vehicle stays where it is, and for `bar` seconds neither the rider nor anyone who was on board may get on one. Returns whether there was a vehicle. */
export function unseat(S,u,bar){const r=u.ride;for(const h of[u,...(r?.crew||[])]){h.noRide=S.t+bar;h.rideLock=Math.max(h.rideLock||0,h.noRide);S.emit('noride',{id:h.id,x:h.x,z:h.z,d:bar})}
  if(!r)return false;halt(S,u);if(u.off>0)u.act=0;u.off=u.offWish=0;u.push=null;drop(S,u);u.rideLock=u.noRide;const w=SIDE*HEROES[u.hero].scale,p=S.valid(u.x+dcos(u.dir)*w,u.z-dsin(u.dir)*w,u);u.x=p[0];u.z=p[1];return true}
/** The vehicle takes damage before its rider. Returns what is left over for the hero. */
export function absorb(S,u,a){const r=u.ride,mend=RIDES[r.k].mend;if(r.hp<=0)return a;r.hp-=a;if(r.hp>0)return 0;const rest=-r.hp;if(mend){r.hp=0;r.taint=null;r.back=S.t+mend;S.emit('rideout',{id:u.id,k:r.k,x:u.x,z:u.z,d:mend})}else crash(S,u);return rest}
// ---------------- a poisoned vehicle (scorpion)
export const PARKED=1.1; // how far around its middle a vehicle on the ground can be hit
/** A vehicle nobody sits in is poisoned: whoever of another team gets on loses `k` of its full life each second until it breaks. Returns false when there is nothing to gain. */
export function taint(S,u,r,k){if(r.own===u.team||r.taint?.team===u.team)return false;r.taint={by:u.id,team:u.team,k,next:0};S.emit('fx',{k:'scorpion_prick',id:u.id,x:r.x,z:r.z});return true}
export const tainted=u=>!!u.ride?.taint&&u.ride.taint.team!==u.team&&u.ride.hp>0;
// Once a second instead of each step. It is not a blow, so it does not keep the rider from getting off.
function sap(S,u,r){r.taint.next=S.t+1;S.emit('fx',{k:'scorpion_sap',id:u.id,x:u.x,z:u.z});absorb(S,u,r.maxhp*r.taint.k)}
function heal(S,u,r){r.back=0;r.hp=r.maxhp;S.emit('rideback',{id:u.id,k:r.k,x:u.x,z:u.z})}
/** Class passive of the drivers: a while after their vehicle was destroyed a new one of the same kind arrives under them. Whatever they get on in the meantime counts instead. */
function stepSpare(S,u){if(S.t<u.spare.at||u.dead||u.held||u.stun>0||u.rideLock>S.t)return;const {k,keep}=u.spare;board1(S,u,u.spare);if(!keep)S.emit('spare',{id:u.id,k,x:u.x,z:u.z})}
const promise=(S,u,k)=>{const d=S.mode.fleet?.wait||(HEROES[u.hero].role===DRIVER.role?DRIVER.wait:0);if(!d)return;u.spare={k,at:S.t+d};S.emit('sparewait',{id:u.id,k,d})};
function crash(S,u){const k=u.ride.k;if(!u.ride.copy&&u.ride.of==null)promise(S,u,k);u.ride=null;u.off=0;u.weave=null;u.rideLock=S.t+CRASH_STUN;u.push=null;u.stun=Math.max(u.stun,CRASH_STUN);S.emit('crash',{id:u.id,k,x:u.x,z:u.z});S.emit('stun',{id:u.id,d:CRASH_STUN})}
/** Damage of a vehicle skill: the machine itself, plus what the rider's equipment adds, times the skill damage bonus of that equipment.
 *  The hero's own attack does not count, so every hero drives equally well and only the bag makes the difference. `ms` is counted per percent. */
export const rideDamage=(k,u)=>{const v=strike(k).v,I=u.it;let g=0;for(const s in v.gear)g+=v.gear[s]*(s==='atk'?I.atk+I.ap*.4:I[s])*(s==='ms'?100:1);return(v.d+v.l*u.lvl+g)*(1+I.sp)};
const GEAR={atk:'裝備攻擊（魔能算四成）',hp:'裝備生命',arm:'裝備物防',mr:'裝備魔防',ms:'裝備移速％'};
/** The same formula in words; empty for a vehicle whose skill does no damage. */
export const rideFormula=k=>{const v=strike(k)?.v;return v?`${v.n?'每一刀 ':''}${v.low?`衝速 ${v.low*100}%～100% × `:''}（${v.d}${v.l?` ＋ 等級 × ${v.l}`:''}${Object.entries(v.gear).map(([s,x])=>` ＋ ${GEAR[s]} × ${x}`).join('')}）×（1 ＋ 裝備技能傷害％）`:''};
// ---------------- a vehicle for ten seconds (penguin)
/** Whose vehicle is copied: the driver nearest to the point the player aims at. Without a choice (the point is the hero itself) the heaviest one, then the nearest. */
export function riderAt(S,u,x,z,R){const pick=hyp(x-u.x,z-u.z)>.5;let b=null,bs=1e9;for(const h of S.heroes){if(h===u||h.dead||h.held||!h.ride||!S.visible(h,u.team)||hyp(h.x-u.x,h.z-u.z)>R)continue;const s=pick?hyp(h.x-x,h.z-z):hyp(h.x-u.x,h.z-u.z)-RIDES[h.ride.k].tier*100;if(s<bs){bs=s;b=h}}return b}
/** A copy of the vehicle of `h` in the state it is in now, a snowboard when there is nobody. The hero's own vehicle waits where it is. */
export function surf(S,u,h,dur){const r=h?.ride&&!RIDES[h.ride.k].only?h.ride:null,k=r?.k||'snow';if(u.ride)drop(S,u);const spare=u.spare;u.surf={until:S.t+dur,k};
  mount(S,u,{k,x:u.x,z:u.z,dir:u.dir,hp:r?r.hp:RIDES[k].hp,n:r?r.n:RIDES[k].ammo||0,back:r?.back||0,copy:true});u.spare=spare} // borrowed: a new vehicle that is on its way still comes
// Time is up. A real vehicle taken on the lent licence stays on the ground, unless the hero may drive it anyway.
function land(S,u){u.surf=null;if(!u.ride||!u.ride.copy&&holds(u,u.ride.k))return;halt(S,u);if(u.off>0)u.act=0;u.off=u.offWish=0;const own=u.ride.copy;drop(S,u);if(own)u.rideLock=S.t+.6}
// ---------------- the fishing boat (seal)
/** Brings the hero's own vehicle: a new one under the hero, wherever the last one was. What the hero sat in before stays behind; a replacement that is on its way still comes. */
export function launch(S,u,k,hp,haul){S.rides=S.rides.filter(r=>r.of!==u.id);if(u.ride?.of===u.id)u.ride=null;else if(u.ride)drop(S,u);const spare=u.spare;mount(S,u,{k,of:u.id,haul,max:hp,x:u.x,z:u.z,dir:u.dir,hp,n:0});u.spare=spare}
/** How much a catch at this place is worth, 1 = all of it. Fish become rare where somebody has just been fishing. */
export function shoal(S,u,x,z){const v=RIDES.boat.skill.v,l=u.fished=(u.fished||[]).filter(f=>S.t-f.t<v.rest);let k=1;for(const f of l)if(hyp(f.x-x,f.z-z)<v.near)k*=v.less;return Math.max(v.least,k)}
// ---------------- a vehicle as a bomb (sloth)
/** The vehicle goes up after `v.wait` seconds, wherever it is by then and whoever sits in it. Nothing happens when it was destroyed before. */
export function rig(S,u,I){const {v}=I,F=u.ride.fuse={by:u,at:S.t+v.wait},where=()=>S.heroes.find(h=>h.ride?.fuse===F)||S.rides.find(p=>p.fuse===F);
  S.zone({k:'fuse',x:u.x,z:u.z,r:I.r,dur:v.wait,u,team:u.team,every:TICK,fn:z=>{const p=where();if(!p){z.dur=0;return}z.x=p.x;z.z=p.z}});
  S.at(v.wait,()=>{const p=where();if(!p)return;const r=p.ride||p,{x,z}=p,D=Math.max(0,r.hp)*v.k;
    if(p.ride){halt(S,p,true);p.ride=null;p.off=0;p.weave=null;p.rideLock=S.t+LOCK;if((p===u||S.mode.fleet)&&!r.copy&&r.of==null)promise(S,p,r.k)}else S.rides=S.rides.filter(q=>q!==p);
    S.emit('carcrash',{id:u.id,k:r.k,x,z,r:I.r});S.emit('fx',{k:'sloth_s2_go',id:u.id,x,z,r:I.r});if(!D)return;for(const e of S.foes(u,x,z,I.r))S.hurt(u,e,D,{ride:true});
    // it hurts itself, so the enemy who fought it last gets the credit
    if(!u.dead&&!u.held&&hyp(u.x-x,u.z-z)<I.r){u.wreck=true;S.hurt(null,u,D);u.wreck=false}},null)}
// ---------------- longer jumps on skates
// Skills that carry the hero itself somewhere. A leap backwards is written in `v.back`, all others go as far as their range.
const LEAPS={yak:['s1'],fox:['s1'],deer:['s3'],boar:['s3'],turtle:['s1'],tiger:['s1'],wolf:['s3','s2'],raven:['s3'],hedgehog:['s3'],otter:['s3'],goat:['s3'],mole:['s3'],monkey:['s1'],lion:['s3'],bear:['s3'],croc:['s3'],rooster:['s1'],raccoon:['s3'],rhino:['s2'],pangolin:['s1'],chameleon:['s3'],stoat:['s1','s2'],jackal:['s3','s2'],peacock:['s1'],penguin:['s3'],panda:['s1']},COMMON=['dash','flash'];
/** How much further the skill `k` (table entry, or dash / flash) goes on what the hero is wearing; 0 when nothing changes. */
export const leap=(u,k)=>{const f=u.ride&&RIDES[u.ride.k].far;return f&&(COMMON.includes(k)||LEAPS[u.hero]?.includes(k))?f:0};
export const stretch=(I,f)=>I.v?.back?{...I,v:{...I.v,back:I.v.back*(1+f)}}:{...I,range:I.range*(1+f)};
// ---------------- equipment for vehicles
/** Why something cannot be bought: own, ride (needs the right vehicle), full or gold. Empty when it can. */
export function rigBlock(u,k){const G=RIGS[k];if(!G)return'none';if(G.only){if(u.ride?.k!==G.only)return'ride';if(u.ride.n>=RIDES[G.only].ammo)return'full'}else if(u.rig.includes(k))return'own';return u.gold<G.cost?'gold':''}
export function buyRig(S,u,k){if(rigBlock(u,k))return false;const G=RIGS[k];u.gold-=G.cost;if(G.only)u.ride.n=Math.min(RIDES[G.only].ammo,u.ride.n+G.v.n);else u.rig.push(k);S.emit('rig',{id:u.id,k,x:u.x,z:u.z});return true}
// with the gun a hero fights at the distance of the gun, unless its own reaches further
function arm(u){const own=HEROES[u.hero].range,g=!!u.ride&&!RIDES[u.ride.k].feet&&u.rig.includes('gun');if(g===u.gun)return;u.gun=g;u.range=g?Math.max(own,RIGS.gun.v.range):own;u.ranged=u.range>4}
/** Damage of one whole burst. Unlike the vehicle skills this is a basic attack, so the hero's own attack counts. */
export const gunDamage=u=>{const v=RIGS.gun.v;return v.d+v.l*u.lvl+v.a*u.atk};
/** The basic attack while a gun is mounted; Sim.attack has already checked the target. */
export function gunfire(S,u,t){const v=RIGS.gun.v,D=gunDamage(u)/v.n;let sum=0;u.cd=v.every/(1+u.it.as*v.as);u.act=.1;u.recall=0;u.seen=S.t;u.hide=0;S.emit('gun',{id:u.id,to:t.id,n:v.n,gap:v.gap,every:u.cd});
  for(let i=0;i<v.n;i++)S.at(.04+i*v.gap,()=>{if(t.dead||!u.gun)return;S.shoot({k:'bullet',u,x:u.x+dsin(u.dir)*1.1,z:u.z+dcos(u.dir)*1.1,home:t,sp:v.sp,life:2,one:true,end:()=>{sum+=S.hurt(u,t,D,{ride:true});if(i===v.n-1&&sum)S.landed(u,t,sum,false)}})},u,false)}
// ---------------- carried off
/** The hero is inside the saucer: nobody can hurt it, it can do nothing, and it is wherever the saucer is. */
function seize(S,u,e){const hold=S.mode.fleet?.hold||RIDES.ufo.skill.v.hold;S.breakOff(e);if(e.ride)drop(S,e);Object.assign(e,{held:{by:u,t:S.t,until:S.t+hold},push:null,recall:0,act:0,hide:0,wish:null,tgt:null,stun:0,root:0,slowT:0});e.in.x=e.in.z=0;e.in.atk=false;u.ride.got=e;u.cds[SLOT.RIDE]=.6;S.emit('abduct',{id:e.id,by:u.id,x:e.x,z:e.z,d:hold})}
function free(S,e){const u=e.held.by,p=S.valid(e.x,e.z,e);e.held=null;e.heldT=S.t+RESPITE;e.immune=Math.max(e.immune,.6);e.x=p[0];e.z=p[1];if(u.ride?.got===e){u.ride.got=null;u.cds[SLOT.RIDE]=RIDES.ufo.skill.cd}S.emit('freed',{id:e.id,by:u.id,x:e.x,z:e.z})}
// one place decides about every way out: time is up, the saucer is gone, or its rider is dead or has got off
function stepHeld(S,e){if(e.held.ally){stepCrew(S,e);return}const u=e.held.by;if(S.t>=e.held.until||u.dead||u.ride?.got!==e)free(S,e);else{e.x=u.x;e.z=u.z}}
// ---------------- passengers of the submarine: held like a captive, but by a friend, and free to go at any time
/** The submarine this hero could get into right now. */
export function berth(S,u){if(walks(u)||u.noRide>S.t||u.dead||u.held||u.ride||u.fly||u.off>0||u.stun>0||u.landT>S.t)return null;for(const h of S.heroes)if(h!==u&&h.team===u.team&&!h.dead&&h.ride){const R=RIDES[h.ride.k];if(R.seats&&h.ride.crew.length<R.seats&&hyp(h.x-u.x,h.z-u.z)<R.skill3.v.reach)return h}return null}
export function board(S,u){const h=berth(S,u);if(!h)return false;h.ride.crew.push(u);Object.assign(u,{held:{by:h,t:S.t,until:Infinity,ally:true},push:null,recall:0,act:0,hide:0,wish:null,tgt:null,root:0,slowT:0});u.in.x=u.in.z=0;u.in.atk=false;S.emit('aboard',{id:u.id,by:h.id,x:u.x,z:u.z});return true}
function ashore(S,e,hit){const h=e.held.by,c=h.ride?.crew,i=c?c.indexOf(e):-1,sd=i===1?-1:1,p=S.valid(h.x+dcos(h.dir)*1.9*sd,h.z-dsin(h.dir)*1.9*sd,h);if(i>=0)c.splice(i,1);e.held=null;e.landT=S.t+(hit?3:.8);e.x=p[0];e.z=p[1];if(hit)S.shove(e,e.x-h.x,e.z-h.z,1.5,.25);S.emit('ashore',{id:e.id,by:h.id,x:e.x,z:e.z,hit})}
// any hit since they got in throws everybody out; bots have only come for the journey
function stepCrew(S,e){const h=e.held.by,r=h.ride;if(h.dead||!r?.crew.includes(e)||h.lastHit>e.held.t)ashore(S,e,true);else if(!e.human&&!r.dive)ashore(S,e,false);else{e.x=h.x;e.z=h.z}}
// the closest place to stand around the spot that was picked
function shore(S,x,z){for(let r=0;r<14;r++)for(let i=0;i<(r?8+r*4:1);i++){const a=i*6.2831853/(8+r*4),X=x+dcos(a)*r,Z=z+dsin(a)*r;if(S.sd(X,Z)<-1.1&&S.solid.every(s=>s.dead||hyp(s.x-X,s.z-Z)>s.r+1.3))return[X,Z]}return null}
function surface(S,u,r){const {x,z}=r.dive;r.dive=null;S.emit('surface',{id:u.id,x:u.x,z:u.z,x2:x,z2:z});u.x=x;u.z=z;u.push=null;u.weave=null;if(u.ai)u.ai.path=null;for(const e of r.crew){e.x=x;e.z=z}}
/** Whether the vehicle skill can be used right now. Missiles need a shot left and somebody to lock on to; the player is told which of the two is missing. */
export function rideReady(S,u,s){if(u.ride.k!=='heli'||s!==SLOT.RIDE)return true;const why=u.ride.n<1?'ammo':target(S,u)?'':'target';if(why&&!(u.noShot>S.t)){u.noShot=S.t+1;S.emit('noshot',{id:u.id,why})}return!why}
// what a missile locks on to: heroes before everything else, then the guardian, then whoever is closest
const target=(S,u)=>{let b=null,bs=1e9;for(const e of S.foes(u,u.x,u.z,RIDES.heli.skill.range)){if(!S.visible(e,u.team))continue;const s=hyp(e.x-u.x,e.z-u.z)+(e.kind==='hero'?0:e.boss?50:100);if(s<bs){bs=s;b=e}}return b};
/** Weaving: the way ahead swings from side to side. Called by Sim.move with the velocity the player asks for; without one it keeps going. */
export function weave(S,u,vx,vz){if(u.charge)return throttle(S,u,vx,vz);const w=u.weave;if(S.t>=w.until){u.weave=null;return[vx,vz]}let s=hyp(vx,vz);if(s>.1){w.nx=vx/s;w.nz=vz/s}else s=S.speed(u);
  const q=w.sway*s*dcos((S.t-w.t)*w.turn);return[w.nx*s+w.nz*q,w.nz*s-w.nx*q]}
// ---------------- the motorcycle: faster and faster while the skill is held, until something is in the way
/** 0 at the start, 1 at full speed. */
export const revs=(S,u)=>u.charge?Math.min(1,(S.t-u.charge.t)/RIDES.moto.skill.v.ramp):0;
// It keeps going on its own; the stick only turns it, and not on the spot.
function throttle(S,u,vx,vz){const c=u.charge,v=RIDES.moto.skill.v,a=datan2(c.nx,c.nz);
  if(vx||vz){let d=datan2(vx,vz)-a;d=datan2(dsin(d),dcos(d));const m=v.turn*TICK,b=a+Math.max(-m,Math.min(m,d));c.nx=dsin(b);c.nz=dcos(b)}
  const s=S.speed(u)*(1+v.up*revs(S,u));return[c.nx*s,c.nz*s]}
/** The player lets go of the button. A short tap still gives a short run. */
export function brake(S,u){if(u.charge)u.charge.end=Math.max(S.t,u.charge.t+RIDES.moto.skill.v.min)}
/** Ends the run; only now the cooldown starts. */
export function halt(S,u,hit){const c=u.charge;if(!c)return;u.charge=null;c.zone.dur=0;u.cds[SLOT.RIDE]=c.cd;if(!hit)S.emit('brake',{id:u.id,x:u.x,z:u.z,nx:c.nx,nz:c.nz})}
function bump(S,u,x,z){const c=u.charge,v=RIDES.moto.skill.v,k=revs(S,u),D=rideDamage('moto',u)*(v.low+(1-v.low)*k);halt(S,u,true);u.act=.35;S.emit('bump',{id:u.id,x,z,nx:c.nx,nz:c.nz,k});
  for(const e of S.foes(u,x,z,v.wide,true)){S.hurt(u,e,D,{ride:true});S.shove(e,e.x-u.x+c.nx*2,e.z-u.z+c.nz*2,v.push*(.4+.6*k),.24);S.cc(e,'stun',v.stun*(.4+.6*k),0,u)}}
const CASTS={
 // a zone goes along with it: it looks for something to hit after every step, and bots get out of its way
 moto(S,u,c){const {v,I,nx,nz}=c,r=u.ride,C=u.charge={t:S.t,end:Infinity,nx,nz,cd:u.cds[SLOT.RIDE]};S.emit('rev',{id:u.id,x:u.x,z:u.z,nx,nz,ramp:v.ramp});
  C.zone=S.zone({k:'bolt',x:u.x,z:u.z,r:I.r,dur:v.max+1,u,team:u.team,every:TICK,fn:z=>{if(u.charge!==C)return;if(u.ride!==r||u.dead||u.held||u.off>0||u.stun>0||u.mute>0||u.root>0||S.t>=Math.min(C.end,C.t+v.max)){halt(S,u);return}
   z.x=u.x+C.nx*.9;z.z=u.z+C.nz*.9;u.seen=S.t;if(S.foes(u,z.x,z.z,I.r,true).length)bump(S,u,z.x,z.z)}})},
 // The path is one zone made of many spots, so it costs one check per hero and no list of effects.
 snow(S,u,c){const {v,I}=c,r=u.ride,pts=[];S.emit('ski',{id:u.id,x:u.x,z:u.z,d:v.dur});
  S.zone({k:'snow',x:u.x,z:u.z,r:0,w:I.r,dur:v.dur+v.last,last:v.last,u,team:u.team,pts,every:.1,fn:z=>{const p=pts[pts.length-1];if(z.t<=v.dur&&!z.done){if(u.ride!==r||u.dead||u.held)z.done=true;else if(!p||hyp(p.x-u.x,p.z-u.z)>.75)pts.push({x:u.x,z:u.z,t:S.t+v.last});else p.t=S.t+v.last}
   while(pts.length&&pts[0].t<=S.t)pts.shift();
   for(const h of S.heroes){if(h.dead||h.held||h.air>S.t&&!u.it.fx.soar||!pts.some(p=>hyp(p.x-h.x,p.z-h.z)<I.r+h.r*.3))continue;if(h.team===u.team){h.haste=Math.max(h.hasteT>0?h.haste:0,v.ms);h.hasteT=Math.max(h.hasteT,.3)}else if(h.immune<=0)S.cc(h,'slow',.3,v.slow)}}})},
 board(S,u,c){const {v,nx,nz}=c;u.haste=v.ms;u.hasteT=v.dur;u.weave={t:S.t,until:S.t+v.dur,sway:v.sway,turn:v.turn,nx,nz};S.emit('weave',{id:u.id,x:u.x,z:u.z,d:v.dur})},
 bike(S,u,c){u.haste=c.v.ms;u.hasteT=c.v.dur;S.emit('sprint',{id:u.id,x:u.x,z:u.z,d:c.v.dur})},
 // the slide covers the ground in one go while the tail sweeps a full turn; every enemy is hit once
 car(S,u,c){const {v,I,nx,nz}=c,D=rideDamage('car',u),hit=new Set();u.act=v.dur;S.dash(u,nx,nz,I.range,v.dur);S.emit('drift',{id:u.id,x:u.x,z:u.z,nx,nz,d:v.dur,r:I.r});
  for(let i=0;i<=5;i++)S.at(v.dur*i/5,()=>{for(const e of S.foes(u,u.x,u.z,I.r))if(!hit.has(e)){hit.add(e);S.hurt(u,e,D,{ride:true});S.shove(e,e.x-u.x+nx,e.z-u.z+nz,v.push,.25);S.cc(e,'slow',v.t,v.slow)}},u,false)},
 tank(S,u,c){const {v,I,nx,nz}=c,D=rideDamage('tank',u);u.act=.55;S.emit('cannon',{id:u.id,x:u.x,z:u.z,nx,nz});
  S.at(.22,()=>{const boom=p=>{S.emit('shellhit',{id:u.id,x:p.x,z:p.z,r:I.r});for(const e of S.foes(u,p.x,p.z,I.r,true)){S.hurt(u,e,D*(SOLID_KINDS.has(e.kind)?S.mode.fleet?.wall.tank||1.6:1),{ride:true});S.shove(e,e.x-p.x,e.z-p.z,v.push,.25);S.cc(e,'stun',v.stun,0,u)}};
   // buildings are not hit by ordinary projectiles, so the shell checks for them itself
   S.shoot({k:'shell',u,x:u.x+nx*2,z:u.z+nz*2,vx:nx*v.sp,vz:nz*v.sp,r:v.shell,life:(I.range-2)/v.sp,line:true,stop:true,solid:true,hits:new Set(),dmg:0,end:boom})},u,false)},
 // everybody in the way is run over once
 coach(S,u,c){const {v,I,nx,nz}=c,D=rideDamage('coach',u),hit=new Set();u.act=v.dur;S.dash(u,nx,nz,I.range,v.dur);S.emit('ram',{id:u.id,x:u.x,z:u.z,nx,nz,d:v.dur,r:I.r});
  for(let i=0;i<=6;i++)S.at(v.dur*i/6,()=>{for(const e of S.foes(u,u.x+nx*1.4,u.z+nz*1.4,I.r))if(!hit.has(e)){hit.add(e);S.emit('ramhit',{id:e.id,x:e.x,z:e.z});S.hurt(u,e,D,{ride:true});S.shove(e,e.x-u.x+nx*2,e.z-u.z+nz*2,v.push,.22);S.cc(e,'stun',v.stun,0,u)}},u,false)},
 // The light is a zone that goes along with the saucer, so bots see it coming like any other. The time in the light starts again for whoever gets out of it.
 ufo(S,u,c){const {v,I}=c,r=u.ride;if(r.got){free(S,r.got);return}const lit=new Map;
  r.beam=S.zone({k:'beam',x:u.x,z:u.z,r:I.r,dur:v.beam,u,team:u.team,lit,every:TICK,fn:z=>{if(u.ride!==r||u.dead||u.stun>0){z.dur=0;return}z.x=u.x;z.z=u.z;
   const l=S.foes(u,u.x,u.z,I.r).filter(e=>e.kind==='hero'&&e.immune<=0&&!(e.heldT>S.t));for(const e of lit.keys())if(!l.includes(e))lit.delete(e);
   for(const e of l){const t=(lit.get(e)||0)+TICK;lit.set(e,t);e.seen=S.t;if(t>v.lit){z.dur=0;seize(S,u,e);return}}}})},
 cata(S,u,c){const {v,I}=c,m=S.map,in_=(a,lo,n)=>Math.max(lo,Math.min(lo+(n-1)*m.cell,a)),ax=in_(c.ax,m.x0,m.nx),az=in_(c.az,m.z0,m.nz),D=rideDamage('cata',u),d=hyp(ax-u.x,az-u.z),life=Math.max(v.min,d/v.sp);u.act=.8;S.emit('fling',{id:u.id,x:u.x,z:u.z,ax,az,d:life});
  S.at(.4,()=>{S.at(Math.max(0,life-v.warn),()=>S.zone({k:'warn',x:ax,z:az,r:I.r,dur:Math.min(life,v.warn),team:u.team}),null);
   S.shoot({k:'stone',u,x:u.x,z:u.z,tx:ax,tz:az,life,lob:Math.min(3.4,1.4+d*.02),end:()=>{S.emit('stonehit',{id:u.id,x:ax,z:az,r:I.r});for(const e of S.foes(u,ax,az,I.r,true))S.hurt(u,e,D*(SOLID_KINDS.has(e.kind)?S.mode.fleet?.wall.cata||v.wall:1),{ride:true})}})},u,false)},
 // homes in on one enemy; the damage is fixed when it is fired, armour is applied when it hits
 heli(S,u,c){const {v}=c,t=target(S,u),D=rideDamage('heli',u),i=RIDES.heli.ammo-u.ride.n--,sd=i%2?1:-1,w=(.52+.2*(i>>1))*1.28*sd,x=u.x+dcos(u.dir)*w,z=u.z-dsin(u.dir)*w;S.emit('missile',{id:u.id,x,z,to:t.id,i});
  S.shoot({k:'missile',u,x,z,home:t,sp:v.sp,life:8,one:true,end:p=>{const h=p.home;if(h.dead||hyp(h.x-p.x,h.z-p.z)>1.5)return;S.emit('missilehit',{id:u.id,x:p.x,z:p.z,r:c.I.r});S.hurt(u,h,D,{ride:true})}})}};
// The bait lies there on its own; what bites is decided when the line is pulled in.
CASTS.boat=(S,u,c)=>{const {v,ax:x,az:z}=c,r=u.ride;u.act=.35;S.emit('bait',{id:u.id,x:u.x,z:u.z,x2:x,z2:z,d:v.wait});
 S.at(v.wait,()=>{if(u.dead||u.held||u.ride!==r||hyp(u.x-x,u.z-z)>v.line){S.emit('nofish',{id:u.id,x,z});return}
  let q=S.rnd(),i=0;while(i<v.fish.length-1&&(q-=v.fish[i][2])>=0)i++;const g=Math.round(v.fish[i][1]*r.haul*shoal(S,u,x,z));u.fished.push({x,z,t:S.t});S.emit('catch',{id:u.id,i,g,x,z});S.earn(u,g,u)},null)};
// under the ground and up again somewhere else; everything else goes on in the meantime
CASTS.sub=(S,u,c)=>{const {v}=c,p=shore(S,c.ax,c.az)||[u.x,u.z];u.ride.dive={at:S.t+v.wait,x:p[0],z:p[1]};S.emit('dive',{id:u.id,x:u.x,z:u.z,x2:p[0],z2:p[1],d:v.wait,warn:v.warn})};
CASTS.mech=(S,u,c)=>{u.act=c.v.dur;S.dash(u,c.nx,c.nz,c.I.range,c.v.dur);S.emit('thrust',{id:u.id,x:u.x,z:u.z,nx:c.nx,nz:c.nz,d:c.v.dur})};
// six cuts in front of the machine, which may walk and turn while it strikes
const CASTS2={mech(S,u,c){const {v,I}=c,D=rideDamage('mech',u),r=u.ride,T=v.n*v.gap+.1;u.act=T;u.actMove=true;S.emit('combo',{id:u.id,x:u.x,z:u.z,n:v.n,gap:v.gap,d:T});
  for(let i=0;i<v.n;i++)S.at(.12+i*v.gap,()=>{if(u.ride!==r)return;const nx=dsin(u.dir),nz=dcos(u.dir),end=i===v.n-1,l=S.foes(u,u.x+nx*1.5,u.z+nz*1.5,I.r).filter(e=>(e.x-u.x)*nx+(e.z-u.z)*nz>-.8);S.emit('cut',{id:u.id,i,end,x:u.x,z:u.z,nx,nz,hit:l.length});
   for(const e of l){S.hurt(u,e,D*(end?v.last:1),{ride:true});if(end)S.shove(e,e.x-u.x,e.z-u.z,v.push,.2)}},u);S.at(T,()=>{u.actMove=false},u,false)},
 // bursts at the first enemy or at the end of its way; everybody close to it is hit once
 sub(S,u,c){const {v,I,nx,nz}=c,D=rideDamage('sub',u);u.act=.4;S.emit('minefire',{id:u.id,x:u.x,z:u.z,nx,nz});
  S.at(.18,()=>S.shoot({k:'mine',u,x:u.x+nx*1.4,z:u.z+nz*1.4,vx:nx*v.sp,vz:nz*v.sp,r:v.head,life:(I.range-1.4)/v.sp,line:true,stop:true,hits:new Set(),dmg:0,end:p=>{S.emit('minehit',{id:u.id,x:p.x,z:p.z,r:I.r});for(const e of S.foes(u,p.x,p.z,I.r))S.hurt(u,e,D,{ride:true})}}),u,false)}};
/** Vehicle skill; `c` is the aim, prepared by Sim.cast. */
export const rideCast=(S,u,c,s)=>(s===SLOT.RIDE2?CASTS2:CASTS)[u.ride.k](S,u,c);
// ---------------- bots
/** A player can tell the bots of the own side to leave licences and vehicles alone (Sim.wheels). Whoever is riding already finishes the ride. */
const yields=(S,u)=>!u.human&&S.calm[u.team];
const EARLY=60; // seconds before a delivery at which saving up starts
/** Automatic licences. True while gold is being saved, so the shop has to wait.
 *  Players choose theirs in the lobby (`wantLic`); it is bought when that kind is about to arrive or waiting somewhere. */
export function autoLicense(S,u){if(walks(u))return false;
  if(u.human){const all=!!S.mode.fleet||u.lic.includes(ANY);if(!all&&u.wantLic?.includes(ANY)&&passCost(u.hero)){if(RIDE_IDS.some(k=>rideIn(S,k,u.team)<EARLY)&&!buyLicense(S,u,ANY))return true}
    else if(!all)for(const k of u.wantLic||[])if(k!==ANY&&!u.lic.includes(k)&&rideIn(S,k,u.team)<EARLY&&!buyLicense(S,u,k))return true;for(const k of u.wantRig||[])if((u.lic.length||S.mode.fleet)&&!u.rig.includes(k)&&!buyRig(S,u,k))return true;return false}
  if(yields(S,u))return false;
  if(u.ride?.k==='heli'&&!u.ride.n&&u.bag.length>2)buyRig(S,u,'refill');if(u.ride&&!RIDES[u.ride.k].feet&&u.bag.length>3&&!u.rig.length&&(u.gunner??=S.rnd()<.4))buyRig(S,u,'gun');
  if(S.mode.fleet)return false;
  // Bots look after the corner their lane leads to. One licence per kind and team is enough, and only the richest saves for a heavy one, the others would just fall behind.
  const c=(u.lane??u.slot)%2?u.slot%2:(u.lane??u.slot)?1:0,next=S.ridePlan[S.rideN],soon=next&&S.t>next.at-EARLY?next.k[c]:null,rich=S.heroes.every(h=>h===u||h.team!==u.team||h.human||walks(h)||h.earned<u.earned);
  if(u.lic.includes(ANY))return false;const pass=passCost(u.hero)>0;
  const free=k=>!!k&&!S.heroes.some(h=>h.team===u.team&&h.lic.includes(k));
  if(rich&&u.bag.length>2){const y=S.rides.find(r=>r.own===u.team),k=[y?.k,soon].find(k=>k&&RIDES[k].tier===3&&!u.lic.includes(k));if(free(k))return!buyLicense(S,u,pass?ANY:k)}
  if(free(soon)&&RIDES[soon].tier<3&&u.bag.length>(RIDES[soon].tier>1?2:0))buyLicense(S,u,soon);return false}
/** Best vehicle worth a detour that no team-mate is already walking to: the better the vehicle, the longer the way. */
export function botRide(S,u){if(yields(S,u))return null;const cur=u.ride?RIDES[u.ride.k].tier:0;let b=null,bd=1;for(const r of S.rides){if(RIDES[r.k].tier<=cur||!holds(u,r.k)||u.ride?.copy||!allowed(r,u))continue;const d=hyp(r.x-u.x,r.z-u.z)/(16+RIDES[r.k].tier*30);if(d<bd&&!S.heroes.some(h=>h!==u&&h.team===u.team&&!h.dead&&h.ai.goal===r.id)){b=r;bd=d}}return b}
// flies over the nearest hero, switches the light on there and stays above it
function botBeam(S,u,c){const r=u.ride,on=r.beam&&r.beam.t<r.beam.dur;if(!c||r.got||c.heldT>S.t||!(on||S.ready(u,SLOT.RIDE)))return false;const d=hyp(c.x-u.x,c.z-u.z);if(d>8)return false;
  if(!on&&d<2.3)S.cast(u,SLOT.RIDE,u.x,u.z);u.tgt=c;u.in.atk=!on;u.in.x=d>.3?(c.x-u.x)/d:0;u.in.z=d>.3?(c.z-u.z)/d:0;return true}
/** Team-mates near a submarine that is about to leave come along, unless they are busy. True while walking there or once inside. */
export function botBoard(S,u,near){if(walks(u)||near.length||u.ride||u.hp<u.maxhp*.5||u.landT>S.t)return false;for(const h of S.heroes){const r=h.ride;if(h===u||h.team!==u.team||h.dead||!r?.dive||r.crew.length>=RIDES[r.k].seats||hyp(r.dive.x-u.x,r.dive.z-u.z)<30)continue;const d=hyp(h.x-u.x,h.z-u.z);if(d>10)continue;if(d<RIDES[r.k].skill3.v.reach-.4)return board(S,u);u.in.x=(h.x-u.x)/d;u.in.z=(h.z-u.z)/d;return true}return false}
// back to the front of its own lane, when that is a long way
function botDive(S,u,near){if(near.length||u.ride.dive||!S.ready(u,SLOT.RIDE)||u.hp<u.maxhp*.6)return false;const l=Math.min(u.lane??0,S.lanes.length-1),L=S.lanes[l],k=Math.max(4,Math.min(L.length-5,S.front(u.team,l)-2)),p=L[u.team?L.length-1-k:k];return hyp(p[0]-u.x,p[1]-u.z)>70&&S.cast(u,SLOT.RIDE,p[0],p[1])}
/** Uses the vehicle skill where it makes sense. True when it was used. */
// keeps the machine on the enemy it was started for, and lets go once that one is out of reach
function botRam(S,u){const c=u.charge,e=c.at,d=e?hyp(e.x-u.x,e.z-u.z):99;if(!e||e.dead||e.held||d>17||!S.visible(e,u.team)){brake(S,u);return}u.in.x=(e.x-u.x)/(d||1);u.in.z=(e.z-u.z)/(d||1);u.in.atk=false}
export function botSkill(S,u,near,D){if(u.charge){botRam(S,u);return true}if(u.ride?.k==='ufo'&&botBeam(S,u,near[0]))return true;if(u.ride?.k==='sub'){const c=near[0],d=c?hyp(c.x-u.x,c.z-u.z):99;if(d<11.5&&S.ready(u,SLOT.RIDE2)&&S.rnd()<[.3,.6,.9][D])return S.cast(u,SLOT.RIDE2,...S.lead(u,c,RIDES.sub.skill2.v.sp,.18,D));botDive(S,u,near);return false}
  if(u.ride?.k==='mech'){const c=near[0];if(!c||S.rnd()>[.3,.6,.9][D])return false;const d=hyp(c.x-u.x,c.z-u.z);return d<3.6?S.cast(u,SLOT.RIDE2,c.x,c.z):d<11&&d>4.5&&S.cast(u,SLOT.RIDE,c.x,c.z)}
  if(!u.ride||!S.ready(u,SLOT.RIDE)||S.rnd()>[.3,.6,.9][D])return false;const k=u.ride.k,c=near[0];
  if(k==='bike'||k==='board'||k==='snow')return(u.in.x||u.in.z)&&S.cast(u,SLOT.RIDE,u.x+u.in.x,u.z+u.in.z);
  if(k==='boat'){if(c)return false;const a=u.dir+(S.rnd()-.5)*2;return S.cast(u,SLOT.RIDE,u.x+dsin(a)*7,u.z+dcos(a)*7)}
  if(k==='moto'){if(!c)return false;const d=hyp(c.x-u.x,c.z-u.z);if(d<4||d>13||!S.clear(u.x,u.z,c.x,c.z)||!S.cast(u,SLOT.RIDE,c.x,c.z))return false;u.charge.at=c;return true}
  if(k==='heli')return!!(c||u.tgt?.boss)&&u.ride.n>0&&S.cast(u,SLOT.RIDE,u.x,u.z);
  if(k==='ufo')return false;
  if(k==='car'||k==='coach'){if(!c)return false;const d=hyp(c.x-u.x,c.z-u.z);return d<(k==='car'?6.5:9)&&S.cast(u,SLOT.RIDE,c.x,c.z)}
  if(k==='cata'){const l=S.heroes.filter(h=>S.foe(u,h)&&S.visible(h,u.team)&&hyp(h.vx,h.vz)<1&&hyp(h.x-u.x,h.z-u.z)<70),e=l.length?l[S.rnd()*l.length|0]:S.solid.find(s=>S.foe(u,s)&&S.units.some(m=>m.kind==='minion'&&m.team===u.team&&!m.dead&&hyp(m.x-s.x,m.z-s.z)<9));return!!e&&S.cast(u,SLOT.RIDE,e.x,e.z)}
  if(c)return S.cast(u,SLOT.RIDE,...S.lead(u,c,24,.22,D));
  const e=u.tgt;return!!e&&!e.dead&&e.kind!=='mon'&&hyp(e.x-u.x,e.z-u.z)<13&&S.cast(u,SLOT.RIDE,e.x,e.z)}
