'use strict';
// 叠：手指抓起一个兵，啪一下拍到另一个头上。摞够五张红桃就并成一个巨人：点哪踩哪，画个圈就抡一圈刀。挨打先掉脚底那张，人也跟着矮一截。
// 巨人撑一会儿自己就散：晃两下、闪几下，噗。这工夫手指去拖下一张扣着的牌，再把躺在地上的红桃3 拉起来，正好接回开头。
(function (root) {
const { VW, VH, TAU, H, R, cl, mix, seg, E, spring, pop, tex, basis, card, guy, man, at, flush, mob, bits, paper, coins, wave, boom, chop, felt, word, finger, clock, shake, flash, GY, MX, MY } = root.Kit, D = root.Draw, C = D.C, F = root.Foe, X2 = root.Tile.x2, shade = root.Tile.shade, B = root.Big, slow = root.Kit.slow || (g => { let v, it; return () => { if (it) return v; it = g(); let r; while (!(r = it.next()).done); return v = r.value } });
const smooth = u => u * u * (3 - 2 * u), h1 = r => ({ r, s: 1 });
// 一串“什么时候＝多少”，中间自己过渡：[[时间, 值, 怎么走过来], …]
const key = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mix(K[i - 1][1], K[i][1], (K[i][2] || smooth)(seg(t, K[i - 1][0], K[i][0]))); return K[K.length - 1][1] };
// 同上，走的是点：[[时间, x, y, 怎么走, 往上拱多高], …]
const path = (t, K) => { let i = 1; const e = K.length - 1; if (t <= K[0][0]) return [K[0][1], K[0][2]]; while (i < e && t >= K[i][0]) i++; const a = K[i - 1], b = K[i], u = (b[3] || smooth)(seg(t, a[0], b[0])); return [mix(a[1], b[1], u), mix(a[2], b[2], u) - Math.sin(u * Math.PI) * (b[4] || 0)] };

// ---------------- 时间表（画面里的秒数） ----------------
const T0 = { pick: [.2, .77, 1.33], land: [.59, 1.16, 1.7], ask: 2.7, two: 3.21, back: 3.88, grab: 4.04, top: 4.33, slam: 4.53, peek: 4.68, flick: 4.98, show: 5.09, lit: 5.18, word: 5.41, crush: 5.58, pop: 5.68, tap1: 6.12, hit1: 6.5, bite: 6.66, out: 6.76, tap2: 7.06, hit2: 7.42, wind: 7.55, spin: 7.74, clear: 8.14, poof: 8.68, help: 8.85, put: 9.19, end: 9.36 };
// 放慢的四段：就差一张、两样里挑一样、老K 没人护、红桃3 掉下来
const clk = clock([...T0.land.map(a => [a + .045, .045]), [T0.slam + .05, .12], [T0.show + .02, .15], [T0.pop + .3, .13], [T0.hit1 + .03, .12], [T0.hit2 + .03, .09], [T0.spin + .14, .05]], T0.end, [[T0.land[2] + .05, T0.ask, .72], [T0.ask, T0.two, .3], [T0.two, T0.back, .5], [T0.bite, T0.out + .1, .4]]);
// ---------------- 站位 ----------------
const LV = 36, BX = 120, BY = 300, HOME = { 7: [46, 330], 9: [196, 322], 11: [36, 384] }, KING = [140, 398], TWO = [187, 402], DECK = [86, 410], LV_Y = n => BY - LV * n, SPOT = [[74, 324], [172, 318]], RAD = [80, 54], LOST = [29, 306], LIE = 1.42; // RAD＝两脚各踩多大一圈，矮了一截那脚就小；LIE＝红桃3 躺着歪多少
const BASE = [h1(3), h1(7), h1(9), h1(11)], QH = h1(12), PIN = [MX + 7, MY - 40]; // PIN＝拎人的时候捏在帽子哪儿

// ---------------- 巨人的零件 ----------------
const up4 = (n, w, h, a) => { D.MAS[n] = { w, h, s: 4, d: X2(X2(a, w, h), w * 2, h * 2) }; return n };
const PEN = { k: 'ink', a: 'w0', v: 'w1', V: 'w2', x: 'w3', X: 'w4', g: 'g1', G: 'g2', q: 'g0', s: 's1', S: 's2', d: 's0', r: 'he', R: 'hl', c: 'c0', W: 'wht', t: 'ir2', T: 'ir3', u: 'ir1' };
const art = (n, rows) => { if (D.has(n)) return n; const w = rows[0].length, h = rows.length, a = new Uint8Array(w * h); rows.forEach((r, y) => { for (let x = 0; x < w; x++) a[y * w + x] = PEN[r[x]] ? C[PEN[r[x]]] : 0 }); return up4(n, w, h, a) };
const BW = 54, BH = 32, HT = BH - 1, SZ = { 3: .86, 7: .92, 9: .98, 11: 1.06, 12: 1.14 }, OFF = { 3: [1.5, .012], 7: [-2, -.02], 9: [2, .018], 11: [-1.5, -.012], 12: [.5, .006] };
// 一块厚纸牌：左边大数字，右边大红桃；back＝红背；bad＝裂开的
function brick(r, kind) {
  const n = 'stkb' + (kind === 'back' ? 'k' : r + (kind || '')); if (D.has(n)) return n; const w = BW, h = BH, a = new Uint8Array(w * h), p = (x, y, c) => { if (x >= 0 && y >= 0 && x < w && y < h && a[y * w + x]) a[y * w + x] = c };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = Math.min(x, w - 1 - x), Y = Math.min(y, h - 1 - y); if (X + Y < 3) continue; const e = X < 1 || Y < 1 || X + Y < 4; a[y * w + x] = e ? C.ink : kind === 'back' ? X < 3 || Y < 3 ? C.p2 : X < 4 || Y < 4 ? C.c0 : ((x + y) % 6 < 2) !== ((x - y + 600) % 6 < 2) ? C.c2 : C.c1 : x < 2 || y < 2 ? C.wht : y > h - 5 || x > w - 4 ? C.p0 : y > h - 7 ? C.p1 : C.p2 }
  if (kind !== 'back') { if (r > 10) { for (let x = 5; x < w - 5; x++) { p(x, 3, C.g1); p(x, h - 6, C.g0) } for (let y = 4; y < h - 6; y++) { p(4, y, C.g1); p(w - 6, y, C.g0) } }
    const m = D.mas(B.num(r)), s = D.mas(B.suit(1)), z = 19; for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) if (m.d[j * m.w + i]) p(9 + i, 5 + j, C.he); for (let j = 0; j < z; j++) for (let i = 0; i < z; i++) { const e = s.d[((j + .5) / z * 60 | 0) * 60 + ((i + .5) / z * 60 | 0)]; if (e) p(27 + i, 6 + j, e) }
    if (kind === 'bad') for (const [x0, y0, s0] of [[25, 0, 1], [24, 14, -1], [26, 14, 2]]) { let x = x0; for (let y = y0; y < h - 1; y++) { x += s0 * (H(y * 7 + x0) > .45 ? 1 : 0) * (y % 3 ? 1 : -.6); p(R(x), y, C.ink); p(R(x) + 1, y, C.wht) } } }
  return up4(n, w, h, a);
}
const BOOT = () => art('stkboot', ['..kkkkkkkkk.....', '.kGgggggggqk....', '.kqqqqqqqqqk....', '..kVxVvvvak.....', '..kVxVvvvak.....', '..kVVvvvvakkk...', '..kVVvvvvvvvakk.', '.kVxVvvvvvvvvvak', '.kVVvvvvvvvvvaak', '.kvvvvvvvvvaaaak', '.kaaaaaaaaaaaaak', '.kkkkkkkkkkkkkkk']);
const FIST = () => art('stkfist', ['...kkkkkk...', '..kSSSSSsk..', '.kSSSSSsssk.', 'kSSkSSkSsdsk', 'kSsksskssdsk', 'kSsksskssddk', '.kskssksddk.', '..kssssddk..', '...kkkkkk...']);
const LANCE = () => art('stkspear', ['.....k.....', '....kWk....', '....kWk....', '...kWWtk...', '...kWWtk...', '..kWWTtuk..', '..kWWTtuk..', '..kWWTtuk..', '...kWTtk...', '....kTk....', '..kkGgqkk..', '.kRRrRrrrk.', 'kRrkRrkrrck', 'krk.krk.kck', '.k...k...k.']);
const edge = y => { const v = (65 - y) / 63; return [v, 7.2 + Math.sin(v * 3) * 1.6, v < .72 ? 15.5 + v * 11 : 23.4 - ((v - .72) / .28) ** 1.7 * 14] };
const BLADE = () => F.shape('stkblade', 26, 92, (x, y) => { if (y > 70) return Math.abs(x - 11) < 2.6; if (y > 65) return Math.abs(x - 11.5) < 7.5; const [v, l, r] = edge(y); return v < 1 && x > l && x < r }, (x, y) => { if (y > 88) return C.g1; if (y > 70) return (y | 0) % 4 < 2 ? C.he : C.c0; if (y > 65) return y < 67 ? C.g2 : y < 69 ? C.g1 : C.g0; const [, l, r] = edge(y), q = (x - l) / (r - l); return q > .8 ? C.wht : q > .5 ? C.ir3 : q > .42 ? C.ir1 : C.ir2 }, C.ink, p => { for (const y of [20, 33, 46]) for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const d = Math.hypot(i - 2.5, j - 2.5); if (d < 3) p(3 + i, y + j, d > 1.9 ? (i + j < 5 ? C.g2 : C.g1) : 0) } });
// ---- 巨人的头：能转一圈，五副表情。脸画在一个圆筒上，头一转五官跟着绕过去 ----
const HR = 17, wrapA = a => ((a + 9.4248) % 6.2832 + 6.2832) % 6.2832 - 3.1416, toSeg = (u, v, [x0, y0, x1, y1]) => { const dx = x1 - x0, dy = y1 - y0, k = cl(((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(u - x0 - dx * k, v - y0 - dy * k) };
// e＝grin 咧嘴 / grit 咬牙 / roar 吼 / ouch 疼 / dizzy 晕；q＝转到第几格，一圈 16 格，0 正对我们，8 后脑勺
function head(e, q) {
  q = (q % 16 + 16) % 16; const n = 'stkhd' + e + q; if (D.has(n)) return n;
  const w = 62, h = 70, cx = 31, cy = 48, ph = q * TAU / 16, P = [], low = e === 'roar' ? 19.5 : 15.5, each = (p, f) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = f(x + .5 - cx, y + .5 - cy); if (c) p(x, y, c) } };
  const skin = l => l > .5 ? C.s2 : l > -.4 ? C.s1 : C.s0, hair = l => l > .62 ? C.w3 : l > .14 ? C.w2 : C.w1, ang = x => wrapA(Math.asin(cl(x / HR, -1, 1)) - ph), inside = (x, y) => Math.abs(x / HR) ** 2.5 + Math.abs(y / (y > 0 ? low : 15.5)) ** 2.5 < 1;
  P.push(p => { for (const [a, y, l] of [[1.75, -4, 5], [1.9, 1, 5.5], [2.1, 6, 5], [-1.75, -4, 5], [-1.9, 1, 5.5], [-2.1, 6, 5], [2.7, 9, 4], [-2.7, 9, 4]]) { const s = Math.sin(a + ph), x = cx + s * HR * .9, d = s > 0 ? 1 : -1; for (let i = 0; i < 9; i++) { const k = 1 - i / 9; for (let j = -3 * k; j <= 3 * k; j++) p(x + d * i * l / 7, cy + y + j + i * .5, j < 0 ? C.w2 : C.w1) } } }); // 后头支棱着的头发
  for (const s of [-1, 1]) { const a = s * 1.42 + ph, x = cx + Math.sin(a) * (HR + 1); if (Math.cos(a) > -.3) P.push(p => { F.ball(p, x, cy + 2, 3.4, 4.4, l => l > .2 ? C.s2 : C.s1); p(x, cy + 2, C.s0); p(x, cy + 3, C.s0) }) }
  P.push(p => each(p, (x, y) => { if (!inside(x, y)) return 0; const a = Math.abs(ang(x)), l = -x / HR * .5 - y / 15.5 * .75, z = y < -4 ? .98 : y < -1 ? 1.12 : y < 1 ? 1.04 : y < 4 ? 1.2 : y < 6 ? 1.14 : 1.3; return a < z ? skin(l) : hair(l) })); // 脸那边是皮肤，后头是头发，鬓角一撮一撮
  if (Math.abs(Math.sin(ph)) > .85) P.push(p => F.ball(p, cx + Math.sin(ph) * (HR + .6), cy + 3, 3, 2.6, l => l > 0 ? C.s2 : C.s1)); // 侧过去鼻子顶出来
  P.push(p => { each(p, (x, y) => { if (!inside(x, y) || Math.abs(x) > HR - .5) return 0; const a = ang(x); return Math.abs(a) > 1.2 ? 0 : feat(e, a * HR, y) }); return -1 });
  P.push(p => each(p, (x, y) => { if (Math.abs(x) > HR + .6) return 0; const k = 1 - Math.sqrt(Math.max(0, 1 - (x / (HR + .8)) ** 2)), v = y + 9 + k * 2.6; if (v < -4 || v > 3) return 0; const a = ang(x / (HR + .6) * HR), u = a * HR, r = ['##.##', '#####', '#####', '.###.', '..#..'][Math.floor(v + 3)]; if (r && Math.abs(u) < 2.5 && r[Math.floor(u + 2.5)] === '#') return C.wht; if (Math.abs(wrapA(a - 3.1416)) < .24) return C.c0; return v < -1.6 ? C.hl : v > 1.6 ? C.c0 : C.he })); // 红头带，正中一颗白心，后头打个结
  P.push(p => { const y0 = -16; each(p, (x, y) => { if (Math.abs(x) > 14.4) return 0; const b = y - y0 - Math.sqrt(1 - (x / 14.6) ** 2) * 2; if (b > 0) return 0; const m = (x + 14.4) % 9.6 - 4.8, up = 4.4 + (Math.abs(x) < 4.8 ? 9.6 : 7.8) * Math.max(0, 1 - Math.abs(m) / 4.6); if (-b > up) return 0; return b > -1.2 ? C.g0 : b > -2.2 ? C.g2 : m > 1.6 ? C.g0 : m < -.6 ? C.g2 : C.g1 }); for (const x of [-9.6, 0, 9.6]) for (const [i, j, c] of [[0, -1, C.g2], [-1, 0, C.g2], [0, 0, C.g2], [1, 0, C.g1], [0, 1, C.g1]]) p(cx + x + i, cy + y0 - (x ? 10.6 : 13) + j, c);
    if (Math.cos(ph) > .3) { const x = cx + Math.sin(ph) * 13, y = cy + y0 - 3.4; for (const [i, j, c] of [[0, -2, C.hl], [-1, -1, C.hl], [0, -1, C.wht], [1, -1, C.he], [-1, 0, C.he], [0, 0, C.he], [1, 0, C.c0], [0, 1, C.c0]]) p(x + i, y + j, c) } }); // 王冠
  return F.layers(n, w, h, P, C.ink);
}
// 五官：u 往右、v 往下，单位是像素，0,0 是脸正中
function feat(e, u, v) {
  const s = u < 0 ? -1 : 1, U = Math.abs(u), K = C.ink, mad = e === 'grit' || e === 'roar', wide = e === 'ouch' || e === 'dizzy';
  const brow = { grin: s < 0 ? [2.6, -2.6, 11.6, -4.8] : [3.2, -4.6, 11.6, -6], grit: [2.2, -.8, 12, -5], roar: [2.2, -2.4, 12.4, -6.4], ouch: [3.4, -6.2, 11.4, -4], dizzy: s < 0 ? [3.4, -5.6, 11, -5.8] : [3, -4, 11, -6.2] }[e]; // 眉毛：里头那端、外头那端
  if (toSeg(U, v, brow) < (mad ? 1.75 : 1.4)) return C.w0;
  const ey = e === 'roar' ? -1 : e === 'grit' ? .8 : .5, rx = wide ? 4.9 : 4.4, ry = wide ? 5.2 : mad ? 3.7 : 4.6, dx = U - 7.2, dy = v - ey, d = Math.hypot(dx / rx, dy / ry);
  if (d < 1) { if (e === 'dizzy') { const r = Math.hypot(dx, dy), a = Math.atan2(dy, dx * s); return Math.abs(((r - a / TAU * 2.6) % 2.6 + 2.6) % 2.6) < 1.15 && r > .4 ? K : C.wht } const px = mad ? -1.1 : e === 'ouch' ? 0 : -.4, py = .5, r = Math.hypot(dx - px, dy - py); return e === 'grin' && Math.hypot(dx - px + .9 * s, dy - py + 1) < .8 ? C.wht : r < (e === 'ouch' ? 1.35 : mad ? 1.7 : 2.3) ? K : C.wht }
  if (d < 1 + 1 / Math.min(rx, ry)) return K;
  if (e !== 'roar' && v > 3 && v < 5.2 && U < 2.2) return v > 4.2 ? C.s0 : u < 0 ? C.s2 : 0; // 鼻子
  if (e === 'grin') { const q = u / 11, t = 6.4 - 4.4 * q * q, b = 13.6 - 10.8 * q * q; if (v > t && v < b && U < 11) return U > 9.4 ? K : u > 4.4 && u < 7.6 && v < 10 ? (u < 5.2 ? C.g2 : C.g1) : (U + .5) % 4 < .95 ? C.p0 : C.wht; if (v > t - 1.2 && v < b + 1.2 && U < 12.2) return K } // 右边一颗金牙
  if (e === 'grit') { const t = 5.8 + (U / 10.6) ** 2 * 1.4, b = 13.6 - (U / 10.6) ** 2 * .6; if (U < 10.4 && v > t && v < b) return Math.abs(v - 9.8) < .55 || (U + 1.9) % 3.8 < .9 ? K : C.wht; if (U < 11.6 && v > t - 1.1 && v < b + 1.1) return K }
  if (e === 'roar') { const q = U / 10, t = 3 + q * q * 1.6, b = 17.6 - q ** 3 * 6; if (U < 10 && v > t && v < b) { if (v < t + 3.2 - (U > 7 ? 1.4 : 0)) return (U + .5) % 3.8 < .9 ? C.p0 : C.wht; if (v > b - 2 && U < 6.4) return (U + 2.2) % 3.6 < .8 ? C.p0 : C.wht; return Math.hypot(u / 6.2, (v - 14.6) / 3.8) < 1 ? v < 12.6 ? C.hl : C.he : C.c0 } if (U < 11.2 && v > t - 1.2 && v < b + 1.2) return K }
  if (e === 'ouch') { const d = Math.hypot(u / 5, (v - 10.8) / 3.6); if (d < 1) return v > 11.8 ? C.he : v < 9 ? C.wht : C.c0; if (d < 1.28) return K }
  if (e === 'dizzy') { const c = 9.4 + Math.sin(u * .75) * 1.3; if (u > 1 && u < 6 && v > c && v < c + 5.4 - Math.abs(u - 3.5) * .5) return Math.abs(u - 3.5) < .5 ? C.he : C.hl; if (u > 0 && u < 7 && v > c && v < c + 6.4 - Math.abs(u - 3.5) * .4) return K; if (U < 9 && Math.abs(v - c) < 1.1) return K }
  return e !== 'grit' && U > 9.6 && U < 13.4 && v > 5.4 && v < 7.8 ? C.hl : 0; // 腮红
}
// 把头安到最上头那块牌上。头带的两条尾巴一直飘：脸朝我们就从边上甩出来，背过去就垂在脑后
function skull([x, y], p, a, g, mono) {
  const [e, q] = p.face, ph = q * TAU / 16, bk = Math.cos(ph) < -.3, dir = q > 0 && q < 8 ? -1 : 1, up = p.hat || 0, rot = a * .8 + up * .015 + (p.tilt || 0), sy = 1 - (p.nod || 0) * .5, Y = y + 4 - up, c = Math.cos(rot), s = Math.sin(rot), on = ([u, v]) => [x + (u * c - v * s) * g, Y + (u * s + v * c) * g * sy], T = p.t || 0;
  const tails = () => { for (const [k, l] of [[0, 1], [1, .8]]) { const d = bk ? k ? 1 : -1 : dir, u0 = bk ? -Math.sin(ph) * 14 : d * 15, v0 = -26 + k * 2, w = Math.sin(T * 13 + k * 1.3) * 3, z = Math.sin(T * 13 - 1.3 + k * 1.3) * 4; thick((bk ? [[u0, v0], [u0 + d * 5, v0 + 9 * l], [u0 + d * 9 + w, v0 + 18 * l]] : [[u0, v0], [u0 + d * 9 * l, v0 - 1 + k * 5 + w * .6], [u0 + d * 18 * l, v0 + 1 + k * 8 + z]]).map(on), 3.4 * g, RED, mono) } };
  if (!bk) tails(); D.spr(head(e, q), x, Y, { sc: g, sy, sx: 2 - sy, rot, ax: 31, ay: 64, mono }); if (bk) tails();
}
// 粗胳膊粗腿：一圈黑边，中间本色、亮边、暗边
const SKIN = [C.s1, C.s2, C.s0], RED = [C.he, C.hl, C.c0], PANT = [C.c1, C.c2, C.c0];
function thick(p, w, [md, hi, lo], mono) { const s = Math.max(2, R(w * .3)); for (const [ww, c, o] of [[w + 4, C.ink, 0], [w, md, 0], [s, lo, w * .32], [s, hi, -w * .3]]) for (let i = 1; i < p.length; i++) D.line(p[i - 1][0] + o, p[i - 1][1] + o * .6, p[i][0] + o, p[i][1] + o * .6, Math.max(1, R(ww)), mono || c) }
// 贴一块牌：(x,y)＝底边正中，roll＝歪，yaw＝转身（转过去就看见红背）
function slab(r, x, y, o) {
  const yaw = o.yaw || 0, b = basis(yaw, 0, 0), c = Math.cos(o.roll || 0), s = Math.sin(o.roll || 0), rt = (i, j) => [i * c - j * s, i * s + j * c], back = b.U[0] < 0, n = back ? brick(r, 'back') : brick(r, o.bad ? 'bad' : ''), k = back ? -1 : 1, U = rt(k * b.U[0] * o.sx, k * b.U[1] * o.sx), V = rt(0, o.sy), N = rt(-b.N[0] * k * o.sy, -b.N[1] * k * o.sy), X = x - BW / 2 * U[0] - BH * V[0], Y = y - BW / 2 * U[1] - BH * V[1];
  if (o.glow) for (const [a, d] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, -2], [-2, 2], [2, 2]]) tex(n, X + a, Y + d, U, V, { mono: o.glow, top: 1 });
  for (let i = 6; i >= 1; i -= i > 5 ? 1 : 2) tex(n, X + N[0] * i, Y + N[1] * i, U, V, { mono: i === 6 ? C.ink : o.mono || (i > 4 ? C.p1 : C.p0) }); tex(n, X, Y, U, V, { mono: o.mono, map: o.map });
}
// 巨人。p＝{ x,y 屁股底下的地面, hip 屁股多高, drop 整个身子还悬着多少, roll(k) 第 k 块歪多少, yaw(k) 转多少, sq(k) 多扁, rs 还剩哪几张, feet [[x,y,离地],[…]], hand [[往外,往下],[…]], wp [矛角度, 刀角度], reach 抡刀的时候刀横过来 0..1, hat 脑袋蹦多高, face [表情, 头转到第几格], tilt 头歪, nod 头扁, sc, mono, glow }
function giant(p) {
  const g = p.sc || 1, sq = p.sq || (() => 1), mono = p.mono, L = [], lift = p.hip * g + (p.drop || 0); let x = p.x, y = p.y - lift;
  p.rs.forEach((r, k) => { const a = p.roll(k), s = SZ[r] * g, q = sq(k), yw = p.yaw ? p.yaw(k) : 0; L.push({ r, k, x: x + OFF[r][0] * g, y, a: a + OFF[r][1], s, q, yw }); x += Math.sin(a) * HT * s * q; y -= Math.cos(a) * HT * s * q });
  const e = L[L.length - 1], hw = BW * e.s / 2, hh = BH * e.s * e.q, ca = Math.cos(e.a), sa = Math.sin(e.a), cy = Math.cos(e.yw), sy = Math.sin(e.yw), loc = (i, j) => { const u = i * cy, v = j - i * sy * GY; return [e.x + u * ca - v * sa, e.y + u * sa + v * ca] };
  p.feet.forEach((f, i) => { const s = i ? 1 : -1, hx = p.x + s * 11 * g, hy = p.y - lift - 1, fy = f[1] - f[2], ax = f[0] - s, ay = fy - 17 * g, kx = (hx + ax) / 2 + s * (5 + f[2] * .12) * g, ky = (hy + ay) / 2 - f[2] * .1; thick([[hx, hy], [kx, ky], [ax, ay + 4]], 11 * g, PANT, mono); D.spr(BOOT(), f[0] + s * 3 * g, fy, { sc: 2 * g, flip: i === 0, mono, ax: 7, rot: -s * f[2] * .009 }) });
  const arm = i => {
    const s = i ? 1 : -1, S = loc(s * (hw - 3), -hh * .72), hd = p.hand[i], out = hd[0], K = loc(s * (hw - 3 + out), -hh * .72 + hd[1]), hx = K[0], hy = K[1], l = Math.hypot(out, hd[1]) || 1, bend = 9 * g * (1 - (p.reach || 0)), ex = (S[0] + hx) / 2 + s * cy * Math.abs(hd[1]) / l * bend, ey = (S[1] + hy) / 2 + Math.abs(out) / l * bend, q = p.reach || 0, dx = s * cy, dy = -s * sy * GY, len = q ? mix(1, Math.max(.35, Math.hypot(dx, dy)), q) : 1, rot = q ? Math.atan2(dx, -dy + 1e-4) : p.wp[i];
    if (i) D.spr(BLADE(), hx, hy, { ax: 11, ay: 78, rot, sc: g * (1 + q * .18), sy: len, mono }); else { const c = Math.cos(rot - 1.5708), z = Math.sin(rot - 1.5708), l0 = -34 * g * len, l1 = 52 * g * len; for (const [w, cc, o] of [[6, C.ink, 0], [4, C.w2, 0], [1, C.w3, -1]]) D.line(hx + c * l0 + o, hy + z * l0, hx + c * l1 + o, hy + z * l1, w, mono || cc); D.spr(LANCE(), hx + c * (l1 - 4), hy + z * (l1 - 4), { sc: 2 * g, rot, mono }) }
    thick([S, [ex, ey]], 12 * g, RED, mono); thick([[ex, ey], [hx, hy]], 10 * g, SKIN, mono); D.spr(FIST(), hx, hy + 8 * g, { sc: 1.7 * g, flip: i === 0, mono }) }, far = i => (i ? sy : -sy) > -.12;
  for (const i of [0, 1]) if (far(i)) arm(i); if (p.mid) p.mid(1);
  for (const b of L) slab(b.r, b.x, b.y, { roll: b.a, yaw: b.yw, sx: b.s * (1 + (1 - b.q) * .7), sy: b.s * b.q, glow: p.glow, mono: mono || p.white && p.white(b.r), bad: p.bad && p.bad(b.r) });
  L.nk = loc(0, -hh); skull(L.nk, p, e.a, g, mono); if (p.mid) p.mid(0); for (const i of [0, 1]) if (!far(i)) arm(i); return L;
}

// ---------------- 会蹬腿的兵、腿打颤的兵 ----------------
function legs(c, pose, kind, f, draw) { const n = 'stk' + kind + c.r + pose + f; if (D.has(n)) return n; const w = 72, h = 64, ln = 'stkleg' + kind + f; D.snap(ln, w, h, draw); const u = X2(X2(D.mas(ln).d, w, h), w * 2, h * 2), d = D.mas(man(c, pose)).d.slice(); d.fill(0, (MY - 4) * 4 * w * 4); for (let i = 0; i < d.length; i++) if (!d[i]) d[i] = u[i]; D.MAS[n] = { w, h, s: 4, d }; return n }
const shoe = (k, hx, hy, kx, ky, fx, fy, rot) => { for (const [w, c] of [[4, C.ink], [2, C.w1]]) { D.line(hx, hy, kx, ky, w, c); D.line(kx, ky, fx, fy, w, c) } D.spr('boot', fx + k, fy + 3, { ax: 3, ay: 4, rot, flip: k < 0 }) };
const kicker = (c, f, pose = 'cheer') => legs(c, pose, 'k', f, () => { for (const k of [-1, 1]) { const a = f / 6 * TAU + (k > 0 ? Math.PI : 0), th = Math.sin(a), hx = MX + k * 4.5, hy = MY - 6, kx = hx + th * 4 + k * 1.5, ky = hy + 4; shoe(k, hx, hy, kx, ky, kx + Math.sin(a - .9) * 4.5, ky + 2.5 + Math.cos(a) * 1.2, -th * .7) } });
const shaky = (c, f) => legs(c, 'cheer', 's', f, () => { for (const k of [-1, 1]) shoe(k, MX + k * 4, MY - 6, MX + k * (8.5 + (f ^ (k > 0) ? 1.4 : 0)), MY - 4, MX + k * 7.5, MY - 3, 0) });
// 钉住图上 (ax,ay) 那一点来转
function pin(n, x, y, ax, ay, rot, sx, sy, o = {}) { const c = Math.cos(rot), s = Math.sin(rot), U = [c * sx, s * sx], V = [-s * sy, c * sy], X = x - ax * U[0] - ay * V[0], Y = y - ax * U[1] - ay * V[1]; if (o.glow) for (const [a, d] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]]) tex(n, X + a, Y + d, U, V, { mono: o.glow, top: 1 }); tex(n, X, Y, U, V, o) }

// ---------------- 手指走的路 ----------------
const GP = (x, y) => [x + 7, y - 40], topAt = n => GP(BX, LV_Y(n)), N0 = T0.land[2];
// 手指戳一下的那几刻 [什么时候, 按多久]：塔顶的空格三下，扣着的牌两下，红桃2 两下
const POKE = [[N0 + .26, .05], [N0 + .46, .05], [N0 + .66, .05], [T0.ask + .05, .02], [T0.ask + .13, .02], [T0.ask + .3, .02], [T0.ask + .38, .02]], poke = t => POKE.some(([a, d]) => Math.abs(t - a) < d);
const KF = (() => {
  const k = [[0, 98, 258]], add = (t, p, e, a) => k.push([t, p[0], p[1], e, a]);
  [7, 9, 11].forEach((r, i) => { const a = T0.pick[i], b = T0.land[i], g = GP(...HOME[r]), q = topAt(i + 1); add(a - .03, g, smooth, i ? 18 : 6); add(a + .03, [g[0], g[1] + 5], E.out); add(b - .13, [q[0] + 2, q[1] - 32], smooth, 34); add(b - .07, [q[0], q[1] - 38], E.out); add(b, q, E.in); add(b + .06, [q[0], q[1] + 3], E.out) });
  // 塔顶还空一格：指着它点三下
  const sx = BX + 14, sy = LV_Y(4) - 14; add(N0 + .17, [sx + 9, sy + 9], E.out); for (const d of [.26, .46, .66]) { add(N0 + d, [sx, sy], E.in); add(N0 + d + .09, [sx + 8, sy + 8], E.out) } add(T0.ask - .2, [sx + 9, sy + 10]);
  // 两样里挑：先戳戳扣着的，再戳戳红桃2
  const d0 = [DECK[0] + 11, DECK[1] - 14], w0 = [TWO[0] + 13, TWO[1] - 33]; add(T0.ask + .01, [d0[0] + 3, d0[1] - 9], smooth, -10); add(T0.ask + .05, d0, E.in); add(T0.ask + .09, [d0[0] + 3, d0[1] - 7], E.out); add(T0.ask + .13, d0, E.in); add(T0.ask + .17, [d0[0] + 4, d0[1] - 8], E.out);
  add(T0.ask + .26, [w0[0] + 4, w0[1] - 8], smooth, 20); add(T0.ask + .3, w0, E.in); add(T0.ask + .34, [w0[0] + 3, w0[1] - 6], E.out); add(T0.ask + .38, w0, E.in); add(T0.ask + .42, [w0[0] + 3, w0[1] - 6], E.out);
  // 把红桃2 拎起来：手抖两下，拿不定主意，又放回去
  const g2 = GP(...TWO); add(T0.two - .03, [g2[0] + 3, g2[1] - 3]); add(T0.two, [g2[0] + 1, g2[1] + 3]); add(T0.two + .1, [g2[0] + 8, g2[1] - 42], E.out); add(T0.two + .24, [g2[0] + 5, g2[1] - 35]); add(T0.two + .38, [g2[0] + 9, g2[1] - 41]); add(T0.two + .52, [g2[0] + 4, g2[1] - 33]); add(T0.back - .06, [g2[0] + 3, g2[1] - 44], E.out); add(T0.back, [g2[0], g2[1] + 2], E.in); add(T0.back + .03, [g2[0] + 9, g2[1] - 7], E.out);
  add(T0.grab - .01, [DECK[0] + 8, DECK[1] - 14], smooth, 12); add(T0.grab + .02, [DECK[0] + 4, DECK[1] - 8]);
  add(T0.grab + .13, [56, 268], E.in); add(T0.top, [122, 132], E.out, 20); add(T0.slam - .1, [122, 122]); add(T0.slam - .05, [142, 84], E.out); add(T0.slam, [BX + 15, LV_Y(4) - 36], E.in); add(T0.slam + .07, [BX + 15, LV_Y(4) - 26], E.out); add(T0.peek, [BX + 17, LV_Y(4) - 26]); add(T0.flick, [BX + 15, LV_Y(4) - 24]);
  add(T0.show - .03, [198, 104], E.out); add(T0.lit - .02, [156, 296], smooth); add(T0.lit + .26, [154, 104], smooth); add(T0.lit + .38, [204, 128], E.out); add(T0.pop + .04, [200, 196]);
  add(T0.pop + .2, [206, 316]); add(T0.tap1 - .03, [SPOT[0][0], SPOT[0][1] - 8], smooth, -5); add(T0.tap1, SPOT[0], E.in); add(T0.hit1 - .12, SPOT[0]); add(T0.hit1 + .02, [186, 304], E.out, -12); add(T0.bite + .1, [190, 298]);
  add(T0.tap2 - .03, [SPOT[1][0], SPOT[1][1] - 8], smooth, 10); add(T0.tap2, SPOT[1], E.in); add(T0.hit2 - .1, SPOT[1]); add(T0.hit2 + .02, [208, 326], E.out); return k })();
// 抡刀那一下：手指先往回一勾，再贴着巨人脚底下画一圈，刀跟着手指走；画完顺势滑到桌边，拖下一张扣着的牌进来
const RING = a => [122 + Math.cos(a) * 88, 328 - Math.sin(a) * 27], FA = t => key(t, [[T0.hit2 + .02, -.1], [T0.wind + .1, -2.1], [T0.spin - .02, -2.2], [T0.clear - .07, 3.3, u => u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2]]);
const NEWC = t => [key(t, [[T0.clear - .1, -42], [T0.clear + .1, -12, E.out], [T0.clear + .17, -12], [T0.poof - .03, DECK[0], E.back]]), DECK[1]];
// 红桃3 躺着的时候帽子在哪儿；被拉起来那一下歪多少
const LIEHAT = [LOST[0] + 7.56 * Math.cos(LIE) + 23.76 * Math.sin(LIE), LOST[1] - 12 + 7.56 * Math.sin(LIE) - 23.76 * Math.cos(LIE)], up3 = t => key(t, [[T0.help, LIE], [T0.help + .12, -.3, E.out], [T0.help + .21, .14], [T0.put - .05, 0]]);
const fing = t => {
  if (t < T0.hit2 + .02) return path(t, KF); if (t < T0.clear - .07) { const p = RING(FA(t)), u = seg(t, T0.hit2 + .02, T0.hit2 + .08); return [mix(208, p[0], u), mix(326, p[1], u)] }
  if (t < T0.clear + .15) return path(t, [[T0.clear - .07, ...RING(3.3)], [T0.clear + .15, 5, DECK[1] - 5, smooth, -6]]); if (t < T0.poof - .01) { const c = NEWC(t); return [c[0] + 17, c[1] - 5] }
  return path(t, [[T0.poof - .01, DECK[0] + 17, DECK[1] - 5], [T0.help - .04, LIEHAT[0] + 7, LIEHAT[1] - 7, smooth, 14], [T0.help, ...LIEHAT, E.in], [T0.help + .12, LOST[0] + 14, LOST[1] - 58, E.out], [T0.put - .09, BX + 9, BY - 64, smooth, 12], [T0.put, ...topAt(0), E.in], [T0.put + .04, BX + 7, BY - 36, E.out], [T0.end, 98, 258, smooth, 8]]) };
// 拎在手里的兵像个秤砣：手往这边甩，身子往那边荡。先算好存着
let SW; const swing = t => { if (!SW) { SW = []; let a = 0, w = 0; const dt = 1 / 120, e = .012; for (let i = 0; i < 360; i++) { const q = i * dt, P = fing(q - e), Q = fing(q), S = fing(q + e), ax = (P[0] + S[0] - 2 * Q[0]) / e / e, ay = (P[1] + S[1] - 2 * Q[1]) / e / e, on = T0.pick.some((b, k) => q > b + .03 && q < T0.land[k] - .05); w += ((-ax * Math.cos(a) - (2600 - ay * .3) * Math.sin(a)) / 46 - (on ? 5 : 26) * w) * dt; a = cl(a + w * dt, -1.25, 1.25); SW.push(-a) } } const f = cl(t * 120, 0, 358.9), i = f | 0; return SW[i] + (SW[i + 1] - SW[i]) * (f - i) };

// ---------------- 叠起来的一摞：第 k 个兵脚踩在哪、歪多少、扁多少 ----------------
const HITS = [...T0.land.map((a, i) => [a, i + 1, .3]), [T0.slam, 4, .52]];
const damp = u => u <= 0 ? 0 : Math.exp(-7 * u) * Math.sin(25 * u) * 1.25;
function tower(t) {
  const amp = 1.4 * seg(t, T0.land[0], T0.land[0] + .3) + 3 * seg(t, T0.land[1], T0.land[1] + .3) + 5.6 * seg(t, T0.land[2], T0.land[2] + .3) + 2 * seg(t, T0.slam, T0.slam + .3), L = []; let y = BY, px = 0, crush = E.in(seg(t, T0.crush, T0.pop - .02));
  for (let k = 0; k < 5; k++) {
    const u = k / 3.2; let x = amp * Math.pow(u, 1.5) * Math.sin(t * 8.4 - k * .62) + (k ? 0 : Math.sin(t * 70) * seg(t, T0.land[1], T0.land[2]) * .8), c = 0;
    for (const [a, n, f] of HITS) { const d = t - a; if (d > 0) { x += Math.exp(-5 * d) * Math.sin(17 * d - k * .7) * 5 * u * (n & 1 ? 1 : -1); if (k <= n) c += f * damp(d - (n - k) * .017) } }
    c = c * (1 - crush) + crush * .42; L.push({ x: BX + x, y, sy: 1 - c, sx: 1 + c * .75, rot: k ? Math.atan2(x - px, LV) * .9 : 0 }); px = x; y -= LV * (1 - c);
  }
  for (let k = 0; k < 4; k++) L[k].rot = L[k].rot * .4 + Math.atan2(L[k + 1].x - L[k].x, LV) * .6; return L;
}

// ---------------- 巨人怎么动 ----------------
const G0 = T0.pop, W0 = T0.clear + .05, wob = t => t < W0 ? 0 : .19 * seg(t, W0, W0 + .1) * Math.sin((t - W0) / .245 * TAU); // 撑不住了：左右晃两个来回
const BLINK = [.13, .25, .35, .43, .49], blink = t => t > T0.poof - .025 || BLINK.some(a => t > T0.clear + a && t < T0.clear + a + .035);
// 什么时候什么脸、头转到哪儿。抡刀那一圈头先盯着我们，最后才一下甩过去
const mug = t => { const u = t - G0; if (t < T0.tap1 + .1) return ['grin', u < .13 ? 8 : u < .165 ? 5 : u < .195 ? 3 : u < .225 ? 1 : 0]; if (t < T0.hit1 + .11) return ['grit', t < T0.hit1 - .06 ? 0 : 15]; if (t < T0.bite) return ['grin', 0]; if (t < T0.tap2 + .05) return ['ouch', t < T0.out ? 0 : 15]; if (t < T0.hit2 + .08) return ['grit', t < T0.hit2 - .06 ? 0 : 1]; if (t < T0.clear + .05) { const y = yawAt(t); return ['roar', y < 0 ? 15 : R(smooth(seg(y, 1.6, 4.6)) * 16)] } return ['dizzy', wob(t) > .07 ? 1 : wob(t) < -.07 ? 15 : 0] };
const rho = t => key(t, [[T0.tap1, 0], [T0.tap1 + .06, -.05], [T0.tap1 + .26, .27, E.back], [T0.hit1 - .07, .3], [T0.hit1, -.12, E.in], [T0.hit1 + .22, .02], [T0.tap2, 0], [T0.tap2 + .05, .05], [T0.tap2 + .24, -.27, E.back], [T0.hit2 - .07, -.3], [T0.hit2, .12, E.in], [T0.hit2 + .13, .03], [T0.wind + .1, .07], [T0.spin + .1, -.03], [T0.clear, -.04], [T0.clear + .06, 0]]) + wob(t);
const yawAt = t => key(t, [[T0.hit2 + .08, 0], [T0.wind + .1, -.85, E.out], [T0.spin, -.95], [T0.clear, TAU + .35, u => u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2], [T0.clear + .16, TAU, E.out]]);
const BITE = HT * SZ[3];
const lift = (t, a, b) => key(t, [[a, 0], [a + .24, 1, E.out], [b - .06, 1.1], [b + .02, -.4, E.in], [b + .2, 0]]); // 抬脚抬到几成：抬起来、悬半拍、跺下去
function pose(t) {
  const x = key(t, [[T0.tap1, 121], [T0.tap1 + .22, 133, E.out], [T0.hit1 - .07, 134], [T0.hit1, 112, E.in], [T0.hit1 + .2, 108], [T0.tap2, 109], [T0.tap2 + .2, 97, E.out], [T0.hit2 - .07, 96], [T0.hit2, 119, E.in], [T0.hit2 + .2, 123], [T0.clear, 123], [T0.clear + .16, 118]]);
  const lf = [key(t, [[T0.tap1 + .02, 96], [T0.tap1 + .24, 50, E.out], [T0.hit1 - .07, 48], [T0.hit1, SPOT[0][0], E.in]]), key(t, [[T0.tap1, 320], [T0.hit1, SPOT[0][1]]]), key(t, [[T0.tap1 + .04, 0], [T0.tap1 + .26, 46, E.out], [T0.hit1 - .07, 53], [T0.hit1, 0, E.in]])];
  const rf = [key(t, [[T0.tap2 + .02, 146], [T0.tap2 + .22, 192, E.out], [T0.hit2 - .07, 194], [T0.hit2, SPOT[1][0], E.in]]), 318, key(t, [[T0.tap2 + .04, 0], [T0.tap2 + .24, 44, E.out], [T0.hit2 - .07, 51], [T0.hit2, 0, E.in]])];
  const low = key(t, [[T0.hit2 + .1, 0], [T0.wind + .12, 1, E.out], [T0.clear, 1], [T0.clear + .2, .2]]), tired = E.out(seg(t, T0.clear + .1, T0.poof - .1)), L = lift(t - .05, T0.tap1, T0.hit1), Q = lift(t - .05, T0.tap2, T0.hit2), a = lift(t - .03, T0.tap1, T0.hit1) + lift(t - .03, T0.tap2, T0.hit2), roar = 1 - E.io(seg(t, G0 + .16, G0 + .36));
  const hits = [[G0 + .05, .3], [T0.hit1, .34], [T0.out + .12, .3], [T0.hit2, .3]], sq = k => { let c = 0; for (const [h, f] of hits) c += f * damp(t - h - k * .016); return 1 - c - low * .1 - tired * .1 * (1 + .3 * Math.sin(t * 22)) }, fall = t < T0.out ? 0 : BITE * (1 - E.in(seg(t, T0.out + .01, T0.out + .12)));
  return { x, y: mix(lf[1], rf[1], .5) - 1, hip: 27 - low * 9 + Math.max(0, a) * 3 - 7 * damp(t - T0.hit1) - 7 * damp(t - T0.hit2) - 9 * damp(t - T0.out - .12), drop: fall, rs: t < T0.out ? [3, 7, 9, 11, 12] : [7, 9, 11, 12], feet: [lf, rf], roll: k => rho(t - k * .02) * (.4 + k * .2) + Math.sin(t * 3 - k * .5) * .012 * k + tired * .03 * k, yaw: k => yawAt(t - (3 - k) * .022), sq,
    hand: [[22 + L * 9 - Q * 11 + low * 6 + roar * 10, 26 - L * 38 - Q * 22 + low * 28 - roar * 36], [22 - L * 9 + Q * 8 + low * 10 + roar * 8, 24 - L * 20 - Q * 38 + low * 36 - roar * 32]], wp: t > T0.clear ? [-1.57 - tired * 1.1, 1.57 + tired * 1.1] : [-.25 - L * .5 + Q * .4 - roar * .3, .35 - L * .5 + Q * .1 + roar * .1], reach: seg(t, T0.wind, T0.wind + .1) * (1 - seg(t, T0.clear + .02, T0.clear + .14)), hat: 9 * Math.max(0, damp(t - T0.hit1 - .05) + damp(t - T0.hit2 - .05) + damp(t - T0.out - .16)), face: mug(t), tilt: wob(t) * .5 + .05 * Math.sin((t - G0) * 9) * (t < T0.tap1 ? 1 : 0), nod: .5 * damp(t - T0.hit1) + .5 * damp(t - T0.hit2) + .4 * damp(t - T0.out - .12) };
}

// ---------------- 怪：自己挤着走 ----------------
// 从 -1.65 秒算起，收尾那一段放的就是下一遍开头之前的样子，所以接得上
// 头一拨 N1 只直扑塔脚；后面一只接一只，从上头、两边一直冒，把场子填满，留给巨人扫
const N1 = 104, N2 = 84, N = N1 + N2, S0 = -1.65, DT = 1 / 30, NF = Math.ceil((T0.clear + .5 - S0) / DT) + 2;
// 盯着老K 的八只：平时在右下角转悠，红桃2 一刀就往后蹦；红桃2 一被拎走，全扑上来。[平时站哪, 扑到老K 身边哪儿]
const PACK = [[[225, 350], [24, -22]], [[231, 372], [31, -6]], [[222, 388], [27, 10]], [[233, 402], [42, 3]], [[222, 416], [24, 21]], [[209, 344], [12, -36]], [[234, 336], [46, -14]], [[206, 420], [40, 18]]], PACK2 = [[-27, -14], [-31, 4], [-21, -32], [-26, 18]];
const M = Array.from({ length: N }, (_, i) => {
  const h = H(i * 7 + 3), k = h < .42 ? 'worm' : h < .72 ? 'fire' : h < .86 ? 'ink' : 'moth', ph = H(i * 3 + 1), sp = 82 + H(i * 13) * 26;
  if (i < N1 && i % 13 === 6) { const [to, rush] = PACK[i / 13 | 0]; return { i, k: k === 'moth' ? 'worm' : k, ph, sp, b: S0, x: 262 + H(i * 5) * 50, y: to[1] + (H(i * 11) - .5) * 20, g: 4, sx: 1, to, rush } }
  if (i < N1) { const side = i % 4 === 1 ? (i % 8 === 1 ? -1 : 1) : 0, x = side ? 120 + side * (136 + H(i * 11) * 120) : 10 + H(i * 11) * 220, g = i % 6 === 5 ? 2 : x < 120 ? 0 : 1; return { i, k, ph, sp, b: S0, x, y: side ? 176 + H(i * 5) * 150 : -14 - H(i * 5) * 215, g, sx: side, rush: g === 2 && x < 120 ? PACK2[(i / 6 | 0) % 4] : 0 } }
  const j = i - N1, u = j / N2; if (j % 8 === 5) return { i, k: k === 'ink' ? 'fire' : k, ph, sp: sp * 1.3, b: T0.grab - 1 + u * 1.9, x: -18, y: 344 + H(i * 5) * 50, g: 3, sx: -1, to: [50 + H(i * 11) * 50, 342 + H(i * 5) * 46] }; // 几只绕到左下角，盯着老K
  if (j % 8 === 1) return { i, k, ph, sp: sp * 1.2, b: T0.back + .3 + u * 2.8, x: 258, y: 348 + H(i * 5) * 66, g: 3, sx: 1, to: [208 + H(i * 11) * 26, 346 + H(i * 5) * 72] }; // 右下角一直有怪补进来
  const side = j % 3 === 1 ? (H(i * 19) < .55 ? -1 : 1) : 0, x = side ? 120 + side * 138 : 14 + H(i * 11) * 212, d = side || (x < 120 ? -1 : 1), a = H(i * 23) * 1.9 - 1.5, r = 74 + H(i * 29) * 40; return { i, k, ph, sp: sp * 1.25, b: 1.1 + u * (T0.hit2 - 1.3) + H(i * 17) * .2, x, y: side ? 120 + H(i * 5) * 160 : -14, g: 3, sx: side, to: [120 + d * Math.cos(a) * r, 292 + Math.sin(a) * r * .8] }
});
const CRAB = t => path(t, [[.7, 66, -40], [2.5, 78, 286], [T0.slam + .02, 82, 292], [T0.slam + .2, 72, 290, E.out], [T0.pop + .06, 78, 292], [T0.pop + .3, 62, 312, E.out], [T0.hit1, 68, 317]]);
// 谁在砍：[牌, 从几秒, 到几秒, 多久一刀, 头一刀]
const CUTS = [[HOME[9], .2, T0.pick[1] - .05, .4, .42], [HOME[11], .3, T0.pick[2] - .05, .42, .7], [TWO, .3, T0.ask, .45, .55], [TWO, T0.back + .02, 9, .45, T0.back + .1]];
const swings = (() => { const l = []; CUTS.forEach(([p, a, b, d, f], w) => { for (let q = f; q < Math.min(b, T0.spin); q += d) l.push([q, p, w]) }); return l })();
const PUSH = [...T0.land.map((a, i) => [a, BX, 304, 62, 150 + i * 30]), [T0.back, KING[0] + 12, KING[1] - 8, 80, 330], [T0.slam, BX, 304, 95, 270], [T0.pop + .06, 120, 314, 120, 330], [T0.hit1, ...SPOT[0], 126, 200], [T0.hit2, ...SPOT[1], 86, 160]];
const SPC = [122, 292], alpha = b => { let a = Math.atan2(-b[1] / GY, b[0]); if (a < -.95) a += TAU; return a };
const sim = slow(function* () {
  let now = S0; const X = new Float32Array(N * NF), Y = new Float32Array(N * NF), dead = new Float32Array(N).fill(99), how = new Array(N), S = M.map(m => ({ x: m.x, y: m.y, vx: 0, vy: 0 })), fx = new Float32Array(N), fy = new Float32Array(N), near2 = [], kill = (i, t, o) => { if (dead[i] > 98) { dead[i] = t; how[i] = o } };
  const near = (px, py, r, n) => { const l = []; for (let i = 0; i < N; i++) if (dead[i] > 98 && S[i].in && !(M[i].g === 4 && now < T0.back)) { const d = Math.hypot(S[i].x - px, (S[i].y - py) / GY); if (d < r) l.push([d, i]) } return l.sort((a, b) => a[0] - b[0]).slice(0, n) };
  for (let f = 0; f < NF; f++) {
    yield; const t = now = S0 + f * DT, hit = a => a >= t && a < t + DT, up = i => dead[i] > 98 && t >= M[i].b;
    for (const [q, p] of swings) if (hit(q)) { for (const [, i] of near(p[0] + 4, p[1] - 4, 33, 2)) kill(i, q, { die: H(i) < .5 ? 'cut' : 'fly', dir: Math.atan2(S[i].y - p[1], S[i].x - p[0]), v: 150 }); if (p === TWO) for (let i = 0; i < N; i++) if (M[i].g === 4 && S[i].in) { const dx = S[i].x - p[0], dy = (S[i].y - p[1]) / GY, d = Math.hypot(dx, dy) || 1; if (d < 56) { S[i].vx += dx / d * 120; S[i].vy += dy / d * 70 } } } // 盯着老K 的那几只：红桃2 一刀，就往后蹦一下
    T0.land.forEach((a, k) => { if (hit(a)) near(BX, 304, 40, 3 + k).forEach(([, i]) => kill(i, a, { die: 'fly', dir: Math.atan2(S[i].y - 304, S[i].x - BX), v: 190 })) });
    if (hit(T0.slam)) near(BX, 304, 48, 9).forEach(([, i]) => kill(i, T0.slam, { die: 'fly', dir: Math.atan2(S[i].y - 304, S[i].x - BX), v: 260 }));
    if (hit(T0.pop + .06)) near(120, 316, 46, 9).forEach(([, i], j) => kill(i, T0.pop + .06, { die: j < 4 ? 'flat' : 'fly', dir: Math.atan2(S[i].y - 316, S[i].x - 120), v: 240 }));
    [T0.hit1, T0.hit2].forEach((a, k) => { if (hit(a)) near(...SPOT[k], RAD[k], 99).forEach(([d, i]) => kill(i, a + Math.max(0, d - 36) * .0012, d < RAD[k] * .56 ? { die: 'flat', dur: 1.5 } : { die: 'fly', dir: Math.atan2(S[i].y - SPOT[k][1], S[i].x - SPOT[k][0]), v: 230, dur: .9 })) });
    if (hit(T0.spin)) for (let i = 0; i < N; i++) if (up(i)) { const b = [S[i].x - SPC[0], S[i].y - SPC[1]], a = alpha(b), r = Math.hypot(b[0], b[1] / GY); let q = T0.spin; while (q < T0.clear && yawAt(q) < a) q += .004; if (r > 128) q = Math.max(q, T0.spin + .16) + (r - 128) * .0011; kill(i, q, { die: 'fly', dir: Math.atan2(-Math.cos(a) * GY - Math.sin(a) * .7, -Math.sin(a) + Math.cos(a) * .7), v: 280, dur: 1 }) }
    for (const [a, px, py, r, v] of PUSH) if (hit(a)) for (const s of S) if (s.in) { const dx = s.x - px, dy = (s.y - py) / GY, d = Math.hypot(dx, dy) || 1; if (d < r) { const q = v * (1 - d / r); s.vx += dx / d * q; s.vy += dy / d * q * GY } }
    const rush = t > T0.two + .04 && t < T0.back, wall = [[BX, 305, 19]]; if (t > -.3 && t < T0.slam) wall.push([BX, LV_Y(T0.land.filter(a => t >= a).length + 1) - 10, 40]); if (t > T0.out || t < T0.help - T0.end) wall.push([LOST[0], LOST[1] - 2, 25]); if (t < T0.pop) { for (const [r, k] of [[7, 0], [9, 1], [11, 2]]) if (t < T0.pick[k]) wall.push([...HOME[r], 17]); if (t > .8) { const c = CRAB(t); wall.push([c[0], c[1] - 3, 25]) } } else { const p = CRAB(t); if (t < T0.hit1) wall.push([p[0], p[1] - 3, 13]); wall.push([98, 318, 13], [144, 316, 13]) }
    wall.push([KING[0], KING[1] - 4, rush ? 17 : 27]); if (t < T0.grab) wall.push([DECK[0], DECK[1] - 12, 22]); if (t < T0.two || t > T0.back) wall.push([...TWO, 17]);
    const calm = t > T0.peek && t < T0.show ? .12 : t > T0.pop && t < T0.pop + .3 ? .1 : 1;
    for (let i = 0; i < N; i++) S[i].in = up(i);
    for (let i = 0; i < N; i++) if (S[i].in) {
      const a = S[i], m = M[i]; let gx, gy, v = m.sp; if (rush && m.rush) { gx = KING[0] + m.rush[0]; gy = KING[1] + m.rush[1]; v = 330 } else if (m.g === 4) { [gx, gy] = m.to; if (t > T0.back) v = 170 } else if (t < 0) { gx = m.sx ? 120 : m.x; gy = m.sx ? m.y : 400 } else if (m.g === 3) [gx, gy] = m.to; else if (m.g === 2) { gx = m.x < 120 ? 96 : 186; gy = m.x < 120 ? 372 : 366 } else if (t > T0.pop) { gx = SPOT[t > T0.hit1 ? 1 : m.g][0] + (m.g ? 6 : -4); gy = 318; v = t > T0.hit1 && !m.g ? 24 : 84 } else { gx = BX + (m.g ? 24 : -24) * seg(t, .8, 2); gy = 296; if (m.g === 0 && i % 5 === 2 && t < T0.pick[0] + .3) [gx, gy] = HOME[7]; if (m.g === 1 && i % 5 === 2 && t < T0.pick[1] + .2) [gx, gy] = HOME[9] }
      const dx = gx - a.x, dy = gy - a.y, d = Math.hypot(dx, dy) || 1; v *= calm * Math.min(1, d / 12) * mix(1, .62, seg(t, .6, 2)); let ux = dx / d * v, uy = dy / d * v;
      for (const [wx, wy, r] of wall) { const ex = a.x - wx, ey = (a.y - wy) * 1.15, e = Math.hypot(ex, ey) || .1; if (e < r) { const q = (r - e) * 12; ux += ex / e * q; uy += ey / e * q } }
      fx[i] = ux; fy[i] = uy }
    // 互相挤开：谁跟谁挨得近，隔三步才重新找一遍
    if (f % 3 === 0) { near2.length = 0; for (let i = 0; i < N; i++) if (S[i].in) { const x = S[i].x, y = S[i].y; for (let j = i + 1; j < N; j++) { const b = S[j]; if (b.in && b.x - x < 24 && x - b.x < 24 && b.y - y < 21 && y - b.y < 21) near2.push(i, j) } } }
    for (let k = 0; k < near2.length; k += 2) { const i = near2[k], j = near2[k + 1], a = S[i], b = S[j]; if (!a.in || !b.in) continue; const ex = a.x - b.x, ey = (a.y - b.y) * 1.22, e2 = ex * ex + ey * ey; if (e2 >= 196) continue; const e = Math.sqrt(e2) || .1, q = (14 - e) * 8 / e; fx[i] += ex * q; fy[i] += ey * q; fx[j] -= ex * q; fy[j] -= ey * q }
    for (let i = 0; i < N; i++) { const a = S[i]; if (a.in && dead[i] > 98) { a.x += (fx[i] + a.vx) * DT; a.y += (fy[i] + a.vy) * DT; a.vx *= .8; a.vy *= .8 } X[f * N + i] = a.x; Y[f * N + i] = a.y }
  }
  return { dead, how, at(i, t) { const f = cl((t - S0) / DT, 0, NF - 1.01), k = f | 0, u = f - k, a = k * N + i; return [X[a] + (X[a + N] - X[a]) * u, Y[a] + (Y[a + N] - Y[a]) * u] } };
});

// ---------------- 小零碎 ----------------
// 震一下，地上的都蹦起来：[什么时候, 哪儿, 蹦多高, 传多远]
const BUMP = [[T0.land[0], BX, 304, 5, 110], [T0.land[1], BX, 304, 6, 120], [T0.land[2], BX, 304, 7, 130], [T0.slam, BX, 304, 13, 230], [T0.pop + .06, 120, 316, 15, 260], [T0.hit1, ...SPOT[0], 20, 330], [T0.hit2, ...SPOT[1], 16, 220]];
function hop(t, x, y) { let h = 0, a = 0; for (const [b, px, py, k, r] of BUMP) { const d = Math.hypot(x - px, (y - py) / GY), u = t - b - d / 800; if (u > 0 && u < .36 && d < r) { const q = k * (1 - d / r) * Math.sin(u / .36 * Math.PI); if (q > h) { h = q; a = (x > px ? 1 : -1) * q / k * .55 } } } return [h, a] }
// 牌子，一行两行都行：尾巴尖指着 (x,y)，dx＝牌子往旁边挪多少
function say(ln, x, y, o = {}) {
  if (o.u != null && o.u < .05) return; const k = o.u == null ? 1 : pop(o.u, .25), w = Math.max(...ln.map(s => D.tw(s))) + 10, h = 4 + ln.length * 13, up = o.up || 1, X = cl(R(x - w / 2 + (o.dx || 0)), 9, VW - w - 9), Y = R(y - (up > 0 ? h + 6 : -6) - (k - 1) * 8), ed = C[o.edge || 'fa3'];
  D.rect(X + 1, Y - 1, w - 2, h + 2, C.ink, 1); D.rect(X - 1, Y + 1, w + 2, h - 2, C.ink, 1); D.rect(X, Y, w, h, C.ink, 1); D.rect(X + 1, Y, w - 2, 1, ed, 1); D.rect(X + 1, Y + h - 1, w - 2, 1, ed, 1); D.rect(X, Y + 1, 1, h - 2, ed, 1); D.rect(X + w - 1, Y + 1, 1, h - 2, ed, 1); D.rect(X + 1, Y + 1, w - 2, h - 2, C.nv1, 1);
  for (let i = 0; i < 4; i++) { const yy = up > 0 ? Y + h - 1 + i : Y - i, xx = cl(R(x), X + 6, X + w - 7); D.rect(xx - 4 + i, yy, 9 - i * 2, 1, ed, 1); if (i < 3) D.rect(xx - 3 + i, yy, 7 - i * 2, 1, C.nv1, 1) } ln.forEach((s, i) => D.text(s, X + w / 2, Y + 3 + i * 13, C[o.c || 'wht'], 0, 1, .5));
}
// 横着抡一圈的刀光，贴着地的椭圆。a0→a1，刀头在 a1；far＝只画远的那一半
function arc(x, y, rx, a0, a1, w, cols, far) { const n = Math.ceil(rx * Math.max(0, a1 - a0) * 1.4), c = cols.map(k => C[k]); for (let i = 0; i <= n; i++) { const q = i / n, a = mix(a0, a1, q); if ((Math.sin(a) > 0) !== !!far) continue; const k = (.25 + .75 * q) * w * Math.min(1, q * 4), ca = Math.cos(a), sa = Math.sin(a) * GY; for (let j = 0; j < k; j += .8) { const v = j / k, X = R(x + ca * (rx - j)), Y = R(y - sa * (rx - j)); if (v > .3 && (X * 3 + Y * 5 & 7) / 8 > q * 1.7 - v * .5) continue; D.px(X, Y, c[v < .1 || q > .97 ? 0 : v < .36 ? 1 : v < .68 ? 2 : 3], 1) } } }
const dust = (x, y, u, r, n = 8, c = C.p0) => { if (u < 0 || u > .5) return; for (let i = 0; i < n; i++) { const a = i / n * TAU + n, q = E.out(u / .5); D.puff(x + Math.cos(a) * r * q, y + Math.sin(a) * r * GY * q - q * 5, (7 + (i % 3) * 2) * (1 - u), c, .42 * (1 - u / .5), 0) } };
const crackle = (x, y, u, d, seed, k = 1) => { if (u < 0 || u > d) return; for (let i = 0; i < 9; i++) { let a = i / 9 * TAU + H(seed + i) * .5, px = x + Math.cos(a) * 14 * k, py = y + Math.sin(a) * 9 * k; const n = u > d - .25 && i & 1 ? 0 : 3 + (H(seed + i * 3) * 3 | 0); for (let j = 0; j < n; j++) { a += (H(seed + i * 9 + j) - .5) * 1.1; const qx = px + Math.cos(a) * 9 * k, qy = py + Math.sin(a) * 6 * k; D.line(px, py, qx, qy, j ? 1 : 2, C.tb0); px = qx; py = qy } } };
// 掉下来的红桃3：人变灰，红心和点数还是红的；牌角被啃掉两口，一直带着，等手指来拉
const ASH = { p2: 'm1', wht: 'm2', p1: 'gry', p0: 'dgry', w0: 'nv2', s1: 'gry', s2: 'm1', s0: 'dgry', w1: 'nv3' }, PALE = D.swap(ASH), GRAY = D.swap({ ...ASH, he: 'dgry', hl: 'gry', c0: 'nv3' });
function ashen() { const n = 'stkash'; if (D.has(n)) return n; const m = D.mas(man(h1(3), 'none')), w = m.w * 4, d = m.d.slice(); for (let k = 0; k < d.length; k++) { if (!d[k]) continue; const x = (k % w) / 4, y = (k / w | 0) / 4, cd = y > MY - 30 && y < MY - 3.6 && Math.abs(x - MX) < 10; d[k] = (cd ? PALE : GRAY)[d[k]]; if (cd) for (const [bx, by, r] of [[MX + 11.5, MY - 25, 5.6], [MX - 11, MY - 8, 4.8]]) { const q = Math.hypot(x - bx, y - by) + Math.sin(Math.atan2(y - by, x - bx) * 7) * .5; if (q < r) d[k] = 0; else if (q < r + 1.2) d[k] = C.ink } } D.MAS[n] = { w: m.w, h: m.h, s: 4, d }; return n }
const sweat = (x, y, t, n, w) => { for (let i = 0; i < n; i++) { const q = (t * 1.7 + i / n) % 1, s = i & 1 ? 1 : -1; D.rect(x + s * (w + q * 9), y - 12 * Math.sin(q * 2.6) + q * 12, 2, q < .5 ? 3 : 2, q < .5 ? C.cy3 : C.cy2, 1) } };

// ---------------- 一帧 ----------------
const knock = (t, a) => t > a ? Math.exp(-(t - a) * 20) * Math.abs(Math.sin((t - a) * 52)) : 0; // 被手指戳了一下，弹一弹
function draw(rt) {
  const t = clk(rt), late = t > T0.poof, tt = late ? t - T0.end : t, big = t >= T0.pop && t < T0.poof, TW = t < T0.pop ? tower(t) : null, S = sim(), P = t > T0.pop - .1 ? pose(t) : null, two = [seg(t, T0.two, T0.two + .07) * (1 - seg(t, T0.back - .03, T0.back)), t > T0.two + .03 && t < T0.back + .06], asking = t > T0.ask && t < T0.two, onTwo = t > T0.ask + .21, need = t > N0 + .05 && t < T0.ask; let GI = null;
  // 灯：差一张的时候照着塔顶那个空格；挑的时候只照着两个能拿的；老K 喊人的时候照着老K；翻牌的时候只照着那张牌
  felt('plum'); const dim = key(t, [[N0 + .05, 1], [N0 + .25, .62], [T0.ask - .04, .62], [T0.ask + .03, .3], [T0.two, .3], [T0.two + .1, .46], [T0.back, .46], [T0.grab + .1, 1], [T0.slam + .1, 1], [T0.peek, .42], [T0.flick, .36], [T0.show, .36], [T0.show + .01, 1.15]]);
  D.lit(R(44 * dim)); D.glow(120, 262, 285, 240 * dim, 1.25); if (need) D.glow(BX, LV_Y(4) + 6, 96, 255, 1.3); if (t > T0.ask && t < T0.grab + .2) { D.glow(BX, 222, 84, 190, 1.7); if (!two[1]) D.glow(DECK[0], DECK[1] - 14, 58, 255); D.glow(TWO[0], TWO[1] - 22, 58, 255); D.glow(KING[0], KING[1] - 18, two[1] ? 92 : 44, two[1] ? 255 : 170) } if (TW && t > T0.grab) D.glow(TW[4].x, TW[4].y - 22, 90, 255);
  shake(t, [...T0.land.map((a, i) => [a, 2 + i]), [T0.back, 4], [T0.slam, 7], [T0.show, 4], [T0.word, 4], [T0.pop + .06, 8], [T0.hit1, 12], [T0.out + .12, 5], [T0.hit2, 8], [T0.spin + .05, 7]]);
  crackle(...SPOT[0], t - T0.hit1, 1.5, 3, 1.1); crackle(...SPOT[1], t - T0.hit2, 1.1, 8, .7);
  // 怪
  const scare = t > T0.show;
  for (let i = 0; i < N; i++) {
    const m = M[i], dd = S.dead[i], nx = t - T0.end, mid = m.g === 2 || m.g === 4 ? KING[0] : BX; if (i < N1 && nx >= S0) { const [x, y] = S.at(i, nx); if (x > -20 && x < 260 && y > -10) at(y, () => mob(m.k, x, y, { t: nx, ph: m.ph, mad: 1, flip: x > mid })) }
    if (t > dd + 1.6 || t < m.b) continue; const [x, y] = S.at(i, Math.min(t, dd)); if (x < -24 || x > 264 || y < -12) continue; const q = { t, ph: m.ph, seed: i + 1, flip: x > mid, mad: !scare };
    if (t >= dd) { at(S.how[i].die === 'flat' ? y - 40 : y, () => mob(m.k, x, y, { ...q, u: t - dd, ...S.how[i] })); continue }
    const [h, a] = hop(t, x, y), sh = scare && t < T0.pop + 2.4 ? Math.sin(t * 60 + i * 2) * .8 : 0, lunge = m.rush && two[1] ? Math.abs(Math.sin((t - T0.two) * 15 + i)) * 6 : 0; at(y, () => mob(m.k, x + sh, y, { ...q, up: h + lunge, rot: a }));
  }
  // 大剪刀蟹：跑来剪塔脚，头一个被踩扁
  if (t > .7 && t < T0.hit1 + 1.6) { const [x, y] = CRAB(Math.min(t, T0.hit1)), u = t - T0.hit1, [h, a] = hop(t, x, y); at(u > 0 ? y - 40 : y, () => mob('crab', x, y, { t: t * 1.5, up: h, rot: a, seed: 5, ...(u > 0 ? { u, die: 'flat', dur: 1.6 } : {}) })) }
  // 啃塔脚的三只虫子
  if (t > 1.1 && t < T0.slam + .8) for (let i = 0; i < 3; i++) { const a = [2.75, .35, 1.75][i], k = 1 - E.out(seg(t, 1.1 + i * .3, 1.7 + i * .3)), x = BX + Math.cos(a) * (16 + k * 70), y = BY + 4 + Math.sin(a) * (8 + k * 40), u = t - T0.slam; if (k < 1) at(y + 1, () => mob('worm', x, y, { t: t * 1.7, ph: i * .3, mad: 1, flip: Math.cos(a) > 0, seed: 300 + i, ...(u > 0 ? { u, die: 'fly', dir: a > 1.6 && a < 2 ? 2.2 : a, v: 260 } : {}) })); const q = (t * 2.4 + i / 3) % 1; if (k < .05 && u < 0 && q < .5) at(y + 2, () => bits(BX + Math.cos(a) * 9, BY - 5, q / 2.4, 4, i + R(t * 2.4) * 7, [C.p2, C.p1, C.hl], 40, .22)) }

  // ---- 我们的人 ----
  const cutting = p => { for (const [q, w, id] of swings) if (w === p && t > q - .1 && t < q + .16) return [t - q, id]; return null };
  const fighter = (c, p, o = {}) => { const [x, y] = p, cu = big || !late ? cutting(p) : null, [h, a] = hop(t, x, y); at(y, () => { guy(c, x, y, { t: tt, sc: 1.08, pose: cu ? cu[0] < 0 ? 'hit' : 'cut' : 'hit', rot: (cu ? cu[0] < 0 ? -.16 : .2 * (1 - cu[0] / .16) : 0) + a * .4, up: h * .7, sx: cu && cu[0] < 0 ? 1.06 : 1, sy: cu && cu[0] < 0 ? .94 : 1, ...o }); if (cu && !o.noCut) chop(x + 3, y - 14, 25, -2.1 + (R(cu[0]) & 1), 3, cu[0], .16, ['wht', 'cy3', 'cy2'], 7) }) };
  if (t < T0.pick[0]) at(HOME[7][1], () => guy(h1(7), ...HOME[7], { t: tt, sc: 1.08, pose: 'hit' })); if (t < T0.pick[1]) fighter(h1(9), HOME[9]); if (t < T0.pick[2]) fighter(h1(11), HOME[11]);
  // 老K：身边就剩红桃2 一个。他一被拎走，怪就扑上来，老K 吓得缩成一团；放回来了才喘口气
  { const f = two[1] ? 1 : 0, u = t - T0.two - .03, v = t - T0.back - .06, joy = t > T0.show && t < T0.crush || t > T0.clear + .2 && t < T0.end - Math.PI / 9, [h, a] = hop(t, ...KING); at(KING[1], () => { guy({ r: 13, s: 2 }, KING[0] - f * 5 + (f ? Math.sin(t * 110) * 1.3 : 0), KING[1], { t: tt, sc: 1.16, pose: f || joy ? 'cheer' : 'stand', sy: f ? .78 + .1 * Math.exp(-u * 16) : v > 0 && v < .5 ? 1 - .22 * damp(v) : 1, sx: f ? 1.13 : 1, up: h * .6 + (joy ? Math.abs(Math.sin(tt * 9)) * 5 : 0), rot: f ? -.1 : a * .3 }); if (f) sweat(KING[0] - 5, KING[1] - 38, t * 2.4, 4, 10) }) }
  // 红桃2：护着老K；被拎起来一下，又放回去
  if (two[0] > 0) { const f = fing(t), n = kicker(h1(2), (t * 24 | 0) % 6); at(TWO[1], () => { shade(TWO[0], TWO[1], 9, .5) }); at(422, () => pin(n, f[0], f[1], ...PIN, Math.sin(t * 26) * .09, 1.08, 1.08 + two[0] * .05, { glow: C.fa3 })) }
  else fighter(h1(2), TWO, { glow: asking ? onTwo ? C.fa4 : C.fa3 : 0, noCut: t > T0.ask && t < T0.two, ...(asking && onTwo ? { up: 6 * (knock(t, T0.ask + .3) + knock(t, T0.ask + .38)) } : {}), ...(t > T0.back && t < T0.back + .1 ? { sy: 1 - .4 * damp(t - T0.back), sx: 1 + .32 * damp(t - T0.back) } : {}) });
  // 翻开那一下的红光，垫在人后头，别挡着点数
  { const u = t - T0.show; if (TW && u > 0 && u < .7) at(BY - .5, () => { const b = TW[4]; D.puff(b.x, b.y - 22, 62 * E.out(seg(u, 0, .2)), C.fa2, .5 * (1 - seg(u, .3, .7)), 1); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * 1.6, r = 34 + 40 * E.out(seg(u, 0, .16)); D.line(b.x + Math.cos(a) * 34, b.y - 22 + Math.sin(a) * 36, b.x + Math.cos(a) * r, b.y - 22 + Math.sin(a) * r, i & 1 ? 1 : 2, i & 1 ? C.fa4 : C.wht, 1) } }) }
  // 一摞人
  if (TW) at(BY, () => {
    const n = T0.land.filter(a => t >= a).length, white = t > T0.pop - .05, lit = k => t > T0.lit + k * .065;
    shade(BX, BY, 15 + n, .9); for (let k = 0; k <= n; k++) { const b = TW[k], c = BASE[k], u = t - T0.lit - k * .065, on = lit(k), s = 1.06 * (on ? pop(u, .32) || 1 : 1), hurt = k === 0 && t > T0.land[1] && t < T0.slam && !(t > T0.ask && t < T0.grab) && (t * 1.9 % 1) < .09; pin(k === 0 && n > 1 && t < T0.lit ? shaky(c, (t * 26 | 0) & 1) : man(c, n || k ? 'cheer' : 'stand'), b.x, b.y, MX, MY, b.rot, b.sx * s, b.sy * s, { mono: white || on && u < .07 || hurt ? C.wht : 0, glow: on ? u < .1 ? C.wht : C.fa3 : 0 }) }
    if (n > 1 && t < T0.lit) sweat(BX, BY - 38, t * (n - 1) * .8, n * 2 - 2, 9);
  });
  // 那张扣着的牌：躺着 → 顶在手指头上转 → 拍到塔顶 → 捏着角眯两下 → 翻开
  const deck = (x, y, o) => card(QH, x, y, { back: 1, ...o });
  if (t < T0.grab) at(DECK[1] - 20, () => { const q = asking || t > T0.back + .02; deck(...DECK, { lean: 1.15, sc: .92, z: asking ? 2 + 9 * (knock(t, T0.ask + .05) + knock(t, T0.ask + .13)) : 0, glow: q ? asking && !onTwo ? C.fa4 : C.fa3 : 0 }) });
  // 巨人：横扫的时候刀光一半在身后、一半在身前
  if (big) at(Math.min(P.feet[0][1], P.feet[1][1]) - 2, () => {
    const u = t - T0.pop, sc = u < .06 ? mix(.45, 1.16, E.out(u / .06)) : 1 + Math.exp(-9 * (u - .06)) * Math.cos(26 * (u - .06)) * .16, a1 = yawAt(Math.min(t, T0.clear)), a0 = Math.max(-.95, a1 - 4.4 * (1 - seg(t, T0.clear, T0.clear + .16))), sweep = far => { if (t > T0.spin && t < T0.clear + .16) { arc(SPC[0], SPC[1] - 10, 126, a0, a1, 42, ['wht', 'fa4', 'fa3', 'fa2'], far); arc(SPC[0], SPC[1] - 40, 84, a0 + Math.PI, a1 + Math.PI, 13, ['wht', 'fa4', 'fa2', 'fa1'], far) } };
    boom(120, 236, u, 80, 4, ['wht', 'fa4', 'fa3', 'fa2', 'fa1']); for (const f of P.feet) shade(f[0], f[1], 19 * (1 - f[2] / 90), .9); shade(P.x, 318, 34, .6);
    GI = giant({ ...P, t, sc, mono: u < .07 || blink(t) ? C.wht : 0, glow: u < .5 ? C.fa4 : 0, white: r => r === 3 && t > T0.bite && t < T0.bite + .045 ? C.wht : 0, bad: r => r === 3 && t > T0.bite + .045, mid: sweep });
  });
  // 脚底那张红桃3：被虫子一口啃裂，变灰掉出去，一直躺着，等手指来拉
  { const q = seg(t, T0.bite - .14, T0.bite), b = P ? [P.x - 27, 292] : [0, 0]; if (t > T0.bite - .14 && t < T0.out) { const x = mix(34, b[0], q), y = mix(354, b[1], q) - Math.sin(q * 3.14) * 34; at(420, () => mob('worm', x, y, { t: t * 2, mad: 1, sc: 1.5, rot: -.5 + q * .3, noshadow: 1 })) } else if (t >= T0.out && t < T0.out + .7) at(420, () => mob('worm', b[0], b[1], { t, u: t - T0.out, die: 'fly', dir: 2.5, v: 150, dur: .7, sc: 1.5, seed: 21, noshadow: 1 })) }
  if (t >= T0.out && t < T0.help) { const u = t - T0.out, q = seg(u, 0, .4), x = mix(P ? P.x - 8 : 0, LOST[0], late ? 1 : q), y = mix(290, LOST[1], q), z = Math.sin(q * Math.PI) * 42 + (u > .4 ? Math.sin(seg(u, .4, .58) * Math.PI) * 8 : 0), [h] = hop(t, ...LOST), a = mix(0, LIE - TAU, q); at(q < 1 ? 421 : LOST[1], () => { shade(x, y, 15, .7); if (u < .12) slab(3, x, y - z, { roll: a, sx: .8, sy: .8, bad: 1, map: PALE }); else pin(ashen(), q < 1 ? x : LOST[0], y - z - 12 - h, MX, 40, q < 1 ? a : LIE, 1.08, 1.08) }) }
  // 手指拉他一把：站直了、颜色也回来了，拎回塔脚下站好
  if (t >= T0.help) { const u = t - T0.help, f = fing(t), v = t - T0.put; if (v < 0) { shade(mix(LOST[0], BX, seg(t, T0.help + .1, T0.put)), mix(LOST[1], BY, seg(u, 0, .3)), 10, .55); at(421, () => pin(u < .05 ? ashen() : kicker(h1(3), (t * 24 | 0) % 6), f[0], f[1], ...PIN, up3(t), 1.08, 1.08, { mono: u > .02 && u < .07 ? C.wht : 0, glow: u < .2 ? C.fa4 : 0 })) } else at(BY, () => guy(h1(3), BX, BY, { t: tt, sc: 1.06, pose: 'stand', sy: 1 - .3 * damp(v) * (1 - seg(v, .1, .17)), sx: 1 + .24 * damp(v) * (1 - seg(v, .1, .17)) })) }
  // 下一张扣着的牌：手指从桌边拖进来
  if (t > T0.clear - .1) at(DECK[1] - 20, () => { const c = NEWC(t); deck(c[0], c[1], { lean: 1.15, sc: .92, glow: t < T0.poof ? C.fa3 : 0 }) });
  // 散开：一个个翻着跟头回原位；红桃Q 翻回扣着的样子飞下桌歇着
  if (late) {
    [[9, 0, 1], [11, 1, -1], [7, 2, -1]].forEach(([r, k, dir]) => { const a = T0.poof + k * .03, d = .4 + k * .035, q = seg(t, a, a + d), c = h1(r), o = HOME[r], y0 = 284 - k * 30, x = mix(123, o[0], q), y = mix(318, o[1], q), z = mix(318 - y0, 0, q) + Math.sin(q * Math.PI) * (60 + k * 14), u = t - a - d; if (q < 1) at(400, () => { shade(x, y, 10, .6); pin(kicker(c, (t * 24 | 0) % 6), x, y - z - 20, MX, 38, dir * E.lin(q) * TAU * (r === 11 ? 2 : 1), 1.08, 1.08) }); else at(o[1], () => { const s = 1 - .34 * damp(u) * (1 - seg(u, .08, .16)); guy(c, ...o, { t: tt, sc: 1.08, pose: 'hit', sy: s, sx: 2 - s }); dust(o[0], o[1], u, 20, 6) }) });
    const q = seg(t, T0.poof + .02, T0.poof + .5); if (q < 1) at(423, () => card(QH, mix(123, 284, q), mix(190, 262, q * q) - Math.sin(q * Math.PI) * 30, { mid: 1, yaw: Math.PI + E.lin(q) * Math.PI * 5, roll: q * 3, back: 1, sc: 1.05, noshadow: 1 }));
  }
  flush();

  // ---- 特效 ----
  T0.land.forEach((a, k) => { const u = t - a, y = LV_Y(k + 1); if (u < 0 || u > .5) return; D.burst(BX, y - 2, seg(u, 0, .24), 10, 12, 40 + k * 4, C.wht, k * .4, 1); wave(BX, BY + 2, u - .02, .16, 66 + k * 12, ['wht', 'fa4'], 4); bits(BX, y, u, 8, k + 3, [C.p2, C.wht, C.fa4], 70, .4) });
  { const u = t - T0.back; wave(TWO[0] - 14, TWO[1], u, .16, 74, ['wht', 'fa4'], 5); dust(...TWO, u, 26, 7) } // 红桃2 一落地，怪又退开
  { const u = t - T0.slam; if (u > 0 && u < .7) { D.burst(BX, LV_Y(4) + 4, seg(u, 0, .32), 14, 16, 70, C.wht, .2, 1); D.burst(BX, LV_Y(4) + 4, seg(u, .03, .4), 10, 14, 52, C.fa3, .5, 1); wave(BX, BY + 2, u - .04, .2, 140, ['wht', 'fa4', 'fa3'], 8); bits(BX, LV_Y(4), u, 14, 11, [C.c2, C.wht, C.fa4], 90, .55) } }
  // 一竖条五个格子，还差几个一眼看得出来；正等着放的那格垫了深色底，亮着跳，画在怪前头
  if (t > .1 && t < T0.slam) { const n = T0.land.filter(a => t >= a).length, W = TW, hx = W[n].x + (W[n].x - (n ? W[n - 1].x : BX)) * .6; for (let k = 4; k > n; k--) { const hot = k === n + 1, g = hot ? 0 : (k - n - 1), u = seg(t, .1 + k * .04, .16 + k * .04); if (u <= 0) continue; const X = R(mix(hx, BX, Math.min(1, g * .5))) - 11, Y = R(W[k].y) - 33, c = hot ? (t * 9 | 0) & 1 ? C.fa4 : C.wht : C.g0, on = hot ? (t * 12 | 0) % 4 : 0, kn = hot && need ? POKE.slice(0, 3).reduce((v, [a]) => v + knock(t, a), 0) : 0;
    if (hot) { D.rect(X - 3, Y - 2, 29, 35, C.ink, 1); D.rect(X - 2, Y - 3, 27, 37, C.ink, 1); D.rect(X - 1, Y - 1, 25, 33, C.nv1, 1) } else D.dith(X, Y, 23, 31, C.ink, .6, 1);
    for (let j = 0; j < 104; j++) { if ((j + on) % 4 > 1) continue; const [a, b] = j < 22 ? [j, 0] : j < 52 ? [22, j - 22] : j < 74 ? [74 - j, 30] : [0, 104 - j]; D.rect(X + a, Y + b, 1, 1, c, 1) } D.spr('pip1', X + 11.5, Y + 15.5, { ax: 3.5, ay: 3.5, sc: hot ? 1.9 + Math.sin(t * 14) * .25 + kn * 1.1 : 1, mono: hot ? kn > .4 ? C.wht : C.hl : C.c2, top: 1 }) } }
  // 点哪踩哪：地上一个准星，越收越紧，脚就落在这儿。矮了一截，第二脚的圈也小一圈
  [[T0.tap1, T0.hit1, SPOT[0], 56, 33], [T0.tap2, T0.hit2, SPOT[1], 40, 22]].forEach(([a, b, p, r0, r1]) => { if (t < a || t > b) return; const r = mix(r0, r1, E.out(seg(t, a, a + .14))) - r1 * .22 * seg(t, b - .1, b), c = (t * 14 | 0) & 1 ? C.wht : C.fa4; for (let i = 0; i < 120; i++) { if (i % 15 > 9) continue; const q = i / 120 * TAU + t * 3; for (let j = 0; j < 3; j++) D.px(p[0] + Math.cos(q) * (r + j), p[1] + Math.sin(q) * (r + j) * GY, c, 1) } });
  // 手里拎着的兵
  T0.pick.forEach((a, i) => {
    const b = T0.land[i], c = BASE[i + 1], o = HOME[c.r]; if (t < a || t >= b) return; const f = fing(t), v = (fing(t + .008)[1] - fing(t - .008)[1]) / .016, held = t > a + .03, th = held ? swing(t) * (1 - seg(t, b - .09, b - .02)) : 0, st = held ? 1 + cl(Math.abs(v) / 2600, 0, .34) : 1 - .16 * seg(t, a, a + .03), w = tower(t)[i + 1], u = seg(t, a, b - .1);
    if (held) shade(f[0] - 7, mix(o[1], BY + 6, u), 10, .55);
    if (held && v > 700) for (const d of [.016, .034]) { const g = fing(t - d); pin(kicker(c, 0), g[0], g[1], ...PIN, th, 1.02, 1.08 * st, { mono: C.p0, melt: d > .02 ? .72 : .5 }) }
    pin(held ? kicker(c, (t * 30 | 0) % 6) : man(c, 'cheer'), f[0], f[1], ...PIN, th, 1.08 * (2 - st) * (held ? 1 : 1), 1.08 * st);
    // 红桃9 脚上还咬着一只虫子，半路给甩飞
    if (i === 1 && held) { const q = t - a - .3, r = 40 * 1.08 * st, X = f[0] - 7 * Math.cos(th) - r * Math.sin(th), Y = f[1] + r * Math.cos(th); if (q < 0) mob('worm', X - 6, Y + 14, { t: t * 2, mad: 1, rot: -1 + th, noshadow: 1 }); else { const z = fing(a + .3); mob('worm', z[0] - 20, z[1] + 56, { t, u: q, die: 'fly', dir: -2.6, v: 220, seed: 9, noshadow: 1 }) } }
  });
  // 那张牌在手上
  if (t >= T0.grab && t < T0.pop) {
    const b = TW[4], f = fing(t);
    if (t < T0.slam) { const u = seg(t, T0.grab, T0.top), k = E.out(seg(t, T0.grab, T0.grab + .09)), toss = seg(t, T0.slam - .14, T0.slam - .05), down = seg(t, T0.slam - .06, T0.slam), x = mix(mix(DECK[0], f[0], k), BX, seg(t, T0.slam - .14, T0.slam - .06)), y0 = mix(DECK[1], f[1] + 1, k), y = t < T0.slam - .14 ? y0 : mix(123 - 22 * E.out(toss), b.y, E.in(down)), sc = mix(mix(.92, 1.3, E.out(u)), .92, E.in(down)); shade(x, mix(DECK[1], BY + 8, u), 14, .5); if (down > .2) for (const d of [16, 30]) deck(x, y - d, { mono: C.c2, melt: .4 + d / 80, sc, noshadow: 1, th: 0 }); const yw = E.out(u) * TAU * 3 + seg(t, T0.top, T0.slam - .06) * TAU; deck(x, y, { yaw: yw, back: Math.cos(yw) >= 0, lean: mix(1.15, 0, k), roll: Math.sin(t * 30) * .06 * (1 - down), sc, noshadow: 1, top: 1 }) }
    else {
      const u = t - T0.show, yaw = t < T0.show ? key(t, [[T0.peek, 0], [T0.peek + .08, -.85, E.out], [T0.peek + .14, -.7], [T0.peek + .19, -.12, E.io], [T0.peek + .26, -1.12, E.out], [T0.flick - .02, -.95], [T0.flick, -.8], [T0.show, -Math.PI, E.in]]) : -Math.PI - Math.exp(-9 * u) * Math.sin(20 * u) * .5, white = t > T0.pop - .05, on = t > T0.lit + 4 * .065, v = t - T0.lit - 4 * .065, sq = u > 0 ? pop(u, .45) || 1 : 1, tease = seg(t, T0.peek, T0.peek + .05) * (t < T0.flick ? 1 : 0);
      deck(b.x + (tease ? Math.sin(t * 95) * .9 : 0), b.y + 1, { yaw, roll: b.rot, sc: .92 * sq * b.sx * (on ? pop(v, .3) || 1 : 1) * mix(1, .8, E.in(seg(t, T0.crush, T0.pop))), noshadow: 1, top: 1, mono: white || on && v < .07 ? C.wht : 0, glow: u > 0 ? on && v < .1 ? C.wht : C.fa3 : tease ? C.fa1 : 0 }) }
  }
  // 从脚底到头顶，一张张亮
  if (TW) for (let k = 0; k < 5; k++) { const u = t - T0.lit - k * .065; if (u > 0 && u < .34) { const b = TW[k]; D.burst(b.x, b.y - 18, seg(u, 0, .3), 9, 16, 34, C.fa4, k, 0); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) D.rect(b.x + s * (18 + u * 90 + j * 5), b.y - 20 + (j - 1) * 6, 3, 1, C.fa3, 1) } }
  { const u = t - T0.pop; wave(120, 318, u - .05, .36, 165, ['wht', 'fa4', 'fa3', 'fa2'], 10); dust(120, 318, u - .05, 90, 14); paper(120, 220, u, 26, 5, 90, 1.1) }
  // 巨人的脸上：咧嘴那下金牙一闪；吼的时候两边冒声线；撑不住了一头汗
  if (GI) { const [nx, ny] = GI.nk, u = t - T0.pop - .25, z = 1 - Math.abs(seg(u, 0, .2) * 2 - 1); if (u > 0 && z > 0) { const X = nx + 6, Y = ny - 7, L = R(9 * z); D.line(X - L, Y, X + L, Y, 1, C.wht, 1); D.line(X, Y - L, X, Y + L, 1, C.wht, 1); const q = R(3 * z); D.line(X - q, Y - q, X + q, Y + q, 1, C.fa4, 1); D.line(X - q, Y + q, X + q, Y - q, 1, C.fa4, 1); D.rect(X - 1, Y - 1, 3, 3, C.wht, 1) }
    if (t > T0.wind + .06 && t < T0.clear + .02) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const r = 27 + ((t * 7 + k * .2) % 1) * 9, a = (k - 1) * .5; D.line(nx + s * r * Math.cos(a), ny - 12 + r * Math.sin(a), nx + s * (r + 7) * Math.cos(a), ny - 12 + (r + 7) * Math.sin(a), 2, k & 1 ? C.wht : C.fa4, 1) }
    if (t > T0.clear + .04) sweat(nx, ny - 20, t * 1.4, 6, 22) }
  [T0.hit1, T0.hit2].forEach((a, i) => { const u = t - a, [x, y] = SPOT[i], z = i ? .68 : 1.04; if (u < 0 || u > .9) return; wave(x, y, u, .2, 190 * z, ['wht', 'fa4', 'fa3', 'fa2'], i ? 8 : 12); wave(x, y, u - .04, .16, 104 * z, ['fa4', 'fa2'], 5); dust(x, y - 2, u, 58 * z, i ? 9 : 12, C.p1); D.burst(x, y - 4, seg(u, 0, .3), i ? 13 : 16, 22 * z, 78 * z, C.wht, i, 1); bits(x, y - 6, u, i ? 16 : 24, 20 + i, [C.tb4, C.p0, C.tb3, C.fa4], i ? 105 : 135, .75) });
  if (t > T0.bite && t < T0.bite + .5) { const u = t - T0.bite; bits(P.x - 20, 286, u, 14, 31, [C.p2, C.wht, C.hl, C.he], 80, .5); D.burst(P.x - 22, 284, seg(u, 0, .22), 9, 5, 30, C.wht, .2, 1) } dust(P ? P.x : 0, 318, t - T0.out - .12, 40, 8);
  { const u = t - T0.clear; paper(SPC[0], SPC[1] - 20, u + .16, 60, 8, 150, 1.6); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + .4; coins(120 + Math.cos(a) * 72, 276 + Math.sin(a) * 52, u + .1 - k * .035, 6, 5 + k * 9, 30, 1) } wave(SPC[0], SPC[1], u + .03, .3, 250, ['wht', 'fa4', 'fa3'], 9) }
  { const u = t - T0.poof; if (u > -.02 && u < .66) { for (let i = 0; i < 22; i++) { const q = E.out(seg(u, 0, .4 + H(i * 7) * .16)), dx = [0, 26, -26, 44, -44][i % 5] + (H(i * 3) - .5) * 26, dy = (i / 22 - .5) * 196 + (H(i * 13) - .5) * 24; D.puff(120 + dx * (1 + q * .9), 226 + dy * (1 + q * .3) - q * 10, (20 + H(i) * 12) * (1 - q * .62), i % 3 ? C.wht : C.p1, Math.min(1, 1.25 * (1 - q)), 1) } D.burst(123, 236, seg(u, 0, .3), 12, 40, 118, C.fa4, .3, 1); bits(123, 230, u, 26, 40, [C.wht, C.fa4, C.hl], 130, .6) } }
  { const u = t - T0.help; if (u > 0 && u < .4) { wave(LOST[0], LOST[1] - 8, u, .2, 34, ['wht', 'fa4'], 3); bits(LOST[0], LOST[1] - 14, u, 8, 52, [C.fa4, C.hl, C.wht], 46, .4) } const v = t - T0.put; dust(BX, BY, v, 20, 6) }

  // ---- 牌子和大字：同一刻只看一处；只有两样里挑一样的时候才亮两块 ----
  if (t > .08 && t < T0.pick[2] + .02) say(['红桃往一块叠'], BX, BY + 4, { up: -1, u: t - .08 });
  if (need) say(['就差一张红桃'], TW[3].x, LV_Y(4) - 38, { u: t - N0 - .05, c: 'fa4' });
  if (asking) { const u = (t - T0.ask) * 3; say(['拿扣着的：', '不是红桃就塌'], DECK[0] - 6, DECK[1] - 47, { dx: -12, u, edge: onTwo ? 'fa3' : 'fa4', c: onTwo ? 'wht' : 'fa4' }); say(['拿红桃2：', '准成同花'], TWO[0] + 2, TWO[1] - 51, { dx: 8, u, edge: onTwo ? 'fa4' : 'fa3', c: onTwo ? 'fa4' : 'wht' }) }
  if (t > T0.two + .01 && t < T0.back) say(['没人护我了'], KING[0] - 8, KING[1] - 47, { dx: -18, u: (t - T0.two - .01) * 2, edge: 'fa1' });
  word('同花', 'red', 66, 120, 52, t - T0.word, T0.tap1 + .1 - T0.word);
  if (t > T0.out + .06 && t < T0.clear + .02) say(['掉一张，', '矮一截'], LOST[0] + 4, LOST[1] - 25, { dx: 6, u: t - T0.out - .06, c: 'fa4' });

  // ---- 手指 ----
  { const f = fing(t), hold = T0.pick.findIndex((a, i) => t > a - .05 && t < T0.land[i] + .05), sp = Math.hypot(f[0] - fing(t - .02)[0], f[1] - fing(t - .02)[1]), grip = T0.pick.reduce((v, a, i) => Math.max(v, seg(t, a - .08, a) * (1 - seg(t, T0.land[i] + .02, T0.land[i] + .1))), Math.max(seg(t, T0.two - .04, T0.two) * (1 - seg(t, T0.back, T0.back + .06)), seg(t, T0.slam - .1, T0.slam - .04) * (1 - seg(t, T0.show - .02, T0.lit)), seg(t, T0.help - .06, T0.help) * (1 - seg(t, T0.put, T0.put + .06)))), tap = [[T0.tap1, T0.hit1], [T0.tap2, T0.hit2]].some(([a, b]) => t > a - .02 && t < b - .1), spin = t > T0.hit2 + .06 && t < T0.clear + .04;
    let press = hold >= 0 || two[0] > .3 || tap || poke(t) || spin || t > T0.slam - .06 && t < T0.flick || t > T0.clear + .14 && t < T0.poof - .01 || t > T0.help - .01 && t < T0.put + .02 ? 1 : 0; const tr = []; if (sp > 5 && (hold >= 0 || t > T0.flick && t < T0.show - .01 || t > T0.lit + .05 && t < T0.lit + .3 || spin || t > T0.clear + .2 && t < T0.poof - .06 || t > T0.help + .06 && t < T0.put)) for (let i = spin ? 18 : 9; i >= 0; i--) { const q = Math.max(spin ? T0.hit2 + .06 : 0, t - i * .012); tr.push(fing(q)) }
    finger(f[0], f[1], { press, rot: -.95 * grip, tr: tr.length ? tr : null }) }
  D.end(flash(t, [[T0.slam, 90], [T0.show, 200], [T0.pop, 235], [T0.hit1, 130], [T0.hit2, 90], [T0.spin + .1, 90]]));
}
(root.Clips = root.Clips || {}).stack = { len: clk.len, draw };
})(window);
