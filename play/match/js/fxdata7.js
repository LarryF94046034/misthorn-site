// Pictures of the seventh roster's skills. The words and options are explained at the top of fxdata3.js; fxdata.js joins the tables.
const GOLD='#ffd070',EMBER='#ff5a10',IVORY='#fff3d6',WHITE='#ffffff',SNOW='#f0faff',FROST='#9ae0f8',DEEPICE='#4a9ad8',AURORA='#8af0d8',VEIL='#a88aff',SLIME='#ffd8a8',LAMP='#ffb45a',SHELLC='#e08a5a',CLOTH='#ff4a5a',WINE='#b01a3a',LAUGH='#ffc04a',FUR='#d08a3a',BLOOD='#ff5a4a',
 INK='#5a3aa8',INKL='#c89aff',CORALR='#ff8ab0',PINKL='#ffd0e0',LAVA='#ff7a2a',ASH='#6a5850',KELP='#5ad89a',SEA='#5ad0e8',FOAM='#e8fbff',BEAT='#7af0d0',DISCO='#ffd84a',BERRY='#ff7ad0',LAKE='#b8d8ff',SILVER='#e8f0ff',PETAL='#ffe0f0',YOLK='#ffc83a',HAY='#ffdc9a',DAWN='#ffb890',
 POWDER='#ffb060',SAIL='#ff8a6a',SCARLET='#ff5a4a',PLUMEB='#4ab8ff',WOOD='#b87a4a',PLATE='#e8b070',STEEL='#c8d4e0',RUST='#c8783a';
const pop=(c,c1,n=14,t=0)=>['emit',{y:.6,n,t,s:.3,s1:t===3?0:.08,v:5,v0:1.5,up:4,grav:t===4?3:11,life:.6,c,c1,glow:t===4?0:1.5,...(t===4?{add:.1,spin:7}:{})}];
const trail=(c,c1,t=2)=>['loop',{D:1,rate:44,do:[['emit',{w:'h',y:.6,r:.35,h:.6,t,s:.4,s1:t===2?1.2:.06,v:.5,up:.4,life:.4,c,c1,...(t===2?{a:.45,add:.3}:{glow:1.6})}],['emit',{w:'h',y:.9,h:.6,r:.4,t:1,st:1,s:.14,dirf:3.14,spread:.2,v:8,life:.22,c,glow:1.7}]]}];
const aura=(c,c1,t=0,rate=14)=>['loop',{D:1,rate,do:[['emit',{w:'h',y:.4,r:.55,h:1.1,t,s:.28,s1:.06,up:1.1,v:.3,life:.6,c,c1,...(t===4?{add:.1,spin:6}:{glow:1.6})}]]}];
export const FXR7={
 // shared states
 yolked:[['loop',{D:1,rate:9,do:[['emit',{w:'h',y:1.6,r:.3,t:0,s:.26,s1:.14,up:-1.2,v:.1,life:.5,c:YOLK,c1:'#ff9a2a',glow:1.2}]]}]],
 // ---- moose
 moose_wool:[['ring',{k:'unit',r:1.5,c:SNOW,dur:.8,F:1}],['emit',{w:'h',y:.5,h:1.2,n:16,r:.8,t:2,s:.3,s1:.9,up:.6,v:.3,life:.7,c:SNOW,a:.5,add:.3}]],
 moose_p:[['shock',{R:1.1,c:FROST,dur:.4}],['emit',{y:.8,n:18,t:4,s:.3,v:5,up:3,grav:7,life:.6,c:SNOW,c1:FROST,add:.1,spin:8}],['shake',{k:.12}]],
 moose_s1:[['slash',{y:1,R:.98,ang:3,tilt:.25,c:IVORY,c2:FROST,dur:.3,F:1}],['emit',{fw:2,y:.3,n:20,R:.4,t:2,s:.5,s1:1.4,up:3,v:3,grav:5,life:.6,c:SNOW,a:.5,add:.3}],['stand',{p:'snow',n:5,fw:2,r:1.4,size:.7,dur:.7,lean:.3,sink:.3}],['shake',{k:.2}]],
 moose_s3:[['loop',{D:1,rate:50,do:[['emit',{w:'h',y:.3,r:.5,t:0,s:.32,s1:.1,v:3,up:4,grav:12,life:.5,c:SNOW,c1:FROST,glow:1.2}],['emit',{w:'h',y:.3,t:2,s:.5,s1:1.5,v:1,up:.8,life:.6,c:SNOW,a:.4,add:.3}]]}]],
 moose_bump:[['shock',{r:1.5,c:SNOW,dur:.28}],['sparks',{n:9,c:WHITE,c1:FROST,v:7,y:.9}],['shake',{k:.14}]],
 moose_s2:[['ring',{k:'garden',R:1,c:AURORA,cf:'#ff7aa8',D:1,F:1}],['pillar',{r:1,h:6,c:AURORA,dur:.8,F:1}],['shock',{R:1.1,c:VEIL,dur:.5}],['loop',{D:1,rate:22,do:[['emit',{w:'h',R:.8,y:.3,h:1.6,orbit:1,v:3,t:0,s:.3,s1:.06,up:.9,life:.9,c:AURORA,c1:VEIL,glow:1.7}],['emit',{w:'h',R:.7,y:2.4,t:4,s:.2,up:-.9,v:.3,life:1,c:SNOW,add:.4,spin:3}]]}],['flash',{c:AURORA,i:40}],['shake',{k:.24}]],
 moose_frozen:[['ring',{k:'root',r:1.3,c:FROST,D:1,F:1}],['stand',{p:'snow',n:4,r:.8,size:.6,D:1,lean:.25}]],
 // ---- snail
 snail_s1:[trail(SLIME,SHELLC),['hop',{D:1,h:.3}]],
 snail_bash:[['shock',{r:1.8,c:LAMP,dur:.3}],['sparks',{n:12,c:IVORY,c1:SHELLC,v:8,y:.9}],['shake',{k:.22}]],
 snail_s3:[['ring',{k:'spiral',r:1.5,c:SLIME,D:1,F:1}],['loop',{D:1,rate:12,do:[['emit',{w:'h',y:.4,r:.8,orbit:1,v:3,t:3,s:.24,s1:0,up:.8,life:.6,c:LAMP,c1:SLIME,glow:1.8}]]}]],
 snail_s3_hit:[['shock',{R:1.1,c:SLIME,dur:.4}],['emit',{y:.5,n:24,t:0,s:.42,s1:.12,v:6,v0:2,up:4,grav:13,life:.6,c:SLIME,c1:SHELLC,glow:1.2}],['shake',{k:.16}]],
 snail_s2:[['pillar',{R:.5,h:4,c:LAMP,dur:.6}],['shock',{R:1.1,c:IVORY,dur:.4}],['dust',{n:14,R:.6,v:4}],['shake',{k:.2}]],
 snail_s2_hit:[['shock',{R:1.2,c:LAMP,dur:.45}],['crack',{R:.8,c:SHELLC,dur:1.4}],['emit',{y:.6,n:20,R:.5,t:4,s:.34,v:6,up:5,grav:9,life:.8,c:SHELLC,c1:IVORY,add:.05,spin:8}],['flash',{c:LAMP,i:40}],['shake',{k:.3}]],
 // ---- bull
 bull_p:[['shock',{w:'h',r:2,c:CLOTH,dur:.35}],aura(CLOTH,EMBER),['ring',{k:'circle',r:1.5,c:CLOTH,dur:.8,F:1}]],
 bull_s1:[['slash',{n:2,y:.9,R:.98,ang:5.2,dya:3.1,delay:.04,c:'#ffd0c8',c2:CLOTH,dur:.3,F:1}],['emit',{w:'b',y:.7,n:12,orbit:1,v:7,t:4,s:.32,life:.4,c:CLOTH,c1:WINE,add:.05,spin:7}],['shake',{k:.12}]],
 bull_s3:[['loop',{D:1,rate:46,do:[['dust',{w:'h',n:1,r:.4,v:1.8}],['emit',{w:'h',y:1,h:.4,r:.4,t:1,st:1,s:.18,dirf:3.14,spread:.2,v:9,life:.22,c:CLOTH,glow:1.8}]]}]],
 bull_ram:[['shock',{r:2,c:IVORY,dur:.3}],['sparks',{n:14,c:GOLD,c1:CLOTH,v:9,y:1}],['shake',{k:.26}]],
 bull_leap:[['hop',{D:1,h:2.6}],['dust',{w:'h',n:8,r:.5,v:4}],trail(CLOTH,WINE)],
 bull_s2:[['slash',{n:3,y:.8,R:1,ang:5.4,dya:2.1,delay:.03,c:IVORY,c2:CLOTH,dur:.34}],['shock',{R:1.15,c:CLOTH,dur:.45}],['crack',{R:.85,c:EMBER,dur:1.6}],['emit',{y:.8,n:18,R:.4,t:4,s:.32,v:5,up:5,grav:4,life:.9,c:CLOTH,c1:'#ff9aa8',add:.1,spin:6}],['flash',{c:CLOTH,i:45}],['shake',{k:.34}]],
 bull_bow:[['ring',{k:'garden',r:2,c:GOLD,dur:1,F:1}],['emit',{w:'h',y:2.6,n:26,r:1.4,t:4,s:.28,up:-1.2,v:.6,life:1.3,c:CLOTH,c1:PETAL,add:.1,spin:4}]],
 // ---- hyena
 hyena_p:[['ring',{k:'unit',r:1.3,c:LAUGH,dur:.6,F:1}],['emit',{w:'h',y:1.6,n:6,t:3,s:.24,s1:0,up:1.6,v:1,life:.5,c:LAUGH,glow:1.9}]],
 hyena_cut:[['slash',{y:1,r:1.6,ang:2.2,roll:.7,c:IVORY,c2:LAUGH,dur:.2}],['sparks',{n:8,c:IVORY,c1:FUR,v:7,y:1}],['shake',{k:.08}]],
 hyena_s3:[trail(LAUGH,FUR),['hop',{D:1,h:.7}]],
 hyena_bite:[['bite',{r:1.5,c:IVORY,c2:BLOOD,dur:.26}],['loop',{D:1,rate:7,do:[['emit',{w:'h',y:1,r:.35,h:.4,t:0,s:.18,s1:.05,up:.6,v:.8,grav:9,life:.45,c:BLOOD,c1:WINE,glow:1.2}]]}],['shake',{k:.16}]],
 hyena_s2:[['shock',{R:1,c:LAUGH,dur:.4}],['pillar',{r:1,h:3.4,c:LAUGH,dur:.6,F:1}],['ring',{k:'spiral',r:1.7,c:LAUGH,D:1,F:1}],['loop',{D:1,rate:16,do:[['emit',{w:'h',y:.4,h:1.2,r:.6,t:6,s:.4,s1:.06,up:2,v:.2,life:.4,c:GOLD,c1:EMBER,glow:1.8}]]}]],
 // ---- octopus
 octopus_p:[['slash',{y:1,r:1.7,ang:2.2,roll:.9,rya:1,c:INKL,c2:INK,dur:.2}],['emit',{y:1,n:5,t:0,s:.2,s1:.05,v:4,up:2,grav:9,life:.4,c:INK,c1:INKL,glow:1.1}]],
 octopus_ink:[['emit',{y:1.2,n:18,t:0,s:.44,s1:.14,v:4.6,up:2.6,grav:10,life:.55,c:INK,c1:INKL,add:0}],['loop',{D:1,rate:12,do:[['emit',{w:'h',y:1.7,r:.35,t:2,s:.4,s1:.9,up:.3,v:.2,life:.5,c:INK,a:.6,add:0}]]}]],
 octopus_s3:[['emit',{y:.9,n:24,r:.4,h:.8,t:5,s:.14,s1:.6,up:.8,v:1.4,life:.7,c:INKL,c1:AURORA,glow:1.4}],['shock',{r:1.8,c:INKL,dur:.35}]],
 octopus_s2:[['ring',{k:'spiral',R:1,c:INKL,D:1,F:1}],trail(INKL,INK),['shock',{w:'h',R:1,c:INKL,dur:.3}]],
 octopus_arm:[['slash',{w:'h',n:2,y:.9,R:.98,ang:2.8,rya:1,dya:3.1,c:INKL,c2:INK,dur:.2,rtilt:.4,F:1}],['emit',{y:.8,n:6,R:.6,t:0,s:.24,s1:.06,v:4,up:2,grav:10,life:.4,c:INK,c1:INKL,add:.1}],['shake',{k:.08}]],
 // ---- lynx
 lynx_p:[['bite',{r:1.4,c:WHITE,c2:FROST,dur:.24}],['ring',{k:'root',r:1.2,c:FROST,dur:.5,F:1}],pop(SNOW,FROST,12,4),['shake',{k:.14}]],
 lynx_leap:[['hop',{D:1,h:1.8}],trail(SNOW,FROST)],
 lynx_s1:[['shock',{R:1.1,c:SNOW,dur:.35}],['crack',{R:.8,c:FROST,dur:1.2}],['emit',{y:.3,n:20,R:.5,t:0,s:.3,s1:.1,v:4,up:5,grav:13,life:.6,c:SNOW,c1:FROST,glow:1.2}],['shake',{k:.2}]],
 lynx_s3:[['slash',{n:3,y:1,dy:-.22,R:.95,ang:2.2,roll:.35,c:WHITE,c2:DEEPICE,dur:.2,F:1}],['emit',{fw:1.8,y:.9,n:6,t:4,s:.2,v:5,up:1,life:.4,c:SNOW,c1:FROST,add:.2,spin:8}]],
 lynx_s2:[trail(WHITE,DEEPICE),['hop',{D:1,h:.8}]],
 lynx_s2_hit:[['slash',{n:2,y:1,r:2,ang:2.4,roll:.8,droll:-1.6,delay:.04,c:WHITE,c2:DEEPICE,dur:.26}],['shock',{r:1.8,c:FROST,dur:.3}],pop(SNOW,FROST,14,4),['shake',{k:.24}]],
 lynx_mark:[['ring',{k:'unit',r:1.3,c:DEEPICE,D:1,F:1}],['loop',{D:1,rate:5,do:[['emit',{w:'h',y:2.1,t:3,s:.3,s1:0,v:.3,life:.5,c:FROST,glow:2}]]}]],
 // ---- salamander
 salamander_s1_hit:[['shock',{R:1.1,c:GOLD,dur:.35}],['crack',{R:.8,c:LAVA,dur:1.4}],['emit',{y:.4,n:20,R:.3,t:6,s:.7,s1:.1,v:4,up:4,up0:1,life:.5,c:GOLD,c1:EMBER,glow:2}],['emit',{y:.4,n:10,t:0,s:.3,s1:.1,v:5,up:6,grav:14,life:.7,c:LAVA,c1:EMBER,glow:1.7}],['shake',{k:.18}]],
 salamander_s3:[['shock',{r:2.6,c:LAVA,dur:.35}],['flash',{c:LAVA,i:35}]],
 salamander_s2:[['pillar',{r:1.2,h:5,c:LAVA,dur:.45}],['shock',{R:1,c:GOLD,dur:.4}],['emit',{y:.4,n:22,r:.6,t:0,s:.44,s1:.14,v:6,up:9,up0:4,grav:16,life:.9,c:LAVA,c1:EMBER,glow:1.8}],['emit',{y:.4,n:8,r:.6,t:2,s:.8,s1:2.2,v:1.4,up:3,life:.9,c:ASH,a:.5,add:0}],['shake',{k:.2}]],
 salamander_s2_hit:[['pillar',{r:1.8,h:8,c:GOLD,dur:.6}],['shock',{R:1.2,c:GOLD,dur:.5}],['crack',{R:.95,c:EMBER,dur:2.2}],['emit',{y:.4,n:36,r:.9,t:0,s:.56,s1:.16,v:8,up:12,up0:5,grav:18,life:1,c:LAVA,c1:EMBER,glow:1.9}],['emit',{y:.4,n:24,R:.6,t:6,s:.9,s1:.1,v:3,up:5,life:.6,c:GOLD,c1:EMBER,glow:2.1}],['flash',{c:LAVA,i:65}],['shake',{k:.42}]],
 // ---- seahorse
 seahorse_s1:[['stand',{p:'cane',n:4,R:.7,size:.8,dur:.7,lean:.3,sink:.3}],['emit',{y:.2,n:9,R:.6,t:5,s:.12,s1:.44,up:2.4,v:.6,life:.6,c:CORALR,c1:PINKL,glow:1.5}],['shock',{R:1.1,c:CORALR,dur:.28}],['shake',{k:.08}]],
 seahorse_s3:[['ring',{k:'root',R:1,c:KELP,dur:1}],['stand',{p:'cane',n:9,R:.75,size:1,dur:1,lean:.2,sink:.3}],['emit',{y:.2,n:18,R:.7,t:5,s:.12,s1:.46,up:2.6,v:.5,life:.8,c:SEA,c1:KELP,glow:1.4}],['shake',{k:.14}]],
 seahorse_s2:[['ring',{k:'garden',R:1,c:CORALR,cf:'#ff6a5a',D:1,F:1,a:.6}],['pillar',{r:1.1,h:3.6,c:CORALR,dur:.8,F:1}],['shock',{r:3,c:PINKL,dur:.4}],['loop',{D:1,rate:18,do:[['emit',{w:'h',y:.2,h:1.6,r:.9,orbit:1,v:4,t:5,s:.12,s1:.4,up:.8,life:.7,c:CORALR,c1:SEA,glow:1.5}]]}]],
 // ---- lemur
 lemur_p:[['ring',{k:'circle',r:1.4,c:BEAT,dur:.6,F:1}],['shock',{w:'h',r:1.8,c:BEAT,dur:.3}],['emit',{w:'h',y:1.8,n:8,r:.4,t:7,s:.26,s1:.1,up:1.4,v:.8,life:.6,c:BEAT,c1:DISCO,add:.3,spin:4,glow:1.6}]],
 lemur_cut:[['slash',{y:1,r:1.5,ang:4,c:WHITE,c2:BEAT,dur:.2}],['sparks',{n:7,c:WHITE,c1:BEAT,v:7,y:1}]],
 lemur_s3:[['hop',{D:1,h:2}],['loop',{D:1,rate:40,do:[['emit',{w:'h',y:.9,r:.4,t:4,s:.24,v:1,up:.3,life:.6,c:'#8ad86a',c1:BEAT,add:.1,spin:7}],['emit',{w:'h',y:1,h:.4,t:1,st:1,s:.14,dirf:3.14,spread:.2,v:7,life:.22,c:BEAT,glow:1.7}]]}]],
 lemur_s2:[['ring',{k:'circle',R:1,c:DISCO,D:1}],['ring',{k:'spiral',r:2.2,c:BERRY,D:1,F:1}],['loop',{D:1,rate:2.22,do:[['shock',{R:1,c:DISCO,dur:.4}],['ring',{k:'circle',r:2.4,c:BEAT,dur:.35,F:1}]]}],['loop',{D:1,rate:20,do:[['emit',{w:'h',y:.4,h:1.8,r:1,orbit:1,v:4,t:3,s:.28,s1:0,up:.8,life:.7,c:BERRY,c1:DISCO,glow:1.9}],['emit',{w:'h',y:2,r:.8,t:7,s:.26,s1:.1,up:1,v:.6,life:.7,c:BEAT,add:.3,spin:4,glow:1.5}]]}]],
 lemur_groove:[['ring',{k:'circle',r:1.2,c:BERRY,D:1,F:1,a:.7}],['loop',{D:1,rate:7,do:[['emit',{w:'h',y:2.2,r:.7,t:7,s:.3,s1:.12,up:1.2,v:.7,life:.8,c:DISCO,c1:BERRY,add:.3,spin:3,glow:1.6}]]}]],
 // ---- seal
 seal_p:[pop(FROST,WHITE,10,0),['emit',{y:.9,n:5,t:4,s:.22,v:3,up:2,grav:7,life:.5,c:SNOW,c1:FROST,add:.2,spin:8}],['ring',{k:'unit',r:1,c:FROST,dur:.5,F:1}]],
 seal_pull:[['bolt',{c:FROST,dur:.3}],['sparks',{n:9,c:WHITE,c1:DEEPICE,v:7,y:1}],['shake',{k:.16}]],
 seal_s3:[['loop',{D:1,rate:44,do:[['emit',{w:'h',y:.1,r:.4,t:0,s:.26,s1:.08,v:2,up:3,grav:12,life:.45,c:FOAM,c1:FROST,glow:1.3}],['emit',{w:'h',y:.2,t:2,s:.4,s1:1.2,v:.6,up:.5,life:.5,c:SNOW,a:.4,add:.3}]]}]],
 seal_s2:[['ring',{k:'spiral',r:2.4,c:FROST,dur:.7,F:1}],['shock',{r:3.2,c:WHITE,dur:.45}],['emit',{y:.2,r:.8,n:34,t:0,s:.6,s1:.14,v:4.5,v0:1,up:8,up0:4,grav:15,life:.8,c:WHITE,c1:DEEPICE,glow:1.3}],['emit',{y:.3,r:.9,n:10,t:2,s:.6,s1:1.8,v:1.6,up:1.2,life:.8,c:SNOW,a:.5,add:.3}],['shake',{k:.2}]],
 // ---- swan
 swan_pull:[['bolt',{c:SILVER,dur:.35}]],
 swan_s1:[['ring',{k:'spiral',r:1.4,c:LAKE,dur:.7,F:1}],['emit',{w:'h',y:.6,n:14,r:.5,t:4,s:.28,up:2,up0:.8,v:.4,life:.8,c:WHITE,c1:LAKE,add:.2,spin:5}],['shock',{w:'h',r:1.6,c:SILVER,dur:.35}]],
 swan_s3:[['ring',{k:'circle',r:1.5,c:LAKE,D:1,F:1}],['pillar',{r:.95,h:2.4,c:LAKE,D:1,F:1}],['loop',{D:1,rate:8,do:[['emit',{w:'h',y:.3,h:1.4,r:.9,orbit:1,v:2.4,t:3,s:.22,s1:0,life:.6,c:WHITE,c1:LAKE,glow:1.8}]]}]],
 swan_s3_hit:[['shock',{w:'h',r:1.8,c:SILVER,dur:.4}],['emit',{w:'h',y:.7,n:14,r:.5,t:3,s:.28,s1:0,up:2.4,v:.5,life:.7,c:WHITE,c1:LAKE,glow:2}]],
 swan_s2:[['shock',{R:1.1,c:SILVER,dur:.5}],['ring',{k:'garden',R:1,c:LAKE,cf:'#ff9ab8',D:1}],['emit',{y:.4,n:22,R:.8,t:4,s:.34,up:2.6,v:.6,life:1.1,c:WHITE,c1:LAKE,add:.2,spin:4}]],
 // ---- hen
 hen_p:[['ring',{k:'unit',r:1.2,c:DAWN,dur:.7,F:1}],['emit',{w:'h',y:.6,n:6,r:.5,t:4,s:.24,up:1.2,v:.3,life:.7,c:HAY,c1:WHITE,add:.1,spin:5}]],
 hen_s1_hit:[['shock',{R:1.1,c:YOLK,dur:.35}],['ring',{k:'fill',R:.7,c:YOLK,cf:'#ff9a3a',dur:.9,a:.6}],['emit',{y:.5,n:18,t:0,s:.4,s1:.12,v:5,up:4,grav:13,life:.55,c:YOLK,c1:'#ff9a2a',glow:1.3}],['emit',{y:.5,n:10,t:4,s:.24,v:5,up:4,grav:10,life:.6,c:IVORY,add:0,spin:9}],['shake',{k:.14}]],
 hen_s3:[['shock',{R:1.05,c:IVORY,dur:.45}],['slash',{n:2,y:1,R:.8,ang:4.4,dya:3.1,c:WHITE,c2:DAWN,dur:.32,F:1}],['emit',{y:.6,n:26,R:.4,t:4,s:.32,v:6,up:2,life:.8,c:WHITE,c1:HAY,add:.15,spin:6}]],
 hen_s2:[['ring',{k:'root',r:1.4,c:HAY,D:1,F:1}],['pillar',{r:1,h:1.8,c:DAWN,D:1,F:1}],['loop',{D:1,rate:9,do:[['emit',{w:'h',y:.3,r:.9,orbit:1,v:2.6,t:4,s:.24,life:.7,c:HAY,c1:WOOD,add:.05,spin:5}]]}]],
 hen_s2_hit:[['pillar',{r:1.3,h:5,c:YOLK,dur:.7,F:1}],['shock',{w:'h',r:2.4,c:IVORY,dur:.45}],['emit',{w:'h',y:.8,n:26,r:.5,t:4,s:.34,v:5,up:5,grav:7,life:.9,c:IVORY,c1:YOLK,add:.15,spin:7}],['emit',{w:'h',y:.6,n:14,r:.5,t:3,s:.32,s1:0,up:3,v:.6,life:.8,c:YOLK,glow:2.1}]],
 // ---- parrot
 parrot_p:[['ring',{k:'unit',r:1.1,c:PLUMEB,dur:.5,F:1}],['emit',{w:'h',y:1.7,n:6,t:7,s:.24,s1:.1,up:1.4,v:.7,life:.6,c:DISCO,add:.3,spin:4,glow:1.5}]],
 parrot_shot:[['emit',{fw:1.2,y:1.1,n:12,t:6,s:.6,s1:.1,dirf:0,spread:.35,v:7,life:.22,c:GOLD,c1:EMBER,glow:2.1}],['emit',{fw:1.2,y:1.1,n:6,t:2,s:.4,s1:1.2,dirf:0,spread:.5,v:2.6,up:.6,life:.6,c:'#d8ccc0',a:.45,add:.05}],['shake',{k:.12}]],
 parrot_spray:[['emit',{y:1,n:14,t:1,st:1,s:.18,dirf:0,spread:.5,v:12,life:.2,c:POWDER,glow:2.1}],['sparks',{n:9,c:GOLD,c1:EMBER,v:8,y:1}],['shake',{k:.12}]],
 parrot_s3:[['hop',{D:1,h:1.8}],['loop',{D:1,rate:40,do:[['emit',{w:'h',y:.9,r:.4,t:4,s:.28,v:1,up:.3,life:.6,c:SCARLET,c1:PLUMEB,add:.05,spin:7}],['emit',{w:'h',y:1,h:.5,t:1,st:1,s:.15,dirf:3.14,spread:.2,v:8,life:.22,c:DISCO,glow:1.7}]]}]],
 parrot_kick:[['shock',{r:1.4,c:DISCO,dur:.25}],['sparks',{n:9,c:IVORY,c1:SAIL,v:8,y:1}],['shake',{k:.12}]],
 parrot_s2:[['lane',{c:SEA,cf:'#ff5a5a',r:2.3,dur:1}],['ring',{k:'circle',r:2,c:SEA,dur:.6,F:1}]],
 parrot_splash:[['emit',{y:.3,n:20,t:0,s:.4,s1:.1,v:5,up:6,up0:2,grav:14,life:.6,c:FOAM,c1:SEA,glow:1.4}],['shock',{r:2,c:FOAM,dur:.35}],['shake',{k:.24}]],
 parrot_board:[['shock',{w:'h',r:1.5,c:SAIL,dur:.35}],['emit',{w:'h',y:.4,n:10,r:.4,t:1,st:1,s:.16,dirf:3.14,spread:.4,v:8,life:.35,c:DISCO,glow:1.8}]],
 // ---- armadillo
 armadillo_p:[['ring',{k:'circle',r:1.6,c:PLATE,D:1,F:1}],['shock',{w:'h',r:2.2,c:GOLD,dur:.4}],['emit',{w:'h',y:.8,n:14,t:4,s:.3,v:5,up:4,grav:9,life:.7,c:PLATE,c1:STEEL,add:.05,spin:9}]],
 armadillo_s1:[['loop',{D:1,rate:48,do:[['dust',{w:'h',n:1,r:.4,c:'#d8b488',v:1.8}],['emit',{w:'h',y:.7,h:.7,r:.6,orbit:1,v:11,t:1,st:1,s:.16,life:.18,c:PLATE,glow:1.7}]]}]],
 armadillo_bump:[['shock',{r:1.5,c:PLATE,dur:.28}],['sparks',{n:11,c:GOLD,c1:RUST,v:8,y:.8}],['shake',{k:.14}]],
 armadillo_s3:[['ring',{k:'unit',r:1.5,c:PLATE,D:1,F:1}],['emit',{w:'h',y:.8,n:12,r:.6,t:1,st:1,s:.14,v:4,up:3,grav:8,life:.4,c:GOLD,c1:RUST,glow:2.1}],['shock',{w:'h',r:1.8,c:GOLD,dur:.35}]],
 armadillo_s2:[['ring',{k:'spiral',R:1.1,c:PLATE,cf:'#ff6a4a',D:1,F:1}],['hop',{D:1,h:.5}],['loop',{D:1,rate:34,do:[['dust',{w:'h',n:1,R:.5,c:'#d8b488',v:2.2}],['emit',{w:'h',y:.4,r:.7,t:1,st:1,s:.18,dirf:3.14,spread:.5,v:9,up:2,grav:8,life:.3,c:GOLD,c1:EMBER,glow:2}],['slash',{w:'h',y:.8,r:1.7,ang:1.6,rya:1,c:IVORY,c2:PLATE,dur:.16,F:1}]]}]]};
export const FXZ7={
 moose_s3:[['ring',{k:'fill',R:1,c:SNOW,cf:'#ffb0c0',D:1,a:.5}],['loop',{D:1,rate:5,do:[['emit',{w:'a',y:.1,t:2,s:.3,s1:.8,up:.4,v:.2,life:.8,c:SNOW,a:.35,add:.4}]]}]],
 snail_p:[['ring',{k:'fill',R:1,c:SLIME,cf:'#ff9a7a',D:1,a:.42}]],
 snail_s2:[['ring',{k:'spiral',R:1,c:LAMP,cf:'#ff6a4a',D:1}],['ring',{k:'fill',R:.97,c:SHELLC,cf:'#b84a3a',D:1,a:.35}],['pillar',{R:.94,h:3.2,c:LAMP,D:1}],['loop',{D:1,rate:12,do:[['emit',{w:'a',y:.3,h:1.4,t:3,s:.24,s1:0,up:.7,v:.2,life:1,c:LAMP,c1:IVORY,glow:1.9}]]}]],
 salamander_s1:[['ring',{k:'fill',R:1,c:LAVA,cf:'#ff3a2a',D:1,a:.6}],['loop',{D:1,rate:14,do:[['emit',{w:'a',y:.1,t:6,s:.5,s1:.06,up:1.8,v:.2,life:.5,c:GOLD,c1:EMBER,glow:1.9}]]}]],
 salamander_s3:[['ring',{k:'fill',R:.9,c:LAVA,cf:'#ff3a2a',D:1,a:.5}],['loop',{D:1,rate:18,do:[['emit',{w:'a',R:.7,y:.1,t:6,s:1,s1:.12,up:3.6,up0:1.6,v:.2,life:.6,c:GOLD,c1:EMBER,glow:1.9}]]}]],
 salamander_s2:[['ring',{k:'circle',R:1,c:LAVA,cf:'#ff3a2a',D:1}],['ring',{k:'fill',R:.5,c:EMBER,cf:'#ff2a1a',D:1,a:.6}],['loop',{D:1,rate:12,do:[['emit',{w:'a',R:.5,y:.2,t:2,s:.7,s1:2,up:2.4,v:.4,life:.9,c:ASH,a:.45,add:0}],['emit',{w:'a',y:.1,t:6,s:.5,s1:.06,up:2,v:.3,life:.5,c:GOLD,c1:EMBER,glow:1.8}]]}]],
 seahorse_p:[['ring',{k:'garden',R:1.1,c:CORALR,cf:'#ff6a5a',D:1,a:.7}],['stand',{p:'cane',n:5,R:.45,size:.9,D:1,lean:.35}],['loop',{D:1,rate:4,do:[['emit',{w:'a',y:.6,t:5,s:.1,s1:.34,up:1,v:.1,life:.8,c:PINKL,c1:SEA,glow:1.5}]]}]],
 seal_s3:[['ring',{k:'fill',R:1,c:FROST,cf:'#ff9ab0',D:1,a:.5}],['loop',{D:1,rate:4,do:[['emit',{w:'a',y:.1,t:3,s:.2,s1:0,up:.4,v:.1,life:.6,c:WHITE,glow:1.7}]]}]],
 swan_s2:[['ring',{k:'fill',R:1,c:LAKE,cf:'#d87a9a',D:1,a:.42}],['loop',{D:1,rate:14,do:[['emit',{w:'a',y:.05,t:5,s:.14,s1:.8,v:.1,life:.9,c:SILVER,glow:1.3}],['emit',{w:'a',y:.4,h:1,t:4,s:.26,up:.6,v:.4,life:1,c:WHITE,c1:PETAL,add:.2,spin:4}]]}]]};
export const FXP7={
 hyena_s1:{m:'dart|#ffe0a0|.8|.3|.34',turn:[0,20,0],step:.018,do:[['emit',{s:.42,s1:.06,v:0,life:.22,c:LAUGH,glow:1.6}],['emit',{t:1,st:1,s:.13,v:2,life:.2,c:IVORY,glow:1.8}]],end:LAUGH},
 octopus_s1:{m:'orb|#6a44b8|.4|.26',step:.016,do:[['emit',{r:.12,t:0,s:.4,s1:.1,v:.5,grav:4,life:.35,c:INK,c1:INKL,add:0}]],end:INKL},
 salamander_s1:{m:'orb|#ffb050|2.2|.28',turn:[5,0,3],step:.016,do:[['emit',{r:.15,t:6,s:.6,s1:.08,v:.4,up:.6,life:.35,c:GOLD,c1:EMBER,glow:2}],['emit',{t:2,s:.3,s1:.9,v:.3,up:.5,life:.5,c:ASH,a:.5,add:0}]],end:LAVA},
 seahorse_p:{m:'orb|#ffb8d0|1.8|.13',step:.02,do:[['emit',{t:5,s:.08,s1:.3,v:.2,life:.3,c:CORALR,glow:1.5}]],end:CORALR},
 seahorse_s2:{m:'dart|#ffc0d8|2|.1|.5',step:.016,do:[['emit',{s:.28,s1:.03,v:0,life:.2,c:CORALR,glow:1.8}],['emit',{t:5,s:.08,s1:.26,v:.4,life:.3,c:SEA,glow:1.4}]],end:CORALR},
 lemur_s1:{m:'ring|#a0ffe4|1.9|.62|.09',turn:[0,14,0],step:.012,do:[['emit',{r:.55,orbit:1,v:9,t:1,st:1,s:.24,life:.16,c:BEAT,c1:WHITE,glow:2}],['emit',{s:.5,s1:.2,v:0,life:.12,c:BEAT,glow:1.2,a:.5}]],end:BEAT},
 lemur_ring:{m:'ring|#ffe070|2|.3|.055',turn:[0,14,0],step:.014,do:[['emit',{r:.28,orbit:1,v:7,t:1,st:1,s:.17,life:.14,c:DISCO,c1:BERRY,glow:2}]],end:DISCO},
 seal_s1:{m:'dart|#e0f6ff|1.8|.11|1.5',step:.012,do:[['emit',{s:.28,s1:.03,v:0,life:.24,c:FROST,glow:1.8}],['emit',{t:1,st:1,s:.12,v:.8,life:.2,c:WHITE,glow:1.7}]],end:FROST},
 seal_dart:{m:'dart|#e0f6ff|2|.08|.8',step:.014,do:[['emit',{s:.22,s1:.02,v:0,life:.18,c:FROST,glow:1.8}]],end:FROST},
 hen_s1:{m:'orb|#fff4e0|.5|.26',turn:[9,0,5],step:.024,do:[['emit',{t:4,s:.2,v:.8,life:.4,c:HAY,c1:WHITE,add:.1,spin:7}]],end:YOLK},
 parrot_s1:{m:'orb|#ffe0a0|2.4|.12',step:.01,do:[['emit',{s:.34,s1:.03,v:0,life:.18,c:POWDER,glow:2}],['emit',{t:2,s:.2,s1:.6,v:.2,life:.35,c:'#d8ccc0',a:.35,add:.05}]],end:POWDER},
 parrot_s2:{m:'ship|#ffffff|0|1|1',step:.02,do:[['emit',{y:-.2,r:1.6,t:0,s:.46,s1:.12,v:2.4,up:4,up0:1.4,grav:13,life:.6,c:FOAM,c1:SEA,glow:1.3}],['emit',{y:-.1,r:1.4,t:2,s:.7,s1:1.9,v:.8,up:.6,life:.6,c:FOAM,a:.4,add:.3}],['emit',{y:1.6,r:1,t:4,s:.3,v:1.4,up:.6,life:.8,c:SCARLET,c1:PLUMEB,add:.05,spin:6}]],end:FOAM},
 a_salamander:{m:'orb|#ffb868|2.2|.15',step:.016,do:[['emit',{t:6,s:.36,s1:.05,v:.2,up:.4,life:.26,c:GOLD,c1:EMBER,glow:2}]],end:LAVA},
 a_seahorse:{m:'orb|#ffc0d8|2|.14',step:.018,do:[['emit',{s:.28,s1:.05,v:0,life:.2,c:CORALR,glow:1.6}],['emit',{t:5,s:.08,s1:.26,v:.4,life:.3,c:SEA,glow:1.4}]],end:CORALR},
 a_lemur:{m:'ring|#a0ffe4|2|.27|.05',turn:[0,14,0],step:.014,do:[['emit',{r:.24,orbit:1,v:7,t:1,st:1,s:.16,life:.14,c:BEAT,c1:WHITE,glow:2}]],end:BEAT},
 a_seal:{m:'dart|#e0f6ff|1.8|.07|.9',step:.014,do:[['emit',{s:.2,s1:.02,v:0,life:.18,c:FROST,glow:1.7}]],end:FROST},
 a_swan:{m:'dart|#ffffff|1.6|.09|.5',step:.018,do:[['emit',{t:4,s:.2,v:.4,life:.4,c:WHITE,c1:LAKE,add:.2,spin:6}],['emit',{s:.22,s1:.02,v:0,life:.18,c:LAKE,glow:1.6}]],end:LAKE},
 a_hen:{m:'orb|#fff0d8|.5|.13',turn:[9,0,5],step:.024,do:[['emit',{t:4,s:.16,v:.4,life:.35,c:HAY,add:.1,spin:7}]],end:YOLK},
 a_parrot:{m:'orb|#ffd890|2.2|.09',step:.012,do:[['emit',{s:.24,s1:.02,v:0,life:.16,c:POWDER,glow:1.9}]],end:POWDER}};
export const FXA7={moose:['#f4fcff','#7ad8e8',2.6,2.7,1],snail:['#fff0d8','#e88a4a',2.4,2.6,1],bull:['#fff0e8','#ff3a4a',2.4,2.7,1],hyena:['#fff4d8','#ffa82a',2.3,2.6,2],octopus:['#e8d8ff','#6a3ac8',2.3,2.6,2],lynx:['#ffffff','#5ab0f0',2.2,2.5,2],armadillo:['#fff0d8','#e0883a',2.4,2.6,1]};
export const FXS7={moose:['heavy','roar','heavy','dash'],snail:['dash','bless','punch','shield'],bull:['slash','roar','slash','dash'],hyena:['sling','roar','punch','leap'],octopus:['sling','slash','punch','wind'],lynx:['leap','dash','slash','slash'],
 salamander:['orb','slam','orb','wind'],seahorse:['orb','bless','horn','water'],lemur:['sling','horn','sling','leap'],seal:['arrow','arrow','sling','water'],swan:['wind','water','horn','shield'],hen:['sling','bless','sling','wind'],parrot:['gun','horn','gun','leap'],armadillo:['dash','horn','heavy','shield'],
 hit:{moose_wool:'shield',moose_p:'pop',moose_s1:'slam',moose_bump:'heavy',moose_s2:'bless',snail_bash:'heavy',snail_s3_hit:'pop',snail_s2:'slam',snail_s2_hit:'boom',bull_p:'horn',bull_s1:'slash',bull_ram:'heavy',bull_s2:'boom',bull_bow:'bless',hyena_cut:'slash',hyena_bite:'heavy',octopus_p:'slash',octopus_ink:'pop',octopus_arm:'slash',
  lynx_p:'heavy',lynx_s1:'slam',lynx_s3:'slash',lynx_s2_hit:'heavy',lynx_mark:'horn',salamander_s1_hit:'boom',salamander_s3:'boom',salamander_s2:'slam',salamander_s2_hit:'boom',seahorse_s1:'pop',seahorse_s3:'water',lemur_p:'horn',lemur_cut:'slash',lemur_groove:'horn',seal_p:'pop',seal_pull:'heavy',
  swan_s1:'dew',swan_s3:'shield',swan_s3_hit:'dew',swan_s2:'water',hen_s1_hit:'pop',hen_s3:'wind',hen_s2:'shield',hen_s2_hit:'bless',parrot_spray:'gun',parrot_kick:'punch',parrot_splash:'water',parrot_board:'dew',armadillo_p:'shield',armadillo_bump:'heavy',armadillo_s3:'pop'}};
const each=(n,f)=>Array.from({length:n},(_,i)=>f(i));
export const FXT7={
 moose_s1:{busy:.5,do:[[.24,'fx','moose_s1',{}]]},moose_s3:{busy:.4,do:[...each(4,i=>[0,'zone','moose_s3',3,{fw:i*2}]),[0,'dash',1,.36],[0,'fx','moose_s3',{d:.36}]]},moose_s2:{busy:.45,roam:1,do:[[.2,'fx','moose_s2',{d:5}]]},
 snail_s1:{busy:.36,do:[[0,'dash',1,.32],[0,'fx','snail_s1',{d:.32}],[.32,'fx','snail_bash',{fw:.8}]]},snail_s3:{busy:1.6,do:[[0,'fx','snail_s3',{d:1.6}],[1.6,'fx','snail_s3_hit',{}]]},snail_s2:{busy:.45,do:[[.25,'fx','snail_s2',{}],[.25,'zone','snail_s2',4.5,{}],[4.75,'fx','snail_s2_hit',{}]]},
 bull_s1:{busy:.55,do:each(2,i=>[.14+i*.24,'fx','bull_s1',{}])},bull_s3:{busy:.38,do:[[0,'dash',1,.34],[0,'fx','bull_s3',{d:.34}],[.34,'fx','bull_ram',{fw:.8}]]},bull_s2:{busy:.65,do:[[0,'leap',.45,2.6],[0,'fx','bull_leap',{d:.45}],[.45,'fx','bull_s2',{}],[.7,'fx','bull_bow',{}]]},
 hyena_s1:{busy:.42,do:[[.18,'shoot','hyena_s1',24,{end:'hyena_cut'}]]},hyena_s3:{busy:.34,do:[[0,'dash',1,.26],[0,'fx','hyena_s3',{d:.26}],[.26,'fx','hyena_bite',{fw:1,d:.4}]]},hyena_s2:{busy:.2,roam:1,do:[[0,'fx','hyena_s2',{d:5}],[0,'haste',.18,5]]},
 octopus_s1:{busy:.36,do:[[.14,'shoot','octopus_s1',22,{end:'octopus_ink'}]]},octopus_s3:{busy:.12,roam:1,do:[[.1,'fx','octopus_s3',{}],[.1,'haste',.25,2]]},octopus_s2:{busy:1.35,do:[[0,'dash',1,.24],[0,'fx','octopus_s2',{d:1.24}],...each(8,i=>[.28+i*.125,'fx','octopus_arm',{}])]},
 lynx_s1:{busy:.42,do:[[0,'leap',.32,1.8],[0,'fx','lynx_leap',{d:.32}],[.32,'fx','lynx_s1',{}]]},lynx_s3:{busy:.42,do:each(2,i=>[.12+i*.17,'fx','lynx_s3',{}])},lynx_s2:{busy:.38,do:[[0,'dash',1,.3],[0,'fx','lynx_s2',{d:.3}],[.3,'fx','lynx_s2_hit',{fw:.8}],[.75,'fx','lynx_s2_hit',{fw:.8}]]},
 salamander_s1:{busy:.4,do:[[.18,'shoot','salamander_s1',0,{lob:1.6,life:.4,end:'salamander_s1_hit'}],[.58,'zone','salamander_s1',2.5,{at:'aim'}]]},salamander_s3:{busy:.35,do:[[.2,'fx','salamander_s3',{at:'aim'}],[.2,'zone','salamander_s3',3,{at:'aim'}]]},salamander_s2:{busy:.55,do:[[0,'zone','salamander_s2',2.1,{at:'aim'}],...each(3,i=>[.5+i*.5,'fx','salamander_s2',{at:'aim'}]),[2,'fx','salamander_s2_hit',{at:'aim'}]]},
 seahorse_s1:{busy:.42,do:[[0,'zone','seahorse_p',4.5,{fw:-1}],...each(5,i=>[.18+i*.07,'fx','seahorse_s1',{fw:.85+i*1.7}])]},seahorse_s3:{busy:.35,do:[[0,'zone','seahorse_p',4.5,{fw:-1}],[.45,'fx','seahorse_s3',{at:'aim'}]]},seahorse_s2:{busy:.3,roam:1,do:[[0,'fx','seahorse_s2',{d:4}],...each(8,i=>[.5+i*.5,'shoot','seahorse_s2',22,{}])]},
 lemur_s1:{busy:.42,do:[[.2,'shoot','lemur_s1',22,{}]]},lemur_s3:{busy:.34,do:[[0,'leap',.32,2],[0,'fx','lemur_s3',{d:.32}],[.32,'fx','lemur_p',{}],[.34,'haste',.2,2.5]]},lemur_s2:{busy:3.5,do:[[0,'fx','lemur_s2',{d:3.5}],[.12,'fx','lemur_groove',{at:'aim',d:3.4}]]},
 seal_s1:{busy:.45,do:[[.22,'shoot','seal_s1',30,{end:'seal_p'}]]},seal_s3:{busy:.32,do:[...each(3,i=>[0,'zone','seal_s3',2.5,{fw:i*2.3}]),[0,'dash',1,.28],[0,'fx','seal_s3',{d:.28}],[.29,'shoot','seal_dart',30,{}]]},seal_s2:{busy:.7,do:[[0,'fx','seal_s2',{}]]},
 swan_s1:{busy:.3,do:[[.12,'fx','swan_s1',{}],[.12,'haste',.14,1.5]]},swan_s3:{busy:.25,do:[[0,'fx','swan_s3',{d:3}],[3,'fx','swan_s3_hit',{}]]},swan_s2:{busy:.5,do:[[.28,'fx','swan_s2',{at:'aim',d:4.5}],[.28,'zone','swan_s2',4.5,{at:'aim'}]]},
 hen_s1:{busy:.38,do:[[.16,'shoot','hen_s1',0,{lob:1.5,life:.4,end:'hen_s1_hit'}]]},hen_s3:{busy:.35,do:[[.16,'fx','hen_s3',{}],[.2,'fx','snacked',{}]]},hen_s2:{busy:.3,do:[[0,'fx','hen_s2',{d:2.5}],[2.5,'fx','hen_s2_hit',{}]]},
 parrot_s1:{busy:.38,do:[[.18,'fx','parrot_shot',{}],[.18,'shoot','parrot_s1',34,{end:'parrot_spray'}]]},parrot_s3:{busy:.36,do:[[0,'leap',.32,1.8],[0,'fx','parrot_s3',{d:.32}],[.3,'fx','parrot_kick',{fw:.8}]]},parrot_s2:{busy:.45,do:[[.3,'fx','parrot_s2',{}],[.3,'shoot','parrot_s2',15,{end:'parrot_splash'}]]},
 armadillo_s1:{busy:.36,do:[[0,'dash',1,.32],[0,'fx','armadillo_s1',{d:.32}],[.32,'fx','armadillo_bump',{fw:.8}]]},armadillo_s3:{busy:.3,do:[[.12,'fx','armadillo_s3',{d:3}]]},armadillo_s2:{busy:.15,roam:1,do:[[0,'fx','armadillo_s2',{d:4}],[0,'haste',.45,4]]}};
