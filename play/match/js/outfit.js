// What a hero wears, short enough for a card. Two forms:
//  a number, five bits per kind, as every card since the first one: enough while each worn piece is among the first 31 of its kind;
//  a text, "w" and two base-36 digits per kind, for everything after that: 1295 pieces per kind. (One number for nine kinds would end at 56.)
// 0 = nothing worn. Same rules as Gear.pack and unpack in godot/town/gear.gd. Match cards never carry the last two kinds, weapons and effects.
export const SLOTS = 36**2-1, KINDS = 9, IN_MATCH = 7;
const WIDE = /^w(?:[0-9a-z]{2}){1,9}$/;
/** What a match may know of a card, whatever was sent. */
export function matchOutfit(v) {
  if (typeof v === 'string') return WIDE.test(v) ? v.slice(0, 1+IN_MATCH*2) : 0;
  return Number.isSafeInteger(v) && v > 0 && v < 32**KINDS ? v % 32**IN_MATCH : 0;
}
/** kinds: per kind its pieces in the order of data/shop.json. Places that mean nothing are skipped. */
export function decode(kinds, value) {
  const v = matchOutfit(value), wide = typeof v === 'string';
  return kinds.map((list,i)=>list[(wide ? parseInt(v.slice(1+i*2,3+i*2)||'0',36) : Math.floor(v/32**i)%32)-1]).filter(Boolean);
}
export function encode(kinds, ids) {
  const n = kinds.map(list=>list.findIndex(([id])=>ids.includes(id))+1);
  if (n.some(d=>d>SLOTS)) throw Error('Accessory exceeds the outfit card range');
  return n.some(d=>d>31) ? 'w'+n.map(d=>d.toString(36).padStart(2,'0')).join('') : n.reduce((s,d,i)=>s+d*32**i,0);
}
