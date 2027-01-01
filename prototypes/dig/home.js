'use strict';
// 家：一个玻璃罩子，铜圈上有一门能沿着弧线跑的炮，里头有火炉、床、留声机和一只猫；地板下面是放矿的地窖，正中一个洞通到地下。
// 坐标跟 sky.js 一样：(0,0) 是家的正中、地面。罩子圆心在 (0,CY)，半径 R。
(function (root) {
const PX = root.PX || require('./px.js'), M = root.MINE || require('./mine.js'), { C, cl, sprite } = PX, { hash, fog } = M;
const R = 64, CY = -7, FLOOR = -7, CELL = 44, TAU = Math.PI * 2; // 地板的高度、地窖的底
const CH = { a: 'oa', b: 'ob', c: 'oc', d: 'od', 1: 'la', 2: 'lb', 3: 'lc', 4: 'ld', 5: 'ga', 6: 'gb', 7: 'gc', e: 'ia', f: 'ib', g: 'ic', h: 'id', R: 'ra', S: 'rb', T: 'rc', C: 'ca', D: 'cb', E: 'cc', q: 'q0', w: 'q1', x: 'q2', k: 'ink', K: 'blk', m: 'ma', n: 'mb', o: 'mc', A: 'da', B: 'db', G: 'dc', H: 'dd' };
const sp = (s, o) => sprite(s.trim().split('\n').map(r => r.trim()), CH, o);
const ART = {
  stove: sp(`
.....565......
.....565......
.....565......
.....565......
.....665......
...5555555....
..567777665...
..555555555...
..5kkkkkkk5...
..5k.....k5...
..5k.....k5...
..5k.....k5...
..5kkkkkkk5...
..566666665...
..555555555...
...55...55....
...5.....5....`, { ax: 7, ay: 17 }),
  gram: sp(`
.......cccc...
.....ccdddbc..
....cbkkbddc..
....bkkkkbdc..
....bkkkkbcc..
.....bkkbcb...
......bbbb....
.......cb.....
......cb......
.....cb.......
..3333334333..
..3444444443..
..3222b22223..
..3222222223..
..2222222222..
...1......1...`, { ax: 7, ay: 16 }),
  bed: sp(`
4...............................
43..............................
43..............................
43.77...........................
437777..SSSSSSSSSSSSSSSSSSSSS...
4377776SSSTTSSSSTTSSSSTTSSSSSS.4
43777766SSSSSSSSSSSSSSSSSSSSSR43
43666655SSRSSSSRSSSSSRSSSSSRRR43
4355555RRRRRRRRRRRRRRRRRRRRRRR43
43333333333333333333333333333343
42222222222222222222222222222222
42............................42
42............................42`, { ax: 16, ay: 13 }),
  plant: sp(`
......w.....
..w..wx..w..
.wxw.wx.wxw.
..wxwwxwxw..
.w.wwwwwx.w.
wxwwqwwqwwxw
.wwqqwwqqww.
...qqqqqq...
....bccb....
....bccb....
....abba....`, { ax: 6, ay: 11 }),
  // 炮位：从顶上吊下来的望远镜，两个把手
  scope: sp(`
..5665..
..5665..
..5665..
..abca..
..5665..
..5775..
c.5665.c
cb5665bc
.b5775b.
..abca..
..5665..
...kk...`, { ax: 4, ay: 0 }),
  bell: sp(`
...c...
..bcb..
.abccb.
.abcdb.
.abcdb.
abbccdb
aaabbbc
...5...`, { ax: 3.5, ay: 0 }),
  lamp: sp(`
..5..
..5..
..5..
.bcb.
bccdc
akkkb`, { ax: 2.5, ay: 0 }),
  crate: sp(`
4444444444444444
43..............
43..............
43..............
4333333333333334
3222222222222223
4333333333333334
3222222222222223
4444444444444443
1111111111111111`, { ax: 8, ay: 10 }),
  bench: sp(`
..............66............
.....7........65............
....676...b...65...c.cc.....
.....5...bcb..65..cdcdb.cc..
.....5....b.5566..bcccbcdb..
.....5..5555666655.bbb..bb..
4444444444444444444444444444
3333333333333333333333333333
.32.....................32..
.32..2222222222222222...32..
.32..3ddd33ccc33bbb33...32..
.32..2222222222222222...32..
.32.....................32..
.21.....................21..`, { ax: 14, ay: 14 }),
  // 猫：睡着、惊醒、躲床底下只剩两只眼
  cat: [`
.............
......n.n....
.nnnnnnnnn...
nnmnnmnnkn...
nnnnnnnnnnn..
mnnnmmnnnoo..
.mmmmmmmm....`, `
.............
......n.n....
..nnnnnnnn...
nnnmnnmnkn...
nnnnnnnnnnn..
mnnnmmnnnoo..
.mmmmmmmm....`, `
n.......n.n..
nn..nnn.nnn..
.nnnnnnnxnxn.
..nmnnmnnkn..
..nnnnnnnn...
..n.nn..nn...
..m.mm..mm...`].map(s => sp(s, { ax: 6, ay: 7 })),
};
// 透过玻璃看外面：天整个暗下去几档
const glass = new Uint8Array(256);
function glassMap() { if (glass[1]) return glass; for (let i = 0; i < 256; i++) glass[i] = i; const t = { t9: 't5', t8: 't4', t7: 't3', t6: 't3', t5: 't2', t4: 't2', t3: 't1', t2: 't0', t1: 't0', t0: 'm6', m0: 'm3', m1: 'm4', m2: 'm4', m3: 'm5', m4: 'm6', m5: 'm6', m6: 'ink' }; for (const k in t) glass[C[k]] = C[t[k]]; return glass }
// 裂纹：打伤一点多一道，从罩子边往里爬
const cracks = (() => {
  const o = []; for (let i = 0; i < 46; i++) {
    const a = Math.PI * (.06 + .88 * ((i * .618) % 1)), x = Math.cos(a) * (R - 1), y = -Math.sin(a) * (R - 1), segs = [];
    const go = (x, y, d, n, k) => { for (let j = 0; j < n; j++) { d += (hash(i, j, 70 + k) - .5) * 1.5; const l = 3 + hash(i, j, 75 + k) * 5, x1 = x + Math.cos(d) * l, y1 = y + Math.sin(d) * l; if (y1 > -2 || Math.hypot(x1, y1) > R - 1) return; segs.push([x, y, x1, y1]); if (k < 2 && hash(i, j, 80 + k) < .42) go(x1, y1, d + (hash(i, j, 85) < .5 ? 1 : -1) * .9, 2, k + 1); x = x1; y = y1 } };
    go(x, y, Math.atan2(-y, -x), 3 + (hash(i, 9, 71) * 4 | 0), 0); o.push(segs);
  } return o;
})();
const arcX = (y, r = R) => { const v = y - CY, q = r * r - v * v; return q > 0 ? Math.sqrt(q) : 0 };

// 背景：玻璃、骨架、地板、家具、地窖。s＝{t, store, alarm, sway, night}
function back(B, ox, oy, s) {
  const X = x => Math.round(x - ox), Y = y => Math.round(y - oy), G = glassMap(), t = s.t || 0, { A, S, W, H } = B;
  // 玻璃
  for (let y = CY - R; y < FLOOR; y++) { const w = arcX(y + .5), yy = Y(y); if (yy < 0 || yy >= H) continue; for (let x = Math.max(0, X(-w)); x < Math.min(W, X(w)); x++) { const i = yy * S + x; A[i] = G[A[i]] } }
  // 骨架：两圈经线、一圈纬线
  for (const k of [.36, .74]) for (let y = CY - R + 1; y < FLOOR; y++) { const w = arcX(y + .5) * k; B.px(X(-w) - 1, Y(y), C.db); B.px(X(w), Y(y), C.db) }
  for (const q of [-39]) { const w = arcX(q); B.rect(X(-w), Y(q), w * 2, 1, C.db) } B.rect(X(0) - 1, Y(CY - R + 1), 2, R - 1, C.db);
  // 墙裙：矮矮一圈木板，家具靠着它
  for (let y = -22; y < FLOOR; y++) { const w = arcX(y + .5) - 1, yy = Y(y); for (let x = Math.ceil(-w); x < w; x++) { const pl = ((x + 400) % 9) === 0; B.px(X(x), yy, y === -22 ? C.id : y === -21 ? C.ic : pl ? C.ia : C.ib) } }
  // 地板的洞后面是地窖的墙
  B.rect(X(-14), Y(FLOOR), 28, 7, C.ia);
  // 地窖
  for (let y = 0; y < CELL; y++) { const u = y > CELL - 9 ? Math.round((1 - Math.sqrt(1 - ((y - CELL + 9) / 9) ** 2)) * 9) : 0, w = 54 - u; for (let x = -w; x < w; x++) { const row = Math.floor((y - 2) / 6), e = ((x + 300 + (row & 1) * 6) % 12) === 0 || (y - 2) % 6 === 0, n = fog(x + 200, y, 10, 77); B.px(X(x), Y(y), x === -w || x === w - 1 || y > CELL - 2 ? C.db : e ? C.ia : n > .62 ? C.ic : C.ib) } }
  // 地窖的洞、通道
  B.rect(X(-12), Y(CELL - 2), 24, 3, C.ia); for (let i = 0; i < 2; i++) B.rect(X(i ? 12 : -14), Y(CELL - 7), 2, 8, C.ob);
  // 地板：中间留个洞
  for (const q of [-1, 1]) { const w = arcX(FLOOR - 1) + 1, a = q < 0 ? -w : 13, n = w - 13; B.rect(X(a), Y(FLOOR), n, 1, C.ld); B.rect(X(a), Y(FLOOR + 1), n, 2, C.lc); B.rect(X(a), Y(FLOOR + 3), n, 2, C.lb); for (let x = 0; x < n; x += 11) B.rect(X(a + x), Y(FLOOR + 1), 1, 4, C.la) }
  // 家具
  const sw = (s.sway || 0);
  B.spr(ART.stove, X(41), Y(FLOOR)); B.spr(ART.bed, X(-36), Y(FLOOR)); B.spr(ART.gram, X(22), Y(FLOOR)); B.spr(ART.plant, X(54), Y(FLOOR));
  B.spr(ART.scope, X(0), Y(CY - R + 16)); B.rect(X(0) - 1, Y(CY - R + 2), 2, 15, C.ga);
  const cat = s.alarm ? 2 : Math.sin(t * 1.4) > .2 ? 0 : 1; if (s.fight) { B.px(X(-40), Y(FLOOR - 2), C.q2, 1); B.px(X(-37), Y(FLOOR - 2), C.q2, 1) } else B.spr(ART.cat[cat], X(-31), Y(FLOOR - 9));
  // 吊灯跟着晃
  const la = Math.sin(t * 1.1) * .03 + sw, lx = -20 + Math.sin(la) * 17, ly = CY - R + 9 + Math.cos(la) * 13; B.line(X(-20), Y(CY - R + 7), X(lx), Y(ly), C.ga); B.spr(ART.lamp, X(lx), Y(ly), { a: -la }); s.lx = lx; s.ly = ly + 7;
  const ba = s.alarm ? Math.sin(t * 26) * .5 : 0; B.spr(ART.bell, X(20 + ba * 4), Y(CY - R + 10), { a: ba });
  // 地窖里：左边两个箱子放矿，架子上搁挖来的宝贝，右边工作台
  B.spr(ART.bench, X(33), Y(CELL - 4));
  const bins = [['iron', -43], ['cobalt', -25]], st = s.store || {}; for (const [k, x] of bins) { pile(B, k, st[k] || 0, X(x), Y(CELL - 8)); B.spr(ART.crate, X(x), Y(CELL - 3)) }
  (s.shelf || []).forEach((q, i) => { const x = i % 2 ? 34 : -34; if (i) { B.rect(X(23), Y(CELL - 21), 22, 2, C.lc); B.rect(X(23), Y(CELL - 19), 22, 1, C.la) } B.spr(q, X(x), Y(CELL - 32)) }); B.rect(X(-44), Y(CELL - 21), 21, 2, C.lc); B.rect(X(-44), Y(CELL - 19), 21, 1, C.la);
}
// 一堆矿：数目摆在眼前，越攒越高
function pile(B, kind, n, x, y) { const K = M.oreC(kind), m = Math.min(n, 15); let i = 0; for (let row = 0; row < 5 && i < m; row++) for (let c = 0; c < 5 - row && i < m; c++, i++) { const px = x - (4 - row) * 1.5 + c * 3 - .5, py = y - row * 3; B.rect(px - 1, py - 1, 3, 3, K[1]); B.px(px - 1, py - 1, K[2]); B.px(px, py - 1, K[2]); B.px(px + 1, py + 1, K[0]); if ((i & 3) === 1) B.px(px - 1, py - 1, K[3]) } }

// 前面：玻璃上的反光、裂纹、铜圈、炮。s＝{hurt 0..1, flash, ang 炮的角度, kick, heat}
function front(B, ox, oy, s) {
  const X = x => Math.round(x - ox), Y = y => Math.round(y - oy), cx = -ox, cy = CY - oy, t = s.t || 0;
  // 反光：太阳在左边
  for (const [a, b, r, c] of [[1.98, 2.62, R - 5, C.t5], [2.1, 2.44, R - 8, C.t4], [2.7, 2.84, R - 5, C.t4], [.62, .86, R - 6, C.t3]]) for (let k = a; k < b; k += .012) B.px(cx + Math.cos(k) * r, cy - Math.sin(k) * r, c);
  // 玻璃边、铜圈
  for (let k = 0; k <= Math.PI + .001; k += .0035) { const q = Math.cos(k), n = Math.sin(k), lit = q < -.15 && q > -.93; B.px(cx + q * (R - .5), cy - n * (R - .5), s.flash ? C.t9 : lit ? C.oc : C.ob); B.px(cx + q * (R + .6), cy - n * (R + .6), s.flash ? C.wht : lit ? C.od : C.oc); B.px(cx + q * (R + 1.6), cy - n * (R + 1.6), C.oa) }
  for (let k = .12; k < Math.PI; k += Math.PI / 16) { const q = Math.cos(k), n = Math.sin(k); B.px(cx + q * (R - 1.6), cy - n * (R - 1.6), C.oa) }
  // 底座一圈
  B.rect(X(-R - 3), Y(-7), 7, 7, C.oa); B.rect(X(-R - 2), Y(-7), 5, 5, C.ob); B.rect(X(-R - 2), Y(-7), 5, 1, C.od); B.rect(X(R - 4), Y(-7), 7, 7, C.oa); B.rect(X(R - 3), Y(-7), 5, 5, C.ob); B.rect(X(R - 3), Y(-7), 5, 1, C.oc);
  for (const q of [-1, 1]) { const a = q < 0 ? -R + 4 : 14, n = R - 18; B.rect(X(a), Y(-2), n, 3, C.da); B.rect(X(a), Y(-2), n, 1, C.dc); for (let i = 3; i < n; i += 8) B.px(X(a + i), Y(-1), C.dd) }
  // 裂纹
  const n = Math.round(cl(s.hurt || 0, 0, 1) * cracks.length); for (let i = 0; i < n; i++) for (const g of cracks[i]) B.line(cx + g[0], cy + g[1], cx + g[2], cy + g[3], i % 3 ? C.t8 : C.wht, 1);
  gun(B, cx, cy, s);
}
// 炮：两个轮子咬着铜圈，炮管永远朝外。s.kick 往回缩多少，s.heat 0..1 炮口多亮
function gun(B, cx, cy, s) {
  const a = s.ang == null ? Math.PI / 2 : s.ang, k = s.kick || 0, r = R + 5, ux = Math.cos(a), uy = -Math.sin(a), at = (d, o = 0) => [cx + ux * (r + d) - uy * o, cy + uy * (r + d) + ux * o], L = (d0, o0, r0, d1, o1, r1, c) => { const p = at(d0, o0), q = at(d1, o1); B.limb(p[0], p[1], r0, q[0], q[1], r1, c) };
  const up = ux > 0 ? -1 : 1; // 亮的那一侧总朝上、朝太阳
  for (const q of [-5.5, 5.5]) { const p = at(-3.4, q); B.disc(p[0], p[1], 2.7, C.oa); B.disc(p[0], p[1], 1.5, C.oc) }
  L(-1.5, -4.5, 2.6, -1.5, 4.5, 2.6, C.ink); L(-1.5, -4, 1.9, -1.5, 4, 1.9, C.ob);
  L(-k, 0, 4.2, 15 - k, 0, 3.1, C.ink); L(-k, 0, 3.3, 14.5 - k, 0, 2.3, C.ga); L(1 - k, up * 1, 1.3, 14 - k, up * .7, .9, C.gb); L(3 - k, up * 1.5, .6, 12 - k, up * 1.2, .6, C.gc);
  L(13 - k, 0, 3.6, 15.5 - k, 0, 3.6, C.oa); L(13.4 - k, 0, 2.8, 15.2 - k, 0, 2.8, C.oc); L(5 - k, 0, 3.4, 6 - k, 0, 3.4, C.ob);
  { const p = at(0); B.disc(p[0], p[1], 2.2, C.oa); B.disc(p[0], p[1], 1.2, C.od) }
  const m = at(17 - k); B.disc(m[0], m[1], 1.6, s.heat > .5 ? C.zc : s.heat > 0 ? C.zb : C.za, 1); if (s.heat > 0) B.glow(m[0], m[1], 10 + 10 * s.heat, [40, 120, 130], s.heat);
}
// 炮口在哪儿，光从这里出去
const muzzle = a => [Math.cos(a) * (R + 22), CY - Math.sin(a) * (R + 22)];
// 家里的灯：吊灯、火炉。底光调暗，靠这两盏照
function lights(B, ox, oy, s) {
  const t = s.t || 0, X = x => x - ox, Y = y => y - oy, f = .9 + .1 * Math.sin(t * 9) * Math.sin(t * 5.3);
  B.light(X(s.lx), Y(s.ly + 6), 62, 150, 1); B.light(X(41), Y(FLOOR - 7), 40, 130 * f, 1); B.light(X(0), Y(CELL - 24), 54, 120, 1);
  B.glow(X(s.lx), Y(s.ly + 2), 30, [110, 66, 26], .9); B.glow(X(41), Y(FLOOR - 6), 26, [130, 54, 14], f);
  // 炉子里的火
  for (let i = 0; i < 5; i++) { const h = 1 + Math.abs(Math.sin(t * (7 + i) + i * 2)) * 2.4; for (let j = 0; j < 3; j++) { const on = j < h; if (on) B.px(X(38 + i) + .5, Y(FLOOR - 6 - j) + .5, j < 1 ? C.fa4 : j < 2 ? C.fa3 : C.fa2, 1) } }
}
const API = { back, front, lights, gun, muzzle, ART, R, CY, FLOOR, CELL, arcX };
if (typeof module !== 'undefined') module.exports = API; root.HOME = API;
})(typeof window !== 'undefined' ? window : globalThis);
