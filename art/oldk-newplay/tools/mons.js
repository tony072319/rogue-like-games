'use strict';
// 怪长什么样：九种麻将精，加一条龙头目
(function (root) {
const D = root.Draw, C = D.C, T = root.Tile, B = root.Big, S = root.Scene, W = root.Word, P = root.Pics, { cl, mix, H, TAU, pin } = S, R = Math.round, { box, VW, VH } = P;
const LIST = [
  ['t1', '一筒', '来十只，好砸'], ['s5', '五条', '来五十，咬人'], ['w8', '八万', '来八十，皮厚'],
  ['bird', '幺鸡', '专啄后排'], ['zh', '红中', '专找老K'], ['ba', '白板', '挡在前头'],
  ['fa', '发财', '抱着钱跑'], ['be', '北风', '一吹全躺下'], ['BIG', '大块头', '三张碰出来'],
];
function mons(t = .6) {
  D.palette(); D.size(document.getElementById('cv'), VW, VH); S.felt({ rim: 0 }); D.lit(30); D.glow(136, 180, 260, 210); D.glow(136, 470, 220, 230);
  { const n = W.img('麻将来啦', 34, 'gold', 'ma', { fat: 1, sp: -4 }), m = D.mas(n); pin(n, R(136 - m.w / 2), 3) }
  D.text('牌上是几，就来几十只。越大越难砸', 136, 44, C.p1, C.ink, 1, .5);
  const w = 86, h = 94, y0 = 62; LIST.forEach(([k, name, d], i) => { const c = i % 3, r = i / 3 | 0, x = 5 + c * (w + 2), y = y0 + r * (h + 2), cx = x + w / 2; D.dith(x + 1, y + 1, w - 2, h - 2, C.nv0, .5, 0); for (let j = 0; j < w; j++) { D.px(x + j, y, C.tb4); D.px(x + j, y + h - 1, C.tb4) } for (let j = 0; j < h; j++) { D.px(x, y + j, C.tb4); D.px(x + w - 1, y + j, C.tb4) }
    if (k === 'bird') T.draw('bird', cx, y + 60, { t, ph: .1, sc: 2.6, up: 10, z: 2.4 }); else if (k === 'BIG') T.draw('w8', cx + 5, y + 62, { t, ph: .3, z: 3, still: 1 }); else T.draw(k, cx, y + 60, { t, ph: i * .13, z: 3, still: 1, noarm: 1 });
    D.text(name, cx, y + 65, C.yel, C.ink, 1, .5); D.text(d, cx, y + 79, C.p1, C.ink, 1, .5) });
  root.Boss.draw((u, tt) => [150 + Math.sin(u * 7.2 + .4 + tt * .3) * 88 * Math.min(1, u * 3 + .2) - u * 10, 532 - u * 166 + Math.cos(u * 15) * 5], t);
  P.brush('一条龙', 52, 540, 32, 'red'); D.text('最后一波的老大', 52, 560, C.p1, C.ink, 1, .5)
}
root.Pics.mons = mons;
})(window);
