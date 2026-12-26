'use strict';
// 摆在桌上的牌、拿在手里的大牌。一张牌先拍成底稿，再歪着、飘着画出来。
(function (root) {
const D = root.Draw, C = D.C, T = root.Tile, A = root.Army, INK = ['sp', 'he', 'cb', 'di'], LT = ['sl', 'hl', 'cg', 'dl'], EDGE = ['b1', 'c1', 'cb', 'or1'];
// 花色图：15×15，亮面、本色、暗面三档，手画
const P = [
  ['.......#.......', '......###......', '.....#####.....', '....#######....', '...#########...', '..###########..', '.#############.', '###############', '###############', '###############', '.######.######.', '..####.#.####..', '......###......', '.....#####.....', '....#######....'],
  ['...............', '..####...####..', '.######.######.', '###############', '###############', '###############', '###############', '.#############.', '.#############.', '..###########..', '...#########...', '....#######....', '.....#####.....', '......###......', '.......#.......'],
  ['.....#####.....', '....#######....', '....#######....', '....#######....', '....#######....', '.####.###.####.', '######.#.######', '###############', '###############', '######.#.######', '.####.###.####.', '......###......', '......###......', '.....#####.....', '....#######....'],
  ['.......#.......', '......###......', '.....#####.....', '....#######....', '...#########...', '..###########..', '.#############.', '###############', '.#############.', '..###########..', '...#########...', '....#######....', '.....#####.....', '......###......', '.......#.......'],
];
const suit = s => { const n = 'suit' + s; if (D.has(n)) return n; const g = P[s], on = (x, y) => x >= 0 && y >= 0 && x < 15 && y < 15 && g[y][x] === '#', w = 15, a = new Uint8Array(w * w), hi = C[LT[s]], md = C[INK[s]], lo = C[['ink', 'c0', 'gn0', 'or0'][s]];
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) if (on(x, y)) a[y * w + x] = !on(x + 1, y) || !on(x, y + 1) ? lo : !on(x - 1, y) && x < 8 || !on(x, y - 1) && x < 9 ? hi : md; D.MAS[n] = { w, h: w, s: 4, d: T.x2(T.x2(a, w, w), w * 2, w * 2) }; return n };
const at = (n, x, y) => { const m = D.mas(n), q = m.s; return m.d[(y * q + (q >> 1)) * m.w * q + x * q + (q >> 1)] };
const stamp = (p, n, x, y, c) => { const m = D.mas(n); for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) { const e = at(n, i, j); if (e) p(x + i, y + j, c || e) } };
// 数字：7×11 的放大一倍、磨圆
const AG = ['...##..', '...##..', '..####.', '..#..#.', '..#..#.', '.##..##', '.######', '.######', '.##..##', '.##..##', '.##..##'];
if (!D.has('N14')) D.make('N14', 7, 11, p => AG.forEach((r, y) => { for (let x = 0; x < 7; x++) if (r[x] === '#') p(x, y, C.ink) }));
const num = r => { const k = r === 14 ? 'N14' : 'N' + A.N(r), n = 'big' + k; if (D.has(n)) return n; const m = D.mas(k), a = new Uint8Array(m.w * m.h); for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) a[y * m.w + x] = at(k, x, y) ? C.ink : 0; D.MAS[n] = { w: m.w * 2, h: m.h * 2, s: 1, d: T.x2(a, m.w, m.h) }; return n };
// 人像：把小兵的头像放大一倍、磨圆
const HAT = r => r === 13 ? 'crown' : r === 12 ? 'hatQ' : r === 11 ? 'hatJ' : null;
function bust(r, s, f = 'idle') {
  const n = 'bust' + r + s + f; if (D.has(n)) return n; const w = 24, h = 30, a = new Uint8Array(w * h), p = (x, y, c) => { if (x >= 0 && y >= 0 && x < w && y < h) a[y * w + x] = c }, sw = root.Soldier.SUIT[s];
  const st = (nm, x, y, map) => { const m = D.mas(nm); for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) { const e = at(nm, i, j); if (e) p(Math.round(x) + i, Math.round(y) + j, map ? map[e] || e : e) } };
  const cx = 12, king = r === 13, bodyC = [C.m1, C.he, C.cb, C.or1][s], bodyD = [C.m0, C.c0, C.gn0, C.or0][s], bodyL = [C.m2, C.hl, C.cg, C.or2][s], hy = king ? 13 : 9, sy = king ? 21 : 18;
  // 女王的长头发：先铺后头那一层，再盖脸，最后两绺搭在肩膀前头
  const lock = (d, y0, y1) => { for (let y = y0; y <= y1; y++) { const w = Math.round(Math.sin(y * .7) * .7); for (let i = 0; i < 4; i++) { const x = cx + (d < 0 ? -8 + w + i : 4 - w + i), inn = d < 0 ? i === 3 : i === 0, edge = i === 0 || i === 3; if (y === y1 && edge) continue; p(x, y, y === y1 || edge && (!inn || y > 18) ? C.ink : inn || i === (d < 0 ? 2 : 1) ? C.w1 : C.w2) } } };
  if (r === 12) for (let y = 7; y < 22; y++) { const k = y < 9 ? 4 + y - 6 : 7; for (let x = -k - 1; x <= k; x++) p(cx + x, y, x === -k - 1 || x === k || y === 7 ? C.ink : x > 2 ? C.w1 : C.w2) }
  // 脖子和肩膀
  if (!king) for (let y = hy + 8; y < sy + 2; y++) for (let x = -3; x < 3; x++) p(cx + x, y, x === -3 || x === 2 ? C.ink : x > 0 ? C.s0 : C.s1);
  for (let y = sy; y < h; y++) { const k = Math.min(11, (king ? 7 : r === 12 ? 5 : 6) + (y - sy) * (king ? 1.6 : 1.3)), cut = !king && y < sy + 4 && r === 12 ? 4 - (y - sy) : !king && y < sy + 2 ? 2 - (y - sy) : 0; for (let x = -12; x < 12; x++) if (Math.abs(x + .5) < k && !(Math.abs(x + .5) < cut && (y > sy + 1 || Math.abs(x + .5) < 2))) p(cx + x, y, Math.abs(x + .5) > k - 1.1 || y === sy ? C.ink : king ? (y < sy + 4 ? ((x * 3 + y) % 5 === 0 ? C.ink : C.p2) : x > 3 ? C.c1 : C.c2) : x > 3 ? bodyD : x < -5 ? bodyL : bodyC); if (cut && y > sy && r === 12) for (let x = -Math.ceil(cut); x < Math.ceil(cut); x++) p(cx + x, y, Math.abs(x + .5) > cut - 1 ? C.ink : x > 0 ? C.s0 : C.s1) }
  if (!king) { for (const [x, y] of r === 12 ? [[-4, 0], [-3, 1], [-2, 2], [-1, 3], [0, 3], [1, 2], [2, 1], [3, 0]] : [[-4, 1], [-3, 2], [-2, 3], [-1, 4], [0, 4], [1, 3], [2, 2], [3, 1]]) p(cx + x, sy + y, C.g1); if (r === 12) { p(cx - 1, sy + 4, C.he); p(cx, sy + 4, C.hl); p(cx - 1, sy + 5, C.c0); p(cx, sy + 5, C.he) } else for (let y = sy + 7; y < h; y += 3) { p(cx - 1, y, C.g2); p(cx, y, C.g1) } }
  if (king) { st('king' + s, cx - 6, 10); st('kf_' + f, cx - 6, 10); if (s === 3) st('patch', cx, 11); st('crown', cx - 7, 3, sw) }
  else { st('head', cx - 5, hy); st('f_' + f, cx - 5, hy); if (r === 12) { lock(-1, 12, 25); lock(1, 12, 25); for (let x = -5; x < 6; x++) for (let y = hy; y < hy + 3; y++) if (y === hy || Math.abs(x) > 6 - (y - hy) * 1.2 + (y === hy + 2 ? .4 : 0)) p(cx + x, y, x > 2 ? C.w1 : C.w2); for (let x = -3; x < 4; x++) { p(cx + x, hy + 8, x > 1 ? C.s0 : C.s1); p(cx + x, hy + 9, C.ink) } p(cx - 4, hy + 8, C.ink); p(cx + 4, hy + 8, C.ink); for (const d of [-1, 1]) { p(cx + d * 3, hy + 6, C.hl); p(cx + d * 4, hy + 6, C.hl) } p(cx, hy + 7, C.he); p(cx - 1, hy + 7, C.he); p(cx + 1, hy + 7, C.he); p(cx, hy + 6, C.s1); st('hatQ', cx - 6, hy - 4, sw) } else if (r === 11) st('hatJ', cx - 6, hy - 4, sw); else st('hat' + s, cx - 6, hy - 5) }
  D.MAS[n] = { w: w * 2, h: h * 2, s: 1, d: T.x2(a, w, h) }; return n;
}
// 一张牌。big＝手里的（58×80），不然是桌上的（38×50）
function face(r, s, big, f) {
  const n = 'fc' + r + '_' + s + (big ? 'B' + (f || '') : 'S'); if (D.has(n)) return n; const w = big ? 58 : 38, h = big ? 80 : 50, a = new Uint8Array(w * h), R = big ? 4 : 3, court = r > 10 && r < 14;
  const p = (x, y, c) => { if (x >= 0 && y >= 0 && x < w && y < h) a[y * w + x] = c }, inside = (x, y, d) => { const X = Math.min(x, w - 1 - x) - d, Y = Math.min(y, h - 1 - y) - d, q = R - d * .6; return X >= 0 && Y >= 0 && (X >= q || Y >= q || (q - X - .5) ** 2 + (q - Y - .5) ** 2 <= q * q) };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!inside(x, y, 0)) continue; if (!inside(x, y, 1)) { p(x, y, C.ink); continue } p(x, y, !inside(x, y, 2) ? (y > h - 4 || x > w - 3 ? C.p0 : C.wht) : y > h - 4 ? C.p1 : C.p2) }
  if (big) { // 里头一块人像框
    const x0 = 20, y0 = 5, x1 = w - 5, y1 = h - 7, bg = [[C.b1, C.b0], [C.c1, C.c0], [C.gn1, C.gn0], [C.or2, C.or1]][s];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const e = x === x0 || y === y0 || x === x1 || y === y1; if (e && (x === x0 || x === x1) && (y === y0 || y === y1)) continue; const an = Math.atan2(y - y1 - 6, x - (x0 + x1) / 2); p(x, y, e ? C.ink : ((an * 7 + 40) | 0) & 1 ? bg[0] : bg[1]) }
    const b = bust(r, s, f), m = D.mas(b), bx = ((x0 + x1) >> 1) - 24, by = y1 - 60 + 1; for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) { const e = m.d[j * m.w + i], X = bx + i, Y = by + j; if (e && X > x0 && X < x1 && Y < y1 && Y > 2) p(X, Y, e) }
    stamp(p, num(r), r === 10 ? 3 : 4, 4, C[INK[s]]); stamp(p, suit(s), 3, 29); if (court || r === 14) for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) if ((x === x0 - 1 || x === x1 + 1) !== (y === y0 - 1 || y === y1 + 1)) p(x, y, C.g1);
  } else { stamp(p, num(r), r === 10 ? 3 : 4, 4, C[INK[s]]); stamp(p, suit(s), w - 19, h - 19); if (r === 13) { const m = D.mas('crown'); for (let j = 0; j < 8; j++) for (let i = 0; i < 15; i++) { const e = at('crown', i, j); if (e) p(w - 19 + i, 6 + j, root.Soldier.SUIT[s][e]) } } if (court) { for (let x = 3; x < w - 3; x++) { p(x, 2, C.g1); p(x, h - 4, C.g1) } for (let y = 3; y < h - 4; y++) { p(2, y, C.g1); p(w - 3, y, C.g1) } } }
  D.MAS[n] = { w, h, s: 4, d: T.x2(T.x2(a, w, h), w * 2, h * 2) }; return n;
}
function backs(big) { const n = big ? 'bkB' : 'bkS'; if (D.has(n)) return n; const w = big ? 58 : 38, h = big ? 80 : 50, a = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = Math.min(x, w - 1 - x), Y = Math.min(y, h - 1 - y); if (X + Y < 3) continue; const d = Math.min(X, Y); a[y * w + x] = d === 0 || X + Y === 3 ? C.ink : d < 3 ? C.p2 : d === 3 ? C.c0 : ((x + y) % 6 < 2) !== ((x - y + 600) % 6 < 2) ? C.c2 : C.c1 } const cx = w >> 1, cy = h >> 1, m = 'crown'; for (let y = -9; y <= 9; y++) for (let x = -11; x <= 11; x++) if (Math.abs(x) / 11 + Math.abs(y) / 9 <= 1) a[(cy + y) * w + cx + x] = Math.abs(x) / 11 + Math.abs(y) / 9 > .82 ? C.g1 : C.c0; for (let j = 0; j < 8; j++) for (let i = 0; i < 15; i++) { const e = at(m, i, j); if (e) a[(cy - 4 + j) * w + cx - 7 + i] = e } D.MAS[n] = { w, h, s: 4, d: T.x2(T.x2(a, w, h), w * 2, h * 2) }; return n }
// 画：(x,y)＝牌的正中。o＝{rot, sc, big, lift 抬多高（影子离得越远）, flipx 1..-1 翻面, dim, top}
const DIMM = D.swap({ p2: 'p0', wht: 'p1', p1: 'p0', p0: 'pe', he: 'c1', di: 'or1' });
function draw(c, x, y, o = {}) {
  const f = o.flipx == null ? 1 : o.flipx, n = f < 0 || c.back ? backs(o.big) : face(c.r, c.s, o.big, o.face), m = D.mas(n), rot = o.rot || 0, sc = o.sc || 1, lift = o.lift || 0, sx = Math.max(.04, Math.abs(f));
  if (!o.noshadow) { const k = 2 + lift * .5, w = m.w * sc * sx, h = m.h * sc; const cs = Math.cos(rot), sn = Math.sin(rot), X0 = x + k, Y0 = y + 2 + lift * .8; for (let j = -h / 2; j < h / 2; j++) for (let i = -w / 2; i < w / 2; i++) { const px = Math.round(X0 + i * cs - j * sn), py = Math.round(Y0 + i * sn + j * cs); if (lift < 3 || (px + py & 1)) D.px(px, py, C.tb0, o.stop) } }
  D.spr(n, x, y - lift, { ax: m.w / 2, ay: m.h / 2, rot, sx: sx * sc, sy: sc, map: o.dim ? DIMM : o.map, mono: o.mono, melt: o.melt, top: o.top == null ? 1 : o.top });
}
root.Big = { draw, face, suit, num, bust, stamp, at, INK, LT };
})(window);
