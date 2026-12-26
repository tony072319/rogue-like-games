'use strict';
// 绕：老K 牵着一串牌兵跑，头咬到自己人，圈就合上。圈上是什么牌，圈里的怪就怎么死。
// 手指从头到尾都有事：拖老K → 划开扣着的牌 → 按住勒紧、松手炸 → 把新牌甩进队尾 → 再拖着老K 跑
(function (root) {
const { VW, VH, TAU, H, R, cl, mix, seg, E, spring, pop, tex, card, guy, at, flush, mob, bits, paper, coins, wave, boom, chop, rope, road, record, felt, tag, word, finger, clock, shake, flash } = root.Kit, D = root.Draw, C = D.C;
// 队伍：老K 打头。咬到第五个（梅花9）是顺子，咬到最后一个（黑桃7）是同花
const Q = [[13, 0], [12, 0], [11, 0], [10, 0], [9, 2], [4, 1], [4, 2], [7, 0]].map(([r, s]) => ({ r, s })), GOT = { r: 9, s: 0 };
const RX = 82, RY = 72, CX = 126, CY = 218, A0 = 2.42, ring = a => [CX + Math.cos(a) * RX, CY + Math.sin(a) * RY];
const pts = [[84, 560], [66, 500], [46, 440], [34, 384], [36, 322]]; for (let i = 0; i <= 14; i++) pts.push(ring(A0 - i / 14 * TAU * .965)); const LAST = pts[pts.length - 1]; pts.push([72, 274], [108, 262], [146, 274], [172, 318], [190, 380], [204, 480]); const RD = road(pts); // 上来 → 绕一圈 → 从圈中间穿出去，后头的一个跟一个
const S0 = (() => { let b = 0, d = 1e9; const p = ring(A0); for (let s = 0; s < RD.len * .5; s += 1) { const q = RD.at(s), e = Math.hypot(q[0] - p[0], q[1] - p[1]); if (e < d) { d = e; b = s } } return b })(), END = (() => { let b = 0, d = 1e9; for (let s = S0 + 200; s < RD.len; s += 1) { const q = RD.at(s), e = Math.hypot(q[0] - LAST[0], q[1] - LAST[1]); if (e < d) { d = e; b = s } } return b })(), LOOP = END - S0;
const T0 = { bite: 2.95, lit: 3.05, w1: 3.5, flip: 4.2, up: 4.95, w2: 5.05, suck: 5.52, boom: 5.95, join: 6.7, run: 7.9, end: 9.6 };
const spc = t => mix(28, LOOP / 4, E.io(seg(t, .45, 2.2))), GO = t => seg(t, T0.run, T0.end), head = t => t < T0.bite ? mix(92, END, seg(t, 0, T0.bite)) : END + (RD.len - END + 250) * GO(t) ** 1.8;
const shrink = t => 1 - .3 * E.in(seg(t, T0.suck, T0.boom)) + .3 * E.back(seg(t, T0.boom, T0.boom + .3));
const along = (i, t) => { const o = i <= 4 ? i * spc(t) : 4 * spc(t) + (i - 4) * 27; return head(t) - (t > T0.run ? mix(o, i * 26, E.io(seg(t, T0.run, T0.run + 1.05))) : o) };
// 咬住以后老K 和被咬的那个各让半步，两张牌都露出来；翻出好牌，被顶掉的那个再往外挪
const part = t => E.back(seg(t, T0.bite, T0.bite + .22)) * (1 - seg(t, T0.run, T0.run + .35));
function pos(i, t) { const p = RD.at(along(i, t)); let x = p[0], y = p[1]; if (t > T0.suck && t < T0.run && i < 5) { const k = shrink(t); x = CX + (x - CX) * k; y = CY + (y - CY) * k } if (t > T0.bite) { const e = part(t); if (!i) { x -= 5 * e; y -= 11 * e } else if (i === 4) { const o = E.back(seg(t, T0.up, T0.up + .25)) * (1 - seg(t, T0.run, T0.run + .35)); x += 10 * e + 3 * o; y += 13 * e + 7 * o } } return [x, y, p[2]] }
// 怪：跟着老K 涌下来，被越绕越紧。第 0 只背着一张扣着的牌
const N = 124, M = []; for (let i = 0; i < N; i++) { const h = H(i * 7 + 3), o = i > 104; M.push({ k: i ? h < .52 ? 'worm' : h < .8 ? 'fire' : 'ink' : 'hermit', ph: H(i * 3), out: o, x: 30 + H(i * 11) * 190, y: -120 + H(i * 5) * 270, sp: 30 + H(i * 13) * 16 }) } M[0].x = 126; M[0].y = 110;
let TR; const sim = () => TR || (TR = record(T0.bite + .02, M.map(m => ({ x: m.x, y: m.y, dead: 0 })), (S, t, dt) => {
  const K = pos(0, t), G = Q.map((_, i) => pos(i, t)), o = new Float32Array(N * 3), tight = seg(t, .9, 2.4), wall = []; if (t > .6) for (let q = 0; q < 4; q += .125) { const p = RD.at(head(t) - q * spc(t)); wall.push(p) }
  for (let i = 0; i < N; i++) { const a = S[i], m = M[i]; if (!a.dead) { const pull = m.out ? .1 : .45 + tight * .45; const tx = mix(K[0], CX, i ? pull : 1), ty = mix(K[1], i ? CY : CY + 8, i ? pull : 1), dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy) || 1, v = m.sp * (t < 1 ? 3 : 1.5) * Math.min(1, d / 14) * (i ? 1 : 1.4); let vx = dx / d * v, vy = dy / d * v;
      for (let j = 0; j < N; j++) if (j !== i && !S[j].dead) { const ex = a.x - S[j].x, ey = (a.y - S[j].y) * 1.22, q = !i || !j ? 19 : 12.6; if (Math.abs(ex) < q && Math.abs(ey) < q) { const e = Math.hypot(ex, ey) || .1; if (e < q) { const f = (q - e) * (i ? 9 : 2); vx += ex / e * f; vy += ey / e * f } } }
      for (const w of wall) { const ex = a.x - w[0], ey = a.y - w[1], e = Math.hypot(ex, ey) || .1; if (e < 17) { const inn = ((a.x - CX) / RX) ** 2 + ((a.y - CY) / RY) ** 2 < 1.1 && !m.out, f = (17 - e) * 9; if (inn) { const cx = CX - a.x, cy = CY - a.y, c = Math.hypot(cx, cy) || 1; vx += cx / c * f; vy += cy / c * f } else { vx += ex / e * f; vy += ey / e * f } } }
      for (let g = 0; g < 5; g++) { const ex = a.x - G[g][0], ey = a.y - G[g][1]; if (i && t > .3 && Math.hypot(ex, ey) < 18 && H(i * 17 + g) < .34) a.dead = t }
      a.x += vx * dt; a.y += vy * dt } o[i * 3] = a.x; o[i * 3 + 1] = a.y; o[i * 3 + 2] = a.dead } return o }));
// 后来的一拨：圈合上那会儿从底下和右边围过来，一炸全飞
const LATE = []; for (let i = 0; i < 58; i++) { const low = i < 42, r = i / 7 | 0, c = i % 7, h = H(i * 7 + 5), x = low ? 88 + c * 24 + (r & 1) * 8 + (H(i * 5) - .5) * 11 : 222 + (i & 1) * 15 + (H(i * 5) - .5) * 9, y = low ? 310 + r * 19 + (H(i * 3) - .5) * 8 : 98 + (i - 42) * 12.5 + (H(i * 3) - .5) * 7; if (low && H(i * 31) < .1) continue; LATE.push({ x, y, x0: low ? x + (H(i * 13) - .5) * 70 : 262 + h * 50, y0: low ? 446 + r * 14 + h * 60 : y + (h - .5) * 50, t0: 1.7 + H(i * 17) * 1.7, k: h < .5 ? 'worm' : h < .8 ? 'fire' : 'ink', ph: H(i * 23), i }) }
const latePos = (m, t) => { const u = seg(t, m.t0, m.t0 + 2.5), k = 1 - (1 - u) ** 1.6, near = seg(t, m.t0 + 2, T0.boom) * 5, d = Math.hypot(CX - m.x, CY - m.y) || 1; return [mix(m.x0, m.x, k) + (CX - m.x) / d * near + Math.sin(t * 3 + m.i) * 1.4, mix(m.y0, m.y, k) + (CY - m.y) / d * near] };
// 手指：跟着上面那几件事走，返回 [x, y, 按没按, 有没有拖尾巴]
function hand(t) {
  const g = sim()(T0.bite), bx = g(0), by = g(1), K = q => { const p = pos(0, q); return [p[0] + 14, p[1] - 22] }, go = (a, b, u) => { const k = E.io(cl(u)); return [mix(a[0], b[0], k), mix(a[1], b[1], k)] };
  const a = [bx + 5, by - 12], b = [bx + 40, by - 44], h = [bx + 13, by - 10], j = [bx + 62, by + 40], d = [CX + 9, by + 4], P8 = pos(8, t), tail = [P8[0] + 9, P8[1] - 6];
  const side = q => { const p = K(q), e = E.io(seg(q, T0.bite - .24, T0.bite - .02)); return [p[0] - 31 * e, p[1] + 26 * e] }; // 手点在老K 右半边身上，后头的黑桃Q 看得见；咬上去那一下让到左边，别挡着被咬的是谁
  if (t < T0.bite + .1) return [...side(t), 1, 1];
  if (t < T0.flip - .12) return [...go(side(t), a, seg(t, T0.bite + .5, T0.flip - .16)), 1 - seg(t, T0.bite + .36, T0.bite + .48), 0];
  if (t < T0.flip + .42) return [...go(a, b, seg(t, T0.flip, T0.flip + .4)), seg(t, T0.flip - .12, T0.flip - .02), t > T0.flip ? 1 : 0];
  if (t < T0.suck - .1) return [...go(b, h, seg(t, T0.up + .2, T0.suck - .16)), t < T0.up + .2 ? 1 - seg(t, T0.flip + .42, T0.flip + .55) : 0, 0];
  if (t < T0.boom) return [...h, seg(t, T0.suck - .1, T0.suck), 0];
  if (t < T0.join - .06) { const p = go(h, j, seg(t, T0.boom, T0.boom + .16)); return [...go(p, d, seg(t, T0.boom + .36, T0.join - .1)), 0, 0] }
  if (t < T0.join + .4) return [...go(d, tail, seg(t, T0.join, T0.join + .34)), 1 - seg(t, T0.join + .3, T0.join + .4), 1];
  if (t < T0.run - .06) return [...go(tail, K(t), seg(t, T0.join + .5, T0.run - .12)), 0, 0];
  return [...K(t), seg(t, T0.run - .06, T0.run), t > T0.run ? 1 : 0];
}
const clk = clock([[T0.bite + .01, .15], [T0.boom - .01, .13]], T0.end, [[2.36, 2.86, .3], [4.25, 4.8, .42]]);
function draw(rt) {
  const t = clk(rt), TB = T0.boom; felt('green'); D.lit(34); D.glow(CX, CY + 6, 230, 226, 1.2); shake(t, [[T0.bite, 3], [T0.w1, 3], [T0.w2, 5], [TB, 10]]);
  const g = sim()(Math.min(t, T0.bite)), P = Q.map((_, i) => pos(i, t)), closed = t >= T0.bite && t < TB + .1, UP = t > T0.up;
  if (closed) D.puff(CX, CY, 98 * shrink(t), UP ? C.fa2 : C.g1, .25 + .1 * Math.sin(t * 20), 0); if (t > TB) { const a = 1 - seg(t, TB, TB + 1.8); if (a > 0) D.puff(CX, CY, 76, C.tb0, a * .8, 0) }
  // 绳子：兵和兵之间连着；圈合上就烧起来
  const L = []; for (let q = 0; q <= 4; q += .1) { let [x, y] = RD.at(head(t) - q * spc(t)); if (t > T0.suck) { const k = shrink(t); x = CX + (x - CX) * k; y = CY + (y - CY) * k } L.push([x, y - 9]) }
  if (closed) rope(L, UP ? 7 : 5, t, UP ? ['wht', 'fa4', 'fa3', 'fa2', 'fa1'] : ['fa4', 'fa3', 'fa2'], 1); else if (t < T0.bite) { const l = L.concat([5, 6, 7].map(i => [P[i][0], P[i][1] - 9])); for (let k = 0; k < 5; k++) for (let i = 1; i < l.length - 1; i++) l[i] = [(l[i - 1][0] + l[i][0] * 2 + l[i + 1][0]) / 4, (l[i - 1][1] + l[i][1] * 2 + l[i + 1][1]) / 4]; for (const [w, c, d] of [[3, C.ink, 1], [1, C.g1, 0]]) for (let i = 1; i < l.length; i++) D.line(l[i - 1][0], l[i - 1][1] + d, l[i][0], l[i][1] + d, w, c) }
  for (let i = 0; i < N; i++) { const m = M[i]; let x = g(i * 3), y = g(i * 3 + 1); const dead = g.raw(i * 3 + 2), q = { t, ph: m.ph, seed: i + 1, flip: (m.out ? P[0][0] : CX) < x, mad: 1 };
    if (dead > .01) { if (t - dead < .6) at(y, () => mob(m.k, x, y, { ...q, u: t - dead, die: i & 1 ? 'pop' : 'cut' })); continue }
    const inn = ((x - CX) / RX) ** 2 + ((y - CY) / RY) ** 2 < 1; if (t > T0.bite && t < TB) { const w = seg(t, T0.bite, T0.bite + .3); q.up = Math.abs(Math.sin(t * (inn ? 9 : 5) + i * 1.7)) * (inn ? UP ? 5 : 3.5 : 2.5) * w; if (inn) { x += (Math.sin(t * 7 + i * 2.1) * 2.4 + (UP ? Math.sin(t * 40 + i) * 1.2 : 0)) * w; q.flip = Math.sin(t * 3.5 + i) > 0 } else { const k = .5 * E.io(seg(t, T0.bite, T0.suck)); x = mix(x, CX + (x > CX ? 16 : -4), k); y = mix(y, CY - 100, k * .7) } } if (inn && t >= T0.suck) { const k = E.in(seg(t, T0.suck, TB)) * .45; x = mix(x, CX, k); y = mix(y, CY, k) }
    if (!i) { if (t < TB) at(y, () => { mob('hermit', x, y, q); const u = t - T0.flip, k = u < 0 ? .56 : mix(.56, 1.15, E.out(seg(u, 0, .4))); card(GOT, x, y + (u > 0 ? 26 : 0), { back: 1, yaw: u < 0 ? 0 : E.io(seg(u, .05, .72)) * Math.PI * 3, sc: k, z: 11 + (u > 0 ? E.out(seg(u, 0, .35)) * 32 : Math.abs(Math.sin(t * 6)) * 1.5), lean: u < 0 ? .25 : 0, top: u > 0 ? 1 : 0, noshadow: 1, glow: u < 0 && (t * 3 | 0) % 2 ? C.fa3 : 0 }) }); continue }
    if (t < TB) { at(y, () => mob(m.k, x, y, q)); continue } const u = t - TB - Math.hypot(x - CX, y - CY) * .0012; at(y, () => mob(m.k, x, y, u < 0 ? q : { ...q, u, die: 'fly', dir: Math.atan2(y - CY + (H(i) - .5) * 26, x - CX + (H(i * 3) - .5) * 26), v: 220, dur: 1 })) }
  if (t > 1.6 && t < TB + 1.2) for (const m of LATE) { if (t < m.t0) continue; const [x, y] = latePos(m, Math.min(t, TB)), u = t - TB - Math.hypot(x - CX, y - CY) * .0011; if (y < 436 && x < 254) at(y, () => mob(m.k, x, y, { t, ph: m.ph, seed: 300 + m.i, mad: 1, flip: x > CX, ...(u > 0 ? { u, die: 'fly', dir: Math.atan2(y - CY + (H(m.i) - .5) * 30, x - CX), v: 230, dur: .9 } : {}) })) }
  // 队尾那张黑桃7 正被三只虫子啃
  if (t > 1.3 && t < TB + .8) for (let i = 0; i < 3; i++) { const a = [2.6, .5, 1.5][i], k = 1 - E.out(seg(t, 1.3 + i * .15, 1.9 + i * .15)), x = P[7][0] + Math.cos(a) * (15 + k * 50), y = P[7][1] + 3 + Math.sin(a) * (9 + k * 40), u = t - TB - .12; at(y + 1, () => mob('worm', x, y, { t: t * 1.6, ph: i * .3, mad: 1, flip: Math.cos(a) > 0, seed: 200 + i, ...(u > 0 ? { u, die: 'fly', dir: a, v: 160 } : {}) })) }
  // 兵
  Q.forEach((c, i) => { const [x, y] = P[i], on = i < 5 && t > T0.lit + i * .075 && t < TB + .5 && !(UP && i === 4), u = t - T0.lit - i * .075, go = t < T0.bite || t > T0.run + .05, joy = t > TB + .1 && t < T0.run, sw = (t * 2.6 + i * .37) % 1, cut = (i < 5 && t > .4 && t < T0.bite || i === 7 && t > 1.6 && t < TB) && sw < .45, hurt = i === 7 && t > 1.9 && t < TB && !(t > 2.3 && t < T0.bite + .1) && (t * 1.6 % 1) < .12;
    at(y + (on ? 1 : 0), () => { guy(c, x, y, { t, ph: i * .13, walk: go ? 3.4 : 0, sc: (i ? 1.06 : 1.22) * (on ? pop(u, .3) : 1), up: on && u < .3 ? Math.sin(seg(u, 0, .3) * 3.14) * 9 : joy ? Math.abs(Math.sin((t * 2.6 + i * .2) * 3.14)) * 6 : 0, glow: on ? u < .1 ? C.wht : UP ? C.fa4 : C.fa3 : t > 2.36 && t < T0.bite && (i === 4 || i === 7) ? i === 4 ? C.fa3 : C.wht : 0, pose: joy || on ? 'cheer' : cut ? 'cut' : go ? 'hit' : 'stand', dim: UP && i === 4 && t < TB, mono: hurt ? C.wht : 0, rot: hurt ? .1 : 0 }); if (cut) chop(x, y - 14, 20, H(i + R(t * 2.6)) * 6, 2.4, sw / 2.6, .15, ['wht', 'cy3', 'cy2'], 5) }) });
  // 圈里翻出来的黑桃9：落地变成兵，蹦进队尾
  if (t >= TB) { const u = t - TB, bx = g(0), by = g(1); if (t < T0.join) at(by + 70, () => card(GOT, mix(bx, CX, seg(u, 0, .3)), by + 26, { z: 43 * (1 - E.bounce(seg(u, .1, .62))), sc: 1.15, top: 1 })); else { const q = seg(t, T0.join, T0.join + .5), e = pos(8, t), X = mix(CX, e[0], E.io(q)), Y = mix(by + 26, e[1], E.io(q)); at(Y, () => guy(GOT, X, Y, { t, up: Math.sin(q * 3.14) * 40, walk: t > T0.run ? 3.4 : 0, sc: 1.06 * pop(t - T0.join, .3), glow: C.fa3, pose: 'cheer' })) } }
  // 下一拨怪已经在往下走了，接回开头
  if (t > T0.run) for (let i = 0; i < N; i++) { const m = M[i], y = m.y - (T0.end - t) * 100; if (y > -20) at(y, () => mob(m.k, m.x, y, { t: t - T0.end, ph: m.ph, seed: i + 1, flip: (m.out ? 60 : CX) < m.x, mad: 1 })); if (!i && y > -40) at(y + .1, () => card(GOT, m.x, y, { back: 1, sc: .56, z: 11, lean: .25, noshadow: 1 })) }
  flush();
  if (t >= T0.bite && t < T0.bite + .4) { const p = P[4], u = t - T0.bite; D.burst(p[0], p[1] - 14, seg(u, 0, .35), 12, 6, 36, C.wht, .3, 1); wave(p[0], p[1] - 8, u, .35, 44) }
  { const u = t - TB; boom(CX, CY - 4, u, 76, 2); wave(CX, CY, u, .5, 210, ['wht', 'fa4', 'fa3', 'fa2'], 10, .8); wave(CX, CY, u - .09, .5, 165, ['fa4', 'fa2', 'fa1'], 6, .8); coins(CX, CY - 10, u - .08, 30, 5, 110, 1.15); paper(CX, CY - 20, u, 50, 7, 140, 1.7); if (u > .72 && u < 1.05) bits(CX, g(1) + 10, u - .72, 14, 9, [C.wht, C.p2, C.fa4], 70, .3) }
  if (UP && t < TB) for (let i = 0; i < 4; i++) { const k = E.out(seg(t, T0.up + i * .05, T0.up + .14 + i * .05)), hx = mix(g(0), CX, 0), hy = g(1) - 44, dx = P[i][0] - hx, dy = P[i][1] - 22 - hy, d = Math.hypot(dx, dy), a = 30 / d, b = mix(a, 1 - 15 / d, k); if (k > 0) for (const [w, c] of [[4, C.fa1], [2, C.fa4]]) D.line(hx + dx * a, hy + dy * a, hx + dx * b, hy + dy * b, w, c, 1) }
  if (UP && t < T0.suck) { const hx = g(0), hy = g(1) - 46; D.burst(hx, hy, seg(t - T0.up, 0, .4), 14, 16, 58, C.fa4, .1, 1); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 2; D.line(hx + Math.cos(a) * 34, hy + Math.sin(a) * 38, hx + Math.cos(a) * 42, hy + Math.sin(a) * 47, 1, C.fa4, 1) } }
  // 梅花9 那块牌子快碰到黑桃10 的时候往下让一格，拿一根细线牵着，别糊住 10 的点数
  const dn4 = 36 * E.io(seg(45 - P[4][1] + P[3][1], 0, 14)), chip = (n, txt, w, u, o) => { const [x, y] = P[n], dn = n === 4 ? dn4 : 0, lo = n === 7 ? Math.max(8, P[4][1] - y + 33 + dn4) : 0, ed = C[o.edge || 'fa3']; if (dn > 2) { D.line(x + 18, y - 20, x + 18, y - 34 + dn, 3, C.ink, 1); D.line(x + 18, y - 20, x + 18, y - 34 + dn, 1, ed, 1) } tag(txt, x + 21 + w / 2, y - 14 + dn + lo, { notail: 1, u: u * 3, ...o }); if (u > .04) for (let k = 0; k < 4; k++) D.line(x + 15 + k, y - 20 - k, x + 15 + k, y - 20 + k, 1, ed, 1) };
  if (t > 2.36 && t < T0.bite + .1) chip(4, '老K 咬 9：顺子', 76, t - 2.36, { c: 'fa4' }); if (t > 2.44 && t < T0.bite + .1) chip(7, ['老K 咬 7：同花更狠', '可它快没命了'], D.tw('老K 咬 7：同花更狠') + 10, t - 2.44, { edge: 'wht', c: ['wht', 'hl'] });
  { const u = Math.min(t - .35, 2.4 - t); if (u > 0) { const k = Math.min(1, u * 6), x = g(0), y = g(1) - 58 - Math.abs(Math.sin(t * 5)) * 4; D.disc(x, y + 7, 10 * k, C.ink, 1); D.disc(x, y + 7, 8.6 * k, C.fa1, 1); if (k > .7) D.text('？', x + .5, y + 1, C.fa4, 0, 1, .5) } } // 背上那张扣着的牌：一开头就标出来，值得圈
  word('顺子', 'gold', 52, CX, CY - 146, t - T0.w1, T0.flip + .1 - T0.w1); if (t > T0.flip + .05 && t < T0.up) tag('这张也算！', g(0) - 2, g(1) + 4, { up: -1, u: t - T0.flip - .05, c: 'fa4' });
  word('同花顺', 'red', 62, CX, CY - 162, t - T0.w2, 1.75); if (t < T0.w2 + 1.66) tag('9 到 K 连着，全是黑桃', CX, CY - 106, { u: t - T0.w2 - .1, c: 'fa4', edge: 'hl', notail: 1 }); if (t > T0.join + .35 && t < T0.run + .2) tag('这张归你了', pos(8, t)[0] + 10, pos(8, t)[1] + 5, { up: -1, dx: 27, u: t - T0.join - .35, c: 'fa4' });
  { const [x, y, press, drag] = hand(t), tr = []; if (drag) for (let i = 14; i >= 0; i--) { const p = hand(t - i * .013); tr.push([p[0], p[1]]) } finger(x, y + (press ? 0 : Math.sin(t * 5) * 2), { press, rot: -1.05 * seg(t, 2.5, 2.8) * (1 - seg(t, T0.bite + .3, T0.bite + .5)), tr: drag ? tr : null }) }
  D.end(flash(t, [[T0.bite, 90], [T0.up, 110], [TB, 230]]));
}
(root.Clips = root.Clips || {}).loop = { len: clk.len, draw };
})(window);
