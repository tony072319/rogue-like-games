'use strict';
// 塔怎么歪：一层一个关节，砖是只能顶、不能拉的弹簧。抽掉哪块，塔就往哪边歪；剩下的砖替它多扛一份。
// 全塔的关节一起解，所以会像真的一样扭、晃、越歪越快。这里只管塔，不管分数。
(function (root) {
const BW = 22, BH = 16, SH = 12, L = BH + SH, DEG = Math.PI / 180;
const T = { G: 900, C0: 1.6, DAMP: .032, SNAP: 15, HOLD: 3.4, CRACK: 1 };
const rng = s => { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } };
const px = (K, j) => (j - (K - 1) / 2) * BW;

// o.rows＝每层几块砖（从下往上）；o.off＝每层重心偏多少像素（挂了钟、坐了东西）；o.mass＝每层多重
function make(o = {}) {
  const rows = o.rows || [5, 5, 5, 4, 4, 3, 3], n = rows.length, m = rows.map((k, i) => (o.mass && o.mass[i]) || (i === n - 1 ? 1.1 : .35 + k * .13)), off = o.off || rows.map(() => 0), D = rows.map((k, i) => i === n - 1 ? 18 : 8);
  const l = (k, i) => i < k ? L : D[k], A = [], gv = [], go = [], load = [];
  for (let i = 0; i < n; i++) { A.push([]); for (let j = 0; j < n; j++) { let s = 0; for (let k = Math.max(i, j); k < n; k++) s += m[k] * l(k, i) * l(k, j); A[i].push(s) } let s = 0, w = 0; for (let k = i; k < n; k++) { s += m[k] * l(k, i); w += m[k] } gv.push(T.G * s); load.push(T.G * w); go.push(T.G * m[i] * off[i]) }
  const S = { n, rows, m, D, A, gv, go, load, phi: new Float64Array(n), om: new Float64Array(n), y: new Float64Array(n), th: new Float64Array(n), b: [], t: 0, broken: -1, ev: [], snap: (o.snap || T.SNAP) * DEG, hold: o.hold || T.HOLD, stiff: 1, wind: 0, M: [], R: new Float64Array(n), tq: new Float64Array(n + 1), ks: new Float64Array(n + 1), cd: new Float64Array(n + 1), iron: o.iron || [] };
  for (let r = 0; r < n; r++) { const K = rows[r], c0 = (o.c0 || T.C0) * (K / 5) ** 1.7; S.M.push(new Float64Array(n)); S.b.push([]); let q = 0; for (let j = 0; j < K; j++) { const b = { r, j, p: px(K, j), k: load[r] / (K * c0) * (S.iron.includes(r) ? 6 : 1), s: 0, f: load[r] / K, q: 1, dmg: 0, on: true }; S.b[r].push(b); q += b.k * b.p * b.p } S.cd[r] = q * T.DAMP; S.y[r] = -c0 }
  for (let i = 0; i < 240; i++) step(S, 1 / 60, 9); S.t = 0; S.ev.length = 0; return S;
}
function step(S, dt, extra = 1) {
  const { n, phi, om, A, M, R, tq, ks, cd } = S;
  for (let r = 0; r < n; r++) {
    const th = phi[r] - (r ? phi[r - 1] : 0), row = S.b[r], W = S.load[r]; S.th[r] = th; let y = S.y[r], any = false;
    for (const b of row) if (b.on) any = true; if (!any) { S.broken = r; return }
    for (let q = 0; q < 10; q++) { let g = -W, d = 0; for (const b of row) { if (!b.on) continue; const k = b.k * S.stiff * (1 - b.s * .97) * .5; for (const e of [-7, 7]) { const c = (b.p + e) * th - y; if (c > 0) { g += k * c; d += k } } } if (d < 1e-6) { y -= .5; continue } const s = g / d; y += s; if (Math.abs(s) < 1e-4) break }
    S.y[r] = y; let q = 0, a = 0, b1 = 0, b2 = 0; for (const b of row) { b.f = 0; if (!b.on) continue; const k = b.k * S.stiff * (1 - b.s * .97) * .5; for (const e of [-7, 7]) { const p = b.p + e, c = p * th - y; if (c > 0) { b.f += k * c; q += k * c * p; a += k; b1 += k * p; b2 += k * p * p } } }
    tq[r] = q; ks[r] = a ? Math.max(0, b2 - b1 * b1 / a) : 0;
  }
  tq[n] = 0; ks[n] = 0;
  // 弹簧和阻尼按“下一刻”算（隐式），步子大也不会炸
  for (let i = 0; i < n; i++) {
    const wi = om[i] - (i ? om[i - 1] : 0), wn = i < n - 1 ? om[i + 1] - om[i] : 0, ci = cd[i] * extra, cn = i < n - 1 ? cd[i + 1] * extra : 0;
    let v = S.gv[i] * Math.sin(phi[i]) + S.go[i] * Math.cos(phi[i]) + S.wind * S.gv[i] - tq[i] - ci * wi - dt * ks[i] * wi + tq[i + 1] + cn * wn + dt * ks[i + 1] * wn;
    for (let j = 0; j < n; j++) { const d = phi[i] - phi[j]; M[i][j] = A[i][j] * Math.cos(d); v -= A[i][j] * Math.sin(d) * om[j] * om[j] }
    const hi = dt * ci + dt * dt * ks[i], hn = dt * cn + dt * dt * ks[i + 1]; M[i][i] += hi + hn; if (i) M[i][i - 1] -= hi; if (i < n - 1) M[i][i + 1] -= hn; R[i] = v;
  }
  for (let i = 0; i < n; i++) { const p = M[i][i]; for (let k = i + 1; k < n; k++) { const f = M[k][i] / p; if (!f) continue; for (let j = i; j < n; j++) M[k][j] -= f * M[i][j]; R[k] -= f * R[i] } }
  for (let i = n - 1; i >= 0; i--) { let v = R[i]; for (let j = i + 1; j < n; j++) v -= M[i][j] * R[j]; R[i] = v / M[i][i] }
  for (let i = 0; i < n; i++) { om[i] += R[i] * dt; phi[i] += om[i] * dt }
  S.t += dt; S.worst = 0;
  for (let r = 0; r < n; r++) {
    const nom = S.load[0] / S.rows[0]; for (const b of S.b[r]) if (b.on) { b.q += (b.f / nom - b.q) * Math.min(1, dt * 30); const u = b.f / (S.load[r] / S.rows[r]); if (u > S.hold && !S.iron.includes(r)) { b.dmg += (u - S.hold) * T.CRACK * dt; if (b.dmg >= 1) { b.on = false; S.ev.push({ type: 'crush', b }) } } }
    const th = Math.abs(phi[r] - (r ? phi[r - 1] : 0)) / S.snap; if (th > S.worst) { S.worst = th; S.weak = r } if (th > 1) { S.broken = r; return }
  }
}
// 塔尖在哪、歪了几度
function top(S) { let x = 0, z = BH; for (let i = 0; i < S.n; i++) { const l = i < S.n - 1 ? L : S.D[i]; x += l * Math.sin(S.phi[i]); z += l * Math.cos(S.phi[i]) } return { x, z } }
const lean = S => { const p = top(S); return Math.atan2(p.x, p.z) / DEG };
const copy = S => ({ ...S, phi: S.phi.slice(), om: S.om.slice(), y: S.y.slice(), th: S.th.slice(), b: S.b.map(r => r.map(b => ({ ...b }))), ev: [] });
// 不去管它，接下来会怎样：几秒后断、断的时候歪几度
function ahead(S, sec = 2.4, dt = 1 / 60) { const q = copy(S); for (let t = 0; t < sec; t += dt) { step(q, dt); if (q.broken >= 0) return { t, lean: lean(q), row: q.broken } } return null }
const api = { BW, BH, SH, L, DEG, T, rng, px, make, step, top, lean, copy, ahead };
root.Tower = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
