// All battle balance numbers live here. 98 heroes (all but the first sixteen in roster3.js to roster8.js), each with a passive (p), two skills (s1, s3) and an ultimate (s2).
// Behaviour lives in kits1.js / kits.js; the numbers of each skill sit in `v` so they can be edited as a table.
// tools/export_data.mjs turns these tables into JSON (Godot client) and TSV (spreadsheets); edit here, then run it.
import { ROSTER3, SPELL3 } from './roster3.js';
import { ROSTER4, SPELL4 } from './roster4.js';
import { ROSTER5, SPELL5 } from './roster5.js';
import { ROSTER6, SPELL6 } from './roster6.js';
import { ROSTER7, SPELL7 } from './roster7.js';
import { ROSTER8, SPELL8 } from './roster8.js';
export const TICK=1/30;
/** Magic defence by role: [at level one, per level]. Physical defence is listed with each hero; one that should differ from its role gets `mr` / `mrL` in its own entry. */
export const MAGIC_DEF={坦克:[32,3.4],戰士:[28,3],刺客:[24,2.6],法師:[25,2.6],射手:[19,2.1],輔助:[28,3],駕駛:[27,2.8]};
/** Grievous wounds: share of all healing that is lost, and for how many seconds after a hit. Shields are not affected. */
export const WOUND={t:3,part:.25,full:.4};
/** Only mages have mana. pool and back (per second): [at level one, per level]; cost by skill: the same. low: a bot below this share walks home, spare: it does not waste skills on minions below this one.
 *  kill / assist: share of the pool that comes back. Calm heroes and heroes at their spring recover mana at the same share of the pool as life. */
export const MANA={role:'法師',pool:[460,48],back:[2,.35],cost:{s1:[40,3],s3:[50,4],s2:[90,8]},kill:.15,assist:.08,low:.12,spare:.45};
/** Mana a skill takes; 0 for heroes without mana. A hero may name its own `mp` with a skill. */
export const manaCost=(h,k,lvl)=>{const H=HEROES[h];if(!H.mp||!MANA.cost[k])return 0;const [a,l]=H[k].mp||MANA.cost[k];return a+l*(lvl-1)};
export const HEROES={
 yak:{name:'烏戈',title:'崩岳守護者',role:'坦克',color:'#54e8d2',hp:1110,hpL:122,atk:57,atkL:5.6,arm:36,armL:3.8,as:.82,range:2.5,ms:5.2,r:.85,scale:1.26,wind:.30,
  bio:'毛海下藏著整座山的重量。跳進敵陣，把所有人拉到自己面前。',
  p:{name:'不動如山',icon:'mountain',v:{dr:.03,max:4,r:6},desc:'6 公尺內每有一名敵方英雄，受到的傷害減少 3%，最多 4 名。'},
  s1:{name:'崩岳躍擊',cd:9,range:7,r:3.1,aim:'spot',icon:'leap',v:{d:80,l:26,a:.6,stun:.8},desc:'躍向指定地點砸落，造成範圍傷害並暈眩 0.8 秒。'},
  s3:{name:'角挑',cd:12,range:2.8,r:2,aim:'dir',icon:'toss',v:{d:55,l:17,a:.4,back:2.6,stun:.6},desc:'以巨角挑起正前方的敵人，甩到自己身後並暈眩 0.6 秒。'},
  s2:{name:'獸王咆哮',cd:36,range:0,r:6,aim:'self',icon:'roar',v:{d:110,l:28,a:.5,shield:90,sp:.24,slow:.45,t:2.2},desc:'怒吼將周圍敵人拉近並緩速，自身獲得大量護盾。'}},
 fox:{name:'緋羽',title:'狐火劍客',role:'刺客',color:'#ff8a3c',hp:805,hpL:88,atk:74,atkL:8.1,arm:25,armL:2.9,as:1.06,range:2.6,ms:6.0,r:.6,scale:1.32,wind:.22,
  bio:'刀出鞘時，火已經燒到你背後。擊殺後瞬斬立即重置，適合收割。',
  p:{name:'狐火印',icon:'foxmark',v:{d:12,l:4,a:.18,t:4},desc:'技能命中會留下 4 秒狐火印，下一次普攻引爆它，造成額外傷害。'},
  s1:{name:'狐火瞬斬',cd:7.5,range:6.4,r:1.3,aim:'dir',icon:'dash',v:{d:64,l:21,a:.72},desc:'化作狐火衝刺，斬擊路徑上的敵人。擊殺英雄會重置冷卻。'},
  s3:{name:'三簇鬼火',cd:10,range:7,r:0,aim:'self',icon:'wisps',v:{d:28,l:9,a:.26,n:3,again:.4},desc:'放出三團鬼火，自動追向附近的敵人，優先英雄；同一目標的後續鬼火傷害較低。'},
  s2:{name:'九尾亂舞',cd:32,range:0,r:3.9,aim:'self',icon:'tails',v:{d:28,l:8.5,a:.35,n:6,dr:.6,dur:1.2},desc:'九道火尾環身連斬，持續 1.2 秒，期間大幅減傷，可以移動。'}},
 owl:{name:'月翎',title:'觀星法師',role:'法師',color:'#b69bff',hp:770,hpL:88,atk:57,atkL:6.3,arm:19,armL:2.2,as:.80,range:7.6,ms:5.25,r:.6,scale:1.28,wind:.27,
  bio:'替星星取名字，也替敵人挑選墜落點。站在後排，用大範圍爆發決定團戰。',
  p:{name:'占星',icon:'astral',v:{cut:.6},desc:'技能命中敵方英雄時，大招冷卻縮短 0.6 秒。'},
  s1:{name:'月輪迴旋',cd:6.5,range:9.5,r:1.05,aim:'dir',icon:'moon',v:{d:86,l:22.5,a:.69,slow:.3,t:1.2},desc:'擲出月輪，飛出再折返，來回各造成一次傷害並緩速。'},
  s3:{name:'振翅風壓',cd:13,range:5.2,r:5.2,aim:'dir',icon:'gust',v:{d:70,l:17.5,a:.55,push:3.6,slow:.35,t:1.2},desc:'振翅颳起強風，吹退正前方的敵人並緩速，越近吹得越遠。'},
  s2:{name:'群星墜落',cd:34,range:10,r:3.9,aim:'spot',icon:'stars',v:{d:58,l:14,a:.45,end:130,endl:28.4,enda:.94,stun:.75},desc:'召喚五顆隕星轟擊區域，最後一顆會暈眩敵人。'}},
 deer:{name:'弦葉',title:'林徑遊俠',role:'射手',color:'#a8e06a',hp:760,hpL:83,atk:58,atkL:6.6,arm:18,armL:2.1,as:.98,range:7.9,ms:5.4,r:.6,scale:1.28,wind:.29,
  bio:'每一片落葉都是他的準星。普攻射程最遠，持續輸出最高。',
  p:{name:'鷹眼',icon:'farshot',v:{far:.12},desc:'目標越遠，普攻傷害越高，最多提高 12%。'},
  s1:{name:'穿林箭',cd:8,range:14,r:.7,aim:'dir',icon:'arrow',v:{d:72,l:24,a:.85,far:.5},desc:'蓄力射出貫穿全場的疾箭，命中越遠傷害越高。'},
  s3:{name:'躍葉回射',cd:12,range:8,r:.55,aim:'dir',icon:'hopshot',v:{d:45,l:14,a:.4,back:3.8,slow:.35,t:1.3},desc:'向後躍開，同時朝前方射出三支葉箭，傷害並緩速命中的敵人。'},
  s2:{name:'千葉箭雨',cd:34,range:11,r:4.1,aim:'spot',icon:'rain',v:{d:17,l:5.4,a:.22,dur:3,slow:.35},desc:'箭雨覆蓋區域 3 秒，持續傷害並緩速。'}},
 rabbit:{name:'朵菇',title:'孢光醫者',role:'輔助',color:'#c8ff8a',hp:830,hpL:104,atk:57,atkL:6.4,arm:26,armL:3,as:.85,range:7.0,ms:5.4,r:.6,scale:1.24,wind:.27,
  bio:'帽子裡住著一整片會發光的森林。讓隊友多撐十秒，就是她的勝利。',
  p:{name:'苔護',icon:'moss',v:{hp:.35,shield:45,sl:13,sa:.14,every:28,r:9},desc:'9 公尺內的隊友生命低於 35% 時自動獲得護盾，每人每 28 秒一次。'},
  s1:{name:'孢光花圃',cd:9,range:8,r:3.3,aim:'spot',icon:'garden',v:{h:19.1,hl:5,ha:.05,d:18.1,l:4.8,a:.15,slow:.32,dur:4.5},desc:'種下發光花圃，持續治療隊友並緩速敵人。'},
  s3:{name:'彈彈菇',cd:13,range:6.5,r:1.7,aim:'spot',icon:'shroom',v:{d:60,l:14.9,a:.47,push:3.2,slow:.3,t:1,ms:.3,dur:6},desc:'種下 6 秒的彈彈菇，踩到的敵人被彈開並緩速，踩到的隊友加速。'},
  s2:{name:'森語庇佑',cd:40,range:0,r:11,aim:'self',icon:'bless',v:{h:75,hl:18,ha:.2,hp:.08,s:85,sl:18.6,sa:.22,d:60,l:16,a:.49,root:1.1,ms:.2},desc:'治療並護盾周圍所有隊友，同時纏繞身邊的敵人。'}},
 badger:{name:'鏗鏗',title:'蒸汽車手',role:'駕駛',color:'#ffb14a',hp:930,hpL:118,atk:73,atkL:9,arm:29,armL:3,as:.78,range:7.0,ms:5.2,r:.68,scale:1.28,wind:.15,
  bio:'相信沒有什麼問題是一發砲彈解決不了的，不夠就再架一座砲台。',
  p:{name:'火藥專家',icon:'powder',v:{every:3,k:.3,r:2.1},desc:'每第 3 次普攻會爆炸，對目標周圍的敵人造成 30% 攻擊力的傷害。'},
  s1:{name:'滾雷彈',cd:7.5,range:9,r:2.1,aim:'dir',icon:'bomb',v:{d:46,l:14,a:.42,n:3},desc:'拋出彈跳炸彈，連續三次爆炸並擊退敵人。'},
  s3:{name:'蒸汽鉤爪',cd:14,range:9,r:.6,aim:'dir',icon:'hook',v:{d:55,l:17,a:.35,stun:.5},desc:'射出鉤爪，把碰到的第一個敵人拉到面前並暈眩 0.5 秒。'},
  s2:{name:'蒸汽砲台',cd:36,range:4,r:7.5,aim:'spot',icon:'turret',v:{d:70,l:20,a:.4,hp:260,hpl:70,t:26,tl:8,ta:.34,dur:10},desc:'架設自動砲台 10 秒，落地時震退周圍敵人。'}},
 // ---- second roster
 boar:{name:'轟牙',title:'裂土蠻衛',role:'坦克',color:'#ffb066',hp:1185,hpL:123,atk:65,atkL:5.8,arm:35,armL:3.7,as:.80,range:2.6,ms:5.2,r:.85,scale:1.26,wind:.32,
  bio:'他不繞路。擋在前面的不管是樹、是牆還是敵人，結果都一樣。',
  p:{name:'蠻皮',icon:'hide',v:{shield:.05},desc:'每次施放技能獲得相當於最大生命 5% 的護盾。'},
  s1:{name:'裂地猛擊',cd:7.5,range:7.5,r:1.2,aim:'dir',icon:'fissure',v:{d:72,l:20,a:.6,slow:.35,t:1.6},desc:'重鎚砸地，裂縫向前延伸，傷害並緩速沿途敵人。'},
  s3:{name:'蠻衝',cd:11,range:6.5,r:1.3,aim:'dir',icon:'charge',v:{d:60,l:18,a:.5,stun:.7},desc:'低頭衝撞，把撞到的敵人一路推走並暈眩 0.7 秒。'},
  s2:{name:'天崩獠牙',cd:40,range:0,r:6,aim:'self',icon:'quake',v:{d:60,l:20,a:.4,stun:.9},desc:'連續三次震擊大地，範圍逐次擴大，最後一擊震飛並暈眩敵人。'}},
 turtle:{name:'玄甲',title:'潮汐古盾',role:'坦克',color:'#7fe0b0',hp:1290,hpL:138,atk:69,atkL:5.6,arm:40,armL:4,as:.76,range:2.5,ms:5.0,r:.85,scale:1.24,wind:.30,
  bio:'背上的殼比這座森林還老。站到他身後，風浪就停了。',
  p:{name:'靈龜甲',icon:'shell',v:{every:9,shield:.1},desc:'每 9 秒沒有受到傷害，就獲得相當於最大生命 10% 的護盾。'},
  s1:{name:'盾潮',cd:8.5,range:4.2,r:1.9,aim:'dir',icon:'bash',v:{d:85,l:24,a:.6,stun:.75},desc:'持盾前衝，撞開正面的敵人並暈眩 0.75 秒。'},
  s3:{name:'潮湧護壁',cd:13,range:8,r:2.9,aim:'self',icon:'tide',v:{shield:90,sl:24,d:60,l:18,a:.4},desc:'為自己和最虛弱的隊友套上水盾，2.5 秒後水盾爆開傷害敵人。'},
  s2:{name:'玄武領域',cd:44,range:0,r:6.2,aim:'self',icon:'domain',v:{dur:5,dr:.35,slow:.45,d:22,l:7},desc:'展開 5 秒的領域，隊友在其中減傷 35%，敵人被緩速並持續受傷。'}},
 tiger:{name:'虎魄',title:'金焰拳王',role:'戰士',color:'#ffd24a',hp:995,hpL:104,atk:70,atkL:6.9,arm:28,armL:3.1,as:.95,range:2.4,ms:5.55,r:.7,scale:1.28,wind:.22,
  bio:'她只相信拳頭量出來的距離。越打越快，越快越打。',
  p:{name:'連爪',icon:'claws',v:{as:.06,max:5,heal:.012},desc:'普攻命中提高 6% 攻速，最多 5 層；滿層時每次普攻回復 1.2% 最大生命。'},
  s1:{name:'飛虎撲',cd:8,range:6,r:2.3,aim:'spot',icon:'pounce',v:{d:70,l:21,a:.7,slow:.3,t:1.2},desc:'撲向指定地點造成傷害並緩速，下一次普攻立即就緒。'},
  s3:{name:'震山吼',cd:11,range:0,r:3.8,aim:'self',icon:'growl',v:{d:55,l:17,a:.5,arm:.3,t:4,heal:28,hl:7},desc:'怒吼傷害周圍敵人並降低 30% 物防，每命中一人回復生命。'},
  s2:{name:'金焰狂怒',cd:42,range:0,r:3,aim:'self',icon:'rage',v:{dur:6,as:.4,ms:.2,ls:.22},desc:'解除控制並進入狂怒 6 秒，攻速、移速大增，普攻吸血 22%。'}},
 wolf:{name:'蒼狩',title:'銀月獵首',role:'戰士',color:'#8fc4ff',hp:1010,hpL:111,atk:76,atkL:7.8,arm:29,armL:3.2,as:.88,range:2.8,ms:5.6,r:.7,scale:1.30,wind:.27,
  bio:'狼群散了，他還守著獵場。月光照到誰，誰就是下一個。',
  p:{name:'獵首',icon:'hunt',v:{hp:.4,dmg:.12},desc:'對生命低於 40% 的敵人造成的傷害提高 12%。'},
  s1:{name:'弦月斬',cd:7,range:3.9,r:3.9,aim:'dir',icon:'crescent',v:{d:72,l:22,a:.7,edge:.4},desc:'揮出半月斬擊，刀刃外緣的敵人多受 40% 傷害。'},
  s3:{name:'影襲步',cd:12,range:4.6,r:1.2,aim:'dir',icon:'step',v:{d:42,l:13,a:.4,again:3},desc:'向前突進並斬擊，3 秒內可以再使用一次。'},
  s2:{name:'銀月處決',cd:38,range:7,r:2,aim:'spot',icon:'execute',v:{d:120,l:34,a:.9,miss:.7},desc:'躍向目標重斬，目標失去的生命越多傷害越高；擊殺英雄返還一半冷卻。'}},
 cat:{name:'墨璃',title:'夜行貓刃',role:'刺客',color:'#ff6fae',hp:860,hpL:96,atk:75,atkL:8.4,arm:26,armL:3,as:1.08,range:2.3,ms:6.05,r:.58,scale:1.30,wind:.18,
  bio:'鈴鐺早就拿掉了。你聽見腳步聲的時候，她已經在回家的路上。',
  p:{name:'暗襲',icon:'ambush',v:{dmg:.7,t:3},desc:'從草叢或隱身中現身後 3 秒內，第一次普攻造成 170% 傷害。'},
  s1:{name:'三影飛刃',cd:6.5,range:8,r:.5,aim:'dir',icon:'knives',v:{d:52,l:16,a:.5,slow:.3,t:1.3},desc:'擲出三把飛刃，傷害並緩速命中的敵人。'},
  s3:{name:'貓步',cd:14,range:0,r:0,aim:'self',icon:'stealth',v:{dur:2.4,ms:.35},desc:'隱身 2.4 秒並大幅加速，攻擊或施放技能會現身。'},
  s2:{name:'千影亂刃',cd:36,range:6,r:6,aim:'self',icon:'shadows',v:{d:58,l:17,a:.55,n:6,dr:.8},desc:'在周圍敵人之間瞬移連斬 6 次，優先英雄，期間幾乎不受傷害。'}},
 crane:{name:'霜翎',title:'寒潭詠者',role:'法師',color:'#9fe8ff',hp:900,hpL:94,atk:64,atkL:6.5,arm:19,armL:2.2,as:.80,range:7.8,ms:5.4,r:.6,scale:1.28,wind:.27,
  bio:'她在水面上寫字，字還沒化開，湖就結冰了。',
  p:{name:'凝霜',icon:'frost',v:{n:3,root:.8,t:5},desc:'技能命中會疊加寒霜，第 3 層凍住敵人 0.8 秒。'},
  s1:{name:'冰稜',cd:6,range:9.5,r:.7,aim:'dir',icon:'icicle',v:{d:135,l:33.9,a:1.06,boom:2.1,slow:.35,t:1.4},desc:'射出冰稜，碰到第一個敵人就炸開，傷害並緩速周圍敵人。'},
  s3:{name:'霜環',cd:13,range:0,r:4,aim:'self',icon:'ring',v:{d:78,l:19.6,a:.61,root:1,ms:.25},desc:'腳下綻開冰環，定住周圍敵人 1 秒，自己獲得加速。'},
  s2:{name:'千羽暴雪',cd:38,range:9.5,r:4.7,aim:'spot',icon:'blizzard',v:{d:36,l:8.5,a:.27,dur:3.6,slow:.4,end:125,el:27.9,enda:.91,stun:.8},desc:'召來 3.6 秒暴風雪，持續傷害並緩速，結束時冰爆並暈眩敵人。'}},
 raven:{name:'夜羽',title:'緋月鴉巫',role:'法師',color:'#ff4f6e',hp:825,hpL:88,atk:62,atkL:6.5,arm:19,armL:2.2,as:.79,range:7.2,ms:5.3,r:.6,scale:1.28,wind:.27,
  bio:'每根羽毛都是一則壞消息。他把它們收得很整齊。',
  p:{name:'收魂',icon:'soul',v:{per:.02,max:10},desc:'附近每有一名敵方英雄倒下，技能傷害永久提高 2%，最多 10 層。'},
  s1:{name:'鴉群',cd:6.5,range:10,r:1.1,aim:'dir',icon:'crows',v:{d:105,l:25.9,a:.82,mark:.15,t:3},desc:'放出鴉群穿過敵人，命中者 3 秒內多承受你 15% 的技能傷害。'},
  s3:{name:'影換',cd:14,range:5.5,r:2.7,aim:'dir',icon:'swap',v:{d:98,l:23.3,a:.74,slow:.35},desc:'瞬移一段距離，原地留下的影子 0.7 秒後爆炸並緩速敵人。'},
  s2:{name:'永夜漩渦',cd:40,range:9,r:5,aim:'spot',icon:'vortex',v:{d:34,l:8.4,a:.27,dur:3,end:113,el:25.9,enda:.84},desc:'召喚 3 秒漩渦，持續把敵人拉向中心並造成傷害，最後爆炸。'}},
 frog:{name:'荷鳴',title:'雨荷樂師',role:'輔助',color:'#5fe0c8',hp:935,hpL:104,atk:56,atkL:6,arm:26,armL:3,as:.84,range:6.8,ms:5.4,r:.62,scale:1.22,wind:.27,
  bio:'下雨是他的節拍器。只要鼓聲沒停，隊友就不會倒。',
  p:{name:'雨露',icon:'rain2',v:{regen:.007,r:8},desc:'8 公尺內的隊友每秒回復 0.7% 最大生命。'},
  s1:{name:'水泡',cd:10,range:9.5,r:.75,aim:'dir',icon:'bubble',v:{d:80,l:20.4,a:.64,stun:1},desc:'吐出水泡，困住碰到的第一個敵人 1 秒。'},
  s3:{name:'荷葉甘霖',cd:9,range:9,r:9,aim:'self',icon:'lotus',v:{h:90,l:25.1,a:.27,n:3},desc:'荷葉在隊友間彈跳，治療生命最低的 3 名隊友。'},
  s2:{name:'大潮鼓',cd:42,range:13,r:2.6,aim:'dir',icon:'wave',v:{d:135,l:31,a:1.01,push:3,h:100,hl:24,ha:.27,ms:.25},desc:'擊鼓喚起巨浪，推開並傷害敵人，被浪掃過的隊友獲得治療與加速。'}},
 hedgehog:{name:'棘丸',title:'連弩工匠',role:'射手',color:'#e6d84a',hp:810,hpL:88,atk:63,atkL:7.1,arm:19,armL:2.2,as:1.0,range:7.7,ms:5.35,r:.6,scale:1.22,wind:.20,
  bio:'背上的刺會用完，口袋裡的零件不會。',
  p:{name:'倒刺',icon:'barb',v:{hp:.035},desc:'每第 4 次普攻額外造成目標最大生命 3.5% 的傷害。'},
  s1:{name:'連珠',cd:10,range:0,r:0,aim:'self',icon:'rapid',v:{dur:4,as:.45},desc:'4 秒內攻速提高 45%。'},
  s3:{name:'翻滾',cd:9,range:4.2,r:0,aim:'dir',icon:'roll',v:{dmg:.55},desc:'縮成球滾開，2 秒內的下一次普攻造成 155% 傷害。'},
  s2:{name:'萬棘齊發',cd:36,range:10,r:.6,aim:'dir',icon:'volley',v:{d:46,l:13,a:.4,n:9,slow:.3},desc:'向前方扇形連射兩輪尖刺，穿透並緩速敵人。'}},
 squirrel:{name:'栗栗',title:'樹冠投手',role:'射手',color:'#ff9c5c',hp:805,hpL:89,atk:61,atkL:6.8,arm:18,armL:2.1,as:.95,range:8.0,ms:5.45,r:.58,scale:1.22,wind:.28,
  bio:'她記得每一顆松果藏在哪裡，也記得每一個偷過松果的人。',
  p:{name:'囤糧',icon:'hoard',v:{per:.6,max:30},desc:'每擊殺一個小兵或野怪，攻擊力永久提高 0.6，最多 30。'},
  s1:{name:'爆裂松果',cd:7,range:9.5,r:2.4,aim:'spot',icon:'pinecone',v:{d:70,l:21,a:.6,slow:.3,t:1.3},desc:'拋出松果炸開，傷害並緩速範圍內敵人。'},
  s3:{name:'堅果陷阱',cd:12,range:5.5,r:1.3,aim:'spot',icon:'trap',v:{d:65,l:18,a:.4,root:1.2,dur:30,n:3},desc:'埋下陷阱，踩到的敵人被定住 1.2 秒，最多同時 3 個。埋在草叢裡的陷阱，敵人看不見。'},
  s2:{name:'巨松之怒',cd:36,range:16,r:3.7,aim:'spot',icon:'giant',v:{d:170,l:44,a:1,push:2.5},desc:'從遠方砸下巨大松果，重創並震開範圍內敵人。'}}};
Object.assign(HEROES,ROSTER3,ROSTER4,ROSTER5,ROSTER6,ROSTER7,ROSTER8);
/** The classes, in the order the filters show them. */
export const ROLES=['坦克','戰士','刺客','法師','射手','輔助','駕駛'];
/** Class passive, on top of the hero's own: see stepSpare() in rides.js. */
export const DRIVER={role:'駕駛',name:'備用載具',wait:60,desc:'搭乘的載具被摧毀 60 秒後，獲得一輛同款的全新載具。這段時間內若改搭其他載具，就以新載具為準，不再補發。'};
/** Hero level at which a skill can be used for the first time. */
export const UNLOCK={s1:1,s3:2,s2:4};
// Seconds of a match at which heroes reached these levels, median of bot matches (node balance.mjs prints it). Only for the texts; no rule reads it.
export const LEVEL_AT={2:90,3:150,4:230};
/** The other monsters. first/every: seconds until they appear and return; hp, hpT and atk, atkT: at the start of the match and per second of it; xp, gold: for slaying one (gold of the boss: for each hero of the team).
 *  camp.heal: share of the slayer's life that comes back. boss.slam: damage of its leap as a multiple of its attack, stun: how long it stuns, gap: seconds between two of them.
 *  boss.life: how long its power lasts, dmg: more damage for the heroes, wave: more life and attack for the minions of the team. */
export const MONS={
 camp:{first:18,every:42,hp:430,hpT:.9,atk:34,atkT:.05,arm:10,as:.8,ms:4,xp:34,gold:58,heal:.09},
 boss:{first:150,every:140,hp:3000,hpT:4.2,atk:115,atkT:.16,arm:30,as:.55,ms:3.6,xp:190,gold:150,slam:1.6,stun:.7,gap:7,life:75,dmg:.18,wave:.35}};
/** Two monsters of the big map leave a blessing to the hero who slays them (map.buffs says where). first/every: seconds until the first one and between two, hp/atk: at the start and per second,
 *  xp/gold: for slaying it. The blessing lasts `life` seconds; whoever brings its bearer down takes what is left of it, at least `least` seconds.
 *  blue: share of the mana pool back per second, share of the cooldown removed. red: basic attacks slow (near / from afar) and burn for `n` seconds, damage per second at level 1 and per level. */
export const BLESS={first:30,every:90,life:75,least:25,hp:[1150,2.4],atk:[60,.09],arm:18,as:.7,ms:4,xp:115,gold:140,
 blue:{name:'蒼潮古獸',gift:'蒼潮祝福',c:'#5ab4ff',mp:.015,cd:.15,does:'持續恢復魔力，技能冷卻縮短 15%'},
 red:{name:'赤燼古獸',gift:'赤燼祝福',c:'#ff6a3c',slow:[.2,.1],slowT:1.2,burn:[12,5],n:3,does:'普攻會減速並灼燒目標 3 秒'}};
export const SPELLS={
 dash:{name:'疾風步',cd:20,aim:'dir',range:5,icon:'wind',desc:'向前疾衝並短暫加速，可用來追擊或脫身。'},
 stone:{name:'岩膚',cd:36,aim:'self',range:0,icon:'shield',desc:'獲得護盾並解除控制，1.5 秒內免疫控制。'}};
// Fixed for every hero, shown beside the portrait
export const COMMON={
 mend:{name:'治癒',cd:50,aim:'self',range:0,icon:'mend',v:{h:60,p:.12,over:4,ms:.15},desc:'立即回復生命，並在 4 秒內再回復同樣的量。'},
 flash:{name:'閃現',cd:90,aim:'dir',range:4.8,icon:'flash',desc:'瞬間移動一小段距離，可以越過敵人與薄牆。'}};
// cooldown slots of a hero: which entry of the tables each one reads
export const SLOT={S1:0,ULT:1,SPELL:2,S3:3,MEND:4,FLASH:5,RIDE:6,RIDE2:7},SLOTS=8;
/** How far each kind of unit sees, in metres. A team sees what any of its units sees; enemy heroes out of sight are neither drawn nor shown on the minimap, and nobody can aim at them. */
export const SIGHT={hero:18,core:18,tower:16,turret:12,minion:11,mon:0};
// Team number of everything that belongs to nobody: monsters and the guardian. Larger than any number of real teams.
export const NEUTRAL=9;
export const SOLID_KINDS=new Set(['tower','core']);
// Large objects for the open plots on the map (plot names: W1 W2 S1 S2 E1 E2 N1 N2, radius 12 m for ..1 and 9 m for ..2).
// {plot:'W1',model:'arch',scale:2,rot:0,r:3}  model: file name in assets/ without .glb, r: radius that blocks movement
export const LANDMARKS=[];
// The towers of a lane, from the outer one to the one in front of the core. hp: for 5V5, every mode has its own share of it (build in modes.js) · mob: damage to everything but heroes
// heat, top: how much more each further hit on the same hero does, and the most it can come to · gold: for everyone of the team that brings it down · xp: shared by that team
const tower=(hp,atk)=>({hp,atk,arm:38,mr:38,as:.85,range:8.2,mob:1.5,heat:.35,top:2.5,gold:140,xp:120});
export const TOWERS=[tower(2900,145),tower(3500,165),tower(4000,185)];
export const CORE={hp:5600,atk:190,arm:40,mr:40,as:.8,range:8.6,mob:1.5};
// Solo challenge (one hero against three bots): strength of the lone hero, by difficulty
export const SOLO=[{hp:1.7,atk:1.35,wave:1.3},{hp:1.7,atk:1.35,wave:1.3},{hp:1.7,atk:1.35,wave:1.3}];
for(const h of Object.values(HEROES)){const [a,l]=MAGIC_DEF[h.role];h.mr??=a;h.mrL??=l;if(h.role===MANA.role){h.mp??=MANA.pool[0];h.mpL??=MANA.pool[1];h.mpr??=MANA.back[0];h.mprL??=MANA.back[1]}}
export const ORDER=['yak','fox','owl','deer','rabbit','badger','boar','turtle','tiger','wolf','cat','crane','raven','frog','hedgehog','squirrel','otter','goat','mole','monkey','lion','bear','croc','rooster','sheep','snake','hawk','raccoon','panda','mouse','rhino','elephant','pangolin','bat','chameleon','stoat','jackal','peacock','meerkat','koala','capybara','penguin','hippo','walrus','leopard','shark','axolotl','flamingo','gecko','toucan','cow','redpanda','dog','sloth','horse','kangaroo','gorilla','crab','zebra','lobster','spider','swallow','moth','jellyfish','giraffe','kingfisher','bee','hamster','pig','cheetah','moose','snail','bull','hyena','octopus','lynx','salamander','seahorse','lemur','seal','swan','hen','parrot','armadillo','whale','camel','komodo','baboon','scorpion','civet','firefly','alpaca','pelican','antelope','dolphin','donkey','platypus','duck'];
export const TEAM_SIZE=5;
export const AI_SPELL={yak:'stone',fox:'dash',owl:'stone',deer:'dash',rabbit:'stone',badger:'stone',boar:'stone',turtle:'stone',tiger:'dash',wolf:'dash',cat:'dash',crane:'stone',raven:'stone',frog:'stone',hedgehog:'dash',squirrel:'dash',...SPELL3,...SPELL4,...SPELL5,...SPELL6,...SPELL7,...SPELL8};
