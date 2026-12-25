'use strict';
// 新规则的几张图：还摸不摸、摸到四张怎么分、打起来
(function (root) {
const D = root.Draw, C = D.C, T = root.Tile, A = root.Army, B = root.Big, S = root.Scene, W = root.Word, P = root.Pics, { cl, mix, H, TAU, pin } = S, R = Math.round, { box, txt, VW, VH, CX, CY, SLOTS, slot, btn, rowTag, top, backdrop } = P;
const brush = (s, x, y, px, sty = 'gold', o = {}) => { const n = W.img(s, px, sty, 'ma', { fat: 1, sp: o.sp == null ? -px * .14 | 0 : o.sp }), m = D.mas(n); D.spr(n, x, y, { ax: o.al === 0 ? 0 : o.al === 1 ? m.w : m.w / 2, ay: m.h / 2, rot: o.rot || 0, sc: o.sc || 1, top: 1 }); return m };
// 对面出的牌：[种类, 几张]；三张就碰
function foes(y, list, o = {}) {
  D.rect(0, y, VW, 40, C.nv0, 1); D.rect(0, y, VW, 1, C.tr0, 1); D.rect(0, y + 39, VW, 1, C.tr0, 1);
  box(6, y + 3, 45, 34, 'nv1', 'nv3'); D.text('对面', 28, y + 5, C.gry, 0, 1, .5); D.text(o.n + '只', 28, y + 20, C.fa3, 0, 1, .5);
  const W1 = 15, gw = n => n >= 3 ? 30 : n === 2 ? 38 : 19, GAP = 5; let w = -GAP; for (const [k, n] of list) w += gw(n) + GAP; let x = R(55 + (VW - 58 - w) / 2);
  for (const [k, n, m] of list) { const g = gw(n), hot = o.hot === k, x0 = x; if (n < 3) x += g / 2 - (W1 + (n - 1) * 12) / 2 | 0;
    if (n >= 3) { const q = T.make(k, 1), mm = D.mas(q); for (let i = 0; i < 3; i++) D.spr(q, x + 7 + i * 6, y + 25 - (i === 1 ? 2 : 0), { ax: mm.w / 2, ay: mm.h, top: 1, rot: (i - 1) * .16 }); brush('碰', x + 13, y + 28, 21, 'red') }
    else { for (let i = 0; i < n; i++) { const q = k === 'bird' ? null : T.make(k, 1); if (q) { const mm = D.mas(q); D.spr(q, x + 7 + i * 12, y + 22, { ax: mm.w / 2, ay: mm.h, top: 1 }) } else T.draw('bird', x + 7 + i * 12, y + 22, { still: 1, noshadow: 1, up: 0 }) }
      if (n === 2) { const c = hot ? C.fa4 : C.fa3; D.rect(x0 + 5, y + 24, g - 10, 1, c, 1); D.px(x0 + 5, y + 23, c, 1); D.px(x0 + g - 6, y + 23, c, 1); D.text('差一张', x0 + g / 2, y + 26, c, 0, 1, .5) } else D.text(m, x0 + g / 2, y + 26, C.gry, 0, 1, .5) }
    x = x0 + g + GAP }
}
const FOE1 = [['t1', 1, '10'], ['s2', 1, '20'], ['t5', 1, '50'], ['w8', 2], ['zh', 2]], FOE2 = [['t1', 1, '10'], ['bird', 1, '10'], ['s2', 1, '20'], ['t5', 2], ['w8', 2], ['zh', 3]];
const HAND = [[2, 1, '后排同花', '砸二条'], [13, 2, '中排葫芦', '必须上桌'], [9, 2, '中排四条', '砸八万'], [8, 3, '前排三条', '砸八万']];
const ROW = [[[8, 0], [8, 2], [5, 3]], [[9, 0], [9, 1], null, [9, 3], [13, 3]], [[4, 1], [7, 1], [11, 1], [12, 1], null]];
function board(o = {}) {
  ROW.forEach((row, j) => SLOTS[j].forEach((q, i) => { const c = row[i], x = CX(q), y = CY[j]; if (!c) slot(x, y, { hot: 1 }); else B.draw({ r: c[0], s: c[1] }, x, y, {}) }));
  rowTag(0, '一对'); rowTag(1, '三条'); rowTag(2, '差一张');
  { const x = CX(2), y = CY[1]; D.text('K 剩' + (o.k == null ? 2 : o.k), x, y - 16, C.fa4, C.ink, 1, .5); D.text('9 剩1', x, y + 3, C.fa4, C.ink, 1, .5) } { const x = CX(4), y = CY[2]; D.spr(B.suit(1), x, y - 4, { ax: 7.5, ay: 15, top: 1 }); D.text('剩' + (o.h == null ? 6 : o.h), x, y + 3, C.fa4, C.ink, 1, .5) }
}
P.foes = foes; P.brush = brush; P.board = board; P.FOE1 = FOE1; P.FOE2 = FOE2; P.HAND = HAND;
// ---- 图一：还摸不摸 ----
function again(t = .8) {
  backdrop(t); P.waiting2(t, false); top({ deck: 35 }); foes(142, FOE1, { n: 340 }); board({ k: 3, h: 6 });
  P.ladder(350, ['一对', '三条'], ['同花', '葫芦']);
  brush('还摸不摸？', 136, 388, 36, 'gold');
  // 左边：我的牌库；右边：它们的牌墙
  const x0 = 70, y0 = 442; for (let i = 6; i >= 0; i--) B.draw({ back: 1 }, x0 - 22 - i * .6, y0 + i * 1.4 - 4, { noshadow: i < 6, rot: 0 });
  [[-.18, -2, 0], [-.04, 12, -5], [.1, 27, -6], [.24, 41, -1]].forEach(([r, dx, dy], i) => B.draw({ back: 1 }, x0 + dx, y0 + dy + 2, { rot: r, lift: 4 + i }));
  const wall = (x, y) => { D.rect(x + 1, y + 1, 11, 17, C.ink, 1); D.rect(x + 2, y + 2, 9, 5, C.iv2, 1); D.rect(x + 2, y + 2, 9, 1, C.iv3, 1); D.rect(x + 2, y + 7, 9, 10, C.jd2, 1); D.rect(x + 2, y + 7, 9, 1, C.jd3, 1); D.rect(x + 2, y + 16, 9, 1, C.jd1, 1) };
  for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) wall(158 + i * 12, 440 - r * 11 + 6); 
  for (let i = 0; i < 3; i++) { const x = 172 + i * 21, y = 421 - (i === 1 ? 4 : 0); D.spr(tback(), x, y, { ax: 8, ay: 9, rot: (i - 1) * .14, top: 1 }) }
  D.text('你摸四张', 70, 474, C.p2, C.ink, 1, .5); D.text('它们出三张', 205, 474, C.p2, C.ink, 1, .5);
  D.text('七成能凑成一排', 70, 490, C.fa3, C.ink, 1, .5); D.text('两成会碰', 205, 490, C.cy3, C.ink, 1, .5);
  btn('再摸一把', 10, 516, 122, 38, {}); btn('开打', 140, 516, 122, 38, { red: 1 }); D.rect(12, 518, 118, 34, C.nv2, 1); D.text('再摸一把', 71, 521, C.p2, 0, 1, .5); D.text('打赢多挑一样', 71, 536, C.fa3, 0, 1, .5);
  D.text('已经摸了两把，打赢亮两样，挑一样', 136, 565, C.p0, C.ink, 1, .5);
}
const tback = () => D.has('tback') ? 'tback' : D.make('tback', 17, 20, p => { for (let y = 0; y < 20; y++) for (let x = 0; x < 17; x++) { const cx = Math.min(x, 16 - x), cy = Math.min(y, 19 - y); if (cx + cy < 1) continue; p(x, y, cx === 0 || cy === 0 || cx + cy === 1 ? C.ink : y < 4 ? C.iv2 : y < 6 ? C.iv1 : x === 1 ? C.jd3 : x > 14 || y > 17 ? C.jd1 : (x + y) % 4 === 0 ? C.jd1 : C.jd2) } });
P.tback = tback; P.again = again;
// ---- 图二：摸到四张，只能留两张 ----
function deal4(t = .8) {
  backdrop(t); P.waiting2(t, true); top({ deck: 31 }); foes(142, FOE2, { n: 300 }); board({ k: 2, h: 5 });
  P.ladder(350, ['一对', '三条'], ['同花', '葫芦', '四条']);
  brush('只能留两张', 136, 387, 34, 'gold');
  const X = [36, 103, 169, 236]; HAND.forEach(([r, s], i) => B.draw({ r, s }, X[i], 470 + (i % 3 ? -2 : 2), { big: 1, rot: [-.05, -.015, .015, .05][i], lift: 3 }));
  HAND.forEach(([r, s, a, b], i) => { const x = X[i]; box(x - 31, 409, 62, 17, 'nv0', 'fa2'); D.text(a.slice(0, 2), x - 24, 411, C.p1, 0, 1); D.text(a.slice(2), x, 411, C.fa3, 0, 1);
    const no = r === 13; box(x - 31, 514, 62, 17, no ? 'fa0' : 'nv0', no ? 'red' : 'cy0'); D.text(b, x, 516, C[no ? 'fa4' : 'cy3'], 0, 1, .5) });
  D.text('两张摆上桌当兵，两张甩出去砸怪', 136, 541, C.p2, C.ink, 1, .5); D.text('点数压得住，才砸得掉', 136, 559, C.p0, C.ink, 1, .5);
}
P.deal4 = deal4;
// 等着开打的怪（碰了以后多一个大块头）
P.waiting2 = (t, big) => { const L = S.crowd(9, 4, 38, 272, big ? 134 : 138, { dx: 15, dy: 12 }).filter(m => !(big && m.x > 192 && m.x < 262 && m.y > 80)).map(m => ({ ...m, k: m.k === 'zh' || m.k === 'ba' ? 'w8' : m.k })); if (big) L.push({ k: 'zh', x: 226, y: 134, ph: .3, z: 3 }); S.horde(L, t) };
})(window);
