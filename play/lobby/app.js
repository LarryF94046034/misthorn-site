// The web version for computers: battle page, search, and the match in a frame of its own. No outfits, rewards or records; it is there so that players on phones find somebody to play with.
import { HEROES, ORDER, ROLES, SPELLS, UNLOCK, LEVEL_AT, DRIVER } from '../match/js/data.js';
import { factsHtml } from '../match/js/formula.js';
import { TAGGED, EVO, EVO_AT, evoText, evolved, tagHtml, mmss } from '../match/js/skilltags.js';
import { ROUTE } from '../match/js/items.js';
import { MODES } from '../match/js/modes.js';
import { nameProblem } from '../match/js/names.js';
import { ACTS, keysLoad, keysSaved, keysSet, keysNow, rawKey, mouseKey, bind, cap } from '../match/js/keys.js';
import { use, watch, guess, lang, LANGS, L } from '../match/js/lang.js';
import * as acc from './account.js';
import * as music from './music.js';
import { Meet, Places } from './meet.js';
import { pause } from './pause.js';
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
/** The match page keeps its settings under mh_, so both read the same ones. There is no account they could belong to. */
const store = { get(k, d) { try { const v = localStorage.getItem('mh_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem('mh_' + k, JSON.stringify(v)); } catch {} } };
await use(store.get('lang', null) || guess(navigator.language)); watch(); // the match page in the frame is told the same one
const D = await (await fetch('lobby/data.json')).json(); acc.setup(D); music.setup(D.music); keysLoad(store.get('keys', null));
const pick = (k, all, d) => { const v = store.get(k, d); return all.includes(v) ? v : d; };
const my = { hero: pick('hero', ORDER, 'fox'), spell: pick('spell', Object.keys(SPELLS), 'dash'), diff: pick('diff', [0, 1, 2], 1), field: pick('field', D.fields.map(f => f.id), 'rift'), role: '', tab: 's1', nosup: store.get('nosup', false) === true, kinds: ROLES.filter(r => [store.get('kinds', [])].flat().includes(r)) };
/** Battlefields with `kinds` can draw the hero from the ticked kinds (roll.gd). It happens before the search, so everybody else meets an ordinary chosen hero. */
let rolled = ''; const who = () => rolled || my.hero;
function roll(m) { const l = field().kinds && m !== 'fill' && my.kinds.length ? ORDER.filter(h => my.kinds.includes(HEROES[h].role) && !off.includes(h)) : []; rolled = l.length ? l[Math.random() * l.length | 0] : ''; }
let view = null, clock = 0, frame = null, off = [];
const TITLE = document.title;

// ---------- small things
let toastT; function toast(t) { if (!t) return; const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 6000); }
/** A question or a page of settings. body: trusted HTML of this file. */
function ask(body, set) { const d = $('ask'); d.innerHTML = body; set?.(d); for (const b of d.querySelectorAll('[data-close]')) b.onclick = () => d.close(); if (!d.open) d.showModal(); }
const pages = () => D.site + (lang() === 'zh-TW' ? '' : '/' + lang()); // made by tools/build_site.mjs
const links = `<a href="${esc(pages())}/privacy.html" target="_blank" rel="noopener">隱私權政策</a><a href="${esc(pages())}/rules.html" target="_blank" rel="noopener">玩家守則</a><a href="mailto:${esc(D.mail)}">客服</a><button class="lnk" type="button" data-credits>授權聲明</button>`;
document.addEventListener('click', e => { if (e.target.closest('[data-credits]')) ask(`<h2>授權聲明</h2><p>這個遊戲使用了下列作品，感謝它們的作者。</p><ul>${D.credits.map(c => `<li>${esc(c)}</li>`).join('')}<li><a href="licenses/three.txt" target="_blank">對戰畫面 three.js</a></li><li><a href="licenses/noto.txt" target="_blank">字型 Noto Sans TC</a></li><li><a href="licenses/lubrifont.txt" target="_blank">字型 WD-XL Lubrifont TC</a></li></ul><div class="row"><button class="pri" data-close>關閉</button></div>`); });
addEventListener('pointerdown', () => music.volume(), { capture: true }); // a browser plays nothing before the first click

// ---------- the first page
/** Nobody has to say who they are. It only asks whether this address may play and whether the service is open. */
$('form').onsubmit = async e => { e.preventDefault(); const b = $('go'); if (b.disabled) return; b.disabled = true; $('say').textContent = ''; await acc.refresh(); b.disabled = false; const bad = acc.gate(); bad ? $('say').textContent = bad : hall(); };
$('links').innerHTML = links;
/** The languages, each under its own name. The page starts anew with another one, because the original texts are gone once they are translated. */
const tongues = id => `<select id="${id}" class="tongue" translate="no" aria-label="${L('語言')}">${LANGS.map(([k, n]) => `<option value="${k}"${k === lang() ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
addEventListener('change', e => { if (e.target.matches?.('.tongue')) { store.set('lang', e.target.value); location.reload(); } });
$('tongue').innerHTML = tongues('lg');
function only(id) { for (const m of document.querySelectorAll('main')) m.hidden = m.id !== id; }

// ---------- battle page
/** A chosen name is never translated; the one everybody starts with is a word of the game. */
const signed = n => { $('who').translate = n === '霧林旅人'; $('who').textContent = n; };
const nick = () => store.get('nick', '') && !nameProblem(store.get('nick', '')) ? store.get('nick', '') : '霧林旅人';
const field = () => D.fields.find(f => f.id === my.field), kind = m => MODES[D.duel.modes[m]?.match || 'rift'];
async function hall() {
  only('hall'); music.play('select'); signed(nick()); $('folk').hidden = !acc.met().length; draw(); await import('./stage.js').then(v => { view = v; view.show(my.hero); }).catch(() => {});
}
$('roles').innerHTML = ['', ...ROLES].map(r => `<button data-r="${r}">${r || '全部'}</button>`).join('');
$('roster').innerHTML = ORDER.map(h => `<button data-h="${h}"><img src="match/assets/ui/p_${h}.webp" alt="" loading="lazy"><span>${HEROES[h].name}</span></button>`).join('');
const icon = i => `match/assets/ui/i_${i}.webp`, lights = (id, k, v) => { for (const b of $(id).querySelectorAll(`[data-${k}]`)) { b.classList.toggle('on', b.dataset[k] === v); b.setAttribute('aria-pressed', b.dataset[k] === v); } };
function draw() {
  off = acc.disabled(); lights('roles', 'r', my.role); lights('roster', 'h', my.hero);
  for (const b of $('roster').children) { b.hidden = !!my.role && HEROES[b.dataset.h].role !== my.role; b.classList.toggle('shut', off.includes(b.dataset.h)); }
  const h = HEROES[my.hero], late = (n, l) => `${n}，${l} 級解鎖（約 ${mmss(LEVEL_AT[l])}）`, L = [['p', h.p, '被動'], ['s1', h.s1, '技能一'], ['s3', h.s3, late('技能二', UNLOCK.s3)], ['s2', h.s2, late('大招', UNLOCK.s2)]].filter(a => a[1]);
  const spell = SPELLS[my.tab], [, S, name] = L.find(a => a[0] === my.tab) || L[1];
  const text = spell ? `<b>${spell.name}</b><em>戰技・冷卻 ${spell.cd} 秒</em><p>${spell.desc}</p>` : `<b>${S.name}</b><em>${name}${S.cd ? `・冷卻 ${S.cd} 秒` : ''}</em>${tagHtml(TAGGED[my.hero][my.tab])}<p>${S.desc}</p>${factsHtml(my.hero, my.tab, S)}${(EVO[my.hero][my.tab] || []).map(([n, up], i) => `<p class="ev">${['二段', '三段'][i]}（${EVO_AT[i] == null ? '時間待定' : mmss(EVO_AT[i])}）${n}：${evoText(up)}</p>${factsHtml(my.hero, my.tab, evolved(my.hero, my.tab, S, i + 1))}`).join('')}${my.tab === 'p' && h.role === DRIVER.role ? `<p class="ev">駕駛共通被動・${DRIVER.name}：${DRIVER.desc}</p>` : ''}`;
  $('info').innerHTML = `<h2>${h.name}<small style="color:${h.color}">${h.title}・${h.role}</small></h2><p class="bio">${h.bio}</p><div class="sks">${L.map(([k, x]) => `<button data-k="${k}" class="${k === my.tab ? 'on' : ''}" aria-label="${x.name}"><img src="${icon(x.icon)}" alt=""></button>`).join('')}</div><div class="spells"><span>戰技</span>${Object.entries(SPELLS).map(([k, s]) => `<button data-s="${k}" class="${k === my.spell ? 'on' : ''}"><img src="${icon(s.icon)}" alt="">${s.name}</button>`).join('')}</div><div class="skd">${text}</div>`;
  const F = field(), random = kind(F.ways[0]).random; document.body.style.setProperty('--place', `url("${new URL(`art/T_Page_${F.back}.webp`, location.href)}")`);
  const way = (go, bots, head, about) => `<div class="way"><div class="row"><button class="pri" data-go="${go}">${head}</button>${bots ? `<button class="sec" data-bots="${bots}">人機練習</button>` : ''}</div><p>${about}</p></div>`;
  $('ways').innerHTML = `<div class="bar"><span>戰場</span>${D.fields.map(f => `<button data-f="${f.id}" class="${f.id === my.field ? 'on' : ''}"><img src="art/T_Map_${f.pic}.webp" alt="">${f.name}</button>`).join('')}<i></i>${random ? `<label title="勾選後，隨機分配英雄時不會分到輔助。只影響你自己。"><input type="checkbox" id="nosup" ${my.nosup ? 'checked' : ''}>不選到輔助</label>` : ''}<span>機器人難度</span>${['簡單', '普通', '困難'].map((n, i) => `<button data-d="${i}" class="${i === my.diff ? 'on' : ''}">${n}</button>`).join('')}</div><div class="go">${F.id === 'rift' ? `<div class="way"><div class="row"><button class="pri" data-bots="rift">進入5V5人機戰場</button></div><p>隊友和對手都是機器人，可以選難度。</p></div>` : ''}${F.ways.map(m => way(m, D.modes[m][4], D.modes[m][0], D.modes[m][1])).join('')}${F.kinds ? `<fieldset class="kinds"><legend>${my.kinds.length ? '會從勾選的類型中隨機抽一位英雄。' : '隨機英雄類型，可多選。都不勾就用你選的英雄。'}</legend>${ROLES.map(r => `<label><input type="checkbox" data-kind="${r}" ${my.kinds.includes(r) ? 'checked' : ''}>${r}</label>`).join('')}</fieldset>` : ''}</div>`;
}
const save = (k, v) => { my[k] = v; store.set(k, v); draw(); };
$('roles').onclick = e => { const b = e.target.closest('[data-r]'); if (b) { my.role = b.dataset.r; $('roster').scrollTop = 0; draw(); } };
$('roster').onclick = e => { const b = e.target.closest('[data-h]'); if (b) { my.tab = 's1'; save('hero', b.dataset.h); view?.show(my.hero, 's1'); } };
$('info').onclick = e => { const k = e.target.closest('[data-k]'), s = e.target.closest('[data-s]'); if (k) { my.tab = k.dataset.k; draw(); if (my.tab !== 'p') view?.perform(my.tab); } if (s) { my.tab = s.dataset.s; save('spell', s.dataset.s); } };
$('ways').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.f) save('field', d.f); else if (d.d) save('diff', +d.d); else if (d.go) search(d.go); else if (d.bots) bots(d.bots); };
$('ways').onchange = e => { if (e.target.id === 'nosup') save('nosup', e.target.checked); const k = e.target.dataset.kind; if (k) { save('kinds', ROLES.filter(r => r === k ? e.target.checked : my.kinds.includes(r))); $('ways').querySelector(`[data-kind="${k}"]`)?.focus(); } };
$('out').onclick = () => { view?.rest(); $('say').textContent = ''; only('login'); $('go').focus(); };
$('who').onclick = () => rename();
function rename(then) {
  ask(`<h2>你的暱稱</h2><p>同場玩家會看到。請不要用真名、電話或帳號。</p><input id="nn" maxlength="12" value="${esc(nick())}"><p id="nw" class="bad"></p><div class="row"><button class="sec" data-close>取消</button><button class="pri" id="nk">確定</button></div>`, () => {
    $('nk').onclick = () => { const n = $('nn').value.trim(), bad = nameProblem(n); if (bad) { $('nw').textContent = bad === 'empty' ? '請輸入暱稱。' : '這個暱稱不能使用，請換一個。'; return; } store.set('nick', n); signed(nick()); $('ask').close(); then?.(); }; });
}

// ---------- reporting somebody from the last match
const REASONS = [['harassment', '騷擾'], ['hate', '仇恨內容'], ['sexual', '色情內容'], ['spam', '廣告洗版'], ['other', '其他']];
function folk() {
  ask(`<h2>檢舉上一場玩家</h2><p class="dim">檢舉會送給管理員。同一場有足夠的玩家檢舉同一個人時，會自動停用對方 5 小時。</p><div class="folk">${acc.met().map(p => `<div class="row"><span><b translate="no">${esc(p.name)}</b>　${p.ally ? '隊友' : '對手'}</span><button class="sec" data-p="${esc(p.id)}" ${p.told ? 'disabled' : ''}>${p.told ? '已檢舉' : '檢舉'}</button></div>`).join('')}</div><div class="row"><button class="pri" data-close>關閉</button></div>`,
    d => { for (const b of d.querySelectorAll('[data-p]')) b.onclick = () => complain(acc.met().find(p => p.id === b.dataset.p)); });
}
function complain(p) {
  ask(`<h2>檢舉「${esc(p.name)}」</h2><p>選一個原因就會送出。</p><input id="rn" maxlength="200" placeholder="補充說明（可不填）" aria-label="補充說明"><p id="rw" class="bad"></p><div class="row reasons">${REASONS.map(([k, n]) => `<button class="sec" data-w="${k}">${n}</button>`).join('')}<button class="lnk" id="rb">返回</button></div>`, d => {
    $('rb').onclick = folk; const all = [...d.querySelectorAll('[data-w]')];
    for (const b of all) b.onclick = async () => { all.forEach(x => { x.disabled = true; }); const bad = await acc.report(p.id, b.dataset.w, $('rn').value.trim()); if (!b.isConnected) return; if (!bad) { toast('已收到檢舉。'); return folk(); } $('rw').textContent = bad; all.forEach(x => { x.disabled = false; }); };
  });
}
$('folk').onclick = folk;

// ---------- settings: sound, picture and keys, all in this browser
let taking = '';
function settings() {
  const seg = (id, l, v) => `<div class="tabs" id="${id}">${l.map(([k, n]) => `<button data-v="${k}" class="${k === v ? 'on' : ''}">${n}</button>`).join('')}</div>`, slide = (id, v) => `<input type="range" id="${id}" min="0" max="1" step=".05" value="${v}">`;
  ask(`<h2>設定</h2><p class="dim">設定存在這個瀏覽器。</p><div class="set"><label for="ls">語言</label>${tongues('ls')}<label for="vm">音樂</label>${slide('vm', store.get('mus', .5))}<label for="vs">音效</label>${slide('vs', store.get('vol', .8))}<span>畫質</span>${seg('vq', [['low', '流暢'], ['mid', '均衡'], ['high', '精緻']], store.get('q', '') || 'high')}<span>幀率</span>${seg('vf', [['eco', '省電'], ['60', '順暢'], ['max', '不限']], store.get('fps', 'max'))}</div><h3>配對</h3><div class="set" id="mp">${[['show_dev', '顯示玩家裝置', '標出每位玩家用手機或電腦'], ['show_yield', '顯示永不投降', '5V5 標出誰開了「永不投降」']].map(([k, n, t]) => `<label for="${k}">${n}</label><span><input type="checkbox" id="${k}"${shows(k) ? ' checked' : ''}> <small class="dim">${t}；關閉後，你和別人互相看不到。</small></span>`).join('')}</div><h3>按鍵</h3><p class="dim">點一個動作，再按想用的鍵或滑鼠右鍵、中鍵；和別的動作重複時會互相交換。左鍵固定是攻擊與確認。</p><div class="keys" id="kg"></div><div class="row links">${links}</div><div class="row"><button class="sec" data-set="wasd">WASD 鍵位（預設）</button><button class="sec" data-set="click">右鍵移動鍵位</button><button class="pri" data-close>完成</button></div>`, () => {
    $('vm').oninput = e => { store.set('mus', +e.target.value); music.volume(); }; $('vs').oninput = e => store.set('vol', +e.target.value);
    for (const [id, k] of [['vq', 'q'], ['vf', 'fps']]) $(id).onclick = e => { const v = e.target.dataset.v; if (v) { store.set(k, v); for (const b of $(id).children) b.classList.toggle('on', b === e.target); } };
    $('mp').onchange = e => store.set(e.target.id, e.target.checked);
    $('kg').onclick = e => { const b = e.target.closest('[data-a]'); if (b) { taking = ACTS[b.dataset.a][0]; keyList(); } }; for (const b of document.querySelectorAll('#ask [data-set]')) b.onclick = () => { taking = ''; keysSet(b.dataset.set); store.set('keys', keysSaved()); keyList(); }; $('kg').oncontextmenu = e => e.preventDefault(); keyList();
  });
}
const keyList = () => { $('kg').innerHTML = ACTS.map(([k, n], i) => `<button data-a="${i}" class="${k === taking ? 'on' : ''}"><span>${n}</span><kbd>${k === taking ? '請按鍵' : cap(k)}</kbd></button>`).join(''); for (const b of document.querySelectorAll('#ask [data-set]')) b.classList.toggle('on', b.dataset.set === keysNow()); };
const takeKey = k => { if (k !== 'escape' && !bind(taking, k)) return; taking = ''; store.set('keys', keysSaved()); keyList(); };
addEventListener('keydown', e => { if (!taking) return; e.preventDefault(); e.stopPropagation(); takeKey(rawKey(e)); }, true);
addEventListener('mousedown', e => { const k = taking && mouseKey(e); if (k) { e.preventDefault(); e.stopPropagation(); takeKey(k); } }, true);
$('ask').addEventListener('close', () => { taking = ''; }); $('set').onclick = settings;

// ---------- looking for players
/** Only what a match needs, in the sizes phones expect (lobby_api.gd, trim). The match page checks the values themselves. */
function trim(c) {
  const ids = (a, n) => Array.isArray(a) ? a.slice(0, n).map(x => String(x).slice(0, 12)) : [], text = (v, n) => String(v ?? '').slice(0, n), look = v => typeof v === 'string' ? /^w([0-9a-z]{2}){1,20}$/.test(v) ? v : 0 : Number.isSafeInteger(v) && v > 0 ? v : 0;
  return { hero: text(c.hero, 12), face: text(c.face, 12), frame: c.dev === 'pc' ? '' : text(c.frame, 12), spell: text(c.spell, 12), route: ids(c.route, 10), skin: Number.isFinite(c.skin) ? Math.min(Math.max(Math.trunc(c.skin), 0), 9) : 0, acc: look(c.acc), name: text(c.name, 12), auto: c.auto === true, nosup: c.nosup === true, dev: c.dev === 'pc' ? 'pc' : 'phone', fl: Number.isInteger(c.fl) && c.fl > 0 && c.fl < 8 ? c.fl : 0, lic: ids(c.lic, 14), rig: ids(c.rig, 1), liv: typeof c.liv === 'string' ? c.liv.slice(0, 13) : '', rc: Number.isInteger(c.rc) && c.rc > 0 && c.rc < 1000 ? c.rc : 0 };
}
const card = () => ({ hero: who(), face: '', frame: '', spell: my.spell, route: ROUTE[who()], skin: 0, acc: 0, liv: '', rc: 0, name: nick(), auto: store.get('auto', false) === true, lic: [], rig: [], nosup: my.nosup, dev: 'pc', fl: (store.get('noyield', false) === true && shows('show_yield') ? 1 : 0) | (shows('show_dev') ? 0 : 2) });
/** Hiding works both ways: whoever does not show something does not see it of others either (crew_row.gd). */
const shows = k => store.get(k, true) !== false;
const env = { conf: D.duel, modes: MODES, rules: acc.rules, login: acc.entity, post: acc.post, trim, blocked: () => false, disabled: acc.disabled, relay: acc.relay, wait: pause };
const meet = new Meet(env, { changed: t => { $('ss').textContent = t; crew(); }, failed: m => { acc.giveBack(); closeSearch(); toast(m); }, found }), places = new Places(env, (id, c, note) => tell({ type: 'join', id, card: c, note }));
let asking = false; // an account is being borrowed
async function search(m) {
  if (meet.state !== 'idle' || frame || asking) return;
  if (store.get('rules', 0) < D.rules_version) return ask(`<h2>和其他玩家對戰之前</h2><ul><li>暱稱會讓同場玩家看到，請不要用真名、電話或帳號。</li><li>網路上認識的人不一定是他說的那個人，不要給對方個人資料。</li></ul><p>按下同意，表示你會遵守<a href="${esc(D.site)}/rules.html" target="_blank" rel="noopener">玩家守則</a>。</p><div class="row"><button class="sec" data-close>取消</button><button class="pri" id="yes">同意並繼續</button></div>`, () => { $('yes').onclick = () => { store.set('rules', D.rules_version); $('ask').close(); search(m); }; });
  if (!store.get('nick', '')) return rename(() => search(m));
  await acc.refresh(); draw(); if (meet.state !== 'idle' || frame) return;
  roll(m); const bad = acc.matchGate(who(), true, kind(m).random || m === 'fill') || (m === 'fill' && off.length ? '英雄維護期間暫停補位。' : ''); if (bad) return toast(bad);
  const T = D.modes[m]; $('sh').textContent = T[2]; $('ss').textContent = ''; $('sa').textContent = T[3]; $('sw').textContent = m === 'fill' || kind(m).random ? '' : rolled ? `隨機抽到：${HEROES[rolled].name}，戰技：${SPELLS[my.spell].name}` : `出戰英雄：${HEROES[my.hero].name}，戰技：${SPELLS[my.spell].name}`; $('sc').textContent = '0:00';
  $('bell').hidden = !('Notification' in window) || Notification.permission !== 'default'; $('search').hidden = false; $('stop').focus(); view?.nap();
  $('ss').textContent = '正在準備連線'; asking = true; const no = await acc.borrow(nick()); asking = false; if (no) { closeSearch(); draw(); return toast(no); } if ($('search').hidden) return acc.giveBack(); // given up meanwhile
  clock = setInterval(() => { $('sc').textContent = mmss(meet.elapsed | 0); }, 250); acc.askRelay(); meet.search(card(), m);
}
/** Who is already there (crew_row.gd): one round portrait in its frame per place, with a small sign for phone or computer and a flag for those who never give up. Computers have the first frame. */
const SIGN = { phone: ['手機', '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>'], pc: ['電腦', '<rect x="2.5" y="4" width="19" height="12.5" rx="1.5"/><path d="M8.5 20.5h7M12 16.5v4"/>'], '': ['未顯示裝置', '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>'], never: ['永不投降', '<path d="M6 21.5V3.5M6 4.5h12l-3 4 3 4H6"/>'] };
function crew() {
  const sign = k => `<svg viewBox="0 0 24 24" class="d${k}"><title>${SIGN[k][0]}</title>${SIGN[k][1]}</svg>`, L = meet.mode === 'fill' ? [] : meet.people, dev = c => c.fl & 2 || !shows('show_dev') ? '' : c.dev, never = c => c.fl & 1 && shows('show_yield');
  const face = c => Object.hasOwn(HEROES, c.face) ? c.face : Object.hasOwn(HEROES, c.hero) ? c.hero : '', ring = c => c && D.frames.includes(c.frame) ? 'af_' + c.frame : 'ring', pic = c => `${c && face(c) ? `<img class="who" src="match/assets/ui/p_${face(c)}.webp" alt="">` : ''}<img src="match/assets/ui/${ring(c)}.webp" alt="">`;
  const html = L.length ? Array.from({ length: meet.size }, (_, i) => L[i] ? `<i class="in">${pic(L[i])}${dev(L[i]) ? sign(dev(L[i])) : ''}${never(L[i]) ? sign('never') : ''}</i>` : `<i>${pic()}</i>`).join('') : '', box = $('crew');
  if (box.now !== html) { box.now = html; box.innerHTML = html; box.style.setProperty('--n', meet.size > 6 ? Math.ceil(meet.size / 2) : meet.size || 1); } // built again only when somebody comes or goes, or the pictures would flicker
  const n = k => L.filter(c => dev(c) === k).length, some = n('phone') + n('pc'); $('cw').textContent = [...['phone', 'pc'].filter(n).map(k => `${SIGN[k][0]} ${n(k)}`), ...n('') && some ? [`${SIGN[''][0]} ${n('')}`] : [], ...L.some(never) ? [`${SIGN.never[0]} ${L.filter(never).length}`] : []].join('　');
}
function closeSearch() { clearInterval(clock); $('search').hidden = true; view?.wake(); }
$('stop').onclick = () => { meet.cancel(); acc.giveBack(); closeSearch(); }; $('bell').onclick = async () => { await Notification.requestPermission(); $('bell').hidden = true; };
function found(cfg) {
  clearInterval(clock); $('search').hidden = true;
  if (document.hidden) { document.title = '找到對戰了！'; try { if (Notification.permission === 'granted') { const n = new Notification('霧角戰域', { body: '找到對戰了，快回來。', icon: `match/assets/ui/p_${who()}.webp` }); n.onclick = () => { focus(); n.close(); }; } } catch {} }
  open({ duel: cfg, diff: 1, hero: cfg.fill ? cfg.card.hero : cfg.cards[cfg.seat].hero });
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) document.title = TITLE; });

// ---------- the match
async function bots(mode) { if (frame || asking || meet.state !== 'idle') return; await acc.refresh(); draw(); if (frame || meet.state !== 'idle') return; roll(mode); const bad = acc.matchGate(who(), false, MODES[mode].random); bad ? toast(bad) : open({ mode, diff: my.diff }); }
/** The page asks for this when it loads (host.js). Every frame gets its own, so that a late word of the match before cannot end the next one. */
window.mistWeb = w => w.frameElement === frame ? { post: s => { if (w.frameElement === frame && frame) handle(JSON.parse(s)); } } : null;
const tell = m => frame?.contentWindow?.mistMsg?.(m);
function open(extra) {
  view?.rest(); const { skin, acc: a, dev, fl, ...c } = card();
  const cfg = { ...c, lang: lang(), show_dev: shows('show_dev'), show_yield: shows('show_yield'), skin, acc: a, diff: my.diff, free: true, quiet: true, rank: false, disabled_heroes: acc.disabled(), tune: acc.tuned(), ...extra };
  frame = document.createElement('iframe'); frame.title = '對戰'; frame.allow = 'autoplay; fullscreen'; frame.src = 'match/index.html?host=web#' + encodeURIComponent(JSON.stringify(cfg));
  frame.onload = () => frame?.contentWindow.focus(); $('match').hidden = false; $('match').replaceChildren(frame); $('hall').inert = true;
}
const WHY = { link: '無法和其他玩家直接連線，可能是其中一方的網路不允許。再配對一次，或換個網路試試。', left: '其他玩家離開了，這場沒有開始。', sync: '各裝置的對戰結果對不上，這場不列入紀錄。', cut: '你和戰場斷線了，位置已經讓給別人，無法回到這一場。', taken: '這個位置剛被別人補上了，可以再找一次。', fill: '沒能接上那個戰場，可以再找一次。', load: '英雄載入失敗，請檢查網路後再試一次。' };
function handle(m) {
  if (m.type === 'deal' || m.type === 'begin' || m.type === 'result') acc.seat(m);
  if (m.type === 'music') music.play(m.pool);
  else if (m.type === 'result') places.close();
  else if (m.type === 'duel_ready') meet.watch((from, note) => tell({ type: 'signal', from, note }));
  else if (m.type === 'signal') { if (m.note && typeof m.note === 'object') m.id !== undefined ? places.answer(String(m.id), m.note) : meet.tell(m.to | 0, m.note); }
  else if (m.type === 'open') places.offer(off.length ? 0 : m.n | 0, Array.isArray(m.ban) ? m.ban : [], m.mix & 3);
  else if (m.type === 'begin') meet.finish();
  else if (m.type === 'exit') shut(WHY[m.reason]);
  else if (m.type === 'error') shut('對戰畫面打不開，請關掉其他分頁或把畫質改成流暢再試。');
}
function shut(why) { if (!frame) return; const f = frame; frame = null; meet.finish(); places.close(); acc.giveBack(); setTimeout(() => { f.remove(); if (!frame) $('match').hidden = true; if (!frame) { $('hall').inert = false; hall(); focus(); toast(why); } }); }
addEventListener('beforeunload', e => { if (frame || meet.state !== 'idle') e.preventDefault(); });
addEventListener('pagehide', () => { meet.cancel(); places.close(); acc.giveBack(true); });

// ---------- begin
if (matchMedia('(pointer:coarse) and (not (any-pointer:fine))').matches) only('small');
else only('login');
document.body.classList.add('ready');
