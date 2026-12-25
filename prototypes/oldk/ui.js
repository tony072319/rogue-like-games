'use strict';
// 各个画面共用的小零件：牌、按钮、木牌子、老K 一排、说话的框。每帧重画，按钮的位置当场记下来给手指用。
(function (root) {
const D = root.Draw, C = D.C, S = root.Soldier;
let hits = [], down = null, hover = null, t = 0;
const inb = (h, x, y) => x >= h.x - h.pad && y >= h.y - h.pad && x < h.x + h.w + h.pad && y < h.y + h.h + h.pad;
const UI = {
  begin(dt) { hits = []; t += dt }, wipe() { hits = [] }, get t() { return t },
  area(id, x, y, w, h, pad = 0, data) { hits.push({ id, x, y, w, h, pad, data }) },
  at(x, y) { for (let i = hits.length - 1; i >= 0; i--) if (inb(hits[i], x, y)) return hits[i]; return null },
  press(id) { down = id }, hover(id) { hover = id }, get downId() { return down }, get hits() { return hits },
};
// 灰掉：死掉的牌
const GRAY = new Uint8Array(256); { const lv = [[0, C.ink], [45, C.dk2], [80, C.dgry], [130, C.gry], [190, C.t1], [230, C.t2]]; root.ART.K.forEach((k, i) => { const h = root.ART.PAL[k][1], v = [1, 3, 5].reduce((a, j, q) => a + parseInt(h.slice(j, j + 2), 16) * [.3, .59, .11][q], 0); let c = C.ink; for (const [a, b] of lv) if (v >= a) c = b; GRAY[i + 1] = c }) } UI.GRAY = GRAY;

// ---- 木牌子和纸条 ----
UI.panel = (x, y, w, h, o = {}) => { x = Math.round(x); y = Math.round(y); const c = o.c || C.dk, ln = o.ln || C.ln; D.rect(x + 1, y, w - 2, h, C.blk, 1); D.rect(x, y + 1, w, h - 2, C.blk, 1); D.rect(x + 1, y + 1, w - 2, h - 2, ln, 1); D.rect(x + 2, y + 2, w - 4, h - 4, c, 1); if (!o.flat) { D.px(x + 1, y + 1, C.blk, 1); D.px(x + w - 2, y + 1, C.blk, 1); D.px(x + 1, y + h - 2, C.blk, 1); D.px(x + w - 2, y + h - 2, C.blk, 1) } };
UI.paper = (x, y, w, h) => { x = Math.round(x); y = Math.round(y); D.rect(x + 1, y, w - 2, h, C.ink, 1); D.rect(x, y + 1, w, h - 2, C.ink, 1); D.rect(x + 1, y + 1, w - 2, h - 2, C.p1, 1); D.rect(x + 2, y + 1, w - 4, 1, C.p2, 1); D.rect(x + 2, y + h - 2, w - 4, 1, C.p0, 1) };
// 按钮：红漆木牌，按下去会沉
UI.button = (id, x, y, w, h, label, o = {}) => {
  x = Math.round(x); y = Math.round(y); const dn = down === id && !o.off, hv = hover === id && !o.off, q = dn ? 2 : 0, st = o.off ? [C.dk2, C.dgry, C.dk, C.gry] : o.kind === 'dark' ? [C.dk2, C.ln, C.dk, C.wht] : o.kind === 'gold' ? [C.g1, C.g2, C.g0, C.ink] : [C.c1, C.c2, C.c0, C.g2];
  D.rect(x + 1, y + 2, w - 2, h, C.blk, 1); D.rect(x, y + 3, w, h - 2, C.blk, 1);
  D.rect(x + 1, y + q, w - 2, h, C.blk, 1); D.rect(x, y + 1 + q, w, h - 2, C.blk, 1); D.rect(x + 1, y + 1 + q, w - 2, h - 2, st[2], 1); D.rect(x + 1, y + 1 + q, w - 2, h - 4, st[0], 1); D.rect(x + 2, y + 1 + q, w - 4, 1, st[1], 1);
  if (!o.kind && !o.off) { D.rect(x + 3, y + 3 + q, w - 6, 1, C.g0, 1); D.rect(x + 3, y + h - 6 + q, w - 6, 1, C.g0, 1); D.rect(x + 3, y + 3 + q, 1, h - 8, C.g0, 1); D.rect(x + w - 4, y + 3 + q, 1, h - 8, C.g0, 1) }
  if (hv && !dn) D.rect(x + 2, y + 2 + q, w - 4, 1, C.wht, 1);
  if (o.glow && !dn) { const k = (t * 40 | 0) % (w + 40) - 20; for (let j = 0; j < h - 4; j++) { const xx = x + k - j * .5; for (let i = 0; i < 4; i++) if (xx + i > x + 2 && xx + i < x + w - 3) D.px(xx + i, y + 2 + j, st[1], 1) } }
  const z = o.z || 1; D.text(label, x + w / 2, y + q + Math.round((h - 12 * z) / 2) - (z > 1 ? 1 : 0), o.off ? C.gry : o.ink || st[3], o.kind === 'gold' ? 0 : C.blk, z, .5);
  if (!o.off || o.tap) UI.area(id, x, y, w, h, o.pad == null ? 3 : o.pad, o.data);
};
// ---- 一张平放的牌：28×38。左边一条是点数和花色，右边是这个兵的半身像 ----
UI.CW = 28; UI.CH = 38;
const stamp = (p, n, x, y, map, cut) => { const m = D.mas(n); for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) { const e = m.d[j * m.w + i]; if (!e) continue; const X = x + i, Y = y + j; if (cut && (X < cut[0] || Y < cut[1] || X > cut[2] || Y > cut[3])) continue; p(X, Y, map ? map[e] || e : e) } };
const BG = [['sl', 'sp'], ['hl', 'he'], ['cg', 'cb'], ['dl', 'di']];
// 牌面就是要站起来的那个兵。左边一条纸写点数和花色，字要大：牌挤在一起，露出来的就是这一条
const TAG = 13; // 这一条多宽
function cardImg(c) {
  const k = c.r === 13, tr = c.t || 0, up = Math.min(3, c.up || 0), n = 'card' + c.r + '_' + c.s + '_' + tr + '_' + up; if (D.has(n)) return n;
  const w = UI.CW, h = UI.CH, W = w - 4, H = (tr ? 24 : h - 3) - 2 + 1, [a, b] = BG[c.s], tall = S.LEG[S.size(c.r)] + S.BH[S.size(c.r)] + (k ? 21 : c.r > 10 ? 18 : 16);
  const pic = D.snap('por' + n, W, H, () => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = y / 33; D.px(x, y, ((x + y) % 2 ? u > .3 : u > .75) ? C[b] : C[a]) }
    S.draw({ r: c.r, s: c.s, t: tr, up, id: 1 }, TAG + 4, tr ? tall : k ? tall - 3 : c.r > 10 ? tall - 3 : Math.max(33, tall + 1), { t: 0, still: 1, face: 'idle', tuck: k ? 9 : 8, plain: 1 });
  });
  return D.make(n, w, h, p => {
    const col = C[S.DARK[c.s]], m = D.mas(pic), ed = k ? C.g1 : C.ink;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const cx = Math.min(x, w - 1 - x), cy = Math.min(y, h - 1 - y); if (cx + cy === 0) continue; p(x, y, cx === 0 || cy === 0 ? C.ink : x === 1 || y === 1 ? (k ? C.g2 : C.p2) : x === w - 2 || y === h - 2 ? (k ? C.g0 : C.p0) : C.p1) }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) p(x + 2, y + 2, m.d[y * W + x]);
    if (tr) for (let x = 2; x < w - 2; x++) p(x, 2 + H, ed);
    const b1 = tr ? 2 + H : h - 3; for (let y = 2; y <= b1; y++) for (let x = 2; x <= TAG; x++) if (!(tr && y === b1)) p(x, y, x === TAG ? ed : C.p1);
    const t = S.str(c.r); stamp1(p, 'N' + t, t === '10' ? 3 : 4, 4, col); stamp(p, 'pip' + c.s, 4, 17);
  });
}
function stamp1(p, n, x, y, c) { const m = D.mas(n); for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) if (m.d[j * m.w + i]) p(x + i, y + j, c) }
function backImg() { return D.make('cardback', UI.CW, UI.CH, p => { const w = UI.CW, h = UI.CH; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const cx = Math.min(x, w - 1 - x), cy = Math.min(y, h - 1 - y); if (cx + cy === 0) continue; const e = Math.min(cx, cy); p(x, y, e === 0 ? C.ink : e === 1 ? C.p2 : e === 2 ? C.p0 : (x + y) % 4 === 0 || (x - y + 40) % 4 === 0 ? C.c2 : C.c0) } }) }
// (x,y)＝牌的底边正中
UI.card = (c, x, y, o = {}) => {
  const top = o.low ? 0 : 1, sx = o.sx == null ? 1 : o.sx, f = o.back ? backImg() : cardImg(c), map = o.dead ? GRAY : o.map || null, e = { top, ax: UI.CW / 2, ay: UI.CH, rot: o.rot || 0, sx, sc: o.sc || 1, map, mono: o.mono, melt: o.melt };
  if (o.shadow) D.dith(x - 13, y - 1, 27, 3, C.blk, .5, top);
  D.spr(f, x, y, e);
  if (!o.back && c.t && sx > .6 && !o.rot && (o.sc || 1) % 1 === 0 && !o.melt) { const nm = root.Rules.TRAIT[c.t].name, cut = o.vis && o.vis < 27, z = o.sc || 1; D.text(cut ? nm[0] : nm, cut ? x - 14 + (o.vis >> 1) : x, y - 13 * z, o.dead ? C.gry : o.low ? C.c0 : C.c1, 0, z, .5) } // 牌挤在一起，只露半张：本事只写头一个字
  if (o.sel) { const w = UI.CW + 2, h = UI.CH + 2, X = Math.round(x - w / 2), Y = Math.round(y - h + 1); D.rect(X + 1, Y, w - 2, 1, C.yel, 1); D.rect(X + 1, Y + h - 1, w - 2, 1, C.yel, 1); D.rect(X, Y + 1, 1, h - 2, C.yel, 1); D.rect(X + w - 1, Y + 1, 1, h - 2, C.yel, 1) }
};
// 撕开的半张牌：k＝-1 左半、1 右半
UI.half = (c, x, y, k, rot, u, z) => D.spr(cardImg(c), x, y, { top: 1, rot, sc: z || .7, ax: k < 0 ? UI.CW * .28 : UI.CW * .72, ay: UI.CH / 2, cut: k < 0 ? [0, 0, UI.CW / 2 + 1, UI.CH] : [UI.CW / 2, 0, UI.CW, UI.CH], melt: u > .6 ? (u - .6) * 2.5 : 0 });
// 牌堆里的小牌背：17×24，原样大小画的
const sback = () => D.make('smallback', 17, 24, p => { for (let y = 0; y < 24; y++) for (let x = 0; x < 17; x++) { const cx = Math.min(x, 16 - x), cy = Math.min(y, 23 - y), e = Math.min(cx, cy); if (cx + cy === 0) continue; p(x, y, e === 0 ? C.ink : e === 1 ? (x === 1 || y === 1 ? C.p2 : C.p0) : (x + y) % 4 === 0 || (x - y + 40) % 4 === 0 ? C.c2 : C.c0) } });
UI.sback = (x, y) => D.spr(sback(), x, y, { top: 1, ax: 8, ay: 24 });
UI.back = (x, y, o = {}) => UI.card({ r: 2, s: 0 }, x, y, { ...o, back: 1 });
// 老K 的头像（带皇冠），底边正中
UI.kface = (s, x, y, o = {}) => { const e = { top: 1, map: o.map, rot: o.rot || 0 }, d = s === 1 ? 2 : 0; D.spr('king' + s, x, y + d, { ...e, ay: 14, ax: 6 }); if (!o.rot) D.spr('kf_' + (o.face || 'idle'), x, y - 7 + d, { ...e, ay: 7, ax: 6 }); if (s === 3 && o.face !== 'dead' && !o.rot) D.spr('patch', x + 2, y - 8, { ...e, ay: 4, ax: 2 }); if (!o.nocrown) D.spr('crown', x, y - 11 + d, { ...e, ax: 7, map: o.map || S.SUIT[s] }) };
UI.head = (c, x, y, o = {}) => { if (c.r === 13) return UI.kface(c.s, x, y, o); const e = { top: 1, map: o.map }; if (c.r === 12) D.spr('hairQ', x, y + 1, { ...e, ax: 6 }); D.spr('head', x, y, { ...e, ax: 5 }); D.spr('f_' + (o.face || 'idle'), x, y, { ...e, ax: 5 }); const h = c.r === 12 ? 'hatQ' : c.r === 11 ? 'hatJ' : 'hat' + c.s; D.spr(h, x, y - (c.r === 12 ? 7 : 6), { ...e, ax: 6, map: o.map || (c.r > 10 ? S.SUIT[c.s] : null) }) };
// 小黑牌：没露面的怪
UI.chip = (f, x, y, o = {}) => { const s = f.boss ? 'A' : S.str(f.r), w = s === '10' ? 13 : 9; D.rect(x, y, w, 13, C.blk, 1); D.rect(x + 1, y + 1, w - 2, 11, o.hot ? C.dred : C.r1, 1); D.rect(x + 1, y + 1, w - 2, 1, o.hot ? C.red : C.r3, 1); if (s === '10') { stampT('n1', x + 1, y + 2, C.rn); stampT('n0', x + 6, y + 2, C.rn) } else stampT('n' + s, x + 2, y + 2, f.boss ? C.grn : C.rn); if (f.k) D.rect(x + 1, y + 12, w - 2, 1, f.k === 1 ? C.ice : C.org, 1); return w };
const stampT = (n, x, y, c) => D.spr(n, x, y, { ax: 0, ay: 0, top: 1, mono: c }); UI.stampT = stampT;
// 说话的条：一整块纸，左边一格嵌着说话的人，右边最多两行字。ls 每行是 [[字, 颜色]…]；全场说话、看牌都用它
UI.strip = (head, ls, x, y, w, h) => {
  x = Math.round(x); y = Math.round(y); UI.paper(x, y, w, h); D.rect(x + 2, y + 2, 24, h - 4, C.w1, 1); D.rect(x + 2, y + 2, 24, 1, C.w0, 1); D.rect(x + 26, y + 2, 1, h - 4, C.p0, 1); head(x + 14, y + h - 5);
  const n = ls.length, y0 = y + Math.round((h - n * 13) / 2); ls.forEach((l, i) => { let X = x + 32; for (const s of l) { D.text(s[0], X, y0 + i * 13, s[1] || C.ink, 0); X += D.tw(s[0]) } });
};
UI.stripW = w => w - 42; // 里头一行能写多宽
UI.say = (s, text, x, y, w, o = {}) => { const ls = D.wrap(text, UI.stripW(w)), h = Math.max(o.h || 0, ls.length * 13 + 6), bob = Math.sin(t * 6) > 0 && o.talk ? 1 : 0; UI.strip((a, b) => s === 'joker' ? o.face && o.face(a, b - bob) : UI.kface(s, a, b - bob, { face: o.face || 'idle' }), ls.map(l => [[l]]), x, y, w, h); return h };
// 没有头像的话框，底下一个尖角指着说话的人
UI.bubble = (text, x, y, w, tx) => { const ls = D.wrap(text, w - 16), h = ls.length * 13 + 7; UI.paper(x, y, w, h); for (let j = 0; j < 5; j++) { D.rect(tx - 5 + j, y + h - 1 + j, 11 - j * 2, 1, C.ink, 1); if (j < 4) D.rect(tx - 4 + j, y + h - 1 + j, 9 - j * 2, 1, C.p1, 1) } ls.forEach((l, i) => D.text(l, x + 6, y + 3 + i * 13, C.ink, 0)); return h };
UI.sayH = (text, w) => D.wrap(text, UI.stripW(w)).length * 13 + 6;
// ---- 血条：条的长短是剩几成，上面写还剩几点。to＝打完剩几点（要掉的那截画斜纹），was＝刚才还有几点（刚掉的那截发白）----
const BAR = { foe: [C.c0, C.c1, C.c2], us: [C.b0, C.b1, C.b2], boss: [C.dgrn, C.cb, C.cg] };
const ringed = (n, x, y, c) => { const o = { ax: 0, ay: 0, top: 1, mono: C.blk }; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) D.spr(n, x + a, y + b, o); D.spr(n, x, y, { ax: 0, ay: 0, top: 1, mono: c || 0 }) };
UI.bar = (x, y, w, h, o) => {
  const X = Math.round(x - w / 2), W = w - 2, H = h - 2, [bg, on, hi] = BAR[o.kind], px = v => v > 0 ? Math.max(1, Math.round(W * Math.min(1, v / o.max))) : 0, a = px(o.n), b = o.to == null ? a : Math.min(a, px(o.to)), c = Math.max(a, px(o.was || 0));
  D.rect(X, y, w, h, o.ln || C.blk, 1); D.rect(X + 1, y + 1, W, H, bg, 1); D.rect(X + 1 + a, y + 1, c - a, H, C.p2, 1); D.rect(X + 1, y + 1, b, H, on, 1); D.rect(X + 1, y + 1, b, 1, hi, 1);
  const k = Math.floor(t * 10) % 4; for (let j = 0; j < H; j++) for (let i = b; i < a; i++) if ((i + j + k) % 4 < 2) D.px(X + 1 + i, y + 1 + j, on, 1);
  // 字：闪电（先出手） 现在几点 ▸ 打完几点（或者骷髅）
  const n = String(o.n), m = o.die ? null : o.to != null && o.to !== o.n ? String(o.to) : null, ww = (o.bolt ? 7 : 0) + S.numW(n) + (o.die ? 7 + 9 : m ? 7 + S.numW(m) : 0); let p = Math.round(x - ww / 2); const Y = y + Math.round((h - 9) / 2);
  if (o.bolt) { ringed('bolt', p, Y, C.yel); p += 7 }
  S.digits(n, p, Y, o.c || C.wht, C.blk); p += S.numW(n) + 2; if (o.die || m) { D.spr('tri', p, Y + 2, { ax: 0, ay: 0, top: 1, mono: C.p1 }); p += 5; if (o.die) { ringed('skull', p, Y); if (o.red) D.spr('skull', p, Y, { ax: 0, ay: 0, top: 1, map: SKR }) } else S.digits(m, p, Y, o.tc || C.yel, C.blk) }
};
const SKR = D.swap({ wht: 'hl', ink: 'blk' });
// 血条的格子里写一句话
UI.cell = (x, y, w, h, s, c, bg) => { if (bg) { const X = Math.round(x - w / 2); D.rect(X, y, w, h, C.blk, 1); D.rect(X + 1, y + 1, w - 2, h - 2, bg, 1) } D.text(s, x, y, c, bg ? C.blk : 0, 1, .5) };
// 二选一的开关：亮的那半是眼下用的
UI.flip = (id, x, y, a, b, on) => { const w = D.tw(a) + 8, w2 = D.tw(b) + 8, W = w + w2 + 1, h = 15, dn = down === id; D.rect(x + 1, y, W, h, C.blk, 1); D.rect(x, y + 1, W + 2, h - 2, C.blk, 1); [[a, x + 1, w, !on], [b, x + 1 + w + 1, w2, on]].forEach(([s, X, k, up]) => { D.rect(X, y + 1, k, h - 2, up ? C.p1 : dn ? C.ln : C.dk2, 1); D.rect(X, y + 1, k, 1, up ? C.p2 : C.ln, 1); D.text(s, X + k / 2, y + 1, up ? C.ink : C.gry, 0, 1, .5) }); UI.area(id, x, y, W + 2, h, 5); return W + 2 };
UI.flipW = (a, b) => D.tw(a) + D.tw(b) + 19;
UI.shade = u => D.dith(0, 0, D.W, D.H, C.blk, u, 1);
root.UI = UI;
})(window);
