'use strict';
// 牌兵：牌是身子，长出脑袋、手和脚。脚底正中是原点，往上是负的。
(function (root) {
const D = root.Draw, C = D.C, TAU = 6.2832;
const cl = (v, a, b) => v < a ? a : v > b ? b : v, hash = n => { let x = Math.imul(n + 7, 0x9E3779B1); x ^= x >>> 15; return (Math.imul(x, 0x85EBCA6B) >>> 0) / 4294967296 };
const NAME = { 11: 'J', 12: 'Q' }, str = r => r >= 13 ? 'K' : NAME[r] || String(r); // 老K 会一直长，13 往上都写 K
// 个头：2–3 小，4–6 中，7–10 大，J Q 更高，K 最大
const size = r => r <= 3 ? 0 : r <= 6 ? 1 : r <= 10 ? 2 : r <= 12 ? 3 : 4;
const BW = [15, 17, 19, 19, 23], BH = [13, 15, 19, 21, 22], LEG = [3, 4, 4, 5, 5];
const DARK = ['sp', 'he', 'cb', 'di'], LITE = ['sl', 'hl', 'cg', 'dl'], TINT = ['b2', 'hl', 'grn', 'dl']; // TINT：写在黑底上的字，黑桃的蓝要亮一点才看得清
// 帽子、绶带按花色换色：底稿里用红桃的颜色画
const SUIT = [0, 1, 2, 3].map(s => D.swap({ he: DARK[s], hl: LITE[s] }));
// 整张闪白、挨打发红
const FLASH = new Uint8Array(256).fill(C.wht); FLASH[0] = 0;

// ---- 身子：现画成小图存着 ----
// 重画过的 4：头上敞开。原先封口的那种，牌一斜就跟 9 分不清
const FOUR = { n4: ['.#.##', '.#.##', '##.##', '##.##', '##.##', '#####', '...##', '...##', '...##'], N4: ['.##.##.', '.##.##.', '.##.##.', '##..##.', '##..##.', '##..##.', '#######', '#######', '....##.', '....##.', '....##.'],
  n8: ['.###.', '.#.#.', '.#.#.', '.###.', '##.##', '##.##', '##.##', '##.##', '.###.'], N8: ['..###..', '.#####.', '.##.##.', '.##.##.', '..###..', '.#####.', '##...##', '##...##', '##...##', '#######', '.#####.'] }; // 8：上头小、下头大、腰收细，不然歪着看像 B
for (const n in FOUR) { delete D.MAS[n]; D.make(n, FOUR[n][0].length, FOUR[n].length, p => FOUR[n].forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') p(x, y, C.ink) })) }
const digitsW = t => t === '10' ? 8 : 5;
function digits(p, g, t, x, y, c) { const m = D.mas(t === '10' ? 'nT' : 'n' + t); for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) if (m.d[j * m.w + i]) p(x + i, y + j, c) }
function stamp(p, n, x, y, c) { const m = D.mas(n); for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) { const e = m.d[j * m.w + i]; if (e) p(x + i, y + j, c || e) } }
function frame(p, w, h, edge, base, hi, sh) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const cx = Math.min(x, w - 1 - x), cy = Math.min(y, h - 1 - y); if (cx + cy === 0) continue; p(x, y, cx === 0 || cy === 0 || (cx === 1 && cy === 1 && 0) ? edge : (x === 1 || y === 1) ? hi : (x === w - 2 || y === h - 2) ? sh : base) } }
function body(r, s, kind) {
  r = Math.min(13, r); const z = size(r), w = BW[z], h = BH[z], n = 'b' + kind + r + '_' + s;
  return D.make(n, w, h, p => {
    const t = str(r), dw = digitsW(t);
    if (kind === 'p') { frame(p, w, h, C.ink, C.p1, C.p2, C.p0); if (z === 4) { for (let x = 3; x < w - 3; x++) { p(x, 2, C.g1); p(x, h - 3, C.g1) } for (let y = 3; y < h - 3; y++) { p(2, y, C.g1); p(w - 3, y, C.g1) } } stamp(p, 'pip' + s, (w - 7) >> 1, Math.round((h - 7) / 2)) } // 牌面上用：点数让给牌角，胸口只留花色
    else if (kind === 'u') {
      frame(p, w, h, C.ink, C.p1, C.p2, C.p0); const c = C[DARK[s]];
      if (z === 4) { for (let x = 3; x < w - 3; x++) { p(x, 2, C.g1); p(x, h - 3, C.g1) } for (let y = 3; y < h - 3; y++) { p(2, y, C.g1); p(w - 3, y, C.g1) } digits(p, 0, t, 5, 4, c); stamp(p, 'pip' + s, 11, 11); stamp(p, 'sip' + s, 13, 4); }
      else if (z >= 2) { digits(p, 0, t, Math.round((w - dw) / 2), 2, c); stamp(p, h > 19 ? 'pip' + s : 'sip' + s, (w - (h > 19 ? 7 : 5)) >> 1, h > 19 ? 12 : 12) }
      else { digits(p, 0, t, z ? 3 : 2, z ? 3 : 2, c); stamp(p, 'sip' + s, w - 7 - (z ? 1 : 0), h - 7 - z) }
    } else if (kind === 'f') { // 叛军：牌面抹黑，往下淌着漆
      frame(p, w, h, C.ink, C.r1, C.r2, C.r0); for (let x = 2; x < w - 2; x++) { const k = hash(x * 13 + r * 7) * 5 | 0; for (let y = 0; y < k; y++) p(x, 2 + y, C.r2); if (hash(x + r * 31) > .7) p(x, h - 3, C.r0) }
      const m = D.mas('mk' + s); stamp(p, 'mk' + s, Math.round((w - m.w) / 2), Math.round((h - m.h) / 2)); // 点数写在脚下的血条上，胸口只画记号：平常的、先出手的、带炮仗的
    } else { // 牌背
      frame(p, w, h, C.ink, C.p1, C.p2, C.p0); for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { const q = (x + y) % 4 === 0 || (x - y + 40) % 4 === 0; p(x, y, q ? C.c2 : C.c0) }
    }
  });
}

// ---- 一组零件一起转、一起压扁 ----
function group(x, y, rot, sx, sy) {
  const c = Math.cos(rot), s = Math.sin(rot), flat = !rot, at = (a, b) => { a *= sx; b *= sy; const p = x + a * c - b * s, q = y + a * s + b * c; return flat ? [Math.round(p), Math.round(q)] : [p, q] };
  return { at, spr(n, a, b, o = {}) { const p = at(a, b), m = D.mas(n), r = rot + (o.rot || 0); let ax = o.ax == null ? m.w / 2 : o.ax; if (!r && ax % 1) ax = Math.floor(ax); D.spr(n, p[0], p[1], { ...o, ax, rot: r, sx: (o.sx || 1) * sx, sy: (o.sy || 1) * sy }) }, line(a, b, e, f, w, col, top) { const p = at(a, b), q = at(e, f); D.line(p[0], p[1], q[0], q[1], w, col, top) } };
}
// 影子：椭圆网点
function shadow(x, y, w, u = .7) { for (let j = -2; j <= 2; j++) { const k = Math.round(w * Math.sqrt(1 - j * j / 6.5)); D.dith(x - k, y + j, k * 2, 1, C.f0, u) } }

const WORN = D.swap({ p2: 'p0', p1: 'p0', p0: 'pe' });
const FACE = { idle: 1, blink: 1, fierce: 1, scared: 1, hurt: 1, dead: 1, happy: 1 };
const ARM = [{ w: 'spear', ax: 3, ay: 17, b: 0 }, { w: 'sword', ax: 3, ay: 13, b: 0 }, { w: 'mace', ax: 3, ay: 11, b: 'shield' }, { w: 'dagger', ax: 3, ay: 10, b: 'bag' }];
const KARM = [{ w: 'bigsword', ax: 4, ay: 17 }, { w: 'sword', ax: 3, ay: 13 }, { w: 'scepter', ax: 4, ay: 14 }, { w: 'axe', ax: 6, ay: 15 }];
const FARM = [{ w: 'pick', ax: 2, ay: 14 }, { w: 'fork', ax: 3, ay: 14 }, { w: 'match', ax: 3, ay: 13, fire: 1 }];

// c＝{r,s,t,foe,k,id}；o＝{t 时间, pose, u 进度, face, rot, sx, sy, map, mono, melt, arm 兵器角度, up 抬多高, walk 走路快慢, look -1..1, back 背对}
function draw(c, x, y, o = {}) {
  const r = c.r, z = size(r), w = BW[z], h = BH[z], king = r >= 13 && !c.foe, foe = !!c.foe, t = o.t || 0, ph = hash(c.id || r * 5 + c.s) * TAU;
  const map = o.map || null, melt = o.melt || 0, ex = { map, melt, mono: o.mono, top: o.top };
  const air = o.up || 0, wk = o.walk || 0, step = wk ? Math.sin(t * wk + ph) : 0;
  const br = wk ? Math.abs(step) > .55 ? 1 : 0 : (o.still ? 0 : Math.sin(t * 3.1 + ph) > .25 ? 1 : 0); // 喘气：上半身沉一个像素
  if (!o.noshadow) shadow(x, y, Math.max(4, (w / 2 + 2) * (1 - air / 60)), .75);
  const g = group(x, y - air, o.rot || 0, o.sx || 1, o.sy || 1), dy = br, L = LEG[z] + (king ? 0 : 0);
  const topY = -L - h + dy, back = o.back;
  // 披风
  if (king) g.spr('cape', 0, -1 + dy, { ...ex, sy: h > 20 ? 1 : .9 });
  // 脚
  const boot = foe ? 'boot_foe' : king ? 'boot_king' : 'boot', kick = o.dangle ? Math.sin(t * 15 + ph) * 3 : 0;
  for (const k of [-1, 1]) { const lx = k * (w / 2 - 4), up = wk ? Math.max(0, step * k) * 3 : 0, a = o.dangle ? k * kick : 0; g.line(lx, -L, lx + a, -3 - up + (o.dangle ? 2 : 0), 2, o.mono || (foe ? C.r0 : king ? C.p1 : C.w1), o.top); g.spr(boot, lx + a + 1, -up + (o.dangle ? 2 : 0), { ...ex, ax: 3, flip: k < 0 && 0 }) }
  // 兵器那只手（在身子后面伸出来）
  const side = foe ? -1 : 1, A = foe ? FARM[z >= 3 ? 2 : r <= 4 ? 0 : r <= 7 ? 1 : 2] : king ? KARM[c.s] : ARM[c.s], hx = side * (o.tuck || w / 2 + 3), hy = topY + (z === 0 ? 7 : 9), swing = o.arm || 0; // tuck＝兵器收在肩膀边上（画在牌面里用）
  const tip = o.nohand ? null : (() => { const kind = foe && c.k === 1 ? { w: 'needle', ax: 2, ay: 14 } : foe && c.k === 2 ? { w: 'cracker', ax: 5, ay: 9, fire: 2 } : A; g.line(side * (w / 2 - 1), topY + 4, hx, hy, 3, o.mono || C.ink, o.top); g.line(side * (w / 2 - 1), topY + 4, hx, hy, 1, o.mono || (foe ? C.z1 : king ? C.p2 : C.s1), o.top); g.spr(kind.w, hx, hy, { ...ex, ax: kind.ax, ay: kind.ay, rot: swing, map: map || (king || !foe ? null : null) }); g.spr(foe ? 'hand_foe' : 'hand', hx, hy + 2, { ...ex, ax: 2 }); return kind })();
  // 身子
  g.spr(back ? body(r, 0, 'k') : foe ? body(r, c.k === 1 || c.k === 2 ? c.k : 0, 'f') : o.plain ? body(r, c.s, 'p') : body(r, c.s, 'u'), 0, -L + dy, ex);
  const bx0 = -w / 2, tr = foe || back || o.mono ? 0 : c.t;
  // 伤了几成，牌面就从上往下暗几成
  if (o.hurt > .04 && !foe && !back && !map && !o.mono) g.spr(body(r, c.s, 'u'), 0, -L + dy, { ...ex, map: WORN, cut: [1, 1, w - 1, 1 + Math.max(1, Math.min(h - 3, Math.round((h - 2) * o.hurt)))] });
  // 牌角一个个撕掉，越重越多；点数和花色要留着，凑顺子还得看
  if (o.hurt > .15 && !map && !o.mono) { const n = o.hurt > .7 ? 3 : o.hurt > .4 ? 2 : 1, red = foe ? C.r3 : C.he, q = z === 0 ? 4 : 5; for (let k = 0; k < n; k++) { const e = k === 2 ? -1 : 1, ex1 = e > 0 ? w / 2 - 1 : -w / 2, v = k === 1 ? 1 : -1, y0 = k === 1 ? topY : topY + h - 1; for (let j = 0; j <= q; j++) { const d = q - j - (j === 2 ? 1 : 0); if (d < 0) continue; g.line(ex1, y0 + v * j, ex1 - e * d, y0 + v * j, 1, C.ink, o.top); if (j > 0 && j < q) g.line(ex1 - e * (d + 1), y0 + v * j, ex1 - e * (d + 1), y0 + v * j, 1, red, o.top) } } }
  // 老兵：升过几点就别几颗金扣子
  if (c.up && !foe && !king && !map && !o.mono) for (let k = 0; k < Math.min(3, c.up); k++) { const p = g.at(w / 2 - 3 - k * 3, topY + 2); D.px(p[0], p[1], C.g1, o.top); D.px(p[0], p[1] + 1, C.g0, o.top) }
  if (tr === 2) { const box = (d, a, b) => { const xl = bx0 - d, xr = -bx0 - 1 + d, yt = topY - d, yb = topY + h - 1 + d; g.line(xl, yt, xr, yt, 1, a, o.top); g.line(xl, yt, xl, yb, 1, a, o.top); g.line(xr, yt, xr, yb, 1, b, o.top); g.line(xl, yb, xr, yb, 1, b, o.top) }; box(2, C.ink, C.ink); box(1, C.m2, C.m1) } // 硬皮：牌外头包一圈铁边，比别人大一圈。别画到牌面上：盖住点数，9 看着像 4
  if (tr === 5) g.spr('cracker', bx0 + 1, topY + h + 1, { ...ex, sc: .8 }); // 爆竹：腰上挂着炮仗
  if (tr === 6) { const p = g.at(w / 2 - 1, topY + h - 1); D.rect(p[0] - 1, p[1] - 6, 4, 6, C.yel, o.top); D.rect(p[0], p[1] - 5, 2, 3, C.c1, o.top) } // 命硬：贴着护身符，一半挂在牌外面，别挡花色
  if (tr === 1) for (const k of [-1, 1]) { const p = g.at(k * (w / 2 - 4) + k * 4, -4); D.line(p[0], p[1], p[0] + k * 3, p[1] - 3 + (step > 0 ? 1 : 0), 1, C.p2, o.top); D.line(p[0], p[1] + 1, p[0] + k * 3, p[1] - 1, 1, C.p2, o.top) } // 快手：脚上长小翅膀
  // 另一只手
  if (!o.nohand) { const bx = -side * (w / 2 + 2), by = topY + (z === 0 ? 7 : 9); g.line(-side * (w / 2 - 1), topY + 4, bx, by, 3, o.mono || C.ink, o.top); g.line(-side * (w / 2 - 1), topY + 4, bx, by, 1, o.mono || (foe ? C.z1 : king ? C.p2 : C.s1), o.top); if (tr === 3) g.spr('dagger', bx, by, { ...ex, ax: 3, ay: 10, rot: -swing }); else if (!foe && !king && A.b) g.spr(A.b, bx - (A.b === 'bag' ? 1 : 2), by + (A.b === 'bag' ? 9 : 5), ex); g.spr(foe ? 'hand_foe' : 'hand', bx, by + 2, { ...ex, ax: 2 }) }
  // 头
  const hb = topY + (z < 2 || king ? 2 : 1), // 大个子的头抬高一格，下巴别贴着胸口的字
     f = o.face || (Math.sin(t * .9 + ph * 3) > .985 ? 'blink' : 'idle');
  if (king) {
    const ky = hb + (c.s === 1 ? 5 : 3); g.spr('king' + c.s, 0, ky, { ...ex, ay: 14 }); g.spr('kf_' + f, 0, ky - 7, { ...ex, ay: 7 }); if (c.s === 3 && f !== 'dead') g.spr('patch', 2, ky - 8, { ...ex, ay: 4 });
    if (!o.nocrown) g.spr('crown', 0, ky - 11, { ...ex, map: map || SUIT[c.s] });
  } else if (foe) {
    g.spr(back ? 'head_back' : 'head_foe', 0, hb, ex); if (!back) g.spr(f === 'dead' ? 'f_foedead' : f === 'hurt' ? 'f_foehurt' : f === 'fierce' ? 'f_foemad' : 'f_foe', 0, hb, { ...ex, top: o.mono ? 0 : f === 'dead' || f === 'hurt' ? 0 : 1 });
    const fl = Math.round(Math.sin(t * 5 + ph)); g.line(5, hb - 6, 9, hb - 5 + fl, 2, o.mono || (map ? C.wht : C.c1), o.top); g.line(5, hb - 5, 8, hb - 3 + fl, 1, o.mono || (map ? C.wht : C.c0), o.top);
  } else {
    if (r === 12) g.spr('hairQ', 0, hb + 1, ex); g.spr('head', 0, hb, ex); if (tr === 4) g.spr('mask', 0, hb, ex); g.spr('f_' + (FACE[f] ? f : 'idle'), 0, hb, ex);
    if (r === 12) g.spr('hatQ', 0, hb - 7, { ...ex, map: map || SUIT[c.s] }); else if (r === 11) g.spr('hatJ', 0, hb - 6, { ...ex, map: map || SUIT[c.s] }); else g.spr('hat' + c.s, 0, hb - 6, ex);
  }
  // 火柴头上的火苗：自己发亮
  if (tip && tip.fire && !o.mono) { const q = g.at(hx, hy), a = (o.rot || 0) + swing, len = tip.fire === 1 ? tip.ay - 1 : 9, fx = q[0] + Math.sin(a) * len + (tip.fire === 2 ? 2 : 0), fy = q[1] - Math.cos(a) * len; return { fire: [fx, fy, tip.fire] } }
  return {};
}
// 火苗：一团抖动的火，返回后由外面打光
function flame(x, y, t, sc = 1) { const k = Math.floor(t * 11) % 3; D.spr('flame', x + (k === 1 ? 1 : 0), y + 1, { top: 1, sc: sc * [1, .9, 1.1][k], flip: k === 2 }) }
root.Soldier = { draw, flame, shadow, body, size, str, BW, BH, LEG, SUIT, FLASH, DARK, LITE, TINT, group, hash, digits: (t, x, y, c, ol) => { t = String(t); let X = x; if (ol) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) num(t, x + a, y + b, ol); num(t, X, y, c) }, numW: t => { let w = 0; for (const ch of String(t)) w += ch === '.' ? 3 : 6; return w - 1 } };
function num(t, x, y, c) { for (const ch of t) { if (ch === '×') { for (let k = 0; k < 5; k++) { D.px(x + k, y + 2 + k, c, 1); D.px(x + 4 - k, y + 2 + k, c, 1) } } else if (ch === '.') { D.rect(x, y + 7, 2, 2, c, 1); x -= 3 } else if (D.has('n' + ch)) D.spr('n' + ch, x, y, { ax: 0, ay: 0, top: 1, mono: c }); x += 6 } } // × 和小数点是现点的
})(window);
