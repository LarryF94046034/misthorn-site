// Pictures of the fifth roster's skills. The words and options are explained at the top of fxdata3.js; fxdata.js joins the tables.
const GOLD='#ffd070',EMBER='#ff5a10',IVORY='#fff3d6',WATER='#7fdcf0',DEEP='#2a86b8',FOAM='#e8fbff',MUD='#8a6a48',ICE='#a8ecff',SNOW='#f2fbff',GLACIER='#4aa8d8',MIST='#c8f4dc',FOREST='#3a8a62',
 REEF='#6af0ff',BLOOD='#ff5a6a',NAVY='#2a4a8a',GUM='#ffb0d8',STAR='#ffe8a0',LAKE='#8ad8ff',DUSK='#ff9a6a',ROSE='#ff6a9a',FLAME='#ffb43a',JUNGLE='#8af0a0',FERN='#2f8a52',SUN='#ffd84a',BERRY='#a86af0',COCO='#a87848',CREAM='#fff8e0',SKY='#9ad4ff',
 MAPLE='#ff8a3a',PAPER='#fff0d8',FLARE='#ff6a3a',SIGNAL='#ffe86a',SPEED='#ffe04a',SLATE='#4a4f5a',WIND='#d8ecff',BANNER='#5a9af0',CLAY='#d0683a',GLOVE='#ff5a4a';
const FRUIT=[SUN,'#ff8ab0','#9ae05a',BERRY];
const salad=(o,n)=>FRUIT.map((c,i)=>['emit',{...o,n,c,wait:i*.02}]);
export const FXR5={
 // shared states
 bleeding:[['loop',{D:1,rate:5,do:[['emit',{w:'h',y:1,r:.4,h:.5,t:0,s:.14,s1:.04,v:.6,up:.4,grav:6,life:.5,c:BLOOD,add:.1}]]}]],
 frozen:[['stand',{p:'snow',n:5,r:.6,size:.5,D:1,lean:.25,sink:.2}],['ring',{k:'unit',r:1.3,c:ICE,D:1,F:1}],['emit',{y:1,n:12,t:3,s:.26,s1:0,v:3,up:1,life:.5,c:SNOW,c1:ICE,glow:2}]],
 chilled:[['loop',{D:1,rate:7,do:[['emit',{w:'h',y:1.2,r:.45,h:.6,t:3,s:.18,s1:0,v:.3,up:-.5,life:.7,c:SNOW,c1:ICE,glow:1.7}]]}]],
 bubbled:[['ring',{k:'unit',r:1.2,c:GUM,D:1,F:1}],['loop',{D:1,rate:14,do:[['emit',{w:'h',y:.7,r:.55,h:.9,t:5,s:.22,s1:.5,v:.2,up:.4,life:.4,c:GUM,glow:1.5}]]}]],
 flared:[['ring',{k:'unit',r:1.4,c:FLARE,D:1,F:1}],['loop',{D:1,rate:6,do:[['emit',{w:'h',y:2.2,r:.15,t:0,s:.3,s1:.06,up:.8,v:.3,life:.5,c:SIGNAL,c1:FLARE,glow:2}]]}]],
 milked:[['shock',{w:'h',r:1.5,c:CREAM,dur:.35}],['emit',{w:'h',y:.5,n:10,r:.5,t:0,s:.2,s1:.05,up:2.6,up0:1,v:.3,life:.7,c:'#ffffff',c1:SKY,glow:1.3}]],
 // ---- hippo
 hippo_p:[['ring',{k:'garden',r:1.4,c:WATER,dur:.8,F:1}],['emit',{w:'h',y:.3,n:9,r:.6,t:0,s:.2,s1:.06,up:2.4,v:.4,life:.6,c:WATER,c1:DEEP,glow:1.4}]],
 hippo_s1:[['slash',{y:1.5,R:.85,ang:2.6,tilt:.6,c:IVORY,c2:DEEP,dur:.26,F:1}],['slash',{y:.5,R:.85,ang:2.6,tilt:-.5,c:IVORY,c2:DEEP,dur:.26,F:1,d:-1}],['emit',{fw:1.8,y:.7,n:16,r:.8,t:0,s:.24,s1:.06,v:4,up:4,grav:11,life:.5,c:FOAM,c1:WATER,glow:1.3}],['dust',{fw:1.4,n:8,r:.9,v:3}],['shake',{k:.24}]],
 hippo_s3:[['shock',{r:3,c:FOAM,dur:.4}],['emit',{fw:1,y:.5,n:26,r:1.2,t:0,s:.36,s1:.1,dirf:0,spread:.6,v:12,v0:5,up:5,grav:12,life:.6,c:FOAM,c1:WATER,glow:1.4}],['flash',{c:WATER,i:40}],['shake',{k:.35}]],
 hippo_s3_hit:[['shock',{r:1.9,c:FOAM,dur:.3}],['emit',{y:.4,n:12,r:.4,t:0,s:.28,s1:.06,v:4,up:6,grav:13,life:.55,c:FOAM,c1:WATER,glow:1.3}],['shake',{k:.1}]],
 hippo_s2:[['shock',{r:2.2,c:FOAM,dur:.4}],['emit',{fw:1.2,y:1.1,n:22,r:.5,t:0,s:.3,s1:.08,v:3.6,up:3,grav:10,life:.6,c:FOAM,c1:WATER,glow:1.4}],['emit',{fw:1.2,y:1.1,n:10,r:.6,t:5,s:.2,s1:.6,v:1.4,up:1,life:.8,c:FOAM,glow:1.4}],['shake',{k:.18}]],
 hippo_s2_hit:[['ring',{k:'garden',r:1.6,c:WATER,dur:3,F:1,a:.7}],['shock',{r:2,c:FOAM,dur:.35}],['emit',{y:1,n:18,r:.7,t:0,s:.28,s1:.06,v:4,up:5,grav:12,life:.55,c:FOAM,c1:WATER,glow:1.4}]],
 // ---- walrus
 walrus_p:[['ring',{k:'root',r:1.5,c:ICE,dur:.7,F:1}],['emit',{w:'h',y:.8,r:.8,h:.6,n:8,orbit:1,v:3,t:3,s:.24,s1:0,life:.5,c:SNOW,c1:ICE,glow:1.8}]],
 walrus_s1:[['lane',{c:ICE,cf:'#ff7a8a',R:1,dur:.5}],['crack',{fw:2.4,R:1.8,c:ICE,dur:1.6}],['crack',{fw:5.6,R:1.8,c:ICE,dur:1.6,wait:.06}],['emit',{fw:1,y:.3,n:26,t:3,s:.3,s1:.02,dirf:0,spread:.16,v:20,v0:6,up:3,grav:6,life:.45,c:SNOW,c1:ICE,glow:2}],['shake',{k:.2}]],
 walrus_s3:[['emit',{fw:.7,y:1.1,n:28,h:.5,t:2,s:.7,s1:2,dirf:0,spread:1,v:9,v0:4,life:.55,c:SNOW,c1:ICE,a:.5,add:.35}],['emit',{fw:.7,y:1.1,n:20,t:3,s:.28,s1:0,dirf:0,spread:1,v:11,v0:5,life:.5,c:SNOW,c1:ICE,glow:2}],['slash',{y:.7,R:.95,r0k:.7,ang:2.4,c:'#ffffff',c2:GLACIER,dur:.36}]],
 walrus_s2:[['shock',{R:1.1,c:SNOW,dur:.5}],['crack',{R:.9,c:ICE,dur:2.4}],['pillar',{r:1.5,h:6,c:ICE,dur:.7}],['emit',{y:.4,n:30,R:.9,t:3,s:.36,s1:0,v:2,up:6,up0:2,grav:6,life:.8,c:SNOW,c1:ICE,glow:2.1}],['flash',{c:ICE,i:55}],['shake',{k:.4}]],
 // ---- leopard
 leopard_p:[['slash',{n:2,y:1,r:1.7,ang:2.2,roll:.8,droll:-1.6,c:'#ffffff',c2:FOREST,dur:.2}],['emit',{y:1,n:7,t:4,s:.22,v:4,up:1,grav:3,life:.5,c:JUNGLE,c1:FOREST,add:.05,spin:7}]],
 leopard_s1:[['loop',{D:1,rate:50,do:[['emit',{w:'h',y:.5,r:.4,t:2,s:.6,s1:1.4,v:.5,up:.3,life:.5,c:'#ffffff',c1:MIST,a:.55,add:.3}]]}],['hop',{D:1,h:.7}]],
 leopard_cut:[['slash',{n:3,y:1,r:1.7,ang:1.9,roll:.5,rya:.12,c:'#ffffff',c2:FOREST,dur:.22,delay:.03}],['sparks',{n:7,c:'#ffffff',c1:JUNGLE,v:7,y:1}]],
 leopard_s2:[['perch',{D:1,h:2.7}],['ring',{k:'circle',R:1,c:JUNGLE,cf:'#ff5a7a',D:1,F:1}],['emit',{y:.5,n:18,t:4,s:.3,v:4,up:7,grav:3,life:.9,c:JUNGLE,c1:FOREST,add:.05,spin:7}],['shock',{r:2,c:MIST,dur:.35}],['loop',{D:1,rate:16,do:[['emit',{w:'h',R:.7,y:3.2,t:4,s:.26,v:.5,up:-2,life:.9,c:JUNGLE,c1:FOREST,add:.05,spin:5}]]}]],
 leopard_s2_hit:[['slash',{n:3,y:.8,R:.98,ang:5.4,dya:2.1,delay:.04,c:'#ffffff',c2:FOREST,dur:.32,F:1}],['shock',{R:1.2,c:MIST,dur:.42}],['crack',{R:.8,c:JUNGLE,dur:1.6}],['emit',{y:.5,n:22,t:4,s:.3,v:8,v0:3,up:4,grav:4,life:.8,c:JUNGLE,c1:FOREST,add:.05,spin:7}],['shake',{k:.32}]],
 // ---- shark
 shark_s1:[['loop',{D:1,rate:44,do:[['emit',{w:'h',y:.1,r:.35,t:0,s:.3,s1:.08,v:2,up:4.4,grav:13,life:.5,c:FOAM,c1:REEF,glow:1.4}],['emit',{w:'h',y:.9,s:.3,s1:.05,v:.2,life:.3,c:REEF,glow:1.7}]]}]],
 shark_bite:[['bite',{r:1.7,c:'#ffffff',c2:REEF,dur:.26}],['sparks',{n:9,c:'#ffffff',c1:BLOOD,v:7,y:1}],['shake',{k:.18}]],
 shark_s3:[['slash',{n:2,y:.9,R:.98,ang:6,dya:3.1,delay:.05,c:'#ffffff',c2:DEEP,dur:.32,F:1}],['emit',{y:.7,n:18,t:0,s:.24,s1:.06,v:8,v0:4,up:3,grav:9,life:.45,c:FOAM,c1:REEF,glow:1.5}],['shake',{k:.16}]],
 shark_s2:[['shock',{R:1.1,c:FOAM,dur:.5}],['emit',{y:.3,n:28,R:.8,t:0,s:.36,s1:.08,v:3,up:9,up0:3,grav:15,life:.8,c:FOAM,c1:REEF,glow:1.5}],['flash',{c:REEF,i:45}],['shake',{k:.26}]],
 // ---- axolotl
 axolotl_p:[['emit',{w:'h',y:.4,n:6,r:.5,t:5,s:.1,s1:.34,up:1.6,v:.2,life:.8,c:GUM,glow:1.5}]],
 axolotl_s1_hit:[['shock',{R:1.1,c:'#ffe0f0',dur:.38}],['emit',{y:.8,n:14,t:5,s:.2,s1:.7,v:5,up:1,life:.45,c:GUM,glow:1.6}],['emit',{y:.8,n:12,t:3,s:.3,s1:0,v:7,up:2,life:.5,c:STAR,glow:2.2}],['shake',{k:.16}]],
 axolotl_s3:[['loop',{D:1,rate:44,do:[['emit',{w:'h',y:.3,r:.35,t:5,s:.14,s1:.5,v:.4,up:.8,life:.5,c:LAKE,glow:1.4}],['emit',{w:'h',y:.7,r:.3,t:3,s:.22,s1:0,v:.5,life:.5,c:STAR,glow:2}]]}],['shock',{r:1.6,c:GUM,dur:.35}]],
 axolotl_s2:[['ring',{k:'garden',R:1,c:LAKE,cf:'#ff8ab0',D:1}],['pillar',{R:.92,h:3.4,c:LAKE,D:1}],['shock',{R:1.1,c:'#ffffff',dur:.4}],['loop',{D:1,rate:30,do:[['emit',{w:'a',y:.4,h:2,R:.85,t:5,s:.12,s1:.5,v:.2,up:1.4,life:.8,c:GUM,glow:1.5}],['emit',{w:'a',y:.4,h:2.2,R:.9,t:3,s:.24,s1:0,v:.3,up:.5,life:.6,c:STAR,glow:2.1}]]}]],
 axolotl_s2_hit:[['shock',{R:1.3,c:'#ffffff',dur:.5}],['shock',{R:.8,c:GUM,dur:.5,wait:.08}],['emit',{y:1.2,n:30,R:.5,t:3,s:.4,s1:0,v:9,v0:3,up:3,life:.7,c:STAR,c1:GUM,glow:2.3}],['emit',{y:1,n:14,R:.6,t:5,s:.3,s1:1.1,v:4,life:.5,c:LAKE,glow:1.6}],['flash',{c:GUM,i:55}],['shake',{k:.36}]],
 // ---- flamingo
 flamingo_p:[['ring',{k:'spiral',r:1.4,c:DUSK,dur:1,F:1}],['emit',{w:'h',y:1.4,n:10,r:.5,t:4,s:.28,v:1.6,up:1.6,life:.7,c:ROSE,c1:FLAME,add:.3,spin:6}]],
 flamingo_s1:[['shock',{R:1.15,c:'#ffe0b0',dur:.42}],['crack',{R:.8,c:FLAME,dur:1.6}],['emit',{y:.3,n:26,R:.6,t:6,s:.7,s1:.1,v:2.4,up:5,up0:2,life:.55,c:GOLD,c1:EMBER,glow:2}],['emit',{y:1.4,n:14,R:.8,t:4,s:.32,v:2,up:-1,life:.7,c:ROSE,c1:FLAME,add:.25,spin:7}],['flash',{c:DUSK,i:40}],['shake',{k:.2}]],
 flamingo_s3:[['slash',{n:2,y:.9,r:1.5,ang:5,rya:1,c:'#ffe0c0',c2:ROSE,dur:.3,F:1}],['loop',{D:1,rate:40,do:[['emit',{w:'h',y:.6,r:.5,h:.6,t:4,s:.28,v:1,up:.6,life:.6,c:ROSE,c1:FLAME,add:.25,spin:7}],['emit',{w:'h',y:.2,r:.4,t:6,s:.5,s1:.08,up:2.4,v:.3,life:.4,c:GOLD,c1:EMBER,glow:1.9}]]}]],
 flamingo_s2:[['ring',{k:'spiral',r:2.4,c:DUSK,cf:'#ff5a7a',D:1,F:1}],['pillar',{r:1.2,h:5,c:ROSE,dur:.7,F:1}],['loop',{D:1,rate:26,do:[['emit',{w:'h',y:.4,h:1.5,r:1.3,orbit:1,v:6,t:4,s:.34,s1:.2,life:.5,c:ROSE,c1:FLAME,add:.3,spin:8}],['emit',{w:'h',y:.2,r:1,t:6,s:.5,s1:.08,up:2.6,v:.4,life:.45,c:GOLD,c1:EMBER,glow:1.9}]]}],['loop',{D:1,rate:3,do:[['slash',{w:'h',y:.9,r:1.6,ang:4,rya:1,c:'#ffe0c0',c2:ROSE,dur:.34,F:1}]]}]],
 // ---- gecko
 gecko_p:[['emit',{y:1,n:9,t:5,s:.1,s1:.34,v:1.6,up:.8,life:.6,c:'#c8ff6a',glow:1.6}],['shock',{r:1.1,c:JUNGLE,dur:.25}]],
 gecko_shot:[['emit',{fw:1.2,y:1.1,n:6,t:2,s:.3,s1:.9,dirf:0,spread:.3,v:5,life:.3,c:'#e8ffe0',a:.5,add:.3}],['emit',{fw:1.2,y:1.1,n:6,t:4,s:.2,v:3,up:1,life:.5,c:JUNGLE,c1:FERN,add:.05,spin:7}]],
 gecko_s3:[['emit',{y:.6,n:20,r:.5,h:.7,t:4,s:.32,v:3,up:2,grav:4,life:.8,c:JUNGLE,c1:FERN,add:.05,spin:7}],['shock',{r:1.8,c:MIST,dur:.35}],['ring',{k:'root',r:1.4,c:JUNGLE,D:1,F:1,a:.6}]],
 gecko_s2:[['ring',{k:'garden',r:1.7,c:JUNGLE,D:1,F:1}],['shock',{r:2.2,c:'#d8ffe0',dur:.4}],['loop',{D:1,rate:16,do:[['emit',{w:'h',y:.4,h:1.2,r:.9,orbit:1,v:4,t:4,s:.26,s1:.14,life:.6,c:JUNGLE,c1:FERN,add:.1,spin:6}]]}]],
 // ---- toucan
 fruit_banana:[['emit',{y:.9,n:8,t:4,s:.24,v:4,up:2,grav:7,life:.5,c:SUN,c1:'#fff0a0',add:.1,spin:8}]],
 fruit_berry:[['shock',{R:.9,c:'#e0b0ff',dur:.3}],['emit',{y:.8,n:14,t:0,s:.22,s1:.06,v:5,up:3,grav:10,life:.45,c:BERRY,c1:'#ff6ab0',add:.2,glow:1.2}]],
 fruit_coconut:[['shock',{r:1.2,c:IVORY,dur:.25}],['emit',{y:.9,n:9,t:0,s:.2,s1:.1,v:5,up:3,grav:12,life:.45,c:COCO,c1:'#ffffff',add:0}],['shake',{k:.08}]],
 toucan_s1:[['shock',{R:1.1,c:IVORY,dur:.35}],['crack',{R:.7,c:'#e0b070',dur:1}],['emit',{y:.4,n:14,t:0,s:.28,s1:.12,v:6,up:5,grav:14,life:.55,c:COCO,c1:'#ffffff',add:0}],['dust',{n:6,R:.4,v:3}],['shake',{k:.2}]],
 toucan_s3:[['hop',{D:1,h:1.4}],['emit',{y:.4,n:9,t:4,s:.26,v:3,up:2,grav:6,life:.5,c:SUN,add:.1,spin:7}]],
 toucan_s3_hit:[['shock',{R:1.2,c:'#fff0a0',dur:.35}],['emit',{y:.4,n:14,t:3,s:.3,s1:0,v:5,up:4,grav:6,life:.6,c:SUN,glow:1.9}],['shake',{k:.12}]],
 toucan_s2:[['shock',{R:1.05,c:'#fff0c0',dur:.35}],...salad({y:.5,t:0,s:.32,s1:.1,v:6,up:5,grav:14,life:.55,add:.15,glow:1.2},5),['shake',{k:.16}]],
 // ---- cow
 cow_s1:[['emit',{fw:.8,y:.9,n:34,t:0,s:.32,s1:.1,dirf:0,spread:.95,v:12,v0:4,up:3,grav:9,life:.6,c:'#ffffff',c1:SKY,glow:1.2}],['slash',{y:.5,R:.95,r0k:.6,ang:2.2,c:'#ffffff',c2:SKY,dur:.4}],['ring',{k:'garden',r:2.2,fw:2.4,c:CREAM,dur:.8}]],
 cow_s3:[['shock',{R:1,c:GOLD,dur:.5}],['shock',{R:.7,c:CREAM,dur:.5,wait:.1}],['shock',{R:.4,c:GOLD,dur:.5,wait:.2}],['emit',{y:1.2,n:12,t:3,s:.28,s1:0,v:6,up:1,life:.6,c:GOLD,glow:2}]],
 cow_guard:[['ring',{k:'root',r:1.4,c:GOLD,D:1,F:1}],['pillar',{r:.8,h:2.4,c:CREAM,dur:.5,F:1}]],
 cow_s2:[['pillar',{r:1.2,h:5,c:STAR,dur:.8,F:1}],['shock',{w:'h',r:2.2,c:'#ffffff',dur:.45}],['ring',{k:'garden',r:1.6,c:GOLD,D:1,F:1}],['emit',{w:'h',y:.8,n:20,r:.4,t:0,s:.34,s1:.1,v:3.4,up:4.5,grav:9,life:.6,c:'#ffffff',c1:CREAM,glow:1.3}],['emit',{w:'h',y:1.6,n:12,t:3,s:.36,s1:0,v:3,up:2,life:.8,c:STAR,glow:2.1}],['loop',{D:1,rate:12,do:[['emit',{w:'h',y:.4,r:.8,h:1.2,orbit:1,v:3,t:3,s:.26,s1:0,up:1.4,life:.7,c:'#ffffff',c1:STAR,glow:1.9}]]}],['flash',{c:STAR,i:40}]],
 // ---- red panda
 redpanda_s1_hit:[['shock',{r:1.7,c:PAPER,dur:.35}],['emit',{y:1,n:14,t:4,s:.3,v:5,up:5,grav:3,life:.9,c:MAPLE,c1:'#d8482a',add:.05,spin:7}],['shake',{k:.12}]],
 // hanging from a kite: the height, the kite itself, leaves in the wind
 kite:[['kite',{D:1,h:2.1}],['shock',{r:1.8,c:PAPER,dur:.35}],['loop',{D:1,rate:16,do:[['emit',{w:'h',y:.5,h:1.4,r:.8,t:4,s:.24,v:1,up:-.4,life:.8,c:MAPLE,c1:'#ffd070',add:.1,spin:5}],['emit',{w:'h',y:1,h:1,r:.9,t:1,st:1,s:.12,dirf:3.14,spread:.2,v:7,v0:3,life:.3,c:PAPER,glow:1.7}]]}]],
 redpanda_s3:[['shock',{r:1.9,c:PAPER,dur:.35}],['emit',{y:1,n:18,r:.4,t:4,s:.3,v:3.4,up:4,grav:2,life:.9,c:MAPLE,c1:GOLD,add:.1,spin:6}]],
 redpanda_s2:[['shock',{R:1.3,c:PAPER,dur:.5}],['shock',{R:.9,c:MAPLE,dur:.5,wait:.08}],['emit',{y:.5,n:30,R:.4,t:4,s:.34,v:10,v0:4,up:5,grav:3,life:1,c:MAPLE,c1:'#d8482a',add:.05,spin:8}],['dust',{n:12,R:.6,v:6,s:1.2,c:'#d8d0c0'}],['shake',{k:.28}]],
 // ---- dog
 // over the head of whoever looked into it
 dazzled:[['loop',{D:1,rate:9,do:[['emit',{w:'h',y:2.35,r:.55,orbit:1,v:3,t:3,s:.42,s1:.1,life:.4,c:'#ffffff',c1:STAR,glow:2.3}]]}]],
 dog_s1_hit:[['shock',{R:1.25,c:'#ffffff',dur:.5}],['ring',{k:'fill',R:1,c:'#ffffff',dur:.45,a:.9}],['emit',{y:1.1,s:5.2,s1:1,life:.32,v:0,c:'#ffffff',glow:2.8}],['sparks',{n:24,c:'#ffffff',c1:STAR,v:12,y:1}],['emit',{y:.9,n:14,t:3,s:.6,s1:0,v:7,up:2,life:.5,c:'#ffffff',c1:STAR,glow:2.5}],['emit',{y:.6,n:8,R:.5,t:2,s:.8,s1:2.4,v:1.6,up:1.4,life:1.1,c:'#ffffff',a:.5,add:.3}],['flash',{c:'#ffffff',i:110,d:.5}],['shake',{k:.22}]],
 dog_s3:[['loop',{D:1,rate:44,do:[['dust',{w:'h',n:1,r:.4,v:2.4}],['emit',{w:'h',y:.3,r:.4,t:3,s:.2,s1:0,up:1.4,v:.4,life:.5,c:'#b0ffb0',glow:1.8}]]}]],
 dog_s2:[['ring',{k:'circle',R:1,c:'#8af0a0',cf:'#ff7a5a',D:1,F:1,a:.8}],['loop',{D:1,rate:2,do:[['shock',{w:'h',R:1,c:SIGNAL,dur:.5}]]}],['loop',{D:1,rate:12,do:[['emit',{w:'h',y:2.1,s:.4,s1:.1,v:0,life:.16,c:FLARE,glow:2.2}],['emit',{w:'h',y:.3,R:.8,s:.2,s1:0,up:2,v:.2,life:.7,c:'#b0ffb0',glow:1.7}]]}]],
 // ---- sloth
 sloth_p:[['shock',{w:'h',r:1.6,c:SPEED,dur:.35}],['emit',{w:'h',y:.4,n:10,t:1,st:1,s:.18,v:6,life:.35,c:SPEED,glow:2}]],
 sloth_s1_hit:[['shock',{r:1.6,c:'#ffffff',dur:.35}],['emit',{y:1,n:20,t:4,s:.3,v:4,up:2,grav:1.4,life:1,c:'#ffffff',c1:'#e8f0ff',add:.05,spin:5}],['shake',{k:.12}]],
 sloth_s3:[['ring',{k:'root',r:1.4,c:'#a8c8ff',D:1,F:1}],['loop',{D:1,rate:7,do:[['emit',{w:'h',y:1.9,r:.25,t:5,s:.14,s1:.46,up:1,v:.3,life:.9,c:'#c8dcff',glow:1.5}],['emit',{w:'h',y:.4,r:.6,s:.2,s1:0,up:1.6,v:.2,life:.7,c:'#b0ffb0',glow:1.8}]]}]],
 sloth_s3_hit:[['shock',{w:'h',r:2,c:SPEED,dur:.35}],['loop',{D:1,rate:30,do:[['emit',{w:'h',y:.7,r:.5,h:.7,t:1,st:1,s:.18,dirf:3.14,spread:.1,v:7,life:.25,c:SPEED,glow:1.9}]]}]],
 sloth_s2_go:[['crack',{R:.75,c:'#ff7a2a',dur:2.6}],['shock',{R:1.15,c:'#ffe0a0',dur:.5}],['shock',{R:.7,c:'#ff7a3a',dur:.4}],['emit',{y:1,n:30,R:.25,t:6,s:2.2,s1:.3,v:9,v0:2,up:6,life:.6,c:'#ffe89a',c1:'#ff3a06',glow:2.4}],['stand',{p:'junk',n:5,R:.55,size:.7,dur:1.4,jit:.4,lean:.4,sink:.3}],['sparks',{n:30,c:'#fff0c0',c1:'#ff7a1a',v:14,y:1}],['emit',{y:1,n:8,R:.8,t:2,s:.8,s1:3,v:2,up:2.6,life:1.4,c:'#a89a8c',a:.34,add:.1,spin:.8}],['flash',{c:'#ff8a2a',i:100,d:.5}],['shake',{k:.6}]],
 sloth_s2:[['shock',{r:2,c:SPEED,dur:.35}],['loop',{D:1,rate:4,do:[['shock',{w:'h',r:2.2,c:'#ff5a3a',dur:.25}],['emit',{w:'h',y:1.8,s:1.1,s1:.3,v:0,life:.16,c:'#ff4a2a',glow:2.4}]]}],['loop',{D:1,rate:30,do:[['emit',{w:'h',y:.6,r:.5,t:1,st:1,s:.16,v:4,up:3,grav:8,life:.3,c:'#ffe0a0',c1:'#ff5a1a',glow:2.3}],['emit',{w:'h',y:.8,r:.4,t:2,s:.5,s1:1.4,v:.6,up:1.6,life:.6,c:'#6a625c',a:.5,add:0}]]}]],
 // ---- horse
 horse_kick:[['shock',{r:1.8,c:'#ffffff',dur:.3}],['sparks',{n:12,c:'#ffffff',c1:BANNER,v:9,y:1}],['shake',{k:.2}]],
 horse_s1:[['lane',{c:BANNER,cf:'#ff8a6a',R:.7,dur:.22}],['emit',{fw:.8,y:1,n:14,t:1,st:1,s:.24,dirf:0,spread:.06,v:24,v0:10,life:.2,c:'#ffffff',c1:BANNER,glow:2.3}],['shake',{k:.06}]],
 horse_s1_last:[['lane',{c:GOLD,cf:'#ff8a6a',R:1,dur:.35}],['emit',{fw:.8,y:1,n:24,t:1,st:1,s:.3,dirf:0,spread:.1,v:28,v0:10,life:.26,c:'#ffffff',c1:GOLD,glow:2.5}],['slash',{fw:2,y:.8,r:2.2,ang:2.4,roll:1.4,c:'#ffffff',c2:BANNER,dur:.3}],['shake',{k:.22}]],
 horse_s3:[['shock',{r:1.8,c:WIND,dur:.35}],['loop',{D:1,rate:30,do:[['dust',{w:'h',n:1,r:.4,v:1.6,s:.7}],['emit',{w:'h',y:.8,r:.4,h:.6,t:1,st:1,s:.18,dirf:3.14,spread:.1,v:8,life:.26,c:'#ffffff',c1:BANNER,glow:1.9}]]}]],
 horse_s2:[['ring',{k:'circle',r:2,c:BANNER,D:1,F:1,a:.7}],['loop',{D:1,rate:44,do:[['dust',{w:'h',n:1,r:1.5,v:2.4,s:1.2}],['emit',{w:'h',y:.9,r:1.6,h:.9,t:1,st:1,s:.26,dirf:3.14,spread:.05,v:14,life:.3,c:'#ffffff',c1:BANNER,glow:2}],['emit',{w:'h',y:.9,r:1.4,t:2,s:.9,s1:1.6,v:.5,life:.4,c:SKY,a:.35,add:.4}]]}],['loop',{D:1,rate:8,do:[['shake',{k:.08}]]}]],
 horse_ram:[['shock',{r:1.5,c:WIND,dur:.25}],['sparks',{n:8,c:'#ffffff',c1:BANNER,v:7,y:1}]],
 horse_s2_hit:[['crack',{R:1,c:BANNER,dur:2}],['shock',{R:1.25,c:'#ffffff',dur:.48}],['pillar',{r:1.2,h:5,c:BANNER,dur:.6}],['dust',{n:18,R:.7,v:6,s:1.3}],['emit',{fw:1,y:1,n:22,t:1,st:1,s:.3,v:13,v0:5,up:3,life:.4,c:'#ffffff',c1:GOLD,glow:2.2}],['flash',{c:BANNER,i:50}],['shake',{k:.42}]],
 // ---- kangaroo
 kangaroo_p:[['shock',{r:1.4,c:'#ffe0c0',dur:.25}],['emit',{y:1.1,n:7,t:3,s:.36,s1:0,v:5,life:.35,c:SIGNAL,glow:2.1}],['shake',{k:.1}]],
 kangaroo_cross:[['emit',{y:1.2,s:1.6,s1:.3,life:.16,v:0,c:'#fff0d0',c1:GLOVE,glow:2.3}],['sparks',{n:14,c:'#fff0c0',c1:GLOVE,v:10,y:1.1}],['shake',{k:.2}]],
 kangaroo_s1:[['hop',{D:1,h:2.8}],['dust',{n:9,r:.5,c:CLAY,v:3.4}],['loop',{D:1,rate:24,do:[['emit',{w:'h',y:.3,r:.2,t:1,st:1,s:.16,v:.6,up:-3,life:.3,c:'#ffe0c0',glow:1.7}]]}]],
 kangaroo_s1_hit:[['shock',{R:1.2,c:'#ffe0c0',dur:.38}],['crack',{R:.85,c:GLOVE,dur:1.4}],['dust',{n:14,R:.6,c:CLAY,v:5,s:1.1}],['emit',{y:.4,n:8,t:3,s:.36,s1:0,v:6,up:3,life:.45,c:SIGNAL,glow:2}],['shake',{k:.26}]],
 kangaroo_s3:[['shock',{r:1.3,c:GLOVE,dur:.25}],['ring',{k:'circle',r:1.25,c:GLOVE,D:1,F:1,a:.85}],['loop',{D:1,rate:14,do:[['emit',{w:'h',y:.9,r:.55,h:.5,t:1,st:1,s:.16,s1:.02,v:.4,up:1.2,life:.4,c:'#ffe0b0',c1:GLOVE,glow:1.9}]]}]],
 kangaroo_s2:[['ring',{k:'circle',r:1.7,c:GLOVE,D:1,F:1}]],
 kangaroo_jab:[['emit',{fw:2,y:1.15,n:2,r:.5,s:1,s1:.3,life:.14,v:0,c:'#fff0d0',c1:GLOVE,glow:2.1}],['emit',{fw:.9,y:1.15,n:8,t:1,st:1,s:.24,dirf:0,spread:.35,v:18,v0:8,life:.18,c:'#ffffff',c1:GLOVE,glow:2.2}],['shock',{fw:2,r:1.3,c:'#ffd0b0',dur:.2}],['shake',{k:.08}]],
 kangaroo_s2_hit:[['slash',{n:2,fw:1.2,y:1,r:2.4,ang:2.6,roll:1.4,droll:-.3,delay:.04,c:'#ffffff',c2:GLOVE,dur:.32,F:1}],['shock',{fw:1.8,R:.8,c:'#fff0d0',dur:.45}],['crack',{fw:1.8,R:.6,c:GLOVE,dur:1.6}],['emit',{fw:1.8,y:.8,n:14,t:3,s:.5,s1:0,v:5,up:9,up0:3,grav:7,life:.7,c:SIGNAL,c1:GLOVE,glow:2.2}],['flash',{c:GLOVE,i:50}],['shake',{k:.4}]]};
export const FXZ5={
 walrus_s1:[['ring',{k:'fill',R:1,c:ICE,cf:'#d88aa0',D:1,a:.55}],['loop',{D:1,rate:3,do:[['emit',{w:'a',y:.1,t:3,s:.2,s1:0,up:.7,v:.2,life:.7,c:SNOW,c1:ICE,glow:1.8}]]}]],
 walrus_s2:[['ring',{k:'circle',R:1,c:ICE,cf:'#ff6a8a',D:1}],['stand',{p:'snow',n:22,R:1,size:.95,D:1,lean:.12,jit:.03,sink:.3}],['loop',{D:1,rate:14,do:[['emit',{w:'b',y:.4,h:.8,t:3,s:.26,s1:0,v:.4,up:.6,life:.8,c:SNOW,c1:ICE,glow:1.9}],['emit',{w:'a',y:.15,t:2,s:.7,s1:1.7,v:.4,up:.2,life:1,c:SNOW,a:.24,add:.3}]]}]],
 leopard_s3:[['ring',{k:'spiral',R:1,c:MIST,cf:'#c88ab0',D:1,a:.7}],['loop',{D:1,rate:22,do:[['emit',{w:'a',y:.3,t:2,s:1.1,s1:2.4,v:.4,up:.3,life:1.2,c:'#ffffff',c1:MIST,a:.4,add:.25,spin:.5}],['emit',{w:'a',y:1.8,t:4,s:.22,v:.4,up:-.8,life:1.1,c:JUNGLE,c1:FOREST,add:.05,spin:4}]]}]],
 shark_s2:[['ring',{k:'spiral',R:1,c:REEF,cf:'#ff6a7a',D:1}],['ring',{k:'fill',R:.95,c:DEEP,cf:'#8a4a6a',D:1,a:.6}],['loop',{D:1,rate:40,do:[['emit',{w:'a',R:.95,y:.2,orbit:1,v:7,t:0,s:.3,s1:.08,up:.6,life:.5,c:FOAM,c1:REEF,glow:1.3}]]}],['loop',{D:1,rate:3,do:[['emit',{w:'b',y:.1,n:3,t:0,s:.3,s1:.08,v:1,up:5,grav:13,life:.6,c:FOAM,c1:REEF,glow:1.4}]]}]],
 axolotl_s3:[['ring',{k:'fill',R:1,c:GUM,cf:'#c05a8a',D:1,a:.6}],['loop',{D:1,rate:9,do:[['emit',{w:'a',y:.08,t:5,s:.1,s1:.46,v:.1,up:.4,life:.6,c:LAKE,glow:1.4}]]}]],
 flamingo_s3:[['ring',{k:'fill',R:1,c:EMBER,cf:'#ff3a3a',D:1,a:.45}],['loop',{D:1,rate:15,do:[['emit',{w:'a',y:.1,t:6,s:.55,s1:.08,up:2.4,v:.2,life:.5,c:GOLD,c1:EMBER,glow:1.9}]]}]],
 toucan_s3:[['ring',{k:'circle',R:1,c:SUN,cf:'#ff7a5a',D:1,a:.6}],['stand',{p:'peel',n:1,r:0,size:1.3,D:1,sink:.12,y:.02}]],
 redpanda_s2:[['ring',{k:'spiral',R:1,c:MAPLE,cf:'#d85a7a',D:1}],['ring',{k:'garden',R:.9,c:GOLD,D:1,a:.5}],['loop',{D:1,rate:26,do:[['emit',{w:'a',R:.95,y:.4,h:2.4,orbit:1,v:6,t:4,s:.3,s1:.2,up:.8,life:.8,c:MAPLE,c1:GOLD,add:.1,spin:6}],['emit',{w:'b',y:.4,h:1.6,orbit:1,v:9,t:1,st:1,s:.16,life:.3,c:PAPER,glow:1.6}]]}]]};
export const FXP5={
 hippo_s3:{m:'none',step:.03,do:[['emit',{r:1.9,y:-.4,t:0,s:.7,s1:.2,v:1.4,up:5,grav:13,life:.55,c:FOAM,c1:WATER,glow:1.3}],['emit',{r:1.8,y:-.2,t:0,s:.9,s1:.5,v:.6,up:1.6,life:.4,c:WATER,c1:DEEP,glow:1.1}],['emit',{r:1.6,y:-.6,t:2,s:.7,s1:1.6,v:.8,life:.5,c:FOAM,a:.4,add:.3}]]},
 hippo_s2:{m:'bubble|#8fe8ff|1|1.35',turn:[0,1.2,0],step:.06,do:[['emit',{r:1.1,t:5,s:.16,s1:.46,v:.3,up:.7,life:.8,c:FOAM,a:.8,glow:1.4}],['emit',{r:1.2,y:-.8,t:0,s:.3,s1:.08,v:.8,up:1.6,grav:8,life:.5,c:WATER,c1:DEEP,glow:1.3}],['emit',{r:.5,t:0,s:1.5,s1:1.1,v:.1,life:.24,c:WATER,c1:DEEP,a:.35,glow:1}]],end:WATER},
 axolotl_s1:{m:'orb|#ffb8dc|.9|.36',step:.026,do:[['emit',{r:.2,t:5,s:.12,s1:.4,v:.3,life:.45,c:GUM,glow:1.5}],['emit',{r:.2,t:3,s:.2,s1:0,v:.4,life:.4,c:STAR,glow:2}]],end:GUM},
 flamingo_p:{m:'dart|#ffd0a0|2.2|.09|.7',step:.018,do:[['emit',{t:6,s:.3,s1:.05,v:.2,life:.26,c:GOLD,c1:ROSE,glow:1.8}]],end:DUSK},
 flamingo_s2:{m:'dart|#ffc080|2.4|.18|.8',step:.016,do:[['emit',{t:6,s:.5,s1:.06,v:.3,life:.34,c:GOLD,c1:EMBER,glow:1.9}],['emit',{t:4,s:.2,v:.8,life:.5,c:ROSE,add:.3,spin:7}]],end:DUSK},
 gecko_s1:{m:'dart|#d8ffb0|2.4|.07|1.1',step:.014,do:[['emit',{s:.24,s1:.02,v:0,life:.2,c:JUNGLE,glow:1.7}],['emit',{t:5,s:.08,s1:.26,v:.2,life:.4,c:'#c8ff6a',glow:1.4}]],end:JUNGLE},
 gecko_s2:{m:'dart|#c8ffb0|2|.05|.6',step:.018,do:[['emit',{t:4,s:.16,v:.4,life:.3,c:JUNGLE,c1:FERN,add:.1,spin:6}]],end:JUNGLE},
 toucan_s1:{m:'orb|#8a5a32|0|.34',turn:[8,0,3],step:.024,do:[['emit',{s:.3,s1:.1,v:.2,life:.3,c:'#ffe0b0',a:.5,glow:1.1}]]},
 toucan_s2:{m:'orb|#ff9a3a|.7|.42',turn:[7,2,0],step:.022,do:[['emit',{t:0,s:.3,s1:.06,v:.8,life:.35,c:SUN,c1:'#ff8ab0',glow:1.3}],['emit',{t:4,s:.2,v:.8,life:.5,c:'#9ae05a',add:.05,spin:7}]]},
 redpanda_s1:{m:'dart|#ff9a4a|.8|.42|.9',turn:[0,0,3],step:.02,do:[['emit',{t:4,s:.24,v:.8,up:.3,life:.6,c:MAPLE,c1:'#d8482a',add:.05,spin:7}],['emit',{t:1,st:1,r:.3,s:.14,v:1,life:.25,c:PAPER,glow:1.7}]]},
 dog_s1:{m:'can|#e8ecf4|0|.16|.42',turn:[9,0,4],step:.02,do:[['emit',{s:.5,s1:.08,v:.2,life:.26,c:SIGNAL,c1:FLARE,glow:2}],['emit',{t:2,s:.3,s1:1,v:.2,up:.3,life:.7,c:'#ffb09a',a:.4,add:.15}]]},
 sloth_s1:{m:'can|#f4f6ff|0|.3|.72',turn:[5,0,6],step:.03,do:[['emit',{t:4,s:.2,v:.5,up:.2,life:.6,c:'#ffffff',add:.05,spin:5}]]},
 a_axolotl:{m:'orb|#ffc4e0|1.7|.15',step:.02,do:[['emit',{t:3,s:.24,s1:0,v:.2,life:.28,c:STAR,c1:GUM,glow:1.7}]],end:GUM},
 a_flamingo:{m:'dart|#ffc090|2.1|.08|.6',step:.018,do:[['emit',{t:6,s:.26,s1:.04,v:.1,life:.24,c:GOLD,c1:ROSE,glow:1.7}]],end:DUSK},
 a_gecko:{m:'dart|#d8ffb0|2.2|.045|.7',step:.016,do:[['emit',{s:.18,s1:.02,v:0,life:.16,c:JUNGLE,glow:1.5}]],end:JUNGLE},
 a_toucan:{m:'orb|#ffb43a|.9|.18',turn:[8,0,0],step:.022,do:[['emit',{s:.24,s1:.05,v:.2,life:.24,c:SUN,c1:'#ff8ab0',glow:1.4}]],end:SUN},
 a_cow:{m:'orb|#ffffff|1.4|.16',step:.02,do:[['emit',{s:.3,s1:.06,v:.1,life:.26,c:CREAM,c1:SKY,glow:1.3}]],end:CREAM},
 a_redpanda:{m:'dart|#ffb06a|1.5|.13|.5',turn:[0,0,14],step:.02,do:[['emit',{t:4,s:.18,v:.4,life:.35,c:MAPLE,c1:GOLD,add:.1,spin:6}]],end:MAPLE},
 a_dog:{m:'orb|#ffd06a|2|.13',step:.018,do:[['emit',{s:.28,s1:.04,v:.1,life:.2,c:SIGNAL,c1:FLARE,glow:1.7}]],end:FLARE}};
export const FXA5={hippo:['#e8fbff','#2a86b8',2.9,2.7,1],walrus:['#f2fbff','#4aa8d8',2.7,2.6,1],leopard:['#ffffff','#3a8a62',2.3,2.5,2],shark:['#ffffff','#2a86b8',2.8,2.8,1],sloth:['#fff8c0','#c8a020',2.2,2.5,2],horse:['#ffffff','#5a9af0',1.3,3.3,1],kangaroo:['#fff0d8','#ff5a4a',1.6,2.4,1]};
export const FXS5={hippo:['heavy','water','orb','heavy'],walrus:['slam','wind','roar','heavy'],leopard:['dash','wind','leap','slash'],shark:['dash','slash','water','slash'],
 axolotl:['orb','dash','water','orb'],flamingo:['orb','dash','stars','orb'],gecko:['arrow','leap','bless','arrow'],toucan:['sling','leap','horn','gun'],cow:['water','bless','bless','orb'],redpanda:['wind','bless','wind','orb'],
 dog:['gun','dash','horn','gun'],sloth:['sling','dew','horn','punch'],horse:['slash','dash','horn','slash'],kangaroo:['leap','shield','punch','punch'],
 hit:{frozen:'starhit',milked:'dew',hippo_s1:'heavy',hippo_s3:'water',hippo_s2_hit:'pop',walrus_s1:'slam',walrus_s3:'wind',walrus_s2:'boom',leopard_p:'slash',leopard_cut:'slash',leopard_s2_hit:'heavy',shark_bite:'hit',shark_s3:'slash',shark_s2:'water',axolotl_s1_hit:'pop',axolotl_s2:'water',axolotl_s2_hit:'starhit',
  flamingo_s1:'boom',gecko_p:'pop',gecko_shot:'arrow',fruit_berry:'pop',fruit_coconut:'hit',toucan_s1:'heavy',toucan_s3_hit:'pop',toucan_s2:'pop',cow_s1:'water',cow_s3:'shield',cow_s2:'bless',kite:'wind',redpanda_s1_hit:'wind',redpanda_s2:'wind',dog_s1_hit:'starhit',sloth_s2_go:'boom',sloth_s1_hit:'pop',sloth_s3_hit:'dash',horse_kick:'heavy',horse_s1:'slash',horse_s1_last:'heavy',horse_ram:'hit',horse_s2_hit:'boom',
  kangaroo_p:'punch',kangaroo_cross:'heavy',kangaroo_s1_hit:'slam',kangaroo_jab:'punch',kangaroo_s2_hit:'boom'}};
export const FXT5={
 hippo_s1:{busy:.55,do:[[.26,'fx','hippo_s1',{}]]},hippo_s3:{busy:.7,do:[[.36,'fx','hippo_s3',{}],[.36,'shoot','hippo_s3',13,{}]]},hippo_s2:{busy:.75,do:[[.42,'fx','hippo_s2',{}],[.42,'shoot','hippo_s2',6.5,{}]]},
 walrus_s1:{busy:.5,do:[[.22,'fx','walrus_s1',{}],...[0,1,2,3].map(i=>[.24,'zone','walrus_s1',2.5,{fw:1+i*2.2}])]},walrus_s3:{busy:.5,do:[[.2,'fx','walrus_s3',{}]]},walrus_s2:{busy:.55,do:[[.3,'fx','walrus_s2',{}],[.3,'zone','walrus_s2',4,{}]]},
 leopard_s1:{busy:.28,do:[[0,'dash',1,.22],[0,'fx','leopard_s1',{d:.22}],[.2,'fx','leopard_cut',{}]]},leopard_s3:{busy:0,roam:1,do:[[0,'zone','leopard_s3',3.5,{}],[0,'haste',.25,2]]},leopard_s2:{busy:0,roam:1,do:[[0,'fx','leopard_s2',{d:2}],[0,'haste',.5,2],[2,'fx','leopard_s2_hit',{}]]},
 shark_s1:{busy:.42,do:[[0,'dash',1,.36],[0,'fx','shark_s1',{d:.36}],[.36,'fx','shark_bite',{fw:.9}]]},shark_s3:{busy:.36,do:[[.12,'fx','shark_s3',{}]]},shark_s2:{busy:.35,do:[[.2,'fx','shark_s2',{at:'aim'}],[.2,'zone','shark_s2',4,{at:'aim'}]]},
 axolotl_s1:{busy:.42,do:[[.22,'shoot','axolotl_s1',18,{end:'axolotl_s1_hit'}]]},axolotl_s3:{busy:.28,do:[[0,'zone','axolotl_s3',2.5,{}],[0,'dash',1,.26],[0,'fx','axolotl_s3',{d:.26}]]},axolotl_s2:{busy:.55,do:[[.6,'fx','axolotl_s2',{at:'aim',d:1.3}],[1.9,'fx','axolotl_s2_hit',{at:'aim'}]]},
 flamingo_s1:{busy:.42,do:[[.5,'fx','flamingo_s1',{at:'aim'}]]},flamingo_s3:{busy:.28,do:[...[0,1,2].map(i=>[0,'zone','flamingo_s3',2.2,{fw:i*2.2}]),[0,'dash',1,.28],[0,'fx','flamingo_s3',{d:.28}]]},flamingo_s2:{busy:0,roam:1,do:[[0,'fx','flamingo_s2',{d:3}],[0,'haste',.15,3]]},
 gecko_s1:{busy:.45,do:[[.24,'fx','gecko_shot',{}],[.24,'shoot','gecko_s1',34,{}]]},gecko_s3:{busy:.26,do:[[0,'dash',1,.24],[0,'fx','gecko_s3',{d:.8}]]},gecko_s2:{busy:0,roam:1,do:[[0,'fx','gecko_s2',{d:5}]]},
 toucan_s1:{busy:.45,do:[[.22,'shoot','toucan_s1',0,{lob:1,life:.42,end:'toucan_s1'}],[.98,'fx','toucan_s1',{at:'aim',fw:2.8}],[1.32,'fx','toucan_s1',{at:'aim',fw:5.6}]]},toucan_s3:{busy:.28,do:[[0,'zone','toucan_s3',6,{}],[0,'dash',1,.26],[0,'fx','toucan_s3',{d:.26}]]},toucan_s2:{busy:1.2,do:[0,1,2,3,4,5,6,7].map(i=>[.75+i*.11,'fx','toucan_s2',{fw:2.4+i*1.5}])},
 cow_s1:{busy:.48,do:[[.22,'fx','cow_s1',{}],[.22,'fx','milked',{}]]},cow_s3:{busy:.3,do:[[.14,'fx','cow_s3',{}],[.14,'fx','cow_guard',{d:3}]]},cow_s2:{busy:.35,do:[[.18,'fx','cow_s2',{d:5}],[.35,'haste',.35,4.8]]},
 redpanda_s1:{busy:.42,do:[[.2,'shoot','redpanda_s1',21,{end:'redpanda_s1_hit'}]]},redpanda_s3:{busy:.18,roam:1,do:[[0,'fx','redpanda_s3',{}],[.16,'fx','kite',{d:3}],[.16,'haste',.35,3]]},redpanda_s2:{busy:.55,do:[[.45,'fx','redpanda_s2',{at:'aim'}],[.45,'zone','redpanda_s2',4,{at:'aim'}]]},
 dog_s1:{busy:.45,do:[[.22,'shoot','dog_s1',0,{lob:1,life:.5,end:'dog_s1_hit'}]]},dog_s3:{busy:.36,do:[[0,'dash',1,.32],[0,'fx','dog_s3',{d:.32}],[.32,'fx','chimed',{}]]},dog_s2:{busy:0,roam:1,do:[[0,'fx','dog_s2',{d:5}],[0,'haste',.3,5]]},
 sloth_s1:{busy:.5,do:[[.26,'shoot','sloth_s1',16,{end:'sloth_s1_hit'}]]},sloth_s3:{busy:1.2,do:[[0,'fx','sloth_s3',{d:1.2}],[1.2,'fx','sloth_s3_hit',{d:2}],[1.2,'haste',.45,2]]},sloth_s2:{busy:.2,do:[[0,'fx','sloth_s2',{d:1}],[1,'fx','sloth_s2_go',{}]]},
 horse_s1:{busy:.9,do:[[.12,'fx','horse_s1',{}],[.42,'fx','horse_s1',{}],[.74,'fx','horse_s1_last',{}]]},horse_s3:{busy:0,roam:1,do:[[0,'fx','horse_s3',{d:2}],[0,'haste',.5,2]]},horse_s2:{busy:1,do:[[0,'dash',.6,.8],[0,'fx','horse_s2',{d:.8}],[.83,'fx','horse_s2_hit',{}]]},
 kangaroo_s1:{busy:.41,do:[[0,'leap',.36,2.8],[0,'fx','kangaroo_s1',{d:.36}],[.36,'fx','kangaroo_s1_hit',{}]]},kangaroo_s3:{busy:.05,do:[[0,'haste',-.5,3],[0,'fx','kangaroo_s3',{d:3}]]},kangaroo_s2:{busy:1.12,do:[[0,'fx','kangaroo_s2',{d:.82}],...[0,1,2,3,4].map(i=>[.12+i*.14,'fx','kangaroo_jab',{}]),[.9,'fx','kangaroo_s2_hit',{}]]}};
/** Stances: turns of the arms laid over whatever the body does, for d seconds after skill two. The numbers come from tools/stance.py. */
export const STANCE={kangaroo:{d:3,pose:{armL:[-.2869,.1586,-.3084,.893],foreL:[-.4102,-.0163,-.3697,.8335],handL:[-.1639,-.3532,-.0683,.9186],armR:[-.1818,-.1632,.2658,.9326],foreR:[-.5419,.0134,.4885,.6838],handR:[-.0504,.3724,.0465,.9255]}},bat:{d:.55,pose:{armL:[-.5166,-.2881,-.3776,.7125],foreL:[-.4037,-.0164,-.3639,.8393],handL:[-.075,-.2628,.3927,.8781],armR:[-.5166,.2881,.3776,.7125],foreR:[-.4037,.0164,.3639,.8393],handR:[-.075,.2628,-.3927,.8781]}}};
// Skills that borrow clips of the hero instead of their own, taken in turn.
export const CLIP={stoat:{s3:['atk1','atk2']}};
