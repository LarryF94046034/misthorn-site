// The languages of the match and of the web version. Texts are written in Traditional Chinese everywhere and are only exchanged when they reach the screen, so the rules stay the same in every language and players of different languages meet.
// One table per language (public/lang/*.json, made by tools/i18n_build.mjs) serves this page and the lobby (godot/core/lang.gd follows the same steps; both are held to i18n/cases.json).
export const LANGS=[['zh-TW','繁體中文'],['zh-CN','简体中文'],['en','English'],['ja','日本語'],['ko','한국어'],['th','ไทย'],['vi','Tiếng Việt'],['id','Bahasa Indonesia'],['fil','Filipino']];
const HAN=/[\u3400-\u9fff]/,NUM=/\d+(?:[.,]\d+)*/g,SEPS=['\n','　','｜','|','；','。','・','：','，','、','／','（','）','「','」','＋','×','=',' · ','  '];
/** The language of a device, for somebody who has not chosen one yet. */
export function guess(l){l=String(l||'').toLowerCase().replace('_','-');if(l.startsWith('zh'))return/cn|sg|hans/.test(l)?'zh-CN':'zh-TW';const a=l.split('-')[0];return{ja:'ja',ko:'ko',th:'th',vi:'vi',id:'id',in:'id',fil:'fil',tl:'fil'}[a]||(l?'en':'zh-TW')} // old Android calls Indonesian "in", and Filipino "tl"
/** Turns a table into the function that translates one text. `lost` hears about texts without a translation. */
export function translator(D,lost){
 if(!D)return s=>s;
 if(D.chars){const words=new Map(Object.entries(D.words)),re=new RegExp(Object.keys(D.words).sort((a,b)=>b.length-a.length).join('|'),'g'),from=[...D.chars[0]],to=[...D.chars[1]],m=new Map(from.map((c,i)=>[c,to[i]]));
  return s=>HAN.test(s)?s.replace(re,w=>words.get(w)).replace(/[\u3400-\u9fff]/g,c=>m.get(c)||c):s}
 const T=D.text,memo=new Map();
 // sentences with a gap, the ones with the most words of their own first
 const gaps=Object.keys(T).filter(k=>k.includes('{}')&&HAN.test(k)).map(k=>({k,p:k.split('{}')})).map(o=>({...o,n:o.p.join('').length})).sort((a,b)=>b.n-a.n||(a.k<b.k?-1:1));
 const ones=D.ones&&new RegExp('(?<![\\d.,])1\\b(\\}?) ('+Object.keys(D.ones).join('|')+')\\b','g'); // "1 matches"
 const fill=(t,a)=>{let i=0;t=t.replace(/\{(\d*)\}/g,(_,n)=>a[n?n-1:i++]??'');return ones?t.replace(ones,(_,q,w)=>'1'+q+' '+D.ones[w]):t};
 const exact=s=>{if(Object.hasOwn(T,s))return T[s];const a=[],k=s.replace(NUM,x=>(a.push(x),'{}'));return a.length&&Object.hasOwn(T,k)?fill(T[k],a):null};
 const holes=(s,p)=>{const a=[],z=p.length-1;if(!s.startsWith(p[0])||!s.endsWith(p[z])||s.length<p[0].length+p[z].length)return null;let i=p[0].length;const end=s.length-p[z].length;for(let j=1;j<=z;j++){const q=j===z?end:s.indexOf(p[j],i+1);if(q<=i||q>end)return null;a.push(s.slice(i,q));i=q+p[j].length}return a};
 // [text, whether all of it was known]
 const go=(s,deep)=>{if(!HAN.test(s))return[s,true];const h=memo.get(s);if(h)return h;let r=null;const l=s.match(/^\s*/)[0],e=s.slice(l.length).match(/\s*$/)[0],b=s.slice(l.length,s.length-e.length),x=exact(b);
  if(x!=null)r=[l+x+e,true];
  else if(b.length>1&&b[0]==='・'){const c=go(b.slice(1),deep);r=[l+'・'+c[0]+e,c[1]]} // a bullet, not a separator
  if(!r&&deep<5){let half=null;for(const g of gaps){if(g.n>=b.length)continue;const a=holes(b,g.p);if(!a)continue;const c=a.map(v=>go(v,deep+1)),t=l+fill(T[g.k],c.map(v=>v[0]))+e;if(c.every(v=>v[1])){r=[t,true];break}if(!half&&g.n>1)half=[t,false]}
   if(!r)for(const q of SEPS){if(!b.includes(q))continue;const c=b.split(q).map(v=>go(v,deep+1));if(c.every(v=>v[1])||(!half&&c.some((v,i)=>v[1]&&HAN.test(b.split(q)[i])))){const t=[l+c.map(v=>v[0]).join(D.marks[q]??q)+e,c.every(v=>v[1])];if(t[1]){r=t;break}half??=t}}
   if(!r){const q=b.match(/^(.+) ([\d.,]+%?)$/),c=q&&go(q[1],deep+1);if(c?.[1])r=[l+c[0]+' '+q[2]+e,true]} // a name and its number, such as a vehicle and its life
   r??=half}
  r??=[s,false];if(memo.size>6000)memo.clear();memo.set(s,r);return r};
 return s=>{if(typeof s!=='string')return s;const r=go(s,0);if(!r[1])lost?.(s);return r[0]}}
let now='zh-TW',say=s=>s;const missing=new Set();
export const lang=()=>now;
/** Translates a text for the places that are not part of the page, like the names drawn over the heroes. */
export const L=s=>say(s);
/** Texts nobody has translated yet, for tools/i18n_check.cjs. */
export const lost=()=>[...missing];
export async function use(id,base=new URL('../lang/',import.meta.url)){now=LANGS.some(l=>l[0]===id)?id:'zh-TW';missing.clear();let D=null;if(now!=='zh-TW')try{const r=await fetch(new URL(now+'.json',base));if(r.ok)D=await r.json()}catch{}
 if(!D)now='zh-TW';say=translator(D,s=>missing.size<4000&&missing.add(s));if(typeof document!=='undefined'){document.documentElement.lang={'zh-TW':'zh-Hant','zh-CN':'zh-Hans'}[now]||now;document.title=L(document.title)}return now}
const ATTR=['title','aria-label','placeholder','alt'],own=e=>e?.closest?.('[translate=no],script,style');
// Every text of the page passes here before it is painted. What a player has written (names, messages) sits in elements marked translate="no".
export function watch(root=document.body){if(now==='zh-TW')return;
 const done=new WeakMap(),text=n=>{if(HAN.test(n.data)&&done.get(n)!==n.data&&!own(n.parentElement)){const t=L(n.data);done.set(n,t);if(t!==n.data)n.data=t}},attr=(e,a)=>{const v=e.getAttribute(a);if(v&&HAN.test(v)&&done.get(e)?.[a]!==v&&!own(e)){const t=L(v);done.set(e,{...done.get(e),[a]:t});if(t!==v)e.setAttribute(a,t)}};
 const all=n=>{if(n.nodeType===3)return text(n);if(n.nodeType!==1||own(n))return;for(const a of ATTR)attr(n,a);for(const c of n.childNodes)all(c)};
 // its own writing must not come back to it: Japanese has Chinese letters too and would be translated twice
 all(root);const o=new MutationObserver(l=>{for(const m of l)if(m.type==='childList')m.addedNodes.forEach(all);else if(m.type==='characterData')text(m.target);else attr(m.target,m.attributeName);o.takeRecords()});o.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR})}
