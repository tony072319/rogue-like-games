'use strict';
// 第二张原理图（不动的），连环画：一颗点的来回。咬走 → 叼着跑 → 追上打死，没追上就真没了 → 抢回来贴给谁自己挑；前排空了，它就去叼老K 的王冠
(function (root) {
const { H, R, mix, bits, felt, tag } = root.Kit, D = root.Draw, C = D.C, F = root.Foe, { face, bare, man, shot, say, knot, bug, box, spot, W, Hh } = root.Rank;
const TALL = 570, PW = 118, PH = 158, BAND = 21;
// 桌缝：黑黢黢一条，边上毛糙，里头有几双眼睛；这一格讲什么就写在桌缝里
function crack(x, y, w, word, eyes = []) { for (let i = 0; i < w; i++) { const b = BAND + R(H((x + i >> 2) * 7) * 3 + H((x + i >> 1) * 13) * 1.6); D.rect(x + i, y, 1, b, C.ink); D.rect(x + i, y + b, 1, 1, C.tb0); if (H((x + i) * 5) > .5) D.rect(x + i, y + b + 1, 1, 1, C.tb3) } for (const e of eyes) for (const d of [0, 5]) D.rect(x + e + d, y + 9, 2, 2, C.fa4); if (word) say(word, x + w / 2, y + 3, 'fa4') }
const dust = (x, y, s, n = 5) => { for (let i = 0; i < n; i++) D.puff(x + (H(s + i) - .5) * 12, y + i * 7 + H(s + i * 3) * 4, 3.6 - i * .45, C.p1, .75, 0) };
// 凑成一对：两张一起描金边，中间连根线
const lit = (x0, x1, y) => { D.rect(x0 + W / 2, y - 30, x1 - x0 - W, 3, C.fa3); D.rect(x0 + W / 2, y - 29, x1 - x0 - W, 1, C.fa4); for (const x of [x0, x1]) { D.rect(x - W / 2 - 2, y - 5 - Hh, W + 4, Hh + 3, C.fa3); D.rect(x - W / 2 - 1, y - 4 - Hh, W + 2, Hh + 1, C.fa4) } };
const S1 = 29, S2 = 88, at = (x, y, r, i) => { const [px, py] = spot(r, i); return [x - W / 2 + px + 3.5, y - 3 - Hh + py + 3.5] }; // 牌面上第 i 颗点在屏幕哪儿
function draw() {
  felt('green'); D.lit(255);
  const A = [1, 1], B = [121, 1], P3 = [1, 1 + PH + 2], P4 = [121, 1 + PH + 2], floor = PH - 4;
  // 一：扑上来，咬走一颗
  { const [x, y] = A; box(x, y, PW, PH, 'tb2'); crack(x + 1, y + 1, PW - 2, '咬走一颗点', [6, 102]); const [cx, cy] = at(x + S1, y + floor, 9, 1), mx = cx + 4, my = cy - 11;
    man(face(9, 1, [1]), 1, x + S1, y + floor); man(face(8, 0), 0, x + S2, y + floor); bug(mx + 5, my - 9, [2, 3], { dx: 0, dy: -11, w: 4, flip: 0, sc: 1.45, lead: 14 });
    for (let i = 0; i < 4; i++) D.disc(mix(cx, mx, i / 4), mix(cy, my, i / 4), .8 + i * .3, C.fa4, 1); D.disc(mx, my, 6.4, C.fa4, 1); D.disc(mx, my, 5.4, C.wht, 1); D.spr('pip1', mx, my, { ax: 3.5, ay: 3.5, top: 1 }) }
  // 二：叼着就跑；9 成了 8，跟旁边那张 8 正好一对
  { const [x, y] = B; box(x, y, PW, PH, 'tb2'); crack(x + 1, y + 1, PW - 2, '叼着就跑！', [4, 104]); dust(x + S1 + 16, y + 74, 5, 2); const p = bug(x + S1 + 13, y + 38, [1, 2, 3], { dx: 0, dy: 11, w: 4, ph: 1, flip: 1, sc: 1.35, lead: 12 }); D.burst(p[0][0], p[0][1], .3, 10, 9, 15, C.fa4, .2, 1); D.ring(p[0][0], p[0][1], 8.5, 1, C.fa4, 1);
    lit(x + S1, x + S2, y + floor); man(face(9, 1, [1]), 1, x + S1, y + floor); man(face(8, 0), 0, x + S2, y + floor); say('9 成了 8', x + S2 + 1, y + 36); say('一对！', x + S2 + 1, y + 53, 'fa4') }
  // 三：两张 8 一起打，打死它
  { const [x, y] = P3; box(x, y, PW, PH, 'tb1'); crack(x + 1, y + 1, PW - 2, '追上，打死', [6, 104]); const bx = x + 59, by = y + 47; D.burst(bx, by, .33, 14, 15, 32, C.fa4, .2, 0); D.disc(bx, by, 16, C.fa2, 0); D.disc(bx, by, 13.6, C.fa3, 0); D.disc(bx, by, 11, C.fa4, 0); D.spr(F.MK.worm(0, 1), bx, by, { ax: 20.5, ay: 10, sc: 1.35, flip: 1, cut: [13.2, 0, 29, 18] }); bits(bx, by, .22, 12, 9, [C.wm3, C.wm2, C.fa4], 120, .7);
    lit(x + S1, x + S2, y + floor); man(face(9, 1, [1, 3]), 1, x + S1, y + floor); man(face(8, 0, [1]), 0, x + S2, y + floor); shot(1, x + S1 + 6, y + floor - 71, bx - 13, by + 16, .9, 0); shot(0, x + S2 - 4, y + floor - 73, bx + 14, by + 16, .9, 0) }
  // 四：没追上，钻回桌缝，这颗就真没了
  { const [x, y] = P4; box(x, y, PW, PH, 'tb2'); crack(x + 1, y + 1, PW - 2, '', [12, 24, 92]); const p = bug(x + 62, y + 20, [1, 2, 3], { dx: 0, dy: 11, w: 4, flip: 1, sc: 1.35, lead: 12 }); D.ring(p[0][0], p[0][1], 8.5, 1, C.fa4, 1); dust(x + 60, y + 66, 9, 3); say('没追上', x + PW / 2, y + PH - 58); say('这颗就真没了', x + PW / 2, y + PH - 40, 'fa4'); say('9 从此是 8', x + PW / 2, y + PH - 22) }
  // 五：抢回来一颗，贴给谁？贴给 6 马上凑成三条，喂给 2 往后越养越大
  { const y = 1 + (PH + 2) * 2, h = PH, X = i => 28 + i * 46, f = y + h - 4; box(1, y, 238, h, 'tb1'); crack(2, y + 1, 236, '抢回来一颗，贴给谁？', [14, 32, 196, 214]); lit(X(0), X(1), f);
    man(face(9, 1, [1, 3]), 1, X(0), f); man(face(8, 0, [1]), 0, X(1), f); man(face(6, 2), 2, X(2), f); man(face(4, 0), 0, X(3), f); man(face(2, 1), 1, X(4), f);
    const bx = X(3), by = y + 41, dots = (x1, y1, up) => { for (let i = 2; i < 12; i++) { const u = i / 12; D.disc(mix(bx, x1, u), mix(by, y1, u) - Math.sin(u * Math.PI) * up, 1.1, C.fa4, 1) } }; dots(X(2) + 5, f - Hh - 19, 9); dots(X(4) - 5, f - Hh - 19, 9);
    D.burst(bx, by, .3, 12, 13, 20, C.fa4, .1, 1); D.disc(bx, by, 11.4, C.fa4, 1); D.disc(bx, by, 10, C.wht, 1); D.spr('pip3', bx, by, { ax: 3.5, ay: 3.5, sc: 2, top: 1 }); say('马上凑三条', X(1) + 18, y + 41, 'fa4'); say('还是', X(3), y + 62); say('喂大它', X(4) - 1, y + 41, 'fa4') }
  // 六：前排死一张，空出一路，它就钻过去叼老K 的王冠
  { const y = 1 + (PH + 2) * 3, h = TALL - y - 1; box(1, y, 238, h, 'tb2'); const K = 212; man(bare(1, 'Q', 'scared'), 1, K, y + h - 3, { nohead: 1 }); bug(146, y + 33, [3, 0], { dx: 11.5, dy: 0, w: 2, flip: 0, sc: 1.5, lead: 15 }); D.spr('crown', 142, y + 18, { ax: 7.5, ay: 4, sc: 1.6, rot: -.2, map: root.Soldier.SUIT[1], top: 1 }); for (let i = 0; i < 2; i++) D.puff(181 + i * 5, y + 41 - i * 4, 2.8 - i * .8, C.p1, .75, 0);
    say('前排空了一路', 60, y + 14); say('它就去叼王冠！', 62, y + 32, 'fa4'); say('四顶全丢，就输了', 74, y + h - 24) }
  D.end();
}
(root.Clips = root.Clips || {}).steal = { len: 1, draw, tall: TALL };
})(window);
