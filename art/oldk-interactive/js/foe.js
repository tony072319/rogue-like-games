'use strict';
// 怪：纸牌怕什么就来什么。火苗、水滴、墨点、蛀虫、剪刀蟹、飞蛾。脚底正中是原点。
(function (root) {
const D = root.Draw, C = D.C, T = root.Tile, TAU = 6.2832, H = T.hash, cl = (v, a, b) => v < a ? a : v > b ? b : v;
const up4 = (n, w, h, a) => { D.MAS[n] = { w, h, s: 4, d: T.x2(T.x2(a, w, h), w * 2, h * 2) }; return n };
const CH = { k: 'ink', w: 'wht', i: 'ik0', I: 'ik1', r: 'fa0', R: 'fa1', o: 'fa2', y: 'fa3', Y: 'fa4', b: 'cy0', B: 'cy1', c: 'cy2', C: 'cy3', p: 'wm0', P: 'wm1', q: 'wm2', Q: 'wm3', m: 'mt0', M: 'mt1', n: 'mt2', N: 'mt3', s: 'ir0', S: 'ir1', t: 'ir2', T: 'ir3', d: 'cr0', e: 'cr1', E: 'cr2', F: 'cr3', v: 'ik2', V: 'ik3', u: 'ik4', g: 'g1', G: 'g2', h: 'hl' };
// 按形状上色：on(x,y)＝在不在里头，ton＝颜色，外圈自动描边，deco＝再点几笔
function shape(n, w, h, on, ton, ink, deco) {
  if (D.has(n)) return n; const a = new Uint8Array(w * h), I = (x, y) => x >= 0 && y >= 0 && x < w && y < h && on(x + .5, y + .5);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (I(x, y)) a[y * w + x] = ton(x + .5, y + .5); else if (ink && (I(x - 1, y) || I(x + 1, y) || I(x, y - 1) || I(x, y + 1))) a[y * w + x] = ink;
  if (deco) deco((x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h && c) a[y * w + x] = c }); return up4(n, w, h, a);
}
const stamp = (p, x, y, rows) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (CH[r[i]]) p(x + i, y + j, C[CH[r[i]]]) });

// 分层画：每个零件画完自己描一圈边，再叠上去，零件之间才分得清
function layers(n, w, h, parts, ink) {
  if (D.has(n)) return n; const a = new Uint8Array(w * h);
  for (const fn of parts) { const b = new Uint8Array(w * h), g = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : b[y * w + x], p = (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < w && y < h && c) b[y * w + x] = c }, k = fn(p, g) || ink; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (b[y * w + x]) a[y * w + x] = b[y * w + x]; else if (k > 0 && (g(x - 1, y) || g(x + 1, y) || g(x, y - 1) || g(x, y + 1))) a[y * w + x] = k }
  return up4(n, w, h, a);
}
const ball = (p, cx, cy, rx, ry, f) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const X = (x + .5 - cx) / rx, Y = (y + .5 - cy) / ry; if (X * X + Y * Y < 1) p(x, y, f(-X * .55 - Y * .8, X, Y)) } };
const limb = (p, x0, y0, x1, y1, r, c) => { const k = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2) + 1; for (let i = 0; i <= k; i++) { const x = x0 + (x1 - x0) * i / k, y = y0 + (y1 - y0) * i / k; for (let v = -Math.ceil(r); v <= r; v++) for (let u = -Math.ceil(r); u <= r; u++) if (u * u + v * v <= r * r + .3) p(x + u + .5, y + v + .5, typeof c === 'function' ? c(u, v, i / k) : c) } };

// ---- 火苗：头上的火一直在飘 ----
const FN = 6;
function fire(f, mad) {
  const w = 18, h = 23, n = 'fo_fire' + f + (mad ? 'm' : ''), a = f / FN * TAU, cx = 9, by = 15.5;
  const tongue = (x, y, tx, ty, r, k) => { if (y < ty || y > by) return 9; const u = (y - ty) / (by - ty), c = tx + (cx - tx) * u ** .7 + Math.sin(y * .5 - a + k) * (1 - u) * 1.7; return Math.abs(x - c) - r * u ** .8 };
  const dist = (x, y) => Math.min(Math.hypot((x - cx) / 1.04, y - by) - 6.3, tongue(x, y, cx + .6, 1, 5.2, 0), tongue(x, y, cx - 5.4, 6 + Math.sin(a) * 1.2, 3.4, 2), tongue(x, y, cx + 5.6, 8 + Math.cos(a) * 1.4, 3, 4));
  return shape(n, w, h, (x, y) => dist(x, y) < 0, (x, y) => { const d = -dist(x, y), k = d + (y - 12) * .12; return k > 4 ? C.fa4 : k > 2.2 ? C.fa3 : k > .9 ? C.fa2 : C.fa1 }, C.fa0, p => {
    stamp(p, 4, 12, mad ? ['kk.....kk', '.kk...kk.', '.kwk.kwk.', '.kkk.kkk.', '..k...k..', '...kkk...', '..kwkwk..'] : ['.kk...kk.', 'kwkk.kwkk', 'kkkk.kkkk', '.kk...kk.', '.........', '..k...k..', '...kkk...']);
    for (const d of [5, 6, 11, 12]) p(d, 22, C.fa0) });
}
// ---- 水滴：一颗会蹦的水珠 ----
function drop(f, mad) {
  const w = 18, h = 19, n = 'fo_drop' + f + (mad ? 'm' : ''), cx = 9, cy = 12, r = 6.4, sw = Math.sin(f / 4 * TAU) * 1.6;
  const dist = (x, y) => { const a = Math.hypot((x - cx) * .94, y - cy) - r; if (y > cy || y < 1.5) return a; const u = (y - 1.5) / (cy - 3.5), c = cx + sw * (1 - u) ** 1.4 + .4; return Math.min(a, u > 1 ? 9 : Math.abs(x - c) - 5.6 * u ** 1.5 - .5) };
  return shape(n, w, h, (x, y) => dist(x, y) < 0, (x, y) => { const l = -(x - cx) * .5 - (y - cy) * .7; return dist(x, y) > -1.3 && l < 0 ? C.ge1 : l < -3.6 ? C.cy1 : l < 2.4 ? C.ge2 : C.cy2 }, C.cy0, p => {
    stamp(p, 4, 6, ['..C.', '.CC.', '.C..']); p(13, 15, C.cy3); p(12, 16, C.cy3);
    stamp(p, 5, 10, mad ? ['kk...kk', '.kk.kk.', '.wk.kw.', '.kk.kk.', '.......', '..kkk..', '.kwkwk.'] : ['kk...kk', 'wk...wk', 'kk...kk', 'kk...kk', '..k.k..', '..kkk..']) });
}
// ---- 墨鱼：一脑袋墨水，几条须子一直在甩 ----
function ink(f, mad) {
  const n = 'fo_ink' + f + (mad ? 'm' : ''), a = f / 6 * TAU, cx = 13, P = [], sk = (l, k = 0) => l > .62 + k ? C.ik4 : l > .22 + k ? C.ik3 : l > -.32 + k ? C.ik2 : C.ik1;
  for (const [o, len, s] of [[-7.4, 6, -1], [7.4, 6, 1], [-4.4, 8, -.7], [4.4, 8, .7], [0, 8.6, .25]]) P.push(p => { const w = Math.sin(a + o * .9); for (let i = 0; i <= 14; i++) { const u = i / 14, x = cx + o * (.62 + u * .5) + Math.sin(u * 3.2 + a + o) * 1.5 * u + s * u * u * 2.6, y = 13.5 + len * u - (Math.abs(s) > .5 ? u * u * u * 3.2 : 0) + w * u * .7, r = 1.9 - u * 1; for (let v = -2; v <= 2; v++) for (let q = -2; q <= 2; q++) if (q * q + v * v <= r * r + .2) p(x + q, y + v, q < 0 && v < 1 ? C.ik3 : C.ik2) } });
  P.push(p => { ball(p, cx, 8.4, 9.4, 8, l => sk(l)); p(cx - 5, 3, C.ik4); p(cx - 6, 4, C.ik4) });
  P.push(p => { stamp(p, cx - 7, 5, mad ? ['kk..........kk', '.kkw......wkk.', '.wkkw....wkkw.', '.wwkw....wkww.', '..ww......ww..', '......kk......', '.....kwwk.....', '......kk......'] : ['..www....www..', '.wwwww..wwwww.', '.wwkkw..wkkww.', '.wwkkw..wkkww.', '..www....www..', '......kk......', '.....khhk.....', '......kk......']); return -1 });
  return layers(n, 27, 25, P, C.ik0);
}
// ---- 背牌的寄居蟹：拿一张扣着的牌当壳 ----
function hermit(f) {
  const n = 'fo_hermit' + f, a = f / 4 * TAU, P = [];
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) P.push(p => { const q = Math.sin(a + i * 2 + s) * 1.2, x0 = 14 + s * (4 + i * 1.4), x1 = 14 + s * (8.4 + i * 1.6); limb(p, x0, 11, x1, 10 + i * .6, .8, C.cr2); limb(p, x1, 10 + i * .6, x1 + s * 1.6, 16 + q - i * .5, .7, C.cr1) });
  P.push(p => { ball(p, 14, 10.4, 7.6, 5.2, l => l > .45 ? C.cr3 : l > -.3 ? C.cr2 : C.cr1) });
  for (const s of [-1, 1]) { P.push(p => { ball(p, 14 + s * 9, 12.6, 3, 2.6, l => l > 0 ? C.cr3 : C.cr2); p(14 + s * 11, 11, C.ink); p(14 + s * 10, 12, C.ink) }); P.push(p => limb(p, 14 + s * 2.4, 7, 14 + s * 3, 4, .6, C.cr2)); P.push(p => ball(p, 14 + s * 3.2, 3.4, 2.4, 2.4, () => C.wht)); P.push(p => { p(14 + s * 3 - .4, 3, C.ink); p(14 + s * 3 - .4, 4, C.ink); return -1 }) }
  P.push(p => { stamp(p, 11, 10, ['k....k', '.kkkk.']); return -1 }); return layers(n, 28, 18, P, C.ink);
}
// ---- 蛀虫：一拱一拱，两颗大门牙 ----
function worm(f, mad) {
  const n = 'fo_worm' + f + (mad ? 'm' : ''), hump = Math.sin(f / 6 * Math.PI), P = [];
  for (let i = 4; i >= 1; i--) { const u = i / 4, x = 20.5 - i * (4.3 - hump * .8) - hump * 1.3, y = 12.4 - Math.sin(u * Math.PI) * hump * 5.4, r = 4.3 - i * .3; P.push(p => { ball(p, x, y, r, r, l => l > .5 ? (i & 1 ? C.wm3 : C.wm2) : l > -.35 ? (i & 1 ? C.wm2 : C.wm1) : C.wm1); if (y > 11) p(x, y + r, C.wm0) }) }
  const hx = 20.5 - hump * 1.3, hy = 10; P.push(p => { ball(p, hx, hy, 6, 5.6, l => l > .5 ? C.wm3 : l > -.42 ? C.wm2 : C.wm1) });
  P.push(p => { const x = Math.floor(hx - 4), y = 6; for (const d of [2, 6]) { p(x + d, y - 3, C.wm0); p(x + d + (d > 3 ? 1 : -1), y - 4, C.wm0); p(x + d + (d > 3 ? 1 : -1), y - 5, C.fa3) } stamp(p, x, y, mad ? ['kk.....kk', '.kww.wwk.', '.wwk.kww.', '..ww.ww..', '.........', '.kkkkkkk.', '.kkwkwkk.', '...wkw...'] : ['.www.www.', '.wkw.wkw.', '.wkw.wkw.', '..w...w..', '.........', '..kkkkk..', '...wkw...', '...wkw...']); return -1 });
  return layers(n, 29, 18, P, C.wm0);
}
// ---- 飞蛾：翅膀扑棱 ----
const WING = ['......kkkk.', '...kkkNNNnk', '.kkNNNnnnnk', 'kNNNnkkknMk', 'kNNnkyyknMk', 'kNnnkykknMk', 'kMnnnkknMk.', '.kMnnnnMk..', '..kkMMMk...', '.kMnnMk....', '.kMnnnMk...', '.kMnnnMk...', '..kMnMk....', '...kkk.....'].map(r => r.replace(/k/g, 'm'));
function moth(f) { const k = [1, .74, .36, .74][f]; return layers('fo_moth' + f, 26, 18, [p => { for (let y = 0; y < 14; y++) for (let x = 0; x < 11 * k; x++) { const c = CH[WING[y][Math.min(10, Math.floor(x / k))]]; if (c) { p(14 + x, y + 2, C[c]); p(11 - x, y + 2, C[c]) } } return -1 }, p => { ball(p, 13, 10, 2.4, 5.4, (l, X, Y) => (Math.floor(Y * 5 + 9) % 3 === 0 && Y > 0 ? C.mt1 : l > .1 ? C.mt3 : C.mt2)); }, p => { ball(p, 13, 5, 2.9, 2.6, l => l > .1 ? C.mt3 : C.mt2) }, p => { p(11, 5, C.red); p(14, 5, C.red); p(11, 1, C.mt0); p(10, 0, C.mt0); p(14, 1, C.mt0); p(15, 0, C.mt0); return -1 }], C.mt0) }
// ---- 剪刀蟹：两把大剪子，咔嚓咔嚓 ----
function crab(f) {
  const cx = 32, cy = 32, op = [.1, .4, .6, .28][f], P = [];
  for (const s of [-1, 1]) for (let i = 2; i >= 0; i--) { const q = Math.sin(f / 4 * TAU + i * 2 + s) * 1.3, x0 = cx + s * (8 + i * 2), x1 = cx + s * (17 + i * 2.6), y1 = cy + 1 + i * 2.4; P.push(p => { limb(p, x0, cy + 4 + i, x1, y1, 1.6, (u, v) => v < 0 ? C.cr2 : C.cr1); limb(p, x1, y1, x1 + s * 2.4, 45 - i * .8 + q, 1.1, C.cr1) }) }
  for (const s of [-1, 1]) P.push(p => { limb(p, cx + s * 11, cy - 2, cx + s * 19, 25, 2.6, (u, v) => u + v < -1 ? C.cr3 : u + v > 2 ? C.cr1 : C.cr2) });
  P.push(p => { ball(p, cx, cy, 15, 9.6, l => l > .6 ? C.cr3 : l > -.05 ? C.cr2 : C.cr1); for (const [x, y] of [[-9, -3], [-6, -6], [8, -3], [5, -6], [11, 1], [-11, 1]]) p(cx + x, cy + y, C.cr3) });
  P.push(p => { stamp(p, cx - 6, cy + 1, ['kkkkkkkkkkkk', 'kwwkwwkwwkwk', 'kwwkwwkwwkwk', '.kkkkkkkkkk.']); return -1 });
  for (const s of [-1, 1]) { const ax = cx + s * 20, ay = 21; // 剪子：两片刀、两个圈
    for (const e of [-1, 1]) P.push(p => { const th = -Math.PI / 2 + s * .14 + e * op, nx = -Math.sin(th) * e, ny = Math.cos(th) * e, hx = ax - Math.cos(th) * 6.4, hy = ay - Math.sin(th) * 6.4;
      for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const d = Math.hypot(x, y); if (d < 4.6 && d > 2.1) p(hx + x + .5, hy + y + .5, x + y < -2 ? C.bu2 : x + y > 3 ? C.bu0 : C.bu1) }
      for (let i = 0; i <= 80; i++) { const u = i / 80, x = ax + Math.cos(th) * 19.5 * u, y = ay + Math.sin(th) * 19.5 * u, wd = (1 - u) ** .6 * 3.8 + .5; for (let k = 0; k <= wd * 2; k++) p(x + nx * k / 2 + .5, y + ny * k / 2 + .5, k < 1.6 ? C.ir3 : k < wd * 1.1 ? C.ir2 : C.ir1) } });
    P.push(p => { ball(p, ax + .5, ay + .5, 2, 2, l => l > 0 ? C.g2 : C.g1) }) }
  for (const s of [-1, 1]) { P.push(p => limb(p, cx + s * 5, cy - 8, cx + s * 6, cy - 12, 1, C.cr2)); P.push(p => ball(p, cx + s * 6.4, cy - 15, 4.6, 4.6, () => C.wht)); P.push(p => { const X = cx + s * 5.2; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) p(X + x, cy - 14 + y, C.ink); p(X - .6, cy - 15, C.wht); return -1 }); P.push(p => limb(p, cx + s * 1.6, cy - 16.4, cx + s * 11, cy - 20.4, 1, C.cr1)) }
  return layers('fo_crab' + f, 64, 48, P, C.ink);
}
// ---- 大橘猫：老大，从桌子那头探出头来 ----
function cat(f) { // f：0 睁眼 1 眯眼 2 张嘴
  const cx = 74, cy = 62, P = [], fur = (l, x, y) => l > .62 ? C.ct3 : l > -.18 ? C.ct2 : C.ct1;
  for (const s of [-1, 1]) { P.push(p => { for (let y = 0; y < 44; y++) { const k = y / 44, x0 = cx + s * (39 + (1 - k) * 5), w = 1 + k * 19; for (let x = -w; x <= w; x++) p(x0 + x, 6 + y, x * s > w * .35 ? C.ct1 : C.ct2) } }); P.push(p => { for (let y = 9; y < 36; y++) { const k = (y - 8) / 34, x0 = cx + s * (39 + (1 - k) * 4), w = k * 11; for (let x = -w; x <= w; x++) p(x0 + x, 8 + y, x * s < 0 ? C.wm2 : C.wm1) } return -1 }) }
  P.push(p => { ball(p, cx, cy, 60, 42, fur) });
  P.push(p => { // 花纹
    for (const [x0, w, h] of [[0, 4, 21], [-13, 3.4, 16], [13, 3.4, 16]]) for (let y = 0; y < h; y++) { const k = (1 - (y / h) ** 2) * w; for (let x = -k; x <= k; x++) p(cx + x0 + x, cy - 41 + Math.abs(x0) * .16 + y, C.ct1) }
    for (const s of [-1, 1]) for (const [y0, L] of [[-2, 17], [9, 15], [19, 11]]) for (let i = 0; i < L; i++) { const w = (1 - i / L) * 3.2; for (let k = -w; k <= w; k++) p(cx + s * (57 - i - (y0 > 10 ? 6 : y0 > 0 ? 2 : 0)), cy + y0 + k + i * .16, C.ct1) }
    return -1 });
  for (const s of [-1, 1]) P.push(p => { ball(p, cx + s * 11, cy + 19, 14, 11.5, l => l > -.4 ? C.ct4 : C.mt3) });
  P.push(p => { ball(p, cx, cy + 31, 11, 7, l => C.ct4); return -1 });
  if (f === 2) P.push(p => { ball(p, cx, cy + 30, 9, 8, (l, X, Y) => Y > .25 ? C.hl : C.cr0); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) p(cx + s * 6 - .5, cy + 24 + i, C.wht) });
  P.push(p => { for (let y = 0; y < 6; y++) for (let x = -5 + y * .9; x <= 5 - y * .9; x++) p(cx + x, cy + 9 + y, y < 2 && x < 1 ? C.wm3 : C.wm2) });
  if (f !== 2) P.push(p => { for (const s of [-1, 1]) for (let i = 0; i <= 12; i++) p(cx + s * i * .9, cy + 21 + Math.sin(i / 12 * 3.14) * 4.4, C.ct0); for (let i = 0; i < 6; i++) p(cx, cy + 15 + i, C.ct0); return -1 });
  for (const s of [-1, 1]) { const ex = cx + s * 24, ey = cy - 5; P.push(p => { ball(p, ex, ey, 13, f === 1 ? 6 : 12, (l, X, Y) => f === 1 && Y < -.1 ? C.ct1 : l > .1 ? C.fa4 : C.fa3) }); P.push(p => { const w = f === 1 ? 1.6 : 3.4, h = f === 1 ? 5 : 9.6; for (let y = -h; y <= h; y++) { const k = w * Math.sqrt(Math.max(0, 1 - (y / h) ** 2)); if (f === 1 && y < -1) continue; for (let x = -k; x <= k; x++) p(ex - s * 2 + x, ey + y, C.ink) } p(ex - s * 2 - 3, ey - 5, f === 1 ? 0 : C.wht); p(ex - s * 2 - 2, ey - 5, f === 1 ? 0 : C.wht); p(ex - s * 2 - 3, ey - 4, f === 1 ? 0 : C.wht); return -1 }); P.push(p => { limb(p, ex - s * 12, ey - (f === 1 ? 5 : 8), ex + s * 12, ey - (f === 1 ? 9 : 14), 1.4, C.ct0); return -1 }) }
  P.push(p => { for (const s of [-1, 1]) for (const [y0, dy] of [[17, -5], [21, 0], [25, 5]]) for (let i = 0; i < 34; i++) p(cx + s * (22 + i), cy + y0 + dy * i / 30, C.ct4); return -1 });
  return layers('fo_cat' + f, 148, 108, P, C.ct0);
}
// 猫爪：从上头伸下来，肉垫朝下，指甲一伸
function paw(f) {
  const TX = [-13.6, -4.7, 4.7, 13.6], TY = [66, 69.4, 69.4, 66], W = y => 12.6 + Math.sin(y / 58 * 1.5) * 3.2;
  return layers('fo_paw' + f, 50, 86, [p => { for (let y = 0; y < 60; y++) { const w = W(y); for (let x = -w; x <= w; x++) { const a = Math.abs(x) / w, st = a > .28 && Math.abs((y + (1 - a) * 7) % 15 - 6) < 1 + a * 1.9; p(25 + x, y, st ? x > w * .45 ? C.ct0 : C.ct1 : x > w * .55 ? C.ct1 : x < -w * .55 ? C.ct3 : C.ct2) } } },
    ...TX.map((o, i) => p => { if (f) for (let k = 0; k < 10; k++) { const r = 2.1 - k * .21; for (let q = -r; q <= r; q++) p(25 + o + q + (o < 0 ? 1 : -1) * k * .08, TY[i] + 6.4 + k, q < 0 ? C.wht : C.ir3) } }),
    p => ball(p, 25, 59, 19.5, 13, l => l > .55 ? C.wht : l > -.35 ? C.ct4 : C.mt3), ...[0, 3, 1, 2].map(i => p => ball(p, 25 + TX[i], TY[i], 5.9, 7, l => l > .5 ? C.wht : l > -.45 ? C.ct4 : C.mt3)),
    p => { for (let x = -17; x <= 17; x++) for (let y = 48; y < 63; y++) { const e = ((x) / 17.5) ** 2 + ((y - 60) / 11) ** 2; if (e < 1) p(25 + x, y, l3(x / 17.5, (y - 60) / 11)) } return -1 }], C.ct0);
}
const l3 = (a, b) => { const l = -a * .5 - b * .75; return l > .6 ? C.wht : l > -.45 ? C.ct4 : C.mt3 };
// ---- 手：给人看手指在干什么 ----
D.make('fingerA', 19, 24, p => stamp(p, 0, 0, ['.....kkk...........', '....kwwwk..........', '....kwwTk..........', '....kwwTk..........', '....kwwTk..........', '....kwwTkkk........', '....kwwTwwTkkk.....', '....kwwTwwTwwTkk...', '....kwwTwwTwwTwTk..', 'kkk.kwwTwwTwwTwTk..', 'kwwkkwwwwwwwwwwTk..', 'kwwwkwwwwwwwwwwTk..', '.kwwwwwwwwwwwwwTk..', '..kwwwwwwwwwwwwTk..', '..kwwwwwwwwwwwTTk..', '...kwwwwwwwwwwTk...', '...kwwwwwwwwwwTk...', '....kwwwwwwwwTTk...', '....kTwwwwwwTTk....', '.....kkkkkkkkkk....', '....kRRRRRRRRRk....', '....krrrrrrrrrk....', '....kkkkkkkkkkk....', '...................']));
{ const m = D.MAS.fingerA; D.MAS.finger = { w: m.w, h: m.h, s: 4, d: T.x2(T.x2(m.d, m.w, m.h), m.w * 2, m.h * 2) } }
// (x,y)＝指尖。press 0..1 按下去
function finger(x, y, o = {}) { const k = o.press || 0; if (k > .05) { D.ring(x, y, 5 + 4 * k, 1, C.wht, 1); } D.spr('finger', x, y + (1 - k) * 5, { ax: 6.5, ay: 1, rot: -.28 + (o.rot || 0), sc: (o.sc || 1.25) * (1 - k * .06), top: 1, melt: o.melt }) }
const NF = { fire: FN, drop: 4, ink: 6, worm: 6, moth: 4, crab: 4, hermit: 4 }, MK = { fire, drop, ink, worm, moth, crab, hermit, cat, paw };
// 画一个：o＝{t, ph, sc, rot, flip, mono, map, melt, top, mad, hit 挨打 0..1, up}
function draw(k, x, y, o = {}) {
  const t = o.t || 0, ph = o.ph || 0, sc = o.sc || 1; let up = o.up || 0, sx = 1, sy = 1, rot = o.rot || 0, f = 0;
  if (k === 'fire') { f = Math.floor((t * 11 + ph * 6) % FN); if (!o.still) up += Math.abs(Math.sin((t * 1.6 + ph) * Math.PI)) * 2.4 }
  else if (k === 'drop') { const q = ((t * 1.9 + ph) % 1 + 1) % 1; f = Math.floor(q * 4); if (!o.still) { const s = Math.sin(q * Math.PI); up += s * 6; if (q < .14 || q > .88) { sx = 1.2; sy = .8 } else if (q > .2 && q < .5) { sx = .9; sy = 1.12 } } }
  else if (k === 'ink') { f = Math.floor((t * 9 + ph * 6) % 6); if (!o.still) up += (Math.sin((t * 1.2 + ph) * TAU) + 1) * 1.4 }
  else if (k === 'worm') { f = Math.floor((t * 9 + ph * 6) % 6) }
  else if (k === 'moth') { f = Math.floor((t * 16 + ph * 4) % 4); up += 15 + Math.sin((t * .9 + ph) * TAU) * 4; rot += Math.sin((t * .7 + ph) * TAU) * .2 }
  else if (k === 'hermit') { f = Math.floor((t * 8 + ph * 4) % 4) }
  else if (k === 'crab') { f = Math.floor((t * 5 + ph * 4) % 4); if (!o.still) up += Math.abs(Math.sin((t * 2.5 + ph) * Math.PI)) * 1.5 }
  const n = MK[k](((f % NF[k]) + NF[k]) % NF[k], o.mad), m = D.mas(n); if (!o.noshadow) T.shade(x, y, m.w * sc * (k === 'crab' ? .36 : k === 'worm' || k === 'hermit' ? .42 : .34), .75);
  D.spr(n, x, y - up, { ax: m.w / 2, ay: m.h - (k === 'crab' ? 1 : 0), rot, sc, sx: sx * (o.sx || 1), sy: sy * (o.sy || 1), flip: o.flip, mono: o.mono, map: o.map, melt: o.melt, top: o.top }); return { w: m.w * sc, h: m.h * sc, up };
}
root.Foe = { draw, MK, NF, shape, layers, ball, limb, stamp, up4, CH, finger, cat, paw, hermit };
})(window);
