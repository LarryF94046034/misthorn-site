// The numbers of every skill in words. The rows are templates filled from the same table the simulation uses, so a changed value can never disagree with its description.
//  {F} flat + level + attack from d, l, a · {F:h,hl,ha} the same from other entries · {x} a number · {x%} a percentage · {r} {range} from the skill itself
import { HEROES, MANA } from './data.js';
import { damageKind, MAGIC } from './skilltags.js';
const T={
 yak:{p:'減傷=附近每名敵方英雄 {dr%}，最多 {max} 名|感應範圍={r} 公尺',s1:'傷害={F}|暈眩={stun} 秒',s3:'傷害={F}|暈眩={stun} 秒',s2:'傷害={F}|護盾={shield}＋最大生命×{sp%}，5 秒|緩速={slow%}，{t} 秒'},
 fox:{p:'引爆傷害={F}|火印={t} 秒',s1:'傷害={F}',s3:'每團傷害={F}|同一目標後續={again%}|團數={n}',s2:'每斬傷害={F}|斬擊次數={n}|減傷={dr%}|持續={dur} 秒'},
 owl:{p:'大招冷卻=每次命中縮短 {cut} 秒',s1:'每次傷害={F}，來回各一次|緩速={slow%}，{t} 秒',s3:'傷害={F}|吹退=最遠 {push} 公尺|緩速={slow%}，{t} 秒',s2:'每顆傷害={F}|最後一顆={F:end,endl,enda}|暈眩={stun} 秒'},
 deer:{p:'普攻加成=依距離最多 {far%}',s1:'傷害={F}|距離加成=最多 {far%}',s3:'傷害={F}|後躍={back} 公尺|緩速={slow%}，{t} 秒',s2:'每 0.3 秒傷害={F}|持續={dur} 秒|緩速={slow%}'},
 rabbit:{p:'護盾={F:shield,sl,sa}|觸發=隊友生命低於 {hp%}，每人 {every} 秒一次|範圍={r} 公尺',s1:'每 0.5 秒治療={F:h,hl,ha}|每 0.5 秒傷害={F}|持續={dur} 秒|緩速={slow%}',s3:'傷害={F}|彈開={push} 公尺|緩速={slow%}，{t} 秒|隊友加速={ms%}',s2:'治療={F:h,hl,ha}＋目標最大生命×{hp%}|護盾={F:s,sl,sa}|傷害={F}|定身={root} 秒'},
 badger:{p:'爆炸傷害=攻擊×{k}|觸發=每第 {every} 次普攻',s1:'每次爆炸={F}|爆炸次數={n}',s3:'傷害={F}|暈眩={stun} 秒',s2:'砲台每發={F:t,tl,ta}|落地傷害={F}|砲台生命={F:hp,hpl}|停留={dur} 秒'},
 boar:{p:'護盾=最大生命×{shield%}，3 秒',s1:'傷害={F}|緩速={slow%}，{t} 秒',s3:'傷害={F}|暈眩={stun} 秒',s2:'每次震擊={F}|最後一擊=1.5 倍|暈眩={stun} 秒'},
 turtle:{p:'護盾=最大生命×{shield%}|觸發={every} 秒未受傷害',s1:'傷害={F}|暈眩={stun} 秒',s3:'護盾={F:shield,sl}|爆開傷害={F}',s2:'每秒傷害=（{F:d,l}）×2|隊友減傷={dr%}|緩速={slow%}|持續={dur} 秒'},
 tiger:{p:'攻速=每層 {as%}，最多 {max} 層|滿層回復=每次普攻回復最大生命×{heal%}',s1:'傷害={F}|緩速={slow%}，{t} 秒',s3:'傷害={F}|每命中一人回復={F:heal,hl}，最多 4 人|降低物防={arm%}，{t} 秒',s2:'攻速={as%}|移速={ms%}|吸血={ls%}|持續={dur} 秒'},
 wolf:{p:'傷害加成=對生命低於 {hp%} 的敵人 {dmg%}',s1:'傷害={F}|外緣加成={edge%}',s3:'每段傷害={F}|再次使用={again} 秒內',s2:'傷害={F}×（1＋目標已損生命％×{miss}）|擊殺返還=一半冷卻'},
 cat:{p:'首擊加成={dmg%}|有效時間={t} 秒',s1:'每把傷害={F}|緩速={slow%}，{t} 秒',s3:'隱身={dur} 秒|移速={ms%}',s2:'每斬傷害={F}|斬擊次數={n}|減傷={dr%}'},
 crane:{p:'凍結=疊滿 {n} 層定身 {root} 秒',s1:'傷害={F}|爆裂範圍={boom} 公尺|緩速={slow%}，{t} 秒',s3:'傷害={F}|定身={root} 秒|移速={ms%}，2 秒',s2:'每 0.4 秒傷害={F}|結束冰爆={F:end,el,enda}|持續={dur} 秒|暈眩={stun} 秒'},
 raven:{p:'技能傷害=每層 {per%}，最多 {max} 層',s1:'傷害={F}|標記=受到你的技能傷害 {mark%}，{t} 秒',s3:'爆炸傷害={F}|緩速={slow%}，1.4 秒',s2:'每 0.3 秒傷害={F}|結束爆炸={F:end,el,enda}|持續={dur} 秒'},
 frog:{p:'每秒回復=隊友最大生命×{regen%}|範圍={r} 公尺',s1:'傷害={F}|暈眩={stun} 秒',s3:'每人治療={F:h,l,a}|人數={n}',s2:'傷害={F}|治療={F:h,hl,ha}|推開={push} 公尺|隊友加速={ms%}，2.5 秒'},
 hedgehog:{p:'額外傷害=目標最大生命×{hp%}|觸發=每第 4 次普攻',s1:'攻速={as%}|持續={dur} 秒',s3:'下一次普攻加成={dmg%}，2 秒內',s2:'每根傷害={F}|每輪尖刺={n} 根，共兩輪|同一目標後續=35%|緩速={slow%}，1 秒'},
 squirrel:{p:'攻擊力=每次擊殺 +{per}，最多 +{max}',s1:'傷害={F}|緩速={slow%}，{t} 秒',s3:'傷害={F}|定身={root} 秒|存在={dur} 秒，最多 {n} 個',s2:'傷害={F}|震開={push} 公尺|暈眩=0.5 秒'},
 otter:{p:'移速={ms%}，搭載具時加倍|持續={t} 秒',s1:'傷害={F}|爆開範圍={boom} 公尺|推開={push} 公尺',s3:'每 0.5 秒傷害={F}|隊友加速={ms%}|緩速={slow%}|持續={dur} 秒',s2:'傷害={F}|浮空暈眩={lift} 秒'},
 goat:{p:'每秒維修=載具血量×{fix%}|沒搭車時=每秒回復最大生命×{heal%}|剛受傷時=效果為四成',s1:'傷害={F}|緩速={slow%}，{t} 秒',s3:'傷害={F}|頂開={push} 公尺|暈眩={stun} 秒',s2:'護盾={F:shield,sl}＋最大生命×{sp%}|傷害={F}|修復載具={fix%}|減傷={dr%}，{dur} 秒'},
 mole:{p:'降低物防=每層 {arm%}，最多 {max} 層|持續={t} 秒',s1:'傷害={F}|頂起={lift} 秒|緩速={slow%}，{t} 秒',s3:'傷害={F}|暈眩={stun} 秒|途中減傷={dr%}',s2:'塌陷傷害={F}|定身={root} 秒|坑洞每秒傷害={F:dot,dotl}|緩速={slow%}，{dur} 秒'},
 monkey:{p:'下一次普攻加成={dmg%}|有效時間={t} 秒',s1:'傷害={F}|撞到英雄=剩餘冷卻縮短 {back%}',s3:'隊友減傷={dr%}|隊友加速={ms%}|緩速={slow%}|持續={dur} 秒',s2:'每次輾壓={F}，共 {n} 次|結束爆炸={F:end,endl,enda}|移速={ms%}|攻速={as%}'},
 lion:{p:'傷害加成=每名敵方英雄 {per%}，最多 {max} 名|感應範圍={r} 公尺',s1:'傷害={F}|每秒灼燒={F:burn,burnl,burna}，{n} 秒',s3:'傷害={F}|每命中一個敵人獲得護盾={F:shield,sl}，最多 4 層',s2:'每 0.5 秒傷害={F}|減傷={dr%}|緩速={slow%}|持續={dur} 秒'},
 bear:{p:'傷害加成=已損生命％×{max}',s1:'傷害={F}|暈眩={stun} 秒',s3:'傷害={F}|回復={F:heal,hl}|暈眩={stun} 秒',s2:'每道雪浪={F}，共 {n} 道|最後一道加成={last%}|擊退={push} 公尺|暈眩={stun} 秒'},
 croc:{p:'撕咬傷害=目標已損生命×{miss%}|觸發=每第 {every} 次普攻|回復=撕咬傷害×{heal%}',s1:'傷害={F}|推開={push} 公尺',s3:'傷害={F}|定身={root} 秒',s2:'傷害={F}×（1＋目標已損生命％×{miss}）|暈眩={stun} 秒|擊殺英雄=回復最大生命×{eat%}'},
 rooster:{p:'追加傷害=攻擊×{k}|觸發=每第 {every} 次普攻',s1:'傷害={F}|攻速={as%}，{t} 秒',s3:'傷害={F}|緩速={slow%}，{t} 秒|隊友攻速={as%}|隊友移速={ms%}，{dur} 秒',s2:'每刀傷害={F}，共 {n} 刀|最後一刀={last} 倍|暈眩={stun} 秒|無敵=連斬期間'},
 sheep:{p:'電弧傷害={F}|額外目標={n} 名|觸發=施放技能後 {t} 秒內的普攻|普攻目標在載具上=強制下車，{bar} 秒不能搭乘',s1:'傷害={F}|彈跳={n} 次，每次剩 {keep%}',s3:'傷害={F}|護盾={F:shield,sl,sa}|彈開={push} 公尺|緩速={slow%}，{t} 秒',s2:'每道雷擊={F}|每 {every} 秒=最多劈中 {n} 個敵人|最後巨雷={F:end,endl,enda}|暈眩={stun} 秒'},
 snake:{p:'每秒毒傷={F}|持續={t} 秒',s1:'傷害={F}|毒池每秒={F:dot,dotl,dota}|緩速={slow%}，{dur} 秒',s3:'傷害={F}|定身={root} 秒',s2:'每 0.5 秒傷害={F}|對中毒目標=再提高 {more%}|緩速={slow%}|持續={dur} 秒'},
 hawk:{p:'普攻加成=每層 {per%}，最多 {max} 層|保留={t} 秒',s1:'傷害={F}|標記=受到你的普攻傷害 {mark%}，{t} 秒',s3:'升空={dur} 秒|移速={ms%}|攻速={as%}',s2:'傷害={F}|距離加成=最多 {far%}|暈眩={stun} 秒'},
 raccoon:{p:'金幣=每 {every} 次命中英雄 +{gold}',s1:'傷害={F}|彈跳={n} 次，每次剩 {keep%}',s3:'每 0.5 秒傷害={F}|翻開={back} 公尺|緩速={slow%}|持續={dur} 秒',s2:'每件傷害={F}|數量={n} 件|緩速={slow%}，0.8 秒'},
 panda:{p:'減傷={dr%}，{t} 秒',s1:'竹筍治療={F:h,hl,ha}|竹筍存在={dur} 秒，最多 {n} 根',s3:'兩人各治療={F:h,hl,ha}|兩人移速={ms%}，{t} 秒',s2:'爆炸傷害={F}|竹林長度={len} 公尺|阻擋={dur} 秒'},
 mouse:{p:'隊友移速={ms%}|隊友攻速={as%}|範圍={r} 公尺',s1:'傷害={F}|治療={F:h,hl,ha}|緩速={slow%}，{t} 秒',s3:'護盾={F:shield,sl,sa}，{dur} 秒|攻速={as%}|人數={n}',s2:'傷害={F}|入睡={stun} 秒|治療={F:h,hl,ha}|隊友加速={ms%}，2.5 秒'},
 rhino:{p:'護盾=每暈眩一名敵人，最大生命×{shield%}|累加上限=最大生命×{max%}|持續={t} 秒，再次暈眩會重新計時',s1:'傷害={F}|浮空暈眩={lift} 秒',s3:'傷害={F}|暈眩={stun} 秒|緩速={slow%}，{t} 秒|減傷={dr%}，{dur} 秒',s2:'撞擊傷害={F}|終點震擊={F:end,endl,enda}|暈眩={stun} 秒|撞開={push} 公尺'},
 elephant:{p:'傷害加成={dmg%}|記仇=受傷後 {t} 秒內',s1:'傷害={F}|暈眩={stun} 秒',s3:'每步傷害={F}，共兩步|踏中敵人時回復={F:heal,hl}|緩速={slow%}，{t} 秒',s2:'每次吸氣傷害={F}，共 {n} 次|長嘯傷害={F:end,endl,enda}|震開={push} 公尺|暈眩={stun} 秒'},
 pangolin:{p:'物防與魔防=每層 {arm%}，最多 {max} 層|持續={t} 秒',s1:'傷害={F}|暈眩={stun} 秒|撞開={push} 公尺',s3:'減傷={dr%}，{dur} 秒|回復生命=最大生命×{heal%}，{dur} 秒內分 6 次|張開傷害={F}|震開={push} 公尺',s2:'每次撞擊={F}|同一敵人=每 {every} 秒最多一次|暈眩={stun} 秒|移速={ms%}|持續={dur} 秒'},
 bat:{p:'普攻回復=攻擊×{heal%}|加倍條件=目標生命低於 {hp%}',s1:'音波傷害={F}|飛撲傷害={F:dd,ddl,dda}|再次使用={again} 秒內',s3:'傷害={F}|震散=增益、護盾、加速與隱身|無法搭乘載具={bar} 秒',s2:'每次啃咬={F}，共 {n} 次|回復=造成傷害×{ls%}|減傷={dr%}|移速={ms%}|持續={dur} 秒'},
 chameleon:{p:'隱身=站定 {wait} 秒後|首擊加成={dmg%}，現身後 {t} 秒內',s1:'傷害={F}|緩速={slow%}，{t} 秒|落空返還={back%} 冷卻',s3:'替身爆炸={F}|暈眩={stun} 秒|隱身={hide} 秒',s2:'傷害={F}|旁邊的敵人=受一半傷害|降低攻擊={weak%}，{t} 秒|擊殺隱身={hide} 秒'},
 stoat:{p:'普攻加成={dmg%}|觸發={wait} 秒沒有普攻|緩速={slow%}，{t} 秒',s1:'傷害={F}|再次使用={again} 秒內',s3:'揮刀傷害={F}，共 {n} 次|刀痕傷害=每 {every} 秒 {F:dd,ddl,dda}|再次使用={again} 秒內|刀痕={dur} 秒',s2:'傷害={F}|緩速={slow%}，{t} 秒|刀光落下={wait} 秒後'},
 jackal:{p:'觸發=目標生命低於 {hp%}|移速={ms%}|傷害加成={dmg%}|感應範圍={r} 公尺',s1:'每擊傷害={F}，共 {n} 擊|勾近={pull} 公尺',s3:'每 0.5 秒傷害={F}|緩速={slow%}|持續={dur} 秒',s2:'落地傷害={F}|審判傷害=期間對英雄造成的傷害×{share%}|審判時間={dur} 秒後'},
 peacock:{p:'綻放傷害={F}|觸發=技能或普攻命中，集滿 {n} 枚，保留 {t} 秒|緩速={slow%}，1 秒',s1:'每根傷害={F}，共 {n} 根|同一目標=最多 {most} 根，第二根 {more%}|飛行距離={r} 公尺',s3:'護盾={F:shield,sl,sa}|減傷={dr%}|持續={dur} 秒',s2:'每道光束={F}，共 {n} 道|同一目標後續={more%}，最多中 3 道|緩速={slow%}，0.8 秒'},
 meerkat:{p:'普攻加成={dmg%}|觸發=站定 {wait} 秒',s1:'每發傷害={F}|發數={n}',s3:'傷害={F}|震開={push} 公尺|減傷={dr%}|攻速={as%}|持續={dur} 秒',s2:'每發傷害={F}，共 {n} 發|已損生命加成=最多 {miss%}|緩速={slow%}，0.8 秒'},
 koala:{p:'入睡={lull} 秒後|睡眠回復=每秒 {h%} 最大生命|起身={wake} 秒',s1:'每趟傷害={F}|每趟治療={F:h,hl,ha}|緩速={slow%}，{t} 秒',s3:'護盾={F:shield,sl,sa}，{dur} 秒',s2:'每 0.5 秒治療={F:h,hl,ha}|緩速={slow%}|持續={dur} 秒'},
 capybara:{p:'護盾=超出的治療×{k%}，4 秒',s1:'傷害={F}|治療={F:h,hl,ha}|緩速={slow%}，{t} 秒',s3:'傷害={F}|緩速={slow%}，{t} 秒|自己與隊友移速={ms%}，{dur} 秒|解除控制=暈眩、定身、禁錮、致盲與緩速',s2:'湧出傷害={F}|浮空暈眩={lift} 秒|每 0.5 秒治療={F:h,hl,ha}|持續={dur} 秒'},
 penguin:{p:'搭車時傷害={dmg%}|離車護盾=最大生命×{shield%}|加速={ms%}，{t} 秒',s1:'傷害={F}|距離加成=最多 {far%}|緩速={slow%}，{t} 秒',s3:'傷害={F}|暈眩={stun} 秒|撞開={push} 公尺',s2:'載具血量與彈藥=和對方目前相同|沒有對象時=霜葉滑雪板|持續={dur} 秒'},
 hippo:{p:'每秒回復=最大生命×{heal%}',s1:'傷害={F}|緩速={slow%}，{t} 秒',s3:'傷害={F}|沖走={push} 公尺|暈眩={stun} 秒',s2:'傷害={F}|水牢={mute} 秒，無法攻擊和施放技能|水球速度=每秒 {sp} 公尺'},
 walrus:{p:'物防與魔防=每層 {arm%}，最多 {max} 層|持續={t} 秒',s1:'傷害={F}|緩速={slow%}|滑冰持續={dur} 秒',s3:'傷害={F}|降低攻擊力={weak%}|緩速={slow%}|持續={t} 秒',s2:'傷害={F}|冰牆傷害={F:end,endl,enda}，每人一次|凍住={stun} 秒|持續={dur} 秒'},
 leopard:{p:'背後普攻加成={dmg%}|對載具傷害加成={ride%}',s1:'傷害={F}|擊倒英雄=冷卻縮短 {back%}',s3:'自己移速={ms%}|自己攻速={as%}|緩速敵人={slow%}|敵人攻速=降低 {dull%}|持續={dur} 秒',s2:'傷害={F}|定身={root} 秒|樹上移速={ms%}，最多 {dur} 秒'},
 shark:{p:'每層每秒傷害={F}|最多={max} 層|持續={t} 秒',s1:'傷害={F}|拋起={lift} 秒',s3:'傷害={F}|回復=造成傷害的 {ls%}，流血目標加倍',s2:'每 0.5 秒傷害={F}|自己移速={ms%}|自己攻速={as%}|持續={dur} 秒'},
 axolotl:{p:'每秒回復=最大生命×{heal%}|觸發={wait} 秒沒有被英雄傷害',s1:'命中傷害={F}|爆炸傷害={F:dd,ddl,dda}|爆炸範圍={boom} 公尺|緩速={slow%}，{wait} 秒',s3:'回復={F:h,hl,ha}|每 0.5 秒傷害={F}|緩速={slow%}|持續={dur} 秒',s2:'困住傷害={F}|破裂傷害={F:end,endl,enda}|困住={hold} 秒|對載具傷害=提高 50%，溢出的由英雄承受'},
 flamingo:{p:'每根火羽傷害={F}|目標=最多 {max} 個|觸發=每第 {n} 個技能，2 秒內的普攻',s1:'傷害={F}|每秒燃燒={F:dd,ddl,dda}，{n} 秒',s3:'每 0.5 秒傷害={F}|移速={ms%}|火痕持續={dur} 秒',s2:'每隻火鳥傷害={F}|數量={n}|減傷={dr%}|持續={dur} 秒'},
 gecko:{p:'普攻加成={dmg%}，每第 4 次|緩速={slow%}，{t} 秒',s1:'傷害={F}|定身={root} 秒，{far} 公尺外|緩速={slow%}，{t} 秒',s3:'隱身={hide} 秒|攻速={as%}，{dur} 秒',s2:'攻速={as%}|額外目標={n}|額外傷害=攻擊×{share}|持續={dur} 秒'},
 toucan:{p:'香蕉緩速={slow%}，{t} 秒|莓果濺射=攻擊×{splash}|椰子加成={dmg%}',s1:'每次傷害={F}|落地={n} 次|再次砸中={k%}|暈眩={stun} 秒',s3:'傷害={F}|暈眩={stun} 秒|停留={dur} 秒',s2:'每顆傷害={F}|數量={n}|緩速={slow%}，{t} 秒'},
 cow:{p:'每秒治療={F:h,hl,ha}|範圍={r} 公尺',s1:'治療={F:h,hl,ha}，自己 60%|傷害={F}|緩速={slow%}，{t} 秒',s3:'護盾={F:shield,sl,sa}，{dur} 秒|緩速={slow%}，{t} 秒',s2:'護盾=目標最大生命×{shield%}|攻速={as%}|移速={ms%}|技能傷害={sk%}|持續={dur} 秒'},
 redpanda:{p:'隊友移速={ms%}，{t} 秒',s1:'傷害={F}|帶上半空={lift} 秒',s3:'飛行={dur} 秒|移速={ms%}',s2:'傷害={F}|每 0.5 秒治療={F:h,hl,ha}|隊友攻速={as%}|隊友移速={ms%}|緩速={slow%}|持續={dur} 秒'},
 dog:{p:'治療={F:h,hl}|修復載具={fix%}|間隔={cd} 秒|範圍={r} 公尺|萬能駕照={any} 金幣',s1:'傷害={F}|範圍={r} 公尺|致盲={blind} 秒',s3:'傷害={F}|治療={F:h,hl,ha}，自己 50%|緩速={slow%}，{t} 秒',s2:'每 0.5 秒治療={F:h,hl,ha}|移速={ms%}|攻速={as%}|技能傷害={sk%}|修復載具=每秒 {fix%}|緩速={slow%}|持續={dur} 秒'},
 sloth:{p:'移速=每秒 {ms%}，最多 {max} 層|搭乘載具={ride} 倍速度累積',s1:'傷害={F}|緩速={slow%}，{t} 秒',s3:'回復=最大生命×{heal%}|減傷={dr%}，{dur} 秒|醒來加速={ms%}，{t} 秒',s2:'傷害=載具目前血量×{k}|自己也會受到=相同傷害|範圍={r} 公尺|爆炸={wait} 秒後'},
 horse:{p:'普攻加成={dmg%}，{far} 公尺外',s1:'每刺傷害={F}|第三刺加成={more%}|挑起={lift} 秒',s3:'移速={ms%}，{dur} 秒|下一次普攻={dmg%}，暈眩 {stun} 秒，{t} 秒內',s2:'衝撞傷害={F}|終點傷害={F:end,endl,enda}|暈眩={stun} 秒'},
 kangaroo:{p:'普攻加成={dmg%}，每第 {n} 次',s1:'傷害={F}|緩速={slow%}，{t} 秒|再跳一次=踢中英雄後 {again} 秒內',s3:'自身減速={brake%}，{dur} 秒|減傷={dr%}，{dur} 秒|下一次普攻={dmg%}，{t} 秒內',s2:'每拳傷害={F}，共 {n} 拳|上勾拳={F:end,endl,enda}|打上半空={lift} 秒'},
 gorilla:{p:'上勾拳額外傷害={F:ud,ul,ua}|震擊傷害={F}|觸發=被英雄打中，累積 {max} 層|回復=最大生命×{hp%}|範圍={r} 公尺',s1:'每段傷害={F}，共 {n} 段|震上半空={lift} 秒',s3:'降低攻擊力={weak%}|減傷={dr%}|持續={dur} 秒',s2:'落地傷害={F}|每次鼓點={F:tick,tl,ta}，每 0.8 秒|暈眩={stun} 秒|緩速={slow%}|擂台期間=減傷 {guard%}、普攻吸血 {thirst%}、攻擊 +{might}|持續={dur} 秒'},
 crab:{p:'正面減傷={dr%}',s1:'傷害={F}|夾住={grip} 秒',s3:'傷害={F}|護盾=最大生命×{shield%}，{dur} 秒|緩速={slow%}，{t} 秒',s2:'每波傷害={F}，共 {n} 波|擊飛={lift} 秒'},
 zebra:{p:'白擊回復=最大生命×{heal%}|黑擊加成={dmg%}',s1:'每下傷害={F}，共 {n} 下|最後一下=1.4 倍|緩速={slow%}，{t} 秒',s3:'傷害={F}|移速={ms%}|緩速={slow%}|斑紋持續={dur} 秒',s2:'攻速={as%}|減傷={dr%}|殘影傷害=攻擊×{share}|持續={dur} 秒'},
 lobster:{p:'觸發=生命低於 {hp%}|護盾=最大生命×{shield%}|攻速={as%}|持續={dur} 秒|間隔={cd} 秒',s1:'傷害={F}|已損生命加成=最多 {miss%}',s3:'傷害={F}|緩速={slow%}，{t} 秒|下一次普攻={dmg%}，{buff} 秒內',s2:'每 0.5 秒傷害={F}|普攻吸血={ls%}|移速={ms%}|持續={dur} 秒'},
 spider:{p:'每次擊殺=1 張蛛網|最多累積={max} 張|網上的敵人=減速 {slow%}，離開後 {st} 秒',s1:'消耗=1 張蛛網|自動飛躍=蛛網落地後 {wait} 秒|蛛網停留={dur} 秒|冷卻=無',s3:'傷害={F}|落空=冷卻縮短 {miss%}',s2:'傷害={F}，分兩段|束住={stun} 秒|已損生命加成=最多 {miss%}'},
 swallow:{p:'普攻加成={dmg%}|觸發=每移動 {need} 公尺|移速={ms%}，{t} 秒|對空中敵人加成={air%}',s1:'傷害={F}|再次使用=剪中英雄後 {again} 秒內',s3:'傷害={F}|閃避={dur} 秒|緩速={slow%}，{t} 秒',s2:'去程傷害={F}|折返傷害={back%}'},
 moth:{p:'爆燃傷害={F}|觸發=磷粉疊滿 {n} 層，保留 {t} 秒|範圍={r} 公尺|繭化=無敵 {safe} 秒，繭的生命為最大生命×{egg%}|復活=繭撐過 {hatch} 秒，生命為最大生命×{back%}|繭化間隔={rest} 秒',s1:'命中傷害={F}|粉霧每 0.5 秒={F:dd,ddl,dda}|粉霧範圍={cloud} 公尺|持續={dur} 秒',s3:'每 0.5 秒傷害={F}|緩速={slow%}|持續={dur} 秒',s2:'每 0.4 秒傷害={F}|燃盡傷害={F:end,endl,enda}|持續={dur} 秒'},
 jellyfish:{p:'額外目標=最多 {n} 個|額外傷害=普攻×{k}|範圍={r} 公尺',s1:'每 0.5 秒傷害={F}|停留={dur} 秒|場上最多={n} 隻|漂移速度=每秒 {drift} 公尺',s3:'效果=與隨機一隻水母交換位置，那隻水母消失|條件=場上要有自己的水母',s2:'每隻傷害={F}，共 {n} 隻|同一目標後續=50%|緩速={slow%}，{t} 秒'},
 giraffe:{p:'射程=每級 {r} 公尺，最多 {max} 公尺',s1:'傷害={F}|距離加成=最多 {far%}',s3:'傷害={F}|擊退={push} 公尺|緩速={slow%}，{t} 秒',s2:'每發傷害={F}，共 {n} 發|同一目標後續={more%}|對載具=＋30%|滯空={dur} 秒'},
 kingfisher:{p:'普攻加成={dmg%}|觸發=目標生命高於 {hp%}',s1:'傷害={F}|冷卻縮短=每名英雄 {back} 秒',s3:'攻速={as%}，{t} 秒|緩速={slow%}|水紋持續={dur} 秒',s2:'每發傷害={F}，共 {n} 發|移速={ms%}|持續={dur} 秒'},
 bee:{p:'護盾=治療×{k%}，{t} 秒',s1:'治療={F:h,hl,ha}|傷害={F}|緩速={slow%}，{t} 秒',s3:'護盾={F:shield,sl,sa}|每 0.5 秒傷害={F}|持續={dur} 秒',s2:'每 0.5 秒治療={F:h,hl,ha}|減傷={dr%}|每 0.5 秒傷害={F}|緩速={slow%}|持續={dur} 秒'},
 hamster:{p:'治療={F:h,hl,ha}|觸發=隊友生命低於 {hp%}|存放=每 {every} 秒一份，最多 {max} 份|範圍={r} 公尺',s1:'治療={F:h,hl,ha}|移速={ms%}，{t} 秒',s3:'傷害={F}|暈眩={stun} 秒',s2:'治療={F:h,hl,ha}|護盾=目標最大生命×{shield%}|攻速={as%}|持續={dur} 秒'},
 pig:{p:'移速={ms%}|每秒回復=最大生命×{heal%}|修復載具=每秒 {fix%}',s1:'傷害={F}|治療={F:h,hl,ha}',s3:'傷害={F}|吹開={push} 公尺|移速={ms%}，{t} 秒',s2:'每枚傷害={F}，共 {n} 枚|同一目標後續=60%|緩速={slow%}，{t} 秒'},
 cheetah:{p:'觸發=連續移動 {t} 秒|移速={ms%}|下一次普攻={dmg%}',s1:'傷害={F}|緩速={slow%}，{t} 秒',s3:'移速={ms%}，{dur} 秒|衝撞傷害={F}|暈眩={stun} 秒',s2:'每刀傷害={F}，共 {n} 刀|最後一刀={F:end,endl,enda}|減傷=40%'},
 moose:{p:'護盾=最大生命×{shield%}|觸發={every} 秒未受傷害|技能命中=護盾 最大生命×{gain%}，每 {gap} 秒一次|護盾期間=載具傷害減少 {wheel%}|破裂時緩速={slow%}，{t} 秒|範圍={r} 公尺',s1:'傷害={F}|挑上半空={lift} 秒',s3:'傷害={F}|頂開={push} 公尺|緩速={slow%}|積雪持續={dur} 秒',s2:'每 0.5 秒傷害={F}|定身={root} 秒|隊友減傷={dr%}|緩速={slow%}|持續={dur} 秒'},
 snail:{p:'緩速={slow%}|載具緩速={wheel%}|黏液持續={dur} 秒',s1:'傷害={F}|暈眩={stun} 秒',s3:'減傷={dr%}，{dur} 秒|回復=最大生命×{heal%}|傷害={F}|緩速={slow%}，{t} 秒',s2:'每 0.5 秒治療={F:h,hl,ha}|減傷={dr%}|緩速={slow%}|爆開傷害={F}|推開={push} 公尺|持續={dur} 秒'},
 bull:{p:'攻速=每層 {as%}|吸血=每層 {ls%}|層數=生命每失去 10% 一層，最多 {max} 層',s1:'每次傷害={F}，共 {n} 次|回復=每名英雄 最大生命×{heal%}',s3:'傷害={F}|暈眩={stun} 秒',s2:'傷害={F}|已損生命加成=最多 {miss%}|緩速={slow%}，{t} 秒|擊倒英雄=回復最大生命×{heal%}'},
 hyena:{p:'攻擊力=每名隊友 {atk%}，最多 {max} 名|範圍={r} 公尺',s1:'傷害={F}|彈跳={n} 次，每次 {k%}',s3:'撲咬傷害={F}|每秒流血={F:dd,ddl,dda}，{dur} 秒|降低回復={wound%}',s2:'攻速={as%}|移速={ms%}|吸血={ls%}|持續={dur} 秒，擊倒英雄延長 {more} 秒'},
 octopus:{p:'追加={hits} 刀，每刀 攻擊×{k}|觸發=每第 {n} 次普攻',s1:'傷害={F}|失明={blind} 秒|緩速={slow%}',s3:'隱身={dur} 秒|移速={ms%}|下一次普攻={dmg%}，現身後 2 秒內',s2:'每斬傷害={F}，共 {n} 斬|減傷={dr%}|緩速={slow%}'},
 lynx:{p:'草叢內移速={ms%}|首擊加成={dmg%}，{t} 秒內|定身={root} 秒|間隔={every} 秒',s1:'傷害={F}|緩速={slow%}，{t} 秒',s3:'每爪傷害={F}，共 {n} 爪|對被緩速或定身的敵人={more%}',s2:'每次傷害={F}|獵印加傷={mark%}|再次使用={again} 秒內'},
 salamander:{p:'每秒燃燒={F}|持續={t} 秒',s1:'傷害={F}|岩漿每 0.5 秒={F:dd,ddl,dda}|岩漿持續={dur} 秒',s3:'每 0.5 秒傷害={F}|緩速={slow%}|持續={dur} 秒',s2:'每次噴發={F}，共 {n} 次|最後一次=2 倍|震上半空={lift} 秒'},
 seahorse:{p:'每秒傷害={F}|射程={reach} 公尺|持續={dur} 秒',s1:'傷害={F}|緩速={slow%}，{t} 秒',s3:'傷害={F}|定身={root} 秒',s2:'護盾={F:shield,sl,sa}|每發傷害={F}，每 0.5 秒最多 {n} 個目標|持續={dur} 秒'},
 lemur:{p:'攻速=每拍 {as%}，最多 {max} 拍|滿拍追加=攻擊×{k}|保留={t} 秒',s1:'去程傷害={F}|回程傷害={back%}',s3:'移速={ms%}，{t} 秒',s2:'熱舞={dur} 秒，自己也不能操作'},
 seal:{p:'冰鏢加成={dmg%}|觸發=每第 {n} 次普攻|緩速={slow%}，{t} 秒',s1:'傷害={F}|拉近={pull} 公尺',s3:'冰鏢傷害={F}|緩速={slow%}|冰面持續={dur} 秒',s2:'船身血量={hull}|漁獲={haul%}|專屬=不需要駕照'},
 swan:{p:'移速={ms%}，{t} 秒',s1:'治療={F:h,hl,ha}|拉近=最多 {pull} 公尺',s3:'護盾={F:shield,sl,sa}|化為生命=剩餘護盾×{back%}|持續={dur} 秒',s2:'每 0.5 秒治療={F:h,hl,ha}|移速={ms%}|每 0.5 秒傷害={F}|緩速={slow%}|持續={dur} 秒'},
 hen:{p:'減傷={dr%}|觸發=隊友生命低於 {hp%}|範圍={r} 公尺',s1:'傷害={F}|失明={blind} 秒|緩速={slow%}，{t} 秒',s3:'治療={F:h,hl,ha}|傷害={F}|推開={push} 公尺',s2:'護盾={F:shield,sl,sa}|孵化治療={F:h,hl,ha}|觸發=生命低於 {hp%}|未觸發=回復一半|持續={dur} 秒'},
 parrot:{p:'普攻加成={dmg%}，{t} 秒內|修復載具=每次施放 {fix%}',s1:'傷害={F}|身後散射={k%}|緩速={slow%}，{t} 秒',s3:'傷害={F}|護盾=最大生命×{shield%}，{dur} 秒',s2:'傷害={F}|往前推={push} 公尺|暈眩={stun} 秒|隊友移速={ms%}，{t} 秒'},
 armadillo:{p:'徒步減傷={dr%}|載具損毀=護盾 最大生命×{shield%}|移速={ms%}，{t} 秒',s1:'傷害={F}|撞開={push} 公尺|緩速={slow%}，{t} 秒',s3:'治療={F:h,hl,ha}|修復載具={fix%}|減傷={dr%}，{dur} 秒',s2:'每次碾壓={F}|移速={ms%}|減傷={dr%}|彈起={lift} 秒|持續={dur} 秒'},
 whale:{p:'減傷=每層 {dr%}，最多 {max} 層|間隔={every} 秒一層|消退={t} 秒未受傷害',s1:'傷害={F}|頂上半空={lift} 秒',s3:'治療={F:h,hl,ha}|敵人攻擊力降低={weak%}|緩速={slow%}|持續={t} 秒',s2:'傷害={F}|震下載具={bar} 秒內不能搭乘|中心暈眩={stun} 秒|外圍緩速={slow%}，{t} 秒'},
 camel:{p:'每份回復=最大生命×{heal%}|儲存=每 {every} 秒一份，最多 {max} 份|觸發=生命低於 {hp%}',s1:'傷害={F}|震退={push} 公尺|緩速={slow%}，{t} 秒',s3:'移速={ms%}|隊友移速={ally%}|緩速={slow%}|持續={dur} 秒',s2:'每 0.5 秒治療={F:h,hl,ha}|每 0.5 秒傷害={F}|失明={blind} 秒|緩速={slow%}|持續={dur} 秒'},
 komodo:{p:'技能加成={dmg%}|熱度=每次普攻一層，滿 {max} 層觸發|消退={t} 秒未出手',s1:'每次傷害={F}，共 {n} 次',s3:'傷害={F}|推開={push} 公尺|緩速={slow%}，{t} 秒',s2:'每 0.5 秒傷害={F}|攻速={as%}|吸血={ls%}|持續={dur} 秒'},
 baboon:{p:'紅臉=攻擊力 {atk%}|黑臉=減傷 {dr%}|白臉=移速 {ms%}',s1:'每棍傷害={F}，共 {n} 棍|震退={push} 公尺|緩速={slow%}，{t} 秒',s3:'傷害={F}|護盾=最大生命×{shield%}，{dur} 秒',s2:'傷害={F}|暈眩={stun} 秒|三張臉同時生效={dur} 秒'},
 scorpion:{p:'每層每秒傷害={F}|層數=最多 {max} 層|持續={t} 秒',s1:'傷害={F}|毒={n} 層|緩速={slow%}，{t} 秒|中毒的載具=敵方搭乘時每秒失去最大生命×{sap%}',s3:'傷害={F}|攻速={as%}，{dur} 秒',s2:'傷害={F}|每層毒加成={per%}|擊倒英雄=冷卻縮短 {back%}'},
 civet:{p:'普攻加成={dmg%}|移速={ms%}，1.5 秒|香痕持續={t} 秒',s1:'傷害={F}|飛刃={n} 把，每個敵人最多命中一次',s3:'緩速={slow%}|失明={blind} 秒|迷香持續={dur} 秒',s2:'每次傷害={F}|再次使用={again} 秒內'},
 firefly:{p:'每隻傷害={F}|數量=最多 {max} 隻，每 {every} 秒一隻',s1:'傷害={F}|每 0.5 秒傷害={F:dd,ddl,dda}|緩速={slow%}|持續={dur} 秒',s3:'傷害={F}|失明={blind} 秒',s2:'每盞傷害={F}，共 {n} 盞|落地範圍={blast} 公尺|持續={dur} 秒'},
 alpaca:{p:'護盾={F:shield,sl,sa}|持續={t} 秒|間隔={every} 秒',s1:'傷害={F}|星線傷害={k%}|緩速={slow%}，{t} 秒',s3:'護盾={F:shield,sl,sa}|移速={ms%}|持續={dur} 秒',s2:'傷害={F}|定身={root} 秒|趕下載具={bar} 秒內不能上車|每 0.5 秒傷害={F:dd,ddl,dda}|持續={dur} 秒'},
 pelican:{p:'追加傷害=攻擊×{k}|觸發=每第 {n} 次普攻|範圍={r} 公尺',s1:'第一條傷害={F}|後續每條={more%}|數量={n} 條',s3:'每桶傷害={F}，共 {n} 桶|緩速={slow%}，{t} 秒',s2:'每桶傷害={F}，共 {n} 桶|重複命中={more%}|緩速={slow%}，{t} 秒'},
 antelope:{p:'追加箭=攻擊×{k}|觸發=每移動 {step} 公尺',s1:'每支傷害={F}，共 2 支',s3:'攻速={as%}，{dur} 秒|下一次普攻=多射一支箭，2 秒內',s2:'每波傷害={F}，共 {n} 波|緩速={slow%}，{t} 秒'},
 dolphin:{p:'現形={t} 秒|間隔={every} 秒|範圍={r} 公尺|移速={ms%}',s1:'治療={F:h,hl,ha}|傷害={F}|緩速={slow%}，{t} 秒',s3:'護盾={F:shield,sl,sa}|移速={ms%}|持續={dur} 秒',s2:'每道治療={F:h,hl,ha}|每道傷害={F}，共 {n} 道|緩速={slow%}|托上半空={lift} 秒'},
 donkey:{p:'蘋果=回復 {h} ＋ {hl}×等級|草鞋=移速 {ms%}，{t} 秒|鍋蓋=護盾 {shield} ＋ {sl}×等級|保留={dur} 秒',s1:'治療={F:h,hl,ha}|傷害={F}|降低回復={wound%}',s3:'傷害={F}|彈開={push} 公尺|緩速={slow%}|持續={dur} 秒',s2:'護盾={F:shield,sl,sa}|攻速={as%}|移速={ms%}|隊友冷卻縮短={cut} 秒|持續={dur} 秒'},
 platypus:{p:'載具上技能加成={dmg%}|每秒修復載具={fix%}|徒步攻速={as%}',s1:'傷害={F}|黏住={root} 秒|緩速={slow%}，{dur} 秒',s3:'傷害={F}|推開={push} 公尺',s2:'每次鋸傷={F}|爆炸傷害={F:boom,bl,ba}|暈眩={stun} 秒|緩速={slow%}'},
 duck:{p:'緩速上限={cap%}|載具上減傷={dr%}',s1:'傷害={F}|推開={push} 公尺|緩速={slow%}，{t} 秒',s3:'傷害={F}|緩速={slow%}，{t} 秒|拉近=最多 {pull} 公尺',s2:'傷害={F}（每隻鴨子每 {every} 秒啄一次）|橡皮鴨={n} 隻，每隻 {raft} 血量|持續={dur} 秒'}};
/** What the skills of a hero grow with, in words: 魔能 for magic attacks, 攻擊 for everybody else. */
export const powerName=h=>MAGIC[h].has('a')?'魔能':'攻擊';
const num=x=>String(Math.round(x*100)/100),pct=x=>num(x*100)+'%';
/** [[label, text], …] for a hero's skill. `I` is its table entry; pass an evolved or improved one to see those numbers. */
export function facts(hero,k,I=HEROES[hero][k]){const v=I.v||{},of=x=>v[x]??I[x];
  const fill=t=>t.replace(/\{(F|\w+)(%?)(?::([\w,]+))?\}/g,(_,x,p,keys)=>{
    if(x!=='F')return p?pct(of(x)):num(of(x));const [d,l,a]=(keys||'d,l,a').split(','),s=num(v[d])+(v[l]?`＋等級×${num(v[l])}`:'')+(a&&v[a]?`＋${powerName(hero)}×${num(v[a])}`:'');return s});
  const rows=(T[hero]?.[k]||'').split('|').filter(Boolean).map(row=>{const i=row.indexOf('=');return[fill(row.slice(0,i)),fill(row.slice(i+1))]}),kind=damageKind(hero,k);if(HEROES[hero].mp&&MANA.cost[k]){const [a,l]=I.mp||MANA.cost[k];rows.push(['消耗魔力',`${num(a-l)}＋等級×${num(l)}`])}return kind?[['傷害類型',kind],...rows]:rows}
/** What a hero with this level and attack (or 魔能) gets out of a formula row, for the pages that know both; the text is returned unchanged when it has no level part. */
export const worth=(text,lvl,atk)=>text.replace(/([\d.]+)＋等級×([\d.]+)(?:＋(?:攻擊|魔能)×([\d.]+))?/g,(_,d,l,a)=>String(Math.round(+d+l*lvl+(a||0)*atk)));
export const factsHtml=(hero,k,I)=>`<dl class="fx">${facts(hero,k,I).map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;

// Formula coefficients used by the balance workspace, from the actual skill description templates.
export function formulaRows(hero,key){
 return (T[hero]?.[key]||'').split('|').flatMap(row=>{
  const label=row.split('=')[0];
  return [...row.matchAll(/\{F(?::([\w,]+))?\}/g)].map((m,i)=>({label:label+(i?' '+(i+1):''),keys:(m[1]||'d,l,a').split(',').map(k=>'v.'+k)}));
 });
}

// Balance editor: expose the same description templates and the units of their placeholders.
export function balanceTemplate(hero,key){return T[hero]?.[key]||''}
