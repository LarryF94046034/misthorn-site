// Changing the numbers of heroes, skills, monsters, towers and equipment without a new version of the game (docs/LIVE_OPS.md).
// The whole change is one line of text, "boss.hp=3200;fox.s1.v.d=70;item.emberclaw.cost=1900". Every device of a match has to use the same line, so the lobbies compare it (LiveOps.rules_key), and a page
// applies it once, before the match is built. The tables of data.js and items.js are changed in place; the simulation and the texts read them from there.
import { HEROES, ORDER, BLESS, MONS, WOUND, TOWERS, CORE } from './data.js';
import { ITEMS, ITEM_IDS, FX, DUTY, retell } from './items.js';
import { say, num, pct, FORM } from './say.js';
export { say };
export const LONGEST = 10000; // characters; has to fit into the settings next to everything else
const SKILLS = ['p', 's1', 's3', 's2'], STATS = ['hp', 'hpL', 'atk', 'atkL', 'arm', 'armL', 'mr', 'mrL', 'as', 'range', 'ms', 'mp', 'mpL', 'mpr', 'mprL'];
/** Shares that take something away: all of it would break the game. */
const CUTS = new Set(['slow', 'dr', 'brake', 'dull', 'weak', 'wound', 'guard', 'cap']);
/** Shares of something there cannot be more of than all. */
const WHOLES = new Set(['hp', 'heal', 'keep', 'back', 'egg', 'eat']);
const COUNTS = new Set(['n', 'max', 'hits', 'most', 'beat', 'any', 'gold', 'hull', 'raft']);
const round = x => Math.round(x * 1e5) / 1e5;

/** Effects of items that take a share away from something: a hit, a cooldown, the speed of others. */
const TAKES = new Set(['guard', 'calm', 'tough', 'thrift', 'ultcd', 'mendup', 'numb', 'ward', 'stagger', 'chill']);
/** Those that give a share of the life of their owner. */
const GIVES = new Set(['last', 'hush', 'lull', 'unbow', 'rebirth', 'over', 'tend']);

// ---------- which numbers there are, and how far each may be moved
/** How far a number may go: [lowest, highest, whole numbers only]. Wide enough for any sensible change, narrow enough that a slip of the finger cannot ruin the matches of everybody. */
function limits(path, key, base, I) {
  const by = (a, b) => [round(base * a), round(base * b), false], part = path.split('.');
  if (part.length === 2 && HEROES[part[0]]) {
    if (key === 'range') return base > 4 ? [4.5, round(base * 1.6), false] : [round(base * .7), 4, false]; // beyond four metres a hero shoots instead of striking
    return key === 'ms' ? by(.7, 1.4) : key === 'as' ? by(.5, 2) : by(.3, 3);
  }
  if (part[0] === 'tower' || part[0] === 'core') { // beyond 12 metres a tower would shoot at heroes who cannot see it coming, below 4 it would have to strike
    if (key === 'range') return by(.6, 1.4); if (key === 'top') return [1, round(base * 2), false]; if (key === 'as') return by(.5, 2); return key === 'atk' ? by(.3, 3) : by(.2, 4);
  }
  if (key === 'range' || key === 'r' && part[2] !== 'v') return by(.5, 2);
  if (CUTS.has(key) && base < 1 || path === 'blue.cd' || path.startsWith('red.slow.')) return [round(base * .2), Math.max(base, Math.min(.9, round(base * 3))), false];
  if (key === 'cd') return [Math.min(base, Math.max(.5, round(base * .25))), round(base * 4), false];
  if (Number.isInteger(base) && (COUNTS.has(key) || key === 'every' && new RegExp(base + ' 次').test(I?.desc))) return [1, Math.max(base + 1, base * 3), true];
  if (WHOLES.has(key) && base < 1) return [round(base * .2), Math.min(1, round(base * 4)), false];
  if (/^(ms|sp)$/.test(key)) return by(.4, 2.5);
  return by(.2, 4);
}
/** The same for equipment: item.<id>.cost, .st.<stat>, .v (its effect), .wound, .barb, .cd and .up.<number of the skill>; fx.<effect>.<…>; duty.<…>; wound.t */
function gear(path, key, base) {
  const by = (a, b) => [round(base * a), round(base * b), false], cut = [round(base * .2), Math.max(base, Math.min(.9, round(base * 3))), false], share = [round(base * .2), Math.min(1, round(base * 4)), false], count = [1, base * 3, true], [first, id, third] = path.split('.');
  if (first === 'item') {
    if (key === 'cost') return [Math.round(base * .4), Math.round(base * 2.5), true];
    if (third === 'st' || third === 'up') return by(third === 'up' ? .2 : .3, 3);
    if (third !== 'v') return cut; // wound, barb, cd
    const k = ITEMS[id].fx.k; return TAKES.has(k) ? cut : GIVES.has(k) ? share : k === 'veil' || k === 'undying' ? by(.3, 3) : by(.2, 4); // the last ones are seconds without any damage
  }
  if (key === 'n' || key === 'most' || key === 'gold' || path === 'fx.quake.every') return count;
  if (key === 'slow') return cut; if (key === 'at' || key === 'hurt' || key === 'farm') return [round(base * .2), Math.min(key === 'at' ? .9 : 1, round(base * 3)), false];
  if (key === 'r' || key === 'near') return by(.5, 2); if (key === 'd' || key === 't') return by(.3, 3);
  return by(.2, 4);
}
let table = null;
const GEAR = /^(item|fx|duty|wound)\./;
/** path -> {o, k: where it is, base, lo, hi, whole}. Built once, from the numbers this version came with. */
export function fields() {
  if (table) return table;
  table = new Map(); const put = (path, o, k, I) => { const base = o[k]; if (typeof base !== 'number' || !base) return; const key = isNaN(k) ? k : path.split('.').at(-2), [lo, hi, whole] = GEAR.test(path) ? gear(path, key, base) : limits(path, key, base, I); table.set(path, { o, k, base, lo, hi, whole }); };
  for (const h of ORDER) { const H = HEROES[h]; for (const k of STATS) put(`${h}.${k}`, H, k); for (const s of SKILLS) { const I = H[s]; if (!I) continue; for (const k of ['cd', 'range', 'r']) put(`${h}.${s}.${k}`, I, k, I); for (const k in I.v || {}) put(`${h}.${s}.v.${k}`, I.v, k, I); } }
  const deep = (path, o) => { for (const k in o) if (o[k] && typeof o[k] === 'object') deep(`${path}.${k}`, o[k]); else put(`${path}.${k}`, o, k); };
  const { blue, red, ...both } = BLESS; for (const [k, o] of Object.entries({ camp: MONS.camp, boss: MONS.boss, bless: both, blue, red, tower: { 1: TOWERS[0], 2: TOWERS[1], 3: TOWERS[2] }, core: CORE })) deep(k, o);
  for (const id of ITEM_IDS) { const it = ITEMS[id], at = `item.${id}`; put(`${at}.cost`, it, 'cost'); deep(`${at}.st`, it.st); if (it.fx && it.fx.k !== 'soar') put(`${at}.v`, it.fx, 'v'); for (const k of ['wound', 'barb']) put(`${at}.${k}`, it, k); if (it.own) { put(`${at}.cd`, it.own, 'cd'); deep(`${at}.up`, it.own.up); } }
  deep('fx', FX); deep('duty', DUTY); put('wound.t', WOUND, 't');
  return table;
}

// ---------- reading and writing the line
/** {values: Map path -> number, bad: [what was left out]}. One wrong entry does not stop the others. Every device leaves out the same ones, because all of them run this. */
export function read(text) {
  const values = new Map(), bad = []; if (typeof text !== 'string' || !text) return { values, bad };
  if (text.length > LONGEST) return { values, bad: ['太長'] };
  for (const s of text.split(';')) { if (!s) continue; const m = s.match(/^([a-z]\w*(?:\.\w+){1,3})=(\d{1,7}(?:\.\d{1,5})?)$/), f = m && fields().get(m[1]), x = m && +m[2]; if (!f || x < f.lo || x > f.hi || f.whole && !Number.isInteger(x) || values.has(m[1])) bad.push(s.slice(0, 60)); else values.set(m[1], x); }
  return { values, bad };
}
/** The line for a set of changes. Numbers the game has anyway are left out, and the order is always the same, so that equal changes give equal lines. */
export const write = values => [...values].filter(([p, x]) => fields().get(p)?.base !== x).sort((a, b) => a[0] < b[0] ? -1 : 1).map(([p, x]) => `${p}=${round(x)}`).join(';');
let changed = new Set();
/** Applies a line; what an earlier one changed goes back first. Returns what was left out. */
export function tune(text) {
  if (!text && !changed.size) return [];
  tell(); const { values, bad } = read(text), T = fields(); for (const p of changed) { const f = T.get(p); f.o[f.k] = f.base; } const old = changed; changed = new Set(values.keys());
  for (const [p, x] of values) { const f = T.get(p); f.o[f.k] = x; }
  for (const p of new Set([...old, ...changed])) { const [h, s] = p.split('.'); if (HEROES[h] && SKILLS.includes(s)) HEROES[h][s].desc = say(TOLD[`${h}.${s}`], HEROES[h][s]); else if (BLESS[h]?.does) BLESS[h].does = blessing(h); }
  retell(); // all of them: what a personal item adds is told in the numbers of its skill
  return bad;
}

// ---------- the numbers in the sentences
// Most numbers of a sentence belong to exactly one entry of its skill and are found by themselves. These are the others: for each text that fits several entries, or is written in Chinese, the entries in the
// order they appear. a=b=c: one number for several. a*b: a product. 字: Chinese numeral, 成: tenths, 半: "half". false: a fixed part of the skill.
const TWICE = {
  'fox.p': { 4: 't' }, 'cat.s2': { 6: 'n' }, 'monkey.s1': { '35%': 'back%' }, 'lion.s2': { '20%': 'dr%' }, 'bear.s2': { '40%': 'last%', 三: 'n字' }, 'sheep.p': { 2: ['t', 'n', 'bar'] }, 'snake.s2': { '35%': 'more%' }, 'hawk.s2': { 0.6: 'stun' },
  'pangolin.s3': { 1.8: 'dur' }, 'bat.s2': { '30%': 'dr%' }, 'stoat.s3': { 0.5: 'every', 2: 'dur' }, 'capybara.s3': { '30%': 'ms%' }, 'walrus.s3': { '25%': 'weak%' }, 'leopard.p': { '30%': ['dmg%', 'ride%'] }, 'leopard.s3': { '25%': 'dull%' }, 'shark.p': { 3: 't' },
  'shark.s2': { 4: 'dur' }, 'flamingo.p': { 3: ['n', 'max'] }, 'gecko.p': { '30%': 'dmg%' }, 'toucan.s1': { '70%': 'k%' }, 'cow.s2': { '35%': ['shield%', 'as=ms=sk%'] }, 'redpanda.s2': { 4: 'dur' }, 'dog.s2': { '30%': 'ms=as=sk%' }, 'horse.s3': { 2: 'dur', '40%': 'dmg%' },
  'kangaroo.s3': { '50%': ['dr%', 'brake%', 'dmg%'] }, 'gorilla.s2': { '15%': ['guard%', 'thirst%'] }, 'zebra.s2': { '40%': ['as%', 'share%'] }, 'lobster.s3': { '45%': 'dmg%' }, 'lobster.s2': { '15%': 'ms%' }, 'spider.p': { '50%': 'slow%', 0.5: 'st' },
  'moth.p': { 3: ['n', 'hatch'], '20%': ['egg%', 'back%'] }, 'jellyfish.s2': { 9: 'n' }, 'giraffe.s2': { 5: ['dur', 'n'], 六成: 'more成' }, 'cheetah.s3': { '50%': 'ms%', 0.5: 'stun' }, 'snail.s3': { '60%': 'dr%' }, 'hyena.s2': { 3: 'more' }, 'hyena.p': { '15%': 'atk*max%' },
  'seal.p': { '30%': 'dmg%' }, 'parrot.s2': { 3: 't' }, 'camel.s3': { '30%': ['ms%', 'slow%'] }, 'camel.s2': { 5: 'dur' }, 'komodo.p': { 4: ['t', 'max'] }, 'baboon.p': { '12%': ['atk%', 'dr%'] }, 'civet.s3': { 2.5: 'dur' }, 'alpaca.s1': { '70%': 'k%' },
  'alpaca.s2': { 3: ['root', 'bar', 'dur'] }, 'pelican.s2': { '50%': 'more%' }, 'duck.s2': { 5: 'dur', 五: 'n字' }, 'fox.s3': { 三: 'n字' }, 'badger.s1': { 三: 'n字' }, 'croc.p': { 一半: 'heal半' }, 'chameleon.s1': { 一半: 'back半' }, 'jackal.s1': { 兩: 'n字' }, 'gorilla.s1': { 三: 'n字' },
  'crab.s2': { 三: 'n字' }, 'zebra.s1': { 三: 'n字' }, 'bull.s1': { 兩: 'n字' }, 'octopus.p': { 三: 'hits字' }, 'lynx.s3': { 兩: 'n字' }, 'swan.s3': { 一半: 'back半' }, 'baboon.s1': { 兩: 'n字' }, 'civet.s1': { 三: 'n字' }, 'antelope.s2': { 三: 'n字' }, 'dolphin.s2': { 四: 'n字' } };
/** "fox.s1" -> its sentence with {…} in place of the numbers. */
export const TOLD = {};
/** Numbers no entry stands for, and texts that fit several without a line in TWICE; for the test. */
export const LOOSE = [];
let told = false;
export function tell() {
  if (told) return TOLD; told = true;
  for (const h of ORDER) for (const s of SKILLS) {
    const I = HEROES[h][s]; if (!I) continue; const id = `${h}.${s}`, own = TWICE[id] || {}, seen = {}, zh = Object.keys(own).filter(k => !/\d/.test(k)), V = Object.entries(I.v || {}).filter(e => typeof e[1] === 'number'); for (const k of ['cd', 'range', 'r']) if (I[k]) V.push(['.' + k, I[k]]);
    TOLD[id] = I.desc.replace(new RegExp(['\\d+(?:\\.\\d+)?%?', ...zh].join('|'), 'g'), t => {
      if (own[t]) { const l = [own[t]].flat(), n = seen[t] = (seen[t] ?? -1) + 1; if (/\d/.test(t) ? n < l.length : !n) return `{${l[n]}}`; if (/\d/.test(t)) LOOSE.push(`${id} ${t}`); return t; }
      const c = V.flatMap(([k, x]) => num(x) === t ? [k] : pct(x) === t ? [k + '%'] : FORM['+'](x) === t ? [k + '+'] : []); if (c.length !== 1) LOOSE.push(`${id} ${t}${c.length ? ' ' + c : ''}`); return c.length === 1 ? `{${c[0]}}` : t;
    });
  }
  return TOLD;
}
const blessing = k => k === 'blue' ? `持續恢復魔力，技能冷卻縮短 ${pct(BLESS.blue.cd)}` : `普攻會減速並灼燒目標 ${num(BLESS.red.n)} 秒`;
export const blessings = () => Object.fromEntries(['blue', 'red'].map(k => [k, blessing(k)]));
