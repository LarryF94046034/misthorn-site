// Tutorial of the first match: one short task at a time. A task ends when the player has done it, or after a while on its own, so nobody can get stuck.
import { cap, walkCap, rightWalks } from './keys.js';
// No DOM in here (skilltest-style tests run in Node: guidetest.mjs). main.js draws the card and marks the button named by `el`.
/** s: what the player has done since the match began: {walked, items, dealt, casts}. need: seconds a hint without a task stays. */
export const STEPS=[
  {id:'move',el:'stick',touch:'拖曳畫面左半邊，讓英雄走動',pc:()=>`用 ${walkCap()}${rightWalks()?'點地面':''}，讓英雄走動`,done:s=>s.walked>4},
  {id:'buy',el:'quick',touch:'點左側的推薦裝備，買下第一件裝備',pc:'點左側的推薦裝備，買下第一件裝備',done:s=>s.items>0},
  {id:'attack',el:'k9',touch:'跟著小兵往前走，遇到敵人就按住攻擊鈕',pc:()=>`跟著小兵往前走，遇到敵人就按住左鍵或${cap(' ')}`,done:s=>s.dealt>0,max:75},
  {id:'skill',el:'k0',touch:'點技能鈕自動瞄準，按住拖曳可以自己瞄準',pc:()=>`按${cap('q')}施放技能，按住可以用滑鼠瞄準，按 ${cap('o')} 取消`,done:s=>s.casts>0},
  {id:'tower',el:'mini',touch:'防禦塔很痛：讓小兵走在前面，等塔打小兵時再進攻',pc:'防禦塔很痛：讓小兵走在前面，等塔打小兵時再進攻',need:9},
  {id:'recall',el:'recall',touch:'血量低時按「回城」，回到泉水會補滿',pc:()=>`血量低時按 ${cap('b')} 回城，回到泉水會補滿`,need:8},
  {id:'goal',el:'',touch:'推倒同一路的三座塔，再打破敵方主堡的水晶就獲勝',pc:'推倒同一路的三座塔，再打破敵方主堡的水晶就獲勝',need:8}];
export class Guide{
  /** show(step, index, total) draws a step, show(null) removes it; over(skipped) is called once at the end. */
  constructor({touch,show,over}){this.i=-1;this.t=0;this.ok=0;this.live=true;Object.assign(this,{touch,show,over});this.next()}
  get step(){return this.live?STEPS[this.i]:null}
  text(s=this.step){const t=s?s[this.touch?'touch':'pc']:'';return typeof t==='function'?t():t} // the keys can be changed in the middle of it
  next(){this.t=0;this.ok=0;if(++this.i>=STEPS.length)this.end(false);else this.show(this.step,this.i,STEPS.length)}
  end(skipped){if(!this.live)return;this.live=false;this.show(null);this.over(skipped)}
  tick(dt,s){const c=this.step;if(!c)return;this.t+=dt;
    if(c.done&&!this.ok&&c.done(s))this.ok=this.t;
    if(this.ok?this.t-this.ok>.7&&this.t>1.6:this.t>(c.need||c.max||45))this.next()}} // a moment to read even when the task was done at once
