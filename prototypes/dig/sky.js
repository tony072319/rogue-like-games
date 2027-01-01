'use strict';
// 地上：傍晚的天、远山、半埋在土里的石头巨人、近处的坡。一层一层分开画好，镜头动的时候远的动得少、近的动得多。
// 坐标：x＝0 是家的正中，y＝0 是地面，往上是负的。
(function (root) {
const PX = root.PX || require('./px.js'), M = root.MINE || require('./mine.js'), { C, BAY, cl } = PX, { hash, fog } = M;
const SW = 1120, SX = 560, SH = 860, SY = 800; // 每层多大，(0,0) 在哪
const lerp = (a, b, u) => a + (b - a) * u, TAU = Math.PI * 2;

// 左右能接上的软噪声：天上的云要一直往一边飘
const wfog = (x, y, q, per, s) => { const X = Math.floor(x / q), Y = Math.floor(y / q), n = Math.round(per / q), m = i => ((i % n) + n) % n, sm = u => u * u * (3 - 2 * u), u = sm(x / q - X), v = sm(y / q - Y); const a = hash(m(X), Y, s), b = hash(m(X + 1), Y, s), c = hash(m(X), Y + 1, s), d = hash(m(X + 1), Y + 1, s); return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v };
const SUN = { x: -126, y: -98, r: 36 };

// ---- 天：十个颜色一条条往下排，云是横着刷的几笔 ----
function buildSky() {
  const d = new Uint8Array(SW * SY), T = ['t0', 't1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9'].map(k => C[k]);
  // 每个颜色到哪儿为止（离地面多高）
  const top = [620, 430, 318, 240, 182, 138, 102, 70, 36, 0];
  for (let y = 0; y < SY; y++) {
    const hgt = SY - y;
    for (let x = 0; x < SW; x++) {
      // 横着拉得很长的噪声，再拿另一层去推它，边上就有了笔触
      const wy = (wfog(x, y * 2.2, 70, SW, 1) - .5) * 26 + (wfog(x, y * 3, 20, SW, 2) - .5) * 8, big = wfog(x * 1, (y + wy) * 4.2, 140, SW, 3), sml = wfog(x, (y + wy * .6) * 5.5, 40, SW, 4), tiny = wfog(x, y * 7, 14, SW, 5), n = big * .55 + sml * .33 + tiny * .12;
      const h = hgt + wy * .9 + (sml - .5) * 14; let k = 0; while (k < 9 && h < top[k]) k++;
      if (n > .63) k++; if (n > .74) k++; if (n < .33) k--; if (n < .24) k--;
      d[y * SW + x] = T[cl(k, 0, 9)];
    }
  }
  return d;
}
// 在一层上画东西用的小画板
function layer(fn) { const B = new PX.Board(SW, SH); B.begin(0, 0); fn(B); return B.A }
const ridge = (x, a) => { let v = 0; for (const [q, k, s] of a) v += (fog(x + 4000, s * 37, q, s) - .5) * 2 * k; return v };
// 山：f(x) 给高度；太阳那边的棱亮一点，坡上刷几道斜的影子
function hills(B, f, base, c, lit, dark, o = {}) {
  for (let x = 0; x < SW; x++) {
    const h = f(x - SX), h1 = f(x - SX + 3), y0 = Math.round(SY - h), toward = (SUN.x - (x - SX)) > 0 ? h1 > h : h1 < h;
    for (let y = y0; y < SY + 20; y++) { const dep = y - y0, s = fog(x * 1 + dep * (o.sl || .7), y * .9, o.q || 11, o.s || 3); let k = c; if (dep < (o.rim || 1) && toward !== true) k = lit; else if (dep < (o.rim || 1) + 1 && hash(x >> 2, 3, 3) < .5 && !toward) k = lit; else if (s > .62 && dep > 3) k = dark; if (o.haze && y > SY - o.haze - fog(x, 1, 30, 7) * 8) k = o.hz; B.A[y * SW + x] = k }
  }
}
// 石头巨人：左边一只手从土里伸出来，像托着太阳；右边是头，侧着脸，脖子以下都在土里
function giants(B) {
  const c = C.m3, lit = C.m2, rim = C.m1, dk = C.m4, X = x => SX + x, Y = y => SY + y, A = B.A;
  const arm = (x0, y0, r0, x1, y1, r1) => { B.limb(X(x0), Y(y0), r0, X(x1), Y(y1), r1, c) };
  arm(-146, 30, 21, -133, -40, 17); arm(-133, -44, 20, -129, -58, 23);
  for (const f of [[-149, -62, 8, -165, -88, 7, -165, -112, 5], [-141, -72, 8.5, -150, -106, 7.5, -146, -134, 5], [-128, -74, 8.5, -130, -113, 7.5, -125, -142, 5], [-115, -70, 8.5, -108, -105, 7.5, -102, -130, 5], [-110, -50, 9, -89, -64, 8, -81, -88, 5.5]]) { arm(...f.slice(0, 6)); arm(...f.slice(3)) }
  // 侧脸：下巴、嘴唇、鼻子、眉骨、额头、后脑勺
  const FX = -84, head = [250, 30, 246, 4, 238, -6, 226, -10, 219, -17, 219, -25, 223, -30, 216, -34, 216, -38, 223, -41, 215, -45, 215, -50, 221, -54, 217, -57, 204, -61, 203, -66, 212, -78, 219, -91, 213, -97, 213, -102, 219, -116, 232, -132, 254, -143, 284, -144, 308, -132, 323, -110, 326, -84, 319, -58, 306, -40, 300, -22, 304, 30];
  B.poly(head.map((v, i) => i % 2 ? Y(v) : X(v + FX)), c);
  // 远处再来一只攥着的拳头、一只小手
  arm(402, 20, 15, 394, -52, 12); B.disc(X(393), Y(-62), 16, c); arm(-392, 20, 12, -398, -40, 10); for (const [q, w, e, r] of [[-404, -44, -412, -66], [-397, -46, -399, -74], [-390, -44, -385, -68]]) arm(q, w, 5, e, r, 4);
  // 光从太阳那边来：朝太阳的边亮，背着的暗；再凿几道裂缝
  const src = A.slice(), at = (x, y) => x < 0 || y < 0 || x >= SW || y >= SH ? 0 : src[y * SW + x];
  for (let y = 0; y < SY + 20; y++) for (let x = 0; x < SW; x++) if (src[y * SW + x]) {
    const s = x - SX < SUN.x ? 1 : -1; let k = c; if (!at(x + s, y) || !at(x + s, y - 1)) k = rim; else if (!at(x + s * 2, y) || !at(x + s * 3, y - 1)) k = lit; else if (!at(x - s * 3, y) || !at(x - s * 5, y + 1)) k = dk;
    else { const n = fog(x, y, 9, 31), m = fog(x + 50, y, 23, 32); if (n > .72) k = dk; else if (m > .68 && n < .45) k = lit; if (Math.abs(fog(x * 1.3, y * .8, 15, 33) - .5) < .02) k = dk }
    if (y > SY - 8 - fog(x, 0, 16, 9) * 12) k = C.m2; A[y * SW + x] = k;
  }
  // 脸上的影子：眼窝、合着的眼皮、鼻翼、嘴缝、耳朵、颧骨
  const q = (x, y, k) => B.px(X(x + FX), Y(y), k), stroke = (p, k) => { for (let i = 0; i + 3 < p.length; i += 2) B.line(X(p[i] + FX), Y(p[i + 1]), X(p[i + 2] + FX), Y(p[i + 3]), k) };
  B.poly([220, -90, 230, -95, 246, -92, 250, -84, 240, -79, 226, -80].map((v, i) => i % 2 ? Y(v) : X(v + FX)), dk); stroke([222, -84, 228, -80, 237, -79, 246, -82], C.m5); stroke([224, -86, 231, -83, 239, -83, 245, -85], rim); stroke([219, -96, 230, -100, 246, -98, 254, -92], lit);
  stroke([222, -41, 229, -42, 236, -45], C.m5); stroke([222, -42, 228, -43], dk); stroke([215, -57, 221, -60, 222, -66], dk); stroke([232, -62, 240, -52, 242, -40, 238, -26], dk); stroke([233, -64, 246, -72, 258, -74], lit);
  B.disc(X(286 + FX), Y(-76), 11, dk, 0, 1.25); B.disc(X(285 + FX), Y(-77), 8.5, c, 0, 1.25); B.ring(X(286 + FX), Y(-77), 6, 1.6, dk, 0, 1.2); stroke([276, -88, 284, -91, 292, -88], lit);
  // 头顶长了草和一棵小树
  for (let i = 0; i < 44; i++) { const x = 226 + i * 2.1, u = (x - 226) / 92, y = -127 - Math.sin(u * 3.1) * 18 + (u > .75 ? (u - .75) * 40 : 0); B.line(X(x + FX), Y(y + 3), X(x + FX + (hash(i, 1, 97) - .5) * 4), Y(y - 1 - hash(i, 2, 97) * 4), C.m3) }
}
// 枯树：一根枝杈分两根，越分越细
function tree(B, x, y, len, a, w, c, sd, dep = 0) { const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len, w1 = w * .68; B.limb(x, y, Math.max(.6, w), x1, y1, Math.max(.5, w1), c); if (dep > 5 || len < 4) return; const n = 2 + (hash(sd, dep) < .3 ? 1 : 0); for (let i = 0; i < n; i++) tree(B, x1, y1, len * (.62 + .24 * hash(sd, dep, i + 1)), a + (i - (n - 1) / 2) * (.75 + .5 * hash(sd, dep, i + 5)) + (hash(sd, dep, i + 9) - .5) * .5, w1, c, sd * 3 + i + 7, dep + 1) }

// 地面有多高：家门口是平的，两边慢慢拱起来
const ground = x => { const a = Math.abs(x), u = cl((a - 84) / 130, 0, 1); return -Math.round(u * u * (3 - 2 * u) * 9 + (fog(x + 3000, 5, 26, 51) - .5) * 7 * cl((a - 76) / 40, 0, 1)) };

let LAY = null;
function build() {
  if (LAY) return LAY;
  const sky = buildSky();
  const far = layer(B => hills(B, x => 46 + ridge(x, [[120, 46, 61], [46, 20, 62], [15, 7, 63]]) + 26 * Math.exp(-(((x + 150) / 120) ** 2)), 0, C.m0, C.t6, C.m1, { q: 13, s: 64, haze: 16, hz: C.t5 }));
  const mid = layer(B => { giants(B); hills(B, x => 13 + ridge(x, [[90, 12, 71], [26, 5, 72]]), 0, C.m2, C.m1, C.m3, { q: 9, s: 73 }) });
  const near = layer(B => {
    const f = x => { const a = Math.abs(x), u = cl((a - 60) / 200, 0, 1); return 3 + u * 22 + ridge(x, [[60, 9, 81], [17, 4, 82]]) * cl((a - 30) / 90, .2, 1) };
    for (const [x, l, w, s, a] of [[-246, 27, 5, 5, -1.72], [-196, 11, 2.2, 9, -1.4], [262, 15, 3, 12, -1.75], [312, 33, 6.2, 3, -1.45], [-420, 30, 6, 21, -1.5], [436, 24, 5, 17, -1.7]]) tree(B, SX + x, SY - f(x) + 5, l, a, w, C.m5, s);
    hills(B, f, 0, C.m5, C.m4, C.m6, { q: 8, s: 83 });
    for (let i = 0; i < 260; i++) { const x = hash(i, 1, 84) * SW, h = 2 + hash(i, 2, 84) * 5, y = SY - f(x - SX); if (Math.abs(x - SX) < 74) continue; B.line(x, y + 2, x + (hash(i, 3, 84) - .5) * 4, y - h, C.m5) }
  });
  // 脚下的土：上面一层草根，往下越来越黑，里头嵌几块石头
  const gnd = layer(B => {
    const t = M.rocks(0), A = B.A;
    for (let x = 0; x < SW; x++) { const g = ground(x - SX), y0 = SY + g; for (let y = y0; y < SH; y++) { const dep = y - y0, q = (y % 192) * 192 + x % 192, tn = t.tone[q], keep = hash(x + t.cx[q], y + t.cy[q], 91), lim = dep + (fog(x, y, 9, 92) - .5) * 9; let k = lim < 9 ? C.n1 : lim < 30 ? C.n0 : C.blk; if (dep === 0) k = C.n3; else if (dep < 3 && fog(x, y, 4, 93) > .45) k = C.n2; else if (keep < .3 && lim < 44 && tn && dep > 5) k = lim < 20 ? [0, C.n0, C.n1, C.n2][tn] : [0, C.blk, C.n0, C.n1][tn]; A[y * SW + x] = k } }
    for (let i = 0; i < 900; i++) { const x = hash(i, 1, 94) * SW, a = Math.abs(x - SX); if (a < 70) continue; const h = 1 + hash(i, 2, 94) ** 2 * 7 * cl((a - 60) / 50, .3, 1), y = SY + ground(Math.round(x) - SX); B.line(x, y + 1, x + (hash(i, 3, 94) - .5) * h, y - h, hash(i, 4, 94) < .22 ? C.n3 : C.n1) }
    for (let i = 0; i < 26; i++) { const x = hash(i, 1, 95) * SW; if (Math.abs(x - SX) < 78) continue; const y = SY + ground(Math.round(x) - SX), r = 2 + hash(i, 2, 95) * 4; B.disc(x, y + 1, r, C.n1, 0, .7); B.disc(x - 1, y, r * .7, C.n2, 0, .6) }
  });
  const stars = []; for (let i = 0; i < 90; i++) stars.push([hash(i, 1, 96) * SW | 0, 20 + hash(i, 2, 96) ** 1.4 * 420 | 0, hash(i, 3, 96), hash(i, 4, 96) < .12]);
  const k = [far, mid, near, gnd].map(d => PX.rows(d, SW, SH)); let full = SH; while (full > 0 && k[3][full - 1] === 2) full--; // 从这一行往下，全被脚下的土盖住了
  return LAY = { sky, far, mid, near, gnd, stars, k, full };
}
// 画到画布上。ox、oy：画布左上角在世界里的哪一点。t 秒。远处的层以画面正中为准，镜头偏多少，它只跟一点点
function draw(B, ox, oy, t) {
  const L = build(), { S, W, H, A } = B, cx = ox + W / 2, dip = Math.max(0, oy + H / 2 + 60), horizon = Math.min(H, Math.ceil(-oy + 20), L.full - Math.round(oy) - SY);
  const lx = k => Math.round(cx * k - W / 2) + SX, ly = k => Math.round(oy - dip * (1 - k)) + SY; // 这一层从底稿的哪儿开始剪
  if (horizon > 0) {
    // 天几乎不跟着镜头走；每一行慢慢往一边飘，高处快一点
    const y0 = ly(.9), x0 = lx(.04);
    for (let y = 0; y < horizon; y++) { const wy = cl(y + y0, 0, SY - 1), sh = ((Math.round(x0 + t * (1.2 + (SY - wy) * .009)) % SW) + SW) % SW, q = y * S, n = Math.min(W, SW - sh); A.set(L.sky.subarray(wy * SW + sh, wy * SW + sh + n), q); if (n < W) A.set(L.sky.subarray(wy * SW, wy * SW + W - n), q + n) }
    for (const s of L.stars) { const x = s[0] - x0, y = SY - 250 - s[1] - y0; if (x < 0 || x >= W || y < 0 || y >= horizon) continue; const b = Math.sin(t * (1 + s[2] * 2) + s[2] * 40); if (b > .2) A[y * S + x] = b > .8 || s[3] ? C.t9 : C.t5 }
    const sx = SUN.x + SX - lx(.1), sy = SUN.y + SY - ly(.93); B.disc(sx, sy, SUN.r + 7, C.t8); B.disc(sx, sy, SUN.r, C.t9);
    // 几条云从太阳前面过去
    for (let i = 0; i < 5; i++) { const y = sy - 20 + i * 11, w = 22 + 16 * Math.sin(i * 2.3 + t * .05), x = sx + 20 * Math.sin(i * 1.9 + t * .07); for (let j = 0; j < 3 - (i & 1); j++) B.row(Math.round(x - w + j * 7), Math.round(x + w * .9 - j * 9), Math.round(y + j), i < 2 ? C.t7 : C.t6) }
  }
  const put = (i, d, k, kx, y1) => B.copy(d, SW, SH, lx(kx), ly(k), true, 0, Math.min(H, y1), L.k[i]);
  put(0, L.far, .95, .15, horizon); put(1, L.mid, .97, .3, horizon); put(2, L.near, .985, .62, horizon); put(3, L.gnd, 1, 1, H);
}
const API = { draw, build, ground, SUN, tree, layer };
if (typeof module !== 'undefined') module.exports = API; root.SKY = API;
})(typeof window !== 'undefined' ? window : globalThis);
