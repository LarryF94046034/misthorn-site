// Lists move by swiping anywhere on them; there are no scroll bars. Touch is done by the browser (touch-action in ui.css), this adds the same for the mouse.
const SLOP=7,LISTS='.grid,.tree,.det,.lbm,.card,#roster,.skd';let s=null,run=0;
/** True while a list follows the mouse, so that the pages of the shop do not turn at the same time. */
export const swiping=()=>!!s?.moved;
/** at(e): place of the pointer on the page, which may be turned by 90 degrees. */
export function swipeInit(at){
 addEventListener('pointerdown',e=>{cancelAnimationFrame(run);s=null;if(e.pointerType!=='mouse'||e.button||e.target.closest?.('input'))return;const P=e.target.closest?.(LISTS);if(!P||P.scrollHeight<=P.clientHeight+1||getComputedStyle(P).overflowY!=='auto')return;const [x,y]=at(e);s={P,x,y,top:P.scrollTop,ly:y,t:e.timeStamp,v:0,moved:false}},true);
 addEventListener('pointermove',e=>{if(!s)return;const [x,y]=at(e),dx=Math.abs(x-s.x),dy=Math.abs(y-s.y);if(!s.moved){if(dx>=SLOP&&dx>dy){s=null;return}if(dy<SLOP)return;s.moved=true}const dt=Math.max(1,e.timeStamp-s.t);s.v=s.v*.6+(y-s.ly)/dt*.4;s.ly=y;s.t=e.timeStamp;s.P.scrollTop=s.top-(y-s.y)},true);
 const up=e=>{const q=s;s=null;if(!q?.moved)return;const no=c=>{c.stopPropagation();c.preventDefault()};addEventListener('click',no,{capture:true,once:true});setTimeout(()=>removeEventListener('click',no,true),0); // the end of a swipe is not a click
  let v=e.timeStamp-q.t>90?0:Math.max(-2.4,Math.min(2.4,-q.v)),t=performance.now(),top=q.P.scrollTop;const f=n=>{const dt=Math.min(40,n-t);t=n;top+=v*dt;v*=Math.exp(-dt/260);q.P.scrollTop=top;if(Math.abs(v)>.02)run=requestAnimationFrame(f)};run=requestAnimationFrame(f)};
 addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);addEventListener('dragstart',e=>{if(e.target.closest?.(LISTS))e.preventDefault()})}
