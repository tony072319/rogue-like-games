'use strict';
// 四个战场。底图和光在换场时拼好一次（build），会动的东西每帧画（back、front、light）。
(function (root) {
const D = root.Draw, C = D.C, hash = root.Soldier.hash, sin = Math.sin, cos = Math.cos, abs = Math.abs, hyp = Math.hypot, TAU = 6.2832, R = Math.round;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, u) => a + (b - a) * u, ease = u => { u = cl(u); return u * u * (3 - 2 * u) };
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + .5) / 16;
const h2 = (x, y) => hash(Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663));
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j); return lerp(lerp(h2(i, j), h2(i + 1, j), u), lerp(h2(i, j + 1), h2(i + 1, j + 1), u), v) };
const ids = s => s.split(' ').map(k => C[k]);
// 颜色梯里取一档：v＝2 就是第 2 档，2.5 就是两档掺着点；k 越小网点那圈越窄
const tone = (r, v, x, y, k = .5) => { v = cl(v, 0, r.length - 1.001); const i = Math.floor(v), f = (v - i - .5) / k + .5; return r[f > bay(x, y) ? i + 1 : i] };

// ---- 画板：颜色 B、这个像素属于立在第几行的东西 Y（算光用）、比平地亮几档 N、已经压过影子没有 Q ----
let W = 0, H = 0, B, Y, N, Q;
const put = (x, y, c, yb, n = 0) => { x = R(x); y = R(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const o = y * W + x; B[o] = c; Y[o] = yb == null ? y : yb; N[o] = cl(n * 32, -127, 127) };
const get = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : B[y * W + x];
const box = (x, y, w, h, c, yb, n) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c, yb, n) };
// 整档变亮、变暗：把颜色梯挪一格
const RAMPS = ['f0 f1 fa f2 fb f3 f4', 'w0 w1 w2 w3 w4', 'we0 we1 we2', 'te0 te1 te2 te3 te4', 'wl0 wl1 wl2 wl3 wl4', 'tg0 tg1 tg2 tg3', 'xr0 xr1 xr2 xr3 xr4 xr5', 'en0 en1 en2 en3', 't0 t1 t2 t3', 'pn0 pn1 pn2 pn3', 'sd0 sd0 sd1 sd2 sd3', 'pe p0 p1 p2', 'b0 b1 b2', 'c0 c1 c2', 'ck ck2'];
const shiftMap = k => { const m = new Uint8Array(256).map((v, i) => i); for (const r of RAMPS) { const a = ids(r); a.forEach((c, i) => { m[c] = a[cl(i + k, 0, a.length - 1)] }) } return m };
const UP = shiftMap(1), DN = shiftMap(-1), DN2 = shiftMap(-2);
const remap = (x, y, m, once) => { x = R(x); y = R(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const o = y * W + x; if (once) { if (Q[o]) return; Q[o] = 1 } B[o] = m[B[o]] };
// 影子：一块椭圆，边上一圈网点；cast 是背着灯拖出去的长影子
const shade = (x, y, rx, ry, m = DN, k = .35) => { for (let j = Math.floor(y - ry); j <= y + ry; j++) for (let i = Math.floor(x - rx); i <= x + rx; i++) { const q = 1 - hyp((i - x) / rx, (j - y) / ry); if (q > 0 && q / k > bay(i, j)) remap(i, j, m, 1) } };
const cast = (l, x, y, w, len, m = DN) => { const dx = x - l.x, dy = y - l.y, n = hyp(dx, dy) || 1, ux = dx / n, uy = dy / n; for (let j = Math.floor(y - len - w); j < y + len + w; j++) for (let i = Math.floor(x - len - w); i < x + len + w; i++) { const a = (i - x) * ux + (j - y) * uy, b = abs(-(i - x) * uy + (j - y) * ux * 1), hw = w / 2 * (1 + a / len * .35) * (abs(ux) * .45 + .55 * abs(uy) + .1); if (a < -2 || a > len || b > hw) continue; if ((1 - a / len) * 1.8 > bay(i, j)) remap(i, j, m, 1) } };

// ---- 小图：画一次存着。p(x,y,颜色,偏亮) 点像素，外面自动描一圈 ----
const PIC = {};
function pic(key, w, h, fn, ol = C.ink) {
  if (PIC[key]) return PIC[key]; const d = new Uint8Array(w * h), n = new Int8Array(w * h), o = { w, h, d, n };
  fn((x, y, c, q = 0) => { x = R(x); y = R(y); if (x < 0 || y < 0 || x >= w || y >= h) return; d[y * w + x] = c; n[y * w + x] = cl(q * 32, -127, 127) }, (x, y) => { x = R(x); y = R(y); return x < 0 || y < 0 || x >= w || y >= h ? 0 : d[y * w + x] });
  if (ol) { const e = d.slice(), at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[y * w + x]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!at(x, y) && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) e[y * w + x] = ol; o.d = e }
  return PIC[key] = o;
}
const grid = n => PIC['g:' + n] || (PIC['g:' + n] = (m => { if (m.s === 1) return { w: m.w, h: m.h, d: m.d }; const q = m.s, d = new Uint8Array(m.w * m.h); for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) d[y * m.w + x] = m.d[(y * q + (q >> 1)) * m.w * q + x * q + (q >> 1)]; return { w: m.w, h: m.h, d } })(D.mas('p_' + n)));
// 贴到底图上：x＝正中，y＝最底下那行
function stick(s, x, y, o = {}) {
  if (typeof s === 'string') s = grid(s); const X = R(x - (o.ax == null ? s.w / 2 : o.ax)), T = R(y) - (o.ay == null ? s.h - 1 : o.ay), yb = o.yb == null ? R(y) : o.yb, m = o.map, u = o.n || 0;
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const k = j * s.w + (o.flip ? s.w - 1 - i : i), c = s.d[k]; if (c) put(X + i, T + j, m ? m[c] : c, yb, (s.n ? s.n[k] / 32 : 0) + u) }
}
// 小图里盖一张字符格图
const inlay = (p, n, x, y) => { const s = grid(n); for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const c = s.d[j * s.w + i]; if (c) p(x + i, y + j, c) } };

// ---- 光：先算每个像素该亮几档，压成干净的几块，块和块之间留一圈网点 ----
const ENC = [0, 1, 2, 3].map(q => BAY.map(b => q === 0 ? 0 : q === 3 ? 196 : R((q === 1 ? 78 : 125) - b * 3.4)));
const oval = (x, y, cx, cy, rx, ry, a = .8, b = 1.2) => 1 - ease((hyp((x - cx) / rx, (y - cy) / ry) - a) / (b - a));
// 战场的底光：五条路都看得清，手牌那头沉下去
const field = (L, x, y, v = 1.6, e = .9) => { const cy = (L.backY + L.ourY) / 2, a = oval(x, y, W / 2, cy, L.lw * 2.5 + (L.tall ? 60 : 26), (L.plateY - L.horizon) / 2 + 10, .72, 1.18), b = oval(x, y, W / 2, cy + 10, L.lw * 2.5 + (L.tall ? 70 : 84), (L.plateY - L.horizon) / 2 + 46, .7, 1.25); return Math.max(a * v, b * e) };

// ---- 桌子：绿呢、粉笔格子、踩出来的印子、木头桌沿 ----
const rimY = L => L.tall ? L.handY - 20 : L.handY - 24;
const CLOTH = ids('f0 f1 fa f2 fb f3 f4'), WOOD = ids('w0 w1 w2 w3 w4');
function chalk(x0, y0, x1, y1, s, u = .3) { const n = Math.ceil(hyp(x1 - x0, y1 - y0)), v = abs(y1 - y0) > abs(x1 - x0); for (let k = 0; k <= n; k++) { const g = noise(k * .13 + s * 7.7, s * 3.1); if (g < u) continue; const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; put(x, y, g > .72 && hash(k + s * 31) > .35 ? C.ck2 : C.ck); if (g > .6 && hash(k * 3 + s) > .72) put(x + (v ? 1 : 0), y + (v ? 0 : 1), C.ck) } }
function chalkRing(x, y, rx, ry, s, u = .28) { const n = Math.ceil(rx * 7); let lx = -99, ly = -99; for (let k = 0; k < n; k++) { const a = k / n * TAU, X = R(x + cos(a) * rx), T = R(y + sin(a) * ry); if (X === lx && T === ly) continue; lx = X; ly = T; const g = noise(a * 2.2 + s * 5.3, s * 1.7); if (g > u) put(X, T, g > .7 ? C.ck2 : C.ck) } }
const KEY = ['.######...', '.#....#...', '.#.##.#...', '.#.#..#...', '.#.####...', '.#........'];
function table(L, seed, o = {}) {
  const hz = L.horizon, x0 = L.x0, lw = L.lw, x1 = x0 + lw * 5, rim = rimY(L), py = L.plateY;
  // 呢子：路一深一浅，外面更深，过了我方这条线就沉下去
  for (let y = hz; y < rim; y++) for (let x = 0; x < W; x++) {
    const k = Math.floor((x - x0) / lw), inside = k >= 0 && k < 5; let v = inside ? (k & 1 ? 2.1 : 3) : 2;
    if (!inside) v -= ease((k < 0 ? x0 - x : x - x1) / 110) * .7;
    if (y > py) v = Math.min(v, 2) - ease((y - py) / (rim - py) * 1.1) * 1.35;
    v += (noise(x * .05 + 9 + seed * 5, y * .08) - .5) * (y > py ? .3 : .6); if (y - hz < 5) v -= 1;
    let c = tone(CLOTH, v, x, y, .35); const f = h2(x * 3 + 1, y * 7 + 5); if (f > .99) c = UP[c]; else if (f < .01) c = DN[c];
    put(x, y, c);
  }
  // 五条路：来回踩出来的白印子和小脚印
  for (let k = 0; k < 5; k++) {
    const cx = L.lx[k];
    for (let y = L.backY - 4; y < L.ourY + 5; y++) for (let x = cx - 14; x <= cx + 14; x++) { const near = Math.max(1 - abs(y - L.foeY) / 16, 1 - abs(y - L.ourY) / 16, 1 - abs(y - L.backY) / 12, .28), q = (1 - abs(x - cx) / 15) * near + (noise(x * .22, y * .5 + k * 40) - .5) * 1.1; if (q > .42 + bay(x, y) * .16) put(x, y, UP[get(x, y)]) }
    for (let y = L.backY + 6, j = 0; y < L.ourY - 6; y += 6, j++) { if (abs(y - L.foeY) < 7) continue; const x = cx + (j & 1 ? 3 : -4) + (hash(j * 5 + k * 77) * 3 | 0); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1], [0, 3]]) remap(x + a, y + b, DN) }
  }
  // 粉笔：五道格子、中间一条界线、脚下的圈
  for (let k = 0; k <= 5; k++) if (x0 > 12 || k > 0 && k < 5) chalk(x0 + lw * k, L.backY - 8, x0 + lw * k, py, k + seed * 11, .34);
  chalk(x0 + 2, py, x1 - 2, py, 21 + seed, .2); chalk(x0 + 6, py + 2, x1 - 6, py + 2, 24 + seed, .55);
  for (let k = 0; k < 5; k++) { chalkRing(L.lx[k], L.ourY, lw * .38, 6, k + 3 + seed * 5, .22); chalkRing(L.lx[k], L.foeY, lw * .32, 5, k + 13 + seed * 5, .42) }
  // 近边：织出来的一道回纹
  const by = rim - 12; for (let x = 0; x < W; x++) { remap(x, by, UP); remap(x, by + 9, UP); for (let y = 0; y < 6; y++) if (KEY[y][(x - R(W / 2) + 1000) % 10] === '#') remap(x, by + 2 + y, UP) }
  // 我方这边呢子上织的团花：一圈圈里头四种花色，只比底色亮一点点
  const fy = L.tall ? R((L.talkY + L.talkH + L.handY - 40) / 2) : R((py + rim) / 2) + 8, fr = L.tall ? cl((L.handY - 40 - L.talkY - L.talkH) / 2 + 2, 24, 44) : 34, dot = (x, y) => { if (y < rim - 13 && y > py + 3) remap(x, y, UP, 1) };
  for (let y = -fr; y <= fr; y++) for (let x = -fr * 1.5; x <= fr * 1.5; x++) { const r = hyp(x / 1.35, y) / fr, a = Math.atan2(y, x / 1.35), pet = .78 + .1 * cos(a * 12); if (r > .96 && r < 1 || abs(r - pet) < .022 || r > .43 && r < .47 || r < .4 && abs(abs(x / 1.35) + abs(y) - fr * .2) < .8) dot(W / 2 + x, fy + y) }
  for (let k = 0; k < 4; k++) { const m = D.mas('pip' + k), a = k * Math.PI / 2 - Math.PI / 2, X = R(W / 2 + cos(a) * fr * .62 * 1.35), T = R(fy + sin(a) * fr * .6); for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) if (m.d[j * m.w + i]) dot(X - 3 + i, T - 3 + j) }
  // 桌沿：一道亮棱、一排铜钉、往下越来越暗，几道长长的木纹
  const hh = H - rim, GR = [.5, .42, .36, .3]; for (let y = rim; y < H; y++) for (let x = 0; x < W; x++) { const d = y - rim; put(x, y, tone(WOOD, d < 1 ? 3 : d < 2 ? 2 : d === 2 ? .3 : 1.5 - d / hh * .95 + (noise(x * .009 + seed, y * .11) - .5) * .4, x, y, .22), H) }
  for (let k = 0, y0 = rim + 8; y0 < H; k++, y0 += 4 + hash(k * 7 + seed) * 5) { const s = k * 13 + seed * 41; for (let x = 0; x < W; x++) { const y = R(y0 + sin(x * .017 + s) * 2.4 + noise(x * .025, s) * 4), g = noise(x * .02 + s, 2); if (g > GR[k & 3]) { remap(x, y, DN); if (g > .74) remap(x, y - 1, UP) } } }
  for (let x = R(W / 2) % 14; x < W; x += 14) { box(x, rim + 4, 2, 1, C.g0, H); box(x, rim + 5, 2, 1, C.w0, H) }
  // 远边
  for (let x = 0; x < W; x++) { put(x, hz - 2, h2(x >> 3, 3) > .3 ? C.w3 : C.w2, hz); put(x, hz - 1, C.w1, hz); put(x, hz, C.ink, hz) }
}

// ---- 桌子那头的黑屋子 ----
const WALL = ids('wl0 wl1 wl2 wl3 wl4');
function room(L) { const hz = L.horizon; for (let y = 0; y < hz; y++) for (let x = 0; x < W; x++) put(x, y, tone(WALL, .45 + y / hz * .9, x, y, .4), hz - 2) }
const S = {}; // 每场拼图时记下来的位置，给每帧画的时候用
// 窗：格子外面留成 sk0，月亮和云每帧往里填
function windowAt(L, x, y, w, h, cols, mx, my, r) {
  const hz = L.horizon, yb = hz - 2; for (let j = -3; j < h + 5; j++) for (let i = -3; i < w + 3; i++) { const fr = i < 0 || j < 0 || i >= w || j >= h, c = i === -3 || j === -3 || i === w + 2 || j === h + 4 ? C.ink : j >= h ? (j === h ? C.n4 : C.n3) : fr ? (i === w || j === -1 ? C.n3 : C.n2) : 0; put(x + i, y + j, c || C.sk0, yb, c ? 0 : -3) }
  for (let k = 1; k < cols; k++) { const X = x + R(w * k / cols); for (let j = 0; j < h; j++) { put(X - 1, y + j, C.n2, yb); put(X, y + j, C.n3, yb) } }
  // 对面的屋顶，一户还亮着灯
  const roof = (cx, hw, top) => { for (let i = -hw - 2; i <= hw + 2; i++) { const e = abs(i), t = e > hw ? top - 1 : R(top + (hw - e) * .55); for (let j = 0; j < t; j++) { const X = x + cx + i, T = y + h - 1 - j; if (cx + i >= 0 && cx + i < w && get(X, T) === C.sk0) put(X, T, j === t - 1 ? C.n3 : C.n1, yb, -3) } } };
  roof(R(w * .16), 11, 4); roof(R(w * .74), 9, 3); roof(R(w * .5), 14, 2); if (get(x + R(w * .5) + 4, y + h - 3) === C.n1) { put(x + R(w * .5) + 4, y + h - 3, C.l1, yb); put(x + R(w * .5) + 4, y + h - 4, C.l2, yb) }
  const T = y + R(h * .5); for (let i = 0; i < w; i++) { put(x + i, T, C.n2, yb); put(x + i, T + 1, C.n3, yb) }
  S.win = { x, y, w, h, mx, my, r };
}
// 窗里露出来的像素记下来；云是几朵平底的，先画成一长条，每帧往左挪
function skyInit() {
  const q = S.win; if (!q) { S.sky = null; return } const a = [], b = [], st = [], r = q.r;
  for (let y = Math.max(0, q.y); y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) { const o = y * W + x; if (B[o] !== C.sk0) continue; const dx = x - q.mx, dy = y - q.my, d = hyp(dx, dy); if (h2(x, y) > .988 && d > r + 5) st.push(a.length); a.push(o); b.push(d <= r + .3 ? (hyp(dx + r * .3, dy - r * .25) < r * .24 || hyp(dx - r * .35, dy + r * .3) < r * .18 || hyp(dx - r * .1, dy - r * .55) < r * .15 ? C.mn0 : C.mn1) : d < r + 7 && (r + 7 - d) / 9 > bay(x, y) ? C.sk2 : tone([C.sk0, C.sk1], (y - q.y) / q.h * 1.3 - .1, x, y)) }
  const c = new Uint8Array(256 * q.h), m = q.my - q.y, BASE = [m + r * .85, m - r * 1.5, m + r * 2.1, m - r * .9, m + r * 1.5, m - r * 2.4];
  BASE.forEach((by, k) => { const cx = k * 43 + hash(k * 7 + S.i * 31) * 16, w = 17 + hash(k * 3 + S.i * 5) * 13, L4 = [[-.62, .2], [-.22, .36], [.24, .27], [.62, .16]]; for (let i = Math.floor(-w); i <= w; i++) { let t = 1 - (i / w) ** 2 > .12 ? 1 : 0; for (const [u, v] of L4) { const z = (v * w) ** 2 - (i - u * w) ** 2; if (z > 0) t = Math.max(t, R(Math.sqrt(z) * .72)) } for (let j = 0; j < t; j++) { const y = R(by) - j; if (y >= 0 && y < q.h) c[y * 256 + (R(cx + i) & 255)] = j === t - 1 ? 2 : 1 } } });
  S.sky = { o: Int32Array.from(a), b: Uint8Array.from(b), c, st };
}
function skyDraw(t) {
  const s = S.sky; if (!s) return; const q = S.win, A = D.raw().A, sh = Math.floor(t * 1.7), r1 = (q.r + 1) ** 2, r2 = (q.r + 14) ** 2; s.st.forEach((k, n) => { s.b[k] = sin(t * 1.1 + n * 2.1) > -.5 ? C.sk4 : C.sk2 });
  for (let k = 0; k < s.o.length; k++) { const o = s.o[k], y = o / W | 0, x = o - y * W, c = s.c[(y - q.y) * 256 + (x + sh & 255)]; if (!c) { A[o] = s.b[k]; continue } const d = (x - q.mx) ** 2 + (y - q.my) ** 2; A[o] = d < r1 ? (c === 2 ? C.mn0 : C.sk4) : d < r2 ? (c === 2 ? C.sk4 : C.sk3) : c === 2 ? C.sk3 : C.sk2 }
}

// ================= 桌上的东西 =================
// ---- 瓜子：黑壳上两道白，一头圆一头尖 ----
const seedPic = (len, wid, a16) => pic('seed' + [len, wid, a16], len + 5, len + 5, p => {
  const m = (len + 4) / 2, a = a16 / 16 * Math.PI, ca = cos(a), sa = sin(a);
  for (let y = 0; y < len + 5; y++) for (let x = 0; x < len + 5; x++) { const dx = x - m, dy = y - m, u = (dx * ca + dy * sa) / (len / 2), v = -dx * sa + dy * ca; if (abs(u) >= 1) continue; const hw = wid / 2 * Math.pow(1 + u, .5) * Math.pow(1 - u, .9) / 1.07, q = v / hw, s = abs(q); if (s > 1) continue; p(x, y, s > .2 && s < .64 && u < .8 && u > -.9 ? (q < 0 ? C.sd3 : C.sd2) : C.sd0, q < 0 ? .1 : -.1) }
});
const SHADY = D.swap({ sd3: 'sd2', sd2: 'sd1' }), DEEP = D.swap({ sd3: 'sd1', sd2: 'sd0' }), TILT = [1, 2, 3, 15, 14, 13, 4, 12, 2, 14, 3, 13, 5, 11, 15, 1];
// 一堆瓜子：先垫黑，再从后往前一颗颗摆，朝着灯的那面亮
function heap(cx, cy, rx, ry, hgt, s, l, o = {}) {
  if (rx < 6 || ry < 2) return; // 窗口小得没地方堆了
  const a = [], gx = o.gx || 12, gy = o.gy || 6, len = o.len || 15, wid = o.wid || 8;
  for (let j = 0, v = -1; v <= 1; v += gy / ry / 1.6, j++) for (let k = 0, u = -1 + (j & 1) * gx / rx / 2; u <= 1; u += gx / rx, k++) {
    const r1 = hash(s + j * 131 + k * 17), r2 = hash(s + j * 37 + k * 291 + 5), r3 = hash(s + j * 71 + k * 53 + 9), U = u + (r1 - .5) * gx / rx * .7, V = v + (r2 - .5) * .1, q = U * U + V * V; if (q > 1) continue;
    a.push({ x: cx + U * rx, g: cy + V * ry, z: hgt * Math.pow(1 - q, .8), U, V, r1, r3 });
  }
  a.sort((m, n) => m.g - n.g);
  for (const e of a) { const q = e.U * e.U + e.V * e.V, k = ry < 12 ? 1 : q < .4 ? 1.9 : q < .72 ? 1.5 : 1; for (let j = -8; j <= 8; j++) for (let i = -13; i <= 13; i++) if (i * i / 49 + j * j / 20 < k * k) put(e.x + i, e.g - e.z + j, C.sd0, e.g, -.6) }
  for (const e of a) {
    const nx = e.U * hgt / rx * 1.4, ny = e.V * hgt / ry * .5, nl = hyp(nx, ny, 1), lx = l.x - e.x, ly = (l.y - e.g) / .6, lz = l.h - e.z, ll = hyp(lx, ly, lz) || 1, dot = (nx * lx + ny * ly + lz) / nl / ll - (o.dim || 0);
    stick(seedPic(len + (e.r3 > .7 ? 1 : 0), wid, TILT[Math.floor(e.r1 * 16)]), e.x, e.g - e.z + 6, { yb: e.g, flip: e.r3 > .5, n: dot * 1.1 - .2, map: dot < -.1 ? DEEP : dot < .3 ? SHADY : null });
  }
}
// ---- 花生：两节，壳上一个个小坑 ----
const PNUT = ids('pn0 pn1 pn2 pn3');
const nutPic = (len, wid, a16) => pic('nut' + [len, wid, a16], len + 6, len + 6, p => {
  const m = (len + 5) / 2, a = a16 / 16 * Math.PI, ca = cos(a), sa = sin(a);
  for (let y = 0; y < len + 6; y++) for (let x = 0; x < len + 6; x++) {
    const dx = x - m, dy = y - m, u = (dx * ca + dy * sa) / (len / 2), v = -dx * sa + dy * ca; if (abs(u) >= 1) continue;
    const hw = wid / 2 * Math.sqrt(1 - Math.pow(abs(u), 3.2)) * (1 - .34 * Math.exp(-((u - .06) ** 2) / .045)) * (u > 0 ? .9 : 1); if (abs(v) > hw) continue;
    const lit = -(v * ca) / (wid / 2) * .95 + (v * sa) / (wid / 2) * .35 - u * abs(u) ** 3 * .28; let t = 1.75 + lit * 1.25; if ((x + y * 2) % 5 === 0) t -= .85; p(x, y, tone(PNUT, t, x, y, .3), lit * .4);
  }
});
// 剥开的半个壳，里面两粒红皮花生仁
const shellPic = () => pic('shell', 30, 16, p => {
  for (let y = 0; y < 14; y++) for (let x = 0; x < 28; x++) { const u = (x - 13.5) / 13.5, f = Math.sqrt(Math.max(0, 1 - Math.pow(abs(u), 3))) * (1 - .22 * Math.exp(-(u * u) / .05)), v = (y - 7) / (6.6 * f || .01); if (abs(v) > 1 || abs(u) >= 1) continue; const e = Math.max(abs(v), abs(u) ** 2); p(x + 1, y + 1, e > .74 ? tone(PNUT, 2.6 - v * .9, x, y, .3) : tone(PNUT, .5 + v * .7, x, y, .4)) }
  for (const X of [8, 20]) for (let y = -4; y <= 4; y++) for (let x = -5; x <= 5; x++) { const q = hyp(x / 5.2, y / 4.2); if (q < 1) p(X + x, 7 + y, q > .8 && y > 0 ? C.nk0 : x < 0 && y < -1 && q < .7 ? C.hl : y > 1 ? C.nk0 : C.nk1) }
});

// ---- 蜡烛：上头透亮、往下暗，挂着蜡油 ----
const WAX = ids('pe x0 x1 x2');
const candlePic = (w, h, s, drips, ramp = WAX) => pic('candle' + [w, h, s], w + 8, h + 6, p => {
  const x0 = 4, y0 = 4, K = ramp.length - 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = (x + .5 - w / 2) / (w / 2), up = Math.max(1 - y / h, 1 - y / 26); p(x0 + x, y0 + y, tone(ramp, K * .36 + up * K * .72 - n * n * .8 - (n > .2 ? .35 : 0), x, y, .4), up * 1.6) }
  for (let x = 0; x < w; x++) { const n = (x + .5 - w / 2) / (w / 2), k = Math.sqrt(1 - n * n) * w * .17; for (let y = -R(k); y <= R(k); y++) p(x0 + x, y0 + y, y < 0 ? ramp[K] : ramp[K - 1], 2) }
  for (const [x, len, d] of drips) { for (let y = -1; y < len; y++) for (let i = 0; i < d; i++) { if (len - y <= 1 && (i === 0 || i === d - 1) && d > 2) continue; p(x0 + x + i, y0 + y, i === 0 ? ramp[K] : i === d - 1 ? ramp[K - 2] : ramp[K - 1], (1 - y / h) * 1.6 + .2) } if (len > 5) p(x0 + x + 1, y0 + len - 3, ramp[K], 2) }
});
// 铜烛台：浅盘加个圈把手
const BRASS = ids('w0 g0 g1 g2');
const holderPic = w => pic('holder' + w, w + 14, 14, p => {
  const cx = w / 2 + 1, cy = 5, rx = w / 2, ry = 3.4;
  for (let a = 0; a < 60; a++) { const t = a / 60 * TAU; for (const r of [4.4, 3.6]) p(w + 6 + cos(t) * r, 6 + sin(t) * r * .8, r > 4 ? C.g0 : C.g1, .2) }
  for (let y = 0; y < 12; y++) for (let x = 0; x < w + 2; x++) { const e = hyp((x - cx) / rx, (y - cy) / ry), f = hyp((x - cx) / (rx * .78), (y - cy - 4) / ry); if (e < 1 || f < 1 && y > cy || y > cy && y < cy + 4 && abs(x - cx) < rx * (1 - (y - cy) * .05)) { const i = hyp((x - cx) / (rx - 2), (y - cy + .3) / (ry - 1)) < 1, n = (x - cx) / rx; p(x, y, i ? tone(BRASS, .9 - n * .6, x, y) : y > cy + 1 ? tone(BRASS, 1.3 - n * 1.1 - (y - cy) * .12, x, y) : tone(BRASS, 2.4 - n * .8, x, y), i ? 0 : .3) } }
});
// 火苗：一行行算宽窄，抖着往上收。(x,y)＝灯芯那点
function flame(x, y, w, h, t, o = {}) {
  const q = Math.floor(t * 12) / 12, s = (o.s || 0) * 9, n1 = noise(q * 5.3 + s, 3), n2 = noise(q * 7.1 + 40 + s, 8), hh = h * (.9 + n1 * .2), lean = (o.lean || 0) + (n2 - .5) * .1;
  for (let j = -1; j < hh; j++) {
    const u = j / hh, f = u < .28 ? Math.sqrt(Math.max(0, 1 - ((.28 - u) / .34) ** 2)) : Math.pow(1 - (u - .28) / .72, .82), hw = w / 2 * f, cx = x + lean * j * (1 + u) + sin(q * 9 - u * 5) * u * w * .09;
    for (let i = Math.ceil(cx - hw - .5); i <= Math.floor(cx + hw + .5); i++) { const r = abs(i - cx) / Math.max(.6, hw), k = r * .75 + Math.max(0, u - .35) * .75, c = hyp((i - cx) / (w * .26), (j - h * .06) / (h * .13)) < 1 ? C.l1 : k > .84 ? C.l0 : k > .58 ? C.l1 : k > .34 ? C.l2 : C.l3; D.px(i, y - j, c, 1) }
  }
  for (let j = -1; j < Math.max(2, h * .14); j++) { D.px(x + (j > h * .09 ? 1 : 0), y - j, C.blk, 1); if (w > 16) D.px(x + 1 + (j > h * .09 ? 1 : 0), y - j, C.blk, 1) }
}
// ---- 小碟子：白瓷蓝边 ----
const PORC = ids('en0 en1 en2 en3');
const dishPic = (w, h) => pic('dish' + [w, h], w + 4, h + 12, p => {
  const cx = w / 2 + 1.5, cy = h / 2 + 1, rx = w / 2, ry = h / 2;
  for (let y = 0; y < h + 11; y++) for (let x = 0; x < w + 4; x++) {
    const n = (x + .5 - cx) / rx, e = hyp(n, (y + .5 - cy) / ry), i = hyp((x + .5 - cx) / (rx - 3), (y + .5 - cy - .4) / (ry - 1.6));
    if (i < 1) { const k = hyp((x + .5 - cx) / (rx - 9), (y + .5 - cy - 1) / (ry - 3.6)); p(x, y, k < 1 ? tone(PORC, 1.9 - n * .5, x, y) : k < 1.18 ? C.b2 : tone(PORC, 1.4 + n * 1.1 + (y - cy) / ry * .8, x, y)) }
    else if (e < 1) p(x, y, tone(PORC, 3 - Math.max(0, n) * .6, x, y), .3);
    else if (y > cy && abs(n) < 1) { const lo = cy + Math.sqrt(1 - n * n) * ry, dy = y - lo; if (dy >= 0 && dy < 7 - n * n * 5) p(x, y, dy < 1.2 ? C.b1 : dy > 2 && dy < 5 && ((x + (dy > 3 ? 2 : 0)) % 6 < 2) ? C.b1 : tone(PORC, 2.6 - (n + .2) * 1.6 - dy * .16, x, y), -.1) }
  }
});

// ---- 搪瓷缸：口朝左前方躺着，把手朝上，肚子上一个红囍字 ----
// 整只缸沿着 x 往上抬（tilt），像是斜着躺在桌上，口冲着我们
const mugLip = (r, len) => [R(r * .54) + 2, 2 * r + R(len * .27) + 13 - R(r * 2 + 18 + len * .3)]; // 从图的左边、底边量
const mugPic = (r, len, xi) => pic('mug' + [r, len], len + R(r * 1.1) + 8, R(r * 2 + 18 + len * .3), p0 => {
  const ex = r * .54, mx = R(ex) + 2, my = R(r + 13 + len * .27), end = mx + len, q3 = (a, b, c, u) => (1 - u) ** 2 * a + 2 * u * (1 - u) * b + u * u * c, up = x => R((x - mx) * .24), p = (x, y, c, n) => p0(x, y - up(x), c, n);
  // 把手：靠缸底那头，一半藏在缸身后面
  const hp = []; for (let k = 0; k <= 60; k++) { const u = k / 60; hp.push(u < .5 ? [q3(mx + len * .36, mx + len * .32, mx + len * .62, u * 2), q3(my - r + 4, my - r - 11, my - r - 10, u * 2)] : [q3(mx + len * .62, mx + len * .96, mx + len * .9, u * 2 - 1), q3(my - r - 10, my - r - 10, my - r + 4, u * 2 - 1)]) }
  for (let y = 0; y < my; y++) for (let x = mx; x < end + 6; x++) { let b = 99, bx = 0, by = 0; for (const [a, c] of hp) { const d = hyp(x - a, y - c); if (d < b) { b = d; bx = x - a; by = y - c } } if (b < 2.6) p(x, y, by < -1 ? C.b2 : by > 1.3 || bx > 1.8 ? C.b0 : C.b1, by < 0 ? .3 : -.3) }
  // 肚子
  for (let y = my - r; y <= my + r; y++) { const v = (y - my) / r, bow = Math.sqrt(Math.max(0, 1 - v * v)) * ex, b = R(end + bow); for (let x = mx; x <= b; x++) { const u = (x - mx) / (b - mx), s = v < -.88 ? 2.4 : v < -.3 ? 3.2 : 3.2 - (v + .3) * 2.7 + (v > .86 ? .9 : 0), c = b - x < 3 ? (b - x < 1 ? C.b0 : C.b1) : tone(PORC, s - u * .55, x, y, .3); p(x, y, c, .35 - v * .5 - u * .5) } }
  // 囍：不跟着缸子躺，正着看才认得；左右两个“喜”各自整块，跟着缸身往上错一点
  const g = grid(xi), gx = R(mx + ex + (len - ex) * .5 - g.w / 2), gy = R(my - g.h / 2 + 1), half = g.w >> 1, u1 = up(gx + half / 2), u2 = up(gx + half * 1.5);
  inlay((x, y, c) => { const v = (y - my) / r; p0(x, y - (x < gx + half + (g.w & 1) ? u1 : u2), v > .4 ? C.c0 : v < -.1 ? C.c2 : C.c1, .35 - v * .5) }, xi, gx, gy);
  // 口：蓝边一圈，里头黑，底下剩一点茶
  for (let y = my - r - 1; y <= my + r + 1; y++) for (let x = 0; x <= mx + ex + 3; x++) {
    const o = hyp((x - mx) / (ex + 1.6), (y - my) / (r + .6)), i = hyp((x - mx) / (ex - 1.2), (y - my) / (r - 2)); if (o > 1) continue; const v = (y - my) / r;
    if (i > 1) p(x, y, x < mx && v < .3 ? (v < -.5 ? C.en3 : C.b2) : v < -.6 ? C.b2 : v > .7 ? C.b0 : C.b1, .5);
    else { const g = (x - mx + ex) / (2 * ex), sf = my + r * .46 + (x - mx) * .24; p(x, y, y > sf + 1 ? tone(ids('te0 te1 te2'), 1.8 - g * 1.4, x, y) : y > sf ? C.te4 : tone([C.ink, C.en0, C.en1, C.en2], 2.3 - g * 2.7 - v * .5, x, y, .4), y > sf ? .6 : 0) }
  }
  // 磕掉瓷的地方：露出黑铁，边上一点锈
  const chip = (cx, cy, s) => { cx = R(cx); cy = R(cy); for (let y = -4; y <= 4; y++) for (let x = -6; x <= 6; x++) { const q = hyp(x / (3.4 * s), y / (2.3 * s)) + (h2(x + cx, y + cy) - .5) * .5; if (q < .72) p(cx + x, cy + y, h2(x * 3 + cx, y + cy) > .8 ? C.w1 : C.n1, -.2); else if (q < 1) p(cx + x, cy + y, y < 0 ? C.en0 : C.en1) } };
  chip(mx + len * .9, my - r * .55, 1); chip(mx + len * .3, my + r * .66, 1.1); chip(mx + len * .94, my + r * .42, .7); chip(mx - ex + 1, my + r * .28, .7);
});
// 缸盖：扣在桌上，顶上一个小揪
const lidPic = w => pic('lid' + w, w + 4, R(w * .42) + 9, p => { const cx = w / 2 + 1.5, rx = w / 2, ry = w * .17, cy = ry + 7; for (let y = 0; y < w * .42 + 9; y++) for (let x = 0; x < w + 4; x++) { const n = (x + .5 - cx) / rx, d = hyp(n, (y + .5 - cy - 2) / ry), e = hyp(n, (y + .5 - cy) / ry), i = hyp((x + .5 - cx) / (rx - 4), (y + .5 - cy + 1.5) / (ry - 1.2)); if (i < 1) p(x, y, tone(PORC, 2.7 - n * 1.1 - (y - cy) / ry * .6, x, y), .1); else if (e < 1) p(x, y, C.b2, .1); else if (d < 1) p(x, y, C.b0) } for (let y = -4; y <= 3; y++) for (let x = -4; x <= 4; x++) { const q = hyp(x / 4, y / 3.4); if (q < 1) p(cx + x, cy - 4 + y, x < 0 && y < 0 ? C.b2 : y > 1 ? C.b0 : C.b1, .2) } });

// ---- 麻将牌 ----
const BACK = ids('tg0 tg1 tg2 tg3');
// 立着、牌面朝外：上面看得见一条顶（远处绿背、近处骨面）
const tilePic = (f, lit = 1) => pic('tile' + f + lit, 17, 28, p => {
  for (let x = 0; x < 15; x++) { const e = x === 0 || x === 14; if (!e) p(x + 1, 1, C.tg2, .6); p(x + 1, 2, e ? C.tg1 : C.tg2, .6); p(x + 1, 3, C.tg1, .4); p(x + 1, 4, C.t3, .7); p(x + 1, 5, C.t3, .7) }
  for (let y = 0; y < 21; y++) for (let x = 0; x < 15; x++) { if (y === 20 && (x === 0 || x === 14)) continue; p(x + 1, y + 6, f === 'bei' ? (x === 0 || y === 0 ? C.tg2 : x === 14 || y === 20 ? C.tg0 : tone(BACK, 1.25 - y / 60, x, y)) : x === 0 || y === 0 ? C.t3 : x === 14 || y > 18 ? C.t1 : C.t2, 0) }
  if (f && f !== 'bei') inlay(p, f, 2, 9);
});
// 平放着、长边朝外：下面骨面、上面绿背
const slabPic = (w, h = 8) => pic('slab' + [w, h], w + 2, h + 6, p => { for (let x = 0; x < w; x++) { const e = x === 0 || x === w - 1; for (let y = 0; y < 4; y++) if (!(e && y === 0)) p(x + 1, y + 1, y === 0 ? C.tg3 : C.tg2, .6); for (let y = 0; y < h; y++) if (!(e && y === h - 1)) p(x + 1, y + 5, y < 3 ? (y === 2 ? C.tg0 : C.tg1) : y === 3 ? C.t3 : y === h - 1 ? C.t1 : e ? C.t1 : C.t2) } });
// 平躺着、牌面朝天的一张：底下露出骨面和绿背两道边
const flatPic = f => pic('flat' + f, 17, 25, p => { for (let y = 0; y < 18; y++) for (let x = 0; x < 15; x++) { if ((y === 0) && (x === 0 || x === 14)) continue; p(x + 1, y + 1, x === 0 || y === 0 ? C.t3 : x === 14 ? C.t1 : C.t2, .3) } for (let x = 0; x < 15; x++) { p(x + 1, 19, C.t1); p(x + 1, 20, C.t0); p(x + 1, 21, C.tg1); if (x > 0 && x < 14) p(x + 1, 22, C.tg0) } inlay(p, f, 2, 2) });
// 侧着看的一张：歪了多少度都行，倒下来的那排用它
const sidePic = a => pic('side' + a, 36, 36, p => { const ca = cos(a), sa = sin(a), th = 9, ht = 23; for (let y = 0; y < 36; y++) for (let x = 0; x < 36; x++) { const dx = x - 17.5, dy = y - 17.5, u = dx * ca + dy * sa, v = -dx * sa + dy * ca; if (abs(u) > th / 2 || abs(v) > ht / 2) continue; const ed = v < -ht / 2 + 1.2, green = u > .8; p(x, y, green ? (ed ? C.tg3 : u > th / 2 - 1.1 ? C.tg0 : C.tg1) : ed || u < -th / 2 + 1.1 ? C.t3 : v > ht / 2 - 2 ? C.t1 : C.t2, ed ? .5 : 0) } });
// 骰子：上面和正面
const PIP = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
const dicePic = (a, b, s = 15) => pic('dice' + [a, b, s], s + 2, s + 8, p => {
  for (let y = 0; y < 6; y++) for (let x = 0; x < s; x++) if (!((x === 0 || x === s - 1) && y === 0)) p(x + 1, y + 1, C.t3, .6);
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const cx = Math.min(x, s - 1 - x), cy = s - 1 - y; if (cx + cy < 1) continue; p(x + 1, y + 7, x === 0 || y === 0 ? C.t3 : x > s - 3 || y > s - 3 ? C.t1 : C.t2) }
  const g = (s - 5) / 2; for (const [i, j] of PIP[a]) { const X = 3 + R(i * g), T = 9 + R(j * g), c = a === 1 || a === 4 ? C.c1 : C.b0; if (a === 1) { for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (abs(x) + abs(y) < 4) p(X + 1 + x, T + 1 + y, x < 0 && y < 0 ? C.c2 : C.c1) } else { p(X, T, c); p(X + 1, T, c); p(X, T + 1, c); p(X + 1, T + 1, c) } }
  for (const [i, j] of PIP[b]) { const X = 3 + R(i * g), T = 2 + R(j * 1.5), c = b === 1 || b === 4 ? C.c1 : C.b0; p(X, T, c, .5); p(X + 1, T, c, .5) }
});
// ---- 火柴：细木棍，红头；burnt＝烧过的 ----
const matchPic = (len, a16, burnt) => pic('match' + [len, a16, burnt], len + 6, len + 6, p => {
  const m = (len + 5) / 2, a = a16 / 16 * Math.PI, ca = cos(a), sa = sin(a);
  for (let y = 0; y < len + 6; y++) for (let x = 0; x < len + 6; x++) { const dx = x - m, dy = y - m, u = dx * ca + dy * sa + len / 2, v = -dx * sa + dy * ca, head = u > len - 5, r = head ? 2.4 - Math.max(0, abs(u - len + 2.4) - 1.4) * .8 : 1.25; if (u < 0 || u > len || abs(v) > r) continue; const up = v * ca < 0; p(x, y, head ? (burnt ? (up ? C.r2 : C.r0) : up ? C.c2 : v * ca > 1 ? C.c0 : C.c1) : burnt && u > len * .62 ? (up ? C.w1 : C.r0) : up ? C.w4 : C.w3, up ? .3 : -.1) }
});
// 火柴盒：红底黄边，画着一团火；抽屉拉开一截
const boxPic = () => pic('matchbox', 67, 34, p => {
  const sh = y => R((20 - y) * .35);
  for (let y = 0; y < 20; y++) for (let x = 0; x < 44; x++) { const X = 14 + x + sh(y), b = Math.min(x, 43 - x), t = Math.min(y, 19 - y), e = Math.min(b, t * 1.4); let c = e < 1 ? C.g0 : e < 3 ? C.g1 : e < 4 ? C.c0 : C.c1; const dx = (x - 21.5) / 11, dy = (y - 9.5) / 7, r = hyp(dx, dy); if (e >= 4) { if (r < .92) { const an = Math.atan2(dy, dx); c = r > .74 ? C.c0 : (Math.floor((an + 3.2) * 3.2) & 1) ? C.c2 : C.g1 } const fy = (13.5 - y) / 9, fw = fy > 0 && fy < 1 ? (fy < .35 ? 3.2 : 3.2 * (1 - (fy - .35) / .65)) : -1, fx = abs(x - 21.5 - sin(fy * 5) * .8); if (fx < fw + 1) c = C.c0; if (fx < fw) c = fx < fw * .5 ? C.g2 : C.g1 } p(X, y + 2, c, .4) }
  for (let y = 0; y < 10; y++) for (let x = 0; x < 44; x++) p(14 + x, y + 22, y === 0 ? C.c2 : y === 9 ? C.c0 : y > 1 && y < 8 && x > 1 && x < 42 ? ((x + y) % 2 && (x * 3 + y) % 5 ? C.w1 : C.w0) : C.c1, -.1);
  // 抽屉：里头一排火柴头
  for (let y = 0; y < 8; y++) for (let x = 0; x < 13; x++) p(1 + x, y + 23, y === 0 ? C.p1 : y === 7 ? C.pe : C.p0, 0);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 13; x++) { const X = 3 + x + sh(y + 3); p(X, y + 6, y === 0 || x === 0 ? C.p1 : C.w0, .2); if (y > 0 && y < 15 && x > 1) p(X, y + 6, (y % 3 === 2) ? C.w0 : x < 5 ? (y % 3 ? C.c2 : C.c1) : y % 3 ? C.w4 : C.w3, .3) }
});
// ---- 线装账本：蓝皮，白签子 ----
const bookPic = () => pic('book', 50, 36, p => { const sh = y => R((25 - y) * .3); for (let y = 0; y < 26; y++) for (let x = 0; x < 38; x++) { const X = x + 2 + sh(y), e = Math.min(x, 37 - x, y, 25 - y); let c = e === 0 ? C.b2 : tone([C.b0, C.b1], .75 - (x + y) / 90 + (noise(x * .2, y * .3) - .5) * .4, x, y); if (x === 5) c = C.b0; if (x > 1 && x < 6 && y % 6 === 3) c = C.p1; if (x > 26 && x < 34 && y > 2 && y < 18) c = x === 27 || x === 33 || y === 3 || y === 17 ? C.p0 : C.p1; p(X, y + 2, c, .1) } for (let y = 0; y < 5; y++) for (let x = 0; x < 38; x++) p(x + 2, y + 28, y === 4 ? C.b0 : y & 1 ? C.p1 : C.p0, -.2); for (let y = 0; y < 30; y++) { const X = 40 + sh(Math.min(25, y - 3)); for (let k = 0; k < 1; k++) if (y > 2) p(X, y, C.p0, -.3) } });
// 铜钱：圆的，中间一个方孔
const coinPic = f => pic('coin' + f, 15, 11, p => { for (let y = 0; y < 9; y++) for (let x = 0; x < 13; x++) { const q = hyp((x - 6) / 6.4, (y - 3.6) / 4), e = hyp((x - 6) / 6.4, (y - 4.8) / 4); if (q < 1) { if (abs(x - 6) < 2 && abs(y - 3.5) < 1.2) p(x + 1, y + 1, C.ink); else p(x + 1, y + 1, q > .78 ? (y < 4 ? C.g2 : C.g1) : (x + y * 2 + f) % 7 === 0 ? C.g0 : x < 5 ? C.g1 : C.g0) } else if (e < 1) p(x + 1, y + 1, C.w1) } });
// 杯垫：草编的，一圈一圈
const matPic = w => pic('mat' + w, w + 4, R(w * .46) + 6, p => { const cx = w / 2 + 1.5, rx = w / 2, ry = w * .21, cy = ry + 1.5; for (let y = 0; y < w * .46 + 4; y++) for (let x = 0; x < w + 3; x++) { const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry, r = hyp(dx, dy); if (r < 1) { const k = r * 4.6 + .3, g = Math.floor(k), an = Math.atan2(dy, dx) / TAU + 1, st = (an * (3 + g * 6) + (g & 1) * .5) % 1; p(x, y, k % 1 < .24 ? C.w0 : st < .2 ? C.w1 : k % 1 < .55 ? C.w3 : C.w2) } else if (hyp(dx, (y - 1.5 - cy) / ry) < 1) p(x, y, C.w0) } });

// ---- 又粗又高的红蜡烛 ----
const RED = ids('xr0 xr1 xr2 xr3 xr4 xr5');
// 淌下来的蜡油堆成的小山：先算一张高低图，再从后往前一行行立起来。front＝只画蜡烛前头那半
const smax = (a, b, k) => { const h = cl(.5 + .5 * (a - b) / k); return lerp(b, a, h) + k * h * (1 - h) };
function waxHill(cx, yb, w, hgt, runs, front, far = 14, near = 24) {
  const rw = R(w * 2.5), nx = rw * 2 + 1, ny = (far + near) * 2 + 1, F = new Float32Array(nx * ny), seg = runs.map(([a, r0, r1, wd, hh]) => [cos(a) * r0, sin(a) * r0, cos(a) * r1, sin(a) * r1, wd, hh]);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const u = i - rw, z = (j / 2 - far) / .42, q = (u / w) ** 2 + (z / 27) ** 2; let h = q < 1 ? hgt * Math.pow(1 - q, 1.3) : 0;
    for (const [ax, ay, bx, by, wd, hh] of seg) { const px = u - ax, py = z - ay, dx = bx - ax, dy = by - ay, k = cl((px * dx + py * dy) / (dx * dx + dy * dy)), d = hyp(px - dx * k, py - dy * k), r = wd * (1 - k * .3 + (k > .75 ? (k - .75) * 1.5 : 0)); if (d < r) h = smax(h, hh * (1 - k * .45) * Math.sqrt(1 - (d / r) ** 2), 1.2) }
    F[j * nx + i] = h;
  }
  const at = (i, j) => i < 0 || j < 0 || i >= nx || j >= ny ? 0 : F[j * nx + i];
  for (let j = front ? far * 2 : 0; j < (front ? ny : far * 2 + 1); j++) for (let i = 0; i < nx; i++) {
    const h = at(i, j); if (h < .5) continue; const u = i - rw, g = j / 2 - far, z = g / .42, x = cx + u, base = R(yb + g), y0 = R(yb + g - h);
    const gx = (at(i + 1, j) - at(i - 1, j)) / 2, gz = (at(i, j + 1) - at(i, j - 1)) * .42, n = hyp(gx, gz, 1), l = hyp(u, z, 46 - h), dot = (gx * u + gz * z + 46 - h) / n / l, hx = -u / l, hz2 = -z / l + .62, hy = (46 - h) / l + .78, sp = (-gx * hx - gz * hz2 + hy) / n / hyp(hx, hz2, hy);
    const ao = cl((h - (at(i - 4, j) + at(i + 4, j) + at(i, j - 4) + at(i, j + 4)) / 4) * .55, -1.3, .7), v = .25 + cl(dot) * 2.7 * (1 - abs(u) / 230) + 1.25 * Math.exp(-((hyp(u, z) / 50) ** 2)) + ao - (gz < -.4 ? cl(-gz - .4) * .9 : 0) - (h < 1.6 ? .5 : 0);
    const c = tone(RED, cl(v, 0, 4.2), x, y0, .3); for (let y = y0; y <= base; y++) put(x, y, y === base && at(i, j + 3) < .5 ? C.ink : c, yb + g, cl(dot) * .5 - .15);
  }
  // 每道蜡油背上一条亮光，头上一点最亮
  for (const [ax, ay, bx, by, wd] of seg) { const dx = bx - ax, dy = by - ay, m = hyp(dx, dy); for (let k = .3; k < .97; k += .4 / m) { if (k > .62 && k < .74) continue; const q = wd * .28, u = ax + dx * k - abs(dy / m) * q, z = ay + dy * k - abs(dx / m) * q, g = z * .42; if (front ? g < 0 : g > 0) continue; const j = R((g + far) * 2), h = at(R(u) + rw, j); if (h < 2) continue; const X = cx + u, T = R(yb + g - h); put(X, T, k > .8 ? C.xr5 : C.xr4, yb + g, .5); if (k > .8) put(X + 1, T, C.xr4, yb + g, .5) } }
}
const stubPic = (w, h) => pic('stub' + [w, h], w + 8, h + 10, p => { const s = candlePic(w, h, 7, [[-1, h * .5, 4], [w * .36 | 0, h * .26, 4], [w - 4, h * .7, 4]], ids('xr0 xr1 xr2 xr3 xr4')); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.d[y * s.w + x] && s.d[y * s.w + x] !== C.ink) p(x, y + 3, s.d[y * s.w + x], s.n[y * s.w + x] / 48); for (let y = 0; y < 5; y++) p(4 + (w >> 1) + (y < 2 ? 1 : 0), 2 + y, C.r0, 0) }); // 烧剩的一截，芯是黑的
// 立着的那截：脚跟在第 9+h 行正中；顶上那汪化开的蜡每帧再画亮
const bigCandlePic = (w, h) => pic('big' + [w, h], w + 14, h + R(w * .15) + 13, p => {
  const x0 = 7, y0 = 9, rx = w / 2, ry = w * .15, cx = x0 + rx - .5, bowl = n => Math.sqrt(Math.max(0, 1 - n * n)) * ry;
  for (let y = 0; y < h + ry; y++) for (let x = 0; x < w; x++) { const n = (x + .5 - rx) / rx; if (y > h + bowl(n) * .9) continue; const u = y / h, v = 4.4 - u * 2.3 - Math.pow(abs(n + .1), 2.8) * 2.6; p(x0 + x, y0 + y, tone(RED, v, x, y, .4), 1.5 - u * 1.2) }
  // 金箍，中间一排铜钱纹
  const gold = (y, x, c) => { const n = (x + .5 - rx) / rx; p(x0 + x, y0 + y + bowl(n) * .9, abs(n) > .84 ? C.g0 : c, .5) }, gy = h * .56;
  for (let x = 0; x < w; x++) { gold(gy, x, C.g1); gold(gy + 1, x, C.g0); gold(gy + 9, x, C.g1); gold(gy + 10, x, C.g0) } for (let k = -4; k <= 4; k++) { const X = rx + sin(k * .34) * rx * 1.02 - .5; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const q = abs(i) + abs(j); if (q === 2 || q === 0) gold(gy + 5 + j, X + i, q ? C.g1 : C.g2) } }
  // 蜡油：长长短短挂下来，圆头，左边一道高光
  const drips = [[-.02, .8, 7], [.13, .34, 5], [.24, .6, 6], [.37, .24, 4], [.5, .44, 6], [.62, .22, 4], [.7, .66, 6], [.83, .4, 5], [.92, .9, 7]];
  for (const [f, len0, d] of drips) { const X = R(f * w), len = len0 * h; for (let y = -2; y < len; y++) for (let i = 0; i < d; i++) { const e = len - y, r = d / 2, k = i + .5 - r; if (e < r && k * k + (r - e) * (r - e) > r * r) continue; const n = (X + i + .5 - rx) / rx, u = y / h; p(x0 + X + i, y0 + y + bowl(n) * .95, i === 0 ? C.xr2 : i === d - 1 ? C.xr1 : i === 1 && y > 0 ? (u < .5 ? C.xr5 : C.xr4) : tone(RED, 4.1 - u * 2, x0 + X + i, y, .4), 1.7 - u * 1.2) } }
  for (let y = -Math.ceil(ry) - 1; y <= ry + 1; y++) for (let x = -2; x < w + 2; x++) { const n = (x + .5 - rx) / (rx + 1), e = hyp(n, y / (ry + .8)), i = hyp((x + .5 - rx) / (rx - 4), (y - .3) / (ry - 1.7)); if (e > 1) continue; p(x0 + x, y0 + y, i < .6 ? C.xr4 : i < .86 ? C.xr3 : i < 1 ? C.xr2 : y < 0 ? C.xr4 : C.xr5, 3) }
  for (let y = 0; y < 5; y++) { p(cx, y0 - y, C.ink, 0); p(cx + 1, y0 - y, C.ink, 0) }
});
// 一挂鞭炮：绳子两边斜着插，一对一对往下
const crackerPic = n => pic('string' + n, 26, n * 7 + 12, p => { for (let y = 0; y < n * 7 + 3; y++) p(12, y, C.g0); const one = (x, y, d) => { for (let j = 0; j < 9; j++) for (let i = -2; i <= 2; i++) { const X = x + d * (3 + j * .75) + i * .9, T = y + j * .8 - i * d * .5; p(X, T, j === 0 || j === 8 ? C.g1 : i < 0 ? C.xr3 : i > 1 ? C.xr1 : C.xr2) } }; for (let k = 0; k < n; k++) { one(12, k * 7 + 2, -1); one(12, k * 7 + 2, 1) } });

// ---- 城楼：绿牌背当瓦，翘起来的檐 ----
const roofPic = (w, h, lift = 4) => pic('roof' + [w, h], w + 4, h + lift + 5, p => {
  const c = w / 2 + 1.5; for (let y = 0; y <= h; y++) { const u = y / h, hw = lerp(w * .27, w / 2, Math.pow(u, 1.7)); for (let x = Math.ceil(c - hw); x < c + hw; x++) { const n = (x - c) / (w / 2), Y0 = y + lift + 1 - R(Math.pow(abs(n), 3.2) * lift * u * 1.6), rib = ((x - c) / lerp(.55, 1, u) + 700) % 7, v = u > .84 ? -1 : rib < 1 ? .2 : rib < 2.4 ? 2.6 : rib > 5.4 ? 1 : 1.8; p(x, Y0, v < 0 ? (u > .93 ? C.t1 : C.t3) : tone(BACK, v - (u < .12 ? 1 : 0), x, y, .3), v < 0 ? .2 : .4 - n * .2) } }
  for (let x = Math.ceil(c - w * .27) - 2; x < c + w * .27 + 2; x++) { p(x, lift, C.tg3, .6); p(x, lift - 1, C.tg2, .6) } for (const k of [-1, 1]) { const X = c + k * (w * .27 + 1.5); p(X, lift - 2, C.tg3, .6); p(X - k, lift - 2, C.tg2, .6); p(X, lift - 3, C.tg3, .6) }
});
// 溅出来的一滴蜡：扁扁的一粒，带高光
const drop = (x, y, r) => { shade(x + 1, y + 1, r * 1.9 + 2, r * .8 + 1.5); for (let j = -r; j <= r; j++) for (let i = -r * 2; i <= r * 2; i++) { const q = hyp(i / (r * 1.6), j / (r * .72)); if (q < 1) put(x + i, y + j, q > .8 && j > 0 ? C.xr1 : i < 0 && j < 0 && q < .6 && q > .25 ? C.xr5 : tone(RED, 2.9 - j / r * .8, x + i, y + j, .4), y) } };
// 茶叶罐：红漆描金；盖子掀在一边
const tinPic = () => pic('tin', 34, 44, p => { const cx = 16.5, rx = 14, ry = 4, top = 7, h = 28; for (let y = 0; y < h + ry + 2; y++) for (let x = 0; x < 28; x++) { const n = (x + .5 - 14) / 14, b = Math.sqrt(1 - n * n) * ry, Y0 = top + y + b; if (y > h) continue; const lit = 1.9 - (n + .35) * 1.3, e = y < 2 || y > h - 3 || y === 6 || y === h - 7; const d = hyp(n * 14 / 7.5, (y - 14) / 7.5); let c = e ? tone(ids('g0 g1 g2'), lit - .2, x, y, .3) : tone(ids('c0 c1 c2'), lit * .8, x, y, .35); if (!e && d < 1) { c = d > .8 ? C.g1 : d > .62 ? C.c0 : abs(n * 14 - (y - 14) * .5) < 1 ? C.g0 : abs(n * 14 + (y - 14) * .2) < 4 - abs(y - 14) * .55 ? C.g1 : C.c0 } p(3 + x, Y0, c, .3 - n * .5) } for (let y = -4; y <= 4; y++) for (let x = -14; x <= 13; x++) { const q = hyp((x + .5) / 14, y / 4), i = hyp((x + .5) / 11.6, y / 3); if (q < 1) p(cx + .5 + x, top + y, i < 1 ? ((x * 3 + y * 5 & 7) < 3 ? C.cb : C.te0) : y < 0 ? C.g1 : C.g2, .3) } });
const tinLid = () => pic('tinlid', 32, 16, p => { for (let y = 0; y < 14; y++) for (let x = 0; x < 30; x++) { const n = (x - 14.5) / 14, a = hyp(n, (y - 5) / 4.4), b = hyp(n, (y - 8.5) / 4.4); if (a < 1) p(x + 1, y + 1, a > .84 ? C.g2 : hyp(n / .5, (y - 5) / 2.2) < 1 ? (a > .36 ? C.g1 : C.c0) : tone(ids('c0 c1 c2'), 1.6 - n * .8, x, y, .3), .3); else if (b < 1) p(x + 1, y + 1, y > 10 ? C.c0 : C.c1) } });
// 蒲扇：叶筋从柄那头散开，外面一圈滚边
const TAN = ids('pn0 pn1 pn2 pn3');
const fanPic = () => pic('fan', 84, 62, p => {
  const cx = 48, cy = 25, jx = 27, jy = 45; for (let y = 0; y < 60; y++) for (let x = 0; x < 82; x++) { const e = hyp((x - cx) / 31, (y - cy) / 23), dx = x - jx, dy = (y - jy) * 1.3, a = Math.atan2(dy, dx), d = hyp(dx, dy); if (e < 1 && d > 6) { const k = (a + 4) * 7.4 % 1; p(x, y, e > .9 ? tone(TAN, 3.1 - (y - cy + 23) / 46 * 1.9 - (x - cx) / 90, x, y, .5) : e > .85 ? C.pn0 : k < .16 ? C.pn0 : tone(TAN, 2.75 - k * 1 - e * .3 - (y - cy) / 60, x, y, .4), .1) } }
  for (let k = 0; k < 34; k++) { const x = jx + 5 - k * .74, y = jy - 4 + k * .5; for (let j = -2; j <= 2; j++) p(x, y + j, j < -1 ? C.w4 : j > 0 ? C.w1 : C.w3) } for (let k = 0; k < 9; k++) for (let j = -3; j <= 3; j++) p(jx - 1 + k, jy - 1 - k * .55 + j, k % 3 ? C.c1 : C.c0);
});
// 老花镜：腿叠在后头，镜片里的呢子亮一点
function glasses(x, y) { shade(x, y + 3, 27, 7); for (const d of [-1, 1]) { for (let j = -8; j <= 8; j++) for (let i = -11; i <= 11; i++) { const q = hyp(i / 10.5, j / 7.2), X = x + d * 13 + i, T = y + j; if (q < .84) { remap(X, T, UP); if (i + j * 1.4 > -7 && i + j * 1.4 < -4 && q < .7) put(X, T, C.en3) } else if (q < 1.04) put(X, T, j < -2 && i < 2 ? C.n4 : C.ink) } for (let k = 0; k < 26; k++) put(x + d * (23 - k), y - 6 - R(k * .28), k < 22 ? C.ink : C.w2) } for (let i = -3; i <= 3; i++) { put(x + i, y - 3 - (abs(i) < 2 ? 1 : 0), C.n4); put(x + i, y - 2 - (abs(i) < 2 ? 1 : 0), C.ink) } }
// 紫砂壶：圆肚子、短嘴、盖上一粒珠子
const CLAY = ids('ink w0 w1 w2 w3 w4');
const potPic = () => pic('pot', 78, 58, p => {
  const cx = 38, cy = 36, rx = 23, ry = 18, ball = (x, y, a, b, c, d, k = 0) => { const n = (x - a) / c, m = (y - b) / d, z = 1 - n * n - m * m; if (z <= 0) return 0; return 1.2 + (-n * .55 - m * .75 + Math.sqrt(z) * .7) * 2.3 + k };
  for (let y = 0; y < 58; y++) for (let x = 0; x < 78; x++) {
    const h = hyp((x - 60) / 11, (y - 33) / 12); if (h < 1 && h > .62 && x > 57) p(x, y, tone(CLAY, 2.2 - (y - 33) / 12 * 1.3 + (h > .85 ? .6 : 0), x, y, .4)); // 把
    const u = (20 - x) / 18; if (u > -.2 && u < 1) { const c = 38 - u * 20 - u * u * 2, w = 6.5 - u * 3.6; if (abs(y - c) < w) p(x, y, tone(CLAY, 2.9 - (y - c) / w * 1.5, x, y, .4)) } // 嘴
  }
  for (let y = 0; y < 58; y++) for (let x = 0; x < 78; x++) { const v = ball(x, y, cx, cy, rx, ry); if (v && y < cy + 15) p(x, y, tone(CLAY, v - (y > cy + 9 ? .5 : 0), x, y, .4), .1); const w = ball(x, y, cx, cy - 13, 14, 6, .5); if (w) p(x, y, tone(CLAY, w, x, y, .4), .2); if (y === cy - 8 && abs(x - cx) < 14) p(x, y, C.w0); const k = ball(x, y, cx, cy - 21, 4, 3.6, .6); if (k) p(x, y, tone(CLAY, k, x, y, .4), .3) }
  for (const [a, b] of [[26, 26], [27, 25], [28, 25], [25, 28], [24, 30], [29, 24]]) p(a, b, C.x2, .6); // 高光
});
// 小茶盅：白瓷，一道蓝边，里头半盅茶
const cupPic = () => pic('cup', 28, 24, p => { for (let y = 0; y < 23; y++) for (let x = 0; x < 26; x++) { const n = (x - 12.5) / 12, e = hyp(n, (y - 5) / 4), i = hyp((x - 12.5) / 10, (y - 5) / 2.9), f = 12 - Math.pow(cl((y - 5) / 15), 2.4) * 6.5; if (i < 1) p(x + 1, y + 1, y > 4 ? tone(TEA0, 2.2 - n, x, y) : C.en1); else if (e < 1) p(x + 1, y + 1, C.b2, .3); else if (y > 5 && y < 20 && abs(x - 12.5) < f) p(x + 1, y + 1, y === 9 + R(Math.sqrt(1 - n * n) * 2) ? C.b1 : tone(PORC, 2.8 - n * 1.4 - (y - 5) * .06, x, y, .4)) } });
const TEA0 = ids('te0 te1 te2 te3');
// 橘子：带两片叶子
const ORG = ids('or0 or1 or2 or3');
const orangePic = r => pic('orange' + r, r * 2 + 12, r * 2 + 8, p => { const c = r + 3, d = r + 4; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const n = x / (r + .4), m = y / (r - .4), z = 1 - n * n - m * m; if (z <= 0) continue; const v = 1.35 + (-n * .5 - m * .7 + Math.sqrt(z) * .6) * 1.7; p(c + x, d + y, tone(ORG, v - (h2(x + 40, y + 40) > .93 ? .6 : 0), x + 20, y + 20, .4)) } p(c, d - r + 2, C.or0); p(c + 1, d - r + 2, C.cb); for (let k = 0; k < 8; k++) for (let j = -1; j <= 1; j++) if (abs(j) < 2 - abs(k - 3.5) * .35) p(c + 2 + k, d - r + 1 - k * .4 + j, j < 0 ? C.cg : C.cb) });
// 红包：歪着放的红纸袋，封口折下来，中间一个描金的元宝
const packPic = () => pic('pack', 58, 34, p => {
  const sh = y => R((26 - y) * .42);
  for (let y = 0; y < 27; y++) for (let x = 0; x < 42; x++) {
    const X = 2 + x + sh(y), e = Math.min(x, 41 - x, y, 26 - y), fl = x - 9 - (abs(y - 13) < 9 ? 4 - Math.max(0, abs(y - 13) - 5) : 0); let c = e < 1 ? (y < 1 || x < 1 ? C.c2 : C.c0) : e === 2 ? C.g0 : tone(ids('c0 c1 c2'), 1.35 - (x + y) / 70, x, y, .4);
    if (fl < 0 && e > 0) c = fl > -2 ? C.g1 : tone(ids('c0 c1 c2'), 1.7, x, y, .4); else if (fl === 0) c = C.c0;
    const u = (x - 27) / 9, v = (y - 13) / 6, body = v > -.1 && v < .8 && abs(u) < 1.05 - (v > .4 ? (v - .4) * .8 : 0) + (v < .15 ? .1 : 0), top = hyp(u / .55, (v + .1) / .75) < 1 && v < .05; if (body || top) c = top ? (u < 0 ? C.g2 : C.g1) : v < .15 ? C.g2 : u > .5 || v > .6 ? C.g0 : C.g1;
    p(X, y + 2, c, .2)
  }
  for (let y = 0; y < 2; y++) for (let x = 0; x < 42; x++) p(2 + x, 29 + y, C.c0, -.2);
});

// ================= 每帧画的小动静 =================
// 一缕热气或烟：弯弯的一条带子往上飘，时粗时细时断，越高越淡（往暗的颜色退，不撒点子）
const MIST = ids('st0 st1 st2');
function wisp(x, y, h, t, s, o = {}) {
  const A = D.raw().A, T = D.raw().T, w = o.w || 1.6, a = o.a || 1, dr = o.dr || 0; for (let j = 0; j < h; j++) {
    const u = j / h, y1 = R(y - j); if (y1 < 0) break; if (y1 >= H) continue; const cx = x + dr * u * u * h + sin(j * .17 - t * 1.7 + s * 2.3) * (.4 + u * 3.6) + sin(j * .07 - t * .7 + s) * u * 5, k = noise(j * .07 - t * 1.1, s * 7.3), hw = w * (.7 + u * 1.1) * (.5 + .5 * cl((k - .12) * 2.6)) * Math.min(1, u * 6 + .35, (1 - u) * 3), v = a * (1.15 - u * 1.25) * 2.4;
    if (hw < .45 || v < .15) continue; for (let i = Math.ceil(cx - hw); i <= cx + hw; i++) { if (i < 0 || i >= W) continue; const e = 1 - abs(i - cx) / (hw + .4), q = y1 * W + i; A[q] = tone(MIST, v * (.45 + e * .7) - .35, i, y1, .3); T[q] = 0 }
  }
}
// 光里的灰尘：灯附近才看得见，慢慢飘
function motes(t, n, x, y, rx, ry, c) { for (let k = 0; k < n; k++) { const a = hash(k * 7 + 1), b = hash(k * 13 + 2), v = .3 + hash(k * 3) * .5, px = x + ((a * 2 + t * .012 * v + sin(t * v + k) * .02) % 2 - 1) * rx, py = y + ((b * 2 - t * .02 * v + 4000) % 2 - 1) * ry; if (hyp((px - x) / rx, (py - y) / ry) < 1 && sin(t * 1.3 * v + k * 2.4) > -.2) D.px(px, py, c) } }
// 猫：身子画在底图里，这里只管尾巴和眼睛
const catAt = (x, y, yb, d = 1) => { stick('cat', x, y, { yb }); S.cat = { x: R(x), y: R(y), yb, d, up: y > yb } };
// 城墙后头的大猫：只露半个脑袋。(x,y)＝两眼正中
const bigCatPic = () => pic('bigcat', 46, 32, p => {
  const inn = (x, y) => hyp((x - 22.5) / 16, (y - 21) / 11.5) < 1 || y < 20 && [[9, -1], [36, 1]].some(([a, d]) => { const u = (y - 2) / 13; return u >= 0 && u < 1.4 && (x - a) * d < 1.2 + u * 3.4 && (x - a) * d > -.6 - u * 8.6 });
  for (let y = 0; y < 32; y++) for (let x = 0; x < 46; x++) if (inn(x, y)) { const up = !inn(x, y - 1) || !inn(x - 1, y) && y < 26 || !inn(x + 1, y) && y < 26; p(x, y, up ? C.n4 : !inn(x, y - 2) ? C.n3 : (x === 9 || x === 10 || x === 35 || x === 36) && y > 6 && y < 12 ? C.n3 : y > 16 && abs(x - 22.5) < 2 && y < 19 ? C.n2 : C.n0) }
  for (const d of [-1, 1]) for (let k = 0; k < 9; k++) { p(22.5 + d * (13 + k), 24 - k * .12, C.n4); p(22.5 + d * (13 + k), 27 + k * .2, C.n3) }
});
const pawPic = () => pic('catpaw', 9, 8, p => { for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) if (!((y === 0 || y === 5) && (x === 0 || x === 6))) p(x + 1, y + 1, y === 0 || x === 0 || x === 6 ? C.n4 : y > 2 && x % 2 ? C.n3 : C.n1) });
const bigCatAt = (x, y, yb) => { stick(bigCatPic(), x, y, { yb, ay: 20 }); S.cat = { x: R(x), y: R(y), yb, big: 1 } };
function catLive(t) {
  const q = S.cat; if (!q) return; const A = D.raw().A, dot = (x, y, c) => { x = R(x); y = R(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const o = y * W + x; if (Y[o] === q.yb) A[o] = c };
  // 整只坐着的：尾巴拖在身边；躲在桌沿后头的：尾巴尖竖起来晃
  if (q.up) for (let k = 0; k < 10; k++) { const X = q.x + q.d * (10 + sin(t * 1.7 - k * .35) * k * .28), T = q.yb - 1 - k; dot(X - 1, T, C.n4); dot(X, T, C.n0); dot(X + 1, T, C.n0); if (k > 8) dot(X, T - 1, C.n4) }
  else if (!q.big) for (let k = 0; k < 12; k++) { const X = q.x + q.d * (6 + k * .9), T = q.y - 1 + sin(t * 1.6 - k * .33) * k * .32 - k * k * .035; dot(X, T - 1, C.n4); dot(X, T, C.n0); dot(X, T + 1, C.n0) }
  const g = Math.floor(t / 3.1) % 3 - 1, shut = t % 4.7 < .14 || t % 11.3 < .12;
  if (q.big) for (const d of [-1, 1]) { const X = q.x + d * 7, T = q.y; if (shut) { D.rect(X - 2, T, 5, 1, C.n4); continue } D.rect(X - 2, T - 1, 5, 3, C.l2, 1); D.rect(X - 1, T - 2, 3, 1, C.l1, 1); D.rect(X - 1, T + 2, 3, 1, C.l1, 1); D.rect(X + g, T - 2, 1, 5, C.blk, 1) }
  else if (!shut) for (const k of [-3, 2]) { D.rect(q.x + k, q.y - 13, 2, 2, C.l2, 1); D.px(q.x + k + (g > 0 ? 1 : 0), q.y - 13 + (g ? 0 : 1), C.blk, 1) }
}
// 飞蛾：绕着火打转，偶尔扑近
function moth(t, k) { const [x, y] = S.fire, a = t * (1.5 + k * .37) + k * 2.6, r = 13 + 7 * sin(t * .83 + k * 4), px = x + cos(a) * r * 1.35, py = y - 9 + sin(a * 1.27 + k) * r * .62; D.spr('p_moth' + [0, 1, 2, 1][Math.floor(t * 17 + k * 2) % 4], R(px) + .5, R(py), { ay: 3 }) }

// ---- 茶滩：浅的地方透亮、深的地方浓；拼好存着，每帧一行行左右错一点，就像水在晃 ----
const TEA = ids('te0 te1 te2 te3 te4'), WET = D.swap({ f0: 'we0', f1: 'we0', fa: 'we1', f2: 'we1', fb: 'we2', f3: 'we2', f4: 'we2', ck: 'we2', ck2: 'fb' });
function pool(L, depth, l, top, bot) {
  const a = [], img = new Uint8Array(W * H); bot = Math.min(bot, rimY(L) - 14);
  const F = new Float32Array(W * (bot - top + 3)), f = (x, y) => F[(cl(y, top, bot + 2) - top) * W + cl(x, 0, W - 1)]; for (let y = top, i = 0; y < bot + 3; y++) for (let x = 0; x < W; x++, i++) F[i] = depth(x, y); // 先把深浅算一遍存着
  for (let y = top; y < bot; y++) for (let x = 0; x < W; x++) { const v = f(x, y); if (v < 0 && v > -.24 && (v + .24) / .12 > bay(x, y)) remap(x, y, WET) }
  for (let y = top; y < bot; y++) for (let x = 0; x < W; x++) {
    const v = f(x, y); if (v < -.14) continue; const dx = abs(x - l.x), d = y - top, w = 4 + d * .12 + noise(x * .07, y * 1.1) * 8;
    // 离灯近的水面亮一些；烛火的倒影在正下方，一截一截的
    let t = 2.75 - cl(v, 0, .8) * 1.9 + cl(1 - hyp(dx / 90, d / 60)) * 1.1 + (noise(x * .03, y * .22) - .5) * .5, c = tone(TEA, cl(t, .6, 3), x, y, .4);
    const n = h2(x >> 3, y * 5 + 3), m = (x + (y * 37 & 63)) & 63; if (n > .93 && h2((x + (y * 11)) >> 3, y) > .4 && m > 20) c = C.te3;
    if (dx < w && (y & 3) !== 1) c = dx < w * .32 && d < 60 ? C.l3 : dx < w * .66 ? C.te4 : C.te3; else if (dx < w * 2 && (y & 3) === 2) c = C.te3;
    img[y * W + x] = c; if (v < 0) continue;
    const near = f(x, y + 1) < 0, near2 = f(x, y + 2) < 0, far = f(x, y - 1) < 0, e = f(x - 1, y) < 0 || f(x + 1, y) < 0;
    if (near) put(x, y, C.te0); else if (near2) put(x, y, noise(x * .16, 3) > .3 ? C.te4 : C.te3); else if (far || e) put(x, y, C.te0); else { put(x, y, c); a.push(y * W + x) }
  }
  S.pool = { o: Int32Array.from(a), img, leaf: [] };
}
function poolDraw(t) {
  const q = S.pool, A = D.raw().A, sh = new Int8Array(H); for (let y = 0; y < H; y++) sh[y] = R(sin(t * 2.3 + y * .62) * 1.3 + sin(t * 1.1 - y * .27) * .9);
  for (let k = 0; k < q.o.length; k++) { const o = q.o[k], c = q.img[o + sh[o / W | 0]]; if (c) A[o] = c }
  q.leaf.forEach(([x, y], k) => D.spr('p_leaf' + (k % 3), x + R(sin(t * .7 + k * 2) * 1.4), y + (sin(t * 1.3 + k * 1.7) > .3 ? 1 : 0), { flip: k & 1 }));
  // 缸口淌下来的一股：亮条子往下跑；落下去的地方一圈圈荡开
  const [x, y] = S.lip; for (let j = 0; j < 11; j++) if (((j * .14 - t * 1.7) % 1 + 1) % 1 < .4) D.px(x - 1 - (j >> 3), y - 6 + j, C.te4);
  for (let k = 0; k < 2; k++) { const v = (t * .42 + k / 2) % 1, rx = 5 + v * 19, ry = 1.6 + v * 5.4; if (v > .93) continue; for (let a = 0; a < 160; a++) { const A0 = a / 160 * TAU, sa = sin(A0), X = R(x - 2 + cos(A0) * rx), T = R(y + 7 + sa * ry), o = T * W + X; if (X < 0 || X >= W || !q.on[o] || v > .6 && noise(a * .09, k * 9) < (v - .6) * 2) continue; A[o] = sa > .2 ? (v < .5 ? C.te4 : C.te3) : sa < -.5 ? C.te1 : A[o] } }
}
// 摆完东西以后，把被压住的水面去掉
function poolTrim() { const q = S.pool, tea = new Set(TEA); q.on = new Uint8Array(W * H); q.o = q.o.filter(o => tea.has(B[o]) && Y[o] === (o / W | 0) && (q.on[o] = 1)) }
// ---- 窗格子投在桌上的月光：记下哪些像素、第几格 ----
function beam(x0, y0, w, x1, y1, w1, cols) { const a = []; for (let y = R(y0); y < y1; y++) { const u = (y - y0) / (y1 - y0), xa = lerp(x0, x1, u), ww = lerp(w, w1, u), rv = u * 2 % 1; for (let x = Math.max(0, R(xa)); x < Math.min(W, xa + ww); x++) { const c = (x - xa) / ww * cols % 1; if (c * ww / cols < 3 || rv * (y1 - y0) / 2 < 3) continue; const e = Math.min(x - xa, xa + ww - x, y1 - y) / 5; if (e > bay(x, y)) a.push(y * W + x) } } return Int32Array.from(a) }
const UP2 = shiftMap(2);

// ================= 四场 =================
// 底光加几盏灯，烘出几张亮度略有出入的，轮着用就会抖；dim 是蜡烛要灭时越来越暗的几张
function lamps(L, v, e, l, dim = []) {
  const n = W * H, f = new Float32Array(n), pw = l.map(q => Float32Array.from({ length: 1025 }, (_, k) => q.v * Math.pow(k / 1024, q.p))), ds = l.map(q => { const d = new Float32Array(n); for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const dx = x - q.x, dz = (Y[i] - q.y) / .6, dh = (Y[i] - y - q.h) * .8; d[i] = Math.sqrt(dx * dx + dz * dz + dh * dh) / q.r } return d });
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) f[i] = field(L, x, y, v, e);
  const bakeAt = (g, s) => { const o = new Uint8Array(n); for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const a = f[i] * s; let b = 0; for (let k = 0; k < l.length; k++) { const u = 1 - ds[k][i] / g; if (u > 0) { const e = g * pw[k][u * 1024 | 0]; if (e > b) b = e } } let c = Math.max(a, b) + Math.min(a, b) * .25; const m = N[i] / 32; c = cl(c + (m > 0 ? m * Math.min(c, 1.2) : m), 0, 3); const q = c | 0, r = (c - q - .5) / .5 + .5, j = (y & 3) * 4 + (x & 3); o[i] = ENC[r > (BAY[j] + .5) / 16 && q < 3 ? q + 1 : q][j] } return o };
  S.bake = [1, .95, 1.035].map(g => bakeAt(g, 1)).concat(dim.map(g => bakeAt(g, g)));
}
const foot = s => { if (s.foot == null) { let y = s.h - 1; while (y > 0 && !s.d.subarray(y * s.w, y * s.w + s.w).some(c => c)) y--; s.foot = s.h - 1 - y } return s.foot };
const on = (s, x, y, sx, sy, o) => { shade(x + sx * .12, y - foot(s) - sy * .3, sx, sy); stick(s, x, y, o) }; // 立着的：脚底一块圆影
// 平躺着的：影子就是它自己的样子，往右下错两格
const lie = (s, x, y, o = {}) => { const X = R(x - s.w / 2), T = R(y) - s.h + 1; for (const [a, b] of [[1, 1], [2, 2], [2, 3]]) for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) if (s.d[j * s.w + i]) remap(X + i + a, T + j + b, DN2, 1); stick(s, x, y, o) };
// 近处两个角：竖屏在手牌上头，横屏在两边靠下
const nook = L => { const x1 = L.x0 + L.lw * 5; return L.tall ? { l: Math.max(32, L.x0 - 44), r: Math.min(W - 30, x1 + 44), y: Math.max((L.sumY || L.handY - 70) - 13, L.plateY + 24) } : { l: L.x0 - 52, r: x1 + 20, y: L.plateY + 70 } };
// 三种摆法：T＝竖屏、两边很窄，大东西放四角；不然就用摆满两边的那套（横屏，还有又宽又高的窗口）。P＝桌子那头高（竖屏），u＝按屏幕宽度摊开
const form = L => ({ P: L.tall, T: L.tall && L.x0 < 72, hz: L.horizon, lw: L.lw, x0: L.x0, x1: L.x0 + L.lw * 5, u: x => R(x * W / 232), my: L.tall ? L.horizon - 27 : 13 });
// 近处的小东西压暗一档，别抢手牌
const calm = (s, x, y, o) => lie(s, x, y, { map: DN, ...o });
const SC = [
  { // ---- 0 瓜子坡：左后方一根蜡烛，暖，安稳 ----
    build(L) {
      const { T, hz, lw, x0, x1, u, my } = form(L); room(L);
      if (T) windowAt(L, W - 90, 2, 62, hz - 12, 3, W - 45, hz - 29, 10); else windowAt(L, x1 - 118, -6, 78, hz + 2, 3, x1 - 62, my, 9);
      if (T) { stick('thermos', x0 + lw * 2 - 14, hz + 1, { yb: hz - 2 }); stick('teapot', x0 + lw * 2 + 14, hz + 1, { yb: hz - 2 }); catAt(W - 73, hz - 11, hz - 2) }
      else { stick('radio', x0 + 40, hz + 2, { yb: hz - 2 }); stick('thermos', x0 + 78, hz + 1, { yb: hz - 2 }); stick('teapot', x0 + 108, hz + 1, { yb: hz - 2 }); catAt(x1 - 102, hz - 5, hz - 2) }
      table(L, 0);
      const l = S.lamp = T ? { x: x0 + lw, y: hz + 15, h: 40, r: 300, v: 3.7, p: 1.5 } : { x: x0 + 3, y: hz + 12, h: 36, r: 340, v: 3.7, p: 1.5 };
      if (T) { heap(-4, hz + 11, 44 + x0 * .7, 8, 31, 3, l, { gx: 10, gy: 4 }); heap(W + 2, hz + 13, 52 + x0 * .6, 9, 42, 90, l, { gx: 10, gy: 4 }); heap(W * .5, hz + 5, u(56), 3, 7, 300, l, { dim: .15 }) }
      else { heap(x0 * .26, hz + 46, x0 * .62, 40, 46, 3, l); heap(W - x0 * .26, hz + 46, x0 * .62, 34, 42, 90, l); heap(x0 + 78, hz + 4, 70, 3, 5, 300, l, { dim: .2 }); heap(x1 - 46, hz + 4, 70, 3, 6, 500, l, { dim: .2 }) }
      const ch = T ? 22 : 24; stick(holderPic(T ? 26 : 22), l.x + 5, l.y + 5, { yb: l.y + 4 }); stick(candlePic(10, ch, 1, [[-1, 12, 3], [4, 8, 3], [8, 17, 3]]), l.x, l.y + 1, { yb: l.y + 4 }); S.fire = [l.x, l.y - ch + 1];
      const nut = (x, y, a, k = 24) => on(nutPic(k, R(k * .46), a), x, y + 4, k * .55, 5, { yb: y });
      if (T) { nut(W - 26, hz + 21, 14, 22); nut(W - 8, hz + 25, 2, 22); if (x0 > 40) { nut(24, hz + 74, 2, 24); lie(shellPic(), 32, hz + 100); on(dishPic(44, 14), W - 28, hz + 98, 26, 7); for (const [a, b, g] of [[-7, -2, 1], [7, -1, 15], [0, -4, 0]]) stick(nutPic(18, 8, g), W - 28 + a, hz + 96 + b, { yb: hz + 86 }) } }
      else { const dx = x1 + 42, dy = hz + 104; on(dishPic(56, 18), dx, dy + 14, 34, 9); for (const [a, b, g] of [[-9, -2, 1], [9, -1, 15], [0, -6, 0], [-1, 1, 2]]) stick(nutPic(22, 10, g), dx + a, dy + b + 9, { yb: dy }); nut(x0 - 22, hz + 86, 14, 26); nut(x0 - 48, hz + 97, 2, 28); lie(shellPic(), x0 - 76, hz + 118); if (x0 > 150) { glasses(R(x0 * .26), hz + 132); lie(fanPic(), W - 62, hz + 158) } }
      const n = nook(L); calm(bookPic(), n.l, n.y + 6); calm(coinPic(2), n.r - 2, n.y - 6); calm(coinPic(0), n.r - 6, n.y); calm(coinPic(1), n.r + 8, n.y + 5);
      skyInit(); lamps(L, 1.9, .95, [l]);
    },
    back(t) { skyDraw(t); catLive(t); flame(S.fire[0], S.fire[1], 9, 17, t); moth(t, 0); moth(t + 9, 1) },
    front(t) { motes(t, 16, S.fire[0] + 20, S.fire[1] + 16, 80, 46, C.st2) },
  },
  { // ---- 1 茶缸滩：右边一只打翻的搪瓷缸，茶淌了一滩 ----
    build(L) {
      const { P, T, hz, lw, x0, x1, u, my: wy } = form(L); room(L);
      const l = S.lamp = { x: x0 + lw * (T ? 2 : 3), y: hz + 7, h: 30, r: T ? 270 : 320, v: 3.7, p: 1.5 };
      if (T) { windowAt(L, u(104), 2, 52, hz - 13, 2, u(104) + 15, hz - 23, 9); stick('clock', x0 + lw * .55, hz + 1, { yb: hz - 2 }); stick('jar', x0 + lw * 1.35, hz + 1, { yb: hz - 2 }); catAt(x0 + lw * 3, hz + 3, hz - 2, -1) }
      else { windowAt(L, x0 + 6, -8, 60, hz + 2, 2, x0 + 24, wy - 1, 8); stick('clock', x0 + 92, hz + 1, { yb: hz - 2 }); catAt(x0 + lw * 4 + 1, hz + 2, hz - 2, -1); stick('bottle', x0 - 30, hz + 1, { yb: hz - 2 }); stick('thermos', x0 - 56, hz + 1, { yb: hz - 2 }) }
      table(L, 1);
      const mug = T ? mugPic(20, 42, 'xi') : mugPic(26, 54, 'xiB'), mx = T ? W - 27 : x1 + 40, my = T ? hz + 15 : hz + 59, ml = T ? mugLip(20, 42) : mugLip(26, 54), lip = S.lip = [R(mx - mug.w / 2 + ml[0]) - 2, my + ml[1]];
      // 茶淌成的滩：几团叠起来，边上带点弯
      S.k = T ? 1 : 1.25; const e = T ? [[lip[0] + 6, my + 4, 30, 13], [u(150), hz + 32, u(74), 13], [u(70), hz + 27, u(46), 8], [W - 26, hz + 52, u(34), 16], [u(118), hz + 40, u(26), 7]]
        : [[lip[0] + 2, my + 4, 46, 18], [x1 - 60, hz + 44, 92, 14], [x0 + 70, hz + 30, 80, 8], [x1 + 60, hz + 86, 74, 22], [x1 - 20, hz + 66, 52, 14]];
      const f = (x, y) => { let v = 0; for (const [a, b, c, d] of e) v += Math.exp(-(((x - a) / c) ** 2 + ((y - b) / d) ** 2)); return v - .46 + (noise(x * .055, y * .13) - .5) * .34 };
      pool(L, f, l, hz + 6, T ? hz + 100 : H);
      for (const [a, b, r] of T ? [[u(42), hz + 44, 5], [u(30), hz + 40, 3], [u(98), hz + 60, 4], [u(150), hz + 66, 3]] : [[x0 - 18, hz + 42, 6], [x0 - 34, hz + 37, 3], [x0 + 92, hz + 58, 4], [x1 - 78, hz + 84, 4]]) { for (let j = -r; j <= r; j++) for (let i = -r * 2; i <= r * 2; i++) { const q = hyp(i / (r * 1.7), j / (r * .62)); if (q < 1) put(a + i, b + j, q > .72 ? (j > 0 ? C.te3 : C.te0) : i < 0 && j < 0 ? C.te3 : C.te2); else if (q < 1.35 && bay(a + i, b + j) < .5) remap(a + i, b + j, WET) } }
      S.pool.leaf = T ? [[u(112), hz + 34], [u(78), hz + 27], [u(143), hz + 40], [u(176), hz + 47], [W - 26, hz + 62], [u(130), hz + 30]] : [[x0 + 60, hz + 32], [x0 + 118, hz + 43], [x1 - 74, hz + 50], [x1 - 36, hz + 69], [x1 + 26, hz + 78], [x1 + 60, hz + 94], [x1 + 88, hz + 80], [x1 + 4, hz + 92]];
      on(candlePic(12, 20, 2, [[-1, 9, 3], [7, 13, 4]]), l.x, l.y + 1, 11, 3, { yb: l.y }); S.fire = [l.x, l.y - 19];
      cast(l, mx + 6, my - 4, 40, 40, DN2); stick(mug, mx, my + 1, { yb: my - 4 });
      for (let j = 0; j < 13; j++) { const y = lip[1] - 6 + j, w = 2.5 + j * .3, c = lip[0] - 1 - j * .14; for (let x = Math.ceil(c - w); x <= c + w; x++) put(x, y, x < c - w + 1 ? C.te4 : x > c + w - 1 ? C.te1 : tone(TEA, 2.9 - (x - c) / w * .7, x, y, .4), my, .5) }
      if (!T) { lie(lidPic(46), x1 + 78, hz + 130, { yb: hz + 124 }); on(tinPic(), x0 - 46, hz + 84, 20, 7); lie(tinLid(), x0 - 78, hz + 97); for (let k = 0; k < 13; k++) stick('leaf' + k % 3, x0 - 68 + hash(k * 9) * 52, hz + 95 + hash(k * 5 + 1) * 20, { flip: k & 1 }); if (x0 > 150) { cast(l, 52, hz + 96, 40, 44); on(potPic(), 50, hz + 104, 30, 9); on(cupPic(), 98, hz + 122, 14, 5); on(cupPic(), W - 44, hz + 146, 14, 5) } } else if (x0 > 40) { on(tinPic(), 28, hz + 88, 20, 7); lie(tinLid(), 34, hz + 104); lie(lidPic(40), W - 27, hz + 118, { yb: hz + 112 }) }
      // 缸子原来坐的地方一圈茶渍；猫踩出来的茶脚印，一路走开
      const n = nook(L), cx = P ? n.r - 12 : x1 + 44, cy = P ? n.y - 6 : L.plateY + 46; for (let j = -14; j <= 14; j++) for (let i = -28; i <= 28; i++) { const q = hyp(i / 27, j / 12); if (q > .85 && q < 1 && noise((cx + i) * .3, (cy + j) * .4) > .28) put(cx + i, cy + j, C.we2); else if (q <= .85 && q > .76 && bay(cx + i, cy + j) > .6) put(cx + i, cy + j, C.we1) }
      for (const [a, b] of P ? [[n.r - 48, n.y - 26], [n.r - 60, n.y - 18], [n.r - 56, n.y - 8], [n.r - 68, n.y]] : [[x1 + 18, hz + 124], [x1 + 8, hz + 132], [x1 + 14, hz + 142], [x1 + 2, hz + 150], [x1 + 8, hz + 160]]) stick('paw', a, b, { map: D.swap({ w0: 'we2' }) });
      calm(matPic(50), n.l, n.y + 6, { map: null }); poolTrim(); skyInit(); lamps(L, 1.9, .95, [l]);
    },
    back(t, L) { skyDraw(t); catLive(t); poolDraw(t); flame(S.fire[0], S.fire[1], 9, 16, t, { s: 2 }); const [x, y] = S.lip, k = S.k; wisp(x + 7, y - 30 * k, 38 * k, t, 1, { w: 1.9 * k }); wisp(x - 8, y - 14, 42 * k, t + 5, 5, { w: 1.5 * k, a: .9 }) },
    front(t) { motes(t, 10, S.fire[0], S.fire[1] + 20, 90, 40, C.st2) },
  },
  { // ---- 2 麻将城：牌垒的城墙、城楼；月光冷，城门里透着灯火，墙后头一只大猫 ----
    build(L) {
      const { P, T, hz, lw, x0, x1, my } = form(L), m = lw > 52 ? 4 : 3, tw = lw / m, gx = R((L.lx[2] + L.lx[3]) / 2), yb = P ? L.backY - 8 : L.backY - 2; room(L); S.fires = []; S.wins = [];
      const wx = T ? W - 84 : x1 - 78, cat = T ? W - 25 : x1 - lw + 3; if (T) windowAt(L, wx, 0, 82, hz - 6, 3, gx + 43, hz - 33, 10); else { windowAt(L, wx, -10, 92, hz + 6, 4, x1 - 16, my, 9); stick('teapot', x0 + 36, hz + 1, { yb: hz - 2 }); stick('jar', x0 + 72, hz + 1, { yb: hz - 2 }) }
      bigCatAt(cat, yb - (P ? 37 : 32), hz - 2);
      table(L, 2); S.moon = beam(T ? x0 + lw * 2.75 : x1 - 84, yb + 8, T ? 74 : 96, T ? x0 + 26 : x0 + 36, L.ourY + 10, T ? 104 : 128, 3); for (const o of S.moon) B[o] = UP[B[o]];
      // 城墙：花色正好从两个兵中间露出来，兵背后的多半是绿背
      shade(W / 2, yb + 2, W, 7, DN, .8); const FACE = T ? ['bai', 'zhong', 'fa', 0, 'wan1', 'tong1'] : ['wan3', 'zhong', 'fa', 0, 'wan1', 'bai'], HID = ['bei', 'tong5', 'bei', 'bei', 'tiao5', 'bei', 'tong2', 'bei', 'bei', 'tiao2'];
      for (let i = Math.floor(-x0 / tw) - 1; i <= (T ? Math.ceil((W - x0) / tw) : m * 5); i++) { const x = x0 + i * tw; if (abs(x - gx) < tw * 1.2) continue; stick(tilePic(i % m === 0 && FACE[i / m] || HID[(i + 30) % 10]), x, yb, { yb }) }
      for (const d of [-1, 1]) for (let x = gx + d * 40; x > -8 && x < (T ? W + 8 : x1 + 8); x += d * 19) if (abs(x - cat) > 19) stick(slabPic(12, 5), x, yb - 24, { yb }); for (const d of [-1, 1]) stick(pawPic(), cat + d * 10, yb - 23, { yb });
      // 城门：两根门柱架一条石梁，里头透着光；城楼：骨牌柱子，绿牌背铺的瓦
      const gh = 22, ty = P ? yb - 23 : yb - 19, by = ty - 8, bh = P ? 9 : 8, bw = 44;
      for (let y = 0; y < gh; y++) for (let x = -12; x <= 12; x++) { const inn = abs(x) < 5 && y > 4 && y < 14, k = cl(Math.max((abs(x) - 5) / 8, (y - 13) / 8, 0)), fl = y <= 4 && abs(x) < 5 + (4 - y) * 1.5; put(gx + x, yb - y, inn ? tone(ids('l0 l1 l2 l3'), 2.7 - hyp(x / 6, (y - 7) / 8) * 1.7, x, y, .3) : fl ? tone(ids('w2 w3 w4'), y * .5, x, y) : tone(ids('w3 w2 w1 r0 ink'), k * 4.4, x, y, .5), yb, .6) }
      for (const k of [-1, 1]) stick(tilePic(k < 0 ? 'tong5' : 'tiao5'), gx + k * 20, yb + 1, { yb }); stick(slabPic(58, 5), gx, ty, { yb });
      for (let y = 0; y < bh; y++) for (let x = -bw / 2; x < bw / 2; x++) { const c = (x + bw / 2) % 11; put(gx + x, by - y, c < 1 || c > 9 || y > bh - 3 ? C.ink : c < 3 ? (c < 2 ? C.t3 : C.t1) : C.l0, yb, .5) } for (let k = 0; k < 4; k++) S.wins.push([gx - bw / 2 + k * 11 + 3, by - bh + 3, 7, bh - 2]);
      stick(roofPic(66, P ? 11 : 8, 4), gx, by - (P ? 6 : 5), { yb }); if (yb > 88) { const y2 = by - 20; for (let y = 0; y < 6; y++) for (let x = -15; x < 15; x++) put(gx + x, y2 - y, (x + 15) % 10 < 2 ? C.t2 : C.l0, yb, .5); for (let k = 0; k < 3; k++) S.wins.push([gx - 13 + k * 10, y2 - 5, 8, 6]); stick(roofPic(44, 8), gx, y2 - 4, { yb }) }
      for (const k of [-1, 1]) if (abs(gx + k * 40 - cat) > 19) stick(dicePic(k < 0 ? 4 : 1, 3, 9), gx + k * 40, yb - 24, { yb }); // 楼两边各蹲一粒骰子
      if (!T) { // 左边一座烽火台连着墙；右边倒了一排，底下散着几张
        const cx = x0 - 56, cy = hz + 114; for (let x = cx - 26, k = 0; x > -12; x -= 16, k++) { shade(x + 5, cy - 12, 14, 5); stick(tilePic(['bei', 'wan1', 'bei', 'tong1', 'bei', 'bai', 'bei', 'fa'][k % 8]), x, cy - 12, { yb: cy - 12 }); if (k % 2) stick(slabPic(12, 5), x + 8, cy - 36, { yb: cy - 12 }) }
        shade(cx + 6, cy, 34, 9); stick(slabPic(46), cx, cy, { yb: cy }); stick(slabPic(42), cx, cy - 9, { yb: cy }); stick(tilePic('niao'), cx - 9, cy - 19, { yb: cy }); stick(tilePic('zhong'), cx + 9, cy - 19, { yb: cy }); stick(slabPic(40, 5), cx, cy - 43, { yb: cy }); for (const k of [-15, 15]) stick(slabPic(9, 4), cx + k, cy - 51, { yb: cy }); for (const [g, k] of [[3, 0], [13, 0]]) stick(matchPic(13, g, 1), cx, cy - 44, { yb: cy }); S.fires.push([cx, cy - 53, 11, 17]);
        on(dicePic(6, 3, 14), cx + 42, cy + 16, 11, 4); lie(flatPic('bai'), cx - 4, cy + 26);
        for (let k = 0; k < 8; k++) { const r = [0, .12, .3, .5, .74, 1, 1.22, 1.36][k], x = x1 + 9 + k * 12.5, y = yb + 2 + k * 4; shade(x + 7, y, 13, 5); stick(sidePic(r), x + sin(r) * 9, y + 6 - (1 - cos(r)) * 7, { yb: y }) }
        const rx = x1 + 30, ry = hz + 104; on(slabPic(22), rx + 40, ry + 8, 16, 5); on(slabPic(22), rx + 56, ry - 2, 16, 5); stick(slabPic(22), rx + 47, ry - 5, { yb: ry + 4 }); lie(flatPic('fa'), rx + 14, ry + 14); lie(flatPic('wan3'), rx - 4, ry + 26); on(dicePic(1, 4, 14), rx - 2, ry - 2, 11, 4);
        if (x0 > 150) { const bx = W - 78, bY = hz + 128; for (let k = 0; k < 5; k++) { shade(bx + k * 16 + 4, bY, 12, 5); stick(tilePic(['bei', 'tong1', 'bei', 'fa', 'bei'][k]), bx + k * 16, bY, { yb: bY }) } for (const k of [0, 3]) stick(slabPic(12, 5), bx + 8 + k * 16, bY - 24, { yb: bY }); lie(flatPic('tong5'), bx - 20, bY + 12) }
      } else { S.fires.push([gx - 59, yb - 35, 5, 9]); if (x0 > 40) { on(dicePic(6, 3, 14), 26, hz + 76, 11, 4); lie(flatPic('bai'), 34, hz + 104); lie(flatPic('fa'), W - 22, hz + 82); lie(flatPic('wan3'), W - 38, hz + 98); on(slabPic(22), W - 26, hz + 116, 16, 5) } }
      const n = nook(L); if (T) { calm(slabPic(24), n.l - 8, n.y + 6); calm(slabPic(24), n.l + 15, n.y + 8); stick(slabPic(24), n.l + 3, n.y - 3, { yb: n.y, map: DN }); calm(flatPic('zhong'), n.l + 40, n.y + 8) } calm(dicePic(2, 6, 13), n.r + 14, n.y - 1); calm(dicePic(5, 1, 13), n.r - 4, n.y + 6);
      skyInit(); lamps(L, .55, .1, [{ x: gx, y: yb + 10, h: 14, r: 88, v: 2.7, p: 1.2 }, ...S.fires.map(([x, y, w]) => { const g = Y[cl(y + 6, 0, H - 1) * W + cl(x, 0, W - 1)]; return { x, y: g + 4, h: g - y + 6, r: w * 7.5, v: 2.6, p: 1.2 } })]);
    },
    back(t) {
      skyDraw(t); catLive(t); const A = D.raw().A, RM = ids('w0 l0 l1 l2 l3');
      S.wins.forEach(([x, y, w, h], k) => { const f = noise(t * 5 + k * 3, k) * 1.1; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (y + j >= 0) A[(y + j) * W + x + i] = i === w >> 1 ? C.w0 : tone(RM, 1.1 + f + j / h * 1.1 - abs(i - w / 2 + .5) * .22, x + i, y + j, .5) });
      S.fires.forEach(([x, y, w, h], k) => flame(x, y, w, h, t, { s: k + 3 }));
    },
    front(t, L) { motes(t, 9, W * .42, (L.backY + L.ourY) / 2, 70, 50, C.sk4) },
  },
  { // ---- 3 蜡烛底：正中一根大红蜡烛，蜡油淌成小山，全场通红；吹灭以后只剩月光 ----
    build(L) {
      const { P, T, hz, lw, x0, x1, my } = form(L), cx = L.lx[2], yb = P ? L.backY - 10 : L.backY - 4; room(L);
      if (T) windowAt(L, W - 58, 0, 52, hz - 10, 2, W - 30, hz - 29, 10); else windowAt(L, x1 - 60, -8, 78, hz + 4, 3, x1 - 12, my, 9);
      const bw = 70, bh = P ? 29 : 23;
      if (T) stick(crackerPic(Math.ceil(hz / 7)), W - 65, hz - 4, { yb: hz - 2 }); else for (const [a, b] of [[12, -3], [34, -10], [-26, -6]]) stick(crackerPic(Math.ceil(hz / 7)), x0 + a, hz + b, { yb: hz - 2 });
      catAt(x0 + lw, hz + 3, hz - 2, -1); table(L, 3);
      const l = S.lamp = { x: cx, y: yb + 2, h: bh + 16, r: T ? 330 : 380, v: 3.9, p: 1.35 };
      // 蜡山：先画后半边，立上蜡烛，前半边盖住烛脚
      const k = T ? .92 : 1.12, runs = [[3.08, 24, 78 * k, 11, 7], [.06, 24, 92 * k, 11, 7], [2.76, 28, 84 * k, 12, 9], [.38, 28, 70 * k, 14, 10], [2.36, 30, 60, 13, 10], [.76, 30, 74, 10, 8], [2.02, 30, 64, 10, 8], [1.12, 30, 50, 13, 10], [1.7, 30, 47, 13, 9], [1.42, 30, 58, 9, 8], [-2.9, 28, 70 * k, 11, 9], [-.25, 28, 66 * k, 11, 9]]; shade(cx, yb + 5, 104 * k, 17, DN, .5);
      waxHill(cx, yb, 54, 15, runs, 0); stick(bigCandlePic(bw, bh), cx, yb, { yb, ay: 9 + bh }); waxHill(cx, yb, 54, 15, runs, 1);
      S.fire = [cx, yb - bh - 3]; S.big = [P ? 27 : 21, P ? 44 : 23]; S.top = [cx, yb - bh, bw / 2 - 5, bw * .15 - 2.6];
      if (!T) {
        const mx = x0 - 52, my = hz + 68; cast(l, mx, my, 40, 40); stick(boxPic(), mx, my + 10, { yb: my }); for (const [a, b, g, q] of [[16, 28, 2, 0], [-6, 36, 14, 1], [28, 44, 4, 0]]) lie(matchPic(32, g, q), mx + a, my + b + 14, { yb: my + b });
        for (const [a, b, w, h] of [[x1 + 28, hz + 38, 16, 24], [x1 + 42, hz + 98, 18, 26], [x1 + 66, hz + 111, 20, 20]]) { cast(l, a, b, 18, 34); shade(a, b, 15, 4); stick(stubPic(w, h), a, b + 2, { yb: b }) }
        for (const [a, b, r] of [[x1 + 52, hz + 44, 4], [x1 + 34, hz + 110, 5], [x1 + 54, hz + 122, 6], [x1 + 82, hz + 120, 4], [x0 - 14, hz + 40, 4], [x1 + 14, hz + 36, 3]]) drop(a, b, r);
        on(orangePic(10), x0 - 66, hz + 164, 14, 5); on(orangePic(9), x0 - 48, hz + 171, 12, 5); if (x0 > 150) { on(orangePic(11), 46, hz + 108, 14, 5); on(orangePic(10), 66, hz + 117, 13, 5); lie(packPic(), W - 62, hz + 150); lie(coinPic(0), W - 98, hz + 146); lie(coinPic(1), W - 106, hz + 153); lie(matchPic(30, 14, 1), W - 40, hz + 176) }
      } else if (x0 > 40) { on(orangePic(9), 22, hz + 92, 12, 5); lie(matchPic(30, 2, 0), 30, hz + 122); for (const [a, b, w, h] of [[W - 32, hz + 78, 16, 22], [W - 18, hz + 90, 14, 15]]) { cast(l, a, b, 18, 34); shade(a, b, 15, 4); stick(stubPic(w, h), a, b + 2, { yb: b }) } drop(W - 38, hz + 96, 4) }
      const n = nook(L); if (T) { calm(boxPic(), n.r - 8, n.y + 6); calm(matchPic(34, 2, 1), n.l - 2, n.y + 12); calm(matchPic(30, 13, 1), n.l + 6, n.y + 8) } for (const [a, b, r] of T ? [[n.l + 34, n.y - 6, 3], [n.l + 44, n.y + 3, 2], [n.r - 54, n.y - 2, 3]] : [[n.l - 20, n.y - 14, 4], [n.l + 30, n.y - 10, 3], [n.r + 6, n.y - 8, 4]]) drop(a, b, r);
      S.moon = beam(T ? x0 + lw * 2.75 : x1 - 92, yb + 14, T ? 62 : 84, T ? x0 + 34 : x0 + 46, L.ourY + 12, T ? 92 : 118, T ? 2 : 3);
      skyInit(); lamps(L, 1.6, .9, [l], [.85, .66, .48, .3, .15]);
    },
    back(t, L, st) {
      const b = st.blown || 0, A = D.raw().A; skyDraw(t);
      if (b > .4) { const u = (b - .4) / .5; for (let k = 0; k < S.moon.length; k++) { const o = S.moon[k], x = o % W, y = o / W | 0; if (u > bay(x, y)) A[o] = UP2[A[o]] } } catLive(t);
      const [x, y] = S.fire, [tx, ty, rx, ry] = S.top;
      if (b < .5) { const g = 1 - b * 1.7; for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(rx); i <= rx; i++) { const q = hyp(i / rx, j / ry); if (q < .9 * g + .08 && ty + j >= 0) A[(ty + j) * W + tx + i] = q < .4 * g ? C.l3 : q < .68 * g ? C.l2 : C.l1 } flame(x, y, S.big[0] * (1 - b * .9), S.big[1] * (1 - b * 1.1), t * (1 + b * 1.5), { s: 5, lean: b * 2.4 }) }
      else { const u = (b - .5) * 2; D.rect(x, y - 2, 2, 4, C.blk); if (u < 1 || t % 1.7 < 1.2) D.rect(x, y - 3, 2, 1, u < .7 ? C.l1 : C.l0, 1); wisp(x + 1, y - 4, L.tall ? 60 : 44, t, 7, { w: 2.6, a: 1.3, dr: .25 }); wisp(x, y - 5, (L.tall ? 46 : 34) * u, t + 1.7, 9, { w: 1.6, dr: .1 }) }
    },
    front(t, L, st) { const b = st.blown || 0; if (b < .5) for (let k = 0; k < 14; k++) { const u = (t * (.25 + hash(k) * .2) + hash(k * 3)) % 1, x = S.fire[0] + (hash(k * 5) - .5) * 30 + sin(t * 1.7 + k) * 8 * u + (hash(k * 9) - .5) * 110 * u, y = S.fire[1] - 14 - u * 40 + hash(k * 7) * 26; if (sin(t * 7 + k * 3) > -.4) D.px(x, y, u < .5 ? C.l2 : C.l1, 1) } },
  },
];

// ================= 接口 =================
function build(i, L) {
  W = L.W; H = L.H; const n = W * H; B = new Uint8Array(n).fill(C.ink); Y = new Int16Array(n); N = new Int8Array(n); Q = new Uint8Array(n);
  for (const k in S) delete S[k]; S.i = i; SC[i].build(L); return B;
}
// 把烘好的光并进去，取亮的那个；几张图换着用，光圈的边就会抖
function pour(q) { const l = D.raw().L, a = new Uint32Array(l.buffer), b = new Uint32Array(q.buffer); for (let k = 0; k < a.length; k++) { if (a[k] === 0) a[k] = b[k]; else if (b[k]) for (let j = k * 4; j < k * 4 + 4; j++) if (q[j] > l[j]) l[j] = q[j] } }
// 每场的主色：set 换掉某几个颜色 [暗处,烛光里]，night、warm 再整张染一点；火苗、字、天都不染
const KEEP = 'l0 l1 l2 l3 rn yel wht red dred grn dgrn ice gry dgry dk dk2 ln org blk sk0 sk1 sk2 sk3 sk4 mn0 mn1 moon or0 or1 or2 or3'.split(' ');
const cloth = (n, w) => Object.fromEntries('f0 f1 fa f2 fb f3 f4 ck ck2'.split(' ').map((k, i) => [k, ['#' + n.split(' ')[i], '#' + w.split(' ')[i]]]));
const LOOK = [
  { night: [1, 1, 1], warm: [1.04, 1, .92], set: cloth('0b1e23 102e2f 133636 163f3a 1a4941 1f5347 2e6c57 3a6a63 5f9084', '17361c 26522a 30642c 3a7230 488234 5c963a 92bc4e 8cb062 ccd898') },
  { night: [1.06, 1, .93], warm: [1.06, .97, .84], set: cloth('151f1f 1e2e29 253730 2b4036 334d3e 3e5c48 587a5a 52705c 7e9678', '2a2e10 414616 525720 626824 767a2a 908f32 bcae4c b0a45a e2d292') },
  { night: [.94, 1.05, 1.16], warm: [1, 1, .98], set: cloth('091a2c 0d2a40 103449 143e55 1a4a62 225a72 3a7c90 34708a 62a0b0', '18302e 20443e 285248 305f52 3b6f5a 508668 84b080 7ca47c bcd2a4') },
  { night: [1.12, .84, .92], warm: [1.06, .88, .82], set: { ...cloth('1c0c1e 2a1226 32162a 3c1a30 482038 582a42 784058 6c4258 9a7080', '3c1410 5a1f15 6a261a 7a2d1d 8c3822 a84a2a d8743e b4643e ecae72'), wl0: ['#0e0614', '#260a0e'], wl1: ['#160a1c', '#481410'], wl2: ['#221026', '#742216'], wl3: ['#321834', '#a8381e'], wl4: ['#4c2848', '#e06a34'] } },
  { night: [.86, 1, 1.22], warm: [1, .9, .8], set: { ...cloth('060b1a 0a1430 0d1a3b 112148 172b58 20396e 385a90 2c4a78 5274a4', '2a1614 44221a 54291e 643224 763e2a 8e5032 ba7c48 a06a48 d2a270'), wl0: ['#03050e', '#180c10'], wl1: ['#060a1c', '#2c1814'], wl2: ['#0a122c', '#48281c'], wl3: ['#121e42', '#704028'], wl4: ['#22366a', '#a86a3c'], xr0: ['#120a1e', '#430c16'], xr1: ['#20102e', '#7c161e'], xr2: ['#341a40', '#b52626'], xr3: ['#4c2a54', '#e44a2c'], xr4: ['#704a74', '#ff8a48'], xr5: ['#a08aaa', '#ffcf7a'], or0: ['#1c1230', '#6a2a18'], or1: ['#54303e', '#b45a20'], or2: ['#8a5a40', '#dc862c'], or3: ['#b8946c', '#f0b860'] } },
];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = c => '#' + c.map(v => cl(R(v), 0, 255).toString(16).padStart(2, '0')).join('');
function palette(i, st) {
  const a = LOOK[i], u = i === 3 && st ? ease((st.blown || 0) * 1.15) : 0; if (!u) return D.palette({ ...a, keep: KEEP });
  const b = LOOK[4], m = (p, q) => p.map((v, j) => lerp(v, q[j], u)), set = {}; for (const k in b.set) set[k] = [0, 1].map(j => hex(m(rgb((a.set[k] || root.ART.PAL[k])[j]), rgb(b.set[k][j]))));
  D.palette({ night: m(a.night, b.night), warm: m(a.warm, b.warm), set, keep: KEEP });
}
const mine = i => i === S.i && D.raw().A.length === W * H; // 只画眼下搭好的那一场；换了屏幕还没重搭就先不画
function light(i, t, L, st) {
  if (!mine(i)) return; const r = hash(Math.floor(t * 10) + i * 999), b = i === 3 && st ? st.blown || 0 : 0; if (b >= .5) return;
  pour(S.bake[b > .02 ? Math.min(S.bake.length - 1, 3 + Math.floor(b * 2 * (S.bake.length - 3) + r - .5)) : r < .66 ? 0 : r < .84 ? 1 : 2]);
}
const run = k => (i, t, L, st) => { if (mine(i)) SC[i][k](t, L, st || {}) };
root.Scene = { N: 4, palette, build, back: run('back'), front: run('front'), light };
})(window);
