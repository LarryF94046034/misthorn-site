// Recorded music of the lobby and the match; the match page only says what kind it needs. Volume: the same setting the match keeps in this browser.
let songs = [], pool = '', now = null, last = '';
const loud = () => { let v = .5, on = true; try { v = JSON.parse(localStorage.getItem('mh_mus') ?? '.5'); on = JSON.parse(localStorage.getItem('mh_snd') ?? 'true'); } catch {} return on ? Math.min(Math.max(+v || 0, 0), 1) ** 2 : 0; };
export const setup = l => { songs = l; };
export const volume = () => { if (!now) return; now.volume = loud(); if (now.volume && now.paused) now.play().catch(() => {}); else if (!now.volume) now.pause(); };
function fade(a) { const t = setInterval(() => { a.volume = Math.max(0, a.volume - .04); if (a.volume <= 0) { clearInterval(t); a.pause(); a.src = ''; } }, 50); }
export function play(p) {
  if (p === 'loading') p = 'select'; if (p === pool) return; pool = p; next();
}
function next() {
  const l = songs.filter(s => s.pool === pool), s = l.filter(s => s.file !== last)[Math.random() * (l.length - 1 || 1) | 0] || l[0]; if (now) { now.onended = null; fade(now); now = null; } if (!s) return;
  last = s.file; now = new Audio('music/' + s.file); now.onended = next; now.volume = loud(); if (now.volume) now.play().catch(() => {}); // refused before the first click; see app.js
}
addEventListener('storage', e => { if (e.key === 'mh_mus' || e.key === 'mh_snd') volume(); }); // changed in the menu of the match
