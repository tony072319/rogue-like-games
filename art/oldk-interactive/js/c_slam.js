'use strict';
// 不看就砸：手里的牌扣着就往怪堆里砸。没看过的还烧着火，劲翻倍；掀过一角火就灭了，劲小一半。砸在谁旁边就跟谁凑一手。
(function (root) {
const { TAU, H, R, cl, mix, seg, E, pop, basis, card, guy, at, flush, mob, bits, paper, coins, chop, rope, record, felt, tag, word, finger, clock, shake, flash } = root.Kit, D = root.Draw, C = D.C, F = root.Foe, A = root.Army, B = root.Big, TL = root.Tile;

// ---- 谁站哪儿、什么时候干什么（t＝画面里的时间；rt＝真时间，连停顿和慢动作都算上）----
const K = { r: 13, s: 0 }, D4 = { r: 4, s: 3 }, HQ = { r: 12, s: 1 }, C2 = { r: 2, s: 2 };
const RED = [[3, 66, 238], [7, 100, 276], [9, 152, 272], [11, 184, 232]].map(([r, x, y]) => ({ r, s: 1, x, y }));
const G = [126, 226], P1 = [42, 194], OFF = [27, 258], P3 = [186, 168], KP = [120, 330], HAND = [[55, 402, -.09], [120, 405, 0], [185, 402, .09]];
const T = { take1: .5, peek: 1.28, shut: 1.97, toss1: 2.1, hit1: 2.25, open1: 2.39, man1: 2.6, take2: 2.6, up2: 2.86, mull: 2.87, pick: 3.39, drop: 3.54, slam: 3.66, flip: 4.28, lit: 4.58, word: 4.74, x2: 5.04, b: [5.3, 5.5, 5.68, 5.84, 6.02], van: 6.28, join: 6.34, take3: 6.72, toss3: 7.41, hit3: 7.57, open3: 7.71, man3: 7.97, leave: 8.72, end: 9.83 }, TB = T.b[4];
const clk = clock([[T.hit1 + .03, .06], [T.slam + .035, .18], ...T.b.map((b, k) => [b + .03, k < 4 ? .035 : .12]), [T.hit3 + .03, .06]], T.end, [[T.peek + .1, T.toss1, .55], [T.mull, T.pick, .235], [T.pick, T.drop, .5], [T.take3 + .3, T.toss3 - .02, .6], [T.man3 + .3, T.leave, .72]]); // 慢下来的几处都是给人看清字
const r = t => { let a = 0, b = clk.len; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (clk(m) < t) a = m; else b = m } return b }; // 画面时间 → 真时间
const RT = {}; for (const k in T) RT[k] = k === 'b' ? T.b.map(r) : r(T[k]);
// 一串“什么时候到哪儿”：[时间, x, y, 怎么过来]
const track = ks => q => { const n = ks.length; if (q <= ks[0][0]) return ks[0].slice(1, 3); for (let i = 1; i < n; i++) if (q < ks[i][0]) { const a = ks[i - 1], b = ks[i], u = (b[3] || E.io)(seg(q, a[0], b[0])); return [mix(a[1], b[1], u), mix(a[2], b[2], u)] } return ks[n - 1].slice(1, 3) };
const bez = (a, b, c, u) => [0, 1].map(k => (1 - u) * (1 - u) * a[k] + 2 * u * (1 - u) * b[k] + u * u * c[k]);

// ---- 怪：从上一遍的结尾就开始往里走，所以首尾天生接得上 ----
const PRE = T.end - T.van, N = 142, VN = 16, SN = 40, M = [], DIE = new Float32Array(N), HOW = [], CUT = RED.map(() => []);
for (let i = 0; i < N; i++) {
  const a = H(i * 7 + 3), b = H(i * 11 + 5), c = H(i * 13 + 7), d = H(i * 23 + 9), e = H(i * 29 + 4), van = i < VN, side = van || i >= VN + SN ? 0 : i & 1 ? 1 : -1, m = { k: a < .4 ? 'worm' : a < .74 ? 'fire' : a < .9 ? 'ink' : 'moth', ph: H(i * 17 + 2), v: 60 + H(i * 19) * 22, van, side };
  if (van) { const l = i & 1 ? 1 : -1, w = i >> 1; m.ox = P3[0] + l * (31 + (w & 1) * 15 + d * 4); m.oy = P3[1] + 6 - (w >> 1) * 13 + e * 4; m.px = P3[0] + (d - .5) * 36; m.py = P3[1] + (e - .5) * 26 } // 右上角那一小撮：先挤成一堆，挨了砸就散开围着笑
  else if (side) { m.ox = side < 0 ? mix(-24, 36, b) : mix(204, 264, b); m.oy = mix(146, 344, (i + c) / SN % 1) } else { m.ox = mix(4, 236, b); m.oy = mix(-190, 156, (i + c) / (N - VN - SN) * 7 % 1); if (m.oy > 60 && m.ox > 140) m.oy -= 70 }
  const j = i * 5 % 17; // 打起来以后往哪儿挤
  m.g = van ? [mix(196, 232, d), mix(150, 214, e)] : side ? (j < 7 ? [120 + side * mix(24, 58, d), mix(316, 340, e)] : [120 + side * mix(70, 108, d), mix(216, 330, e)]) : j < 7 ? [G[0] + (d - .5) * 84, G[1] - 10 + (e - .5) * 52] : j < 9 ? [mix(112, 140, d), mix(290, 304, e)] : j < 12 ? [mix(66, 186, d), mix(150, 196, e)] : [mix(10, 230, d), mix(86, 170, e)];
  if (side && (i >> 1) % 3 === 0) m.g = side < 0 ? [mix(16, 104, d), mix(350, 402, e)] : [mix(104, 152, d), mix(350, 402, e)]; // 手里的牌少了，底下空出来的地方也有怪爬过来
  M.push(m);
}
// 离左边落点最近的几只：先凑到圈里去，第一下砸下来正好压个正着
const PIT = [[0, 0], [13, 0], [-13, 0], [6, 11], [-6, 11], [6, -11], [-6, -11], [19, 11]]; M.map((m, i) => [m.van ? 1e4 : Math.hypot(m.ox - P1[0], m.oy - P1[1]), i]).sort((a, b) => a[0] - b[0]).slice(0, PIT.length).forEach(([, i], k) => { M[i].pit = [P1[0] + PIT[k][0], P1[1] + PIT[k][1]] });
const FAR = [[0, 0], [.1, 0], [.9, 1], [T.leave - T.van, 1], [PRE, 2]], gap = (m, s) => { let q = 0; for (let i = 1; i < FAR.length; i++) q = s >= FAR[i][0] ? FAR[i][1] : s > FAR[i - 1][0] ? mix(FAR[i - 1][1], FAR[i][1], seg(s, FAR[i - 1][0], FAR[i][0])) : q; const a = m.side ? 66 : 172, b = m.side ? 16 : 64; return q < 1 ? mix(a, b, q) : mix(b, 0, q - 1) }; // 离开场那一刻的位置还差多远
const crab = t => [mix(292, 208, E.out(seg(t, .3, 1.9))), 306];
let TR; const sim = () => TR || (TR = record(PRE + T.slam + .02, M.map(m => m.van ? { x: m.px + 40 + m.ph * 30, y: m.py - 170 - m.ph * 60, f: 0 } : { x: m.ox + m.side * 62, y: m.oy - (m.side ? 0 : 172), f: 0 }), (S, s, dt) => {
  const t = s - PRE, lt = s + T.van, cool = S.cool || (S.cool = [0, 0, 0, 0]), o = new Float32Array(N * 3), W = RED.map(c => [c.x, c.y - 6, 20]); W.push([KP[0], KP[1] - 8, 25]);
  if (t < 0) { W.push([OFF[0], OFF[1] - 8, 20]); if (lt > T.hit3) W.push([P3[0], P3[1] - 8, 30]); if (lt > T.leave - .6) W.push([227, 240, 18], [222, 334, 18], [22, 324, 18]) } else { const c = crab(t); W.push([c[0], c[1] - 10, 30]); if (t < T.slam) W.push([G[0], G[1] + 2, 33]); if (t > T.hit1) W.push([P1[0], P1[1] - 6, 30 * (1 - seg(t, T.hit1 + .1, T.man1))]); if (t > T.hit1 - .4) W.push([OFF[0], OFF[1] - 6, 23]) }
  for (let i = 0; i < N; i++) { const a = S[i], m = M[i]; if (!DIE[i]) {
    let gx, gy, v; if (t < 0) { if (m.van) { const w = lt < T.hit3; gx = w ? m.px : m.ox; gy = w ? m.py : m.oy; v = w ? 330 : lt < T.hit3 + .24 ? 460 : 120 } else { const w = gap(m, s); gx = m.ox + m.side * w; gy = m.oy - (m.side ? 0 : w); v = 190 } } else if (m.pit && t < T.hit1) { gx = m.pit[0]; gy = m.pit[1]; v = m.v * 1.5 } else { gx = m.g[0]; gy = m.g[1]; v = m.v * 1.12 }
    const dx = gx - a.x, dy = gy - a.y, d = Math.hypot(dx, dy) || 1, q = v * Math.min(1, d / (t < 0 ? 22 : 12)); let vx = dx / d * q, vy = dy / d * q;
    for (let j = 0; j < N; j++) if (j !== i && !DIE[j]) { const ex = a.x - S[j].x, ey = (a.y - S[j].y) * 1.22; if (ex < 12.6 && ex > -12.6 && ey < 12.6 && ey > -12.6) { const e = Math.hypot(ex, ey) || .1; if (e < 12.6) { const f = (12.6 - e) * 9; vx += ex / e * f; vy += ey / e * f } } }
    for (const [wx, wy, wr] of W) { const ex = a.x - wx, ey = a.y - wy, e = Math.hypot(ex, ey) || .1; if (e < wr) { const f = (wr - e) * 12; vx += ex / e * f; vy += ey / e * f } }
    a.x += vx * dt; a.y += vy * dt; if (Math.abs(vx) > 5) a.f += ((vx < 0 ? 1 : 0) - a.f) * .12 } o[i * 3] = a.x; o[i * 3 + 1] = a.y; o[i * 3 + 2] = a.f }
  const kill = (i, how) => { DIE[i] = s; HOW[i] = how }, near = (x, y, rx, n) => { const l = []; for (let i = 0; i < N; i++) if (!DIE[i]) { const e = Math.hypot(S[i].x - x, (S[i].y - y) * 1.3); if (e < rx) l.push([e, i]) } return l.sort((p, q) => p[0] - q[0]).slice(0, n).map(e => e[1]) };
  if (t >= T.hit1 && !S.h1) { S.h1 = 1; for (const i of near(P1[0], P1[1], 34, 6)) kill(i, 'flat') }
  if (lt >= T.hit3 && !S.h3) { S.h3 = 1; for (const i of near(P3[0], P3[1], 60, 2)) kill(i, 'flat') }
  if (t > .2 && t < T.slam - .1) RED.forEach((c, g) => { if (t < cool[g]) return; const l = near(c.x, c.y - 4, 27, 1); if (!l.length) return; const i = l[0]; kill(i, H(i) > .5 ? 'cut' : 'pop'); CUT[g].push([t, Math.atan2(S[i].y - c.y, S[i].x - c.x)]); cool[g] = t + .3 + H(i * 3) * .22 });
  return o }));
// 大砸那一刻谁在哪：近的压扁，远的一圈一圈分给五下
const X2 = [193, 92], RF = 90; let FIN; const fin = () => { if (FIN) return FIN; const g = sim()(PRE + T.slam), L = []; for (let i = 0; i < N; i++) { if (DIE[i]) continue; const x = g(i * 3), y = g(i * 3 + 1), d = Math.hypot(x - G[0], (y - G[1]) * 1.25); L.push({ i, x, y, d, f: g(i * 3 + 2) > .5, a: Math.atan2(y - G[1], x - G[0]), g: -1 }) }
  const far = L.filter(e => e.d >= RF).sort((a, b) => a.d - b.d); far.forEach((e, j) => { const q = j / far.length; e.g = q < .1 ? 0 : q < .25 ? 1 : q < .46 ? 2 : q < .72 ? 3 : 4 }); L.ring = [0, 1, 2, 3, 4].map(k => { const l = far.filter(e => e.g === k); return l.length ? l[l.length - 1].d : 90 + k * 34 }); return FIN = L };

// ---- 自己画的小图 ----
const spr = (n, rows, key) => D.make('sl_' + n, rows[0].length, rows.length, p => rows.forEach((q, y) => { for (let x = 0; x < q.length; x++) if (key[q[x]]) p(x, y, C[key[q[x]]]) }));
spr('star', ['...k...', '..kyk..', 'kkkYkkk', 'kyYYYyk', '.kYYYk.', '.kykyk.', '.kk.kk.'], { k: 'ink', y: 'fa3', Y: 'fa4' });
spr('coin', ['..kkk..', '.kGGgk.', 'kGgkgqk', '.kggqk.', '..kkk..'], { k: 'ink', G: 'g2', g: 'g1', q: 'g0' });
spr('sweat', ['..k..', '.kck.', '.kck.', 'kcCck', 'kccck', '.kkk.'], { k: 'ink', c: 'cy2', C: 'wht' });
// 牌兵的新姿势：拍下来挂在 guy 认得的名字上
const pose = (c, nm, fn) => { const n = 'mn' + c.r + '_' + c.s + nm; if (D.has(n)) return; D.snap(n + 'a', 72, 64, fn); D.MAS[n] = { w: 72, h: 64, s: 4, d: TL.x2(TL.x2(D.MAS[n + 'a'].d, 72, 64), 144, 128) } };
const arm = (pts, c) => { for (const [w, q] of [[4, C.ink], [2, c]]) for (let i = 1; i < pts.length; i++) D.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, q) }, fist = (x, y) => D.spr('fistU', x, y, { ax: 2, ay: 3 });
// 撕掉一个角：从 (x,y) 往里缺一块，边上留一道毛茬
const rip = (x, y, dx, dy, n, sd) => { for (let j = 0; j < n; j++) { const l = n - j + (H(sd + j * 7) * 2.6 | 0); for (let i = 0; i < l; i++) D.px(x + dx * i, y + dy * j, i > l - 2 ? C.ink : i > l - 3 && j ? C.p0 : 0) } };
// 砸空了的梅花2：大牌也缺一角、裂一道
function torn() { const n = 'fc2_2Bsltorn'; if (D.has(n)) return; const m = D.mas(B.face(2, 2, 1)), q = m.s, d = m.d.slice(), put = (x, y, c) => { for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) d[(y * q + j) * m.w * q + x * q + i] = c };
  for (let y = 0; y < 80; y++) for (let x = 0; x < 58; x++) { const a = 57 - x + y - 17 - H(y * 3 + 1) * 5, b = x + 79 - y - 11 - H(y * 5 + 2) * 4, e = Math.min(a, b); if (e < -2) put(x, y, 0); else if (e < -1) put(x, y, C.ink); else if (e < 1.5) put(x, y, C.p0) }
  const L = [[41, 15], [35, 24], [40, 33], [33, 43], [37, 52], [31, 60]]; for (let i = 1; i < L.length; i++) for (let k = 0; k <= 12; k++) { const x = R(mix(L[i - 1][0], L[i][0], k / 12)), y = R(mix(L[i - 1][1], L[i][1], k / 12)); put(x, y, C.ink); if (i < 4) put(x + 1, y, C.p0) } D.MAS[n] = { ...m, d } }
function poses() { torn();
  pose(D4, 'slshrug', () => { A.draw(D4, 36, 58, { t: 0, ph: 0, noshadow: 1, noarm: 1 }); for (const k of [-1, 1]) { arm([[36 + k * 9, 36], [36 + k * 14, 40], [36 + k * 17, 34]], C.di); D.rect(36 + k * 18 - 3, 30, 7, 4, C.ink); D.rect(36 + k * 18 - 2, 31, 5, 2, C.s2) } });
  pose(K, 'slhug', () => { A.draw(K, 36, 58, { t: 0, ph: 0, noshadow: 1, noarm: 1 }); for (const k of [-1, 1]) { arm([[36 + k * 11, 33], [36 + k * 17, 26], [36 + k * 9, 17]], C.c2); fist(36 + k * 8, 16) } });
  pose(C2, 'slsit', () => { A.draw(C2, 36, 62, { t: 0, ph: 0, noshadow: 1, noarm: 1 }); D.rect(0, 58, 72, 6, 0); rip(45, 32, -1, 1, 8, 3); rip(27, 57, 1, -1, 5, 9); for (const [a, b, c, d] of [[45, 45, 42, 47], [42, 47, 43, 50], [43, 50, 41, 53]]) D.line(a, b, c, d, 1, C.ink); for (const k of [-1, 1]) { arm([[36 + k * 9, 42], [36 + k * 14, 48], [36 + k * 15, 55]], C.cb); fist(36 + k * 15, 56); D.spr('boot', 36 + k * 11, 58, { ax: 3, flip: k < 0 }) } });
}
// 掀牌角：红背的大牌，右下角翻起来 d 格，art(a,b) 给出翻过来那一面画什么
const dark = D.swap({ c2: 'c1', c1: 'c0', p2: 'p0', g1: 'g0' });
function peel(cx, cy, roll, sc, d, art, cold) {
  const m = D.mas('bkB'), c = Math.cos(roll), s = Math.sin(roll), hw = 29 * sc, hh = 40 * sc, ex = Math.ceil(Math.abs(hw * c) + Math.abs(hh * s)) + 3, ey = Math.ceil(Math.abs(hw * s) + Math.abs(hh * c)) + 3;
  for (let k = 2; k >= 0; k--) for (let Y = R(cy - ey); Y <= cy + ey; Y++) for (let X = R(cx - ex); X <= cx + ex; X++) { const x = X + .5 - cx, y = Y + .5 - cy + k * sc * .9, i = (x * c + y * s) / sc + 29, j = (-x * s + y * c) / sc + 40; if (i < 0 || j < 0 || i >= 58 || j >= 80) continue; const e = 58 - i + 80 - j; if (e < d) continue; let q = m.d[(j * 4 | 0) * 232 + (i * 4 | 0)]; if (!q) continue; if (cold) q = dark[q];
    if (k) { D.px(X, Y, k > 1 ? C.ink : C.p0, 1); continue } const a = i - 58 + d, b = j - 80 + d;
    if (d > 2) { if (a >= 0 && b >= 0) { const w = d - a - b; q = a < 1.1 || b < 1.1 || w < 1.1 ? C.ink : (art && art(a, b)) || (w < 3 ? C.p0 : w < 7 ? C.p1 : a < 2.4 || b < 2.4 ? C.wht : C.p2) } else if (a > -4 && b > -4 && a + b < d) q = dark[q] } D.px(X, Y, q, 1) }
}
const pip4 = (a, b) => { const N = D.mas(B.num(4)), i = a - 4 | 0, j = b - 4 | 0; if (a >= 4 && b >= 4 && i < N.w && j < N.h && N.d[j * N.w + i]) return C.di; const x = a - 20 | 0, y = b - 6 | 0, m = D.mas('mp3'); return a >= 20 && b >= 6 && x < 9 && y < 9 ? m.d[y * 9 + x] : 0 }; // 大大的 4，旁边一颗方块
// 牌边上烧着的火：没看过的牌才有。k＝烧多旺
function blaze(cx, cy, o, sc, k, t) { // o＝牌的 yaw、lean、roll，跟画牌用同一套，火就贴着牌边
  if (k < .05) return; const { U, V } = basis(o.yaw || 0, o.lean || 0, o.roll || 0); let n = 0;
  const lick = (i, j, w) => { n++; const x = cx + (i * U[0] + j * V[0]) * sc, y = cy + (i * U[1] + j * V[1]) * sc, a = Math.sin(n * .55 + t * 13), b = Math.sin(n * 1.27 - t * 19), h = k * w * (7 + 5 * a + 4 * b); if (h < 1) return; for (let q = 0; q < h; q++) { const u = q / h; D.rect(x + Math.sin(q * .5 + t * 11 + n * .4) * u * 1.6 - 1, y - q, u > .55 ? 1 : 2, 1, u < .3 ? C.fa4 : u < .58 ? C.fa3 : u < .82 ? C.fa2 : C.fa1, 1) } };
  for (let j = 38; j > -39; j -= 2.2) { lick(-29.5, j, .55); lick(29.5, j, .55) } for (let i = -29; i <= 29; i += 1.7) lick(i, -39, 1.15);
}
// 扣着的大牌：两面都当背面画，空中翻跟头也不会漏底
function shut(x, y, o = {}) { const b = basis(o.yaw || 0, o.lean || 0, o.roll || 0); card({ r: 2, s: 0 }, x, y, { big: 1, mid: 1, noshadow: 1, ...o, back: b.U[0] * b.V[1] - b.U[1] * b.V[0] > 0 ? 1 : 0 }) }
const cast = (x, y, w, u) => { for (let j = -4; j <= 4; j++) { const k = w * Math.sqrt(1 - j * j / 18); D.dith(x - k, y + j * w / 26, k * 2, Math.ceil(w / 26), C.tb0, u) } }; // 牌在地上的影子
// 热气：几根扭着往上飘的线
function steam(x, y, u, w, n) { for (let i = 0; i < n; i++) { const q = (u * 1.3 + i * .37) % 1, X = x + (i - (n - 1) / 2) * w / (n - 1), L = 20 * Math.sin(Math.min(1, q * 1.25) * 3.14); for (const [d, c] of [[1, C.ink], [0, C.wht]]) for (let k = 0; k < L; k++) { const v = q * 38 + k; D.rect(X + Math.sin(v * .34 + i * 2) * 3.4 - 1 - d, y - v - d, 3 + d * 2, 1 + d * 2, c, 1) } } }
// 落点圈：多大＝劲多大。hot＝没看过（火色），看过就变冷、缩一半
function aim(x, y, rr, q, hot) { if (rr < 4) return; const n = Math.max(8, R(rr / 4.6)), [c0, c1] = hot ? [C.fa4, C.fa2] : [C.cy3, C.cy1]; for (const [w, c, g] of [[4, C.ink, 0], [2, c1, 1], [1, c0, 0]]) for (let i = 0; i < n; i++) { let p = null; for (let k = 0; k <= 5; k++) { const a = ((i + k * .115) / n + q * .1) * TAU, e = [x + Math.cos(a) * rr, y + Math.sin(a) * rr * .63 + g]; if (p) D.line(p[0], p[1], e[0], e[1], w, c, 1); p = e } } }
// 圈缩小了：原来那一圈留个灰影子，几个小箭头从大圈挤到小圈，一眼看出小了一半
function shrink(x, y, r0, r1, u) { if (u < 0 || u > .75) return; const q = E.io(seg(u, 0, .3)); for (let i = 0; i < 30; i++) { if (H(i * 5) < seg(u, .4, .75)) continue; const a = i / 30 * TAU; D.rect(x + Math.cos(a) * r0 - 1, y + Math.sin(a) * r0 * .63 - 1, 2, 2, C.p0, 1) }
  if (u < .5) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const r = mix(r0, r1 + 5, q) + 3, X = x + dx * r, Y = y + dy * r * .63; if (X < 8) continue; for (const [w, c] of [[5, C.ink], [2, C.wht]]) for (const k of [-1, 1]) D.line(X, Y, X + dx * 5 + dy * k * 5, Y + dy * 5 + dx * k * 5, w, c, 1) } }
// 火“噗”地灭了：一圈小烟团从牌边上冒出来，再崩几点火星
function snuff(x, y, sc, u) { if (u < 0) return; for (const [i, j, k, w] of [[0, -44, .74, 0], [-25, -37, .58, .03], [25, -37, .58, .03], [-33, -6, .46, .06], [33, -6, .46, .06]]) poof(x + i * sc, y + j * sc, u - w, k, .62); bits(x, y - 42 * sc, u, 12, 7, [C.fa3, C.fa2, C.gry], 74, .4) }
// 手里空出来的位子：桌上一圈虚线，看得出少了哪张
function slot(x, y, a) { const c = Math.cos(a), s = Math.sin(a), at = (i, j) => [x + i * c - j * s, y + i * s + j * c]; for (const [a0, b0, a1, b1] of [[-25, -38, 25, -38], [28, -35, 28, 38], [-28, -35, -28, 38]]) { const n = Math.round(Math.hypot(a1 - a0, b1 - b0) / 8); for (let k = 0; k < n; k++) { const p = at(mix(a0, a1, k / n), mix(b0, b1, k / n)), q = at(mix(a0, a1, (k + .55) / n), mix(b0, b1, (k + .55) / n)); D.line(p[0], p[1], q[0], q[1], 2, C.tb4) } } }
// 一圈光：从 r0 冲到 r1，不从牌面上冒出来
const ring = (x, y, u, d, r0, r1, cols, w, sq = .68) => { if (u < 0 || u > d) return; const q = E.out(u / d), k = Math.max(1, R(w * (1 - u / d))); for (let i = 0; i < k; i++) D.ring(x, y, Math.max(1, mix(r0, r1, q) - i), 1, C[cols[Math.min(cols.length - 1, i * cols.length / k | 0)]], 1, sq) };
// 四周暗下来，只留中间一块亮
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function gloom(cx, cy, r0, r1, k) { if (k <= .01) return; const P = D.raw().T; let i = 0; for (let y = 0; y < 424; y++) { const dy = (y - cy) * 1.1, b = (y & 3) * 4; for (let x = 0; x < 240; x++, i++) { const d = Math.sqrt((x - cx) * (x - cx) + dy * dy); if (d > r0 && BAY[b + (x & 3)] < Math.min(1, (d - r0) / (r1 - r0)) * k * 16) P[i] = C.ink } } }
// 喊出来的声音：啪、砰
function shout(tx, x, y, u, d, o = {}) { if (u < 0 || u > d) return; const n = root.Word.img(tx, o.px || 30, o.c || 'white', o.f || 'kl', { fat: o.fat }), m = D.mas(n), k = u < .07 ? mix(Math.min(1.9, 2 * Math.min(x - 3, 237 - x) / m.w), .94, u / .07) : u > d - .09 ? 1 - seg(u, d - .09, d) : pop(u - .069, .16); D.spr(n, x + (u < .16 ? Math.sin(u * 150) * 1.5 : 0), y - u * 8, { ax: m.w / 2, ay: m.h / 2, sc: k, rot: o.rot || 0, top: 1 }) }
// 一团炸开的火：白心、黄、橙、红边，尖角有长有短，再从中间空掉
function pow(x, y, u, r, sd) {
  if (u < 0 || u > .46) return; const r0 = r * (.3 + .7 * E.out(Math.min(1, u / .1))), h = r * 1.35 * E.io(seg(u, .1, .46)), P = D.raw().T, L = Math.ceil(r * 1.3), c = [C.wht, C.wht, C.fa4, C.fa3, C.fa2, C.fa1, C.fa0], cool = u * 8, n = 8 + sd % 4, am = []; for (let i = 0; i < n; i++) am.push(.22 + H(i * 7 + sd * 5) * .5);
  for (let j = -L; j <= L; j++) { const Y = R(y) + j; if (Y < 0 || Y > 423) continue; for (let i = -L; i <= L; i++) { const X = R(x) + i; if (X < 0 || X > 239) continue; const d = Math.sqrt(i * i + j * j * 1.2); if (d > r0 * 1.3) continue; const v = (Math.atan2(j, i) / TAU + .5) * n + sd * .37 % 1, k = Math.floor(v), f = v - k, e = r0 * (.56 + (1 - Math.abs(f * 2 - 1)) * am[k % n]); if (d > e || d < h * (.8 + .3 * Math.abs(f * 2 - 1))) continue; P[Y * 240 + X] = d > e - 1.3 ? C.fa0 : c[Math.min(5, d / e * 4 + cool | 0)] } }
}
// 一股灰：一个个圆球描着黑边，胀一下就散
function poof(x, y, u, k = 1, d = .62) { if (u < 0 || u > d) return; const q = E.out(u / d), l = []; for (let i = 0; i < 9; i++) { const a = -3.3 + i * .44, z = (i === 4 ? 1.25 : .7 + H(i * 5) * .5) * k; l.push([x + Math.cos(a) * 27 * q * k, y + Math.sin(a) * 15 * q * k - q * 15 * k, 10 * z * (u < .06 ? u / .06 : 1 - E.in(seg(u, d * .3, d)))]) } for (const [g, c, o] of [[1.6, C.ink, 0], [0, C.gry, 0], [-1.4, C.p1, -1], [-4, C.wht, -2]]) for (const [a, b, r] of l) if (r + g > .6) D.disc(a + o * .6, b + o, r + g, c, 1) }
// 掉在地上的铜钱：炸完崩得到处都是，躺着，收摊时一个个蹦回老K 那儿
const LOOT = []; for (let i = 0; LOOT.length < 44; i++) { const x = mix(14, 226, H(i * 3 + 1)), y = mix(150, 356, H(i * 7 + 2) ** .7); if ([...RED.map(c => [c.x, c.y]), [...G], [...P1], [...KP], [...P3]].some(([a, b]) => Math.abs(x - a) < 21 && y > b - 46 && y < b + 7) || LOOT.some(c => Math.hypot(c[0] - x, c[1] - y) < 11)) continue; LOOT.push([x, y, TB + .1 + H(i) * .12, .5 + H(i * 5) * .28, i]) }
function loot(t, ground) { LOOT.forEach(([x, y, a, d, i], j) => { const u = (t - a) / d, w = seg(t, T.leave + .3 + j * .006, T.leave + .56 + j * .006); if (u <= 0 || w >= 1) return; const down = u >= 1.35 && !w; if (down !== !!ground) return; const q = Math.min(1, u), hop = u < 1 ? Math.sin(u * 3.14) * (44 + H(i * 9) * 50) : Math.sin(seg(u, 1, 1.35) * 3.14) * 7, e = E.in(w), X = mix(mix(G[0], x, q), KP[0], e), Y = mix(mix(G[1] - 20, y, q), KP[1] - 48, e) - hop - Math.sin(w * 3.14) * 16, side = !down && Math.sin((t * 9 + i) * 3.14) > .2; D.spr(down ? 'sl_coin' : side ? 'kcoin1' : 'kcoin', X, Y, { ax: side ? 1.5 : 3.5, ay: down ? 4 : 6, top: !ground }); if (down && (t * 1.3 + H(i * 3)) % 1 < .07) { D.rect(X, Y - 8, 1, 7, C.wht, 1); D.rect(X - 3, Y - 5, 7, 1, C.wht, 1) } }) }
// 地上的缝
const CR = []; for (let j = 0; j < 8; j++) { const l = [], a0 = j / 8 * TAU + .2 + H(j * 3) * .4, n = 4 + (H(j * 5) * 3 | 0); let x = G[0] + Math.cos(a0) * 30, y = G[1] + 4 + Math.sin(a0) * 20; l.push([x, y]); for (let k = 0; k < n; k++) { const a = a0 + (k & 1 ? 1 : -1) * (.3 + H(j * 13 + k) * .4), d = 9 + H(j * 7 + k * 5) * 11; x += Math.cos(a) * d; y += Math.sin(a) * d * .64; l.push([x, y]); if (k === 1 || k === 3) CR.push({ o: k + 1, l: [[x, y], [x + Math.cos(a0 + (k & 2 ? .9 : -.9)) * 15, y + Math.sin(a0 + (k & 2 ? .9 : -.9)) * 10]] }) } CR.push({ o: 0, l }) }
function cracks(t) { const u = t - T.slam; if (u < 0 || t > T.leave + .62) return; const g = (3.4 + T.b.filter(b => t > b).length * .9) * E.out(seg(u, 0, .06)) * (1 - E.in(seg(t, T.leave + .3, T.leave + .62))), hot = 1 - seg(u, .3, 1.1); for (const [dx, dy, w, c] of [[1, 1, 3, C.tb4], [0, 0, 3, C.ink], [0, 0, 1, hot > .5 ? C.fa4 : hot > .2 ? C.fa2 : 0]]) if (c) for (const { o, l } of CR) for (let k = 1; k < l.length; k++) { const q = cl(g - o - k + 1), wd = w < 3 ? 1 : k + o < 2 ? 3 : k + o < 4 ? 2 : 1; if (q > 0) { const a = l[k - 1], b = l[k]; D.line(a[0] + dx, a[1] + dy, mix(a[0], b[0], q) + dx, mix(a[1], b[1], q) + dy, wd, c) } } }
// “×2”：啃出来的大数字，上金
function twice() { const n = 'sl_x2'; if (D.has(n)) return n; const m = D.mas(B.num(2)), g = TL.x2(m.d, m.w, m.h), w2 = m.w * 2, W = 62, HH = 56, on = (x, y) => { if (x < 24) { const a = x - 11, b = y - 32; return Math.abs(a) < 10.5 && Math.abs(b) < 10.5 && (Math.abs(a - b) < 4.6 || Math.abs(a + b) < 4.6) } x -= 29; y -= 5; return x >= 0 && y >= 0 && x < w2 && y < m.h * 2 && g[y * w2 + x] }; return D.make(n, W, HH, p => { for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) { let v = 0; if (on(x, y)) v = !on(x, y - 1) || !on(x - 1, y) ? C.wht : y < 22 ? C.fa4 : y < 36 ? C.fa3 : C.fa2; else if (on(x, y - 1) || on(x, y - 2) || on(x, y - 3)) v = C.fa1; else for (let b = -3; b <= 5 && !v; b++) for (let a = -3; a <= 3; a++) if (Math.abs(a) + Math.abs(b < 0 ? b : Math.max(0, b - 3)) < 4 && on(x - a, y - b)) { v = C.ink; break } if (v) p(x, y, v) } }) }
// 小牌子：一行两行都行。(x,y)＝尖角的尖，side＝尖角朝哪边：d 下 u 上 r 右 l 左。c＝每行什么颜色，bar＝第二行垫一条色，on＝就选它了（整块亮成金的）
function sign(ls, x, y, u, side, o = {}) {
  if (u <= 0) return; const end = /[：，！]$/, w = Math.max(...ls.map(q => D.tw(q) - (end.test(q) ? 7 : 0))) + 11, h = 4 + 13 * ls.length, k = (pop(u, .25) - 1) * 8, X = cl(R(side === 'r' ? x - w - 5 : side === 'l' ? x + 6 : x - w / 2 + (o.dx || 0)), 4, 236 - w), Y = cl(R((side === 'd' ? y - h - 5 : side === 'u' ? y + 6 : y - h / 2) - k), 4, 420 - h);
  const q = (a, b, e, f, c) => D.rect(X + a, Y + b, e, f, c, 1), ed = C[o.on ? 'wht' : o.edge || 'fa3'], bg = C[o.on ? 'fa3' : 'nv1']; q(1, -1, w - 2, h + 2, C.ink); q(-1, 1, w + 2, h - 2, C.ink); q(0, 0, w, h, C.ink); q(1, 0, w - 2, h, ed); q(0, 1, w, h - 2, ed); q(1, 1, w - 2, h - 2, bg);
  for (let i = 0; i < 5; i++) { const n = 9 - i * 2, up = side === 'u' || side === 'd', c0 = up ? cl(R(x) - X, 7, w - 8) : h >> 1, at = side === 'd' ? h - 1 + i : side === 'u' ? -i : side === 'r' ? w - 1 + i : -i, r = (p, l, c) => up ? q(p, at, l, 1, c) : q(at, p, 1, l, c); r(c0 - (n >> 1) - 1, n + 2, C.ink); r(c0 - (n >> 1), n, ed); if (n > 2) r(c0 - (n >> 1) + 1, n - 2, bg) }
  if (o.bar) q(2, 15, w - 4, h - 17, C[o.bar]);
  ls.forEach((e, i) => D.text(e, X + 6, Y + 3 + i * 13, C[o.on ? 'ink' : [].concat(o.c || 'wht')[Math.min(i, [].concat(o.c || 'wht').length - 1)]], 0));
}
// 空着的那颗心：四个红桃围着它，差一张。描着白边，里头的红光一跳一跳，老远就看得见是个空位子
const thump = q => { const u = (q % .8 + .8) % .8; return Math.exp(-11 * u) + (u > .19 ? .75 * Math.exp(-11 * (u - .19)) : 0) }; // 扑通、扑通
function hollow(x, y, z, b) { const S = B.suit(1), d = (sc, c, melt) => D.spr(S, x, y, { ax: 7.5, ay: 7.5, top: 1, sc, mono: c, melt }); d(z + .62, C.ink); d(z + .44, C.wht); d(z + .2, b > .3 ? C.hl : C.he); d(z - .42, C.c0); if (b > .04) d(z - .42, C.he, 1 - b * .5); d(z - .74, C.tb0) }

// ---- 手里那张牌怎么走 ----
const TOOK = [RT.take1, RT.take2, RT.take3];
const TOSS1 = [56, 340], P1IN = track([[RT.take1, 55, 402], [RT.take1 + .06, 55, 406, E.out], [RT.take1 + .34, 62, 322, E.back], [RT.shut, 62, 322], [RT.toss1, ...TOSS1, E.out]]), PATH1 = q => { const p = P1IN(q); return [p[0], p[1] - Math.abs(Math.sin(seg(q, RT.take1 + .34, RT.peek) * TAU)) * 5] }; // 拎起来先掂两下
const PATH2 = track([[RT.take2, 120, 405], [RT.take2 + .05, 120, 409, E.out], [RT.up2 + .04, 126, 108, E.back], [RT.pick, 126, 108], [RT.drop - .03, 128, 72, E.out], [RT.drop, 128, 70]]);
const TOSS3 = [200, 334], loopy = q => { const u = seg(q, RT.take3 + .3, RT.toss3 - .1); return [199 - Math.sin(u * TAU) * 4, 312 - (1 - Math.cos(u * TAU)) * 5] }; // 右边那条空地：左有红桃9、老K，都不挨着
const P3IN = track([[RT.take3, 185, 402], [RT.take3 + .05, 185, 406, E.out], [RT.take3 + .3, 199, 312, E.back]]), PATH3 = q => q < RT.take3 + .3 ? P3IN(q) : q < RT.toss3 - .1 ? loopy(q) : track([[RT.toss3 - .1, 199, 312], [RT.toss3, ...TOSS3, E.out]])(q);
const held = q => q < RT.take1 ? null : q < RT.toss1 ? PATH1(q) : q < RT.take2 ? null : q < RT.drop ? PATH2(q) : q < RT.take3 ? null : q < RT.toss3 ? PATH3(q) : null;
let SW; const sway = () => SW || (SW = record(clk.len, { a: 0, w: 0 }, (S, q, dt) => { const a = held(q - .008), b = held(q + .008), v = a && b ? (b[0] - a[0]) / .016 : 0, up = a && b ? (b[1] - a[1]) / .016 : 0, tg = cl(-v * .0021 + Math.sin(q * 5) * up * .00016, -.42, .42); S.w += (-(S.a - tg) * 240 - S.w * 7.5) * dt; S.a += S.w * dt; if (!a) { S.a = 0; S.w = 0 } return [S.a] }));
const OUT = RT.peek + .1, FLAP = 48, BIG = 44; // 火什么时候灭；掀起来多大一角；没看过的牌落点圈多大（看过就剩一半）
const lift1 = q => q < RT.peek ? 0 : q < RT.shut ? E.io(seg(q, RT.peek, RT.peek + .24)) * FLAP + (q > OUT ? Math.sin(q * 46) * .6 : 0) : FLAP * (1 - E.back(seg(q, RT.shut, RT.shut + .08)));
const NO = 2.18; // 犹豫了这么久，决定不看
const lift2 = q => { const u = q - RT.mull; return u < .3 || u > NO + .1 ? 0 : u < .74 ? Math.sin(seg(u, .3, .74) * 3.14) * 11 : u < NO - .04 ? E.io(seg(u, .8, 1.1)) * 18 - Math.sin(seg(u, 1.42, 1.84) * 3.14) * 13 + Math.sin(u * 50) * .8 : 18 * (1 - E.back(seg(u, NO - .04, NO + .04))) };
const corner = (p, roll, sc, d) => { const i = 29 - d / 2, j = 40 - d / 2, c = Math.cos(roll) * sc, s = Math.sin(roll) * sc; return [p[0] + i * c - j * s, p[1] + i * s + j * c] };

// ---- 收摊：一个接一个，自己一蹦一蹦跳回手里原来的位子。走两边没人的空道，不从别人身上过 ----
// a＝手指摸到以后几秒起跳，way＝踩哪几处，up＝每一下跳多高（红桃Q 头一下从红桃J 头顶上方过去），ds＝每一下多久，z＝哪一刻落回手里
const BACK = [[D4, .58, [.17, .17], [OFF, [22, 334]], [26, 34]], [HQ, .4, [.22, .15, .15], [[G[0], G[1] + 6], [228, 252], [219, 346]], [100, 26, 30]], [C2, .26, [.17, .16, .15], [P3, [227, 244], [224, 318]], [26, 20, 34]]].map(([c, a, ds, way, up], i) => ({ c, i, ds, way, up, d: ds[ds.length - 1], a: RT.leave + a, z: RT.leave + a + ds.reduce((p, q) => p + q) }));
const hop = (o, u) => { let j = 0; while (j < o.ds.length && u >= o.ds[j]) u -= o.ds[j++]; return [j, u / (o.ds[j] || 1)] }; // 正跳到第几下、这一下走了多少
const HEAL = RT.leave + .1; // 手指摸第一下，梅花2 就好了

// ---- 手指 ----
const FREE = track([[0, 62, 392], [RT.take1, 62, 392], [RT.toss1, 62, 370], [RT.toss1 + .11, 64, 266, E.out], [RT.toss1 + .2, 68, 276], [RT.take2 - .02, 128, 396], [RT.drop, 134, 108], [RT.slam, G[0] + 6, G[1] - 10, E.in], [RT.slam + .2, G[0] + 6, G[1] - 10], [RT.slam + .4, 168, 158, E.back], [RT.flip - .13, 165, 164], [RT.flip - .02, 152, 206, E.in], [RT.flip + .1, 182, 150, E.out], [RT.flip + .17, 186, 150], [RT.flip + .32, 220, 226], [RT.word + .02, 204, 334], [RT.b[0] - .12, 198, 344], [RT.b[4], 198, 354], [RT.b[4] + .18, 209, 322, E.out], [RT.b[4] + .5, 208, 330], [RT.take3, 191, 396, E.io], [RT.toss3, 212, 366],
  [RT.toss3 + .13, 226, 256, E.out], [RT.hit3 + .1, 224, 246], [RT.open3 - .12, 222, 206], [RT.open3 - .01, 207, 184, E.in], [RT.open3 + .1, 229, 156, E.out], [RT.man3, 229, 160], [RT.man3 + .24, 222, 216, E.back], [RT.leave - .3, 220, 214], [RT.leave - .05, 212, 128], [RT.leave + .04, 196, 126], [RT.leave + .11, 211, 134], [RT.leave + .18, 197, 128], [RT.leave + .38, 142, 212], [RT.leave + .5, 86, 174], [RT.leave + .56, 54, 164], [RT.leave + .62, 31, 199], [RT.leave + .7, 34, 216], [RT.leave + .97, 64, 384], [clk.len, 62, 392]]);
const tap0 = q => Math.abs(Math.sin(q / .21 * 3.1416)) * 9; // 开头：在头一张牌上笃笃点两下
const beat = q => { let k = -1; for (let i = 0; i < 5; i++) if (q >= RT.b[i]) k = i; const a = k < 0 ? RT.b[0] - .2 : RT.b[k], b = k > 3 ? RT.b[4] + .2 : RT.b[k + 1]; return cl((q - a) / (b - a)) }; // 炸一下，手指在下一张牌上跟着点一下
function hand(q, t) { // 返回 [x, y, 按多重, 歪多少]
  if (q < RT.take1) { const up = tap0(q); return [62, 392 - up, up < 3 ? 1 : .2, 0] }
  if (q < RT.toss1) { const p = PATH1(q), c = corner(p, sway()(q)(0), 1.08, lift1(q)), g = [p[0] + 6, p[1] + 30], w = E.io(seg(q, RT.peek - .24, RT.peek)) * (1 - E.io(seg(q, RT.shut + .02, RT.toss1))); return [mix(mix(62, g[0], seg(q, RT.take1, RT.take1 + .2)), c[0], w), mix(mix(392, g[1], seg(q, RT.take1 + .06, RT.take1 + .3)), c[1], w), .8, 0] }
  if (q >= RT.take2 && q < RT.drop) { const p = PATH2(q), a = sway()(q)(0), sc = 1.06, u = q - RT.mull, c = corner(p, a, sc, lift2(q)), w = E.io(seg(u, .04, .26)) * (1 - E.io(seg(u, NO + .06, NO + .24))), g = [mix(p[0] + 8, 134, seg(q, RT.pick, RT.drop)), Math.min(396, p[1] + 34)]; return [mix(g[0], c[0], w), mix(g[1], c[1], w), .8 - .5 * seg(u, NO, NO + .06) * (1 - seg(u, NO + .12, NO + .2)), 0] }
  if (q >= RT.take3 && q < RT.toss3 - .06) { const p = PATH3(q); return [p[0] + 6, Math.min(392, p[1] + 34), .8, Math.sin(q * 16) * .2] }
  if (q > RT.b[0] - .12 && q < RT.b[4]) { const v = beat(q); return [198, 354 - Math.sin(v * 3.14) * 15, v < .2 || v > .94 ? 1 : 0, 0] }
  const p = FREE(q), pat = q > RT.leave - .02 && q < RT.leave + .22, k = q >= RT.slam - .02 && q < RT.slam + .24 ? 1 : Math.abs(q - RT.flip) < .04 || Math.abs(q - RT.open3) < .04 || q >= RT.b[4] && q < RT.b[4] + .05 || q > clk.len - .05 ? 1 : pat || q > RT.leave + .34 && q < RT.leave + .64 ? .8 : q >= RT.toss1 && q < RT.toss1 + .1 || q >= RT.toss3 - .06 && q < RT.toss3 + .1 || q >= RT.drop && q < RT.slam ? .7 : 0, sh = t > T.slam + .1 && t < T.flip - .1 || t > T.hit3 && t < T.open3 - .1 || q > RT.man3 && q < RT.leave - .3 ? 1 : 0;
  return [p[0] + sh * Math.sin(q * 52) * 1.1, p[1] + sh * Math.cos(q * 45) * .8, k, q > RT.man3 && q < RT.leave ? .5 * E.out(seg(q, RT.man3, RT.man3 + .3)) * (1 - seg(q, RT.leave - .32, RT.leave - .1)) : 0];
}

// ---- 一帧 ----
const DUST = [C.tb4, C.tb3, C.p1];
const BLOW = []; // 五下里每一团火炸在哪
const blow = () => { if (BLOW.length) return BLOW; T.b.forEach((b, k) => { const rr = Math.min(240, fin().ring[k] + 14), n = 5 + k * 2; for (let i = 0; i < n; i++) { const a = (i + H(k * 9 + i) * .7) / n * TAU + k, d = rr * (.7 + H(i * 5 + k) * .26), x = G[0] + Math.cos(a) * d, y = G[1] - 8 + Math.sin(a) * d * .78; if (x > -20 && x < 260 && y > -20 && y < 400) BLOW.push([x, y, b + .02 + H(i + k * 3) * .07, 17 + k * 3 + H(i * 7 + k) * 6, i + k * 7]) } }); return BLOW };
const FLASH = [[RT.hit1, 60], [RT.slam, 150], [r(T.flip + .28), 200], [r(T.x2 + .08), 90], [RT.b[0], 70], [RT.b[1], 80], [RT.b[2], 100], [RT.b[3], 130], [RT.b[4], 255], [RT.hit3, 50]], SHAKE = [[RT.hit1, 4], [RT.slam, 13], [r(T.x2 + .08), 5], [RT.b[0], 4], [RT.b[1], 5], [RT.b[2], 7], [RT.b[3], 9], [RT.b[4], 14], [RT.hit3, 5]];
function draw(rt) {
  const t = clk(rt), again = t >= T.van, q0 = again ? rt - clk.len : rt, beat0 = thump(q0 - .08), tt = again ? t - T.end : t, s = again ? t - T.van : t + PRE, um = rt - RT.mull, us = t - T.slam, ws = rt - RT.slam, bu = k => t - T.b[k];
  const mull = E.io(seg(um, -.12, .12)) * (t < T.slam ? 1 : 0), hush = E.io(seg(us, .1, .22)) * (1 - E.io(seg(t, T.flip + .1, T.flip + .26))), dim = Math.max(mull, hush);
  const joy = t > TB + .1 && t < T.hit3, fail = t > T.open3 + .1 && t < T.leave, still = us > .3 && t < T.lit, jolt = us > 0 ? Math.sin(seg(us, .02, .3) * 3.14) * 15 : 0;
  poses(); felt('slate'); D.lit(R(64 - mull * 34 - hush * 62)); D.glow(mix(120, G[0], dim), mix(214, G[1] - 14 * mull, dim), mix(mix(300, 206, mull), 100, hush), 244 + 11 * dim, mix(1.15, .85, hush)); if (mull > 0) D.glow(126, 104, 92 * mull, 240);
  const need = t < T.slam ? 1 : again ? E.back(seg(rt, RT.leave + .52, RT.leave + .74)) : 0; if (need > .05) D.glow(G[0], G[1] - 6, 74, (176 + 60 * beat0) * need, .8); // 差一张：空心那儿一直亮着
  shake(rt, SHAKE);
  // ---- 地上：手里空出来的位子、裂开的缝、烧黑的印子、铜钱。手指抹过去才长好 ----
  HAND.forEach(([x, y, a], i) => { if (rt > TOOK[i] + .1 && rt < BACK[i].z) slot(x, y, a) });
  if (t > T.b[0] && t < T.leave + .62) for (const [x, y, b, q] of blow()) if (t > b + .1) D.puff(x, y + 5, q * .9, C.tb0, .5 * (1 - seg(t, T.leave + .3, T.leave + .62)), 0);
  cracks(t); if (t > TB) loot(t, 1);

  // ---- 怪 ----
  const RR = mix(84, 42, cl(lift2(rt) / 17)), face = []; // RR＝大砸的落点圈，掀着角就缩一半；face＝朝我们脸上飞的，画在兵身后、别的怪前头
  if (t < T.slam || again) { const g = sim()(s); for (let i = 0; i < N; i++) { const m = M[i], x = g(i * 3), y = g(i * 3 + 1); if (x < -16 || x > 256 || y < -3 || y > 440) continue; const dead = DIE[i], q = { t: s, ph: m.ph, mad: 1, flip: g(i * 3 + 2) > .5, seed: i + 1 };
      if (dead && s >= dead) { const u = s - dead, how = HOW[i]; if (u < 1.2) at(how === 'flat' ? y - 30 : y, () => mob(m.k, x, y, { ...q, u, die: how })); continue }
      let X = x, up = 0; if (again && t > T.hit3 && t < T.leave + m.ph * .2) { const w = t - T.hit3, ha = t > T.man3 + .1 + m.ph * .15; q.mad = 0; q.flip = x > P3[0]; up = ha ? Math.abs(Math.sin((t * 3.3 + m.ph * 2) * 3.14)) * 6 : m.van ? Math.sin(seg(w, .02 + m.ph * .06, .3) * 3.14) * 13 : 0 } // 看热闹、笑
      else if (um > 0 && !again && Math.hypot(x - G[0], (y - G[1]) * 1.5) < RR) { q.mad = 0; X += Math.sin(rt * 60 + i * 3) * .8 } // 圈里的：抬头，发抖
      at(y, () => mob(m.k, X, y, { ...q, up })) } }
  if (us >= 0 && t < TB + 1.2) { const L = fin(); for (const e of L) { const m = M[e.i], q = { t: t < T.lit ? 0 : t, ph: m.ph, flip: e.f, seed: e.i + 1, mad: 0 };
      if (e.g < 0) { const w = bu(e.i & 1) - e.d * .001; if (w < 0) at(e.y - 90, () => mob(m.k, e.x, e.y, { ...q, mad: 1, u: us + .035 - e.d * .0004, die: 'flat', dur: 9 })); else if (w < .8) at(e.y + 20, () => mob(m.k, e.x, e.y, { ...q, u: w, die: 'fly', dir: e.a + (H(e.i) - .5) * .7, v: 190, dur: .8, sy: .34, sx: 1.4 })); continue } // 压扁的，后来当纸片吹走
      const push = Math.max(0, 140 - e.d) * .24 * E.out(seg(us, .01, .25)), up = Math.sin(seg(us, e.d * .0009, e.d * .0009 + .3) * 3.14) * Math.max(4, 30 - e.d * .13), x = e.x + Math.cos(e.a) * push + (t > T.lit ? Math.sin(rt * 58 + e.i) * 1.2 : 0), y = e.y + Math.sin(e.a) * push * .8, w = bu(e.g) - Math.max(0, e.d - (e.g ? L.ring[e.g - 1] : RF)) * .0011;
      if (w < 0) { if (x > -16 && x < 256 && y > -3) at(y, () => mob(m.k, x, y, { ...q, up })); continue }
      const near = H(e.i * 9) < .15; if (w < 1) { const f = () => mob(m.k, x, y, { ...q, u: w, die: 'fly', dir: e.a + (H(e.i) - .5) * .8, v: 170 + e.g * 28, dur: 1, sc: near ? 1 + w * 2.6 : 1 }); near ? face.push(f) : at(y, f) } } }
  if (t > .3 && t < TB + 1.1) { const [cx, cy] = crab(t), w = t - TB - .06, hit = T.b.slice(0, 4).map(b => t - b - .05).filter(v => v > 0), h = hit.length ? hit[hit.length - 1] : 9, x = cx + hit.length * 3; at(cy, () => w > 0 ? mob('crab', x, cy, { t, u: w, die: 'fly', dir: -1, v: 280, dur: 1, seed: 3 }) : mob('crab', x, cy, { t: us > 0 && t < T.lit ? 0 : t, up: us > 0 ? Math.sin(seg(us, .06, .36) * 3.14) * 22 : 0, mono: h < .06 ? C.wht : 0, rot: h < .2 ? .12 : 0 })) }
  flush(); if (dim > 0) hush > 0 ? gloom(G[0], G[1] - 10, 50, 150, .74 * hush) : gloom(G[0], 176, 104, 236, .5 * mull); // 压暗四周，我们的人留在亮处

  // ---- 贴着地的光：盖得住怪，盖不住我们的人 ----
  if (t >= T.hit1) { const u = t - T.hit1, [x, y] = P1; ring(x, y + 2, u, .3, 26, 52, ['wht', 'p1', 'p0'], 4); D.burst(x, y, seg(u, 0, .2), 9, 30, 44, C.wht, .2, 0) }
  if (t >= T.hit3) ring(P3[0], P3[1] + 2, t - T.hit3, .18, 26, 42, ['wht', 'fa3', 'fa1'], 3);
  if (ws >= 0 && ws < .9) { ring(G[0], G[1] + 2, ws - .034, .27, 48, 178, ['wht', 'fa4', 'fa3', 'fa2'], 10); ring(G[0], G[1] + 2, ws - .08, .24, 48, 124, ['fa4', 'fa2', 'fa1'], 5); D.burst(G[0], G[1], seg(ws, .02, .4), 20, 54, 140, C.wht, .1, 1); D.burst(G[0], G[1], seg(ws, .05, .44), 13, 50, 104, C.fa4, .33, 1);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, q = E.out(seg(ws, .1, .7)); if (q > 0 && q < 1) D.puff(G[0] + Math.cos(a) * (66 + q * 50), G[1] + Math.sin(a) * (44 + q * 32), 13 * (1 - q * .4), C.gry, .5 * (1 - q), 1) } }
  const tw = us > 0 && t < T.flip ? [.12, .28, .44].map(a => us - a).filter(v => v > 0).pop() : 9; if (tw < .15) { D.burst(G[0], G[1] + 2, seg(tw, 0, .15), 18, 36, 84, C.fa3, .2, 2); D.burst(G[0], G[1] + 2, seg(tw, 0, .15), 18, 34, 70, C.fa4, .2, 1) } // 趴着的牌每抖一下，底下漏一圈金光
  if (rt > RT.take1 + .16 && t < T.hit1) { const u = rt - OUT; shrink(P1[0], P1[1] + 2, BIG, BIG / 2, u); aim(P1[0], P1[1] + 2, mix(BIG, BIG / 2, E.back(seg(u, 0, .24))) * E.back(seg(rt, RT.take1 + .16, RT.take1 + .38)), rt, u < 0) }
  if (rt > RT.take3 + .3 && t < T.hit3) aim(P3[0], P3[1] + 8, BIG * 1.5 * E.back(seg(rt, RT.take3 + .3, RT.take3 + .5)), rt, 1);
  // 第三张也指望跟旁边的红桃J、红桃Q 凑上：连着细线。翻出来是梅花2，线“啪”地断了，掉在地上
  { const on = E.out(seg(rt, RT.take3 + .4, RT.take3 + .62)), br = rt - RT.open3 - .1; if (on > 0 && br < .42) for (const [cx, cy, e] of [[RED[3].x, RED[3].y - 20, 0], [G[0] + 6, G[1] - 16, .4]]) { const w = br > 0 ? E.out(seg(br, 0, .16)) * .34 : 0, dr = br > 0 ? br * br * 110 : 0, c = br > 0 ? C.gry : C.hl, bit = (a, b) => { const x0 = mix(cx, P3[0], a), y0 = mix(cy, P3[1] - 4, a) + dr, x1 = mix(cx, P3[0], b), y1 = mix(cy, P3[1] - 4, b) + dr; D.line(x0, y0, x1, y1, 4, C.ink, 1); D.line(x0, y0, x1, y1, 2, c, 1) }; if (br > 0) { bit(0, .5 - w); bit(.5 + w, 1) } else { bit(0, on); for (let j = 0; j < 2; j++) { const v = (rt * 1.5 + j / 2 + e) % 1; if (v < on) D.rect(mix(cx, P3[0], v) - 1, mix(cy, P3[1] - 4, v) - 1, 3, 3, C.wht, 1) } } } }
  if (mull > .3) { const k = E.back(seg(um, 0, .22)); aim(G[0], G[1] + 2, mix(130, RR, k), rt, lift2(rt) < 3); if (um > NO) aim(G[0], G[1] + 2, RR - 8 + Math.sin(rt * 20) * 2, -rt, 1) } // 圈有多大劲就多大
  // 四张红桃跟空心连着细线：一眼看出差的就是这一张。举着第二张的时候一根根变粗
  if (need > .05) RED.forEach((c, i) => { const x0 = c.x, y0 = c.y - 18, q = cl(need), to = u => [mix(x0, G[0], u), mix(y0, G[1] - 4, u)], [x1, y1] = to(q), f = t < T.slam ? E.out(seg(um, .08 + i * .09, .26 + i * .09)) : 0; D.line(x0, y0, x1, y1, 3, C.ink, 1); D.line(x0, y0, x1, y1, 1, C.hl, 1); if (f > 0) { const [x2, y2] = to(f); D.line(x0, y0, x2, y2, 4, C.ink, 1); D.line(x0, y0, x2, y2, 2, C.hl, 1) } for (let j = 0; j < 2 + (f > 0); j++) { const v = (((q0 * 1.25 + j / (2 + (f > 0)) + i * .2) % 1) + 1) % 1, p = to(v), n = f > 0 ? 3 : 2; if (v < q) D.rect(p[0] - (n >> 1), p[1] - (n >> 1), n, n, C.wht, 1) } });
  if (need > .05) { const u = ((q0 - .08) % .8 + .8) % .8; if (mull < .5) ring(G[0], G[1] - 2, u, .5, 15, 40, ['wht', 'hl', 'he'], 3, .74); hollow(G[0], G[1] - 4, (1.8 + .36 * beat0) * need, beat0) }
  if (t > T.lit && t < TB + .1) RED.forEach((c, i) => { const u = t - T.lit - i * .07, q = E.out(seg(u, 0, .1)); if (u > 0) rope([[c.x, c.y - 18], [mix(c.x, G[0], .5 * q), mix(c.y - 18, 184, .5 * q)], [mix(c.x, G[0], q), mix(c.y - 18, 184, q)]], 5, t, ['wht', 'fa4', 'fa3', 'fa2']) });
  if (t > T.flip + .28 && t < T.flip + .7) D.burst(G[0], G[1] - 50, seg(t, T.flip + .28, T.flip + .66), 20, 44, 132, C.wht, .1, 1);
  // 五下，一下比一下大：一圈火往外推，推到哪炸到哪，红桃跟着飞
  if (t > T.b[0] && t < TB + .9) { T.b.forEach((b, k) => { const u = t - b, rr = Math.min(240, fin().ring[k] + 14), cy = G[1] - 8; if (u < 0 || u > .6) return; ring(G[0], cy, u, .4, 40, rr * 1.12, ['wht', 'fa4', 'fa3', 'fa2', 'fa1'], 7 + k * 2.4, .78); if (k > 1) ring(G[0], cy, u - .07, .4, 40, rr * .86, ['hl', 'he', 'c1'], 5 + k, .78) }); for (const [x, y, b, q, sd] of blow()) pow(x, y, t - b, q, sd);
    T.b.forEach((b, k) => { const u = t - b, rr = Math.min(240, fin().ring[k] + 14), nh = 8 + k * 4; if (u > 0 && u < .52) for (let i = 0; i < nh; i++) { const a = i / nh * TAU + k * .7, d = mix(46, rr * 1.15, E.out(u / .52)) * (.78 + H(i + k * 11) * .36); D.spr(B.suit(1), G[0] + Math.cos(a) * d, G[1] - 8 + Math.sin(a) * d * .8, { ax: 7.5, ay: 7.5, rot: u * 7 * (i & 1 ? 1 : -1), sc: .7 + k * .1, top: 1, melt: seg(u, .36, .52) }) } }) }

  // 刀光、火灭了冒的烟、朝我们脸上飞的怪，也都在兵身后
  if (t < T.slam) RED.forEach((c, i) => { const e = CUT[i].filter(e => t >= e[0] && t - e[0] < .2).pop(); if (e) chop(c.x, c.y - 14, 24, e[1] - 1.2, 2.4, t - e[0], .16, ['wht', 'hl', 'he'], 6) });
  if (rt > OUT && t < T.toss1) snuff(...PATH1(rt), 1.08, rt - OUT);
  for (const f of face) f();
  if (t > T.man3 - .06) poof(P3[0], P3[1] - 4, t - T.man3 + .06, .92, .32);
  const big = t >= T.flip && t < T.join ? (() => { const u = t - T.flip, q = seg(u, 0, .28), w = u - .28, last = T.b.filter(b => t > b).pop(), b = last ? t - last : 9, dn = E.in(seg(t, T.join - .14, T.join)); return { q, w, b, y: G[1] - 50 * E.back(Math.min(1, q * 1.2)) + dn * 36, k: mix(1.04, 1.16, q) * (w > 0 ? pop(w, .24) : 1) * (b < .4 ? pop(b, .2) : 1) * (1 - dn * .5) } })() : 0;
  if (big && big.w > 0) { const { w, y, k } = big; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * 1.6, e = E.out(seg(w, 0, .15)); D.line(G[0] + Math.cos(a) * 46 * e, y + Math.sin(a) * 54 * e, G[0] + Math.cos(a) * 60 * e, y + Math.sin(a) * 68 * e, 2, i & 1 ? C.fa4 : C.fa3, 1) }
    for (let i = 0; i < 30; i++) { const v = seg(t, T.x2 - .24 + i * .004, T.x2 + .01 + i * .002), a = i / 30 * TAU, ca = Math.cos(a), sa = Math.sin(a), k0 = Math.min(33 / (Math.abs(ca) + .01), 46 / (Math.abs(sa) + .01)); if (v > 0 && v < 1) for (let j = 5; j >= 0; j--) { const p = bez([G[0] + ca * k0, y + sa * k0], [G[0] + 34 + ca * 86, y - 6 + sa * 74], X2, E.in(cl(v - j * .03))); D.disc(p[0], p[1], [2.4, 2.2, 1.8, 1.4, 1, .6][j], [C.fa4, C.fa4, C.fa3, C.fa2, C.fa2, C.fa1][j], 1) } } }
  // 铜钱、纸片：画在我们的人前头这一步，等会儿人盖上来，就是从牌背后飞过去，点数花色一个都不挡
  if (t > T.b[0]) { RED.forEach((c, i) => coins(c.x, c.y - 24, bu(i) - .04, 7, i * 9, 46, .8)); loot(t, 0); paper(G[0], G[1] - 30, t - TB, 70, 7, 160, 1.8) }

  // ---- 我们的人 ----
  RED.forEach((c, i) => { const cut = t < T.slam ? CUT[i].filter(e => t >= e[0] && t - e[0] < .2).pop() : 0, u = t - T.lit - i * .07, b = bu(i), on = u > 0 && t < TB + .35, hot = um > .08 + i * .09 && us < 0, low = i === 1 || i === 2 ? .45 : 1, up = jolt + (on && u < .24 ? Math.sin(seg(u, 0, .24) * 3.14) * 9 * low : 0) + (b > 0 && b < .3 && t < TB + .1 ? Math.sin(seg(b, 0, .3) * 3.14) * 16 * low : 0) + (joy ? Math.abs(Math.sin((t * 2.7 + i * .21) * 3.14)) * 7 : 0);
    at(c.y, () => { guy(c, c.x, c.y, { t: tt, ph: i * .13, still, sc: 1.06 * (on ? pop(u, .3) : 1) * (b > 0 && b < .4 ? pop(b, .35) : 1), up, pose: on || joy ? 'cheer' : cut ? 'cut' : us < 0 || t > T.leave ? 'hit' : 'stand', glow: on ? u < .07 || b > 0 && b < .07 ? C.wht : C.fa3 : hot ? (Math.sin(rt * 14) > 0 ? C.hl : C.tr2) : 0, rot: fail ? .1 * (c.x < 120 ? 1 : .6) : joy ? Math.sin(t * 17 + i) * .08 : us > 0 && us < .35 ? (c.x < G[0] ? -1 : 1) * .16 * Math.sin(us / .35 * 3.14) : 0 }); }) });
  { const scared = t > T.pick && t < T.lit + .1, hop = joy || t > T.lit + .3 && t < T.hit3 ? Math.abs(Math.sin(t * 2.9 * 3.14)) * 8 : 0, no = fail ? Math.sin(rt * 9) : 0, got = t > T.leave + .3 && t < T.leave + .6 ? pop(t - T.leave - .3, .16) : 1; at(KP[1], () => guy(K, KP[0] + (mull > .5 ? Math.sin(rt * 40) * .8 : 0) + no * 1.5, KP[1], { t: tt, ph: 0, still, sc: 1.2 * got, sy: scared ? .93 : 1, up: jolt + hop, pose: scared || fail ? 'slhug' : t > T.lit && t < T.hit3 ? 'cheer' : 'hit', rot: no * .07 })) }
  // 方块4：掀过一角才砸的，普通一下。翻个身蹦到边上站着，离后头两块牌子远远的
  if (t >= T.hit1 && rt < BACK[0].a) { const [x, y] = P1, [ox, oy] = OFF, u = t - T.hit1, q = t - T.man1;
    if (t < T.open1) at(y, () => { cast(x, y + 4, 30, .8); shut(x, y - Math.sin(seg(u, .06, .14) * 3.14) * 4, { lean: 1.45, roll: .1, sc: .84, mono: u < .03 ? C.wht : 0, map: dark }) });
    else if (q < 0) { const v = seg(t, T.open1, T.man1), w = E.io(v); at(RED[0].y - 1, () => card(D4, mix(x, ox, w), mix(y - 8, oy - 26, w) - Math.sin(v * 3.14) * 34, { big: 1, mid: 1, back: 1, yaw: E.io(Math.min(1, v * 1.5)) * Math.PI, lean: 1.45 * (1 - E.out(Math.min(1, v * 1.8))), sc: mix(.84, .56, w), map: v < 1 / 3 ? dark : 0 })) }
    else { const sh = q > .06 && um < .1; at(oy, () => guy(D4, ox, oy, { t: tt, ph: .4, still, sc: 1.06 * pop(q, .3), sy: q < .1 ? .8 : 1, up: (q < .22 ? Math.sin(q / .22 * 3.14) * 8 : 0) + jolt + (joy ? Math.abs(Math.sin((t * 2.7 + .5) * 3.14)) * 6 : 0), mono: q < .05 ? C.wht : 0, pose: sh ? 'slshrug' : joy ? 'cheer' : us < 0 ? 'hit' : 'stand', rot: sh ? Math.sin(rt * 7) * .06 : fail ? .1 : 0 })) } }
  // 红桃Q 站起来当兵
  if (t >= T.join && rt < BACK[1].a) { const u = t - T.join; at(G[1] + 6, () => guy(HQ, G[0], G[1] + 6, { t: tt, ph: .7, sc: 1.1 * pop(u, .35), mono: u < .05 ? C.wht : 0, up: (u < .3 ? Math.sin(u / .3 * 3.14) * 14 : 0) + (joy ? Math.abs(Math.sin((t * 2.7 + .8) * 3.14)) * 8 : 0), pose: joy ? 'cheer' : 'stand', glow: joy ? C.fa3 : 0, rot: fail ? .1 : 0 })) }
  // 梅花2：没看就砸，砸空了，牌缺了角、裂了缝，一屁股坐地上冒金星；手指摸两下才好
  if (t >= T.hit3 && rt < BACK[2].a) { const [x, y] = P3, u = t - T.hit3, q = t - T.man3, h = rt - HEAL;
    if (t < T.open3) at(y, () => { cast(x, y + 4, 30, .8); shut(x, y - Math.sin(seg(u, .06, .14) * 3.14) * 5, { lean: 1.45, roll: -.1, sc: .84, glow: C.fa2, mono: u < .03 ? C.wht : 0 }) });
    else if (q < 0) { const v = seg(t, T.open3, T.man3), w = E.in(seg(t, T.man3 - .1, T.man3)); at(y + 30, () => card(C2, x, y - 10 - E.out(seg(v, 0, .4)) * 16, { big: 1, mid: 1, back: 1, face: 'sltorn', yaw: E.io(seg(v, 0, .5)) * Math.PI, lean: 1.45 * (1 - E.out(seg(v, 0, .4))), roll: w * .5, sc: mix(.84, .45, w), noshadow: 1 })) }
    else if (h < 0) at(y, () => { const sw = Math.sin(q * 5.5); guy(C2, x, y, { t: tt, ph: .2, still: 1, sc: 1.1 * pop(q, .4), pose: 'slsit', rot: sw * .13 }); for (let i = 0; i < 3; i++) { const a = q * 6 + i * TAU / 3; D.spr('sl_star', x + Math.cos(a) * 16 + sw * 6, y - 49 + Math.sin(a) * 5, { ax: 3.5, ay: 3.5, sc: 1.3, top: 1 }) } });
    else at(y, () => guy(C2, x, y, { t: tt, ph: .2, still: 1, sc: 1.1 * pop(h, .4), pose: 'cheer', mono: h < .05 ? C.wht : 0, up: Math.sin(seg(h, 0, .26) * 3.14) * 9 })) }
  // 收摊：梅花2、红桃Q、方块4 一个接一个蹦回手里
  for (const o of BACK) { const u = rt - o.a; if (u < 0) continue; const [j, v] = hop(o, u), a = o.way[j], b = o.way[j + 1]; if (!b) continue; const k = Math.sin(v * 3.14), Y = mix(a[1], b[1], v); at(Y, () => guy(o.c, mix(a[0], b[0], v), Y, { t: tt, still: 1, sc: 1.08, up: o.up[j] * 4 * v * (1 - v), pose: 'cheer', rot: (b[0] < a[0] - 6 ? -1 : 1) * k * .14, sx: 1.14 - k * .18, sy: .86 + k * .2 })) }
  // 大砸：趴在地上那张，抖三抖
  const lying = () => { const j = tw < .14 ? Math.sin(tw / .14 * 3.14) : 0; shut(G[0], G[1] - j * 7, { lean: 1.45, roll: -.08 + (tw < .14 ? Math.sin(tw * 90) * .12 : 0), sc: mix(1.3, 1.04, E.out(seg(ws, 0, .16))), glow: us < .12 || tw < .12 ? C.fa4 : C.fa2, top: 1 }) };
  if (us >= 0 && t < T.flip) at(G[1] + 14, lying);
  flush();
  if (rt > HEAL) D.burst(P3[0] + 8, P3[1] - 32, seg(rt, HEAL, HEAL + .24), 9, 8, 26, C.wht, .3, 1);

  if (t >= T.hit1) { const u = t - T.hit1, [x, y] = P1; bits(x, y, u, 12, 3, DUST, 70, .45); shout('啪', x + 8, y - 52, rt - RT.hit1, .52, { px: 54, c: 'gold', f: 'ma', fat: 1, rot: -.08 }) }
  if (ws >= 0 && ws < .9) { if (ws < .034) { D.cover(C.wht); D.burst(G[0], G[1], .3, 22, 60, 190, C.ink, .1, 1); lying() } // 打中那一瞬：整个反白
    bits(G[0], G[1], us, 40, 11, [...DUST, C.fa3], 160, .7); shout('砰', G[0] - 2, 142, ws - .03, .4, { px: 58, c: 'gold', rot: -.08 }) }
  if (us > .1 && t < T.flip) steam(G[0] + 2, G[1] - 26, us, 36, 3);
  // 翻过来：红桃Q。牌边上的火飞出去，砸成“×2”
  if (big) { const { q, w, b, y, k } = big; if (w > .03) blaze(G[0], y, {}, k, 1.5 * (1 - seg(t, T.x2 - .16, T.x2 - .02)), rt); card(HQ, G[0], y, { big: 1, mid: 1, back: 1, yaw: E.io(q) * Math.PI * 3, lean: 1.45 * (1 - E.out(Math.min(1, q * 1.7))), sc: k, top: 1, noshadow: 1, glow: w > 0 ? w < .06 || b < .06 ? C.wht : C.fa3 : 0, mono: w > 0 && w < .035 ? C.wht : 0 }) }
  word('同花', 'red', 62, mix(118, 86, E.out(seg(t, T.x2 - .07, T.x2 + .05))), 82, t - T.word, TB + .3 - T.word);
  if (t > T.x2 && t < TB + .3) { const u = t - T.x2, k = u < .09 ? mix(1.4, .9, E.in(u / .09)) : t > TB + .16 ? 1 - seg(t, TB + .16, TB + .3) * .9 : pop(u - .089, .22) * (1 + Math.max(...T.b.map(b => t > b ? Math.exp(-14 * (t - b)) : 0)) * .16); D.spr(twice(), X2[0], X2[1] - 40 * (1 - E.in(seg(u, 0, .09))), { ax: 31, ay: 28, sc: k, rot: .08, top: 1 }); D.burst(X2[0], X2[1], seg(u, .08, .4), 12, 30, 62, C.fa4, .2, 1) }
  // 砸空了
  if (t >= T.hit3) { const u = t - T.hit3, [x, y] = P3; bits(x, y, u, 10, 5, [...DUST, C.p2, C.wht], 66, .5); shout('啪', x - 54, y - 14, rt - RT.hit3, .3, { px: 54, c: 'gold', f: 'ma', fat: 1, rot: -.1 }); }
  if (t > T.man3 + .2 && t < T.leave) { const u = t - T.man3 - .2; if (u < .84) { const n = root.Word.img('哈哈', 40, 'white', 'kl'), m = D.mas(n); D.spr(n, 98, 140 - u * 10, { ax: m.w / 2, ay: m.h / 2, sc: (pop(u, .3) || .5) * (1 - seg(u, .74, .84) * .7), rot: -.1 + Math.sin(u * 38) * .07, top: 1 }) } }

  // ---- 手里的牌：打出去就空着；收摊时三个兵自己蹦回来，扣好，火又烧起来 ----
  HAND.forEach(([x, y, a], i) => { const o = BACK[i], z = rt - o.z; if (rt >= TOOK[i] && z < 0) { const v = seg(rt, o.z - o.d, o.z), p = o.way[o.way.length - 1]; if (v <= 0) return; const X = mix(p[0], x, v), Y = mix(p[1] - 24, y, v) - o.up[o.up.length - 1] * 4 * v * (1 - v), w = seg(v, .36, 1); // 最后一蹦：半空里变回扣着的牌
      return w ? shut(X, Y, { yaw: (1 - w) * 1.5, roll: a * w, sc: mix(.6, 1, w), top: 1 }) : guy(o.c, X, Y + 24, { t: tt, still: 1, sc: 1.08, pose: 'cheer', noshadow: 1 }) }
    const nod = i === 2 && t > T.b[0] && t < T.take3 ? 1 - Math.min(1, beat(rt) * 2.2) : !i && rt < RT.take1 ? 1 - Math.min(1, tap0(rt) / 5) : !i && z > 0 ? E.in(seg(rt, clk.len - .1, clk.len - .01)) : 0, k = z > 0 ? seg(z, .02, .16) : 1, Y = y + Math.sin(tt * 2.9 + i * 1.7) * 1.2 * k + nod * 4 + (z > 0 && z < .16 ? Math.sin(z / .16 * 3.14) * 6 : 0); blaze(x, Y, { roll: a }, 1, .5 * k, tt + i); shut(x, Y, { roll: a, glow: k > .3 ? C.fa2 : 0, top: 1 }) });
  // 第一张：拎起来，掀一角，火灭了，往左一砸
  if (rt >= RT.take1 && t < T.hit1) { const u = rt - OUT, cold = u > .03, grab = rt - RT.take1; if (t < T.toss1) { const p = PATH1(rt), d = lift1(rt), a = sway()(rt)(0) + HAND[0][2] * (1 - seg(grab, 0, .2)) + Math.sin(grab * 21) * .13 * Math.exp(-7 * grab), sc = mix(.95, 1.08, E.back(seg(grab, .04, .24))); blaze(p[0], p[1], { roll: a }, sc, 1.05 * (1 - seg(u, 0, .1)), tt); d > 1 ? peel(p[0], p[1], a, sc, d, pip4, cold) : shut(p[0], p[1], { roll: a, sc, top: 1, glow: cold ? 0 : C.fa3, map: cold ? dark : 0 }) }
    else { const q = seg(t, T.toss1, T.hit1); for (let j = 2; j >= 0; j--) { const e = cl(q - j * .12) ** 1.25, p = bez(TOSS1, [-26, 112], P1, e); if (!j || q > j * .12) shut(p[0], p[1], { lean: mix(-.2, 1.45 + TAU, E.in(e)), roll: e * 1.2 - 1.1 * e * e, sc: mix(1.08, .84, e), top: 1, mono: j ? [0, C.p1, C.p0][j] : 0, melt: j ? .4 + j * .15 : 0, map: j ? 0 : dark }) } } }
  // 第二张：举到空当上头，搓了搓牌角，不看，砸
  if (rt >= RT.take2 && t < T.slam) { const grab = rt - RT.take2; if (t < T.drop) { const p = PATH2(rt), d = lift2(rt), up = E.io(seg(rt, RT.pick, RT.drop - .04)), a = sway()(rt)(0) + Math.sin(grab * 21) * .12 * Math.exp(-7 * grab) + Math.sin(rt * 3.1) * .03 - up * .14, sc = mix(.95, 1.06, E.back(seg(grab, .04, .24))) + up * .2; blaze(p[0], p[1], { roll: a, lean: -up * .35 }, sc, (.9 + seg(um, NO, NO + .16) * .8) * (1 - .75 * cl(d / 14)), rt); d > 1 ? peel(p[0], p[1], a, sc, d) : shut(p[0], p[1], { roll: a, sc, lean: -up * .35, top: 1, glow: um > NO ? C.fa3 : C.fa2 }) }
    else { const q = seg(t, T.drop, T.slam); for (let j = 3; j >= 0; j--) { const v = q - j * .13; if (v < 0 && j) continue; const e = E.in(cl(v)); shut(mix(128, G[0], e), mix(70, G[1], e), { lean: mix(-.35, 1.45 + TAU, cl(v)), roll: mix(-.14, -.08, v), sc: mix(1.26, 1.3, e), top: 1, mono: j ? [0, C.fa3, C.fa2, C.fa1][j] : 0, melt: j ? .25 + j * .16 : 0, glow: j ? 0 : C.fa4 }) } } }
  // 第三张：得意忘形，转着圈又来一把，还是不看
  if (rt >= RT.take3 && t < T.hit3) { if (t < T.toss3) { const p = PATH3(rt), w = E.io(seg(rt, RT.take3 + .28, RT.toss3 - .1)), sc = mix(.95, 1.04, E.back(seg(rt, RT.take3 + .04, RT.take3 + .24))), o = { yaw: w * Math.PI * 4, roll: sway()(rt)(0) * .5 + HAND[2][2] * (1 - seg(rt, RT.take3, RT.take3 + .2)) }; blaze(p[0], p[1], o, sc, 1.1, rt); shut(p[0], p[1], { ...o, sc, top: 1, glow: C.fa3 }) } else { const q = seg(t, T.toss3, T.hit3); for (let j = 3; j >= 0; j--) { const v = q - j * .1; if (v < 0 && j) continue; const e = cl(v) ** 1.2, p = bez(TOSS3, [272, 150], P3, e); shut(p[0], p[1], { yaw: Math.sin(Math.min(1, e * 1.5) * 3.14) * 1.3, lean: mix(-.2, 1.45 + TAU, E.in(e)), roll: -.1 + (1 - e) * .3, sc: mix(1.04, .84, e), top: 1, mono: j ? [0, C.fa3, C.fa2, C.fa1][j] : 0, melt: j ? .3 + j * .15 : 0, glow: j ? 0 : C.fa3 }) } } }

  // ---- 手指 ----
  { const [x, y, k, a] = hand(rt, t), near = (q, a, b) => q > a && q < b, swing = near(rt, RT.toss1, RT.toss1 + .2) || near(rt, RT.drop - .02, RT.slam + .06) || near(rt, RT.flip - .06, RT.flip + .18) || near(rt, RT.toss3, RT.toss3 + .22) || near(rt, RT.open3 - .06, RT.open3 + .18) || near(rt, RT.leave + .2, RT.leave + .66), tr = []; if (swing) for (let i = 9; i >= 0; i--) { const p = hand(rt - i * .012, clk(rt - i * .012)); tr.push([p[0], p[1]]) } finger(x, y, { press: k, rot: a, tr: swing ? tr : null }); if (rt > RT.man3 + .25 && rt < RT.leave - .3) D.spr('sl_sweat', x + 13, y + 4 + (rt * 14 % 10), { sc: 2, top: 1 }) }
  // ---- 牌子：永远在最上头，一次只亮一块；只有“看不看”那一会儿两块一起亮，挂在大牌两边 ----
  if (rt < OUT) sign(['就差一张红桃'], G[0] - 1, G[1] - 21, rt, 'd', { edge: 'hl' });
  if (rt > OUT + .02 && rt < RT.toss1 + .08) { const p = PATH1(rt); sign(['看过了，', '劲小一半'], p[0] - 5, p[1] - 11, rt - OUT - .02, 'd', { edge: 'cy2', c: ['wht', 'cy3'] }) }
  if (um > 0 && t < T.drop) { const p = PATH2(rt), no = um > NO, k = cl(lift2(rt) / 8), y = p[1] - 14; if (!no) sign(['先看一眼：', '劲小一半'], p[0] - 36 + k * 3, y, um, 'r', { edge: 'cy2', c: ['wht', 'cy3'] }); sign(['不看就砸：', '凑上翻倍，', '凑不上白砸'], p[0] + 39 - (1 - k) * 3, y, no ? um - NO : um, 'l', { c: ['wht', 'fa4', 'hl'], on: no }) }
  if (rt > RT.take3 + .03 && rt < RT.toss3 + .07) { const p = PATH3(rt); sign(['还是不看！'], p[0], p[1] - 52, rt - RT.take3 - .03, 'd', { c: 'fa4' }) }
  if (rt > RT.open3 + .03 && rt < BACK[2].a - .02) sign(['跟谁都凑不上，', '白砸了'], P3[0], P3[1] - 58, rt - RT.open3 - .03, 'd', { edge: 'hl', bar: 'he' });
  D.end(flash(rt, FLASH));
}
(root.Clips = root.Clips || {}).slam = { len: clk.len, draw, RT };
})(window);
