'use strict';
// 图六：打赢挑一样，再挑下一桌
(function (root) {
const D = root.Draw, C = D.C, T = root.Tile, A = root.Army, B = root.Big, S = root.Scene, W = root.Word, P = root.Pics, { cl, mix, H, TAU, pin } = S, R = Math.round, { box, VW, VH, brush, top } = P;
const card = (x, y, w, h, o = {}) => { D.rect(x + 2, y + 3, w - 2, h, C.ink, 1, .6); box(x, y, w, h, 'nv1', o.edge || 'g0'); D.rect(x + 2, y + 2, w - 4, h - 44, C[o.bg || 'tb1'], 1); for (let j = 0; j < h - 44; j++) for (let i = 0; i < w - 4; i++) { const a = Math.atan2(j - (h - 44) * .62, i - (w - 4) / 2); if (((a / TAU * 20 + 40) | 0) & 1) D.px(x + 2 + i, y + 2 + j, C[o.ray || 'tb2'], 1) } D.rect(x + 2, y + h - 43, w - 4, 1, C[o.edge || 'g0'], 1) };
const ITEM = [
  { n: '红中归你', d: '百搭，缺啥顶啥', bg: 'xr0', ray: 'tr0', f(x, y, t) { T.draw('zh', x, y + 30, { t, z: 3, still: 1, noarm: 1, top: 1, noshadow: 1 }) } },
  { n: '捞一个回来', d: '死牌里挑一张救活', bg: 'nv0', ray: 'nv2', f(x, y, t) { for (let i = 0; i < 3; i++) B.draw([{ r: 10, s: 1 }, { r: 6, s: 0 }, { r: 12, s: 2 }][i], x - 26 + i * 26, y + 4 + (i === 1 ? -5 : 2), { rot: (i - 1) * .16, map: i === 1 ? null : P.GRM || (P.GRM = P.greyMap()), lift: i === 1 ? 6 : 1, top: 1, noshadow: 1 }) } },
  { n: '杀个回马枪', d: '顺子冲到底，再冲回来', bg: 'or0', ray: 'fa0', f(x, y, t) { for (const [d, k] of [[-22, 1], [22, -1]]) for (let j = 0; j < 3; j++) { const yy = y + k * (-16 + j * 14) ; for (let i = 0; i < 13; i++) for (const q of [-1, 1]) D.line(x + d + q * i, yy + k * i * .75, x + d + q * i, yy + k * i * .75 + 6, 1, i > 11 ? C.ink : k > 0 ? (q < 0 ? C.fa4 : C.fa3) : (q < 0 ? C.cy3 : C.cy2), 1) } } },
  { n: '再弹一下', d: '甩牌砸完，再砸一张', bg: 'nv0', ray: 'nv1', f(x, y, t) { const pt = [[-46, 26], [-8, -20], [36, 14]]; for (let i = 0; i < 2; i++) for (let k = 0; k < 22; k++) { const u = k / 21, a = pt[i], b = pt[i + 1], xx = mix(a[0], b[0], u), yy = mix(a[1], b[1], u) - Math.sin(u * 3.14) * 12; if (k % 3) D.rect(x + xx, y + yy, 2, 2, k % 3 > 1 ? C.cy3 : C.cy2, 1) } S.broken('w8', x - 8, y - 4, .3, 3, 1); S.broken('t1', x + 34, y + 30, .22, 5, 1); B.draw({ r: 9, s: 2 }, x + 8, y + 6, { rot: .5, sc: .8, top: 1, noshadow: 1 }) } },
];
function tileAt(k, x, y, rot = 0) { const n = typeof k === 'number' ? root.Boss.tong(k) : T.make(k, 1), m = D.mas(n); D.spr(n, x, y, { ax: m.w / 2, ay: m.h / 2, rot, top: 1, sc: typeof k === 'number' ? 15 / m.w : 1 }) }
function reward(t = .8) {
  D.palette(); D.size(document.getElementById('cv'), VW, VH); S.felt({ rim: 0 }); D.lit(20); D.glow(136, 170, 260, 210); D.glow(136, 480, 260, 150); top({ deck: 48, wave: '第六波' });
  brush('打赢了，挑一样', 136, 47, 32, 'gold'); D.text('摸了三把，亮三样。宝葫芦又吐了一样', 136, 68, C.p1, C.ink, 1, .5);
  const w = 126, h = 128; ITEM.forEach((it, i) => { const x = 7 + (i % 2) * (w + 6), y = 88 + (i / 2 | 0) * (h + 6); card(x, y, w, h, it); it.f(x + w / 2, y + 40, t); D.text(it.n, x + w / 2, y + h - 39, C.yel, 0, 1, .5); D.text(it.d, x + w / 2, y + h - 21, C.p2, 0, 1, .5) });
  brush('下一桌去哪？', 136, 378, 30, 'gold');
  const T2 = [
    { n: '清一色', d: '全是筒，一筒到九筒都来', r: '打赢挑一样', f(x, y) { [1, 3, 5, 6, 7, 8, 9].forEach((k, i) => tileAt(k, x - 36 + (i % 4) * 24 + (i > 3 ? 12 : 0), y + (i > 3 ? 22 : 0), (H(i * 3) - .5) * .3)) } },
    { n: '对对胡', d: '一来来两张，动不动就碰', r: '打赢挑两样', edge: 'fa2', f(x, y) { ['t1', 't1', 's5', 's5', 'w8', 'w8', 'fa', 'fa'].forEach((k, i) => tileAt(k, x - 34 + (i % 4) * 16 + ((i % 4) > 1 ? 20 : 0), y + (i > 3 ? 22 : 0), 0)) } },
  ]; T2.forEach((q, i) => { const x = 7 + i * (w + 6), y = 402, hh = 176; D.rect(x + 2, y + 3, w - 2, hh, C.ink, 1, .6); box(x, y, w, hh, 'nv1', q.edge || 'g0'); D.rect(x + 2, y + 2, w - 4, 76, C.tb2, 1); for (let j = 2; j < 78; j++) for (let k = 2; k < w - 2; k++) if ((k + j * 2) % 12 === 0 && (j & 1)) D.px(x + k, y + j, C.tb1, 1); D.rect(x + 2, y + 78, w - 4, 3, C.w2, 1); D.rect(x + 2, y + 78, w - 4, 1, C.w3, 1); q.f(x + w / 2, y + 28); brush(q.n, x + w / 2, y + 98, 25, i ? 'red' : 'gold'); D.text(q.d.split('，')[0] + '，', x + w / 2 + 3, y + 114, C.p2, 0, 1, .5); D.text(q.d.split('，')[1], x + w / 2, y + 130, C.p2, 0, 1, .5); box(x + 12, y + 150, w - 24, 19, i ? 'fa0' : 'nv2', i ? 'fa2' : 'nv3'); D.text(q.r, x + w / 2, y + 153, C[i ? 'fa4' : 'p1'], 0, 1, .5) });
}
P.reward = reward;
})(window);
