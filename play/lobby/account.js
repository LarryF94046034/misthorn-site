// Who plays here: nobody in particular. The web version has no accounts; for as long as somebody looks for other players and plays with them, the friends service lends them one (server/visit.py).
// It also says whether this address is locked and what is switched off at the moment (docs/LIVE_OPS.md). Nothing is ever written to an account.
import { ORDER, HEROES } from '../match/js/data.js';
import { read, tune } from '../match/js/tune.js';
import { lang } from '../match/js/lang.js';
let info, api, desk; // what tools/web_files.mjs has read from the game's data
export const setup = d => { info = d; api = `https://${d.playfab.title_id}.playfabapi.com/`; desk = d.social; };
const KEEP = 45; // seconds between two signs of life; after three minutes without one the account goes to somebody else
let live = {}, liveKey = '', ice = [], iceUntil = 0, loan = null, beat = 0, held = 0, away = false, there = false, shift = 0;

async function ask(url, body, headers, patience, last) {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), patience * 1000);
  try { const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body), signal: stop.signal, credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: last === true }); let j; try { j = await r.json(); } catch {} return [r.status, j]; }
  catch { return [0, null]; } finally { clearTimeout(t); }
}
/** One PlayFab call: {data} or {error, status}. */
export async function post(path, body, key = '') {
  const [status, r] = await ask(api + path, body, key ? { [/^(Lobby|Object|Group)\//.test(path) ? 'X-EntityToken' : 'X-Authorization']: key } : {}, 12);
  if (!status) return { error: 'Connection' };
  return status === 200 && r?.code === 200 && r.data && typeof r.data === 'object' ? { data: r.data } : { error: String(r?.error || 'InvalidResponse'), status };
}
/** One call to the game's own service. */
async function service(op, d = {}, last = false) { const [status, r] = await ask(desk + '/v1', { action: 'visit', op, ...d }, {}, 15, last); return status && r && typeof r === 'object' ? r : { error: 'connection' }; }

const when = t => new Date(t * 1000).toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
const locked = () => held > Date.now() / 1000 + shift ? held > 2 ** 39 ? '這個網路位址因為多次被檢舉，已停止使用電腦版。' : `這個網路位址因為被多人檢舉，到 ${when(held)} 前不能使用電腦版。` : '';
const WHY = { away: '你所在的地區目前不提供電腦版。', full: '目前人數已滿，請稍後再試。', many: '同一個網路的玩家太多，請稍後再試。', closed: '電腦版的真人對戰還沒開放，可以先玩人機練習。', bad_name: '這個暱稱不能使用，請換一個。', rate_limit: '操作太快了，請稍等一下。' };
const NONE = '暫時連不上伺服器，可以先玩人機練習。';

// ---------- switches of the running service
async function settings(text) {
  let v; try { v = JSON.parse(text || '{}'); } catch {} if (!v || typeof v !== 'object' || Array.isArray(v)) return;
  const yes = k => v[k] === true || typeof v[k] === 'string' && v[k].trim().toLowerCase() === 'true';
  live = { shut: yes('maintenance'), alone: yes('disable_online'), least: Number.isInteger(v.minimum_build) ? v.minimum_build : 0, message: [v.messages?.[lang()], v.message].find(m => typeof m === 'string' && m.trim())?.slice(0, 600) || '', off: [...new Set(Array.isArray(v.disabled_heroes) ? v.disabled_heroes.filter(h => ORDER.includes(h)) : [])].sort(), tune: typeof v.tune === 'string' && read(v.tune).values.size ? v.tune : '' };
  tune(live.tune);
  liveKey = live.off.length || live.tune ? '-live-' + [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(live.off) + (live.tune ? '|' + live.tune : ''))))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16) : '';
}
async function take(d) { there = true; if (Number.isFinite(d.now)) shift = d.now - Date.now() / 1000; held = d.held?.until || 0; away = d.away === true; if (typeof d.live === 'string' && !held) await settings(d.live); }
/** Asks how things are. Without an answer what was known before goes on, and practice against bots is always possible. */
export async function refresh() { const r = await service('news'); if (r.data) await take(r.data); else there = false; }
export const disabled = () => [...live.off || []];
/** Changed numbers of heroes, skills and monsters, or "". */
export const tuned = () => live.tune || '';
/** Only devices with the same rules, the same heroes and the same numbers can compute the same match. */
export const rules = () => info.rules + liveKey;
/** Why nobody may play here at the moment, or "". */
export const gate = () => (away ? WHY.away : '') || locked() || (live.least > info.build ? '遊戲已經更新，請重新整理這個網頁。' : live.shut ? live.message || '伺服器維護中，請稍後再試。' : '');
/** Why this match may not begin, or "". */
export function matchGate(hero, online, random) {
  const g = gate(); if (g) return g; if (online && !there) return NONE; if (online && live.alone) return '真人配對暫停開放。';
  const off = disabled(); if (!random && off.includes(hero)) return '這位英雄正在維護，請選擇其他英雄。';
  return ORDER.filter(h => !off.includes(h) && !HEROES[h].afoot).length < 10 ? '可用英雄不足，對戰暫停開放。' : '';
}

// ---------- the borrowed account
/** "" when there is one now, otherwise why not. */
export async function borrow(nick) {
  giveBack(); const r = await service('in', { nick });
  if (!r.data?.key) { if (r.error === 'held') held = r.until || 0; away = r.error === 'away'; return locked() || WHY[r.error] || NONE; }
  await take({ ...r.data, held: null }); loan = { word: r.data.word, key: r.data.key, entity: { Id: r.data.id, Type: 'title_player_account' } };
  const mine = loan; beat = setInterval(async () => { const k = await service('keep', { word: mine.word }); if (k.data) held = k.data.held?.until || 0; }, KEEP * 1000); return '';
}
export function giveBack(last = false) { clearInterval(beat); if (loan) service('out', { word: loan.word }, last); loan = null; ice = []; iceUntil = 0; }
export const entity = async () => loan && { key: loan.key, entity: loan.entity, shift };

// ---------- the people of a match, and what one has to say about them
let match = null; // the last one with others: {word, seed, people: id -> {name, ally, told}, sent}
export const met = () => match ? [...match.people].map(([id, p]) => ({ id, ...p })) : [];
/** The match page names everybody when the line-up is there, when it begins and when it ends. The service only believes reports of people who have named each other. */
export async function seat(m) {
  if (!loan || !Number.isInteger(m.seed) || !Array.isArray(m.people) || !m.people.length) return;
  if (match?.seed !== m.seed || match.word !== loan.word) match = { word: loan.word, seed: m.seed, people: new Map(), sent: '' };
  const mine = match; for (const p of m.people) if (typeof p.id === 'string' && p.id && !mine.people.has(p.id)) mine.people.set(p.id, { name: String(p.name || '玩家').slice(0, 12), ally: p.ally === true, told: false });
  const who = [...mine.people.keys()].slice(0, 9), key = who.join(); if (mine.sent === key) return; mine.sent = key;
  for (let i = 0; i < 3; i++) { if ((await service('seat', { word: mine.word, seed: m.seed, size: m.size, mode: m.mode, who })).error !== 'connection') return; await new Promise(r => setTimeout(r, 3000)); } mine.sent = '';
}
/** "" when it has arrived, otherwise why not. */
export async function report(id, reason, note) {
  const mine = match, p = mine?.people.get(id); if (!p) return '這場對戰的資料已經不在了。';
  const r = await service('report', { word: mine.word, seed: mine.seed, met: id, name: p.name, reason, note }); if (r.data) { p.told = true; return ''; }
  return r.error === 'no_loan' ? '這場對戰已經超過一天，不能再檢舉。' : r.error === 'rate_limit' ? '今天的檢舉次數已用完，明天再試。' : '這項檢舉暫時送不出去，請稍後再試。';
}

// ---------- the servers that carry a match where two devices cannot reach each other directly
export const relay = () => iceUntil - Date.now() > 3600e3 ? ice : [];
export async function askRelay() {
  const mine = loan; if (!mine || relay().length) return; const r = (await service('relay', { word: mine.word })).data; if (mine !== loan || !r || !Array.isArray(r.ice)) return;
  ice = r.ice.slice(0, 2).filter(s => Array.isArray(s?.urls) && typeof s.username === 'string' && typeof s.credential === 'string').map(s => ({ urls: s.urls.filter(u => /^turns?:[a-z0-9.-]{1,100}:\d{1,5}\?transport=(udp|tcp)$/.test(u)).slice(0, 4), username: s.username, credential: s.credential })).filter(s => s.urls.length);
  iceUntil = Date.now() + (r.left || 0) * 1000;
}
