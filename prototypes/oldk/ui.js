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
  const k = c.r >= 13, tr = c.t || 0, up = Math.min(3, c.up || 0), n = 'card' + c.r + '_' + c.s + '_' + tr + '_' + up; if (D.has(n)) return n;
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
    const t = S.str(c.r); stamp1(p, 'N' + t, t === '10' ? 3 : 4, 4, col); stamp(p, 'pip' + c.s, 4, 17); if (c.r > 13) [...String(c.r)].forEach((d, i) => stamp1(p, 'n' + d, 2 + i * 6, 26, C.ink)); // 长过的老K：底下写他现在几点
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
// 说话的条左边那格：兵和怪露半个身子。(x,y) 是那格底边正中往上两格，h 是格子多高
UI.bust = (c, x, y, h, o = {}) => {
  if (c.r >= 13 && !c.foe) return UI.kface(c.s, x, y, o); const z = S.size(c.r), n = ['bust', c.foe ? 'f' + (c.k || 0) : c.s, c.r, c.t || 0, o.face || 'idle', h].join('_');
  if (!D.has(n)) D.snap(n, 24, h, () => S.draw({ r: c.r, s: c.s, t: c.t, foe: c.foe, k: c.k, id: 1 }, 12, Math.max(h - 2, S.LEG[z] + S.BH[z] + (c.r > 10 && !c.foe ? 18 : 15)), { t: 0, still: 1, noshadow: 1, nohand: 1, face: o.face }));
  D.spr(n, x - 12, y + 3 - h, { ax: 0, ay: 0, top: 1 });
};
UI.head = (c, x, y, o = {}) => { if (c.r >= 13) return UI.kface(c.s, x, y, o); const e = { top: 1, map: o.map }; if (c.r === 12) D.spr('hairQ', x, y + 1, { ...e, ax: 6 }); D.spr('head', x, y, { ...e, ax: 5 }); D.spr('f_' + (o.face || 'idle'), x, y, { ...e, ax: 5 }); const h = c.r === 12 ? 'hatQ' : c.r === 11 ? 'hatJ' : 'hat' + c.s; D.spr(h, x, y - (c.r === 12 ? 7 : 6), { ...e, ax: 6, map: o.map || (c.r > 10 ? S.SUIT[c.s] : null) }) };
// 小黑牌：怪来的时候几点。底边一道色：蓝的拿针，橙的拿炮仗。(x,y) 是左上角
UI.chip = (f, x, y) => { const n = String(f.hp), w = S.numW(n) + 4; x = Math.round(x); y = Math.round(y); D.rect(x, y, w, 13, C.blk, 1); D.rect(x + 1, y + 1, w - 2, 11, C.r1, 1); D.rect(x + 1, y + 1, w - 2, 1, C.r3, 1); S.digits(n, x + 2, y + 2, C.rn, C.r0); if (f.k && !f.boss) D.rect(x + 1, y + 11, w - 2, 1, f.k === 1 ? C.ice : C.org, 1); return w };
UI.tag = (f, x, y) => UI.chip(f, x - (S.numW(String(f.hp)) + 4) / 2, y); // 正中对准 x
const stampT = (n, x, y, c) => D.spr(n, x, y, { ax: 0, ay: 0, top: 1, mono: c }); UI.stampT = stampT;
// 说话的条：一整块纸，左边一格嵌着说话的人，右边最多两行字。ls 每行是 [[字, 颜色]…]；全场说话、看牌都用它
UI.strip = (head, ls, x, y, w, h) => {
  x = Math.round(x); y = Math.round(y); UI.paper(x, y, w, h); D.rect(x + 2, y + 2, 24, h - 4, C.w1, 1); D.rect(x + 2, y + 2, 24, 1, C.w0, 1); D.rect(x + 26, y + 2, 1, h - 4, C.p0, 1); head(x + 14, y + h - 5, h - 5);
  const n = ls.length, y0 = y + Math.round((h - n * 13) / 2); ls.forEach((l, i) => { let X = x + 32; for (const s of l) { D.text(s[0], X, y0 + i * 13, s[1] || C.ink, 0); X += D.tw(s[0]) } });
};
UI.sheet = (ls, x, y, w, h) => { UI.paper(x, y, w, h); ls.forEach(([a, c, b], i) => { D.text(a, x + 6, y + 4 + i * 13, c, 0); if (b) D.text(b, x + 34, y + 4 + i * 13, C.ink, 0) }) }; // 一行一样：名字、讲解
UI.stripW = w => w - 42; // 里头一行能写多宽
UI.say = (s, text, x, y, w, o = {}) => { const ls = D.wrap(text, UI.stripW(w)), h = Math.max(o.h || 0, ls.length * 13 + 6), bob = Math.sin(t * 6) > 0 && o.talk ? 1 : 0; UI.strip((a, b) => s === 'joker' ? o.face && o.face(a, b - bob) : UI.kface(s, a, b - bob, { face: o.face || 'idle' }), ls.map(l => [[l]]), x, y, w, h); return h };
// 没有头像的话框，底下一个尖角指着说话的人
UI.bubble = (text, x, y, w, tx) => { const ls = D.wrap(text, w - 16), h = ls.length * 13 + 7; UI.paper(x, y, w, h); for (let j = 0; j < 5; j++) { D.rect(tx - 5 + j, y + h - 1 + j, 11 - j * 2, 1, C.ink, 1); if (j < 4) D.rect(tx - 4 + j, y + h - 1 + j, 9 - j * 2, 1, C.p1, 1) } ls.forEach((l, i) => D.text(l, x + 6, y + 3 + i * 13, C.ink, 0)); return h };
UI.sayH = (text, w) => D.wrap(text, UI.stripW(w)).length * 13 + 6;
// ---- 血条：条的长短是剩几成，上面写还剩几点。to＝打完剩几点（要掉的那截画斜纹），was＝刚才还有几点（刚掉的那截发白）----
const BAR = { foe: [C.xr0, C.c1, C.c2, C.c0], us: [C.n2, C.b1, C.b2, C.b0] }; // 早掉光的、剩下的、亮边、这一下要掉的
const ringed = (n, x, y, c) => { const o = { ax: 0, ay: 0, top: 1, mono: C.blk }; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) D.spr(n, x + a, y + b, o); D.spr(n, x, y, { ax: 0, ay: 0, top: 1, mono: c || 0 }) };
UI.bar = (x, y, w, h, o) => {
  const X = Math.round(x - w / 2), W = w - 2, H = h - 2, [bg, on, hi, lose] = BAR[o.kind], px = v => v > 0 ? Math.max(1, Math.round(W * Math.min(1, v / o.max))) : 0, a = px(o.n), b = o.to == null ? a : Math.min(a, px(o.to)), c = Math.max(a, px(o.was || 0));
  D.rect(X, y, w, h, o.ln || C.blk, 1); D.rect(X + 1, y + 1, W, H, bg, 1); D.rect(X + 1, y + 1, a, H, lose, 1); D.rect(X + 1 + a, y + 1, c - a, H, C.p2, 1); D.rect(X + 1, y + 1, b, H, on, 1); D.rect(X + 1, y + 1, b, 1, hi, 1);
  // 字：闪电（先出手） 现在几点 ▸ 打完几点（或者骷髅）
  const n = String(o.n), m = o.die ? null : o.to != null && o.to !== o.n ? String(o.to) : null, ww = (o.bolt ? 7 : 0) + S.numW(n) + (o.die ? 7 + 9 : m ? 7 + S.numW(m) : 0); let p = Math.round(x - ww / 2); const Y = y + Math.round((h - 9) / 2);
  if (o.bolt) { ringed('bolt', p, Y, C.yel); p += 7 }
  S.digits(n, p, Y, o.c || C.wht, C.blk); p += S.numW(n) + 2; if (o.die || m) { D.spr('tri', p, Y + 2, { ax: 0, ay: 0, top: 1, mono: C.p1 }); p += 5; if (o.die) { ringed('skull', p, Y); if (o.red) D.spr('skull', p, Y, { ax: 0, ay: 0, top: 1, map: SKR }) } else S.digits(m, p, Y, o.tc || C.yel, C.blk) }
};
const SKR = D.swap({ wht: 'hl', ink: 'blk' });
// 血条的格子里写一句话
UI.cell = (x, y, w, h, s, c, bg) => { if (bg) D.rect(Math.round(x - w / 2), y, w, h, bg, 1); D.text(s, x, y, c, 0, 1, .5) };
// 二选一的开关：亮的那半是眼下用的
UI.flip = (id, x, y, a, b, on) => { const w = D.tw(a) + 8, w2 = D.tw(b) + 8, W = w + w2 + 1, h = 15, dn = down === id; D.rect(x + 1, y, W, h, C.blk, 1); D.rect(x, y + 1, W + 2, h - 2, C.blk, 1); [[a, x + 1, w, !on], [b, x + 1 + w + 1, w2, on]].forEach(([s, X, k, up]) => { D.rect(X, y + 1, k, h - 2, up ? C.p1 : dn ? C.ln : C.dk2, 1); D.rect(X, y + 1, k, 1, up ? C.p2 : C.ln, 1); D.text(s, X + k / 2, y + 1, up ? C.ink : C.gry, 0, 1, .5) }); UI.area(id, x, y, W + 2, h, 5); return W + 2 };
UI.flipW = (a, b) => D.tw(a) + D.tw(b) + 19;
// ---- 冲要用的几样 ----
const small = (n, w, h, rows, cs) => D.make(n, w, h, p => rows.forEach((r, y) => [...r].forEach((ch, x) => { if (cs[ch]) p(x, y, C[cs[ch]]) })));
// 鼓：亮的是攒下的
const DR = ['..ooooo..', '.oaaaaao.', 'ogrgrgrgo', 'oRrrrrrro', 'oRrrrrrro', 'oRrrrrrro', 'ogrgrgrgo', '.obbbbbo.', '..ooooo..'];
small('drum1', 9, 9, DR, { o: 'blk', a: 'p2', b: 'p0', r: 'c2', R: 'xr4', g: 'g2' }); small('drum0', 9, 9, DR, { o: 'blk', a: 'n4', b: 'ln', r: 'n2', R: 'n3', g: 'ln' });
// 怪头：后面还排着几个，就写在它旁边
small('foeh', 9, 8, ['.ooooooo.', 'oRRRRRRRo', 'orrrrrrro', 'oddddddoo', 'oyydyydo.', 'oddddddo.', 'oddddddo.', '.oooooo..'], { o: 'blk', R: 'c2', r: 'c1', d: 'z1', y: 'yel' });
// 两个大按钮上的字：放大的小字笔画糊在一起，这两个自己一格一格画
small('w_stay', 24, 22, ['......##....##..........', '..#####.....########....', '.####......###...##.....', '...##.....###...##......', '...##.....############..', '#########.############..', '#########...........##..', '...##...............##..', '..####.....###########..', '..#####....###########..', '.#######............##..', '.#.##.##............##..', '##.##..#..############..', '##.##.....############..', '#..##...................', '...##.........##........', '...##.....#..#.##...##..', '...##....##.##..##...##.', '...##....##.##........##', '...##....#..##.....##.##', '...##.......##....###...', '...##........########...'], { '#': 'wht' });
small('w_go', 24, 22, ['................##......', '................##......', '.##.............##......', '.###............##......', '..###....##############.', '...##....##############.', '.........##.....##...##.', '.........##.....##...##.', '.........##.....##...##.', '.........##.....##...##.', '.........##.....##...##.', '.........##############.', '...##....##############.', '...##...........##......', '..##............##......', '..##............##......', '.###............##......', '.##.............##......', '##..............##......', '................##......', '................##......', '................##......'], { '#': 'wht' });
small('w_bang', 6, 22, ['.####.', '######', '######', '######', '######', '######', '.####.', '.####.', '.####.', '.####.', '..##..', '..##..', '..##..', '..##..', '......', '......', '.####.', '######', '######', '.####.', '......', '......'], { '#': 'wht' });
// 小图放大一倍、斜边磨圆：at(x,y) 取原来那格，p(x,y,颜色) 点新的
UI.smooth = (at, w, h, p) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = at(x, y), u = at(x, y - 1), r = at(x + 1, y), l = at(x - 1, y), d = at(x, y + 1); p(x * 2, y * 2, l === u && l !== d && u !== r ? u : o); p(x * 2 + 1, y * 2, u === r && u !== l && r !== d ? r : o); p(x * 2, y * 2 + 1, d === l && d !== r && l !== u ? l : o); p(x * 2 + 1, y * 2 + 1, r === d && r !== u && d !== l ? d : o) } };
// 开冲那一下砸下来的“冲！”：手画的字放大一倍，金脸、厚底、黑边。(x,y) 是上沿正中，返回宽
UI.stamp = (x, y) => {
  const n = 'w_charge', W = 70, H = 51; if (!D.has(n)) {
    const m = new Uint8Array(W * H), g = [D.mas('w_go'), D.mas('w_bang')]; g.forEach((a, k) => UI.smooth((x, y) => x < 0 || y < 0 || x >= a.w || y >= a.h ? 0 : a.d[y * a.w + x], a.w, a.h, (x, y, v) => { if (v) m[(y + 2) * W + x + 2 + k * 52] = 1 }));
    const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && m[y * W + x], ed = (x, y) => on(x, y) || on(x, y - 1) || on(x, y - 2) || on(x, y - 3);
    D.make(n, W, H, p => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let c = 0; if (on(x, y)) c = !on(x, y - 1) ? C.l3 : !on(x, y + 1) ? C.g0 : y > 26 || y > 22 && (x + y) % 2 ? C.or2 : C.yel; else if (ed(x, y)) c = C.w0; else for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) if (i * i + j * j < 6 && ed(x + i, y + j)) c = C.blk; if (c) p(x, y, c) } });
  }
  D.spr(n, x, y, { ax: W / 2, ay: 0, top: 1 }); return W;
};
UI.drum = (x, y, on) => D.spr(on ? 'drum1' : 'drum0', x, y, { ax: 0, ay: 0, top: 1 });
UI.x = m => '×' + (Math.round(m * 100) / 100); // 倍数怎么写：×3、×4.5
// ×几 的金牌子，挂在血条底下；(x,y) 是左上角。越大越烫。o.add：前头接一截蓝的“+几点”，先加后乘；o.w：最多这么宽，摆不下先收两边的空，还不行就不写加几点
UI.plate = (x, y, m, o = {}) => {
  if (o.add) { const a = '+' + o.add, wm = m === 1 ? 0 : UI.plateW(m), n = S.numW(a), g = !o.w || n + 4 + wm <= o.w - 2 ? 2 : 1, k = n + g * 2; if (!wm || !o.w || k + wm <= o.w) { x = Math.round(x); y = Math.round(y); D.rect(x, y, k + 1, 13, C.blk, 1); D.rect(x + 1, y, k - 1, 12, C.b1, 1); D.rect(x + 1, y, k - 1, 1, C.b2, 1); D.rect(x + 1, y + 11, k - 1, 1, C.b0, 1); D.px(x, y + 12, 0, 1); S.digits(a, x + g, y + 1, C.wht, C.b0); if (!wm) { D.px(x + k, y + 12, 0, 1); return k + 1 } x += k } }
  const s = UI.x(m), w = S.numW(s) + 5, h = 13, hot = m >= 12 ? 2 : m >= 6 ? 1 : 0, bg = [C.g1, C.l1, C.red][hot], hi = [C.g2, C.l2, C.l2][hot], lo = [C.g0, C.l0, C.dred][hot]; x = Math.round(x); y = Math.round(y);
  D.rect(x, y, w, h, C.blk, 1); D.rect(x + 1, y, w - 2, h - 1, bg, 1); D.rect(x + 1, y, w - 2, 1, hi, 1); D.rect(x + 1, y + h - 2, w - 2, 1, lo, 1); D.px(x, y + h - 1, 0, 1); D.px(x + w - 1, y + h - 1, 0, 1); S.digits(s, x + 3, y + 1, hot ? C.wht : C.ink, hot ? lo : 0); return w;
};
UI.plateW = m => S.numW(UI.x(m)) + 5;
// 劲头往哪边传：两道金箭头；断在哪：写个红的“断”（画叉会跟怪胸口的叉混）
UI.arrow = (x, y, dir, u = 0) => { for (let q = 0; q < 2; q++) { const on = (Math.floor(u * 5) + (dir > 0 ? 1 - q : q)) % 2; for (const [e, c] of [[1, C.blk], [0, on ? C.g2 : C.g1]]) for (let j = -3; j <= 3; j++) { const X = x + (q ? 1 : -4) + (dir > 0 ? 3 - Math.abs(j) : Math.abs(j)) - (dir > 0 ? 1 : 0); D.rect(X - e, y + j - e, 2 + e * 2, 1 + e * 2, c, 1) } } };
UI.cross = (x, y) => D.text('断', x, y - 7, C.red, C.blk, 1, .5);
// 本事的小章：只写头一个字（十六样头一个字都不一样）。红的管 ×几，蓝的管多几点，绿的管别的；四个老K 都会的是金的
const KIND = [0, 0, 1, 1, 1, 0, 2, 0, 2, 2, 2, 1, 2, 0, 0, 0], KC = [['c1', 'hl'], ['b1', 'b2'], ['dgrn', 'grn']]; // 三类本事各一个颜色：写在纸上的、写在黑底上的
UI.abC = id => C[KC[KIND[id]][0]]; UI.abKind = id => KIND[id];
UI.badge = (id, x, y, o = {}) => D.text(id === 9 ? '传' : root.Rules.ABILITY[id].name[0], Math.round(x) + 1, Math.round(y) + 1, o.dim ? C.gry : o.gold ? C.g2 : C[KC[KIND[id]][1]], 0); // 本事的头一个字，写在黑底上
UI.slot = (x, y) => { D.rect(x + 1, y + 1, 11, 12, C.ln, 1); D.rect(x + 2, y + 2, 9, 10, C.dk, 1) }; // 还空着的一格
// 两个大按钮：左稳右冲。lit＝眼下血条照它算，再点就真打；top、sub 是右边两行 [[字, 颜色]…]，top 里也能放鼓 {drum:亮不亮}
const DUO = { go: { on: ['c1', 'c2', 'c0'], dim: ['c0', 'c1', 'xr0'], c: ['g2', 'm2'] }, stay: { on: ['b1', 'b2', 'b0'], dim: ['b0', 'b1', 'n2'], c: ['ice', 'm2'] } };
UI.duo = (id, x, y, w, h, o) => {
  x = Math.round(x); y = Math.round(y); const U = DUO[id], lit = o.lit && !o.off, [a, b, c] = o.off ? ['dk', 'dk2', 'dk'] : U[lit ? 'on' : 'dim'], dn = down === id && !o.off, q = dn ? 2 : 0;
  D.rect(x + 1, y + 2, w - 2, h, C.blk, 1); D.rect(x, y + 3, w, h - 2, C.blk, 1); D.rect(x, y + q, w, h, C.blk, 1);
  D.rect(x + 1, y + 1 + q, w - 2, h - 2, lit ? C.g1 : C.ln, 1); D.rect(x + 2, y + 2 + q, w - 4, h - 4, C[a], 1); D.rect(x + 2, y + 2 + q, w - 4, 1, C[b], 1); D.rect(x + 2, y + h - 3 + q, w - 4, 1, C[c], 1);
  if (hover === id && !dn && !o.off) D.rect(x + 1, y + 1 + q, w - 2, 1, C.wht, 1);
  if (o.glow && lit && !dn) { const k = (t * 44 | 0) % (w + 50) - 22; for (let j = 0; j < h - 5; j++) { const xx = x + k - j * .5; for (let i = 0; i < 4; i++) if (xx + i > x + 2 && xx + i < x + w - 3) D.px(xx + i, y + 2 + j, C[b], 1) } }
  const tx = x + (w < 84 ? 4 : 5); const wy = y + q + Math.round((h - 22) / 2); if (o.off) D.spr('w_' + id, tx, wy, { ax: 0, ay: 0, top: 1, mono: C.dgry }); else ringed('w_' + id, tx, wy, C[U.c[lit ? 0 : 1]]);
  const X0 = tx + (w < 84 ? 27 : 28), room = x + w - 4 - X0, put = (l, Y, gap) => { let X = X0; for (const s of l) { if (s.drum != null) { if (X + 9 > X0 + room + 1) break; UI.drum(X, Y + 1, s.drum && !o.off); X += 10; continue } D.text(s[0], X, Y, o.off ? C.dgry : s[1], 0); X += D.tw(s[0]) + (s[2] == null ? gap : s[2]) } };
  const sub = o.sub || [], tw = sub.reduce((n, s) => n + D.tw(s[0]), 0), gap = sub.length > 1 ? Math.min(5, room - tw) : 5; if (!o.off) for (const k of [2, 16]) D.rect(X0 - 2, y + q + k + (k < 3 ? 1 : 0), room + 3, k < 3 ? 13 : 13, C.dk, 1); // 字底下垫一条黑的，什么颜色都看得清
  put(o.top || [], y + q + 3, 5); put(gap < 0 ? sub.slice(-1) : sub, y + q + 16, gap); // 挤不下两样就只留后一样：死几个比砍几个要紧
  if (!o.off) UI.area(id, x, y, w, h, 2);
};
UI.shade = u => D.dith(0, 0, D.W, D.H, C.blk, u, 1);
root.UI = UI;
})(window);
