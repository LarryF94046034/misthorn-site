// Direct connection between two devices (WebRTC data channels); in a match with more players every guest has one to the host. The lobby app only carries the
// "here is how to reach me" notes, see godot/core/duel.gd.
// Two channels: `ctl` is reliable and carries rare messages as objects; `fast` may lose packets, which the lockstep in duel.js repairs by itself.
const GATHER=2500; // ms to collect addresses before the note is sent; one complete note is cheaper to pass on than many small ones
const ENOUGH=300;  // ms more after the first way through the relay: networks that swallow one of its other ways would make everybody wait for the full time
// A browser's own description is 1 to 3 KB, but all notes of a host have to fit into 4 KB. So only what differs is sent: name, password, fingerprint and addresses.
const TYP={host:'h',srflx:'s',relay:'r'},KIND={h:'host',s:'srflx',r:'relay'},PRI={h:2113937151,s:1677729535,r:33562367};
/** Description -> note. room: characters it may take. The best address of each kind goes first, so that a short note still offers every way in. */
export function pack(sdp,room=1000){const g=r=>r.exec(sdp)?.[1]||'',l=[...sdp.matchAll(/^a=candidate:\S+ 1 udp (\d+) (\S+) (\d+) typ (\w+)/gim)].filter(m=>TYP[m[4]]).sort((a,b)=>b[1]-a[1]).map(m=>TYP[m[4]]+m[2]+' '+m[3]);
  const first=['h','s','r'].map(k=>l.find(c=>c[0]===k)).filter(Boolean),n={u:g(/^a=ice-ufrag:(\S+)/m),p:g(/^a=ice-pwd:(\S+)/m),f:g(/^a=fingerprint:sha-256 (\S+)/im).replaceAll(':','').toUpperCase(),c:[]};
  for(const c of new Set([...first,...l])){n.c.push(c);if(JSON.stringify(n).length>room){n.c.pop();break}}return n}
/** Note -> description, or null. Every part is checked: the note was written by a stranger and must not add lines of its own. */
export function unpack(n,type){if(!n||typeof n!=='object'||!/^[\w+/-]{4,64}$/.test(n.u)||!/^[\w+/-]{22,128}$/.test(n.p)||!/^[0-9A-F]{64}$/.test(n.f)||!Array.isArray(n.c))return null;
  const c=n.c.slice(0,24).map(x=>/^([hsr])([\da-f.:]{3,45}|[\da-f-]{36}\.local) (\d{1,5})$/i.exec(x)).filter(m=>m&&m[3]>0&&m[3]<65536).map(([,k,ip,port],i)=>`a=candidate:${i+1} 1 udp ${PRI[k]-i} ${ip} ${port} typ ${KIND[k]}${k==='h'?'':' raddr 0.0.0.0 rport 0'}`);
  return{type,sdp:['v=0','o=- 1 2 IN IP4 127.0.0.1','s=-','t=0 0','a=group:BUNDLE 0','m=application 9 UDP/DTLS/SCTP webrtc-datachannel','c=IN IP4 0.0.0.0',...c,'a=ice-ufrag:'+n.u,'a=ice-pwd:'+n.p,'a=fingerprint:sha-256 '+n.f.match(/../g).join(':'),'a=setup:'+(type==='offer'?'actpass':'active'),'a=mid:0','a=sctp-port:5000','a=max-message-size:262144',''].join('\r\n')}}
/** The one with `call` writes the first note, the other answers. signal(note) hands a note to the other side; feed what arrives into note(). Rejects when no connection comes about in `limit` ms. */
export function connect({call,ice,signal,limit,room}){
  const pc=new RTCPeerConnection({iceServers:ice||[]}),on={},link={open:false,rtt:0,onfast:null,ondata:null,onlost:null,on:(k,f)=>on[k]=f,
    send(m){if(ctl.readyState==='open')ctl.send(JSON.stringify(m))},
    /** Bytes on the reliable channel, in order with the messages. */data(b){if(ctl.readyState==='open')ctl.send(b)},fast(s){if(fast.readyState==='open'&&fast.bufferedAmount<65536)fast.send(s)},close(){link.onlost=null;done=true;pc.close()}};
  // both sides create the channels under agreed numbers, so neither has to wait for the other to announce them
  const ctl=pc.createDataChannel('ctl',{negotiated:true,id:0}),fast=pc.createDataChannel('fast',{negotiated:true,id:1,ordered:false,maxRetransmits:0});fast.binaryType=ctl.binaryType='arraybuffer';let done=false,ok,no;
  const ready=new Promise((r,j)=>{ok=r;no=j}),timer=setTimeout(()=>fail('timeout'),limit);
  const fail=w=>{if(done)return;clearTimeout(timer);if(link.open){done=true;link.onlost?.()}else{done=true;pc.close();no(Error(w))}};
  const opened=()=>{if(link.open||ctl.readyState!=='open'||fast.readyState!=='open')return;link.open=true;clearTimeout(timer);ok(link)};ctl.onopen=fast.onopen=opened;ctl.onclose=()=>fail('closed');pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')fail('failed')};
  ctl.onmessage=e=>{if(e.data instanceof ArrayBuffer){link.ondata?.(new Uint8Array(e.data));return}let m;try{m=JSON.parse(e.data)}catch{return}if(!m||typeof m!=='object')return;if(m.k==='ping')link.send({k:'pong',t:m.t});else if(Object.hasOwn(on,m.k))on[m.k](m)};fast.onmessage=e=>e.data instanceof ArrayBuffer&&link.onfast?.(new Uint8Array(e.data));
  const gathered=()=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();let g=0;const end=()=>{clearTimeout(t);clearTimeout(g);r()},t=setTimeout(end,GATHER),relayed=()=>{g||=setTimeout(end,ENOUGH)};
    if(/ typ relay/.test(pc.localDescription?.sdp))relayed();pc.addEventListener('icecandidate',e=>{if(e.candidate?.type==='relay')relayed()});pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete')end()})});
  const tell=async()=>{await gathered();if(!done)signal(pack(pc.localDescription.sdp,room))};
  if(call)pc.setLocalDescription().then(tell).catch(()=>fail('offer'));let heard=false;
  /** The other side's note. Repeats are ignored. */
  link.note=async n=>{const d=!done&&!heard&&unpack(n,call?'answer':'offer');if(!d)return;heard=true;try{await pc.setRemoteDescription(d);if(!call){await pc.setLocalDescription();await tell()}}catch{fail('note')}};
  /** Round trip in ms, the middle one of seven. */
  link.measure=async()=>{const l=[];on.pong=m=>{l.push(performance.now()-m.t)};for(let i=0;i<7;i++){link.send({k:'ping',t:performance.now()});await new Promise(r=>setTimeout(r,90))}await new Promise(r=>setTimeout(r,150));return link.rtt=l.length?l.sort((a,b)=>a-b)[l.length>>1]:300};
  link.ready=ready;return link}
