// Two to ten players, one match. Every device runs the same deterministic Sim and nothing but what the players do is exchanged ("lockstep"): a step is computed only
// when the input of all players for that step is known. Seat 0 is the host: it collects the inputs and passes to every guest one row per step with the inputs of all the others
// (a guest does not wait for its own to come back). The last input the host has got from somebody who left decides from which step on a bot plays, the same step for all. No game state is sent, and there is no server.
// In a party (five against five people) somebody else can take over the place of a bot in the middle of the match: every device keeps a log of all inputs, the newcomer computes the match from the
// first step and so arrives at exactly the state the others have. When the host leaves, one of the guests goes on as host (report, lead, follow). Who talks to whom is decided in room.js.
// No DOM and no WebRTC in here, so Node can test it (dueltest.mjs).
import { matchOutfit } from './outfit.js';
import { ITEMS, ROUTE, PLAN } from './items.js';
import { HEROES, SPELLS, SLOT } from './data.js';
import { RIDES, RIGS, ANY } from './rides.js';
import { cleanLiveries } from './liveries.js';
import { RECALLS } from './recalls.js';
import { draft, deal } from './draft.js';
import { modeOf, teamOf } from './modes.js';
import { safeName } from './names.js';
import { SAY, EMO, talk } from './talk.js';
import { MAX_PTS } from './grove.js';
import { nap } from './nap.js';
import { unweb } from './silk.js';
import { vote } from './vote.js';
import { Eyes, state } from './eyes.js';
const cleanName=n=>safeName(String(n||'').replace(/[\p{C}<>&"'`]/gu,'').trim().slice(0,12));
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k),num=(v,m)=>Number.isFinite(v)?Math.max(-m,Math.min(m,v)):0,whole=(v,m)=>Math.round(num(v,m))+0; // +0 turns -0 into 0: it does not survive the trip, and an angle made from it would differ by a full turn
/** Everything that arrives from the other device is untrusted: unknown heroes, items or numbers are replaced or dropped before the simulation sees them. */
export function cleanCard(c){c=c&&typeof c==='object'?c:{};const hero=own(HEROES,c.hero)?c.hero:'fox',r=Array.isArray(c.route)?[...new Set(c.route.filter(k=>own(ITEMS,k)))].slice(0,PLAN):[];
  return{hero,spell:own(SPELLS,c.spell)?c.spell:'dash',route:r.length?r:ROUTE[hero],skin:[0,1,2].includes(c.skin)?c.skin:0,acc:matchOutfit(c.acc),liv:cleanLiveries(c.liv),rc:RECALLS[c.rc-1]?c.rc:0,name:cleanName(c.name),auto:c.auto===true,nosup:c.nosup===true,dev:c.dev==='pc'?'pc':'phone',fl:Number.isInteger(c.fl)&&c.fl>0&&c.fl<8?c.fl:0,lic:Array.isArray(c.lic)?[ANY,...Object.keys(RIDES).filter(k=>!RIDES[k].only)].filter(k=>c.lic.includes(k)):[],rig:Array.isArray(c.rig)?Object.keys(RIGS).filter(k=>!RIGS[k].only&&c.rig.includes(k)):[]}}
/** Who somebody is to the people who get matched: `fl` of the card (1 never gives up, 2 hides the device, 4 wants to meet phones only; lobby_api.gd), and 8 for a computer. The match itself does not depend on it. */
export const kindOf=c=>c.fl|(c.dev==='pc'?8:0);
export const kinds=(a,old)=>Array.isArray(a)&&a.length===old.length&&a.every(k=>Number.isInteger(k)&&k>=0&&k<16)?a.slice():old;
/** Who is among them, as LobbyApi.mix says it: 1 a computer, 2 somebody who wants phones only. */
export const mixOf=a=>a.reduce((s,k)=>s|(k&8?1:0)|(k&4?2:0),0);
/** Only how a hero is dressed: colour and accessories. */
export function cleanLook(l){const {skin,acc}=cleanCard({skin:l?.skin,acc:l?.acc});return{skin,acc}}
export { teamOf };
const dice=seed=>{let s=seed%2147483646+1;return()=>(s=s*16807%2147483647)/2147483647};
/** Line-up for the heroes chosen by seat; every place without a player gets a bot. Same seed, same line-up on all devices. slots[seat] is the place inside the team. */
export function duelDraft(seed,heroes,size=5,teams=2,sides=teams,disabled=[]){const of=t=>heroes.filter((_,i)=>teamOf(i,sides)===t),d=draft(dice(seed),of(0),size,of(1),teams>2?of(2):undefined,disabled);return{picks:d.picks,slots:heroes.map((_,i)=>d.slots[teamOf(i,sides)][i/sides|0])}}
// "sides": how many teams the players are spread over. Friends against bots all sit on team 0, so it is 1 there, otherwise all teams of the mode.
/** Line-up of a mode. Where the match deals out the heroes, what a player has brought along (look, own build) only counts if it is for the hero that came up. Returns {picks, slots, cards}. */
export function lineup(seed,cards,mode,sides,disabled=[]){const M=modeOf(mode);sides??=M.teams;if(!M.random)return{...duelDraft(seed,cards.map(c=>c.hero),M.size,M.teams,sides,disabled),cards};
  const slots=cards.map((_,i)=>i/sides|0),picks=deal(dice(seed),M.teams,M.size,!!M.fleet,cards.flatMap((c,i)=>c.nosup?[[teamOf(i,sides),slots[i]]]:[]),disabled);return{picks,slots,cards:cards.map((c,i)=>{const hero=picks[teamOf(i,sides)][slots[i]];return hero===c.hero?c:{...c,hero,route:ROUTE[hero],skin:0,acc:0}})}}
/** Turns the chosen heroes of a fresh Sim into players, by seat. */
export function seatPlayers(S,slots,cards,sides=S.teams.length){return slots.map((i,s)=>{const u=S.heroes.filter(h=>h.team===teamOf(s,sides))[i],c=cards[s];Object.assign(u,{human:true,spell:c.spell,route:c.route,auto:c.auto,wantLic:c.lic,wantRig:c.rig,wish:null});return u})}
// ---------------- one step of one player: [x, z, attack, [commands]], everything as whole numbers so that it survives the trip unchanged
// w: a skill whose line was drawn on the ground: slot, then x and z of every corner
const drawn=c=>{const l=c.slice(2,2+MAX_PTS*2);return l.length>=4&&l.length%2===0?['w',[0,1,3].includes(c[1])?c[1]:1,...l.map(v=>whole(v,1e5))]:null};
const pairs=(c,n=2)=>{const l=[];for(let i=n;i+1<c.length;i+=2)l.push([c[i]/64,c[i+1]/64]);return l};
const CMD={w:drawn,z:()=>['z'],c:c=>[c[0],[0,1,2,3,4,5,6,7].includes(c[1])?c[1]:0,whole(c[2],1e5),whole(c[3],1e5)],b:c=>own(ITEMS,c[1])&&[c[0],c[1]],s:c=>[0,1,2,3,4,5].includes(c[1])&&own(ITEMS,c[2])&&[c[0],c[1],c[2]],l:c=>(c[1]===ANY||own(RIDES,c[1]))&&[c[0],c[1]],g:c=>own(RIGS,c[1])&&[c[0],c[1]],o:c=>own(ITEMS,c[1])&&[c[0],c[1],[0,1,2,3,4,5,6,7,8,9].includes(c[2])?c[2]:0],p:c=>[c[0],[1,2].includes(c[1])?c[1]:0],a:c=>[c[0],c[1]?1:0],v:c=>[c[0],c[1]?1:0],d:()=>['d'],e:()=>['e'],y:()=>['y'],k:()=>['k'],u:c=>Number.isInteger(c[1])&&c[1]>0&&c[1]<1e6&&['u',c[1]],r:()=>['r'],h:()=>['h'],q:c=>['q',c[1]?1:0],m:c=>Number.isInteger(c[1])&&SAY[c[1]]&&(Number.isFinite(c[2])&&Number.isFinite(c[3])?['m',c[1],whole(c[2],1e5),whole(c[3],1e5)]:['m',c[1]]),f:c=>Number.isInteger(c[1])&&EMO[c[1]]&&['f',c[1]],j:c=>['j',cleanName(c[1]),c[2]?1:0]};
// j: somebody takes the place of a bot. Only the host may say so, hence `host`: whether the frame comes from it
const cleanFrame=(f,host)=>[whole(f?.[0],127),whole(f?.[1],127),f?.[2]?1:0,Array.isArray(f?.[3])?f[3].slice(0,8).map(c=>Array.isArray(c)&&own(CMD,c[0])&&(c[0]!=='j'||host)&&CMD[c[0]](c)).filter(Boolean):[]];
const WISH=14; // a skill pressed slightly too early is tried again for this many steps
function apply(S,u,f){const I=u.in;I.x=f[0]/127;I.z=f[1]/127;I.atk=!!f[2];
  for(const c of f[3])if(c[0]==='c')u.wish={s:c[1],x:c[2]/64,z:c[3]/64,n:WISH};else if(c[0]==='w'){const l=pairs(c),m=l[l.length>>1];u.wish={s:c[1],x:m[0],z:m[1],line:l,n:WISH}}else if(c[0]==='z')nap(S,u);else if(c[0]==='b')S.buy(u,c[1]);else if(c[0]==='s'){if(u.bag[c[1]]===c[2])S.sell(u,c[1])}else if(c[0]==='l')S.license(u,c[1]);else if(c[0]==='g')S.rig(u,c[1]);else if(c[0]==='o')S.order(u,c[1],c[2]);else if(c[0]==='p')u.prio=c[1];else if(c[0]==='a')u.auto=!!c[1];else if(c[0]==='v')S.wheels(u,!!c[1]);else if(c[0]==='d')S.dismount(u);else if(c[0]==='e')S.board(u);else if(c[0]==='y')S.reroll(u);else if(c[0]==='k'){if(u.wish?.s===SLOT.RIDE)u.wish.up=true;S.letgo(u)}else if(c[0]==='h')S.sound(u);else if(c[0]==='q')vote(S,u,!!c[1]);else if(c[0]==='u')unweb(S,u,c[1]);else if(c[0]==='m')talk(S,u,'m',c[1],c[2]/64,c[3]/64);else if(c[0]==='f')talk(S,u,'f',c[1]);else if(c[0]==='r')I.recall=true;else if(c[0]==='j'){u.nick=c[1];u.auto=!!c[2]}
  const w=u.wish;if(w&&(u.dead||S.cast(u,w.s,w.x,w.z,w.line)||--w.n<=0)){u.wish=null;if(w.up)S.letgo(u)}}
// ---------------- check sum: position, life, gold and bag of every hero plus the random generator. Differences are fatal and must not go unnoticed.
const fb=new Float64Array(1),ib=new Uint32Array(fb.buffer);
export function digest(S){let h=2166136261;const add=v=>{fb[0]=v;h=Math.imul(h^ib[0],16777619);h=Math.imul(h^ib[1],16777619)};add(S.s);add(S.units.length);add(S.id);for(const u of S.heroes){add(u.x);add(u.z);add(u.hp);add(u.gold);add(u.mp||0);add(u.bag.length)}if(S.horn)for(const o of S.horn.list){add(o.st);add(o.x);add(o.z)}return h>>>0}
// ---------------- packets. Ten inputs thirty times a second to nine devices is a lot for a phone, so they travel as bytes and an unchanged stick costs nothing.
const ATK=1,CMDS=2,SAME=4,enc=new TextEncoder,dec=new TextDecoder,FULL=1100; // bytes after which a packet is sent as it is; the rest follows with the next one
const w32=(b,v)=>b.push(v&255,v>>>8&255,v>>>16&255,v>>>24&255);
const putFrame=(b,f,p)=>{const same=p&&f[0]===p[0]&&f[1]===p[1],c=f[3].length?enc.encode(JSON.stringify(f[3])):null;b.push((f[2]?ATK:0)|(c?CMDS:0)|(same?SAME:0));if(!same)b.push(f[0]+128,f[1]+128);if(c)b.push(c.length&255,c.length>>8,...c)};
class Reader{constructor(b){this.b=b;this.i=0}u8(){if(this.i>=this.b.length)throw Error('short');return this.b[this.i++]}u16(){return this.u8()|this.u8()<<8}u32(){return(this.u16()|this.u16()<<16)>>>0}
  frame(p,host){const k=this.u8();let x,z,c=[];if(k&SAME){if(!p)throw Error('no previous');x=p[0];z=p[1]}else{x=this.u8()-128;z=this.u8()-128}if(k&CMDS){const n=this.u16();if(n>2000||this.i+n>this.b.length)throw Error('long');c=JSON.parse(dec.decode(this.b.subarray(this.i,this.i+n)));this.i+=n}return cleanFrame([x,z,k&ATK,c],host)}}
// a row: the inputs of all seats for one step. First two bytes with one bit for every seat played by a bot, then the frames of the others. `skip`: the receiver, who has its own input already
const OWN={own:true};
const putRow=(b,row,p,skip=-1)=>{let m=0;row.forEach((f,k)=>{if(!f)m|=1<<k});b.push(m&255,m>>8);row.forEach((f,k)=>{if(f&&k!==skip)putFrame(b,f,p&&p[k])})};
const readRow=(r,N,p,skip=-1)=>{const m=r.u16(),row=[];for(let k=0;k<N;k++)row.push(m>>k&1?null:k===skip?OWN:r.frame(p&&p[k],true));return row};
const EVERY=30,MAXF=90,AHEAD=400,IDLE=[0,0,0,[]],HIST=240; // HIST: steps already played that can still be sent again
/** All inputs of the match, about 200 KB for ten minutes. Every 30th step is written without reference to the one before, so that the log can be cut there. */
export class Log{constructor(){this.b=new Uint8Array(1<<16);this.len=0;this.steps=0;this.at=[];this.p=null}
  add(row){if(this.steps%EVERY===0){this.at.push(this.len);this.p=null}const b=[];putRow(b,row,this.p);if(this.len+b.length>this.b.length){const n=new Uint8Array(this.b.length*2);n.set(this.b);this.b=n}this.b.set(b,this.len);this.len+=b.length;this.p=row;this.steps++}
  /** Everything from step `from` on, in whole blocks of 30. */
  cut(from){from=Math.max(0,from-from%EVERY);const to=this.steps-this.steps%EVERY;return from>=to?{from,to:from,bytes:new Uint8Array(0)}:{from,to,bytes:this.b.slice(this.at[from/EVERY],this.at[to/EVERY]??this.len)}}}
/** Reads a log from its first row on while it is still being written. */
export class Playback{constructor(log,seats){this.log=log;this.seats=seats;this.r=new Reader(log.b);this.t=0;this.p=null}
  get more(){return this.t<this.log.steps}
  next(){this.r.b=this.log.b;if(this.t%EVERY===0)this.p=null;this.t++;return this.p=readRow(this.r,this.seats,this.p)}} // a log that has grown is a new array
export class Duel{
  /** players: the chosen heroes by seat. delay: steps between pressing and acting, the time a packet has to make its way through the host. send(bytes,seat): unreliable is fine.
   *  out: seats that never arrived; bots play them from the first step. hub: seat of the host. party: places of bots can be taken over. join: this device comes in later (replay, then watch and sit on the host). log: write down all rows, for newcomers and for the replay after the match. */
  constructor(S,players,seat,delay,send,{out=[],hub=0,party=false,join=false,log=true}={}){Object.assign(this,{S,players,seat,delay,send,hub,party,host:seat===hub,tick:0,live:true,broken:false,out:false,playing:!join,onbot:null,onsit:null,ondrop:null});this.pad={x:0,z:0,atk:false,recall:false};this.cmds=[];
    this.mine=new Map;if(!join)for(let i=0;i<delay;i++)this.mine.set(i,IDLE);this.made=this.acked=join?0:delay;
    this.rows=new Map;this.next=0; // guest only: rows from the host, `next` is the first step without one
    this.hist=new Map;this.log=log?new Log:null;this.left=null; // rows already played: the last ones as they are, all of them as bytes · see solo()
    // host only: what has arrived from each seat. on: connected. play: its input counts, otherwise a bot plays or it is still catching up. got: first missing input,
    // ready: first row that cannot be sent to it yet, acked: first row it has not confirmed, stuck: seconds everybody has been waiting for it
    this.peers=players.map((_,s)=>{const on=!out.includes(s);return{in:new Map(on?this.mine:[]),got:on?delay:0,ready:0,acked:0,stuck:0,on,play:on}});this.lost=new Set(out);
    this.eyes=log?new Eyes(S,players):null;this.rolls=new Map;this.split=[]; // notes for the operator, see eyes.js. split: where another device came to something else
    this.sums=new Map;this.last=[0,0];this.heard=players.map(()=>null);this.quiet=this.nag=0;}
  /** Queues something the player did; it happens `delay` steps from now on all devices. */
  cmd(...c){if(this.live&&this.cmds.length<8)this.cmds.push(c)}
  can(){return!this.live||(this.host?this.players.every((_,s)=>this.known(s,this.tick)!==undefined):this.rows.has(this.tick))}
  /** Host: the input of a seat for a step, null when a bot plays there, undefined when it has not arrived. */
  known(s,t){if(t<this.tick)return this.hist.get(t)?.[s];if(s===this.seat)return this.mine.get(t);const p=this.peers[s];return t<p.got?p.in.get(t)??null:p.play?undefined:null}
  /** Runs one step of the match. Call only when can() says so. */
  step(){if(!this.live){this.S.step();return}
    const p=this.pad,c=this.cmds.splice(0),t=this.tick,row=this.host?this.players.map((_,s)=>this.known(s,t)):this.rows.get(t),here=this.host||row[this.seat]===OWN;
    if(here&&!this.playing){this.playing=true;for(let i=0;i<this.delay;i++)this.mine.set(t+i,i?IDLE:[0,0,0,[['j',this.name||'',this.auto?1:0]]]);this.made=this.acked=t+this.delay} // the host has put in the very same, see sit()
    if(this.playing){if(p.recall){p.recall=false;c.push(['r'])}this.mine.set(this.made++,cleanFrame([p.x*127,p.z*127,p.atk,c]));if(!here)this.out=true}
    if(!this.host&&here)row[this.seat]=this.mine.get(t);this.run(row);this.flush()}
  /** Plays one row; the same on all devices, now or later from the log. */
  run(row){const S=this.S,t=this.tick;this.eyes?.see(row);row.forEach((f,s)=>{const u=this.players[s];if(!f){this.bot(s);return}const back=!u.human;if(back)Object.assign(u,{human:true,wish:null,in:{x:0,z:0,atk:false}});apply(S,u,f);if(back)this.onsit?.(s)});S.step();this.hist.set(t,row);this.hist.delete(t-HIST);this.log?.add(row);this.tick++;
    if(this.tick%EVERY===0){const d=digest(S);this.last=[this.tick,d];this.sums.set(this.tick,d);this.sums.delete(this.tick-EVERY*20);if(this.eyes){this.rolls.set(this.tick,state(S));this.rolls.delete(this.tick-EVERY*20)}this.heard.forEach((h,s)=>h&&h[0]===this.tick&&this.compare(s,...h))}
    if(S.over){this.live=false;this.ended=true}}
  /** After the last step: others may still miss it, so it is repeated for a while. */
  tail(dt){if(this.ended&&(this.rest=(this.rest||0)+dt)<4)this.repeat(dt)}
  /** Two devices that computed something different cannot go on together. In a party the room finds out who is the odd one (onpart, see room.js). Otherwise the host parts with the other one; everybody else, or a host left alone by it, has to stop. */
  compare(s,t,d){if(!t)return;const o=this.sums.get(t);if(o==null){this.heard[s]=[t,d];return}if(o===d){this.peers[s].same=t;return}this.part(s,t,o,d);if(this.onpart&&this.party&&this.playing&&(!this.host||this.peers[s].play)){this.onpart(s,t);return}if(this.host&&(this.party||this.others()>1)){this.drop(s);this.ondrop?.(s)}else this.broken=true}
  /** Writes down that seat s has something else at step t. */
  part(s,t,mine,theirs){if(!this.eyes||this.split.length>=9)return;const who=this.idOf?.(s)||'';if(this.split.some(p=>p.s===s&&p.who===who))return;this.split.push({s,who,t,mine,theirs,rows:this.rolls.get(t)||[]})}
  others(){return this.peers.reduce((n,p,s)=>n+(s!==this.seat&&p.on&&p.play),0)}
  /** Sends everything the other side has not confirmed yet, so a lost packet repairs itself with the next one. */
  flush(){if(!this.host){for(const k of this.mine.keys())if(k<Math.min(this.acked,this.tick))this.mine.delete(k);for(const k of this.rows.keys())if(k<this.tick)this.rows.delete(k);
      const b=[1];w32(b,this.next);w32(b,this.acked);b.push(0);let p=null,n=0;for(let i=this.acked;i<this.made&&n<MAXF&&b.length<FULL;i++,n++){const f=this.mine.get(i);putFrame(b,f,p);p=f}b[9]=n;w32(b,this.last[0]);w32(b,this.last[1]);this.send(new Uint8Array(b),this.hub);return}
    const N=this.players.length,full=(t,g)=>{for(let k=0;k<N;k++)if(k!==g&&this.known(k,t)===undefined)return false;return true},row=t=>this.players.map((_,k)=>this.known(k,t));
    for(let s=0;s<N;s++){const q=this.peers[s];if(s===this.seat||!q.on||q.acked<=this.tick-HIST)continue;while(full(q.ready,s)&&(q.play||q.ready<this.tick+1))q.ready++;const b=[2];w32(b,q.got);w32(b,q.acked);b.push(0);let n=0,p=null;
      for(let i=q.acked;i<q.ready&&n<MAXF&&b.length<FULL;i++,n++){const r=row(i);if(r[s]===undefined)r[s]=OWN;putRow(b,r,p,s);p=r}b[9]=n;w32(b,this.last[0]);w32(b,this.last[1]);this.send(new Uint8Array(b),s)}
    for(const m of[this.mine,...this.peers.map(p=>p.in)])for(const k of m.keys())if(k<this.tick)m.delete(k)}
  /** A packet from another device: untrusted, so anything odd is dropped as a whole. */
  receive(raw,from=0){if(!this.live&&!this.ended||!(raw instanceof Uint8Array)||raw.length>8000||!this.host&&from!==this.hub)return;const r=new Reader(raw),N=this.players.length,l=[];let ack,at,h;
    try{if(r.u8()!==(this.host?1:2))return;ack=r.u32();at=r.u32();const n=r.u8();if(n>MAXF)return;let p=null;for(let i=0;i<n;i++)l.push(p=this.host?r.frame(p):readRow(r,N,p,this.seat));h=[r.u32(),r.u32()]}catch{return}
    if(this.host){const q=this.peers[from];if(!q||!q.on||from===this.seat)return;if(ack>q.acked&&ack<=q.ready)q.acked=ack;if(q.play){l.forEach((f,i)=>{const t=at+i;if(t>=q.got&&t<this.tick+AHEAD)q.in.set(t,f)});while(q.in.has(q.got)){q.got++;q.stuck=0}}this.compare(from,...h);return}
    this.quiet=0;if(ack>this.acked&&ack<=this.made)this.acked=ack;l.forEach((row,i)=>{const t=at+i;if(t>=this.next&&t<this.tick+AHEAD)this.rows.set(t,row)});while(this.rows.has(this.next))this.next++;this.compare(from,...h)}
  repeat(dt){this.nag+=dt;if(this.nag>.06){this.nag=0;this.flush()}}
  /** Called once per picture while a step cannot run. Returns {seat, t}: who everybody is waiting for and for how many seconds; a guest can only tell how long the host has been silent. */
  wait(dt){this.quiet+=dt;this.repeat(dt);if(!this.host)return{seat:this.hub,t:this.quiet};let b=null;this.peers.forEach((p,s)=>{if(s===this.seat||!p.play||p.got>this.tick)return;p.stuck+=dt;if(!b||p.stuck>b.t)b={seat:s,t:p.stuck}});return b||{seat:this.seat,t:0}}
  /** Host: this player is gone. A bot takes over with the first step whose input never arrived, on all devices. */
  drop(s){const p=this.peers[s];if(!this.host||!p||!p.on)return;p.on=p.play=false;for(const t of p.in.keys())if(t>=p.got)p.in.delete(t);if(this.live&&!this.party&&!this.others())this.solo()}
  bot(s){const u=this.players[s];if(!u.human)return;Object.assign(u,{human:false,auto:true,wish:null});u.in={x:0,z:0,atk:false};this.onbot?.(s,this.lost.has(s))}
  /** Nobody is left to wait for: bots play all other heroes, and from now on this device plays alone. left: the own inputs that were still waiting for their step, kept for the replay. */
  solo(left=null){if(!this.live)return;this.live=false;if(!left){left=[];for(let i=this.tick;i<this.made;i++){const f=this.mine.get(i);if(f)left.push(f)}}this.left=left;const me=this.players[this.seat];this.players.forEach((_,s)=>s!==this.seat&&this.bot(s));me.in={x:0,z:0,atk:false};me.wish=null;for(const f of left)apply(this.S,me,f)}
  // ---------------- somebody comes in later
  /** Newcomer: plays a piece of the log that begins with step `from`, a multiple of 30; steps it has already played are skipped. A generator, so that the page can stay responsive in between. Throws when the bytes make no sense. */
  *replay(bytes,from,steps){const r=new Reader(bytes);let p=null;for(let t=from;t<from+steps&&this.live;t++){if(t%EVERY===0)p=null;p=readRow(r,this.players.length,p);if(t<this.tick)continue;this.run(p);this.next=this.tick;yield}}
  /** Host: from step `from` on the newcomer gets the rows as they come. False when that is too long ago, or when whoever had the place
   *  before still played then: a row does not say whose input was left out. The newcomer needs more of the log first. */
  watch(s,from){const p=this.peers[s];if(!this.host||!p||p.play||!(from>this.tick-HIST/2)||from>this.tick||from<p.got)return false;Object.assign(p,{on:true,acked:from,ready:from,stuck:0});return true}
  /** Host: the newcomer has caught up and takes over from the bot. The step must be one that nobody has been told about yet. */
  sit(s,name,auto,delay){const p=this.peers[s];if(!this.host||!p?.on||p.play)return false;const t=1+this.peers.reduce((m,q,k)=>k!==this.seat&&q.on?Math.max(m,q.ready):m,this.tick);for(let i=0;i<delay;i++)p.in.set(t+i,i?IDLE:[0,0,0,[['j',cleanName(name),auto?1:0]]]);Object.assign(p,{got:t+delay,play:true,stuck:0});return true}
  // ---------------- the host is gone
  /** Guest: the last rows this device knows, so that the next host can put together what the old one has sent to anybody. */
  report(){const b=[3];w32(b,this.next);const from=Math.max(0,this.next-60);b.push(this.next-from);let p=null;for(let t=from;t<this.next;t++){let r=this.hist.get(t);if(!r){r=[...this.rows.get(t)];if(r[this.seat]===OWN)r[this.seat]=this.mine.get(t)}putRow(b,r,p);p=r}return new Uint8Array(b)}
  /** Guest: becomes the host. reports: seat -> report() of everybody who is still there. Whoever is missing is replaced by a bot. */
  lead(reports){const N=this.players.length,at=new Map,have=new Map;for(const[t,r]of this.rows){const q=[...r];if(q[this.seat]===OWN)q[this.seat]=this.mine.get(t);have.set(t,q)}
    for(const[s,raw]of reports)try{const r=new Reader(raw);if(r.u8()!==3)continue;const next=r.u32(),n=r.u8();let p=null;for(let i=0;i<n;i++){p=readRow(r,N,p);const t=next-n+i;if(t>=this.tick&&t<this.tick+AHEAD&&!have.has(t))have.set(t,p)}at.set(s,next)}catch{}
    let end=this.tick;while(have.has(end))end++;const last=have.get(end-1)||this.hist.get(end-1);
    this.peers=this.players.map((_,s)=>{const on=at.has(s)&&!!last?.[s]&&at.get(s)<=end&&at.get(s)>this.tick-HIST,p={in:new Map,got:end,ready:end,acked:on?at.get(s):0,stuck:0,on,play:on};for(let t=this.tick;t<end;t++){const f=have.get(t)[s];if(f)p.in.set(t,f)}return p});
    this.hub=this.seat;this.host=true;this.rows.clear();this.heard.fill(null);this.quiet=0}
  /** Guest: from now on this seat is the host. What the old host has confirmed no longer counts. */
  follow(hub){this.hub=hub;this.acked=Math.min(this.acked,this.tick);this.heard.fill(null);this.quiet=0}
  /** A longer way needs a longer delay. The gap is filled with the last direction. */
  slower(d){if(!this.playing||d<=this.delay)return;const l=this.mine.get(this.made-1)||IDLE;while(this.made<this.tick+d)this.mine.set(this.made++,[l[0],l[1],l[2],[]]);this.delay=d}}
/** Steps of delay for a measured round trip in ms: half the trip plus room for one late frame and for jitter, 100 to 330 ms. */
export const delayFor=rtt=>Math.max(3,Math.min(10,Math.ceil((rtt*.75+45)/(1000/30))));
/** The longest way an input can take is from one guest through the host to another: half of both round trips. trips: round trips of the guests to the host. */
export const delayForAll=trips=>{const l=[...trips].sort((a,b)=>b-a);return delayFor((l[0]||0)+(l[1]||0))};
