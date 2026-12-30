// Numbers inside sentences. A sentence is kept with {…} where a number belongs, so it always tells what the tables hold, also after they were changed from afar (tune.js).
// {d} a number, {d%} a share, {d+} what is left with the share on top (130%), {d整} rounded. In Chinese: {n字} a numeral, {x成} tenths, {x半} "half". {a=b} one number for several entries, {a*b} a product.
// The same is written in godot/core/tuning.gd; godot/tests/tuning.gd compares the two.
export const num = x => String(Math.round(x * 100) / 100), pct = x => num(x * 100) + '%';
const ZH = ['', '一', '兩', '三', '四', '五', '六', '七', '八', '九', '十'], tenth = x => ZH[Math.round(x * 1000) / 100];
export const FORM = { '': num, '%': pct, '+': x => num(x * 100 + 100) + '%', 整: x => String(Math.round(x)), 字: x => ZH[x] || ` ${num(x)} `, 成: x => tenth(x) && x !== .2 ? tenth(x) + '成' : ` ${pct(x)} `, 半: x => x === .5 ? '一半' : ` ${pct(x)} ` };
/** Fills a sentence from an entry: names stand for I.v, names with a dot in front for the entry itself. */
export function say(t, I) {
  const of = x => x.split('*').reduce((n, k) => n * (k[0] === '.' ? I[k.slice(1)] : I.v[k]), 1);
  return t.replace(/\{([\w.=*]+)([%+整字成半]?)\}/g, (_, names, f) => [...new Set(names.split('=').map(x => FORM[f](of(x))))].join('、'));
}
