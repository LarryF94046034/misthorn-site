// Which nicknames may be shown to other people. The lists travel to the lobby through tools/export_data.mjs (godot/data/names.json), where core/names.gd applies the same rules.
// A list never catches everything, so players can also report and block somebody (ui/pages/rank.gd).
export const NAMES={
  /** Refused wherever they appear in a name. */
  bad:['幹你','幹您','干你娘','操你','肏','雞掰','機掰','鸡掰','雞巴','鸡巴','懶叫','靠北','靠杯','婊子','賤人','贱人','賤貨','妓女','王八蛋','去死','傻逼','傻b','煞筆','智障','腦殘','脑残','低能兒','強姦','强奸','強暴','輪姦','性交','做愛','做爱','裸聊','援交','約炮','约炮','嫖','淫','肛交','口交','陰莖','阴茎','陰道','阴道','屌你','支那','納粹','纳粹','希特勒','恐怖分子','自殺','自杀','毒品','海洛因','賭博','赌博','代儲','代练','代練','外掛','外挂',
    'fuck','fuk','shit','bitch','cunt','nigger','nigga','faggot','whore','slut','pussy','penis','vagina','porn','hentai','hitler','nazi','asshole','motherf','rapist','retard'],
  /** Refused only as the whole name: these letters also occur inside harmless words. */
  whole:['ass','cock','dick','cum','tits','sex','rape','kys','fag','gm','sb','cnm','nmsl','tmd'],
  /** Nobody may pose as staff. */
  staff:['官方','客服','管理員','管理员','系統','系统','營運','admin','moderator','official','misthorn','playfab'],
  /** Ways to get in touch: a nickname must not lead strangers elsewhere. */
  contact:['http','www','.com','.net','.org','.tw','.cc','.io','t.me','discord','telegram','加賴','加赖','加line','lineid','微信','wechat'],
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
  if(all.some(s=>NAMES.whole.includes(s)||NAMES.bad.some(w=>s.includes(w))))return'bad';
  return all.some(s=>NAMES.staff.some(w=>s.includes(w)))?'staff':''}
/** The name to show for somebody else. */
export const safeName=n=>nameProblem(n)?'玩家':n;
