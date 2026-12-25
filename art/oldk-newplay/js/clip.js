'use strict';
// 会动的小样，也是前三张效果图的底子。每一帧只看时间 t；每只怪从头到尾是同一只。
(function (root) {
const D = root.Draw, C = D.C, T = root.Tile, A = root.Army, B = root.Big, S = root.Scene, W = root.Word, P = root.Pics, { cl, mix, H, TAU, EA, pin } = S, R = Math.round, { box, VW, VH, CX, CY, SLOTS, ROWX, ROWY, slot, btn, brush, small, pill } = P;
const seg = (t, a, b) => cl((t - a) / (b - a), 0, 1), sprg = (x, k = 13, w = 22) => x <= 0 ? 0 : 1 - Math.exp(-k * x) * Math.cos(w * x), pop = x => x <= 0 ? 0 : x > .5 ? 1 : 1 + Math.exp(-11 * x) * Math.sin(26 * x) * .42;
const DECK = [48, 452], HX = [36, 103, 169, 236], HY = [472, 468, 468, 472], HR = [-.05, -.015, .015, .05];
const CARDS = [[2, 1], [13, 2], [9, 2], [8, 3]];
const TK = { press: .8, deal: 1, foe: 1.6, pong: 2.5, k0: 3.15, k1: 4.0, h0: 4.4, h1: 5.15, a0: 5.55, a1: 5.95, b0: 6.25, b1: 6.65, s0: 7.35, s1: 8.05, go: 8.75, stand: 9.25, duo: 11.7, gourd: 13.15, win: 16, pick: 17.4, flip: 18.1, tap: 20.5, end: 22.25 };
const LEN = TK.end;
// 停一下的地方：[什么时候, 停多久]。画面时间减掉停的，就是里头的时间
const STOP = [[TK.pong + .02, .1], [TK.k1 + .02, .05], [TK.h1 + .02, .05], [TK.a1 + .02, .06], [TK.b1 + .02, .06], [TK.s1 + .02, .06], [TK.duo + .09, .12], [TK.gourd + .02, .1], [TK.flip + 3 * .3 + .24, .08], [TK.tap + .02, .05]];
const warp = rt => { let off = 0; for (const [a, d] of STOP) { const s = a + off; if (rt <= s) break; const k = Math.min(d, rt - s); off += k; if (k < d) return rt - off } return rt - off }, LONG = LEN + STOP.reduce((a, b) => a + b[1], 0);
const ROW = [[[8, 0], [8, 2], [5, 3]], [[9, 0], [9, 1], [13, 2], [9, 3], [13, 3]], [[4, 1], [7, 1], [11, 1], [12, 1], [2, 1]]];
// 换过位子以后：梅花K 去第五路顶大块头，方块K 躲到中间
const FR = ROW.map(r => r.slice()); FR[1] = [[9, 0], [9, 1], [13, 3], [9, 3], [13, 2]];

// ---- 怪的名册 ----
const fill = (n, parts, seed) => { const L = []; for (const [k, c] of parts) for (let i = 0; i < c; i++) L.push(k); while (L.length < n) L.push(parts[0][0]); return L.map((k, i) => [H(i * 37 + seed), k]).sort((a, b) => a[0] - b[0]).map(q => q[1]) };
// 每种认准一路，先来的站前头；带记号的是后来才出的
const LATE = { b: TK.foe + .2, s: TK.foe + .4, n: TK.foe + .6 };
const Q = P.mob([['t1', 1], ['bird', 1, , 'b'], ['w5', 1], ['s2', 1, , 's'], ['t7', 1], ['t9', 1, , 'n'], ['w8', 2], ['zh', 2]], P.LANE).map(m => ({ ...m, late: LATE[m.tag], half: m.k === 'w8' ? m.i % 2 : 0 }));
const BIG = [CX(4), 134];
// 大块头出来以后，挨着它的让开
const shove = (x, y, t) => { if (y > 78 && x > 176) { const u = EA.out(seg(t, TK.pong, TK.pong + .3)), d = x < BIG[0] ? -1 : 1; if (Math.abs(x - BIG[0]) < 36) x += d * (36 - Math.abs(x - BIG[0])) * u } return x };
function crowd(t) {
  const L = [], br = [];
  for (const m of Q) { let x = m.x, y = m.y, rot = 0, up; if (m.late) { const u = (t - m.late - H(m.i) * .3) / .5; if (u <= 0) continue; y = mix(-16, y, EA.out(cl(u, 0, 1))) } x = shove(x, y, t);
    if (m.k === 'zh') { const u = (t - (TK.pong - .34) - H(m.i * 3) * .1) / .26; if (u >= 1) continue; if (u > 0) { const e = EA.in(u); x = mix(m.x, BIG[0], e); y = mix(m.y, BIG[1] - 10, e) - Math.sin(u * Math.PI) * 14; rot = u * 5 } }
    const td = m.k === 't9' ? TK.a1 + H(m.i * 5) * .24 : m.k === 'w8' && m.half ? TK.b1 + H(m.i * 5) * .24 : 1e9; if (t < td) L.push({ k: m.k, x, y, ph: m.ph, z: 1, rot, mono: td - t < .05 ? C.wht : undefined }); else if (t < td + .42) br.push([m.k, x, y, (t - td) / .42, m.i]) }
  if (t > TK.pong) { const u = t - TK.pong, g = pop(u + .01); L.push({ k: 'zh', x: BIG[0], y: BIG[1], ph: .3, z: 3, still: u < .35, sx: g }) }
  S.horde(L, t); for (const [k, x, y, u, i] of br) S.broken(k, x, y, u, i);
  { const u = (t - TK.pong) / .4; if (u > 0 && u < 1) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = 20 + EA.out(u) * 34; D.disc(BIG[0] + Math.cos(a) * r, BIG[1] - 16 + Math.sin(a) * r * .8, 4 * (1 - u), C.p1, 1, .8 - u * .6) } }
}
const ring = (x, y, on) => { const r = on ? 8 : 11; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; D.px(x + Math.cos(a) * r, y + Math.sin(a) * r, C.wht, 1); D.px(x + Math.cos(a) * (r - 1), y + Math.sin(a) * (r - 1), C.wht, 1); D.px(x + Math.cos(a) * (r + 1), y + Math.sin(a) * (r + 1), C.ink, 1) } if (on) D.disc(x, y, 4, C.wht, 1, .5) };
const path = (u, a, b, h = 14) => [mix(a[0], b[0], EA.io(u)), mix(a[1], b[1], EA.io(u)) - Math.sin(u * Math.PI) * h];
function dragged(t, t0, t1, i, to) {
  const from = [HX[i], HY[i]], pk = cl((t - t0) / .14, 0, 1), f = s => path(seg(s, t0 + .12, t1), from, to), p = f(t - .045), q = f(t - .075), vx = (p[0] - q[0]) / .03, u = seg(t, t0 + .12, t1);
  return { x: p[0], y: p[1] - 6 * pk, rot: cl(vx * .0011, -.42, .42) + HR[i] * (1 - pk), sc: mix(1, 1.18, EA.back(pk)) * mix(1, .62, EA.in(u)), f: f(t), lift: 3 + 14 * pk * (1 - u * .8) };
}
const spark = (x, y, u, n = 10, r = 26, c = ['fa4', 'fa3', 'fa2']) => { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const a = i / n * TAU + n, k = r * EA.out(u); D.line(x + Math.cos(a) * k, y + Math.sin(a) * k * 1.1, x + Math.cos(a) * (k + 7 * (1 - u)), y + Math.sin(a) * (k + 7 * (1 - u)) * 1.1, 1, C[c[i % 3]], 1) } };
const shake = (t, a, d, f, k) => t > a && t < a + d ? Math.sin((t - a) * f) * k * (1 - (t - a) / d) : 0;

// ---- 摆牌那一屏 ----  o.pic＝1 还摸不摸；o.pic＝2 只能留两张
function table(t, o = {}) {
  D.shx = R(shake(t, TK.pong + .02, .3, 90, 4) + shake(t, TK.a1, .16, 100, 2) + shake(t, TK.b1, .16, 100, 2)); D.shy = 0;
  // 轮到你分牌的时候，上头的怪暗一点，眼睛先看桌子
  D.palette(); D.size(document.getElementById('cv'), VW, VH); S.felt({ rim: 0 }); D.lit(18); const dm = seg(t, TK.pong + .5, TK.pong + .8) * (1 - seg(t, TK.b1 + .1, TK.b1 + .3)); D.glow(136, mix(320, 390, dm), 330, mix(175, 170, dm), 1.05); D.glow(136, 450, 170, 200);
  crowd(t); if (dm > 0) { D.dith(0, 27, VW, 113, C.nv0, .32 * dm, 0); T.draw('zh', BIG[0], BIG[1], { t, ph: .3, z: 3 }) } P.top({ deck: 35 - cl(Math.floor((t - TK.deal) / .12) + 1, 0, 4) });
  // 对面出牌
  const nf = [TK.foe, TK.foe + .2, TK.foe + .4, TK.pong - .22], fall = (a, h = 90) => t < a ? 400 : h * (1 - EA.in(cl((t - a) / .22, 0, 1))), ls = t < nf[0] ? [P.F1, P.F1, 1] : t < TK.a1 ? [P.F2, P.F1, seg(t, nf[0], nf[0] + .25)] : t < TK.b1 ? [P.F3, P.F2, seg(t, TK.a1, TK.a1 + .25)] : [P.F4, P.F3, seg(t, TK.b1, TK.b1 + .25)];
  const n = t < nf[0] + .22 ? 390 : t < nf[1] + .22 ? 400 : t < nf[2] + .22 ? 420 : t < TK.pong ? 510 : t < TK.a1 ? 410 : t < TK.b1 ? R(mix(410, 320, seg(t, TK.a1, TK.a1 + .25))) : R(mix(320, 240, seg(t, TK.b1, TK.b1 + .25)));
  { const out = nf.filter(a => t > a).length; P.wall(t > TK.pong + .5 ? 5 : 4 - out, t > TK.pong + .5 ? '五' : '四') }
  const pos = P.strip(140, ls[0], { prev: ls[1], u: ls[2], n, big: t >= TK.pong ? 1 : 0, hit: t > TK.a1 && t < TK.a1 + .1 || t > TK.b1 && t < TK.b1 + .1, fall: t < nf[0] ? {} : { bird: fall(nf[0]), s2: fall(nf[1]), t9: fall(nf[2]), zh: fall(nf[3]) }, pop: t >= TK.pong ? 1 : 0 });
  if (t > TK.pong && t < TK.pong + .75) { const u = t - TK.pong; brush('碰！', 164, 92, 50, 'red', { sc: mix(2, 1, cl(u * 8, 0, 1)) * pop(u) * (1 - EA.in(seg(u, .6, .75))), rot: -.08 }) }
  // 桌上的牌
  const got = { '1_2': [TK.k1, 0], '2_4': [TK.h1, 1] }, dealt = t > TK.deal;
  const wave = (j, i) => { const t0 = j === 1 ? TK.k1 : j === 2 ? TK.h1 : 1e9, d = t - t0 - .1 - i * .055; return d > 0 && d < .4 ? d : -1 };
  const swp = t > TK.s0, su = EA.io(seg(t, TK.s0 + .12, TK.s1)), sh = Math.sin(su * Math.PI), eye = t > TK.b1 + .2 && t < TK.go; if (eye) P.lane(4, 180, CY[1] + 27, t > TK.s1 ? 'fa3' : 'tr2', .2 + (t > TK.s1 ? 0 : Math.sin(t * 12) * .06));
  ROW.forEach((row, j) => SLOTS[j].forEach((q, i) => { if (swp && j === 1 && (i === 2 || i === 4)) return; const g = got[j + '_' + i], c = row[i], x = CX(q), y = CY[j]; if (g && t < g[0]) { slot(x, y, { hot: 1 }); if (j === 1) { if (dealt) D.text('K 剩2', x, y - 7, C.fa4, C.ink, 1, .5); else { D.text('K 剩3', x, y - 16, C.fa4, C.ink, 1, .5); D.text('9 剩1', x, y + 3, C.fa4, C.ink, 1, .5) } } else { D.spr(B.suit(1), x, y - 4, { ax: 7.5, ay: 15, top: 1 }); D.text('剩' + (dealt ? 5 : 6), x, y + 3, C.fa4, C.ink, 1, .5) } return }
    const d = wave(j, i), up = d > 0 ? Math.sin(d / .4 * Math.PI) * 9 : 0, k = g ? pop(t - g[0] + .002) : 1; B.draw({ r: c[0], s: c[1] }, x, y, { sc: g ? mix(1.3, 1, cl((t - g[0]) * 10, 0, 1)) * k : 1, lift: up, rot: d > 0 ? Math.sin(d * 16) * .07 : 0 }) }));
  if (swp) { const pk = cl((t - TK.s0) / .12, 0, 1) * (1 - seg(t, TK.s1, TK.s1 + .1)); B.draw({ r: 13, s: 3 }, mix(CX(4), CX(2), su), CY[1] + sh * 12, { rot: -sh * .08 }); const x = mix(CX(2), CX(4), su), y = CY[1] - sh * 26 - pk * 4; B.draw({ r: 13, s: 2 }, x, y, { rot: sh * .1, sc: 1 + pk * .12, lift: 2 + pk * 12 }); if (t < TK.s1 + .05) ring(x + 6, y + 12, true); spark(CX(4), CY[1], (t - TK.s1) / .35, 12) }
  if (t > TK.b1 + .25 && t < TK.go) { const u = t - TK.b1 - .25, k = pop(u) * cl(u * 8, 0, 1); if (k > .03) brush('换个位子', 136, 412, 46, 'gold', { sc: k }); if (u > .2) { D.text('大块头走最右边这一路', 136, 446, C.p2, C.ink, 1, .5); D.text('梅花扛打，让梅花K 去挡', 136, 464, C.fa3, C.ink, 1, .5) } }
  const kOn = t > TK.k1 + .1, hOn = t > TK.h1 + .1; P.rowTag(0, '一对'); if (kOn) P.rowTag(1, '葫芦', { hot: 1, sc: pop(t - TK.k1 - .1) }); else P.rowTag(1, '三张'); if (hOn) P.rowTag(2, '同花', { hot: 1, sc: pop(t - TK.h1 - .1) }); else P.rowTag(2, '听同花', { c: 'fa3' });
  spark(CX(2), CY[1], (t - TK.k1) / .35, 12); spark(CX(4), CY[2], (t - TK.h1) / .35, 12);
  P.ladder(350, ['一对'].concat(kOn ? ['葫芦'] : ['三张'], hOn ? ['同花'] : []));
  // 手上
  const small4 = TK.deal + .8;
  if (t < TK.deal + .25) { const u = EA.in(seg(t, TK.deal, TK.deal + .2)); brush('还摸不摸？', 136, 388, 36, 'gold', { sc: 1 + Math.sin(t * 5) * .015 - u * .95 }) }
  else if (t < TK.go) { const u = pop(t - TK.deal - .55) * cl((t - TK.deal - .55) * 8, 0, 1) * (1 - EA.in(seg(t, TK.b1, TK.b1 + .18))); if (u > .04) brush('只能留两张', 136, 387, 34, 'gold', { sc: u }) }
  if (o.pic !== 1 && t < TK.deal + .9) { const dy = EA.in(seg(t, TK.deal + .45, TK.deal + .9)) * 160; for (let i = 6; i >= 0; i--) B.draw({ back: 1 }, DECK[0] - i * .6, DECK[1] + i * 1.4 - 4 + dy, { noshadow: i < 6 }) }
  if (t < TK.press + .3) { const dn = t > TK.press - .04 && t < TK.press + .12 ? 3 : 0; btn('', 10, 512 + dn, 122, 44 - dn, {}); D.rect(12, 514 + dn, 118, 40 - dn, C.nv2, 1); small('再摸一把', 71, 526 + dn, { px: 22 }); D.text('打赢多亮一样', 71, 539 + dn, C.p2, 0, 1, .5); btn('', 140, 512, 122, 44, { red: 1 }); small('开打', 201, 534, { px: 28 }) }
  if (!o.pic && t > .25 && t < TK.press + .2) { const u = EA.io(seg(t, .25, TK.press - .05)); ring(mix(160, 84, u), mix(600, 534, u), t > TK.press - .05) }
  const busy = { 1: [TK.k0, TK.k1], 0: [TK.h0, TK.h1], 2: [TK.a0, TK.a1], 3: [TK.b0, TK.b1] }, foc = [];
  if (dealt) CARDS.forEach(([r, s], i) => { const [b0, b1] = busy[i], t0 = TK.deal + i * .12, x = t - t0; if (x < 0) return;
    if (t < b0) { const e = sprg(x * 1.15, 9, 15), fl = cl((x - .08) / .2, 0, 1), X = mix(DECK[0], HX[i], e), Y = mix(DECK[1], HY[i], e) - Math.sin(cl(x / .3, 0, 1) * Math.PI) * 26, idle = Math.sin(t * 2.1 + i * 1.3) * 1.2; B.draw({ r, s }, X, Y + (x > .6 ? idle : 0), { big: 1, rot: HR[i] + (1 - cl(x * 2.6, 0, 1)) * -.5, flipx: Math.cos((1 - fl) * Math.PI), lift: 3 + (1 - cl(x * 2, 0, 1)) * 16 }) }
    else if (t < b1) foc.push([i, r, s, b0, b1]) });
  const TAG = [['后排', '同花', '砸二条'], ['中排', '葫芦', '必须上桌'], ['中排', '炸弹', '砸九筒'], ['前排', '三张', '砸八万']]; if (t > small4) TAG.forEach(([a, b, c], i) => { if (t > busy[i][0] || t < small4 + i * .05) return; const x = HX[i], z = i === 1; if (!(i === 2 && kOn)) { box(x - 31, 409, 62, 17, 'nv0', 'fa2'); D.text(a, x - 24, 411, C.p1, 0, 1); D.text(b, x, 411, C.fa3, 0, 1) } box(x - 31, 516, 62, 17, z ? 'fa0' : 'nv0', z ? 'red' : 'cy0'); D.text(c, x, 518, C[z ? 'fa4' : 'cy3'], 0, 1, .5) });
  if (t > small4 + .2 && t < TK.b0) { const x = CX(3), y = CY[0]; pill('换', x + 11, y - 26, 'fa1', 'fa4', 17) } // 要凑三张 8，得把这张 5 换下来
  for (const [i, r, s, b0, b1] of foc) {
    if (i < 2) { const to = i === 1 ? [CX(2), CY[1]] : [CX(4), CY[2]], g = dragged(t, b0, b1, i, to); B.draw({ r, s }, g.x, g.y, { big: 1, rot: g.rot, sc: g.sc, lift: g.lift }); ring(g.f[0] + 6, g.f[1] + 12, true) }
    else { const u = seg(t, b0 + .1, b1), a = seg(t, b0, b0 + .1), tx = i === 2 ? pos.t9 : pos.w8 + 7, at = uu => [mix(HX[i], tx, uu), mix(HY[i], 156, EA.in(uu) * .35 + uu * .65) - Math.sin(uu * Math.PI) * 18], [x, y] = at(u); for (let k = 1; k < 5; k++) { const uu = u - k * .06; if (uu > 0) { const [X, Y] = at(uu); for (let q = 0; q < 10; q++) D.rect(X + (H(q + k * 9) - .5) * 30 * (1 - uu * .5), Y + (H(q * 3 + k) - .5) * 40 * (1 - uu * .5), 2, 2, q & 1 ? C.cy3 : C.cy2, 1) } } B.draw({ r, s }, x, y + Math.sin(a * Math.PI) * 10, { big: 1, rot: u * TAU * 1.5 * (i === 2 ? 1 : -1), sc: mix(1.08, .36, u), lift: 6 * (1 - u) }) }
  }
  for (const [tt, k, w, s] of [[TK.a1, 't9', 0, '少来九十只'], [TK.b1, 'w8', 7, '少来八十只']]) { const u = (t - tt) / .5; if (t < tt) HIT[k] = pos[k]; if (u > 0 && u < 1) { const x = (HIT[k] || XH[k]) + w; S.broken(k, x, 170, u, 3, 1); spark(x, 158, u * 1.4, 9, 20, ['wht', 'cy3', 'cy2']); pill(s, x, 122 - u * 12, 'nv0', 'fa4') } }
  if (t > TK.go) { const u = seg(t, TK.go, TK.go + .2); D.dith(0, 0, VW, VH, C.nv0, .5 * u, 1); brush('开打！', 136, 300, 72, 'gold', { sc: mix(1.6, 1, EA.out(u)) * pop(t - TK.go), rot: -.05 }) }
  D.shx = 0;
}
const HIT = {}, XH = { t9: 168, w8: 200 };

// ---- 打起来的怪：240 只小的，一只大块头。一路一队，前头的死了后头的补上 ----
const LF = q => 36 + q * 50, base = m => (m.q === 0 || m.q === 4 ? 396 : 348) + H(m.i * 7) * 10;
const MOB = Q.filter(m => m.k !== 'zh' && m.k !== 't9' && !m.half).map(m => ({ k: m.k, q: m.q, x0: m.x, x1: LF(m.q) + (m.x - CX(m.q)) * 1.2, y0: m.y, ph: m.ph, i: m.i, ts: TK.stand + .12 + (138 - m.y) / 100 * .5 }));
{ const cnt = { t1: 10, bird: 10, w5: 50, s2: 20, t7: 70, w8: 80 }; for (const m of MOB) cnt[m.k]--; const rest = Object.entries(cnt).map(([k, c]) => [k, Math.max(0, c)]), n = rest.reduce((a, b) => a + b[1], 0), K = fill(n, rest, 23); K.forEach((k, j) => { const q = P.LANE[k], x = LF(q) + (H(j * 5 + 3) - .5) * 42; MOB.push({ k, q, x0: x, x1: x, y0: -14, ph: H(j * 31) * 7, i: 900 + j, ts: TK.stand + .32 + (j / n) ** .85 * 1.55 }) }) }
const TOTAL = MOB.length; MOB.forEach(m => { m.v = 108 + H(m.i * 17) * 44; m.td = 1e9; m.b = m.k === 'bird' ? 432 + H(m.i * 11 + 1) * 40 : base(m) });
for (let q = 0; q < 5; q++) { const L = MOB.filter(m => m.q === q && m.k !== 'bird'), ta = m => m.ts + (m.b - m.y0) / m.v; L.sort((a, b) => ta(a) - ta(b)).forEach((m, j) => { m.L = L; m.j = j }) }
const yAt = (m, t) => { if (t < m.ts) return m.y0; const free = m.y0 + (t - m.ts) * m.v; if (!m.L) return Math.min(m.b, free); let r = 0; for (let i = 0; i < m.j; i++) { const d = m.L[i].td; r += d > t ? 1 : 1 - EA.out(cl((t - d) / .45, 0, 1)) } return Math.min(m.b - r * 2.7, free) };
const xAt = (m, y) => mix(m.x0, m.x1, EA.io(cl((y - m.y0) / 150, 0, 1)));
{ const reg = 44, T0 = TK.stand + .95, T1 = TK.gourd - .12; for (let i = 0; i < reg; i++) { const tt = T0 + (T1 - T0) * ((i + 1) / reg) ** .8; let b = null, bv = -1e9; for (const m of MOB) { if (m.td < 1e8) continue; const v = yAt(m, tt) - (m.k === 'bird' ? 150 : 0) + H(m.i * 7 + i) * 60; if (v > bv) { bv = v; b = m } } if (b) b.td = tt }
  const L = MOB.filter(m => m.td > 1e8 && m.L && m.q > 0 && m.q < 4).map(m => [m, yAt(m, TK.duo)]).filter(q => q[1] > 205).sort((a, b) => b[1] - a[1]).slice(0, 30); for (const [m, y] of L) { m.td = TK.duo + .1 + Math.abs(xAt(m, y) - 136) / 110 * .1; m.duo = 1 } }
MOB.forEach(m => { m.yg = yAt(m, TK.gourd); m.xg = xAt(m, m.yg); m.yd = m.td < 1e8 ? yAt(m, m.td) : 0; m.xd = xAt(m, m.yd) });
const dim = k => { for (const [y, h, a] of [[46, 8, .2], [54, 10, .42], [64, 48, .62], [112, 8, .42], [120, 8, .2]]) D.dith(0, y, VW, h, C.nv0, a * k, 1) };
const dead = t => MOB.reduce((a, m) => a + (t >= m.td ? 1 : 0), 0), D0 = dead(TK.gourd);
// 葫芦：按离得多近，一只一只吸进去
const MY = 242, fun = y => 7 + Math.max(0, (MY - y) / 218) ** .92 * 112;
MOB.filter(m => m.td > 1e8).map(m => ({ m, d: Math.hypot(m.xg - 136, m.yg - MY) + H(m.i * 3) * 60 })).sort((a, b) => a.d - b.d).forEach(({ m }, j, L) => { m.te = .16 + j / L.length * 1.35; m.dur = 1.0 + H(m.i * 5) * .2 });
const bigAt = t => t < TK.stand ? [BIG[0], BIG[1]] : [mix(BIG[0], LF(4), cl((t - TK.stand) / 1.5, 0, 1)), BIG[1] + 262 * EA.io(cl((t - TK.stand) / 3.1, 0, 1))];
const HURT = [[0, 0, .5], [0, 1, .3], [0, 2, .72], [1, 0, .66], [1, 4, .8]];

function soldiers(t, o = {}) {
  const jump = t > TK.duo - .12 && t < TK.duo + .4 ? Math.sin(seg(t, TK.duo - .12, TK.duo + .4) * Math.PI) : 0;
  for (let j = 0; j < 3; j++) FR[j].forEach(([r, s], i) => { const x1 = ROWX[j][i], y1 = ROWY[j], x0 = CX(SLOTS[j][i]), y0 = CY[j], u = (t - TK.stand - (j * .06 + i * .035)) / .42;
    if (u < 1) { const e = EA.io(cl(u, 0, 1)), x = mix(x0, x1, e), y = mix(y0, y1 - 18, e) - Math.sin(cl(u, 0, 1) * Math.PI) * 30; if (u < .55) { const f = Math.cos(cl(u / .55, 0, 1) * Math.PI * .5); B.draw({ r, s }, x, y, { sc: mix(1, .74, e), flipx: Math.max(.06, f), lift: 8 * e }) } else { const f = Math.sin(cl((u - .55) / .45, 0, 1) * Math.PI * .5); A.draw({ r, s }, x, y + 18, { t, sx: Math.max(.06, f), top: 1 }) } return }
    const q = u - 1, land = q < .5 ? Math.exp(-7 * q) * Math.cos(q * 24) * .2 : 0, hot = o.hot && j === 1, duo = jump && j === 0 && i < 2, sw = (t * 2.3 + H(i * 7 + j * 3)) % 1, arm = o.cheer ? -.1 : hot ? -.1 : duo ? 1.4 : sw < .28 ? mix(-.6, 1.7, EA.out(sw / .28)) : mix(1.7, -.6, (sw - .28) / .72); if (hot) D.glow(x1, y1 - 16, 30, 230);
    const X = x1 + (duo ? jump * (i ? -4 : 8) : 0), Y = y1 - (duo ? jump * 26 : 0); A.draw({ r, s }, X, Y, { t, arm, raise: hot || o.cheer ? 5 : 0, up: o.cheer ? Math.abs(Math.sin(t * 7 + i + j)) * 7 : 0, sx: 1 + land, sy: 1 - land });
    const busy = !o.cheer && !hot && !o.calm && !duo && t > TK.stand + .8; if (busy && sw < .3 && s !== 3) S.slash(x1 + 3, y1 - 22 - (s === 0 ? 10 : 0), 20 + (s === 0 ? 8 : 0), -2.7, 2.4, 7 * (1 - sw / .34), s === 1 ? [C.wht, C.fa4, C.fa3] : s === 2 ? [C.wht, C.jd3, C.gn2] : [C.wht, C.cy3, C.cy2]);
    if (busy && s === 3 && r !== 13 && sw > .1 && sw < .5) { const v = (sw - .1) / .4, rr = H(i + (t * 2.3 | 0)) - .5; D.spr('arrow', x1 + rr * 60 * v, y1 - 30 - v * 170, { ax: 3, ay: 8, rot: rr * .35, top: 1 }) }
    const h = HURT.find(q => q[0] === j && q[1] === i); if (h && t > TK.stand + 1.4) { const u = mix(1, h[2], seg(t, TK.stand + 1.4, TK.gourd)); if (u < .97) P.hp(x1, y1 + 3, u) } });
}
function ground() { D.palette(); D.size(document.getElementById('cv'), VW, VH); S.felt({ rim: 1 }); D.lit(16); D.glow(136, 410, 330, 150, 1.1); D.glow(136, 280, 170, 215) }
function bigBar(x, y, u) { D.rect(x - 21, y, 42, 6, C.ink, 1); D.rect(x - 20, y + 1, 40, 4, C.nv2, 1); D.rect(x - 20, y + 1, R(40 * u), 4, C.tr1, 1); D.rect(x - 20, y + 1, R(40 * u), 1, C.tr2, 1) }
const buttons = (t, y, o = {}) => { P.skill(8, y, 82, 52, '前排 一对', '哥俩好', { u: o.a, down: o.da }); P.skill(95, y, 82, 52, '中排 葫芦', '宝葫芦', { u: o.b, down: o.db, blink: Math.sin(t * 16) > 0 }); P.skill(182, y, 82, 52, '后排 同花', '五朵金花', { u: o.c }) };
const saved = (s, y, x = 136) => { const w = D.tw(s) + 16; box(x - w / 2, y, w, 18, 'nv0', 'fa2'); D.text(s, x, y + 3, C.fa4, 0, 1, .5) };

function mow(t) {
  D.shx = R(shake(t, TK.duo + .08, .35, 80, 5)) || (t > TK.stand + 1.4 && Math.sin(t * 13) > .85 ? 1 : 0); ground();
  const L = [], br = []; for (const m of MOB) { if (t >= m.td) { if (t < m.td + .36) br.push(m); continue } const y = yAt(m, t); if (y < -12) continue; L.push({ k: m.k, x: xAt(m, y) + (y > 320 ? Math.sin(t * 22 + m.i) : 0), y, ph: m.ph, z: 1, up: m.k === 'bird' ? 22 : 0, mono: m.td - t < .067 ? C.wht : undefined }) }
  const [bx, by] = bigAt(t); L.push({ k: 'zh', x: bx, y: by, ph: .3, z: 3, mono: Math.abs(t - TK.duo - .13) < .05 ? C.wht : undefined }); S.horde(L, t); for (const m of br) S.broken(m.k, m.xd, m.yd, (t - m.td) / .36, m.i, 0);
  soldiers(t); if (t > TK.stand + 1) bigBar(bx, by - 58, mix(1, .44, seg(t, TK.stand + 2.2, TK.gourd - .1)));
  // 哥俩好：两个 8 一起跳起来，交叉砍两大刀
  { const u = (t - TK.duo - .04) / .26; if (u > 0 && u < 1) { const k = EA.out(cl(u * 2.2, 0, 1)), w = 22 * (1 - EA.in(u)); S.slash(112, 330, 128, -2.75, 2.5 * k, w, [C.wht, C.fa4, C.fa3]); S.slash(160, 330, 128, -.4 - 2.5 * k, 2.5 * k, w, [C.wht, C.cy3, C.cy2]) } }
  const d = dead(t); P.top({ deck: 31 }); P.left(TOTAL - d, TOTAL);
  if (t > TK.duo && t < TK.duo + 1) { const u = t - TK.duo, out = 1 - EA.in(seg(u, .82, 1)); dim(cl(u * 8, 0, 1) * out); brush('哥俩好！', 136, 78, 44, 'gold', { sc: Math.max(.02, mix(2, 1, EA.out(cl(u / .14, 0, 1))) * pop(u) * out), sp: -8 }); if (u > .16) saved('一下砍翻 ' + MOB.filter(m => m.duo && t >= m.td).length + ' 只', 106) }
  const y = 493 + (1 - EA.out(seg(t, TK.stand + .3, TK.stand + .7))) * 110, used = t > TK.duo - .02, ch = seg(t, TK.stand + .7, TK.gourd - .4); buttons(t, y, { a: used ? seg(t, TK.duo, TK.gourd + 4) * .9 : seg(t, TK.stand + .7, TK.duo - .4), b: ch, c: ch * .8, da: t > TK.duo - .14 && t < TK.duo + .06, db: t > TK.gourd - .1 });
  if (t > TK.duo - .6 && t < TK.duo + .12) { const u = EA.io(seg(t, TK.duo - .6, TK.duo - .14)); ring(mix(120, 50, u), mix(585, 530, u), t > TK.duo - .14) } if (t > TK.gourd - .55) { const u = EA.io(seg(t, TK.gourd - .55, TK.gourd - .1)); ring(mix(70, 138, u), mix(575, 528, u), t > TK.gourd - .1) }
  const w = (t - TK.stand) / .3; if (w < 1) brush('开打！', 136, 300 - Math.max(0, w) * 120, 72, 'gold', { sc: Math.max(.05, 1 - Math.max(0, w) * .9), rot: -.05 });
  D.shx = 0;
}
// ---- 宝葫芦 ----
function suck(m, u, p0) { // u＝0..1：先被拽到旋风边上，再打着转往下钻
  const s = p0[0] < 136 ? -1 : 1, ye = cl(p0[1] - 70, 56, 198) + (H(m.i * 3) - .5) * 24, a0 = (s < 0 ? Math.PI : 0) + (H(m.i * 9) - .5) * 1.1, at = v => { const y = mix(ye, MY - 4, v ** 1.15), a = a0 + v * 8.5, r = fun(y) * (.9 + H(m.i * 5) * .16); return [136 + Math.cos(a) * r, y + Math.sin(a) * r * .2, Math.sin(a)] };
  if (u < .3) { const v = u / .3, e = v * v * (3 - 2 * v), b = at(0); return [mix(p0[0], b[0], e), mix(p0[1], b[1], e) - Math.sin(v * Math.PI) * 16, 1, v * 1.5 * s] } const v = (u - .3) / .7, q = at(v); return [q[0], q[1], q[2], 1.5 * s + v * 9 * s] }
function gourd(t, o = {}) {
  const u = t - TK.gourd, on = cl(u / .3, 0, 1), done = seg(u, 2.5, 2.8), cx = 136, my = MY; D.shx = u < .3 ? R(shake(u, 0, .3, 85, 4)) : u < 2.5 && Math.sin(t * 40) > .85 ? 1 : 0; ground(); D.glow(136, 250, 56, 255);
  const L = [], fly = []; let eaten = 0; for (const m of MOB) { if (m.td < 1e8) continue; const y = m.yg, q = (u - m.te) / m.dur; if (q >= .45) eaten++; if (q >= 1) continue; if (q > 0) { const [X, Y, z, rot] = suck(m, q, [m.xg, y]); fly.push({ k: m.k, x: X, y: Y, z, rot, sc: 1 - EA.in(q) * .45 }) } else L.push({ k: m.k, x: m.xg + (136 - m.xg) * .02 * Math.sin(t * 20 + m.i), y, ph: m.ph, z: 1, rot: (136 - m.xg) / 420 * on, up: m.k === 'bird' ? 22 : 0 }) }
  S.horde(L, t); const q = seg(u, 1.45, 2.4), [bx, by] = bigAt(TK.gourd);
  const band = front => { for (let y = 46; y < my; y++) { const r = fun(y) * on, n = Math.ceil(r * 6.3); for (let i = 0; i < n; i++) { const a = i / n * TAU; if ((Math.sin(a) > 0) !== front) continue; const g = ((a / TAU * 3 + (my - y) * .021 + t * 1.6) % 1 + 1) % 1; if (g < .1 * (1 - done)) D.px(cx + Math.cos(a) * r, y + Math.sin(a) * r * .2, g < .03 ? C.fa4 : g < .065 ? C.fa3 : C.fa2, front ? 1 : 0) } } }; band(false);
  if (q < 1) { const e = EA.in(q), sh = Math.sin(t * 40) * 1.4, m = { i: 7 }, [X, Y, , rot] = q > 0 ? suck(m, q, [bx, by - 20]) : [bx + sh, by, 1, -.12 * on]; fly.push({ big: 1, x: X, y: Y + (q > 0 ? 18 * (1 - e) : 0), z: .5, rot, sc: 1 - e * .72, q }) }
  fly.sort((a, b) => a.z - b.z); for (const m of fly) if (m.big) T.draw('zh', m.x, m.y, { t, ph: .3, z: 3, still: 1, rot: m.rot, sc: m.sc, noarm: m.q > .02, noleg: m.q > .02, noshadow: m.q > .02 }); else T.draw(m.k, m.x, m.y + 9, { still: 1, rot: m.rot, sc: m.sc, noshadow: 1, noleg: 1, up: 0 }); band(true);
  soldiers(t, { hot: done < 1, calm: done > 0, cheer: u > 2.85 });
  const gx = cx + (u > .2 && done <= 0 ? Math.sin(t * 34) : 0), eat = eaten / (TOTAL - D0), fat = 1 + eat * .16 * (1 - done) + (done > 0 && done < 1 ? Math.sin(done * Math.PI) * .2 : 0), sc = EA.back(on) * fat, gy = 342 - (1 - on) * 60; D.disc(cx, gy + 2, 30 * sc, C.tb0, 0, .28); if (done <= 0) for (let k = 0; k < 26; k++) { const a = k / 26 * TAU + t, r0 = 40 + H(k) * 8, r1 = r0 + 8 + H(k * 3) * 16; D.line(cx + Math.cos(a) * r0, 294 + Math.sin(a) * r0 * 1.2, cx + Math.cos(a) * r1, 294 + Math.sin(a) * r1 * 1.2, 1, k & 1 ? C.fa3 : C.fa2, 1) }
  if (sc > .03) { D.spr(S.gourd(), gx, gy, { ax: 36, ay: 104, rot: Math.sin(t * 11) * .06 * (1 - done), sc }); const n = W.img('收', 21, 'gold', 'ma'), m = D.mas(n); D.spr(n, gx, gy - 30 * sc, { ax: m.w / 2, ay: m.h / 2 - 1, rot: Math.sin(t * 11) * .06 * (1 - done), sc }) }
  if (u > 2.6) for (let i = 0; i < 40; i++) { const g = (u - 2.6 - H(i * 3) * .25) / 1.0; if (g <= 0 || g >= 1) continue; const a = -1.57 + (H(i) - .5) * 2.6, v = 120 + H(i * 5) * 150, x = cx + Math.cos(a) * v * g, y = 246 + Math.sin(a) * v * g + 260 * g * g, k = i % 3, c = [C.fa4, C.fa3, C.cy3][k], z = 2 + (g < .6 ? 1 : 0); D.rect(x - z, y, z * 2 + 1, 1, c, 1); D.rect(x, y - z, 1, z * 2 + 1, c, 1); D.px(x, y, C.wht, 1) }
  const left = TOTAL - D0 - eaten; P.top({ deck: 31 }); P.left(Math.max(0, left), TOTAL);
  if (u < 2.75) { dim(cl(u * 8, 0, 1) * (1 - seg(u, 2.55, 2.75))); brush('宝葫芦！', 136, 78, 48, 'gold', { sc: mix(2, 1, EA.out(cl(u / .16, 0, 1))) * pop(u), sp: -9 }); if (eaten) saved('一口气收了 ' + eaten + ' 只', 108) } else { brush('打赢了！', 136, 190, 62, 'gold', { sc: mix(1.5, 1, EA.out(cl((u - 2.75) / .16, 0, 1))) * pop(u - 2.75) }); if (u > 3.05) saved('宝葫芦打了个嗝，多亮一样', 228) }
  buttons(t, 493, { a: .2 + u * .12, b: u < .12 ? 1 : 0, c: Math.min(1, .8 + u * .3), db: u < .1 }); D.shx = 0;
}
function draw(rt) { rt = ((rt % LONG) + LONG) % LONG; const t = warp(rt); if (t < TK.stand) table(t); else if (t < TK.gourd) mow(t); else if (t < TK.pick + .3) { gourd(t); if (t > TK.pick) D.dith(0, 27, VW, VH - 27, C.nv0, EA.in(seg(t, TK.pick, TK.pick + .3)), 1) } else P.reveal(t); if (rt > LONG - .35) D.dith(0, 0, VW, VH, C.nv0, seg(rt, LONG - .35, LONG), 1); D.end() }
root.Clip = { at: t => t + STOP.reduce((a, [s, d]) => a + (s < t ? d : 0), 0), draw, table, mow, gourd, ring, seg, pop, sprg, spark, shake, LEN: LONG, TK, TOTAL, MOB, dead, D0, warp };
})(window);
