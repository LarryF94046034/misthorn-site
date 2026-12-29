// The dance of everybody caught by the lemur's ultimate (rules: `jig` in kits7.js). The clips are in one file of their own, made by blender/dance_clips.py and tools/dance_pack.py,
// and are fetched only for matches with a lemur in them, so the heroes' models stay as they are.
import * as THREE from 'three';
let head, data; const made = {};
const BEAT = .45; // seconds per beat of the clips
export const loadDance = () => head ? Promise.resolve() : fetch('assets/dance.bin').then(r => r.arrayBuffer()).then(b => {
  const n = new Uint8Array(b).indexOf(10); data = new DataView(b, n + 1); head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 0, n))); });
function clip(hero) {
  if (made[hero]) return made[hero]; const who = head.heroes.indexOf(hero); if (who < 0) return null;
  const { bones, n, len } = head, step = 3 + 4 * bones.length, t = Float32Array.from({ length: n }, (_, i) => len * i / (n - 1));
  const take = (at, w, k) => { const v = new Float32Array(n * w); for (let i = 0; i < n; i++) for (let j = 0; j < w; j++) v[i * w + j] = data.getInt16(((who * n + i) * step + at + j) * 2, true) / k; return v; };
  const T = [new THREE.VectorKeyframeTrack('hips.position', t, take(0, 3, 8192)), ...bones.map((b, i) => new THREE.QuaternionKeyframeTrack(b + '.quaternion', t, take(3 + i * 4, 4, 32767)))];
  for (const p of ['prop', 'prop2']) T.push(new THREE.VectorKeyframeTrack(p + '.scale', [0, len], [.002, .002, .002, .002, .002, .002])); // both hands are free for it
  return made[hero] = new THREE.AnimationClip('dance', len, T); }
/** Whether this hero can dance its clip now. Riders have both hands full; they sway with their vehicle instead, see `sway`. */
export function dances(a, hero) { if (!head || !a.mixer) return false; if (!a.clips.dance) { if (a.clips.r_bike === undefined && a.clips.mount === undefined) return false;
    const c = clip(hero); if (!c) return false; const have = c.tracks.filter(t => a.bones[t.name.split('.')[0]]); a.clips.dance = a.mixer.clipAction(have.length === c.tracks.length ? c : new THREE.AnimationClip('dance', c.duration, have)); } return true; }
/** Minions, monsters and vehicles have no clip for it: they rock from side to side and hop on every beat. */
export function sway(v, t, on) { const r = v.actor.root; if (!on) { if (v.rocks) { v.rocks = false; r.rotation.z = 0; } return; }
  v.rocks = true; const g = Math.PI * t / BEAT, k = v.u.ride ? .10 : .26; r.rotation.z = Math.sin(g) * k; r.position.y += Math.abs(Math.cos(g)) * (v.u.ride ? .10 : .22); }
