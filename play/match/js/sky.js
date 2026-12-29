import * as THREE from 'three';
// Warm misty-morning sky dome used for reflections / ambient
export const skyMat = (vis=0) => new THREE.ShaderMaterial({ side:THREE.BackSide, depthWrite:false, fog:false, uniforms:{ vis:{value:vis}, sd:{value:new THREE.Vector3(-.55,.42,-.72).normalize()} },
  vertexShader:`varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 d;uniform vec3 sd;uniform float vis;void main(){vec3 n=normalize(d);float h=n.y;float s=max(dot(n,sd),0.);
   vec3 c=mix(vec3(.86,.74,.58),vec3(.36,.52,.68),smoothstep(0.,.55,h));c=mix(c,vec3(.20,.24,.13),smoothstep(.02,-.25,h));
   c+=vec3(1.,.68,.36)*(pow(s,6.)*.55+pow(s,60.)*2.+pow(s,900.)*14.)*step(-.05,h);if(vis>.5){vec3 sd=normalize(vec3(-.36,.20,-.91));s=max(dot(n,sd),0.);vec3 g=mix(vec3(1.0,.80,.55),vec3(.52,.60,.60),smoothstep(-.02,.42,h));vec2 a=normalize(n.xz+1e-4),b=normalize(sd.xz);float w=max(dot(a,b),0.);g+=vec3(1.1,.62,.24)*(pow(w,5.)*.7*smoothstep(.62,.0,h)+pow(s,14.)*.7);c=g*.92;}gl_FragColor=vec4(c,1.);}` });
// The same sky projected onto 9 spherical-harmonic coefficients: matte surfaces read their ambient light from these numbers instead of sampling a reflection map per pixel.
export function skySH(){const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},sd=new THREE.Vector3(-.55,.42,-.72).normalize(),C=Array.from({length:9},()=>[0,0,0]),N=4096;
  for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.399963,x=Math.cos(a)*r,z=Math.sin(a)*r,s=Math.max(0,x*sd.x+y*sd.y+z*sd.z);let c=mix([.86,.74,.58],[.36,.52,.68],ss(0,.55,y));c=mix(c,[.20,.24,.13],1-ss(-.25,.02,y));if(y>-.05){const g=s**6*.55+s**60*2+s**900*14;c=[c[0]+g,c[1]+g*.68,c[2]+g*.36]}
    const B=[.282095,.488603*y,.488603*z,.488603*x,1.092548*x*y,1.092548*y*z,.315392*(3*z*z-1),1.092548*x*z,.546274*(x*x-y*y)];for(let k=0;k<9;k++)for(let j=0;j<3;j++)C[k][j]+=c[j]*B[k]*4*Math.PI/N}
  const A=[Math.PI,2.094395,2.094395,2.094395,.785398,.785398,.785398,.785398,.785398],f=k=>`vec3(${C[k].map(v=>(v*A[k]*[.282095,.488603,.488603,.488603,1.092548,1.092548,.315392,1.092548,.546274][k]).toFixed(5)).join(',')})`;
  return `vec3 skyE(vec3 n){return max(${f(0)}+${f(1)}*n.y+${f(2)}*n.z+${f(3)}*n.x+${f(4)}*n.x*n.y+${f(5)}*n.y*n.z+${f(6)}*(3.*n.z*n.z-1.)+${f(7)}*n.x*n.z+${f(8)}*(n.x*n.x-n.y*n.y),vec3(0.));}`}
export function makeEnv(r){ const p=new THREE.PMREMGenerator(r),s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.SphereGeometry(10,32,16),skyMat()));const t=p.fromScene(s,.02).texture;p.dispose();return t; }
