'use strict';
// 画动画共用的零件：会倒会翻的牌、能歪能扁的牌兵、怪潮、爆开、手指、小牌子、大字。
// 规矩：每段动画都是“给一个时间 t，画出那一帧”，不记上一帧，所以能随便跳着看。
(function (root) {
const D = root.Draw, C = D.C, T = root.Tile, A = root.Army, B = root.Big, F = root.Foe, W = root.Word, TAU = 6.2832, H = T.hash, R = Math.round;
const VW = 240, VH = 424;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => cl((t - a) / (b - a));
const E = { lin: u => u, out: u => 1 - (1 - u) ** 3, in: u => u * u * u, io: u => u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2, back: u => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2, bounce: u => { const n = 7.56, d = 2.75; return u < 1 / d ? n * u * u : u < 2 / d ? n * (u -= 1.5 / d) * u + .75 : u < 2.5 / d ? n * (u -= 2.25 / d) * u + .94 : n * (u -= 2.625 / d) * u + .984 } };
// 弹一下：x＝过了几秒。spring 从 0 弹到 1；pop 是在 1 附近鼓一下再回来
const spring = (x, k = 12, w = 20) => x <= 0 ? 0 : 1 - Math.exp(-k * x) * Math.cos(w * x), pop = (x, a = .35) => x <= 0 ? 0 : 1 + Math.exp(-10 * x) * Math.sin(24 * x) * a, kick = (x, k = 10) => x <= 0 ? 0 : Math.exp(-k * x);

// ---- 斜着贴图：图上一个像素往右走＝屏幕上走 u，往下走＝屏幕上走 v。(x,y)＝图的左上角 ----
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function tex(n, x, y, u, v, o = {}) {
  const m = D.mas(n), q = m.s, w = m.w * q, h = m.h * q, { A: PA, T: PT } = D.raw(), P = o.top ? PT : PA, det = u[0] * v[1] - u[1] * v[0]; if (Math.abs(det) < .02) return;
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [i, j] of [[0, 0], [m.w, 0], [0, m.h], [m.w, m.h]]) { const X = x + i * u[0] + j * v[0], Y = y + i * u[1] + j * v[1]; a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y) }
  const X0 = Math.max(0, Math.floor(a)), X1 = Math.min(D.W - 1, Math.ceil(c)), Y0 = Math.max(0, Math.floor(b)), Y1 = Math.min(D.H - 1, Math.ceil(d)), ix = v[1] / det * q, iy = -v[0] / det * q, jx = -u[1] / det * q, jy = u[0] / det * q, melt = o.melt ? o.melt * 16 : 0, map = o.map, mono = o.mono;
  for (let Y = Y0; Y <= Y1; Y++) { const dx = X0 + .5 - x, dy = Y + .5 - y; let i = dx * ix + dy * iy, j = dx * jx + dy * jy, k = Y * D.W + X0; for (let X = X0; X <= X1; X++, k++, i += ix, j += jx) { if (i < 0 || j < 0 || i >= w || j >= h) continue; const e = m.d[(j | 0) * w + (i | 0)]; if (!e) continue; if (melt && BAY[(Y & 3) * 4 + (X & 3)] < melt) continue; P[k] = mono || (map ? map[e] || e : e); if (!o.top) PT[k] = 0 } }
}
// ---- 立体的牌：地面往里缩成 GY，竖着的不缩。yaw＝转向，lean＝往后倒（0 立着，1.57 躺平，负的往前倒），roll＝在牌面里歪 ----
const GY = .62;
function basis(yaw, lean, roll) {
  const rx = Math.cos(yaw), ry = Math.sin(yaw), nx = Math.sin(yaw), ny = -Math.cos(yaw), cs = Math.cos(lean), sn = Math.sin(lean), ux = -sn * nx, uy = -sn * ny, uz = cs; // 右手边、朝天那边
  let U = [rx, -ry * GY], V = [-ux, uy * GY + uz]; if (roll) { const c = Math.cos(roll), s = Math.sin(roll), u = [U[0] * c + V[0] * s, U[1] * c + V[1] * s], v = [V[0] * c - U[0] * s, V[1] * c - U[1] * s]; U = u; V = v }
  const Nx = cs * nx, Ny = cs * ny, Nz = sn; return { U, V, N: [Nx, -Ny * GY - Nz] };
}
const EDGE = [C.p0, C.p1];
// 画一张立体牌。(x,y)＝牌底边正中踩在地上的点；o.mid＝1 时是牌的正中心。o＝{yaw, lean, roll, sc, z 离地多高, th 多厚, big, back, face, map, mono, dim, melt, top, noshadow}
function card(c, x, y, o = {}) {
  const sc = o.sc || 1, b = basis(o.yaw || 0, o.lean || 0, o.roll || 0), U = b.U.map(v => v * sc), V = b.V.map(v => v * sc), front = U[0] * V[1] - U[1] * V[0] > 0, up = !!o.back !== !front, n = up ? (o.big ? D.has('bkB') ? 'bkB' : (B.draw({ r: 2, s: 0, back: 1 }, -200, -200, { big: 1, noshadow: 1 }), 'bkB') : D.has('bkS') ? 'bkS' : (B.draw({ r: 2, s: 0, back: 1 }, -200, -200, { noshadow: 1 }), 'bkS')) : B.face(c.r, c.s, o.big, o.face), m = D.mas(n), ax = o.ax == null ? m.w / 2 : o.ax, ay = o.ay == null ? (o.mid ? m.h / 2 : m.h) : o.ay, z = o.z || 0, th = o.th == null ? 3 : o.th, top = o.top;
  const X = x - ax * U[0] - ay * V[0], Y = y - z - ax * U[1] - ay * V[1], s = front ? 1 : -1;
  if (!o.noshadow) { const gx = x + z * .25, gy = y + 1 + (o.mid ? z * .1 : 0), l = Math.abs(Math.cos(o.lean || 0)); const w = m.w * sc / 2; for (let j = -3; j <= 3; j++) { const k = R(w * Math.sqrt(1 - j * j / 12) * (1 - Math.min(.5, z / 160))); D.dith(gx - k, gy + j, k * 2, 1, C.tb0, z > 4 ? .5 : .8) } }
  if (o.glow) for (const [a, d] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, -1], [2, -1], [-2, 1], [2, 1]]) tex(n, X + a, Y + d, U, V, { mono: o.glow, top: 1 });
  for (let i = Math.ceil(th); i >= 1; i--) { const k = i / Math.ceil(th) * th; tex(n, X - s * b.N[0] * k * sc, Y - s * b.N[1] * k * sc, U, V, { mono: i === Math.ceil(th) ? C.ink : o.mono || C.p0, top, melt: o.melt }) }
  if (front) tex(n, X, Y, U, V, { map: o.map || (o.dim ? DIM : null), mono: o.mono, melt: o.melt, top }); else tex(n, X + m.w * U[0], Y + m.w * U[1], [-U[0], -U[1]], V, { map: o.map || (o.dim ? DIM : null), mono: o.mono, melt: o.melt, top });
}
const DIM = D.swap({ p2: 'p0', wht: 'p1', p1: 'p0', p0: 'pe', he: 'c1', di: 'or1' });

// ---- 牌兵拍成一张图，就能随便歪、压扁、翻跟头 ----
// pose：'stand' 站着，'hit' 举刀，'cut' 砍下去，'cheer' 双手举高，'none' 不带胳膊
const POSE = { stand: { arm: .25 }, hit: { arm: -.9, raise: 3 }, cut: { arm: 1.5, raise: -2 }, cheer: { arm: -.25, raise: 9 }, none: { noarm: 1 } };
const MW = 72, MH = 64, MX = 36, MY = 58;
function man(c, pose = 'stand') { const n = 'mn' + c.r + '_' + c.s + pose; if (D.has(n)) return n; D.snap(n + 'a', MW, MH, () => A.draw(c, MX, MY, { t: 0, ph: 0, noshadow: 1, ...POSE[pose] })); const m = D.MAS[n + 'a']; D.MAS[n] = { w: MW, h: MH, s: 4, d: T.x2(T.x2(m.d, MW, MH), MW * 2, MH * 2) }; return n }
// 画一个兵：(x,y)＝脚底。o＝{t, ph, walk 走路, pose, sc, rot, sx, sy, up 离地, yaw, lean, map, mono, dim, melt, top, noshadow, glow 外圈描一道光（颜色）}
const SLEEP = D.swap({ p2: 'p0', wht: 'p1', p1: 'p0', p0: 'pe', he: 'c1', hl: 'c1', di: 'or1', sp: 'dgry', cb: 'gn0', m2: 'm1', m3: 'm2' });
function guy(c, x, y, o = {}) {
  const t = o.t || 0, ph = o.ph == null ? H(c.r * 5 + c.s) : o.ph, sc = o.sc || 1, n = man(c, o.pose || 'stand'); let up = o.up || 0, rot = o.rot || 0, sx = o.sx || 1, sy = o.sy || 1;
  if (o.walk) { const q = t * o.walk + ph; up += Math.abs(Math.sin(q * TAU / 2)) * 3.4; rot += Math.sin(q * TAU / 2) * .1 } else if (!o.still) { const s = Math.sin((t * .7 + ph) * TAU); sy *= 1 + s * .018; sx *= 1 - s * .014 }
  if (!o.noshadow) T.shade(x, y, (c.r > 10 && c.r < 14 ? 15 : 13) * sc * (1 - Math.min(.5, up / 70)), .8);
  const b = basis(o.yaw || 0, o.lean || 0, rot), U = b.U.map(v => v * sc * sx), V = b.V.map(v => v * sc * sy), X = x - MX * U[0] - MY * V[0], Y = y - up - MX * U[1] - MY * V[1], e = { map: o.map || (o.dim ? SLEEP : null), mono: o.mono, melt: o.melt, top: o.top };
  if (o.glow) for (const [a, d] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]]) tex(n, X + a, Y + d, U, V, { mono: o.glow, top: 1 });
  if (o.lean) for (let i = 2; i >= 1; i--) tex(n, X - b.N[0] * i * sc, Y - b.N[1] * i * sc, U, V, { mono: C.ink, melt: o.melt });
  tex(n, X, Y, U, V, e);
}

// ---- 前后遮挡：先记下来，再按脚底的高低从远到近画 ----
let Z = []; const at = (y, fn) => Z.push([y, Z.length, fn]), flush = () => { const l = Z; Z = []; l.sort((a, b) => a[0] - b[0] || a[1] - b[1]); for (const e of l) e[2]() };

// ---- 怪 ----
// mob(k,x,y,o)：同 Foe.draw，多一个 o.u＝死了多久（秒）和 o.die＝怎么死：'pop' 炸成纸屑，'fly' 打飞，'flat' 压扁贴在地上，'burn' 烧没，'cut' 一刀两半
const GOO = { fire: ['fa4', 'fa3', 'fa2', 'fa1'], drop: ['cy3', 'cy2', 'cy1', 'cy0'], ink: ['ik4', 'ik3', 'ik2', 'ik1'], worm: ['wm3', 'wm2', 'wm1', 'wm0'], moth: ['mt3', 'mt2', 'mt1', 'fa3'], crab: ['cr3', 'cr2', 'cr1', 'ir2'], hermit: ['cr3', 'cr2', 'cr1', 'p2'] };
function mob(k, x, y, o = {}) {
  const u = o.u; if (u == null || u < 0) return F.draw(k, x, y, o); const s = o.seed || R(x * 7 + y * 13), h = H(s), col = GOO[k].map(c => C[c]), die = o.die || 'pop';
  if (die === 'fly') { const d = o.dur || .8; if (u > d) return; const a = o.dir == null ? -1.57 + (h - .5) * 2 : o.dir, v = (o.v || 150) * (.7 + H(s + 3) * .6), X = x + Math.cos(a) * v * u, Y = y + Math.sin(a) * v * u * .8 + 190 * u * u - 26 * Math.sin(Math.min(1, u * 1.6) * 3.14); F.draw(k, X, Y, { ...o, still: 1, noshadow: 1, rot: (h > .5 ? 1 : -1) * u * 13, mono: u < .06 ? C.wht : 0, melt: u > d * .7 ? (u / d - .7) / .3 : 0, map: null, up: k === 'moth' ? 0 : 6 }); return }
  if (die === 'flat') { const a = Math.min(1, u / .07), d = o.dur || 1.2; if (u > d) return; F.draw(k, x, y + 2, { ...o, still: 1, noshadow: 1, mono: u < .05 ? C.wht : 0, sx: mix(1, 1.5, a), sy: mix(1, .26, a), melt: u > d - .4 ? (u - d + .4) / .4 : 0 }); if (u < .4) bits(x, y - 3, u, 5, s, col, 34, .4); return }
  if (die === 'burn') { if (u > .7) return; F.draw(k, x, y, { ...o, still: 1, noshadow: 1, mono: u < .12 ? C.fa4 : u < .26 ? C.fa3 : C.xr1, melt: seg(u, .2, .7) }); for (let i = 0; i < 4; i++) { const q = (u * 1.6 + H(s + i) * .3) % 1; D.px(x + (H(s + i * 7) - .5) * 14, y - 6 - q * 22, q < .4 ? C.fa4 : q < .7 ? C.fa3 : C.fa1, 1) } return }
  if (die === 'cut') { if (u > .6) return; const nm = F.MK[k](0, o.mad), m = D.mas(nm), q = E.out(seg(u, 0, .5)); for (const d of [-1, 1]) D.spr(nm, x + d * q * 13, y - 3 + (q * q) * 8 - Math.sin(q * 3.14) * 9, { ax: m.w / 2, ay: m.h, rot: d * q * 1.1, cut: d < 0 ? [0, 0, m.w / 2, m.h] : [m.w / 2, 0, m.w, m.h], mono: u < .05 ? C.wht : 0, melt: seg(u, .3, .6) }); bits(x, y - 8, u, 5, s, col, 40, .5); return }
  if (u < .07) F.draw(k, x, y, { ...o, still: 1, mono: C.wht, sx: 1.25, sy: .85 }); if (u < .55) { if (u < .16) D.disc(x, y - 8, 3 + u * 60, u < .08 ? C.wht : col[1], 1); D.burst(x, y - 8, seg(u, .02, .34), 7, 4, 19, col[0], h * 3, 0); bits(x, y - 8, u, 8, s, col, 62, .55) }
}
// 碎渣子：u＝过了几秒
function bits(x, y, u, n, seed, cols, v = 60, d = .6, g = 150, top = 1) { if (u < 0 || u > d) return; for (let i = 0; i < n; i++) { const a = H(seed * 3 + i * 17) * TAU, s = v * (.4 + H(seed + i * 5) * .9), X = x + Math.cos(a) * s * u * (1.5 - u / d * .6), Y = y + Math.sin(a) * s * u * .8 - 22 * u + g * u * u, w = u > d * .65 ? 1 : 1 + (H(seed + i * 3) * 2.4 | 0); D.rect(X, Y, w, w > 1 && (u * 13 + i | 0) % 2 ? w - 1 : w, cols[i % cols.length], top) } }
// 纸屑：慢慢飘，翻着面
function paper(x, y, u, n, seed, r = 60, d = 1.6) { if (u < 0 || u > d) return; for (let i = 0; i < n; i++) { const a = H(seed + i * 11) * TAU, q = E.out(Math.min(1, u * 2.2)), X = x + Math.cos(a) * r * q * (.3 + H(seed + i) * .8) + Math.sin(u * 6 + i) * 3, Y = y + Math.sin(a) * r * .7 * q * (.3 + H(seed + i * 3) * .8) + u * u * 34, w = 1 + (H(seed + i * 7) * 3 | 0), k = (u * 8 + i) % 3 | 0; if (u > d * .75 && (i + (u * 20 | 0)) & 1) continue; D.rect(X, Y, k ? w + 1 : 1, k === 2 ? 1 : w, [C.p2, C.p1, C.wht, C.hl, C.p0][i % 5], 1) } }
// 铜钱：蹦起来落地再飞到 (tx,ty)
D.make('kcoin', 7, 7, p => ['..kkk..', '.kGggk.', 'kGgkggk', 'kgkkkqk', 'kggkgqk', '.kgqqk.', '..kkk..'].forEach((r, y) => { for (let x = 0; x < 7; x++) { const c = { k: C.ink, G: C.g2, g: C.g1, q: C.g0 }[r[x]]; if (c) p(x, y, c) } }));
D.make('kcoin1', 3, 7, p => ['.k.', 'kGk', 'kGk', 'kgk', 'kgk', 'kqk', '.k.'].forEach((r, y) => { for (let x = 0; x < 3; x++) { const c = { k: C.ink, G: C.g2, g: C.g1, q: C.g0 }[r[x]]; if (c) p(x, y, c) } }));
function coins(x, y, u, n, seed, r = 40, d = .9) { if (u < 0 || u > d) return; for (let i = 0; i < n; i++) { const a = H(seed + i * 13) * TAU, q = E.out(Math.min(1, u * 1.8)), X = x + Math.cos(a) * r * q * (.4 + H(seed + i) * .7), Y = y + Math.sin(a) * r * .55 * q - Math.abs(Math.sin(Math.min(1, u * 1.5 + H(i) * .2) * 3.14)) * 22, k = Math.abs(Math.sin((u * 2.4 + i * .3) * TAU / 2)); if (u > d - .2 && (u * 24 + i | 0) & 1) continue; D.spr(k > .45 ? 'kcoin' : 'kcoin1', R(X), R(Y), { ax: k > .45 ? 3 : 1, ay: 3, top: 1 }) } }
// 地上一圈冲击波；直上直下的一圈
const wave = (x, y, u, d, r, cols = ['wht', 'fa4', 'fa3'], w = 4, sq = GY) => { if (u < 0 || u > d) return; const q = E.out(u / d), k = Math.max(1, R(w * (1 - u / d))); for (let i = 0; i < k; i++) D.ring(x, y, Math.max(1, r * q - i), 1, C[cols[Math.min(cols.length - 1, i * cols.length / k | 0)]], 1, sq) };
// 一炸：白球、光刺、烟
function boom(x, y, u, r = 40, seed = 1, cols = ['wht', 'fa4', 'fa3', 'fa2', 'fa1']) { if (u < 0 || u > .75) return; const c = cols.map(k => C[k]); if (u < .1) D.disc(x, y, r * (.35 + u * 5), c[0], 1, .85); else if (u < .2) { D.disc(x, y, r * .86, c[1], 1, .85); D.disc(x, y, r * (u - .1) * 8, 0, 1, .85) } D.burst(x, y, seg(u, 0, .42), 13, r * .3, r * 1.5, c[1], seed, 1); D.burst(x, y, seg(u, .04, .5), 9, r * .2, r * 1.15, c[2], seed + .4, 1); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + seed, q = E.out(seg(u, .05, .75)); D.puff(x + Math.cos(a) * r * q * .9, y + Math.sin(a) * r * q * .62 - q * 8, r * .34 * (1 - q * .5), i & 1 ? c[3] : c[4], .5 * (1 - q), 1) } }
const slash = root.Scene ? root.Scene.slash : (x, y, r, a, span, w, cols, u = 1) => { const n = Math.ceil(r * span * 1.6); for (let i = 0; i <= n; i++) { const q = i / n, th = a + span * q, k = Math.sin(Math.min(1, q * 1.08) * 3.1416) ** .8 * w * u; for (let j = 0; j < k; j++) { const rr = r - j; D.px(x + Math.cos(th) * rr, y + Math.sin(th) * rr * .82, j < 1 ? cols[0] : j < k * .45 ? cols[1] : cols[2], 1) } } };
// 一刀：u 秒前砍的，d 秒里从 a 扫到 a+span
const chop = (x, y, r, a, span, u, d = .22, cols = ['wht', 'fa4', 'fa3'], w = 6) => { if (u < 0 || u > d) return; const q = u / d; slash(x, y, r, a + span * E.out(seg(q, .3, 1)) * .7, span * (E.out(seg(q, 0, .5)) - .7 * E.out(seg(q, .3, 1))), w * (1 - q * .5), cols.map(c => C[c])) };

// ---- 光带：沿着一串点画一道会烧的线。pts=[[x,y],…] ----
function rope(pts, w, t, cols = ['fa4', 'fa3', 'fa2'], close) { const p = close ? [...pts, pts[0]] : pts; for (let k = cols.length - 1; k >= 0; k--) { const ww = Math.max(1, R(w * (k + 1) / cols.length)); for (let i = 1; i < p.length; i++) D.line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], ww, C[cols[k]], 1) } if (t != null) for (let i = 1; i < p.length; i++) { const n = Math.ceil(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) / 7); for (let j = 0; j < n; j++) { const q = (t * 2.2 + H(i * 31 + j)) % 1, u = j / n, x = mix(p[i - 1][0], p[i][0], u), y = mix(p[i - 1][1], p[i][1], u); D.px(x + (H(i + j * 9) - .5) * w * 1.6, y - q * 9, C[cols[q < .4 ? 0 : 1]], 1) } } }
// 顺滑的路：给几个点，返回 {len, at(s)→[x,y,方向]}，s 是走了多远
function road(pts, closed) { const n = pts.length, g = i => closed ? pts[(i % n + n) % n] : pts[cl(i, 0, n - 1)], P = [], N = closed ? n : n - 1; for (let i = 0; i < N; i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); for (let k = 0; k < 24; k++) { const u = k / 24, u2 = u * u, u3 = u2 * u; P.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u3))) } } P.push(closed ? P[0].slice() : g(n - 1).slice()); const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const len = L[L.length - 1];
  return { len, at(s) { if (closed) s = (s % len + len) % len; if (s <= 0) { const d = Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0]); return [P[0][0] + Math.cos(d) * s, P[0][1] + Math.sin(d) * s, d] } if (s >= len) { const e = P.length - 1, d = Math.atan2(P[e][1] - P[e - 1][1], P[e][0] - P[e - 1][0]); return [P[e][0] + Math.cos(d) * (s - len), P[e][1] + Math.sin(d) * (s - len), d] } let a = 0, b = L.length - 1; while (b - a > 1) { const m = a + b >> 1; if (L[m] <= s) a = m; else b = m } const u = (s - L[a]) / (L[b] - L[a] || 1); return [mix(P[a][0], P[b][0], u), mix(P[a][1], P[b][1], u), Math.atan2(P[b][1] - P[a][1], P[b][0] - P[a][0])] } } }
// 趁空先算一点：warm(画一帧, 最多几毫秒) 没算完就先放下，返回 false，下回接着算
let stopAt = 0, ran = 0; const LATER = {}; function warm(fn, ms) { stopAt = performance.now() + ms; ran = 0; try { fn(); return true } catch (e) { if (e !== LATER) throw e; return false } finally { stopAt = 0; Z = [] } }
// 自己写的长算法也能分几口算：slow(function* () { for (…) { yield; … } return 结果 }) → 返回一个函数，要用时算完，趁空时算几步歇一下
function slow(gen) { let it, val, done = 0; return () => { if (done) return val; it = it || gen(); for (; ;) { if (stopAt && ++ran > 3 && performance.now() > stopAt) throw LATER; const r = it.next(); if (r.done) { done = 1; return val = r.value } } } }
// 一步步跑、边跑边存：step(状态, 时间) 每 1/60 秒走一步，返回要记的数组；at(t) 要哪一刻就先跑到哪一刻，跑过的不再跑，开头就不会卡一下
// 取出来的数会在前后两步之间取中间值；“几秒死的”这种一下子跳过去的数用 g.raw(k)，不然死的那一步会空一下
function record(dur, init, step) { const n = Math.ceil(dur * 60) + 2, out = [], upto = k => { for (let i = out.length; i <= k && i < n; i++) { if (stopAt && ++ran > 3 && performance.now() > stopAt) throw LATER; out.push(Float32Array.from(step(init, i / 60, 1 / 60))) } }; return t => { const f = cl(t * 60, 0, n - 1.001), i = f | 0, u = f - i; upto(i + 1); const a = out[i], b = out[i + 1], g = k => a[k] + (b[k] - a[k]) * u; g.raw = k => a[k]; return g } }

// 一大群怪：自己互相挤开，往 goal 涌，绕开墙。第一次用的时候才算，算完记住。
// o＝{ n, dur 算到几秒, spawn(i)→{k,x,y,ph,…}, goal(t,i,m)→[x,y], speed(t,i,m)→每秒几像素, gap 挨多近(默认 12.6), walls(t)→[[x,y,半径],…], kill(t,i,x,y,m)→真就死 }
// 用法：const S = swarm({...}); S(t) → 数组，每只 {i,k,ph,x,y,dead(几秒死的,0＝活着),flip,m}
function swarm(o) { const N = o.n, M = [], gap = o.gap || 12.6; for (let i = 0; i < N; i++) M.push(o.spawn(i)); let TR = null; const run = () => record(o.dur, M.map(m => ({ x: m.x, y: m.y, f: 0, dead: 0 })), (S, t, dt) => { const w = o.walls ? o.walls(t) : [], out = new Float32Array(N * 4); for (let i = 0; i < N; i++) { const a = S[i], m = M[i]; if (!a.dead) { const g = o.goal(t, i, m, a), dx = g[0] - a.x, dy = g[1] - a.y, d = Math.hypot(dx, dy) || 1, v = o.speed(t, i, m) * Math.min(1, d / 12); let vx = dx / d * v, vy = dy / d * v; for (let j = 0; j < N; j++) if (j !== i && !S[j].dead) { const ex = a.x - S[j].x, ey = (a.y - S[j].y) * 1.22; if (Math.abs(ex) < gap && Math.abs(ey) < gap) { const e = Math.hypot(ex, ey) || .1; if (e < gap) { const f = (gap - e) * 9; vx += ex / e * f; vy += ey / e * f } } } for (const [wx, wy, r] of w) { const ex = a.x - wx, ey = a.y - wy, e = Math.hypot(ex, ey) || .1; if (e < r) { const f = (r - e) * 11; vx += ex / e * f; vy += ey / e * f } } a.x += vx * dt; a.y += vy * dt; if (Math.abs(vx) > 4) a.f += ((vx < 0 ? 1 : 0) - a.f) * .12; if (o.kill && o.kill(t, i, a.x, a.y, m)) a.dead = Math.max(t, .001) } out[i * 4] = a.x; out[i * 4 + 1] = a.y; out[i * 4 + 2] = a.f; out[i * 4 + 3] = a.dead } return out });
  return t => { const g = (TR || (TR = run()))(Math.min(t, o.dur)), l = []; for (let i = 0; i < N; i++) { const dd = g.raw(i * 4 + 3); l.push({ i, m: M[i], k: M[i].k, ph: M[i].ph || 0, x: g(i * 4), y: g(i * 4 + 1), flip: g(i * 4 + 2) > .5, dead: dd > .0005 ? dd : 0 }) } return l } }

// ---- 桌布。每种打法换个颜色 ----
const FELT = {
  green: null,
  blue: { tb0: ['#0a1030', '#101c44'], tb1: ['#0e163c', '#17285c'], tb2: ['#141f4c', '#1f3674'], tb3: ['#1d2d62', '#2f4c94'], tb4: ['#2c4382', '#4a70bc'] },
  plum: { tb0: ['#160a2a', '#261238'], tb1: ['#1e1038', '#371a4e'], tb2: ['#281748', '#4a2566'], tb3: ['#36225c', '#643684'], tb4: ['#4a327a', '#8a50a8'] },
  wood: { tb0: ['#170d18', '#2e1410'], tb1: ['#1f1320', '#4a2416'], tb2: ['#2a1a28', '#66351c'], tb3: ['#372434', '#824826'], tb4: ['#4c3444', '#a86434'] },
  teal: { tb0: ['#04161e', '#082c34'], tb1: ['#06202a', '#0d3e48'], tb2: ['#0a2c38', '#14545e'], tb3: ['#103c4a', '#206e76'], tb4: ['#1a5464', '#38949a'] },
  slate: { tb0: ['#0a0a16', '#14121e'], tb1: ['#101022', '#201d30'], tb2: ['#17172e', '#2e2a44'], tb3: ['#20203e', '#3f3a5c'], tb4: ['#30305a', '#5a5480'] },
};
let bgK = {}, feltK = null; // 桌布只画一次，颜色换了才重算
function felt(k = 'green') { if (k !== feltK) { D.palette({ set: FELT[k] || {} }); feltK = k } if (!bgK.a || bgK.w !== D.W || bgK.h !== D.H) { D.begin(); D.rect(0, 0, D.W, D.H, C.tb2); for (let y = 0; y < D.H; y++) for (let x = 0; x < D.W; x++) { const v = H((x >> 1) + (y >> 1) * 997); if (v > .93) D.px(x, y, C.tb3); else if (v < .07) D.px(x, y, C.tb1); if ((x + y * 2) % 12 === 0 && (y & 1)) D.px(x, y, C.tb1) } for (let j = 0; j < 12; j++) for (let i = 0; i < 6; i++) { const x = i * 56 + (j & 1) * 28 - 6, y = j * 52 + 20, m = D.mas('pip' + (i + j & 3)); for (let b = 0; b < m.h * 2; b++) for (let a = 0; a < m.w * 2; a++) if (m.d[(b >> 1) * m.w + (a >> 1)] && (a + b & 1)) D.px(x + a, y + b, C.tb3) } bgK = { a: D.grab(), w: D.W, h: D.H } } D.begin(bgK.a) }

// ---- 字和手 ----
// 小牌子：黑底一行字（给一串就是好几行），尾巴指着 (x,y)。o＝{c 字色（一行一个也行）, edge 边色, up 牌子在点上头(默认)还是下头 up:-1, u 出现了多久}
function tag(s, x, y, o = {}) { if (o.u != null && o.u <= 0) return; const ls = [].concat(s), cs = [].concat(o.c || 'wht'), k = o.u == null ? 1 : pop(o.u, .25), w = Math.max(...ls.map(e => D.tw(e))) + 10, h = 4 + 13 * ls.length, dir = o.up || 1; if (o.u != null && o.u < .06) return; const X = cl(R(x - w / 2 + (o.dx || 0)), 3, D.W - w - 3), Y = cl(R(y - (dir > 0 ? h + 6 : -6) - (k - 1) * 8), 4, D.H - h - 6), ed = C[o.edge || 'fa3']; D.rect(X + 1, Y - 1, w - 2, h + 2, C.ink, 1); D.rect(X - 1, Y + 1, w + 2, h - 2, C.ink, 1); D.rect(X, Y, w, h, C.ink, 1); D.rect(X + 1, Y, w - 2, 1, ed, 1); D.rect(X + 1, Y + h - 1, w - 2, 1, ed, 1); D.rect(X, Y + 1, 1, h - 2, ed, 1); D.rect(X + w - 1, Y + 1, 1, h - 2, ed, 1); D.rect(X + 1, Y + 1, w - 2, h - 2, C.nv1, 1); if (!o.notail) for (let i = 0; i < 4; i++) { const yy = dir > 0 ? Y + h - 1 + i : Y - i, xx = cl(R(x), X + 6, X + w - 7); D.rect(xx - 4 + i, yy, 9 - i * 2, 1, ed, 1); if (i < 3) D.rect(xx - 3 + i, yy, 7 - i * 2, 1, C.nv1, 1) } ls.forEach((e, i) => D.text(e, X + 5, Y + 3 + i * 13, C[cs[Math.min(i, cs.length - 1)]], 0)) }
// 大招名字：u＝出现了多久。砸下来、抖一下、停住，到 d 秒缩掉
function word(s, sty, px, x, y, u, d = 1.1, f = 'ma') { if (u < 0 || u > d) return; const n = W.img(s, px, sty, f), m = D.mas(n), k = u < .09 ? mix(Math.min(2.3, Math.max(1.15, (VW - 8) / m.w)), .92, E.in(u / .09)) : u > d - .14 ? 1 - seg(u, d - .14, d) * .9 : pop(u - .09 + .001, .16) || 1; D.spr(n, x + (u > .09 && u < .22 ? Math.sin(u * 140) * 2 : 0), y, { ax: m.w / 2, ay: m.h / 2, sc: k, rot: -.05, top: 1 }) }
// 手指：指尖在 (x,y)。press＝按下去 0..1；tr＝拖出来的尾巴 [[x,y],…]（旧的在前）
function finger(x, y, o = {}) { if (o.tr) { const p = o.tr; for (let i = 1; i < p.length; i++) { const u = i / p.length; D.line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], Math.max(1, R(u * 5)), u > .7 ? C.wht : u > .4 ? C.p1 : C.gry, 1) } } F.finger(x, y, { sc: 1.3, ...o }) }

// ---- 停顿和慢动作 ----
// clock([[什么时候停, 停多久],…], 画面一共多长, [[从, 到, 几倍速],…])：把真时间换成画面里的时间；.len 是连停顿、慢动作一共多长
function clock(stops, len, slow = []) { const dt = 1 / 240, tab = [0], st = stops.slice().sort((a, b) => a[0] - b[0]); let t = 0, k = 0, hold = 0; while (t < len && tab.length < 20000) { if (hold > 0) { hold -= dt; tab.push(t); continue } let v = 1; for (const [a, b, q] of slow) if (t >= a && t < b) v = q * 1; const n = Math.min(len, t + dt * v); if (k < st.length && n >= st[k][0]) hold = st[k++][1]; t = n; tab.push(t) } const f = rt => { const i = cl(rt / dt, 0, tab.length - 1.001), a = i | 0; return tab[a] + (tab[a + 1] - tab[a]) * (i - a) }; f.len = (tab.length - 1) * dt; return f }
// 震：hits=[[时间, 多大],…]
function shake(t, hits) { let v = 0; for (const [a, k] of hits) if (t >= a) v = Math.max(v, k * Math.exp(-9 * (t - a))); D.shx = v > .4 ? R(Math.sin(t * 91) * v) : 0; D.shy = v > .4 ? R(Math.cos(t * 73) * v * .7) : 0 }
const flash = (t, hits) => { let v = 0; for (const [a, k] of hits) if (t >= a && t < a + .12) v = Math.max(v, k * (1 - (t - a) / .12)); return v };
root.Kit = { VW, VH, TAU, H, R, cl, mix, seg, E, spring, pop, kick, tex, basis, card, guy, man, at, flush, mob, bits, paper, coins, wave, boom, slash, chop, rope, road, record, slow, warm, swarm, felt, FELT, tag, word, finger, clock, shake, flash, GOO, GY, DIM, SLEEP, MX, MY };
})(window);
