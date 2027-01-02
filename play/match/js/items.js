// In-match equipment and gold. Nothing here is ever sold for money or carried between matches: every match starts from zero.
// Stats: atk attack and ap 魔能, the same thing for heroes with magic attacks (skilltags MAGIC 'a'): their skills grow with ap, everybody else's with atk. hp, arm physical and mr magic defence (all flat)
// as attack speed, crit chance and critd extra damage of a critical hit, sp skill damage of any kind, cdr cooldown, ms move speed, ls life steal, pen / mpen physical and magic defence ignored (fractions)
// mp mana, mpr mana per second (flat). only: the one role that can buy it, for items about mana
// wound: healing taken from enemies this item's owner damages · barb: the same for whoever hits the owner with a basic attack
// The sentences are templates (say.js): every number in them comes from the tables, because all of them can be changed from afar (tune.js). A test looks for digits that are written out.
import { WOUND, HEROES, MANA, MONS,TOWERS } from './data.js';
import { say } from './say.js';
export const GOLD={start:350,tick:2.3,last:42,share:.45,mon:MONS.camp.gold,boss:MONS.boss.gold,tower:TOWERS[0].gold,kill:210,streak:35,assist:95,shutdown:60};
export const CAP={cdr:.35,pen:.5,mpen:.5,ls:.4,ms:.35,as:1.2,crit:.7,critd:.8,sp:.3};
export const BAG=6;
/** Places in the order of purchase. More than the bag holds: what comes after a full bag is bought once the player has sold something. */
export const PLAN=10;
// Pages and filters of the shop. The lobby reads the same tables from battle.json, so both screens always agree.
export const PARTS={phys:'物理',mag:'魔法',fight:'鬥士',def:'防禦',boots:'靴子',jungle:'打野',roam:'輔助',own:'專屬',ride:'駕照',rig:'載具輔具',part:'素材'};
/** Tabs of both screens from left to right; `rec` and `all` are made up from the others. */
export const PAGES=['rec','all','phys','mag','fight','def','boots','jungle','roam','part','own','ride','rig'];
/** What an item gives. Several can be picked at once, and an item has to have all of them. Everything but heal, spec and anti follows from the numbers, so a tag can never be wrong.
 *  both: physical and magic defence in one item, which counts for each of them as well. anti: helps against vehicles. */
export const TAGS={phys:'物攻',mag:'魔攻',as:'攻速',crit:'暴擊',sp:'技能傷害',cdr:'冷卻',hp:'生命',arm:'物防',mr:'魔防',both:'全防',heal:'治癒',spec:'特殊',anti:'載具針對'};
const FROM={phys:['atk'],mag:['ap'],as:['as'],crit:['crit','critd'],sp:['sp'],cdr:['cdr'],hp:['hp'],arm:['arm'],mr:['mr']};
const tagsOf=(st,more)=>Object.keys(TAGS).filter(t=>t==='both'?st.arm&&st.mr:FROM[t]?FROM[t].some(k=>st[k]):more.includes(t));
// tier 1 raw material, 2 component or boots, 3 finished, 4 personal item of one hero
const I=(name,part,tags,tier,cost,st,from=[],fx=null,desc='')=>({name,part,tags:tagsOf(st,tags.split(' ')),tier,cost,st,from,fx,desc});
/** Items about mana are for mages alone. */
const M_=(...a)=>({...I(...a),only:MANA.role});
const cut=k=>`受到的所有回復減少 {${k}%}，持續 {wt} 秒`;
/** Items against healing. */
const R_=(item,k,v,desc)=>({...item,[k]:v,desc:(item.desc||'')+desc(cut(k))});
/** What comes with every item for the jungle or for supporting, on top of its own effect. Both give up gold from minions, so nobody takes one just for the money.
 *  hunt: damage to monsters, heal (share of life) and gold for each one. aid: gold per second while a team-mate is near; the last hits pass on to that team-mate. */
export const DUTY={farm:.5,early:300,near:13,hunt:{1:{dmg:.2,heal:.02,gold:2},3:{dmg:.3,heal:.04,gold:5}},aid:{1:.8,3:1.4}};
const H=(name,tags,tier,cost,st,from,fx,desc='')=>{const v=DUTY.hunt[tier];return{...I(name,'jungle',tags,tier,cost,st,from,fx,`${desc}對野怪和古獸的傷害提高 {h.dmg%}，每擊倒一隻回復 {h.heal%} 生命並多得 {h.gold} 金幣。開場 {early*min} 分鐘內，擊殺小兵只拿{farm半}金幣。`),hunt:v}};
const A=(name,tags,tier,cost,st,from,fx,desc='')=>{const v=DUTY.aid[tier];return{...I(name,'roam',tags,tier,cost,st,from,fx,`${desc}身邊有隊友時，每秒多得 {aid} 金幣。你擊殺小兵只拿{farm半}金幣，但身邊的隊友會拿到全額。`),aid:v}};
/** What belongs to the effects of finished items besides `v` of the item itself; items with the same effect share it. r: radius, d, t: seconds, cd: seconds until it can happen again, at: share of life below which it does,
 *  n: how many, every: each how many blows (quake) or seconds (zeal, tend), max: the most it can give, hurt: what is left of it within `calm` seconds after a hit. */
export const FX={
 blaze:{r:3.2,flat:1300,beast:2},step:{hurt:.5,calm:4},regen:{hurt:.5,calm:4},cleave:{r:1.9},burn:{max:90},exec:{at:.35},tide:{per:100,max:42},stagger:{t:1.2},wind:{t:2},rage:{at:.5},over:{d:5},chill:{t:1},well:{d:3},
 last:{at:.3,cd:60,d:5},aura:{r:9},flurry:{d:3},volt:{n:5,flat:50,most:3,r:4.5},shred:{n:5,d:4},undying:{cd:100},hush:{at:.35,cd:60,d:5},zeal:{n:6,every:.5,d:5},duel:{n:5,d:4},quake:{every:3,flat:20,r:3},
 vault:{shield:.08,d:3,cd:8},brawl:{r:5,n:3},unbow:{d:3,cd:12},burst:{flat:70,r:2.4,cd:8},scorch:{d:3,max:40},veil:{at:.25,cd:90},harvest:{n:10},siphon:{other:.05},lull:{calm:8},numb:{r:5},bulwark:{n:2,r:7},
 rebirth:{d:2,cd:150},pounce:{cd:8,slow:.3,t:1.5},chase:{t:2},grow:{max:240},ward:{r:9},tend:{every:6,r:9}};
/** Personal item: `own` names the skill it improves. cd: share of the cooldown removed, up: relative increase of the skill's own numbers (r is its radius). */
// Its sentence names one number of a group ("damage up {up.d%}"); the others of the group, growth and share of the attack, join it here and only show when they differ.
const KIN={d:['l','a','dd','ddl','dda','end','endl','enda'],h:['hl','ha','l','a'],heal:['hl'],shield:['sl','sa'],hp:['hpl'],t:['tl'],end:['endl','enda']};
const kin=(own,t)=>t.replace(/\{(up\.\w+(?:=up\.\w+)*)%\}/g,(_,l)=>{const a=l.split('='),k=a[0].slice(3);return`{${[...new Set([...a,...(KIN[k]||[]).filter(q=>own.up[q]!=null&&!(k==='h'&&own.up.d!=null&&q.length===1)).map(q=>'up.'+q)])].join('=')}%}`});
const X=(hero,name,tags,cost,st,from,own,desc)=>({...I(name,st.ap||HEROES[hero].role==='輔助'?'mag':st.atk&&!(st.hp>=300)?'phys':'def',tags,4,cost,st,from,null,kin(own,desc)),hero,own});
export const ITEMS={
 // ---- raw materials
 spring:M_('霧泉滴','part','spec',1,300,{mp:160,mpr:1}),
 fang:I('獸牙短刃','part','atk',1,320,{atk:14}),
 feather:I('疾羽','part','atk',1,300,{as:.12}),
 bead:I('霧光珠','part','atk',1,320,{ap:30}),
 heart:I('樹心','part','def',1,340,{hp:190}),
 bark:I('硬樹皮','part','def',1,300,{arm:16}),
 gauze:I('霧絲紗','part','def',1,300,{mr:16}),
 dew:I('晨露瓶','part','spec',1,300,{cdr:.06}),
 leech:I('血藤','part','heal',1,360,{ls:.06,atk:6}),
 barb:I('亮爪片','part','',1,320,{crit:.08}),
 boots:I('草編靴','part','spec',1,280,{ms:.06}),
 // ---- components: the middle of the crafting tree
 m_edge:I('磨牙長刃','part','atk',2,800,{atk:32},['fang','fang']),
 m_vine:I('血藤纏刃','part','atk heal',2,840,{atk:18,ls:.07},['leech','fang']),
 m_plume:I('疾風羽簇','part','atk',2,760,{as:.26},['feather','feather']),
 m_orb:I('霧光寶珠','part','atk',2,800,{ap:70},['bead','bead']),
 m_core:I('古木之心','part','def',2,840,{hp:420},['heart','heart']),
 m_plate:I('層疊樹甲','part','def',2,760,{arm:36},['bark','bark']),
 m_gauze:I('織霧披布','part','def',2,760,{mr:36},['gauze','gauze']),
 m_sting:R_(I('枯藤刺','part','atk spec',2,780,{atk:22},['fang']),'wound',WOUND.part,c=>`重傷：被你傷害的英雄，${c}。`),
 m_claw:I('亮爪串','part','',2,800,{crit:.18},['barb','barb']),
 m_coal:I('暖炭籠','part','spec',2,820,{hp:250},['heart'],{k:'blaze',v:.004},'每秒灼傷身邊 {r} 公尺內的敵人，造成 {v*flat整}＋最大生命 {v%} 的魔法傷害，對小兵和野怪是 {beast} 倍。'),
 m_scale:I('雙紋護墊','part','',2,780,{arm:19,mr:19},['bark','gauze']),
 m_grit:I('鬥志護腕','part','',2,800,{atk:15,hp:140},['fang','heart']),
 m_charm:I('苔紋護符','part','def',2,800,{hp:210,arm:17},['heart','bark']),
 m_vial:I('凝露壺','part','heal spec',2,780,{ap:30,cdr:.08},['bead','dew']),
 m_spring:M_('湧泉瓶','part','atk spec',2,790,{ap:30,mp:280,mpr:2},['bead','spring']),
 // ---- boots, one pair at a time
 b_swift:I('逐風靴','boots','atk',2,820,{ms:.10,as:.18},['boots','feather']),
 b_ward:I('磐石靴','boots','def',2,820,{ms:.10,arm:26},['boots','bark']),
 b_calm:I('靜霧靴','boots','def',2,820,{ms:.10,mr:26},['boots','gauze']),
 b_mist:I('踏霧靴','boots','spec',2,820,{ms:.10,cdr:.12},['boots','dew']),
 b_dew:I('晨露靴','boots','heal',2,840,{ms:.10,hp:170},['boots','heart'],{k:'step',v:.005},'每秒回復 {v%} 最大生命，{calm} 秒內受過傷害時只回復{hurt半}。'),
 b_rune:I('凝星靴','boots','spec',2,840,{ms:.10,ap:20,mpen:.10},['boots','bead'],null,'魔法傷害無視目標 {st.mpen%} 魔防。'),
 b_leaf:I('飛葉靴','boots','spec',2,760,{ms:.16},['boots'],null,'跑得最快的靴子。'),
 // ---- finished, from what heroes strike with to what keeps them alive
 moonedge:I('月缺刀','phys','atk heal',3,2050,{atk:46,ls:.08},['m_vine','fang'],{k:'cleave',v:.3},'普攻對目標周圍敵人造成 {v%} 傷害。'),
 emberclaw:I('燼爪','phys','atk',3,2100,{atk:36,as:.22},['m_plume','fang'],{k:'burn',v:.012},'普攻附帶目標最大生命 {v%} 的傷害。'),
 hawkeye:I('鷹眼長弦','phys','atk',3,2200,{atk:44,crit:.16,critd:.2},['m_edge','barb'],null,'暴擊時造成更多傷害。每第 4 次普攻本來就會暴擊。'),
 boneneedle:I('破甲骨針','phys','atk spec',3,2150,{atk:40,pen:.3},['m_edge','fang'],null,'無視目標 {st.pen%} 物防。'),
 reaper:I('收割鐮','phys','atk spec',3,2100,{atk:42,cdr:.10},['m_edge','dew'],{k:'exec',v:.15},'對生命低於 {at%} 的敵人傷害提高 {v%}。'),
 witherblade:R_(I('枯萎之刃','phys','atk spec',3,2100,{atk:42,as:.10},['m_sting','m_edge']),'wound',WOUND.full,c=>`重傷：被你傷害的英雄，${c}。`),
 staroot:I('星根法杖','mag','atk',3,2150,{ap:120},['m_orb','bead'],null,'大幅提高魔能。'),
 tidestaff:M_('潮源法杖','mag','atk spec',3,2150,{ap:90,mp:450,mpr:2},['m_spring','bead'],{k:'tide',v:3},'每 {per} 點魔力上限，魔能提高 {v} 點，最多 {max} 點。'),
 stonefang:I('岩牙重錘','def','def spec',3,2100,{atk:28,hp:260,arm:14},['m_charm','fang'],{k:'stagger',v:.35},'每第 4 次普攻使目標緩速 {v%}，持續 {t} 秒。'),
 galebow:I('颶風羽冠','phys','atk',3,2000,{as:.42,ms:.05},['m_plume','feather'],{k:'wind',v:.06},'普攻命中後移動速度提高 {v%}，持續 {t} 秒。'),
 ironhelm:I('鐵木角盔','def','def',3,2000,{hp:330,arm:28},['m_charm','bark'],{k:'guard',v:.4},'受到的暴擊傷害降低 {v%}。'),
 mosscrown:I('苔光冠','def','heal',3,2000,{hp:330,mr:24,cdr:.06},['m_core','gauze'],{k:'grace',v:.22},'你受到的所有治療與吸血提高 {v%}。'),
 starveil:I('星紗額環','mag','spec',3,2100,{ap:65,sp:.04,cdr:.08},['m_orb','dew'],{k:'ultcd',v:.12},'大招冷卻時間再縮短 {v%}。'),
 clearcrown:M_('澄心冠','mag','atk spec',3,2050,{ap:65,cdr:.10,mp:250,mpr:3},['m_spring','dew'],{k:'thrift',v:.2},'技能消耗的魔力減少 {v%}。'),
 oldoak:I('古橡心甲','def','def heal',3,2050,{hp:560,arm:18},['m_core','bark'],{k:'regen',v:.012},'每秒回復 {v%} 最大生命，{calm} 秒內受過傷害時只回復{hurt半}。'),
 thornmail:R_(I('棘甲','def','def',3,1950,{arm:52,hp:180},['m_plate','bark'],{k:'thorn',v:.18},'反彈所受普攻傷害的 {v%}。'),'barb',WOUND.full,c=>`重傷：用普攻打你的英雄，${c}。`),
 moonrobe:I('月紗法袍','def','def',3,1950,{mr:52,hp:180},['m_gauze','gauze'],{k:'calm',v:.1},'受到的技能傷害再降低 {v%}，物理和魔法技能都算。'),
 mistcloak:I('霧隱披風','def','def spec',3,2000,{hp:330,mr:30,cdr:.08},['m_gauze','dew'],{k:'tough',v:.3},'受到的控制時間縮短 {v%}。'),
 fangvest:I('獵牙皮甲','def','atk def',3,2050,{atk:26,arm:22,hp:170},['m_plate','fang'],{k:'rage',v:.1},'生命低於{at半}時，造成的傷害提高 {v%}。'),
 dewrobe:I('晨露長袍','def','heal',3,1950,{hp:360,arm:20},['m_charm','dew'],{k:'mendup',v:.3},'「治癒」的回復量提高 {v%}，冷卻縮短 {v%}。'),
 // soar: skills reach the ground and the air alike, whatever their tag says (Sim.cast)
 floatvest:I('漂浮衣','def','atk def anti',3,1500,{hp:250,sp:.10},['heart','bead'],{k:'soar',v:1},'普攻和所有技能都變為全域，地面和空中的敵人都打得到。'),
 thirst:I('緋藤之飲','phys','atk heal',3,2250,{atk:38,ls:.16},['m_vine','leech'],{k:'over',v:.12},'吸血溢出的部分轉為護盾，上限為最大生命 {v%}。'),
 frostlens:I('霜晶透鏡','mag','atk spec',3,2050,{ap:75,hp:260},['m_orb','heart'],{k:'chill',v:.2},'技能命中緩速 {v%}，持續 {t} 秒。'),
 nightink:I('夜墨瓶','mag','atk spec',3,2150,{ap:85,mpen:.3},['m_orb','bead'],null,'魔法傷害無視目標 {st.mpen%} 魔防。'),
 witherbook:R_(I('凋花之書','mag','atk spec',3,2050,{ap:85,hp:180},['m_orb','heart']),'wound',WOUND.full,c=>`重傷：被你傷害的英雄，${c}。`),
 tidebook:I('潮聲書','mag','atk spec',3,2000,{ap:70,cdr:.15},['m_vial','bead'],{k:'echo',v:.35},'施放技能後 2 秒內，下一次普攻額外造成 {v%} 傷害。'),
 moonwell:M_('月泉護符','mag','def spec',3,2000,{hp:300,mr:18,mp:300,mpr:3},['m_spring','gauze'],{k:'well',v:.8},'施放技能後，獲得消耗魔力 {v%} 的護盾，持續 {d} 秒。'),
 stoneheart:I('山心石','def','def',3,2100,{hp:440,arm:18,mr:18},['m_charm','gauze'],{k:'last',v:.25},'生命低於 {at%} 時獲得最大生命 {v%} 的護盾，{cd} 秒一次。'),
 banner:I('森語戰旗','def','def spec',3,1900,{hp:320,cdr:.08,arm:18},['m_charm','dew'],{k:'aura',v:.08},'附近隊友造成的傷害提高 {v%}。'),
 dewdrop:I('甘露聖杯','mag','heal',3,1950,{ap:40,cdr:.12,hp:260},['m_vial','heart'],{k:'mercy',v:.22},'你的治療與護盾效果提高 {v%}。'),
 // physical: critical hits, blows that spread, armour that wears off, a second chance
 dawnblade:I('破曉巨刃','phys','',3,2500,{atk:52,crit:.18,critd:.35},['m_edge','m_claw'],null,'暴擊傷害大幅提高，適合已經有暴擊率的英雄。'),
 windfang:I('裂風雙牙','phys','spec',3,2200,{as:.28,crit:.20,ms:.04},['m_plume','m_claw'],{k:'flurry',v:.18},'暴擊後攻速提高 {v%}，持續 {d} 秒。'),
 stormchain:I('雷紋鏈刃','phys','spec',3,2150,{atk:20,as:.32},['m_plume','fang'],{k:'volt',v:.35},'每第 {n} 次普攻放出電弧，對目標和附近最多 {most} 名敵人造成 {flat}＋攻擊 {v%} 的魔法傷害。'),
 cleaver:I('碎鱗戰斧','phys','spec',3,2200,{atk:32,hp:230,cdr:.08},['m_edge','heart'],{k:'shred',v:.04},'你的物理傷害每次命中英雄，都會降低對方 {v%} 物防，最多 {n} 層，持續 {d} 秒。'),
 lastmoon:I('不落殘月','phys','heal spec',3,2350,{atk:42,ls:.06},['m_vine','m_edge'],{k:'undying',v:1.2},'受到致命傷害時保住性命，{v} 秒內不受傷害，{cd} 秒一次。'),
 duskglove:I('獵影手甲','phys','spec',3,2100,{atk:36,sp:.06,cdr:.10},['m_edge','dew'],{k:'echo',v:.5},'施放技能後 2 秒內，下一次普攻額外造成 {v%} 傷害。'),
 hushblade:I('靜默斷劍','phys','spec',3,2100,{atk:34,mr:32},['m_edge','gauze'],{k:'hush',v:.2},'受到魔法傷害而生命低於 {at%} 時，獲得最大生命 {v%} 的護盾，{cd} 秒一次。'),
 // magic: the crown that makes the rest worth more, bursts, burns, a moment out of reach
 // fighters: they live from staying in the fight, so nothing here works at a distance or in a single blow
 warbrand:I('燎原戰刃','fight','spec',3,2150,{atk:30,hp:200,as:.10},['m_grit','feather'],{k:'zeal',v:.02},'對英雄造成傷害時累積戰意，每層攻擊提高 {v%}，最多 {n} 層，持續 {d} 秒；每 {every} 秒最多累積一層。'),
 duelmark:I('決鬥徽記','fight','spec',3,2150,{atk:26,as:.16,hp:140},['m_grit','m_plume'],{k:'duel',v:.03},'連續普攻同一名英雄時，傷害每次提高 {v%}，最多 {v*n%}。換目標或停手 {d} 秒就重新計算。'),
 quakeaxe:I('裂地大斧','fight','spec',3,2150,{atk:26,hp:320,arm:8},['m_grit','m_charm'],{k:'quake',v:.02},'每第 {every} 次普攻震裂地面，對身邊 {r} 公尺內的敵人造成 {flat}＋最大生命 {v%} 的物理傷害。'),
 vaultglove:I('越嶺拳套','fight','spec',3,2100,{atk:34,hp:180,cdr:.08},['m_grit','dew'],{k:'vault',v:.4},'衝刺或跳躍時獲得最大生命 {shield%} 的護盾，2 秒內的下一次普攻額外造成 {v%} 傷害，{cd} 秒一次。'),
 brawlbelt:I('血戰腰帶','fight','heal',3,2100,{hp:420,atk:20,ls:.05},['m_core','leech'],{k:'brawl',v:.008},'身邊 {r} 公尺內每有一名看得見的敵方英雄，每秒回復 {v%} 最大生命，最多算 {n} 名。'),
 unbowed:I('不屈戰帶','fight','spec',3,2050,{atk:20,hp:280,arm:14,mr:14},['m_grit','m_scale'],{k:'unbow',v:.12},'被暈眩、定身或禁止行動時，獲得最大生命 {v%} 的護盾，持續 {d} 秒，{cd} 秒一次。'),
 titanfist:I('巨岩拳甲','fight','spec',3,2200,{hp:520,atk:10,cdr:.08},['m_core','m_grit'],{k:'brawn',v:.02},'裝備提供的生命，有 {v%} 會再變成攻擊。'),
 starcrown:I('萬象星冠','mag','',3,2600,{ap:115},['m_orb','m_orb'],{k:'amp',v:.2},'你的全部魔能再提高 {v%}。'),
 echolamp:I('回聲燈','mag','spec',3,2100,{ap:75,sp:.05,ms:.04},['m_orb','feather'],{k:'burst',v:.3},'技能命中英雄時引發爆裂，對 {r} 公尺內的敵人造成 {flat}＋魔能 {v%} 的魔法傷害，{cd} 秒一次。'),
 scorchbook:I('焚葉經','mag','spec',3,2150,{ap:70,hp:230},['m_orb','heart'],{k:'scorch',v:.012},'技能會點燃目標，{d} 秒內每秒造成最大生命 {v%} 的魔法傷害。'),
 hourveil:I('凝時沙漏','mag','spec',3,2250,{ap:70,arm:30},['m_orb','bark'],{k:'veil',v:1.5},'生命低於 {at%} 時自動凝住 {v} 秒，不能行動也不會受傷，{cd} 秒一次。'),
 soulbook:I('聚靈殘卷','mag','spec',3,1950,{ap:55,cdr:.06},['m_orb','dew'],{k:'harvest',v:6},'每次擊倒或助攻英雄，魔能提高 {v} 點，最多 {n} 次。'),
 bloodlamp:I('血蝶燈','mag','heal',3,2200,{ap:75,hp:200},['m_orb','heart'],{k:'siphon',v:.12},'技能對英雄造成傷害時，回復其中 {v%} 的生命；對其他敵人只回復 {other%}。'),
 // defence: burning armour, a coat for the way there, cold, both kinds at once, a second life
 embermail:I('燼火戰甲','def','spec',3,2100,{hp:430,arm:26},['m_coal','bark'],{k:'blaze',v:.009},'燃燒甲：每秒灼傷身邊 {r} 公尺內的敵人，造成 {v*flat整}＋最大生命 {v%} 的魔法傷害，對小兵和野怪是 {beast} 倍。'),
 stillshell:I('止水披甲','def','spec',3,2050,{mr:46,hp:260},['m_gauze','heart'],{k:'lull',v:.12},'{calm} 秒沒有受到傷害，就會得到最大生命 {v%} 的護盾，直到被打破。'),
 frostplate:I('寒枝重甲','def','spec',3,2050,{arm:48,cdr:.10},['m_plate','dew'],{k:'numb',v:.18},'身邊 {r} 公尺內的敵方英雄攻速降低 {v%}。'),
 twinbark:I('雙生林甲','def','',3,2150,{hp:220,arm:32,mr:32},['m_scale','heart'],{k:'bulwark',v:.2},'身邊 {r} 公尺內有{n字}名以上敵方英雄時，物防和魔防提高 {v%}。'),
 rebirth:I('回春樹籽','def','spec',3,2450,{hp:180,arm:28,mr:28},['m_scale','m_core'],{k:'rebirth',v:.35},'受到致命傷害時化為樹籽 {d} 秒，之後以 {v%} 生命醒來，{cd} 秒一次。'),
 // ---- for the jungle and for supporters: one of these eight at a time
 j_knife:H('獵徑短刀','atk',1,350,{atk:8,hp:60},[],null),
 j_fang:H('追獵彎牙','atk',3,2000,{atk:36,as:.14},['j_knife','m_edge'],{k:'pounce',v:.35},'每 {cd} 秒一次，對英雄的普攻多造成 {v%} 傷害並緩速 {slow%}，持續 {t} 秒。'),
 j_lamp:H('霧火獵燈','atk spec',3,2000,{ap:75,cdr:.10},['j_knife','m_vial'],{k:'chase',v:.14},'技能命中英雄後，移動速度提高 {v%}，持續 {t} 秒。'),
 j_hide:H('巨獸獵甲','def',3,2000,{hp:340,arm:20},['j_knife','m_charm'],{k:'grow',v:12},'每擊倒一隻野怪，生命上限提高 {v}，最多 {max}。'),
 r_pouch:A('旅人行囊','def',1,350,{hp:120},[],null),
 r_cloak:A('守林人斗篷','def',3,1850,{hp:340,arm:14,mr:14},['r_pouch','m_charm'],{k:'ward',v:.07},'附近 {r} 公尺內的隊友受到的傷害降低 {v%}。'),
 r_bell:A('春露手鈴','heal',3,1850,{hp:220,ap:35,cdr:.10},['r_pouch','m_vial'],{k:'tend',v:.05},'每 {every} 秒替附近傷得最重的隊友或自己回復 {v%} 最大生命。'),
 r_beacon:A('霧哨信號燈','spec',3,1800,{hp:280,cdr:.08,ms:.04},['r_pouch','dew','heart'],{k:'beacon',v:.35},'你的視野距離提高 {v%}，更早看見從霧裡靠近的敵人。'),
 // ---- personal items, two components each
 o_yak:X('yak','崩岳古角','def',2350,{hp:470,arm:26},['m_core','m_plate'],{s:'s2',cd:.18,up:{shield:.4,sp:.3}},'「獸王咆哮」冷卻縮短 {cd%}，固定護盾提高 {up.shield%}，依最大生命計算的部分提高 {up.sp%}。'),
 o_fox:X('fox','九尾燈籠','atk',2350,{atk:38,as:.16},['m_edge','m_plume'],{s:'s1',cd:.15,up:{d:.2,l:.2,a:.2}},'「狐火瞬斬」傷害提高 {up.d%}，冷卻縮短 {cd%}。'),
 o_owl:X('owl','觀星渾儀','atk spec',2350,{mp:250,ap:100,cdr:.09},['m_orb','m_vial'],{s:'s2',cd:.1,up:{d:.25,l:.25,a:.25,end:.25,endl:.25,enda:.25,r:.12}},'「群星墜落」傷害提高 {up.d=up.end%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_deer:X('deer','世界樹之弦','atk',2350,{atk:40,as:.16},['m_edge','m_plume'],{s:'s1',cd:.2,up:{d:.2,l:.2,a:.2}},'「穿林箭」傷害提高 {up.d%}，冷卻縮短 {cd%}。'),
 o_rabbit:X('rabbit','千光菇傘','heal',2300,{hp:300,ap:40,cdr:.08},['m_vial','m_core'],{s:'s1',cd:.1,up:{h:.3,hl:.3,ha:.3,r:.15}},'「孢光花圃」治療提高 {up.h%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_badger:X('badger','超壓鍋爐','atk spec',2350,{atk:34,hp:200},['m_edge','m_charm'],{s:'s2',cd:.1,up:{hp:.3,hpl:.3,t:.08,tl:.08,dur:.2}},'「蒸汽砲台」生命提高 {up.hp%}、傷害提高 {up.t%}，並多停留 {up.dur*s.dur} 秒，冷卻縮短 {cd%}。'),
 o_boar:X('boar','裂土戰牙','atk def',2350,{hp:380,atk:26},['m_core','m_edge'],{s:'s1',cd:.18,up:{d:.22,l:.22,a:.22}},'「裂地猛擊」傷害提高 {up.d%}，冷卻縮短 {cd%}。'),
 o_turtle:X('turtle','玄潮古殼','def',2350,{hp:320,arm:36},['m_plate','m_charm'],{s:'s3',cd:.18,up:{shield:.35,sl:.35,r:.15}},'「潮湧護壁」護盾提高 {up.shield%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_tiger:X('tiger','金焰虎冠','atk heal',2350,{atk:34,ls:.07,hp:180},['m_vine','m_charm'],{s:'s2',cd:.12,up:{dur:.35,ls:.25}},'「金焰狂怒」多持續 {up.dur*s.dur} 秒，期間吸血再提高 {up.ls%}，冷卻縮短 {cd%}。'),
 o_wolf:X('wolf','銀月頸環','atk',2350,{atk:40,cdr:.09},['m_edge','m_vial'],{s:'s2',cd:.15,up:{d:.2,l:.2,a:.2}},'「銀月處決」傷害提高 {up.d%}，冷卻縮短 {cd%}。'),
 o_cat:X('cat','無影面紗','atk spec',2350,{atk:44,pen:.16},['m_edge','m_plume'],{s:'s3',cd:.25,up:{dur:.3,ms:.4}},'「貓步」冷卻縮短 {cd%}，隱身延長 {up.dur%}，移動速度加成提高 {up.ms%}。'),
 o_crane:X('crane','千羽霜笛','atk spec',2350,{mp:250,ap:90,hp:180},['m_orb','m_charm'],{s:'s1',cd:.1,up:{d:.18,l:.18,a:.18,boom:.2,slow:.3}},'「冰稜」傷害提高 {up.d%}，爆裂範圍擴大 {up.boom%}，緩速提高 {up.slow%}，冷卻縮短 {cd%}。'),
 o_raven:X('raven','永夜羽衣','atk spec',2350,{mp:250,ap:85,hp:220},['m_orb','m_core'],{s:'s3',cd:.25,up:{d:.2,l:.2,a:.2}},'「影換」冷卻縮短 {cd%}，傷害提高 {up.d%}。'),
 o_frog:X('frog','雨神荷笠','heal',2300,{hp:320,cdr:.10},['m_vial','m_core'],{s:'s3',cd:.12,up:{h:.28,l:.28,a:.28}},'「荷葉甘霖」治療提高 {up.h%}，冷卻縮短 {cd%}。'),
 o_hedgehog:X('hedgehog','連弩棘匣','atk',2350,{atk:34,as:.22},['m_edge','m_plume'],{s:'s1',cd:.15,up:{dur:.35,as:.2}},'「連珠」多持續 {up.dur*s.dur} 秒，攻速加成提高 {up.as%}，冷卻縮短 {cd%}。'),
 o_squirrel:X('squirrel','巨松寶囊','atk',2350,{atk:36,as:.14,cdr:.05},['m_edge','m_vial'],{s:'s1',cd:.2,up:{d:.18,l:.18,a:.18,r:.12}},'「爆裂松果」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_otter:X('otter','潮汐舵輪','atk spec',2350,{ap:85,cdr:.10},['m_orb','m_vial'],{s:'s2',cd:0.12,up:{d:.18,l:.18,a:.18,r:.12}},'「水龍捲」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_goat:X('goat','山神扳手','def atk',2350,{hp:380,atk:24},['m_core','m_edge'],{s:'s2',cd:0.15,up:{shield:.35,sl:.35,fix:.3}},'「緊急大修」護盾提高 {up.shield%}，載具修復量提高 {up.fix%}，冷卻縮短 {cd%}。'),
 o_mole:X('mole','地心鑽頭','atk spec',2350,{atk:36,pen:.14},['m_edge','m_charm'],{s:'s1',cd:0.18,up:{d:.2,l:.2,a:.2}},'「地底鑽彈」傷害提高 {up.d%}，冷卻縮短 {cd%}。'),
 o_monkey:X('monkey','狂飆護目鏡','atk',2350,{atk:34,as:.18},['m_edge','m_plume'],{s:'s2',cd:0.12,up:{d:.2,l:.2,a:.2,end:.2,endl:.2,enda:.2}},'「失控狂飆」傷害提高 {up.d=up.end%}，冷卻縮短 {cd%}。'),
 o_lion:X('lion','曜日王冠','atk def',2350,{atk:28,hp:300},['m_edge','m_core'],{s:'s2',cd:0.12,up:{d:.2,l:.2,a:.2,r:.1}},'「日冕降臨」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_bear:X('bear','雪嶺拳套','atk def',2350,{atk:26,hp:320},['m_edge','m_core'],{s:'s3',cd:0.18,up:{heal:.35,hl:.35,d:.15,l:.15,a:.15}},'「熊抱」回復提高 {up.heal%}、傷害提高 {up.d%}，冷卻縮短 {cd%}。'),
 o_croc:X('croc','千年鱷牙','atk heal',2350,{atk:34,ls:.07},['m_edge','m_vine'],{s:'s2',cd:0.15,up:{d:.16,l:.16,a:.16,eat:.4}},'「巨顎絕咬」傷害提高 {up.d%}，擊殺回復提高 {up.eat%}，冷卻縮短 {cd%}。'),
 o_rooster:X('rooster','破曉羽冠','atk',2350,{atk:32,as:.20},['m_edge','m_plume'],{s:'s2',cd:0.12,up:{d:.16,l:.16,a:.16,r:.1}},'「烈羽十連」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_sheep:X('sheep','積雨雲氅','atk def',2350,{mp:250,ap:85,hp:240},['m_orb','m_core'],{s:'s1',cd:0.12,up:{d:.18,l:.18,a:.18,keep:.12}},'「連鎖閃電」傷害提高 {up.d%}，每次彈跳保留的傷害提高 {up.keep%}，冷卻縮短 {cd%}。'),
 o_snake:X('snake','蛇母之瞳','atk spec',2350,{mp:250,ap:100,cdr:.08},['m_orb','m_vial'],{s:'s2',cd:0.12,up:{d:.18,l:.18,a:.18,r:.1}},'「萬蛇毒沼」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_hawk:X('hawk','蒼穹長弓','atk',2350,{atk:40,as:.14},['m_edge','m_plume'],{s:'s2',cd:0.15,up:{d:.18,l:.18,a:.18}},'「天穹一箭」傷害提高 {up.d%}，冷卻縮短 {cd%}。'),
 o_raccoon:X('raccoon','無底布袋','atk spec',2350,{atk:32,as:.14,cdr:.07},['m_plume','m_vial'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2}},'「彈跳彈珠」傷害提高 {up.d%}，冷卻縮短 {cd%}。'),
 o_panda:X('panda','千年茶壺','heal',2300,{hp:300,cdr:.10},['m_vial','m_core'],{s:'s3',cd:0.12,up:{h:.28,hl:.28,ha:.28}},'「敬茶」治療提高 {up.h%}，冷卻縮短 {cd%}。'),
 o_mouse:X('mouse','花神鈴杖','heal def',2300,{ap:40,hp:240,cdr:.08},['m_vial','m_core'],{s:'s3',cd:0.15,up:{shield:.3,sl:.3,sa:.3,as:.3}},'「護花鈴」護盾與攻速加成提高 {up.shield=up.as%}，冷卻縮短 {cd%}。'),
 o_rhino:X('rhino','荒原戰角','def atk',2350,{hp:380,atk:24},['m_core','m_edge'],{s:'s2',cd:0.15,up:{d:.18,l:.18,a:.18,end:.18,endl:.18,enda:.18}},'「蠻荒奔襲」撞擊與終點震擊的傷害提高 {up.d=up.end%}，冷卻縮短 {cd%}。'),
 o_elephant:X('elephant','年輪額飾','def atk',2350,{hp:400,arm:22},['m_core','m_core'],{s:'s1',cd:0.18,up:{d:.22,l:.22,a:.22,range:.12}},'「長鼻捲拉」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_pangolin:X('pangolin','千層鱗盾','def',2350,{hp:380,arm:24},['m_core','m_core'],{s:'s3',cd:0.18,up:{d:.25,l:.25,a:.25,r:.12}},'「蜷縮」張開傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_bat:X('bat','血月雙鐮','atk heal',2350,{atk:36,ls:.07},['m_edge','m_vine'],{s:'s2',cd:0.12,up:{d:.16,l:.16,a:.16,ls:.25}},'「萬蝠夜宴」傷害提高 {up.d%}，回復提高 {up.ls%}，冷卻縮短 {cd%}。'),
 o_chameleon:X('chameleon','虹彩短刃','atk',2350,{atk:40,ms:.05},['m_edge','m_edge'],{s:'s1',cd:0.15,up:{d:.22,l:.22,a:.22,range:.1}},'「彈舌突進」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_stoat:X('stoat','初霜刀鍔','atk',2350,{atk:42,cdr:.06},['m_edge','m_edge'],{s:'s2',cd:0.15,up:{d:.18,l:.18,a:.18,range:.1}},'「初雪一閃」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_jackal:X('jackal','真理天秤','atk',2350,{atk:36,hp:180},['m_edge','m_edge'],{s:'s1',cd:0.12,up:{d:.18,l:.18,a:.18,r:.1}},'「流沙雙鐮」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_peacock:X('peacock','百眼華扇','atk',2350,{mp:250,ap:85,cdr:.06},['m_orb','m_orb'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,r:.1}},'「躍羽迴環」傷害提高 {up.d%}，飛羽射程增加 {up.r%}，冷卻縮短 {cd%}。'),
 o_meerkat:X('meerkat','千里瞄準鏡','atk',2350,{atk:32,as:.18},['m_edge','m_plume'],{s:'s1',cd:0.12,up:{d:.18,l:.18,a:.18,range:.1}},'「三連發」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_koala:X('koala','千年尤加利','heal def',2300,{hp:300,cdr:.10},['m_vial','m_core'],{s:'s3',cd:0.15,up:{shield:.28,sl:.28,sa:.28}},'「抱緊緊」護盾提高 {up.shield%}，冷卻縮短 {cd%}。'),
 o_capybara:X('capybara','湯屋木桶','heal',2300,{hp:300,cdr:.10},['m_vial','m_core'],{s:'s1',cd:0.12,up:{h:.25,hl:.25,ha:.25,r:.1}},'「熱水桶」治療提高 {up.h%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_penguin:X('penguin','極地郵戳','atk',2350,{atk:32,cdr:.08},['m_edge','m_edge'],{s:'s1',cd:0.12,up:{d:.2,l:.2,a:.2,slow:.25}},'「滾雪球」傷害提高 {up.d%}，緩速提高 {up.slow%}，冷卻縮短 {cd%}。'),
 o_hippo:X('hippo','河神水閥','def heal',2350,{hp:460,arm:18},['m_core','m_core'],{s:'s1',cd:0.18,up:{d:.22,l:.22,a:.22,r:.1}},'「巨口咬合」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_walrus:X('walrus','萬年冰心','def',2350,{hp:360,arm:28},['m_core','m_core'],{s:'s2',cd:0.12,up:{end:.25,endl:.25,enda:.25,dur:.25}},'「極海冰獄」冰牆傷害提高 {up.end%}，多維持 {up.dur*s.dur} 秒，冷卻縮短 {cd%}。'),
 o_leopard:X('leopard','雲豹面具','atk',2350,{atk:40,ms:.05},['m_edge','m_edge'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,range:.12}},'「雲爪連步」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_shark:X('shark','深海巨齒','atk heal',2350,{atk:36,ls:.07},['m_edge','m_vine'],{s:'s3',cd:0.18,up:{d:.2,l:.2,a:.2,r:.1}},'「鯊齒迴旋」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_axolotl:X('axolotl','湖心星盤','atk spec',2350,{mp:250,ap:90,cdr:.08},['m_orb','m_vial'],{s:'s1',cd:0.12,up:{d:.18,l:.18,a:.18,dd:.18,ddl:.18,dda:.18,boom:.15}},'「黏黏泡泡彈」傷害提高 {up.d=up.dd%}，爆炸範圍擴大 {up.boom%}，冷卻縮短 {cd%}。'),
 o_flamingo:X('flamingo','不落夕陽','atk spec',2350,{mp:250,ap:90,ms:.04},['m_orb','m_orb'],{s:'s2',cd:0.12,up:{d:.18,l:.18,a:.18,ms:.6}},'「晚霞火舞」火鳥傷害提高 {up.d%}，移動速度加成提高 {up.ms%}，冷卻縮短 {cd%}。'),
 o_gecko:X('gecko','雨林神木筒','atk',2350,{atk:32,as:.20},['m_edge','m_plume'],{s:'s1',cd:0.15,up:{d:.22,l:.22,a:.22,range:.1}},'「麻痺吹箭」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_toucan:X('toucan','熱帶大果籃','atk spec',2350,{atk:38,as:.12},['m_edge','m_plume'],{s:'s1',cd:0.15,up:{d:.18,l:.18,a:.18,r:.1}},'「椰子砲」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_cow:X('cow','晨光牛鈴','heal def',2300,{hp:320,cdr:.10},['m_vial','m_core'],{s:'s1',cd:0.12,up:{h:.25,hl:.25,ha:.25,r:.1}},'「鮮奶噴泉」治療提高 {up.h%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_redpanda:X('redpanda','千願風箏線','heal def',2300,{hp:260,ap:35,cdr:.08},['m_vial','m_core'],{s:'s3',cd:0.12,up:{dur:.2,ms:.25}},'「風箏飛行」多飛 {up.dur*s.dur} 秒，移動速度加成提高 {up.ms%}，冷卻縮短 {cd%}。'),
 o_dog:X('dog','救援隊徽','atk heal',2350,{atk:30,hp:220,cdr:.06},['m_edge','m_charm'],{s:'s1',cd:0.12,up:{d:.2,l:.2,a:.2,blind:.15}},'「閃光彈」傷害提高 {up.d%}，致盲延長 {up.blind%}，冷卻縮短 {cd%}。'),
 o_sloth:X('sloth','破表里程錶','atk def',2350,{atk:26,hp:300},['m_edge','m_core'],{s:'s2',cd:0.18,up:{r:.2}},'「車禍意外」爆炸範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_horse:X('horse','草原軍旗','atk def',2350,{atk:32,hp:240},['m_edge','m_core'],{s:'s1',cd:0.15,up:{d:.18,l:.18,a:.18,range:.1}},'「突刺三連」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_kangaroo:X('kangaroo','冠軍腰帶','atk def',2350,{atk:30,hp:260},['m_edge','m_core'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,r:.1}},'「彈跳重踢」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_gorilla:X('gorilla','山神戰鼓','def atk',2350,{hp:400,atk:22},['m_core','m_edge'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,range:.1}},'「撼地雙拳」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_crab:X('crab','潮池巨螺','def',2350,{hp:360,arm:28},['m_core','m_core'],{s:'s1',cd:0.18,up:{d:.22,l:.22,a:.22,range:.12}},'「巨鉗夾擊」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_zebra:X('zebra','黑白雙節棍','atk def',2350,{atk:32,hp:240},['m_edge','m_core'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,r:.1}},'「雙棍連打」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_lobster:X('lobster','海溝角鬥盔','atk heal',2350,{atk:32,ls:.07},['m_edge','m_vine'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,r:.1}},'「雙螯剪」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_spider:X('spider','月光紡錘','atk',2350,{atk:40,cdr:.06},['m_edge','m_edge'],{s:'s3',cd:0.15,up:{d:.2,l:.2,a:.2,range:.1}},'「蛛絲飛躍」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_swallow:X('swallow','歸燕雙剪','atk',2350,{atk:38,ms:.05},['m_edge','m_edge'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,range:.1}},'「燕剪」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_moth:X('moth','不滅燭心','atk spec',2350,{mp:250,ap:90,cdr:.06},['m_orb','m_orb'],{s:'s1',cd:0.12,up:{d:.18,l:.18,a:.18,dd:.18,ddl:.18,dda:.18,cloud:.12}},'「磷粉彈」與粉霧傷害提高 {up.d=up.dd%}，粉霧擴大 {up.cloud%}，冷卻縮短 {cd%}。'),
 o_jellyfish:X('jellyfish','深海燈珠','atk spec',2350,{mp:250,ap:90,hp:120},['m_orb','m_orb'],{s:'s1',cd:0.12,up:{d:.18,l:.18,a:.18,range:.1}},'「瑩光水母」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_giraffe:X('giraffe','觀星長弓','atk',2350,{atk:36,as:.14},['m_edge','m_plume'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,range:.08}},'「星落箭」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_kingfisher:X('kingfisher','翠羽箭袋','atk',2350,{atk:32,as:.18},['m_edge','m_plume'],{s:'s1',cd:0.12,up:{d:.18,l:.18,a:.18,range:.1}},'「翠梭」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_bee:X('bee','百花蜜罐','heal def',2300,{hp:300,cdr:.10},['m_vial','m_core'],{s:'s1',cd:0.12,up:{h:.25,hl:.25,ha:.25,range:.1}},'「蜂蜜彈」治療提高 {up.h%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_hamster:X('hamster','滿倉小背包','heal def',2300,{hp:320,cdr:.10},['m_vial','m_core'],{s:'s1',cd:0.12,up:{h:.25,hl:.25,ha:.25,range:.1}},'「種子速遞」治療提高 {up.h%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_pig:X('pig','金翼徽章','atk',2350,{atk:32,cdr:.08},['m_edge','m_edge'],{s:'s1',cd:0.12,up:{d:.2,l:.2,a:.2,r:.1}},'「空投包裹」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_cheetah:X('cheetah','競速方向盤','atk',2350,{atk:36,ms:.05},['m_edge','m_edge'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,r:.1}},'「漂移刀」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_moose:X('moose','極光鹿鈴','def',2350,{hp:380,arm:14,mr:14},['m_core','m_core'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,r:.1}},'「巨角掃雪」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_snail:X('snail','旅店燈籠','def',2350,{hp:420,cdr:.06},['m_core','m_core'],{s:'s1',cd:0.18,up:{d:.22,l:.22,a:.22,range:.12}},'「殼撞」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_bull:X('bull','終場紅披風','atk def',2350,{atk:32,hp:240},['m_edge','m_core'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,r:.1}},'「紅布旋舞」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_hyena:X('hyena','笑面雙斧','atk heal',2350,{atk:32,ls:.07},['m_edge','m_vine'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,range:.1}},'「狂笑飛斧」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_octopus:X('octopus','深淵墨瓶','atk',2350,{atk:40,cdr:.06},['m_edge','m_edge'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,range:.1}},'「墨彈」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_lynx:X('lynx','霜牙獵爪','atk',2350,{atk:38,ms:.05},['m_edge','m_edge'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,range:.1}},'「雪撲」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_salamander:X('salamander','火山心核','atk spec',2350,{mp:250,ap:90,cdr:.06},['m_orb','m_orb'],{s:'s1',cd:0.12,up:{d:.18,l:.18,a:.18,dd:.18,ddl:.18,dda:.18,r:.1}},'「熔岩彈」與岩漿傷害提高 {up.d=up.dd%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_seahorse:X('seahorse','珊瑚豎琴','atk spec',2350,{mp:250,ap:90,hp:120},['m_orb','m_orb'],{s:'s1',cd:0.12,up:{d:.18,l:.18,a:.18,range:.1}},'「珊瑚刺」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_lemur:X('lemur','節拍金環','atk',2350,{atk:32,as:.18},['m_edge','m_plume'],{s:'s1',cd:0.12,up:{d:.18,l:.18,a:.18,range:.1}},'「迴力環」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_seal:X('seal','冰洋魚叉','atk',2350,{atk:36,as:.14},['m_edge','m_plume'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,range:.1}},'「魚叉」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_swan:X('swan','湖心羽冠','heal def',2300,{hp:300,cdr:.10},['m_vial','m_core'],{s:'s1',cd:0.12,up:{h:.25,hl:.25,ha:.25,range:.1}},'「綢帶牽引」治療提高 {up.h%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_hen:X('hen','滿窩暖蛋籃','heal def',2300,{hp:320,cdr:.10},['m_vial','m_core'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,r:.12}},'「蛋彈」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_parrot:X('parrot','船長望遠鏡','atk',2350,{atk:34,cdr:.08},['m_edge','m_edge'],{s:'s1',cd:0.12,up:{d:.2,l:.2,a:.2,range:.1}},'「火槍」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_armadillo:X('armadillo','萬用扳手','atk def',2350,{atk:28,hp:300},['m_edge','m_core'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,range:.1}},'「滾甲」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_whale:X('whale','深海音叉','def',2350,{hp:400,mr:20},['m_core','m_core'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,r:.1}},'「噴水柱」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_camel:X('camel','商隊大水囊','def',2350,{hp:420,arm:14},['m_core','m_core'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,r:.1}},'「水囊重砸」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_komodo:X('komodo','舞龍火珠','atk def',2350,{atk:30,hp:260},['m_edge','m_core'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,r:.1}},'「烈火吐息」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_baboon:X('baboon','名角臉譜','atk def',2350,{atk:30,hp:240},['m_edge','m_core'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,range:.1}},'「齊眉棍」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_scorpion:X('scorpion','赤漠毒囊','atk',2350,{atk:38,as:.10},['m_edge','m_edge'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,range:.1}},'「尾針」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_civet:X('civet','夜香香爐','atk',2350,{atk:38,ms:.05},['m_edge','m_edge'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,range:.1}},'「香粉飛刃」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_firefly:X('firefly','點燈長竿','atk spec',2350,{mp:250,ap:90,cdr:.06},['m_orb','m_orb'],{s:'s1',cd:0.12,up:{d:.18,l:.18,a:.18,dd:.18,ddl:.18,dda:.18,r:.1}},'「螢火群」傷害提高 {up.d=up.dd%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_alpaca:X('alpaca','織星紡錘','atk spec',2350,{mp:250,ap:90,hp:120},['m_orb','m_orb'],{s:'s1',cd:0.12,up:{d:.18,l:.18,a:.18,range:.1}},'「星線梭」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_pelican:X('pelican','港灣大魚桶','atk',2350,{atk:36,as:.14},['m_edge','m_plume'],{s:'s1',cd:0.12,up:{d:.18,l:.18,a:.18,range:.1}},'「魚群散射」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_antelope:X('antelope','雙角長弓','atk',2350,{atk:32,as:.18},['m_edge','m_plume'],{s:'s1',cd:0.12,up:{d:.18,l:.18,a:.18,range:.1}},'「雙角箭」傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_dolphin:X('dolphin','海螺長笛','heal def',2300,{hp:300,cdr:.10},['m_vial','m_core'],{s:'s1',cd:0.12,up:{h:.22,hl:.22,ha:.22,d:.15,l:.15,a:.15,range:.1}},'「躍浪」治療提高 {up.h%}、傷害提高 {up.d%}，距離增加 {up.range%}，冷卻縮短 {cd%}。'),
 o_donkey:X('donkey','百寶大背簍','heal def',2300,{hp:320,cdr:.10},['m_vial','m_core'],{s:'s1',cd:0.12,up:{h:.22,hl:.22,ha:.22,r:.1}},'「藥包」治療提高 {up.h%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_platypus:X('platypus','怪奇設計圖','atk',2350,{atk:34,cdr:.08},['m_edge','m_edge'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,r:.1}},'「黏膠砲」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。'),
 o_duck:X('duck','雨季大船槳','atk def',2350,{atk:28,hp:300},['m_edge','m_core'],{s:'s1',cd:0.15,up:{d:.2,l:.2,a:.2,r:.1}},'「水花拍擊」傷害提高 {up.d%}，範圍擴大 {up.r%}，冷卻縮短 {cd%}。')};
export const ITEM_IDS=Object.keys(ITEMS);
/** id -> its sentence as a template. */
export const TELL=Object.fromEntries(ITEM_IDS.map(k=>[k,ITEMS[k].desc]));
/** Everything a sentence about an item may speak of. up.x: how much its skill gains, s.x: the skill's own number. */
export function words(id){const i=ITEMS[id],o=i.own,e={...FX[i.fx?.k],v:i.fx?.v,wound:i.wound,barb:i.barb,wt:WOUND.t,farm:DUTY.farm,early:DUTY.early,min:1/60,aid:DUTY.aid[i.tier]},put=(p,t)=>{for(const k in t)if(typeof t[k]==='number')e[p+k]=t[k]};
  put('st.',i.st);put('h.',DUTY.hunt[i.tier]);if(o){e.cd=o.cd;put('up.',o.up);put('s.',HEROES[i.hero][o.s].v)}return e}
/** Writes the sentences anew from the tables. */
export function retell(){for(const k of ITEM_IDS)ITEMS[k].desc=say(TELL[k],{v:words(k)})}
retell();
/** Items a hero may buy: everything except the personal items of the others. */
export const canUse=(hero,id)=>{const i=ITEMS[id];return!i||(!i.hero||i.hero===hero)&&(!i.only||HEROES[hero].role===i.only)};
/** Which shop page an item is on. Materials and components share one page, personal items have their own. */
/** Items that exclude each other: one pair of boots, one item for a role (jungle or support), and one that saves its owner at the last moment. */
export const SAVES=['undying','veil','rebirth'];
export const sole=id=>{const i=ITEMS[id];return i.part==='boots'?'boots':i.hunt||i.aid?'role':SAVES.includes(i.fx?.k)?'life':''};
export const clash=(bag,id,used=[])=>{const s=sole(id);return!!s&&bag.some((b,i)=>sole(b)===s&&!used.includes(i))};
/** The few marks that fit on a picture: both defences are one mark, and what a thing does besides its numbers comes last. */
export const marks=t=>(t.includes('both')?t.filter(k=>k!=='arm'&&k!=='mr'):t).slice(0,4);
export const pageOf=id=>{const i=ITEMS[id];return i.hero?'own':i.part};
// Recommended order of purchase per hero; the lobby lets players keep ten lists of their own
// bruiser: warriors who leap in, brawler: those who stand and trade blows
const R={tank:['b_ward','embermail','thornmail','moonrobe','oldoak','stoneheart','mistcloak','twinbark','rebirth'],bruiser:['b_ward','warbrand','cleaver','vaultglove','brawlbelt','mistcloak','lastmoon','witherblade','stoneheart'],brawler:['b_ward','duelmark','quakeaxe','titanfist','unbowed','mistcloak','brawlbelt','witherblade','twinbark'],assassin:['b_swift','reaper','boneneedle','duskglove','dawnblade','hushblade','lastmoon','moonedge','witherblade'],spell:['b_rune','staroot','nightink','echolamp','starcrown','hourveil','frostlens','witherbook','mistcloak'],mage:['b_rune','tidestaff','echolamp','nightink','starcrown','scorchbook','hourveil','witherbook','moonwell'],shooter:['b_swift','hawkeye','windfang','thirst','dawnblade','boneneedle','stormchain','witherblade','hushblade'],support:['b_mist','dewdrop','banner','frostlens','mistcloak','oldoak','mosscrown','witherbook','twinbark']};
const BASE={yak:R.tank,boar:R.tank,turtle:R.tank,tiger:R.bruiser,wolf:R.bruiser,fox:R.assassin,cat:R.assassin,owl:R.mage,crane:R.mage,raven:R.mage,deer:R.shooter,hedgehog:R.shooter,squirrel:R.shooter,badger:['b_mist','reaper','boneneedle','hawkeye','moonedge','thirst','emberclaw','witherblade','stoneheart'],rabbit:R.support,frog:R.support,otter:R.spell,goat:['b_ward','oldoak','stonefang','stoneheart','thornmail','moonedge','reaper','moonrobe','witherblade'],mole:['b_mist','reaper','boneneedle','hawkeye','emberclaw','thirst','moonedge','witherblade','stoneheart'],monkey:R.assassin,lion:R.bruiser,bear:R.brawler,croc:R.brawler,rooster:R.bruiser,sheep:R.mage,snake:R.mage,hawk:R.shooter,raccoon:R.shooter,panda:R.support,mouse:R.support,rhino:R.tank,elephant:R.tank,pangolin:R.tank,bat:R.assassin,chameleon:R.assassin,stoat:R.assassin,jackal:R.assassin,peacock:R.mage,meerkat:R.shooter,koala:R.support,capybara:R.support,penguin:['b_mist','reaper','boneneedle','hawkeye','moonedge','emberclaw','thirst','witherblade','stoneheart'],hippo:R.tank,walrus:R.tank,leopard:R.assassin,shark:R.bruiser,axolotl:R.mage,flamingo:R.mage,gecko:R.shooter,toucan:R.shooter,cow:R.support,redpanda:R.support,dog:R.shooter,sloth:R.brawler,horse:R.brawler,kangaroo:R.bruiser,gorilla:R.tank,crab:R.tank,zebra:R.brawler,lobster:R.bruiser,spider:R.assassin,swallow:R.assassin,moth:R.mage,jellyfish:R.mage,giraffe:R.shooter,kingfisher:R.shooter,bee:R.support,hamster:R.support,pig:R.shooter,cheetah:R.bruiser,moose:R.tank,snail:R.tank,bull:R.brawler,hyena:R.bruiser,octopus:R.assassin,lynx:R.assassin,salamander:R.mage,seahorse:R.mage,lemur:R.shooter,seal:R.shooter,swan:R.support,hen:R.support,parrot:R.shooter,armadillo:R.bruiser,whale:R.tank,camel:R.tank,komodo:R.bruiser,baboon:R.bruiser,scorpion:R.assassin,civet:R.assassin,firefly:R.mage,alpaca:R.mage,pelican:R.shooter,antelope:R.shooter,dolphin:R.support,donkey:R.support,platypus:R.shooter,duck:R.brawler};
// the personal item comes third, after boots and one finished item. Bots follow the same list, but their bag is full after six
// Supporters start with their role item: it pays them for staying close instead of for last hits.
const AID={mouse:'r_cloak',koala:'r_cloak',cow:'r_cloak'};
export const ROUTE=Object.fromEntries(Object.entries(BASE).map(([h,r])=>[h,(r===R.support?[AID[h]||'r_bell',r[0],'o_'+h,...r.slice(1)]:[r[0],r[1],'o_'+h,...r.slice(2)]).slice(0,PLAN)]));
/** The same order for somebody who lives in the jungle. */
export const hunter=h=>[BASE[h]===R.tank?'j_hide':BASE[h]===R.mage||BASE[h]===R.spell||BASE[h]===R.support?'j_lamp':'j_fang',...ROUTE[h].filter(k=>sole(k)!=='role')].slice(0,PLAN);
/** How a side turns out to be, and what bots do about it: from this share of magic on they put magic defence first, from this much healing on they bring grievous wounds. */
export const ANSWER={magic:.45,heal:.35};
/** The order of purchase of a bot, changed for its opponents. Only the order changes, plus the boots while there are none; what is in the bag stays. */
export function counter(route,bag,{magic,heal}){const r=[...route],to=(id,i)=>{const n=r.indexOf(id);if(n>i){r.splice(n,1);r.splice(i,0,id)}};
  if(magic>=ANSWER.magic){const n=r.indexOf('b_ward');if(n>=0&&!bag.some(k=>sole(k)==='boots'))r[n]='b_calm';for(const k of['moonrobe','mistcloak'])if(r.includes(k)){to(k,r.includes('thornmail')&&k==='moonrobe'?1:2);break}
    for(const k of['hushblade','moonwell'])if(!r.includes('mistcloak')&&r.includes(k)){to(k,3);break}}
  if(heal>=ANSWER.heal)for(const k of['thornmail','witherblade','witherbook'])if(r.includes(k)){to(k,2);break}
  return r}
/** What `id` still costs when parts already in the bag are used up, at any depth of the tree; `used` lists their bag positions. */
export function price(bag,id){const used=[];const walk=k=>{let c=ITEMS[k].cost;for(const f of ITEMS[k].from){const i=bag.findIndex((b,n)=>b===f&&!used.includes(n));if(i>=0){used.push(i);c-=ITEMS[f].cost}else c-=ITEMS[f].cost-walk(f)}return c};return{cost:Math.max(0,walk(id)),used}}
const room=(bag,p)=>bag.length-p.used.length<BAG;
/** Parts of `id` that are still missing, big ones first, with parts of parts after them. */
function missing(bag,id){const have=[...bag],out=[];const walk=k=>{for(const f of ITEMS[k].from){const i=have.indexOf(f);if(i>=0){have.splice(i,1);continue}out.push(f);walk(f)}};walk(id);return out}
/** Next sensible purchase on a route: the finished item if affordable, otherwise the biggest missing part of it. sold: what the player got rid of on purpose, not to be bought again. no: items this match has no use for. */
export function nextBuy(bag,route,gold,sold=[],no=null){for(const id of route){if(bag.includes(id)||sold.includes(id)||no?.(id))continue;const p=price(bag,id);if(clash(bag,id,p.used))continue;if(p.cost<=gold&&room(bag,p))return{id,...p,goal:id};
  for(const f of missing(bag,id).sort((a,b)=>ITEMS[b].cost-ITEMS[a].cost)){const q=price(bag,f);if(q.cost<=gold&&room(bag,q))return{id:f,...q,goal:id}}return{id,...p,goal:id,wait:true}}return null}
/** The order of a match that is over: what was really bought first, then what was still planned. Same rules as a list in the lobby: nothing twice, one pair of boots and one item for a role, the last one worn.
 *  Returns {route, got}; the first `got` entries were bought. */
export function played(got,route){const last={},out=[];for(const k of got)if(sole(k))last[sole(k)]=k;for(const k of got)if(!out.includes(k)&&(!sole(k)||k===last[sole(k)]))out.push(k);const n=Math.min(PLAN,out.length);
  for(const k of route)if(!out.includes(k)&&!last[sole(k)])out.push(k);return{route:out.slice(0,PLAN),got:n}}
export function sumStats(bag){const o={atk:0,ap:0,hp:0,arm:0,mr:0,as:0,crit:0,critd:0,sp:0,cdr:0,ms:0,ls:0,pen:0,mpen:0,mp:0,mpr:0,fx:{},own:null,hunt:null,aid:0,wound:0,barb:0};for(const id of bag){const it=ITEMS[id];for(const k in it.st)o[k]+=it.st[k];if(it.fx)o.fx[it.fx.k]=Math.max(o.fx[it.fx.k]||0,it.fx.v);if(it.own)o.own=it.own;if(it.hunt)o.hunt=it.hunt;if(it.aid)o.aid=DUTY.aid[it.tier];for(const k of['wound','barb'])if(it[k]>o[k])o[k]=it[k]}for(const k in CAP)o[k]=Math.min(o[k],CAP[k]);return o}
/** Skill table entry `I` as changed by a personal item. The table itself stays untouched because every hero of that kind shares it. */
export function tuned(I,own){const v={...I.v};for(const k in own.up)if(v[k]!=null)v[k]*=1+own.up[k];return{...I,r:own.up.r?I.r*(1+own.up.r):I.r,range:own.up.range?I.range*(1+own.up.range):I.range,v}}
