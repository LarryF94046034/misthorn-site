// MD5 of a text. Browsers do not offer it any more, but phones compare the people of a full lobby by it (duel.gd, _crew). Not used to protect anything.
const S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21], K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) | 0);
export function md5(text) {
  const b = new TextEncoder().encode(text), n = b.length, w = new Uint8Array((n + 72 >> 6) * 64); w.set(b); w[n] = 128;
  const d = new DataView(w.buffer); d.setUint32(w.length - 8, n * 8, true); d.setUint32(w.length - 4, n / 2 ** 29, true);
  let h = [0x67452301, 0xefcdab89 | 0, 0x98badcfe | 0, 0x10325476];
  for (let o = 0; o < w.length; o += 64) {
    let [A, B, C, D] = h;
    for (let i = 0; i < 64; i++) {
      const q = i >> 4, f = [B & C | ~B & D, D & B | ~D & C, B ^ C ^ D, C ^ (B | ~D)][q], g = [i, 5 * i + 1, 3 * i + 5, 7 * i][q] & 15, x = A + f + K[i] + d.getInt32(o + g * 4, true) | 0, s = S[q * 4 + i % 4];
      [A, D, C, B] = [D, C, B, B + (x << s | x >>> 32 - s) | 0];
    }
    h = [h[0] + A | 0, h[1] + B | 0, h[2] + C | 0, h[3] + D | 0];
  }
  const o = new DataView(new ArrayBuffer(16)); h.forEach((v, i) => o.setInt32(i * 4, v, true)); return Array.from(new Uint8Array(o.buffer), v => v.toString(16).padStart(2, '0')).join('');
}
