'use strict';
// 麻将怪：身子是一块立着的麻将，正面骨白，后背竹绿；筒条万字就是脸。
(function (root) {
const D = root.Draw, C = D.C;
const CH = { K: 'ink', W: 'wht', R: 'tr1', r: 'tr0', o: 'tr2', G: 'gn1', g: 'gn0', l: 'gn2', B: 'bu1', b: 'bu0', c: 'bu2', Y: 'g1', y: 'g2', h: 'g0', i: 'iv1', j: 'iv0' };
// 小脸：11×12
const F = {
  t1: ['....GGG....', '..GGWWWGG..', '.GWWRRRWWG.', '.GWRKKKRWG.', 'GWRKWWKKRWG', 'GWRKWWKKRWG', 'GWRKKKKKRWG', '.GWRKKKRWG.', '.GWWRRRWWG.', '..GGWWWGG..', '....GGG....', '...K.K.K...'],
  t2: ['K.........K', 'KKK.....KKK', '..KK...KK..', '.GGG...BBB.', 'GWWWG.BWWWB', 'GWKKG.BKKWB', 'GWKKG.BKKWB', '.GGG...BBB.', '...........', '.KKKKKKKKK.', '.KWKWKWKWK.', '..KKKKKKK..'],
  t3: ['BBB.....KK.', 'BWWB..KKK..', 'BWKB.KK....', '.BBRRR.....', '...RWWWR...', '...RWKKR...', '...RWKKR...', '....RRRGGG.', '.KKKK.GWWWG', '.KWKW.GWKKG', '.KKKK.GWKKG', '.......GGG.'],
  t5: ['KK.......KK', '.KKK...KKK.', 'BBBB...GGGG', 'BWKB...GKWG', 'BWKB...GKWG', '.BB..R..GG.', '....RoR....', '.....R.....', 'GG.......BB', 'GGKKKKKKKBB', 'GGKWKWKWKBB', '.G.KKKKK.B.'],
  t7: ['GGG........', 'GWGGGG.....', 'GGGGWGGGG..', '...GGGGWG..', 'KK....GGG..', '.RRR...RRR.', 'RWKKR.RKKWR', 'RWKKR.RKKWR', '.RRR...RRR.', '...........', '..KKKKKKK..', '..KWKWKWK..'],
  t9: ['BBB.BBB.BBB', 'BWB.BWB.BWB', 'BKB.BKB.BKB', '.B...B...B.', 'RRR.RRR.RRR', 'RWR.RWR.RWR', 'RKR.RKR.RKR', '.R...R...R.', 'GGG.GGG.GGG', 'GWG.GWG.GWG', 'GKG.GKG.GKG', '.G...G...G.'],
  s2: ['K.........K', 'KKK.....KKK', '.KKK...KKK.', '.WWKK.KKWW.', '.WKKK.KKKW.', '.WKKGGGKKW.', '....GlG....', '.....G.....', '....GlG....', '..KKGlGKK..', '..KWKGKWK..', '...KKKKK...'],
  s5: ['KK.......KK', '.KKK...KKK.', '..WK...KW..', '..KK...KK..', '...........', 'KKKKKKKKKKK', 'KGKGKRKGKGK', 'KlKlKoKlKlK', 'KGKGKRKGKGK', 'KgKgKrKgKgK', '.KKKKKKKKK.', '...........'],
  w1: ['KKKKKKKKKKK', 'KKKKKKKKKKK', '..WW...WW..', '..WK...KW..', '...........', '.RRRRRRRRR.', '....RR.....', '....RRRRR..', '...RR...R..', '...R...RR..', '..RR..RR...', '.RR...R....'],
  w8: ['...KK.KK...', '..KK...KK..', '.KK.....KK.', 'KK.WK.KW.KK', 'K..KK.KK..K', '...........', '.RRRRRRRRR.', '....RR.....', '....RRRRR..', '...RR...R..', '..RR...RR..', '.RR..RRR...'],
  w5: ['KK.......KK', '.KK.....KK.', '..KWK.KWK..', '..KKK.KKK..', '...........', '.RRRRRRRRR.', '....RR.....', '....RRRRR..', '...RR...R..', '...R....R..', '..RR...RR..', '.RR..RRR...'],
  zh: ['.....R.....', '.....R.....', 'KKRRRRRRRKK', '.KKR.R.RKK.', '.RWK.R.KWR.', '.RKK.R.KKR.', '.R...R...R.', '.RRRRRRRRR.', '.....R.....', '.....R.....', '.....R.....', '.....r.....'],
  fa: ['.G..G..G...', '.GWKG.WKG..', 'G.KKG.KK...', 'GGGGGGGGGGG', '...G.......', '...GGGGGG..', '..GgG...G..', '..G.gG.G...', '.Gg...G....', '.G..GG.GG..', 'G.GG.....GG', '...........'],
  ba: ['BBBBBBBBBBB', 'B.........B', 'B.KK...KK.B', 'B.KK...KK.B', 'B.KK...KK.B', 'B..K...K..B', 'B.........B', 'B....K....B', 'B...KKK...B', 'B....K....B', 'B.........B', 'BBBBBBBBBBB'],
  do: ['.....K.....', '.KKKKKKKKK.', '.....K.....', '.KKKKKKKKK.', '.KRK.K.KRK.', '.KKKKKKKKK.', '.K...K...K.', '.KKKKKKKKK.', '...KKKKK...', '..KK.K.KK..', '.KK..K..KK.', 'KK...K...KK'],
  be: ['...K...K...', '...K...K...', '...K...K..K', 'KKKK...KKK.', '.RWK...KWR.', '.RRK...KRR.', '...K...K...', 'KKKK...K...', '...K...K..K', '...K...K..K', '...K...KKKK', '...........'],
};
// 整数倍放大，顺着边角磨圆（scale2x）
function x2(a, w, h) { const o = new Uint8Array(w * h * 4), at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : a[y * w + x]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = at(x, y), A = at(x, y - 1), B = at(x + 1, y), L = at(x - 1, y), U = at(x, y + 1), k = y * 2 * w * 2 + x * 2; o[k] = L === A && L !== U && A !== B ? A : p; o[k + 1] = A === B && A !== L && B !== U ? B : p; o[k + w * 2] = U === L && U !== B && L !== A ? L : p; o[k + w * 2 + 1] = B === U && B !== A && U !== L ? U : p } return o }
const face = (k, z) => { const n = 'tf_' + k + z; if (D.has(n)) return D.mas(n); let w = 11, h = 12, a = new Uint8Array(w * h); F[k].forEach((r, y) => { for (let x = 0; x < w; x++) a[y * w + x] = CH[r[x]] ? C[CH[r[x]]] : 0 }); if (z === 2 || z === 4) { a = x2(a, w, h); w *= 2; h *= 2 } if (z === 4) { a = x2(a, w, h); w *= 2; h *= 2 } if (z === 3) { const b = new Uint8Array(w * h * 9), t = x2(x2(a, w, h), w * 2, h * 2); for (let y = 0; y < h * 3; y++) for (let x = 0; x < w * 3; x++) b[y * w * 3 + x] = t[Math.min(h * 4 - 1, Math.round(y * 4 / 3 + .17)) * w * 4 + Math.min(w * 4 - 1, Math.round(x * 4 / 3 + .17))]; a = b; w *= 3; h *= 3 } D.make(n, w, h, p => { for (let i = 0; i < a.length; i++) if (a[i]) p(i % w, i / w | 0, a[i]) }); return D.mas(n) };
// 身子：z＝脸放大几倍。back＝竹背那道边多厚
const DIM = z => ({ w: 11 * z + 4 + (z > 1 ? 2 : 0), top: 2 + z, h: 12 * z + 3 + (z > 1 ? 2 : 0) });
function make(k, z = 1) {
  const n = 'tile_' + k + z; if (D.has(n)) return n; const { w, top, h } = DIM(z), H = top + h, f = face(k, z), fx = (w - f.w) >> 1, fy = top + ((h - f.h) >> 1);
  const a = new Uint8Array(w * H), set = (x, y, c) => { if (x >= 0 && y >= 0 && x < w && y < H) a[y * w + x] = c }; const rr = z > 1 ? 2 : 1;
  for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
    const cx = Math.min(x, w - 1 - x), cy = Math.min(y, H - 1 - y); if (cx + cy < rr) continue; const edge = cx === 0 || cy === 0 || cx + cy === rr;
    let c; if (edge) c = C.ink; else if (y < top) c = y === 1 ? C.jd3 : y < top - 1 ? C.jd2 : C.jd1; else { const v = y - top; c = v === 0 ? C.iv3 : x === 1 ? C.iv3 : x >= w - 2 - (z > 2 ? 1 : 0) ? C.iv1 : y >= H - 2 - (z > 1 ? 1 : 0) ? C.iv1 : y === H - 3 - (z > 1 ? 1 : 0) && x > w - 5 ? C.iv1 : C.iv2 }
    set(x, y, c);
  }
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const e = f.d[y * f.w + x]; if (e) set(fx + x, fy + y, e) }
  // 存成四倍大的底稿，歪着画也不烂
  const b = x2(x2(a, w, H), w * 2, H * 2); D.MAS[n] = { w, h: H, s: 4, d: b }; return n;
}
// 幺鸡：会飞的那只
const BIRD = [
  ['........KK......', '......KKRRK.....', '.....KRRRoRK....', '....KRRWWRRKK...', '....KRRWKRRKYK..', '....KGRRRRKYYYK.', '...KGlGRRKKKYK..', 'KK.KGllGGGGKKK..', 'KBKKGlllGGGGK...', '.KBBKGllGGGGK...', '..KBcKGGGGGK....', '...KKKKGGGK.....', '....KgKKYKYK....', '.....KK.K.K.....'],
  ['........KK......', '......KKRRK.....', '.....KRRRoRK....', '....KRRWWRRKK...', '....KRRWKRRKYK..', 'KKK.KGRRRRKYYYK.', 'KBBKGlGRRKKKYK..', '.KBcBKlGGGGKKK..', '..KBcBKlGGGGK...', '...KBBKlGGGGK...', '....KKGGGGGK....', '...KKKKGGGK.....', '....KgKKYKYK....', '.....KK.K.K.....'],
];
const bird = i => { const n = 'tile_bird' + i; if (D.has(n)) return n; const g = BIRD[i], w = 16, h = g.length, a = new Uint8Array(w * h); g.forEach((r, y) => { for (let x = 0; x < w; x++) a[y * w + x] = CH[r[x]] ? C[CH[r[x]]] : 0 }); D.MAS[n] = { w, h, s: 4, d: x2(x2(a, w, h), w * 2, h * 2) }; return n };
const hash = n => { let x = Math.imul(n + 7, 0x9E3779B1); x ^= x >>> 15; return (Math.imul(x, 0x85EBCA6B) >>> 0) / 4294967296 };
// 画一个怪：(x,y)＝脚底正中。o＝{t, z, ph, hop 蹦不蹦, rot, map, mono, melt, up}
function draw(k, x, y, o = {}) {
  const z = o.z || 1, t = o.t || 0, ph = o.ph || 0, q = ((t * (o.sp || 2.2) + ph) % 1 + 1) % 1, still = o.still;
  if (k === 'bird') { const n = bird(Math.sin((t * 5 + ph) * 6.28) > 0 ? 1 : 0), up = (o.up == null ? 16 : o.up) + Math.sin((t * 1.3 + ph) * 6.28) * 2; if (!o.noshadow) shade(x, y, 5 * z, .6); D.spr(n, x, y - up, { flip: o.flip, sc: o.sc || 1, rot: o.rot, map: o.map, mono: o.mono, melt: o.melt, top: o.top }); return }
  const n = make(k, z), m = D.mas(n), leg = z === 1 ? 2 : 2 + z; let up = 0, sx = 1, sy = 1, rot = o.rot || 0;
  if (!still) { const s = Math.sin(q * 3.1416); up = s * (3 + z); if (q < .12 || q > .9) { sx = 1.1; sy = .9 } else if (q > .2 && q < .5) { sx = .95; sy = 1.06 } rot += (hash(ph * 997 | 0) - .5) * .16 + Math.sin((t * 1.1 + ph) * 6.28) * .05 }
  up += o.up || 0; if (!o.noshadow) shade(x, y, m.w * .55 * (1 - Math.min(.5, up / 40)), .8);
  // 两只脚
  const fy = y - up * .7; if (!o.noleg) for (const d of [-1, 1]) { const lx = x + d * m.w * .22, lift = !still && (d > 0) === (q > .5) ? 1 : 0; if (z > 1) D.rect(lx - z - 1, fy - leg - lift, z * 2 + 2, leg + 1, o.mono || C.ink); D.rect(lx - (z > 1 ? z : 1), fy - leg - lift, z > 1 ? z * 2 : 2, leg + (z > 1 ? 0 : 1), o.mono || (z > 1 ? C.jd2 : C.jd0)); D.rect(lx - (z > 1 ? z + 1 : 2), fy - lift, z > 1 ? z * 2 + 2 : 4, z > 1 ? 2 : 1, o.mono || C.ink) }
  if (z === 3 && !o.noarm) { // 大块头：两条竹节胳膊，右手拎根狼牙棒
    const sw = still ? 0 : Math.sin((t * 1.1 + ph) * 6.28) * 2, by = y - up - leg - m.h * .42, L = o.mono || C.jd1, K = o.mono || C.ink, hl = o.mono || C.jd3;
    for (const d of [-1, 1]) { const x0 = x + d * (m.w / 2 - 2), x1 = x + d * (m.w / 2 + 8), y1 = by + 4 + sw * d; D.line(x0, by, x1, y1, 7, K, o.top); if (d > 0 || o.club === 0) D.line(x1, y1, x1 + d * 1, y1 + 8, 7, K, o.top); else D.line(x1, y1, x1 - 1, y1 - 9, 7, K, o.top); D.line(x0, by, x1, y1, 4, L, o.top); if (d > 0 || o.club === 0) D.line(x1, y1, x1 + d, y1 + 8, 4, L, o.top); else D.line(x1, y1, x1 - 1, y1 - 9, 4, L, o.top); D.line(x0, by - 1, x1, y1 - 1, 1, hl, o.top);
      if (d < 0 && o.club !== 0) { const hx = x1 - 1, hy = y1 - 11; D.line(hx + 2, hy + 6, hx - 5, hy - 22, 5, K, o.top); D.line(hx + 2, hy + 6, hx - 2, hy - 8, 3, o.mono || C.w3, o.top); D.line(hx - 3, hy - 10, hx - 7, hy - 25, 10, K, o.top); D.line(hx - 3, hy - 10, hx - 7, hy - 25, 7, o.mono || C.w2, o.top); D.line(hx - 5, hy - 11, hx - 8, hy - 24, 2, o.mono || C.w4, o.top); for (let i = 0; i < 4; i++) { const px = hx - 3 - i * 1.2, py = hy - 11 - i * 4.6; for (const q of [-1, 1]) { D.rect(px + q * 6 - 1, py - 1, 3, 3, K, o.top); D.px(px + q * 6, py, o.mono || C.wht, o.top) } } D.disc(hx, hy + 2, 4.6, K, o.top); D.disc(hx, hy + 2, 3.2, o.mono || C.jd2, o.top) }
      else { D.disc(x1 + d, y1 + 11, 4.6, K, o.top); D.disc(x1 + d, y1 + 11, 3.2, o.mono || C.jd2, o.top) } } }
  D.spr(n, x, y - up - leg, { ax: m.w / 2, ay: m.h, sx, sy, rot, flip: o.flip, map: o.map, mono: o.mono, melt: o.melt, top: o.top });
  return { w: m.w, h: m.h + leg, up };
}
function shade(x, y, w, u = .8) { for (let j = -2; j <= 2; j++) { const k = Math.round(w * Math.sqrt(1 - j * j / 6.5)); D.dith(x - k, y + j, k * 2, 1, C.tb0, u) } }
root.Tile = { draw, make, face, bird, shade, hash, x2, KINDS: Object.keys(F), DIM };
})(window);
