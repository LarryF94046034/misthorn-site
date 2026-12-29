// Pictures of the third roster's skills as plain data: the match (skillfx3.js) and the lobby (fx_recipe.gd, through battle.json) read the same table.
// A recipe is a list of steps [what, options]. Shared options:
//   w  where: nothing = the event's point, 'h' = the hero wherever it is now, 'q' = the event's second point, 'a' = anywhere in its circle, 'b' = on the edge, 'c' = on the arc in front (`arc` radians to either side, at R)
//   fw metres ahead of that point · wait seconds before it starts · R radius as a share of the event's radius (r = metres) · D length as a share of the event's (dur = seconds)
//   F  1 = stays with the hero · cf colour when an enemy cast it
// What: shock crack ring dust sparks emit slash pillar lane stand drop bolt loop hop perch flash shake. perch = lifted up for that long, or until the skill says so. `flash` and `shake` exist in the match only.
const WATER='#7fe0ff',DEEP='#2f8fd0',FOAM='#dcfaff',GOLD='#ffd070',EMBER='#ff5a10',VOLT='#b8c8ff',VIOLET='#7a68ff',TOX='#a8f05a',TOXD='#3f8a2a',PINK='#ffb8d8',LEAF='#b8f08a';
export const FXR={
 // shared states
 lifted:[['hop',{D:1,h:2.2}],['loop',{D:1,rate:26,do:[['emit',{w:'h',y:.5,r:.5,orbit:1,v:3,s:.32,s1:.05,up:1,life:.35,c:FOAM,c1:DEEP,glow:1.5}]]}]],
 venom:[['loop',{D:1,rate:5,do:[['emit',{w:'h',y:.9,r:.45,h:.8,t:5,s:.08,s1:.24,up:1.1,up0:.5,v:.1,life:.7,c:TOX,glow:1.5}]]}]],
 burning:[['loop',{D:1,rate:12,do:[['emit',{w:'h',y:.4,r:.4,h:1,t:6,s:.42,s1:.06,up:2.2,v:.2,life:.4,c:GOLD,c1:EMBER,glow:1.8}]]}]],
 hunted:[['ring',{k:'unit',r:1.25,c:'#ffe08a',D:1,F:1}],['emit',{w:'h',y:1.9,n:8,t:3,s:.3,s1:0,v:1.6,life:.5,c:'#ffe08a',glow:2}]],
 gazed:[['ring',{k:'root',r:1.5,c:TOX,D:1,F:1}],['emit',{w:'h',y:.4,n:14,r:.6,t:3,s:.26,s1:0,up:1.5,v:.4,life:.7,c:'#e0ffb0',glow:2}]],
 rooted:[['ring',{k:'root',r:1.6,c:LEAF,D:1,F:1}],['stand',{p:'cane',n:5,r:.95,size:.62,D:1,lean:.32}]],
 asleep:[['ring',{k:'garden',r:1.3,c:PINK,D:1,F:1}],['loop',{D:1,rate:7,do:[['emit',{w:'h',y:2,r:.4,t:7,s:.2,s1:.08,up:.8,v:.3,life:.9,c:PINK,add:.4,spin:3,glow:1.4}]]}]],
 chimed:[['emit',{w:'h',y:.4,n:12,r:.6,s:.24,s1:0,up:2.6,up0:1,v:.3,life:.7,c:'#ffe0f0',glow:2.1}],['shock',{w:'h',r:1.6,c:PINK,dur:.35}]],
 repair:[['emit',{w:'h',y:1,n:4,r:.7,t:1,st:1,s:.13,v:3,up:3,grav:7,life:.35,c:'#ffe0a0',c1:'#e08a3a',glow:2.2}]],
 // ---- otter
 otter_s1_hit:[['shock',{R:1.2,c:FOAM,dur:.4}],['emit',{y:.6,n:22,t:0,s:.34,s1:.08,v:6,v0:2,up:5,grav:14,life:.55,c:'#a8f4ff',c1:DEEP,glow:1.7}],['emit',{y:.5,n:6,t:2,s:.6,s1:1.6,v:2,up:1.4,life:.6,c:FOAM,a:.4,add:.4}],['shake',{k:.12}]],
 otter_s3:[['hop',{D:1,h:.7}],['loop',{D:1,rate:50,do:[['emit',{w:'h',y:.3,r:.4,t:0,s:.5,s1:.1,v:1.4,up:3.4,grav:11,life:.5,c:WATER,c1:DEEP,glow:1.6}],['emit',{w:'h',y:.3,t:2,s:.5,s1:1.3,v:.8,up:.8,life:.45,c:FOAM,a:.4,add:.4}]]}]],
 otter_s2:[['shock',{fw:1,r:2.8,c:WATER,dur:.4}],['slash',{n:3,fw:.6,y:1,r:2,r0:1,ang:4.6,dya:2.1,delay:.05,c:FOAM,c2:DEEP,dur:.34,F:1}],['shake',{k:.18}]],
 // ---- goat
 goat_s1:[['slash',{n:2,y:.9,R:1,ang:5.6,dya:3.1,delay:.06,c:'#fff0c8',c2:'#e08a3a',dur:.32,F:1}],['crack',{R:.95,c:'#ffb45a',dur:1.4}],['dust',{n:12,R:.7,v:4}],['sparks',{n:14,c:GOLD,c1:EMBER,v:8}],['shake',{k:.2}]],
 goat_s3:[['loop',{D:1,rate:50,do:[['dust',{w:'h',n:1,r:.4,c:'#c0a888',v:1.5}],['emit',{w:'h',y:.9,n:2,r:.5,h:.6,t:1,st:1,s:.18,dirf:3.14,spread:.3,v:7,life:.24,c:'#ffd890',glow:2}]]}]],
 goat_s3_hit:[['shock',{r:2,c:'#ffe0a0',dur:.3}],['sparks',{n:14,c:GOLD,c1:EMBER,v:9,y:1}],['emit',{y:1,s:1.8,s1:.4,life:.12,v:0,c:'#ffe0a0',glow:2}],['shake',{k:.24}]],
 goat_s2:[['pillar',{r:1.2,h:4,c:'#ffb45a',dur:.8,F:1}],['ring',{k:'circle',r:1.8,c:'#ffb45a',D:1,F:1}],['stand',{p:'plate',n:4,r:1.15,size:1,D:1,y:.9,F:1,turn:1.6}],['loop',{D:1,rate:5,do:[['emit',{w:'h',y:1,r:.8,t:1,st:1,s:.12,v:2,up:3,grav:7,life:.35,c:GOLD,glow:2}]]}]],
 goat_s2_hit:[['shock',{R:1.2,c:'#ffd890',dur:.45}],['crack',{R:.9,c:'#ff9a3a',dur:1.8}],['dust',{n:14,R:.6,v:4.5,s:1.1}],['flash',{c:'#ffb45a',i:45}],['shake',{k:.28}]],
 // ---- mole
 mole_s1_hit:[['sparks',{n:10,c:'#ffd090',c1:'#d06a2a',v:7,y:.9}],['dust',{n:5,r:.4}],['hop',{dur:.45,h:1}]],
 mole_s3:[['dust',{n:12,r:.7,v:4,s:1.1}],['crack',{r:1.5,c:'#ffb070',dur:1.2}],['hop',{D:1,h:-2.6}],['loop',{D:1,rate:34,do:[['dust',{w:'h',n:1,r:.5,v:1.4,s:.8}],['emit',{w:'h',y:.1,n:2,r:.5,t:0,s:.2,s1:.14,v:2,up:5,up0:2,grav:16,life:.5,c:'#6a5038',add:0}]]}],['shock',{w:'q',r:1.8,c:'#ffb070',D:1}]],
 mole_s3_hit:[['crack',{R:1.1,c:'#ffa050',dur:2}],['shock',{R:1.3,c:'#ffd8a0',dur:.4}],['dust',{n:16,R:.6,v:4.5,s:1.2}],['stand',{p:'rock',n:6,R:.8,size:.6,dur:.5,lean:.45,sink:.35}],['shake',{k:.3}]],
 mole_s2:[['crack',{R:1.1,c:'#ff9a4a',dur:2.6}],['shock',{R:1.25,c:'#ffd8a0',dur:.5}],['stand',{p:'rock',n:12,R:.86,size:.85,dur:.9,lean:.4,sink:.4}],['dust',{n:20,R:.8,v:4.5,s:1.3}],['emit',{y:.3,n:22,R:.6,t:0,s:.22,s1:.16,v:4,up:9,up0:3,grav:18,life:.9,c:'#5a4634',add:0,drag:.3}],['flash',{c:'#ff9a4a',i:55}],['shake',{k:.45}]],
 // ---- monkey
 monkey_p:[['emit',{w:'h',y:1,n:12,t:1,st:1,s:.16,v:7,v0:2,up:3,life:.3,c:'#ffe08a',c1:'#ff8a20',glow:2.4}]],
 monkey_s1:[['dust',{n:8,r:.5,v:3}],['loop',{D:1,rate:55,do:[['emit',{w:'h',y:.3,r:.3,t:6,s:.6,s1:.1,v:.5,up:1.4,life:.4,c:GOLD,c1:EMBER,glow:2}],['emit',{w:'h',y:.4,t:2,s:.4,s1:1.2,v:.6,up:.6,life:.6,c:'#8a7f78',a:.5,add:0}]]}],['slash',{y:.8,r:2,ang:4.8,c:'#fff0b0',c2:'#ff8a20',dur:.3,F:1}]],
 monkey_s2:[['pillar',{r:1.1,h:3.4,c:'#ffb03a',dur:.7,F:1}],['ring',{k:'spiral',R:1,c:'#ffb03a',D:1,F:1,a:.5}],['loop',{D:1,rate:9,do:[['slash',{w:'h',y:.7,R:.98,ang:3,rya:1,c:'#fff0b8',c2:'#ff7a10',dur:.26,rtilt:.35,F:1}],['dust',{w:'h',n:1,R:.7,v:2.5}]]}]],
 monkey_s2_hit:[['shock',{R:1.2,c:'#ffe08a',dur:.45}],['crack',{R:.85,c:'#ff8a20',dur:1.8}],['emit',{y:.6,n:16,r:.6,t:6,s:1,s1:.15,v:6,v0:2,up:3,life:.45,c:GOLD,c1:EMBER,glow:2.2}],['sparks',{n:14,c:'#ffe0a0',c1:EMBER,v:10}],['flash',{c:'#ff9a30',i:60}],['shake',{k:.34}]],
 // ---- lion
 lion_s1:[['lane',{c:'#ffc040',R:1,dur:.5}],['slash',{n:2,fw:1.2,dfw:1.6,y:1.2,r:2.4,ang:3.2,roll:1.2,droll:-2.4,delay:.05,c:'#fffbe0',c2:'#ff9a10',dur:.3}],['emit',{fw:2.4,y:.6,n:20,r:1.4,t:6,s:.8,s1:.1,v:2,up:2.6,life:.5,c:'#ffe090',c1:'#ff5a08',glow:2}],['flash',{c:'#ffb030',i:50}],['shake',{k:.2}]],
 lion_s3:[['hop',{D:1,h:2.6}],['dust',{n:8,r:.6}],['ring',{k:'fill',w:'q',r:2.4,c:'#5ce8dc',cf:'#ff4a2a',D:1,a:.7}],['loop',{D:1,rate:45,do:[['emit',{w:'h',y:.8,r:.4,t:6,s:.7,s1:.1,v:.4,up:1,life:.4,c:'#ffe090',c1:'#ff7a10',glow:2}]]}]],
 lion_s3_hit:[['shock',{R:1.3,c:'#fff0b0',dur:.45}],['crack',{R:1,c:'#ffb020',dur:2}],['pillar',{r:1.3,h:5,c:'#ffd060',dur:.5}],['dust',{n:14,R:.6,v:4.5,s:1.1}],['sparks',{n:16,c:'#ffe890',c1:'#ff8a10',v:10}],['flash',{c:'#ffc040',i:60}],['shake',{k:.36}]],
 lion_s2:[['pillar',{r:1.4,h:6,c:'#ffd060',dur:1,F:1}],['ring',{k:'circle',R:1,c:'#ffc040',cf:'#ff6a2a',D:1,F:1}],['shock',{R:1.1,c:'#fff0b0',dur:.5}],['loop',{D:1,rate:2,do:[['shock',{w:'h',R:1,c:'#ffc040',dur:.5}]]}],['loop',{D:1,rate:26,do:[['emit',{w:'h',e:'b',R:.92,y:.1,t:6,s:.7,s1:.1,v:.2,up:2.6,up0:1,life:.55,c:'#ffe090',c1:'#ff5a08',glow:1.9}],['emit',{w:'h',R:.8,y:.2,s:.24,s1:0,up:2.4,v:.2,life:.7,c:'#ffe890',glow:2}]]}],['shake',{k:.2}]],
 // ---- bear
 bear_s1:[['shock',{fw:1.4,R:.8,c:'#e8f4ff',dur:.34}],['slash',{n:2,y:1.1,R:.9,ang:1.7,ya:.7,dya:-1.4,d:1,dd:1,c:'#ffffff',c2:'#7fb0e0',dur:.24,F:1}],['emit',{fw:1.4,y:1,n:16,t:3,s:.4,s1:.05,dirf:0,spread:1,v:8,up:2.5,life:.4,c:'#ffffff',c1:'#8fc0f0',glow:2}],['shake',{k:.24}]],
 bear_s3:[['loop',{D:1,rate:45,do:[['dust',{w:'h',n:1,r:.5,c:'#d8e4f0',v:1.5}],['emit',{w:'h',y:.8,r:.5,t:3,s:.26,s1:0,v:.8,up:1,life:.5,c:'#ffffff',glow:1.8}]]}]],
 bear_s3_hit:[['ring',{k:'circle',r:1.5,c:'#a9c4e0',D:1,F:1}],['shock',{r:2.2,c:'#e8f4ff',dur:.3}],['emit',{w:'h',y:.8,n:16,r:1.4,suck:3,t:1,st:1,s:.18,life:.3,c:'#ffffff',glow:2}],['shake',{k:.22}]],
 bear_s2:[['crack',{R:1.05,c:'#9fd0ff',dur:2}],['shock',{R:1.2,c:'#f0f8ff',dur:.4}],['stand',{p:'snow',n:5,R:.7,size:.8,dur:.7,lean:.35,sink:.35}],['emit',{y:.4,n:18,R:.5,t:2,s:.8,s1:2.2,v:3,up:2.4,life:.8,c:'#eef6ff',a:.55,add:.25}],['emit',{y:.5,n:14,t:3,s:.36,s1:.05,v:7,up:5,grav:9,life:.6,c:'#ffffff',c1:'#8fc8ff',glow:1.9}],['shake',{k:.3}]],
 // ---- croc
 croc_p:[['bite',{r:1,c:'#fff4e0',c2:'#d02a2a',dur:.24}],['emit',{y:.9,n:10,t:0,s:.2,s1:.06,v:4,up:2,grav:9,life:.4,c:'#ff4a3a',glow:1.4}]],
 croc_s1:[['slash',{y:.5,R:1.05,ang:6,c:'#f0ffc0',c2:'#6a9a2a',dur:.36,F:1}],['slash',{y:.8,R:.8,ang:5,ya:2.5,c:'#d8e8a0',c2:'#5a7a2a',dur:.32,delay:.05,F:1}],['dust',{n:14,R:.8,c:'#8a7a58',v:3.5}],['shake',{k:.16}]],
 croc_s3:[['loop',{D:1,rate:50,do:[['emit',{w:'h',y:.15,n:2,r:.5,t:0,s:.3,s1:.12,v:2,up:3.6,grav:12,life:.45,c:'#7a6a42',add:0}],['dust',{w:'h',n:1,r:.4,c:'#8a7a58',v:1.5}]]}]],
 croc_s3_hit:[['ring',{k:'root',r:1.7,c:'#9fc65a',D:1,F:1}],['bite',{r:1.2,c:'#fff4e0',c2:'#9fc65a',dur:.26}],['emit',{y:.3,n:14,t:0,s:.3,s1:.1,v:4,up:4,grav:12,life:.5,c:'#7a6a42',add:0}],['shake',{k:.2}]],
 croc_s2:[['ring',{k:'spiral',r:2,c:'#d05a3a',D:1,F:1}],['emit',{w:'h',y:1,n:18,r:2,suck:3,t:1,st:1,s:.18,life:.32,c:'#ffb090',glow:2}]],
 croc_s2_hit:[['bite',{r:2.3,c:'#fffbe8',c2:'#c0301a',dur:.4}],['bite',{r:1.7,c:'#ffd0a0',c2:'#8a1a1a',dur:.36,wait:.07}],['shock',{r:2.6,c:'#ffb090',dur:.35}],['emit',{y:.9,n:18,t:0,s:.3,s1:.08,v:7,v0:2,up:4,grav:11,life:.5,c:'#ff4a3a',c1:'#7a1010',glow:1.5}],['flash',{c:'#ff6a4a',i:50}],['shake',{k:.38}]],
 // ---- rooster
 rooster_p:[['slash',{y:1,r:1.5,ang:2.6,rya:1,c:'#fff0d0',c2:'#ff5a3a',dur:.2}],['emit',{y:1,n:6,t:4,s:.24,v:3.4,up:2,grav:3,life:.7,c:'#ff8a5a',c1:'#c02a20',add:0,spin:6}]],
 rooster_s1:[['hop',{D:1,h:.6}],['loop',{D:1,rate:16,do:[['slash',{w:'h',y:.8,r:1.8,ang:3.4,rya:1,c:'#fff4d8',c2:'#ff5a2a',dur:.22,F:1}]]}],['loop',{D:1,rate:40,do:[['emit',{w:'h',y:.7,r:.4,t:4,s:.24,v:1.6,up:1,grav:2,life:.7,c:'#ffb05a',c1:'#d03a20',add:0,spin:6}]]}]],
 rooster_s3:[['shock',{R:1.1,c:'#ffe0a0',dur:.45}],['shock',{R:.8,c:'#ff9a5a',dur:.5,wait:.1}],['shock',{R:.5,c:'#fff4d8',dur:.5,wait:.2}],['pillar',{r:1.2,h:5,c:'#ffb060',dur:.8,F:1}],['emit',{w:'h',y:1.7,n:18,t:1,st:1,s:.2,v:10,v0:4,up:2,life:.35,c:'#ffe0a0',glow:2.2}],['shake',{k:.18}]],
 rooster_s2:[['slash',{n:2,y:1,R:.95,ang:2.4,rya:.35,droll:.6,delay:.02,c:'#fff4d8',c2:'#ff4a2a',dur:.18,F:1}],['emit',{fw:1.2,y:.9,n:5,r:.6,t:4,s:.26,dirf:0,spread:.7,v:6,up:1.5,grav:3,life:.7,c:'#ff9a5a',c1:'#c02a20',add:0,spin:7}]],
 rooster_s2_end:[['slash',{n:3,y:.9,R:1.15,ang:3,rya:.3,roll:-.6,droll:.6,c:'#ffffff',c2:'#ff3a1a',dur:.32,F:1}],['shock',{fw:1.4,R:.9,c:'#ffd0a0',dur:.35}],['emit',{fw:1.4,y:1,n:22,r:.8,t:4,s:.32,v:7,up:4,grav:4,life:1,c:'#ffb05a',c1:'#c02a20',add:0,spin:7}],['flash',{c:'#ff8a4a',i:50}],['shake',{k:.3}]],
 // ---- sheep
 sheep_arc:[['bolt',{w:'pts',c:VOLT}],['shake',{k:.05}]],
 sheep_s1:[['bolt',{w:'pts',c:'#d8e0ff'}],['bolt',{w:'pts',c:VIOLET,wait:.05}],['shake',{k:.12}]],
 sheep_s3:[['shock',{R:1.1,c:'#e8ecff',dur:.4}],['emit',{w:'h',y:.8,n:18,r:.7,t:2,s:.7,s1:1.8,v:3.4,up:1.2,life:.7,c:'#f0f2ff',a:.6,add:.2}],['emit',{w:'h',y:.8,n:16,t:1,st:1,s:.16,v:9,v0:3,up:2,life:.3,c:VOLT,c1:VIOLET,glow:2.4}],['shake',{k:.12}]],
 sheep_bolt:[['bolt',{w:'sky',c:'#e8ecff'}],['shock',{r:1.5,c:VOLT,dur:.3}],['sparks',{n:8,c:'#ffffff',c1:VIOLET,v:7,y:.3}],['flash',{c:VOLT,i:30,d:.16}],['shake',{k:.06}]],
 sheep_s2_end:[['bolt',{w:'sky',c:'#ffffff',s:1.7}],['bolt',{w:'sky',c:VIOLET,s:1.4,wait:.05}],['shock',{R:1.15,c:'#e8ecff',dur:.5}],['crack',{R:.9,c:VIOLET,dur:2}],['sparks',{n:22,c:'#ffffff',c1:VIOLET,v:11}],['flash',{c:'#c8d0ff',i:90}],['shake',{k:.42}]],
 // ---- snake
 snake_s1_hit:[['shock',{R:1.1,c:TOX,dur:.35}],['emit',{y:.5,n:18,t:0,s:.32,s1:.08,v:5,up:4,grav:12,life:.5,c:TOX,c1:TOXD,glow:1.5}]],
 snake_s3:[['emit',{fw:.8,y:1.2,n:30,h:.3,r:.4,t:1,st:1,s:.2,dirf:0,spread:.75,v:15,v0:6,up:.4,life:.32,c:'#e8ffb0',c1:TOX,glow:2.1}],['slash',{n:3,y:1,R:.5,Rn:.25,r0k:.9,ang:1.4,delay:.06,c:'#f0ffc8',c2:TOX,dur:.34}],['emit',{w:'h',y:1.5,s:1.3,s1:.2,life:.2,v:0,c:'#f0ffb0',glow:2.4}]],
 // ---- hawk
 hawk_s3:[['dust',{n:10,r:.8,v:3.5}],['shock',{r:2,c:'#fff0c0',dur:.35}],['loop',{D:1,rate:14,do:[['emit',{w:'h',y:.7,r:.7,t:4,s:.24,v:.8,up:-.5,life:.9,c:'#ffe8b0',c1:'#a87a3a',add:0,spin:5}],['emit',{w:'h',y:.4,r:.9,t:5,s:.4,s1:1.4,v:.2,life:.4,c:'#fff4d8',a:.4}]]}]],
 hawk_s2:[['lane',{c:'#ffe08a',cf:'#ff5a2a',R:1,D:1,a:.5}],['loop',{D:1,rate:40,do:[['emit',{w:'h',fw:.9,y:1.2,r:1,suck:4.4,t:1,st:1,s:.15,life:.22,c:'#fff0c0',glow:2.3}],['emit',{w:'h',fw:.9,y:1.2,s:.8,s1:.1,life:.07,v:0,c:'#ffe08a',glow:1.6}]]}]],
 hawk_s2_go:[['emit',{fw:1,y:1.2,n:20,t:1,st:1,s:.22,dirf:0,spread:.4,v:18,v0:6,up:1,life:.28,c:'#fff8d8',c1:'#ffb03a',glow:2.6}],['slash',{n:2,fw:.8,y:1.2,r:1.6,ang:4,roll:1.57,droll:-3.14,c:'#ffffff',c2:'#ffc04a',dur:.24}],['flash',{c:'#ffe08a',i:55,d:.25}],['shake',{k:.2}]],
 hawk_s2_hit:[['emit',{y:1.1,s:2,s1:.3,life:.14,v:0,c:'#fff0c0',glow:2.2}],['sparks',{n:16,c:'#fff8d8',c1:'#ffb03a',v:11,y:1.1}],['emit',{y:1,n:8,t:4,s:.26,v:4,up:2,grav:3,life:.8,c:'#ffe8b0',c1:'#a87a3a',add:0,spin:6}]],
 // ---- raccoon
 raccoon_p:[['emit',{w:'h',y:1.4,n:10,t:3,s:.3,s1:.05,v:3,up:4,grav:9,life:.6,c:'#ffe08a',glow:2}]],
 raccoon_s1_hit:[['sparks',{n:9,c:'#d8fff0',c1:'#3fb89a',v:7,y:1}],['emit',{y:1,s:.9,s1:.3,life:.1,v:0,c:'#c0ffe8',glow:1.8}]],
 raccoon_s3:[['hop',{D:1,h:.9}],['loop',{D:1,rate:40,do:[['dust',{w:'h',n:1,r:.3,v:1.4}]]}]],
 raccoon_s2:[['drop',{p:'junk',h:9,dur:.2,size:1.1,early:1}],['shock',{R:1.1,c:'#c0ffe8',dur:.3}],['dust',{n:4,r:.4}],['sparks',{n:7,c:'#e0fff4',c1:'#4ab89a',v:7,y:.3}],['shake',{k:.08}]],
 // ---- panda
 panda_s1:[['hop',{D:1,h:2.4}],['vault',{D:1}],['dust',{n:4,r:.4}],['loop',{D:1,rate:26,do:[['emit',{w:'h',y:.7,r:.4,t:4,s:.24,v:.7,up:.5,grav:2,life:.7,c:LEAF,c1:'#4a8a2a',add:0,spin:5}]]}]],
 panda_s1_hit:[['shock',{r:1.5,c:'#e0ffb0',dur:.35}],['dust',{n:6,r:.5}],['emit',{y:.4,n:9,r:.4,t:4,s:.26,v:2,up:4,grav:5,life:.8,c:LEAF,c1:'#4a8a2a',add:0,spin:5}]],
 panda_eat:[['pillar',{r:.9,h:2.8,c:'#a8f08a',dur:.7,F:1}],['ring',{k:'garden',r:1.4,c:'#c8ffa0',dur:.8,F:1}],['emit',{w:'h',y:.8,n:12,r:.5,t:4,s:.22,up:2.6,up0:1,v:.5,life:.8,c:LEAF,c1:'#c2a060',add:.2,spin:4}]],
 panda_cane:[['stand',{p:'cane',n:1,R:0,size:1.4,D:1,sink:.12}],['dust',{n:1,r:.3,s:.7}],['emit',{y:.4,n:3,r:.4,t:4,s:.26,v:1.4,up:4,grav:5,life:.8,c:LEAF,c1:'#4a8a2a',add:0,spin:5}]],
 panda_s2_hit:[['shock',{R:.9,c:'#d8ff9a',dur:.38}],['emit',{y:1.1,n:6,r:.4,t:4,s:.3,v:6,v0:2,up:4,grav:6,life:.8,c:LEAF,c1:'#4a8a2a',add:0,spin:7}],['sparks',{n:4,c:'#e8ffb0',c1:LEAF,v:7,y:.9}]],
 panda_burst:[['flash',{c:'#c8ff8a',i:26}],['shake',{k:.24}]],
 panda_s3:[['pillar',{r:1,h:3.4,c:'#a8f08a',dur:.8,F:1}],['ring',{k:'garden',r:1.6,c:'#c8ffa0',dur:1,F:1}],['emit',{w:'h',y:1.2,n:12,r:.5,t:2,s:.3,s1:1,v:.4,up:1.6,life:.9,c:'#f0ffe0',a:.45,add:.3}],['emit',{w:'h',y:.4,n:14,r:.6,t:4,s:.24,up:2.8,up0:1,v:.5,life:.9,c:LEAF,add:.2,spin:4}]],
 // ---- mouse
 mouse_s3:[['ring',{k:'garden',r:1.5,c:PINK,D:1,F:1}],['shock',{w:'h',r:1.8,c:'#ffe0f0',dur:.35}],['loop',{D:1,rate:11,do:[['emit',{w:'h',y:.3,r:1.05,h:1.3,orbit:1,t:7,v:2.4,s:.24,s1:.1,up:.4,life:.7,c:PINK,add:.35,spin:4,glow:1.4}]]}]],
 mouse_s2:[['ring',{k:'fill',R:1,c:PINK,cf:'#ff4a6a',D:1,F:1,a:.7}],['emit',{w:'h',y:1,n:20,r:3,suck:2.6,t:7,s:.28,s1:.05,life:.4,c:PINK,glow:1.6}]],
 mouse_s2_hit:[['shock',{R:1.15,c:'#ff9cc8',dur:.55}],['shock',{R:.8,c:'#e88ac0',dur:.55,wait:.14}],['ring',{k:'garden',R:1,c:PINK,dur:1}],['pillar',{r:1.3,h:6,c:'#c86aa0',dur:.8}],['emit',{y:.6,n:30,R:.5,t:7,s:.32,s1:.1,v:5,v0:2,up:4,grav:2,life:1.1,c:'#ffd0e4',c1:'#ff8ab8',add:.4,spin:4}],['flash',{c:'#ffc0dc',i:60}],['shake',{k:.24}]]};
/** Areas that stay on the ground; the event is the area itself (x z r d). */
export const FXZ={
 otter_s3:[['ring',{k:'spiral',R:1,c:'#4fb8e0',cf:'#ff9a7a',D:1,a:.42}],['loop',{D:1,rate:9,do:[['emit',{w:'a',y:.1,t:0,s:.3,s1:.06,v:.5,up:2.6,grav:7,life:.6,c:FOAM,c1:DEEP,glow:1.5}],['emit',{w:'a',y:.15,t:2,s:.4,s1:1.1,v:.6,up:.4,life:.6,c:FOAM,a:.3,add:.4}]]}]],
 mole_s2:[['ring',{k:'garden',R:1,c:'#d8904a',cf:'#ff6a3a',D:1}],['loop',{D:1,rate:14,do:[['dust',{w:'a',n:1,r:.3,v:1.4}],['emit',{w:'a',y:.1,t:0,s:.18,s1:.12,v:1,up:4.4,grav:13,life:.5,c:'#6a5038',add:0}]]}]],
 monkey_s3:[['ring',{k:'range',R:1,c:'#ffd890',cf:'#ff8a6a',D:1,a:.9}],['loop',{D:1,rate:38,do:[['emit',{w:'a',y:.3,h:.9,t:2,s:1.3,s1:2.8,v:.6,up:.5,life:1.2,c:'#e0d6c6',c1:'#a89a88',a:.85,add:.05,spin:.6}]]}]],
 sheep_s2:[['ring',{k:'circle',R:1,c:VIOLET,cf:'#ff6a8a',D:1}],['loop',{D:1,rate:20,do:[['emit',{w:'a',y:4.4,h:.7,t:2,s:1.5,s1:2.6,v:.7,life:.9,c:'#5a587a',c1:'#3a3858',a:.45,add:0,spin:.5}],['emit',{w:'a',y:5,t:1,st:1,s:.09,v:0,up:-17,up0:-14,life:.3,c:'#c8d4ff',drag:.01,glow:1.4}]]}],['loop',{D:1,rate:5,do:[['emit',{w:'a',y:4.2,n:3,t:1,st:1,s:.16,v:6,life:.14,c:'#ffffff',c1:VIOLET,glow:2.6}]]}]],
 snake_s1:[['ring',{k:'garden',R:1,c:TOX,cf:'#d8c03a',D:1}],['loop',{D:1,rate:9,do:[['emit',{w:'a',y:.05,t:5,s:.08,s1:.34,v:.1,up:.9,life:.7,c:TOX,glow:1.5}],['emit',{w:'a',y:.2,t:2,s:.5,s1:1.3,v:.3,up:.5,life:.9,c:'#7ab84a',a:.28,add:.1}]]}]],
 snake_s2:[['ring',{k:'garden',R:1,c:TOX,cf:'#d8c03a',D:1}],['ring',{k:'spiral',R:.9,c:TOXD,D:1,a:.7}],['loop',{D:1,rate:24,do:[['emit',{w:'a',y:.05,t:5,s:.1,s1:.5,v:.1,up:1.1,life:.8,c:TOX,glow:1.5}],['emit',{w:'a',y:.3,t:2,s:.8,s1:2,v:.4,up:.6,life:1.1,c:'#6aa83a',a:.32,add:.05}]]}],['loop',{D:1,rate:3,do:[['emit',{w:'a',y:.2,n:6,t:0,s:.24,s1:.06,v:2,up:5,grav:12,life:.6,c:TOX,c1:TOXD,glow:1.5}]]}]],
 raccoon_s3:[['ring',{k:'range',R:1,c:'#8ad8c4',cf:'#ff9a6a',D:1,a:.9}],['stand',{p:'junk',n:9,R:.72,size:.8,D:1,y:.14,jit:1,sink:.25}]],
 panda_shoot:[['ring',{k:'garden',R:1,c:LEAF,cf:'#e0b05a',D:1,a:.8}],['stand',{p:'sprout',n:1,R:0,size:.95,D:1,sink:.2}],['loop',{D:1,rate:3,do:[['emit',{w:'a',y:.3,s:.2,s1:0,v:.2,up:1.4,life:.9,c:'#d8ffb0',glow:2}]]}]]};
/** Projectiles: `m` the thing itself as "shape|colour|glow|size|length" (glow 0 = lit like the world), `turn` radians a second (x y z), `step` seconds between two puffs, `do` the puffs, `end` colour of the impact. */
export const FXP={
 otter_s1:{m:'orb|#bff4ff|1.8|.3',step:.016,do:[['emit',{r:.18,s:.62,s1:.1,v:.4,life:.3,c:WATER,c1:DEEP,glow:1.6}],['emit',{t:2,s:.3,s1:.8,v:.5,life:.35,c:FOAM,a:.4,add:.4}]]},
 otter_s2:{m:'funnel|#8fdcf4|.9|1.15|2.2',turn:[0,11,0],step:.024,do:[['emit',{y:-.9,h:2.6,n:4,r:1.2,orbit:1,v:8,t:1,st:1,s:.22,life:.26,c:FOAM,c1:DEEP,glow:1.8}],['emit',{y:-.9,h:.4,n:2,r:.9,t:0,s:.5,s1:.1,v:2,up:5,grav:12,life:.5,c:WATER,c1:DEEP,glow:1.6}],['emit',{y:-.6,h:2.4,r:.9,orbit:1,v:5,t:2,s:.6,s1:1.4,life:.4,c:FOAM,a:.4,add:.35}]]},
 mole_s1:{m:'drill|#d8b48a|0|.46|1.6',turn:[0,0,26],step:.018,do:[['emit',{t:1,st:1,s:.14,v:4,up:2,grav:6,life:.26,c:'#ffe0a0',c1:EMBER,glow:2.3}],['emit',{t:2,s:.3,s1:.9,v:.5,life:.5,c:'#8a7a68',a:.4,add:0}]]},
 monkey_s3:{m:'can|#4a4038|0|.18|.34',turn:[9,0,0],step:.03,do:[['emit',{t:2,s:.3,s1:.9,v:.3,up:.4,life:.6,c:'#cfc4b4',a:.5,add:.05}]]},
 snake_s1:{m:'orb|#c8ff7a|1.6|.26',step:.018,do:[['emit',{r:.14,s:.5,s1:.06,v:.3,life:.3,c:TOX,c1:TOXD,glow:1.5}],['emit',{t:0,s:.14,v:1,up:.5,grav:9,life:.4,c:TOX,glow:1.4}]],end:TOX},
 hawk_s1:{m:'dart|#fff0b0|2.6|.08|1.3',step:.016,do:[['emit',{s:.36,s1:.03,v:0,life:.24,c:'#ffd86a',glow:1.8}]],end:'#ffe08a'},
 hawk_s2:{m:'dart|#fffbe8|3|.2|3',step:.014,do:[['emit',{s:1,s1:.1,v:0,life:.3,c:'#fff0c0',c1:'#ffb03a',glow:1.9}],['emit',{t:1,st:1,r:.4,s:.18,v:3,life:.3,c:'#ffe08a',glow:2.2}],['emit',{t:4,s:.24,v:2,up:1,grav:2,life:.7,c:'#ffe8b0',c1:'#a87a3a',add:0,spin:6}]]},
 raccoon_s1:{m:'orb|#b8fff0|2.2|.2',step:.018,do:[['emit',{s:.42,s1:.04,v:.1,life:.24,c:'#8ad8c4',glow:1.7}]],end:'#c0ffe8'},
 mouse_s1:{m:'none',step:.05,do:[['emit',{y:.1,t:5,n:1,s:.5,s1:3,v:0,life:.5,c:PINK,a:.8,glow:1.5}],['emit',{y:-.4,h:1.4,n:3,r:.9,t:7,s:.26,s1:.08,v:1.4,up:.6,life:.7,c:'#ffd0e4',add:.35,spin:4,glow:1.3}],['emit',{y:-.2,h:1,n:2,r:.8,t:3,s:.26,s1:0,v:.6,life:.5,c:'#ffffff',glow:2}]]},
 a_otter:{m:'orb|#c8f6ff|2.2|.17',step:.018,do:[['emit',{s:.4,s1:.04,v:.1,life:.25,c:WATER,glow:1.5}]],end:WATER},
 a_mole:{m:'drill|#e0c0a0|0|.16|.6',turn:[0,0,30],step:.02,do:[['emit',{s:.3,s1:.04,v:0,life:.2,c:'#ffb870',c1:EMBER,glow:1.7}]],end:'#ffc080'},
 a_sheep:{m:'orb|#e8ecff|2.6|.15',step:.018,do:[['emit',{s:.34,s1:.04,v:.2,life:.22,c:VOLT,c1:VIOLET,glow:1.6}],['emit',{t:1,st:1,s:.1,v:3,life:.12,c:'#ffffff',glow:2.2}]],end:VOLT},
 a_snake:{m:'orb|#c8ff7a|1.9|.15',step:.018,do:[['emit',{s:.36,s1:.04,v:.1,life:.25,c:TOX,c1:TOXD,glow:1.4}]],end:TOX},
 a_hawk:{m:'dart|#fff0b0|2.4|.055|.95',step:.016,do:[['emit',{s:.26,s1:.02,v:0,life:.2,c:'#ffd86a',glow:1.5}]],end:'#ffe08a'},
 a_raccoon:{m:'can|#b8c4c8|0|.1|.2',turn:[16,0,5],step:.02,do:[['emit',{s:.24,s1:.03,v:0,life:.18,c:'#8ad8c4',glow:1.3}]],end:'#c0ffe8'},
 a_panda:{m:'dart|#d0ff9a|2|.07|.8',step:.018,do:[['emit',{s:.28,s1:.03,v:0,life:.2,c:LEAF,glow:1.4}]],end:LEAF},
 a_mouse:{m:'orb|#ffd8ea|2.3|.14',step:.02,do:[['emit',{t:7,s:.2,s1:.06,v:.3,life:.35,c:PINK,add:.4,spin:4,glow:1.4}]],end:PINK}};
/** Basic swings of the close fighters: colour, second colour, radius, angle, blades. */
export const FXA={goat:['#ffe8b8','#e08a3a',2.7,2.5,1],monkey:['#fff0b0','#ff8a20',2.1,2.6,2],lion:['#fff4c0','#ffa020',2.9,2.7,1],bear:['#ffffff','#7fb0e0',2.3,2.1,1],croc:['#f0f4d0','#8aa83a',2.8,2.6,1],rooster:['#fff0d8','#ff5a2a',2.1,2.6,2]};
/** Tints of small hits, by the `fx` mark a damage event carries. */
export const FXH={poison:TOX,fire:'#ffa040',volt:VOLT,feather:'#ff9a6a'};
/** Sounds: cast of skill one, two, the great one, then the basic attack; `hit` belongs to events that land later. */
export const FXS={otter:['water','wind','water','orb'],goat:['heavy','dash','shield','heavy'],mole:['gun','leap','slam','gun'],monkey:['dash','sling','roar','slash'],lion:['slash','leap','starhit','heavy'],bear:['punch','dash','slam','punch'],croc:['slash','dash','roar','heavy'],rooster:['dash','horn','tails','claw'],
 sheep:['bolt','wind','stars','bolt'],snake:['dew','shadow','garden','orb'],hawk:['arrow','wind','arrow','bow'],raccoon:['sling','leap','rain','sling'],panda:['leap','dew','garden','orb'],mouse:['dew','bless','bless','orb'],
 hit:{otter_s1_hit:'water',otter_s2:'water',goat_s1:'slam',goat_s3_hit:'punch',goat_s2_hit:'slam',mole_s1_hit:'hit',mole_s3_hit:'slam',mole_s2:'slam',monkey_s2_hit:'boom',lion_s1:'heavy',lion_s3_hit:'slam',bear_s1:'punch',bear_s3_hit:'punch',bear_s2:'slam',croc_s1:'slash',croc_s3_hit:'claw',croc_s2_hit:'claw',rooster_p:'claw',rooster_s2:'slash',rooster_s2_end:'heavy',sheep_arc:'bolt',sheep_s1:'bolt',sheep_bolt:'bolt',sheep_s2_end:'boom',snake_s1_hit:'pop',hawk_s2_go:'bow',hawk_s2_hit:'hit',raccoon_p:'buy',raccoon_s1_hit:'hit',raccoon_s2:'pop',panda_s1_hit:'pop',panda_eat:'dew',panda_burst:'boom',panda_s3:'dew',mouse_s2_hit:'starhit'}};
/** The same skills shown in the lobby, where nothing is hit: [seconds, what, …]. fx name {options} · zone name seconds · shoot kind speed {end, lob} · dash share seconds · leap seconds height · hop seconds height · haste by seconds.
 *  Options of fx: at 'aim' = the aimed spot, fw = metres ahead, d r len as in the event. `busy` is how long the body is taken; `roam` lets the hero walk on. */
export const FXT={
 otter_s1:{busy:.5,do:[[.24,'shoot','otter_s1',22,{end:'otter_s1_hit',r:2}]]},otter_s3:{busy:.3,do:[[0,'dash',1,.26],[0,'fx','otter_s3',{d:.26}],[.1,'zone','otter_s3',2.5,{fw:1.4}],[.18,'zone','otter_s3',2.5,{fw:2.8}],[.26,'zone','otter_s3',2.5,{fw:4.2}]]},otter_s2:{busy:.75,do:[[.38,'fx','otter_s2',{}],[.38,'shoot','otter_s2',11,{}]]},
 goat_s1:{busy:.55,do:[[.24,'fx','goat_s1',{}]]},goat_s3:{busy:.45,do:[[0,'dash',1,.3],[0,'fx','goat_s3',{d:.3}],[.3,'fx','goat_s3_hit',{fw:1}]]},goat_s2:{busy:.6,do:[[0,'fx','goat_s2',{d:4}],[.32,'fx','goat_s2_hit',{}]]},
 mole_s1:{busy:.5,do:[[.24,'shoot','mole_s1',18,{}]]},mole_s3:{busy:.75,do:[[0,'fx','mole_s3',{d:.6}],[.12,'leap',.46,0],[.6,'fx','mole_s3_hit',{}]]},mole_s2:{busy:.7,do:[[.8,'fx','mole_s2',{at:'aim'}],[.8,'zone','mole_s2',3,{at:'aim'}]]},
 monkey_s1:{busy:.32,do:[[0,'dash',1,.26],[0,'fx','monkey_s1',{d:.26}]]},monkey_s3:{busy:.3,do:[[.14,'shoot','monkey_s3',0,{lob:1,life:.35,zone:'monkey_s3',d:3}]]},monkey_s2:{busy:0,roam:1,do:[[0,'fx','monkey_s2',{d:2.4}],[0,'haste',.5,2.4],[2.4,'fx','monkey_s2_hit',{}]]},
 lion_s1:{busy:.5,do:[[.24,'fx','lion_s1',{}]]},lion_s3:{busy:.5,do:[[0,'leap',.32,2.6],[0,'fx','lion_s3',{d:.32}],[.32,'fx','lion_s3_hit',{}]]},lion_s2:{busy:.35,do:[[0,'fx','lion_s2',{d:4}]]},
 bear_s1:{busy:.55,do:[[.28,'fx','bear_s1',{}]]},bear_s3:{busy:.42,do:[[0,'dash',1,.26],[0,'fx','bear_s3',{d:.26}],[.26,'fx','bear_s3_hit',{fw:.8,d:.8}]]},bear_s2:{busy:.95,do:[[.24,'fx','bear_s2',{fw:1.4}],[.48,'fx','bear_s2',{fw:3.4}],[.72,'fx','bear_s2',{fw:5.6}]]},
 croc_s1:{busy:.5,do:[[.24,'fx','croc_s1',{}]]},croc_s3:{busy:.4,do:[[0,'dash',1,.3],[0,'fx','croc_s3',{d:.3}],[.3,'fx','croc_s3_hit',{fw:.8,d:.9}]]},croc_s2:{busy:.7,do:[[0,'fx','croc_s2',{d:.34}],[.34,'fx','croc_s2_hit',{fw:1.8}]]},
 rooster_s1:{busy:.3,do:[[0,'dash',1,.24],[0,'fx','rooster_s1',{d:.24}]]},rooster_s3:{busy:.5,do:[[.24,'fx','rooster_s3',{}]]},rooster_s2:{busy:0,roam:1,do:[[.1,'fx','rooster_s2',{}],[.3,'fx','rooster_s2',{}],[.5,'fx','rooster_s2',{}],[.7,'fx','rooster_s2',{}],[.9,'fx','rooster_s2',{}],[1.1,'fx','rooster_s2_end',{}]]},
 sheep_s1:{busy:.45,do:[[.22,'chain','sheep_s1']]},sheep_s3:{busy:.35,do:[[.12,'fx','sheep_s3',{}]]},sheep_s2:{busy:.8,do:[[.36,'zone','sheep_s2',3,{at:'aim'}],[.8,'fx','sheep_bolt',{at:'aim',jit:1}],[1.3,'fx','sheep_bolt',{at:'aim',jit:1}],[1.8,'fx','sheep_bolt',{at:'aim',jit:1}],[2.3,'fx','sheep_bolt',{at:'aim',jit:1}],[2.8,'fx','sheep_bolt',{at:'aim',jit:1}],[3.36,'fx','sheep_s2_end',{at:'aim'}]]},
 snake_s1:{busy:.5,do:[[.26,'shoot','snake_s1',19,{end:'snake_s1_hit',zone:'snake_s1',d:2.5,r:2}]]},snake_s3:{busy:.5,do:[[.26,'fx','snake_s3',{}]]},snake_s2:{busy:.8,do:[[.4,'zone','snake_s2',4,{at:'aim'}]]},
 hawk_s1:{busy:.42,do:[[.22,'shoot','hawk_s1',30,{}]]},hawk_s3:{busy:0,roam:1,do:[[0,'hop',1.4,2.4],[0,'haste',.3,1.4],[0,'fx','hawk_s3',{d:1.4}]]},hawk_s2:{busy:.95,do:[[0,'fx','hawk_s2',{d:.7}],[.7,'fx','hawk_s2_go',{}],[.7,'shoot','hawk_s2',44,{}]]},
 raccoon_s1:{busy:.42,do:[[.2,'shoot','raccoon_s1',25,{end:'raccoon_s1_hit',bounce:2}]]},raccoon_s3:{busy:.3,do:[[0,'zone','raccoon_s3',4,{fw:.6}],[0,'dash',-1,.24],[0,'fx','raccoon_s3',{d:.24}]]},raccoon_s2:{busy:.75,do:[...[0,1,2,3,4,5,6,7,8,9].map(i=>[.5+i*.18,'fx','raccoon_s2',{at:'aim',jit:1,r:1.5,i}])]},
 panda_s1:{busy:.8,do:[[.16,'leap',.52,2.2],[.16,'fx','panda_s1',{d:.52}],[.68,'fx','panda_s1_hit',{at:'aim'}],[.68,'zone','panda_shoot',5,{at:'aim',r:1.1}]]},panda_s3:{busy:.35,do:[[.16,'fx','panda_s3',{}]]},panda_s2:{busy:.5,do:[...[-4,-3,-2,-1,0,1,2,3,4].flatMap(i=>[[.22,'fx','panda_cane',{at:'aim',side:i,fw:-i*i*.12,d:2}],[2.22,'fx','panda_s2_hit',{at:'aim',side:i,fw:-i*i*.12,r:1.9}]]),[2.22,'fx','panda_burst',{at:'aim'}]]},
 mouse_s1:{busy:.5,do:[[.24,'shoot','mouse_s1',17,{}]]},mouse_s3:{busy:.35,do:[[.14,'fx','mouse_s3',{d:3}]]},mouse_s2:{busy:.8,do:[[0,'fx','mouse_s2',{d:.42}],[.42,'fx','mouse_s2_hit',{}]]}};
