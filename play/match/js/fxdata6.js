// Pictures of the sixth roster's skills. The words and options are explained at the top of fxdata3.js; fxdata.js joins the tables.
const GOLD='#ffd070',EMBER='#ff5a10',IVORY='#fff3d6',DRUM='#ffb45a',EARTH='#b0713a',SAND='#ffe0a0',TIDE='#6ad8e8',FOAM='#e8fbff',SHELL='#ff8a6a',WHITE='#ffffff',INK='#4a4a6a',STRIPE='#c8d0ff',HOT='#ff6a3a',CRIM='#ff4a4a',
 SILK='#e8dcff',NIGHT='#8a5ad8',WINDY='#c8e4ff',AZURE='#5a8af0',DUST='#ffe0a8',MOON='#fff4c8',WAX='#ffb060',GLOWB='#a0b8ff',VOLT='#d8e8ff',ABYSS='#5a6af0',STAR='#ffe88a',SUNNY='#ffc83a',JADE='#5af0dc',LAGOON='#2a9ac8',
 HONEY='#ffc43a',AMBER='#e08a1a',PETAL='#ffd8e8',SEED='#ffdc9a',OAT='#c8904a',FEAST='#ffb86a',PINKY='#ffa8c4',CLOUD='#eaf4ff',PARCEL='#d8a060',NITRO='#5ae0ff',SPEED='#ffb83a';
/** A short burst where something lands. */
const pop=(c,c1,n=14,t=0)=>['emit',{y:.6,n,t,s:.3,s1:t===3?0:.08,v:5,v0:1.5,up:4,grav:t===4?3:11,life:.6,c,c1,glow:t===4?0:1.5,...(t===4?{add:.1,spin:7}:{})}];
/** A trail behind a hero who rushes. */
const trail=(c,c1,t=2)=>['loop',{D:1,rate:44,do:[['emit',{w:'h',y:.6,r:.35,h:.6,t,s:.4,s1:t===2?1.2:.06,v:.5,up:.4,life:.4,c,c1,...(t===2?{a:.45,add:.3}:{glow:1.6})}],['emit',{w:'h',y:.9,h:.6,r:.4,t:1,st:1,s:.14,dirf:3.14,spread:.2,v:8,life:.22,c,glow:1.7}]]}];
/** Something that glows around a hero for as long as it lasts. */
const aura=(c,c1,t=0,rate=14)=>['loop',{D:1,rate,do:[['emit',{w:'h',y:.4,r:.55,h:1.1,t,s:.28,s1:.06,up:1.1,v:.3,life:.6,c,c1,...(t===4?{add:.1,spin:6}:{glow:1.6})}]]}];
export const FXR6={
 // shared states
 cowed:[['ring',{k:'unit',r:1.2,c:DRUM,D:1,F:1,a:.7}],['loop',{D:1,rate:4,do:[['emit',{w:'h',y:2.1,r:.3,t:2,s:.3,s1:.6,up:-.6,v:.2,life:.6,c:EARTH,a:.6,add:.1}]]}]],
 dusted:[['loop',{D:1,rate:7,do:[['emit',{w:'h',y:.8,r:.5,h:.9,t:3,s:.18,s1:0,up:.5,v:.2,life:.8,c:DUST,c1:WAX,glow:1.9}]]}]],
 snacked:[['emit',{w:'h',y:.6,n:10,r:.5,t:3,s:.24,s1:0,up:2.2,up0:.8,v:.3,life:.7,c:SEED,c1:HONEY,glow:1.9}],['shock',{w:'h',r:1.4,c:SEED,dur:.3}]],
 honeyed:[['emit',{w:'h',y:.6,n:12,r:.5,t:0,s:.28,s1:.06,up:2.4,up0:1,v:.3,life:.7,c:HONEY,c1:MOON,glow:1.5}],['shock',{w:'h',r:1.6,c:HONEY,dur:.35}]],
 jelly_zap:[['emit',{y:1,n:8,t:1,st:1,s:.16,v:7,v0:2,up:1,life:.22,c:VOLT,c1:GLOWB,glow:2.2}],['emit',{y:1,s:1.3,s1:.3,life:.12,v:0,c:VOLT,glow:1.8}]],
 jelly_arc:[['bolt',{c:GLOWB,dur:.2}]],
 // ---- gorilla
 gorilla_full:[['ring',{k:'circle',r:1.6,c:DRUM,dur:1,F:1}],['shock',{w:'h',r:2,c:GOLD,dur:.35}],aura(GOLD,EMBER)],
 gorilla_p:[['shock',{R:1.1,c:GOLD,dur:.4}],['crack',{R:.8,c:DRUM,dur:1.2}],['dust',{n:10,R:.5,v:4}],['shake',{k:.22}]],
 gorilla_upper:[['slash',{n:2,y:1,r:2,ang:2.6,roll:1.4,droll:-.3,delay:.04,c:'#ffffff',c2:DRUM,dur:.3}],['emit',{y:.7,n:12,t:3,s:.44,s1:0,v:4,up:8,up0:3,grav:7,life:.6,c:GOLD,c1:DRUM,glow:2.1}],['flash',{c:DRUM,i:40}]],
 gorilla_s1:[['crack',{R:1.1,c:DRUM,dur:1.6}],['shock',{R:1.1,c:SAND,dur:.3}],['stand',{p:'rock',n:5,R:.8,size:.6,dur:.9,lean:.3,sink:.25}],['dust',{n:9,R:.6,v:4}],['shake',{k:.2}]],
 gorilla_s3:[['shock',{R:1,c:GOLD,dur:.45}],['shock',{R:.65,c:DRUM,dur:.45,wait:.12}],['shock',{R:.35,c:GOLD,dur:.4,wait:.24}],['ring',{k:'unit',r:1.5,c:DRUM,D:1,F:1}],['shake',{k:.18}]],
 gorilla_leap:[['hop',{D:1,h:2.4}],['dust',{w:'h',n:10,r:.5,v:4}],trail(SAND,EARTH)],
 gorilla_s2:[['shock',{R:1.15,c:GOLD,dur:.5}],['crack',{R:.95,c:DRUM,dur:2.4}],['stand',{p:'rock',n:12,R:1,size:.9,D:1,lean:.12,sink:.3}],['dust',{n:18,R:.7,v:6,s:1.1}],['flash',{c:DRUM,i:55}],['shake',{k:.45}]],
 gorilla_beat:[['shock',{R:1,c:GOLD,dur:.45}],['emit',{y:.1,n:14,R:.7,t:3,s:.24,s1:0,up:2.4,v:.4,life:.5,c:GOLD,c1:DRUM,glow:1.9}],['shake',{k:.12}]],
 // ---- crab
 crab_s1_up:[['pincer',{}]],crab_s1:[['slash',{fw:.8,y:1.2,R:.8,r:3,ang:1.8,tilt:.5,c:IVORY,c2:SHELL,dur:.24}],['slash',{fw:.8,y:.7,r:3,ang:1.8,tilt:-.4,c:IVORY,c2:SHELL,dur:.24,d:-1}],['sparks',{fw:2.6,n:8,c:IVORY,c1:SHELL,v:6,y:.9}]],
 crab_grip:[['bite',{r:1.5,c:IVORY,c2:SHELL,dur:.28}],['ring',{k:'root',r:1.4,c:SHELL,D:1.5,F:1}],['shake',{k:.18}]],
 crab_s3:[['emit',{w:'h',y:.4,n:10,r:.5,t:5,s:.14,s1:.5,v:1.4,up:1,life:.6,c:FOAM,glow:1.5}],['loop',{D:1,rate:44,do:[['emit',{w:'h',y:.15,r:.5,t:0,s:.26,s1:.08,v:2,up:3.4,grav:11,life:.45,c:SAND,c1:TIDE,glow:1.1}]]}]],
 crab_bump:[['shock',{r:1.4,c:SAND,dur:.25}],['sparks',{n:8,c:IVORY,c1:SHELL,v:6,y:.8}],['shake',{k:.12}]],
 crab_s2:[['shock',{R:1.08,c:FOAM,dur:.5}],['ring',{k:'garden',R:.95,c:TIDE,dur:.6}],['emit',{w:'b',y:.2,n:34,t:0,s:.42,s1:.1,v:2.4,up:6,up0:2.5,grav:14,life:.7,c:FOAM,c1:TIDE,glow:1.4}],['emit',{w:'a',y:.2,n:10,t:4,s:.22,v:1,up:3,grav:7,life:.6,c:SAND,add:0,spin:5}],['shake',{k:.24}]],
 // ---- zebra
 zebra_white:[['slash',{y:1,r:1.5,ang:2.2,roll:.5,c:WHITE,c2:STRIPE,dur:.2}],['emit',{y:1,n:6,t:3,s:.24,s1:0,up:1.6,v:1.4,life:.45,c:WHITE,c1:STRIPE,glow:1.9}]],
 zebra_black:[['slash',{y:1,r:1.7,ang:2.4,roll:-.5,c:STRIPE,c2:INK,dur:.24}],['sparks',{n:8,c:WHITE,c1:NIGHT,v:7,y:1}],['shake',{k:.08}]],
 zebra_echo:[['slash',{n:2,y:1,r:1.6,ang:2,roll:.7,droll:-1.4,c:WHITE,c2:INK,dur:.2}]],
 zebra_s1:[['slash',{y:.9,R:.98,ang:2.4,roll:.25,c:WHITE,c2:INK,dur:.22,F:1}],['emit',{fw:1.8,y:.9,n:6,t:1,st:1,s:.16,v:7,life:.2,c:STRIPE,glow:1.8}]],
 zebra_s3:[trail(WHITE,INK),['hop',{D:1,h:.4}]],
 zebra_s2:[['ring',{k:'spiral',r:1.8,c:STRIPE,D:1,F:1}],['shock',{r:2.4,c:WHITE,dur:.4}],['loop',{D:1,rate:12,do:[['emit',{w:'h',y:.3,h:1.5,r:.95,orbit:1,v:6,t:1,st:1,s:.16,life:.35,c:WHITE,c1:INK,glow:1.5}]]}]],
 // ---- lobster
 lobster_p:[['pillar',{r:1,h:3,c:SHELL,dur:.6,F:1}],['ring',{k:'circle',r:1.6,c:CRIM,D:1,F:1}],['emit',{w:'h',y:1,n:14,t:4,s:.3,v:4,up:3,grav:8,life:.7,c:SHELL,c1:IVORY,add:.05,spin:8}],['shock',{w:'h',r:2,c:IVORY,dur:.35}]],
 lobster_s1:[['slash',{y:1.1,R:.95,ang:2.2,tilt:.35,c:IVORY,c2:CRIM,dur:.24,F:1}],['slash',{y:.8,R:.95,ang:2.2,tilt:-.35,c:IVORY,c2:CRIM,dur:.24,F:1,d:-1}],['shake',{k:.14}]],
 lobster_cut:[['bite',{r:1.3,c:WHITE,c2:CRIM,dur:.22}],['sparks',{n:7,c:IVORY,c1:CRIM,v:7,y:1}]],
 lobster_s3:[['slash',{y:.6,R:.98,ang:5.6,c:IVORY,c2:SHELL,dur:.3}],['emit',{y:.3,n:16,R:.5,t:5,s:.14,s1:.5,v:3,up:1.4,life:.55,c:FOAM,glow:1.5}],['dust',{n:8,R:.5,v:4}],['shake',{k:.14}]],
 lobster_s2:[['pillar',{r:1.2,h:4,c:HOT,dur:.7,F:1}],['ring',{k:'circle',R:1,c:HOT,cf:'#ff3a3a',D:1,F:1}],['loop',{D:1,rate:24,do:[['emit',{w:'h',R:.8,y:.1,t:5,s:.12,s1:.46,up:1.8,v:.2,life:.6,c:'#ffc0a0',glow:1.5}],['emit',{w:'h',y:.5,h:.9,r:.45,t:2,s:.5,s1:1.3,up:1.8,v:.2,life:.7,c:'#ffe8e0',a:.35,add:.35}]]}]],
 // ---- spider
 spider_p:[['ring',{k:'root',r:1.1,c:SILK,dur:.5,F:1}],['emit',{w:'h',y:1.1,n:8,r:.4,t:3,s:.22,s1:0,up:1,v:.6,life:.5,c:SILK,c1:NIGHT,glow:1.8}]],
 spider_s1:[trail(SILK,NIGHT),['hop',{D:1,h:1.3}]],
 spider_zip:[['bolt',{c:SILK,dur:.3}]],
 spider_s3:[['emit',{fw:.9,y:1.1,n:8,t:1,st:1,s:.16,dirf:0,spread:.3,v:9,life:.24,c:SILK,glow:1.9}]],
 web_gone:[['ring',{k:'shock',R:1,c:SILK,dur:.35,F:1}],['emit',{y:.2,n:14,t:3,s:.2,s1:0,up:1.2,v:1.6,life:.5,c:SILK,c1:NIGHT,glow:1.8}]],
 spider_pull:[['bolt',{c:SILK,dur:.25}],['ring',{k:'root',r:1.2,c:SILK,dur:.6,F:1}],['shake',{k:.12}]],
 spider_s2:[trail(SILK,NIGHT),['hop',{D:1,h:1}]],
 spider_cocoon:[['ring',{k:'root',r:1.5,c:SILK,D:1,F:1}],['loop',{D:1,rate:36,do:[['emit',{w:'h',y:.3,h:1.6,r:.6,orbit:1,v:6,t:1,st:1,s:.2,life:.4,c:WHITE,c1:SILK,glow:1.5}]]}]],
 spider_s2_hit:[['slash',{n:3,y:1,r:2.1,ang:2.2,roll:.6,droll:-.9,delay:.03,c:WHITE,c2:NIGHT,dur:.26}],['emit',{y:1,n:20,t:1,st:1,s:.2,v:8,v0:2,up:2,life:.4,c:SILK,c1:NIGHT,glow:1.9}],['shock',{r:2,c:SILK,dur:.35}],['shake',{k:.24}]],
 // ---- swallow
 swallow_p:[['ring',{k:'unit',r:1.2,c:WINDY,dur:.8,F:1}],['emit',{w:'h',y:.6,n:8,r:.6,orbit:1,v:5,t:4,s:.22,life:.5,c:AZURE,c1:WHITE,add:.1,spin:7}]],
 swallow_cut:[['slash',{n:2,y:1,r:1.6,ang:1.9,roll:.6,droll:-1.2,c:WHITE,c2:AZURE,dur:.2,delay:.02}],['emit',{y:1,n:6,t:4,s:.2,v:4,up:1,grav:3,life:.5,c:AZURE,c1:WINDY,add:.05,spin:7}]],
 swallow_s1:[trail(WINDY,AZURE)],
 swallow_s3:[['ring',{k:'spiral',R:1,c:WINDY,D:1,F:1}],['loop',{D:1,rate:46,do:[['emit',{w:'h',y:.4,h:1.6,r:1.1,orbit:1,v:9,t:1,st:1,s:.18,life:.3,c:WINDY,c1:AZURE,glow:1.7}],['emit',{w:'h',y:.8,r:.8,orbit:1,v:6,t:4,s:.2,life:.5,c:AZURE,add:.05,spin:7}]]}]],
 swallow_s3_hit:[['slash',{n:2,y:.8,R:.98,ang:5.8,dya:3.1,delay:.04,c:WHITE,c2:AZURE,dur:.3,F:1}],['shock',{R:1.1,c:WINDY,dur:.35}],pop(AZURE,WINDY,12,4),['shake',{k:.16}]],
 swallow_s2:[trail(WHITE,AZURE),['ring',{k:'unit',r:1.4,c:AZURE,D:1,F:1}],['loop',{D:1,rate:26,do:[['emit',{w:'h',y:.7,r:.5,t:4,s:.26,v:1.6,up:.6,life:.6,c:AZURE,c1:WINDY,add:.05,spin:8}]]}]],
 // ---- moth
 moth_p:[['shock',{R:1.1,c:DUST,dur:.4}],['emit',{y:.8,n:20,R:.4,t:6,s:.6,s1:.08,v:4,v0:1,up:3,life:.5,c:GOLD,c1:EMBER,glow:2}],['emit',{y:1,n:12,t:3,s:.28,s1:0,v:6,up:1.4,life:.55,c:MOON,glow:2.2}],['shake',{k:.12}]],
 moth_spin:[['shock',{r:1.8,c:WAX,dur:.4}],['emit',{y:.9,n:26,R:1.1,t:3,s:.24,s1:.05,v:-1.6,up:1.2,life:.6,c:MOON,c1:WAX,glow:2}],['loop',{D:.8,rate:40,do:[['emit',{w:'b',y:.4,h:1.6,orbit:1,v:6,t:3,s:.2,s1:0,up:.4,life:.45,c:MOON,c1:DUST,glow:2}]]}]],
 moth_hatch:[['shock',{r:2.4,c:MOON,dur:.45}],['emit',{y:1,n:26,R:.5,t:4,s:.36,s1:.2,v:4.6,up:2.4,life:.9,c:DUST,c1:WAX,add:.3,spin:9}],['emit',{y:1,n:14,t:3,s:.3,s1:0,v:5,up:2,life:.6,c:MOON,glow:2.2}],['flash',{c:WAX,i:40}]],
 moth_s1_hit:[['shock',{R:.8,c:DUST,dur:.3}],['emit',{y:.7,n:14,t:2,s:.5,s1:1.4,v:2.6,up:.6,life:.7,c:DUST,c1:WAX,a:.4,add:.4}],['emit',{y:.8,n:10,t:3,s:.26,s1:0,v:4,up:1.4,life:.6,c:MOON,glow:2.1}]],
 moth_s3:[['loop',{D:1,rate:50,do:[['emit',{w:'h',y:.8,h:.8,r:.5,t:4,s:.28,v:1.4,up:.7,life:.7,c:DUST,c1:WAX,add:.3,spin:9}],['emit',{w:'h',y:.8,h:.6,r:.4,t:3,s:.2,s1:0,v:.6,life:.5,c:MOON,glow:2}]]}]],
 moth_s2:[['ring',{k:'garden',R:1,c:WAX,cf:'#ff5a7a',D:1}],['pillar',{r:.8,h:5,c:MOON,D:1}],['loop',{D:1,rate:34,do:[['emit',{y:.2,r:.35,t:6,s:.9,s1:.12,up:4.6,up0:2.4,v:.3,life:.7,c:MOON,c1:EMBER,glow:2}],['emit',{w:'b',y:.6,h:1.2,orbit:1,v:5,t:4,s:.26,up:.3,life:.7,c:DUST,c1:WAX,add:.3,spin:9}]]}]],
 moth_s2_hit:[['shock',{R:1.2,c:MOON,dur:.5}],['shock',{R:.75,c:WAX,dur:.5,wait:.08}],['crack',{R:.8,c:EMBER,dur:1.6}],['emit',{y:.4,n:34,R:.6,t:6,s:.9,s1:.1,v:5,v0:1,up:5,up0:2,life:.7,c:GOLD,c1:EMBER,glow:2.1}],['flash',{c:WAX,i:60}],['shake',{k:.36}]],
 // ---- jellyfish
 jellyfish_s1:[['emit',{fw:.9,y:1.1,n:12,t:5,s:.16,s1:.5,v:2.4,up:1,life:.6,c:GLOWB,glow:1.8}],['emit',{fw:.9,y:1.1,s:1.5,s1:.3,life:.16,v:0,c:VOLT,glow:1.8}]],
 jelly_bolt:[['bolt',{c:GLOWB,dur:.34,s:2}],['bolt',{c:VOLT,dur:.26,s:1.2}],['emit',{y:1,n:5,t:1,st:1,s:.15,v:6,v0:2,up:1,life:.2,c:VOLT,c1:GLOWB,glow:2.2}]],
 jelly_gone:[['emit',{y:1.1,n:14,t:5,s:.14,s1:.5,v:2.6,up:1.6,life:.7,c:GLOWB,glow:1.7}],['emit',{y:1.1,n:8,t:1,st:1,s:.17,v:6,life:.22,c:VOLT,glow:2.2}],['shock',{r:1.5,c:GLOWB,dur:.35}]],
 jelly_trade:[['bolt',{c:GLOWB,dur:.3}]],
 jelly_swap:[['shock',{r:2,c:VOLT,dur:.4}],['emit',{w:'h',y:1,n:20,r:.7,orbit:1,v:5,t:5,s:.16,s1:.5,up:1.6,life:.6,c:GLOWB,c1:VOLT,glow:1.9}],['flash',{c:ABYSS,i:26}]],
 jellyfish_s2:[['ring',{k:'garden',R:1,c:GLOWB,cf:'#ff6a9a',D:1}],['shock',{R:1.1,c:VOLT,dur:.45}],['flash',{c:ABYSS,i:40}],['shake',{k:.16}]],
 // ---- giraffe
 giraffe_shot:[['emit',{fw:1.2,y:1.4,n:9,t:3,s:.3,s1:0,dirf:0,spread:.4,v:6,life:.35,c:STAR,glow:2.2}],['shock',{fw:.8,y:1.2,r:1.1,c:MOON,dur:.22}]],
 giraffe_s1_hit:[['shock',{R:1.2,c:STAR,dur:.3}],pop(STAR,SUNNY,12,3),['shake',{k:.14}]],
 giraffe_s3:[['slash',{y:1.2,R:.98,ang:3,c:MOON,c2:SUNNY,dur:.32,F:1}],['emit',{fw:1.6,y:.6,n:14,t:2,s:.6,s1:1.6,dirf:0,spread:1.1,v:6,life:.5,c:SAND,a:.4,add:.2}],['shake',{k:.18}]],
 giraffe_s2:[['perch',{D:1,h:2.6}],['pillar',{r:.8,h:7,c:STAR,dur:.6,F:1}],['ring',{k:'spiral',r:1.7,c:MOON,D:1,F:1,a:.7}],['loop',{D:1,rate:16,do:[['emit',{w:'h',y:3.4,r:1,orbit:1,v:2,t:3,s:.3,s1:0,up:.6,life:.7,c:STAR,c1:MOON,glow:2.2}]]}]],
 giraffe_aim:[['lane',{c:STAR,r:1.5,dur:.45,a:.55}],['pillar',{r:.35,h:9,c:STAR,dur:.35,F:1}]],
 giraffe_bow:[['emit',{fw:1.4,y:1.6,n:14,t:3,s:.5,s1:0,dirf:0,spread:.5,v:8,life:.4,c:STAR,glow:2.4}],['shock',{fw:1,y:1.2,r:1.9,c:MOON,dur:.28}],['shake',{k:.16}]],
 giraffe_s2_hit:[['shock',{R:1.2,c:MOON,dur:.35}],pop(STAR,SUNNY,16,3),['flash',{c:STAR,i:35}],['shake',{k:.2}]],
 // ---- kingfisher
 kingfisher_shot:[['emit',{fw:1.1,y:1.1,n:8,t:4,s:.22,dirf:0,spread:.4,v:6,life:.4,c:JADE,c1:LAGOON,add:.1,spin:8}],['shock',{fw:.8,y:1,r:1,c:JADE,dur:.2}]],
 kingfisher_cut:[['slash',{y:1,r:1.4,ang:1.8,roll:.6,c:WHITE,c2:LAGOON,dur:.2}],['emit',{y:1,n:7,t:0,s:.2,s1:.05,v:4,up:3,grav:10,life:.4,c:JADE,c1:LAGOON,glow:1.5}]],
 kingfisher_s3:[['loop',{D:1,rate:46,do:[['emit',{w:'h',y:.1,r:.3,t:0,s:.28,s1:.08,v:1.8,up:3.6,grav:12,life:.45,c:FOAM,c1:JADE,glow:1.4}],['emit',{w:'h',y:.8,r:.4,t:4,s:.2,v:.8,life:.4,c:JADE,c1:SUNNY,add:.05,spin:8}]]}]],
 kingfisher_s2:[['ring',{k:'spiral',r:1.6,c:JADE,D:1,F:1}],['shock',{r:2,c:JADE,dur:.35}],aura(JADE,LAGOON,4,18)],
 // ---- bee
 bee_stuck:[['ring',{k:'fill',r:1.1,c:HONEY,D:1,F:1,a:.55}],['emit',{y:.7,n:14,t:0,s:.34,s1:.12,v:3.4,up:3,grav:12,life:.6,c:HONEY,c1:AMBER,glow:1.2}],['loop',{D:1,rate:6,do:[['emit',{w:'h',y:1,r:.4,h:.5,t:0,s:.22,s1:.12,up:-1.4,v:.1,life:.6,c:HONEY,c1:AMBER,glow:1.1}]]}]],
 bee_s3:[['ring',{k:'root',R:.7,c:HONEY,D:1,F:1}],['shock',{w:'h',r:1.8,c:HONEY,dur:.35}],['loop',{D:1,rate:22,do:[['emit',{w:'h',y:.7,h:1.1,R:.5,orbit:1,v:7,t:0,s:.18,s1:.1,life:.4,c:HONEY,c1:INK,glow:1.2}]]}]],
 bee_s2:[['ring',{k:'root',R:1,c:HONEY,cf:'#ff7a4a',D:1}],['pillar',{R:.96,h:3,c:HONEY,D:1}],['shock',{R:1.1,c:MOON,dur:.4}]],
 // ---- hamster
 hamster_s1:[['shock',{w:'h',r:1.7,c:SEED,dur:.35}],['emit',{w:'h',y:.5,n:16,r:.5,t:3,s:.28,s1:0,up:2.6,up0:1,v:.4,life:.7,c:SEED,c1:HONEY,glow:2}],['loop',{D:1,rate:7,do:[['emit',{w:'h',y:.2,r:.4,t:4,s:.2,v:.8,up:.6,life:.5,c:OAT,add:.05,spin:7}]]}]],
 hamster_s3:[['loop',{D:1,rate:46,do:[['dust',{w:'h',n:1,r:.4,c:'#e0c498',v:1.6}],['emit',{w:'h',y:.6,h:.8,r:.7,orbit:1,v:10,t:1,st:1,s:.17,life:.2,c:SEED,glow:1.8}]]}]],
 hamster_s3_hit:[['shock',{r:1.8,c:SEED,dur:.3}],['sparks',{n:12,c:MOON,c1:OAT,v:8,y:.9}],pop(SEED,OAT,8,4),['shake',{k:.2}]],
 hamster_s2:[['ring',{k:'garden',R:1,c:FEAST,dur:1.4}],['shock',{R:1,c:MOON,dur:.5}],['shock',{R:.6,c:FEAST,dur:.5,wait:.1}],['emit',{y:.8,n:26,r:.8,t:4,s:.3,v:6,up:5,grav:7,life:.9,c:HONEY,c1:'#8ad86a',add:.1,spin:7}]],
 feasted:[['pillar',{r:.8,h:2.6,c:FEAST,dur:.6,F:1}],['ring',{k:'unit',r:1.3,c:FEAST,D:1,F:1}],aura(SEED,HONEY,3,6)],
 // ---- pig
 pig_call:[['ring',{k:'unit',r:1.3,c:PINKY,dur:.5,F:1}],['emit',{w:'h',y:2,n:6,t:3,s:.26,s1:0,up:2,v:1,life:.5,c:PINKY,glow:2}]],
 pig_s1_hit:[['shock',{R:1.1,c:IVORY,dur:.4}],['crack',{R:.7,c:PARCEL,dur:1.1}],['emit',{y:.5,n:16,t:4,s:.3,v:5,up:5,grav:8,life:.7,c:IVORY,c1:PARCEL,add:.05,spin:8}],['dust',{n:8,R:.5,v:4}],['shake',{k:.2}]],
 pig_s3:[['slash',{n:3,y:1,R:.9,ang:5.2,dya:2.1,delay:.03,c:CLOUD,c2:PINKY,dur:.3,F:1}],['shock',{R:1.1,c:CLOUD,dur:.4}],['loop',{D:1,rate:16,do:[['emit',{w:'h',y:.8,h:.6,r:.6,orbit:1,v:8,t:1,st:1,s:.16,life:.25,c:CLOUD,glow:1.6}],['emit',{w:'h',y:.3,t:2,s:.4,s1:1.2,v:.6,life:.5,c:CLOUD,a:.35,add:.3}]]}]],
 pig_s2:[['lane',{c:PINKY,cf:'#ff5a5a',r:1.9,dur:.8}],['emit',{w:'h',y:2,n:8,t:3,s:.3,s1:0,up:4,v:1,life:.5,c:PINKY,glow:2}]],
 pig_s2_hit:[['shock',{R:1.1,c:SAND,dur:.35}],['crack',{R:.75,c:HOT,dur:1.2}],['emit',{y:.4,n:14,R:.3,t:6,s:.7,s1:.1,v:3.4,up:4,up0:1,life:.45,c:GOLD,c1:EMBER,glow:2}],['emit',{y:.6,n:5,t:2,s:.7,s1:1.9,v:1.4,up:1.6,life:.8,c:'#ffe8e8',a:.4,add:.2}],['shake',{k:.18}]],
 // ---- cheetah
 cheetah_p:[['ring',{k:'unit',r:1.3,c:SPEED,dur:.7,F:1}],['shock',{w:'h',r:1.8,c:SPEED,dur:.3}],['emit',{w:'h',y:.4,n:10,r:.4,t:1,st:1,s:.16,dirf:3.14,spread:.4,v:9,life:.3,c:SPEED,glow:2}]],
 cheetah_s1:[trail(SPEED,HOT)],
 cheetah_s1_hit:[['slash',{y:.8,R:.98,ang:5.4,c:MOON,c2:SPEED,dur:.3,F:1}],['dust',{n:12,R:.7,v:5}],['sparks',{n:9,c:GOLD,c1:EMBER,v:8}],['shake',{k:.16}]],
 cheetah_s3:[['ring',{k:'unit',r:1.4,c:NITRO,D:1,F:1}],['shock',{w:'h',r:2,c:NITRO,dur:.3}],['loop',{D:1,rate:34,do:[['emit',{w:'h',y:.4,r:.25,t:6,s:.6,s1:.08,dirf:3.14,spread:.2,v:6,life:.35,c:NITRO,c1:ABYSS,glow:2.1}],['emit',{w:'h',y:.8,h:.7,r:.5,t:1,st:1,s:.16,dirf:3.14,spread:.1,v:12,life:.22,c:WHITE,glow:1.6}]]}]],
 cheetah_ram:[['shock',{r:1.9,c:NITRO,dur:.3}],['sparks',{n:14,c:WHITE,c1:NITRO,v:9,y:.9}],['shake',{k:.24}]],
 cheetah_s2:[['ring',{k:'spiral',R:1,c:SPEED,cf:'#ff5a5a',D:1}],trail(SPEED,HOT)],
 cheetah_lap:[['slash',{y:.7,R:.98,ang:3.4,c:MOON,c2:SPEED,dur:.24}],['emit',{w:'b',y:.2,n:8,t:2,s:.5,s1:1.3,orbit:1,v:5,life:.45,c:SAND,a:.4,add:.15}]],
 cheetah_s2_hit:[['slash',{n:3,y:.8,R:1,ang:5.6,dya:2.1,delay:.03,c:WHITE,c2:HOT,dur:.34}],['shock',{R:1.2,c:SPEED,dur:.45}],['crack',{R:.8,c:HOT,dur:1.6}],['flash',{c:SPEED,i:45}],['shake',{k:.32}]]};
export const FXZ6={
 gorilla_s2:[['ring',{k:'circle',R:1,c:DRUM,cf:'#ff6a4a',D:1}],['ring',{k:'fill',R:.96,c:EARTH,cf:'#a84a3a',D:1,a:.35}]],
 zebra_s3:[['ring',{k:'fill',R:1,c:WHITE,cf:'#ff9aa8',D:1,a:.45}],['ring',{k:'fill',R:.55,c:INK,cf:'#6a2a3a',D:1,a:.6}],['loop',{D:1,rate:4,do:[['emit',{w:'a',y:.1,t:1,st:1,s:.14,up:.6,v:.4,life:.5,c:WHITE,glow:1.5}]]}]],
 spider_web:[['ring',{k:'web',R:1,c:'#f0e6ff',cf:'#ff8aa8',D:1}],['loop',{D:1,rate:3,do:[['emit',{w:'a',y:.1,t:3,s:.2,s1:0,up:.4,v:.1,life:.7,c:SILK,c1:NIGHT,glow:1.8}]]}]],
 moth_cloud:[['ring',{k:'fill',R:1,c:WAX,cf:'#d85a5a',D:1,a:.4}],['loop',{D:1,rate:16,do:[['emit',{w:'a',y:.4,h:.9,t:2,s:.8,s1:1.7,v:.3,up:.2,life:.9,c:DUST,c1:WAX,a:.3,add:.4,spin:.6}],['emit',{w:'a',y:.4,h:1.1,t:3,s:.2,s1:0,v:.3,up:.3,life:.8,c:MOON,glow:2}]]}]],
 moth_s2:[['ring',{k:'fill',R:1,c:WAX,cf:'#d8485a',D:1,a:.4}]],
 jelly_drift:[['jelly',{size:1.15,v:1.8,h:1.75}],['loop',{D:1,rate:9,do:[['emit',{y:1.5,R:.9,r:.5,t:1,st:1,s:.15,v:4,life:.2,c:VOLT,glow:2.3}],['emit',{y:1.6,r:.4,t:5,s:.1,s1:.4,up:.6,v:.3,life:.8,c:GLOWB,glow:1.5}]]}]],
 jellyfish_s2:[['ring',{k:'fill',R:1,c:ABYSS,cf:'#a84a8a',D:1,a:.4}],['loop',{D:1,rate:20,do:[['emit',{w:'a',y:.2,t:5,s:.2,s1:.7,up:1.6,up0:.6,v:.2,life:1.1,c:GLOWB,glow:1.6}],['emit',{w:'a',y:.5,h:1,t:3,s:.2,s1:0,up:.5,v:.2,life:.8,c:VOLT,glow:2}]]}]],
 kingfisher_s3:[['ring',{k:'garden',R:1,c:JADE,cf:'#ff8a9a',D:1,a:.7}],['loop',{D:1,rate:6,do:[['emit',{w:'a',y:.05,t:5,s:.14,s1:.6,v:.1,life:.7,c:FOAM,glow:1.4}]]}]],
 bee_s2:[['ring',{k:'fill',R:1,c:HONEY,cf:'#d86a3a',D:1,a:.35}],['loop',{D:1,rate:22,do:[['emit',{w:'a',R:.9,y:.6,h:1.6,orbit:1,v:6,t:0,s:.18,s1:.1,life:.5,c:HONEY,c1:INK,glow:1.2}],['emit',{w:'a',y:.2,t:4,s:.24,up:1,v:.3,life:.9,c:PETAL,c1:HONEY,add:.1,spin:5}]]}]]};
export const FXP6={
 spider_s3:{m:'dart|#f4ecff|1.6|.09|.8',step:.012,do:[['emit',{s:.2,s1:.08,v:0,life:.35,c:SILK,glow:1.4}],['emit',{t:1,st:1,s:.12,v:.8,life:.2,c:NIGHT,glow:1.6}]],end:SILK},
 spider_web:{m:'orb|#e8dcff|.9|.2',step:.02,do:[['emit',{t:1,st:1,r:.2,s:.16,v:1.4,life:.3,c:SILK,glow:1.6}]],end:SILK},
 moth_s1:{m:'orb|#ffe0a8|1.6|.24',step:.02,do:[['emit',{r:.2,t:3,s:.26,s1:0,v:.6,life:.5,c:MOON,c1:WAX,glow:2}],['emit',{r:.2,t:2,s:.4,s1:1,v:.3,life:.4,c:DUST,a:.4,add:.4}]],end:WAX},
 jellyfish_s2:{m:'bubble|#b8c8ff|1.4|.34',turn:[0,2,0],step:.03,do:[['emit',{r:.2,y:-.2,t:1,st:1,s:.14,up:-1,v:.3,life:.3,c:GLOWB,glow:1.8}],['emit',{r:.2,t:5,s:.1,s1:.36,v:.2,life:.4,c:VOLT,glow:1.5}]],end:GLOWB},
 giraffe_s2:{m:'dart|#fff0b0|2.8|.42|3.4',step:.012,do:[['emit',{r:.5,t:3,s:.7,s1:.05,v:.5,life:.45,c:STAR,c1:MOON,glow:2.2}],['emit',{s:1,s1:.15,v:0,life:.22,c:SUNNY,glow:1.5,a:.6}]],end:STAR},
 giraffe_s1:{m:'dart|#fff0b0|2.6|.12|1.2',step:.012,do:[['emit',{s:.34,s1:.03,v:0,life:.24,c:STAR,glow:2}],['emit',{t:3,s:.26,s1:0,v:.8,life:.45,c:MOON,c1:SUNNY,glow:2.2}]],end:STAR},
 kingfisher_s1:{m:'dart|#a8fff0|2.4|.13|1',step:.012,do:[['emit',{s:.32,s1:.03,v:0,life:.2,c:JADE,glow:1.9}],['emit',{t:4,s:.18,v:.8,life:.4,c:JADE,c1:LAGOON,add:.1,spin:8}]],end:JADE},
 kingfisher_s2:{m:'dart|#a8fff0|2.2|.07|.6',step:.016,do:[['emit',{s:.2,s1:.02,v:0,life:.16,c:JADE,glow:1.8}]],end:JADE},
 bee_s1:{m:'orb|#ffc83a|.9|.28',step:.022,do:[['emit',{r:.12,t:0,s:.28,s1:.12,v:.3,up:-.4,grav:5,life:.4,c:HONEY,c1:AMBER,glow:1.2}]],end:HONEY},
 hamster_p:{m:'orb|#c89048|.3|.14',turn:[8,0,4],step:.03,do:[['emit',{t:3,s:.18,s1:0,v:.2,life:.3,c:SEED,glow:1.8}]]},
 hamster_s1:{m:'orb|#e8b468|.4|.24',turn:[7,0,3],step:.024,do:[['emit',{t:3,s:.24,s1:0,v:.4,life:.4,c:SEED,c1:HONEY,glow:2}]]},
 a_moth:{m:'orb|#ffe4b0|2|.14',step:.018,do:[['emit',{t:3,s:.24,s1:0,v:.2,life:.3,c:MOON,c1:WAX,glow:2}]],end:WAX},
 a_jellyfish:{m:'orb|#c8d8ff|2.2|.14',step:.018,do:[['emit',{t:1,st:1,r:.12,s:.13,v:2,life:.15,c:VOLT,glow:2.1}],['emit',{s:.3,s1:.05,v:0,life:.2,c:GLOWB,glow:1.7}]],end:GLOWB},
 a_giraffe:{m:'dart|#fff0b0|2.2|.07|.9',step:.014,do:[['emit',{s:.2,s1:.02,v:0,life:.18,c:STAR,glow:1.7}]],end:STAR},
 a_kingfisher:{m:'dart|#a8fff0|2.2|.06|.7',step:.014,do:[['emit',{s:.18,s1:.02,v:0,life:.16,c:JADE,glow:1.7}]],end:JADE},
 a_bee:{m:'orb|#ffd04a|1.2|.14',step:.022,do:[['emit',{t:0,s:.2,s1:.06,v:.2,life:.26,c:HONEY,c1:AMBER,glow:1.3}]],end:HONEY},
 a_hamster:{m:'dart|#e8b870|.8|.09|.34',turn:[0,0,10],step:.024,do:[['emit',{t:3,s:.16,s1:0,v:.2,life:.24,c:SEED,glow:1.7}]],end:SEED},
 a_pig:{m:'can|#f4d8a8|.3|.1|.36',turn:[0,0,9],step:.02,do:[['emit',{s:.24,s1:.04,v:.1,life:.2,c:PINKY,glow:1.6}]],end:PINKY}};
export const FXA6={gorilla:['#fff0c8','#e08a3a',2.6,2.7,1],crab:['#fff4e0','#ff7a5a',2.4,2.6,1],zebra:['#ffffff','#5a5a86',2.4,2.6,2],lobster:['#fff0e0','#ff4a4a',2.3,2.7,2],spider:['#ffffff','#8a5ad8',2.2,2.5,2],swallow:['#ffffff','#5a8af0',2.2,2.4,2],cheetah:['#fff4c8','#ff8a2a',2.4,2.6,1]};
export const FXS6={gorilla:['slam','roar','heavy','heavy'],crab:['punch','dash','water','heavy'],zebra:['punch','dash','roar','punch'],lobster:['slash','leap','roar','slash'],spider:['sling','arrow','leap','slash'],swallow:['dash','wind','slash','slash'],
 moth:['orb','wind','horn','orb'],jellyfish:['water','wind','water','orb'],giraffe:['arrow','wind','stars','arrow'],kingfisher:['arrow','dash','arrow','arrow'],bee:['sling','bless','horn','orb'],hamster:['sling','dash','horn','sling'],pig:['horn','wind','horn','gun'],cheetah:['dash','horn','dash','slash'],
 hit:{gorilla_full:'horn',gorilla_p:'boom',gorilla_upper:'heavy',gorilla_s1:'slam',gorilla_s2:'boom',gorilla_beat:'slam',crab_grip:'heavy',crab_bump:'punch',crab_s2:'water',zebra_white:'punch',zebra_black:'heavy',zebra_echo:'punch',lobster_p:'shield',lobster_cut:'slash',lobster_s3:'slash',spider_p:'pop',spider_s1:'leap',spider_pull:'arrow',spider_s2_hit:'heavy',
  swallow_cut:'slash',swallow_s3_hit:'slash',moth_p:'boom',moth_spin:'shield',moth_hatch:'bless',moth_s1_hit:'pop',moth_s2_hit:'boom',jelly_zap:'pop',jelly_bolt:'pop',jelly_gone:'dew',jelly_swap:'bless',giraffe_s1_hit:'starhit',giraffe_s3:'wind',giraffe_s2_hit:'starhit',giraffe_bow:'arrow',kingfisher_cut:'slash',bee_stuck:'pop',honeyed:'dew',bee_s3:'bless',snacked:'dew',hamster_s1:'dew',hamster_s3_hit:'heavy',hamster_s2:'bless',
  pig_s1_hit:'slam',pig_s2_hit:'boom',cheetah_s1_hit:'slash',cheetah_ram:'heavy',cheetah_lap:'slash',cheetah_s2_hit:'boom'}};
const each=(n,f)=>Array.from({length:n},(_,i)=>f(i));
export const FXT6={
 gorilla_s1:{busy:.6,do:each(3,i=>[.3+i*.13,'fx','gorilla_s1',{fw:1.25+i*2.5}])},gorilla_s3:{busy:.4,do:[[.18,'fx','gorilla_s3',{d:3}]]},gorilla_s2:{busy:.6,do:[[0,'leap',.5,2.4],[0,'fx','gorilla_leap',{d:.5}],[.5,'fx','gorilla_s2',{d:4}],[.5,'zone','gorilla_s2',4,{}],...each(4,i=>[1.2+i*.8,'fx','gorilla_beat',{}])]},
 crab_s1:{busy:.75,do:[[0,'fx','crab_s1_up',{}],[.2,'fx','crab_s1',{}]]},crab_s3:{busy:.34,do:[[0,'dash',1,.3],[0,'fx','crab_s3',{d:.3}]]},crab_s2:{busy:.5,do:each(3,i=>[.35+i*.55,'fx','crab_s2',{}])},
 zebra_s1:{busy:.62,do:each(3,i=>[.14+i*.17,'fx','zebra_s1',{}])},zebra_s3:{busy:.32,do:[...each(4,i=>[0,'zone','zebra_s3',3.5,{fw:i*1.9}]),[0,'dash',1,.28],[0,'fx','zebra_s3',{d:.28}]]},zebra_s2:{busy:0,roam:1,do:[[0,'fx','zebra_s2',{d:6}]]},
 lobster_s1:{busy:.45,do:[[.2,'fx','lobster_s1',{}]]},lobster_s3:{busy:.28,do:[[0,'fx','lobster_s3',{}],[0,'dash',1,.26]]},lobster_s2:{busy:0,roam:1,do:[[0,'fx','lobster_s2',{d:6}],[0,'haste',.15,6]]},
 spider_s1:{busy:.3,do:[[0,'shoot','spider_web',0,{lob:1,life:.2}],[.2,'zone','spider_web',2.4,{at:'aim'}],[.7,'fx','spider_s1',{d:.28}],[.7,'dash',1,.28]]},spider_s3:{busy:.5,do:[[.14,'fx','spider_s3',{}],[.14,'shoot','spider_s3',34,{}],[.36,'dash',.8,.2]]},spider_s2:{busy:.5,do:[[0,'dash',1,.3],[0,'fx','spider_s2',{d:.3}],[.32,'fx','spider_s2_hit',{fw:1}]]},
 swallow_s1:{busy:.26,do:[[0,'dash',1,.22],[0,'fx','swallow_s1',{d:.22}],[.2,'fx','swallow_cut',{}]]},swallow_s3:{busy:.7,do:[[0,'fx','swallow_s3',{d:.7}],[.7,'fx','swallow_s3_hit',{}]]},swallow_s2:{busy:.72,do:[[0,'dash',1,.3],[0,'fx','swallow_s2',{d:.7}],[.3,'fx','swallow_cut',{}],[.37,'dash',-1,.3]]},
 moth_s1:{busy:.42,do:[[.22,'shoot','moth_s1',19,{end:'moth_s1_hit'}]]},moth_s3:{busy:.26,do:[[0,'zone','moth_cloud',2.5,{}],[0,'dash',1,.24],[0,'fx','moth_s3',{d:.24}]]},moth_s2:{busy:.55,do:[[.4,'fx','moth_s2',{at:'aim',d:2.4}],[.4,'zone','moth_s2',2.4,{at:'aim'}],[2.85,'fx','moth_s2_hit',{at:'aim'}]]},
 jellyfish_s1:{busy:.32,roam:1,do:[[.16,'fx','jellyfish_s1',{}],[.16,'zone','jelly_drift',5,{fw:.9}]]},jellyfish_s3:{busy:.12,do:[[0,'fx','jelly_gone',{fw:2.6}],[.02,'dash',1,.05],[.08,'fx','jelly_swap',{}]]},jellyfish_s2:{busy:.5,do:[[.3,'fx','jellyfish_s2',{at:'aim',d:3}],[.3,'zone','jellyfish_s2',3,{at:'aim'}],...each(5,i=>[.6+i*.5,'fx','jelly_zap',{at:'aim',fw:(i%3-1)*1.6}])]},
 giraffe_s1:{busy:.5,do:[[.28,'fx','giraffe_shot',{}],[.28,'shoot','giraffe_s1',30,{end:'giraffe_s1_hit'}]]},giraffe_s3:{busy:.42,do:[[.18,'fx','giraffe_s3',{}]]},giraffe_s2:{busy:5,do:[[0,'fx','giraffe_s2',{d:5}],...each(5,i=>[.8+i*.9,'fx','giraffe_bow',{}]),...each(5,i=>[.8+i*.9,'shoot','giraffe_s2',26,{end:'giraffe_s2_hit'}])]},
 kingfisher_s1:{busy:.42,do:[[.2,'fx','kingfisher_shot',{}],[.2,'shoot','kingfisher_s1',38,{}]]},kingfisher_s3:{busy:.26,do:[...each(3,i=>[0,'zone','kingfisher_s3',2.5,{fw:i*2.3}]),[0,'dash',1,.24],[0,'fx','kingfisher_s3',{d:.24}]]},kingfisher_s2:{busy:0,roam:1,do:[[0,'fx','kingfisher_s2',{d:3}],[0,'haste',.15,3],...each(12,i=>[.15+i*.23,'shoot','kingfisher_s2',34,{}])]},
 bee_s1:{busy:.4,do:[[.18,'shoot','bee_s1',20,{end:'honeyed'}]]},bee_s3:{busy:.25,do:[[0,'fx','bee_s3',{d:4}]]},bee_s2:{busy:.5,do:[[.28,'fx','bee_s2',{at:'aim',d:4.5}],[.28,'zone','bee_s2',4.5,{at:'aim'}]]},
 hamster_s1:{busy:.28,do:[[.12,'fx','hamster_s1',{d:2}],[.12,'haste',.25,2]]},hamster_s3:{busy:.45,do:[[0,'dash',1,.4],[0,'fx','hamster_s3',{d:.4}],[.4,'fx','hamster_s3_hit',{fw:.8}]]},hamster_s2:{busy:.45,do:[[.25,'fx','hamster_s2',{}],[.25,'fx','feasted',{d:4}]]},
 pig_s1:{busy:.35,do:[[0,'fx','pig_call',{}],[.62,'fx','pig_s1_hit',{at:'aim'}]]},pig_s3:{busy:.3,do:[[.12,'fx','pig_s3',{d:2.5}],[.3,'haste',.35,2.4]]},pig_s2:{busy:.45,do:[[0,'fx','pig_s2',{}],...each(6,i=>[.55+i*.14,'fx','pig_s2_hit',{fw:2+i*2}])]},
 cheetah_s1:{busy:.36,do:[[0,'dash',1,.22],[0,'fx','cheetah_s1',{d:.22}],[.2,'fx','cheetah_s1_hit',{}]]},cheetah_s3:{busy:0,roam:1,do:[[0,'fx','cheetah_s3',{d:2}],[0,'haste',.5,2]]},cheetah_s2:{busy:1.4,do:[[0,'leap',.28,.8],[0,'fx','cheetah_s2',{d:1.2}],...each(6,i=>[.28+i*.15,'fx','cheetah_lap',{}]),[1.23,'fx','cheetah_s2_hit',{}]]}};
