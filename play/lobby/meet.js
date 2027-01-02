// Finds players for a match and passes the "how to reach me" notes between their devices, for the web version. The match itself then runs directly between them (../js/duel.js).
// The same agreement as godot/core/duel.gd, fill_host.gd and lobby_api.gd on phones: what is written into a PlayFab lobby here has to be understood there. tools/meet_check.mjs lets both sides meet.
// Left out, because the web version does not have it: bringing a group along, and ranked matches. Groups of other players are respected.
import { md5 } from './md5.js';
const NOTE = 1000; // characters a lobby value holds
const read = (m, k) => { try { const v = JSON.parse(m?.[k]); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch { return {}; } };
const ids = l => l.Members.map(m => m.MemberEntity.Id), member = (l, id) => l.Members.find(m => m.MemberEntity.Id === id)?.MemberData || {}, notes = l => l.LobbyData || {};
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const count = units => units.reduce((s, u) => s + u.n, 0);

/** The card for the match itself: portrait and frame are only for the page on which people wait (lobby_api.gd, bare). */
const bare = ({ face, frame, ...c }) => c;
/** Who is among some people (lobby_api.gd, mix): 1 somebody on a computer, 2 somebody who wants to meet phones only. Those two do not mix. */
const mix = cards => cards.reduce((s, c) => s | (c.dev === 'pc' ? 1 : 0) | (c.fl & 4 ? 2 : 0), 0), clash = (a, b) => !!(a & 1 && b & 2 || a & 2 && b & 1);

/** Where on the globe this device is, roughly (lobby_api.gd, place and far): its time zone, and the hours to whoever opened a lobby. */
const place = () => (Math.round(-new Date().getTimezoneOffset() / 60) % 24 + 24) % 24, far = q => { const z = q.SearchData?.number_key7; if (z == null) return 0; const d = Math.abs((parseInt(z) % 24 + 24) % 24 - place()); return Math.min(d, 24 - d); };

/** What both kinds of lobby have in common. env: {conf: data/duel.json, modes, rules(), login() -> {key, entity}, post(path, body, key) -> {data} or {error}, trim(card), blocked(id), disabled(), relay() -> ice servers, wait(seconds)} */
class Lobby {
  constructor(env) { this.env = env; this.conf = env.conf; this.run = 0; this.lobby = ''; this.key = ''; this.me = {}; this.shift = 0; this.t0 = performance.now(); }
  get elapsed() { return (performance.now() - this.t0) / 1000; }
  now() { return Date.now() / 1000 + this.shift; }
  alive(run) { return run === this.run; }
  async enter() {
    const who = await this.env.login(); if (!who?.key) return false;
    this.key = who.key; this.me = { Id: who.entity.Id, Type: who.entity.Type };
    this.shift = who.shift || 0; return true; // PlayFab tells the time only to accounts that are signed in; whoever lent this one has told it
  }
  async call(what, body) { return await this.env.post('Lobby/' + what, body, this.key); }
  async look() { const l = (await this.call('GetLobby', { LobbyId: this.lobby })).data?.Lobby; return Array.isArray(l?.Members) ? l : null; }
  async create(places, tags, data) {
    return (await this.call('CreateLobby', { MaxPlayers: places, Owner: this.me, AccessPolicy: 'Public', OwnerMigrationPolicy: 'None', UseConnections: false, RestrictInvitesToLobbyOwner: false, SearchData: tags, Members: [{ MemberEntity: this.me, MemberData: data }] })).data?.LobbyId || '';
  }
  async remove(id) { await this.call('RemoveMember', { LobbyId: this.lobby, MemberEntity: { Id: id, Type: this.me.Type }, PreventRejoin: true }); }
}

/** Puts units on teams of `places`: groups together and, if `once`, no hero twice on a team. The first unit is on team 0. [] when it cannot be done. */
export function pack(units, teams, places, once) {
  if (!units.length || units[0].n > places) return [];
  const rest = shuffle(units.slice(1)).sort((a, b) => b.n - a.n), out = Array.from({ length: teams }, () => []); out[0].push(units[0]);
  const from = k => {
    if (k === rest.length) return true;
    const u = rest[k]; let empty = false;
    for (const t of shuffle([...out.keys()])) {
      if (!out[t].length) { if (empty) continue; empty = true; }
      if (count(out[t]) + u.n > places || once && out[t].some(o => o.heroes.some(h => u.heroes.includes(h)))) continue;
      out[t].push(u); if (from(k + 1)) return true; out[t].pop();
    }
    return false;
  };
  return from(0) ? out : [];
}

/** Looks for a match. on: {changed(text), failed(message), found(cfg)}. */
export class Meet extends Lobby {
  constructor(env, on) { super(env); this.on = on; this.state = 'idle'; this.mode = 'duel'; this.joined = 1; }
  m(k) { return this.conf.modes[this.mode][k] || 0; }
  kind() { return this.env.modes[this.m('match') || 'rift']; }
  all() { return !!this.m('all'); }
  picky() { return this.all() && !this.kind().random; } // only where heroes are chosen can there be one too many of them
  get size() { return this.m('size'); }
  team() { return this.all() ? this.size / this.kind().teams : 1; }

  /** The caller has asked account.js first whether this match may begin. */
  search(card, mode) {
    if (this.state !== 'idle') return;
    this.rules = this.env.rules(); this.off = this.env.disabled(); this.state = 'search'; this.mode = mode; this.t0 = performance.now(); this.joined = 1; this.crowded = this.apart = false; this.run++;
    this.card = this.env.trim(card); this.people = [this.card]; this.skip = new Set(); this.seen = new Map(); this.late = new Map(); this.host = false; this.out = {}; this.tagged = ['', 1, 0, 0];
    this.loop(this.run);
  }
  cancel() { this.run++; this.state = 'idle'; this.leave(); }
  stop(run, message) { if (!this.alive(run)) return; this.cancel(); this.on.failed(message); }

  async loop(run) {
    this.on.changed('正在連上配對服務');
    const ok = await this.enter(); if (!this.alive(run)) return;
    if (!ok) return this.stop(run, '無法連上配對服務，請稍後再試。');
    let next = 0, errors = 0;
    while (this.alive(run)) {
      if (this.m('search_limit') && this.elapsed > this.m('search_limit') && this.joined < 2) return this.stop(run, '現在沒有其他玩家在找對手，晚點再試試。');
      let ok = true; const asked = this.lobby || this.elapsed >= next;
      if (this.lobby) {
        const l = await this.look(); if (!this.alive(run)) return;
        ok = !!l;
        if (l) {
          if (this.mode === 'fill' ? this.waitForPlace(l) : this.host ? await this.waitAsHost(run, l) : await this.waitAsGuest(run, l)) return;
          if (!this.alive(run)) return;
          if (!this.lobby) next = this.elapsed + Math.random() * 2; // everybody whose host has gone looks again, but not all at once
        } else if (errors >= 2) this.forget();
      }
      // a party that is not full keeps looking too: two half-full lobbies would otherwise wait for each other for ever
      if ((!this.lobby || this.host && this.joined < this.size) && this.elapsed >= next) {
        next = this.elapsed + this.conf.search_every * (.8 + Math.random() * .5); // two waiting players must not search in step
        const list = await this.find(); if (!this.alive(run)) return;
        ok = ok && !!list;
        for (const q of list || []) { if (await this.join(run, q)) break; if (!this.alive(run)) return; }
        if (ok && !this.lobby && this.mode !== 'fill') { ok = await this.open(); if (!this.alive(run)) return this.leave(); }
      }
      this.tell_state();
      if (asked) errors = ok ? 0 : errors + 1;
      if (errors >= 5) return this.stop(run, '配對服務沒有回應，請檢查網路後再試。');
      await this.env.wait(this.m('poll') * (1 + errors));
    }
  }
  tell_state() {
    this.on.changed(this.mode === 'fill' ? this.lobby ? '找到空位，等待戰場回應' : '目前沒有空位，繼續等待' : this.apart && this.joined <= 1 ? '其他房間只收手機玩家，正在等其他人' : this.size === 2 ? this.joined < 2 ? '正在尋找對手' : '找到對手，等待回應'
      : this.distant && this.joined <= 1 ? '附近沒有人在配對，正在找更遠的玩家'
      : this.crowded && this.joined <= 1 ? '其他房間的這位英雄已額滿，換英雄會更快' : `已加入 ${this.joined}／${this.size} 位玩家`);
  }

  // ---------- the lobby
  tags() { return { string_key1: this.mode, string_key2: this.rules, string_key3: this.tagged[0] || '-', number_key1: '' + Math.floor(this.now()), number_key5: '0', number_key3: '' + this.tagged[1], number_key4: '' + this.tagged[2], number_key6: '' + this.tagged[3], number_key7: '' + place() }; }
  data() { return { card: JSON.stringify(this.card) }; }
  async open() {
    this.seen.clear(); this.late.clear(); this.tagged = this.roomFor([this.mine()]);
    this.lobby = await this.create(this.size, this.tags(), this.data()); this.host = !!this.lobby; this.joined = 1; this.beat = this.elapsed; return this.host;
  }
  async find() {
    let where = `string_key1 eq '${this.mode}' and string_key2 eq '${this.rules}' and number_key1 ge ${Math.floor(this.now() - this.conf.fresh)} and lobby/membershipLock eq 'Unlocked' and lobby/memberCountRemaining gt 0`;
    if (this.mode === 'fill') where += ' and number_key2 gt 0'; else if (this.all()) where += ' and number_key4 ge 1';
    const r = await this.call('FindLobbies', { Filter: where, Pagination: { PageSizeRequested: 20 } }); if (!r.data) return null;
    const there = q => Math.max(q.CurrentPlayers || 1, +(q.SearchData?.number_key3 || 0)), out = [], own = mix([this.card]), reach = this.conf.near.reduce((n, [s, h]) => this.elapsed >= s ? h : n, 0); this.crowded = this.apart = this.distant = false;
    for (const q of r.data.Lobbies || []) {
      if (q.LobbyId === this.lobby || this.skip.has(q.LobbyId) || !q.Owner || q.Owner.Id === this.me.Id || this.env.blocked(q.Owner.Id)) continue;
      if (clash(own, +(q.SearchData?.number_key6 || 0))) { this.apart = true; continue; }
      if (this.picky() && (q.SearchData?.string_key3 || '').split(',').includes(this.card.hero)) { this.crowded = true; continue; }
      if (far(q) > reach) { this.distant = true; continue; }
      // whoever waits with fewer people moves to the others; among equals only the one with the larger number, or they would swap places for ever
      const n = there(q); if (this.lobby && (n < this.joined || n === this.joined && q.LobbyId > this.lobby)) continue;
      q.there = n; out.push(q);
    }
    shuffle(out); if (this.mode !== 'fill') out.sort((a, b) => b.there - a.there || far(a) - far(b)); return out.slice(0, 3);
  }
  forget() { this.lobby = ''; this.host = false; this.joined = 1; this.people = [this.card]; }
  leave() { const id = this.lobby; this.forget(); if (id) this.call('LeaveLobby', { LobbyId: id, MemberEntity: this.me }); }
  async join(run, q) {
    if (this.lobby) this.leave();
    const r = await this.call('JoinLobby', { ConnectionString: q.ConnectionString, MemberEntity: this.me, MemberData: { ...this.data(), b: '' + Math.floor(this.now()) } }); if (!r.data) return false;
    this.lobby = r.data.LobbyId || q.LobbyId || ''; this.host = false; if (!this.alive(run)) { this.leave(); return false; }
    this.joined = Math.max(2, q.there + 1); this.beat = this.sign = this.elapsed; this.pulse = this.said = ''; return true;
  }

  // ---------- waiting
  async waitAsHost(run, l) {
    const out = await this.sortOut(run, l); if (!this.alive(run)) return true;
    l.Members = l.Members.filter(m => !out.includes(m.MemberEntity.Id));
    const units = this.units(l); this.joined = count(units); this.see(l);
    if (l.Members.length >= this.size && (!this.all() || this.agreed(l))) return await this.beginAsHost(run, l);
    const full = this.roomFor(units);
    if (full.join('|') !== this.tagged.join('|') || this.elapsed - this.beat > this.m('heartbeat')) { this.tagged = full; this.beat = this.elapsed; await this.call('UpdateLobby', { LobbyId: this.lobby, SearchData: this.tags(), LobbyData: { beat: '' + Math.floor(this.now()) } }); }
    return false;
  }
  cardOf(l, i) { return i === this.me.Id ? this.card : this.env.trim(read(member(l, i), 'card')); }
  see(l) { this.people = ids(l).map(i => this.cardOf(l, i)); }
  /** A full party starts only once every guest has said yes to exactly these people. */
  agreed(l) { const c = this.crew(l); return ids(l).every(i => i === this.me.Id || (member(l, i).yes || '') === c); }
  crew(l) { return md5(ids(l).sort((a, b) => a < b ? -1 : a > b ? 1 : 0).join(',')).slice(0, 12); }
  mine() { return { g: '', n: 1, ids: [this.me.Id], heroes: [this.card.hero], mix: mix([this.card]) }; }
  /** The people of a lobby as units: somebody alone, or a group that must not be torn apart. n counts everybody of a group, ids those who have arrived. */
  units(l) {
    const out = [this.mine()], by = Object.create(null); // the names come from other people
    for (const i of ids(l)) {
      if (i === this.me.Id) continue;
      const g = this.all() ? String(member(l, i).g || '') : '', [id, k] = g.split(':'), hero = String(read(member(l, i), 'card').hero || ''), who = mix([this.cardOf(l, i)]);
      if (by[id] && by[id].ids.length < by[id].n) { by[id].ids.push(i); by[id].heroes.push(hero); by[id].mix |= who; continue; }
      const n = g.includes(':') && !by[id] ? Math.min(Math.max(parseInt(k) || 1, 1), this.team()) : 1, u = { g: id, n, ids: [i], heroes: [hero], mix: who };
      if (n > 1) by[id] = u; out.push(u);
    }
    return out;
  }
  fits(units) { return pack(units, this.kind().teams, this.team(), this.picky()).length > 0; }
  /** What people who are searching have to know: heroes there is no place for, places taken, largest group that still fits, and who is there. */
  roomFor(units) {
    const who = units.reduce((s, u) => s | u.mix, 0); if (!this.all()) return ['', count(units), 0, who];
    const more = (n, heroes) => this.fits([...units, { g: '', n, ids: [], heroes }]); let n = this.team(); while (n > 0 && !more(n, [])) n--;
    return [this.picky() ? [...new Set(units.flatMap(u => u.heroes))].filter(h => !more(1, [h])).join(',') : '', count(units), n, who];
  }
  /** Puts out whoever is blocked, has stopped giving signs of life, belongs to a group that does not turn up, or cannot be put on any team. A group goes as a whole. */
  async sortOut(run, l) {
    const out = [], stay = [];
    for (const u of this.units(l)) {
      let bad = u.ids.some(i => i !== this.me.Id && this.env.blocked(i)) || stay.some(s => clash(s.mix, u.mix));
      if (this.all()) {
        for (const i of u.ids) { const b = String(member(l, i).b || ''), s = this.seen.get(i); if (!s || s[0] !== b) this.seen.set(i, [b, this.elapsed]); if (i !== this.me.Id && this.elapsed - this.seen.get(i)[1] > this.m('silent')) bad = true; }
        if (u.ids.length === u.n) this.late.delete(u.g); else if (stay.length) { if (!this.late.has(u.g)) this.late.set(u.g, this.elapsed); bad ||= this.elapsed - this.late.get(u.g) > this.m('gather'); }
        if (stay.length && !bad && !this.fits([...stay, u])) bad = true;
      }
      if (bad) out.push(...u.ids.filter(i => i !== this.me.Id)); else stay.push(u);
    }
    for (const i of out) { await this.remove(i); if (!this.alive(run)) return out; }
    return out;
  }
  /** Seats go round the teams: place i of team t is seat i * teams + t. The host always has seat 0. */
  seatOrder(units) { const T = pack(units, this.kind().teams, this.team(), this.picky()).map(t => t.flatMap(u => u.ids)), out = []; for (let i = 0; i < this.team(); i++) for (const t of T) if (i < t.length) out.push(t[i]); return out; }
  /** The host closes the door and names everybody's card, then seed and seats; that is the sign for the guests. */
  async beginAsHost(run, l) {
    const seats = this.seatOrder(this.units(l)); if (seats.length !== this.size) return false;
    const d = {}, cards = seats.map((i, n) => { d['c' + n] = JSON.stringify(bare(i === this.me.Id ? this.card : this.env.trim(read(member(l, i), 'card')))); return read(d, 'c' + n); }), seed = Math.random() * 0x40000000 | 0;
    let r = await this.call('UpdateLobby', { LobbyId: this.lobby, MemberEntity: this.me, MemberData: d }); if (!this.alive(run)) return true;
    if (r.data) r = await this.call('UpdateLobby', { LobbyId: this.lobby, MembershipLock: 'Locked', LobbyData: { seed: '' + seed, seats: JSON.stringify(seats) } }); if (!this.alive(run)) return true;
    if (!r.data) return false; this.rings = this.ringsOf(l, seats); this.beginMatch(0, seed, seats, cards); return true;
  }
  async waitAsGuest(run, l) {
    const theirs = l.SearchData?.string_key2 || this.rules; if (theirs !== this.rules && (theirs + this.rules).includes('-live-')) { this.stop(run, '遊戲設定剛剛更新，請重新配對。'); return true; }
    const d = notes(l), host = l.Owner?.Id || '';
    if (d.seats !== undefined) {
      let seats; try { seats = JSON.parse(d.seats); } catch {}
      if (Array.isArray(seats) && seats.length > 1 && seats.length <= this.size && seats[0] === host && seats.includes(this.me.Id)) { const hd = member(l, host); this.rings = this.ringsOf(l, seats); this.beginMatch(seats.indexOf(this.me.Id), parseInt(d.seed) || 0, seats, seats.map((_, i) => read(hd, 'c' + i))); return true; }
      this.giveUp(l); return false;
    }
    this.see(l); this.joined = Math.max(l.Members.length, parseInt(l.SearchData?.number_key3) || 0);
    if (!ids(l).includes(this.me.Id) || ids(l).some(this.env.blocked)) { this.giveUp(l); return false; }
    if ((d.beat || '') !== this.pulse) { this.pulse = d.beat || ''; this.beat = this.elapsed; }
    if (!host || !ids(l).includes(host) || this.elapsed - this.beat > this.m('answer')) this.giveUp(l);
    else if (this.all()) {
      const yes = l.Members.length >= this.size ? this.crew(l) : '';
      if (yes && yes !== this.said || this.elapsed - this.sign > this.m('silent') / 3) { this.sign = this.elapsed; if ((await this.call('UpdateLobby', { LobbyId: this.lobby, MemberEntity: this.me, MemberData: { b: '' + Math.floor(this.now()), yes } })).data) this.said = yes; }
    }
    return false;
  }
  /** Fill: the match has a place for us when it writes our id into its lobby. */
  waitForPlace(l) {
    if (ids(l).includes(this.me.Id)) { if (this.place(l).id) { this.begin({ fill: true, card: this.card }); return true; } if (this.elapsed - this.beat <= this.m('answer')) return false; }
    this.giveUp(l); return false;
  }
  place(l) { const d = notes(l); for (const k in d) if (k[0] === 'a') { const v = read(d, k); if (v.id === this.me.Id) return v; } return {}; }
  giveUp(l) { this.skip.add(l.LobbyId); this.leave(); }
  begin(cfg) { this.state = 'paired'; this.out = {}; this.on.found({ ...cfg, ice: [...this.conf.ice, ...this.env.relay()], limit: this.conf.link_limit * 1000 }); }
  /** Frame around the portrait of every seat, only to be shown (duel.gd, _rings_of). */
  ringsOf(l, seats) { return seats.map(i => (i === this.me.Id ? this.card : this.env.trim(read(member(l, i), 'card'))).frame || ''); }
  beginMatch(seat, seed, seats, cards) {
    if (this.rules !== this.env.rules() && this.off.join() === this.env.disabled().join()) return this.stop(this.run, '英雄數值剛剛調整，請重新配對。');
    if (this.off.join() !== this.env.disabled().join() || !this.kind().random && cards.some(c => this.off.includes(c.hero))) return this.stop(this.run, '英雄維護設定已更新，請重新配對。');
    this.seats = seats; this.begin({ disabled_heroes: this.off, seat, seed, cards, rings: this.rings, ids: seats, mode: this.m('match'), party: this.all() });
  }

  // ---------- notes
  /** A note for the player at a seat. A guest writes to its own member data, the host has one lobby value per guest. */
  tell(to, note) { if (this.state !== 'paired' || !this.lobby) return; const s = JSON.stringify(note); if (s.length <= NOTE) this.out[this.host ? 'a' + to : 'n'] = s; }
  /** Passes notes both ways until the match begins or everybody has been heard. deliver(seat, note) is called once per seat. */
  async watch(deliver) {
    const run = this.run, heard = new Set(), on = () => this.alive(run) && this.state === 'paired' && this.lobby;
    while (on()) {
      if (Object.keys(this.out).length) {
        const d = { ...this.out }, r = await this.call('UpdateLobby', this.host ? { LobbyId: this.lobby, LobbyData: d } : { LobbyId: this.lobby, MemberEntity: this.me, MemberData: d }); if (!on()) return;
        if (r.data) for (const k in d) if (this.out[k] === d[k]) delete this.out[k];
      }
      if (heard.size < (this.host ? this.seats.length - 1 : 1)) {
        const l = await this.look(); if (!on()) return;
        if (l) for (const s of this.host ? this.seats.keys() : [0]) {
          if (heard.has(s) || this.host && s === 0) continue;
          const n = this.host ? read(member(l, this.seats[s]), 'n') : this.mode === 'fill' ? this.place(l).n || {} : read(notes(l), 'a' + this.seats.indexOf(this.me.Id));
          if (Object.keys(n).length) { heard.add(s); deliver(s, n); }
        }
      }
      await this.env.wait(this.conf.signal_poll);
    }
  }
  /** The devices are connected, or the match is over: the lobby is no longer needed. */
  finish() { this.cancel(); }
}

/** Offers the free places of a running match to people who search with "fill". Runs where the host of the match is; the match page says how many places a bot holds and who must not come back. */
export class Places extends Lobby {
  constructor(env, asked) { super(env); this.asked = asked; this.n = 0; this.ban = []; this.mix = 0; this.in = new Map(); this.out = {}; this.busy = false; }
  offer(n, ban, who = 0) { this.n = n; this.ban = ban; this.mix = who; if (!this.busy) this.rules = this.env.rules(); if (n > 0 && !this.busy) this.loop(this.run); }
  close() { this.run++; this.n = 0; this.busy = false; this.in.clear(); this.out = {}; const id = this.lobby; this.lobby = ''; if (id) this.call('LeaveLobby', { LobbyId: id, MemberEntity: this.me }); }
  answer(id, note) { const s = this.in.get(id); if (!s) return; const v = JSON.stringify({ id, n: note }); if (v.length <= NOTE) this.out[s.k] = v; }
  free() { return Math.max(0, Math.min(this.n - this.in.size, 3 - this.in.size)); }
  tags() { return { string_key1: 'fill', string_key2: this.rules, string_key3: '-', number_key1: '' + Math.floor(this.now()), number_key2: '' + this.free(), number_key6: '' + this.mix, number_key7: '' + place() }; }
  get state_() { return this.free() + ':' + this.mix; }
  async loop(run) {
    this.busy = true; const F = this.conf.modes.fill, wait = this.env.wait; let beat = -1000, shown = '';
    while (!await this.enter()) { if (!this.alive(run)) return; await wait(10); if (!this.alive(run)) return; }
    while (this.alive(run) && (this.n > 0 || this.in.size)) {
      if (!this.lobby) {
        this.in.clear(); this.out = {}; const made = await this.create(10, this.tags(), {});
        if (!this.alive(run)) { if (made) this.call('LeaveLobby', { LobbyId: made, MemberEntity: this.me }); return; }
        this.lobby = made; shown = this.state_; beat = this.elapsed; if (!made) { await wait(10); continue; }
      }
      let l = await this.look(); if (!this.alive(run)) return;
      if (!l) { await wait(5); if (!this.alive(run)) return; l = await this.look(); if (!this.alive(run)) return; if (!l) { this.lobby = ''; continue; } }
      await this.attend(run, l); if (!this.alive(run)) return;
      if (Object.keys(this.out).length || shown !== this.state_ || this.elapsed - beat > F.heartbeat) {
        const d = { ...this.out }; shown = this.state_; beat = this.elapsed;
        const r = await this.call('UpdateLobby', { LobbyId: this.lobby, SearchData: this.tags(), LobbyData: Object.fromEntries(Object.entries(d).filter(e => e[1] !== null)), LobbyDataToDelete: Object.keys(d).filter(k => d[k] === null) }); if (!this.alive(run)) return;
        if (r.data) for (const k in d) if (this.out[k] === d[k]) delete this.out[k];
      }
      await wait(this.in.size ? this.conf.signal_poll : F.poll);
    }
    if (this.alive(run)) this.close();
  }
  async attend(run, l) {
    let here = ids(l);
    for (const [id, s] of [...this.in]) {
      if (here.includes(id) && this.elapsed - s.t <= this.conf.modes.fill.limit) continue;
      this.out[s.k] = null; this.in.delete(id); // in the match by now, or gone
      if (here.includes(id)) { await this.remove(id); if (!this.alive(run)) return; here = here.filter(i => i !== id); }
    }
    for (const id of here) {
      if (id === this.me.Id) continue;
      if (this.ban.includes(id) || !this.in.has(id) && clash(this.mix, mix([this.env.trim(read(member(l, id), 'card'))]))) { await this.remove(id); if (!this.alive(run)) return; continue; }
      if (!this.in.has(id)) { if (this.free() < 1) continue; const used = [...this.in.values()].map(v => v.k), k = ['a0', 'a1', 'a2'].find(k => !used.includes(k)); this.in.set(id, { k, t: this.elapsed, asked: false }); this.out[k] = JSON.stringify({ id }); }
      const s = this.in.get(id), note = read(member(l, id), 'n'); if (Object.keys(note).length && !s.asked) { s.asked = true; this.asked(id, this.env.trim(read(member(l, id), 'card')), note); }
    }
  }
}
