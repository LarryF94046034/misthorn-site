// Which few seconds of a match are worth seeing again. Watches the events of the simulation, step by step, and keeps the best clip so far. No DOM in here (reeltest.mjs).
import { TICK } from './data.js';
import { Bouts } from './lens.js';
const SPAN=10,LEAD=5,TAIL=2.6,LONG=14,CHAIN=25; // seconds: events closer together than SPAN belong together · shown before the first and after the last of them · longest clip, and longest one with three defeats in a row
const ROW=3,CLASS=1e4; // so many defeats in a row come before everything else, more of them before fewer · points between two classes, more than any sum of the numbers below
const TEAM=3; // heroes a side must have before losing all of them is worth a word of its own; in 1V1 every defeat would be one
const OTHERS=.3,LATE=1/60; // share of what the others did meanwhile · points per second of the match, so that of two equal clips the later one wins
/** Points of an event and what it is called. Everything that happens in a clip adds up. Which clip is shown is decided by its class first (see rank): five, four, three defeats in a row, then fights and the beast, and last of all buildings by themselves, which every match has, so that there is always something to show. ace: a whole side of at least TEAM heroes is down. */
const VALUE={
  kill:(e,ace)=>e.own?null:[10*Math.min(5,e.multi)+(ace?25:0)+(e.first?6:0)+(e.streak>=3?Math.min(12,2*e.streak):0),ace&&e.multi<ROW?'團滅對手':['','擊倒對手','雙殺','三連擊破','四連擊破','五連擊破'][Math.min(5,e.multi)]],
  tower:()=>[4,'摧毀防禦塔'],boss:()=>[22,'擊敗苔背古獸'],hornhome:()=>[16,'帶回霧角'],hornsteal:()=>[30,'偷走霧角'],fogbreak:()=>[45,'打破祭壇'],over:()=>[6,'致勝一刻']};
const BUILT=new Set(['tower','over']),row=o=>o.multi>=ROW?Math.min(5,o.multi):0;
/** Class of a clip by what its hero did in it. */
const rank=l=>Math.max(...l.map(row))||(l.some(o=>!BUILT.has(o.t))?1:0);
const near=(S,team,x,z)=>S.heroes.filter(h=>h.team===team&&!h.dead).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0]||null;
export class Moments{
  constructor(){this.list=[];this.best=null;this.beast=null;this.falls=[];this.rows={};this.bouts=new Bouts}
  /** After every step, before the events are cleared. n: number of steps so far. */
  see(S,n){this.bouts.see(S,n);if(n%150===0)this.bouts.trim(this.best,n-Math.round(CHAIN/TICK));for(const e of S.ev){if(e.t==='die'&&e.kind==='mon')this.beast=e;let first=null,ace=false;if(e.t==='kill'){this.falls=this.falls.filter(f=>(n-f.n)*TICK<SPAN);this.falls.push({n,team:S.heroes.find(h=>h.id===e.id).team});first=this.wiped(S,e,n);ace=first!=null;if(e.by!=null){const r=e.multi>1?this.rows[e.by]||[]:[];r.push(n);this.rows[e.by]=r;if(row(e))first=Math.min(first??n,r[0])}}
    const f=VALUE[e.t]?.(e,ace);if(!f)continue;const w=this.whose(S,e);this.list.push({n,t:e.t,multi:e.multi||0,first:first??n,v:f[0],name:f[1],...w});this.weigh(n,this.list.at(-1))}}
  /** The last of a side has fallen. It is only worth its name when at least TEAM of them fall in front of the viewer and not one after the other all over the match. Returns the step of the first of them. */
  wiped(S,e,n){const T=S.heroes.find(h=>h.id===e.id).team,lo=this.best?.from??0,l=this.falls.filter(f=>f.team===T&&f.n>=lo&&(n-f.n)*TICK<SPAN);return e.ace&&l.length>=TEAM?l[0].n:null}
  /** Hero the camera follows, and the place in case there is none. */
  whose(S,e){const hero=id=>S.heroes.find(h=>h.id===id),at=(h,x,z)=>({id:h?.id??null,x,z});
    if(e.t==='kill'){const d=hero(e.id);return at(hero(e.by),d.x,d.z)}
    if(e.t==='tower'){const u=S.units.find(u=>u.id===e.id);return at(hero(e.by)||near(S,1-u.team,u.x,u.z),u.x,u.z)}
    if(e.t==='boss'){const b=this.beast||S.map.cores[0];return at(hero(b.by)||near(S,e.team,b.x,b.z),b.x??0,b.z??0)}
    if(e.t==='fogbreak')return at(hero(e.by),e.x,e.z);
    if(e.t==='over'){const own=S.teams.length>2,[x,z]=own?S.map.altars[e.win]:S.map.cores.find(c=>c[2]!==e.win);return at(near(S,e.win,x,z),x,z)}
    return at(hero(e.id),e.x,e.z)}
  /** The clip that ends with this event, seen from whoever did it. It replaces the best one when it is at least as good. */
  weigh(n,e){this.list=this.list.filter(o=>(n-o.n)*TICK<SPAN);
    // never earlier than the clip it replaces: the ghost may already be waiting there, and it cannot go back. What happened before that cannot be shown and does not count
    const lo=this.best?.from??0,all=this.list.filter(o=>o.n>=lo),own=all.filter(o=>o===e||o.id===e.id&&e.id!=null),sum=l=>l.reduce((s,o)=>s+o.v,0),cls=rank(own),score=cls*CLASS+sum(own)+OTHERS*(sum(all)-sum(own))+n*TICK*LATE;
    if(this.best&&score<this.best.score)return;const top=own.reduce((a,b)=>(row(b)-row(a)||b.v-a.v)>=0?b:a),to=n+Math.round(TAIL/TICK),begin=Math.min(own[0].n,top.first)-Math.round(LEAD/TICK),long=Math.round((cls>=ROW?CHAIN:LONG)/TICK);
    if(cls>=ROW&&top!==e&&to-long>begin)return; // whatever comes after them must not cut off the first of the defeats in a row
    const from=Math.max(0,begin,to-long,lo);this.best={score,from,to,peak:n,at:top.n,name:top.name,id:e.id,x:top.x,z:top.z}}
}
