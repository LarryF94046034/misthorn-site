// When to draw the next picture, and how long one should take. No page and no renderer in here, so that Node can test it (pacetest.mjs).
// It goes by the clock and not by counting refreshes: a picture that took too long has already used up its share, and waiting one more refresh on top of it
// turned 24 pictures a second into 17 on a phone (recording of 2026-12-25).
const EVEN=1.5,SLOWEST=34; // ms
export class Pacer{
  constructor(){this.per=1000/60;this.gaps=[];this.seen=0;this.last=0}
  /** Refreshes per picture. mode: 'eco' about 30 (40 to 45 on fast displays), '60' about 60, 'max' every one. */
  every(mode){const rate=1000/this.per;return mode==='max'?1:mode==='eco'?Math.max(1,Math.round(rate/(rate>75?42:30))):Math.max(1,Math.ceil(rate/66))}
  /** t: time of this refresh in ms. Returns the ms since the last picture when it is time for a new one, otherwise 0. */
  due(t,mode){this.learn(t-this.seen);this.seen=t;const d=t-this.last;if(d<Math.min(this.per*(this.every(mode)-.5),27))return 0;this.last=t;return d}
  /** The refresh interval of the display. Slow and uneven callbacks come from a busy phone and not from a slow display: taking them for one would also stop the resolution from adapting. */
  learn(gap){const g=this.gaps;g.push(gap);if(g.length<50)return;g.sort((a,b)=>a-b);const q=g[12];if(q>3)this.per=q<this.per?q:g[37]-q<EVEN&&q<SLOWEST?Math.min(this.per*1.02,q):this.per;g.length=0}
  /** The page was hidden: what comes next says nothing about the display. */
  pause(){this.gaps.length=0}
  /** ms a picture may take before the resolution is lowered. */
  goal(mode){return Math.max(this.per*this.every(mode),mode==='max'?14:0)}
}
/** Share of the full resolution the 3-D picture is drawn at. A picture a little too late is already felt: it waits for the next refresh, so gaps of 25 and 33 ms take turns. */
export class Res{
  constructor(lo){this.lo=lo;this.k=1;this.good=0;this.wait=3;this.tried=false}
  /** Called every few seconds with the average ms per picture and the ms wanted. True when k has changed. */
  look(ft,goal){
    if(ft>goal*1.15&&ft>18){this.good=0;if(this.k<=this.lo)return false;
      if(this.tried)this.wait=Math.min(this.wait*2,48); // the last step up was too much: try again later each time, or the picture would keep changing its sharpness
      this.k=Math.max(this.lo,+(this.k-(this.tried?.05:.1)).toFixed(2));this.tried=false;return true}
    if(ft>=goal*1.08||this.k>=1||++this.good<=this.wait)return false;
    this.good=0;this.tried=true;this.k=Math.min(1,+(this.k+.05).toFixed(2));return true}
}
