'use strict';
// 我们的兵：背对着玩家、面朝怪。牌背在身上，点数和花色看得清清楚楚。脚底正中是原点。
(function (root) {
const D = root.Draw, C = D.C, S = root.Soldier, T = root.Tile, TAU = 6.2832;
const CH = { k: 'ink', w: 'p2', W: 'p1', e: 'p0', n: 'm0', m: 'm1', M: 'm2', N: 'm3', q: 'g0', g: 'g1', G: 'g2', c: 'c0', r: 'c1', R: 'c2', b: 'cb', B: 'cg', o: 'di', O: 'dl', u: 'sp', U: 'sl', h: 'he', H: 'hl', a: 'w0', v: 'w1', V: 'w2', x: 'w3', X: 'w4', s: 's1', S: 's2', d: 's0', z: 'nv1', Z: 'nv3' };
const put = (n, rows) => { const w = rows[0].length, h = rows.length, a = new Uint8Array(w * h); rows.forEach((r, y) => { for (let x = 0; x < w; x++) a[y * w + x] = CH[r[x]] ? C[CH[r[x]]] : 0 }); D.MAS[n] = { w, h, s: 4, d: T.x2(T.x2(a, w, h), w * 2, h * 2) } };
// 后脑勺：四种花色四顶帽子
put('bh0', ['......kk......', '.....kHRk.....', '.....kRRk.....', '....kkNkk.....', '...kNNMMmk....', '..kNNMMMmmk...', '.kNNMMMMmmmk..', '.kNMMMMMmmmk..', 'kNMMMMMmmmmnk.', 'kkkkkkkkkkkkk.', '.kUUUUuuuuuk..', '.kUUUuuuuuuk..', '..kkkkkkkkk...']);
put('bh1', ['....kkkkkk......', '..kkaaaaaakk....', '.kaVvaaaaaaak...', '.kVvaaaaaaaak...', 'khHHhhhhhhhhck..', 'khHhhhhhhhhcckk.', 'khhhhhhhhhcckhhk', '.kkkkkkkkkkkkhck', '.kaVaaaaaaak.khk', '.kVaaaaaaaak.kck', '..kkkkkkkkk...kk', '................']);
put('bh2', ['..........kk..', '.........kRRk.', '...kkkk.kRHk..', '..kBBbbkkRk...', '.kBBbbbbkkk...', '.kBbbbbbbbk...', 'kqgGggggggqkk.', 'kbbbbbbbbbbbbk', '.kkkkkkkkkkkk.', '..kaVaaaaak...', '..kVaaaaaak...', '...kkkkkkk....', '..............']);
put('bh3', ['......kk......', '.....kOOk.....', '....kOOook....', '...kOoOooOk...', '..kOOoOooOok..', '.kOoOOoOooOok.', 'kOOoOooOoOoook', 'kkkkkkkkkkkkkk', '...kaVaaak....', '...kVaaaak....', '....kkkkk.....', '..............', '..............']);
put('bhK', ['.kk....kk....kk.', 'kGGk..kGGk..kGGk', 'kGgk.kGggqk.kgqk', 'kGggkGggggqkggqk', 'kGgggggggggggqqk', 'kgHggguUggghgqqk', 'kgggggggggggqqqk', 'kkkkkkkkkkkkkkkk', '..kaVvaaaaaak...', '..kVvaaaaaaak...', '..kvaaaaaaaak...', '...kkkkkkkkk....']);
put('bhQ', ['...k...kk...k...', '..kGk.kGGk.kGk..', '..kGgkGggqkgqk..', '..kgggghggggqk..', '..kkkkkkkkkkkk..', '.kXxVaaaaaVVvak.', '.kXxxVaaaaaVvak.', '.kxxVaaaaaaVvak.', '.kxVVaaaaaaavak.', '.kkVvaaaaaavakk.', '...kkkkkkkkkk...', '................']);
put('bhJ', ['...........kk...', '..........kNNk..', '...kkkkkkkNNwk..', '..kHHhhhhkNwk...', '.kHhhhhhhhkkk...', '.khhhhhhhhhck...', 'kqgGggggggggqk..', 'kkkkkkkkkkkkkk..', '..kaVaaaaaak....', '..kVaaaaaaak....', '...kkkkkkkk.....', '................']);
put('bow', ['...kk....', '..kXxk...', '...kXxk..', '....kXxk.', '.....kXk.', '.....kXxk', '......kxk', '......kxk', '......kxk', '.....kXxk', '.....kXk.', '....kXxk.', '...kXxk..', '..kXxk...', '...kk....']);
put('arrow', ['...k...', '..kOk..', '.kOOok.', 'kOOoook', '.kOook.', '..kok..', '..kxk..', '..kxk..', '..kxk..', '..kxk..', '..kxk..', '.kRkRk.', '.kRkRk.', '..k.k..']);
put('fistU', ['.kkk.', 'kSSsk', 'kSssk', 'kssdk', '.kkk.']);
// 背上用的小花色 9×9
const PIP9 = [['....#....', '...###...', '..#####..', '.#######.', '#########', '#########', '.###.###.', '....#....', '...###...'], ['.##...##.', '####.####', '#########', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'], ['...###...', '..#####..', '..#####..', '.##.#.##.', '#########', '#########', '.##.#.##.', '....#....', '...###...'], ['....#....', '...###...', '..#####..', '.#######.', '#########', '.#######.', '..#####..', '...###...', '....#....']];
PIP9.forEach((g, s) => { const c = C[['sp', 'he', 'cb', 'di'][s]], hi = C[['sl', 'hl', 'cg', 'dl'][s]], lo = C[['ink', 'c0', 'gn0', 'or1'][s]]; D.make('mp' + s, 9, 9, p => g.forEach((r, y) => { for (let x = 0; x < 9; x++) if (r[x] === '#') p(x, y, (r[x + 1] !== '#' || !g[y + 1] || g[y + 1][x] !== '#') && y > 3 ? lo : y < 4 && x < 4 && (r[x - 1] !== '#' || !g[y - 1] || g[y - 1][x] !== '#') ? hi : c) })) });
// 背上的牌
const N = r => r === 14 ? 'A' : r === 13 ? 'K' : r === 12 ? 'Q' : r === 11 ? 'J' : String(r), INK = ['sp', 'he', 'cb', 'di'];
const stamp = (p, n, x, y, c) => { const m = D.mas(n), q = m.s; for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) { const e = m.d[j * q * m.w * q + i * q]; if (e) p(x + i, y + j, c || e) } };
function card(r, s) {
  const big = r > 10 && r < 14, w = big ? 23 : 19, h = big ? 27 : 24, n = 'ab' + r + '_' + s; if (D.has(n)) return n;
  D.make(n, w, h, p => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = Math.min(x, w - 1 - x), b = Math.min(y, h - 1 - y); if (a + b < 2) continue; const e = a === 0 || b === 0 || a + b === 2; p(x, y, e ? C.ink : x === 1 || y === 1 ? C.wht : x === w - 2 || y === h - 2 ? C.p0 : C.p2) }
    if (big) { for (let x = 3; x < w - 3; x++) { p(x, 2, C.g1); p(x, h - 3, C.g1) } for (let y = 3; y < h - 3; y++) { p(2, y, C.g1); p(w - 3, y, C.g1) } }
    if (r === 14) { stamp(p, 'mp' + s, (w - 9) >> 1, 13); const g = ['..##..', '.####.', '.#..#.', '##..##', '######', '##..##', '##..##', '##..##', '##..##']; g.forEach((q, j) => { for (let i = 0; i < 6; i++) if (q[i] === '#') p(7 + i, 3 + j, C[INK[s]]) }) }
    else { const m = D.mas('N' + N(r)); stamp(p, 'N' + N(r), Math.round((w - m.w) / 2), big ? 4 : 1, C[INK[s]]); stamp(p, 'mp' + s, (w - 9) >> 1, big ? 16 : 13) } });
  const m = D.MAS[n]; D.MAS[n] = { w, h, s: 4, d: T.x2(T.x2(m.d, w, h), w * 2, h * 2) }; return n;
}
const WEAP = [{ w: 'spear', ax: 3, ay: 19 }, { w: 'sword', ax: 3, ay: 13 }, { w: 'mace', ax: 3, ay: 12 }, { w: 'bow', ax: 7, ay: 7 }], KW = [{ w: 'bigsword', ax: 4, ay: 17 }, { w: 'bigsword', ax: 4, ay: 17 }, { w: 'scepter', ax: 4, ay: 14 }, { w: 'axe', ax: 6, ay: 14 }];
// o＝{t, ph, arm 兵器角度, arm2 另一只手角度, up, rot, sx, sy, lean, mono, glow}
function draw(c, x, y, o = {}) {
  const t = o.t || 0, ph = o.ph == null ? T.hash(c.r * 5 + c.s) : o.ph, big = c.r > 10 && c.r < 14, n = card(c.r, c.s), m = D.mas(n), w = m.w, h = m.h, L = big ? 4 : 4, king = c.r === 13;
  const br = Math.sin((t * .55 + ph) * TAU) > .2 ? 1 : 0, up = o.up || 0, ex = { mono: o.mono, map: o.map, top: o.top };
  if (!o.noshadow) T.shade(x, y, w / 2 + 3, .8);
  const g = S.group(x, y - up, o.rot || 0, o.sx || 1, o.sy || 1), topY = -L - h + br, ink = o.mono || C.ink;
  if (king || c.r === 12) { const sw = Math.sin((t * .8 + ph) * TAU); // 披风：两边露出来，下摆飘
    for (let j = 0; j < h + 2; j++) { const u = j / (h + 2), k = w / 2 + 1 + u * 4, a = Math.round(-k + sw * u * 2), b = Math.round(k + sw * u * 2), col = o.mono || (c.r === 12 ? C.vi1 : C.c1), c2 = o.mono || (c.r === 12 ? C.vi0 : C.c0); g.line(a - 1, topY + 2 + j, b + 1, topY + 2 + j, 1, ink, o.top); g.line(a, topY + 2 + j, b, topY + 2 + j, 1, j > h - 2 ? (o.mono || C.p1) : col, o.top); if (j < h - 1) for (const f of [-.92, -.8, .8, .93]) g.line(f * k + sw * u * 2, topY + 2 + j, f * k + sw * u * 2, topY + 2 + j, 1, c2, o.top) } g.line(-w / 2 - 4 + sw * 2, topY + h + 4, w / 2 + 4 + sw * 2, topY + h + 4, 1, ink, o.top) }
  for (const k of [-1, 1]) { g.line(k * (w / 2 - 5), -L - 1, k * (w / 2 - 5), -2, 2, ink, o.top); g.spr(king ? 'boot_king' : 'boot', k * (w / 2 - 5) + 1, 0, { ...ex, ax: 3, flip: k < 0 }) }
  // 两条胳膊都举着
  const W = king ? KW[c.s] : WEAP[c.s], arm = o.arm == null ? .25 + Math.sin((t * .55 + ph) * TAU) * .06 : o.arm, hx = w / 2 + 4, hy = topY + 5 - (o.raise || 0);
  const limb = (x0, y0, x1, y1) => { g.line(x0, y0, x1, y1, 4, ink, o.top); g.line(x0, y0, x1, y1, 2, o.mono || (king ? C.c2 : c.s === 0 ? C.m1 : c.s === 1 ? C.s1 : c.s === 2 ? C.cb : C.di), o.top) };
  if (!o.noarm) { limb(w / 2 - 1, topY + 7, hx, hy); const wx = hx, wy = hy; if (W.w === 'bow') { g.spr('bow', wx, wy, { ...ex, ax: 7, ay: 7, rot: arm - 1.3 }); if (!o.shot) g.spr('arrow', wx - 3, wy - 2, { ...ex, ax: 3, ay: 8, rot: arm - .1 }) } else g.spr(W.w, wx, wy, { ...ex, ax: W.ax, ay: W.ay, rot: arm }); g.spr('fistU', hx, hy + 2, { ...ex, ax: 2, ay: 4 });
    const bx = -w / 2 - 3, by = topY + 7 - (o.raise || 0) * .7; limb(-w / 2 + 1, topY + 8, bx, by); if (c.s === 2 && !king) g.spr('shield', bx - 2, by + 5, ex); g.spr('fistU', bx, by + 2, { ...ex, ax: 2, ay: 4 }) }
  g.spr(n, 0, -L + br, { ...ex, ay: h });
  const hn = king ? 'bhK' : c.r === 12 ? 'bhQ' : c.r === 11 ? 'bhJ' : 'bh' + c.s, hm = D.mas(hn); g.spr(hn, 0, topY + 2, { ...ex, ax: hn === 'bh1' ? 6.5 : hm.w / 2, ay: hm.h - (hn === 'bh1' || hn === 'bh3' ? 1 : 0) });
}
root.Army = { draw, card, N, INK, stamp, put, CH };
})(window);
