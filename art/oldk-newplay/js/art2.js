'use strict';
// 第二版：字清楚、数对得上、怪跟中间那条牌一致
(function (root) {
const D = root.Draw, C = D.C, T = root.Tile, A = root.Army, B = root.Big, S = root.Scene, W = root.Word, P = root.Pics, { cl, mix, H, TAU, pin } = S, R = Math.round, { box, VW, VH, CX, CY, SLOTS, slot } = P;
// 小号招名：干净的圆体，缩小也认得清
const small = (s, x, y, o = {}) => { const n = W.img(s, o.px || 22, o.sty || 'gold', 'kl', { clean: 1 }), m = D.mas(n); D.spr(n, R(x), R(y), { ax: o.al === 0 ? 0 : o.al === 1 ? m.w : m.w >> 1, ay: m.h >> 1, top: 1, sc: o.sc || 1 }); return m };
const pill = (s, x, y, bg, fg, w) => { w = w || D.tw(s) + 6; const x0 = R(x - w / 2); D.rect(x0 + 1, y, w - 2, 14, C[bg], 1); D.rect(x0, y + 1, w, 12, C[bg], 1); D.text(s, x0 + w / 2, y, C[fg], 0, 1, .5) };
// 大招名字：毛笔字
P.brush = (s, x, y, px, sty = 'gold', o = {}) => { const n = W.img(s, px, sty, 'ma', { fat: 1, sp: o.sp == null ? -px * .14 | 0 : o.sp }), m = D.mas(n); D.spr(n, x, y, { ax: o.al === 0 ? 0 : o.al === 1 ? m.w : m.w / 2, ay: m.h / 2, rot: o.rot || 0, sc: o.sc || 1, top: 1 }); return m };
// 扣着的麻将
P.tback = () => D.has('tback') ? 'tback' : D.make('tback', 17, 20, p => { for (let y = 0; y < 20; y++) for (let x = 0; x < 17; x++) { const cx = Math.min(x, 16 - x), cy = Math.min(y, 19 - y); if (cx + cy < 1) continue; p(x, y, cx === 0 || cy === 0 || cx + cy === 1 ? C.ink : y < 4 ? C.iv2 : y < 6 ? C.iv1 : x === 1 ? C.jd3 : x > 14 || y > 17 ? C.jd1 : (x + y) % 4 === 0 ? C.jd1 : C.jd2) } });
// ---- 顶栏 ----
const top0 = P.top; P.top = o => { top0(o); D.text('老K', 64, 6, C.p1, 0) };
// ---- 牌型从小到大一条：凑成的亮着 ----
P.ladder = (y, on = []) => { const L = ['一对', '两对', '三张', '顺子', '同花', '葫芦', '炸弹', '同花顺']; D.text('小', 4, y + 2, C.gry, 0, 1); let x = 18; for (const s of L) { const w = s.length * 12 + 3, a = on.includes(s); box(x, y, w, 17, a ? 'g1' : 'nv1', a ? 'g2' : 'nv3'); D.text(s, x + w / 2 + .5, y + 2, C[a ? 'ink' : 'gry'], 0, 1, .5); x += w + 1 } D.text('大', x + 1, y + 2, C.gry, 0, 1) };
// ---- 一排左边的牌子 ----
P.rowTag = (j, name, o = {}) => { const y = CY[j] - 24; box(6, y, 45, 48, o.hot ? 'fa0' : 'nv1', o.hot ? 'fa3' : 'nv3'); D.text(['前排', '中排', '后排'][j], 28, y + 5, C[o.hot ? 'fa4' : 'gry'], 0, 1, .5); if (o.hot) small(name, 28, y + 31, { px: 20, sc: o.sc }); else D.text(name, 28, y + 25, C[o.c || 'p2'], 0, 1, .5) };
// ---- 对面那条：几张什么牌，几张要碰了 ----
// 每种怪认准一路下来，牌就摆在那一路的正上头
P.LANE = { t1: 0, t3: 0, bird: 0, w5: 1, s2: 1, fa: 1, t7: 2, t9: 2, w8: 3, zh: 4 };
P.SIZE = { t1: 10, t3: 30, t5: 50, t7: 70, t9: 90, s2: 20, s5: 50, bird: 10, w5: 50, w8: 80, zh: 50, fa: 50, ba: 50, be: 50 };
const gw = n => n >= 3 ? 34 : n === 2 ? 31 : 18, GAP = 2;
const lay = (L, ln) => { const o = {}; for (let q = 0; q < 5; q++) { const I = L.filter(e => ln[e[0]] === q); let w = -GAP; for (const [, n] of I) w += gw(n) + GAP; let x = CX(q) - w / 2; for (const [k, n] of I) { o[k] = x + gw(n) / 2; x += gw(n) + GAP } } return o };
// o＝{prev 上一个样子, u 滑到哪了 0..1, n 多少只, big 几个大块头, fall 刚落下的那张还差多高, pop 碰的那一下 0..1}
P.strip = (y, list, o = {}) => {
  D.rect(0, y, VW, 40, C.nv0, 1); D.rect(0, y, VW, 1, C.tr0, 1); D.rect(0, y + 39, VW, 1, C.tr0, 1); box(3, y + 3, 47, 34, 'nv1', o.hit ? 'fa3' : 'nv3'); const ln = o.lane || P.LANE;
  for (let q = 1; q < 5; q++) for (let k = 2; k < 38; k += 3) D.px(CX(q) - 21, y + k, C.nv3, 1);
  for (let q = 0; q < 5; q++) { const w = list.reduce((a, [k, n]) => a + (ln[k] === q ? P.SIZE[k] * n : 0), 0), c = w >= 100 ? 'tr2' : w >= 50 ? 'fa2' : 'gry'; if (w) for (let k = 0; k < 5; k++) { D.rect(CX(q) - 5 + k, y + 39 + k, 11 - k * 2, 1, C[c], 1); D.px(CX(q) - 6 + k, y + 39 + k, C.ink, 1); D.px(CX(q) + 6 - k, y + 39 + k, C.ink, 1) } }
  if (o.big) { D.text(o.n + '只', 27, y + 5, o.hit ? C.wht : C.fa3, 0, 1, .5); D.text('大块头' + o.big, 27, y + 20, C.xr5, 0, 1, .5) } else { D.text('对面', 27, y + 5, C.gry, 0, 1, .5); D.text(o.n + '只', 27, y + 20, o.hit ? C.wht : C.fa3, 0, 1, .5) }
  const b = lay(list, ln), a = lay(o.prev || list, ln), e = S.EA.out(o.u == null ? 1 : o.u), pos = {}, fall = o.fall || {};
  for (const [k, n, m] of list) { const cx = R(a[k] == null ? b[k] : mix(a[k], b[k], e)), dy = fall[k] || 0; pos[k] = cx; if (dy > 200 && n < 3) continue; const n0 = n >= 3 && dy > 200 ? 2 : n;
    const one = (x, h, r = 0) => { if (k === 'bird') T.draw('bird', x, y + 22 + h, { still: 1, noshadow: 1, up: 0, top: 1 }); else { const q = T.make(k, 1), mm = D.mas(q); D.spr(q, x, y + 22 + h, { ax: mm.w / 2, ay: mm.h, top: 1, rot: r }) } };
    if (n >= 3 && n0 === 2) { for (let i = 0; i < 2; i++) one(cx + (i - .5) * 14, 0); pill('要碰了', cx, y + 25, 'fa0', 'fa3', 38) }
    else if (n >= 3) { const w = o.pop == null ? 1 : o.pop; for (let i = 0; i < 3; i++) one(cx + (i - 1) * mix(13, 9, w), (i === 1 ? -1 : 0) - (i === 2 ? dy : 0), (i - 1) * .12 * w); if (w >= 1) pill('碰了', cx, y + 25, 'tr0', 'fa4', 30) }
    else { for (let i = 0; i < n; i++) one(cx + (i - (n - 1) / 2) * 14, i === n - 1 ? -dy : 0); if (n === 2) pill('要碰了', cx, y + 25, 'fa0', 'fa3', 38); else D.text(m, cx, y + 26, C.gry, 0, 1, .5) } }
  return pos;
};
// 上头那群怪：一路一队，张数越多队越长。list 里每条是 [什么牌, 几张, , 记号]
P.mob = (list, ln, seed = 5) => { const out = []; for (let q = 0; q < 5; q++) { let r = 0; for (const [k, n, , tag] of list) { if (ln[k] !== q) continue; if (n >= 3) { out.push({ k, q, x: CX(q), y: 134, ph: .3, z: 3, i: 990 + q, big: 1 }); r = 40; continue }
  for (let j = Math.max(4, R(P.SIZE[k] * n / 4.2)); j > 0 && r < 33; j--, r++) { const h = H(seed + q * 71 + r * 13), h2 = H(seed * 3 + q * 37 + r * 29), row = r / 3 | 0; out.push({ k, q, i: q * 100 + r, tag, x: CX(q) + (r % 3 - 1) * 13 + (row & 1 ? 3 : -3) + (h - .5) * 5, y: 137 - row * 9.5 - h2 * 4, ph: h * 7 + h2, z: 1 }) } } } return out };
// 左边一小块：再摸一把，它们跟着出几张
P.wall = (n, w) => { box(3, 30, 47, 107, 'nv1', 'nv3'); D.text('下把出', 27, 34, C.gry, 0, 1, .5); for (let i = 0; i < n; i++) D.spr(P.tback(), 17 + (i % 2) * 20, 61 + (i / 2 | 0) * 22, { ax: 8, ay: 10, top: 1 }); D.text((w || '零一二三四五六'[n]) + '张', 27, 120, C.fa3, 0, 1, .5) };
// 照亮一路
P.lane = (q, y0, y1, c, a) => { D.dith(CX(q) - 20, y0, 40, y1 - y0, C[c], a, 1); for (let y = y0; y < y1; y += 4) { D.px(CX(q) - 20, y, C[c], 1); D.px(CX(q) + 20, y, C[c], 1) } };
P.F1 = [['t1', 1, '10'], ['w5', 1, '50'], ['t7', 1, '70'], ['w8', 2], ['zh', 2]];
P.F2 = [['t1', 1, '10'], ['bird', 1, '10'], ['w5', 1, '50'], ['s2', 1, '20'], ['t7', 1, '70'], ['t9', 1, '90'], ['w8', 2], ['zh', 3]];
P.F3 = P.F2.filter(q => q[0] !== 't9');
P.F4 = P.F3.map(q => q[0] === 'w8' ? ['w8', 1, '80'] : q);
// ---- 招式按钮：没攒满的暗着，攒满的发亮 ----
P.skill = (x, y, w, h, row, name, o = {}) => {
  const u = o.u == null ? 1 : o.u, on = u >= 1, dn = o.down ? 2 : 0; y += dn; D.rect(x + 1, y + 3 - dn, w - 2, h - 1, C.ink, 1);
  box(x, y, w, h, on ? 'fa1' : 'nv1', on ? (o.blink ? 'wht' : 'fa4') : 'nv3'); if (on) { D.rect(x + 2, y + 2, w - 4, 16, C.fa0, 1); D.rect(x + 2, y + h - 5, w - 4, 3, C.fa0, 1) } else { const k = R((w - 8) * u); D.rect(x + 4, y + h - 8, w - 8, 4, C.nv0, 1); if (k > 0) D.rect(x + 4, y + h - 8, k, 4, C.fa2, 1); if (k > 0) D.rect(x + 4, y + h - 8, k, 1, C.fa3, 1) }
  D.text(row, x + w / 2, y + 4, C[on ? 'fa4' : 'gry'], 0, 1, .5); small(name, x + w / 2, y + (on ? 32 : 30), { px: name.length > 3 ? 19 : 22, sty: on ? 'gold' : 'dim' }) };
P.small = small; P.pill = pill;
// ---- 打仗时的顶栏：还剩多少只 ----
P.left = (n, tot) => { D.rect(0, 27, VW, 18, C.nv0, 1); D.rect(0, 45, VW, 1, C.nv3, 1); D.text('还剩', 8, 30, C.p1, 0, 1); D.text(n + '只', 35, 30, C.fa4, 0, 1); const x = 78, w = 186; D.rect(x - 1, 31, w + 2, 10, C.ink, 1); D.rect(x, 32, w, 8, C.nv2, 1); const k = R(w * cl(n / tot, 0, 1)); D.rect(x, 32, k, 8, C.tr1, 1); D.rect(x, 32, k, 2, C.tr2, 1); D.rect(x, 38, k, 2, C.tr0, 1) };
// 血条：掉了血才画
P.hp = (x, y, u, w = 20) => { x = R(x - w / 2); D.rect(x - 1, y - 1, w + 2, 5, C.ink, 1); D.rect(x, y, w, 3, C.nv2, 1); const c = u > .6 ? 'gn2' : u > .33 ? 'fa3' : 'red'; D.rect(x, y, Math.max(1, R(w * u)), 3, C[c], 1) };
})(window);
