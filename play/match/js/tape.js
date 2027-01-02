// A match on tape. The rules are deterministic, so what the players did is enough to compute any match again: nothing of the match itself is stored.
// With other players the inputs are already written down row by row (Log in duel.js); what the page does directly to the simulation, alone or after everybody else has left, goes through do() here.
// Ghost: the same match a second time, some way behind the real one. No DOM in here, so that Node can test it (reeltest.mjs).
import { Sim } from './sim.js';
import { Duel, Playback, digest, seatPlayers } from './duel.js';
import { nap } from './nap.js';
import { talk } from './talk.js';
import { unweb } from './silk.js';
import { outfit, tweak } from './lab.js';
/** Everything a player can do to the match without a network in between. */
const DO={cast:(S,u,s,x,z,line)=>S.cast(u,s,x,z,line),nap:(S,u)=>nap(S,u),dismount:(S,u)=>S.dismount(u),letgo:(S,u)=>S.letgo(u),board:(S,u)=>S.board(u),buy:(S,u,id)=>S.buy(u,id),license:(S,u,k)=>S.license(u,k),sell:(S,u,i)=>S.sell(u,i),
  auto:(S,u,v)=>u.auto=v,horn:(S,u)=>S.sound(u),order:(S,u,id,to)=>S.order(u,id,to),rig:(S,u,k)=>S.rig(u,k),prio:(S,u,n)=>u.prio=n,wheels:(S,u,on)=>S.wheels(u,on),talk:(S,u,k,i,x,z)=>talk(S,u,k,i,x,z),reroll:(S,u)=>S.reroll(u),unweb:(S,u,n)=>unweb(S,u,n),lab:(S,u,i,p)=>tweak(S,i,p)};
/** The same without a tape. */
export const perform=(S,name,...a)=>DO[name](S,S.player,...a);
/** structuredClone() would ask for a newer browser than the match itself does. */
const copy=v=>Array.isArray(v)?v.map(copy):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,copy(x)])):v;
const CHECK=300; // steps between two check sums
/** A fresh match. spec: {sim: options of Sim, me: what the only player has brought along, lab: the settings of a custom match (lab.js), or for several players cards, slots, sides and seat}. Works on a copy: two matches must not share a list. Returns {S, players}. */
export function assemble(map,walk,spec){const c=copy(spec),S=new Sim(map,walk,c.sim);if(!c.cards){Object.assign(S.player,c.me);if(c.lab)outfit(S,c.lab);return{S,players:null}}
  const players=seatPlayers(S,c.slots,c.cards,c.sides);S.player=players[c.seat];players.forEach((u,s)=>{const{name,skin,acc,liv,rc}=c.cards[s];if(s!==c.seat)Object.assign(u,{nick:name,skin});u.acc=acc||0;u.liv=liv;u.rc=rc||0});return{S,players}}
export class Tape{
  constructor(spec){this.spec=copy(spec);this.net=null;this.n=0;this.ops=[];this.sums=new Map;this.last=[]}
  /** Does it and writes it down. Returns what the simulation says. */
  do(S,name,...a){this.ops.push([this.n,name,copy(a)]);return DO[name](S,S.player,...a)}
  /** The stick and the attack button, before every step. Only changes are written down. */
  input(I){const l=this.last;if(I.x===l[0]&&I.z===l[1]&&I.atk===l[2]&&!I.recall)return;this.last=[I.x,I.z,I.atk];this.ops.push([this.n,null,I.x,I.z,I.atk,!!I.recall])}
  /** After every step of the match. */
  step(S){this.n++;if(this.n%CHECK===0)this.sums.set(this.n,digest(S))}
}
export class Ghost{
  constructor(map,walk,tape){const{S,players}=assemble(map,walk,tape.spec);Object.assign(this,{S,tape,n:0,at:0,held:null,broken:false});const net=tape.net;
    if(net){this.duel=new Duel(S,players,tape.spec.seat,0,()=>{},{join:true,log:false});this.rows=new Playback(net.log,players.length)}}
  /** One step. False when the real match has not got any further yet. */
  step(){const{S,tape,duel:d,rows}=this;if(this.n>=tape.n)return false;
    if(d?.live){if(rows.more)d.run(rows.next());else{const left=tape.net.left;if(!left)return false;d.solo(left)}}
    if(!d?.live&&!(rows&&this.n<rows.t)){for(let o;(o=tape.ops[this.at])&&o[0]<=this.n;this.at++)if(o[1])DO[o[1]](S,S.player,...copy(o[2]));else{this.held=o;if(o[5])S.player.in.recall=true}
      // before every step, like the page does it: the rules let go of the stick when the hero is carried off or gets into a submarine
      if(this.held){const I=S.player.in;[,,I.x,I.z,I.atk]=this.held}S.step()}
    this.n++;if(this.n%CHECK===0){const sum=tape.sums.get(this.n);if(sum!=null&&sum!==digest(S))this.broken=true}return true}
}
