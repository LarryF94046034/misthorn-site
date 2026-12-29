// What sleeping looks like: which clip, how far the eyes are shut, the letters that rise, and the button. The rules are in nap.js.
import { HEROES, SLOT } from './data.js';
import { canNap } from './nap.js';
const LID={lull:.4,sleep:1,wake:.5};
export const NAPS={lull:'快睡著了',sleep:'熟睡中',wake:'正在起身'};
export const lids=u=>u.nap?LID[u.nap.k]:0;
/** The clip of a hero that stands still. */
export const rest=(u,a)=>u.nap?.k==='sleep'&&a.clips.nap?'nap':'idle';
/** A letter every so often above a sleeper; `put` shows it. */
export function snore(v,dt,put){const n=v.u.nap;if(!n||n.k==='wake')return;if((v.zz=(v.zz||0)+dt)<(n.k==='sleep'?.55:1.1))return;v.zz=0;v.zn=((v.zn||0)+1)%3;put({x:v.x,z:v.z,y:n.k==='sleep'?1.6:2.3,t:0,v:'Zzz'.slice(0,v.zn+1),c:'#cfe6ff',s:.75+.2*v.zn,dx:1+v.zn*.16})}
/** `once` plays a clip a single time. */
export function napEvent(e,a,once){if(!a)return;if(e.k==='sleep')once(a,'doze');else if(e.k==='wake')once(a,'wakeup',1);else if(e.k==='start'){a.busy=0;a.hop={t:0,d:.28,h:.5}}}
/** Icon, word and countdown of the button. */
export function napButton(b,me,t,iimg,set){const show=canNap(me)&&!me.dead&&!me.held&&!me.ride;if(b.hidden!==!show)b.hidden=!show;if(!show)return;const n=me.nap,k=n?.k==='sleep'||n?.k==='wake'?'wake':n?'stop':'sleep';
  if(b._k!==k){b._k=k;b.style.backgroundImage=`url(${iimg(k==='wake'?'treewake':'treenap')})`;b.setAttribute('aria-label',k==='wake'?'甦醒':k==='stop'?'取消睡眠':'睡眠');b.classList.toggle('now',k!=='sleep')}
  const v=HEROES[me.hero].p.v,left=n&&n.end>t?n.end-t:0,c=left?left.toFixed(1):'';if(b.dataset.c!==c)b.dataset.c=c;b.style.setProperty('--p',left?left/(n.k==='lull'?v.lull:v.wake):0);set(b.lastElementChild,k==='wake'?'甦醒':k==='stop'?'取消':'睡眠')}
