// Pictures of the eighth roster's skills. The words and options are explained at the top of fxdata3.js; fxdata.js joins the tables.
const GOLD='#ffd070',EMBER='#ff5a10',IVORY='#fff3d6',WHITE='#ffffff',WATER='#7fd8ff',DEEP='#2f7fd0',FOAM='#e4faff',SONG='#a8c8ff',SAND='#ffdca0',DUNE='#d8a060',PALM='#8ae08a',SPRING='#7ae8e0',FLAME='#ff9a3a',DRAGON='#ff5a2a',ROUGE='#ff4a5a',INKB='#5a5a72',JADEW='#e8f4ff',STAGE='#ffd45a',
 TOX='#c8f05a',TOXD='#5a9a2a',STINGC='#ff8a4a',SCENT='#e0a8ff',SCENTD='#8a4ad0',PETAL='#ffd0f0',GLOWW='#e8ff8a',GLOWD='#8ad04a',NIGHT='#5a7af0',LAMPC='#ffd08a',WOOL='#ffc8b0',STARL='#ffe8a8',LOOM='#ff8a9a',FISH='#a8d8f0',POWDER='#ffb060',GRASS='#d8e07a',HORN='#ffe0a0',
 BUBB='#b0f0ff',TIDE='#5ac8e8',APPLE='#ff6a6a',CLOTHG='#8ad8a0',WOOD='#c08a54',SALE='#ff8a5a',GOO='#8af0b8',GOOD='#3ab890',STEEL='#c8d4e0',VOLT='#8ae8ff',DUCK='#ffe05a',BILL='#ff9a3a',ROPE='#e8c890';
const pop=(c,c1,n=14,t=0)=>['emit',{y:.6,n,t,s:.3,s1:t===3?0:.08,v:5,v0:1.5,up:4,grav:t===4?3:11,life:.6,c,c1,glow:t===4?0:1.5,...(t===4?{add:.1,spin:7}:{})}];
const trail=(c,c1,t=2)=>['loop',{D:1,rate:44,do:[['emit',{w:'h',y:.6,r:.35,h:.6,t,s:.4,s1:t===2?1.2:.06,v:.5,up:.4,life:.4,c,c1,...(t===2?{a:.45,add:.3}:{glow:1.6})}],['emit',{w:'h',y:.9,h:.6,r:.4,t:1,st:1,s:.14,dirf:3.14,spread:.2,v:8,life:.22,c,glow:1.7}]]}];
const aura=(c,c1,t=0,rate=14)=>['loop',{D:1,rate,do:[['emit',{w:'h',y:.4,r:.55,h:1.1,t,s:.28,s1:.06,up:1.1,v:.3,life:.6,c,c1,...(t===4?{add:.1,spin:6}:{glow:1.6})}]]}];
const heal=(c,c1)=>[['emit',{w:'h',y:.5,n:12,r:.5,t:3,s:.28,s1:0,up:2.4,up0:1,v:.4,life:.7,c,c1,glow:1.9}],['shock',{w:'h',r:1.5,c,dur:.35}]];
const mask=c=>[['ring',{k:'unit',r:1.2,c,dur:.7,F:1}],['emit',{w:'h',y:1.8,n:10,r:.35,t:4,s:.26,v:2,up:.6,life:.6,c,c1:STAGE,add:.1,spin:7}],['pillar',{r:.8,h:2.4,c,dur:.4,F:1}]];
export const FXR8={
 // ---- finished items (itemfx.js)
 item_blaze:[['ring',{k:'circle',R:1,c:FLAME,dur:.7,a:.4,F:1}],['emit',{w:'h',y:.25,n:12,R:.8,t:6,s:.42,s1:.08,up:1.5,v:.5,life:.6,c:GOLD,c1:DRAGON,glow:1.8}]],
 item_burst:[['shock',{R:1,c:SONG,dur:.35}],['emit',{y:.9,n:18,R:.2,t:3,s:.3,s1:0,v:6,up:1.8,life:.45,c:STARL,c1:SCENT,glow:2.2}],['flash',{c:SCENT,i:22}]],
 item_veil:[['ring',{k:'unit',r:1.4,c:STARL,D:1,F:1}],['pillar',{r:1,h:3,c:STARL,D:1,F:1}],aura(STARL,LAMPC,3,18)],
 item_moon:[['shock',{r:2,c:WHITE,dur:.4}],['ring',{k:'unit',r:1.3,c:SONG,D:1,F:1}],aura(WHITE,NIGHT,3,20)],
 item_seed:[['shock',{r:1.8,c:PALM,dur:.4}],['pillar',{r:1,h:2.4,c:PALM,D:1,F:1}],aura(PALM,SPRING,4,20)],
 item_zeal:[['shock',{w:'h',r:1.6,c:FLAME,dur:.35}],aura(GOLD,DRAGON,6,26)],
 item_quake:[['shock',{R:1,c:SAND,dur:.35}],['ring',{k:'circle',R:1,c:DUNE,dur:.3,a:.3,F:1}],['emit',{y:.15,n:16,R:.75,t:2,s:.7,s1:1.5,up:1.6,v:1.6,life:.6,c:SAND,c1:DUNE,a:.5,add:.1}],['shake',{k:.12}]],
 item_vault:[['shock',{w:'h',r:1.4,c:STEEL,dur:.3}],['ring',{k:'unit',r:1.1,c:GOLD,D:1,F:1}],aura(STEEL,GOLD,3,18)],
 item_unbow:[['shock',{w:'h',r:1.7,c:HORN,dur:.35}],['pillar',{w:'h',r:.9,h:2.4,c:GOLD,D:1,F:1}],aura(HORN,GOLD,3,20)],
 // ---- whale
 whale_p:[['ring',{k:'circle',r:1.6,c:SONG,dur:.8,F:1}],['shock',{w:'h',r:1.9,c:WATER,dur:.35}]],
 whale_s1:[['pillar',{R:.55,h:6.5,c:WATER,dur:.6}],['shock',{R:1.15,c:FOAM,dur:.4}],['emit',{y:.3,n:34,R:.4,t:0,s:.46,s1:.12,v:3.4,up:12,up0:6,grav:17,life:.9,c:FOAM,c1:DEEP,glow:1.5}],['emit',{y:.3,n:9,R:.5,t:2,s:.8,s1:2,up:2.4,v:1.4,life:.8,c:FOAM,a:.45,add:.3}],['shake',{k:.22}]],
 whale_s3:[['shock',{R:1,c:SONG,dur:.6}],['shock',{R:.7,c:WATER,dur:.45}],['shock',{R:.4,c:FOAM,dur:.3}],['emit',{y:1.2,n:22,R:.6,t:7,s:.36,s1:.14,up:1.4,v:1.2,life:1,c:SONG,c1:WATER,add:.35,spin:3,glow:1.6}],['ring',{k:'spiral',R:.9,c:SONG,cf:'#ff8ab0',dur:.9}]],
 whale_heard:heal(WATER,SONG),
 whale_awed:[['loop',{D:1,rate:6,do:[['emit',{w:'h',y:2,r:.35,t:7,s:.22,s1:.1,up:-.7,v:.2,life:.7,c:DEEP,c1:SONG,add:.2,spin:3}]]}]],
 whale_leap:[['hop',{D:1,h:4.4}],['emit',{w:'h',y:.2,n:22,t:0,s:.44,s1:.1,v:4,up:7,up0:3,grav:14,life:.7,c:FOAM,c1:DEEP,glow:1.4}],trail(FOAM,WATER)],
 whale_s2:[['shock',{R:1.2,c:FOAM,dur:.55}],['shock',{R:.6,c:DEEP,dur:.35}],['crack',{R:.8,c:WATER,dur:2}],['pillar',{R:.4,h:7,c:WATER,dur:.6}],['emit',{y:.3,n:44,R:.6,t:0,s:.56,s1:.14,v:7,up:9,up0:3,grav:16,life:1,c:FOAM,c1:DEEP,glow:1.5}],['emit',{y:.3,n:14,R:.7,t:2,s:1,s1:2.4,up:1.6,v:3,life:.9,c:FOAM,a:.45,add:.3}],['flash',{c:WATER,i:55}],['shake',{k:.46}]],
 // ---- camel
 camel_p:[...heal(SPRING,FOAM),['emit',{w:'h',y:1.4,n:14,t:0,s:.3,s1:.08,v:2.6,up:3,grav:10,life:.6,c:SPRING,c1:FOAM,glow:1.4}]],
 camel_s1:[['slash',{y:.9,R:.98,ang:2.8,tilt:.2,c:FOAM,c2:SPRING,dur:.28,F:1}],['emit',{fw:2.2,y:.5,n:26,R:.35,t:0,s:.4,s1:.1,v:5,up:5,grav:13,life:.6,c:FOAM,c1:SPRING,glow:1.4}],['shock',{fw:2,R:.6,c:SPRING,dur:.3}],['shake',{k:.22}]],
 camel_s3:[aura(SAND,DUNE,2,16),['ring',{k:'spiral',r:1.4,c:SAND,D:1,F:1}]],
 camel_s2:[['shock',{R:1.1,c:SPRING,dur:.5}],['pillar',{R:.35,h:5,c:SPRING,dur:.7}],['emit',{y:.3,n:26,R:.8,t:4,s:.34,up:3,v:1,life:1,c:PALM,c1:SAND,add:.1,spin:5}],['flash',{c:SPRING,i:35}]],
 // ---- komodo
 komodo_p:[aura(FLAME,DRAGON,6),['ring',{k:'circle',r:1.3,c:FLAME,D:1,F:1}]],
 komodo_s1:[['emit',{fw:.8,y:1.1,n:15,t:6,s:.7,s1:.12,dirf:0,spread:.85,v:9,up:.4,life:.42,c:GOLD,c1:DRAGON,glow:2}],['emit',{fw:1,y:1,n:4,t:2,s:.5,s1:1.6,dirf:0,spread:.8,v:4,up:1,life:.7,c:'#5a4a48',a:.4,add:0}],['shake',{k:.07}]],
 komodo_dash:[trail(FLAME,DRAGON,6),['hop',{D:1,h:.4}]],
 komodo_s3:[['slash',{n:2,y:.6,R:1,ang:5.8,dya:3.1,delay:.05,c:GOLD,c2:DRAGON,dur:.32,F:1}],['shock',{R:1.1,c:FLAME,dur:.35}],['dust',{n:12,R:.7,v:4}],['shake',{k:.22}]],
 komodo_s2:[['ring',{k:'spiral',R:1,c:DRAGON,cf:'#ff3a2a',D:1,F:1}],['pillar',{r:1.2,h:5,c:FLAME,dur:.6,F:1}],['loop',{D:1,rate:30,do:[['emit',{w:'h',R:.85,y:.6,h:.9,orbit:1,v:11,t:6,s:.95,s1:.14,up:.8,life:.5,c:GOLD,c1:DRAGON,glow:2}]]}],['loop',{D:1,rate:3,do:[['slash',{w:'h',y:1,R:.85,ang:2.4,rya:1,rtilt:.25,c:STAGE,c2:DRAGON,dur:.32,F:1}]]}],['shake',{k:.2}]],
 // ---- baboon
 baboon_red:mask(ROUGE),baboon_black:mask(INKB),baboon_white:mask(JADEW),
 baboon_s1:[['lane',{c:STAGE,cf:'#ff6a5a',r:.7,dur:.2}],['slash',{fw:2.2,y:1,r:2.4,ang:.9,roll:1.5,c:IVORY,c2:ROUGE,dur:.18}],['emit',{fw:4,y:1,n:7,t:1,st:1,s:.18,dirf:0,spread:.4,v:9,life:.2,c:STAGE,glow:1.9}],['shake',{k:.1}]],
 baboon_leap:[['hop',{D:1,h:2.4}],trail(ROUGE,STAGE,4)],
 baboon_s3:[['shock',{R:1.1,c:STAGE,dur:.32}],['dust',{n:10,R:.7,v:4}],['ring',{k:'unit',R:.8,c:ROUGE,dur:.5}],['shake',{k:.16}]],
 baboon_s2:[['shock',{R:1.1,c:STAGE,dur:.45}],['crack',{R:.8,c:ROUGE,dur:1.6}],['ring',{k:'garden',R:1,c:STAGE,cf:'#ff6a5a',dur:1}],['stand',{p:'plate',n:3,r:1.3,size:1,D:1,y:1.2,F:1,turn:2.2}],['emit',{y:.8,n:30,R:.5,t:4,s:.32,v:5,up:6,grav:5,life:1.1,c:ROUGE,c1:STAGE,add:.1,spin:6}],['flash',{c:STAGE,i:50}],['shake',{k:.34}]],
 // ---- scorpion
 scorpion_p:[['loop',{D:1,rate:7,do:[['emit',{w:'h',y:.9,r:.4,h:.7,t:5,s:.1,s1:.3,up:1,v:.15,life:.6,c:TOX,c1:TOXD,glow:1.5}]]}]],
 scorpion_prick:[['sparks',{n:9,c:TOX,c1:STINGC,v:7,y:1}],pop(TOX,TOXD,10),['shake',{k:.1}]],
 scorpion_sap:[['emit',{w:'h',y:.7,n:5,r:.7,h:.8,t:5,s:.14,s1:.4,up:1.2,v:.4,life:.7,c:TOX,c1:TOXD,glow:1.6}],['emit',{y:.5,n:3,R:.7,t:2,s:.3,s1:.8,v:.4,up:1,life:.7,c:TOXD,a:.4,add:.2}]],
 scorpion_dive:[['dust',{n:12,r:.6,v:4,s:1.1}],['hop',{D:1,h:-2.6}],['loop',{D:1,rate:34,do:[['dust',{w:'h',n:1,r:.5,v:1.5,s:.8,c:SAND}],['emit',{w:'h',y:.1,n:2,r:.5,t:0,s:.2,s1:.12,v:2,up:5,up0:2,grav:16,life:.5,c:DUNE,add:0}]]}]],
 scorpion_s3:[['shock',{R:1.15,c:SAND,dur:.35}],['crack',{R:.9,c:STINGC,dur:1.4}],['emit',{y:.2,n:26,R:.5,t:0,s:.28,s1:.1,v:4,up:8,up0:3,grav:17,life:.7,c:SAND,c1:DUNE,add:.1}],['shake',{k:.2}]],
 scorpion_s2:[trail(TOX,STINGC,6),['hop',{D:1,h:1}]],
 scorpion_s2_hit:[['slash',{n:2,y:1.1,r:2.2,ang:2,roll:1.4,droll:-1.4,delay:.04,c:IVORY,c2:TOX,dur:.26}],['shock',{r:2,c:TOX,dur:.35}],pop(TOX,TOXD,22),['flash',{c:TOX,i:35}],['shake',{k:.28}]],
 // ---- civet
 civet_p:[['ring',{k:'unit',r:1.1,c:SCENT,D:1,F:1}],['loop',{D:1,rate:5,do:[['emit',{w:'h',y:1.8,r:.35,t:4,s:.2,up:-.4,v:.3,life:.8,c:PETAL,c1:SCENT,add:.2,spin:4}]]}]],
 civet_bloom:[['emit',{y:1,n:18,t:4,s:.3,v:5,up:3,grav:4,life:.7,c:PETAL,c1:SCENT,add:.2,spin:7}],['shock',{r:1.6,c:SCENT,dur:.3}],['shake',{k:.12}]],
 civet_cut:[['slash',{y:1,r:1.4,ang:2.2,roll:.7,c:WHITE,c2:SCENT,dur:.2}],pop(PETAL,SCENT,8,4)],
 civet_s3:[['shock',{R:1,c:SCENT,dur:.35}],['emit',{y:.7,n:16,R:.5,t:2,s:.9,s1:2,v:2,up:.7,life:.8,c:SCENT,a:.5,add:.2}],pop(PETAL,SCENT,14,4)],
 civet_s2:[trail(SCENT,SCENTD),['lane',{c:SCENT,cf:'#ff6aa0',r:1,dur:.35}],['slash',{y:1,r:2,ang:2.6,roll:.5,c:WHITE,c2:SCENTD,dur:.24,F:1}]],
 civet_s2_hit:[['slash',{n:2,y:1,r:2,ang:2.4,roll:.8,droll:-1.6,delay:.04,c:WHITE,c2:SCENTD,dur:.26}],['shock',{r:1.7,c:SCENT,dur:.3}],pop(PETAL,SCENTD,12,4),['shake',{k:.22}]],
 // ---- firefly
 firefly_p:[['emit',{w:'h',y:1,n:7,r:.6,orbit:1,v:3,t:3,s:.28,s1:0,up:.6,life:.7,c:GLOWW,c1:GLOWD,glow:2.1}]],
 firefly_s1_hit:[['shock',{R:1.1,c:GLOWW,dur:.35}],['emit',{y:.6,n:22,R:.4,t:3,s:.32,s1:0,v:4,up:2.4,life:.7,c:GLOWW,c1:GLOWD,glow:2.1}],['shake',{k:.12}]],
 firefly_s3:[['flash',{c:GLOWW,i:80}],['shock',{R:1.1,c:WHITE,dur:.3}],['emit',{y:1,s:2.4,s1:.4,life:.16,v:0,c:WHITE,glow:2.2}],['sparks',{n:16,c:WHITE,c1:GLOWW,v:9,y:1}],['shake',{k:.16}]],
 firefly_s2_hit:[['pillar',{r:.5,h:4,c:LAMPC,dur:.35}],['shock',{R:1.1,c:GLOWW,dur:.35}],['emit',{y:.4,n:12,t:3,s:.36,s1:0,v:4,up:4,grav:6,life:.6,c:LAMPC,c1:GLOWW,glow:2.1}],['emit',{y:.4,n:4,t:6,s:.5,s1:.08,v:1.4,up:2,life:.4,c:GOLD,c1:EMBER,glow:1.8}],['shake',{k:.1}]],
 // ---- alpaca
 alpaca_p:[['ring',{k:'circle',r:1.3,c:WOOL,D:1,F:1}],['emit',{w:'h',y:.9,n:10,r:.7,orbit:1,v:5,t:1,st:1,s:.16,life:.35,c:STARL,c1:LOOM,glow:1.8}]],
 alpaca_line:[['bolt',{c:STARL,dur:.35}]],
 alpaca_snap:[['sparks',{n:9,c:STARL,c1:LOOM,v:7,y:1}],['emit',{y:1,n:4,t:3,s:.34,s1:0,v:2,up:1.4,life:.5,c:STARL,glow:2}],['shake',{k:.08}]],
 alpaca_s3:[['ring',{k:'garden',r:1.7,c:LOOM,D:1,F:1}],['hop',{dur:.4,h:1}],['loop',{D:1,rate:16,do:[['emit',{w:'h',y:.2,r:.8,t:3,s:.24,s1:0,v:.4,up:.4,life:.7,c:STARL,c1:LOOM,glow:1.9}]]}]],
 alpaca_wrap:[['shock',{w:'h',r:1.6,c:LOOM,dur:.35}],['ring',{k:'unit',r:1.2,c:STARL,dur:.8,F:1}]],
 alpaca_fall:[['ring',{k:'garden',R:1,c:STARL,cf:'#ff6a7a',D:1}],['loop',{D:1,rate:26,do:[['emit',{w:'a',y:4.5,t:3,s:.36,s1:.1,up:-6,v:.3,life:.6,c:STARL,c1:LOOM,glow:1.9}]]}]],
 alpaca_s2:[['shock',{R:1.15,c:STARL,dur:.5}],['ring',{k:'fill',R:1,c:LOOM,cf:'#d84a5a',dur:.5,a:.7}],['emit',{y:.3,n:34,R:.9,t:3,s:.36,s1:0,v:1,up:4,up0:1,life:.9,c:STARL,c1:WOOL,glow:2}],['dust',{n:12,R:.9,v:3}],['flash',{c:LOOM,i:45}],['shake',{k:.3}]],
 // ---- pelican
 pelican_p:[['shock',{R:1,c:FISH,dur:.3}],['emit',{y:.7,n:18,t:0,s:.34,s1:.08,v:5,up:5,grav:13,life:.55,c:FOAM,c1:FISH,glow:1.3}],['emit',{y:.8,n:5,t:4,s:.3,v:4,up:5,grav:12,life:.7,c:FISH,c1:POWDER,add:.05,spin:9}],['shake',{k:.16}]],
 pelican_spit:[['emit',{fw:1.1,y:1.2,n:14,t:0,s:.34,s1:.08,dirf:0,spread:.7,v:7,up:1.5,grav:9,life:.4,c:FOAM,c1:WATER,glow:1.4}],['shake',{k:.1}]],
 pelican_slap:[['sparks',{n:6,c:FOAM,c1:FISH,v:6,y:1}],['emit',{y:1,n:6,t:0,s:.24,s1:.06,v:4,up:3,grav:12,life:.4,c:WATER,glow:1.3}]],
 pelican_s3:[['hop',{D:1,h:2}],['loop',{D:1,rate:30,do:[['emit',{w:'h',y:1,r:.6,t:4,s:.28,v:1.4,up:.2,life:.7,c:WHITE,c1:POWDER,add:.15,spin:6}]]}]],
 pelican_s3_hit:[['shock',{R:1.1,c:POWDER,dur:.3}],['emit',{y:.4,n:14,t:0,s:.3,s1:.08,v:4,up:5,grav:13,life:.5,c:FOAM,c1:FISH,glow:1.3}],['emit',{y:.4,n:5,t:4,s:.26,v:4,up:4,grav:11,life:.6,c:WOOD,add:0,spin:9}],['shake',{k:.1}]],
 pelican_s2:[['ring',{k:'circle',r:1.8,c:POWDER,dur:.6,F:1}],['emit',{w:'h',y:1.6,n:14,t:4,s:.32,v:4,up:4,grav:4,life:.9,c:WHITE,c1:POWDER,add:.15,spin:6}]],
 pelican_s2_hit:[['shock',{R:1.1,c:POWDER,dur:.35}],['crack',{R:.7,c:EMBER,dur:1.2}],['emit',{y:.4,n:12,t:6,s:.8,s1:.1,v:4,up:4,life:.4,c:GOLD,c1:EMBER,glow:2}],['emit',{y:.4,n:12,t:0,s:.32,s1:.08,v:5,up:7,grav:15,life:.7,c:FOAM,c1:FISH,glow:1.3}],['shake',{k:.2}]],
 // ---- antelope
 antelope_p:[['ring',{k:'unit',r:1.1,c:GRASS,dur:.5,F:1}],['emit',{w:'h',y:.3,n:8,r:.4,t:1,st:1,s:.15,dirf:3.14,spread:.5,v:7,up:1,life:.3,c:GRASS,glow:1.8}]],
 antelope_cut:[['sparks',{n:8,c:HORN,c1:GRASS,v:7,y:1}],['shake',{k:.07}]],
 antelope_s3:[['hop',{D:1,h:2.6}],['dust',{w:'h',n:8,r:.4,v:3}],trail(GRASS,HORN,4)],
 antelope_s2:[['lane',{c:GRASS,cf:'#ff7a5a',r:2.3,dur:.45}],['emit',{fw:1.4,y:.9,n:16,t:1,st:1,s:.2,dirf:0,spread:.5,v:12,life:.28,c:HORN,glow:2}],['emit',{fw:1,y:.4,n:10,t:4,s:.28,dirf:0,spread:.8,v:6,up:2,life:.7,c:GRASS,c1:HORN,add:.05,spin:7}],['shake',{k:.14}]],
 // ---- dolphin
 dolphin_p:[['ring',{k:'circle',R:.98,c:TIDE,dur:.9,a:.35}],['shock',{w:'h',r:2.4,c:TIDE,dur:.6}]],
 dolphin_found:[['ring',{k:'unit',r:1.3,c:TIDE,D:1,F:1}],['emit',{w:'h',y:2,n:4,t:7,s:.26,s1:.1,up:.8,v:.4,life:.7,c:BUBB,add:.3,spin:3,glow:1.5}]],
 dolphin_splash:[['emit',{y:.5,n:16,t:0,s:.36,s1:.08,v:4.5,up:5,grav:13,life:.55,c:FOAM,c1:TIDE,glow:1.4}],['shock',{r:1.5,c:FOAM,dur:.28}],['shake',{k:.12}]],
 dolphin_soak:heal(BUBB,TIDE),
 dolphin_s3:[['ring',{k:'unit',r:1.4,c:BUBB,D:1,F:1}],['pillar',{r:1.05,h:2.3,c:BUBB,D:1,F:1}],['loop',{D:1,rate:9,do:[['emit',{w:'h',y:.3,h:1.6,r:.9,orbit:1,v:2,t:5,s:.12,s1:.4,up:.7,life:.8,c:BUBB,c1:TIDE,glow:1.5}]]}]],
 dolphin_s2:[['ring',{k:'garden',R:1,c:TIDE,cf:'#ff7a9a',D:1,F:1}],['loop',{D:1,rate:16,do:[['emit',{w:'h',y:1,r:1,orbit:1,v:3,t:7,s:.32,s1:.12,up:1,life:.9,c:BUBB,c1:TIDE,add:.3,spin:3,glow:1.6}]]}]],
 dolphin_tide:[['shock',{w:'h',R:1.02,c:TIDE,dur:.55}],['emit',{w:'b',R:.7,y:.2,n:20,t:0,s:.4,s1:.1,v:1.4,up:4,grav:11,life:.6,c:FOAM,c1:TIDE,glow:1.4}]],
 dolphin_s2_hit:[['shock',{w:'h',R:1.1,c:FOAM,dur:.55}],['pillar',{R:.6,h:5,c:TIDE,dur:.5}],['emit',{w:'a',y:.2,n:40,t:0,s:.5,s1:.12,v:2,up:9,up0:4,grav:16,life:.9,c:FOAM,c1:TIDE,glow:1.5}],['flash',{c:TIDE,i:45}],['shake',{k:.3}]],
 // ---- donkey
 donkey_got:[['emit',{w:'h',y:.8,n:10,r:.4,t:3,s:.28,s1:0,up:2,v:1,life:.6,c:GOLD,c1:CLOTHG,glow:2}],['shock',{w:'h',r:1.3,c:GOLD,dur:.3}]],
 donkey_s1_hit:[['shock',{R:1.05,c:CLOTHG,dur:.4}],['emit',{y:.5,n:18,R:.5,t:2,s:.6,s1:1.5,v:2,up:1.2,life:.8,c:CLOTHG,a:.45,add:.2}],['emit',{y:.4,n:16,R:.7,t:3,s:.28,s1:0,up:2.4,v:.4,life:.8,c:CLOTHG,c1:WHITE,glow:1.9}],['shake',{k:.1}]],
 donkey_s3:[['dust',{n:14,r:3,v:2.5}],['shake',{k:.14}]],
 donkey_bump:[['sparks',{n:7,c:GOLD,c1:WOOD,v:6,y:.8}],['shock',{r:1.2,c:WOOD,dur:.25}],['shake',{k:.08}]],
 donkey_s2:[['shock',{R:1.05,c:GOLD,dur:.5}],['ring',{k:'garden',R:1,c:SALE,cf:'#d86a5a',dur:1.2}],['emit',{y:1,n:34,R:.6,t:4,s:.3,v:3,up:7,grav:5,life:1.3,c:SALE,c1:GOLD,add:.1,spin:7}],['emit',{y:1,n:14,R:.5,t:0,s:.22,s1:.16,v:3,up:8,grav:14,life:1,c:GOLD,glow:1.7}],['flash',{c:GOLD,i:40}]],
 donkey_deal:[['ring',{k:'unit',r:1.2,c:GOLD,dur:1,F:1}],['emit',{w:'h',y:.4,n:12,r:.5,t:3,s:.26,s1:0,up:2.6,v:.3,life:.7,c:GOLD,c1:SALE,glow:2}]],
 // ---- platypus
 platypus_s1_hit:[['shock',{R:1.1,c:GOO,dur:.35}],['emit',{y:.5,n:24,t:0,s:.46,s1:.14,v:5,up:4,grav:12,life:.6,c:GOO,c1:GOOD,glow:1.2}],['shake',{k:.14}]],
 platypus_boom:[['shock',{R:1.1,c:VOLT,dur:.35}],['emit',{y:.4,n:16,t:6,s:.8,s1:.1,v:4,up:4,life:.4,c:GOLD,c1:EMBER,glow:2}],['emit',{y:.4,n:10,t:2,s:.7,s1:1.9,v:2,up:1.4,life:.8,c:STEEL,a:.45,add:.05}],['emit',{y:.5,n:8,t:4,s:.26,v:6,up:6,grav:13,life:.8,c:STEEL,c1:GOO,add:0,spin:10}],['shake',{k:.24}]],
 platypus_s3:[['hop',{D:1,h:2.8}],['loop',{D:1,rate:44,do:[['emit',{w:'h',y:.2,r:.2,t:6,s:.5,s1:.06,up:-2,v:.4,life:.3,c:GOLD,c1:EMBER,glow:2}],['emit',{w:'h',y:.2,t:2,s:.3,s1:1,up:-.8,v:.4,life:.6,c:STEEL,a:.4,add:.05}]]}]],
 platypus_s2:[['ring',{k:'circle',r:1.6,c:VOLT,dur:.5,F:1}],['sparks',{n:16,c:VOLT,c1:GOO,v:8,y:.8}],['shake',{k:.16}]],
 platypus_saw:[['sparks',{n:7,c:GOLD,c1:VOLT,v:8,y:.8}],['slash',{y:.8,r:1.3,ang:2,rya:1,c:WHITE,c2:VOLT,dur:.16}]],
 platypus_s2_hit:[['shock',{R:1.15,c:VOLT,dur:.5}],['crack',{R:.8,c:EMBER,dur:1.8}],['pillar',{r:1.2,h:5,c:VOLT,dur:.4}],['emit',{y:.5,n:26,R:.3,t:6,s:1.1,s1:.1,v:6,up:5,life:.5,c:GOLD,c1:EMBER,glow:2.1}],['emit',{y:.6,n:20,t:4,s:.34,v:8,up:8,grav:14,life:1,c:STEEL,c1:GOO,add:0,spin:10}],['flash',{c:VOLT,i:65}],['shake',{k:.42}]],
 // ---- duck
 duck_s1:[['slash',{y:.7,R:.98,ang:2.6,tilt:.2,c:FOAM,c2:WATER,dur:.28,F:1}],['emit',{fw:2,y:.3,n:26,R:.4,t:0,s:.42,s1:.1,dirf:0,spread:1.1,v:6,up:4.6,grav:13,life:.6,c:FOAM,c1:WATER,glow:1.4}],['shake',{k:.18}]],
 duck_tied:[['ring',{k:'root',r:1.2,c:ROPE,D:1,F:1}],['emit',{w:'h',y:1,n:8,r:.6,orbit:1,v:5,t:1,st:1,s:.16,life:.3,c:ROPE,glow:1.5}]],
 duck_tow:[['bolt',{c:ROPE,dur:.35}],['shock',{r:1.4,c:ROPE,dur:.28}],['shake',{k:.16}]],
 duck_s2:[['ducks',{}],['ring',{k:'spiral',r:2.8,c:DUCK,dur:.6,F:1}],['shock',{r:3.2,c:FOAM,dur:.45}],['emit',{y:.3,n:34,r:1.8,t:0,s:.5,s1:.1,v:3.6,up:6.4,up0:3,grav:13,life:.7,c:FOAM,c1:WATER,glow:1.4}],['shake',{k:.18}]],
 duck_pop:[['shock',{r:2,c:FOAM,dur:.35}],['emit',{y:.7,n:26,t:0,s:.44,s1:.1,v:6,up:6,grav:13,life:.6,c:FOAM,c1:WATER,glow:1.5}],['emit',{y:.8,n:12,t:7,s:.36,s1:.14,v:4,up:3.6,grav:6,life:.8,c:DUCK,add:.2,spin:6,glow:1.3}],['emit',{y:.8,n:4,t:2,s:.6,s1:1.6,v:1,up:.8,life:.5,c:FOAM,a:.5,add:.2}],['shake',{k:.16}]],
 duck_bump:[['shock',{r:1.1,c:DUCK,dur:.26}],['emit',{y:.7,n:8,t:0,s:.3,s1:.08,v:3.6,up:3.6,grav:13,life:.45,c:FOAM,c1:WATER,glow:1.4}],['emit',{y:1,n:2,t:7,s:.26,s1:.12,v:1.6,up:2,life:.5,c:DUCK,add:.3,spin:5,glow:1.4}]]};
const good=(p,c)=>[['ring',{k:'unit',r:.8,c,cf:'#ff8a7a',D:1}],['stand',{p,n:1,r:0,size:.9,D:1}],['loop',{D:1,rate:3,do:[['emit',{w:'a',y:.3,t:3,s:.22,s1:0,up:1,v:.1,life:.7,c,glow:1.9}]]}]];
export const FXZ8={
 duck_s2:[], // the ducks are drawn by ducks.js
 camel_s3:[['ring',{k:'fill',R:1,c:SAND,cf:'#ff9a6a',D:1,a:.35}],['loop',{D:1,rate:5,do:[['emit',{w:'a',y:.2,t:2,s:.6,s1:1.4,up:.4,v:.4,life:.8,c:SAND,a:.4,add:.05}]]}]],
 camel_s2:[['ring',{k:'fill',R:.62,c:SPRING,cf:'#d89a6a',D:1,a:.5}],['ring',{k:'garden',R:1,c:PALM,cf:'#ff8a5a',D:1}],['stand',{p:'cane',n:7,R:.82,size:1.1,D:1,lean:.25}],['loop',{D:1,rate:12,do:[['emit',{w:'a',y:.1,t:3,s:.24,s1:0,up:1.1,v:.2,life:1,c:SPRING,c1:PALM,glow:1.7}]]}]],
 civet_s3:[['ring',{k:'fill',R:1,c:SCENT,cf:'#d84aa0',D:1,a:.4}],['loop',{D:1,rate:12,do:[['emit',{w:'a',y:.4,t:2,s:.7,s1:1.7,up:.4,v:.3,life:1,c:SCENT,a:.4,add:.15}],['emit',{w:'a',y:.3,h:1,t:4,s:.2,up:.6,v:.4,life:.9,c:PETAL,add:.2,spin:4}]]}]],
 civet_shadow:[['ring',{k:'spiral',R:1.2,c:SCENTD,cf:'#ff5a9a',D:1}],['pillar',{r:.6,h:2,c:SCENT,D:1}],['loop',{D:1,rate:9,do:[['emit',{w:'a',y:.4,h:1.2,t:2,s:.4,s1:.9,up:.3,v:.1,life:.6,c:SCENTD,a:.5,add:.1}]]}]],
 firefly_s1:[['ring',{k:'circle',R:1,c:GLOWD,cf:'#ff8a4a',D:1}],['loop',{D:1,rate:26,do:[['emit',{w:'a',y:.4,h:1.2,orbit:1,v:3,t:3,s:.24,s1:0,up:.2,life:.7,c:GLOWW,c1:GLOWD,glow:2.1}]]}]],
 firefly_s2:[['ring',{k:'garden',R:1,c:LAMPC,cf:'#ff6a4a',D:1}],['ring',{k:'fill',R:.98,c:NIGHT,cf:'#a03a6a',D:1,a:.35}],['loop',{D:1,rate:20,do:[['emit',{w:'a',y:.4,t:3,s:.38,s1:.12,up:2.6,up0:1.2,v:.2,life:1.6,c:LAMPC,c1:GLOWW,glow:2}]]}]],
 alpaca_s2:[['ring',{k:'fill',R:1,c:LOOM,cf:'#c84a6a',D:1,a:.55}],['ring',{k:'garden',R:.94,c:STARL,cf:'#ff8a7a',D:1}],['loop',{D:1,rate:14,do:[['emit',{w:'a',y:.1,t:3,s:.34,s1:0,up:.9,v:.1,life:.9,c:STARL,c1:WOOL,glow:2}]]}]],
 donkey_apple:good('apple',APPLE),donkey_shoes:good('shoes',CLOTHG),donkey_lid:good('lid',STEEL),
 donkey_s3:[['stand',{p:'crate',n:2,r:.32,size:1.5,D:1}],['ring',{k:'fill',R:1,c:WOOD,cf:'#ff6a4a',D:1,a:.3}]],
 platypus_s1:[['ring',{k:'fill',R:1,c:GOO,cf:'#d8a04a',D:1,a:.55}],['loop',{D:1,rate:5,do:[['emit',{w:'a',y:.1,t:5,s:.1,s1:.36,up:.5,v:.1,life:.8,c:GOO,c1:GOOD,glow:1.2}]]}]]};
export const FXP8={
 scorpion_s1:{m:'dart|#e0ff90|1.8|.12|.8',step:.012,do:[['emit',{s:.28,s1:.03,v:0,life:.2,c:TOX,glow:1.8}],['emit',{t:5,s:.08,s1:.24,v:.4,life:.3,c:TOX,c1:TOXD,glow:1.4}]],end:TOX},
 civet_s1:{m:'dart|#f8e0ff|1.6|.16|.6',turn:[0,18,0],step:.014,do:[['emit',{s:.28,s1:.04,v:0,life:.2,c:SCENT,glow:1.7}],['emit',{t:4,s:.18,v:.6,life:.4,c:PETAL,add:.2,spin:6}]],end:SCENT},
 firefly_p:{m:'orb|#f4ffb0|2.6|.12',step:.014,do:[['emit',{t:3,s:.36,s1:0,v:.3,life:.35,c:GLOWW,c1:GLOWD,glow:2.1}]],end:GLOWW},
 firefly_s1:{m:'orb|#f4ffb0|2.2|.2',step:.012,do:[['emit',{r:.5,orbit:1,v:5,t:3,s:.28,s1:0,life:.35,c:GLOWW,c1:GLOWD,glow:2.1}]],end:GLOWW},
 alpaca_s1:{m:'dart|#ffe8c0|1.6|.24|1.1',turn:[0,0,16],step:.012,do:[['emit',{t:1,st:1,s:.16,v:0,life:.5,c:STARL,glow:2}],['emit',{r:.2,t:3,s:.26,s1:0,v:.6,life:.35,c:STARL,c1:LOOM,glow:1.9}]],end:LOOM},
 pelican_s1:{m:'fish|#ffffff|0|1|1',step:.02,do:[['emit',{t:0,s:.22,s1:.05,v:.6,grav:7,life:.35,c:WATER,c1:FOAM,glow:1.4}]],end:FISH},
 pelican_barrel:{m:'barrel|#ffffff|0|1|1',turn:[8,0,3],step:.03,do:[['emit',{t:2,s:.16,s1:.5,v:.2,life:.35,c:POWDER,a:.35,add:.2}]],end:POWDER},
 antelope_s1:{m:'dart|#fff0c0|1.8|.07|1.3',step:.01,do:[['emit',{s:.24,s1:.02,v:0,life:.2,c:HORN,glow:1.8}],['emit',{t:4,s:.14,v:.5,life:.35,c:GRASS,add:.1,spin:7}]],end:HORN},
 antelope_p:{m:'dart|#e8f0a0|1.8|.06|1',step:.012,do:[['emit',{s:.2,s1:.02,v:0,life:.18,c:GRASS,glow:1.8}]],end:GRASS},
 antelope_s2:{m:'none',step:.012,do:[['emit',{r:2.2,h:.5,t:1,st:1,s:.2,dirf:0,spread:.05,v:6,life:.28,c:HORN,c1:GRASS,glow:2}],['emit',{r:2.2,t:4,s:.24,v:1.4,up:1,life:.5,c:GRASS,c1:HORN,add:.05,spin:7}],['emit',{y:-.7,r:2,t:2,s:.4,s1:1.2,v:.6,up:.6,life:.45,c:'#d8c890',a:.3,add:.05}]],end:GRASS},
 dolphin_s1:{m:'none',step:.012,do:[['emit',{y:-.5,r:1.4,t:0,s:.5,s1:.12,v:1,up:5,up0:1.6,grav:14,life:.55,c:FOAM,c1:TIDE,glow:1.4}],['emit',{y:-.3,r:1.2,t:2,s:.6,s1:1.6,v:.6,up:1,life:.5,c:FOAM,a:.4,add:.3}],['emit',{y:.3,r:.8,t:5,s:.1,s1:.4,v:.6,up:1,life:.5,c:BUBB,glow:1.4}]],end:FOAM},
 donkey_s1:{m:'orb|#a8e8b8|.4|.26',turn:[8,0,5],step:.022,do:[['emit',{t:2,s:.2,s1:.7,v:.3,life:.4,c:CLOTHG,a:.4,add:.2}]],end:CLOTHG},
 platypus_s1:{m:'orb|#7af0b0|.8|.28',step:.016,do:[['emit',{r:.1,t:0,s:.36,s1:.08,v:.5,grav:5,life:.4,c:GOO,c1:GOOD,glow:1.2}]],end:GOO},
 platypus_s2:{m:'gizmo|#ffffff|0|1|1',step:.02,do:[['emit',{y:-.5,t:1,st:1,s:.16,v:6,up:2,grav:9,life:.3,c:GOLD,c1:VOLT,glow:2}],['emit',{y:.9,t:2,s:.3,s1:1,v:.4,up:1.4,life:.6,c:STEEL,a:.4,add:.05}]],end:VOLT},
 duck_s3:{m:'ring|#f0d8a0|.4|.34|.05',turn:[0,16,0],step:.012,do:[['emit',{t:1,st:1,s:.14,v:0,life:.4,c:ROPE,glow:1.3}]],end:ROPE},
 a_firefly:{m:'orb|#f4ffb0|2.2|.12',step:.016,do:[['emit',{t:3,s:.32,s1:0,v:.3,life:.3,c:GLOWW,c1:GLOWD,glow:2}]],end:GLOWW},
 a_alpaca:{m:'orb|#ffe0b8|2|.13',step:.018,do:[['emit',{s:.26,s1:.04,v:0,life:.2,c:LOOM,glow:1.6}],['emit',{t:3,s:.24,s1:0,v:.4,life:.3,c:STARL,glow:1.9}]],end:LOOM},
 a_pelican:{m:'orb|#ffe0a8|1.6|.11',step:.016,do:[['emit',{s:.26,s1:.03,v:0,life:.18,c:POWDER,glow:1.8}]],end:POWDER},
 a_antelope:{m:'dart|#fff0c0|1.8|.06|1.1',step:.012,do:[['emit',{s:.2,s1:.02,v:0,life:.18,c:HORN,glow:1.8}]],end:HORN},
 a_dolphin:{m:'orb|#c0f4ff|1.2|.14',step:.018,do:[['emit',{t:5,s:.08,s1:.28,v:.4,life:.3,c:BUBB,c1:TIDE,glow:1.5}]],end:TIDE},
 a_donkey:{m:'orb|#ffb088|.5|.12',turn:[9,0,5],step:.024,do:[['emit',{t:3,s:.2,s1:0,v:.3,life:.3,c:GOLD,glow:1.7}]],end:SALE},
 a_platypus:{m:'orb|#8af0c0|1.2|.11',step:.014,do:[['emit',{s:.26,s1:.03,v:0,life:.18,c:GOO,glow:1.6}]],end:GOO}};
export const FXA8={whale:['#f0faff','#4a9ae8',2.6,2.7,1],camel:['#fff4d8','#e0a04a',2.5,2.7,1],komodo:['#ffe8b0','#ff5a2a',2.5,2.7,1],baboon:['#fff4d8','#ff4a6a',2.6,2.8,1],scorpion:['#fff0d8','#ff7a3a',2.3,2.5,2],civet:['#fdf0ff','#a85ae8',2.3,2.5,2],duck:['#fffbe0','#5ab8f0',2.6,2.8,1]};
export const FXS8={whale:['water','roar','heavy','horn'],camel:['heavy','bless','heavy','wind'],komodo:['roar','roar','heavy','slash'],baboon:['heavy','horn','heavy','leap'],scorpion:['sling','dash','punch','dash'],civet:['slash','dash','slash','wind'],
 firefly:['orb','bless','orb','wind'],alpaca:['orb','slam','horn','wind'],pelican:['sling','horn','sling','leap'],antelope:['arrow','arrow','arrow','leap'],dolphin:['water','horn','horn','shield'],donkey:['sling','horn','sling','slam'],platypus:['gun','gun','gun','leap'],duck:['water','horn','shield','sling'],
 hit:{whale_p:'shield',whale_s1:'water',whale_s3:'horn',whale_s2:'boom',camel_p:'dew',camel_s1:'slam',camel_s2:'bless',komodo_p:'horn',komodo_s1:'pop',komodo_s3:'heavy',komodo_s2:'roar',baboon_red:'pop',baboon_black:'pop',baboon_white:'pop',baboon_s1:'punch',baboon_s3:'slam',baboon_s2:'boom',scorpion_prick:'pop',scorpion_s3:'slam',scorpion_s2_hit:'heavy',
  civet_bloom:'slash',civet_cut:'slash',civet_s3:'wind',civet_s2_hit:'heavy',firefly_s1_hit:'pop',firefly_s3:'boom',firefly_s2_hit:'pop',alpaca_p:'shield',alpaca_snap:'pop',alpaca_wrap:'shield',alpaca_s2:'slam',pelican_p:'slam',pelican_slap:'punch',pelican_s3_hit:'pop',pelican_s2_hit:'boom',antelope_cut:'punch',
  dolphin_p:'horn',dolphin_splash:'water',dolphin_soak:'dew',dolphin_tide:'water',dolphin_s2_hit:'boom',donkey_got:'dew',donkey_s1_hit:'pop',donkey_s3:'slam',donkey_bump:'punch',donkey_s2:'bless',donkey_deal:'shield',platypus_s1_hit:'pop',platypus_boom:'boom',platypus_saw:'slash',platypus_s2_hit:'boom',duck_s1:'water',duck_tow:'heavy',duck_bump:'pop',duck_pop:'boom'}};
const each=(n,f)=>Array.from({length:n},(_,i)=>f(i));
export const FXT8={
 whale_s1:{busy:.4,do:[[.45,'fx','whale_s1',{at:'aim'}]]},whale_s3:{busy:.5,do:[[.2,'fx','whale_s3',{}],[.25,'fx','whale_heard',{}]]},whale_s2:{busy:.95,do:[[0,'leap',.7,4.4],[0,'fx','whale_leap',{d:.7}],[.7,'fx','whale_s2',{}]]},
 camel_s1:{busy:.5,do:[[.26,'fx','camel_s1',{}]]},camel_s3:{busy:.1,roam:1,do:[[0,'fx','camel_s3',{d:3}],[0,'zone','camel_s3',2.6,{}],[0,'haste',.3,3]]},camel_s2:{busy:.45,do:[[.25,'fx','camel_s2',{}],[.25,'zone','camel_s2',5,{}]]},
 komodo_s1:{busy:.65,do:each(4,i=>[.12+i*.14,'fx','komodo_s1',{}])},komodo_s3:{busy:.5,do:[[0,'dash',1,.24],[0,'fx','komodo_dash',{d:.24}],[.27,'fx','komodo_s3',{}]]},komodo_s2:{busy:.2,roam:1,do:[[0,'fx','komodo_s2',{d:5}]]},
 baboon_s1:{busy:.5,do:[[0,'fx','baboon_red',{}],...each(2,i=>[.13+i*.2,'fx','baboon_s1',{}])]},baboon_s3:{busy:.42,do:[[0,'fx','baboon_black',{}],[0,'leap',.36,2.4],[0,'fx','baboon_leap',{d:.36}],[.36,'fx','baboon_s3',{}]]},baboon_s2:{busy:.6,do:[[0,'fx','baboon_white',{}],[.32,'fx','baboon_s2',{d:6}]]},
 scorpion_s1:{busy:.36,do:[[.14,'shoot','scorpion_s1',26,{end:'scorpion_prick'}]]},scorpion_s3:{busy:.48,do:[[0,'dash',1,.4],[0,'fx','scorpion_dive',{d:.4}],[.4,'fx','scorpion_s3',{}]]},scorpion_s2:{busy:.4,do:[[0,'dash',1,.28],[0,'fx','scorpion_s2',{d:.28}],[.28,'fx','scorpion_s2_hit',{fw:.8}]]},
 civet_s1:{busy:.36,do:each(3,()=>[.14,'shoot','civet_s1',24,{end:'civet_cut'}])},civet_s3:{busy:.2,do:[[0,'fx','civet_s3',{}],[0,'zone','civet_s3',2.5,{}],[0,'dash',1,.18]]},civet_s2:{busy:.32,do:[[0,'zone','civet_shadow',1.2,{}],[0,'dash',1,.24],[0,'fx','civet_s2',{d:.24}],[.2,'fx','civet_s2_hit',{fw:.6}]]},
 firefly_s1:{busy:.38,do:[[.18,'shoot','firefly_s1',0,{lob:1.4,life:.38,end:'firefly_s1_hit'}],[.56,'zone','firefly_s1',2.5,{at:'aim'}]]},firefly_s3:{busy:.16,do:[[0,'fx','firefly_s3',{}],[0,'dash',1,.1],[.1,'fx','firefly_p',{}]]},firefly_s2:{busy:.5,do:[[0,'zone','firefly_s2',3.5,{at:'aim'}],...each(12,i=>[.45+i*.25,'fx','firefly_s2_hit',{at:'aim'}])]},
 alpaca_s1:{busy:.42,do:[[.18,'shoot','alpaca_s1',24,{end:'alpaca_snap'}]]},alpaca_s3:{busy:.42,do:[[0,'dash',1,.4],[0,'fx','alpaca_s3',{d:2.9}],[.4,'fx','alpaca_wrap',{}],[.42,'haste',.25,2.5]]},alpaca_s2:{busy:.55,do:[[0,'fx','alpaca_fall',{at:'aim',d:.65}],[.65,'fx','alpaca_s2',{at:'aim'}],[.65,'zone','alpaca_s2',3,{at:'aim'}]]},
 pelican_s1:{busy:.42,do:[[.18,'fx','pelican_spit',{}],...each(5,()=>[.18,'shoot','pelican_s1',24,{end:'pelican_slap'}])]},pelican_s3:{busy:.55,do:[[0,'leap',.5,2],[0,'fx','pelican_s3',{d:.5}],...each(3,i=>[.38+i*.17,'fx','pelican_s3_hit',{fw:i*2-4}])]},pelican_s2:{busy:.6,do:[[0,'fx','pelican_s2',{}],...each(7,i=>[.62+i*.12,'fx','pelican_s2_hit',{fw:1.5+i*1.7}])]},
 antelope_s1:{busy:.42,do:each(2,()=>[.18,'shoot','antelope_s1',32,{end:'antelope_cut'}])},antelope_s3:{busy:.42,do:[[0,'leap',.4,2.6],[0,'fx','antelope_s3',{d:.4}],[.4,'fx','antelope_p',{}]]},antelope_s2:{busy:.95,do:each(3,i=>[.25+i*.32,'fx','antelope_s2',{}]).concat(each(3,i=>[.25+i*.32,'shoot','antelope_s2',20,{}]))},
 dolphin_s1:{busy:.4,do:[[.18,'shoot','dolphin_s1',16,{end:'dolphin_splash'}]]},dolphin_s3:{busy:.25,do:[[0,'fx','dolphin_s3',{d:3}],[0,'haste',.2,3]]},dolphin_s2:{busy:.3,roam:1,do:[[0,'fx','dolphin_s2',{d:2.8}],...each(3,i=>[.25+i*.7,'fx','dolphin_tide',{}]),[2.35,'fx','dolphin_s2_hit',{}]]},
 donkey_s1:{busy:.38,do:[[0,'zone','donkey_apple',2,{fw:-1.4}],[.16,'shoot','donkey_s1',0,{lob:1.5,life:.4,end:'donkey_s1_hit'}]]},donkey_s3:{busy:.35,do:[[0,'zone','donkey_shoes',2,{fw:-1.4}],[.18,'fx','donkey_s3',{at:'aim'}],[.18,'zone','donkey_s3',3,{at:'aim'}]]},donkey_s2:{busy:.45,do:[[0,'zone','donkey_lid',2,{fw:-1.4}],[.2,'fx','donkey_s2',{}],[.2,'fx','donkey_deal',{}]]},
 platypus_s1:{busy:.4,do:[[.18,'shoot','platypus_s1',0,{lob:1.7,life:.42,end:'platypus_s1_hit'}],[.6,'zone','platypus_s1',2.5,{at:'aim'}]]},platypus_s3:{busy:.42,do:[[0,'fx','platypus_boom',{}],[0,'leap',.4,2.8],[0,'fx','platypus_s3',{d:.4}]]},platypus_s2:{busy:.45,do:[[.28,'fx','platypus_s2',{}],[.28,'shoot','platypus_s2',10,{end:'platypus_s2_hit'}]]},
 duck_s1:{busy:.46,do:[[.2,'fx','duck_s1',{}]]},duck_s3:{busy:.38,do:[[.16,'shoot','duck_s3',24,{}]]},duck_s2:{busy:.3,roam:1,do:[[.2,'fx','duck_s2',{d:3.6}],...[0,1,2,3].map(i=>[.95+i*.6,'fx','duck_bump',{fw:3.1}])]}};
