// The replay of the best moment, from the first step of a match until it has been watched: tape.js writes the match down, moments.js picks the clip, and a ghost waits at its beginning.
// Computing a whole match again takes many seconds on a phone. So the ghost sets out as soon as the buildings say that the end is near (verge.js), in the time that is left over, and at the end most of the way is behind it. No DOM in here.
import { Tape, Ghost } from './tape.js';
import { Moments } from './moments.js';
import { verge } from './verge.js';
const LOOK=30,PACE=[0,3,6,9],AFTER=12; // steps between two looks at the buildings · ms of computing per picture for each stage of verge.js, and once the match is over
export class Reel{
  constructor(map,walk,spec){Object.assign(this,{map,walk,tape:new Tape(spec),best:new Moments,ghost:null,stage:0,broken:false,over:false,seen:false,want:false})}
  do(S,...a){return this.tape.do(S,...a)}
  /** After every step of the match, before its events are cleared. */
  watch(S){this.tape.step(S);if(this.over||this.broken)return;try{this.best.see(S,this.tape.n);if(S.over||this.tape.n%LOOK===0)this.stage=Math.max(this.stage,verge(S))}catch(e){console.warn('replay',e);this.broken=true}this.over=!!S.over}
  get clip(){return this.best.best}
  /** Whom the hero of the clip is fighting around step n, see lens.js. */
  fights(n){return this.best.bouts.around(this.clip.id,n)}
  get ready(){return this.over&&!this.broken&&!!this.clip&&!!this.ghost&&this.ghost.n>=this.clip.from}
  get done(){return!this.clip?0:this.clip.from?Math.min(1,(this.ghost?.n||0)/this.clip.from):+!!this.ghost}
  /** ms the preparation may take per picture now. The stage never falls: what has been begun is finished, even when a stolen horn makes the end distant again. */
  get pace(){return this.over?AFTER:PACE[this.stage]}
  /** Brings the ghost closer to the clip for about ms, at least one step. A replay must never be able to spoil the match itself, hence the catch. */
  work(ms){if(this.broken||!this.clip)return;const end=performance.now()+ms;try{const g=this.ghost||=new Ghost(this.map,this.walk,this.tape);while(g.n<this.clip.from&&g.step()){g.S.ev.length=0;if(performance.now()>=end)break}this.broken=g.broken}catch(e){console.warn('replay',e);this.broken=true}}
  /** The ghost has run through the clip and cannot go back; watching again means computing again. */
  spent(){this.broken||=!!this.ghost?.broken;this.ghost=null;this.seen=true;this.want=false}
}
