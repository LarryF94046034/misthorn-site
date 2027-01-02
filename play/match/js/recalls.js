// What going back to the spring looks like: sixty effects, thirty plain and thirty legendary ones. Appearance only, the four seconds and the rules are the same for everybody.
// Each has two recipes in the words of fxdata3.js: `rc_<id>` while the hero stands and waits, cut short when it is interrupted, and `ra_<id>` where it leaves and where it arrives.
// Name, price and text belong to the mall: godot/data/shop.json, `recalls`. The lobby plays the same recipes (battle.json).
// The ORDER counts: other players hear only the number of an effect (1 = the first one). New ones go to the end.
export const RECALL_SECS=4;
const G='#ffd86a',W='#ffffff';
const h=o=>['emit',{w:'h',...o}],every=(rate,...steps)=>['loop',{D:1,rate:rate<8?rate:Math.round(rate*1.7),do:steps}],late=(wait,[k,o])=>[k,{...o,wait}];
// on the ground: kind of marking, radius, colour
const ring=(k,r,c,a=1)=>['ring',{k,r,c,D:1,F:1,a}];
// the ways particles move. t: 0 dot 1 spark 2 smoke 3 star 4 leaf 5 ring 6 flame 7 petal
const rise=(t,c,c1,o={})=>h({y:.1,r:1,t,s:.38,s1:.08,up:3.2,up0:1.4,v:.2,life:1.05,c,c1,glow:1.8,...o});
const swirl=(t,c,c1,o={})=>h({y:.2,r:1.2,h:1.9,orbit:1,v:3.2,v0:2.2,drag:.5,up:.9,life:.85,t,s:.36,s1:.08,spin:4,c,c1,glow:1.7,...o});
const fall=(t,c,c1,o={})=>h({y:3.3,r:1.3,t,s:.26,s1:.16,up:-1.7,up0:-2.6,drag:.2,v:.3,life:1.35,spin:3,c,c1,glow:1.6,...o});
const gather=(t,c,c1,o={})=>h({y:.2,h:2,r:2.1,suck:2,drag:1.6,t,s:.24,s1:.05,life:.65,c,c1,glow:2,...o});
const streak=(c,c1,o={})=>h({y:.1,r:1,t:1,st:1,s:.13,up:7,up0:4,v:.1,drag:.6,life:.5,c,c1,glow:2.3,...o});
// arriving and leaving
const boom=(t,c,c1,o={})=>h({y:.9,n:24,t,s:.36,s1:.06,v:6,v0:2,up:4,up0:.5,life:.75,spin:4,c,c1,glow:2,...o});
const wave=(r,c,dur=.5)=>['shock',{w:'h',r,c,dur}],beam=(r,H,c,dur=.9)=>['pillar',{w:'h',r,h:H,c,dur}];
const puff=(c,n=10)=>['dust',{w:'h',n,r:.7,c,v:3,s:1}];
// models around the hero: up = metres they climb, bob = how far they float up and down, yaw = where they look (-1.57 along their way), g = how much of their own colour they give off
const fly=(p,n,r,y,size,turn,o={})=>['stand',{w:'h',p,n,r,y,size,turn,D:1,F:1,sink:.3,g:.35,...o}],one=(p,y,size,o={})=>['stand',{w:'h',p,n:1,r:0,y,size,D:1,F:1,yaw:0,sink:.3,...o}];
const pop=(p,n,r,y,size,dur=.9,o={})=>['stand',{w:'h',p,n,r,y,size,dur,sink:.35,g:.4,...o}];
const AHEAD=-1.571;
const PLAIN={
 leafwind:[[ring('root',1.6,'#b8e060'),every(26,swirl(4,'#b8e060','#d8902a',{add:0,glow:1}))],[boom(4,'#b8e060','#d8902a',{add:0,glow:1,grav:4}),wave(2.6,'#d8f09a')]],
 petalrain:[[ring('garden',1.7,'#ffb0d0'),every(20,fall(7,'#ffc0dc','#ff8ab8',{add:.2}))],[boom(7,'#ffc0dc','#ff8ab8',{add:.2,n:28,v:4}),wave(2.6,'#ffd8e8')]],
 bubbles:[[ring('rain',1.6,'#8fe0ff'),every(16,rise(5,'#c8f4ff','#6ac8ff',{s:.16,s1:.5,up:2,life:1.3}))],[boom(5,'#c8f4ff','#6ac8ff',{s:.2,s1:.7,v:3.5,n:18}),wave(2.4,'#c8f4ff'),wave(1.5,W,.3)]],
 softsnow:[[ring('fill',1.7,'#dcecff',.8),every(20,fall(0,W,'#c8e4ff',{s:.15,s1:.1}))],[boom(0,W,'#c8e4ff',{s:.2,n:30,v:4}),puff('#e8f4ff',12),wave(2.6,'#e8f4ff')]],
 embers:[[ring('fill',1.5,'#ff8a3a',.6),every(26,rise(6,'#ffc860','#ff3a06',{s:.42,s1:.06}))],[boom(6,'#ffc860','#ff3a06',{s:.8,n:20,v:4.5}),wave(2.6,'#ffb060')]],
 starlit:[[ring('circle',1.6,'#ffe9a8'),every(18,rise(3,'#fff4c0','#ffc84a',{s:.34,s1:0}))],[boom(3,'#fff4c0','#ffc84a',{s:.5,s1:0}),beam(1,5,'#ffe9a8')]],
 morningmist:[[ring('unit',1.7,'#c8e8dc'),every(12,h({y:.1,r:1.2,t:2,s:.8,s1:1.9,v:.5,up:.9,life:1.4,c:'#dcf0e8',a:.4,add:.2,spin:.6}))],[h({y:.4,n:16,r:.7,t:2,s:.9,s1:2.6,v:2.6,up:1,life:1,c:'#dcf0e8',a:.55,add:.2}),wave(3,'#c8e8dc',.7)]],
 firefly:[[ring('garden',1.5,'#d0f06a',.8),every(11,h({y:.4,r:1.7,h:1.8,s:.2,s1:.02,orbit:1,v:1,v0:.3,up:.5,up0:-.3,life:1.5,c:'#e8ff8a',c1:'#8ac83a',glow:2.6}))],[boom(0,'#e8ff8a','#8ac83a',{s:.24,v:3.5,n:26,life:1.1,glow:2.6}),wave(2.2,'#d0f06a')]],
 raindrop:[[ring('rain',1.9,'#5ab8f0'),every(24,fall(1,'#a8e0ff','#5ab8f0',{st:1,s:.11,up:-7,up0:-9,life:.42}))],[boom(0,'#a8e0ff','#3a8ad8',{s:.26,up:7,grav:15,n:28}),wave(2.8,'#a8e0ff'),late(.14,wave(2,'#ffffff',.4))]],
 golddust:[[ring('spiral',1.6,'#ffc84a'),every(26,gather(0,'#ffe9a0','#ffb02a',{s:.18}))],[boom(3,'#ffe9a0','#ffb02a',{s:.4,s1:0,n:28}),beam(.9,4.5,'#ffc84a'),wave(2.4,'#ffe9a0')]],
 static:[[ring('circle',1.5,'#8ab8ff',.8),every(14,h({y:.3,r:1,h:1.7,n:2,t:1,st:1,s:.15,v:4,v0:1,life:.2,c:'#e8f0ff',c1:'#5a8aff',glow:3}))],[['bolt',{w:'sky',c:'#8ab8ff',s:.8}],['sparks',{w:'h',n:18,c:'#e8f0ff',c1:'#5a8aff',v:9}],wave(2.4,'#a8c8ff')]],
 moonpillar:[[ring('circle',1.7,'#b8b0ff',.8),every(.9,['pillar',{w:'h',r:1.15,h:6,c:'#b8b0ff',dur:1.5,F:1}]),every(10,rise(0,'#e8e4ff','#9a8aff',{s:.18}))],[beam(1.4,8,'#c8c0ff',1.1),boom(0,'#e8e4ff','#9a8aff',{s:.24}),wave(2.6,'#c8c0ff')]],
 sunbeam:[[ring('unit',1.6,'#ffd86a'),every(.9,['pillar',{w:'h',r:1.05,h:5.5,c:'#ffd070',dur:1.5,F:1}]),every(12,streak('#fff4c0','#ffb84a',{up:4,up0:2}))],[beam(1.3,8,'#ffd86a',1.1),boom(1,'#fff4c0','#ffb84a',{st:1,s:.18,v:9}),wave(2.8,'#ffe9a8')]],
 vines:[[ring('root',1.9,'#6ac85a'),['stand',{w:'h',p:'cane',n:5,r:1.15,size:.5,D:1,lean:.3,F:1}],every(9,rise(4,'#c8f07a','#6ab84a',{add:0,glow:1,s:.24}))],[boom(4,'#c8f07a','#5aa83a',{add:0,glow:1,grav:5}),wave(2.6,'#a8e07a'),['crack',{w:'h',r:1.7,c:'#8ae06a',dur:1.4}]]],
 spores:[[ring('garden',1.6,'#c88aff'),every(14,rise(0,'#e8c0ff','#8a5ae0',{s:.16,s1:.34,up:1.3,life:1.5}))],[boom(2,'#d8b0ff','#8a5ae0',{s:.5,s1:1.6,a:.6,v:3,n:14}),boom(0,'#f0d8ff','#a86af0',{s:.2,n:18}),wave(2.4,'#d8b0ff')]],
 surf:[[ring('spiral',1.7,'#4ab8e8'),every(28,swirl(0,'#c8f6ff','#2a8ad8',{r:1.4,h:.7,s:.4,v:4.4,v0:3.2}))],[boom(0,'#c8f6ff','#2a8ad8',{s:.42,up:8,grav:15,n:30}),wave(3,'#a8ecff'),puff('#dcfaff',8)]],
 dustdevil:[[ring('spiral',1.6,'#d8a860',.7),every(14,h({y:.1,r:1,orbit:1,h:.6,t:2,s:.4,s1:1.1,v:3.6,v0:2.4,up:2,up0:.6,life:.75,c:'#d8b080',a:.5,add:.05,spin:1}))],[puff('#d8b080',22),['crack',{w:'h',r:1.6,c:'#ffc878',dur:1.5}],wave(2.6,'#f0d0a0')]],
 lavender:[[ring('garden',1.8,'#b8a0ff'),every(18,rise(7,'#c8b0ff','#8a78e0',{add:.2,s:.24,spin:4,up:2}))],[boom(7,'#c8b0ff','#8a78e0',{add:.2,n:26}),wave(2.4,'#d8c8ff')]],
 mintbreeze:[[ring('unit',1.6,'#7af0c8'),every(5,['slash',{w:'h',y:.7,r:1.5,ang:2.6,rya:1,rtilt:.25,c:'#e8fff6',c2:'#5ad8b0',dur:.42,F:1}]),every(8,swirl(4,'#b8ffe0','#5ad8b0',{s:.2}))],[['slash',{w:'h',n:4,y:.5,r:2,ang:3.2,dya:1.57,delay:.05,c:'#e8fff6',c2:'#5ad8b0',dur:.4}],wave(2.8,'#b8ffe0')]],
 maple:[[ring('root',1.6,'#ff9a4a'),every(20,fall(4,'#ff8a3a','#d83a1a',{add:0,glow:1.1,spin:6,s:.3}))],[boom(4,'#ffa04a','#d83a1a',{add:0,glow:1.1,n:30,grav:4}),wave(2.6,'#ffb878')]],
 inkwash:[[ring('spiral',1.7,'#5a6a88',.8),every(16,h({y:.1,r:1.1,orbit:1,h:1.2,t:2,s:.3,s1:1,v:2.4,up:.7,life:.9,c:'#1c2434',a:.7,add:0}))],[h({y:.6,n:20,r:.4,t:2,s:.5,s1:1.7,v:4,v0:1,up:2,life:.8,c:'#1c2434',a:.8,add:0}),['slash',{w:'h',n:2,y:1,r:2.1,ang:3.6,dya:3.1,delay:.08,c:'#dce4f4',c2:'#2a3850',dur:.45}],wave(2.6,'#8a9ab8')]],
 silkweb:[[ring('web',1.9,'#e8ecff'),every(16,gather(1,W,'#a8b4e8',{st:1,s:.09}))],[['ring',{w:'h',k:'web',r:2.5,c:'#e8ecff',dur:1.2}],boom(1,W,'#a8b4e8',{st:1,s:.12,v:8}),wave(2.2,'#dce4ff')]],
 sugar:[[ring('unit',1.6,'#ff9ad0'),every(9,rise(0,'#ff9ad0','#ffd0ea',{s:.2})),every(9,rise(0,'#8af0e0','#d0fff6',{s:.2})),every(9,rise(0,'#ffe08a','#fff6d0',{s:.2}))],[boom(0,'#ff9ad0','#ffd0ea',{n:14}),boom(0,'#8af0e0','#d0fff6',{n:14}),boom(0,'#ffe08a','#fff6d0',{n:14}),wave(2.4,'#ffc8e6')]],
 northlight:[[ring('fill',1.7,'#5af0c0',.5),every(4,['slash',{w:'h',y:1.2,r:1.7,ang:3.8,rya:1,rtilt:.12,h:.9,c:'#b8ffe8',c2:'#8a6aff',dur:.75,F:1}]),every(10,rise(0,'#8affd8','#8a6aff',{s:.2}))],[beam(1.5,7,'#6af0c8',1),beam(.8,8,'#a08aff',1.2),wave(2.8,'#8affd8')]],
 tremor:[[every(1.9,['crack',{w:'h',r:1.8,c:'#ffb45a',dur:1.7}]),every(9,h({y:.1,r:1.3,t:2,s:.4,s1:1.1,v:.6,up:.7,life:.9,c:'#b8a184',a:.5,add:.05,spin:1})),every(12,h({y:.1,r:1.3,s:.18,s1:.12,up:3,up0:1.5,grav:5,v:.3,life:.9,c:'#6a5a48',add:0}))],[['crack',{w:'h',r:2.4,c:'#ffb45a',dur:2}],puff('#b8a184',18),['stand',{w:'h',p:'rock',n:6,r:1.6,size:.45,dur:.7,lean:.4,sink:.35}],wave(2.8,'#ffd8a0')]],
 halos:[[ring('circle',1.4,'#ffe9b0',.7),every(2.6,h({y:.1,t:5,s:1.7,s1:1.2,up:1.7,up0:1.6,drag:.1,v:0,life:1.2,c:'#fff0c0',c1:'#ffc86a',glow:1.6,rot:0}))],[wave(3,'#ffe9b0',.6),late(.12,wave(2.4,W,.5)),late(.24,wave(1.8,'#ffc86a',.4)),beam(.8,4.5,'#ffe9b0')]],
 shootingstars:[[ring('circle',1.8,'#8a9aff',.8),every(9,h({y:3.6,r:1.9,t:1,st:1,s:.2,dir:.8,spread:.1,v:4,up:-6,up0:-7,drag:.1,life:.55,c:'#fffbe0',c1:'#8a9aff',glow:2.8}))],[boom(3,'#fffbe0','#8a9aff',{s:.5,s1:0}),boom(1,W,'#8a9aff',{st:1,s:.16,v:10}),wave(2.8,'#b8c4ff')]],
 rime:[[ring('web',1.5,'#c8ecff',.9),['stand',{w:'h',p:'snow',n:5,r:1.3,size:.38,D:1,lean:.3,F:1}],every(12,rise(3,'#e8faff','#8ad8ff',{s:.26,s1:0,up:1.8}))],[boom(3,'#e8faff','#8ad8ff',{s:.4,s1:0}),['crack',{w:'h',r:1.9,c:'#a8e8ff',dur:1.5}],wave(2.6,'#dcf6ff')]],
 amber:[[ring('garden',1.7,'#ffb04a'),every(20,gather(0,'#ffd88a','#e07a1a',{s:.3})),every(6,rise(5,'#ffd88a','#e07a1a',{s:.14,s1:.36,up:1.4}))],[boom(5,'#ffd88a','#e07a1a',{s:.2,s1:.7,n:14}),boom(0,'#ffe9b8','#e07a1a',{s:.28}),wave(2.6,'#ffc878')]],
 umbra:[[ring('spiral',1.8,'#7a4ae0'),every(12,h({y:.1,r:1.2,t:6,s:.7,s1:.1,up:2.2,up0:.8,v:.3,life:.8,c:'#3a2068',c1:'#1a0c34',a:.9,add:.1})),every(9,rise(0,'#c88aff','#5a2ad0',{s:.16}))],[h({y:.6,n:18,r:.4,t:6,s:1,s1:.2,v:4,up:3,life:.7,c:'#4a2a88',c1:'#1a0c34',a:.9,add:.15}),boom(1,'#d8a8ff','#6a3ae0',{st:1,s:.16,v:9}),wave(2.6,'#a87af0')]]};
const LEGEND={
 phoenix:[[ring('circle',2.1,'#ff9a3a'),fly('firebird',2,1.75,1.1,.85,2.6,{yaw:AHEAD,up:1.3,bob:.15,g:.50}),fly('feather',6,1.15,.1,.62,-1.1,{lean:.35,g:.45}),every(26,swirl(6,'#ffd070','#ff3a06',{s:.6,r:1.5})),late(3,['pillar',{w:'h',r:1.5,h:8,c:'#ff8a3a',dur:1.2,F:1}])],
  [one('firebird',1,2,{dur:1.1,up:4,g:.65,D:undefined}),boom(6,'#ffd070','#ff3a06',{n:40,s:1,v:7}),beam(1.7,9,'#ff9a3a',1.2),wave(3.6,'#ffc070',.6),['flash',{c:'#ff9a3a',i:60}]]],
 azuredragon:[[ring('spiral',2.2,'#3ad8b0'),fly('drake',2,1.7,.4,.95,2.4,{yaw:AHEAD,up:1.9,bob:.18}),every(22,swirl(0,'#a8ffe4','#2a9a7a',{r:1.8,s:.3})),every(8,rise(3,'#ffe9a0',G,{s:.3,s1:0}))],
  [pop('drake',1,0,.6,1.9,1.2,{up:5,yaw:1.25}),beam(1.6,9,'#5af0c8',1.2),boom(0,'#a8ffe4','#2a9a7a',{n:36,v:7}),wave(3.6,'#8affdc',.6),['flash',{c:'#5af0c8',i:55}]]],
 galaxy:[[ring('circle',2.3,'#a88aff'),ring('spiral',1.7,'#6ac8ff',.7),fly('planet',1,1.8,1.2,.7,1.7,{bob:.2}),fly('moonlet',2,1.35,1.8,.5,-2.5,{bob:.15,g:.45}),every(24,swirl(3,W,'#a88aff',{r:2,h:2.4,s:.24,s1:0}))],
  [pop('planet',3,1.7,1.2,.6,.9,{turn:5}),boom(3,W,'#a88aff',{n:40,s:.5,s1:0,v:7}),beam(1.3,9,'#a88aff',1.2),wave(3.6,'#c8b8ff',.6),late(.15,wave(2.6,'#6ac8ff',.6))]],
 skywhale:[[ring('rain',2.3,'#5ab8ff'),fly('whale',1,1.9,1.7,.95,1.5,{yaw:AHEAD,bob:.3}),every(14,rise(5,'#d8f6ff','#5ab8ff',{r:1.7,s:.18,s1:.6,up:2.2,life:1.4})),every(20,swirl(0,'#c8f4ff','#3a8ae0',{r:1.9,h:.5}))],
  [pop('whale',1,0,.4,1.7,1.2,{up:3.6,yaw:1.1}),boom(0,'#d8f6ff','#3a8ae0',{n:40,up:10,grav:16,s:.5}),wave(3.8,'#a8e4ff',.7),late(.15,wave(2.8,W,.5)),beam(1.5,6,'#6ac8ff')]],
 koipond:[[ring('rain',2.2,'#6ae0f0'),fly('koi',3,1.5,.55,.85,2.1,{yaw:AHEAD,bob:.28}),pop('lotus',4,2.05,0,.36,0,{dur:undefined,D:1,F:1}),every(16,swirl(0,'#dcfcff','#4ac0e0',{r:1.7,h:.4,s:.3})),every(7,fall(7,'#ffd0e0','#ff9ab8',{add:.2}))],
  [pop('koi',5,1.3,.3,.9,1,{up:2.4,turn:4,yaw:AHEAD}),boom(0,'#dcfcff','#4ac0e0',{n:34,up:9,grav:15}),boom(7,'#ffd0e0','#ff9ab8',{add:.2,n:18}),wave(3.4,'#b8f6ff',.6)]],
 butterflies:[[ring('garden',2.1,'#ff9ae0'),fly('bfly',5,1.5,.6,.72,1.6,{yaw:AHEAD,up:1,bob:.35,g:.50}),fly('bfly',3,.95,1.7,.5,-2.1,{yaw:-AHEAD,bob:.25,g:.60}),every(18,rise(0,'#ffd0f4','#a88aff',{r:1.6,s:.18}))],
  [pop('bfly',9,1.2,.7,.7,1.2,{up:3,turn:3,yaw:AHEAD,g:.55}),boom(7,'#ffc0ec','#a88aff',{add:.4,n:30}),wave(3.2,'#ffc8f0',.6),beam(1.1,6,'#ffa8e8')]],
 clockwork:[[ring('circle',2.3,'#ffcf6a'),one('dial',.12,1.75,{spin:-1.6,g:.40}),fly('cog',3,1.75,1.1,.7,1.1,{bob:.12,roll:1.571}),every(16,h({w:'h',y:.4,r:1.8,h:1.4,t:1,st:1,s:.12,v:2,up:2,life:.4,c:'#fff0b0',c1:'#e8923a',glow:2.4}))],
  [one('dial',.2,2.4,{dur:.9,spin:14,D:undefined,g:.55}),pop('cog',5,1.6,.8,.7,.9,{up:2,turn:5}),['sparks',{w:'h',n:30,c:'#fff0b0',c1:'#e8923a',v:11}],wave(3.4,'#ffd88a',.6),beam(1.2,7,'#ffcf6a')]],
 skylanterns:[[ring('garden',2,'#ff9a4a'),fly('lampion',4,1.6,.3,.6,.7,{up:2.4,bob:.12,g:.55}),fly('lampion',3,1,1.5,.42,-.9,{up:1.6,bob:.12,g:.60}),every(16,rise(0,'#ffd88a','#ff6a2a',{r:1.7,s:.2,up:1.8,life:1.3}))],
  [pop('lampion',8,1.7,.4,.6,1.6,{up:5,turn:.8,g:.60}),boom(0,'#ffe0a0','#ff6a2a',{n:34,s:.26,v:4,life:1.2}),beam(1.2,7,'#ffa85a'),wave(3.2,'#ffc890',.6)]],
 swordrite:[[ring('circle',2.2,'#8ad0ff'),fly('sword',8,1.65,2.2,.85,1.5,{up:-.7}),every(18,streak(W,'#6ac0ff',{r:1.7})),every(2.2,['slash',{w:'h',y:1,r:1.9,ang:3.4,rya:1,rtilt:.3,c:W,c2:'#5ab0ff',dur:.4,F:1}])],
  [pop('sword',10,1.7,2.6,1,.9,{up:-1.5}),['slash',{w:'h',n:4,y:1,r:2.8,ang:4,dya:1.57,delay:.05,c:W,c2:'#5ab0ff',dur:.45}],['crack',{w:'h',r:2.6,c:'#8ad0ff',dur:1.8}],boom(1,W,'#6ac0ff',{st:1,s:.2,v:12,n:30}),wave(3.6,'#b8e4ff',.6)]],
 crystalbloom:[[ring('web',2,'#a8f0ff',.6),['stand',{w:'h',p:'shardlet',n:9,r:1.75,size:.9,D:1,lean:.4,F:1}],fly('shardlet',4,1.1,1.5,.42,2.2,{bob:.2,g:.60}),every(16,rise(3,W,'#6ad8ff',{r:1.7,s:.3,s1:0}))],
  [['stand',{w:'h',p:'shardlet',n:12,r:2.1,size:1.5,dur:1,lean:.6,sink:.35}],boom(3,W,'#6ad8ff',{n:36,s:.5,s1:0,v:7}),wave(3.6,'#c8f8ff',.6),beam(1.3,7,'#8ae8ff')]],
 grimoire:[[ring('circle',2.3,'#b06aff'),one('tome',2.75,1.05,{bob:.12,pitch:.95}),fly('card',6,1.6,.7,.5,-1.7,{bob:.2,g:.50}),every(20,gather(3,'#e8c8ff','#8a3af0',{r:2.4,s:.26})),every(6,rise(1,'#ffe9a8',G,{st:1,s:.12,up:5}))],
  [one('tome',1.5,1.9,{dur:1,up:2.4,pitch:.95,D:undefined,g:.55}),boom(3,'#e8c8ff','#8a3af0',{n:36,s:.5,s1:0}),beam(1.6,9,'#b06aff',1.2),wave(3.6,'#d8b0ff',.6),late(.15,wave(2.5,G,.5))]],
 stargate:[[ring('spiral',2.2,'#8a6aff'),one('gate',1.35,1.15,{spin:0,g:.55}),every(30,gather(1,'#d8c8ff','#5a3af0',{st:1,s:.14,r:2.6})),every(5,h({y:1.3,t:5,s:.2,s1:2,v:0,life:.7,c:'#a88aff',glow:1.4}))],
  [one('gate',1.35,1.6,{dur:.9,D:undefined,g:.75}),h({y:1.3,n:3,t:5,s:.4,s1:4,v:0,life:.6,c:'#c8b0ff',glow:2}),boom(1,W,'#8a6aff',{st:1,s:.22,v:13,n:34}),wave(3.6,'#c0b0ff',.6),['flash',{c:'#8a6aff',i:60}]]],
 abduction:[[ring('fill',1.8,'#6af0d8',.8),one('saucer',3.2,1.15,{bob:.15,spin:2}),every(1.4,['pillar',{w:'h',r:1.15,h:3.6,c:'#7af0dc',dur:1.1,F:1}]),every(18,rise(5,'#d8fff6','#4ad8c0',{s:.5,s1:.2,up:3.4,up0:2.6,r:.8})),late(1.4,['perch',{w:'h',h:.9,dur:2.6}])],
  [one('saucer',2.6,1.3,{dur:1.1,up:5,spin:12,D:undefined}),beam(1.7,5,'#7af0dc',1),boom(0,'#d8fff6','#ff8ad0',{n:32}),wave(3.4,'#a8fff0',.6)]],
 balloonride:[[ring('unit',1.9,'#ffb07a'),one('balloon',1.5,1.05,{up:.9,bob:.08,spin:.5}),late(1.2,['perch',{w:'h',h:.7,dur:2.8}]),every(9,h({y:.1,r:1.5,t:2,s:.6,s1:1.5,v:.8,up:.4,life:1.1,c:'#fff4ea',a:.5,add:.1})),every(9,rise(7,'#ffd0a0','#ff7a6a',{r:1.6,add:.2}))],
  [one('balloon',1.7,1.2,{dur:1.5,up:5,D:undefined}),h({y:.3,n:20,r:.8,t:2,s:.8,s1:2.4,v:4,up:1,life:.9,c:'#fff4ea',a:.6,add:.1}),boom(7,'#ffd0a0','#ff7a6a',{add:.2,n:26}),wave(3.2,'#ffd8b8',.6)]],
 parasols:[[ring('garden',2,'#ff7a8a'),one('parasol',2.1,1.15,{spin:2.4,bob:.08}),fly('parasol',4,1.75,.5,.55,1.3,{up:1.2,bob:.15}),every(22,fall(7,'#ffd0dc','#ff6a8a',{r:2,add:.2}))],
  [pop('parasol',7,1.6,.6,.7,1.2,{up:3.4,turn:4}),boom(7,'#ffd0dc','#ff6a8a',{add:.2,n:44,v:7}),wave(3.4,'#ffc0cc',.6),beam(1.1,6,'#ff9aa8')]],
 fatecards:[[ring('circle',2.1,'#9a6af0'),fly('card',10,1.6,.9,.62,2.5,{up:.7,bob:.14}),fly('card',5,.95,2,.4,-3,{g:.55}),every(14,swirl(3,'#ffe9a8','#9a6af0',{r:1.8,s:.26,s1:0}))],
  [pop('card',14,1.9,.8,.7,1,{turn:7,up:1.6}),boom(3,'#ffe9a8','#9a6af0',{n:32,s:.5,s1:0}),['slash',{w:'h',n:3,y:1,r:2.4,ang:4.4,dya:2.1,delay:.06,c:'#fff0c0',c2:'#7a3ae0',dur:.45}],wave(3.4,'#c8a8ff',.6)]],
 moonrabbit:[[ring('circle',2.1,'#fff0b0'),one('crescent',2.75,1.05,{bob:.1,g:.55}),fly('hare',3,1.6,0,.72,1.5,{yaw:AHEAD,bob:.32}),every(14,fall(3,'#fff8d8','#c8b8ff',{r:1.9,s:.26,s1:0}))],
  [pop('hare',5,1.6,.2,.8,1.1,{bob:.5,turn:3,yaw:AHEAD}),one('crescent',1.8,1.8,{dur:1.1,up:2,D:undefined,g:.65}),boom(3,'#fff8d8','#c8b8ff',{n:32,s:.5,s1:0}),beam(1.6,8,'#fff0b0',1.2),wave(3.4,'#fff0c0',.6)]],
 stormdrums:[[ring('circle',2.3,'#6a9aff'),fly('drum',6,1.65,1.4,.55,1.4,{bob:.1}),every(1.7,['bolt',{w:'sky',c:'#7aa8ff',s:.8}]),every(1.7,wave(2.2,'#a8c4ff',.4)),every(18,h({y:.2,r:1.6,h:2,t:1,st:1,s:.16,v:5,v0:1,life:.2,c:W,c1:'#5a8aff',glow:3}))],
  [['bolt',{w:'sky',c:'#7aa8ff',s:1.5}],late(.08,['bolt',{w:'sky',c:'#c8d8ff',s:1.2}]),pop('drum',6,1.8,1,.7,.8,{turn:4}),['crack',{w:'h',r:2.6,c:'#7aa8ff',dur:1.8}],['sparks',{w:'h',n:34,c:W,c1:'#5a8aff',v:13}],wave(3.8,'#b8ccff',.6),['flash',{c:'#8ab0ff',i:80}],['shake',{k:.2}]]],
 pirategold:[[ring('unit',2,'#ffc83a'),['stand',{w:'h',p:'coffer',n:3,r:1.65,size:.72,D:1,F:1,turn:.001}],fly('coin',7,1.35,1.1,.62,2.8,{bob:.35,g:.50}),every(20,rise(3,'#fff0a0','#ffb01a',{r:1.6,s:.28,s1:0}))],
  [pop('coin',14,1.5,.4,.75,1,{up:3.6,turn:6,g:.55}),pop('coffer',1,0,0,1.4,1,{yaw:0}),boom(3,'#fff0a0','#ffb01a',{n:44,s:.5,s1:0,up:8,grav:9}),wave(3.4,'#ffe08a',.6),beam(1.2,6,'#ffc83a')]],
 fireworks:[[ring('circle',2,'#ff8ad0'),every(3,h({y:3.1,r:1.4,n:18,t:1,st:1,s:.15,v:5,v0:3,up:3,up0:-2,grav:5,life:.6,c:'#ffe08a',c1:'#ff4a6a',glow:2.8})),every(2.4,h({y:2.6,r:1.8,n:16,t:3,s:.36,s1:0,v:4,v0:3,up:3,up0:-2,life:.7,c:'#a8f0ff',c1:'#5a7aff',glow:2.4})),every(26,streak('#fff0c0','#ff7a3a',{r:1.8,up:9}))],
  [...[0,.12,.24].map((w,i)=>late(w,h({y:1.6+i*.8,n:34,t:1,st:1,s:.2,v:10,v0:7,up:6,up0:-4,grav:6,life:.8,c:['#ffe08a','#a8f0ff','#ffb0e0'][i],c1:['#ff4a3a','#4a7aff','#c84aff'][i],glow:2.8}))),beam(1,8,'#ffd08a'),wave(3.6,'#ffe0b0',.6),['flash',{c:'#ffc08a',i:70}]]],
 starsong:[[ring('circle',2,'#ffd86a'),fly('note',5,1.5,.7,.62,1.7,{up:1.1,bob:.3,g:.50}),every(2,h({y:.2,t:5,s:1.2,s1:3.6,v:0,life:.8,c:'#ffb0e8',glow:1.3})),every(16,swirl(3,'#fff4c0','#ff8ad8',{r:1.8,s:.28,s1:0}))],
  [pop('note',9,1.5,.6,.75,1.1,{up:3,turn:3,g:.55}),wave(3.6,'#ffd86a',.6),late(.13,wave(3,'#ff9ae0',.6)),late(.26,wave(2.4,'#8ad8ff',.6)),boom(3,'#fff4c0','#ff8ad8',{n:34,s:.5,s1:0})]],
 lotusthrone:[[ring('garden',2.3,'#ffb0d8'),one('lotus',-.02,1.75,{spin:.5}),fly('lotus',5,2,.9,.3,-1,{bob:.2,g:.45}),late(.4,['perch',{w:'h',h:.45,dur:3.6}]),every(1,['pillar',{w:'h',r:1.3,h:5,c:'#ffd0e8',dur:1.5,F:1}]),every(12,rise(7,'#ffe0f0','#ff8ac0',{r:1.8,add:.3}))],
  [one('lotus',.05,2.8,{dur:1.1,D:undefined,spin:4}),boom(7,'#ffe0f0','#ff8ac0',{add:.3,n:36,v:6}),beam(1.7,8,'#ffc8e4',1.2),wave(3.6,'#ffd8ec',.6)]],
 ravenflight:[[ring('spiral',2.2,'#8a5ae0'),fly('raven',6,1.7,.7,.72,3,{yaw:AHEAD,up:1.5,bob:.25}),every(14,h({y:.1,r:1.5,orbit:1,h:1.6,t:4,s:.3,s1:.2,v:3.4,up:1.2,life:.9,c:'#3a2e5c',c1:'#16102a',add:0,spin:6})),every(8,rise(6,'#8a5ae0','#2a1258',{s:.5,r:1.4}))],
  [pop('raven',10,1.2,.8,.8,1.1,{up:4,turn:4,yaw:AHEAD}),boom(4,'#4a3a74','#16102a',{add:0,glow:1,n:44,v:7,s:.4}),wave(3.4,'#a87aff',.6),beam(1.3,7,'#8a5ae0')]],
 frostcourt:[[ring('circle',2.3,'#dcf4ff'),fly('flake',5,1.65,1.1,.75,1.2,{bob:.25,g:.45}),one('flake',2.9,1.15,{spin:1.4,bob:.08,g:.55}),['stand',{w:'h',p:'snow',n:7,r:2.1,size:.5,D:1,lean:.3,F:1}],every(20,fall(0,W,'#a8dcff',{r:2,s:.14,s1:.08}))],
  [pop('flake',7,1.8,1,1,1,{turn:4,up:1.4,g:.55}),['stand',{w:'h',p:'snow',n:10,r:2.4,size:.9,dur:1,lean:.4,sink:.35}],boom(3,W,'#8ad0ff',{n:36,s:.5,s1:0,v:7}),puff('#e8f6ff',18),wave(3.7,'#dcf6ff',.6)]],
 volcano:[[every(1,['crack',{w:'h',r:2.2,c:'#ff6a1a',dur:1.7}]),['stand',{w:'h',p:'magma',n:6,r:1.8,size:.62,D:1,lean:.3,F:1}],every(26,rise(6,'#ffd060','#ff2a04',{r:1.8,s:.7})),every(12,h({y:.2,r:1.7,s:.24,s1:.14,up:7,up0:4,v:1,grav:11,life:.9,c:'#ffb04a',c1:'#ff3a06',glow:2.4}))],
  [['stand',{w:'h',p:'magma',n:8,r:2.1,size:1.1,dur:1,lean:.4,sink:.4}],['crack',{w:'h',r:3,c:'#ff6a1a',dur:2.4}],boom(6,'#ffd060','#ff2a04',{n:44,s:1.2,up:9,v:6}),boom(0,'#ffb04a','#ff3a06',{n:24,up:11,grav:14,s:.3}),wave(3.8,'#ffa05a',.6),['flash',{c:'#ff6a1a',i:75}],['shake',{k:.24}]]],
 soulguide:[[ring('spiral',2.1,'#5ae0d8'),fly('spirit_',5,1.6,.8,.75,1.5,{up:.9,bob:.35,g:.60}),fly('lampion',2,1.1,1.9,.42,-1.4,{bob:.15,g:.45}),every(18,rise(6,'#a8fff0','#1a7a9a',{r:1.6,s:.5}))],
  [pop('spirit_',8,1.4,.6,.9,1.2,{up:4,turn:2.5,g:.65}),boom(6,'#a8fff0','#1a7a9a',{n:36,s:.9}),beam(1.4,8,'#6af0e0',1.2),wave(3.4,'#a8fff0',.6)]],
 fairyring:[[ring('garden',2.3,'#a8f06a'),['stand',{w:'h',p:'toadstool',n:9,r:1.8,size:.75,D:1,F:1,turn:.35}],fly('bfly',3,1.2,1.5,.42,-1.9,{yaw:-AHEAD,bob:.3,g:.65}),every(14,h({y:.3,r:1.8,h:1.8,s:.2,s1:.02,orbit:1,v:1.2,up:.7,life:1.3,c:'#f4ffa8',c1:'#8ae04a',glow:2.6}))],
  [['stand',{w:'h',p:'toadstool',n:11,r:2,size:1.2,dur:1.1,lean:.2,sink:.35}],boom(0,'#f4ffa8','#8ae04a',{n:40,s:.28,life:1.1}),boom(4,'#c8f07a','#5aa83a',{add:0,glow:1,n:16}),wave(3.4,'#c8ff9a',.6)]],
 coronation:[[ring('circle',2.3,G),one('crown',3.3,.95,{up:-.75,spin:1.2,g:.50}),every(1,['pillar',{w:'h',r:1.35,h:7,c:'#ffd86a',dur:1.5,F:1}]),fly('sword',6,1.9,1.5,.62,.6),every(16,fall(3,'#fff4c0',G,{r:1.9,s:.3,s1:0}))],
  [one('crown',2.5,1.7,{dur:1.2,spin:4,D:undefined,g:.65}),beam(1.9,10,'#ffd86a',1.3),boom(3,'#fff4c0',G,{n:44,s:.55,s1:0,v:7}),wave(3.8,'#ffe9a0',.7),late(.15,wave(2.8,W,.5)),['flash',{c:'#ffd86a',i:65}]]],
 candyland:[[ring('unit',2.1,'#ff9ad0'),fly('bonbon',6,1.65,.8,.62,1.9,{bob:.3}),fly('icecream',3,1.05,1.9,.5,-1.5,{bob:.15}),every(9,fall(0,'#ff9ad0','#ffd0ea',{r:1.9,s:.2})),every(9,fall(0,'#8af0e0','#d0fff6',{r:1.9,s:.2})),every(9,fall(0,'#ffe08a','#fff6d0',{r:1.9,s:.2}))],
  [pop('bonbon',10,1.6,.5,.75,1.1,{up:3,turn:5}),pop('icecream',4,.9,1.2,.7,1.1,{up:2,turn:-3}),boom(0,'#ff9ad0','#ffd0ea',{n:18}),boom(0,'#8af0e0','#d0fff6',{n:18}),boom(3,'#ffe08a','#fff6d0',{n:18,s:.5,s1:0}),wave(3.4,'#ffc8e6',.6)]],
 liftoff:[[ring('fill',1.9,'#ff9a4a',.8),['stand',{w:'h',p:'rocketeer',n:3,r:1.6,size:.85,D:1,F:1,turn:.9,sink:.2,up:.5}],every(20,h({y:.1,r:1.7,t:6,s:.8,s1:.15,up:-.6,v:1.2,life:.4,c:'#ffe08a',c1:'#ff4a0a',glow:2.4})),every(16,h({y:.1,r:1.4,t:2,s:.7,s1:2,v:2.6,up:.4,life:1.1,c:'#dcdfe6',a:.5,add:0,spin:1})),late(2.6,['perch',{w:'h',h:.8,dur:1.4}])],
  [pop('rocketeer',3,1.5,.2,1.1,1.1,{up:8}),h({y:.2,n:34,r:1,t:2,s:1,s1:3,v:6,up:.8,life:1.2,c:'#e4e6ec',a:.6,add:0,spin:1}),boom(6,'#ffe08a','#ff4a0a',{n:36,s:1.1,up:2,v:6}),wave(3.6,'#ffc890',.6),['flash',{c:'#ff9a4a',i:75}],['shake',{k:.22}]]]};
const tidy=l=>l.map(([k,o])=>[k,Object.fromEntries(Object.entries(o).filter(([,v])=>v!==undefined))]);
export const RECALLS=[...Object.keys(PLAIN),...Object.keys(LEGEND)];
export const LEGENDARY=new Set(Object.keys(LEGEND));
/** The recipes, to be joined with those of the skills (fxdata.js). */
export const RECALL_FX=Object.fromEntries(Object.entries({...PLAIN,...LEGEND}).flatMap(([id,[wait,go]])=>[['rc_'+id,tidy(wait)],['ra_'+id,tidy(go)]]));
/** Number on a card (0 = the usual look) to id, '' for anything unknown. */
export const recallOf=n=>Number.isInteger(n)&&n>0&&n<=RECALLS.length?RECALLS[n-1]:'';
