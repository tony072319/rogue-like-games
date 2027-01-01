'use strict';
// 地下：把整张地图先画成一张大底稿（只记颜色编号），挖开一格就重画旁边几格；每一帧从底稿上剪一块下来。
// 露出来的石头只有洞边一圈，再往里就是黑的：想知道里头有什么，只能挖。
(function (root) {
const PX = root.PX || require('./px.js'), { C, BAY, cl } = PX, TS = 24;
// 固定的骰子：同一个格子每次画出来都一样
const hash = (x, y, s = 0) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296 };
const sm = u => u * u * (3 - 2 * u), NZ = new Map();
// 一团一团的软噪声，q 是一团多大
const fog = (x, y, q, s = 0) => { const X = Math.floor(x / q), Y = Math.floor(y / q), u = sm(x / q - X), v = sm(y / q - Y), a = hash(X, Y, s), b = hash(X + 1, Y, s), c = hash(X, Y + 1, s), d = hash(X + 1, Y + 1, s); return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v };

// ---- 石头块的纹样：三层土三种脾气，一张 192 见方，首尾能接上 ----
const Q = 192, LAY = [{ gx: 10, gy: 8, jx: .8, jy: .75, sx: 1, sy: 1.25, gap: 1.25 }, { gx: 16, gy: 6, jx: .9, jy: .55, sx: 1, sy: 2.3, gap: 1.15 }, { gx: 7, gy: 12, jx: .7, jy: .85, sx: 1.9, sy: 1, gap: 1.2 }];
const tex = [];
function rocks(k) {
  if (tex[k]) return tex[k]; const o = LAY[k], nx = Math.round(Q / o.gx), ny = Math.round(Q / o.gy), wx = Q / nx, wy = Q / ny, tone = new Uint8Array(Q * Q), cx = new Int16Array(Q * Q), cy = new Int16Array(Q * Q);
  const pt = (i, j) => { const a = ((i % nx) + nx) % nx, b = ((j % ny) + ny) % ny; return [(i + .5 + (hash(a, b, 11 + k) - .5) * o.jx + (b & 1 ? .5 : 0)) * wx, (j + .5 + (hash(a, b, 12 + k) - .5) * o.jy) * wy, hash(a, b, 13 + k)] };
  for (let y = 0; y < Q; y++) for (let x = 0; x < Q; x++) {
    const I = Math.floor(x / wx), J = Math.floor(y / wy); let d0 = 1e9, d1 = 1e9, p0 = null;
    for (let j = J - 2; j <= J + 2; j++) for (let i = I - 2; i <= I + 2; i++) { const p = pt(i, j), a = (x + .5 - p[0]) * o.sx, b = (y + .5 - p[1]) * o.sy, d = Math.sqrt(a * a + b * b); if (d < d0) { d1 = d0; d0 = d; p0 = p } else if (d < d1) d1 = d }
    const e = d1 - d0, i = y * Q + x; cx[i] = Math.round(p0[0]) - x; cy[i] = Math.round(p0[1]) - y;
    // 缝是黑的；每块石头左上亮、右下暗
    if (e < o.gap) tone[i] = 0; else { const l = ((x - p0[0]) * .5 + (y - p0[1])) / Math.min(wx, wy), v = p0[2] * 1.1 - l * .9 + .35; tone[i] = v > .95 ? 3 : v > .35 ? 2 : 1 }
  }
  return tex[k] = { tone, cx, cy };
}

// ---- 一颗带棱的矿：n 个角，r 多大，c = [深,中,亮,最亮] ----
function gem(p, x, y, r, a, c, sd) {
  const n = 5 + (hash(sd, 1) * 2 | 0), v = []; for (let i = 0; i < n; i++) { const t = a + i / n * 6.283, q = r * (.72 + .42 * hash(sd, i + 2)); v.push([x + Math.cos(t) * q * 1.05, y + Math.sin(t) * q]) }
  const inp = (X, Y) => { let o = 0; for (let i = 0, j = n - 1; i < n; j = i++) { const A = v[i], B = v[j]; if ((A[1] > Y) !== (B[1] > Y) && X < (B[0] - A[0]) * (Y - A[1]) / (B[1] - A[1]) + A[0]) o ^= 1 } return o };
  const R = Math.ceil(r * 1.3) + 1;
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const X = Math.floor(x) + i, Y = Math.floor(y) + j; if (!inp(X + .5, Y + .5)) { if (r > 2.4 && (inp(X + .5, Y - .5) || inp(X - .5, Y + .5) || inp(X + 1.5, Y + .5) || inp(X + .5, Y + 1.5))) p(X, Y, C.ink); continue }
    const u = (i * .62 + j * .78) / r + (Math.abs(i * .78 - j * .62) / r) * .35; p(X, Y, u < -.34 ? c[2] : u < .2 ? c[1] : c[0]) }
  if (r > 2) { p(x - r * .38, y - r * .42, c[3]); if (r > 3.3) { p(x - r * .38 + 1, y - r * .42, c[3]); p(x - r * .38, y - r * .42 + 1, c[3]) } }
}
const ORE = { iron: ['i0', 'i1', 'i2', 'i3'], water: ['w0', 'w1', 'w2', 'w3'], cobalt: ['k0', 'k1', 'k2', 'k3'], relic: ['q0', 'q1', 'q2', 'q3'] };
const oreC = k => ORE[k].map(n => C[n]);

// ==================== 大底稿 ====================
// w：{cols, rows, x0, y0, at(c,r)}，at 给出 {solid, hard, ore, layer, wall}；出了边界要当成实心
class Mine {
  constructor(w) { this.w = w; this.W = w.cols * TS; this.H = w.rows * TS; this.d = new Uint8Array(this.W * this.H); this.todo = []; this.all() }
  all() { for (let r = 0; r < this.w.rows; r++) for (let c = 0; c < this.w.cols; c++) this.tile(c, r) }
  // 挖开 (c,r) 以后，周围两格都要重画：挨着的当场画，外头一圈差别很小，记下来往后几帧慢慢补，免得那一下卡一顿
  dirty(c, r) { for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const a = c + i, b = r + j; if (a < 0 || b < 0 || a >= this.w.cols || b >= this.w.rows) continue; if (Math.abs(i) < 2 && Math.abs(j) < 2) this.tile(a, b); else { const k = b * this.w.cols + a; if (!this.todo.includes(k)) this.todo.push(k) } } }
  // 一下子挖开好几格（炸药）：挨着的只画一遍
  open(l) { const near = new Set(), out = new Set(); for (const [c, r] of l) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const a = c + i, b = r + j; if (a >= 0 && b >= 0 && a < this.w.cols && b < this.w.rows) (Math.abs(i) < 2 && Math.abs(j) < 2 ? near : out).add(b * this.w.cols + a) } for (const k of near) this.tile(k % this.w.cols, Math.floor(k / this.w.cols)); for (const k of out) if (!near.has(k) && !this.todo.includes(k)) this.todo.push(k) }
  work(n) { while (n-- > 0 && this.todo.length) { const k = this.todo.shift(); this.tile(k % this.w.cols, Math.floor(k / this.w.cols)) } }
  tile(c, r) {
    const w = this.w, open = []; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) open.push(!w.at(c + i, r + j).solid);
    const op = (i, j) => open[(j + 2) * 5 + i + 2], me = w.at(c, r), d = this.d, W = this.W, bx = c * TS, by = r * TS;
    let near = false; for (const o of open) if (o) near = true;
    if (!near) { for (let y = 0; y < TS; y++) d.fill(C.blk, (by + y) * W + bx, (by + y) * W + bx + TS); return }
    const k = me.layer, H = [C['h' + k + 'd'], C['h' + k], C['h' + k + 'l']], E = C['e' + k], ES = C['e' + k + 's'], RA = [0, C['r' + k + 'a'], C['r' + k + 'b'], C['r' + k + 'c']], SA = [0, C.s0, C.s1, C.s2], t = rocks(k);
    // 离最近的洞有多远（像素）；在洞里就是负的，负多少＝离石头多远
    const RD = 6, hole = []; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (op(i, j)) hole.push(i * TS, j * TS);
    const far = (x, y) => { let m = 9801; for (let q = 0; q < hole.length; q += 2) { const a0 = hole[q], b0 = hole[q + 1], a = x < a0 ? a0 - x : x > a0 + TS ? x - a0 - TS : 0, b = y < b0 ? b0 - y : y > b0 + TS ? y - b0 - TS : 0, e = a * a + b * b; if (e < m) m = e } return Math.sqrt(m) };
    const inn = (x, y) => { // 在这一格洞里：离石头多远，四个角磨圆
      const L = !op(-1, 0), R = !op(1, 0), U = !op(0, -1), D = !op(0, 1); let m = 99; if (L) m = Math.min(m, x); if (R) m = Math.min(m, TS - x); if (U) m = Math.min(m, y); if (D) m = Math.min(m, TS - y);
      const co = (cx, cy) => { m = Math.min(m, RD - Math.hypot(x - cx, y - cy)) };
      if (L && U && x < RD && y < RD) co(RD, RD); if (R && U && x > TS - RD && y < RD) co(TS - RD, RD); if (L && D && x < RD && y > TS - RD) co(RD, TS - RD); if (R && D && x > TS - RD && y > TS - RD) co(TS - RD, TS - RD);
      const dg = (i, j, cx, cy) => { if (!op(i, j)) m = Math.min(m, Math.hypot(x - cx, y - cy)) }; if (!L && !U) dg(-1, -1, 0, 0); if (!R && !U) dg(1, -1, TS, 0); if (!L && !D) dg(-1, 1, 0, TS); if (!R && !D) dg(1, 1, TS, TS);
      return m;
    };
    // 这一格每个点的软噪声只跟位置有关：算过一回就存着，下回重画快得多
    const nk = r * 64 + c; let nz = NZ.get(nk); if (!nz) { nz = new Float32Array(TS * TS * 3); for (let y = 0, q = 0; y < TS; y++) for (let x = 0; x < TS; x++) { nz[q++] = (fog(bx + x, by + y, 5, 3) - .5) * 2.6; nz[q++] = fog(bx + x, by + y, 3, 8) * 1.4; nz[q++] = 2.2 + fog(bx + x, by + y, 7, 7) * 4.5 } NZ.set(nk, nz) }
    const memo = new Map(), rim = (X, Y) => { const q = X * 4096 + Y; let v = memo.get(q); if (v == null) { v = far(X - bx, Y - by); memo.set(q, v) } return v };
    for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
      const X = bx + x, Y = by + y, z = (y * TS + x) * 3, wob = nz[z]; let v; // 在洞里为负
      if (!me.solid) v = -(inn(x + .5, y + .5) + wob * .6); else v = far(x + .5, y + .5) + wob * .4;
      let o;
      if (v <= 0) { // 洞里的底
        const i = -v, n = fog(X, Y, 13, 5) * .6 + fog(X, Y, 5, 6) * .4, ed = nz[z + 2];
        o = i < ed ? H[0] : n > .66 ? H[2] : n < .33 ? H[0] : H[1];
        if (hash(X >> 1, Y >> 1, 9) > .992) o = H[2];
      } else if (v <= 1.25) o = E; else if (v <= 2.2 + nz[z + 1]) o = ES;
      else {
        const q = (Y % Q) * Q + X % Q, g = t.tone[q], cxx = X + t.cx[q], cyy = Y + t.cy[q], rd = rim(cxx, cyy), keep = 7 + hash(cxx, cyy, 21) * 14;
        const hd = me.solid ? me.hard : 1, few = hd === 0 && hash(cxx, cyy, 22) < .46; o = C.blk;
        if (few) { if (v < 5) o = C.ink; else if (rd < 15 && hash(X, Y, 23) > .965) o = RA[2] }
        else if (rd < keep + (hd > 1 ? 5 : 0) && g) { const q = Math.max(1, rd > 13 ? g - 2 : rd > 8 ? g - 1 : g); o = hd > 1 ? SA[hd > 2 && q > 1 && (X + Y * 2) % 7 < 2 ? 1 : q] : RA[q] } else if (v < 5) o = C.ink;
      }
      d[Y * W + X] = o;
    }
    // 露出来的矿
    let see = false; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (op(i, j)) see = true;
    if (me.ore && see) this.ore(c, r, me.ore);
  }
  ore(c, r, kind) {
    const W = this.W, H = this.H, d = this.d, bx = c * TS, by = r * TS, K = oreC(kind), p = (x, y, q) => { x = Math.floor(x); y = Math.floor(y); if (x >= bx + 1 && y >= by + 1 && x < bx + TS - 1 && y < by + TS - 1) d[y * W + x] = q };
    const h = i => hash(c, r, 40 + i), big = [[8, 9, 5.2], [16, 15, 4.6], [17, 6, 3], [6, 18, 3.2], [12, 4, 1.8], [20, 11, 1.7], [11, 20, 2], [3.5, 5, 1.5], [20, 20, 1.6]], fx = h(1) < .5, fy = h(2) < .5;
    big.forEach(([x, y, s], i) => { if (i > 3 && h(i + 3) < .25) return; x = (fx ? TS - x : x) + (h(i + 13) - .5) * 3; y = (fy ? TS - y : y) + (h(i + 23) - .5) * 3; gem(p, bx + x, by + y, s * (.9 + .2 * h(i + 33)), h(i + 43) * 6.28, K, c * 97 + r * 31 + i) });
  }
}
const API = { TS, Mine, hash, fog, gem, oreC, ORE, rocks };
if (typeof module !== 'undefined') module.exports = API; root.MINE = API;
})(typeof window !== 'undefined' ? window : globalThis);
