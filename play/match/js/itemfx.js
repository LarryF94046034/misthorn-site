// What finished items do besides their numbers, where it takes more than a line in sim.js. Every match device runs this, so chance and time only come from the simulation.
// Nothing in here counts as a skill or a basic attack: an effect never sets off another one.
import { BLOW } from './blow.js';
import { hyp } from './kitlib.js';
import { FX } from './items.js';
const BUILT=new Set(['tower','core','turret']),burn={magic:true,fx:'burn'};
const show=(S,u,k,o)=>S.emit('fx',{k,id:u.id,x:u.x,z:u.z,...o});
/** Some seconds of fire. A new hit only makes it last longer, so many small hits burn no faster than one. */
function sear(S,u,t,v){const lit=t.searT>S.t;t.searT=S.t+(FX.scorch.d+.3);if(lit)return;const life=t.lives||0;
  const go=()=>{if(t.dead||(t.lives||0)!==life||!(t.searT>S.t))return;S.hurt(u,t,Math.min(t.maxhp*v,t.kind==='hero'?1e9:FX.scorch.max),burn);S.at(1,go,null)};S.at(1,go,null)}
/** A hero has damaged something: amt is what arrived. */
export function itemHit(S,u,t,amt,o,magic){const X=u.it.fx,hero=t.kind==='hero';if(o.skill&&!BUILT.has(t.kind)){if(X.scorch&&!t.dead&&t.hp>0)sear(S,u,t,X.scorch);
    if(X.siphon)S.heal(u,u,amt*(hero?X.siphon:FX.siphon.other));
    if(X.burst&&hero&&!(u.burstT>S.t)){u.burstT=S.t+FX.burst.cd;const x=t.x,z=t.z;S.at(.12,()=>{show(S,t,'item_burst',{x,z,r:FX.burst.r});for(const e of S.foes(u,x,z,FX.burst.r))S.hurt(u,e,FX.burst.flat+u.ap*X.burst,{magic:true,fx:'moon'})},null)}}
  if(X.zeal&&hero&&!(u.zealT>S.t)){u.zealT=S.t+FX.zeal.every;const n=u.bf.zeal?u.zealN:0;u.zealN=Math.min(FX.zeal.n,n+1);S.buff_(u,'zeal',{atkK:X.zeal*u.zealN},FX.zeal.d);if(n===FX.zeal.n-1)show(S,u,'item_zeal',{d:.8})}
  if(X.shred&&hero&&!magic&&t.hp>0){t.shredN=t.bf.shred?Math.min(FX.shred.n,t.shredN+1):1;S.buff_(t,'shred',{armK:-X.shred*t.shredN},FX.shred.d)}}
/** A basic attack of a hero has connected, not on a building. */
export function itemStrike(S,u,t,crit){const X=u.it.fx;
  if(X.duel&&t.kind==='hero'){u.duelN=u.duelOn===t.id&&u.duelT>S.t?Math.min(FX.duel.n,u.duelN+1):1;u.duelOn=t.id;u.duelT=S.t+FX.duel.d}
  if(X.quake&&(u.quakes=(u.quakes||0)+1)>=FX.quake.every){u.quakes=0;show(S,u,'item_quake',{r:FX.quake.r});for(const e of S.foes(u,u.x,u.z,FX.quake.r))if(!BUILT.has(e.kind))S.hurt(u,e,FX.quake.flat+u.maxhp*X.quake,{magic:false})}
  if(X.flurry&&crit)S.buff_(u,'flurry',{as:X.flurry},FX.flurry.d);
  if(X.volt&&(u.volts=(u.volts||0)+1)>=FX.volt.n){u.volts=0;const l=[t,...S.foes(u,t.x,t.z,FX.volt.r).filter(e=>e!==t).sort((a,b)=>hyp(a.x-t.x,a.z-t.z)-hyp(b.x-t.x,b.z-t.z)).slice(0,FX.volt.most)];let from=u;
    for(const e of l){show(S,e,'jelly_arc',{pts:[[from.x,from.z],[e.x,e.z]]});from=e;S.hurt(u,e,FX.volt.flat+u.atk*X.volt,{magic:true,fx:'spark'})}}}
/** What a blow is worth because of earlier ones or a leap; called once per basic attack, when it lands or leaves the hand. */
export function itemBlow(S,u,t){const X=u.it.fx;let k=1;if(X.duel&&t.kind==='hero'&&u.duelOn===t.id&&u.duelT>S.t)k+=X.duel*u.duelN;if(u.vaultT>S.t){u.vaultT=0;k*=1+(X.vault||0)}return k}
/** The hero moves by an own dash or leap; called every step of it. A vehicle's dash is the vehicle's. */
export function itemLeap(S,u){const X=u.it.fx;if(!X.vault||u.ride||u.vaultCd>S.t)return;u.vaultCd=S.t+FX.vault.cd;u.vaultT=S.t+BLOW;S.shield(u,u.maxhp*FX.vault.shield,FX.vault.d);show(S,u,'item_vault',{d:.6})}
/** Somebody has taken away the hero's freedom to act. */
export function itemHeld(S,u){const X=u.it?.fx;if(!X?.unbow||u.unbowT>S.t)return;u.unbowT=S.t+FX.unbow.cd;S.shield(u,u.maxhp*X.unbow,FX.unbow.d);show(S,u,'item_unbow',{d:.8})}
/** Once a second for every living hero. */
export function itemSecond(S,u){const X=u.it.fx;if(u.dead||u.held)return;
  if(X.blaze){const l=S.foes(u,u.x,u.z,FX.blaze.r).filter(e=>!BUILT.has(e.kind)&&(e.kind!=='mon'||e.tgt));if(l.length){show(S,u,'item_blaze',{r:FX.blaze.r});const D=X.blaze*(FX.blaze.flat+u.maxhp);for(const e of l)S.hurt(u,e,D*(e.kind==='hero'?1:FX.blaze.beast),{...burn,near:true})}}
  if(X.brawl){const n=Math.min(FX.brawl.n,S.foes(u,u.x,u.z,FX.brawl.r).filter(e=>e.kind==='hero'&&S.visible(e,u.team)).length);if(n)S.heal(u,u,u.maxhp*X.brawl*n)}
  if(X.numb)for(const e of S.foes(u,u.x,u.z,FX.numb.r))if(e.kind==='hero')S.buff_(e,'numb',{as:-X.numb},1.5);
  if(X.bulwark&&S.foes(u,u.x,u.z,FX.bulwark.r).filter(e=>e.kind==='hero').length>=FX.bulwark.n)S.buff_(u,'bulwark',{armK:X.bulwark,mrK:X.bulwark},1.5);
  if(X.lull&&S.t-u.lastHit>FX.lull.calm&&u.shield<=u.maxhp*X.lull){if(u.shield<=0)S.emit('shield',{id:u.id,d:6});u.shield=u.maxhp*X.lull;u.shT=6}}
/** The last moment. True when the hero lives on although the blow was deadly. One item of this kind at a time, see sole() in items.js. */
export function rescue(S,t){const X=t.it.fx;if(t.savedT>S.t)return false;const out=d=>{t.act=Math.max(t.act,d);t.actMove=false;t.push=null;t.safe=S.t+d;t.immune=Math.max(t.immune,d)};
  if(X.veil&&t.hp>0&&t.hp<t.maxhp*FX.veil.at){t.savedT=S.t+FX.veil.cd;out(X.veil);show(S,t,'item_veil',{d:X.veil});return true}
  if(t.hp>0)return false;
  if(X.undying){t.hp=1;t.savedT=S.t+FX.undying.cd;t.safe=S.t+X.undying;show(S,t,'item_moon',{d:X.undying});return true}
  if(X.rebirth){t.hp=1;t.savedT=S.t+FX.rebirth.cd;out(FX.rebirth.d);show(S,t,'item_seed',{d:FX.rebirth.d});S.at(FX.rebirth.d,()=>{t.hp=Math.max(t.hp,t.maxhp*X.rebirth);show(S,t,'moth_hatch',{})},t,false);return true}
  return false}
/** A kill or an assist. */
export function itemKill(S,u){if(u.it.fx.harvest)S.recalc(u)}
