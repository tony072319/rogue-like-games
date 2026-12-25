'use strict';
// 场景零件：桌布、灯光、怪潮、葫芦、招式。
(function (root) {
const D = root.Draw, C = D.C, T = root.Tile, A = root.Army, S = root.Soldier, TAU = 6.2832, H = T.hash;
const cl = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, u) => a + (b - a) * u;
const EA = { out: u => 1 - (1 - u) ** 3, in: u => u * u * u, io: u => u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2, back: u => 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2 };
const pin = (n, x, y, o) => D.spr(n, x, y, { ax: 0, ay: 0, top: 1, ...o });

// ---- 桌布：呢子纹，隔一段印一个淡淡的花色；两边是木头边 ----
let feltK = '', feltA = null;
function felt(o = {}) {
  const W = D.W, Hh = D.H, k = W + 'x' + Hh + (o.rim ? 1 : 0); if (feltK === k) { D.begin(feltA); return } D.begin();
  D.rect(0, 0, W, Hh, C.tb2);
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const v = H((x >> 1) + (y >> 1) * 997); if (v > .93) D.px(x, y, C.tb3); else if (v < .07) D.px(x, y, C.tb1); if ((x + y * 2) % 12 === 0 && (y & 1)) D.px(x, y, C.tb1) }
  // 淡淡的大花色，斜着铺
  for (let j = 0; j < 12; j++) for (let i = 0; i < 6; i++) { const x = i * 56 + (j & 1) * 28 - 6, y = j * 52 + 20, m = D.mas('pip' + (i + j & 3)); for (let b = 0; b < m.h * 2; b++) for (let a = 0; a < m.w * 2; a++) if (m.d[(b >> 1) * m.w + (a >> 1)] && (a + b & 1)) D.px(x + a, y + b, C.tb3) }
  if (o.rim) for (const s of [0, 1]) for (let y = 0; y < Hh; y++) for (let x = 0; x < 7; x++) { const xx = s ? W - 1 - x : x, v = H((y / 23 | 0) * 7 + s * 77 + x * 13); D.px(xx, y, x === 6 ? C.ink : x === 5 ? C.w3 : x === 0 ? C.w0 : v > .8 ? C.w0 : v > .5 ? C.w2 : C.w1) }
  feltA = D.grab(); feltK = k;
}
// ---- 怪潮：一层一层往下压，越靠后越暗越小 ----
const COMMON = ['t1', 't2', 's5', 'w1', 'w8', 'w5', 't1', 't2', 's5', 'w8', 's2', 'w5', 't1', 's5'];
// 生成一群：area(x,y)＝这儿站不站得下（0..1）；返回 [{k,x,y,ph,z}]
function crowd(seed, x0, y0, x1, y1, o = {}) {
  const out = [], dx = o.dx || 15, dy = o.dy || 12; let n = 0; for (let y = y0, j = 0; y < y1; y += dy, j++) for (let x = x0 + (j & 1) * dx / 2; x < x1; x += dx) { const h = H(seed * 7919 + n * 13), h2 = H(seed * 31 + n * 101), h3 = H(seed + n * 57); n++; const X = x + (h - .5) * 7, Y = y + (h2 - .5) * 6; if (o.area && h3 > o.area(X, Y)) continue; const q = H(n * 3 + seed * 17); out.push({ k: q > .975 ? 'zh' : q > .955 ? 'ba' : COMMON[(q * 997 | 0) % COMMON.length], x: X, y: Y, ph: h2 * 7 + h, z: 1 }) } return out;
}
const horde = (list, t, o = {}) => { list.sort((a, b) => a.y - b.y); for (const m of list) T.draw(m.k, m.x, m.y, { t, ph: m.ph, z: m.z, rot: m.rot, sc: m.sc, mono: m.mono, up: m.up, still: m.still, ...o }) };

// ---- 葫芦：两个圆肚子，红漆描金 ----
function gourd() {
  const n = 'gourd'; if (D.has(n)) return n; const w = 72, h = 104, cx = 36, B = [[33, 72, 31], [34, 33, 19]]; // 下肚子、上肚子
  return D.make(n, w, h, p => {
    const ins = (x, y) => { const a = Math.hypot(x - cx, (y - 71) * 1.04) - 30, b = Math.hypot(x - cx, (y - 32) * 1.02) - 18, k = 7; const hh = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - hh * hh * k * .25 }; // 圆滑地连成一个
    const neck = (x, y) => y > 4 && y < 18 && Math.abs(x - cx) <= 6 - (y < 8 ? -1 : 0);
    const on = (x, y) => ins(x, y) < 0 || neck(x, y);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!on(x, y)) { if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) p(x, y, C.ink); continue }
      const low = y > 50, c0 = low ? [cx, 71, 30] : [cx, 32, 18], nx = (x - c0[0]) / c0[2], ny = (y - c0[1]) / c0[2], l = -nx * .62 - ny * .62 + Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) * .55, d = ((x * 7 + y * 13) % 16) / 16 * .16;
      let c = l + d > 1.0 ? C.fa4 : l + d > .82 ? C.fa3 : l + d > .5 ? C.fa2 : l + d > .12 ? C.fa1 : l + d > -.28 ? C.tr0 : C.xr0;
      if (neck(x, y) && y < 17) c = y < 8 ? (x < cx ? C.g2 : C.g1) : x < cx - 2 ? C.g2 : x < cx + 3 ? C.g1 : C.g0;
      p(x, y, c) }
    // 腰上的金绳
    for (let y = 47; y <= 52; y++) for (let x = 0; x < w; x++) if (on(x, y)) p(x, y, y === 47 || y === 52 ? C.ink : (x + y) % 5 < 2 ? C.g0 : (x + y) % 5 === 2 ? C.g2 : C.g1);
    // 肚子上的金圈和“收”字的位置
    for (let y = 40; y < 104; y++) for (let x = 0; x < w; x++) { const r = Math.hypot(x - cx, y - 74); if (r < 17.5 && r >= 15.5) p(x, y, x + y < 108 ? C.g2 : C.g1); else if (r < 15.5) p(x, y, r > 14.4 ? C.ink : C.xr1) }
  });
}
// 大字：把任意一张黑白图（0/1）描成金字、红字。放在 big.js 里

// ---- 刀光：一弯月牙 ----
function slash(x, y, r, a, span, w, cols, u = 1) { const n = Math.ceil(r * span * 1.6); for (let i = 0; i <= n; i++) { const q = i / n, th = a + span * q, k = Math.sin(Math.min(1, q * 1.08) * 3.1416) ** .8 * w * u; for (let j = 0; j < k; j++) { const rr = r - j; D.px(x + Math.cos(th) * rr, y + Math.sin(th) * rr * .82, j < 1 ? cols[0] : j < k * .45 ? cols[1] : cols[2], 1) } } }
// 碎掉的麻将：两半加几粒渣
function broken(k, x, y, u, seed = 1, top) { const n = T.make(k, 1), m = D.mas(n), s = H(seed) - .5, up = Math.sin(Math.min(1, u) * 3.1416) * (14 + H(seed + 3) * 12), o = { top }; const cut = 8; for (const d of [-1, 1]) D.spr(n, x + d * (4 + u * 13) + s * 8, y - 9 - up + u * 5, { ax: d < 0 ? cut / 2 : (m.w + cut) / 2, ay: m.h / 2, rot: d * (u * 2.4 + .3) + s, cut: d < 0 ? [0, 0, cut, m.h] : [cut, 0, m.w, m.h], ...o }); for (let i = 0; i < 6; i++) { const a = H(seed * 9 + i) * TAU, r = u * (10 + H(seed + i * 5) * 16); D.rect(x + Math.cos(a) * r, y - 10 - up * .7 + Math.sin(a) * r * .7 + u * u * 10, 1 + (i & 1), 1, i % 3 ? C.iv2 : C.jd2, 1) } }
// 铜钱
D.make('coin', 7, 7, p => ['..kkk..', '.kGggk.', 'kGgkggk', 'kgkkkqk', 'kggkgqk', '.kgqqk.', '..kkk..'].forEach((r, y) => { for (let x = 0; x < 7; x++) { const c = { k: C.ink, G: C.g2, g: C.g1, q: C.g0 }[r[x]]; if (c) p(x, y, c) } }));
D.make('coin1', 3, 7, p => ['.k.', 'kGk', 'kGk', 'kgk', 'kgk', 'kqk', '.k.'].forEach((r, y) => { for (let x = 0; x < 3; x++) { const c = { k: C.ink, G: C.g2, g: C.g1, q: C.g0 }[r[x]]; if (c) p(x, y, c) } }));
const coin = (x, y, ph) => { const q = Math.abs(Math.sin(ph * 6.28)); pin(q > .45 ? 'coin' : 'coin1', Math.round(x - (q > .45 ? 3 : 1)), Math.round(y - 3)) };
// 伤害数字：大号的带描边
const dmg = (s, x, y, c, z = 1) => { s = String(s); const w = [...s].length * (z > 1 ? 8 : 6); let X = Math.round(x - w / 2); for (const ch of s) { if (z > 1) { const m = ch === '1' ? null : D.has('N' + ch) ? 'N' + ch : null; const n = m || 'n' + ch, mm = D.mas(n); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, 2]]) pin(n, X + a, y + b + (m ? 0 : 1), { mono: C.ink }); pin(n, X, y + (m ? 0 : 1), { mono: c }); X += mm.w + 1 } else { for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) pin('n' + ch, X + a, y + b, { mono: C.ink }); pin('n' + ch, X, y, { mono: c }); X += 6 } } };
root.Scene = { felt, crowd, horde, gourd, slash, broken, coin, dmg, pin, EA, cl, mix, H, TAU };
})(window);
