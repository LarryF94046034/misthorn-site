import * as THREE from 'three';
// Cheaper light for the scenery on phones. Ground, plants, rocks and grass fill the whole picture, and the full light model was a third of the graphics time on an Adreno 619:
// for every pixel it looked up tables and mixed reflections that these matte surfaces hardly have. Here: plain diffuse light and one simple highlight, which keeps wet ground shining.
const LIGHT=`struct PhysicalMaterial{vec3 diffuseColor;float roughness;};
void RE_DirectM(const in IncidentLight l,const in vec3 gp,const in vec3 n,const in vec3 v,const in vec3 gc,const in PhysicalMaterial m,inout ReflectedLight r){
 vec3 irr=saturate(dot(n,l.direction))*l.color*RECIPROCAL_PI;r.directDiffuse+=irr*m.diffuseColor;
 // half floats cannot hold the difference from 1 that makes a narrow highlight: wet ground would glitter
 highp vec3 hn=normalize(n),h=normalize(l.direction+v);highp float nh=saturate(dot(hn,h)),a=m.roughness*m.roughness,a2=a*a,d=nh*nh*(a2-1.)+1.;float lh=saturate(dot(l.direction,h));
 r.directSpecular+=irr*min(float(.04*a2/(d*d*max(.1,lh*lh)*(a*4.+2.))),40.);}
void RE_IndirectDiffuseM(const in vec3 irradiance,const in vec3 gp,const in vec3 n,const in vec3 v,const in vec3 gc,const in PhysicalMaterial m,inout ReflectedLight r){r.indirectDiffuse+=irradiance*RECIPROCAL_PI*m.diffuseColor;}
#define RE_Direct RE_DirectM
#define RE_IndirectDiffuse RE_IndirectDiffuseM
`;
// Three shadow samples on a turned triangle instead of five on a spiral.
const TAPS=`vec2 o=vec2(cos(phi),sin(phi))*radius*.75;shadow=(texture(shadowMap,vec3(shadowCoord.xy+o,shadowCoord.z))+texture(shadowMap,vec3(shadowCoord.xy+vec2(-.5*o.x-.866*o.y,.866*o.x-.5*o.y),shadowCoord.z))+texture(shadowMap,vec3(shadowCoord.xy+vec2(-.5*o.x+.866*o.y,-.866*o.x-.5*o.y),shadowCoord.z)))/3.;`;
export function shadowPars(){const c=THREE.ShaderChunk.shadowmap_pars_fragment,a=c.indexOf('shadow = ('),z='* 0.2;',b=c.indexOf(z,a);return a<0||b<0?c:c.slice(0,a)+TAPS+c.slice(b+z.length)}
const full=t=>'precision highp float;\n'+t+'\nprecision mediump float;\n';
/** Rewrites a finished MeshStandardMaterial shader (call it last in onBeforeCompile). Everything is worked out in half precision except what holds places in the world or is shared with the vertex shader. */
export function matte(s){
  const def=s.fragmentShader.match(/float cloud\(vec2 p\)\{.*?\}/)?.[0];let f=s.fragmentShader;
  if(def&&f.includes('cloud(vW.xz)')){ // cloud shadows are many metres wide: once per corner of the ground is enough
    f=f.replace(def,'varying float vCl;').replace('cloud(vW.xz)','vCl');s.vertexShader=s.vertexShader.replace('varying vec3 vW;','varying vec3 vW;varying float vCl;uniform sampler2D tN;uniform float uT;'+def).replace('vW=position;','vW=position;vCl=cloud(vW.xz);')}
  f=f.replace('#include <lights_physical_pars_fragment>',LIGHT).replace('#include <lights_physical_fragment>','#undef STANDARD\nPhysicalMaterial material;material.diffuseColor=diffuseColor.rgb;material.roughness=max(roughnessFactor,.0525);')
   .replace('varying vec3 vW;','varying highp vec3 vW;').replace('uniform float uT;','uniform highp float uT;').replace('uniform vec4 mapR,mapR2;','uniform highp vec4 mapR,mapR2;').replace('vec2 uvw=','highp vec2 uvw=').replace('vec2 ux=','highp vec2 ux=').replace(/uniform vec3 uSunV/,'uniform highp vec3 uSunV')
   .replace('#include <fog_pars_fragment>',full('#include <fog_pars_fragment>')).replace('#include <shadowmap_pars_fragment>',full(shadowPars()));
  s.fragmentShader='precision mediump float;\n'+f}
