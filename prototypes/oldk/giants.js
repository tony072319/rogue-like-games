'use strict';
// 大个子：梅花A、小丑、黑桃A 的影子。两个小场景：场和场之间的火堆边（camp）、桌子最远那头（throne）。
(function (root) {
const D = root.Draw, C = D.C, S = root.Soldier, hash = S.hash, TAU = 6.2832, sin = Math.sin, cos = Math.cos, abs = Math.abs, rd = Math.round;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, u) => a + (b - a) * u, ss = u => { u = cl(u); return u * u * (3 - 2 * u) };
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => BAY[(y & 3) * 4 + (x & 3)];

// ===== 小画板：整个人先画在这上面，再一次贴到屏幕上。a 吃光，t 自己亮 =====
// 放大四倍、把台阶磨平：转起来不烂（只在要转、要缩放的时候用）
function up2(d, w, h, o) { const W = w * 2; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, p = d[i], A = y ? d[i - w] : 0, B = x < w - 1 ? d[i + 1] : 0, E = x ? d[i - 1] : 0, F = y < h - 1 ? d[i + w] : 0, k = y * 2 * W + x * 2; o[k] = E === A && E !== F && A !== B ? A : p; o[k + 1] = A === B && A !== E && B !== F ? B : p; o[k + W] = F === E && F !== B && E !== A ? E : p; o[k + W + 1] = B === F && B !== A && F !== E ? F : p } return o }
// 每帧都变的小图带着自己的两块地方（m.b），不用每帧新开
const big = m => { if (m.s > 1) return m; if (m.q) return m.q; const n = m.w * m.h, b = m.b || [new Uint8Array(n * 4), new Uint8Array(n * 16)]; return m.q = { w: m.w, h: m.h, s: 4, d: up2(up2(m.d, m.w, m.h, b[0]), m.w * 2, m.h * 2, b[1]) } };
const img = (w, h) => ({ w, h, s: 1, d: new Uint8Array(w * h) });
function pad(w, h, ox, oy) {
  const a = new Uint8Array(w * h), t = new Uint8Array(w * h), P = { w, h, ox, oy, a, t };
  P.clear = () => { a.fill(0); t.fill(0) };
  P.px = (x, y, c, top) => { x = rd(x) + ox; y = rd(y) + oy; if (x < 0 || y < 0 || x >= w || y >= h) return; const o = y * w + x; if (top) t[o] = c; else { a[o] = c; t[o] = 0 } };
  P.line = (x0, y0, x1, y1, W, c, top, den = 1) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.2)), o = (W - 1) / 2; for (let k = 0; k <= n; k++) { const x = rd(x0 + (x1 - x0) * k / n - o), y = rd(y0 + (y1 - y0) * k / n - o); for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) if (den >= 1 || bay(x + i, y + j) < den * 16) P.px(x + i, y + j, c, top) } };
  // 四边形，网点填色
  P.quad = (a, b, c, d, col, den, top) => { const q = [a, b, c, d], x0 = Math.floor(Math.min(a[0], b[0], c[0], d[0])), x1 = Math.ceil(Math.max(a[0], b[0], c[0], d[0])), y0 = Math.floor(Math.min(a[1], b[1], c[1], d[1])), y1 = Math.ceil(Math.max(a[1], b[1], c[1], d[1])); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (den < 1 && bay(x & 3, y & 3) >= den * 16) continue; let s = 0; for (let i = 0, j = 3; i < 4; j = i++) { const p = q[i], r = q[j]; if ((p[1] > y) !== (r[1] > y) && x < (r[0] - p[0]) * (y - p[1]) / (r[1] - p[1]) + p[0]) s ^= 1 } if (s) P.px(x, y, col, top) } };
  // 胳膊、尾巴：一串 [x,y,粗细] 连成的圆柱，自己带描边和明暗。col＝[描边, 底色, 亮, 暗]
  P.limb = (pts, col, top, o = {}) => { const [la, lb] = o.lt || [-.55, -.83], c2 = o.alt || col, at = o.at == null ? 1e9 : o.at;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y, r] of pts) { x0 = Math.min(x0, x - r - 2); y0 = Math.min(y0, y - r - 2); x1 = Math.max(x1, x + r + 2); y1 = Math.max(y1, y + r + 2) }
    for (let Y = Math.floor(y0); Y <= y1; Y++) for (let X = Math.floor(x0); X <= x1; X++) {
      let be = 1e9, nx = 0, ny = 0;
      for (let i = 0; i < Math.max(1, pts.length - 1); i++) { const p = pts[i], q = pts[i + 1] || p, dx = q[0] - p[0], dy = q[1] - p[1], u = cl(((X - p[0]) * dx + (Y - p[1]) * dy) / (dx * dx + dy * dy || 1)), cx = p[0] + dx * u, cy = p[1] + dy * u, r = p[2] + (q[2] - p[2]) * u, e = Math.hypot(X - cx, Y - cy) - r; if (e < be) { be = e; nx = (X - cx) / r; ny = (Y - cy) / r } }
      if (be >= .95) continue; const l = nx * la + ny * lb, q = X >= at ? c2 : col; P.px(X, Y, be >= 0 ? q[0] : l > .5 ? q[2] : l < -.45 ? q[3] : q[1], top);
    }
  };
  // 场景用的：方块、网点、椭圆、多边形。颜色可以是一个函数 (x,y)=>颜色（返回 0 就不画）
  P.rect = (x, y, W, H, c) => { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) P.px(x + i, y + j, c) };
  P.dith = (x, y, W, H, c, u) => { x = rd(x); y = rd(y); for (let j = y; j < y + H; j++) for (let i = x; i < x + W; i++) if (bay(i & 3, j & 3) < u * 16) P.px(i, j, c) };
  P.ell = (x, y, rx, ry, c, ink) => { for (let j = Math.floor(-ry - 1); j <= ry + 1; j++) for (let i = Math.floor(-rx - 1); i <= rx + 1; i++) { const r = Math.hypot(i / rx, j / ry); if (r <= 1) { const k = ink && (Math.hypot((abs(i) + 1) / rx, j / ry) > 1 || Math.hypot(i / rx, (abs(j) + 1) / ry) > 1) ? ink : typeof c === 'function' ? c(i, j, r) : c; if (k) P.px(x + i, y + j, k) } } };
  P.poly = (pts, c, ink) => { let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9; for (const [x, y] of pts) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x) } for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) { let s = 0; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const p = pts[i], q = pts[j]; if ((p[1] > y) !== (q[1] > y) && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0]) s ^= 1 } if (s) { const k = typeof c === 'function' ? c(x, y) : c; if (k) P.px(x, y, k) } } if (ink) for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; P.line(p[0], p[1], q[0], q[1], 1, ink) } };
  P.get = (x, y) => a[(rd(y) + oy) * w + rd(x) + ox];
  // 贴小图：和 D.spr 一个用法
  P.img = (m, x, y, o = {}) => {
    if (typeof m === 'string') m = D.mas(m); const rot = o.rot || 0, sx = (o.sc || 1) * (o.sx || 1) * (o.flip ? -1 : 1), sy = (o.sc || 1) * (o.sy || 1), flat = !rot && abs(sx) === 1 && sy === 1; if (!flat) m = big(m);
    const d = m.d, q = m.s, mw = m.w * q, mh = m.h * q, ax = o.ax == null ? m.w / 2 : o.ax, ay = o.ay == null ? m.h : o.ay, ca = cos(rot), sa = sin(rot), map = o.map, X = x + ox, Y = y + oy;
    let ex = 1e9, ey = 1e9, fx = -1e9, fy = -1e9; for (const [u, v] of [[0, 0], [m.w, 0], [0, m.h], [m.w, m.h]]) { const e = (u - ax) * sx, f = (v - ay) * sy, g = X + e * ca - f * sa, r = Y + e * sa + f * ca; ex = Math.min(ex, g); fx = Math.max(fx, g); ey = Math.min(ey, r); fy = Math.max(fy, r) }
    const X0 = Math.max(0, Math.floor(ex)), X1 = Math.min(w - 1, Math.ceil(fx)), Y0 = Math.max(0, Math.floor(ey)), Y1 = Math.min(h - 1, Math.ceil(fy)), ix = ca / sx * q, iy = sa / sx * q, jx = -sa / sy * q, jy = ca / sy * q;
    for (let j = Y0; j <= Y1; j++) for (let i = X0; i <= X1; i++) { const dx = i + .5 - X, dy = j + .5 - Y, u = dx * ix + dy * iy + ax * q, v = dx * jx + dy * jy + ay * q; if (u < 0 || v < 0 || u >= mw || v >= mh) continue; const e = d[(v | 0) * mw + (u | 0)]; if (!e) continue; const k = j * w + i, c = map ? map[e] || e : e; if (o.top) t[k] = c; else { a[k] = c; t[k] = 0 } }
  };
  // 贴到屏幕：keep 不盖掉已经画好的火；mono 整个剪影；dim 0..1 一档一档暗下去，1 就只剩剪影；rim＝剪影上沿的一线光
  P.blit = (x, y, o = {}) => {
    const { A, T } = D.raw(), W = D.W, H = D.H, mono = o.mono, dim = cl(o.dim || 0) * 3, d0 = Math.floor(dim), df = (dim - d0) * 16, dk = dim ? darks() : null; x = rd(x) - ox; y = rd(y) - oy;
    for (let j = Math.max(0, -y); j < h && j + y < H; j++) for (let i = Math.max(0, -x); i < w && i + x < W; i++) { const k = j * w + i, p = a[k], q = t[k]; if (!p && !q) continue; const X = i + x, Y = j + y, e = Y * W + X; if (mono) { A[e] = mono; T[e] = 0; continue } if (p) { const lv = dim ? d0 + (bay(X, Y) < df ? 1 : 0) : 0; A[e] = !lv ? p : lv >= 3 && o.rim && j && !a[k - w] && p !== C.w0 ? o.rim : dk[Math.min(3, lv) - 1][p]; if (!o.keep) T[e] = 0 } if (q && !(o.notop)) T[e] = q }
  };
  return P;
}
// 往暗处走三档：每个颜色找一个更暗的近亲，最后一档全是 r0
let dks = null;
function darks() {
  if (dks) return dks; const K = root.ART.K, PL = root.ART.PAL, hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), skip = new Set(['yel', 'wht', 'red', 'dred', 'grn', 'dgrn', 'ice', 'gry', 'dgry', 'dk', 'dk2', 'ln', 'org', 'blk', 'l0', 'l1', 'l2', 'l3', 'moon']), tint = hx(PL.r0[0]);
  dks = [.5, .26, 0].map(f => { const m = new Uint8Array(256); K.forEach((k, i) => { const c = hx(PL[k][0]).map((v, j) => mix(tint[j], v, f)); let bd = 1e9, b = C.r0; if (f) K.forEach((n, q) => { if (skip.has(n)) return; const e = hx(PL[n][0]).reduce((a, v, j) => a + (v - c[j]) ** 2, 0); if (e < bd) { bd = e; b = q + 1 } }); m[i + 1] = b }); return m }); return dks;
}
// 往小图里盖一张现成的图
const stamp = (d, W, n, x, y, map) => { const m = typeof n === 'string' ? D.mas(n) : n, H = d.length / W; for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) { const e = m.d[j * m.w + i]; if (e && x + i >= 0 && x + i < W && y + j >= 0 && y + j < H) d[(y + j) * W + x + i] = map ? map[e] || e : e } };

// ===== 梅花A =====
// 身子的小图 68×64：牌 44×50，左上角在 (12,9)
const BW = 68, BH = 64, CX = 12, CY = 9, CW = 44, CH = 50, FX = 22, FY = 25;
// 烧掉的缺口：[x, y, 半径]，越往后的越伤
const BITE = [[[45, -2, 6.4], [38, -3, 4], [-1.5, 51, 4], [46, 33, 4], [-2.4, 24, 3]], [[45, 12, 5.4], [31, 52.4, 4.6]], [[46, 49, 10], [-3, 36, 6]], [[-1, -2, 6.5], [15, 53, 6], [47, 22, 6.4]]];
const CRACK = [[], [[35, 0, 32, 4, 34, 8, 31, 12]], [[43, 40, 38, 38, 36, 42, 31, 40], [0, 31, 4, 33, 6, 30, 9, 33]], [[15, 0, 17, 5, 14, 9], [12, 49, 14, 44, 11, 40, 13, 37]]];
// 梅花的三个瓣：额头、两个腮帮子。pf＝鼓腮 0..1，b＝喘气
const lobes = (pf, b) => [[0, -10.4 - pf * .5, 9 + b * .4 + pf * .5], [-10 - pf * 2.6, 3.6 - pf * .6, 8.7 + b * .5 + pf * 3.4], [10 + pf * 2.6, 3.6 - pf * .6, 8.7 + b * .5 + pf * 3.4]];
// 梅花外沿：负的在里面。梗＝上细下宽
const stem = (x, y) => y < 6 ? 99 : Math.max(abs(x) - (3 + Math.max(0, (y - 11) / 7) ** 2 * 6), y - 18.4);
const shape = (x, y, L) => { let e = Math.min(stem(x, y), Math.hypot(x, y + 1) - 7.5); for (const l of L) e = Math.min(e, Math.hypot(x - l[0], y - l[1]) - l[2]); return e };
const cards = {};
function card(lv) {
  if (cards[lv]) return cards[lv]; const m = cards[lv] = img(BW, BH), d = m.d, bites = BITE.slice(0, lv + 1).flat(), L0 = lobes(0, 0), set = (x, y, c) => { d[(y + CY) * BW + x + CX] = c }, get = (x, y) => d[(y + CY) * BW + x + CX];
  const inn = (x, y) => { if (x < 0 || y < 0 || x >= CW || y >= CH) return false; const cx = Math.min(x, CW - 1 - x), cy = Math.min(y, CH - 1 - y); if (cx + cy < 2) return false; for (const [a, b, r] of bites) if (Math.hypot(x - a, y - b) < r + (hash(x * 3 + y * 17) - .5) * .9) return false; return true };
  const burn = (x, y) => { let q = 99; for (const [a, b, r] of bites) q = Math.min(q, Math.hypot(x - a, y - b) - r); return q };
  const edge = (x, y) => !inn(x - 1, y) || !inn(x + 1, y) || !inn(x, y - 1) || !inn(x, y + 1);
  // 漆往下淌：几列一条，长短不一；没刷到的地方露着白纸
  const drip = x => 43 + [2, 2, 0, -1, 1, 3, 3, 0, 0, 1, 1, -2, -2, 2, 3, 3, 1, 0, -1, -1, 2, 2, 0, -2][(x + 5) % 24];
  const vn = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = ss(x - X), v = ss(y - Y), h = (a, b) => hash(a * 57 + b * 131 + 9); return mix(mix(h(X, Y), h(X + 1, Y), u), mix(h(X, Y + 1), h(X + 1, Y + 1), u), v) };
  const bare = (x, y) => { if (lv && vn(x / 6.5, y / 5) < [0, .22, .36, .5][lv]) return true; if (x <= 2 && y > 17 && y < 45 && hash((y >> 1) * 9 + x * 3) > .3 + x * .12) return true; if (y > drip(x)) return true; const e = shape(x - FX, y - FY, L0); return e > .8 && e < 2.1 + hash((x >> 1) * 5 + (y >> 1) * 23) * .9 && hash((x >> 2) * 11 + (y >> 2) * 37 + 5) > .3 };
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
    if (!inn(x, y)) continue; if (edge(x, y)) { set(x, y, C.ink); continue }
    const q = burn(x, y) + (hash(x + y * 41) - .5) * 1.1; let c;
    if (q < 1.9) c = C.w0; else if (q < 3) c = C.w1;
    else if (bare(x, y)) c = y >= CH - 2 || x >= CW - 2 ? C.pe : !bare(x, y - 1) ? C.pe : x === 1 ? C.p1 : C.p0;
    else { // 黑漆：左上亮、右下暗，竖着的刷痕
      const l = (x * .5 + y * .9) / 60, b = bay(x, y) / 16, st = hash(Math.floor(x + 1.5 * sin(y * .17 + x * .4)) * 31 + (y >> 4) * 7);
      c = l + b * .3 > 1.0 ? C.r0 : l + b * .3 < .3 ? C.r2 : C.r1; if (st > .88) c = c === C.r0 ? C.r1 : C.r2; else if (st < .1) c = C.r0;
      if ((x === 1 || y === 1) && c !== C.r0) c = C.r3;
    }
    set(x, y, c);
  }
  // 裂缝：一条黑，旁边露一点白纸茬
  for (const s of CRACK.slice(0, lv + 1).flat()) for (let i = 0; i + 3 < s.length; i += 2) { const n = Math.ceil(Math.hypot(s[i + 2] - s[i], s[i + 3] - s[i + 1])); for (let k = 0; k <= n; k++) { const x = rd(mix(s[i], s[i + 2], k / n)), y = rd(mix(s[i + 1], s[i + 3], k / n)); if (inn(x, y)) { set(x, y, C.ink); if (inn(x + 1, y) && get(x + 1, y) !== C.ink && !edge(x + 1, y)) set(x + 1, y, C.p0) } } }
  stamp(d, BW, 'g_A', CX + 3, CY + 4); m.hot = []; for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (get(x, y) === C.w0 && hash(x * 13 + y * 7 + 2) > .7) m.hot.push((y + CY) * BW + x + CX); return m;
}
// 脸：那朵大梅花，中间一只独眼，梗是下巴。
// q＝{puff 鼓腮 0..1, br 喘气 0..1, lid 上眼皮 0..1, lo 下眼皮, ang 眼皮斜度（正＝凶）, lx,ly 眼珠, pu 瞳孔大小, mo 嘴, roll 翻白}
function face(d, t, fx, fy, q) {
  const W = BW, H = d.length / BW, put = (x, y, c) => { x = rd(x); y = rd(y); if (x >= 0 && y >= 0 && x < W && y < H) { d[y * W + x] = c; t[y * W + x] = 0 } }, glow = (x, y, c) => { x = rd(x); y = rd(y); if (x >= 0 && y >= 0 && x < W && y < H) t[y * W + x] = c };
  const pf = q.puff || 0, L = lobes(pf, q.br || 0);
  for (let y = -24; y <= 20; y++) for (let x = -28; x <= 28; x++) {
    const e = shape(x, y, L); if (e >= 1) continue; if (e >= 0) { put(fx + x, fy + y, C.ink); continue }
    let e1 = 1e9, e2 = 1e9, n = null; for (const l of L) { const k = Math.hypot(x - l[0], y - l[1]) - l[2]; if (k < e1) { e2 = e1; e1 = k; n = l } else if (k < e2) e2 = k }
    let c; if (e1 < .5) { const v = -(x - n[0]) / n[2] * .5 - (y - n[1]) / n[2] * .74 + (bay(x + 64, y + 64) / 16 - .5) * .2; c = v > .66 ? C.gbh : v > .1 ? C.cg : v > -.5 ? C.cb : C.gbk; if (e2 < 0 && e2 - e1 < 1.1 && Math.hypot(x, y + 2) > 7) c = C.gbk }
    else c = y < 12 ? C.gbk : x < -abs(y - 18) * .1 - 2 ? C.cg : x > 3 ? C.gbk : C.cb;
    put(fx + x, fy + y, c);
  }
  // 伤：脑门裂开、腮帮子上贴膏药
  const pl = (s, c) => { for (let i = 0; i + 3 < s.length; i += 2) { const n = Math.ceil(Math.hypot(s[i + 2] - s[i], s[i + 3] - s[i + 1])); for (let k = 0; k <= n; k++) put(fx + mix(s[i], s[i + 2], k / n), fy + mix(s[i + 1], s[i + 3], k / n), c) } };
  if (q.lv > 1) { const s = [3, -19, 1, -16, 4, -14, 2, -11]; pl(s.map((v, i) => i % 2 ? v : v + 1), C.gbh); pl(s, C.ink) }
  if (q.lv > 2) { const s = [17, 2, 14, 4, 15, 7, 11, 9]; pl(s.map((v, i) => i % 2 ? v + 1 : v), C.gbh); pl(s, C.ink); for (let i = -4; i <= 4; i++) for (const e of [-1, 0, 1]) { put(fx - 12 + i, fy + 6 + rd(i * .5) + e, abs(i) === 4 || e === 1 ? C.p0 : C.p2); } for (let i = -4; i <= 4; i++) for (const e of [-1, 0, 1]) put(fx - 12 - rd(i * .5) + e, fy + 6 + i, abs(i) === 4 || e === 1 ? C.p0 : C.p1); put(fx - 12, fy + 6, C.c2) }
  // 眼睛：只给露出来的眼珠描边，眼皮和脸连成一片
  if (q.sq > .5) { const e = fy - 4; for (let y = -7; y <= 7; y++) for (let x = -9; x <= 9; x++) { const r = Math.hypot(x / 8.2, y / 6.8); if (r < 1) put(fx + x, e + y, r > .86 && y < 2 ? C.gbk : y < -2 && x < 2 ? C.gbh : C.cg) } for (let x = -8; x <= 8; x++) { const k = 3 - rd(abs(x) * .55); put(fx + x, e + k, C.ink); put(fx + x, e + k + 1, C.ink); if (abs(x) < 7) put(fx + x, e + k + 2, C.gbk) } for (const s of [-1, 1]) for (const [a, b] of [[9, -3], [10, -4], [11, -5], [10, 0], [11, 0], [12, -1], [9, 3], [10, 4], [11, 4], [5, 5], [6, 6]]) put(fx + s * a, e + b, C.ink); glow(fx + 9, e + 5, C.ice); glow(fx + 9, e + 6, C.ice); glow(fx + 10, e + 6, C.ice) }
  else if (q.lid > .93) { const e = fy - 4; for (let y = -7; y <= 5; y++) for (let x = -9; x <= 9; x++) { const r = Math.hypot(x / 8.4, y / 6.8); if (r < 1) put(fx + x, e + y, r > .84 && y < 0 ? C.gbk : y < -3 && x < 1 ? C.gbh : y < 1 - x * .2 ? C.cg : C.cb) } for (let x = -9; x <= 9; x++) { const k = 4 - rd(x * x * .05); put(fx + x, e + k, C.ink); if (abs(x) < 8) put(fx + x, e + k + 1, C.ink) } for (const s of [-1, 0, 1]) { put(fx + s * 7 + (s ? 0 : 0), e + 5 - abs(s) * 1, C.ink); put(fx + s * 8, e + 6 - abs(s) * 1, C.ink); put(fx + s * 8, e + 7 - abs(s), C.ink) } } else {
  const ex = fx, ey = fy - 4 - pf * .5, rx = 7.8, ry = 6.6, lid = q.lid, ang = q.ang || 0, ix = rd(ex + (q.lx || 0) * 3.3), iy = rd(ey + (q.ly || 0) * 2.5 - (q.roll || 0) * 7.6), ir = 3.7, pu = q.pu == null ? 1 : q.pu;
  const top = x => -ry + 2 * ry * lid * .94 + (ang > 0 ? ang * (1 - abs(x) / rx) * 3 : -ang * (abs(x) / rx) * 3), bot = x => ry - 2 * ry * (q.lo || 0);
  for (let y = -9; y <= 9; y++) for (let x = -10; x <= 10; x++) {
    const r = Math.hypot(x / rx, y / ry); if (r > 1.16) continue; const tp = top(x), bt = bot(x);
    if (y < tp - 1.5) { if (r < 1 && y > tp - 4 && y <= tp - 3) put(ex + x, ey + y, C.gbk); else if (r < 1 && y > tp - 3) put(ex + x, ey + y, C.cg); continue }
    if (y > bt + 1) { if (y < bt + 2.2 && r < 1.05) put(ex + x, ey + y, C.gbk); continue }
    if (r > 1 || y < tp || y > bt) { put(ex + x, ey + y, C.ink); continue }
    const vein = q.roll > .5 ? r > .5 && (x < -3 && (y === 3 || y === -1 && x < -5) || x > 3 && (y === 2 || y === -2 && x > 5) || x === 1 && y > 4) : (x < -5 && (y === 1 || y === -1) || x > 5 && (y === 2 || y === 0));
    put(ex + x, ey + y, y < tp + 1.2 ? C.p0 : vein ? C.c2 : x > 5 || y > 4.4 ? C.p1 : C.p2);
    const di = Math.hypot(ex + x - ix, ey + y - iy); if (di < ir) { if (Math.hypot((ex + x - ix) / (1.3 * pu + .1), (ey + y - iy) / (2.4 * pu + .1)) < 1) put(ex + x, ey + y, C.ink); else glow(ex + x, ey + y, di > ir - 1.1 ? C.l1 : C.l2) }
  }
  { const hx = ix - 2, hy = iy - 1; if (hy - ey > top(hx - ex) && hy - ey < bot(0) && !(q.roll > .3)) glow(hx, hy, C.wht) } }
  // 嘴
  const mx = fx, my = fy + 9 - rd(pf), m = q.mo || 'smirk', teeth = (x, y) => { for (const [i, j, c] of [[0, 0, C.rn], [1, 0, C.rn], [0, -1, C.rn], [1, -1, C.p1], [0, -2, C.p1], [-1, 0, C.ink], [-1, -1, C.ink], [2, 0, C.ink], [2, -1, C.ink], [-1, -2, C.ink], [1, -2, C.ink], [0, -3, C.ink]]) put(mx + x + i, my + y + j, c) };
  if (m === 'smirk') { for (let x = -8; x <= 8; x++) put(mx + x, my + (x < -6 ? -1 : x > 7 ? -2 : x > 5 ? -1 : 0), C.ink); for (let x = -5; x <= 5; x++) put(mx + x, my + 1, C.gbk); teeth(-5, 0); teeth(3, 0) }
  else if (m === 'roar') for (let y = -3; y <= 6; y++) for (let x = -8; x <= 8; x++) { const r = Math.hypot(x / 8.2, (y - 1.4) / 4.8); if (r > 1.05) continue; put(mx + x, my + y, r > .84 ? C.ink : y <= -1 && (x + 9) % 3 ? C.rn : y >= 3 && (x === -5 || x === -4 || x === 4 || x === 5) ? C.rn : y >= 3 ? C.c1 : C.ink) }
  else if (m === 'grit') for (let y = 0; y <= 3; y++) for (let x = -7; x <= 7; x++) put(mx + x, my + y - 2, y === 0 || y === 3 || abs(x) === 7 || (x + 7) % 3 === 0 ? C.ink : C.rn);
  else if (m === 'o') { for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const r = Math.hypot(x, y * 1.08); if (r < 4.7) put(mx + x, my + y - 2, r > 3.8 ? C.ink : r > 2.2 ? (y < 0 ? C.gbh : C.cg) : C.ink) } }
  else if (m === 'shut') { for (let x = -3; x <= 3; x++) put(mx + x, my, C.ink); put(mx - 4, my - 1, C.ink); put(mx + 4, my - 1, C.ink) }
  else if (m === 'dead') { for (let y = 0; y <= 4; y++) for (let x = -6; x <= 6; x++) { const r = Math.hypot(x / 6.4, (y - 1.6) / 2.8); if (r <= 1.02) put(mx + x, my + y - 2, r > .75 ? C.ink : C.r0) } for (let y = 0; y <= 8; y++) for (let x = 0; x <= 5; x++) { const e = x === 0 || x === 5 || y === 8; if (y === 8 && (x === 0 || x === 5)) continue; put(mx + x - 1, my + y, e ? C.ink : x === 1 ? C.hl : C.he) } teeth(-5, -1) }
  else if (m === 'sad') { for (let x = -6; x <= 6; x++) put(mx + x, my + (abs(x) > 4 ? 1 : abs(x) > 2 ? 0 : -1), C.ink); teeth(3, 0) }
}

const PAD = pad(176, 156, 88, 122), BB = pad(BW, BH, 0, 0);
// 擀面杖：两头细中间粗，四倍大画，怎么转都行。竖着
const PIN_L = 52; let pinImg = null;
function pin() {
  if (pinImg) return pinImg; const w = 14, h = PIN_L, q = 4, m = { w, h, s: q, d: new Uint8Array(w * h * q * q) };
  for (let j = 0; j < h * q; j++) for (let i = 0; i < w * q; i++) {
    const y = (j + .5) / q, x = (i + .5) / q - w / 2, end = Math.min(y, h - y), bulge = ss((end - 5) / 11), hw = 2.9 + 2.9 * bulge - (end < 1.8 ? (1.8 - end) ** 2 * .7 : 0); let e = abs(x) - hw;
    for (const [nx, ny, r] of [[6.8, 14, 2.5], [-6.6, 31, 2.1], [6.2, 34, 1.7]]) e = Math.max(e, r - Math.hypot(x - nx, y - ny));
    if (e > 0) continue; const Y = Math.floor(y), X = Math.floor(x + 7), k = x / hw; let c = e > -1 ? C.ink : k < -.66 ? C.gw1 : k < -.08 ? C.gw2 : k < .42 ? C.gw1 : C.gw0;
    if (c !== C.ink) { // 木纹、面粉（中间那段沾得多）
      if (X === 8 && Y % 13 < 7 || X === 5 && (Y + 6) % 17 < 5) c = c === C.gw2 ? C.gw1 : C.gw0; const f = 1 - abs(y - 21) / 14; if (f > 0 && hash((X >> 1) * 31 + (Y >> 1) * 7) * .55 + bay(X, Y) / 16 * .45 < f * .72) c = k > .42 ? C.gw1 : k > .1 ? C.p1 : C.p2;
    }
    m.d[j * w * q + i] = c;
  }
  return pinImg = m;
}

// ---- 姿势：几个关键帧，中间按快慢补 ----
// x,y 身子挪动 r 歪 sx,sy 压扁拉长 tw 扭身；hx,hy 拿棒的手 pa 棒子角度（0 朝上） ps 棒子长短 two 另一只手也握上来；ox,oy 另一只手；fl,fr 抬脚 fs 叉腿；cy,cr 皇冠
const K0 = { x: 0, y: 0, r: 0, sx: 1, sy: 1, tw: 0, hx: -30, hy: -22, pa: -.16, ps: 1, two: 0, ox: 30, oy: -16, lid: .3, ang: .6, lo: .06, pu: 1, puff: 0, up: 0, fl: 0, fr: 0, fs: 0, cy: 0, cr: 0, lx: 0, ly: 0, lk: 0, sq: 0, mo: 'smirk' };
const EZ = { l: u => u, io: ss, o: u => 1 - (1 - u) ** 3, i: u => u ** 3, i2: u => u * u, o2: u => 1 - (1 - u) ** 2, b: u => { u -= 1; return 1 + 2.4 * u ** 3 + 1.4 * u * u } };
const UP = { y: -1, sy: 1.02, sx: .99, hx: -15, hy: -71, pa: 1.34, two: 1, ox: 0, oy: -70, lid: 0, ang: 1, pu: .7, mo: 'roar', ly: .5, lk: .6, cr: .06 };
const POSE = {
  raise: [[0, {}], [.3, { y: 5, sy: .92, sx: 1.06, r: -.06, hx: -26, hy: -11, pa: -.8, ox: 27, oy: -11, tw: -.5, lid: .2, ang: 1, mo: 'grit', fs: 1 }, 'io'], [.66, { ...UP, y: -4, sy: 1.07, sx: .96, r: .04, hy: -74, pa: 1.2, cy: -4, cr: .2, pu: .55 }, 'b'], [1, UP, 'io']],
  slam: [[0, {}], [.24, { ...UP, y: -5, sy: 1.09, sx: .95, r: .06, hx: -9, hy: -77, pa: .95, cy: -2 }, 'o2'], [.3, { ...UP, y: -6, sy: 1.1, sx: .95, r: .07, hx: -8, hy: -78, pa: .88, cy: -3 }, 'io'], [.45, { y: 7, sy: .84, sx: 1.13, hx: 0, hy: -15, pa: 3.12, ps: 1.12, two: 1, lid: 0, ang: 1, pu: .6, mo: 'roar', ly: 1, lk: 1, fs: 3, cy: -7, cr: -.25 }, 'i2'], [.54, { y: 5, sy: .91, sx: 1.07, hx: 0, hy: -17, pa: 3.12, ps: 1.1, two: 1, lid: .1, ang: 1, pu: .8, mo: 'grit', ly: 1, lk: 1, fs: 2, cy: 1, cr: .1 }, 'o'], [.68, { y: 4, sy: .94, sx: 1.05, hx: 0, hy: -17, pa: 3.14, ps: 1.1, two: 1, lid: .25, ang: 1, mo: 'grit', ly: .8, lk: 1, fs: 2 }, 'io'], [.88, { y: -1, sy: 1.02, hx: -32, hy: -25, pa: 6.0, r: -.03 }, 'io'], [1, { pa: K0.pa + TAU }, 'io']],
  sweepR: [[0, {}], [.28, { tw: -1, r: -.1, x: -4, y: 4, sy: .94, sx: 1.03, hx: -33, hy: -23, pa: -1.9, ox: 6, oy: -27, lid: .05, ang: 1, lx: 1, lk: 1, pu: .7, mo: 'grit', fs: 2 }, 'io'], [.4, { tw: 0, x: 0, y: 6, sy: .9, sx: 1.07, hx: 0, hy: -10, pa: -Math.PI, ps: 1.1, two: 1, ox: 20, oy: -14, lid: 0, ang: 1, lx: 1, ly: .4, lk: 1, pu: .6, mo: 'roar', fs: 3, cy: -3 }, 'i2'], [.52, { tw: 1, r: .11, x: 5, y: 3, sy: .96, sx: 1.02, hx: 28, hy: -18, pa: -4.4, two: .9, ox: 36, oy: -20, lid: 0, ang: 1, lx: 1, lk: 1, pu: .6, mo: 'roar', fs: 2, cy: -2, cr: -.2 }, 'o2'], [.68, { tw: 1, r: .12, x: 6, y: 2, hx: 29, hy: -20, pa: -4.6, two: .9, ox: 37, oy: -24, lid: .1, ang: 1, lx: 1, lk: 1, mo: 'grit', fs: 2 }, 'o2'], [1, { pa: K0.pa - TAU }, 'io']],
  sweepL: [[0, {}], [.28, { tw: 1, r: .1, x: 4, y: 4, sy: .94, sx: 1.03, hx: 23, hy: -17, pa: 1.8, two: 1, ox: 33, oy: -18, lid: .05, ang: 1, lx: -1, lk: 1, pu: .7, mo: 'grit', fs: 2 }, 'io'], [.4, { tw: 0, x: 0, y: 6, sy: .9, sx: 1.07, hx: 0, hy: -10, pa: Math.PI, ps: 1.1, two: .8, ox: 16, oy: -16, lid: 0, ang: 1, lx: -1, ly: .4, lk: 1, pu: .6, mo: 'roar', fs: 3, cy: -3 }, 'i2'], [.52, { tw: -1, r: -.11, x: -5, y: 3, sy: .96, sx: 1.02, hx: -34, hy: -24, pa: 4.4, ox: 33, oy: -30, lid: 0, ang: 1, lx: -1, lk: 1, pu: .6, mo: 'roar', fs: 2, cy: -2, cr: .2 }, 'o2'], [.68, { tw: -1, r: -.12, x: -6, y: 2, hx: -36, hy: -29, pa: 4.65, ox: 35, oy: -34, lid: .1, ang: 1, lx: -1, lk: 1, mo: 'grit', fs: 2 }, 'o2'], [1, { pa: K0.pa + TAU }, 'io']],
  hurt: [[0, {}], [.14, { x: 4, y: -3, r: .14, sx: .95, sy: 1.05, hx: -36, hy: -36, pa: -.75, ox: 38, oy: -33, sq: 1, mo: 'grit', cy: -7, cr: .35, fl: 3 }, 'o'], [.42, { x: 4, y: 3, r: .09, sy: .94, sx: 1.03, hx: -33, hy: -24, pa: -.5, ox: 33, oy: -20, sq: 1, mo: 'grit', cy: 1, cr: .1 }, 'io'], [.72, { x: 1, y: 1, lid: .55, ang: -.2, mo: 'sad' }, 'io'], [1, {}, 'io']],
  blow: [[0, {}], [.12, { y: 2, sy: .96, hx: -29, hy: -18, lid: .4, ang: .2, mo: 'o', ly: -.6, lk: 1 }, 'io'], [.36, { puff: 1, y: -3, sy: 1.05, sx: 1.03, r: -.03, hx: -36, hy: -26, pa: -.45, ox: 37, oy: -24, lid: .12, ang: .3, lo: .1, pu: .55, mo: 'shut', ly: -1, lk: 1, fl: 2, fr: 2, up: 2 }, 'io'], [.44, { puff: 1.12, y: -5, sy: 1.08, sx: 1.03, r: -.05, hx: -37, hy: -29, pa: -.5, ox: 38, oy: -27, lid: .05, ang: .4, lo: .1, pu: .45, mo: 'shut', ly: -1, lk: 1, fl: 3, fr: 3, up: 2 }, 'io'], [.51, { puff: .5, y: 3, sy: .93, sx: 1.06, hx: -31, hy: -14, pa: -.3, ox: 31, oy: -11, lid: .5, ang: .6, lo: .22, pu: .6, mo: 'o', ly: -1, lk: 1, up: 4, cy: -8, cr: .2 }, 'o'], [.88, { puff: -.1, y: 5, sy: .91, sx: 1.05, hx: -30, hy: -14, pa: -.25, ox: 30, oy: -11, lid: .62, ang: .4, lo: .24, mo: 'o', ly: -1, lk: 1, up: 3, cy: -6, cr: -.1 }, 'l'], [1, {}, 'io']],
};
function keyed(list, u) {
  let i = 0; while (i < list.length - 2 && u > list[i + 1][0]) i++; const a = list[i], b = list[i + 1], v = (EZ[b[2]] || ss)(cl((u - a[0]) / (b[0] - a[0] || 1))), k = {};
  for (const n in K0) { const p = n in a[1] ? a[1][n] : K0[n], q = n in b[1] ? b[1][n] : K0[n]; k[n] = typeof p === 'number' ? p + (q - p) * v : v > .02 ? q : p } return k;
}
// 某个姿势走到 u 的样子。from＝'raise' 表示从举着接过来，不写就看上一帧是不是举着
function clubKey(o, u) {
  const p = o.pose || 'idle', t = o.t || 0; let k;
  if (p === 'walk') { // 一个来回两步，每步落地一沉
    const s = sin(u * TAU), q = Math.max(0, 1 - abs(s) * 3.2); k = { ...K0, fl: Math.max(0, s) * 7, fr: Math.max(0, -s) * 7, r: s * .075, x: s * 2, y: -abs(s) * 2.4 + q * 3, sy: 1 - q * .05, sx: 1 + q * .035, hx: K0.hx + s * 2, hy: K0.hy - abs(s) * 2 + q * 3, pa: K0.pa + s * .1, ox: K0.ox + s * 2, oy: K0.oy - abs(s) * 3 + q * 2, cy: -abs(s) * 1.5 + q * 2, cr: -s * .07, lid: .22, ang: .8 }; return k;
  }
  const n = p === 'sweep' ? o.dir < 0 ? 'sweepL' : 'sweepR' : p; if (!POSE[n]) return { ...K0 };
  let L = POSE[n]; if (p === 'sweep' && o.from === 'raise') L = [[0, UP], ...L.slice(1)]; else if (p === 'slam' && o.from === 'raise') L = [[0, UP], ...L.slice(1)]; return keyed(L, u);
}
const ARM = [0, 0, 0, 0]; // 颜色编号在第一次用的时候填
// 两节胳膊：肩、肘、手腕，小臂鼓一块
function arm(P, sx, sy, hx, hy, side, z) {
  const d = Math.hypot(hx - sx, hy - sy) || 1, l = 14 * z, mx = (sx + hx) / 2, my = (sy + hy) / 2, h = Math.sqrt(Math.max(5 * z, l * l - d * d / 4)), nx = -(hy - sy) / d, ny = (hx - sx) / d, k = nx * side + ny * .35 > 0 ? 1 : -1, ex = mx + nx * h * k, ey = my + ny * h * k;
  P.limb([[sx, sy, 5 * z], [ex, ey, 4 * z], [mix(ex, hx, .5), mix(ey, hy, .5), 5 * z], [hx, hy, 3.7 * z]], ARM);
  // 手腕上缠的红布
  const ux = (hx - ex), uy = (hy - ey), q = Math.hypot(ux, uy) || 1, wx = mix(ex, hx, .72), wy = mix(ey, hy, .72), px = -uy / q, py = ux / q; for (let i = -5; i <= 5; i++) { const r = i / 5; for (const e of [-1, 0, 1]) { const X = wx + px * r * 4.6 * z + ux / q * e, Y = wy + py * r * 4.6 * z + uy / q * e; P.px(X, Y, abs(i) === 5 ? C.ink : (px * r + py * r) * (py < 0 ? 1 : 1) * -1 > .3 ? C.c2 : e === 1 ? C.c0 : C.c1) } }
  return [ex, ey];
}
let last = { pose: '', u: 0, from: '', x: 0, t: -9, far: 0, ff: 0, ft: -9, su: -1, st: 0 }; // 上一帧的样子：好把动作接起来
const two = () => [new Uint8Array(BW * BH * 4), new Uint8Array(BW * BH * 16)], eyeImg = { w: BW, h: BH, s: 1, d: BB.t, b: two() }, bodyImg = { w: BW, h: BH, s: 1, d: BB.a, b: two() };
function club(x, y, o = {}) {
  if (!ARM[0]) { [C.ink, C.z1, C.z2, C.z0].forEach((c, i) => ARM[i] = c) }
  const t = o.t || 0; let pose = o.pose || 'idle', u = pose === 'walk' && !o.u ? t * 1.15 % 1 : cl(o.u || 0), wince = 0; const hp = o.hp == null ? 1 : cl(o.hp), lv = hp > .72 ? 0 : hp > .45 ? 1 : hp > .2 ? 2 : 3, P = PAD; P.clear();
  { const q = last, on = abs(x - q.x) < 6 && t >= q.t && t - q.t < .2, w = cl(o.far || 0); // on＝同一个人，上一帧刚画过
    if (pose !== q.pose || u < q.u) { q.from = q.pose === 'raise' && q.u > .5 && pose !== 'raise' ? 'raise' : ''; q.su = on && pose === 'hurt' && q.pose === 'slam' && q.u < .8 ? q.u : -1; q.st = t; q.pose = pose }
    if (w !== q.far) { q.ff = on ? mix(q.ff, q.far, ss(cl((q.t - q.ft) / .42))) : w; q.ft = on ? t : -9; q.far = w } else if (!on) { q.ff = w; q.ft = -9 } q.u = u; q.x = x; q.t = t; if (!o.from && q.from) o = { ...o, from: q.from };
    if (q.su >= 0 && pose === 'hurt') { const v = q.su + (t - q.st) / .34; if (v < 1) { pose = 'slam'; u = v; wince = v > .5 ? 1 : 0; o = { ...o, pose } } else q.su = -1 } // 砸到一半挨了一下：棒子照样砸完，脸疼得抽一下
    if (u >= 1 && (POSE[pose] || pose === 'sweep') && pose !== 'raise') { pose = 'idle'; u = 0; o = { ...o, pose } } } // 做完了就站着喘气
  const far = mix(last.ff, last.far, ss(cl((t - last.ft) / .42))), z = 1 - .36 * far;
  if (pose === 'die') return clubDie(x, y, o, t, u, z);
  const k = clubKey(o, u); if (wince) { k.sq = 1; k.mo = 'grit' } const calm = pose === 'idle' ? 1 : pose === 'walk' ? .3 : 0, br = sin(t * 2.3), b1 = br > .2 ? 1 : 0;
  // 站着也不闲：喘气，胳膊慢半拍，皇冠晃
  k.y += b1 * calm; k.hy += (sin(t * 2.3 - .7) > .2 ? 1 : 0) * calm; k.oy += (sin(t * 2.3 - .9) > .2 ? 1 : 0) * calm; k.pa += sin(t * 2.3 - 1) * .035 * calm; k.cr += sin(t * 2.3 - 1.2) * .03 * calm;
  if (pose === 'raise' && u > .7) { k.hx += sin(t * 47) * .7; k.pa += sin(t * 39) * .02 } if (pose === 'blow' && u > .3 && u < .47) k.x += sin(t * 50) * .8; if (pose === 'blow' && u > .5 && u < .9) { k.cy += sin(t * 31) * 1.6; k.cr += sin(t * 23) * .1 } if (pose === 'slam' && u > .45 && u < .6) k.x += sin(u * 400) * (.6 - u) * 12;
  // 站久了：抢来的皇冠太大，滑下来盖住眼睛，他翻眼一瞪，伸手推回去
  if (pose === 'idle' && !o.still) { const q = t % 9.5 - 7; if (q > 0 && q < 2.1) { const s = ss(q / .22) * (1 - ss((q - 1.12) / .13)), h = ss((q - .55) / .32) * (1 - ss((q - 1.35) / .5)), up = q > 1.12 ? sin(cl((q - 1.12) / .5) * Math.PI) : 0; k.cy += 13 * s - 3 * up; k.cr += -.3 * s; k.ox = mix(k.ox, 21, h); k.oy = mix(k.oy, -47 + 11 * s - 2 * up, h); if (q < 1.5) { const e = ss(q / .15) * (1 - ss((q - 1.25) / .25)); k.lx = mix(0, .35, e); k.ly = -.95; k.lk = e; k.lid = mix(k.lid, .12, e); k.lo = mix(k.lo, .1, e) } } }
  // 眼睛看哪：给了就大致看着那儿，偶尔往两边瞟；没给就自己东张西望；眨眼
  let lx, ly; { const q = t / 1.35, n = Math.floor(q), f = ss((q - n) * 7), g = i => hash(i * 3 + 11) < .35 ? [0, .2] : [hash(i * 5 + 1) * 1.7 - .85, hash(i * 7 + 2) * .9 - .25]; const [a, b] = g(n - 1), [c, d] = g(n); lx = mix(a, c, f); ly = mix(b, d, f); if (o.look) { lx = cl(o.look[0] + lx * .55 * calm, -1, 1); ly = cl(o.look[1] + (ly - .2) * .4 * calm, -1, 1) } }
  lx = mix(lx, k.lx, k.lk); ly = mix(ly, k.ly, k.lk); const bt = t % 3.7, bk = calm && !k.sq ? Math.max(0, 1 - abs(bt - .12) / .11) : 0, tired = (1 - hp) * (calm || pose === 'walk' ? 1 : .3), lid = cl(mix(k.lid + tired * .3, 1.02, bk)), ang = k.ang - tired * 1.5;
  // 影子
  if (!o.noshadow && !o.mono) S.shadow(x, y, rd((27 + k.fs) * z), .75);
  // 腿
  for (const s of [-1, 1]) { const lift = s < 0 ? k.fl : k.fr, fx = s * (11 + k.fs) * z, fy = -lift * z; P.limb([[s * 10 * z + k.x * z, (-13 + k.y) * z, 4.2 * z], [fx, -5 * z + fy, 4 * z]], [C.ink, C.r1, C.r2, C.r0]); P.img('g_boot', fx + s * 2 * z, 1 + fy, { flip: s < 0, sc: z }) }
  // 残影：棒子扫过的地方
  const pinAt = (k, v) => { const L = 41 * k.ps * v; return [(k.hx + sin(k.pa) * L) * z, (k.hy - cos(k.pa) * L) * z] };
  if (pose === 'slam' && u > .31 && u < .54 || pose === 'sweep' && u > .29 && u < .62) {
    const lo = pose === 'slam' ? .3 : .28, n = 14, w = pose === 'slam' ? .16 : .13, at = v => { const q = clubKey(o, Math.max(lo, v)); return [pinAt(q, .5), pinAt(q, .8), pinAt(q, 1.03)] }; let A = at(u);
    for (let i = 1; i <= n; i++) { const B = at(u - i * w / n), g = 1 - i / n; P.quad(A[0], A[1], B[1], B[0], C.w3, g * .5); const m = [mix(A[2][0], A[1][0], .15 + .85 * g), mix(A[2][1], A[1][1], .15 + .85 * g)], m2 = [mix(B[2][0], B[1][0], .1 + .85 * g), mix(B[2][1], B[1][1], .1 + .85 * g)]; P.quad(m, A[2], B[2], m2, g > .5 ? C.p2 : C.w4, g > .28 ? 1 : .5); P.line(A[2][0], A[2][1], B[2][0], B[2][1], 1, g > .3 ? C.p2 : C.w4); A = B }
  }
  // 身子：先在小图里把脸画到牌上，再连着一起歪、一起压扁；焦边上还有火星子一明一暗
  { const m = card(lv); BB.a.set(m.d); BB.t.fill(0); m.hot.forEach((i, n) => { const v = sin(t * 1.9 + n * 2.1) + sin(t * 3.1 + n * 1.3) * .6; if (v > .5) BB.t[i] = v > 1.25 ? C.l1 : C.l0 }) } face(BB.a, BB.t, CX + FX + rd(k.tw * 3), CY + FY - rd(k.up), { puff: k.puff, br: br * .5 + .5, lid, ang, lo: k.lo + tired * .1, lx, ly, pu: k.pu, mo: k.mo === 'smirk' && lv > 1 ? 'sad' : k.mo, sq: k.sq, lv });
  const sx = k.sx * z * (1 - .05 * abs(k.tw)), sy = k.sy * z, X = k.x * z, Y = (-8 + k.y) * z, ca = cos(k.r), sa = sin(k.r), at = (a, b) => [X + a * sx * ca - b * sy * sa, Y + a * sx * sa + b * sy * ca], e = { ay: CY + CH, rot: k.r, sx, sy };
  bodyImg.q = eyeImg.q = null; P.img(bodyImg, X, Y, e); P.img(eyeImg, X, Y, { ...e, top: 1 });
  const crown = () => { const c = at(10 + (lv > 1 ? 1 : 0), -47.5 + (lv > 1 ? 1.5 : 0)); P.img('g_crown', c[0], c[1] + k.cy * z, { rot: k.r + .2 + (lv > 1 ? .12 : 0) + k.cr, sc: z }) }; if (k.two <= .5) crown();
  // 胳膊和擀面杖
  const sl = at(-21.5 + k.tw * 3, -32), sr = at(21.5 + k.tw * 3, -32), H = [k.hx * z, k.hy * z], g2 = [H[0] + sin(k.pa) * 13 * z, H[1] - cos(k.pa) * 13 * z], O = [mix(k.ox * z, g2[0], k.two), mix(k.oy * z, g2[1], k.two)];
  // 棒尾巴上系的红布条：往动作反方向飘
  { const q = clubKey(o, Math.max(0, u - .03)), tail = k => [(k.hx - sin(k.pa) * 9) * z, (k.hy + cos(k.pa) * 9) * z], a = tail(k), b = calm ? a : tail(q), vx = cl((b[0] - a[0]) * .5, -6, 6), vy = cl((b[1] - a[1]) * .5, -5, 5); for (const s of [1, 0]) { let X = a[0], Y = a[1]; for (let i = 1; i <= 9; i++) { const w = sin(t * 4.6 - i * .62 + s * 1.7) * .55, nx = X + (s ? .75 : -.5) + w + vx * .28, ny = Y + 1.05 + vy * .28 - (abs(vx) > 2 ? .5 : 0); P.line(X, Y, nx, ny, i < 8 ? 3 : 2, s ? C.c0 : w > .2 ? C.c2 : C.c1); X = nx; Y = ny } } P.px(a[0], a[1], C.ink) }
  if (k.two > .5) { P.img(pin(), H[0], H[1], { ax: 7, ay: 42, rot: k.pa, sc: z, sy: k.ps }); arm(P, sr[0], sr[1], O[0], O[1], 1, z); P.img('g_fist', O[0], O[1], { ay: 5, rot: k.pa, sc: z, flip: 1 }); crown(); arm(P, sl[0], sl[1], H[0], H[1], -1, z); P.img('g_fist', H[0], H[1], { ay: 5, rot: k.pa, sc: z }) }
  else { arm(P, sr[0], sr[1], O[0], O[1] - 3 * z, 1, z); P.img('g_fist2', O[0], O[1] + 1 * z, { ay: 5, sc: z }); P.img(pin(), H[0], H[1], { ax: 7, ay: 42, rot: k.pa, sc: z, sy: k.ps }); arm(P, sl[0], sl[1], H[0], H[1], -1, z); P.img('g_fist', H[0], H[1], { ay: 5, rot: k.pa, sc: z }) }
  const hd = at(k.tw * 3, -29 - k.up), tp = pinAt(k, 1), mo = at(k.tw * 3, -17 - k.up), out = { head: [rd(x + hd[0]), rd(y + hd[1])], tip: [rd(x + tp[0]), rd(y + tp[1])], mouth: [rd(x + mo[0]), rd(y + mo[1])] };
  P.blit(x, y, { mono: o.mono, dim: far * 1.05, rim: C.r2, notop: far > .55 }); if (far > .55 && !o.mono) farEye(out.head, lid, rd(lx * 1.4)); if (pose === 'blow' && u > .5 && u < .97 && !o.mono) gust(out.mouth[0], out.mouth[1], u, z); return out;
}
// 往上吹的一口气：从嘴里喷出来的一股白气，越往上越宽越散，里头有往上窜的纹
function gust(x, y, u, z) {
  const v = cl((u - .5) / .46), head = 8 + ss(v * 2.4) * 104, tail = v > .62 ? (v - .62) / .38 * 118 : 0;
  for (let r = Math.max(1, Math.floor(tail)); r < head; r++) {
    const lo = r < 30 ? 1 - ss((r - 18) / 12) : 0, w = 2.6 + r * .3 + lo * 6 * ss(r / 9) + sin(r * .17 - u * 38) * (.6 + r * .025) * (1 - lo), off = (1 - lo) * sin(r * .06 - u * 16) * r * .045, end = cl((head - r) / 16) * cl((r - tail) / 14 + (tail ? 0 : 1));
    for (let i = -Math.ceil(w); i <= w; i++) { const a = abs(i) / w; if (r + a * a * 13 > head || r - (1 - a * a) * 9 < tail && tail) continue; if (lo > .02 && a < .74 * lo) continue; const n = .5 + .5 * sin(r * .24 - u * 62 + a * 2.6 + (i > 0 ? 1.1 : 0)), d = (1 - a * a * .75 * (1 - lo)) * (1.02 - r / 128) * (.34 + .86 * n) * end, X = rd(x + (i + off) * z), Y = rd(y - r * z); if (d > .09 && bay(X & 3, Y & 3) < d * 16.5) D.px(X, Y, d > .62 ? C.wht : d > .36 ? C.p2 : C.m2) }
  }
}
// 远处只剩一只发亮的眼
function farEye([x, y], lid, lx) { const r = lid > .85 ? [[-3, 3, 0]] : lid > .45 ? [[-3, 3, 0], [-2, 2, 1]] : [[-2, 2, -1], [-3, 3, 0], [-3, 3, 1], [-1, 1, 2]]; for (const [a, b, j] of r) for (let i = a; i <= b; i++) D.px(x + i, y + j, abs(i) === 3 ? C.l1 : C.l2, 1); if (lid <= .85) { D.px(x + lx, y, C.ink, 1); D.px(x + lx, y + 1, C.ink, 1) } }
// ---- 死：u 0–.19 翻白眼、裂开；–.5 撕成两半往两边倒，皇冠滚下来；.5–.86 从撕口往外烧成灰 ----
let half = null;
const ZIG = [[0, 3], [6, -2], [14, 4], [21, -3], [30, 3], [37, -4], [44, 2], [50, -1], [60, 0]], zig = y => { let i = 0; while (i < ZIG.length - 2 && y > ZIG[i + 1][0]) i++; const [a, p] = ZIG[i], [b, q] = ZIG[i + 1]; return FX + rd(mix(p, q, (y - a) / (b - a))) };
function halves() {
  if (half) return half; const d = card(2).d.slice(), tt = new Uint8Array(BW * BH); face(d, tt, CX + FX, CY + FY, { lid: 0, lo: 0, ang: 0, roll: 1, mo: 'dead' }); const mk = k => { const m = img(BW, BH); for (let y = 0; y < BH; y++) { const q = CX + zig(Math.max(0, y - CY)); for (let x = 0; x < BW; x++) { const s = k < 0 ? q - 1 - x : x - q; if (s < 0) continue; const c = d[y * BW + x]; if (c) m.d[y * BW + x] = s === 0 ? C.ink : s === 1 ? C.p2 : s === 2 ? C.p1 : s === 3 && hash((y >> 1) * 7 + k) > .5 ? C.p0 : c } } return m };
  return half = { d, l: mk(-1), r: mk(1), all: { w: BW, h: BH, s: 1, d } };
}
// 撕口上的火往外烧：烧过的没了，边上一圈红火，再外面一圈焦黑
function burnOff(P, f) {
  const N = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = ss(x - X), v = ss(y - Y), h = (a, b) => hash(a * 71 + b * 173 + 31); return mix(mix(h(X, Y), h(X + 1, Y), u), mix(h(X, Y + 1), h(X + 1, Y + 1), u), v) };
  for (let j = 0, k = 0; j < P.h; j++) for (let i = 0; i < P.w; i++, k++) { if (!P.a[k] && !P.t[k]) continue; const x = i - P.ox, y = j - P.oy, q = N(x / 6 + 40, y / 4 + 40) * .5 + cl(abs(x) / 72) * .42 + bay(i, j) / 16 * .08 - f; if (q < 0) P.a[k] = P.t[k] = 0; else if (q < .035) P.t[k] = C.l3; else if (q < .075) P.t[k] = C.l2; else if (q < .115) P.t[k] = C.l1; else if (q < .15) P.t[k] = C.l0; else if (q < .24) { P.a[k] = C.w0; P.t[k] = 0 } }
}
function clubDie(x, y, o, t, u0, z) {
  const u = cl(u0 / .66) * .84, fire = cl((u0 - .5) / .355), P = PAD, h = halves(), v = cl((u - .24) / .4), fall = v < 1 ? v * v * v : 1, bn = u > .64 ? abs(sin(cl((u - .64) / .2) * Math.PI)) * (1 - cl((u - .64) / .2)) * 5 : 0, sk = u < .24 ? sin(u * 330) * (.4 + u * 7) : 0;
  if (!o.noshadow && !o.mono && fire < .9) S.shadow(x, y, rd((27 + 34 * fall) * z), .75 * (1 - fire));
  // 靴子：一直站着
  for (const s of [-1, 1]) { P.limb([[s * 10, -8, 3.6], [s * 11, -5, 4]], [C.ink, C.r1, C.r2, C.r0]); P.img('g_boot', s * 13, 1, { flip: s < 0 }) }
  const th = fall * 1.42, part = (m, s) => { const px = s * 21, rot = s * th, wsx = 1 - .3 * fall, X = px + s * v * 2, Y = -8 + 9 * fall - bn, ax = CX + CW / 2 + px, ca = cos(rot), sa = sin(rot), at = (a, b) => { a = (a - px) * wsx; return [X + a * ca - b * sa, Y + a * sa + b * ca] }; const sh = at(s * 21, -32), hx = mix(s * 31, sh[0] + s * 13, cl(v * 1.2)), hy = mix(-14 + 6 * cl(u / .2), 2, cl(v * 1.1)); return { draw() { P.img(m, X, Y, { ax, ay: CY + CH, rot, sx: wsx }) }, arm() { if (v > 0) P.limb([[sh[0], sh[1], 4.6], [mix(sh[0], hx, .5) + s * 2, mix(sh[1], hy, .5) - 2 * v, 4.4], [hx, hy - 3, 3.8]], ARM); else arm(P, sh[0], sh[1], hx, hy - 3, s, 1); P.img('g_fist2', hx, hy + 1, { ay: 5 }) } } };
  const pin2 = q => { const a = cl((u - .1) / .24), b = a * a; P.img(pin(), mix(-30, -14, a), mix(-20, 8, b) - (a === 1 ? abs(sin(cl((u - .34) / .14) * Math.PI)) * 4 : 0), { ax: 7, ay: 26, rot: mix(-.2, -1.74, a) }) };
  if (v <= 0) { const cr = CH * cl(u / .22); part(h.all, -1).arm(); part(h.all, 1).arm(); P.img(h.all, sk, -8, { ay: CY + CH }); for (let i = 0; i < cr; i++) { const q = zig(i) - CW / 2 + sk; P.px(q, i - 8 - CH, C.ink); P.px(q + 1, i - 8 - CH, C.p2); if (hash(i) > .5) P.px(q - 1, i - 8 - CH, C.p2) } }
  else { const l = part(h.l, -1), r = part(h.r, 1); l.arm(); r.arm(); l.draw(); r.draw() }
  pin2();
  // 皇冠蹦起来，翻两圈，落在旁边
  { const a = cl((u - .16) / .5), b = cl((u - .66) / .16), X = mix(10, 27, a) + b * 5, Y = mix(-55.5, 5, a) - sin(a * Math.PI) * 34 - sin(b * Math.PI) * 6; P.img('g_crown', X, Y, { ay: 6, rot: .2 + a * 12.2 + b * .55 }) }
  if (fire) burnOff(P, fire * 1.16 - .16);
  if (fire && !o.mono) for (let i = 0; i < 46; i++) { const a = hash(i * 3 + 7), X = (hash(i * 5) - .5) * 128, on = fire * 1.2 - abs(X) / 90; if (on > 0 && u0 < .84 + a * .16) D.rect(x + X, y - 3 + hash(i * 11) * 6, 1 + (i % 3 ? 1 : 0), 1, i % 4 ? C.w0 : C.w1) } // 落一层灰
  P.blit(x, y, { mono: o.mono });
  if (fire && !o.mono) { for (let i = 0; i < 16; i++) { const q = fire * 1.5 - hash(i * 7) * .8; if (q > 0 && q < 1) D.px(x + (hash(i * 3) - .5) * 116 + sin(q * 7 + i) * 3, y - 5 - q * (22 + 26 * hash(i)), q < .4 ? C.l3 : q < .75 ? C.l1 : C.l0, 1) } D.glow(x, y - 8, 78, 130 * sin(cl(fire * 1.1) * Math.PI) * (.88 + .12 * sin(t * 23)), .5) }
  if (!o.mono && u0 > .4) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const q = (t * .5 + i / 3 + (s > 0 ? .17 : 0)) % 1; D.puff(x + s * 11 + sin(q * 5 + i + s) * 3, y - 12 - q * 26, 1.6 + q * 4, C.gry, .34 * (1 - q) * cl((u0 - .4) * 6) * cl((1 - u0) * 6), 1) }
  return { head: [x, y - 37], tip: [x, y], mouth: [x, y - 24] };
}

// ===== 小丑：庙会上算命摆摊的老滑头。盘腿坐着，(x,y) 是屁股底下正中 =====
const SHADE = D.swap({ p2: 'p0', p1: 'pe', p0: 'pe', pe: 'w1', c1: 'c0', c2: 'c0', g1: 'g0', g2: 'g0', w3: 'w1', w2: 'w1' });
const JP = pad(132, 124, 66, 104), c4 = s => s.split(' ').map(k => C[k]), JR = c4('ink c1 c2 c0'), JB = c4('ink r1 r3 r0'), JN = c4('ink s1 s2 s0'), JW = c4('ink p1 p2 p0'), FIRE = { lt: [-.12, .97] }, JMAP = D.swap({ c1: 'r2', c2: 'r3', c0: 'r1' });
// 身子：一张王牌
function jcard() { return D.make('g_jbody', 19, 26, p => { for (let y = 0; y < 26; y++) for (let x = 0; x < 19; x++) { const cx = Math.min(x, 18 - x), cy = Math.min(y, 25 - y); if (cx + cy === 0) continue; p(x, y, cx === 0 || cy === 0 ? C.ink : x === 1 ? C.p2 : x === 17 ? C.pe : y < 9 ? (y > 6 && (x + y) % 2 ? C.p1 : C.p0) : C.p1) } const st = ['....x....', '....x....', '...xxx...', 'xxxxxxxxx', '.xxxxxxx.', '..xxxxx..', '..xxxxx..', '.xxx.xxx.', '.x.....x.']; st.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'x') p(5 + i, 11 + j, i < 4 || i === 4 && j < 4 ? C.he : C.r1) })) }) }
let jm = { mood: '', t: 0 };
function joker(x, y, o = {}) {
  const P = JP, t = o.t || 0, mood = o.mood || 'idle'; let u = cl(o.u || 0); P.clear();
  // 没给 u 的 take：手伸到火边就停住，手心朝下一招一招地叫牌过来，直到换别的表情
  let beck = 0; if (jm.mood !== mood || t < jm.t) jm = { mood, t }; if (!o.u && mood === 'take') { const d = t - jm.t; u = Math.min(.5, d / 1.5); beck = d > .7 && sin((d - .7) * 11) > .3 ? 1 : 0 }
  const inCamp = stage && stage.x === x && stage.y === y && abs(stage.t - t) < .001, wall = o.wall || inCamp && stage.wall;
  const talk = mood === 'talk', grin = mood === 'grin', take = mood === 'take', reach = take ? ss(u / .32) * (1 - ss((u - .72) / .28)) : 0, shut = take && (u > .55 || beck), beat = Math.floor(t * 9);
  const bob = sin(t * 1.9) > .3 ? 1 : 0, nod = talk ? (sin(t * 8.3) + sin(t * 5.1) > .5 ? 1 : 0) : 0, lean = rd(sin(t * .8) * 1.1 + reach * 3 - (grin ? 1 : 0)), hx = -2 + lean, hy = -56 + bob + nod + rd(reach * 3) + (grin ? 1 : 0);
  if (!o.noshadow && !o.mono && !inCamp) S.shadow(x, y, 24, .75); // 营地里影子烤在底图上，免得把火苗擦掉一条
  // 身子和背后那只胳膊
  const Rh = [12 + reach * 8, -17 + (sin(t * 2.6 + 1.6) > .2 ? 1 : 0) + reach * 18], Lh = [-12, -17 + (sin(t * 2.6) > .2 ? 1 : 0)];
  if (talk) { Rh[0] += 4 + rd(sin(t * 3.1) * 2); Rh[1] += -9 + (sin(t * 6.2) > .3 ? 2 : 0) } if (grin) { Lh[0] += 5; Rh[0] -= 5; Rh[1] += 1; Lh[1] += 1 }
  P.img(jcard(), lean * .5, -8 + bob, {});
  // 盘着的腿：小腿交叉，两只翘头鞋从对面膝盖前面伸出来
  P.limb([[13, -7, 4.8], [-7, -3.6, 3.4]], JB, 0, FIRE); P.limb([[-13, -7, 4.8], [7, -3.6, 3.4]], JR, 0, FIRE); P.img('g_jshoe', -14, 1, { flip: 1, map: JMAP }); P.img('g_jshoe', 14, 1);
  // 胳膊：细胳膊，袖口像喇叭，一圈金边
  const slv = (s, H, col) => { const pt = talk && s > 0, ex = pt ? 21 : s * 19 + (H[0] - s * 12) * .45, ey = pt ? -14 + bob : -20 + bob + (H[1] + 17) * .4, q = Math.hypot(H[0] - ex, H[1] + 2 - ey) || 1, ax = (H[0] - ex) / q, ay = (H[1] + 2 - ey) / q, mx = H[0] - ax * 4, my = H[1] + 2 - ay * 4; P.limb([[s * 8 + lean * .6, -31 + bob, 3.4], [ex, ey, 3.2], [mx, my, 5]], col, 0, FIRE); for (let i = -6; i <= 6; i++) for (let k = -1; k <= 2; k++) P.px(mx - ay * i + ax * (k + 1.5), my + ax * i + ay * (k + 1.5), abs(i) === 6 || k === 2 || k === -1 ? C.ink : k ? C.g1 : C.g0) };
  slv(1, Rh, JB); slv(-1, Lh, JR);
  // 领子：一圈尖角，尖上一颗金珠
  for (const [a, b, c] of [[-14, -27, 1], [14, -27, 0], [-8, -23, 0], [8, -23, 1], [0, -20, 1]]) { const X = a + lean, Y = -36 + bob, n = b + 36; for (let j = 0; j <= n; j++) { const w = (1 - j / n) * 4.6 + .3, cx = mix(X * .55, X, j / n); for (let i = -Math.ceil(w) - 1; i <= Math.ceil(w) + 1; i++) { const e = abs(i) - w; if (e < 1) P.px(cx + i, Y + j, e > 0 ? C.ink : c ? (j > n * .5 ? C.r3 : C.r1) : (j > n * .5 ? C.c2 : C.c1)) } } P.px(X, Y + n, C.g2); P.px(X - 1, Y + n, C.ink); P.px(X + 1, Y + n, C.ink); P.px(X, Y + n + 1, C.g1); P.px(X, Y + n + 2, C.ink) }
  // 帽子两个角：晃得比头慢半拍，尖上挂铃铛
  const sw = i => sin(t * 1.9 - .9 + i) * 1.5 + (talk ? sin(t * 8.3 - .8 + i) * 1.3 : 0);
  const horn = (s, col) => { const w = sw(s), bx = hx + s * 27 + w, by = hy + 3 + abs(w) * .5; P.limb([[hx + s * 6, hy - 2, 7], [hx + s * 13 + w * .3, hy - 11, 6.2], [hx + s * 21 + w * .7, hy - 10, 4.3], [bx, by - 4, 2.2]], col, 0, FIRE); P.img('g_jbell', bx, by + 3, { flip: s < 0 }) };
  horn(1, JB); horn(-1, JR);
  // 头
  const at = (n, a, b, q) => P.img(n, hx - 11 + a, hy + b, { ax: 0, ay: 0, ...q }), up = grin || take && reach > .3 ? 1 : 0;
  at('g_jhead', 0, 0); at(grin || take && reach > .5 ? 'g_jm1' : talk ? (hash(beat) > .6 ? 'g_jm2' : hash(beat) > .28 ? 'g_jm3' : 'g_jm0') : 'g_jm0', 5, 12);
  at('g_jbrow', 1, 3 - (up || talk && sin(t * 2.3) > .6 ? 1 : 0)); at('g_jspec', 1, 6);
  // 镜片里：平时映着两团小火，笑起来是两道弯弯的光
  { const f = beat % 3, X = hx - 11, Y = hy + 9; if (up) for (const [a, b] of [[2, 1], [3, 0], [4, 0], [5, 1], [11, 1], [12, 0], [13, 0], [14, 0], [15, 0], [16, 1], [11, 2], [16, 2]]) P.px(X + a, Y + b, b ? C.l1 : C.l2, 1); else for (const a of [3, 13]) { P.px(X + a, Y + 1, C.l1, 1); P.px(X + a, Y, f ? C.l2 : C.l1, 1); P.px(X + a + (f === 1 ? 0 : f - 1), Y - 1, f === 1 ? C.l1 : C.l0, 1); P.px(X + 1 + a, Y + 1, C.l1, 1) } }
  // 山羊胡
  { const bx = hx, by = hy + 20, w = sin(t * 2.4) * .8 + nod; P.limb([[bx, by, 2], [bx - 1 - w * .4, by + 4, 1.6], [bx - 3 - w, by + 9, .5]], JW, 0, FIRE) }
  // 大长鼻子：先往下、再往前一勾，鼻头红
  { const nx = hx - 3, ny = hy + 9; P.limb([[nx, ny, 1.7], [nx - 3, ny + 3.4, 2.2], [nx - 8, ny + 6, 2], [nx - 12, ny + 6.4, 2.9]], JN, 0, FIRE); for (const [a, b] of [[-14, 6], [-14, 7], [-13, 7], [-13, 8], [-12, 8], [-11, 8]]) P.px(nx + a, ny + b, C.hl); P.px(nx - 12, ny + 5, C.s1) }
  // 帽圈：一圈金色尖牙
  for (let i = -10; i <= 10; i++) { const X = hx + i, e = abs(i) === 10, q = (i + 10) % 4; P.px(X, hy - 3, C.ink); P.px(X, hy - 2, e ? C.ink : C.g0); P.px(X, hy - 1, e ? C.ink : C.g1); P.px(X, hy, e ? C.ink : q === 0 ? C.g0 : C.g1); P.px(X, hy + 1, q === 0 ? C.ink : q === 2 ? C.g2 : C.g1); P.px(X, hy + 2, q === 2 ? C.g2 : C.ink); if (q === 2) P.px(X, hy + 3, C.ink) }
  // 三张牌：左手倒右手
  const cards = []; for (let i = 0; i < 3; i++) {
    if (grin || take || talk) { const a = i - 1; cards.push([Lh[0] + (grin ? 5 : 0) + a * 6, Lh[1] - 6 + abs(a) * 1.5, a * .3, grin ? -1 : 1]); continue }
    const T = (t * .62 + 10 - i * .13) % 2, q = cl((T % 1) * 1.9), v = T < 1 ? ss(q) : 1 - ss(q), hop = q < 1 ? sin(q * Math.PI) : 0; cards.push([mix(Lh[0] + 1, Rh[0] - 1, v) + (i - 1) * 2 * (1 - hop), mix(Lh[1], Rh[1], v) - 6 - hop * 9, (i - 1) * .2 * (1 - hop) + (v - .5) * .5, hop > .05 ? cos(q * TAU) : 1]);
  }
  for (const [X, Y, r, f] of cards) P.img(f < 0 ? 'g_jcardf' : 'g_jcardb', X, Y, { ay: 6, rot: rd(r * 20) / 20, sx: abs(f) > .85 ? 1 : Math.max(.2, abs(f)) });
  P.img('g_jhand', Lh[0], Lh[1] + 4, { ay: 7 }); if (reach > .15) P.img(shut ? 'g_jfist' : 'g_jpalm', Rh[0] - 1, Rh[1] + (shut ? 7 : 13)); else P.img(talk ? 'g_jpoint' : 'g_jhand', Rh[0], Rh[1] + 4, talk ? { ay: 11 } : { ay: 7, flip: 1 });
  if (wall) { // 身后墙上的影子：放大、抬高，只压暗墙的颜色
    const { A } = D.raw(), [dx, dy, sc] = wall, X0 = rd(x + dx - 62 * sc), X1 = rd(x + dx + 62 * sc), Y0 = rd(y + dy - 100 * sc), Y1 = rd(y + dy); for (let j = Math.max(0, Y0); j < Math.min(D.H, Y1); j++) for (let i = Math.max(0, X0); i < Math.min(D.W, X1); i++) { const u = Math.floor((i - x - dx) / sc) + P.ox, v = Math.floor((j - y - dy) / sc) + P.oy; if (u >= 0 && v >= 0 && u < P.w && v < P.h && P.a[v * P.w + u]) { const k = j * D.W + i; A[k] = SHADE[A[k]] } } }
  P.blit(x, y, { mono: o.mono, keep: inCamp }); return { hand: [rd(x + Rh[0]), rd(y + Rh[1])], head: [x + hx, y + hy + 10] };
}

// ===== 场景共用 =====
// 一串颜色从暗到亮，v 可以是小数，中间用网点
const ramp = s => { const c = c4(s); return (v, x, y) => { v = cl(v, 0, c.length - 1); const k = Math.floor(v); return c[Math.min(c.length - 1, k + ((v - k) * 16 > bay(x & 3, y & 3) + .5 ? 1 : 0))] } };
const FELT = ramp('blk n0 f0 f1 f2 f3 f4'), NIGHT = ramp('blk n0 n1 n2 n3 n4'), PAPER = ramp('w0 w1 pe p0 p1 p2'), GLASS = ramp('blk n0 f0 cb cg'), TIN = ramp('ink m0 m1 m2 m3');
// 会抖的火苗：几条舌头叠在一起，一格一格地跳
function blaze(x, y, t, w, h, lean = 0) {
  const T = Math.floor(t * 12) / 12, n = 5, tg = []; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) / ((n - 1) / 2), k = 1 - abs(a) * .55, f = .78 + .22 * sin(T * (7.3 + i * 1.7) + i * 2.1); tg.push([a * w * .32 + sin(T * 3.1 + i) * .8, h * k * f, w * (.3 - abs(a) * .07), i * 1.7]) }
  for (let j = 0; j <= h; j++) for (let i = -Math.ceil(w * .7); i <= w * .7; i++) { let v = -9; for (const [cx, hh, ww, ph] of tg) { const q = j / hh; if (q > 1) continue; const sx = cx + (sin(j * .23 - T * 9 + ph) * 1.7 * q + lean * q * q * 6) * (h / 26), hw = ww * (q < .22 ? .72 + q * 1.27 : 1 - ((q - .22) / .78) ** 1.35); const e = 1 - abs(i - sx) / Math.max(.4, hw); if (e > 0) v = Math.max(v, e * (1.15 - q * .75) + (1 - q) * .28) } if (v < 0) continue; const c = v > .98 ? C.l3 : v > .6 ? C.l2 : v > .26 ? C.l1 : C.l0; D.px(x + i, y - j, c, 1) }
}
// 火星子往上飘
function sparks(x, y, t, n, h, w) { for (let i = 0; i < n; i++) { const q = (t * (.28 + hash(i) * .3) + hash(i + 50)) % 1, k = Math.floor(t * (.28 + hash(i) * .3) + hash(i + 50)), X = x + (hash(i * 7 + k) - .5) * w + sin(q * 7 + i) * (3 + q * 7), Y = y - q * h; if (q < .82 || (t * 16 + i | 0) % 2) D.px(X, Y, q < .3 ? C.l2 : q < .65 ? C.l1 : C.l0, 1) } }
// 小东西：瓶盖凳子、火柴、花生、瓜子
function cap(P, x, y, r, top, hi) { const ry = r * .42, hh = Math.max(4, rd(r * .36)); P.ell(x, y + 2, r + 2, ry + 1.6, (i, j) => bay((x + i) & 3, (y + j) & 3) < 11 ? C.f0 : 0); for (let j = 0; j <= hh; j++) for (let i = -r - 1; i <= r + 1; i++) { const e = Math.sqrt(Math.max(0, 1 - (i / (r + j * .22)) ** 2)) * ry; if (abs(i) > r + j * .22) continue; const Y = y - hh + e + j; const tooth = (i + 40) % 4; if (j === hh && tooth > 1) { P.px(x + i, Y - 1, C.ink); continue } P.px(x + i, Y, j === hh || abs(i) >= r + j * .22 - 1 ? C.ink : tooth === 0 ? C.m2 : tooth === 2 ? C.m0 : C.m1) } P.ell(x, y - hh, r, ry, (i, j, q) => q > .8 ? (j < 0 ? C.m1 : C.m3) : i * .4 - j < -r * .1 ? hi : top, C.ink) }
function matchstick(P, x0, y0, x1, y1, burnt) { P.line(x0, y0 + 2, x1, y1 + 2, 2, C.f0); P.line(x0, y0, x1, y1, 3, C.ink); P.line(x0, y0, x1, y1, 1, burnt ? C.w1 : C.gw1); const a = Math.atan2(y1 - y0, x1 - x0); if (!burnt) P.line(x0, y0 - (abs(cos(a)) > .5 ? 1 : 0), mix(x0, x1, .8), mix(y0, y1, .8) - (abs(cos(a)) > .5 ? 1 : 0), 1, C.gw2); P.ell(x1, y1, 2.6, 2.2, burnt ? C.w0 : C.c1, C.ink); if (!burnt) P.px(x1 - 1, y1 - 1, C.c2) }
const peanut = (P, x, y, f = 1) => { P.ell(x, y + 3, 9, 2.4, (i, j) => bay((x + i) & 3, (y + j) & 3) < 10 ? C.f0 : 0); P.limb([[x - 4.5 * f, y, 3.7], [x, y - .8, 2.6], [x + 4.6 * f, y - 1.8, 3.4]], c4('ink w3 w4 w2')); for (const [a, b] of [[-6, 0], [-3, 1], [-4, -2], [0, -1], [3, 0], [5, -1], [4, -4], [7, -3]]) P.px(x + a * f, y + b, C.w2) };
const seed = (P, x, y, k) => { x = rd(x); y = rd(y); P.ell(x + 1, y + 2, 4, 1.6, (i, j) => bay((x + i) & 3, (y + j) & 3) < 10 ? C.f0 : 0); P.img('g_seed' + k % 3, x, y, { ay: 3, flip: k & 4 }) };
// 搪瓷缸：黑地里一个大块头。warm＝有火的那边（-1 左 1 右 0 没有），cold＝有月光的那边
function mug(P, x, y, warm, cold) {
  const r = 21, h = 36, M = ramp('blk n1 n2 n3 m1 m2'); P.ell(x, y + 1, r + 6, 5, (i, j) => bay((x + i) & 3, (y + j) & 3) < 13 ? C.blk : 0);
  { const s = cold || 1, hx = x + s * (r + 2), hy = y - 20; for (let a = -20; a <= 20; a++) { const g = a / 20 * 1.75; for (let k = 0; k < 5; k++) P.px(hx + s * cos(g) * (11 - k), hy + sin(g) * (13 - k), k === 0 || k === 4 ? C.ink : k === 1 ? C.n4 : C.n2) } }
  for (let j = -4; j <= h; j++) for (let i = -r; i <= r; i++) { const e = Math.sqrt(1 - (i / (r + .5)) ** 2) * 6, Y = y - h + e + j, u = i / r; if (j < 0) continue; const hem = j > h - 6 ? 1 : 0; if (j + e > h + 5) continue; let v = 1.2 + (cold ? 1.9 * Math.exp(-(((u * cold - .86) / .1) ** 2)) + .7 * Math.exp(-(((u * cold - .5) / .2) ** 2)) : 0) + (warm ? 2.6 * Math.exp(-(((u * warm - .8) / .16) ** 2)) + 1.1 * Math.exp(-(((u * warm - .4) / .28) ** 2)) : 0); P.px(x + i, Y, abs(i) === r || j === h ? C.ink : j < 3 ? (v > 2.4 ? C.b1 : C.b0) : M(v - hem * .4, x + i, Y)) }
  P.ell(x, y - h, r, 6, (i, j, q) => q > .84 ? (j < 0 ? C.n3 : i * (cold || 1) > 2 ? C.n4 : C.b1) : j < -1 ? C.blk : C.n1, C.ink);
}

// ===== 场和场之间：火堆边 =====
// 游戏里竖屏下半边是本事牌和老K，横屏右半边也是：小丑一伙让开，竖屏靠上、横屏靠左
function campPos(L) {
  const W = L.W, H = L.H, tall = L.tall, fx = rd(W * (tall ? .46 : .235)), fy = rd(H * (tall ? .385 : .59));
  return { fire: [fx, fy], joker: [fx - 3, fy - 13], hz: Math.max(18, fy - 92), flag: [fx - 50, fy - 14], lamp: [fx + 71, fy - 36], seats: [[fx - 52, fy + 9], [fx + 57, fy + 11], [fx - 34, fy + 30], [fx + 39, fy + 32]] };
}
// 桌布：离火越远越沉。lit(x,y) 给出 0..6 的明暗
function felt(P, W, H, top, lit) { for (let x = 0; x < W; x++) for (let y = Math.max(0, Math.ceil(top(x))); y < H; y++) { const n = hash(x * 131 + y * 977), nap = sin(x * .21 + y * .5) * .12 + sin(x * .07 - y * .19) * .16; P.px(x, y, FELT(lit(x, y) + nap + (n > .97 ? .8 : n < .04 ? -.7 : 0), x, y)) } }
function bottle(P, x, y, r, hgt, f = 1, dim = 0) { // 啤酒瓶：黑乎乎一大条，挨着火那边有一道绿光，另一边一线月光。f＝火在哪边（1 右 -1 左）
  const body = rd(hgt * .6), sh = rd(hgt * .2); P.ell(x, y, r + 5, 5, (i, j) => bay((x + i) & 3, (y + j) & 3) < 12 ? C.blk : 0);
  for (let j = 0; j <= hgt; j++) { const q = j <= body ? 1 : j <= body + sh ? mix(1, .34, ss((j - body) / sh)) : .34, w = r * q, Y = y - j; if (Y < 0) break; for (let i = -Math.ceil(w); i <= w; i++) { const u = i / w * f, n = j < 3 ? 1 - ((3 - j) / 4) : 1; let c, v = .75 - dim * .5 + (2.6 - dim) * Math.exp(-(((u - .8) / .11) ** 2)) * n + 1.1 * Math.exp(-(((u - .52) / .06) ** 2)) + .4 * Math.exp(-(((u + .2) / .4) ** 2)); if (abs(i) > w - 1) c = C.ink; else if (u < -.8 && u > -.94) c = (Y >> 1) % 9 < 6 ? C.n3 : C.n2; else c = GLASS(v, x + i, Y); P.px(x + i, Y, c) } }
  // 酒标：半边在暗处，当中一颗星
  const l0 = rd(body * .3), l1 = rd(body * .8), lm = (l0 + l1) / 2, star = ['....#....', '....#....', '...###...', '#########', '.#######.', '..#####..', '..#####..', '.###.###.', '.#.....#.'];
  for (let j = l0; j <= l1; j++) for (let i = -r + 1; i < r; i++) { const u = i / r * f, Y = y - j + rd((1 - u * u) * 2), band = j - l0 < 9 || l1 - j < 9, line = j - l0 === 9 || l1 - j === 9 || j === l0 || j === l1, v = .9 + (2 - dim) * cl(u * 1.1 + .1) + (u > .86 ? -.8 : 0), k = u + (bay(x + i, Y) / 16 - .5) * .7 - dim * .5, red = k > .3 ? C.c1 : k > -.45 ? C.c0 : C.r1; let c = line ? (k > .1 ? C.g0 : C.w1) : band ? red : PAPER(v, x + i, Y); const d = Math.hypot(i * 1.05, j - lm); if (!band && !line && d < 10.5) { c = red; const s = star[rd(lm - j + 4)]; if (s && s[i + 4] === '#') c = u - dim * .4 > -.05 ? C.g1 : C.g0 } P.px(x + i, Y, c) }
}
// 火柴盒：大的一只立着当后墙，抽屉半拉开，火柴头露在外面。墙上投着小丑的影子
function box(P, x, y) {
  const w = 58, h = 74, sd = 10; P.ell(x + 34, y + 2, 46, 5, (i, j) => bay((x + i) & 3, (y + j) & 3) < 11 ? C.blk : 0);
  // 抽屉和火柴头
  P.rect(x + 4, y - h - 8, w - 8, 12, C.ink); P.rect(x + 5, y - h - 7, w - 10, 10, C.w1); P.rect(x + 7, y - h - 7, w - 14, 8, C.ink); for (let i = 0; i < 9; i++) { const X = x + 10 + i * 5 + rd(hash(i) * 1.4 - .7), Y = y - h - 5 - rd(hash(i + 9) * 5); P.rect(X - 1, Y, 3, 12, C.ink); P.rect(X, Y, 1, 11, C.gw1); P.ell(X, Y - 1, 2.4, 2.8, (a, b) => b < 0 && a < 1 ? C.c2 : C.c1, C.ink) } P.rect(x + 5, y - h - 1, w - 10, 2, C.w2); P.rect(x + 5, y - h - 2, w - 10, 1, C.w3);
  // 正面：大红的画片，金框，底下一排金点子。留一大片平的，好看清他的影子；靠火的左下角最亮
  P.rect(x, y - h, w, h, C.ink); for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
    const e = Math.min(i, w - 1 - i, j, h - 1 - j), X = x + i, Y = y - h + j, lum = 1.5 - i / w * .5 - (1 - j / h) * .8, b = bay(X, Y) / 16; let c;
    if (e < 3) c = PAPER(3.6 + lum * .8, X, Y); else if (e === 3) c = C.c0; else if (e < 6) c = e === 5 && lum + b * .4 > 1.1 ? C.g2 : lum + b * .5 > .55 ? C.g1 : C.g0; else if (e === 6 || j === h - 17) c = C.c0; else if (j > h - 17) c = C.g1;
    else c = lum + b * .5 > 1.42 ? C.c2 : C.c1; if (hash(i * 3 + j * 91) > .986 && e < 7) c = C.pe; P.px(X, Y, c) }
  for (let i = 7; i < w - 7; i++) for (let j = 0; j < 9; j++) { const a = (i - 7) % 11 - 5, d = abs(a) + abs(j - 4); P.px(x + i, y - 16 + j, d < 3 ? C.g2 : d < 5 ? C.c1 : j === 0 || j === 8 ? C.c1 : C.g1) }
  // 侧面：擦火柴的那条
  P.poly([[x + w - 1, y - h], [x + w + sd, y - h - 6], [x + w + sd, y - 6], [x + w - 1, y]], (X, Y) => { const k = X - x - w; return k > 1 && k < 8 ? ((X * 3 + Y * 5) % 7 < 2 ? C.w1 : C.w0) : C.w1 }, C.ink);
}
// 小棚子：两张火柴盒皮支起来，里头一只抽屉当床，门口挂红灯笼。(x,y) 是门口左脚
function tent(P, x, y) {
  const B = [x + 19, y - 43], E = [x + 38, y + 3]; P.ell(x + 32, y + 1, 38, 6, (i, j) => bay((x + i) & 3, (y + j) & 3) < 13 ? C.blk : 0);
  P.poly([[x, y], B, E], (X, Y) => { const d = y + 2 - Y; return d < 7 ? (bay(X, Y) < 9 ? C.w2 : C.w1) : d < 15 ? (bay(X, Y) < 15 - d ? C.w1 : C.w0) : C.blk });
  // 床：抽屉、枕头、花被子
  P.rect(x + 10, y - 8, 20, 9, C.ink); P.rect(x + 11, y - 5, 18, 5, C.w3); P.rect(x + 11, y - 5, 18, 1, C.w4); P.rect(x + 11, y - 1, 18, 1, C.w2); P.rect(x + 15, y - 10, 14, 5, C.ink); for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) P.px(x + 16 + i, y - 9 + j, (i + j * 2) % 5 === 0 ? C.p2 : j ? C.b1 : C.b2); P.ell(x + 13, y - 7.6, 3, 2, C.p2, C.ink);
  // 右边那张皮：背着火，暗
  const at = (X, Y) => { const a = X - B[0], b = Y - B[1]; return [(a * 46 - b * 19) / 1210, (b * 23 + a * 8) / 1210] };
  P.poly([B, [B[0] + 23, B[1] - 8], [E[0] + 23, E[1] - 8], E], (X, Y) => { const [u, v] = at(X, Y), lum = 2.9 - u * .9 - v * .5, k = (u < .11 || u > .89 || v < .05 || v > .95) ? 0 : v > .72 && v < .9 ? 1 : 2, d = Math.hypot((u - .5) * 24, (v - .37) * 49); return !k ? PAPER(lum + .4, X, Y) : k === 1 ? ((X * 3 + Y * 5) % 7 < 2 ? C.w2 : C.w1) : d < 6 ? C.c1 : d < 8 ? PAPER(lum + 1, X, Y) : u < .17 || u > .83 || v < .1 || v > .68 ? C.c0 : PAPER(lum - .2, X, Y) }, C.ink);
  P.line(B[0] + 1, B[1] - 1, B[0] + 23, B[1] - 9, 1, C.n4);
  // 两条纸板的边，照得亮亮的
  P.line(x, y, B[0], B[1], 4, C.ink); P.line(x, y, B[0], B[1], 2, C.p1); P.line(B[0], B[1], E[0], E[1], 4, C.ink); P.line(B[0], B[1], E[0], E[1], 2, C.p0); P.line(x + 1, y - 1, B[0] + 1, B[1], 1, C.p2);
  // 灯笼
  const lx = B[0], ly = B[1] + 14; P.line(lx, B[1] + 3, lx, ly - 5, 1, C.w3); P.ell(lx, ly, 5.4, 4.6, (i, j) => abs(i) > 3 ? C.c1 : i === 0 || abs(i) === 2 ? C.l1 : C.c2, C.ink); P.rect(lx - 2, ly - 5, 5, 1, C.g1); P.rect(lx - 2, ly + 5, 5, 1, C.g1); P.rect(lx, ly + 6, 1, 3, C.g1); P.px(lx - 1, ly + 8, C.c2); P.px(lx + 1, ly + 8, C.c2);
}
// 火堆：翻过来的瓶盖，花边朝上，里头横七竖八几根火柴
function pit(P, x, y) {
  const rx = 28, ry = 9; P.ell(x, y + 9, rx + 6, 7, (i, j) => bay((x + i) & 3, (y + j) & 3) < 12 ? C.f0 : 0);
  for (let i = -rx; i <= rx; i++) { const e = Math.sqrt(1 - (i / rx) ** 2) * ry, k = (i + 60) % 5; P.rect(x + i, y - e - (k < 3 ? 3 : 1), 1, 4, C.ink); P.rect(x + i, y - e - (k < 3 ? 2 : 0), 1, 3, k === 1 ? C.m3 : C.m1) }
  P.ell(x, y, rx, ry, (i, j, r) => r > .9 ? C.m1 : r > .7 ? (j < 0 ? C.w1 : C.w2) : r > .45 ? (hash(i * 7 + j * 31) > .6 ? C.l0 : C.w0) : hash(i * 7 + j * 31) > .35 ? C.l1 : C.l0);
  for (const [a, b, c, d] of [[-30, 5, 4, -5], [29, 4, -6, -4], [-19, -9, 8, 1], [21, -8, -7, 1], [-10, 9, 3, -7], [13, 10, -3, -6]]) { P.line(x + a, y + b, x + c, y + d, 3, C.ink); P.line(x + a, y + b, x + mix(a, c, .5), y + mix(b, d, .5), 1, C.gw1); P.line(x + mix(a, c, .5), y + mix(b, d, .5), x + mix(a, c, .72), y + mix(b, d, .72), 1, C.w0); P.line(x + mix(a, c, .72), y + mix(b, d, .72), x + c, y + d, 1, C.l1) }
  for (let i = -rx; i <= rx; i++) { const e = Math.sqrt(1 - (i / rx) ** 2) * ry, k = (i + 60) % 5, up = k < 3 ? 2 : 0; for (let j = -up; j <= 9; j++) { if (abs(i) > rx - Math.max(0, j) * .45) continue; const v = 1.4 + (k === 1 ? 1.5 : k === 0 || k === 2 ? .6 : -.7) - abs(i / rx) * .9 - Math.max(0, j) * .1; P.px(x + i, y + e + j, j === 9 || j === -up || abs(i) > rx - 1 - Math.max(0, j) * .45 ? C.ink : j === -up + 1 ? C.m3 : TIN(v, x + i, j)) } }
}
// 桌布靠边的一圈回纹
const FRET = ['#######.', '#.....#.', '#.###.#.', '#.#...#.', '#.#####.', '#.......', '########'];
function campBuild(L) {
  const W = L.W, H = L.H, P = pad(W, H, 0, 0), q = campPos(L), [fx, fy] = q.fire, hz = q.hz, xc = rd(W * (L.tall ? .92 : .91)), top = x => x < xc ? hz + 7 - x / xc * 7 : hz + (x - xc) * 1.25;
  // 黑屋子和一扇有月光的窗
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) P.px(x, y, NIGHT(.9 + (y / hz) * .25, x, y));
  { const ww = L.tall ? 66 : 92, wh = hz - 8, wx = L.tall ? W - ww - 8 : rd(W * .54), wy = -8, bar = rd(wh * .45), mx = wx + rd(ww * .72), my = wy + rd(wh * .26) + 4; for (let j = 0; j < wh; j++) for (let i = 0; i < ww; i++) { const e = Math.min(i, ww - 1 - i, wh - 1 - j), b = abs(i - ww / 2) < 1.6 || j === bar || j === bar + 1, X = wx + i, Y = wy + j; P.px(X, Y, e < 2 ? C.n0 : e === 2 ? C.n1 : b ? C.n0 : Math.hypot(X - mx, Y - my) < 6 && Math.hypot(X - mx + 3, Y - my + 2) > 5.6 ? C.moon : NIGHT(1.9 + 1.5 * cl(1 - Math.hypot(X - mx, Y - my) / 46), X, Y)) } for (let i = 0; i < 9; i++) { const X = wx + 6 + rd(hash(i * 3 + 1) * (ww - 12)), Y = wy + 10 + rd(hash(i * 5 + 2) * (wh - 20)); if (P.get(X, Y) !== C.n0) P.px(X, Y, C.n4) } P.rect(wx - 4, wy + wh, ww + 8, 3, C.n1); P.rect(wx - 4, wy + wh, ww + 8, 1, C.n3) }
  // 桌布，边上一圈回纹，桌沿一圈木头
  const lum = (x, y) => { const d = Math.hypot((x - fx) / 96, (y - fy) / (y < fy ? 78 : 62)); return Math.max(1.2 + .75 * cl(1 - (y - fy) / (H - fy)) - .5 * cl((abs(x - fx) - 110) / 220), 5 - d * 2.3) };
  felt(P, W, H, top, lum); for (let x = 0; x < xc; x++) { const y0 = rd(top(x)) + 11; for (let j = 0; j < 7; j++) if (FRET[j][x % 8] === '#') P.px(x, y0 + j, FELT(lum(x, y0 + j) + .85, x, y0 + j)) }
  for (let x = 0; x < W; x++) { const y = rd(top(x)), n = x < xc ? 7 : 12; for (let j = 0; j < n; j++) if (y + j < H) P.px(x, y + j, j === 0 ? C.w2 : j === 1 ? C.w3 : j < n - 2 ? ((x + j * 13) % 37 < 9 && j % 3 === 0 ? C.w0 : C.w1) : j === n - 2 ? C.w0 : C.ink) }
  // 大家伙，从远到近
  if (!L.tall) { mug(P, rd(mix(fx + 130, W, .38)), hz + 42, -1, 1); bottle(P, rd(mix(fx + 130, W, .7)), hz + 36, 19, 180, -1, 1) }
  bottle(P, fx - 128, fy - 38, 20, 190); bottle(P, fx - 82, fy - 24, 21, 190); box(P, fx + 12, fy - 22); tent(P, fx + 52, fy - 9);
  // 幌子的杆：一根筷子插在线轴里
  { const [x, y] = q.flag; P.ell(x, y + 1, 10, 3.4, (i, j) => bay((x + i) & 3, (y + j) & 3) < 12 ? C.f0 : 0); P.rect(x - 8, y - 2, 17, 3, C.ink); P.rect(x - 7, y - 2, 15, 2, C.w3); P.rect(x - 6, y - 9, 13, 7, C.ink); for (let j = 0; j < 6; j++) { P.rect(x - 5, y - 8 + j, 11, 1, j % 2 ? C.b0 : C.b1); P.rect(x + 1, y - 8 + j, 3, 1, j % 2 ? C.b1 : C.b2) } P.rect(x - 8, y - 12, 17, 4, C.ink); P.rect(x - 7, y - 11, 15, 2, C.w3); P.rect(x - 7, y - 11, 15, 1, C.w4); P.rect(x - 1, y - 96, 3, 86, C.ink); P.rect(x, y - 96, 1, 85, C.w4); P.rect(x - 11, y - 92, 23, 3, C.ink); P.rect(x - 10, y - 91, 21, 1, C.w4) }
  P.ell(q.joker[0], q.joker[1], 25, 3.6, (i, j) => bay((q.joker[0] + i) & 3, (q.joker[1] + j) & 3) < 12 ? C.f0 : 0);
  // 凳子、零碎
  q.seats.forEach(([x, y], i) => cap(P, x, y, i < 2 ? 12 : 11, [C.c1, C.b1, C.g0, C.cb][i], [C.c2, C.b2, C.g1, C.cg][i])); pit(P, fx, fy);
  peanut(P, fx - 74, fy + 27, 1); peanut(P, fx + 78, fy + 30, -1); if (!L.tall) peanut(P, fx + 118, fy + 6, 1); matchstick(P, fx + 6, fy + 27, fx + 24, fy + 21, 1); matchstick(P, fx - 64, fy + 44, fx - 44, fy + 50, 0);
  for (const [a, b, k] of [[-8, 34, 0], [2, 40, 1], [-74, 10, 2], [90, 18, 5], [60, 40, 4], [-90, 36, 1], [104, 34, 0], [-18, 52, 6]]) seed(P, fx + a, fy + b, k);
  return P.a.slice();
}
// 每帧先画这个（幌子、火），紧跟着再画小丑：他会自己坐到火后面，影子投到火柴盒上
let stage = null;
// 有牌跳进火里（小丑正伸手）的时候，火苗窜起来，过一会儿再落下去
let heat = 0, heatT = -9;
function campDraw(t, L) {
  { const d = t - heatT, w = jm.mood === 'take' && t - jm.t > .95 ? 1 : 0; heatT = t; heat = d >= 0 && d < .3 ? mix(heat, w, Math.min(1, d * (w ? 8 : 1.7))) : 0 }
  const q = campPos(L), [fx, fy] = q.fire, jit = hash(Math.floor(t * 9)) - .5, [x, y] = q.flag, n = 52, w = 15, y0 = y - 90, sway = j => rd(sin(t * 1.25 - j * .07) * j / n * 2.4);
  for (let j = 0; j < n; j++) { const s = sway(j), k = j >= n - 5 ? j - n + 6 : 0; for (let i = 0; i < w; i++) { if (k && abs(i - 7) < k) continue; const e = i === 0 || i === w - 1 || j === n - 1 || k && abs(i - 7) === k, b = i === 1 || i === w - 2, fold = sin(t * 1.25 - j * .07 + i * .5); D.px(x - 7 + i + s, y0 + j, e ? C.ink : b ? C.c1 : fold > .75 ? C.p2 : fold < -.8 ? C.p0 : C.p1) } }
  for (let k = 0; k < 4; k++) { const m = D.mas('pip' + k); for (let b = 0; b < 7; b++) for (let a = 0; a < 7; a++) { const c = m.d[b * 7 + a], j = 4 + k * 11 + b; if (c) D.px(x - 3 + a + sway(j), y0 + j, c) } }
  stage = { x: q.joker[0], y: q.joker[1], t, wall: [32 + rd(jit * 2), -1 + rd(jit * 1.4), 1.02] };
  blaze(fx, fy - 1, t, 25 + rd(heat * 7), 30 + rd(heat * 15), sin(t * .9) * .5); sparks(fx, fy - 18 - rd(heat * 10), t, 9 + rd(heat * 9), 74 + heat * 20, 16 + heat * 14);
}
function campLight(t, L) { const q = campPos(L), [x, y] = q.fire, T = Math.floor(t * 11) / 11, f = sin(T * 9.1) * 2.6 + sin(T * 13.7 + 1) * 2.2 + sin(T * 5.3 + 2) * 2; D.glow(x, y - 4, 122 + f * 1.6 + heat * 26, 250, .74); D.glow(x, y - 44, 76 + f + heat * 12, 205 + heat * 40, .95); D.glow(x, y - 6, 34 + f, 250); D.glow(q.lamp[0], q.lamp[1], 15 + sin(T * 3.1), 185) }

// ===== 黑桃A：这一章只露个影子。脚底正中 (x,y)，八十来高 =====
const SP = pad(120, 112, 60, 104);
let shadeImg = null;
// 影子的轮廓：一张大牌，高冠，披风拖到地上
function spadeShape() {
  if (shadeImg) return shadeImg; const w = 78, h = 86, m = img(w, h), P = pad(w, h, 39, 85), K = C.blk;
  // 披风：肩上支棱着领子，下摆拖开
  P.poly([[-17, -60], [-27, -66], [-25, -50], [-26, -30], [-31, -12], [-38, 0], [38, 0], [31, -12], [26, -30], [25, -50], [27, -66], [17, -60]], K);
  // 牌
  for (let y = 0; y < 58; y++) for (let x = -19; x <= 19; x++) { const cx = 19 - abs(x), cy = Math.min(y, 99); if (cx + cy < 3) continue; P.px(x, y - 66, K) }
  // 皇冠：五个尖，中间最高
  for (let x = -15; x <= 15; x++) { const s = [[-14, 11], [-7, 14], [0, 18], [7, 14], [14, 11]]; let hh = 5; for (const [c, k] of s) hh = Math.max(hh, k - abs(x - c * (1)) * (k - 4) / 3.6); P.rect(x, -66 - rd(hh), 1, rd(hh) + 1, K) } for (const [c, k] of [[-14, 11], [-7, 14], [0, 18], [7, 14], [14, 11]]) P.ell(c, -67 - k, 1.4, 1.4, K);
  m.d.set(P.a);
  // 一线冷光勾边；里头几条看不太清的褶子和牌边
  const d = m.d, at = (x, y) => x >= 0 && y >= 0 && x < w && y < h ? d[y * w + x] : 0, out = d.slice();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!d[y * w + x]) continue; const up = !at(x, y - 1), side = !at(x - 1, y) || !at(x + 1, y); if (y < 74 && (up || side && y < 62)) out[y * w + x] = hash((x >> 1) + (y >> 2) * 17) > .2 ? (up ? C.n4 : C.n3) : C.n2 }
  const put = (x, y, c) => { if (at(x + 39, y + 85) && at(x + 38, y + 85) && at(x + 40, y + 85)) out[(y + 85) * w + x + 39] = c };
  for (let y = -63; y < -12; y++) for (const s of [-1, 1]) if (hash(y >> 1) > .3) put(s * 16, y, C.n1); for (let x = -16; x <= 16; x++) if (hash(x >> 1) > .3) put(x, -63, C.n1);
  for (const [x0, x1, y0] of [[-23, -31, -46], [23, 31, -46], [-20, -24, -30], [20, 24, -30], [-11, -13, -14], [11, 14, -14], [2, 1, -11]]) for (let y = y0; y < -2; y++) { const q = (y - y0) / -y0; if (hash(y * 3 + x0) > .18) put(rd(mix(x0, x1, q * q)), y, C.n1) }
  // 牌角上一个看不太清的 A，对角还有一个倒着的
  ['..#..', '.#.#.', '.#.#.', '#...#', '#####', '#...#', '#...#'].forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') { put(-14 + i, -60 + j, C.n3); put(14 - i, -15 - j, C.n2) } }));
  m.d = out; return shadeImg = m;
}
// 黑桃形的眼：open 0..1 睁开多少，lx 往哪看
const SPADE = ['.......#.......', '......###......', '.....#####.....', '....#######....', '...#########...', '..###########..', '.#############.', '.#############.', '###############', '###############', '###############', '.####.###.####.', '..##..###..##..', '......###......', '.....#####.....', '....#######....'];
function spadeBody(P, br) {
  const m = spadeShape();
  // 矛：黑桃是使矛的，笔直立在旁边，尖上一点寒光
  P.rect(-37, -92, 3, 92, C.blk); P.px(-37, -60, C.n3); for (let j = -88; j < -16; j++) if (hash(j >> 2) > .35) P.px(-37, j, C.n2); for (let j = 0; j < 15; j++) { const w = j < 10 ? 1 + j * .42 : 5 - (j - 10) * .9; for (let i = -Math.floor(w); i <= w; i++) P.px(-36 + i, -103 + j, abs(i) > w - 1 ? (i < 0 ? C.n4 : C.n3) : C.blk) }
  P.img(m, 0, 0, { ay: 85, ax: 39, sy: 1 }); if (br) for (let y0 = -88; y0 < -40; y0++) for (let i = -40; i <= 40; i++) { const k = (y0 + P.oy) * P.w + i + P.ox; if (i < -33 && y0 < -20) continue; P.a[k] = P.a[k + P.w] }
  // 手搭在矛上
  P.limb([[-22, -50 + br, 5], [-33, -40, 3.4]], c4('blk blk n1 blk')); P.ell(-35, -39, 4, 3.6, C.blk); for (const j of [-41, -39, -37]) P.rect(-39, j, 4, 1, C.n2);
}
let sm = { u: 1, t: 0, t0: -9 };
function spade(x, y, o = {}) {
  const P = SP, t = o.t || 0; let u = o.u == null ? 1 : cl(o.u);
  // u 从 0 一下跳到 1 也行：它自己花一秒睁开
  if (u === 1 && sm.u < .02 && t >= sm.t && t - sm.t < .2) sm.t0 = t; sm.u = u; sm.t = t; if (u === 1 && t >= sm.t0) u = cl(t - sm.t0);
  const br = sin(t * 1.1) > .2 ? 1 : 0; P.clear();
  spadeBody(P, br);
  P.blit(x, y, { mono: o.mono });
  // 眼：先一条缝，再慢慢睁开。冷光有一圈晕
  const op = ss((u - .15) / .55), ey = -45 + br, lx = rd(sin(t * .37) * 1.6 * op), pulse = .5 + .5 * sin(t * 1.7), bk = t % 6.3 < .14 && u >= 1 ? 0 : 1; if (u > .04 && !o.mono) {
    const R = 17 + pulse * 2, A = D.raw().A; for (let j = -24; j <= 24; j++) for (let i = -24; i <= 24; i++) { const r = Math.hypot(i, j * 1.05), X = rd(x) + i, Y = rd(y) + ey + j; if (r > R || X < 0 || Y < 0 || X >= D.W || Y >= D.H) continue; const c = A[Y * D.W + X]; if (c !== C.blk && c !== C.n1) continue; if (bay(X & 3, Y & 3) < (1 - r / R) * 13 * op) D.px(X, Y, r < R * .62 ? C.ge0 : C.n1, 1) }
    const half = rd(8 * op * bk); SPADE.forEach((s, j) => { for (let i = 0; i < 15; i++) { if (s[i] !== '#') continue; const dy = j - 8; if (abs(dy) > half) continue; const e = s[i - 1] !== '#' || s[i + 1] !== '#' || !SPADE[j - 1] || SPADE[j - 1][i] !== '#' || !SPADE[j + 1] || SPADE[j + 1][i] !== '#', d = Math.hypot(i - 7, j - 7.6); let c = half < 1 ? C.ge2 : e || abs(dy) === half ? C.ge1 : d < 5.2 ? C.wht : d < 6.6 ? C.ice : C.ge2; if (half > 2 && abs(i - 7 - lx) <= (abs(dy) < 3 ? 1 : 0) && abs(dy) < 6) c = C.blk; D.px(x + i - 7, y + ey + dy, c, 1) } });
    if (half > 4) D.px(x + lx - 3, y + ey - 2, C.wht, 1);
  }
  // 脚底下的黑气：贴着桌面慢慢淌
  if (!o.mono) for (let i = 0; i < 6; i++) { const q = (t * .09 + i / 6) % 1, X = rd(x + (i & 1 ? 1 : -1) * (14 + q * 34)), Y = rd(y + 2 + (i % 3) * 2 - q * 2), rx = 9 + q * 9, d = 11 * sin(q * Math.PI); for (let j = -2; j <= 2; j++) for (let k = -Math.ceil(rx); k <= rx; k++) if (Math.hypot(k / rx, j / 2.6) < 1 && bay((X + k) & 3, (Y + j) & 3) < d) D.px(X + k, Y + j, C.blk) }
  return { head: [rd(x), rd(y + ey)] };
}

// ===== 结尾：桌子最远那头 =====
const MOONFELT = ramp('blk gm0 gm1 gm2 gm3 gm4');
// 游戏里椅子前面还有一队活着的牌走过去（竖屏在 .66 高、横屏 .74 高），这一伙都往上让
function thronePos(L) {
  const W = L.W, H = L.H, cx = rd(W / 2), y = rd(H * (L.tall ? .39 : .465)), k = L.tall ? Math.min(1.15, W / 232) : 1, at = (a, b) => [cx + rd(a * k), y + b];
  return { boss: [cx, y], hz: y - 13, chairs: L.tall ? [at(-88, 14), at(-54, 42), at(0, 58), at(54, 42), at(88, 14)] : [at(-146, 18), at(-80, 34), at(0, 48), at(80, 34), at(146, 18)] };
}
// 五张椅子。(x,y)＝坐上去的牌兵脚踩的地方：椅面在 y-4，椅子脚在 y+7
const CHAIR = {
  spool(P, x, y) { // 线轴：两根绣花针撑着一颗大纽扣
    for (const s of [-1, 1]) { P.rect(x + s * 11 - 1, y - 40, 3, 34, C.ink); P.rect(x + s * 11, y - 40, 1, 34, C.m2); P.px(x + s * 11, y - 41, C.m3); P.px(x + s * 11, y - 42, C.ink) }
    for (let i = 0; i < 6; i++) { P.line(x - 10, y - 34 + i * 4, x + 10, y - 31 + i * 4, 1, i % 2 ? C.c1 : C.c0); P.line(x - 10, y - 31 + i * 4, x + 10, y - 34 + i * 4, 1, C.c0) }
    P.ell(x, y - 37, 9, 9, (i, j, r) => r > .72 ? (i + j < 0 ? C.b2 : C.b1) : abs(i) > 0 && abs(i) < 4 && abs(j) > 0 && abs(j) < 4 && (abs(i) > 1 && abs(j) > 1) ? C.ink : i + j < -2 ? C.b1 : C.b0, C.ink);
    P.ell(x, y + 5, 14, 3.6, C.w2, C.ink); for (let j = -5; j <= 4; j++) { const w = 11 + (j % 2 ? 0 : 1); P.rect(x - w, y + j, w * 2 + 1, 1, C.ink); P.rect(x - w + 1, y + j, w * 2 - 1, 1, j % 2 ? C.c1 : C.c0); P.rect(x - w + 2, y + j, 5, 1, j % 2 ? C.c2 : C.c1) }
    P.ell(x, y - 4, 14, 3.8, C.w2, C.ink); P.ell(x, y - 6, 14, 3.8, (i, j) => j < -1 ? C.w4 : C.w3, C.ink) },
  thimble(P, x, y) { // 顶针：剖开一半当罩子，里头垫块红绒
    for (let j = 0; j <= 48; j++) { const q = j < 9 ? Math.sqrt(1 - ((9 - j) / 9.5) ** 2) : 1 + (j - 9) * .0035, w = 14.5 * q, Y = y - 42 + j; for (let i = -Math.ceil(w); i <= w; i++) { const u = i / w; let v = 1.5 + 1.5 * Math.exp(-(((u + .55) / .22) ** 2)) + .8 * Math.exp(-(((u - .8) / .15) ** 2)); if ((i + (j >> 1) % 2 * 2 + 40) % 4 === 0 && j % 4 === 2 && j < 44) v -= 1.2; P.px(x + i, Y, abs(i) > w - 1 || j === 0 ? C.ink : j > 43 ? (j === 44 ? C.m3 : TIN(v - .3, x + i, Y)) : TIN(v, x + i, Y)) } }
    for (let j = 0; j <= 31; j++) { const w = j < 8 ? 10 * Math.sqrt(1 - ((8 - j) / 8.4) ** 2) : 10; for (let i = -Math.ceil(w); i <= w; i++) P.px(x + i, y - 36 + j, abs(i) > w - 1 ? C.ink : i < -5 ? C.n1 : C.blk) }
    P.ell(x, y - 5, 11, 3.6, (i, j) => j < -1 ? C.c2 : C.c1, C.ink); P.rect(x - 10, y - 4, 21, 4, C.c0); P.rect(x - 10, y, 21, 1, C.ink) },
  tile(P, x, y) { // 麻将牌：一张红中立着当靠背，一张平躺着当椅面
    for (let j = -46; j <= -5; j++) for (let i = -13; i <= 13; i++) { const e = abs(i) === 13 || j === -46 || (abs(i) === 12 && j === -45); if (abs(i) === 13 && j === -46) continue; P.px(x + i, y + j, e ? C.ink : i < -11 || j < -44 ? C.t3 : i > 10 ? C.t1 : C.t2) } for (let j = -45; j <= -5; j++) { P.px(x + 14, y + j - 1, C.cb); P.px(x + 15, y + j - 2, C.gbk); P.px(x + 16, y + j - 2, C.ink) } P.rect(x - 11, y - 48, 27, 1, C.ink); P.rect(x - 11, y - 47, 26, 1, C.cb);
    // 红中
    for (const [a, b, w, h] of [[-1, -42, 3, 24], [-8, -38, 17, 2], [-8, -30, 17, 2], [-8, -38, 2, 10], [7, -38, 2, 10]]) { P.rect(x + a, y + b, w, h, C.c1); P.rect(x + a, y + b, w, 1, C.c0) }
    for (let j = -10; j <= 6; j++) for (let i = -16; i <= 16; i++) { const e = abs(i) === 16 || j === -10 || j === 6; if (abs(i) === 16 && (j === -10 || j === 6)) continue; P.px(x + i, y + j, e ? C.ink : j < -4 ? (j === -9 ? C.t3 : C.t2) : j === -4 ? C.t3 : j < 2 ? (i > 12 ? C.t0 : C.t1) : j === 2 ? C.gbk : C.cb) } },
  cap(P, x, y) { // 瓶盖：大的立着，一圈花边像太阳；小的当座
    P.ell(x, y - 22, 17, 17, (i, j) => { const a = Math.atan2(j, i), r = Math.hypot(i, j), k = Math.floor((a + Math.PI) / TAU * 21 * 2) & 1; return r > 15.6 && k ? 0 : r > 13 ? (k ? C.m2 : i + j < 0 ? C.m3 : C.m1) : r > 12 ? C.ink : r > 10.5 ? C.g1 : i + j < -8 ? C.c2 : C.c1 }); { const s = ['....#....', '....#....', '...###...', '#########', '.#######.', '..#####..', '..#####..', '.###.###.', '.#.....#.']; s.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') P.px(x - 4 + i, y - 27 + j, j < 4 ? C.g2 : C.g1) })) }
    for (const [a, b] of [[-9, -11], [9, 11], [-3, -4], [4, 5]]) { P.line(x + a, y - 4, x + b, y + 6, 3, C.ink); P.line(x + a, y - 4, x + b, y + 5, 1, C.gw1); P.px(x + b, y + 6, C.c1) } cap(P, x, y, 13, C.b1, C.b2) },
  dice(P, x, y) { // 骰子：两颗摞着当靠背，一颗大的当座
    const die = (X, Y, w, top, dots, side) => { P.poly([[X, Y - w], [X + 5, Y - w - 4], [X + w + 5, Y - w - 4], [X + w, Y - w]], C.t3, C.ink); P.poly([[X + w, Y - w], [X + w + 5, Y - w - 4], [X + w + 5, Y - 4], [X + w, Y]], C.t0, C.ink); P.rect(X, Y - w, w + 1, w + 1, C.ink); P.rect(X + 1, Y - w + 1, w - 1, w - 1, C.t2); P.rect(X + 1, Y - w + 1, 1, w - 1, C.t3); P.rect(X + 1, Y - 1, w - 1, 1, C.t1); for (const [a, b, c] of dots) P.rect(X + 1 + a, Y - w + 1 + b, 2, 2, c || C.b0) };
    die(x - 11, y - 9, 17, 0, [[7, 7, C.c1], [6, 7, C.c1], [7, 6, C.c1], [8, 8, C.c1]]); die(x - 8, y - 26, 15, 0, [[2, 2], [10, 2], [2, 10], [10, 10], [6, 6]]);
    { const X = x - 16, Y = y + 7, w = 28, h = 11; P.poly([[X, Y - h], [X + 5, Y - h - 5], [X + w + 5, Y - h - 5], [X + w, Y - h]], (a, b) => C.t3, C.ink); P.poly([[X + w, Y - h], [X + w + 5, Y - h - 5], [X + w + 5, Y - 4], [X + w, Y]], C.t0, C.ink); P.rect(X, Y - h, w + 1, h + 1, C.ink); P.rect(X + 1, Y - h + 1, w - 1, h - 1, C.t2); P.rect(X + 1, Y - h + 1, w - 1, 1, C.t3); P.rect(X + 1, Y - 2, w - 1, 2, C.t1); for (const a of [4, 13, 22]) for (const b of [2, 7]) P.rect(X + a, Y - h + b, 3, 2, a === 13 ? C.b0 : C.b0) } },
};
const ORDER = ['spool', 'cap', 'tile', 'thimble', 'dice'];
// 月亮在背后：椅子朝我们这面是暗的，只有上沿和朝着窗的那边有一线冷光
let cold = null;
function coldMap() { if (cold) return cold; const K = root.ART.K, PL = root.ART.PAL, hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), use = 'ink ink2 n0 n1 n2 n3 n4 b0 b1 gm0 gm1 gm2 gm3 m0 m1 r0 r1 r2 c0 c1 w0 w1 w2 w3 pe sp z0 z1 g0 blk he cb gbk t0'.split(' '), m = new Uint8Array(256); K.forEach((k, i) => { const c = hx(PL[k][0]).map((v, j) => v * [.5, .56, .74][j] + [6, 10, 24][j]); let bd = 1e9, b = i + 1; for (const n of use) { const e = hx(PL[n][0]).reduce((a, v, j) => a + (v - c[j]) ** 2 * [1.1, 1.2, .8][j], 0); if (e < bd) { bd = e; b = C[n] } } m[i + 1] = b }); return cold = m }
function chair(P, n, x, y, side) {
  const w = 60, h = 72, q = pad(w, h, 30, 56), m = coldMap(); CHAIR[n](q, 0, 0);
  const sky = [], edge = []; for (let i = 0; i < w; i++) { let j = 0; while (j < h && !q.a[j * w + i]) j++; sky[i] = j } for (let j = 0; j < h; j++) { let i = side > 0 ? w - 1 : 0; while (i >= 0 && i < w && !q.a[j * w + i]) i -= side || 1; edge[j] = i }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const e = q.a[j * w + i]; if (!e) continue; const X = x + i - 30, Y = y + j - 56, up = j - sky[i], lit = side ? (edge[j] - i) * side : 9, low = cl((j - 18) / 44), d = m[e];
    P.px(X, Y, up === 0 && j < 50 ? C.b2 : lit === 0 && j < 50 ? C.n4 : up === 1 && e !== C.ink && j < 50 ? C.m1 : bay(X, Y) < low * 13 ? m[d] : d) }
}
function throneBuild(L) {
  const W = L.W, H = L.H, P = pad(W, H, 0, 0), q = thronePos(L), [bx, by] = q.boss, hz = q.hz, ww = 62, wt = hz - 104, wb = hz - 12;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) P.px(x, y, NIGHT(.7 + .5 * cl(1 - Math.hypot((x - bx) / 130, (y - by + 60) / 110)), x, y));
  // 窗：四格，月亮就在他脑袋后头
  const mx = bx + 26, my = wt + 34, crater = [[-5, 4, 4.4], [6, -6, 3.4], [4, 8, 2.6], [-8, -6, 2.4], [-1, -11, 1.8], [10, 3, 2]]; for (let j = Math.max(0, wt); j < wb; j++) for (let i = -ww; i <= ww; i++) {
    const x = bx + i, e = ww - abs(i), bar = abs(i) < 2 || abs(j - mix(wt, wb, .4)) < 1.6, d = Math.hypot(x - mx, j - my); let c;
    if (e < 3 || j < wt + 3 || j > wb - 4) c = e === 2 || j === wt + 2 ? C.n2 : C.n0; else if (bar) c = C.n0; else if (d < 17.4) { let v = .15 + d / 17 * .5 - ((x - mx) * -.02 + (j - my) * -.02); for (const [a, b, r] of crater) { const k = Math.hypot(x - mx - a, j - my - b) / r; if (k < 1) v += .75; else if (k < 1.35 && x - mx - a > 0) v -= .3 } c = v > bay(x, j) / 16 + .35 ? C.b2 : C.m2; if (d > 16.2) c = C.b2 } else c = NIGHT(2.2 + 1.7 * cl(1 - (d - 17) / 46) + .5 * (j - wt) / (wb - wt), x, j); P.px(x, j, c) }
  for (let i = 0; i < 14; i++) { const X = bx - ww + 6 + rd(hash(i * 3 + 4) * (ww * 2 - 12)), Y = wt + 6 + rd(hash(i * 5 + 3) * 50); if (Math.hypot(X - mx, Y - my) > 24 && P.get(X, Y) !== C.n0) P.px(X, Y, hash(i) > .5 ? C.b2 : C.n4) }
  P.rect(bx - ww - 5, wb, ww * 2 + 11, 3, C.n1); P.rect(bx - ww - 5, wb, ww * 2 + 11, 1, C.n3);
  // 两边垂着的帘子
  for (const s of [-1, 1]) for (let j = Math.max(0, wt - 12); j < hz; j++) { const q = (j - wt + 12) / (hz - wt + 12), w0 = 26 + 5 * sin(q * 3) - q * 5; for (let i = 0; i < w0; i++) { const x = bx + s * (ww + 14 - i + 6), f = sin(i * .9 + sin(q * 4) * 1.4); P.px(x, j, NIGHT(.8 + f * .55 + (i > w0 - 3 ? .9 : 0), x, j)) } }
  // 桌面：窗格的光斜着铺过来，中间是他拖长的影子
  felt2(P, W, H, bx, hz, ww);
  // 桌沿
  for (let x = 0; x < W; x++) for (let j = 0; j < 5; j++) P.px(x, hz - 3 + j, j === 0 ? (abs(x - bx) < ww + 20 ? C.n3 : C.n2) : j === 4 ? C.blk : C.n1);
  // 远处：灭了的蜡烛、搪瓷缸，只剩轮廓
  { const cx = L.tall ? bx - 101 : rd(W * .12), cy = hz + 5; P.ell(cx, cy, 15, 4, C.blk); for (let j = 0; j < 58; j++) for (let i = -9; i <= 9; i++) { if (j > 53 && abs(i) > 6) continue; P.px(cx + i, cy - j, i === 9 ? C.n4 : i > 6 ? C.n3 : i > 3 ? NIGHT(1.6 + (i - 3) * .3, cx + i, cy - j) : i < -8 ? C.blk : C.n0) } for (const [a, l] of [[8, 22], [5, 12], [-5, 17]]) for (let j = 0; j < l; j++) P.rect(cx + a, cy - 53 + j, 2, 1, a > 0 ? C.n4 : C.n1); P.line(cx - 6, cy - 57, cx + 6, cy - 57, 1, C.n3); P.line(cx, cy - 58, cx + 1, cy - 62, 1, C.n4) }
  mug(P, L.tall ? bx + 104 : rd(W * .87), hz + 9, 0, -1);
  // 椅子：先拖一条影子，再画本身
  q.chairs.map((c, i) => [c, ORDER[i]]).sort((a, b) => a[0][1] - b[0][1]).forEach(([[x, y], n]) => { const sl = (x - bx) / 150; for (let j = 0; j < 34; j++) for (let i = -15; i <= 15; i++) { const X = rd(x + i * (1 + j * .012) + sl * j * 1.1), Y = y + 6 + j; if (bay(X & 3, Y & 3) < (1 - j / 34) * 15) P.px(X, Y, C.blk) } P.ell(x, y + 6, 18, 4, C.blk); chair(P, n, x, y, Math.sign(bx - x)) });
  return P.a.slice();
}
// 月光从背后来：窗格的亮块斜着铺过来，当中是他拖长的影子，皇冠和矛都看得出来
function felt2(P, W, H, bx, hz, ww) {
  SP.clear(); spadeBody(SP, 0); const M = (x, y) => { x = rd(x) + SP.ox; y = SP.oy - rd(y); return x >= 0 && y >= 0 && x < SP.w && y < SP.h && SP.a[y * SP.w + x] ? 1 : 0 };
  for (let y = hz; y < H; y++) for (let x = 0; x < W; x++) {
    const d = y - hz, s = 1 + d * .0088, u = (x - bx) / s, dep = d / (1 + d * .006), row = dep < 66 ? 1 : dep > 74 && dep < 152 ? .72 : 0, pane = row ? cl((ww - 3 - abs(u)) / 4) * cl((abs(u) - 1.6) / 2) * cl((dep < 70 ? 67 - dep : Math.min(dep - 73, 153 - dep)) / 3) : 0, fade = cl(1 - d / 190), n = hash(x * 131 + y * 977);
    const sh = d > 13 ? M((x - bx) / (1 + (d - 13) * .0062), (d - 13) * .68) : abs(x - bx) < 34 ? 1 : 0, base = 1.35 + .35 * fade; P.px(x, y, MOONFELT((sh ? base - .6 : mix(base, 1.5 + 2.3 * fade * row, pane)) + sin(x * .21 + y * .5) * .1 + (n > .975 ? .7 : n < .03 ? -.5 : 0) - cl((d - 120) / 160) * .75, x, y)) }
}
// 每帧：灰尘、烛芯上的烟。紧跟着再画黑桃A 和坐到椅子上的牌
function throneDraw(t, L) {
  const q = thronePos(L), hz = q.hz, W = L.W;
  for (let i = 0; i < 26; i++) { const k = hash(i * 5), X = q.boss[0] - 70 + ((hash(i) * 140 + t * (2 + k * 3)) % 140), Y = hz - 84 + ((hash(i * 3 + 1) * 150 + t * (3 + k * 5)) % 150); if (sin(t * (1 + k) + i) > .1) D.px(X, Y, k > .6 ? C.n4 : C.n3) }
  { const cx = L.tall ? q.boss[0] - 101 : rd(W * .12), cy = hz - 58; for (let j = 0; j < 30; j++) { const X = cx + 1 + sin(j * .19 - t * 1.6) * (1 + j * .11); if (bay(rd(X) & 3, (cy - j) & 3) < 14 - j * .45) D.px(X, cy - j, j < 12 ? C.n4 : C.n3) } }
}
// 这一幕不点灯，冷光全画在底图里
function throneLight() {}

root.Giants = { club, joker, spade, campPos, campBuild, campDraw, campLight, thronePos, throneBuild, throneDraw, throneLight, card, pin, face, pad };
})(window);
