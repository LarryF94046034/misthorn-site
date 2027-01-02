// Which nicknames may be shown to other people. The lists travel to the lobby through tools/export_data.mjs (godot/data/names.json), where core/names.gd applies the same rules.
// A list never catches everything, so players can also report and block somebody (ui/pages/rank.gd).
export const NAMES={
  /** Refused wherever they appear in a name. */
  bad:['幹你','幹您','干你娘','操你','肏','雞掰','機掰','鸡掰','雞巴','鸡巴','懶叫','靠北','靠杯','婊子','賤人','贱人','賤貨','妓女','王八蛋','去死','傻逼','傻b','煞筆','智障','腦殘','脑残','低能兒','強姦','强奸','強暴','輪姦','性交','做愛','做爱','裸聊','援交','約炮','约炮','嫖','淫','肛交','口交','陰莖','阴茎','陰道','阴道','屌你','支那','納粹','纳粹','希特勒','恐怖分子','自殺','自杀','毒品','海洛因','賭博','赌博','代儲','代练','代練','外掛','外挂',
    'fuck','fuk','shit','bitch','cunt','nigger','nigga','faggot','whore','slut','pussy','penis','vagina','porn','hentai','hitler','nazi','asshole','motherf','rapist','retard',
    // Japanese and Korean. Left out because they also occur inside harmless words: チンコ (パチンコ), マンコ (ロマンコメディ), ガイジ (ガイジン), 시발 (다시 발전)
    '死ね','殺すぞ','くたばれ','ちんこ','ちんぽ','チンポ','まんこ','オマンコ','きちがい','キチガイ','チョン公','チャンコロ','レイプ','セックス','売春',
    '씨발','씨팔','시발놈','시발년','병신','개새끼','지랄','좆','창녀','강간','섹스','쪽바리','짱깨','니애미','느금마','엠창','자살',
    // Thai
    'ควย','เย็ด','เหี้ย','ไอ้สัส','อีสัส','ไอ้สัตว์','อีสัตว์','หน้าหี','อีดอกทอง','อีกะหรี่','ลูกกะหรี่','กระหรี่','เงี่ยน','กระเด้า','แม่มึง','พ่อมึง','ส้นตีน','ไปตายซะ','ฆ่าตัวตาย','ข่มขืน','โสเภณี','ปัญญาอ่อน','ไอ้มืด','ลาวโง่','ไอ้ลาว','ฮิตเลอร์','นาซี','ล้มเจ้า','ในหลวง','พระเจ้าอยู่หัว','ยาบ้า','เฮโรอีน','การพนัน','แทงบอล','บาคาร่า','รับปั๊มแรงค์','รับปั๊มแรงก์','ขายไอดี','โปรแกรมโกง',
    // Vietnamese
    'địtmẹ','địtmá','địtcon','địtbố','địtnhau','đụmá','đụmẹ','đụmày','đéo','cặc','buồi','chịch','đĩđiếm','gáiđiếm','gáigọi','mạidâm','hiếpdâm','cưỡnghiếp','ấudâm','thủdâm','dâmdục','dâmđãng','loạnluân','dươngvật','âmđạo','vãilol','vãicứt','ăncứt','mẹmày','mẹkiếp','chóđẻ','đồchó','thằngchó','ócchó','súcvật','khốnnạn','mấtdạy','vôhọc','ngungốc','ngunhư','thằngngu','conngu','thiểunăng','bêđê','tàukhựa','mọirợ','parkỳ','namcầy','baquexỏlá','phảnđộng','khủngbố','tựtử','tựsát','đichếtđi','matúy','cờbạc','lôđề','tàixỉu','nổhũ','hackgame','càythuê','bánacc','ditme','ditconme','dumemay','deome','concac','concak','vailon','cailon','matlon','occho','ngunhucho',
    // Indonesian
    'kontol','kntl','ngentot','ngentod','jembut','bangsat','bajingan','pelacur','lonte','jancok','jancuk','pukimak','kimak','keparat','goblok','tolol','bokep','ngewe','colmek','jablay','perkosa','bunuhdiri','narkoba','teroris','judionline','judislot','slotgacor','situsjudi','bandartogel','anjinglo','anjinglu','babilu','dasaranjing','dasarbabi','kafirlo',
    // Filipino
    'tangina','tanginamo','putragis','tarantado','tarantada','punyeta','pakshet','pakyu','kantot','kantut','hindot','pekpek','betlog','jakol','malibog','iyutan','gagoka','bobongka','tangaka','hayopka','anakngputa','mamatayka','patayinkita','tokhang','tsekwa','ukininam','okininam','ukinnam'],
  /** Refused only as the whole name: these letters also occur inside harmless words. */
  whole:['ass','cock','dick','cum','tits','sex','rape','kys','fag','gm','sb','cnm','nmsl','tmd','시발','ㅅㅂ','ㅂㅅ',
    // Thai
    'หี','สัส','สัด','แม่ง','พ่อง','อีดอก','แตด','หำ','จู๋','จิ๋ม','ตูด','กะหรี่','ขายตัว','ชักว่าว','ช่วยตัวเอง','ไปตาย','ไอ้โง่','ตอแหล','เจ๊ก','มึง',
    // Vietnamese
    'nứng','địt','đụ','lồn','cáilồn','mặtlồn','vãilồn','đĩ','đỹ','điếm','dâm','ngu','đồngu','cứt','phịch','khựa','bóngchó','bắckỳ','backy','bòđỏ','3que','đm','đmm','đcm','đcmm','đkm','đkmm','dmm','dcm','dcmm','dkm','dkmm','vcl','vkl','vl','vloz','loz','lồz','clgt','clm','cmm','cmnr','cak','bede',
    // Indonesian
    'memek','mmk','entot','anjg','anjeng','njing','asu','taik','puki','pepek','peler','itil','titit','tetek','toket','coli','sange','perek','bego','idiot','kampret','banci','bencong','judol','togel',
    // Filipino
    'puta','putamo','inamo','kingina','gago','gagong','tanga','bobo','bobomo','ulol','ulul','inutil','engot','bwisit','puke','tite','etits','burat','bayag','tamod','libog','salsal','chupa','tsupa','jabol','iyot','pokpok','kupal','kupalka','bilat','yawa'],
  /** Refused as the whole name, but never hidden in a chat, where they are everyday words: animals, a greeting with God in it, "to die" in a match. */
  alone:[
    // Vietnamese
    'làmtình','cáđộ','cave','chết','giết','cac','lon','dit','deo','dume','duma',
    // Indonesian
    'anjing','babi','monyet','beruk','celeng','kafir','pki','judi','allah','tuhan','anu',
    // Filipino
    'leche','lintik','hayop','supot','negro','bumbay','buang','boang'],
  /** Nobody may pose as staff. */
  staff:['官方','客服','管理員','管理员','系統','系统','營運','admin','moderator','official','misthorn','playfab','運営','公式','운영자','운영진','관리자','공식','고객센터','แอดมิน','ทีมงาน','ผู้ดูแลระบบ','ฝ่ายช่วยเหลือ','เจ้าหน้าที่','quảntrị','quản trị'],
  /** Ways to get in touch: a nickname must not lead strangers elsewhere. */
  contact:['http','www','.com','.net','.org','.tw','.cc','.io','t.me','discord','telegram','加賴','加赖','加line','lineid','微信','wechat','カカオトーク','카톡','카카오톡'],
  /** Digits and signs that stand in for letters. */
  leet:{'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','@':'a','$':'s','!':'i'},
  digits:7};
/** Full-width letters become ordinary ones, everything lower case. */
const plain=n=>[...String(n??'')].map(c=>{const k=c.codePointAt(0);return k>=0xff01&&k<=0xff5e?String.fromCodePoint(k-0xfee0):c}).join('').toLowerCase();
/** Without spaces, signs and invisible characters, which are used to split up a word. */
const bare=s=>[...s].filter(c=>{const k=c.codePointAt(0);return k<128?/[a-z0-9]/.test(c):!(k<0xc0||k>=0x300&&k<0x370||k>=0x2000&&k<0x2070||k>=0x3000&&k<0x3040||k>=0xfe00&&k<0xfe10||k===0xfeff)}).join('');
const squeeze=s=>s.replace(/([a-z])\1{2,}/g,'$1');
/** '' when the name is fine, otherwise the reason: empty, bad, staff or contact. */
export function nameProblem(n){const p=plain(n),b=bare(p);if(!b)return'empty';
  if((b.match(/[0-9]+/g)||[]).some(d=>d.length>=NAMES.digits)||NAMES.contact.some(w=>p.includes(w)||b.includes(w)))return'contact';
  const l=bare([...p].map(c=>NAMES.leet[c]??c).join('')),all=[b,l,squeeze(b),squeeze(l)];
  if(all.some(s=>NAMES.whole.includes(s)||NAMES.alone.includes(s)||NAMES.bad.some(w=>s.includes(w))))return'bad';
  return all.some(s=>NAMES.staff.some(w=>s.includes(w)))?'staff':''}
/** The name to show for somebody else. */
export const safeName=n=>nameProblem(n)?'玩家':n;
