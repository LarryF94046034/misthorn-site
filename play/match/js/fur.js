import * as THREE from 'three';
// Shell fur: one instanced draw call per creature. gl_InstanceID selects the shell.
export const sun = { dir: new THREE.Vector3(-.55,.62,-.56).normalize(), viewDir: { value: new THREE.Vector3() }, color: { value: new THREE.Color(1,.78,.5) } };
export const time = { value: 0 };
// Random values are computed once into a small 3-D table; the fur shader then looks them up instead of hashing for every hair on every layer.
const N3=(()=>{const n=32,d=new Uint8Array(n*n*n*4);let s=7;for(let i=0;i<d.length;i++){s=(s*1664525+1013904223)>>>0;d[i]=s>>>24}const t=new THREE.Data3DTexture(d,n,n,n);t.format=THREE.RGBAFormat;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.needsUpdate=true;return{value:t}})();
const NOISE = `uniform mediump sampler3D tN3;
float fn(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture(tN3,(i+f+.5)/32.).r;}`;
export const ambient={glsl:''}; // set to the sky's ambient function on phones (see sky.js)
export const AMB=['#include <lights_fragment_maps>','irradiance+=skyE(inverseTransformDirection(geometryNormal,viewMatrix))*.62;'];
export function rimPatch(mat, amt=.6, uniforms={}) {   // back-lit rim used by all character surfaces
  mat.onBeforeCompile = s => { s.uniforms.uSunV=sun.viewDir; s.uniforms.uSunC=sun.color; Object.assign(s.uniforms, uniforms);
    s.fragmentShader = s.fragmentShader.replace('#include <common>',`#include <common>\nuniform vec3 uSunV,uSunC;${uniforms.uFlash?'uniform vec4 uFlash;':''}`)
      .replace('#include <opaque_fragment>',`{float f=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);float b=saturate(dot(normal,uSunV)*.6+.4);outgoingLight+=uSunC*diffuseColor.rgb*f*b*${amt.toFixed(2)}*2.;${uniforms.uFlash?'outgoingLight=mix(outgoingLight,uFlash.rgb,uFlash.a*(.35+.65*f));':''}}\n#include <opaque_fragment>`); };
  mat.customProgramCacheKey=()=>'rim'+amt+(uniforms.uFlash?'f':''); return mat;
}
// Overall fur look, shared by every creature. den: strands per unit (multiplier), len: length, lean: how flat the coat lies along its combing direction,
// streak: contrast between neighbouring strands (0 = velvet). Lengths differ only a little between strands; that is what keeps the outline smooth.
export const FURSTYLE={den:{value:.62},len:{value:.72},lean:{value:.95},streak:{value:.30}};
export function furMaterial(base, { shells=16, len=.085, density=120, flash, instancedXf=false }={}) {
  const sh=ambient.glsl;
  // Shells are blended from the skin outwards, so the coat ends in a soft edge even without multisampling. The material stays in the opaque list
  // (transparent:false) and writes depth: water, rings and particles drawn later then sort against the fur as against any solid surface.
  const m = new THREE.MeshStandardMaterial({ map: base.map, roughness: .95, metalness: 0, transparent:false, depthWrite:true, blending:THREE.CustomBlending, blendSrc:THREE.SrcAlphaFactor, blendDst:THREE.OneMinusSrcAlphaFactor, blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneFactor });
  const u = { uShells:{value:shells}, uLen:{value:len}, uDen:{value:density}, uForce:{value:new THREE.Vector3()}, uSunV:sun.viewDir, uSunC:sun.color, tN3:N3, uDenK:FURSTYLE.den, uLenK:FURSTYLE.len, uLean:FURSTYLE.lean, uStreak:FURSTYLE.streak, uTime:time, uFlash: flash||{value:new THREE.Vector4()} };
  m.userData.u = u;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec3 _comb; uniform float uShells,uLen,uLenK,uLean,uTime; uniform vec3 uForce; varying vec3 vFp,vCd; varying float vH,vL;`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      float cl=length(_comb); vec3 cd=_comb/max(cl,1e-4); vH=(${instancedXf?'mod(float(gl_InstanceID),uShells)':'float(gl_InstanceID)'}+1.)/uShells; vL=cl; vFp=position; vCd=cd;
      vec3 wnd=vec3(sin(uTime*1.7+position.y*5.+position.x*4.),0.,cos(uTime*1.3+position.x*6.))*.07;
      float g=uLen*uLenK*cl;
      transformed+=(objectNormal*vH*(1.-.45*vH)+(cd*uLean+uForce+wnd)*vH*vH)*g;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uDen,uDenK,uStreak; uniform vec3 uSunV,uSunC; uniform vec4 uFlash; varying vec3 vFp,vCd; varying float vH,vL; ${NOISE}${sh}`).replace(...(sh?AMB:['','']))
    // Noise averaged along the combing direction gives long, parallel strands; where strands get smaller than a pixel they fade to their mean instead of sparkling.
    .replace('#include <map_fragment>', `#include <map_fragment>
      vec3 q=vFp*uDen*uDenK, e=vCd*1.15; float px=length(fwidth(q));
      float s=(fn(q-e)+fn(q)+fn(q+e)+fn(q+e*2.))*.25; s=mix(clamp((s-.5)*2.2,-.5,.5),0.,smoothstep(.45,1.5,px));
      float top=.86+.34*s; float al=(1.-smoothstep(top-.62,top,vH))*smoothstep(.02,.12,vL);
      if(al<.08)discard; diffuseColor.a=al;
      diffuseColor.rgb*=mix(.80,1.07,pow(vH,.8))*(1.+uStreak*s)*(.93+.14*fn(vFp*7.+3.));`)
    .replace('#include <opaque_fragment>', `{ vec3 V=normalize(vViewPosition); float fr=pow(1.-saturate(dot(normal,V)),2.);
      float back=pow(saturate(dot(-V,uSunV)*.5+.5),2.)*fr*vH; float sd=saturate(dot(normal,uSunV)*.5+.5);
      outgoingLight+=uSunC*(diffuseColor.rgb+.03)*(back*2.4+fr*sd*vH*1.1);
      outgoingLight=mix(outgoingLight,uFlash.rgb,uFlash.a*(.3+.7*fr)); }
      #include <opaque_fragment>`); };
  m.customProgramCacheKey=()=>'fur7'+instancedXf+!!sh; return m;
}
export function furMesh(src, opt) { // src: (Skinned)Mesh with _comb attribute
  const g = new THREE.InstancedBufferGeometry(); g.index=src.geometry.index; for (const k in src.geometry.attributes) g.setAttribute(k, src.geometry.attributes[k]); g.instanceCount=opt.shells;
  const mat = furMaterial(src.material, opt); let m;
  if (src.isSkinnedMesh) { m = new THREE.SkinnedMesh(g, mat); m.bind(src.skeleton, src.bindMatrix); } else m = new THREE.Mesh(g, mat);
  m.position.copy(src.position); m.quaternion.copy(src.quaternion); m.scale.copy(src.scale); m.frustumCulled=false; m.receiveShadow=true; m.castShadow=false; m.renderOrder=5; m.name='furshell'; return m; // after every other solid thing, because it is blended over them
}
