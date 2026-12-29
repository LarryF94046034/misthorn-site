// The chosen hero in the middle of the battle page, with the model and fur of the match. Only runs while it can be seen; during a match the graphics card belongs to the match alone.
import * as THREE from 'three';
import { Actor, loadGLB, noLod } from '../match/js/actor.js';
import { sun, time } from '../match/js/fur.js';
import { HEROES } from '../match/js/data.js';
THREE.DefaultLoadingManager.setURLModifier(u => u.startsWith('assets/') ? 'match/' + u : u); noLod();
const box = document.getElementById("stage"), busy = document.getElementById('busy');
let cv, R = null, scene, cam, actor = null, want = '', on = false, spin = .35, last = 0, act = 0, drag = null;
function make() {
  R = new THREE.WebGLRenderer({ canvas: cv = document.getElementById("view"), antialias: true, alpha: true, powerPreference: 'high-performance' }); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(28, 1, .1, 50);
  const key = new THREE.DirectionalLight('#ffd9a8', 3.4), cool = new THREE.DirectionalLight('#9fd4d8', 1.2); key.position.set(2.5, 4, 4); cool.position.set(-4, 2, 2); scene.add(key, cool, new THREE.HemisphereLight('#cfe0e6', '#4a4634', 1.7));
  sun.dir.set(-.5, .55, -.65).normalize();
  const g = new THREE.Mesh(new THREE.CircleGeometry(1.5, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){gl_FragColor=vec4(.02,.04,.03,.55*pow(max(0.,1.-length(u)),1.4));}' }));
  g.rotation.x = -Math.PI / 2; g.position.y = .01; scene.add(g);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); on = false; });
}
function size() { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; R.setPixelRatio(Math.min(devicePixelRatio, 1.5)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
function clear() { if (!actor) return; scene.remove(actor.root); actor.mats.forEach(m => m.dispose()); actor.furs.forEach(f => { f.geometry.dispose(); f.material.dispose(); }); actor = null; }
/** Everything in view, whatever the hero's height; measured once in its resting pose. */
function frame(a) { a.update(.01); const b = new THREE.Box3().setFromObject(a.root), tall = Math.min(Math.max(b.max.y, 1.6), 3.6), wide = Math.min(b.max.x - b.min.x, tall * 1.3), t = Math.tan(cam.fov * Math.PI / 360), d = Math.max(tall * .58 / t, wide * .62 / t / cam.aspect) + .8; cam.position.set(0, tall * .62, d); cam.lookAt(0, tall * .47, 0); }
export async function show(hero, pose = '') {
  if (want === hero && actor) { if (pose) perform(pose); return; } want = hero;
  try {
    if (!R) make(); size(); busy.hidden = false; const g = await loadGLB(hero); if (want !== hero) return; busy.hidden = true; clear();
    const big = hero === 'yak' || hero === 'boar'; actor = new Actor(g, { shells: 18, len: big ? .13 : .085, density: big ? 85 : 110, headScale: 1.14, scale: HEROES[hero].scale }); actor.play('idle'); scene.add(actor.root); frame(actor); if (pose) perform(pose); run();
  } catch (e) { if (want === hero) { busy.hidden = false; busy.textContent = R ? '英雄模型載入失敗，仍然可以出戰' : '這個瀏覽器無法顯示 3D 畫面'; } }
}
export function perform(clip) { if (actor?.clips[clip]) { actor.play(clip, { loop: false, restart: true }); act = Math.min(actor.clips[clip].getClip().duration, 2.4); } }
function run() { if (on) return; on = true; last = performance.now(); requestAnimationFrame(tick); }
function tick(t) {
  if (!on) return; const dt = Math.min((t - last) / 1000, .05); last = t; time.value += dt;
  if (actor) { if (act > 0 && (act -= dt) <= 0) actor.play('idle', { fade: .25 }); actor.root.rotation.y = spin; actor.update(dt); }
  sun.viewDir.value.copy(sun.dir).transformDirection(cam.matrixWorldInverse); R.render(scene, cam); requestAnimationFrame(tick);
}
/** A match begins: everything the hero took on the graphics card is given back. */
export function rest() { on = false; want = ''; if (!R) return; clear(); R.dispose(); R.forceContextLoss(); R = null; const n = cv.cloneNode(); document.getElementById('view').replaceWith(n); }
export const wake = () => { if (actor && R) { size(); run(); } }; export const nap = () => { on = false; };
box.addEventListener('pointerdown', e => { drag = [e.clientX, spin]; box.setPointerCapture(e.pointerId); }); box.addEventListener('pointermove', e => { if (drag) spin = drag[1] + (e.clientX - drag[0]) * .01; }); for (const k of ['pointerup', 'pointercancel']) box.addEventListener(k, () => { drag = null; });
new ResizeObserver(() => { if (R && actor) { size(); frame(actor); } }).observe(box);
