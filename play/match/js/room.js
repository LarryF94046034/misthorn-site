// Who is connected to whom during a match with other players: the start, leaving, a new host when the old one goes, and newcomers who take over the place of a bot.
// What is computed is up to duel.js; how two devices reach each other is up to peer.js (`dial`). No DOM in here, so Node can test it (roomtest.mjs).
//
// Everybody has one connection to the host. In a party every guest keeps a second one to the `heir`, the guest who takes over when the host goes. It is made during the match with the
// host carrying the notes, so that nobody has to look for anybody when it is needed.
import { Duel, cleanCard, cleanLook, delayFor, delayForAll, kindOf, kinds, mixOf } from './duel.js';
import { modeOf, placesOf } from './modes.js';
import { differ, cleanState, details } from './eyes.js';
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),PIECE=16000,LATE=1500; // PIECE: bytes per message. LATE: ms in which everybody has noticed that the host is gone
const ids=a=>Array.isArray(a)?a.slice(0,64).map(x=>typeof x==='string'?x.slice(0,40):''):[];
const pour=async(bytes,S)=>new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new S('deflate-raw'))).arrayBuffer());
const packs=typeof CompressionStream==='function';
export class Room{
  /** cards, seat, seed: as agreed by the lobby. ids: account of every seat, needed to keep out whoever has left. party: free places can be taken over (`drop` in modes.js), otherwise a duel of two. mode: key of modes.js.
   *  dial(options): connect() of peer.js. signal(to,note): a note for a seat, or for an account while it comes in. offer({n,ban}): places that people can take over right now.
   *  look: how this player dresses the hero that the match has dealt out, {skin, acc}. The lobby cannot know it, so the devices tell each other in meet(), which writes it into the cards.
   *  say(text), loading(text), over(reason): what the player sees. gone: seconds of silence before a bot takes over. */
  constructor(o){Object.assign(this,{ids:[],ban:[],party:false,mode:'rift',gone:8,hub:0,heir:-1,link:null,look:null},o);this.N=this.cards.length;this.names=this.cards.map(c=>c.name);this.who=this.cards.map(kindOf);
    this.links=new Map;this.spare=new Map;this.lost=new Set;this.coming=new Map;this.reports=new Map;this.net=null;this.odd=new Map;this.fouls=new Set;this.parted=this.turning=this.closed=false;this.offered='';if(this.link)this.links.set(this.hub,this.link);
    else for(const s of this.seat?[0]:this.cards.keys()){if(s===this.seat)continue;const l=this.dial({call:this.seat>0,room:this.seat?950:Math.min(950,3400/(this.N-1)|0),signal:n=>this.signal(s,n)});l.ready.catch(()=>{});this.links.set(s,l)}}
  get host(){return this.seat===this.hub}
  /** Everybody else has left, and said so: this player may go as well. If they only fell silent, it can just as well be this device that has lost the connection. */
  get alone(){return!!this.net&&!this.closed&&!this.turning&&!this.links.size&&!this.mute}
  get near(){return[...this.links.values()].some(l=>l.open)}
  /** A note from the lobby. */
  note(s,n){this.links.get(s)?.note(n)}
  // ---------------- start
  /** All devices have loaded: the host measures the connections, chooses the delay, says who is missing and starts the match. Returns {d, out}. */
  async meet(){for(const [s,l]of this.links){l.on('bye',()=>this.lose(s,true));l.ready.then(()=>{if(this.links.get(s)===l)l.onlost=()=>this.lose(s)},()=>{})}
    if(this.seat){const l=this.links.get(0);if(!l)throw Error('left');await l.ready;const go=new Promise(r=>l.on('go',r)),beat=setInterval(()=>l.send({k:'ready',look:this.look}),500),late=sleep(150000).then(()=>{throw Error('late')});late.catch(()=>{});
      try{const m=await Promise.race([go,late]);this.dress(m.looks);return{d:Math.max(3,Math.min(10,m.d|0)),out:Array.isArray(m.out)?m.out.filter(s=>Number.isInteger(s)&&s>0&&s<this.N&&s!==this.seat):[]}}finally{setTimeout(()=>clearInterval(beat),1500)}}
    let here=1;const looks=this.cards.map(()=>null);looks[0]=this.look;const all=[...this.links].map(async([s,l])=>{const there=new Promise(r=>l.on('ready',r));await l.ready;looks[s]=(await there).look||null;const t=await l.measure();if(this.links.get(s)!==l)throw Error('left');if(this.N>2)this.loading(`等待玩家載入 ${++here}／${this.N}`);return[s,t]});
    // everybody who is ready within the limit takes part; with one opponent the wait is as long as it takes to load on a slow phone
    const got=new Map,end=sleep(this.N>2?70000:90000);await Promise.race([Promise.all(all.map(p=>p.then(([s,t])=>got.set(s,t),()=>{}))),end]);for(const s of[...got.keys()])if(!this.links.has(s))got.delete(s);
    if(!got.size)throw Error('nobody');const d=delayForAll([...got.values()]),out=[...this.cards.keys()].filter(s=>s&&!got.has(s));for(const s of out)this.lose(s);for(const s of got.keys())this.links.get(s).send({k:'go',d,out,looks});this.dress(looks);return{d,out}}
  /** What the others wear. Only where the match deals out the heroes: elsewhere the lobby has already said it. */
  dress(looks){if(Array.isArray(looks)&&modeOf(this.mode).random)this.cards.forEach((c,s)=>{if(s!==this.seat&&looks[s])Object.assign(c,cleanLook(looks[s]))})}
  /** The match begins. */
  begin(S,players,{d,out}){const net=this.start(S,players,d,{out});for(const s of this.lost)if(!out.includes(s))net.drop(s);for(const [s,l]of this.links)this.wire(s,l);this.settle();return net}
  start(S,players,d,o){const net=this.net=new Duel(S,players,this.seat,d,(b,s)=>this.links.get(s)?.fast(b),{party:this.party,hub:this.hub,...o});
    net.onbot=(s,early)=>{if(this.party&&!early&&!this.quiet)this.shut(this.ids[s]);if(!early&&!this.quiet&&!this.fouls.has(s))this.say(this.party?this.names[s]+'離開了，由機器人接手':'對手離開了，由機器人接手');this.settle()};
    net.onsit=s=>{this.names[s]=players[s].nick;this.fouls.delete(s);this.odd.delete(s);if(s!==this.seat&&!this.quiet)this.say(this.names[s]+'補位進入戰場');const c=this.coming.get(s);if(c){this.ids[s]=c.id;this.coming.delete(s)}this.settle()};
    net.ondrop=s=>this.lose(s);net.onpart=(s,t)=>this.suspect(s,t);net.idOf=s=>this.ids[s]||'';return net}
  shut(id){if(id&&!this.ban.includes(id))this.ban.push(id)}
  wire(s,l){l.onfast=b=>this.net?.receive(b,s);l.on('bye',()=>this.lose(s,true));l.onlost=()=>this.lose(s);if(!this.party)return;
    l.on('relay',m=>{if(this.host){if((s===this.heir||m.to===this.heir)&&JSON.stringify(m).length<4000)this.links.get(m.to)?.send({k:'relay',from:s,note:m.note})}else if(s===this.hub)this.relayed(m.from|0,m.note)});
    l.on('state',m=>this.heard(s,m));l.on('odd',m=>{if(s===this.hub&&!this.host){this.saw(s,m);this.doubt()}});
    l.on('foul',m=>{if(s===this.hub&&!this.host&&Number.isInteger(m.s)&&m.s!==this.seat&&m.s>=0&&m.s<this.N){this.saw(m.s,m);this.foul(m.s,m.hp===true)}});
    l.on('team',m=>{if(s!==this.hub||this.host||this.turning)return;this.parted=false;this.ids=ids(m.ids);this.ban=ids(m.ban);this.who=kinds(m.who,this.who);if(Number.isInteger(m.heir)&&m.heir!==this.heir)this.follow(m.heir)});
    l.on('delay',m=>s===this.hub&&this.net.slower(Math.min(10,m.d|0)));l.on('alive',()=>s===this.hub&&this.end('cut'))}
  // ---------------- the heir
  /** After every change: names the next host, tells everybody, and offers the free places. */
  settle(){const net=this.net;if(!net?.live||!this.party||!this.host||this.closed||this.quiet)return;const fit=s=>s>=0&&s!==this.seat&&net.peers[s].play&&this.links.get(s)?.open,h=fit(this.heir)?this.heir:net.peers.findIndex((_,s)=>fit(s));this.heir=h;
    const t=JSON.stringify([h,this.ids,this.ban,this.who]);if(t!==this.told){this.told=t;for(const l of this.links.values())l.send({k:'team',heir:h,ids:this.ids,ban:this.ban,who:this.who})}
    const n=net.players.filter(u=>!u.human).length,mix=mixOf(this.who.filter((_,s)=>net.players[s]?.human)),o=n+' '+mix+' '+this.ban.join();if(o!==this.offered){this.offered=o;this.offer({n,ban:this.ban,mix})}}
  follow(h){this.heir=h;for(const l of this.spare.values())this.part(l);this.spare.clear();this.reports.clear();if(h<0||h===this.seat||!this.net?.playing)return;
    const l=this.dial({call:true,room:3000,signal:n=>this.links.get(this.hub)?.send({k:'relay',to:h,note:n})});l.ready.catch(()=>{});this.spare.set(h,l);this.wait(h,l)}
  /** A note that came through the host. For the heir it is always a new caller, for the others the answer of the heir. */
  relayed(s,n){if(this.heir!==this.seat){if(s===this.heir)this.spare.get(s)?.note(n);return}if(s<0||s>=this.N||s===this.seat)return;const old=this.spare.get(s);if(old)this.part(old);
    const l=this.dial({call:false,room:3000,signal:n=>this.links.get(this.hub)?.send({k:'relay',to:s,note:n})});l.ready.catch(()=>{});this.spare.set(s,l);this.wait(s,l);l.note(n)}
  /** Listens on a connection that is only there in case the host goes. */
  wait(s,l){const off=()=>{if(this.spare.get(s)===l)this.spare.delete(s)};l.on('bye',off);l.ready.then(()=>{l.onlost=off},off);
    // "The host is gone": true if this device cannot hear it either. Somebody who is alone with that has lost the connection and is out.
    const agree=async()=>{for(let t=0;t<LATE&&!this.turning&&!this.closed;t+=100)await sleep(100);return this.closed||this.turning||this.host||this.net.quiet>1.5};
    l.on('lost?',async()=>{if(!await agree())l.send({k:'alive'});else if(!this.host)l.data(this.net.report())});l.on('alive',()=>{if(this.turning)this.end('cut')});
    l.ondata=async b=>{if(b[0]!==3||b.length>60000)return;this.reports.set(s,b);if(!await agree()){this.reports.delete(s);l.send({k:'alive'})}}}
  // ---------------- somebody has computed something else
  /** Seat s no longer has the same match: changed numbers, or a fault of the game. The host hears everybody and can tell who is the odd one. A guest only knows that it differs from the host, and turns to the others. */
  suspect(s,t){const net=this.net;if(this.closed||this.turning||!net.live||this.quiet||this.odd.has(s))return;const o={t,kinds:null,done:false};this.odd.set(s,o);this.links.get(s)?.send({k:'state',t,sum:net.sums.get(t)||0,rows:net.rolls.get(t)||[]});
    if(this.host)this.judge(s,o);else this.doubt()}
  /** What the other side has at that step. It may have noticed first. */
  heard(s,m){const net=this.net,mine=net?.rolls?.get(m.t),rows=cleanState(m.rows);if(!mine||!rows||!net.live||!this.links.has(s)||!this.host&&s!==this.hub)return;const d=differ(mine,rows);if(!d.length)return;net.part(s,m.t,net.sums.get(m.t),m.sum>>>0);if(this.host&&net.peers[s].play)this.suspect(s,m.t);const o=this.odd.get(s);if(o)o.kinds||=d;const p=net.split.find(p=>p.s===s);if(p&&!p.diff&&p.t===m.t)p.diff=details(net.S,mine,rows)}
  /** What this device had at the step in question goes into its own notes, so that the operator need not believe the host alone. */
  saw(s,m){const mine=this.net?.sums.get(m.t);if(mine!=null&&Number.isInteger(m.sum))this.net.part(s,m.t,mine,m.sum>>>0)}
  async doubt(){if(this.closed||this.parted||this.turning)return;this.parted=true;const hub=this.hub;for(let i=0;i<12&&!this.odd.get(hub)?.kinds;i++){await sleep(50);if(this.closed||this.turning||this.hub!==hub)return} // its answer says in what the two differ
    this.parted=true;if(!this.net.players.some((u,s)=>u.human&&s!==this.seat&&s!==hub)){this.end('sync');return}this.turn(false)}
  async judge(s,o){const net=this.net,known=()=>net.peers.every((p,k)=>k===this.seat||k===s||!p.on||!p.play||this.odd.has(k)||p.same>=o.t);for(let i=0;i<24&&!(o.kinds&&known());i++){await sleep(50);if(this.closed||o.done)return}this.verdict(s)}
  /** Whoever has most of the others against it goes, and if that is the host itself, the heir takes over. A name is only given when at least two devices agree and they are the majority. */
  verdict(s){const o=this.odd.get(s),net=this.net;if(!o||o.done||this.closed)return;o.done=true;if(!net.live)return;const here=(p,k)=>k!==this.seat&&p.on&&p.play,same=net.peers.filter((p,k)=>here(p,k)&&!this.odd.has(k)&&p.same>=o.t).length,odd=net.peers.filter((p,k)=>here(p,k)&&this.odd.has(k)).length;
    if(odd>same+1){this.end('sync');return}this.links.get(s)?.send({k:'odd',t:o.t,sum:net.sums.get(o.t)});if(same&&same+1>odd)this.foul(s,!!o.kinds?.includes('hp'),o.t,net.split.find(p=>p.s===s&&p.t===o.t)?.theirs);this.lose(s)}
  /** Everybody gets to know who was taken out of the match, and why. */
  foul(s,hp,t,sum){if(this.fouls.has(s))return;this.fouls.add(s);if(this.host)for(const[k,l]of this.links)if(k!==s)l.send({k:'foul',s,hp,t,sum});(this.warn||this.say)(this.names[s]+(hp?'的血量或傷害數值異常，已移出對戰，由機器人接手':'的對戰數值異常，已移出對戰，由機器人接手'))}
  // ---------------- leaving
  part(l){l.onlost=null;l.send({k:'bye'});setTimeout(()=>l.close(),400)}
  /** Nobody has heard from this seat for too long. */
  silent(s){if(!this.turning)this.lose(s)}
  /** A connection is gone. bye: the other side has said so. For the host that is one player less; for a guest it is the way to everybody. */
  lose(s,bye=false){const l=this.links.get(s);if(!l||this.closed)return;if(this.host&&this.odd.has(s)&&!this.odd.get(s).done&&this.net?.live){this.verdict(s);return}this.links.delete(s);this.part(l);this.lost.add(s);this.mute=!bye;const net=this.net;if(!net){if(this.seat)this.end('left');return}if(!net.live)return;
    if(this.host){net.drop(s);if(this.coming.has(s))this.coming.delete(s);this.settle();return}
    if(!net.playing){this.end('fill');return}if(this.party){this.turn(bye);return}net.onbot=null;net.solo();this.say('對手離開了，由機器人接手')}
  /** The host is gone: the heir goes on in its place, the others report to it. */
  async turn(bye){this.turning=true;const net=this.net,old=this.hub,others=net.players.map((u,s)=>u.human&&s!==this.seat&&s!==old?s:-1).filter(s=>s>=0);this.shut(this.ids[old]);const rid=()=>{const l=this.links.get(old);if(l){this.links.delete(old);l.onlost=null;setTimeout(()=>this.part(l),1000)}}; // when the two only disagree, the old host is still there
    if(this.heir!==this.seat&&others.length){const h=this.heir,l=this.spare.get(h);if(!l?.open){this.end('cut');return}this.spare.delete(h);rid();this.hub=h;this.heir=-1;net.follow(h);this.links.set(h,l);const b=net.report();this.wire(h,l);l.data(b);this.turning=false;return}
    for(const l of this.spare.values())l.send({k:'lost?'});for(let t=0;t<LATE+1500&&others.some(s=>!this.reports.has(s)&&this.spare.get(s)?.open);t+=50){await sleep(50);if(this.closed)return}
    const here=others.filter(s=>this.reports.has(s)&&this.spare.get(s)?.open);if(others.length&&!here.length&&!bye){this.end('cut');return} // nobody at all answers: it is this device that has lost the connection
    rid();net.lead(new Map(here.map(s=>[s,this.reports.get(s)])));this.hub=this.seat;this.heir=-1;this.reports.clear();for(const [s,l]of this.spare)if(here.includes(s)){this.links.set(s,l);this.wire(s,l)}else this.part(l);this.spare.clear();this.turning=false;this.told='';if(this.parted&&here.length)this.foul(old,!!this.odd.get(old)?.kinds?.includes('hp'));this.parted=false;this.settle();this.say('你接手成為主機');
    if(here.length){const l=await Promise.all([...this.links.values()].map(l=>l.measure().catch(()=>0))),d=delayForAll(l);if(this.closed)return;net.slower(d);for(const l of this.links.values())l.send({k:'delay',d})}}
  /** The match cannot go on for this device. */
  end(reason){if(this.closed)return;if(reason==='cut'&&this.parted)reason='sync';this.leave();this.over(reason)}
  leave(){this.closed=true;for(const l of[...this.links.values(),...this.spare.values()])this.part(l);for(const c of this.coming.values())if(![...this.links.values()].includes(c.l))this.part(c.l);this.links.clear();this.spare.clear();this.coming.clear()}
  // ---------------- newcomers, on the host
  /** Somebody from the lobby wants one of the free places. id: account, checked by the lobby service. note: how to reach the device. */
  async join(id,card,note){const net=this.net,no=()=>this.signal(id,{no:1});if(!this.party||!this.host||!net?.live||this.closed||typeof id!=='string'||[...this.coming.values()].some(c=>c.id===id))return;
    const seat=net.players.findIndex((u,s)=>!u.human&&!net.peers[s].on&&!this.coming.has(s));if(seat<0||this.ban.includes(id)||net.players.some((u,s)=>u.human&&this.ids[s]===id)){no();return}
    card=cleanCard(card);const l=this.dial({call:false,room:850,signal:n=>this.signal(id,n)}),c={id,l};this.coming.set(seat,c);l.note(note);const mine=()=>this.coming.get(seat)===c;
    try{await l.ready;const trip=await l.measure();if(!mine()||!this.host){this.part(l);return}const d=delayForAll([trip,...[...this.links.values()].map(l=>l.rtt||0)]);this.links.set(seat,l);this.wire(seat,l);let asked=0,busy=false;
      l.on('log',async m=>{if(!mine()||busy||++asked>40)return;busy=true;const {from,to,bytes}=net.log.cut(Math.max(0,m.from|0)),z=packs&&bytes.length?await pour(bytes,CompressionStream):bytes;l.send({k:'log',from,to,n:z.length,z:packs});for(let i=0;i<z.length;i+=PIECE)l.data(z.slice(i,i+PIECE));busy=false});
      l.on('live',m=>mine()&&l.send({k:'live',ok:net.watch(seat,m.from|0)}));l.on('sit',()=>{if(!mine())return;this.who[seat]=kindOf(card);net.sit(seat,card.name,card.auto,d)});
      l.send({k:'welcome',seat,seed:this.seed,mode:this.mode,hub:this.seat,d,name:card.name,auto:card.auto,cards:this.cards,ids:this.ids,ban:this.ban,who:this.who});
      setTimeout(()=>mine()&&this.lose(seat),300000)}catch{if(mine()){this.coming.delete(seat);this.part(l)}}}
  // ---------------- newcomers, on their own device
  /** Asks a running match for its place. Resolves with everything the match page needs to build the Room. */
  static async enter({dial,card,signal,listen}){let taken;const no=new Promise((_,j)=>{taken=j}),l=dial({call:true,room:850,signal:n=>signal(0,n)});no.catch(()=>{});listen(n=>n?.no?taken(Error('taken')):l.note(n));
    const come=new Promise(r=>l.on('welcome',r));l.on('bye',()=>taken(Error('left')));try{await Promise.race([l.ready,no]);const m=await Promise.race([come,no,sleep(20000).then(()=>{throw Error('late')})]);
      const cards=Array.isArray(m.cards)?m.cards.slice(0,10).map(cleanCard):[],N=cards.length,at=v=>Number.isInteger(v)&&v>=0&&v<N;const M=modeOf(m.mode);if(M.id!==m.mode||!M.drop||N>placesOf(M)||N<2||!at(m.seat)||!at(m.hub)||m.seat===m.hub)throw Error('welcome');const who=kinds(m.who,cards.map(kindOf));who[m.seat]=kindOf(cleanCard(card));cards.forEach((c,i)=>{c.dev=who[i]&8?'pc':'phone';c.fl=who[i]&7}); // the places may have changed hands since the cards were dealt
      return{link:l,cards,seat:m.seat,hub:m.hub,seed:m.seed>>>0,d:Math.max(3,Math.min(10,m.d|0)),name:cleanCard({name:m.name}).name,auto:m.auto===true,ids:ids(m.ids),ban:ids(m.ban),mode:M.id,party:true}}catch(e){l.ready.catch(()=>{});try{l.close()}catch{}throw e}}
  /** Computes the match up to now, then takes over. ready(): called when only the last moments are missing; the page builds its picture there. progress(0..1). */
  async catchUp(S,players,{ready,progress,slice=24}){const l=this.links.get(this.hub),net=this.start(S,players,this.d,{join:true}),pause=()=>sleep(0);net.name=this.name;net.auto=this.auto;this.quiet=true;this.wire(this.hub,l);let last=null,parts=[],have=0,done,first=0;
    const fail=()=>{if(this.closed)throw Error('closed')},ask=(k,f)=>new Promise((r,j)=>{done=r;l.on(k,f);l.send({k,from:net.tick});setTimeout(()=>j(Error('late')),30000)});l.ondata=b=>{if(!last)return;parts.push(b);have+=b.length;if(have>=last.n){const m=last;last=null;done(m)}};
    const fetch=async()=>{last=null;parts=[];have=0;const m=await ask('log',m=>{if(m.n>=0&&m.n<8e6&&m.to>=m.from&&m.from<=net.tick&&m.from%30===0){if(m.n)last=m;else done(m)}});const b=new Uint8Array(have);let i=0;for(const p of parts){b.set(p,i);i+=p.length}return{from:m.from,steps:m.to-m.from,bytes:m.z&&b.length?await pour(b,DecompressionStream):b}};
    const live=async()=>{for(;;){const {from,steps,bytes}=await fetch();fail();first=first||from+steps;let t=performance.now();for(const _ of net.replay(bytes,from,steps)){S.ev.length=0;if(performance.now()-t>slice){progress(Math.min(1,net.tick/first));await pause();fail();t=performance.now()}}if(!net.live)throw Error('over');
      if(steps<90&&(await ask('live',m=>done(m))).ok)return}};
    const near=async gap=>{let t=performance.now(),idle=t;while(net.next-net.tick>gap||!net.rows.size){if(net.can()){net.step();S.ev.length=0;idle=performance.now()}else{net.wait(.016);await sleep(16)}if(net.broken||performance.now()-idle>9000)throw Error('broken');if(performance.now()-t>slice){await pause();fail();t=performance.now()}}};
    await live();await near(3);if(ready){await ready();fail();await live()}await near(3);this.quiet=false;l.send({k:'sit'});
    for(let t=performance.now(),b=t;!net.playing;){const now=performance.now();if(net.can()){net.step();S.ev.length=0}else{net.wait((now-b)/1000);await sleep(8)}b=now;fail();if(!net.live||now-t>12000)throw Error('late')}
    this.follow(this.heir);return net}
}
export { delayFor };
