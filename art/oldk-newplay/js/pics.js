'use strict';
// 每张效果图一个函数，t＝时间（秒）
(function (root) {
const D = root.Draw, C = D.C, T = root.Tile, A = root.Army, B = root.Big, S = root.Scene, W = root.Word, { cl, mix, H, TAU, EA, pin } = S, cv = () => document.getElementById('cv'), R = Math.round;
const VW = 272, VH = 588;
const box = (x, y, w, h, fill, edge, hi) => { x = R(x); y = R(y); D.rect(x + 1, y, w - 2, h, C.ink, 1); D.rect(x, y + 1, w, h - 2, C.ink, 1); D.rect(x + 1, y + 1, w - 2, h - 2, C[edge], 1); D.rect(x + 2, y + 2, w - 4, h - 4, C[fill], 1); if (hi) D.rect(x + 2, y + 1, w - 4, 1, C[hi], 1) };
const txt = (s, x, y, c = 'p2', al = 0, z = 1, ol = 'ink') => D.text(s, x, y, C[c], ol ? C[ol] : 0, z, al);

// 三排的位置：前排三个，中排、后排各五个
const ROWY = [384, 432, 480], ROWX = [[86, 136, 186], [36, 86, 136, 186, 236], [36, 86, 136, 186, 236]];

// ---- 打起来：中排凑成葫芦，正把怪往里吸 ----
function fight(t = 1.37) {
  D.palette(); D.size(cv(), VW, VH); S.felt({ rim: 1 }); D.lit(16); D.glow(136, 410, 330, 150, 1.1); D.glow(136, 250, 150, 235); D.glow(136, 250, 56, 255);
  const cx = 136, my = 250, fun = y => 7 + Math.max(0, (my - y) / 226) ** .92 * 112;
  // 还没吸进去的：两边、后头
  const L = S.crowd(5, 14, 34, 262, 372, { dx: 16, dy: 13, area: (x, y) => { const r = Math.abs(x - cx); if (y > my - 6) return r > 74 + (y - my) * .28 ? .86 - (y - my) / 210 : 0; return r < fun(y) + 12 ? 0 : 1 } });
  for (const m of L) { const d = cx - m.x; m.rot = d / 420 + (H(m.ph * 99 | 0) - .5) * .16 } S.horde(L, t);
  // 旋风：两条带子绕着漏斗往下转
  const band = front => { for (let y = 30; y < my; y++) { const r = fun(y), n = Math.ceil(r * 6.3); for (let i = 0; i < n; i++) { const a = i / n * TAU; if ((Math.sin(a) > 0) !== front) continue; const q = ((a / TAU * 3 + (my - y) * .021 + t * .9) % 1 + 1) % 1; if (q < .1) D.px(cx + Math.cos(a) * r, y + Math.sin(a) * r * .2, q < .03 ? C.fa4 : q < .065 ? C.fa3 : C.fa2, front ? 1 : 0) } } };
  band(false);
  const N = 118, spin = []; for (let i = 0; i < N; i++) { const u = ((i + .5) / N + t * .04) % 1, y = 26 + (my - 34) * u ** .82, arm = i % 3, a = arm / 3 * TAU + u * 9.5 + t * 2.4 + (H(i * 3) - .5) * .5, r = fun(y) * (.84 + H(i * 5) * .22); spin.push({ x: cx + Math.cos(a) * r, y: y + Math.sin(a) * r * .2, z: Math.sin(a), rot: a * 1.4 + H(i) * 6, sc: cl(1.05 - u ** 5 * .5, .5, 1), k: T.KINDS[H(i * 7) * 97 % 12 | 0] }) }
  spin.sort((a, b) => a.z - b.z); for (const m of spin) T.draw(m.k, m.x, m.y + 9, { still: 1, rot: m.rot, sc: m.sc, noshadow: 1, noleg: 1 });
  band(true);
  // 葫芦
  const gx = cx + Math.sin(t * 30) * 1, gy = 354, gn = S.gourd(); D.disc(cx, gy + 2, 30, C.tb0, 0, .28);
  for (let k = 0; k < 26; k++) { const a = k / 26 * TAU + t, r0 = 40 + H(k) * 8, r1 = r0 + 8 + H(k * 3) * 16; D.line(cx + Math.cos(a) * r0, 304 + Math.sin(a) * r0 * 1.2, cx + Math.cos(a) * r1, 304 + Math.sin(a) * r1 * 1.2, 1, k & 1 ? C.fa3 : C.fa2, 1) }
  D.spr(gn, gx, gy, { ax: 36, ay: 104, rot: Math.sin(t * 9) * .05 }); D.disc(gx, gy - 100, 7, C.fa4, 1, .5); { const n = W.img('收', 21, 'gold', 'ma'); const m = D.mas(n); D.spr(n, gx, gy - 30, { ax: m.w / 2, ay: m.h / 2 - 1, rot: Math.sin(t * 9) * .05 }) }
  // 两头近身在砍的
  S.slash(58, 356, 27, -2.6, 2.3, 7, [C.wht, C.fa4, C.fa3]); S.slash(212, 352, 25, -1.2, 2.2, 7, [C.wht, C.cy3, C.cy2]);
  [['w8', 34, 352, .35], ['t1', 60, 338, .5], ['s5', 232, 346, .45], ['w1', 214, 332, .6], ['t2', 246, 366, .25]].forEach(([k, x, y, u], i) => S.broken(k, x, y, u, i + 3));
  // 三排兵
  const rows = [[[8, 0], [8, 2], [5, 3]], [[9, 0], [9, 1], [13, 2], [9, 3], [13, 3]], [[4, 1], [7, 1], [11, 1], [12, 1], [2, 1]]];
  rows.forEach((row, j) => row.forEach(([r, s], i) => { const x = ROWX[j][i], y = ROWY[j], hot = j === 1; if (hot) { D.glow(x, y - 16, 30, 230); for (let k = 0; k < 5; k++) { const a = H(k * 7 + i) * TAU, q = (t * 1.3 + H(k + i * 9)) % 1; D.rect(x + Math.cos(a) * 15, y - q * 34, 1, 3, k & 1 ? C.fa4 : C.fa3, 1) } } A.draw({ r, s }, x, y, { t, raise: hot ? 5 : 0, arm: hot ? -.1 : j === 0 ? [.9, 1.2, -.3][i] : null, up: hot ? 1 : 0 }) }));
  return { cx, my };
}
root.Pics = { fight, box, txt, VW, VH, ROWX, ROWY };
})(window);
(function (root) {
const D = root.Draw, C = D.C, T = root.Tile, A = root.Army, B = root.Big, S = root.Scene, W = root.Word, P = root.Pics, { cl, mix, H, TAU, EA, pin } = S, cv = () => document.getElementById('cv'), R = Math.round, { box, txt, VW, VH } = P;
const SU = [0, 1, 2, 3];
// 黑底小牌子，字在正中
const tag = (s, x, y, o = {}) => { const w = D.tw(s) + (o.pad || 12), h = o.h || 17, x0 = R(x - w * (o.al == null ? .5 : o.al)); box(x0, y, w, h, o.fill || 'nv1', o.edge || 'nv3', o.hi); D.text(s, x0 + w / 2, y + (h - 13 >> 1), C[o.c || 'p2'], 0, 1, .5); return w };
// 顶栏：第几波、四个老K、牌库
function top(o = {}) {
  D.rect(0, 0, VW, 25, C.nv0, 1); D.rect(0, 25, VW, 1, C.g0, 1); D.rect(0, 26, VW, 1, C.ink, 1);
  D.text(o.wave || '第二波', 8, 6, C.yel, 0); const n = '牌堆 ' + (o.deck == null ? 31 : o.deck); D.text(n, VW - 8, 6, C.p1, 0, 1, 1);
  for (const s of SU) { const x = 88 + s * 25, on = !(o.dead || []).includes(s); pin('crown', x, 3, { map: on ? root.Soldier.SUIT[s] : D.GR || (D.GR = greyMap()) }); D.spr('mp' + s, x + 3, 13, { ax: 0, ay: 0, top: 1, map: on ? (s ? null : SPL) : D.GR }); if (!on) { D.line(x, 4, x + 14, 21, 2, C.red, 1) } }
}
const SPL = D.swap({ sp: 'b2', sl: 'ice', ink: 'b1' });
const greyMap = () => { const m = new Uint8Array(256); root.ART.K.forEach((k, i) => { const h = root.ART.PAL[k][1], v = [1, 3, 5].reduce((a, j, q) => a + parseInt(h.slice(j, j + 2), 16) * [.3, .59, .11][q], 0); m[i + 1] = v > 190 ? C.gry : v > 110 ? C.dgry : v > 40 ? C.nv2 : C.ink }); return m };
// 桌上的空位
const slot = (x, y, o = {}) => { const w = 38, h = 50, x0 = x - 19, y0 = y - 25, c = o.hot ? C.fa3 : C.tb4; if (o.hot) { D.dith(x0 + 1, y0 + 1, w - 2, h - 2, C.fa2, .35, 1); } else D.dith(x0 + 1, y0 + 1, w - 2, h - 2, C.tb0, .5); for (let i = 0; i < w; i++) if (o.hot || (i + 1) % 6 < 4) { D.px(x0 + i, y0, c, o.hot); D.px(x0 + i, y0 + h - 1, c, o.hot) } for (let i = 0; i < h; i++) if (o.hot || (i + 1) % 6 < 4) { D.px(x0, y0 + i, c, o.hot); D.px(x0 + w - 1, y0 + i, c, o.hot) } if (o.hot) for (let i = -1; i <= w; i++) { D.px(x0 + i, y0 - 1, C.fa4, 1); D.px(x0 + i, y0 + h, C.fa4, 1) } if (o.hot) for (let i = -1; i <= h; i++) { D.px(x0 - 1, y0 + i, C.fa4, 1); D.px(x0 + w, y0 + i, C.fa4, 1) } };
// 红按钮、黑按钮
function btn(s, x, y, w, h, o = {}) { const red = o.red; D.rect(x + 1, y + 3, w - 2, h - 1, C.ink, 1); box(x, y, w, h, red ? 'c1' : 'nv2', red ? 'fa2' : 'nv3', red ? 'xr5' : 'pe'); if (red) { D.rect(x + 2, y + 2, w - 4, 3, C.c2, 1); D.rect(x + 2, y + h - 5, w - 4, 3, C.c0, 1) } if (o.z === 2) D.text(s, x + w / 2, y + (h - 24 >> 1) - 1, C[o.c || 'wht'], C.ink, 2, .5); else D.text(s, x + w / 2, y + (h - 13 >> 1) + (o.dy || 0), C[o.c || 'p2'], red ? C.ink : 0, 1, .5) }
// 摆牌那一屏里三排的位置
const CX = i => 74 + i * 42, CY = [209, 265, 321], SLOTS = [[1, 2, 3], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4]];
// 一排左边的牌子：第几排、现在是什么牌型
function rowTag(j, name, o = {}) { const y = CY[j] - 24; box(6, y, 45, 48, o.hot ? 'fa0' : 'nv1', o.hot ? 'fa3' : 'nv3'); D.text(['前排', '中排', '后排'][j], 28, y + 5, C[o.hot ? 'fa4' : 'gry'], 0, 1, .5); if (o.big) { const n = W.img(name, name.length > 2 ? 15 : 19, 'gold', 'ma', { fat: 1, sp: -2 }), m = D.mas(n); pin(n, R(28 - m.w / 2 + 1), y + 17) } else D.text(name, 28, y + 25, C[o.c || (o.hot ? 'fa4' : 'p2')], 0, 1, .5) }
const ROWS = [[[8, 0], [8, 2], [5, 3]], [[9, 0], [9, 1], null, [9, 3], [13, 3]], [[4, 1], [7, 1], [11, 1], [13, 1], null]];
// 牌型从小到大一条，场上有的亮着
const LAD = ['一对', '两对', '三张', '顺子', '同花', '葫芦', '炸弹', '同花顺'];
function ladder(y, on = [], next = []) { let x = 5; LAD.forEach((s, i) => { const w = s.length * 12 + 7, a = on.includes(s), b = next.includes(s); box(x, y, w, 17, a ? 'g1' : b ? 'fa0' : 'nv1', a ? 'g2' : b ? 'fa3' : 'nv3'); D.text(s, x + w / 2, y + 2, C[a ? 'ink' : b ? 'fa4' : 'gry'], 0, 1, .5); x += w + 1 }) }
// 牌架：漏过去的麻将自己排成一手
function rack(y, list, t = 0) {
  for (let j = 0; j < 14; j++) for (let x = 6; x < VW - 6; x++) D.px(x, y + 14 + j, j === 0 || j === 13 ? C.ink : j === 1 ? C.w4 : j < 4 ? C.w3 : j < 11 ? (H((x / 19 | 0) + j * 3) > .7 ? C.w1 : C.w2) : C.w1, 1);
  for (let i = 0; i < 14; i++) { const x = 18 + i * 18.15; if (list[i]) { const n = T.make(list[i], 1), m = D.mas(n); D.spr(n, x, y + 21 - (Math.sin(t * 5 + i) > .6 ? 1 : 0), { ax: m.w / 2, ay: m.h, top: 1 }) } else { D.rect(x - 6, y + 17, 12, 7, C.w0, 1); D.rect(x - 6, y + 17, 12, 1, C.ink, 1) } }
}
// 牌架上头那句话
const rackNote = (y, n) => D.text('再漏 ' + (14 - n) + ' 张，它们就胡了', VW - 8, y, C.fa3, C.ink, 1, 1);
function backdrop(t, o = {}) { D.palette(); D.size(cv(), VW, VH); S.felt({ rim: 0 }); D.lit(18); D.glow(136, 320, 330, 175, 1.05); D.glow(136, 450, 170, 200) }
// 等着开打的怪
const WAIT = S.crowd(9, 4, 40, 272, 144, { dx: 16, dy: 13 });
function waiting(t) { const L = WAIT.filter(m => !(m.x > 194 && m.x < 252 && m.y > 92)).map(m => ({ ...m })); L.push({ k: 'zh', x: 222, y: 142, ph: .3, z: 3 }); S.horde(L, t); for (const [x, y, p] of [[40, 154, 0], [66, 148, .4], [18, 144, .7], [92, 158, .2], [118, 150, .55]]) T.draw('bird', x, y, { t, ph: p, flip: x < 40, up: 26 }) }
const need = (x, y, ls) => { ls.forEach(([k, n], i) => { const yy = y - ls.length * 9 + i * 19 + 2; if (typeof k === 'number') D.spr(B.suit(k), x - 16, yy, { ax: 0, ay: 0, top: 1 }); else B.stampTop && B.stampTop(k, x - 14, yy + 2); D.text('剩' + n, x + 9, yy + 1, C.fa4, C.ink, 1, .5) }) };

function plan(t = .8, o = {}) {
  backdrop(t); waiting(t); top();
  // 这波来了谁
  { const s = [['小怪', 160], ['大块头', 1], ['幺鸡', 12]]; D.rect(0, 158, VW, 18, C.nv0, 1); D.rect(0, 158, VW, 1, C.nv3, 1); D.rect(0, 175, VW, 1, C.nv3, 1); let x = 12; for (const [a, b] of s) { D.text(a, x, 161, C.p1, 0, 1); x += D.tw(a) + 5; D.text(b, x, 161, C.fa3, 0, 1); x += D.tw(String(b)) + 12 } D.text('会飞，专啄后排', x - 6, 161, C.gry, 0, 1) }
  ROWS.forEach((row, j) => SLOTS[j].forEach((q, i) => { const c = row[i], x = CX(q), y = CY[j]; if (!c) slot(x, y, { hot: 1 }); else B.draw({ r: c[0], s: c[1] }, x, y, {}) }));
  rowTag(0, '一对'); rowTag(1, '三条'); rowTag(2, '散牌');
  // 空位里写着差什么、牌库里还剩几张
  { const x = CX(2), y = CY[1]; D.text('K 剩2', x, y - 16, C.fa4, C.ink, 1, .5); D.text('9 剩1', x, y + 3, C.fa4, C.ink, 1, .5) } { const x = CX(4), y = CY[2]; D.spr(B.suit(1), x, y - 4, { ax: 7.5, ay: 15, top: 1 }); D.text('剩5', x, y + 3, C.fa4, C.ink, 1, .5) }
  ladder(350, ['一对', '三条'], ['同花', '葫芦']);
  // 手里三张，上头写着摆哪儿能成什么
  const hd = [[2, 1, 52, -.07, '去后排，', '同花'], [13, 2, 136, 0, '去中排，', '葫芦'], [8, 3, 220, .07, '去前排，', '三条']];
  for (const [r, s, x, rot, a, b] of hd) { B.draw({ r, s }, x, x === 136 ? 446 : 451, { big: 1, rot, lift: x === 136 ? 5 : 3 }) }
  for (const [r, s, x, rot, a, b] of hd) { const w = D.tw(a + b) + 8, y = x === 136 ? 378 : 384; box(x - w / 2, y, w, 17, 'nv0', 'fa2'); D.text(a, x - w / 2 + 4, y + 2, C.p1, 0, 1); D.text(b, x - w / 2 + 4 + D.tw(a), y + 2, C.fa3, 0, 1) }
  D.text('摆两张，剩下一张甩出去砸怪', 136, 497, C.p1, C.ink, 1, .5);
  btn('再摸一手', 10, 513, 104, 30, {}); D.text('再摸一手', 0, -40, C.p2); btn('开打', 122, 513, 140, 30, { red: 1 });
  rack(558, ['t1', 't1', 't1', 'w8', 'w8'], t); rackNote(556, 5);
}
// ---- 打仗那一屏完整的样子 ----
function skill(x, y, w, h, row, name, o = {}) { // 一个大招按钮：哪一排、什么牌型、攒了多少
  const hot = o.hot, u = o.u == null ? 1 : o.u; D.rect(x + 1, y + 3, w - 2, h - 1, C.ink, 1); box(x, y, w, h, hot ? 'fa1' : u >= 1 ? 'c1' : 'nv1', hot ? 'fa4' : u >= 1 ? 'fa3' : 'nv3'); if (hot) D.dith(x + 2, y + 2, w - 4, h - 4, C.fa2, .5, 1); if (u < 1) { const k = R((h - 4) * u); D.rect(x + 2, y + h - 2 - k, w - 4, k, C.fa0, 1); D.rect(x + 2, y + h - 2 - k, w - 4, 1, C.fa2, 1) }
  D.text(row, x + w / 2, y + 4, C[hot ? 'fa4' : u >= 1 ? 'xr5' : 'gry'], hot ? C.fa0 : 0, 1, .5); const n = W.img(name, name.length > 3 ? 20 : 24, u >= 1 ? 'gold' : 'white', 'ma', { fat: 1, sp: name.length > 3 ? -4 : -4 }), m = D.mas(n); pin(n, R(x + w / 2 - m.w / 2 + 1), y + (name.length > 3 ? 20 : 18)) }
function fightFull(t) {
  P.fight(t); top({ deck: 31 }); { const n = W.img('宝葫芦！', 48, 'gold', 'ma', { fat: 1, sp: -9 }), m = D.mas(n); pin(n, R(136 - m.w / 2), 34) }
  { const s = '一口气收了 86 只'; const w = D.tw(s) + 14; box(136 - w / 2, 92, w, 18, 'nv0', 'fa2'); D.text(s, 136, 95, C.fa4, 0, 1, .5) }
  for (let i = 0; i < 26; i++) { const u = (H(i * 7) + t * .6) % 1, a = H(i * 3) * TAU, x0 = 60 + H(i) * 150, y0 = 300 + H(i * 5) * 70; S.coin(mix(x0, 246, u * u), mix(y0, 36, u ** 1.6) + Math.sin(u * 3.14) * -20, H(i) + t) }
  skill(8, 493, 82, 52, '前排 一对', '哥俩好', { u: .55 }); skill(95, 493, 82, 52, '中排 葫芦', '宝葫芦', { hot: 1 }); skill(182, 493, 82, 52, '后排 同花', '五朵金花', {});
  D.text('兵自己打。亮了就点，点一下放一招', 136, 560, C.p1, C.ink, 1, .5);
}
Object.assign(P, { skill, fightFull, tag, top, slot, btn, CX, CY, SLOTS, rowTag, ROWS, plan, greyMap, ladder, rack, rackNote, backdrop, waiting });
})(window);
