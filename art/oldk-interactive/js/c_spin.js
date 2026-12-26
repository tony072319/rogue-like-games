'use strict';
// 转着打：老K 站中间，九个兵围成一圈，手指拨着整圈转。转到前头的五个又打又挨打，凑成牌型就亮，点一下放大招。
(function (root) {
const { VW, VH, TAU, H, R, cl, mix, seg, E, pop, kick, guy, man, at, flush, mob, bits, paper, wave, boom, chop, rope, felt, tag, word, finger, clock, shake, flash } = root.Kit, D = root.Draw, C = D.C, F = root.Foe, B = root.Big;

// ---- 圈。角度从正上方算起，顺着钟走，单位是度 ----
const CX = 120, CY = 250, RX = 72, RY = 52, DG = Math.PI / 180;
const Q = [[9, 0], [8, 2], [7, 3], [6, 0], [6, 1], [11, 1], [3, 1], [12, 1], [2, 1]].map(([r, s]) => ({ r, s })), KING = { r: 13, s: 2 }, BIT = 4;
// 画面里的时间；放慢、停一下的另算（SLOW）。lit2 是最后一张红桃转进来的那一下，下面算出来再填
const T = { p1: .06, r1: .36, fight: .45, worm: .62, n0: .76, n1: 1.2, th0: 1.45, th1: 1.79, bite: 1.83, out: 1.93, land: 2.14, push: 2.26, slot: 2.48, lit1: 2.5, word1: 2.66, tap1: 3.34, go1: 3.6, home1: 4.05, rush: 4.06, p2: 4.32, w2: 4.6, r2: 4.72, brk: 4.98, nd: 6.1, nr: 6.26, lit2: 0, word2: 6.42, tap2: 7.03, go2: 7.27, pat: 7.57, rub: 7.87, heal: 8.2, back: 8.85, p3: 9.03, r3: 9.35, end: 9.7 };
const norm = a => ((a % 360) + 540) % 360 - 180, rim = (a, k = 1.28) => [CX + Math.sin(a * DG) * RX * k, CY - Math.cos(a * DG) * RY * k + 2];
// 手指按着圈的时候，指尖在哪个角度
const nud = u => 10 * E.io(seg(u, .14, .32)) - 7 * E.io(seg(u, .36, .46)) + 6 * E.io(seg(u, .5, .62)) - 9 * E.io(seg(u, .68, .8));
const HOLD = [[T.p1, T.r1, t => 218 - 70 * seg(t, T.p1, T.r1) ** 1.7, 1650], [T.n0, T.n1, t => 158 + 9 * Math.sin(seg(t, T.n0, T.n1) * TAU), 1650], [T.th0, T.th1, t => 163 + nud(seg(t, T.th0, T.th1)), 1650], [T.p2, T.r2, t => 196 + 20 * E.io(seg(t, T.p2 + .01, T.w2)) - 116 * seg(t, T.w2, T.r2) ** 2, 0], [T.nd, T.nr, t => 142 - 37 * seg(t, T.nd, T.nr) ** 1.2, 3600], [T.p3, T.r3, t => 206 - 69 * seg(t, T.p3, T.r3) ** 1.3, 3000]], STOP = -920, GLIDE = 900;
// 松了手就靠惯性：有摩擦，一格一格有卡槽。f 是摩擦
const free = (p, v, f, h) => { v += (-f * cl(v / 150, -1, 1) - 2000 * Math.sin((p + 80) / 40 * TAU)) * h; return [p + v * h, v] };
const RG = (() => {
  const h = 1 / 240, n = Math.ceil(T.end / h) + 2, a = new Float32Array(n); let p = 40, v = 0, f = 1650, base = 0, on = -1, big = 0;
  for (let i = 0; i < n; i++) { const t = i * h, k = HOLD.findIndex(q => t >= q[0] && t < q[1]);
    if (k >= 0) { if (on !== k) { base = p - HOLD[k][2](HOLD[k][0]); on = k } const q = base + HOLD[k][2](t); v = k === 1 || k === 2 ? 0 : (q - p) / h; p = q }
    else { if (on >= 0) { f = HOLD[on][3]; big = !f; if (big) { // 大转：先由着它转，手指一按就刹。二分找刹多狠：爬到坎儿上差一口气，又退回来，正好差一格
          let lo = 200, up = 16000; for (let c = 0; c < 26; c++) { const m = (lo + up) / 2; let x = p, w = v; for (let s = 0; s < 480; s++) [x, w] = free(x, w, t + s * h < T.brk ? GLIDE : m, h); if (x < STOP - 20) lo = m; else up = m } f = up + 25 } on = -1 }
      [p, v] = free(p, v, big && t < T.brk ? GLIDE : f, h) }
    a[i] = p } return a })();
const phi = t => { const f = cl(t * 240, 0, RG.length - 1.001), i = f | 0; return RG[i] + (RG[i + 1] - RG[i]) * (f - i) }, om = t => (phi(t + .008) - phi(t - .008)) / .016;
// 上半圈站高一点，跟下半圈拉开，点数谁也不挡谁
const stand = a => [CX + Math.sin(a * DG) * RX, CY - Math.cos(a * DG) * RY - 6 * E.io(seg(116 - Math.abs(norm(a)), 0, 30))];
const ang = (i, t) => phi(t) + 40 * i, pos = (i, t) => stand(ang(i, t));
const rank = (i, t) => i === BIT && t > (T.out + T.land) / 2 && t < T.heal + .1 ? 5 : Q[i].r;
// 身子跟不上脚：往后甩，停了再晃回来
const lag = (i, t) => { let s = 0; for (let j = 1; j < 9; j++) { const a = ang(i, t - j * .02) * DG, b = ang(i, t - (j - 1) * .02) * DG; s += (Math.sin(b) - Math.sin(a)) * RX * Math.exp(-j * .17) * Math.cos(j * .3) } return -Math.tanh(s * .032) * .62 };
// 前头五张现在是什么牌
function hand(t) { const l = Q.map((c, i) => ({ r: rank(i, t), s: c.s, a: norm(ang(i, t)) })).filter(c => Math.abs(c.a) < 99), rs = l.map(c => c.r).sort((a, b) => a - b), same = l.length === 5 && l.every(c => c.s === l[0].s), run = l.length === 5 && rs.every((r, i) => !i || r === rs[i - 1] + 1); if (same) return '同花'; if (run) return '顺子'; const p = rs.find((r, i) => r === rs[i - 1]); return p ? '一对' + p : '' }
// MISS＝大转停下来、就差一格那一刻；FULL＝最后一张转进来那一刻；兵晕 DIZ 秒
const first = (a, f) => { for (let t = a; t < T.end; t += 1 / 240) if (f(t)) return t; return T.end }, MISS = first(T.r2 + .1, t => Math.abs(om(t)) < 330), FULL = T.lit2 = first(T.nd, t => hand(t) === '同花'), DIZ = .52;
// 点一下，整个盘子往下一沉；一松手弹起来，再晃两下
const dip = t => { let d = 0; for (const [a, b] of [[T.tap1, T.go1], [T.tap2, T.go2]]) if (t >= a) d = t < b ? 6 * E.out(seg(t, a, a + .035)) : 6 * Math.exp(-8 * (t - b)) * Math.cos((t - b) * 34); return R(d) };
// 挨了一口往盘子外头蹦，落在 OUT，再被手指按回自己那格；打完了蹦到 SPOT 让手指抹伤口
const OUT = [211, 254], SPOT = [46, 402], WP = stand(80);
const knock = (t, x, y) => { const e = E.out(seg(t, T.out, T.land)), b = E.io(seg(t, T.push, T.slot)); return [mix(mix(x, OUT[0], e), x, b), mix(mix(y, OUT[1], e), y, b)] };

// ---- 怪：前头一大片，两边几个；后头那拨从远处一路走过来，正好在后背没人的时候走到跟前 ----
const far = (a, b) => Math.sqrt(a * a + b * b); // 比 hypot 快得多
const M = []; {
  const put = (n, g, b, sp, go = 0, sl = 0) => { for (let j = 0; j < n; j++) { let best, bd = -1; for (let q = 0; q < 9; q++) { const s = M.length * 31 + q * 7 + 5, x = mix(b[0], b[1], H(s)), y = mix(b[2], b[3], H(s + 1)); let d = 1e9; for (let k = 0; k < M.length; k++) { const a = M[k].x - x, c = (M[k].y - y) * 1.2, e = a * a + c * c; if (e < d) d = e } if (d > bd) { bd = d; best = [x, y] } } const i = M.length, h = H(i * 7 + 3); M.push({ g, go, sl: sl * (.94 + H(i * 17) * .14), k: h < .36 ? 'worm' : h < .66 ? 'fire' : h < .92 ? 'ink' : 'moth', x: best[0], y: best[1], ph: H(i * 3), sp: sp * (.82 + H(i * 13) * .36) }) } };
  put(52, 'a', [4, 236, -14, 142], 64); put(40, 'a', [4, 236, -230, -20], 74); put(5, 'a', [-8, 12, 160, 320], 40); put(5, 'a', [228, 248, 160, 320], 40);
  put(26, 'b', [10, 230, 436, 484], 150, T.rush, 25); put(27, 'b', [4, 236, 490, 566], 176, T.rush, 25); M.push({ g: 'b', go: T.rush, sl: 25, k: 'crab', x: 172, y: 476, ph: .2, sp: 120, big: 1 });
  put(67, 'c', [4, 236, -330, -24], 152, T.home1 - .4); put(9, 'c', [-90, -16, 110, 330], 74, T.home1); put(9, 'c', [256, 330, 110, 330], 74, T.home1); put(40, 'c', [6, 234, 440, 556], 84, T.p2 - .06);
}
const N = M.length, CRAB = M.findIndex(m => m.big), WX = RX + 25, WY = RY + 27, NEVER = 1e9;
const sim = root.Kit.slow(function* () { // 分几口算，网页趁空先备好
  const hz = 60, dt = 1 / hz, nF = Math.ceil(T.go2 * hz) + 3, buf = new Float32Array(nF * N * 2), dead = new Float64Array(N).fill(NEVER), dir = new Float32Array(N), v = new Float32Array(N), how = new Array(N).fill('fly'), hits = [], next = Q.map((_, i) => T.fight + i * .23 % .3);
  // 每只怪一格一格排好，算得快：在哪、往哪走、多快、哪一拨、几时动身
  const col = f => Float64Array.from(M, f), top = m => m.y < 150, x = col(m => m.x), y = col(m => m.y), vx = new Float64Array(N), vy = new Float64Array(N), sp = col(m => m.sp), sl = col(m => m.sl), go = col(m => m.go), on = col(m => m.g === 'c' ? m.go : -1), rear = col(m => m.g === 'b' ? 1 : 0), big = col(m => m.big ? 1 : 0), tx = col(m => CX + (m.x - CX) * (top(m) ? .95 : m.g === 'b' || m.y > 440 ? .75 : 0)), ty = col(m => top(m) ? CY - 40 : CY);
  const GW = 28, GH = 54, head = new Int16Array(GW * GH), nxt = new Int16Array(N), cell = new Int16Array(N), NB = [0, 1, GW - 1, GW, GW + 1];
  const kill = (i, t, a, sp, h) => { dead[i] = t; dir[i] = a; v[i] = sp; how[i] = h };
  const push = (i, j) => { const gp = big[i] || big[j] ? 25 : 13.6, ey = (y[i] - y[j]) * 1.2; if (ey > gp || ey < -gp) return; const ex = x[i] - x[j]; if (ex > gp || ex < -gp) return; const e = far(ex, ey) || .1; if (e < gp) { const g = (gp - e) * 8 / e; vx[i] += ex * g; vy[i] += ey * g; vx[j] -= ex * g; vy[j] -= ey * g } };
  // 走路：各走各的道往圈上拱；牌一亮就吓得往后缩；后头那拨先一步一步走，到跟前再扑；还没轮到上场的先不算
  const aim = (i, t, scare, back) => { vx[i] = vy[i] = 0; cell[i] = -1; if (t >= dead[i] || t < on[i]) return; const dx = tx[i] - x[i], dy = ty[i] - y[i], d = far(dx, dy) || 1, creep = rear[i] && t < go[i]; let s = sp[i]; if (creep) s = sl[i]; else if (rear[i]) s = mix(sl[i], s, cl((t - go[i]) * 5, 0, 1)); else if (scare) s = far(x[i] - CX, y[i] - CY) < 170 ? back : Math.min(s, 40); if (d < 14) s *= d / 14; vx[i] = creep ? Math.sin(t * 2 + i) * 5 : dx / d * s; vy[i] = dy / d * s; if (y[i] > -64) { const c = cl((x[i] + 76) / 14 | 0, 1, GW - 2) + cl((y[i] + 90) / 14 | 0, 1, GH - 2) * GW; cell[i] = c; nxt[i] = head[c]; head[c] = i } };
  const crowd = (i, t) => { const c = cell[i]; if (c < 0) return; if (big[i]) { for (let j = 0; j < N; j++) if (j !== i && t < dead[j] && t >= on[j]) push(i, j); return } for (let n = 0; n < 5; n++) for (let j = n ? head[c + NB[n]] : nxt[i]; j >= 0; j = nxt[j]) if (!big[j]) push(i, j) };
  // 圈挡着进不去（大剪刀蟹站得再远一点，别压着人），圈一转还会被带着走；大虫子身边、它要咬的那条道，也得让开
  const move = (i, t, w, AW) => { if (t >= dead[i] || t < on[i]) return; const wx = WX + big[i] * 20, wy = WY + big[i] * 32, ex = (x[i] - CX) / wx, ey = (y[i] - CY) / wy, q = far(ex, ey) || .1; if (q < 1) { const k = (1 - q) * 14 / q; vx[i] += ex * wx * k; vy[i] += ey * wy * k } if (q < 1.15) { const s = w * DG * .25; vx[i] -= (y[i] - CY) * s; vy[i] += (x[i] - CX) * s } for (let n = 0; n < AW.length; n++) { const p = AW[n], a = x[i] - p[0], b = y[i] - p[1], r = p[2]; if (a > r || a < -r || b > r || b < -r) continue; const e = far(a, b) || 1; if (e < r) { const k = (r - e) * p[3] / e; vx[i] += a * k; vy[i] += b * k } } x[i] += cl(vx[i], -260, 260) * dt; y[i] += cl(vy[i], -260, 260) * dt };
  // 前头五个：够得着就砍，一刀带走一两只
  const fight = t => { for (let i = 0; i < 9; i++) { const a = norm(phi(t) + 40 * i); if (Math.abs(a) > 99 || t < next[i] || t < T.th0 && t > T.worm + .15 && a > 20) continue; const [px, py] = pos(i, t), l = []; for (let j = 0; j < N; j++) if (t < dead[j]) { const d = far(x[j] - px, (y[j] - py + 12) * 1.1); if (d < 43) l.push([d, j]) } if (!l.length) continue; l.sort((a, b) => a[0] - b[0]); const j0 = l[0][1], A = Math.atan2(y[j0] - py + 10, x[j0] - px); hits.push({ i, t, a: A, s: hits.length }); next[i] = t + .17 + H(hits.length * 3) * .08; l.slice(0, 1 + (H(hits.length) * 2.4 | 0)).forEach(([, j], q) => kill(j, t + .03, A + (H(j) - .5) * .9, 170, t < T.th0 && t > T.th0 - .6 ? 'cut' : ['cut', 'fly', 'pop', 'fly', 'cut'][(j + q) % 5])) } };
  // 圈转起来：挨着就飞。甩那一把从头到尾都是“带着转、再甩出去”，一只一只来
  const whirl = (t, w, f) => { const fast = t > T.w2, s = Math.sign(w); for (let j = 0; j < N; j++) if (t < dead[j]) { const g = big[j] * 32, q = far((x[j] - CX) / (WX + 3 + g), (y[j] - CY) / (WY + 3 + g)); if (q < (fast ? 1.14 : .99) && H(j * 7 + f * 1.37) < (fast ? .32 : 1)) { const a = Math.atan2(y[j] - CY, x[j] - CX); kill(j, t, Math.atan2(Math.cos(a) * s * .9 + Math.sin(a) * .9, -Math.sin(a) * s * .9 + Math.cos(a) * .9), (fast ? 310 : 200) * (big[j] ? .8 : 1), fast ? 'fling' : 'fly') } } };
  for (let f = 0; f < nF; f++) { yield;
    const t = f / hz, w = om(t), aw = Math.abs(w); for (let i = 0; i < N; i++) { buf[(f * N + i) * 2] = x[i]; buf[(f * N + i) * 2 + 1] = y[i] }
    if (aw <= 150 && (t > T.fight && t < T.th0 - .1 || t > T.home1 + .05 && t < T.p2 || t > MISS + DIZ && t < T.lit2 - .04)) fight(t); // 晕着的时候砍不了
    if (aw > 230 && (t < T.th0 - .05 || t > T.w2) && t < T.r2 + 1) whirl(t, w, f);
    const s0 = t > T.lit1 && t < T.go1 + .1 ? T.lit1 : t > T.lit2 && t < T.go2 + .1 ? T.lit2 : 0, back = -30 * (1 - seg(t, s0 + .25, s0 + .6)); head.fill(-1);
    for (let i = 0; i < N; i++) aim(i, t, s0, back); for (let i = 0; i < N; i++) crowd(i, t);
    const wh = t > T.worm && t < T.go1 ? worm(t) : null, AW = wh ? [[wh.x, wh.y + 12, 40, 12], ...[26, 52, 78].map(q => [wh.x + 3 + q * .3, wh.y + 3 - q * .86, 26, 10]), ...(t < T.bite ? [.3, .62, .95, 1.4].map(q => [mix(wh.x + 2, WP[0] + 1, q), mix(wh.y + 19, WP[1] - 40, q) + 7, 25, 11]) : [])] : []; if (t > T.th0 && t < T.slot + .1) AW.push([OUT[0], OUT[1] - 6, 34, 12]);
    for (let i = 0; i < N; i++) move(i, t, w, AW);
    // 顺子：前头半个屏幕全炸开
    if (t >= T.go1 && t < T.go1 + dt) for (let i = 0; i < N; i++) if (t < dead[i] && M[i].g === 'a') { if (y[i] <= -40) { dead[i] = 0; continue } if (y[i] > 262) continue; const a = Math.atan2(y[i] - 275, x[i] - CX), h = H(i * 9); kill(i, t + .02 + far(x[i] - CX, y[i] - CY) / 3000 + H(i) * .015, a + (H(i * 3) - .5) * .7, 260, h < .7 ? 'fly' : h < .9 ? 'cut' : 'pop') }
  }
  // 同花：剩下的一个不留
  const f = nF - 1; for (let i = 0; i < N; i++) if (dead[i] === NEVER) { const X = buf[(f * N + i) * 2], Y = buf[(f * N + i) * 2 + 1], d = far(X - CX, Y - CY), h = H(i * 9); kill(i, T.go2 + .05 + Math.max(0, d - 60) / 560 + H(i) * .05, Math.atan2(Y - CY, X - CX) + (H(i * 3) - .5) * .6, 200, h < .7 ? 'fly' : h < .8 ? 'cut' : 'pop') }
  return { buf, nF, dead, dir, v, how, hits };
});
// 离盘子越远越暗，眼睛才有地方歇：近的原色，再远换暗一档、暗两档的颜色
const DIM1 = D.swap({ fa4: 'fa3', fa3: 'fa2', fa2: 'fa1', fa1: 'fa0', wht: 'p1', ik4: 'ik3', ik3: 'ik2', ik2: 'ik1', wm3: 'wm2', wm2: 'wm1', wm1: 'wm0', mt3: 'mt2', mt2: 'mt1', mt1: 'mt0', cr3: 'cr2', cr2: 'cr1', ir3: 'ir2', ir2: 'ir1', bu2: 'bu1', g2: 'g1' }), DIM2 = D.swap({ fa4: 'fa2', fa3: 'fa1', fa2: 'fa0', fa1: 'fa0', wht: 'p0', ik4: 'ik2', ik3: 'ik1', ik2: 'ik1', wm3: 'wm1', wm2: 'wm0', wm1: 'wm0', mt3: 'mt1', mt2: 'mt0', mt1: 'mt0', cr3: 'cr1', cr2: 'cr0', cr1: 'cr0', ir3: 'ir1', ir2: 'ir0', bu2: 'bu0', bu1: 'bu0', g2: 'g0' });
const shade = (x, y, i) => { const d = far(x - CX, (y - CY) * 1.15) - 95 + (H(i * 11) - .5) * 14; return d < 48 ? null : d < 92 ? DIM1 : DIM2 };

// ---- 大蛀虫：自己画。头朝左，嘴能张多大：0 闭 1 半开 2 张满 ----
function bigHead(f) {
  const n = 'spin_wh' + f, cx = 25, cy = 21, hx = 33, hy = 23, up = [0, .3, .56][f], dn = [0, .26, .5][f], P = [], tone = l => l > .52 ? C.wm3 : l > -.36 ? C.wm2 : C.wm1;
  const half = (p, a, on) => { const c = Math.cos(-a), s = Math.sin(-a); for (let y = 0; y < 46; y++) for (let x = 0; x < 50; x++) { const X = x + .5 - hx, Y = y + .5 - hy, u = X * c - Y * s + hx, v = X * s + Y * c + hy, q = on(u, v); if (q) p(x, y, q) } }, ball = (u, v) => { const X = (u - cx) / 16.5, Y = (v - cy) / 15.5; return X * X + Y * Y < 1 ? tone(-X * .55 - Y * .8) : 0 };
  if (f) P.push(p => { F.ball(p, 26, 23, 12, 11.5, (l, X) => X > .1 ? C.ink : C.cr0) }); // 嘴里头
  if (f) P.push(p => { half(p, -dn, (u, v) => v > 24.5 && v < 28 && u > 13 && u < 29 ? C.hl : 0); return -1 }); // 舌头
  P.push(p => half(p, -dn, (u, v) => v > 27 ? ball(u, v) : 0)); if (f) P.push(p => { half(p, -dn, (u, v) => u > 11 && u < 14.5 && v > 23 && v < 28 || u > 16.5 && u < 19.5 && v > 24 && v < 28 ? C.wht : 0) }); // 下巴
  P.push(p => half(p, up, (u, v) => v <= 27 ? ball(u, v) : 0));
  P.push(p => half(p, up, (u, v) => u > 9.5 && u < 14.6 && v > 24.5 && v < (f ? 34.5 : 32) || u > 15.2 && u < 20.2 && v > 25 && v < (f ? 34 : 31.5) ? (v > (f ? 32.6 : 30.4) ? C.p1 : C.wht) : 0)); // 大门牙
  for (const [ex, ey, r] of [[14, 14, 5.4], [24.5, 13.6, 6]]) { P.push(p => half(p, up, (u, v) => Math.hypot(u - ex, v - ey) < r ? C.wht : 0)); P.push(p => { half(p, up, (u, v) => Math.hypot(u - ex + 1.4, v - ey - .8) < 2.4 ? C.ink : 0); return -1 }) }
  P.push(p => { half(p, up, (u, v) => { const k = u < 19 ? (u - 9) * .5 + 6.4 : (30 - u) * .42 + 6; return u > 8 && u < 31 && Math.abs(u - 19) > .8 && Math.abs(v - k) < 1.7 ? C.wm0 : 0 }); return -1 }); // 眉毛
  return F.layers(n, 50, 46, P, C.wm0);
}
const segm = i => F.layers('spin_ws' + i, 32, 32, [p => { for (const s of [-1, 1]) F.limb(p, 16 + s * 6, 24, 16 + s * 7.6, 28, 1.7, C.wm1) }, p => { const r = 13.2 - i * 1.1; F.ball(p, 16, 15, r, r, l => l > .5 ? (i & 1 ? C.wm3 : C.wm2) : l > -.35 ? (i & 1 ? C.wm2 : C.wm1) : C.wm1) }], C.wm0);
// 它在哪、嘴张多大：从右上角探下来，对准前头最边上那张
function worm(t) {
  const q = pos(BIT, Math.min(t, T.go1)), u = seg(t, T.th0, T.th1), jx = (q[0] - WP[0]) * .7, jy = (q[1] - WP[1]) * .7, HV = [216, 140], NR = [WP[0] + 13 + jx, WP[1] - 78 + jy], BT = [WP[0] + 6, WP[1] - 50], LV = [214, 140];
  if (t < T.th0) { const e = E.out(seg(t, T.worm, T.th0 - .1)); return { x: mix(262, HV[0], e), y: mix(46, HV[1], e) + Math.sin(t * 9) * 3, m: t > T.th0 - .3 ? 1 : 0, r: -.75 } }
  if (t < T.bite - .035) { const b = E.in(seg(t, T.th1, T.bite - .035)), e = E.io(seg(u, 0, .9)); return { x: mix(HV[0], NR[0], e) + b * 3, y: mix(HV[1], NR[1], e) + Math.sin(u * 26) * 1.3 - b * 11, m: 2, r: -.75 - e * .4 } }
  const b = E.out(seg(t, T.bite - .035, T.bite)), o = E.out(seg(t, T.bite + .03, T.bite + .2)); return { x: mix(mix(NR[0] + 3, BT[0], b), LV[0], o), y: mix(mix(NR[1] - 11, BT[1], b), LV[1], o) + (o >= 1 ? Math.abs(Math.sin(t * 22)) * 2 : 0), m: t < T.bite ? 1 : o < 1 ? 0 : (t * 7 % 1) < .5 ? 1 : 0, r: mix(-1.15, -.6, o) };
}
function drawWorm(t) {
  const w = worm(t), u = t - T.go1 - .05, k = 1.12; if (u > .75) return; const S = []; for (let i = 0; i < 6; i++) { const q = (i + 1) * 13; S.push([w.x + 3 + q * .3 + Math.sin(t * 6 + i * 1.1) * 3, w.y - 5 - q * .86 + (i > 2 ? 0 : Math.cos(t * 5 + i) * 1.6)]) }
  const fly = (x, y, a, v) => u > 0 ? [x + Math.cos(a) * v * u, y + Math.sin(a) * v * u + 90 * u * u] : [x, y], mono = u > 0 && u < .07 ? C.wht : t > T.bite + .02 && 0 ? C.wht : 0;
  for (let i = 5; i >= 0; i--) { const [x, y] = fly(S[i][0], S[i][1], [-2.75, -.5, -2.3, -1.1, -2.9, -1.7][i], 190 + i * 22); D.spr(segm(i), x, y, { ax: 16, ay: 15, sc: k, rot: u > 0 ? u * (i & 1 ? 9 : -11) : .35, mono, melt: u > .5 ? (u - .5) * 4 : 0 }) }
  const [x, y] = fly(w.x, w.y, -1.25, 230); D.spr(bigHead(u > 0 ? 2 : w.m), x, y, { ax: 25, ay: 22, sc: k * (u > 0 ? 1.05 : 1), rot: u > 0 ? w.r + u * 9 : w.r, mono, melt: u > .5 ? (u - .5) * 4 : 0 });
}

// ---- 地上的转盘：九格地砖，跟着圈一起转；上半圈那五格一直打着光、描着粗金边，算数的就是站在里头的五个 ----
const THK = 7, FL = (() => { const o = []; for (let y = CY - 80; y <= CY + 90; y++) for (let x = CX - 116; x <= CX + 116; x++) { const dx = (x + .5 - CX) / RX, dy = (y + .5 - CY) / RY, q = Math.hypot(dx, dy); if (q < .6) continue; const lip = Math.abs(dx) < 1.38 && dy > 0 ? y + .5 - CY - RY * Math.sqrt(1.9044 - dx * dx) : 99; if (q < 1.5 || lip < THK + 5) o.push(y * VW + x, q, Math.atan2(dx, -dy) / DG, lip) } return Float32Array.from(o) })(), BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; // THK：盘子有多厚；lip：离下沿多远
// 凑成顺子：从刚按回去的那个开始，一个接一个亮；凑成同花：转进来那一下五个一起亮
const LITS = [[T.lit1, .05, 0, T.go1 + .12, ['fa4', 'fa3', 'fa2'], 1], [T.lit2, 0, 4, T.go2 + .25, ['wm3', 'hl', 'he'], 0]], litAt = (i, t) => { for (const [a, d, b, z, , r] of LITS) { const k = i - b, q = a + (r ? 4 - k : k) * d; if (k >= 0 && k < 5 && t > q && t < z) return t - q } return 0 };
function ground(t) {
  const { A } = D.raw(), p = phi(t), L = t > T.lit1 && t < T.go1 + .12 ? LITS[0] : t > T.lit2 && t < T.go2 + .25 ? LITS[1] : null, hc = L && L[4].map(k => C[k]), full = L && t > L[0] + 5 * L[1], lit = Q.map((_, i) => litAt(i, t)), [t0, t1, t2, t3, t4] = [C.tb0, C.tb1, C.tb2, C.tb3, C.tb4], beat = .5 + .5 * Math.sin(t * 15), CK = C.p0, HI = L ? hc[0] : C.fa4, dp = dip(t), wall = THK - dp;
  for (let n = 0; n < FL.length; n += 4) {
    const k = FL[n], q = FL[n + 1], a = FL[n + 2], lip = FL[n + 3], X = k % VW, Y = k / VW | 0, b = BAY[(Y & 3) * 4 + (X & 3)] / 16; let l = a - p; l -= Math.floor(l / 360) * 360; const c0 = Math.floor((l + 20) / 40), c = c0 % 9, off = l - c0 * 40, e = (20 - Math.abs(off)) * DG * q * 62, fr = a > -100 && a < 100, side = (100 - Math.abs(a)) * DG * q * 62, lt = lit[c], dust = H((l * 1.3 | 0) * 7 + (q * 70 | 0) * 131) > .3; // dust：粉笔印断断续续
    let o = 0;
    if (q < 1.25 && q > .665 && fr) { // 上半圈
      if (q < .745 || q > 1.19 || side < 3) o = HI;
      else if (e < 1.5) o = L ? hc[1] : C.g1;
      else if (lt) o = lt < .09 ? C.wht : b < .34 + beat * .16 ? hc[1] : b < .8 ? hc[2] : C.fa1;
      else o = b < .3 ? C.cy3 : b < .62 ? C.cy2 : t4;
    }
    else if (q < .7) o = q > .66 && b < .5 ? t1 : 0;
    else if (q < .73) o = dust && !fr ? CK : t1;
    else if (q < 1.2) o = e < 1.1 ? (dust ? t2 : t1) : b < .16 ? t2 : b < .7 ? t1 : t0;
    else if (q < 1.235) o = dust ? CK : t1;
    else if (q < 1.35) { const z = ((l % 8) + 8) % 8; o = full ? (z < 1.2 ? hc[2] : b < .3 + beat * .6 ? hc[0] : hc[1]) : z < 1.3 ? t0 : z < 2.4 ? (fr ? C.fa4 : t3) : fr ? t4 : t1 }
    else if (q < 1.38) o = C.ink;
    else if (lip < wall) o = lip > wall - 1.3 || lip < 1 ? C.ink : full ? hc[2] : t1;
    else if (lip < wall + 4) o = b < .6 ? t0 : 0;
    else if (q < 1.47 && Y < CY && b < .5) o = t0;
    if (o) A[k + dp * VW] = o;
  }
}

// ---- 被圈抽着的怪：先跟着转一截，再顺着劲儿甩出去，越飞越大 ----
function fling(m, x, y, td, u, o) {
  const sd = o.seed, a0 = Math.atan2((x - CX) / RX, (CY - y) / RY) / DG, q0 = Math.hypot((x - CX) / RX, (y - CY) / RY), tau = .02 + H(sd * 3) * .26, w = Math.max(0, u - tau), a = (a0 + phi(td + Math.min(u, tau)) - phi(td)) * DG, k = q0 + Math.min(u, tau) * .5, c = Math.cos(a), n = Math.sin(a), px = CX + n * RX * k, py = CY - c * RY * k; let dx = -c + n * .5, dy = -n * .75 - c * .4; const d = Math.hypot(dx, dy), v = 300 + H(sd * 5) * 170; dx /= d; dy /= d;
  const late = td > T.r2 + .24, X = px + dx * v * w, Y = py + dy * v * w + 60 * w * w, sc = 1 + w * (late ? .7 : m.big ? 1.1 : 1.9); if (X < -50 || X > VW + 50 || Y < -40 || Y > VH + 60) return;
  if (u < .14) at(701, () => D.burst(x, y - 8, u / .14, 5, 3, 15, H(sd * 2) < .5 ? C.wht : C.fa4, sd, 0));
  at(late ? 189 : w > 0 ? 700 : py, () => { if (w > .03) D.line(X - dx * 26, Y - 9 - dy * 26, X - dx * 8, Y - 9 - dy * 8, 2, w < .12 ? C.wht : C.cy2, 1); F.draw(m.k, X, Y, { ...o, still: 1, noshadow: 1, sc, up: 5, rot: (H(sd) > .5 ? 1 : -1) * u * 15, mono: u < .02 && H(sd * 9) < .4 ? C.wht : 0, melt: w > .3 ? (w - .3) * 5 : 0 }) });
}
// ---- 刀光 ----
// 椭圆上一道弯的：a1 是头，粗；a0 是尾，细
function arc(rx, ry, cy, a0, a1, w, cols) { const n = Math.ceil(Math.abs(a1 - a0) * DG * rx * 1.15), { T: P } = D.raw(), c = cols.map(k => C[k]); for (let i = 0; i <= n; i++) { const q = i / n, a = mix(a0, a1, q) * DG, s = Math.sin(a), k = -Math.cos(a), h = w * q ** .8 * Math.min(1, (1 - q) * 14); for (let j = 0; j < h; j++) { const X = R(CX + s * (rx - j)), Y = R(cy + k * (ry - j * .75)); if (X >= 0 && Y >= 0 && X < VW && Y < VH) P[Y * VW + X] = j < h * .4 ? c[0] : j < h * .72 ? c[1] : c[2] } } }
// 一道直的：尾 (x0,y0) → 头 (x1,y1)
function streak(x0, y0, x1, y1, w, cols) { const L = Math.hypot(x1 - x0, y1 - y0); if (L < 2 || w < .6) return; const ux = (x1 - x0) / L, uy = (y1 - y0) / L, c = cols.map(k => C[k]), { T: P } = D.raw(); for (let s = 0; s <= L; s += .7) { const q = s / L, h = w * (q < .84 ? (q / .84) ** .7 : Math.sqrt(1 - ((q - .84) / .16) ** 2)); for (let j = -h; j <= h; j += .7) { const X = R(x0 + ux * s - uy * j), Y = R(y0 + uy * s + ux * j), k = Math.abs(j) / (h || 1); if (X >= 0 && Y >= 0 && X < VW && Y < VH) P[Y * VW + X] = k < .4 ? c[0] : k < .66 ? c[1] : k < .86 ? c[2] : c[3] } } }
// 顺子：五个人往哪儿冲
const END = [[26, 138], [58, 66], [120, 36], [182, 66], [214, 138]];
function dash(k, i, t) {
  const [x, y] = pos(i, t), a = E.out(seg(t, T.tap1 + .05, T.go1 - .03)), px = mix(x, CX, .2 * a) + (a > .9 ? Math.sin(t * 95 + k) * 1 : 0), py = mix(y, CY - 4, .16 * a), g = T.go1 + Math.abs(k - 2) * .012, [ex, ey] = END[k];
  if (t < g) return { x: px, y: py, sx: 1 + .14 * a, sy: 1 - .2 * a, rot: (k - 2) * -.1 * a, pose: 'hit' };
  if (t < g + .1) { const u = E.out((t - g) / .1); return { x: mix(px, ex, u), y: mix(py, ey + 24, u), sx: .84, sy: 1.24, rot: Math.atan2(ex - px, py - ey) * .8, pose: 'hit', ghost: 1, from: [px, py - 18], u: 0 } }
  if (t < g + .25) { const u = (t - g - .1) / .15; return { x: ex + (ex - CX) * .04 * u, y: ey + 24 - u * 3, sx: 1.1 - .1 * u, sy: .92 + .08 * u, rot: (k - 2) * .12 * (1 - u), pose: 'cut', from: [px, py - 18], u: .12 + u * .5 } }
  const z = T.home1 + (k - 2) * .02, u = seg(t, g + .25, z), e = E.io(u); if (u < 1) return { x: mix(ex, x, e), y: mix(ey + 24, y, e), up: Math.sin(u * 3.14) * 24, rot: (k < 2 ? -1 : 1) * E.io(u) * TAU, pose: 'cheer', from: [px, py - 18], u: .62 + u * 1.2 };
  const n = t - z; return { x, y, sx: 1 + .22 * kick(n, 12) * Math.cos(n * 30), sy: 1 - .26 * kick(n, 12) * Math.cos(n * 30), pose: 'hit' };
}

// ---- 红桃飞镖：尖儿朝前，拖着尾巴 ----
const HT = []; for (let j = 0; j < 95; j++) HT.push({ k: j % 5, a: (j * 137.508 % 360) * DG, v: 300 + H(j * 5) * 170, d: (j % 5) * .012 + (j / 32 | 0) * .085, s: .82 + H(j * 3) * .4 });
function darts(u) { for (const h of HT) { const z = u - h.d; if (z < 0 || z > .95) continue; const a0 = (-80 + 40 * h.k) * DG, s = 14 + h.v * z * (1 + z * .5), c = Math.cos(h.a), n = Math.sin(h.a), x = CX + Math.sin(a0) * RX + c * s, y = CY - Math.cos(a0) * RY - 26 + n * s; if (x < -16 || x > VW + 16 || y < -16 || y > VH + 16) continue; const l = Math.min(34, h.v * z * .28); streak(x - c * l, y - n * l, x + c * 2, y + n * 2, 3.4 * h.s, ['wht', 'wm3', 'hl', 'he']); D.spr(B.suit(1), x, y, { ax: 7.5, ay: 7.5, sc: h.s, rot: h.a - 1.571, top: 1 }) } }
const HP = []; for (let i = 0; i < 300; i++) { const a = i / 300 * TAU; HP.push([16 * Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]) }
const heart = (x, y, s, w, cols) => { for (let q = cols.length - 1; q >= 0; q--) { const r = Math.max(.5, w * (q + 1) / cols.length / 2), n = s > 9 ? 1 : 2; for (let i = 0; i < 300; i += n) { const p = HP[i], z = HP[(i + n) % 300]; D.line(x + p[0] * s, y + p[1] * s, x + z[0] * s, y + z[1] * s, Math.max(1, R(r * 2)), C[cols[q]], 1) } } };

// 一个箭头尖，朝 (c,k) 那边
const chev = (x, y, c, k, col, s = 5) => { for (const [q, z] of [[4, C.ink], [2, C[col]]]) for (const e of [-1, 1]) D.line(x + c * 4, y + k * 4, x - c - k * e * s, y - k + c * e * s, q, z, 1) };

// ---- 自己画的小零件 ----
// 小牌子跟公用的一个样，尾巴能朝左右：dir 'r'＝牌子在 (x,y) 的右边，'l'＝在左边
function sign(s, x, y, dir, u, c = 'fa4', edge = 'fa3') {
  const w = D.tw(s) + 10, h = 17, k = (pop(u + .06, .25) - 1) * 8, X = cl(R(dir === 'r' ? x + 5 + k : x - 5 - w - k), 3, VW - w - 3), Y = cl(R(y - 8), 4, VH - h - 6), ed = C[edge];
  D.rect(X + 1, Y - 1, w - 2, h + 2, C.ink, 1); D.rect(X - 1, Y + 1, w + 2, h - 2, C.ink, 1); D.rect(X, Y, w, h, C.ink, 1); D.rect(X + 1, Y, w - 2, h, ed, 1); D.rect(X, Y + 1, w, h - 2, ed, 1); D.rect(X + 1, Y + 1, w - 2, h - 2, C.nv1, 1);
  for (let i = 0; i < 4; i++) { const xx = dir === 'r' ? X - i : X + w - 1 + i; D.rect(xx, Y + 4 + i, 1, 9 - i * 2, ed, 1); if (i < 3) D.rect(xx, Y + 5 + i, 1, 7 - i * 2, C.nv1, 1) }
  D.text(s, X + 5, Y + 3, C[c], 0);
}
// 喊出来的大字：红字，外头裹一圈粗黑边，再垫一团黑，压得住后面的怪
function loud(s, px, x, y, u, d) {
  const n = root.Word.img(s, px, 'red', 'ma'), m = D.mas(n), k = u < .09 ? mix(Math.min(2.2, (VW - 12) / m.w), .92, E.in(u / .09)) : u > d - .1 ? 1 - seg(u, d - .1, d) * .8 : pop(u - .089, .16), X = x + (u > .09 && u < .24 ? Math.sin(u * 140) * 2 : 0), o = { ax: m.w / 2, ay: m.h / 2, sc: k, rot: -.06, top: 1 };
  if (u > .06) for (const q of [-.34, 0, .34]) D.puff(x + q * m.w, y, m.h * .66 * Math.min(1, k), C.ink, .5, 1);
  for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, -2], [-2, 2], [2, 2]]) D.spr(n, X + a, y + b, { ...o, mono: C.ink }); D.spr(n, X, y, o);
}
// 一圈白光：从盘子边弹开。s＝-1 上半圈（垫在兵后头，别挡点数），1 下半圈
function halo(u, d, r1, cols, w, s) { if (u < 0 || u > d) return; const { T: P } = D.raw(), q = E.out(u / d), k = Math.max(1, R(w * (1 - u / d))), r = mix(RX * 1.34, r1, q); for (let i = 0; i < k; i++) { const c = C[cols[Math.min(cols.length - 1, i * cols.length / k | 0)]], e = r - i, n = Math.ceil(e * 3.8); for (let j = 0; j <= n; j++) { const a = j / n * Math.PI, X = R(CX + Math.cos(a) * e), Y = R(CY + 4 + s * Math.sin(a) * e * RY / RX); if (X >= 0 && Y >= 0 && X < VW && Y < VH) P[Y * VW + X] = c } } }
const pulse = (rt, s) => { for (const [z, a, b] of [[RT1, 'fa4', 'fa3'], [RT2, 'wm3', 'hl']]) { halo(rt - z, .5, 152, ['wht', 'wht', a, b], 10, s); halo(rt - z - .07, .45, 128, ['wht', a], 5, s) } };
// 贴着盘子边的弯箭头：从 a0 度弯到 a1 度，尖儿在 a1
function bend(a0, a1, k, col, lit) { const P = []; for (let i = 0; i <= 12; i++) P.push(rim(mix(a0, a1, i / 12), k)); const [x, y] = P[12], [px, py] = P[11], l = far(x - px, y - py) || 1, c = (x - px) / l, s = (y - py) / l; for (const [w, q, h] of [[8, C.ink, 11], [4, C[col], 8], [2, C[lit], 0]]) { for (let i = 1; i <= 12; i++) D.line(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], w, q, 1); if (h) for (let j = -h; j <= h; j += .5) D.line(x + c * h * 1.15, y + s * h * 1.15, x - s * j - c, y + c * j - s, 2, q, 1) } }
// 晕了：脑袋边上转的金星
D.make('spin_star', 7, 7, p => ['...k...', '..kYk..', 'kkYWYkk', 'kYWWWYk', 'kkYWYkk', '..kYk..', '...k...'].forEach((r, y) => { for (let x = 0; x < 7; x++) { const c = { k: C.ink, Y: C.fa3, W: C.fa4 }[r[x]]; if (c) p(x, y, c) } }));
// 挨过一口的兵：牌角缺一块，牙印还在。拿原来那张图挖出来的
function bitten(r, s, pose) {
  const me = { r: 'spin' + r, s }, n = 'mn' + me.r + '_' + s + pose; if (D.has(n)) return me; const m = D.mas(man({ r, s }, pose)), q = m.s, W = m.w * q, d = m.d.slice(), paper = new Set(['p0', 'p1', 'p2', 'wht'].map(k => C[k])), HO = [[45.6, 28.4, 3.6], [42.2, 27.8, 2.3], [46, 33, 2.6]];
  for (let y = 24 * q; y < 40 * q; y++) for (let x = 37 * q; x < 50 * q; x++) { const X = (x + .5) / q, Y = (y + .5) / q, k = y * W + x, e = Math.min(...HO.map(([a, b, c]) => Math.hypot(X - a, Y - b) - c)); if (e < 0 && (paper.has(d[k]) || d[k] === C.ink)) d[k] = 0; else if (e < 1 && paper.has(d[k])) d[k] = C.ink; else if (e < 1.9 && paper.has(d[k])) d[k] = C.p0 }
  D.MAS[n] = { w: m.w, h: m.h, s: q, d }; return me;
}

// ---- 手指：从头到尾这几件事 ----
// 拨圈 → 来回蹭两下 → 犹豫 → 把蹦出去的按回来 → 点 → 往回一收、甩 → 按住刹车 → 再转一格 → 点 → 抹伤口 → 拨回开头
// 每一步 [什么时候, x, y, 1＝路过不停]
const S0 = [rim(218)[0] - 3, rim(218)[1] + 11], TP = rim(178), RUB = [SPOT[0] + 14, SPOT[1] - 36], KF = [[0, ...S0], [T.p1, ...rim(218)], [T.r1, ...rim(148)], [T.r1 + .13, 184, 300], [T.n0, ...rim(158)], [T.n1, ...rim(158)], [T.n1 + .1, rim(160)[0] + 4, rim(160)[1] + 9], [T.th0, ...rim(163)], [T.th1, rim(163)[0] + 6, rim(163)[1] + 13], [T.bite, 166, 334], [T.bite + .08, 178, 346], [T.push - .12, OUT[0] + 8, OUT[1] + 18, 1], [T.push, OUT[0] + 5, OUT[1] + 1], [T.slot, WP[0] + 5, WP[1] + 1], [T.slot + .12, 216, 286, 1], [T.slot + .3, 184, 314, 1], [T.tap1 - .22, TP[0] + 5, TP[1] + 15], [T.tap1, ...TP], [T.go1, ...TP], [T.go1 + .16, TP[0] + 6, TP[1] + 15], [T.rush, TP[0] + 4, TP[1] + 15], [T.p2, ...rim(196)], [T.r2, ...rim(100)], [T.r2 + .1, 222, 256, 1], [T.brk, ...rim(131)], [MISS, ...rim(116)], [MISS + .36, ...rim(116)], [T.nd - .1, rim(142)[0] + 7, rim(142)[1] + 12], [T.nd, ...rim(142)], [T.nr, ...rim(105)], [T.nr + .12, 212, 306, 1], [T.nr + .3, 158, 340, 1], [T.tap2 - .22, TP[0] + 5, TP[1] + 15], [T.tap2, ...TP], [T.go2, ...TP], [T.go2 + .14, 138, 346], [T.rub, ...RUB], [T.heal, ...RUB], [T.heal + .12, RUB[0] + 26, RUB[1] + 18], [T.back - .06, RUB[0] + 28, RUB[1] + 16], [T.back + .06, 66, 354, 1], [T.p3, ...rim(206)], [T.r3, ...rim(138)], [T.r3 + .12, 176, 304, 1], [T.end, ...S0]];
const tip = t => { for (const [a, b, f] of HOLD) if (t >= a && t < b) { const z = f(t), q = rim(z); if (a === T.th0) { const u = seg(t, a, b), l = E.io(seg(u, .84, 1)); return [q[0] + l * 6, q[1] + (1 - E.out(seg(u, 0, .12))) * 5 + l * 13] } return q }
  if (t >= T.push && t < T.slot) { const p = knock(t, ...WP); return [p[0] + 5, p[1] + 1] } if (t >= T.rub && t < T.heal) { const u = seg(t, T.rub, T.heal), k = Math.min(1, u * 8, (1 - u) * 8); return [RUB[0] + Math.sin(u * TAU * 3) * 2.5 * k, RUB[1] - Math.sin(u * TAU * 3) * 8 * k] }
  let i = 0; while (i < KF.length - 2 && t >= KF[i + 1][0]) i++; const a = KF[i], b = KF[i + 1], q = seg(t, a[0], b[0]), u = a[3] ? b[3] ? q : 1 - (1 - q) ** 2 : b[3] ? q * q : E.io(q); return [mix(a[1], b[1], u), mix(a[2], b[2], u)] };
function hand5(t, rt) {
  const near = (a, b, i = .05, o = .07) => Math.min(seg(t, a - i, a), 1 - seg(t, b, b + o)), u = seg(t, T.th0, T.th1), press = Math.max(near(T.p1, T.r1), near(T.n0, T.n1), Math.min(seg(u, .06, .14), 1 - seg(u, .8, .88)), near(T.push, T.slot), near(T.tap1, T.go1, .02), near(T.p2, T.r2), near(T.brk, MISS + .3), near(T.nd, T.nr), near(T.tap2, T.go2, .02), near(T.rub, T.heal), near(T.p3, T.r3)); let [x, y] = tip(t), sc = 1.3; const idle = 1 - press; y += Math.sin(rt * 5) * 1.6 * idle * (t > .5 && t < T.end - .5 ? 1 : 0); if (t > T.th0 && t < T.th1) x += Math.sin(rt * 34) * .8 * (1 - seg(u, .85, 1));
  // 要点了：先抬高一截，再狠狠戳下去，跟着盘子一起沉
  for (const [a, b] of [[T.tap1, T.go1], [T.tap2, T.go2]]) { const l = E.out(seg(t, a - .2, a - .06)) * (1 - E.in(seg(t, a - .05, a))); x += 6 * l; y += 13 * l; sc += .34 * l; if (t >= a && t < b) { y += dip(t); sc -= .06; x += Math.sin(rt * 60) * .7 } }
  if (t > T.brk && t < MISS) { x += Math.sin(rt * 90) * 1.2; y += Math.cos(rt * 77) * 1.2 }
  let tr = null; for (const [a, b, s] of [[T.p1, T.r1, .016], [T.p2, T.r2, .012], [T.nd, T.nr, .012], [T.p3, T.r3, .018]]) if (t > a + .02 && t < b + .1) { tr = []; for (let i = 13; i >= 0; i--) { const q = t - i * s; if (q >= a) tr.push(tip(q)) } if (tr.length < 2) tr = null } return { x, y, press, tr, sc };
}

// 后面那个数是几倍速：慢下来都是为了让人看清字
const SLOW = [[T.th0, T.th1, .21], [T.word1 + .14, T.tap1 - .2, .5], [T.tap1 + .04, T.go1, .56], [T.p2 + .06, T.w2, .4], [MISS + .12, T.nd, .62], [T.word2 + .14, T.tap2 - .2, .46], [T.tap2 + .04, T.go2, .5]];
const clk = clock([[T.bite + .005, .14], [T.go1 + .17, .13], [T.r2 + .03, .05], [T.go2 + .055, .11]], T.end, SLOW);
const when = q => { let a = 0, b = clk.len; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (clk(m) < q) a = m; else b = m } return b }; // 画面里的时间 → 真时间
const RB = when(T.bite), RT1 = when(T.tap1), RT2 = when(T.tap2), RW1 = when(T.word1), RW2 = when(T.word2);
// 每句话从第几秒亮到第几秒（真时间）。同一刻只亮一句；只有挑哪样的时候“让它咬”“转开”两句一起亮
const SAY = { pair: [.5, when(T.th0) - .02], pick: [when(T.th0), RB - .01], crunch: [RB, RW1 - .02], run: [RW1, RT1 - .04], call: [RT1 - .02, when(T.rush) - .06], rear: [when(T.rush) - .02, when(T.r2) - .02], one: [when(MISS) + .1, when(T.lit2) + .16], same: [RW2, when(T.go2) - .01], heal: [when(T.pat) + .08, when(T.p3) - .02] };
const say = (k, rt) => rt >= SAY[k][0] && rt < SAY[k][1] ? rt - SAY[k][0] + .001 : 0;
const LOW = D.swap({ p2: 'p1', wht: 'p1', p1: 'p0', p0: 'pe', hl: 'he' }); // 下半圈的兵暗一点
function draw(rt) {
  const t = clk(rt), tb = t * 6 / .7 / T.end, w = om(t), fast = Math.abs(w), S = sim(), think = seg(t, T.th0 - .12, T.th0 + .02) * (1 - seg(t, T.bite, T.bite + .06)), G1 = t - T.go1, G2 = t - T.go2, dp = dip(t); let u; felt('teal');
  D.lit(R(mix(34, 20, think))); D.glow(mix(CX, 160, think), mix(208, 226, think), mix(216, 170, think), 236, 1.2); shake(t, [[T.bite, 5], [T.word1, 4], [T.tap1, 4], [T.go1 + .03, 11], [T.r2, 6], [T.brk + .02, 5], [MISS, 4], [FULL, 4], [T.word2, 5], [T.tap2, 4], [T.go2, 11]]);
  ground(t);
  // 前头那段弧：金线；要放顺子的时候变成弹弓的皮筋。顺子从右往左连，同花一下全连上
  { const lit = t > T.lit1 && t < T.go1 + .1 ? 0 : t > T.lit2 && t < T.go2 + .2 ? 1 : -1; if (lit >= 0) { const pts = [rim(lit ? -101 : 101, 1.02)]; for (let j = 0; j < 5; j++) { const k = lit ? j : 4 - j, i = k + (lit ? 4 : 0), p = lit ? pos(i, t) : (q => [q.x, q.y])(dash(k, i, Math.min(t, T.go1 + .02))); pts.push([p[0], p[1] + 1 + dp]) } pts.push(rim(lit ? 101 : -101, 1.02)); const n = LITS[lit], c = lit ? 6 : cl(Math.floor((t - n[0]) / n[1]) + 1, 1, 6); rope(pts.slice(0, c + 1), 4, t, lit ? ['wht', 'wm3', 'hl'] : ['wht', 'fa4', 'fa3']) } }
  // 怪
  const fi = cl(t * 60, 0, S.nF - 1.001), f0 = fi | 0, fu = fi - f0;
  if (t < T.go2 + 1.9) for (let i = 0; i < N; i++) { const m = M[i], dd = S.dead[i], u = t - dd; if (u > .95 || m.g === 'c' && t < m.go) continue; const g = u > 0 ? cl(dd * 60, 0, S.nF - 1.001) : fi, a = g | 0, q = g - a, k = (a * N + i) * 2; let x = S.buf[k] + (S.buf[k + N * 2] - S.buf[k]) * q, y = S.buf[k + 1] + (S.buf[k + N * 2 + 1] - S.buf[k + 1]) * q; if (u <= 0 && (x < -26 || x > VW + 26 || y < -8 || y > VH + 44)) continue; const o = { t, ph: m.ph, mad: 1, seed: i + 1, flip: x > CX }; if (u > 0) { const h = S.how[i]; if (h === 'fling') { if (u < .6) fling(m, x, y, dd, u, o); continue } const melee = S.v[i] === 170 || dd < T.th0; at(melee ? Math.min(y, 165) : h === 'fly' && G1 < 0 ? y + 70 : y, () => mob(m.k, x, y, { ...o, u: h === 'fly' ? u + .045 : u, die: h, dir: S.dir[i], v: S.v[i], dur: .9 })); continue } o.map = shade(x, y, i); if (t > T.lit1 && t < T.go1 + .1 || t > T.lit2 && G2 < .3) x += Math.sin(t * 60 + i * 2) * .8; at(y, () => mob(m.k, x, y, o)) }
  // 下一拨：从四周冒头，正好走到开头那个位置，手脚也正好摆到开头那个样子
  if (t > T.go2 + .3) for (let i = 0; i < N; i++) { const m = M[i]; if (m.g === 'c') continue; const z = T.end - t, dx = m.x - CX, dy = m.y - CY, d = Math.hypot(dx, dy), b = m.g === 'b', s = b ? m.sl * z : m.sp * z + 6 * z * z, x = b ? m.x : m.x + dx / d * s, y = m.y + (b ? s : dy / d * s); if (x < -26 || x > VW + 26 || y < -8 || y > VH + 44) continue; at(y, () => mob(m.k, x, y, { t: -z, ph: m.ph, mad: 1, flip: x > CX, map: shade(x, y, i) })) }
  // 铜钱：谁死在哪，哪儿就蹦出一个；一会儿全吸到老K 那儿
  if (G2 > .1 && t < T.pat + .75) for (let i = 0; i < N; i++) { const dd = S.dead[i]; if (dd < T.go2 || dd > T.go2 + 2) continue; const k = ((S.nF - 1) * N + i) * 2, x = S.buf[k], y = S.buf[k + 1]; if (x < 8 || x > 232 || y < 6 || y > 418) continue; const u = t - dd - .06, s = T.pat - .12 + H(i * 5) * .25, q = seg(t, s, s + .32); if (u < 0 || q >= 1) continue; const e = q * q, X = mix(x, CX, e), Y = mix(y - Math.abs(Math.sin(Math.min(1, u * 2.2) * 6.28)) * 16 * (1 - Math.min(1, u * 2.2)), CY - 54, e), z = Math.abs(Math.sin(u * 7 + i)); at(e > 0 ? Math.min(Y, CY) : Y, () => D.spr(z > .45 ? 'kcoin' : 'kcoin1', R(X), R(Y), { ax: z > .45 ? 3 : 1, ay: 3, top: 1 })) }
  // 兵
  const hot = {}; for (const h of S.hits) if (h.t <= t && t - h.t < .2) hot[h.i] = h;
  const big = G1 > 0 && G1 < .7 || G2 > 0 && G2 < 1.3, over = [], lay = (y, f) => { if (big) over.push([y, f]); else at(y, f) }, army = () => { over.sort((a, b) => a[0] - b[0]); for (const o of over) o[1]() };
  Q.forEach((c0, i) => { const a = norm(ang(i, t)), top5 = Math.abs(a) < 100, fr = seg(110 - Math.abs(a), 0, 24), r = rank(i, t), hurt = i === BIT && t >= T.bite && t < T.heal + .1, lt = litAt(i, t); let [x, y] = pos(i, t), o = { t: tb, ph: i * .13, sc: 1.04 + .1 * fr, rot: lag(i, t), pose: fast > 200 ? 'hit' : fr > .5 ? 'hit' : 'stand' }; y += dp;
    const put = (X, Y, q) => guy(hurt ? bitten(r, c0.s, q.pose) : { r, s: c0.s }, X, Y, q); if (!top5 && fast < 260) o.map = LOW;
    const h = hot[i]; if (h && !lt) { const u = t - h.t; if (u < .15) { const z = u / .15, k = z < .25 ? -.4 * z / .25 : Math.sin((z - .25) / .75 * 3.14) * 1.15; o.pose = z < .2 ? 'hit' : 'cut'; o.rot += Math.cos(h.a) * .24 * k; o.sy = 1 + .1 * k; o.sx = 1 - .07 * k; x += Math.cos(h.a) * 8 * k; y += Math.sin(h.a) * 6 * k } }
    if ((i === 3 || i === BIT) && say('pair', rt)) o.glow = C.fa4; // 就这两张算一对
    // 等着挨咬：描金边、直哆嗦。挨了一口：闪白、压扁，翻着个儿蹦到盘子外头，点数小一点，晕晕乎乎；手指把他按回自己那格
    if (i === BIT) { if (think > .3 && t < T.bite) { if ((rt * 5 % 1) < .62) o.glow = C.fa4; x += Math.sin(rt * 70) * .9 }
      if (t >= T.bite && t < T.slot + .3) { const u = seg(t, T.out, T.land), b = seg(t, T.push, T.slot), n = t - T.land, s = t - T.slot; if (t < T.bite + .07) o.mono = C.wht;
        if (t < T.out) { const k = E.out(seg(t, T.bite, T.bite + .05)) * (1 - .5 * seg(t, T.bite + .06, T.out)); o.sx = 1 + .32 * k; o.sy = 1 - .38 * k; o.rot = -.1 * k }
        else if (s < 0) { [x, y] = knock(t, x, y); o.map = 0; if (u < 1) { const q = E.io(u) * Math.PI; o.yaw = q < 1.5708 ? q : q - Math.PI; o.up = Math.sin(u * 3.14) * 17; o.sc *= 1 + Math.sin(u * 3.14) * .36; o.glow = C.wht; o.pose = 'cheer'; o.rot = .2 * u } else { o.pose = 'stand'; o.rot = (.2 + Math.sin(n * 20) * .1) * (1 - b) - Math.sin(b * 3.14) * .16; o.sx = 1 + .22 * kick(n, 11) * Math.cos(n * 32); o.sy = 1 - .26 * kick(n, 11) * Math.cos(n * 32) } }
        else { o.sx = 1 - .2 * kick(s, 12) * Math.cos(s * 32); o.sy = 1 + .2 * kick(s, 12) * Math.cos(s * 32) } } }
    // 甩完了晕：东倒西歪、眼冒金星，半秒才站稳
    { const q = t - MISS - i * .012, n = q - DIZ; if (q > 0 && n < .3) { const k = 1 - E.in(seg(q, DIZ - .16, DIZ)), s = q * 20 + i * 2.3; if (n < 0) { o.pose = 'stand'; o.rot = Math.sin(s) * .38 * k; x += Math.sin(s + .5) * 5 * k; o.sy = 1 - .06 * k * (1 + Math.sin(q * 27 + i)); for (let j = 0; j < 3; j++) { const e = q * 8.5 + j * TAU / 3 + i, X = x + o.rot * 40 + Math.cos(e) * 10, Y = y - 49 + Math.sin(e) * 5; if (Q.some((_, k) => { if (k === i) return 0; const p = pos(k, t); return Math.abs(X - p[0]) < 17 && Y > p[1] - 41 && Y < p[1] })) continue; at(y + (Math.sin(e) > 0 ? .3 : -.3), () => D.spr('spin_star', R(X), R(Y), { ax: 3.5, ay: 3.5, top: 1 })) } } else { o.sx = 1 - .16 * kick(n, 12) * Math.cos(n * 30); o.sy = 1 + .2 * kick(n, 12) * Math.cos(n * 30) } } }
    // 差一格：站进来的四张红桃描粉边；外头那张没描边，急得直蹦
    if (i >= 4 && t > MISS + DIZ && t < T.lit2 && !lt) { if (top5) o.glow = C.wm3; else { if (say('one', rt)) o.glow = (rt * 7 | 0) % 2 ? C.wht : C.fa4; const s = (t - MISS) * 15, q = seg(t, MISS + DIZ, MISS + DIZ + .1) * (1 - seg(t, T.nd, T.nd + .06)); x += (6 + Math.sin(s) * 3) * q; y += 4 * q; o.up = Math.abs(Math.sin(s)) * 3; o.rot = Math.sin(s) * .16 * q } }
    if (lt) { o.map = 0; o.sc *= pop(lt, .32); o.glow = lt < .08 ? C.wht : i >= 4 && t > T.lit2 ? C.wm3 : C.fa4; o.pose = 'cheer'; o.up = lt < .28 ? Math.sin(lt / .28 * 3.14) * 11 : Math.abs(Math.sin((t * 2.3 + (i % 5) * .17) * 3.14)) * 3.5 }
    let gh = null; if (i < 5 && t > T.tap1 + .04 && t < T.home1 + .4) { const d = dash(i, i, t); x = d.x; y = d.y + (t < T.go1 ? dp : 0); o = { ...o, ...d, y: 0, up: d.up || 0, rot: d.rot || 0, map: 0 }; if (d.ghost) gh = d }
    if (i >= 4 && t > T.tap2 + .04 && t < T.go2 + .6) { const k = i - 4, e = E.out(seg(t, T.tap2 + .05, T.go2 - .02)), g = G2; if (g < 0) { o.sx = 1 + .18 * e; o.sy = 1 - .26 * e; o.rot = (k - 2 || .6) * -.12 * e; o.pose = 'hit'; o.up = 0 } else { const z = seg(g, .06, .36); o.up = g < .06 ? E.out(g / .06) * 15 : 15 + Math.sin(z * 3.14) * 13 - 15 * z * z; o.rot = (k - 2) * .13 * (1 - z) + (k < 2 ? -1 : 1) * E.io(z) * TAU; o.sy = 1 + .22 * kick(g, 8); o.sx = 1 - .1 * kick(g, 8); o.sc *= 1.08; o.pose = g < .3 ? 'cheer' : 'cut'; o.glow = g < .1 ? C.wht : g < .3 ? C.wm3 : 0; if (g > .36) { const n = g - .36; o.pose = 'cheer'; o.sx = 1 + .2 * kick(n, 12) * Math.cos(n * 34); o.sy = 1 - .24 * kick(n, 12) * Math.cos(n * 34) } } }
    if (G2 > .5 && t < T.p3 && i !== BIT) { o.pose = 'cheer'; o.up = Math.abs(Math.sin((t * 2.4 + i * .23) * 3.14)) * 4 }
    // 打完了：蹦到跟前让手指抹抹牌角的牙印，5 长回 6，放大跳一下，再蹦回自己那格
    if (i === BIT && t > T.pat && t < T.back + .3) { const e = E.io(seg(t, T.pat, T.pat + .28)) - E.io(seg(t, T.back, T.back + .28)), n = t - T.heal, big = E.back(seg(n, .03, .24)) * (1 - seg(t, T.back, T.back + .16)), air = 1 - seg(t, T.pat, T.pat + .1), up0 = (o.up || 0) * air, rot0 = Math.atan2(Math.sin(o.rot), Math.cos(o.rot)) * air; x = mix(x, SPOT[0], e); y = mix(y, SPOT[1], e); o.map = 0; o.rot = rot0; o.glow = 0; o.pose = 'stand'; o.sc = mix(o.sc, 1.3, e) * (1 + .5 * big); o.up = up0 + Math.sin(seg(t, T.pat, T.pat + .28) * 3.14) * 34 + Math.sin(seg(t, T.back, T.back + .28) * 3.14) * 30 + Math.sin(seg(n, .03, .36) * 3.14) * 15; if (e < 1) o.pose = 'cheer'; if (t > T.rub && n < 0) { const s = (t - T.rub) * 30; o.rot = Math.sin(s) * .05; o.sy = 1 - Math.abs(Math.sin(s)) * .06; o.sx = 1 + Math.abs(Math.sin(s)) * .05 } if (n > 0) { const q = E.io(seg(n, 0, .2)) * Math.PI; if (q < Math.PI) o.yaw = q < 1.5708 ? q : q - Math.PI; o.pose = 'cheer'; o.glow = n < .16 ? C.wht : C.fa4 } }
    if (fast > 420) for (let j = 3; j >= 1; j--) { const q = t - j * .0085, [gx, gy] = pos(i, q); at(gy - .1, () => put(gx, gy, { t: tb, still: 1, sc: o.sc, rot: o.rot, pose: 'hit', noshadow: 1, melt: .3 + j * .17 })) }
    if (G1 > .03 && G1 < .5 && i < 5) { lay(y, () => put(x, y, { ...o, noshadow: 1, glow: C.fa4 })); return }
    if (G2 > 0 && G2 < .4 && i >= 4) { lay(y, () => put(x, y, { ...o, noshadow: 1 })); return }
    if (gh) for (let j = 3; j >= 1; j--) { const q = dash(i, i, t - j * .012); lay(q.y - .1, () => put(q.x, q.y, { ...o, ...q, noshadow: 1, mono: C.fa3, melt: .35 + j * .15 })) }
    lay(y + (lt ? 1 : 0) + (i === BIT && t > T.out && t < T.slot ? 30 : 0), () => put(x, y, o));
    // 刀光垫在兵身后：盖得住怪，盖不住牌
    if (h && !lt) at(Math.min(y - 13, stand(Math.max(0, Math.abs(a) - 40))[1] - .5), () => { const u = t - h.t - .02, c = Math.cos(h.a), k = Math.sin(h.a), d = h.s & 1 ? 1 : -1; chop(x + c * 9, y - 18 + k * 10, 31, h.a - 1.25 * d, 2.7 * d, u, .17, ['wht', 'wht', 'cy3', 'cy2'], 10); if (u > .02 && u < .13) D.burst(x + c * 38, y - 18 + k * 38, (u - .02) / .11, 6, 3, 13, C.wht, h.s, 1) }) });
  // 老K
  { const panic = t > T.rush + .1 && t < T.r2 + .1, joy = t > T.word1 && t < T.rush || t > T.word2 && t < T.p3, duck = seg(t, T.tap1 + .05, T.go1 - .03) * (1 - seg(t, T.go1, T.go1 + .05)) + seg(t, T.tap2 + .05, T.go2 - .02) * (1 - seg(t, T.go2, T.go2 + .05));
    const x = CX + (panic ? Math.sin(t * 50) * 1.6 : 0) + (t > T.bite && t < T.bite + .2 ? Math.sin(t * 90) * 2 : 0), y = CY + 6 + dp;
    lay(y, () => guy(KING, x, y, { t: tb, ph: 0, sc: 1.35, pose: joy ? 'cheer' : panic ? 'cheer' : t > T.go1 && t < T.go1 + .3 ? 'cut' : 'stand', up: (joy ? Math.abs(Math.sin(t * 9)) * 5 * (1 - duck) : panic ? Math.abs(Math.sin(t * 17)) * 5 : 0), rot: (panic ? Math.sin(t * 24) * .13 : 0) + cl(w * .00016, -.14, .14), sx: 1 + duck * .1, sy: 1 - duck * .14 }));
    if (panic) for (let i = 0; i < 3; i++) { const q = (t * 2.6 + i / 3) % 1, s = i & 1 ? 1 : -1; at(999, () => D.rect(x + s * (13 + q * 13), y - 54 - Math.sin(q * 3.14) * 9 + q * 8, 2, 3, C.cy3, 1)) } }
  if (t > T.worm && t < T.go1 + 1) at(t < T.go1 ? 258 : 900, () => drawWorm(t));
  // 地上的圈都先画，不压牌：蹦出去落地、按回槽里、冲完回来、转进来、长回去
  for (const [z, d, r, c, w, p] of [[T.land, .28, 30, ['wht', 'p1'], 4, () => OUT], [T.slot, .28, 34, ['wht', 'fa4', 'fa3'], 5, () => pos(BIT, t)], ...[0, 1, 2, 3, 4].map(k => [T.home1 + (k - 2) * .02, .25, 22, ['p2', 'p0'], 2, () => pos(k, t)]), [FULL, .3, 122, ['wht', 'wm3', 'hl'], 6, () => [CX, CY]], [T.pat + .28, .25, 26, ['p2', 'p0'], 3, () => SPOT], [T.heal + .3, .35, 46, ['wht', 'fa4', 'hl'], 5, () => SPOT]]) { const u = t - z; if (u > 0 && u < d) at(-999, () => wave(...p(), u, d, r, c, w)) }
  // 亮光刺也垫在那张牌后头
  { const u = t - FULL, [x, y] = pos(8, t); if (u > 0 && u < .24) at(stand(40)[1] - .5, () => D.burst(x, y - 20, u / .24, 12, 18, 38, C.wht, .3, 1)); const h = t - T.heal - .06; if (h > 0 && h < .4) at(SPOT[1] - .5, () => { D.burst(SPOT[0], SPOT[1] - 44, seg(h, 0, .3), 16, 24, 62, C.wht, .2, 1); D.burst(SPOT[0], SPOT[1] - 44, seg(h, .05, .4), 12, 26, 56, C.fa4, .5, 1) }) }
  at(196, () => pulse(rt, -1));
  flush(); pulse(rt, 1);
  // 抡圆了：刀光连成环
  if (fast > 260 && t > T.r2 - .12 && t < T.nd - .1) { const k = seg(fast, 260, 1100), sp = 40 + 74 * k, p = phi(t); for (let j = 0; j < 3; j++) { const a = p + j * 120 + 20; arc(RX + 26 + j * 3, RY + 25 + j * 2, CY - 15, a + sp, a, 4 + 8 * k, ['wht', 'cy3', 'cy2']); if (k > .5) arc(RX + 14, RY + 14, CY - 14, a + 60 + sp * .8, a + 60, 5 * k, ['cy3', 'cy2', 'cy1']) } }
  if (t > T.r2 - .1 && t < T.r2 + .8) for (let i = 0; i < 26; i++) { const z = T.r2 - .06 + i * .024, u = t - z; if (u < 0 || u > .28 || z > MISS) continue; const a = phi(z) * DG + i * 2.4, x = CX + Math.sin(a) * (RX + 24), y = CY - 14 - Math.cos(a) * (RY + 24), q = u / .28, vx = -Math.cos(a) * 60 + Math.sin(a) * 90, vy = -Math.sin(a) * 60 - Math.cos(a) * 70; D.line(x + vx * q, y + vy * q, x + vx * (q + .16), y + vy * (q + .16), 1, q < .5 ? C.wht : C.fa3, 1) }
  // 手指按住盘子边刹车：火星子顺着盘子转的方向往外蹿
  if (t > T.brk && t < MISS + .2) for (let i = 0; i < 26; i++) { const z = T.brk + i * .0125, u = t - z; if (u < 0 || u > .2 || z > MISS + .02) continue; const [x, y] = tip(z), a = (z < MISS ? 124 : 116) * DG, q = u / .2, s = 90 + H(i * 7) * 120, e = (H(i * 3) - .5) * 1.1, c = -Math.cos(a), k = -Math.sin(a), vx = (c * Math.cos(e) - k * Math.sin(e)) * s, vy = (k * Math.cos(e) + c * Math.sin(e)) * s; D.line(x + vx * u, y + vy * u + 160 * u * u, x + vx * (u + .03), y + vy * (u + .03) + 160 * u * u, q < .4 ? 2 : 1, q < .35 ? C.wht : q < .7 ? C.fa4 : C.fa2, 1) }
  // 嘎嘣：崩出来的碎渣
  { const u = t - T.bite, [x, y] = pos(BIT, T.bite); if (u >= 0 && u < .5) { D.burst(x + 4, y - 40, seg(u, 0, .22), 10, 5, 32, C.wht, .3, 1); bits(x + 2, y - 36, u, 16, 3, [C.p2, C.wht, C.p1, C.hl], 74, .5) } }
  // 点一下：整个盘子一沉，一圈白光从边上弹开，亮光沿着盘子边往前头跑
  for (const [z, c] of [[RT1, ['wht', 'fa4', 'fa3']], [RT2, ['wht', 'wm3', 'hl']]]) { const u = rt - z; if (u < 0 || u > .6) continue; wave(TP[0], TP[1] + dp, u, .3, 30, c, 5); const q = E.out(seg(u, 0, .22)); if (u < .3) for (const s of [-1, 1]) arc(RX * 1.29, RY * 1.29, CY + dp, 178 - s * Math.max(0, q * 80 - 46), 178 - s * q * 80, 7, c) }
  // 顺子冲出去
  if (G1 > 0 && G1 < .7) {
    if (G1 > .055) wave(CX, CY - 40, G1 - .02, .42, 230, ['wht', 'fa4', 'fa3', 'fa2'], 9, .8);
    for (let k = 0; k < 5; k++) { const d = dash(k, k, t); if (!d.from) continue; const b = E.io(seg(d.u, .2, 1.05)), hx = d.u > .62 ? END[k][0] : d.x, hy = d.u > .62 ? END[k][1] : d.y - 20; streak(mix(d.from[0], hx, b), mix(d.from[1], hy, b), hx, hy, 11 * (1 - b * .7), ['wht', 'fa4', 'fa3', 'fa2']) }
    for (let k = 0; k < 5; k++) { const u = G1 - .1 - Math.abs(k - 2) * .012, [ex, ey] = END[k], bx = ex + (k - 2) * 7, by = ey - 22 + Math.abs(k - 2) * 5; boom(bx, by, u, 27, k + 2); chop(ex, ey, 42, -2.95 + (k - 2) * .3, 3.7 * (k < 2 ? -1 : 1), u, .26, ['wht', 'wht', 'fa4', 'fa3'], 13) }
  }
  if (G1 > 0 && G1 < 1.6) { paper(CX, 110, G1 - .08, 44, 11, 120, 1.3); for (let k = 0; k < 5; k++) bits(END[k][0], END[k][1], G1 - .1, 12, k * 7 + 1, [C.fa4, C.wm2, C.ik3, C.fa2, C.wht], 120, .7); }
  // 同花：一大片红桃
  if (G2 > 0 && G2 < 1.3) { if (G2 < .5) { const q = E.out(seg(G2, 0, .5)); heart(CX, CY - 14, 2 + q * 16, 11 * (1 - q) + 1, ['wht', 'wm3', 'hl', 'he']) } darts(G2) }
  if (G2 > 0 && G2 < 2) paper(CX, CY - 40, G2 - .1, 70, 7, 170, 1.5);
  army();
  // 抹伤口：指头底下掉渣；长回去那一下冒爱心、冒亮星
  { const u = t - T.rub; if (u > 0 && t < T.heal) for (let i = 0; i < 6; i++) { const q = (u * 3.4 + i / 6) % 1, X = RUB[0] - 3 + (H(i * 5) - .5) * 10, Y = RUB[1] + 2 + q * 16; D.rect(R(X), R(Y), 2, q < .5 ? 2 : 1, q < .5 ? C.wht : C.fa4, 1) } const h = t - T.heal - .06; if (h > 0 && h < .5) for (let i = 0; i < 6; i++) { const a = i * 1.047 + .4, r = 30 + h * 50, X = R(SPOT[0] + Math.cos(a) * r), Y = R(SPOT[1] - 46 + Math.sin(a) * r * 1.1), l = h < .24 ? 3 : 1; D.rect(X - l, Y, l * 2 + 1, 1, C.wht, 1); D.rect(X, Y - l, 1, l * 2 + 1, C.wht, 1) } }
  // ---- 牌子和大字：全画在最上头 ----
  if (u = say('pair', rt)) { const [x, y] = pos(BIT, t); tag('一对6', x + 18, y - 50, { u: u + .06, c: 'fa4' }) }
  if (u = say('pick', rt)) { const [x, y] = pos(BIT, t), on = (rt * 9 | 0) % 6, pick = (i, l) => l[on === i ? 0 : on === i + 1 ? 1 : 2], v = worm(t), mx = v.x + 1, my = v.y + 19, hx = x + 1, hy = y - 41, L = Math.hypot(hx - mx, hy - my) || 1;
    if (u > .12) for (let i = 0; i < 5; i++) { const a = 178 + i * 10.5, [x0, y0] = rim(a, 1.29), n = (a + 90) * DG; chev(x0, y0, Math.sin(n), -Math.cos(n) * .72, pick(i, ['wht', 'cy3', 'cy2'])) }
    if (u > .04 && t < T.th1) for (let i = 0; i < 3; i++) { const q = (i + .5) / 3; chev(mix(mx, hx, q), mix(my, hy, q), (hx - mx) / L, (hy - my) / L, pick(i + 1, ['wht', 'fa4', 'fa3']), 6) }
    sign('让它咬：6变5，成顺子', 180, 126, 'l', u); tag('转开：躲过去', 82, 330, { up: -1, u: u + .06, c: 'cy3', edge: 'cy2' }) }
  if (u = say('crunch', rt)) loud('嘎嘣！', 42, 117, 114, u, SAY.crunch[1] - SAY.crunch[0]);
  // 大字底下垫一团黑，字才跳得出来
  for (const [k, s, sty] of [['run', '顺子', 'gold'], ['same', '同花', 'red']]) if (u = say(k, rt)) { const d = SAY[k][1] - SAY[k][0], q = seg(u, .05, .1) * (1 - seg(u, d - .1, d - .02)); if (q > 0) for (const [dx, r] of [[-34, 44], [34, 44], [0, 46]]) D.puff(CX + dx, 82, r * (.7 + .3 * q), C.ink, .34 * q, 1); word(s, sty, 62, CX, 82, u, d); if (k === 'same') tag('五张全是红桃', CX, 135, { u: u + .06, c: 'wm3', edge: 'hl' }) }
  if (u = say('call', rt)) sign('点一下：冲！', TP[0] - 12, TP[1] + 18, 'l', u);
  if (u = say('rear', rt)) { const k = (f0 * N + CRAB) * 2, X = mix(S.buf[k], S.buf[k + N * 2], fu), Y = mix(S.buf[k + 1], S.buf[k + N * 2 + 1], fu); tag('后头来了！', X, cl(Y + 5, 346, 386), { up: -1, u: u + .06, c: 'wm3', edge: 'hl' }) }
  // 差一格：盘子边上的箭头指着往哪转
  if (u = say('one', rt)) { if (t < T.lit2) { const s = Math.max(0, Math.sin(rt * 9)) * 7; bend(106 - s, 78 - s, 1.5, 'hl', 'wm3') } sign('就差红桃2，再转一格！', 164, 332, 'l', u, 'wm3', 'hl') }
  if (u = say('heal', rt)) sign('咬掉的养回来了', SPOT[0] + 48, SPOT[1] - 62, 'r', u);
  { const f = hand5(t, rt); finger(f.x, f.y, { press: f.press, tr: f.tr, sc: f.sc }) }
  D.end(flash(t, [[T.bite, 90], [T.tap1, 60], [T.go1, 230], [T.r2, 80], [FULL, 70], [T.word2, 90], [T.tap2, 60], [T.go2, 230]]));
}
(root.Clips = root.Clips || {}).spin = { len: clk.len, draw };
})(window);
