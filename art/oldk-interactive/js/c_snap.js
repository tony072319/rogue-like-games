'use strict';
// 一合夹扁：手里的牌立成一排当夹子，老K 夹在中间当饵。怪往缝里钻，越塞越满；手指一抹，啪！全夹成纸片。
// 代价看得见：黑桃10 被啃出豁口，合上那一下从豁口漏掉 6 只；它带着豁口出去砍，回来拿手指抹一下才平。
(function (root) {
const { VH, TAU, H, R, cl, mix, seg, E, pop, kick, tex, card, guy, at, flush, mob, bits, coins, wave, road, slow, swarm, felt, tag, finger, clock, shake, flash, GOO, GY } = root.Kit, D = root.Draw, C = D.C, F = root.Foe, B = root.Big, TL = root.Tile, A = root.Army, W = root.Word;
const PI = Math.PI, Q = [7, 8, 9, 10, 11].map(r => ({ r, s: 0 })), KING = { r: 13, s: 1 };
// 每件事在第几秒（画面里的时间，不算停顿）
const T = { dip: 1.34, pull: 1.48, out: 1.64, drop: 2.2, land: 2.48, ask: 2.82, flood: 4.58, wind: 5.22, swipe: 5.39, snap: 5.45, lit: 7.03, word: 7.42, open: 7.88, go: 8.54, cut: 9.04, back: 9.74, mend: 10.42, king: 10.9, plug: 11.26, end: 11.82 };
const clk = clock([[T.out, .06], [T.cut + .6, .08]], T.end, [[T.snap + .026, T.snap + .05, .1], [T.open + .26, T.open + .52, .45], [T.go + .12, T.go + .4, .6], [T.mend - .04, T.mend + .3, .42]]);
const rtOf = x => { let a = 0, b = clk.len; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (clk(m) < x) a = m; else b = m } return b }; // 画面时间 → 真时间：停顿里还得抖、字还得砸
const BITE = [2.4, T.ask + .72, T.flood + .42]; // 黑桃10 挨的三口：豁口、裂一道、左下角整个没了
const RS = rtOf(T.snap), RO = rtOf(T.open), RG = rtOf(T.go), RA = rtOf(T.ask), RF = rtOf(T.flood), RP = rtOf(T.pull), RL = RS + .9; // 牌子都按真时间算，亮够了才收
const HITS = [[rtOf(T.out - .06), 4], [rtOf(T.land), 3], [rtOf(BITE[1]), 2.5], [rtOf(BITE[2]), 3], [RS, 11], [rtOf(T.word + .07), 6], [RO, 7], ...[0, 1, 2, 3].map(i => [rtOf(T.cut + i * .135 + .02), i === 3 ? 1.2 : 2.5]), [rtOf(T.cut + .55), 9], [rtOf(T.plug), 3]];

// ---- 牌站哪：开头老K 在中间（A），抽走以后（B），合死（C），亮牌的扇形 ----
const YAW = .98, Y0 = 350, XA = [28, 64, 136, 172, 208], XB = [63, 99, 135, 171, 205], XC = [78, 89, 100, 111, 126], KG = [27, 372], KH = [24, 384];
const fan = (i, w = 0) => { const a = (i - 2) * .15 + w; return [130 + Math.sin(a) * 160, 510 - Math.cos(a) * 160, a] };

// ---- 怪 ----
// 缝：a0 7|8  a1 8|K  a2 K|9  a3 9|10  a4 10|J；抽走老K 以后 a1、a2 并成一条，叫 b1
const G1 = [1, 2, 0, 2, 1, 3, 1, 2, 4, 1, 2, 3, 2, 1, 0, 4, 2, 1, 3, 2, 1, 4, 0], TOB = [0, 1, 1, 2, 3], KIND = i => { const h = H(i * 7 + 5); return h < .4 ? 'worm' : h < .7 ? 'fire' : 'ink' };
const N1 = 23, N2 = 58, N3 = 62, N = 128, M = [], AX = [46, 82, 118, 154, 190], BX = [82, 118, 154, 190], LEAK = 6;
// 后来的 35 只，一个劲往缝里挤：蹦到牌头上（TD），有的站不住，顺着牌头那道斜边打滑（c＝哪张牌），摞在缝口（A）等着；轮到了就硬挤（S），掉到底算一只（L）
// 犹豫那会儿一只一只挤进去 8 只；一不拦了，摞着的 15 只塌下去，后头 12 只直接往里灌
const QUE = [[], [], [], []], JOB = [];
{ const ENT = [3, 2, 0, 3, 2, 0, 3, 2], ARR = [[-.3, .02, .36, .7, 1.04, 1.36], [-.6], [-.86, -.58, -.28, .06, .42, .78, 1.1, 1.44], [-.74, -.46, -.16, .2, .56, .92, 1.24, 1.54]], late = [];
  ARR.forEach((l, g) => { const own = ENT.map((e, j) => e === g ? T.ask + .3 + j * .185 : 0).filter(Boolean); l.forEach((a, k) => { const c = g === 0 ? 1 : g > 1 && k & 1 ? g + 1 : 0, A = T.ask + a, TD = c ? A - .5 - H(g * 9 + k) * .2 : A, o = { gb: g, c, A, TD, J: TD - .32, S: own[k] }; if (o.S) o.L = o.S + .16; else late.push([k - own.length, g, o]); QUE[g].push(o); JOB.push(o) }) });
  late.sort((a, b) => a[0] - b[0] || a[1] - b[1]).forEach((e, r) => { e[2].S = T.flood + .02 + r * .019; e[2].L = e[2].S + .13 });
  [0, 2, 3, 0, 2, 3, 0, 2, 3, 0, 0, 0].forEach((g, r) => { const J = T.flood - .02 + r * .023; JOB.push({ gb: g, c: 0, J, L: J + .3 }) }); JOB.sort((a, b) => a.J - b.J) }
{ const la = [0, 0, 0, 0, 0], two = [[], []];
  for (let i = 0; i < N; i++) { const m = i >= N1 && i < N2 ? JOB[i - N1] : { gb: -1, J: 1e9, D: 0 }; m.i = i; m.k = KIND(i); m.ph = H(i * 3 + 1);
    if (i < N1) { m.J = -.56 + i / 22 * 1.52 + (H(i * 5) - .5) * .03; m.D = .42; m.ga = G1[i]; m.gb = TOB[m.ga]; m.ka = la[m.ga]++; if (m.ga === 1 || m.ga === 2) two[m.ga - 1].push(m); else m.kb = m.ka }
    else if (i < N2) m.D = m.L - m.J; else if (i < N3) { m.J = .4 + (i - N2) * .2; m.D = .4; m.k = ['worm', 'fire', 'worm', 'ink'][i - N2] }
    m.L = m.J + m.D; M.push(m) }
  for (let j = 0; j < 7; j++) { two[j & 1][j].kb = j * 2; two[1 - (j & 1)][j].kb = j * 2 + 1 } const lb = [la[0], 14, la[3], la[4]]; for (const m of M.slice(N1, N2).sort((a, b) => a.L - b.L)) m.kb = lb[m.gb]++;
  for (const m of M) { const i = m.i, h = H(i * 17 + 3), g = H(i * 23 + 9); if (m.J < 0) { m.x = AX[m.ga] + (h - .5) * 60; m.y = 176 + g * 20 } else { m.x = 16 + ((i * 61) % 208); m.y = i < N1 ? 186 - (i - 7) * 5.5 + g * 10 : i < N2 ? 104 - (i - N1) * 3.4 + g * 16 : i < N3 ? 170 - (i - N2) * 14 : 24 - (i - N3) * 2.6 + g * 22 } } }
// 上半屏那一群：先挤着往下走，轮到谁谁就起跳；后头的跟着往前补
const DUR = T.snap + .3, SW = swarm({ n: N, dur: DUR, gap: 14.4, spawn: i => M[i], goal: (t, i, m) => i < N1 ? [AX[m.ga] + (m.ph - .5) * 30, 194] : i < N2 ? [BX[m.gb] + (m.ph - .5) * 66, 140 + H(i * 9) * 46] : i < N3 ? [90 + (i - N2) * 10, 194] : [14 + H(i * 29) * 212, t < T.ask - .3 ? 22 + H(i * 31) * 92 : t < T.flood ? 30 + H(i * 31) * 138 : 44 + H(i * 31) * 150], speed: (t, i) => t < .3 ? 96 : i < N1 ? 90 : i < N2 ? 62 : t < T.ask - .3 ? 46 : t < T.flood ? 58 : 104, kill: (t, i, x, y, m) => t >= m.J });
const comeIn = (m, tw) => { const s = tw - Math.min(0, m.J); return m.y + 96 * s - (s < 0 ? 34 : 70) * s * s }; // 下一拨：收尾时从上头冲进来，正好接上 0 秒
const LAND = [[], [], [], [], [], [], [], [], []], GAPL = [[], [], [], []]; for (const m of M) if (m.gb >= 0) { LAND[m.i < N1 ? m.ga : 5 + m.gb].push(m.L); GAPL[m.gb].push(m) } // 前五格 a 缝，后四格 b 缝
const slip = j => T.snap + .05 + j * .06, count = t => { let n = 0; for (let i = 0; i < N2; i++) if (M[i].L <= t) n++; return t > T.snap ? n - LEAK : n }; // 一合上就只算真夹住的，跑掉的不算
const thump = (g, t) => { let v = 0; for (const l of LAND[g]) { const u = t - l; if (u > 0 && u < .5) v += Math.exp(-9 * u) * Math.cos(26 * u) } return Math.min(2.6, v) };
const SIDE = [[-1, 0, 5], [0, 1, 6], [2, 3, 7], [3, 4, 8], [4, -1, -1]]; // 每张牌：左边的 a 缝、右边的 a 缝、右边的 b 缝
const nib = t => { const q = t * 6.5; return H(Math.floor(q) * 13 + 21) < .2 + .4 * seg(t, T.ask, T.flood + .3) && (q % 1 + 1) % 1 < .4 }; // 黑桃10 这会儿正被咬一口

// 想合又忍住：手指往左带两回，都松开了
const tug = (t, a) => Math.max(0, Math.sin(seg(t, a, a + .34) * PI)), tease = t => t < T.ask || t > T.flood ? 0 : tug(t, T.ask + .42) + .85 * tug(t, T.ask + 1.12);
// 缝里撑得多厉害：第 g 条缝在牌的第 r 行（0 牌头）往两边顶几个像素。塞得越满越鼓；每挤进去一只，就有一个包从牌头滚到底
const PUSH = [0, 1, 2, 3].map(() => new Float32Array(80)), OFF = [0, 1, 2, 3, 4].map(() => new Float32Array(80));
function swell(t, open) {
  for (let g = 0; g < 4; g++) { let n = 0; const go = []; for (const m of GAPL[g]) { const s = m.S || m.L - .1, u = t - s; if (t > m.L) n += E.out(Math.min(1, (t - m.L) / .15)); if (u > 0 && u < .52) go.push([u, 1 - (((m.i < N1 ? m.ka : m.kb) >> 1) * 12.4 + 12) / 86]) } const fat = Math.min(1, n / 14), hot = seg(t, T.ask - .3, T.ask + .3), P = PUSH[g];
    for (let r = 0; r < 80; r++) { const v = r / 79; let f = fat * 6.5 * Math.sin(PI * (.12 + .86 * v)) + hot * (.5 + fat) * Math.sin(t * 21 + g * 2.1 + v * 5) * .8; for (const [u, e] of go) { const c = mix(.03, e, E.io(seg(u, .06, .24))); f += 5.4 * Math.exp(-(((v - c) / .15) ** 2)) * seg(u, 0, .06) * (1 - seg(u, .24, .52)) } P[r] = (f > 9 ? 9 + (f - 9) * .15 : f) * open } }
  for (let i = 0; i < 5; i++) for (let r = 0; r < 80; r++) OFF[i][r] = (i > 0 ? PUSH[i - 1][r] : 0) - (i < 4 ? PUSH[i][r] : 0);
}
// 当夹子的时候，第 i 张牌站在哪
function trapX(i, t) {
  let x = mix(XA[i], XB[i], i < 2 ? E.back(seg(t, T.out, T.out + .28)) : E.io(seg(t, T.out, T.out + .22)));
  const s = SIDE[i], a = 1.5; if (s[0] >= 0) x += thump(s[0], t) * a; if (s[1] >= 0) x -= thump(s[1], t) * a; if (s[2] >= 0) x -= thump(s[2], t) * a; if (i > 0) x += thump(4 + i, t) * a;
  x -= tease(t) * i * 3.4; x += E.out(seg(t, T.wind, T.swipe - .05)) * (i * 2.4 - 3); return x + (t > T.flood && t < T.swipe ? Math.sin(t * 61 + i * 2) * seg(t, T.flood, T.wind) * 1.2 : 0);
}
// 塞在缝里第 k 个：两列错开往上摞
const slot = k => [k & 1 ? 6 : -7, k & 1 ? -3 : 4, (k >> 1) * 12.4 + (k & 1) * 6], SM = .88;
function stuffed(m, t, X) {
  const mg = E.out(seg(t, T.out, T.out + .3)), first = m.i < N1, a = first ? slot(m.ka) : slot(m.kb), b = slot(m.kb), g = m.gb; let cx, w;
  if (first && (m.ga === 1 || m.ga === 2)) { cx = m.ga === 1 ? X[1] + 18 : X[2] - 18; w = t > T.out + .28 ? X[2] - X[1] : 36 } else { cx = (X[g] + X[g + 1]) / 2; w = X[g + 1] - X[g] }
  const s = a.map((v, j) => mix(v, b[j], mg)), r = cl(R(74 - s[2]), 0, 79); if (mg >= 1 || first && m.ga !== 1 && m.ga !== 2) { cx += (OFF[g][r] + OFF[g + 1][r]) / 2; w += (OFF[g + 1][r] - OFF[g][r]) * .8 }
  const q = cl(w / 36, .12, 1.35); let press = 0; for (const l of LAND[first && t < T.out ? m.ga : 5 + g]) if (l > m.L + .01) { const u = t - l; if (u > 0 && u < .4) press += Math.exp(-11 * u) } press = Math.min(1, press);
  return { x: cx + s[0] * q, y: Y0 + s[1], h: s[2] * (1 - press * .1) * (1 + Math.max(0, 1 - q) * .25), sx: q < 1 ? mix(.2, 1, q) : 1, sy: (1 - press * .26) * (1 + Math.max(0, 1 - q) * .5), order: s[2] * 10 + (s[0] < 0 ? 4 : 0) };
}
// 画一只：还在半空就画跳，落进去就画挤
function drawStuffed(m, t, X, from) {
  const e = stuffed(m, Math.max(t, m.L), X), wr = t * 9 + m.ph * 9;
  if (t >= m.L) { const u = t - m.L, sq = u < .3 ? Math.exp(-13 * u) * Math.cos(30 * u) : 0, calm = t > T.wind + .03 || tease(t) > .35; F.draw(m.k, e.x + Math.sin(wr) * .9, e.y - e.h, { t: t * 1.5, ph: m.ph, mad: !calm, flip: m.ph > .5, sc: SM, noshadow: 1, still: 1, rot: Math.sin(wr * .8) * .1, sx: e.sx * (1 + sq * .35), sy: e.sy * (1 - sq * .4) }); return }
  leap(m, t, seg(t, m.J, m.L), from, [e.x, e.y - e.h], SM);
}
const leap = (m, t, u, a, b, sc) => { const v = Math.abs(Math.cos(u * PI)); F.draw(m.k, mix(a[0], b[0], u), mix(a[1], b[1], u) - Math.sin(u * PI) * (46 + m.ph * 26), { t, ph: m.ph, mad: 1, flip: b[0] < a[0], sc: mix(1, sc, u), noshadow: 1, still: 1, rot: (m.ph - .5) * 5 * Math.sin(u * PI), sx: 1 - v * .14, sy: 1 + v * .22 }) };
// 牌头那道斜边：w 从 0（右上角）滑到 1（左下角）；缝口；缝口上摞着的第 p 个蹲在哪
const edge = (c, w, X) => [X[c] + 15 - 30 * w + OFF[c][2], 257 + 27 * w], mouth = (g, X) => [(X[g] + X[g + 1]) / 2 + 1 + (OFF[g][4] + OFF[g + 1][4]) / 2, 281], HEAP = [[0, 0], [-9, -8], [9, -11], [0, -19], [-15, -18], [14, -23], [-4, -30], [6, -34]];
const heapAt = p => { p = Math.min(p, HEAP.length - 1.001); const i = p | 0, u = p - i, a = HEAP[i], b = HEAP[i + 1]; return [mix(a[0], b[0], u), mix(a[1], b[1], u)] }, rank = (m, t) => { let p = 0; for (const o of QUE[m.gb]) { if (o === m) break; p += 1 - E.io(seg(t, o.S, o.S + .12)) } return p };
// 缝口上那一只：蹦上来 → 打滑 → 摞着蹬腿 → 挤进去
function eager(m, t, X, from) {
  if (t >= m.L || m.S == null) return drawStuffed(m, t, X, from); const q = mouth(m.gb, X), hp = t => { const a = heapAt(rank(m, t)); return [q[0] + a[0], q[1] + a[1] - tease(t) * 7] }; let p, rot = 0, sx = 1, sy = 1, run = 2.2;
  if (t < m.TD) return leap(m, t, seg(t, m.J, m.TD), from, m.c ? edge(m.c, .06, X) : hp(t), SM);
  const hot = .5 + .5 * seg(t, T.ask - .2, T.ask + .4), land = t - m.TD, sq = land < .25 ? Math.exp(-14 * land) * Math.cos(28 * land) : 0;
  if (t < m.A) { const s = m.A - m.TD - .3, g = seg(land, s, s + .3), f = (land * 4.4) % 1, w = land < s ? .06 + .24 * (f < .3 ? f / .3 : 1 - (f - .3) / .7) * Math.min(1, land * 8) : mix(.1, 1, g * g); p = edge(m.c, w, X); if (g > .7) { const h = hp(t), k = (g - .7) / .3; p = [mix(p[0], h[0], k), mix(p[1], h[1], k)] } rot = -.42 + Math.sin(t * 31) * .13; run = 4;
    if (land > .04) for (let i = 0; i < 3; i++) { const z = (t * 7 + i / 3) % 1; D.px(p[0] + 7 + z * 9, p[1] - 1 - z * (4 + i * 2), z < .5 ? C.wht : C.p1, 1) } }
  else if (t < m.S) { p = hp(t); const k = t * 15 + m.ph * 40; p = [p[0] + Math.sin(k) * 1.7 * hot, p[1] - Math.abs(Math.sin(k * .7)) * 2.6 * hot]; rot = Math.sin(k * .83 + 1) * .24 * hot; sx = 1 + Math.sin(k * 1.4) * .09 * hot; sy = 2 - sx }
  else { const u = (t - m.S) / (m.L - m.S), e = stuffed(m, m.L, X), k = Math.min(1, u / .58), z = seg(u, .58, 1); p = [mix(q[0] + Math.sin(t * 70) * 1.4 * (1 - z), e.x, z), mix(q[1] + 13 * k, e.y - e.h, z * z)]; sx = mix(mix(1, .52, E.out(k)), e.sx, z); sy = mix(mix(1, 1.42, E.out(k)), e.sy, z) }
  F.draw(m.k, p[0], p[1], { t: t * run, ph: m.ph, mad: 1, flip: m.ph > .5, sc: SM, noshadow: 1, still: 1, rot, sx: sx * (1 + sq * .3), sy: sy * (1 - sq * .35) });
}

// ---- 牌面：站在缝里的牌，人像那半边背着光，只有点数花色那一条是亮的；黑桃10 会一口口啃坏 ----
const DARK = D.swap({ b1: 'nv1', b0: 'ink', c1: 'xr0', c0: 'ink', m3: 'm0', m2: 'm0', m1: 'nv1', m0: 'ink', s1: 'x0', s0: 'ink', s2: 'x0', c2: 'xr0' }), RED = D.swap({ p2: 'wm3', wht: 'wm3', p1: 'wm2', p0: 'wm1', b1: 'c1', b0: 'c0', m1: 'c0', m0: 'c0' });
const SHORT = 8, zig = s => Math.abs(((s / 8) % 1 + 1) % 1 - .5) * 5.4, off = (X, Y, x0, y0, x1, y1) => { const l = Math.hypot(x1 - x0, y1 - y0); return ((X - x0) * (y1 - y0) - (Y - y0) * (x1 - x0)) / l - zig(((X - x0) * (x1 - x0) + (Y - y0) * (y1 - y0)) / l) }; // 离那道锯齿口子多远，负的就是没了
// 58×80 的牌上 (X,Y) 这一点离豁口多远：lv 1 边上几口，2 左下角缺一小块，3 左下角整个没了、脚底也短了一截
const hole = (X, Y, lv) => { let e = 9; for (const [a, b, c, l] of [[-2, 57, 8.5, 1], [-1, 66, 5, 1], [33, -2, 7, 1], [41, -1, 6, 2], [59, 34, 7, 2]]) if (lv >= l && Math.abs(X - a) < 14 && Math.abs(Y - b) < 14) e = Math.min(e, Math.hypot(X - a, Y - b) - c - Math.sin(Math.atan2(Y - b, X - a) * 5) * .9); if (lv === 2) e = Math.min(e, off(X, Y, -1, 57, 15, 81)); if (lv === 3) e = Math.min(e, off(X, Y, -1, 48, 27, 81), 80 - SHORT + 2 - Y - zig(X + 3)); return e };
function chew(src, name, fn) { if (D.has(name)) return name; const m = D.mas(src), q = m.s, d = m.d.slice(), w = m.w * q, h = m.h * q; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x; if (d[k]) d[k] = fn(x / q, y / q, d[k]) } D.MAS[name] = { w: m.w, h: m.h, s: q, d }; return name }
const rim = (e, c, z = 1) => e < 0 ? 0 : e < 1.1 * z ? C.ink : e < 2.3 * z ? C.p0 : c;
function torn(lv) {
  const f = 'sn' + lv, CR = lv < 2 ? [] : [[25, 3], [22, 12], [25, 20], [21, 27], [23, 36], [18.5, 45], [14, 50], [9, 55]].slice(0, lv > 2 ? 8 : 5);
  chew(B.face(10, 0, 1), 'fc10_0B' + f, (X, Y, c) => { const e = hole(X, Y, lv); if (e < 2.3) return rim(e, c); let g = 9; if (X < 29) for (let i = 1; i < CR.length; i++) { const [a, b] = CR[i - 1], [p, o] = CR[i]; if (Y < b - 3 || Y > o + 3) continue; const u = cl(((X - a) * (p - a) + (Y - b) * (o - b)) / ((p - a) ** 2 + (o - b) ** 2)); g = Math.min(g, Math.hypot(X - a - (p - a) * u, Y - b - (o - b) * u)) } return g < .9 ? C.ink : g < 1.8 ? C.p0 : c }); return f;
}
const lvOf = t => t > BITE[0] && t < T.back + 3 ? t > BITE[2] ? 3 : t > BITE[1] ? 2 : 1 : 0;
// 画手里的一张大牌；黑桃10 坏了以后正反面都缺那一块，还矮一截
function big(i, x, y, t, o = {}) {
  const lv = i === 3 ? lvOf(t) : 0; if (!lv) return card(Q[i], x, y, { big: 1, ...o }); const s = lv > 2 ? SHORT : 0, r = o.roll || 0, z = o.sc || 1; if (!D.has('bkB')) B.draw({ r: 2, s: 0, back: 1 }, -200, -200, { big: 1, noshadow: 1 });
  chew('bkB', 'snbk' + lv, (X, Y, c) => rim(hole(58 - X, Y, lv), c)); const keep = D.MAS.bkB; D.MAS.bkB = D.MAS['snbk' + lv]; card(Q[i], x - Math.sin(r) * s * z, y + Math.cos(r) * s * z, { big: 1, ...o, face: torn(lv) }); D.MAS.bkB = keep;
}
// 带伤的黑桃10 兵：背上那张牌也缺左下角
const POSE = { hit: { arm: -.9, raise: 3 }, cut: { arm: 1.5, raise: -2 }, cheer: { arm: -.25, raise: 9 } }, HURT = { r: 'sn', s: 0 };
function hurtMan(p) { const n = 'mnsn_0' + p; if (D.has(n)) return n; const id = A.card(10, 0), keep = D.MAS[id]; chew(id, 'snab', (X, Y, c) => rim(off(X * 3.05, Y * 3.08, -2, 42, 30, 81) / 3, c, .8)); D.MAS[id] = D.MAS.snab; D.snap(n + 'a', 72, 64, () => { D.line(32, 44, 32, 55, 2, C.ink); A.draw(Q[3], 36, 58, { t: 0, ph: 0, noshadow: 1, ...POSE[p] }) }); D.MAS[id] = keep; D.MAS[n] = { w: 72, h: 64, s: 4, d: TL.x2(TL.x2(D.MAS[n + 'a'].d, 72, 64), 144, 128) }; return n }
// 会鼓的牌：跟零件里的 card 一样立着，只是每一行往旁边挪 OFF[i][行] 个像素
function bent(i, x, y, yaw, o) {
  const n = B.face(Q[i].r, 0, 1, o.face), m = D.mas(n), q = m.s, w = 58 * q, { A: PA, T: PT } = D.raw(), U0 = Math.cos(yaw), U1 = -Math.sin(yaw) * GY, X = x - 29 * U0, Y = y - 80 - 29 * U1, f = OFF[i], map = o.map; for (let j = -3; j <= 3; j++) { const k = R(29 * Math.sqrt(1 - j * j / 12)); D.dith(x - k, y + 1 + j, k * 2, 1, C.tb0, .8) }
  for (let l = 3; l >= 0; l--) { const lx = X - Math.sin(yaw) * l, ly = Y - U0 * GY * l, mono = l === 3 ? C.ink : l ? o.mono || C.p0 : o.mono || 0; for (let px = Math.max(0, Math.floor(lx - 14)), x1 = Math.min(D.W, Math.ceil(lx + 58 * U0 + 14)); px < x1; px++) { const a = (px + .5 - lx) / U0; for (let py = Math.max(0, Math.floor(ly + a * U1 - 14)), y1 = Math.min(D.H, Math.ceil(ly + a * U1 + 94)); py < y1; py++) { let v = py + .5 - ly - a * U1, u = a - f[v < 0 ? 0 : v > 79 ? 79 : v | 0] / U0; v = py + .5 - ly - u * U1; u = a - f[v < 0 ? 0 : v > 79 ? 79 : v | 0] / U0; v = py + .5 - ly - u * U1; if (u < 0 || v < 0 || u >= 58 || v >= 80) continue; const e = m.d[(v * q | 0) * w + (u * q | 0)]; if (!e) continue; const k = py * D.W + px; PA[k] = mono || (map ? map[e] : e); PT[k] = 0 } } }
}

// ---- 压扁的怪：剪纸一样的小薄片，一圈白边，眼睛打叉；翻过去是后背，没有脸，颜色暗一点；落了地就发黑 ----
const XX = { fire: { box: [[3, 11, 5, 5], [9, 11, 5, 5]], bg: 'fa3', x: [[4, 12], [10, 12]] }, ink: { box: [], x: [[7, 6], [17, 6]], white: 1 }, worm: { box: [[15, 5, 5, 5], [20, 5, 5, 5]], bg: 'wm2', x: [[16, 6], [21, 6]] } };
const TILT = D.swap({ wht: 'p1', ik4: 'ik3', ik3: 'ik2', ik2: 'ik1', wm3: 'wm2', wm2: 'wm1', fa4: 'fa3', fa3: 'fa2', fa2: 'fa1', p0: 'pe' }), ASH = D.swap({ wht: 'xr0', p0: 'xr0', ink: 'ink', ik4: 'ik1', ik3: 'ik1', ik2: 'ik0', ik1: 'ik0', wm3: 'wm0', wm2: 'wm0', wm1: 'xr0', wm0: 'xr0', fa4: 'xr1', fa3: 'xr1', fa2: 'xr0', fa1: 'xr0', fa0: 'xr0' });
function flat(k, v, bk) {
  const n = 'sn_' + k + v + (bk ? 'b' : ''); if (D.has(n)) return n; const s = D.mas(F.MK[k](v * 2, 0)), q = s.s, P = 3, w = s.w + P * 2, h = s.h + P * 2, a = new Uint8Array(w * h), p = (x, y, c) => { a[(y + P) * w + x + P] = c }, e = XX[k];
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) p(x, y, s.d[(y * q + 2) * s.w * q + x * q + 2]);
  for (const [x, y, c, d] of e.box) for (let j = 0; j < d; j++) for (let i = 0; i < c; i++) p(x + i, y + j, C[e.bg]);
  for (const [x, y] of e.x) { if (e.white) for (let j = -1; j < 4; j++) for (let i = -1; i < 4; i++) if (Math.abs(i - 1) + Math.abs(j - 1) < 4) p(x + i, y + j, bk ? j < 1 ? C.ik3 : C.ik2 : C.wht); if (!bk) for (const [i, j] of [[0, 0], [1, 1], [2, 2], [2, 0], [0, 2]]) p(x + i, y + j, C.ink) }
  const b = TL.x2(TL.x2(a, w, h), w * 2, h * 2), W = w * 4, HH = h * 4, o = new Uint8Array(W * HH), rim = (r, c) => { for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!b[i] || (x && y && x < W - 1 && y < HH - 1 && b[i - 1] && b[i + 1] && b[i - W] && b[i + W])) continue; for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) if (u * u + v * v <= r * r) { const X = x + u, Y = y + v; if (X >= 0 && Y >= 0 && X < W && Y < HH) o[Y * W + X] = c } } };
  rim(10, C.p0); rim(7, C.wht); for (let i = 0; i < b.length; i++) if (b[i]) o[i] = b[i]; D.MAS[n] = { w, h, s: 4, d: o }; return n;
}
// 一片纸：从牌缝里喷上天，翻着跟头掉下来，全落在下半屏；一落地就发黑、缩小，一秒之内化掉
const NP = 104, PAP = []; for (let i = 0; i < NP; i++) { const c = i % 8, r = i / 8 | 0; PAP.push({ i, k: M[i % N2].k, v: i % 3, g: i % 4, px: 14 + c * 30.3 + (H(i * 5) - .5) * 26, yg: 238 + ((r * 5) % 13) * 13.4 + (H(i * 9) - .5) * 12, up: 66 + H(i * 33) * 150, uL: .44 + H(i * 21) * .28, sc: .8 + H(i * 13) ** 2 * .62, w: 5 + H(i * 3) * 4, a: (H(i * 7) - .5) * 1.7, ph: H(i * 11) * TAU, sw: 5 + H(i * 19) * 8, n: (.6 + H(i * 41) * 1.6) * (i & 1 ? 1 : -1), dl: H(i * 27) * .07 }) }
function scrap(p, t) {
  const u0 = t - T.open - p.dl; if (u0 < 0) return; const lie = u0 - p.uL; if (lie > .82) return; const w = Math.min(1, u0 / p.uL), dn = lie > 0, wob = Math.sin(u0 * p.w + p.ph) * (1 - w), x = mix(130 + (p.g - 1.5) * 24, p.px, 1 - (1 - w) ** 1.7) + wob * p.sw, y = mix(306, p.yg, w) - p.up * 4 * w * (1 - w) ** 1.25;
  const th = p.a + wob * .5 + (1 - w) * 3 * Math.sign(p.n), ph = dn ? 0 : (1 - w) * p.n * TAU, cs = Math.cos(ph) * mix(1, GY, w), sn = Math.sin(ph), sc = p.sc * mix(.3, 1, seg(u0, 0, .12)) * (dn ? mix(.94, .5, E.io(seg(lie, 0, .6))) : 1), U = [Math.cos(th) * sc, Math.sin(th) * sc], V = [(-Math.sin(th) * cs + Math.cos(th) * sn * .3) * sc, (Math.cos(th) * cs + Math.sin(th) * sn * .3) * sc], n = flat(p.k, p.v, cs < 0), m = D.mas(n);
  tex(n, x - (U[0] * m.w + V[0] * m.h) / 2, y - (U[1] * m.w + V[1] * m.h) / 2, U, V, { map: dn ? lie < .07 ? TILT : ASH : cs < 0 || sn > .8 ? TILT : null, melt: seg(lie, .18, .8) });
}

// ---- 浆：从牌缝里往上滋 ----
const JET = [], DROP = []; for (let i = 0; i < 24; i++) { const g = i % 4, k = H(i * 11), a = ((g + k * .7) / 3.7 - .5) * 1.7 + (H(i * 3 + 2) - .5) * .8; JET.push({ g, k, a: -PI / 2 + a, b: (a * .8 + (H(i * 9 + 4) - .5) * 1.4) * 5, r: 96 + H(i * 5 + 1) * 170, w: 2.8 + H(i * 7) * 3.4, m: .35 + H(i * 15) * .35, c: GOO[M[i * 2 % N2].k], d: .5 + H(i * 13) * .4 }) }
for (let i = 0; i < 90; i++) DROP.push({ g: i % 4, k: H(i * 17), a: -PI / 2 + (H(i * 3 + 7) - .5) * (i % 4 ? 1.7 : 3.4), r: 50 + H(i * 5 + 3) * 190, w: 1, c: GOO[M[i % N2].k], d: .4 + H(i * 19) * .5 });
const spurt = (o, v, e) => { const q = 1 - Math.exp(-13 * v), a = o.a - (o.b || 0) * (e || 0); return [mix(76, 136, (o.g + o.k * .7) / 3.7) + Math.cos(a) * o.r * q, 270 - o.g * 6 + Math.sin(a) * o.r * 1.1 * q + 270 * v * v] };
function goo(u) {
  if (u < 0 || u > 1) return; for (const o of DROP) if (u < o.d) { const a = spurt(o, u), b = spurt(o, Math.max(0, u - .025)); D.line(b[0], b[1], a[0], a[1], u < o.d * .6 ? 2 : 1, C[o.c[o.k * 3 | 0]], 1) }
  const L = JET.filter(o => u < o.d).map(o => { const e1 = Math.min(u, .06 + .04 * o.k), z = 1 - seg(u, o.d - .2, o.d), root = 1 - seg(u, .07, .16), neck = .3 * (1 - seg(u, .12, .34)), h = spurt(o, u, 0), k = spurt(o, u - e1, e1), n = cl(Math.ceil(Math.hypot(h[0] - k[0], h[1] - k[1]) / 1.7), 3, 60), P = []; for (let j = 0; j <= n; j++) { const q = j / n, e = e1 * (1 - q), p = spurt(o, u - e, e), w = o.w * z * (root * (1 - q) ** 2 * 1.15 + neck + 1.05 * Math.exp(-(((q - .97) / .12) ** 2)) + .55 * Math.exp(-(((q - o.m) / .07) ** 2))); if (w > .55) P.push([p[0], p[1], w]) } return [o, P] });
  for (const [o, P] of L) for (const p of P) D.disc(p[0], p[1], p[2] + 1.2, C[o.c[3]], 1);
  for (const [o, P] of L) for (const p of P) D.disc(p[0], p[1], p[2], C[o.c[p[2] < o.w * .45 ? 2 : 1]], 1);
  for (const [o, P] of L) for (const p of P) if (p[2] > o.w * .9) D.disc(p[0] - p[2] * .32, p[1] - p[2] * .36, p[2] * .34, C[o.c[0]], 1);
  // 牌头上挤出来的一坨
  const z = E.back(seg(u, 0, .05)) * (1 - E.in(seg(u, .2, .5))); if (z > .05) for (let s = 0; s < 2; s++) for (let g = 0; g < 4; g++) { const c = GOO[['worm', 'fire', 'ink', 'worm'][g]]; for (let i = 0; i < 15; i++) { const k = i / 14, w = (2.6 + 1.7 * Math.sin(k * 9 + g * 2) + (H(i + g * 20) - .5)) * z, x = XC[g] + 5 + k * 26, y = 274 - k * 27 - z * (2 + 2 * Math.sin(k * 9 + g * 2)); if (w < .6) continue; if (s === 0) D.disc(x, y, w + 1.2, C[c[3]], 1); else { D.disc(x, y, w, C[c[1]], 1); if (w > 3.6) D.disc(x - 1, y - w * .45, 1, C[c[0]], 1) } } }
}

// ---- 漏掉的 6 只：从黑桃10 的豁口里钻出来，愣一下，撒腿就跑，绕过手指跑回怪堆里 ----
const ESC = road([[99, 350], [108, 368], [132, 377], [170, 377], [206, 368], [228, 338], [228, 296], [212, 252], [190, 212], [170, 178]]), RUN = [['ink', 208, 190], ['fire', 150, 192], ['worm', 92, 186], ['ink', 118, 200], ['fire', 176, 204], ['worm', 60, 196]].map(([k, x, y], j) => ({ k, x, y, j, ph: H(j * 7 + 2), side: (H(j * 5) - .5) * 9 }));
function runner(o, t) { const u = t - slip(o.j); if (u < 0) return null; const s = Math.max(0, u - .34 + o.j * .012) * 218, l = ESC.len, p = ESC.at(Math.min(s, l)), n = p[2] + PI / 2, z = E.io(seg(s, l - 90, l + 20)), born = seg(u, 0, .13); return { x: mix(p[0] + Math.cos(n) * o.side * seg(s, 20, 60), o.x, z), y: mix(p[1] + Math.sin(n) * o.side * .5 * seg(s, 20, 60) + Math.sin(born * PI) * -16 + (1 - born) * -4, o.y, z), u, s, born, home: z >= 1, dir: Math.cos(p[2]) } }
function drawRunner(o, p, t) { const go = p.s > 0 && !p.home, w = t * 26 + o.ph * 9, daze = p.born >= 1 && !go && !p.home; mob(o.k, p.x, p.y, { t: t * (go ? 2.6 : 1), ph: o.ph, mad: 0, flip: go ? p.dir < 0 : o.ph > .5, sc: mix(.45, 1, p.born), sx: mix(.5, 1, p.born) * (daze ? 1.14 : 1), sy: mix(1.5, 1, p.born) * (daze ? .84 : 1), rot: go ? Math.sin(w) * .2 : daze ? Math.sin(t * 44) * .14 : 0, up: go ? Math.abs(Math.sin(w)) * 6 : 0 });
  if (go) for (let i = 0; i < 2; i++) { const z = (t * 5 + i * .5 + o.ph) % 1; D.disc(p.x - Math.cos(ESC.at(Math.min(p.s, ESC.len))[2]) * (7 + z * 9), p.y - 1 - z * 4, 2.4 * (1 - z), C.p1, 0); if (i) sweat(p.x + (p.dir < 0 ? 5 : -5), p.y - 17, z, p.dir < 0 ? 1 : -1) } }

// 一道刀光：从 a 抡到 a+span（可以反着抡），头粗尾细
function arc(x, y, r, a, span, u, d, w, dull) { if (u < 0 || u > d) return; const h = E.out(Math.min(1, u / d * 1.7)), l = E.io(seg(u, d * .3, d)), n = Math.ceil(r * Math.abs(span) * (h - l) * 1.7); for (let i = 0; i <= n; i++) { const q = i / n, th = a + span * mix(l, h, q), k = w * q ** .6 * (1 - seg(q, .95, 1) * .8); for (let j = -1; j < k; j++) { const R0 = r - j * (1 + .15 * q); D.px(x + Math.cos(th) * R0, y + Math.sin(th) * R0 * .82, j < 0 ? C.cy1 : dull ? j < k * .5 ? C.cy3 : C.cy1 : j < k * .4 ? C.wht : j < k * .72 ? C.cy3 : C.cy2, 1) } } }
// ---- 五个兵跳去哪、砍谁：前四个从外圈往里收，J 落在正中间补最大的一刀；黑桃10 带着伤，只够得着跟前两三只 ----
const SPOT = [[46, 164], [78, 88], [172, 90], [204, 166], [126, 134]], GOAT = i => T.go + i * .08, FLY = .4, CUT = i => T.cut + i * .135, BACK = i => T.back + [0, .07, .14, .24, .21][i];
const shove = (m, y, t) => { const u = t - T.snap; return u < 0 ? 0 : -(24 + y * .2) * E.out(seg(u, .03, .42)) * mix(1, .55, E.io(seg(u, .9, 2))) * (1 - E.io(seg(t, T.open + .4, T.go + .42))) }; // 气浪把上头那一群掀回去，缓过神又压上来
const near = (x, y) => { let b = 4, d = 1e9; SPOT.forEach((s, i) => { const h = Math.hypot(x - s[0], (y - s[1]) * 1.2), v = h * (i === 4 ? .8 : 1); if (v < d && (i !== 3 || h < 27)) { d = v; b = i } }); return [b, Math.hypot(x - SPOT[b][0], (y - SPOT[b][1]) * 1.2)] };
const doom = (x, y, i) => { const [b, d] = near(x, y); return { t: CUT(b) + .015 + d * .0009, a: Math.atan2(y - SPOT[b][1] + 6, x - SPOT[b][0]), die: ['cut', 'fly', 'cut', 'pop', 'fly', 'flat'][i % 6] } };
let KILL = null; const kill = () => KILL || (KILL = [M.map(m => { if (m.i < N3) return null; const e = SW(DUR)[m.i]; return doom(e.x, e.y, m.i) }), RUN.map(o => ({ ...doom(o.x, o.y, o.j + 1) }))]);

// 带黑边的字，拍成图，能一鼓一鼓
function label(s, z, c) { const n = 'snT' + s + z + c; if (!D.has(n)) D.snap(n, D.tw(s, z) + 8, 14 * z + 8, () => D.text(s, 4, 4, C[c], C.ink, z, 0, z > 1 ? 1 : 0)); return n }
// 砸下来的大字：跟零件里的一样，只是放大不许出画面
function shout(s, sty, px, x, y, u, d) { if (u < 0 || u > d) return; const n = W.img(s, px, sty), m = D.mas(n), top = 2 * Math.min(x - 5, 235 - x) / m.w, k = u < .09 ? mix(Math.min(2.3, top), .92, E.in(u / .09)) : u > d - .14 ? 1 - seg(u, d - .14, d) * .9 : Math.min(top, pop(u - .09 + .001, .16) || 1); D.spr(n, x + (u > .09 && u < .22 ? Math.sin(u * 140) * 2 : 0), y, { ax: m.w / 2, ay: m.h / 2, sc: k, rot: -.05, top: 1, mono: u < .035 ? C.wht : 0 }) }
// 牌子的框，跟零件里的 tag 一个样；尾巴是一根尖刺，指到哪儿都行
function frame(x, y, w, h, ed) { x = R(x); y = R(y); D.rect(x + 1, y - 1, w - 2, h + 2, C.ink, 1); D.rect(x - 1, y + 1, w + 2, h - 2, C.ink, 1); D.rect(x, y, w, h, C.ink, 1); D.rect(x + 1, y, w - 2, h, C[ed], 1); D.rect(x, y + 1, w, h - 2, C[ed], 1); D.rect(x + 1, y + 1, w - 2, h - 2, C.nv1, 1) }
function spike(x0, y0, x1, y1, w, ed) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)), a = Math.abs(x1 - x0) > Math.abs(y1 - y0); for (const [c, o] of [[C.ink, 2], [C[ed], 1], [C.nv1, 0]]) for (let i = 0; i <= n; i++) { const u = i / n, k = w * (1 - u) / 2 + o - .6, x = mix(x0, x1, u), y = mix(y0, y1, u); if (k > 0 && (o || u < .8)) a ? D.rect(x, y - k, 1, k * 2 + 1, c, 1) : D.rect(x - k, y, k * 2 + 1, 1, c, 1) } }
// 钉死在牌底下的计数牌：四角四颗钉子。没合上是“钻进 N 只”，合上以后才叫“夹扁”
function board(n, u, flat, big, out) { const w = 124, h = 28, x = 58, y = 386 + (big ? R(kick(u, 14) * 2) : 0) + out * 44, a = flat ? '夹扁' : '钻进', c = n < 15 ? 'wht' : n < 24 ? 'fa4' : n < 45 ? 'fa3' : flat ? 'fa4' : 'fa2'; frame(x, y, w, h, big ? 'fa3' : 'g1'); for (const [i, j] of [[3, 3], [w - 5, 3], [3, h - 5], [w - 5, h - 5]]) { D.rect(x + i, y + j, 2, 2, C.g2, 1); D.px(x + i + 1, y + j + 1, C.g0, 1) }
  D.text(a, x + 9, y + 1, C[flat ? 'fa4' : 'wht'], 0, 2); D.text('只', x + w - 33, y + 1, C[flat ? 'fa4' : 'wht'], 0, 2); const b = label(String(n), 2, c), m = D.mas(b); D.spr(b, x + 74, y + 14, { top: 1, sc: pop(u + .001, big ? .3 : .24) || 1, ay: m.h / 2 - 1 }) }
// 两样里挑一样：两块一般大小、一起亮、一起收。左边的指着被啃的黑桃10，右边的指着手指按着的那张
function choice(n, t, u, on) {
  const k = kick(u, 13) * 5, y = 204 - k; if (on) { frame(172, y, 58, 30, 'fa3'); spike(206, y + 28, 206, y + 39, 9, 'fa3'); D.text('现在合：', 177, y + 3, C.wht, 0); const b = label(n + '', 1, 'fa4'); D.spr(b, 177, y + 12, { ax: 4, ay: 0, top: 1 }); D.text('只', 195, y + 16, C.fa4, 0) }
  const hot = !on && (u * 14 | 0) % 2; frame(68, y, 96, 30, hot ? 'wht' : 'hl'); spike(156, y + 28, 164, y + 41, 9, hot ? 'wht' : 'hl'); D.text('再等等：', 74, y + 3, C.wht, 0); D.text('夹更多，牌会烂', 74, y + 16, C.hl, 0); D.text('夹更多', 74, y + 16, C.fa4, 0);
}

// ---- 手指走的路：[时间, x, y, 按没按, 横着怎么走, 竖着怎么走] ----
const RING = road([[24, 180], [18, 110], [52, 30], [126, 8], [198, 26], [226, 104], [220, 182]]), C4 = CUT(4), rk = i => [62 + i * 18, 354];
const FK = [[0, 90, 354, 1], [T.dip, 90, 354, 1], [T.pull, 88, 358, 1, 'out'], [T.out, 104, 246, 1, 'io', 'out'], [T.out + .13, 78, 254, 1, 'io'], [T.out + .26, 124, 248, 1, 'io'], [T.out + .39, 82, 254, 1, 'io'], [T.drop - .04, 106, 248, 1, 'io'], [T.land, 23, 369, 1, 'io', 'in'], [T.land + .07, 23, 371, 0], [T.ask - .05, 224, 342, 0, 'io', 'out'], [T.ask, 220, 338, 1, 'out'], [T.wind, 220, 338, 1], [T.swipe - .03, 227, 354, 1, 'out'], [T.swipe, 227, 354, 1], [T.snap, 66, 356, 1, 'in'], [T.snap + .2, 48, 358, 1, 'out'], [T.snap + .3, 48, 356, 1], [T.snap + .48, 168, 322, 0, 'io'], [T.snap + .56, 176, 352, 1, 'in'], [T.snap + .68, 182, 338, 0, 'out'], [T.snap + .82, 214, 318, 0], [T.snap + .9, 214, 340, 1, 'in'], [T.snap + 1.08, 210, 330, 0, 'out'], [T.lit - .03, ...rk(0), 0, 'io'], [T.lit + .02, ...rk(0), 1], [T.lit + .32, ...rk(4), 1, 'lin'], [T.open - .18, 150, 354, 1, 'io'], [T.open - .03, 104, 358, 1, 'io'], [T.open + .16, 206, 354, 1, 'out'], [T.go - .16, 204, 350, 1], [T.go - .03, 200, 358, 1, 'out'], [T.go + .09, 212, 226, 1, 'in'], [T.go + .28, 128, 200, 0, 'io'], [CUT(0) - .03, 24, 180, 1, 'io'], [CUT(3) + .02, 220, 182, 1, 'ring'], [C4 - .05, 228, 198, 1, 'out'], [C4 + .04, 34, 196, 1, 'in'], [C4 + .2, 20, 200, 1, 'out'], [T.back + .36, 58, 340, 0, 'io'], [BACK(0) + .43, 60, 354, 1], [BACK(4) + .43, 204, 354, 1, 'lin'], [T.mend - .06, 142, 262, 0, 'io'], [T.mend, 140, 256, 1], [T.mend + .09, 174, 255, 1, 'io'], [T.mend + .14, 148, 257, 1, 'io'], [T.mend + .28, 206, 254, 1, 'io'], [T.mend + .36, 210, 262, 0], [T.king - .06, 20, 381, 0, 'io'], [T.king, 16, 386, 1, 'out'], [T.king + .16, 58, 262, 1, 'io', 'out'], [T.plug, 90, 358, 1, 'io', 'in'], [T.plug + .16, 90, 354, 1, 'out'], [T.end, 90, 354, 1]];
function hand(t) { let i = 0; while (i < FK.length - 2 && t >= FK[i + 1][0]) i++; const a = FK[i], b = FK[i + 1], u = seg(t, a[0], b[0]); if (b[4] === 'ring') { const p = RING.at(RING.len * u); return [p[0], p[1], 1] } const ex = (E[b[4]] || E.io)(u), ey = (E[b[5] || b[4]] || E.io)(u), rest = t < T.dip ? t : t > T.plug ? t - T.end : null, hold = t > T.ask && t < T.wind; return [mix(a[1], b[1], ex) + (rest == null ? 0 : Math.sin(rest * 13) * 3) - tease(t) * 14 + (hold ? thump(8, t) * 1.5 + PUSH[3][62] * .8 + Math.sin(t * 47) * .7 : 0), mix(a[2], b[2], ey) - (rest == null ? 0 : Math.abs(Math.sin(rest * 13)) * 2.6), mix(a[3], b[3], ex)] }
// 老K 的脚底在哪：夹着的时候斜在手指右上边；拎起来以后正对着我们，手指捏着他下边
const inAir = t => t < T.king ? E.io(seg(t, T.out - .1, T.out + .05)) : 1 - E.io(seg(t, T.king + .16, T.plug - .02)), kAt = (t, h = hand(t)) => { const u = inAir(t); return [h[0] + mix(10, 4, u), h[1] + mix(-10, 3, u)] };
// 抹过去那一道白光
function swoosh(t) { if (t < T.swipe || t > T.snap + .16) return; const x1 = hand(Math.min(t, T.snap))[0], n = Math.max(1, R(226 - x1)), f = 1 - seg(t, T.snap + .05, T.snap + .16); for (let i = 0; i < n; i++) { const u = i / n, w = (1 - u) ** .8 * 11 * f, y = 361 + Math.sin(u * PI) * 7 + u * 3; if (w < .5) continue; D.rect(x1 + i, y - w / 2, 1, Math.max(1, w), u < .5 ? C.wht : u < .78 ? C.fa4 : C.fa3, 1); if (w > 4) D.rect(x1 + i, y - w / 2 - 1, 1, 1, C.fa3, 1), D.rect(x1 + i, y + w / 2, 1, 1, C.fa3, 1) } }
const sweat = (x, y, q, dir) => { const X = R(x + dir * q * 13), Y = R(y - Math.sin(q * PI) * 9 + q * 9); D.rect(X, Y - 1, 1, 1, C.cy3, 1); D.rect(X - 1, Y, 3, 3, C.cy2, 1); D.px(X - 1, Y, C.cy3, 1); D.px(X, Y + 3, C.cy1, 1) };
const star = (x, y, r, c) => { D.line(x - r, y, x + r, y, 1, c, 1); D.line(x, y - r, x, y + r, 1, c, 1); if (r > 2) D.rect(x - 1, y - 1, 3, 3, C.wht, 1) };

// 先把要用的图都备好，免得演到一半卡一下
const ready = slow(function* () { for (const l of [1, 2, 3]) { torn(l); yield } for (const k of ['worm', 'fire', 'ink']) for (let v = 0; v < 6; v++) { flat(k, v % 3, v > 2); yield } for (const c of Q) { B.face(c.r, c.s, 1); yield; B.face(c.r, c.s, 1, 'fierce'); yield } B.face(13, 1, 1, 'scared'); for (const p in POSE) { hurtMan(p); yield } return 1 });

// ============ 一帧 ============
function draw(rt) {
  ready(); const [kl, kr] = kill(), t = clk(rt), late = t > T.end - 2, tw = late ? t - T.end : t, us = t - T.snap, tight = seg(t, T.ask - .1, T.ask + .04) * (1 - seg(t, T.flood + .1, T.flood + .3)); // tw：夹子那半段自己的钟，收尾时已经是下一遍的负几秒
  const fight = seg(t, T.go, T.go + .3) * (1 - seg(t, T.back + .2, T.back + .6)); felt('wood'); D.lit(R(mix(34, 12, tight))); D.glow(120, mix(236, 286, tight), mix(246, 204, tight), 230, 1.2); if (fight) D.glow(125, 128, 190, 240 * fight, 1); shake(rt, HITS);
  const trap = t < T.snap || t >= T.plug - .02, held = t > T.out - .1 && t < T.land; if (trap) swell(tw, t < T.snap ? 1 - E.in(seg(t, T.swipe, T.snap)) : 1);

  // 溅在桌上的浆
  if (us > .08 && t < T.open + .5) for (let i = 0; i < 24; i++) { const a = H(i * 5 + 3) * TAU, r = 46 + H(i * 3) * 96, x = 108 + Math.cos(a) * r * 1.15, y = 334 + Math.sin(a) * r * .72, z = 1 - seg(t, T.snap + 1.1 + H(i) * .9, T.snap + 1.7 + H(i) * .7); if (us < .1 + H(i * 9) * .22 || z <= 0 || y > 378 || x < 68 && y > 286) continue; const w = (3.4 + H(i * 7) * 6) * Math.min(1, z * 1.6), c = GOO[M[i].k]; for (const [k, o] of [[3, 1.2], [2, 0]]) { D.disc(x, y + (k === 3 ? 1 : 0), w + o, C[c[k]], 0, .5); D.disc(x + w * .8, y + w * .28, w * .55 + o, C[c[k]], 0, .5); D.disc(x - w * .9, y - w * .1, w * .4 + o, C[c[k]], 0, .5) } D.rect(x - w * .4, y - w * .3, w * .5, 1, C[c[0]]) }

  // ---- 上半屏的怪 ----
  const S = SW(cl(t, 0, DUR)), RN = us > 0 && t < T.back + .5 ? RUN.map(o => [o, runner(o, t), kr[o.j]]).filter(e => e[1]) : [];
  if (t < T.back + .5) for (let i = 0; i < N; i++) { const m = M[i], e = S[i]; if (m.J < 1e8 && t >= m.J) continue; let x = e.x, y = e.y; const q = { t, ph: m.ph, mad: 1, flip: e.flip, seed: i + 1 };
    if (i >= N1 && t > 1.4 && us < 0) { const c = i < N2 ? seg(t, m.J - .12, m.J) : 0, b = Math.abs(Math.sin(t * 10 + m.ph * 7)) * seg(t, T.ask - .5, T.ask); q.sx = 1 + c * .25 + b * .05; q.sy = 1 - c * .32 - b * .08; q.up = b * 4 * (1 - c) }
    if (us > 0) { const j = seg(us, .03 + m.ph * .04, .46), k = kl[i], y0 = y; y += shove(m, y0, t); q.up = Math.sin(j * PI) * (8 + y0 * .1); if (y0 > 104 && m.ph > .3) q.rot = -E.out(j) * TAU * (x < 120 ? 1 : -1); q.mad = t > T.go; if (j >= 1) { x += t < T.go ? Math.sin(t * 34 + i) * .7 : 0; q.up = Math.abs(Math.sin(t * (t > T.go ? 8 : 6) + m.ph * 6)) * 3 }
      if (k && t >= k.t) { const u = t - k.t; if (u < .9) at(y, () => mob(m.k, x, y, { ...q, rot: 0, u, die: k.die, dir: k.a, v: 180 })); continue } }
    at(y, () => mob(m.k, x, y, q)) }
  for (const [o, p, k] of RN) if (p.y < 250 && (t < k.t + .9)) at(p.y, () => t < k.t ? drawRunner(o, p, t) : mob(o.k, p.x, p.y, { t, ph: o.ph, mad: 0, seed: o.j + 5, u: t - k.t, die: k.die, dir: k.a, v: 190 }));
  if (late) for (let i = 0; i < N; i++) { const m = M[i], y = comeIn(m, tw); if (tw < m.J && y > -8) at(y, () => mob(m.k, m.x, y, { t: tw, ph: m.ph, mad: 1 })) }
  flush();
  // 亮牌那一下的光刺、圈，都在牌的后头；纸片也是
  if (t > T.open) { const u = t - T.open; D.burst(130, 300, seg(u, 0, .4), 15, 30, 200, C.fa4, .1, 1); wave(130, 340, u, .5, 200, ['wht', 'fa4', 'fa3'], 7, .6); for (const p of PAP) scrap(p, t) }

  // ---- 刀光、圈、铜钱、手指画的那一圈：全在兵身后，点数不挨切 ----
  for (let i = 0; i < 5; i++) { const u = t - CUT(i), [x, y] = SPOT[i], big = i === 4, hurt = i === 3; arc(x, y - (big ? 16 : 24), big ? 104 : hurt ? 36 : 56, [2.5, 3.4, 5.9, .4, .7][i], [4.8, 4.8, -4.8, -2.7, -6][i], u, big ? .34 : hurt ? .2 : .26, big ? 24 : hurt ? 7 : 15, hurt); wave(x, y, t - GOAT(i) - FLY, .3, hurt ? 20 : 30, ['wht', 'p1'], 3); if (big) wave(x, y - 10, u, .4, 170, ['wht', 'cy3', 'cy2'], 6, .8) }
  coins(126, 150, t - C4 - .06, 26, 5, 104, .95);
  { const u = seg(t, CUT(0) - .03, CUT(3) + .02), z = 1 - seg(t, CUT(3) + .02, C4 + .1); if (u > 0 && z > 0) { const s1 = RING.len * u, s0 = Math.max(0, s1 - 330 * z); for (let s = s0; s < s1; s += 3) { const k = (s - s0) / (s1 - s0), p = RING.at(s), q = RING.at(Math.min(s1, s + 3)); D.line(p[0], p[1], q[0], q[1], Math.max(1, R(k * 5)), k > .7 ? C.wht : k > .35 ? C.fa4 : C.fa3, 1) } } }

  // ---- 五个兵在上半屏 ----
  for (let i = 0; i < 5; i++) { const g = GOAT(i), l = g + FLY, k = CUT(i), b = BACK(i), [sx, sy] = SPOT[i], hurt = i === 3, who = hurt ? HURT : Q[i], sc = hurt ? 1.02 : 1.2; if (t < g || t > b + .46) continue; const dash = E.out(seg(t, k - .05, k + .05)) * (hurt ? 4 : 9), x = sx, y = sy - dash;
    if (t < l) { const u = seg(t, g, l), f = fan(i), X = mix(f[0], x, u), Y = mix(f[1], sy, E.io(u)), z = Math.sin(u * PI) * 56; if (u < .58) { const v = u / .58; big(i, X, Y, t, { yaw: v * PI * 2.5, roll: f[2] * (1 - v), z, sc: mix(1, .56, v), top: 1, noshadow: 1 }) } else { const v = (u - .58) / .42; at(300 + i, () => guy(who, X, Y, { t, ph: i * .2, up: z, yaw: -PI / 2 * (1 - E.out(v)) || .001, sc, pose: 'hit', glow: C.fa3 })) } continue }
    if (t < b) at(y, () => { const u = t - l, sq = u < .2 ? Math.exp(-14 * u) * Math.cos(26 * u) : 0, cut = t >= k && t < k + .24, joy = t > C4 + .34, duck = E.out(seg(t, b - .1, b)); guy(who, x, y, { t, ph: i * .2, sc, sx: 1 + sq * .3 + duck * .15, sy: 1 - sq * .36 - duck * .2, pose: joy && !hurt ? 'cheer' : cut ? 'cut' : 'hit', rot: cut ? .14 : t > k - .12 && t < k ? -.18 : hurt ? Math.sin(t * 17) * .06 : 0, up: joy && !duck && !hurt ? Math.abs(Math.sin((t - k) * 9 + i)) * 6 : 0, glow: t < C4 + .3 ? C.fa3 : 0 }) });
    else { const u = seg(t, b, b + .44), X = mix(x, hurt ? 172 : XB[i], u), Y = mix(y, hurt ? 254 : Y0, E.io(u)), z = Math.sin(u * PI) * (hurt ? 30 : 50); if (u < .4) at(300, () => guy(who, X, Y, { t, ph: i * .2, up: z, yaw: u / .4 * PI / 2, sc, pose: hurt ? 'hit' : 'cheer' })); else if (u < 1) { const v = (u - .4) / .6; at(400 + i, () => big(i, X, Y, t, { yaw: PI / 2 + v * (PI * 1.5 + (hurt ? 0 : YAW)), z, sc: mix(.56, 1, v), noshadow: 1 })) } } }
  flush();

  // ---- 手里的牌 ----
  const X = [], sn = E.in(seg(t, T.swipe, T.snap)); for (let i = 0; i < 5; i++) X.push(t < T.snap ? mix(trapX(i, Math.min(t, T.swipe)), XC[i], sn) : t < T.plug ? mix(XB[i], XA[i], i < 2 ? E.back(seg(t, T.plug - .24, T.plug)) : E.io(seg(t, T.plug - .24, T.plug))) : trapX(i, tw) + [-1, -1, 1, 1, 1][i] * kick(t - T.plug, 9) * Math.cos((t - T.plug) * 26) * 3);
  const from = m => m.J < 0 ? [m.x, m.y] : [S[m.i].x, S[m.i].y], inGap = [[], [], [], [], []], onTop = [[], [], [], [], []], merged = t > T.out + .28 && !late;
  if (trap) for (let i = 0; i < N2; i++) { const m = M[i]; if (tw < m.J) continue; if (m.c && tw < m.A) onTop[m.c].push(m); else inGap[i < N1 ? m.ga : [0, 1, 3, 4][m.gb]].push([m.S != null && tw < m.S ? 2000 - rank(m, tw) * 10 : m.S != null && tw < m.L ? 3000 : stuffed(m, Math.max(tw, m.L), X).order, m]) }
  const fill = g => { for (const [, m] of (merged && g === 1 ? inGap[1].concat(inGap[2]) : merged && g === 2 ? [] : inGap[g]).sort((a, b) => a[0] - b[0])) eager(m, tw, X, from(m)) };
  const kingCard = () => { const h = hand(t), [bx, by] = kAt(t, h), a = inAir(t), sway = cl((h[0] - hand(t - .05)[0]) * -.03, -.42, .42); if (!held && !(t >= T.king && t < T.plug)) card(KING, bx, by, { big: 1, yaw: YAW + Math.sin(tw * 26) * .04, face: 'scared', map: t < T.pull || t > T.plug ? DARK : null });
    else if (t < T.drop) card(KING, bx, by, { big: 1, yaw: YAW * (1 - a) + .001, roll: sway * a, face: 'scared', noshadow: 1 });
    else if (t < T.land) { const u = seg(t, T.drop, T.land); card(KING, bx, by, { big: 1, yaw: E.io(u) * TAU + .001, sc: mix(1, .56, E.in(u)), face: 'scared', noshadow: 1 }) }
    else card(KING, bx, by, { big: 1, yaw: YAW * (1 - a) + .001, sc: mix(.5, 1, E.back(seg(t, T.king, T.king + .14))), face: 'scared', noshadow: 1 }) };
  if (trap || t >= T.back + .4) {
    for (let i = 0; i < 5; i++) { const home = i === 3 ? T.mend + .5 : BACK(i) + .44; if (t >= T.back + .3 && t < home) continue; const u = t - home, hop = t > T.back && u < .3 ? Math.exp(-12 * u) * Math.cos(28 * u) : 0, sick = i === 3 && t < T.snap, lv = sick ? lvOf(t) : 0, bt = t - BITE[2], low = lv > 2 ? SHORT * E.bounce(seg(bt, 0, .22)) : 0, crack = sick && BITE.some(b => t > b && t < b + .045), map = sick && t > T.out + .5 && t < T.swipe && nib(tw) ? RED : i === 4 ? null : DARK;
      const yaw = YAW + thump(SIDE[i][1] < 0 ? 4 : SIDE[i][1], tw) * .02; if (trap) bent(i, X[i], Y0 + hop * 4 + low, yaw, { map, mono: crack ? C.wht : 0, face: lv ? torn(lv) : undefined }); else card(Q[i], X[i], Y0 + hop * 4, { big: 1, yaw, map });
      if (i === 0) fill(0); if (i === 1) { fill(1); if (t < T.out - .1 || t >= T.plug - .04) kingCard(); fill(2) } if (i === 2) fill(3); if (i === 3) fill(4); for (const m of onTop[i]) eager(m, tw, X, from(m)) }
  }
  if (held || t >= T.king && t < T.plug - .04) kingCard();
  // 合死、一张张亮、扇开
  if (us >= 0 && us < .4) for (let j = 0; j < 12; j++) { const m = M[N2 - 1 - j * 2], g = j % 4, dx = (j / 4 | 0) * 11 - 10, up = E.back(seg(us, 0, .05)) * 9 - E.in(seg(us, .16, .4)) * 16; F.draw(m.k, XC[g] + 5 + dx - Math.exp(-9 * us) * Math.cos(us * 26) * 9, 288 - dx * .85 - up, { t: t * 2, ph: m.ph, mad: 0, sc: .8, sx: .5, sy: 1.3, still: 1, noshadow: 1, rot: (j % 3 - 1) * .2 }) }
  if (us >= -.07 && us < .5) { D.burst(104, 300, seg(us, 0, .3), 16, 48, 160, C.wht, .2, 2); wave(104, Y0 + 4, us, .45, 200, ['wht', 'fa4', 'fa3', 'fa2'], 9, .55) }
  if (us >= 0 && t < GOAT(4)) for (let i = 0; i < 5; i++) { if (t >= GOAT(i)) continue; const li = T.lit + i * .075, u = t - li, on = u > 0, f = fan(i, Math.sin((t - T.open) * 9) * .035 * seg(t, T.open + .2, T.open + .34) * (1 - seg(t, T.go - .2, T.go))), rec = Math.exp(-9 * us) * Math.cos(us * 26), a = E.io(seg(t, T.lit - .06, T.lit + .32)), o = t > T.open ? E.back(seg(t, T.open, T.open + .24)) : 0, sq = E.io(seg(t, T.open - .16, T.open - .02)) * (1 - seg(t, T.open, T.open + .05));
    let x = mix(XC[i] - rec * 9, 76 + i * 17, a); x = mix(x, 112 + (i - 2) * 9, sq); x = mix(x, f[0], o); const y = mix(Y0 + sq * 3, f[1], o) + E.out(seg(t, GOAT(i) - .14, GOAT(i) - .02)) * 8, z = on && o < 1 ? Math.sin(seg(u, 0, .24) * PI) * 17 + 4 * (1 - o) : 0;
    big(i, x + (sq > .1 ? Math.sin(t * 90 + i) * 1.5 : 0), y, t, { yaw: mix(mix(YAW, .74, a), .001, o), roll: f[2] * o, z, face: on ? 'fierce' : undefined, glow: on ? u < .07 ? C.wht : C.fa3 : 0, map: on || i === 4 ? null : DARK, noshadow: o > .5 }) }
  // 黑桃10 回来还带着豁口：悬在半空，手指来回抹两下，抹过的地方就平了，再插回去。啃烂的代价：别的牌都站好了，手还得在它身上耗着
  if (t >= BACK(3) + .44 && t < T.mend + .5) { const u = t - BACK(3) - .44, fx = q => cl((q - 143) / 58), w = Math.max(fx(mix(140, 174, E.io(seg(t, T.mend, T.mend + .09)))), t > T.mend + .14 ? fx(mix(148, 206, E.io(seg(t, T.mend + .14, T.mend + .28)))) : 0), dn = E.in(seg(t, T.mend + .36, T.mend + .5)), done = t > T.mend + .28, x = mix(172, XB[3], dn), y = mix(254, Y0, dn) + (done ? 0 : Math.sin(u * 9) * 1.5) - kick(t - T.mend - .28, 9) * (done ? 7 : 0);
    if (!done) { big(3, x, y, t, { yaw: .001 }); const cut = 58 * w; if (w > 0) { D.spr(B.face(10, 0, 1), x, y, { ax: 29, ay: 80, cut: [0, 0, cut, 80] }); D.rect(x - 29 + cut - 1, y - 83, 3, 86, C.wht, 1); D.rect(x - 29 + cut - 4, y - 80, 2, 80, C.fa4, 1) } }
    else card(Q[3], x, y, { big: 1, yaw: YAW * dn + .001, glow: t < T.mend + .4 ? C.wht : C.fa4, noshadow: dn < 1 });
    for (let i = 0; i < 9; i++) { const v = t - T.mend - .03 - i * .03; if (v > 0 && v < .34) star(x - 26 + i * 6.6, y - 10 - H(i * 7) * 66 - v * 14, v < .1 ? 4 : v < .22 ? 3 : 1, i & 1 ? C.fa4 : C.cy3) } }
  if (t > T.mend + .5) wave(XB[3], Y0, t - T.mend - .5, .26, 26, ['wht', 'fa4'], 3);

  // ---- 老K 站在外头擦汗 ----
  if (t >= T.land && t < T.king) { const u = t - T.land, sq = u < .3 ? Math.exp(-12 * u) * Math.cos(26 * u) : 0, joy = us > 0 && t < T.king - .1, pant = Math.sin(t * 15) * .035, hp = E.io(seg(t, T.open, T.open + .3)), kx = mix(KG[0], KH[0], hp), ky = mix(KG[1], KH[1], hp); wave(KG[0], KG[1], u, .3, 34, ['wht', 'p1'], 3); guy(KING, kx, ky, { t, sc: 1.22, sx: 1 + sq * .3 - pant, sy: 1 - sq * .35 + pant, pose: joy ? 'cheer' : 'none', up: us > 0 && us < .3 ? Math.sin(us / .3 * PI) * 14 : hp > 0 && hp < 1 ? Math.sin(hp * PI) * 18 : joy ? Math.abs(Math.sin(t * 8)) * 5 : 0, rot: joy ? 0 : Math.sin(t * 7) * .05 }); if (!joy) for (let i = 0; i < 3; i++) sweat(KG[0] + 8, KG[1] - 46, (t * 1.5 + i / 3) % 1, i & 1 ? -1.6 : 1) }
  // 挂在老K 身上啃的几只：拎起来左抖一下右抖一下，挨个甩飞
  if (!late) for (let i = N2; i < N3; i++) { const m = M[i], j = i - N2, fl = T.out + [.02, .15, .28, .42][j], u = t - fl; if (t < m.J || u > 1) continue; const tt = Math.min(t, fl), k = kAt(tt), a = inAir(tt), X0 = k[0] + mix([-5, 5, 14, 19][j], [-24, 2, 26, 30][j], a), Y1 = k[1] + mix([-72, -82, -90, -44][j], [-70, -78, -72, -30][j], a); if (t < m.L) { const v = seg(t, m.J, m.L), s = S[i]; F.draw(m.k, mix(s.x, X0, v), mix(s.y, Y1, v) - Math.sin(v * PI) * 40, { t, ph: m.ph, mad: 1, sc: .9, noshadow: 1, still: 1, rot: v * TAU }) } else mob(m.k, X0, Y1, { t: t * 1.6, ph: m.ph, mad: u < 0, sc: SM, noshadow: 1, seed: i + 3, u, die: 'fly', dir: [-.5, -2.7, -.35, -2.4][j], v: 230, dur: .9, rot: t > T.pull ? .5 : Math.sin(t * 16 + j) * .14 }) }
  if (trap && t < T.pull && tw > .2) for (let i = 0; i < 3; i++) sweat(kAt(t)[0] + (i & 1 ? 12 : -10), 268, (t * 1.8 + i / 3) % 1, i & 1 ? 1 : -1);

  // 黑桃10 被啃下来的纸屑
  if (t > BITE[0] && t < T.swipe) for (let k = 0; k < 3; k++) { const b = Math.floor(t * 4) - k, u = t - b / 4; if (b / 4 > BITE[0]) bits(X[3] - 13 + H(b) * 4, 322 + H(b * 3) * 20, u, 4, b * 11 + 3, [C.p2, C.wht, C.p1], 34, .6, 130) }
  if (t < T.swipe) for (const [j, b] of BITE.entries()) { bits(X[3] - 14, 330, t - b, j > 1 ? 20 : 12, j * 7 + 3, [C.p2, C.wht, C.p1, C.hl], 74, .6, 170); bits(X[3] + 2, 268, t - b, 8, j * 5 + 9, [C.p2, C.wht], 60, .6, 150) }

  // ---- 啪 ----
  if (us >= -.07) { swoosh(t); goo(us); if (us > 0 && us < .12) for (let i = 0; i < 9; i++) { const y = 262 + i * 11 + H(i) * 5; D.line(150 + H(i * 3) * 20, y, 150 + (1 - us / .12) * (56 + H(i * 5) * 36), y, 1 + (i & 1), i & 1 ? C.wht : C.fa4, 1) } }
  for (let i = 0; i < 5; i++) { const u = t - T.lit - i * .075; if (u > 0 && u < .3) D.burst(66 + i * 16, 262, seg(u, 0, .3), 7, 3, 20, C.fa4, i, 0) }
  // 漏的那几只：在牌跟前跑，手指追着按，按了个空
  for (const [o, p] of RN) if (p.y >= 250) drawRunner(o, p, t); if (us > 0 && us < .5) bits(99, 350, us - .05, 14, 6, [C.p2, C.wht, C.p1], 90, .45, 170);
  for (const [a, x, y] of [[T.snap + .56, 176, 352], [T.snap + .9, 214, 340]]) wave(x, y, t - a, .26, 24, ['wht', 'p1'], 3);

  // ---- 大字 ----
  shout('啪', 'gold', 72, 146, 176, rt - RS, .9); shout('！', 'gold', 72, 193, 174, rt - RS - .04, .86); shout('同花顺', 'red', 62, 121, 170, t - T.word, T.go - T.word - .1); if (t > T.word && t < T.go - .12) tag('7 到 J 连着，全是黑桃', 121, 232, { u: t - T.word, c: 'fa4', edge: 'hl', notail: 1 });
  // ---- 手指 ----
  { const h = hand(t), tr = []; for (let i = 12; i >= 0; i--) { const p = hand(Math.max(0, t - i * .008)); tr.push([p[0], p[1]]) } const fast = Math.hypot(tr[0][0] - tr[12][0], tr[0][1] - tr[12][1]) > 26 && !(t >= T.swipe && t < T.snap + .2) && !(t > CUT(0) - .03 && t < CUT(3) + .1) && !(t > T.mend + .28 && t < T.king + .1); finger(h[0], h[1], { press: h[2], tr: fast ? tr : null }) }

  // ---- 牌子：永远在最上头，一次一块；只有“两样里挑一样”才两块一起 ----
  if (tw > -.42 && t < 1.34 || late && tw > -.42) tag('拿老K 引怪', 104, 250, { u: tw + .42 });
  { const u = rt - RP - .02; if (u > 0 && u < 1.34) { const [kx, ky] = kAt(t), a = E.io(seg(t, T.drop + .02, T.land)), bx = mix(cl(kx + 34, 3, 176), 4, a), by = mix(ky - 88, 246, a), k = kick(u, 12) * 6 - (u < 1 ? Math.abs(Math.sin(u * 22)) * 1.5 : 0); if (u > .04) { frame(bx, by - k, 58, 31, 'hl'); a < .5 ? spike(bx + 3, by + 18 - k, kx + 28, ky - 50, 9, 'hl') : spike(bx + 22, by + 29 - k, 26, mix(ky - 60, 312, a), 9, 'hl'); D.text('别把我', bx + 11, by + 3 - k, C.wht, 0); D.text('也夹了！', bx + 6, by + 16 - k, C.wht, 0) } } }
  { const n = count(tw), up = rt > RA && rt < RF; let last = -9; for (let i = 0; i < N2; i++) if (M[i].L <= tw) last = Math.max(last, M[i].L); if (us > 0) last = T.snap;
    if (n && (trap ? tw > -.2 : t < T.go + .1)) board(n, tw - last, us > 0 && t < T.go + .1, n > 31, E.in(seg(t, T.go - .06, T.go + .1)) * (t < T.plug ? 1 : 0));
    if (up || rt >= RF && rt < RF + .3) choice(n, t, up ? rt - RA : rt - RF, up) }
  { const q = E.io(seg(rt, RL + .7, RL + 1.1)); tag('漏了 6 只！', mix(176, 126, q), mix(322, 238, q), { u: rt < RL + 1.24 ? rt - RL : 0, c: 'fa4', edge: 'hl', notail: 1 }); }
  { const u = rt - rtOf(BACK(3) + .3), dn = E.in(seg(t, T.mend + .36, T.mend + .5)); tag('差点就没了！', mix(172, XB[3], dn), mix(168, Y0 - 98, dn), { u: u < 1.34 ? u : 0, c: 'fa4', edge: 'hl' }) }
  tag('甩出去，再砍一圈', 120, 256, { u: rt < RG + 1.36 ? rt - RG + .04 : 0, c: 'fa4', notail: 1 });
  D.end(flash(rt, [[RS, 235], [RO, 140], [rtOf(T.out - .06), 50], [rtOf(C4), 90]]));
}
(root.Clips = root.Clips || {}).snap = { len: clk.len, draw };
})(window);
