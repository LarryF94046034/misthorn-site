import * as THREE from 'three';
// HDR scene target -> soft bloom pyramid -> filmic grade
const VS=`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const mat=(fs,un)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:un,depthTest:false,depthWrite:false});
export class Post{
  constructor(r,q){this.r=r;this.q=q;this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.quad.frustumCulled=false;this.sc=new THREE.Scene();this.sc.add(this.quad);
    const F=q.lite&&r.extensions.has('EXT_color_buffer_float')?{type:THREE.UnsignedInt101111Type,format:THREE.RGBFormat}:{type:THREE.HalfFloatType};this.main=new THREE.WebGLRenderTarget(4,4,{...F,samples:q.msaa,depthBuffer:true});this.lv=[];for(let i=0;i<q.bloom;i++)this.lv.push(new THREE.WebGLRenderTarget(4,4,{...F,depthBuffer:false}));
    this.down=mat(`varying vec2 u;uniform sampler2D t;uniform vec2 px;uniform float first;vec3 s(vec2 o){vec3 c=texture2D(t,u+o*px).rgb;if(first>.5){c=min(c,vec3(12.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(.95,2.2,l);}return c;}void main(){vec3 c=s(vec2(0.))*.25+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125+(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.)))*.0625;gl_FragColor=vec4(c,1.);}`,{t:{value:null},px:{value:new THREE.Vector2()},first:{value:0}});
    this.up=mat(`varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,u).rgb*.25;for(int i=0;i<4;i++){vec2 d=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=texture2D(t,u+d*px).rgb*.125;}c+=(texture2D(t,u+vec2(1.4,0.)*px).rgb+texture2D(t,u-vec2(1.4,0.)*px).rgb+texture2D(t,u+vec2(0.,1.4)*px).rgb+texture2D(t,u-vec2(0.,1.4)*px).rgb)*.0625;gl_FragColor=vec4(c*.92,1.);}`,{t:{value:null},px:{value:new THREE.Vector2()}});this.up.blending=THREE.AdditiveBlending;this.up.transparent=true;
    this.fin=mat(`varying vec2 u;uniform sampler2D t,b;uniform vec2 px;uniform vec3 warm;uniform float exp,bl,gray,tm,hurt,fx,shp;
      vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777);const mat3 o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(o*x,0.,1.);}
      vec3 grab(vec2 p){return texture2D(t,p).rgb;}
      void main(){vec3 c=grab(u);
       {vec3 n=grab(u+vec2(0.,px.y)),s=grab(u-vec2(0.,px.y)),e=grab(u+vec2(px.x,0.)),w=grab(u-vec2(px.x,0.));vec3 L=vec3(.3,.59,.11);float lm=dot(c,L),mx=max(lm,max(max(dot(n,L),dot(s,L)),max(dot(e,L),dot(w,L)))),mn=min(lm,min(min(dot(n,L),dot(s,L)),min(dot(e,L),dot(w,L))));if(fx>.5&&mx-mn>max(.05,mx*.18))c=c*.5+(n+s+e+w)*.125;else{float k=1.-clamp((mx-mn)/(mx+.08),0.,1.);vec3 lo=min(c,min(min(n,s),min(e,w))),hi=max(c,max(max(n,s),max(e,w)));c=clamp(c+(c-(n+s+e+w)*.25)*shp*(.45+k),lo*.88,hi*1.08);}}
       c+=texture2D(b,u).rgb*bl;c*=exp*warm;c=aces(c);
       float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.10);c=mix(c*vec3(.93,.99,1.06),c*vec3(1.05,1.005,.93),smoothstep(.12,.62,l));c+=vec3(.012,.012,.020)*(1.-l);
       vec2 v=u-.5;c*=1.-dot(v,v)*.52;c=mix(c,vec3(l)*vec3(.72,.80,.95),gray*.85);c=mix(c,vec3(.75,.05,.03),hurt*smoothstep(.22,.62,dot(v,v)*1.6));
       c=pow(c,vec3(1./2.2));c+=(fract(sin(dot(u*vec2(913.,717.)+tm,vec2(12.9898,78.233)))*43758.5453)-.5)*.010;gl_FragColor=vec4(c,1.);}`,{t:{value:null},b:{value:null},px:{value:new THREE.Vector2()},warm:{value:new THREE.Vector3(1,1,1)},exp:{value:1.12},bl:{value:.62},gray:{value:0},tm:{value:0},hurt:{value:0},fx:{value:q.msaa?0:1},shp:{value:q.sharp||0}});}
  size(w,h){this.w=w;this.h=h;this.main.setSize(w,h);let a=w,b=h;for(const t of this.lv){a=Math.max(2,a>>1);b=Math.max(2,b>>1);t.setSize(a,b)}this.fin.uniforms.px.value.set(1/w,1/h)}
  pass(m,t,clear=true){this.quad.material=m;this.r.setRenderTarget(t);const ac=this.r.autoClear;this.r.autoClear=clear;this.r.render(this.sc,this.cam);this.r.autoClear=ac}
  render(scene,cam){const r=this.r;r.setRenderTarget(this.main);r.clear();r.render(scene,cam);let src=this.main;
    this.lv.forEach((t,i)=>{this.down.uniforms.t.value=src.texture;this.down.uniforms.px.value.set(1/src.width,1/src.height);this.down.uniforms.first.value=i?0:1;this.pass(this.down,t);src=t});
    for(let i=this.lv.length-1;i>0;i--){this.up.uniforms.t.value=this.lv[i].texture;this.up.uniforms.px.value.set(1/this.lv[i].width,1/this.lv[i].height);this.pass(this.up,this.lv[i-1],false)}
    this.fin.uniforms.t.value=this.main.texture;this.fin.uniforms.b.value=this.lv[0]?.texture||null;this.fin.uniforms.tm.value=performance.now()%1000/1000;this.pass(this.fin,null)}
}
