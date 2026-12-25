'use strict';
// 牌型大小表：从小到大，九样，每样一个大招
(function (root) {
const D = root.Draw, C = D.C, T = root.Tile, A = root.Army, B = root.Big, S = root.Scene, W = root.Word, P = root.Pics, { cl, mix, H, TAU, pin } = S, R = Math.round, { box, VW, VH } = P;
// 小牌：19×24，牌面上直接是数字和花色
const mini = (r, s, x, y, o = {}) => { D.rect(x + 1, y + 2, 19, 24, C.ink, 1, .5); D.spr(A.card(r, s), x, y, { ax: 0, ay: 0, top: 1, sc: r > 10 && r < 14 ? 1 : 1, map: o.dim ? DIM : null }) };
const DIM = D.swap({ wht: 'p1', p2: 'p0', p0: 'pe', sp: 'dgry', he: 'dgry', cb: 'dgry', di: 'dgry', sl: 'gry', hl: 'gry', cg: 'gry', dl: 'gry', g1: 'pe', c0: 'dk', gn0: 'dk', or1: 'dk', ink: 'dk' });
// 小插图：每样 44×44，(x,y)＝正中
const ART = {
  pair(x, y) { S.slash(x, y + 2, 20, -2.7, 2.2, 8, [C.wht, C.fa4, C.fa3]); D.spr('sword', x - 9, y + 13, { ax: 3, ay: 13, rot: .85, sc: 1.4, top: 1 }); D.spr('sword', x + 9, y + 13, { ax: 3, ay: 13, rot: -.85, sc: 1.4, top: 1, flip: 1 }) },
  two(x, y) { for (const k of [-1, 1]) { S.slash(x + k * 8, y, 15, k < 0 ? 2.2 : -1.1, 2.1, 6, [C.wht, C.cy3, C.cy2]); S.broken(k < 0 ? 'w8' : 't1', x + k * 12, y + 13, .28, 5 + k, 1) } },
  trips(x, y) { for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; D.px(x + Math.cos(a) * 19, y + Math.sin(a) * 17, i % 3 ? C.fa3 : C.fa4, 1); D.px(x + Math.cos(a) * 18, y + Math.sin(a) * 16, C.fa2, 1) } for (let i = 0; i < 3; i++) { const a = i / 3 * TAU - 1.2; D.spr('axe', x + Math.cos(a) * 14, y + Math.sin(a) * 13, { ax: 6, ay: 9, rot: a + 1.9, sc: 1.15, top: 1 }) } },
  str(x, y) { for (let i = 0; i < 5; i++) { const yy = y + 21 - i * 9; for (const k of [-1, 1]) D.line(x + k * (9 - i), yy + 2, x + k * (9 - i), yy + 9, 1, i & 1 ? C.fa3 : C.fa2, 1) } for (let j = 0; j < 3; j++) { const yy = y - 12 + j * 11; for (let i = 0; i < 12; i++) { D.line(x - i, yy + i * .75, x - i, yy + i * .75 + 5, 1, i > 10 ? C.ink : C.fa4, 1); D.line(x + i, yy + i * .75, x + i, yy + i * .75 + 5, 1, i > 10 ? C.ink : C.fa3, 1) } } },
  flush(x, y) { [[0, -10, -10], [1, 10, -10], [2, -10, 10], [3, 10, 10]].forEach(([s, a, b]) => { D.disc(x + a, y + b, 10, C.ink, 1); D.disc(x + a, y + b, 9, C.p2, 1); D.spr(B.suit(s), x + a, y + b, { ax: 7.5, ay: 7.5, top: 1 }) }) },
  full(x, y) { D.disc(x, y + 1, 19, C.fa2, 1, .3); D.spr(S.gourd(), x, y + 22, { ax: 36, ay: 104, sc: .42, top: 1 }); for (const [a, b, c, k] of [[-17, -14, .5, 't1'], [16, -17, -.4, 'w8'], [-20, 3, .9, 's5'], [19, 2, -.8, 'zh']]) T.draw(k, x + a, y + b + 8, { still: 1, noshadow: 1, noleg: 1, rot: c, sc: .72, top: 1 }) },
  quads(x, y) { D.disc(x - 2, y + 5, 16, C.ink, 1); D.disc(x - 2, y + 5, 14.6, C.nv2, 1); D.disc(x - 5, y + 2, 10, C.nv3, 1); D.disc(x - 8, y - 1, 4, C.gry, 1); D.disc(x - 9, y - 2, 2, C.wht, 1); D.rect(x + 5, y - 13, 9, 7, C.ink, 1); D.rect(x + 6, y - 12, 7, 5, C.g1, 1); D.line(x + 10, y - 13, x + 15, y - 19, 2, C.w4, 1); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; D.line(x + 16 + Math.cos(a) * 3, y - 20 + Math.sin(a) * 3, x + 16 + Math.cos(a) * (6 + (i & 1) * 3), y - 20 + Math.sin(a) * (6 + (i & 1) * 3), 1, i & 1 ? C.fa4 : C.fa3, 1) } D.disc(x + 16, y - 20, 2, C.wht, 1); D.rect(x - 8, y + 5, 4, 5, C.p2, 1); D.rect(x, y + 5, 4, 5, C.p2, 1); D.rect(x - 7, y + 7, 2, 2, C.red, 1); D.rect(x + 1, y + 7, 2, 2, C.red, 1); D.line(x - 9, y + 3, x - 4, y + 5, 1, C.ink, 1); D.line(x + 4, y + 3, x - 1, y + 5, 1, C.ink, 1); for (let i = 0; i < 4; i++) D.rect(x - 7 + i * 3, y + 12, 2, 3, C.p2, 1) },
  sf(x, y) { D.disc(x, y + 1, 20, C.fa1, 1, .35); D.spr(root.Boss.head(1), x, y + 1, { ax: 48, ay: 46, sc: .56, top: 1 }) },
  royal(x, y) { const pts = [[-20, 12], [12, -8], [22, 0], [-10, 21]]; for (let i = 0; i < 26; i++) { const u = i / 25; D.line(x + mix(-21, 10, u), y + mix(10, -9, u), x + mix(-11, 20, u), y + mix(19, 0, u), 2, i === 0 || i === 25 ? C.ink : C.tb4, 1) } D.line(x - 21, y + 10, x - 11, y + 19, 2, C.w3, 1); D.line(x + 10, y - 9, x + 20, y, 2, C.w3, 1); D.line(x - 21, y + 9, x + 10, y - 10, 2, C.w4, 1); D.line(x - 11, y + 20, x + 20, y + 1, 2, C.w1, 1); for (const [a, b, c, k, z] of [[-14, -10, .6, 't1', .85], [0, -16, -.5, 'w8', .85], [14, -14, 1.1, 'zh', .85], [18, 14, -.9, 's5', .75], [3, 18, .3, 't2', .75]]) T.draw(k, x + a, y + b + 8, { still: 1, noshadow: 1, noleg: 1, rot: c, sc: z, top: 1 }) },
};
const ROWS = [
  ['pair', '一对', [[8, 0], [8, 1], [13, 3], [6, 2], [3, 0]], 2, '哥俩好', '两人合砍一刀'],
  ['two', '两对', [[8, 0], [8, 1], [5, 3], [5, 2], [11, 0]], 4, '左右开弓', '左右各砍一刀'],
  ['trips', '三条', [[8, 0], [8, 1], [8, 3], [12, 2], [4, 1]], 3, '三板斧', '斧头绕着圈砍'],
  ['str', '顺子', [[4, 0], [5, 1], [6, 3], [7, 2], [8, 1]], 5, '一路顺风', '排一列冲到底'],
  ['flush', '同花', [[13, 1], [11, 1], [7, 1], [4, 1], [2, 1]], 5, '五朵金花', '看花色，招不同'],
  ['full', '葫芦', [[9, 0], [9, 1], [9, 3], [13, 2], [13, 3]], 5, '宝葫芦', '把怪吸进去'],
  ['quads', '四条', [[8, 0], [8, 1], [8, 2], [8, 3], [14, 0]], 4, '炸弹', '炸掉一大片'],
  ['sf', '同花顺', [[5, 0], [6, 0], [7, 0], [8, 0], [9, 0]], 5, '神龙摆尾', '全场扫一遍'],
  ['royal', '皇家同花顺', [[10, 1], [11, 1], [12, 1], [13, 1], [14, 1]], 5, '朕不玩了', '掀桌子，全飞'],
];
function ranks(t = .6, o = {}) {
  D.palette(); D.size(document.getElementById('cv'), VW, VH); D.begin(); D.rect(0, 0, VW, VH, C.nv0); D.lit(255);
  // 牌桌布的底，压暗
  for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) if ((x + y) % 4 === 0 && ((x >> 3) + (y >> 3)) % 2) D.px(x, y, C.nv1);
  { const n = W.img('牌型大小', 33, 'gold', 'ma', { fat: 1, sp: -4 }), m = D.mas(n); pin(n, R(136 - m.w / 2), 5) }
  D.text('越往下越大。单张 2 最小，A 最大', 136, 45, C.p1, 0, 1, .5);
  const y0 = 62, dy = 56.5; ROWS.forEach(([k, name, cs, used, mv, d], i) => {
    const y = R(y0 + i * dy), hot = i === o.hot; box(5, y, VW - 10, 54, hot ? 'fa0' : i & 1 ? 'nv1' : 'nv1', hot ? 'fa3' : 'nv3');
    // 牌：用不上的那几张压暗
    cs.forEach(([r, s], j) => { const big = r > 10 && r < 14; mini(r, s, 11 + j * 20 - (big ? 2 : 0), y + 15 - (big ? 3 : 0) - (j < used ? 2 : 0), { dim: j >= used }) });
    D.text(name, 118, y + 4, C.p1, 0, 1); const n = W.img(mv, 19, i > 6 ? 'red' : 'gold', 'ma', { fat: 1, sp: -2 }), m = D.mas(n); pin(n, 114, y + 27 - (m.h >> 1)); D.text(d, 118, y + 39, C.p2, 0, 1);
    ART[k](VW - 32, y + 26);
  });
  D.text('A2345 也算顺子。三张四张连着不算', 136, VH - 16, C.p0, 0, 1, .5);
}
root.Pics.ranks = ranks; root.Pics.RART = ART; root.Pics.mini = mini;
})(window);
