'use strict';
// 一张原理图（不动的），连环画：打一下小一级，挨一口也小一级，贴一颗大一级；同样五张牌，放手是一条路，憋着是另一条
(function (root) {
const { TAU, H, R, cl, mix, mob, bits, felt, tag } = root.Kit, D = root.Draw, C = D.C, F = root.Foe;
const TALL = 586;
const S6 = [[0, 0], [2, 0], [0, 1.5], [2, 1.5], [0, 3], [2, 3]], S8 = [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2], [0, 3], [2, 3]];
const LAY = { 2: [[1, 0], [1, 3]], 3: [[1, 0], [1, 1.5], [1, 3]], 4: [[0, 0], [2, 0], [0, 3], [2, 3]], 5: [[0, 0], [2, 0], [0, 3], [2, 3], [1, 1.5]], 6: S6, 7: [...S6, [1, .75]], 8: [...S6, [1, .75], [1, 2.25]], 9: [...S8, [1, 1.5]], 10: [...S8, [1, .5], [1, 2.5]] };
const INK = ['sp', 'he', 'cb', 'di'], W = 42, Hh = 55, at1 = (n, x, y) => { const m = D.mas(n); return m.d[(y * m.s + (m.s >> 1)) * m.w * m.s + x * m.s + (m.s >> 1)] };
const stamp = (p, n, x, y, c, k = 1, map) => { const m = D.mas(n); for (let j = 0; j < m.h * k; j++) for (let i = 0; i < m.w * k; i++) { const e = at1(n, i / k | 0, j / k | 0); if (e) p(x + i, y + j, c || (map ? map[e] || e : e)) } };
const spot = (r, i) => { const [a, b] = LAY[r][i]; return [13 + a * 9, 6 + b * 12] };
const paper = p => { for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const X = Math.min(x, W - 1 - x), Y = Math.min(y, Hh - 1 - y); if (X + Y < 2) continue; p(x, y, X === 0 || Y === 0 || X + Y === 2 ? C.ink : X === 1 || Y === 1 ? (y > Hh - 3 || x > W - 3 ? C.p0 : C.wht) : C.p2) } };
function face(r, s, gone = [], mode = '') {
  const n = 'rk' + r + s + gone.join('') + mode; if (D.has(n)) return n; const left = r - gone.length, t = left === 1 ? '14' : String(left);
  return D.make(n, W, Hh, p => {
    paper(p);
    if (mode === 'blank') { for (const [x, y] of [[9, 12], [10, 13], [11, 13], [12, 14], [28, 30], [29, 31], [30, 31], [31, 32], [16, 42], [17, 41], [18, 41]]) p(x, y, C.p0); return }
    stamp(p, 'N' + t, 3, 5, C[INK[s]]); if (mode === 'ace') { stamp(p, root.Big.suit(s), 7, 17, 0, 2); return }
    for (let i = 0; i < r; i++) { const [x, y] = spot(r, i); if (gone.includes(i)) { for (let j = 0; j < 7; j++) for (let q = 0; q < 7; q++) if (at1('pip' + s, q, j) && !(q && j && q < 6 && j < 6 && at1('pip' + s, q - 1, j) && at1('pip' + s, q + 1, j) && at1('pip' + s, q, j - 1) && at1('pip' + s, q, j + 1))) p(x + q, y + j, C.p0) } else stamp(p, 'pip' + s, x, y) }
  });
}
// 没戴王冠的老K：t＝牌角的字，f＝表情
function bare(s, t = 'Q', f = 'scared') {
  const n = 'rkbare' + s + t + f; if (D.has(n)) return n;
  return D.make(n, W, Hh, p => { paper(p); stamp(p, 'N' + t, 3, 5, C[INK[s]]); stamp(p, 'pip' + s, 3, 18);
    for (let y = 40; y < Hh - 2; y++) { const k = Math.min(14, 8 + (y - 40)); for (let x = -k; x < k; x++) { const X = 25 + x; if (X > 2 && X < W - 2) p(X, y, y === 40 || x === -k || x === k - 1 ? C.ink : y < 45 ? ((x * 3 + y) % 5 === 0 ? C.ink : C.wht) : x > 4 ? C.c1 : C.c2) } }
    stamp(p, 'king' + s, 12, 15, 0, 2); stamp(p, 'kf_' + f, 12, 15, 0, 2);
    if (f === 'scared') for (const [x, y] of [[16, 9], [21, 6], [27, 6], [32, 9]]) { p(x, y, C.fa2); p(x, y + 1, C.fa2); p(x + (x < 24 ? 1 : -1), y + 2, C.fa2) } });
}
function man(n, s, x, y, o = {}) {
  const rot = o.rot || 0, cy = y - 3, top = cy - Hh; D.puff(x, y + 1, 24, C.tb0, .8, 0); D.dith(x - 20, y - 2, 40, 5, C.ink, .55);
  for (const d of [-1, 1]) D.spr('boot', x + d * 9 - 3, y - 5, { ax: 0, ay: 0, sc: 1.25 });
  if (!o.nohead) { D.spr('head_back', x, top + 5, { ax: 5.5, ay: 9, sc: 1.6, rot }); D.spr('bh' + s, x, top - 1, { ax: D.mas('bh' + s).w / 2, ay: 11, sc: 1.35, rot }) }
  D.spr(n, x, cy, { ax: W / 2, ay: Hh, rot });
}
const shot = (s, x0, y0, x1, y1, k = 1, up = 0) => { const n = 13; for (let i = 0; i < n; i++) { const u = i / n; D.disc(mix(x0, x1, u), mix(y0, y1, u) - Math.sin(u * Math.PI) * up, (.4 + u * 2.6) * k, u > .7 ? C.fa4 : u > .4 ? C.fa3 : C.fa2, 1) } D.disc(x1, y1, 6.4 * k, C.fa4, 1); D.disc(x1, y1, 5.4 * k, C.wht, 1); D.spr('pip' + s, x1, y1, { ax: 3.5, ay: 3.5, sc: k, top: 1 }) };
const say = (s, x, y, c = 'wht') => D.text(s, x, y, C[c], C.ink, 1, .5);
// 一节虫身子：肚皮上看得见吃进去的那颗点
function knot(x, y, s, r = 6.5, o = {}) { D.disc(x, y, r + 1.2, C.wm0); D.disc(x, y, r, C.wm1); D.disc(x - .6, y - .8, r - .9, C.wm2); D.disc(x - 2, y - 2.4, r * .45, C.wm3); D.disc(x, y, 4.4, C.wm0); D.disc(x, y, 3.8, C.p2); D.spr('pip' + s, x, y, { ax: 3.5, ay: 3.5, sc: .92 }); if (o.hot) { D.ring(x, y, r + 3, 1, C.fa4, 1) } }
// 虫子：(x,y)＝脑袋正中，suits＝一节一颗点，往 (dx,dy) 那边拖着身子
function bug(x, y, suits, o = {}) {
  const dx = o.dx == null ? 11.5 : o.dx, dy = o.dy || 0, w = o.w == null ? 3 : o.w, sc = o.sc || 1.45, pos = suits.map((_, i) => [x + (o.lead == null ? 13 : o.lead) * Math.sign(dx || 1) * (dx ? 1 : 0) + dx * i + (dy ? Math.sin(i * 1.15 + (o.ph || 0)) * w : 0), y + 1 + (dy ? (o.lead == null ? 13 : o.lead) * Math.sign(dy) : 0) + dy * i + (dy ? 0 : Math.sin(i * 1.15 + (o.ph || 0)) * w)]);
  for (const [a, b] of [...pos, [x, y]]) D.dith(a - 7, b + 7, 15, 4, C.ink, .5);
  for (let i = suits.length - 1; i >= 0; i--) if (i !== o.skip) knot(pos[i][0], pos[i][1], suits[i]);
  const n = F.MK.worm(0, 1); D.spr(n, x, y, { ax: 20.5, ay: 10, sc, flip: o.flip == null ? (dx > 0 ? 1 : 0) : o.flip, cut: [13.2, 0, 29, 18] }); return pos;
}
const pop = (x, y, s) => { D.disc(x, y, 9.5, C.fa2, 1); D.disc(x, y, 7.6, C.fa4, 1); D.burst(x, y, .32, 9, 8, 19, C.fa4, .3, 0); D.spr('pip' + s, x, y, { ax: 3.5, ay: 3.5, sc: 1.2, top: 1 }); bits(x, y, .16, 7, x + s, [C.wm3, C.wm2, C.fa4], 90, .6) };
function box(x, y, w, h, c) { D.rect(x, y, w, h, C.ink); D.rect(x + 1, y + 1, w - 2, h - 2, C[c]); for (let j = y + 1; j < y + h - 1; j++) for (let i = x + 1; i < x + w - 1; i++) { const v = H((i >> 1) * 31 + (j >> 1) * 997); if (v > .94) D.px(i, j, C.tb3) } }
function draw() {
  felt('green'); D.lit(255);
  // 一：打一下
  { const x = 1, y = 1; box(x, y, 118, 98, 'tb2'); man(face(8, 0, [1]), 0, x + 27, y + 95); const p = bug(x + 66, y + 58, [1, 3, 2], { skip: 2, w: 0 }); pop(p[2][0] + 5, p[2][1] - 4, 2); shot(0, x + 34, y + 46, x + 61, y + 44, .9, 6); say('打一下 8 变 7', x + 68, y + 5, 'fa4'); say('它断一节', x + 80, y + 78) }
  // 二：挨一口
  { const x = 121, y = 1; box(x, y, 118, 98, 'tb2'); man(bare(1), 1, x + 27, y + 95, { nohead: 1 }); bug(x + 63, y + 56, [1, 3, 1], { dx: 13, w: 0, lead: 14 }); D.spr('crown', x + 57, y + 67, { ax: 7.5, ay: 4, sc: 1.3, rot: -.35, map: root.Soldier.SUIT[1], top: 1 }); say('挨一口 K 变 Q', x + 68, y + 5, 'fa4'); say('它长一节', x + 80, y + 78) }
  // 三：打死它，肚子里的点掉出来，贴给谁谁大一级
  const cx = i => 28 + i * 46;
  { const y = 101, h = 98; box(1, y, 238, h, 'tb1'); const bx = 60, by = y + 58; D.dith(bx - 34, by + 20, 68, 5, C.ink, .5); D.burst(bx, by, .33, 14, 16, 36, C.fa4, .2, 0); D.disc(bx, by, 17, C.fa2, 0); D.disc(bx, by, 14.5, C.fa3, 0); D.disc(bx, by, 12, C.fa4, 0); D.spr(F.MK.worm(0, 1), bx, by, { ax: 20.5, ay: 10, sc: 1.55, flip: 1, cut: [13.2, 0, 29, 18] }); bits(bx, by, .22, 12, 9, [C.wm3, C.wm2, C.fa4], 130, .7);
    [[-33, 2, 3], [-21, -21, 0], [-14, 22, 2], [22, 17, 3]].forEach(([dx, dy, s]) => knot(bx + dx, by + dy, s, 6.4));
    man(face(7, 1), 1, cx(3) - 14, y + h - 3); man(bare(1, 'K', 'happy'), 1, cx(4) - 6, y + h - 3, { nohead: 1 }); const X = cx(3) - 14, top = y + h - 6 - Hh, [px, py] = spot(7, 6);
    shot(1, bx + 14, by - 12, X - W / 2 + px + 3.5, top + py + 3.5, .92, 20); D.ring(X - W / 2 + px + 3.5, top + py + 3.5, 8.5, 1, C.fa4, 1);
    D.spr('crown', cx(4) + 0, top + 11, { ax: 7.5, ay: 4, sc: 1.75, map: root.Soldier.SUIT[1], top: 1 }); tag('打死它，点掉出来，贴给谁谁大一级', 120, y - 2, { up: -1, notail: 1, c: 'fa4' }) }
  // 四：同样五张牌，放手让它们打：一对滚成三条，再滚成四条
  const mini = (r, s, x, y, hot) => { const X = R(x), Y = R(y) - (hot ? 4 : 0); if (hot) D.rect(X - 1, Y - 1, 16, 27, C.fa3); D.rect(X, Y, 14, 25, C.ink); D.rect(X + 1, Y + 1, 12, 23, C[hot ? 'wht' : 'p1']); D.spr('N' + r, X + 7, Y + 3, { ax: D.mas('N' + r).w / 2, ay: 0, mono: C[hot ? INK[s] : 'gry'] }); D.spr('pip' + s, X + 7, Y + 15, { ax: 3.5, ay: 0 }) };
  { const y = 201, h = 88; box(1, y, 238, h, 'tb2'); const st = [['一对', [9, 8, 7, 9, 5], [0, 3]], ['三条', [8, 8, 7, 8, 5], [0, 1, 3]], ['四条', [7, 7, 7, 7, 5], [0, 1, 2, 3]]], su = [1, 3, 2, 0, 1];
    st.forEach(([nm, r, hot], k) => { const X = 5 + k * 80; if (k) for (let q = 0; q < 5; q++) D.rect(X - 7 + q, y + 41 + q, 1, 9 - q * 2, C.fa4); r.forEach((v, i) => mini(v, su[i], X + i * 14 + 1, y + 34, hot.includes(i))); say(nm, X + 36, y + 65, 'fa4') }); tag('放手让它们打：一对滚成了四条', 120, y - 2, { up: -1, notail: 1, c: 'fa4' }) }
  // 五：还是那五张，憋着，9 自己连打三下变成 6，顺子，一扫一片
  { const y = 291, h = 192, SEAT = y + h - 22; box(1, y, 238, h, 'tb1'); const row = [[9, 1], [8, 3], [7, 2], [9, 0, [3, 5, 8]], [5, 1]], herd = [];
    for (let j = 0; j < 6; j++) for (let i = 0; i < 13; i++) { const x = 6 + i * 19 + (j % 2) * 9 + (H(i * 7 + j * 31) - .5) * 9, yy = y + 26 + j * 9 + (H(i * 13 + j * 17) - .5) * 5, k = ['worm', 'worm', 'worm', 'fire', 'ink', 'worm', 'moth'][Math.floor(H(i * 5 + j * 11 + 3) * 7)]; if (row.some((_, q) => Math.abs(x - cx(q)) < 13 && yy > y + 52)) continue; herd.push([k, x, yy, i + j * 13]) }
    herd.sort((p, q) => p[2] - q[2]).forEach(([k, x, yy, n]) => mob(k, x, yy, { t: H(n), sc: .82, seed: n }));
    bug(50, y + 72, [0, 3, 1, 2], { dx: 0, dy: -11, w: 4, flip: 0, sc: 1.3 }); bug(190, y + 74, [1, 1, 0, 3, 2], { dx: 0, dy: -10.5, w: 4, ph: 2, flip: 1, sc: 1.3 });
    row.forEach(([r, s], i) => { const x = cx(i), hy = y + 74 + (i % 2) * 5; for (const [d, u, e] of [[-13, .16, 0], [12, .2, -9], [0, .12, -4]]) mob(['worm', 'ink', 'fire', 'worm', 'worm'][(i + d + 26) % 5], x + d, hy + 8 + e, { t: 0, u, seed: i * 5 + d + 40 }); shot(s, x, SEAT - 72, x, hy + 13, 1.15) });
    row.forEach(([r, s, g], i) => man(face(r, s, g), s, cx(i), SEAT)); tag('憋着，9 先打三下成 6：顺子！', 120, y - 2, { up: -1, notail: 1, c: 'fa4' }); say('一起小一级 8 7 6 5 4 还是顺子', 120, y + h - 17) }
  // 六：打到底，成了 A
  { const x = 1, y = 485; box(x, y, 118, 98, 'tb2'); man(face(1, 0, [], 'ace'), 0, x + 27, y + 95); say('一路打到底', x + 82, y + 26); say('就成了 A', x + 82, y + 42, 'fa4') }
  { const x = 121, y = 485; box(x, y, 118, 98, 'tb2'); man(face(8, 0, [], 'blank'), 0, x + 27, y + 95, { rot: -.06 }); const X = x + 79, Y = y + 49; [[25, 'fa1'], [22, 'fa2'], [18.5, 'fa3'], [14.5, 'fa4']].forEach(([r, c]) => D.disc(X, Y, r, C[c], 1)); D.burst(X, Y, .3, 12, 24, 38, C.fa4, .1, 1); D.spr(root.Big.suit(0), X, Y, { ax: 7.5, ay: 7.5, sc: 1.5, top: 1 }); say('最后一下最猛', X - 3, y + 5, 'fa4'); say('打完就没了', X, y + 81) }
  D.end();
}
(root.Clips = root.Clips || {}).rank = { len: 1, draw, tall: TALL };
root.Rank = { face, bare, man, shot, say, knot, bug, pop, box, spot, W, Hh }; // 给 steal.js 用
})(window);
