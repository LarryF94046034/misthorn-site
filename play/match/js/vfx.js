import * as THREE from 'three';
import { time } from './fur.js';
import { W } from './world.js';
const V3=THREE.Vector3,C=(...a)=>new THREE.Color(...a),R=Math.random,rr=(a,b)=>a+R()*(b-a);
export const FX={};let scene,q;
// ---------- sprite atlas painted at start-up: 0 dot 1 spark 2 smoke 3 star 4 leaf 5 ring 6 flame 7 petal
function atlas(){const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');const cell=(i,f)=>{x.save();x.beginPath();x.rect(i%4*128,(i>>2)*128,128,128);x.clip();x.translate(i%4*128+64,(i>>2)*128+64);f();x.restore()};const rad=(r,s)=>{const g=x.createRadialGradient(0,0,0,0,0,r);s.forEach(([t,a])=>g.addColorStop(t,`rgba(255,255,255,${a})`));x.fillStyle=g;x.fillRect(-64,-64,128,128)};
  cell(0,()=>rad(62,[[0,1],[.18,.8],[.45,.22],[1,0]]));cell(1,()=>{x.scale(1,.16);rad(62,[[0,1],[.4,.75],[1,0]])});
  cell(2,()=>{for(let i=0;i<26;i++){x.save();const a=i*2.4,r=Math.sqrt(i/26)*30;x.translate(Math.cos(a)*r,Math.sin(a)*r);rad(28,[[0,.20],[.5,.10],[1,0]]);x.restore()}});
  cell(3,()=>{for(const [a,b] of[[1,.09],[.09,1]]){x.save();x.scale(a,b);rad(62,[[0,1],[.5,.5],[1,0]]);x.restore()}rad(26,[[0,1],[1,0]])});
  cell(4,()=>{x.fillStyle='#fff';x.beginPath();x.moveTo(0,-54);x.quadraticCurveTo(34,-10,0,54);x.quadraticCurveTo(-34,-10,0,-54);x.fill();x.strokeStyle='rgba(120,120,120,.8)';x.lineWidth=3;x.beginPath();x.moveTo(0,-46);x.lineTo(0,50);x.stroke()});
  cell(5,()=>{x.strokeStyle='#fff';x.shadowColor='#fff';x.shadowBlur=10;x.lineWidth=6;x.beginPath();x.arc(0,0,48,0,7);x.stroke()});
  cell(6,()=>{const g=x.createRadialGradient(0,18,2,0,8,56);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.5,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.moveTo(4,-60);x.bezierCurveTo(8,-22,44,-6,36,30);x.bezierCurveTo(30,58,-30,58,-36,28);x.bezierCurveTo(-40,2,-12,-14,4,-60);x.fill()});
  cell(7,()=>{x.fillStyle='#fff';x.beginPath();for(let i=0;i<5;i++){const a=i*1.2566;x.ellipse(Math.cos(a)*24,Math.sin(a)*24,24,15,a,0,7)}x.fill()});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t}
const BLEND={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor};
let P,head=0,N;
function particles(){N=q.name==='low'?700:q.name==='mid'?1400:2600;const g=new THREE.InstancedBufferGeometry();g.copy(new THREE.PlaneGeometry(1,1));P={};for(const [k,n] of[['p0',4],['v0',4],['c0',4],['c1',4],['s',4],['m',4]]){const a=new THREE.InstancedBufferAttribute(new Float32Array(N*n),n);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);P[k]=a}for(let i=0;i<N;i++)P.p0.array[i*4+3]=-99;g.instanceCount=N;
  // p0: xyz,t0  v0: vel,life  c0/c1: colour,alpha  s: size0,size1,rot,spin  m: tex,gravity,drag,add(+2=stretch)
  const m=new THREE.ShaderMaterial({...BLEND,uniforms:{uT:time,t:{value:atlas()}},vertexShader:`attribute vec4 p0,v0,c0,c1,s,m;uniform float uT;varying vec2 u;varying vec4 c;varying float ad;void main(){float a=uT-p0.w,k=a/v0.w;if(k<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
    float dr=max(m.z,.001);vec3 p=p0.xyz+v0.xyz*(1.-exp(-dr*a))/dr+vec3(0.,-.5*m.y*a*a,0.);vec3 v=v0.xyz*exp(-dr*a)-vec3(0.,m.y*a,0.);bool st=m.w>1.5;ad=st?m.w-2.:m.w;float sz=mix(s.x,s.y,1.-(1.-k)*(1.-k));
    vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vec2 q=position.xy*sz;
    if(st){vec2 d=vec2(dot(v,r),dot(v,up));float l=length(d);d=l>.001?d/l:vec2(1.,0.);q.x*=1.+min(l*.22,7.);q=d*q.x+vec2(-d.y,d.x)*q.y;}else{float w=s.z+s.w*a,cs=cos(w),sn=sin(w);q=mat2(cs,sn,-sn,cs)*q;}
    p+=r*q.x+up*q.y;c=mix(c0,c1,k);c.a*=smoothstep(0.,.06,k)*(1.-smoothstep(.55,1.,k));vec2 cell=vec2(mod(m.x,4.),floor(m.x/4.));u=vec2((cell.x+uv.x)/4.,1.-(cell.y+1.-uv.y)/2.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform sampler2D t;varying vec2 u;varying vec4 c;varying float ad;void main(){vec4 x=texture2D(t,u);float a=x.a*c.a;if(a<.004)discard;gl_FragColor=vec4(c.rgb*x.rgb*a,a*(1.-ad));}`});const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=20;scene.add(o)}
const cc=new THREE.Color();
export function emit(o){const n=Math.max(1,Math.round((o.n||1)*(q.name==='low'?.5:q.name==='mid'?.75:1)));const c0=cc.set(o.c||'#fff').clone(),c1=cc.set(o.c1||o.c||'#fff').clone(),g=o.glow||1;for(let i=0;i<n;i++){const k=head=(head+1)%N,a=k*4,an=o.dir!=null?o.dir+rr(-1,1)*(o.spread??.5):R()*6.283,sp=rr(o.v0??o.v??1,o.v??1),r=(o.r||0)*Math.sqrt(R()),ra=R()*6.283;
   P.p0.array.set([o.x+Math.cos(ra)*r,(o.y||0)+rr(0,o.h||0),o.z+Math.sin(ra)*r,time.value+rr(0,o.delay||0)],a);
   if(o.orbit)P.v0.array.set([-Math.sin(ra)*sp,rr(o.up0??0,o.up??0),Math.cos(ra)*sp,rr(.75,1.2)*(o.life||.6)],a);else if(o.suck)P.v0.array.set([-Math.cos(ra)*r*o.suck,rr(o.up0??0,o.up??0),-Math.sin(ra)*r*o.suck,rr(.75,1.2)*(o.life||.6)],a);
   else P.v0.array.set([Math.sin(an)*sp,rr(o.up0??0,o.up??0),Math.cos(an)*sp,rr(.7,1.2)*(o.life||.6)],a);const b=rr(.8,1.15)*g;
   P.c0.array.set([c0.r*b,c0.g*b,c0.b*b,o.a??1],a);P.c1.array.set([c1.r*b,c1.g*b,c1.b*b,o.a1??0],a);const s=rr(.7,1.25);P.s.array.set([(o.s||.3)*s,(o.s1??o.s??.3)*s,o.rot??R()*6.283,(o.spin||0)*rr(-1,1)],a);P.m.array.set([o.t||0,o.grav||0,o.drag??2,(o.add??1)+(o.st?2:0)],a)}
  P.dirty=true}
// ---------- terrain-hugging decals: one shader, many looks
const KIND={fill:0,shock:1,circle:2,crack:3,garden:4,rain:5,line:6,unit:7,range:8,spiral:9,root:10,arrow:11,snow:12,web:13};
const DV=`uniform vec4 xf;uniform float yaw;uniform sampler2D tH;uniform vec4 mapR;varying vec2 u;void main(){u=uv*2.-1.;float c=cos(yaw),s=sin(yaw);vec2 p=vec2(position.x*xf.z,-position.y*xf.w);p=vec2(p.x*c+p.y*s,-p.x*s+p.y*c)+xf.xy;float h=max(texture2D(tH,(p-mapR.xy)/mapR.zw).r,-.24)+.07;gl_Position=projectionMatrix*viewMatrix*vec4(p.x,h,p.y,1.);gl_Position.z-=.0006*gl_Position.w;}`;
const DF=`uniform float uT,k,t,al;uniform vec3 col;uniform sampler2D tN;varying vec2 u;uniform int kind;
 float ring(float r,float R,float w){return smoothstep(w,0.,abs(r-R));}float n(vec2 p){return texture2D(tN,p).r;}
 void main(){float r=length(u),a=atan(u.y,u.x),A=0.;vec3 c=col;float add=.75;if(kind!=6&&kind!=11&&r>1.)discard;
 if(kind==0){float f=k;A=ring(r,.965,.035)*1.1+step(r,.96)*(.12+.20*smoothstep(f-.25,f,r)*step(r,f))+ring(r,f*.96,.03)*.7;A+=step(r,.96)*.05*sin(r*40.-uT*8.);c*=1.6;}
 else if(kind==1){float R=1.-pow(1.-k,3.);A=(ring(r,R*.94,.10*(1.1-k))+.45*smoothstep(R,R*.35,r)*step(r,R)*(0.)+smoothstep(.35,0.,abs(r-R*.72))*.35*n(vec2(a*.5,r*.4)))*(1.-k);c*=1.7;}
 else if(kind==2){float w=a+uT*.5;A=ring(r,.95,.022)+ring(r,.86,.012)*.8+ring(r,.52,.014)*.8;float s=abs(fract(w*8./6.2832)-.5)*2.;A+=ring(r,.52+.30*s,.022)*.9;float g=abs(fract((a-uT*.35)*24./6.2832)-.5);A+=step(.86,r)*step(r,.95)*smoothstep(.30,.22,g)*.75;A+=.16*smoothstep(1.,0.,r);A*=smoothstep(0.,.15,k)*(1.-smoothstep(.75,1.,k));c*=2.;}
 else if(kind==3){vec2 p=u*.5;float z=n(p*1.1+.13)*.6+n(p*2.7)*.4;float cr=abs(fract(a*7./6.2832+z*2.2)-.5);float l=smoothstep(.055+.10*(1.-r),0.,cr*r)*smoothstep(1.,.35,r+z*.35);float gl=l*smoothstep(1.,.2,k*1.6);A=max(l*.85*(1.-smoothstep(.7,1.,k)),smoothstep(.9,.1,r)*.30*(1.-k));c=mix(vec3(.02,.015,.01),col*3.5,gl);add=gl;}
 else if(kind==4){float p=.5+.5*sin(uT*3.+r*7.);A=ring(r,.96,.03)*.9+smoothstep(1.,.1,r)*(.16+.10*p);float s=n(u*.35+uT*.01)*n(u*.8-uT*.012);A+=smoothstep(.28,.42,s)*.5*step(r,.95);float f=abs(cos(a*3.+sin(uT*.6)*.4));A+=ring(r,.45+.30*f,.022)*.6;A*=smoothstep(0.,.08,k)*(1.-smoothstep(.9,1.,k));c*=1.5;}
 else if(kind==5){A=ring(r,.96,.028)+smoothstep(1.,.3,r)*.16+ring(fract(r-uT*.8),.5,.06)*.14;A*=smoothstep(0.,.06,k)*(1.-smoothstep(.9,1.,k));c*=1.5;}
 else if(kind==6){float e=smoothstep(1.,.86,abs(u.x));A=(smoothstep(.72,1.,abs(u.x))*.9*step(abs(u.x),.98)+.20+.18*smoothstep(.45,.55,fract(u.y*3.-uT*1.6+abs(u.x)*.35)))*smoothstep(-1.,-.8,u.y);A*=step(abs(u.x),1.);c*=1.4;}
 else if(kind==7){A=ring(r,.86,.055)*1.1+ring(r,.70,.02)*.5+smoothstep(.86,.2,r)*.10;float g=smoothstep(.94,1.,cos(a*2.+uT*1.2));A+=ring(r,.93,.06)*g;c*=1.35;}
 else if(kind==8){float g=step(.35,fract(a*28./6.2832+uT*.15));A=ring(r,.985,.012)*g*.9+smoothstep(.75,1.,r)*.06;}
 else if(kind==9){float s=fract(a/6.2832*3.+r*1.6-uT*1.1);A=smoothstep(.55,1.,s)*smoothstep(1.,.75,r)*smoothstep(.05,.3,r)*.8+ring(r,.95,.03);c*=1.8;}
 else if(kind==10){float z=n(u*.4);float l=smoothstep(.10,.02,abs(fract(a*9./6.2832+r*.9+z)-.5)*r);A=l*smoothstep(1.,.5,r)*(1.-smoothstep(.7,1.,k));c=mix(vec3(.10,.07,.03),col*2.,.55);add=.4;}
 else if(kind==12){float z=n(u*.33+t)*.6+n(u*.9-t)*.4,e=r+z*.55-.28;A=smoothstep(.95,.45,e)*(.62+.5*smoothstep(.35,.75,z));c=mix(col*.62,col*1.12,smoothstep(.25,.7,z));add=.05;}
 else if(kind==13){float N=11.,f=fract(a*N/6.2832)-.5,z=n(vec2(floor(a*N/6.2832)*.37,.2))-.5,q=r/(1.-.15*cos(f*3.1416))+z*.05;float th=smoothstep(.026,.006,abs(abs(f)-.5)*6.2832/N*r)*step(r,.97),rg=smoothstep(.115,.03,abs(fract(q*5.2-.25)-.5))*step(.1,q)*step(q,1.);A=max(th*.95,rg*.8)+smoothstep(1.,.1,r)*.10;A*=smoothstep(0.,.02,k)*(1.-smoothstep(.95,1.,k));c*=1.5;add=.35;}
 else{float y=u.y*.5+.5;float sh=step(abs(u.x),mix(.34,.34,y))*step(y,.72)+step(.72,y)*step(abs(u.x),(1.-y)/.28);A=sh*(.25+.5*y)+.0;c*=1.5;}
 A*=al;if(A<.004)discard;gl_FragColor=vec4(c*A,min(A,1.)*(1.-add));}`;
const pool=[];let dg;
export function decal(o){let m=pool.pop();if(!m){m=new THREE.Mesh(dg,new THREE.ShaderMaterial({...BLEND,uniforms:{uT:time,k:{value:0},t:{value:0},al:{value:1},col:{value:C()},xf:{value:new THREE.Vector4()},yaw:{value:0},kind:{value:0},...FX.mapU},vertexShader:DV,fragmentShader:DF}));m.frustumCulled=false;m.renderOrder=8;scene.add(m)}
  const u=m.material.uniforms;u.xf.value.set(o.x,o.z,o.r,o.r2||o.r);u.yaw.value=o.yaw||0;u.col.value.set(o.c||'#fff');u.kind.value=KIND[o.k];u.k.value=0;u.t.value=o.seed||0;u.al.value=o.a??1;m.visible=true;const d={m,u,dur:o.dur||1,t:0,follow:o.follow,hold:o.hold,off:o.off,free(){this.dead=true}};FX.dec.push(d);return d}
// ---------- slash arcs / flame ribbons
const AG=(()=>{const g=new THREE.PlaneGeometry(1,1,28,1);return g})();
const arcM=()=>new THREE.ShaderMaterial({...BLEND,side:THREE.DoubleSide,uniforms:{uT:time,k:{value:0},col:{value:C()},col2:{value:C()},ang:{value:2.4},rad:{value:new THREE.Vector2(1,2)},dirn:{value:1},tN:FX.mapU.tN,h:{value:0}},
  vertexShader:`varying vec2 u;uniform float ang,dirn,h;uniform vec2 rad;void main(){u=uv;float a=(uv.x-.5)*ang*dirn;float r=mix(rad.x,rad.y,uv.y);vec3 p=vec3(sin(a)*r,h*(uv.x-.5)+(uv.y-.5)*.10,cos(a)*r);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec2 u;uniform float k,uT;uniform vec3 col,col2;uniform sampler2D tN;void main(){float hd=min(1.,k*2.6);float x=u.x;float a=smoothstep(hd-.85,hd,x)*step(x,hd)*(1.-smoothstep(.35,1.,k));float n=texture2D(tN,vec2(u.x*.5-uT*.4,u.y*.25)).r;float edge=pow(clamp(u.y,0.,1.),2.2);float s=edge*smoothstep(1.,.93,u.y);a*=s*(.55+.9*n)*smoothstep(0.,.12,x);vec3 c=mix(col2,col,smoothstep(.35,.95,u.y+n*.2-.1));if(a<.004)discard;gl_FragColor=vec4(c*a*2.6,a*.15);}`});
const apool=[];
export function slash(o){let m=apool.pop();if(!m){m=new THREE.Mesh(AG,arcM());m.frustumCulled=false;m.renderOrder=18;scene.add(m)}const u=m.material.uniforms;u.col.value.set(o.c||'#fff');u.col2.value.set(o.c2||o.c||'#fff');u.ang.value=o.ang||2.6;u.rad.value.set(o.r0??o.r*.45,o.r);u.dirn.value=o.d||1;u.k.value=0;u.h.value=o.h||0;m.position.set(o.x,o.y,o.z);m.rotation.set(o.tilt||0,o.yaw||0,o.roll||0,'YXZ');m.visible=true;FX.arcs.push({m,u,t:-(o.delay||0),dur:o.dur||.3,follow:o.follow});}
// ---------- glow meshes: beam/pillar, sphere shield
const pilM=()=>new THREE.ShaderMaterial({...BLEND,side:THREE.DoubleSide,uniforms:{uT:time,k:{value:0},col:{value:C()},tN:FX.mapU.tN,sp:{value:1}},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 u;uniform float k,uT,sp;uniform vec3 col;uniform sampler2D tN;void main(){float n=texture2D(tN,vec2(u.x*1.0,u.y*.35-uT*.6*sp)).r;float a=(1.-u.y)*(1.-u.y)*(.25+smoothstep(.35,.8,n))*smoothstep(0.,.12,k)*(1.-smoothstep(.5,1.,k));if(a<.004)discard;gl_FragColor=vec4(col*a*1.25,0.);}`});
const ppool=[];let pg;
export function pillar(o){let m=ppool.pop();if(!m){m=new THREE.Mesh(pg,pilM());m.frustumCulled=false;m.renderOrder=17;scene.add(m)}const u=m.material.uniforms;u.col.value.set(o.c);u.k.value=0;m.position.set(o.x,W.height(o.x,o.z)-.1,o.z);m.scale.set(o.r,o.h||4,o.r);m.visible=true;FX.pil.push({m,u,t:0,dur:o.dur||.8,follow:o.follow})}
export function shieldMesh(c='#8fe8ff'){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1,3),new THREE.ShaderMaterial({...BLEND,uniforms:{uT:time,col:{value:C(c)},a:{value:0},tN:FX.mapU.tN},vertexShader:`varying vec3 n,v,p;void main(){p=position;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}`,fragmentShader:`varying vec3 n,v,p;uniform vec3 col;uniform float a,uT;uniform sampler2D tN;void main(){float f=pow(1.-abs(dot(n,v)),2.4);float s=texture2D(tN,p.xy*.35+uT*.05).r;float b=smoothstep(.04,.0,abs(fract(p.y*1.2-uT*.5)-.5)-.0)*.25;float A=(f*1.1+b+smoothstep(.6,.8,s)*.22)*a;gl_FragColor=vec4(col*A*1.5,A*.12);}`}));m.renderOrder=16;m.visible=false;return m}
export function crystalMat(c){return new THREE.ShaderMaterial({uniforms:{uT:time,col:{value:C(c)},hit:{value:0}},vertexShader:`varying vec3 v,p;void main(){p=position;vec4 q=modelViewMatrix*vec4(position,1.);v=q.xyz;gl_Position=projectionMatrix*q;}`,fragmentShader:`varying vec3 v,p;uniform vec3 col;uniform float uT,hit;void main(){vec3 n=normalize(cross(dFdx(v),dFdy(v)));float f=1.-abs(dot(n,normalize(v)));float l=.5+.5*dot(n,normalize(vec3(-.4,.8,.3)));float in_=.5+.5*sin(p.y*4.-uT*2.+p.x*3.);vec3 c=col*(.35+.9*l*l)+col*in_*.5+mix(col,vec3(1.),.6)*pow(f,2.)*1.6;c+=vec3(1.)*pow(l,14.)*2.;gl_FragColor=vec4(mix(c,vec3(3.),hit),1.);}`})}
// ---------- pooled point lights
export function flash(x,y,z,c,i=30,d=.35,dist=9){const L=FX.lights;if(!L.length)return;const l=L.reduce((a,b)=>a.userData.i<b.userData.i?a:b);l.position.set(x,y,z);l.color.set(c);l.distance=dist;l.userData={i,t:0,d,i0:i}}
// Draw one of every pooled effect behind the loading screen: a shader compiled in the middle of a fight costs a visible stutter.
export function warmFX(){const o={x:0,y:-9,z:0,r:1,dur:.01,c:'#fff'};slash(o);pillar(o);decal({...o,k:'shock'});const m=shieldMesh();m.frustumCulled=false;m.visible=true;scene.add(m);return()=>{m.visible=false;m.frustumCulled=true;return m}}
export function initFX(s,quality,mapU){scene=s;q=quality;Object.assign(FX,{mapU,dec:[],arcs:[],pil:[],lights:[],movers:[]});dg=new THREE.PlaneGeometry(2,2,12,12);pg=new THREE.CylinderGeometry(1.15,1,1,24,1,true);pg.translate(0,.5,0);particles();for(let i=0;i<(q.name==='high'?2:0);i++){const l=new THREE.PointLight('#fff',0,9,1.6);l.position.y=-50;l.userData={i:0,t:0,d:1,i0:0};scene.add(l);FX.lights.push(l)}}
export function mover(o){scene.add(o.m);FX.movers.push(o);o.t=0;return o}
export function updateFX(dt){if(P.dirty){for(const k in P)if(P[k].isBufferAttribute)P[k].needsUpdate=true;P.dirty=false}
  FX.dec=FX.dec.filter(d=>{d.t+=dt;d.u.k.value=d.hold?Math.min(.5,d.t/.6):Math.min(1,d.t/d.dur);if(d.follow){const p=d.follow.root.position;d.u.xf.value.x=p.x;d.u.xf.value.y=p.z}if(d.dead||(!d.hold&&d.t>=d.dur)){d.m.visible=false;pool.push(d.m);return false}return true});
  FX.arcs=FX.arcs.filter(d=>{d.t+=dt;d.m.visible=d.t>0;d.u.k.value=Math.max(0,d.t/d.dur);if(d.follow){const p=d.follow.root.position;d.m.position.x=p.x;d.m.position.z=p.z}if(d.t>=d.dur){d.m.visible=false;apool.push(d.m);return false}return true});
  FX.pil=FX.pil.filter(d=>{d.t+=dt;d.u.k.value=d.t/d.dur;if(d.follow){const p=d.follow.root.position;d.m.position.x=p.x;d.m.position.z=p.z}if(d.t>=d.dur){d.m.visible=false;ppool.push(d.m);return false}return true});
  FX.movers=FX.movers.filter(o=>{o.t+=dt;if(o.f(o,dt)===false||o.dead){scene.remove(o.m);return false}return true});
  for(const l of FX.lights){const d=l.userData;d.t+=dt;d.i=d.i0*Math.max(0,1-d.t/d.d);l.intensity=d.i}}
export {rr};
