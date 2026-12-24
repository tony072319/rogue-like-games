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
function cardImg(c) {
  const k = c.r === 13, tr = c.t ? 1 : 0, n = 'card' + c.r + '_' + c.s + '_' + tr; if (D.has(n)) return n;
  return D.make(n, UI.CW, UI.CH, p => {
    const w = UI.CW, h = UI.CH, col = C[S.DARK[c.s]], bot = tr ? 24 : 34, x0 = 10, x1 = w - 4, y0 = 3;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const cx = Math.min(x, w - 1 - x), cy = Math.min(y, h - 1 - y); if (cx + cy < 2 && !(cx === 1 && cy === 1) && cx + cy === 0) continue; p(x, y, cx === 0 || cy === 0 ? C.ink : x === 1 || y === 1 ? C.p2 : x === w - 2 || y === h - 2 ? C.p0 : C.p1) }
    // 半身像的底：花色的浅色往深色过渡
    const [a, b] = BG[c.s]; for (let y = y0; y <= bot; y++) for (let x = x0; x <= x1; x++) { const e = x === x0 || x === x1 || y === y0 || y === bot, u = (y - y0) / (bot - y0); p(x, y, e ? (k ? C.g1 : C.ink) : ((x + y) % 2 ? u > .35 : u > .8) ? C[b] : C[a]) }
    const cut = [x0 + 1, y0 + 1, x1 - 1, bot - 1], cx = (x0 + x1) >> 1, by = bot - (tr ? 1 : 5);
    for (let y = by - 3; y < bot; y++) for (let x = cx - 6; x <= cx + 6; x++) if (x > x0 && x < x1) p(x, y, x === cx - 6 || x === cx + 6 || y === by - 3 ? C.ink : y === by - 2 ? C.p2 : C.p1); // 肩膀
    if (k) { stamp(p, 'king' + c.s, cx - 6, by - 14 + (c.s === 1 ? 3 : 1), null, cut); stamp(p, 'kf_idle', cx - 6, by - 14 + (c.s === 1 ? 3 : 1), null, cut); if (c.s === 3) stamp(p, 'patch', cx, by - 10, null, cut); stamp(p, 'crown', cx - 7, by - 18 + (c.s === 1 ? 2 : 0), S.SUIT[c.s], cut) }
    else { const hy = by - 11; if (c.r === 12) stamp(p, 'hairQ', cx - 6, hy - 1, null, cut); stamp(p, 'head', cx - 5, hy, null, cut); stamp(p, 'f_idle', cx - 5, hy, null, cut); const hat = c.r === 12 ? 'hatQ' : c.r === 11 ? 'hatJ' : 'hat' + c.s; stamp(p, hat, cx - 6, hy + 9 - (c.r === 12 ? 7 : 6) - D.mas(hat).h, c.r > 10 ? S.SUIT[c.s] : null, cut) }
    const s = S.str(c.r); if (s === '10') { stamp1(p, 'n1', 1, 4, col); stamp1(p, 'n0', 5, 4, col) } else stamp1(p, 'n' + s, 3, 4, col); stamp(p, 'sip' + c.s, 3, 15); if (k) { for (let x = 2; x < w - 2; x++) { p(x, 1, C.g1); p(x, h - 2, C.g1) } for (let y = 2; y < h - 2; y++) { p(1, y, C.g1); p(w - 2, y, C.g1) } }
    if (!tr) { stamp(p, 'sip' + c.s, 3, 28) }
  });
}
function stamp1(p, n, x, y, c) { const m = D.mas(n); for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) if (m.d[j * m.w + i]) p(x + i, y + j, c) }
function backImg() { return D.make('cardback', UI.CW, UI.CH, p => { const w = UI.CW, h = UI.CH; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const cx = Math.min(x, w - 1 - x), cy = Math.min(y, h - 1 - y); if (cx + cy === 0) continue; const e = Math.min(cx, cy); p(x, y, e === 0 ? C.ink : e === 1 ? C.p2 : e === 2 ? C.p0 : (x + y) % 4 === 0 || (x - y + 40) % 4 === 0 ? C.c2 : C.c0) } }) }
// (x,y)＝牌的底边正中
UI.card = (c, x, y, o = {}) => {
  const top = o.low ? 0 : 1, sx = o.sx == null ? 1 : o.sx, f = o.back ? backImg() : cardImg(c), map = o.dead ? GRAY : o.map || null, e = { top, ax: UI.CW / 2, ay: UI.CH, rot: o.rot || 0, sx, sc: o.sc || 1, map, mono: o.mono, melt: o.melt };
  if (o.shadow) D.dith(x - 13, y - 1, 27, 3, C.blk, .5, top);
  D.spr(f, x, y, e);
  if (!o.back && c.t && sx > .6 && !o.rot && (o.sc || 1) === 1 && !o.melt) { const nm = root.Rules.TRAIT[c.t].name, cut = o.vis && o.vis < 27; D.text(cut ? nm[0] : nm, cut ? x - 14 + (o.vis >> 1) : x, y - 13, o.dead ? C.gry : C.c1, 0, 1, .5) } // 牌挤在一起，只露半张：本事只写头一个字
  if (o.sel) { const w = UI.CW + 2, h = UI.CH + 2, X = Math.round(x - w / 2), Y = Math.round(y - h + 1); D.rect(X + 1, Y, w - 2, 1, C.yel, 1); D.rect(X + 1, Y + h - 1, w - 2, 1, C.yel, 1); D.rect(X, Y + 1, 1, h - 2, C.yel, 1); D.rect(X + w - 1, Y + 1, 1, h - 2, C.yel, 1) }
};
// 撕开的半张牌：k＝-1 左半、1 右半
UI.half = (c, x, y, k, rot, u) => D.spr(cardImg(c), x, y, { top: 1, rot, sc: .7, ax: k < 0 ? UI.CW * .28 : UI.CW * .72, ay: UI.CH / 2, cut: k < 0 ? [0, 0, UI.CW / 2 + 1, UI.CH] : [UI.CW / 2, 0, UI.CW, UI.CH], melt: u > .6 ? (u - .6) * 2.5 : 0 });
UI.back = (x, y, o = {}) => UI.card({ r: 2, s: 0 }, x, y, { ...o, back: 1 });
// 老K 的头像（带皇冠），底边正中
UI.kface = (s, x, y, o = {}) => { const e = { top: 1, map: o.map, rot: o.rot || 0 }, d = s === 1 ? 2 : 0; D.spr('king' + s, x, y + d, { ...e, ay: 14, ax: 6 }); if (!o.rot) D.spr('kf_' + (o.face || 'idle'), x, y - 7 + d, { ...e, ay: 7, ax: 6 }); if (s === 3 && o.face !== 'dead' && !o.rot) D.spr('patch', x + 2, y - 8, { ...e, ay: 4, ax: 2 }); if (!o.nocrown) D.spr('crown', x, y - 11 + d, { ...e, ax: 7, map: o.map || S.SUIT[s] }) };
UI.head = (c, x, y, o = {}) => { if (c.r === 13) return UI.kface(c.s, x, y, o); const e = { top: 1, map: o.map }; if (c.r === 12) D.spr('hairQ', x, y + 1, { ...e, ax: 6 }); D.spr('head', x, y, { ...e, ax: 5 }); D.spr('f_' + (o.face || 'idle'), x, y, { ...e, ax: 5 }); const h = c.r === 12 ? 'hatQ' : c.r === 11 ? 'hatJ' : 'hat' + c.s; D.spr(h, x, y - (c.r === 12 ? 7 : 6), { ...e, ax: 6, map: o.map || (c.r > 10 ? S.SUIT[c.s] : null) }) };
// 小黑牌：没露面的怪
UI.chip = (f, x, y, o = {}) => { const s = f.boss ? 'A' : S.str(f.r), w = s === '10' ? 13 : 9; D.rect(x, y, w, 13, C.blk, 1); D.rect(x + 1, y + 1, w - 2, 11, o.hot ? C.dred : C.r1, 1); D.rect(x + 1, y + 1, w - 2, 1, o.hot ? C.red : C.r3, 1); if (s === '10') { stampT('n1', x + 1, y + 2, C.rn); stampT('n0', x + 6, y + 2, C.rn) } else stampT('n' + s, x + 2, y + 2, f.boss ? C.grn : C.rn); if (f.k && !f.boss) D.rect(x + 1, y + 12, w - 2, 1, f.k === 1 ? C.ice : C.org, 1); return w };
const stampT = (n, x, y, c) => D.spr(n, x, y, { ax: 0, ay: 0, top: 1, mono: c }); UI.stampT = stampT;
// 说话：左边老K 的头，右边一个纸框
UI.say = (s, text, x, y, w, o = {}) => { const ls = D.wrap(text, w - 42), h = Math.max(26, ls.length * 13 + 8), bob = Math.sin(t * 6) > 0 && o.talk ? 1 : 0; UI.paper(x + 24, y, w - 24, h); D.px(x + 23, y + 12, C.ink, 1); D.rect(x + 22, y + 11, 3, 3, C.ink, 1); D.rect(x + 23, y + 12, 3, 1, C.p1, 1); if (s === 'joker') { if (o.face) o.face(x + 11, y + 22 - bob) } else UI.kface(s, x + 11, y + 22 - bob, { face: o.face || 'idle' }); ls.forEach((l, i) => D.text(l, x + 32, y + 4 + i * 13 + (ls.length === 1 ? 3 : 0), C.ink, 0)); return h };
// 没有头像的话框，底下一个尖角指着说话的人
UI.bubble = (text, x, y, w, tx) => { const ls = D.wrap(text, w - 16), h = ls.length * 13 + 7; UI.paper(x, y, w, h); for (let j = 0; j < 5; j++) { D.rect(tx - 5 + j, y + h - 1 + j, 11 - j * 2, 1, C.ink, 1); if (j < 4) D.rect(tx - 4 + j, y + h - 1 + j, 9 - j * 2, 1, C.p1, 1) } ls.forEach((l, i) => D.text(l, x + 6, y + 3 + i * 13, C.ink, 0)); return h };
UI.sayH = (text, w) => Math.max(26, D.wrap(text, w - 42).length * 13 + 8);
UI.shade = u => D.dith(0, 0, D.W, D.H, C.blk, u, 1);
root.UI = UI;
})(window);
