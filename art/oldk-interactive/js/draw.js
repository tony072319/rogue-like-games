'use strict';
// 画面引擎：每个像素只存一个颜色编号，最后才换成真颜色。
// A 层吃光：暗处一个颜色、烛光里一个颜色，中间用网点过渡。T 层盖在上面，自己发亮（字、特效、火苗）。
(function (root) {
const { S, K, PAL, M: MR, G: GR } = root.ART;
const ID = {}; K.forEach((k, i) => ID[k] = i + 1);
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

// ---- 颜色表：四档，暗 → 微亮 → 照着 → 贴着蜡烛 ----
const LUT = new Uint32Array(1024);
const h2 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const pack = c => (255 << 24 | cl(c[2] | 0, 0, 255) << 16 | cl(c[1] | 0, 0, 255) << 8 | cl(c[0] | 0, 0, 255)) >>> 0;
const mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
// o.set 换掉某几个颜色 {名字:[暗,亮]}；o.night、o.warm 给整张图的暗处、亮处各乘一个色
let PK = null;
function palette(o) {
  if (!o && PK === 1) return; PK = o ? 0 : 1; o = o || {};
  const nt = o.night || [1, 1, 1], wm = o.warm || [1, 1, 1], keep = new Set(o.keep || []);
  K.forEach((k, i) => {
    const p = (o.set && o.set[k]) || PAL[k];
    let n = h2(p[0]), a = h2(p[1]);
    if (!keep.has(k)) { n = n.map((v, j) => v * nt[j]); a = a.map((v, j) => v * wm[j]) }
    for (let q = 0; q < 4; q++) LUT[q * 256 + i + 1] = pack(mix(n, a, [0, .36, .7, 1][q]));
  });
}

// ---- 底稿：每张图存成 S 倍大，转的时候不至于烂掉 ----
const MAS = {};
const unrle = (t, n) => { const s = atob(t), o = new Uint8Array(n); let j = 0; for (let i = 0; i < s.length; i += 2) { const v = s.charCodeAt(i), r = s.charCodeAt(i + 1); if (v) o.fill(v, j, j + r); j += r } return o };
for (const k in MR) MAS[k] = { w: MR[k][0], h: MR[k][1], z: MR[k][2], s: MR[k][3] || S, d: null };
function mas(n) { const m = typeof n === 'string' ? MAS[n] : n; if (!m) throw new Error('没有这张图 ' + n); if (!m.d) { m.d = unrle(m.z, m.w * m.s * m.h * m.s); m.z = null } return m }

const D = { W: 0, H: 0, C: ID, LUT, palette, shx: 0, shy: 0, MAS, mas, has: n => !!MAS[n] };
let A, T, L, T4, L4, out, img, ctx;
D.size = (cv, W, H) => {
  if (ctx && ctx.canvas === cv && D.W === W && D.H === H) return; // 尺寸没变就接着用，省得每帧重开
  if (cv.width !== W) cv.width = W; if (cv.height !== H) cv.height = H; ctx = cv.getContext('2d', { alpha: false }); if (img && D.W === W && D.H === H) return; // 换一块一样大的画布，缓冲接着用
  img = ctx.createImageData(W, H);
  out = new Uint32Array(img.data.buffer); A = new Uint8Array(W * H); T = new Uint8Array(W * H); L = new Uint8Array(W * H);
  T4 = new Uint32Array(T.buffer); L4 = new Uint32Array(L.buffer); D.W = W; D.H = H;
};
// 现画一张小图存起来：fn 里用 p(x,y,颜色) 点像素
D.make = (n, w, h, fn) => { if (MAS[n]) return n; const d = new Uint8Array(w * h); fn((x, y, c) => { if (x >= 0 && y >= 0 && x < w && y < h) d[y * w + x] = c }, (x, y) => d[y * w + x]); MAS[n] = { w, h, s: 1, d }; return n };

// 照相：把 fn 里画的东西（用平常的笔画）拍成一张 w×h 的小图存起来
D.snap = (n, w, h, fn) => { if (MAS[n]) return n; const o = [D.W, D.H, A, T]; D.W = w; D.H = h; A = new Uint8Array(w * h); T = new Uint8Array(w * h); try { fn(); for (let i = 0; i < A.length; i++) if (T[i]) A[i] = T[i]; MAS[n] = { w, h, s: 1, d: A } } finally { [D.W, D.H, A, T] = o } return n };

// ---- 基本笔画。top＝画在自己发亮的那层 ----
D.px = (x, y, c, top) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= D.W || y >= D.H) return; const o = y * D.W + x; if (top) T[o] = c; else { A[o] = c; T[o] = 0 } };
D.rect = (x, y, w, h, c, top) => { x = Math.round(x); y = Math.round(y); const W = D.W, a = Math.max(0, x), b = Math.min(W, x + Math.round(w)), P = top ? T : A; if (b <= a) return; for (let j = Math.max(0, y); j < Math.min(D.H, y + Math.round(h)); j++) { P.fill(c, j * W + a, j * W + b); if (!top) T.fill(0, j * W + a, j * W + b) } };
// 网点填色：u 是盖住的比例
D.dith = (x, y, w, h, c, u, top) => { x = Math.round(x); y = Math.round(y); const W = D.W, P = top ? T : A, t = u * 16, x1 = Math.min(W, x + Math.round(w)), y1 = Math.min(D.H, y + Math.round(h)); for (let j = Math.max(0, y); j < y1; j++) for (let i = Math.max(0, x); i < x1; i++) if (BAY[(j & 3) * 4 + (i & 3)] < t) { P[j * W + i] = c; if (!top) T[j * W + i] = 0 } };
D.line = (x0, y0, x1, y1, w, c, top) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), P = top ? T : A, W = D.W, H = D.H, o = (w - 1) / 2; for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n - o), y = Math.round(y0 + (y1 - y0) * k / n - o); for (let j = 0; j < w; j++) { const yy = y + j; if (yy < 0 || yy >= H) continue; for (let i = 0; i < w; i++) { const xx = x + i; if (xx >= 0 && xx < W) { P[yy * W + xx] = c; if (!top) T[yy * W + xx] = 0 } } } } };
D.disc = (x, y, r, c, top, sq = 1) => { for (let j = -Math.floor(r * sq); j <= r * sq; j++) { const w = Math.floor(Math.sqrt(Math.max(0, r * r - (j / sq) ** 2))); D.rect(Math.round(x) - w, Math.round(y) + j, w * 2 + 1, 1, c, top) } };
D.puff = (x, y, r, c, u, top) => { const W = D.W, H = D.H, P = top ? T : A, x0 = Math.max(0, Math.ceil(x - r)), x1 = Math.min(W - 1, Math.floor(x + r)), y0 = Math.max(0, Math.ceil(y - r)), y1 = Math.min(H - 1, Math.floor(y + r)); for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const q = 1 - ((i - x) ** 2 + (j - y) ** 2) / (r * r); if (q > 0 && BAY[(j & 3) * 4 + (i & 3)] < q * u * 26) { P[j * W + i] = c; if (!top) T[j * W + i] = 0 } } };
D.ring = (x, y, r, w, c, top, sq = 1) => { const n = Math.ceil(r * 7), P = top ? T : A, W = D.W, H = D.H; for (let k = 0; k < n; k++) { const ca = Math.cos(k / n * 6.2832), sa = Math.sin(k / n * 6.2832) * sq; for (let q = 0; q < w; q++) { const a = Math.round(x + ca * (r - q)), b = Math.round(y + sa * (r - q)); if (a >= 0 && b >= 0 && a < W && b < H) { P[b * W + a] = c; if (!top) T[b * W + a] = 0 } } } };
D.burst = (x, y, t, n, r0, r1, c, tw = .2, fat = 1) => { if (t < 0 || t >= 1) return; const o = v => 1 - (1 - v) ** 3; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + tw, k = .8 + .4 * ((i * 7) % 5) / 5, ra = r0 + (r1 * k - r0) * o(t), rb = r0 + (r1 * k - r0) * o(t * t); D.line(x + Math.cos(a) * rb, y + Math.sin(a) * rb, x + Math.cos(a) * ra, y + Math.sin(a) * ra, t < .5 ? 1 + fat : 1, c, 1) } };
D.box = (x, y, w, h, c, ink, top = 1) => { x = Math.round(x); y = Math.round(y); D.rect(x + 1, y, w - 2, h, ink, top); D.rect(x, y + 1, w, h - 2, ink, top); D.rect(x + 1, y + 1, w - 2, h - 2, c, top) };

// ---- 贴图：任意角度、任意大小。ax,ay＝钉在 (x,y) 上的那个点；map＝整张换色；mono＝剪影；cut＝只画 [x0,y0,x1,y1] 这一块；melt＝0..1 用网点化掉 ----
D.spr = (name, x, y, o = {}) => {
  const m = mas(name), d = m.d, q = m.s, mw = m.w * q, mh = m.h * q, rot = o.rot || 0;
  const sx = (o.sc || 1) * (o.sx || 1) * (o.flip ? -1 : 1), sy = (o.sc || 1) * (o.sy || 1);
  if (!sx || !sy) return;
  const ax = o.ax == null ? m.w / 2 : o.ax, ay = o.ay == null ? m.h : o.ay, ca = Math.cos(rot), sa = Math.sin(rot);
  const P = o.top ? T : A, W = D.W, H = D.H, map = o.map, mono = o.mono, melt = o.melt ? o.melt * 16 : 0;
  const c = o.cut, u0 = c ? c[0] * q : 0, v0 = c ? c[1] * q : 0, u1 = c ? c[2] * q : mw, v1 = c ? c[3] * q : mh;
  let ex = 1e9, ey = 1e9, fx = -1e9, fy = -1e9;
  for (const [u, v] of [[u0, v0], [u1, v0], [u0, v1], [u1, v1]]) { const a = (u / q - ax) * sx, b = (v / q - ay) * sy, p = x + a * ca - b * sa, r = y + a * sa + b * ca; ex = Math.min(ex, p); fx = Math.max(fx, p); ey = Math.min(ey, r); fy = Math.max(fy, r) }
  const X0 = Math.max(0, Math.floor(ex)), X1 = Math.min(W - 1, Math.ceil(fx)), Y0 = Math.max(0, Math.floor(ey)), Y1 = Math.min(H - 1, Math.ceil(fy));
  const ix = ca / sx * q, iy = sa / sx * q, jx = -sa / sy * q, jy = ca / sy * q;
  for (let Y = Y0; Y <= Y1; Y++) {
    const dy = Y + .5 - y; let u = (X0 + .5 - x) * ix + dy * iy + ax * q, v = (X0 + .5 - x) * jx + dy * jy + ay * q, k = Y * W + X0;
    for (let X = X0; X <= X1; X++, k++, u += ix, v += jx) {
      if (u < u0 || v < v0 || u >= u1 || v >= v1) continue;
      const e = d[(v | 0) * mw + (u | 0)]; if (!e) continue;
      if (melt && BAY[(Y & 3) * 4 + (X & 3)] < melt) continue;
      P[k] = mono || (map ? map[e] || e : e); if (P === A) T[k] = 0;
    }
  }
};
// 换色表：D.swap({原来:换成})
D.swap = o => { const m = new Uint8Array(256); for (let i = 0; i < 256; i++) m[i] = i; for (const k in o) m[ID[k]] = ID[o[k]]; return m };

// ---- 字：12 像素的 Fusion Pixel，z＝放大几倍，ol＝描边颜色，al＝0 左 .5 中 1 右 ----
D.tw = (s, z = 1) => { let w = 0; for (const c of String(s)) w += (GR[c] ? GR[c][0] : 6) * z; return w };
const GC = new Map(), spans = (m, w, h) => { const o = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y * w + x]) { const a = x; while (x < w && m[y * w + x]) x++; o.push(y, a, x) } return o };
function glyph(ch, z, q) {
  const k = ch + z + '|' + q; let g = GC.get(k); if (g) return g;
  const a = GR[ch], p = q + 2, w = 16 * z + p * 2, h = 14 * z + p * 2 + 1, m = new Uint8Array(w * h), e = new Uint8Array(w * h);
  // 放大两倍、三倍的字：不是一格变四格，边角按左右上下的邻居磨圆，免得一大块一大块的
  const at = (i, j) => i < 0 || j < 0 || i > 15 || j > 13 ? 0 : a[j + 1] >> i & 1;
  for (let j = 0; j < 14; j++) for (let i = 0; i < 16; i++) {
    const o = at(i, j), n = at(i, j - 1), e1 = at(i + 1, j), s1 = at(i, j + 1), w1 = at(i - 1, j), nw = w1 === n && n !== e1 && w1 !== s1, ne = n === e1 && n !== w1 && e1 !== s1, sw = w1 === s1 && w1 !== n && s1 !== e1, se = s1 === e1 && w1 !== s1 && n !== e1;
    for (let v = 0; v < z; v++) for (let u = 0; u < z; u++) {
      let b = o; if (z === 2 || z === 3) { const L0 = u === 0, R0 = u === z - 1, T0 = v === 0, B0 = v === z - 1;
        if (T0 && L0) b = nw ? n : o; else if (T0 && R0) b = ne ? n : o; else if (B0 && L0) b = sw ? s1 : o; else if (B0 && R0) b = se ? s1 : o;
        else if (T0) b = nw && o !== at(i + 1, j - 1) || ne && o !== at(i - 1, j - 1) ? n : o; else if (B0) b = sw && o !== at(i + 1, j + 1) || se && o !== at(i - 1, j + 1) ? s1 : o;
        else if (L0) b = nw && o !== at(i - 1, j + 1) || sw && o !== at(i - 1, j - 1) ? w1 : o; else if (R0) b = ne && o !== at(i + 1, j + 1) || se && o !== at(i + 1, j - 1) ? e1 : o }
      if (b) m[(j * z + v + p) * w + i * z + u + p] = 1;
    }
  }
  if (q) for (const [dx, dy] of [[-q, 0], [q, 0], [0, -q], [0, q], [-q, -q], [q, -q], [-q, q], [q, q], ...(z > 2 ? [[0, q + 1]] : [])]) for (let y = p; y < h - p; y++) for (let x = p; x < w - p; x++) if (m[y * w + x]) e[(y + dy) * w + x + dx] = 1;
  g = { p, a: a[0] * z, m: spans(m, w, h), e: q ? spans(e, w, h) : null }; GC.set(k, g); return g;
}
const lay = (sp, X, Y, c, P) => { const W = D.W, H = D.H; for (let i = 0; i < sp.length; i += 3) { const y = Y + sp[i]; if (y < 0 || y >= H) continue; const a = Math.max(0, X + sp[i + 1]), b = Math.min(W, X + sp[i + 2]); if (b > a) P.fill(c, y * W + a, y * W + b) } };
const pad = (ch, end) => { const a = GR[ch]; if (!a) return 0; let b = 0; for (let j = 1; j < 15; j++) b |= a[j]; if (!b) return 0; return end ? a[0] - (32 - Math.clz32(b)) : 31 - Math.clz32(b & -b) };
D.text = (s, x, y, c, ol, z = 1, al = 0, fat = 0) => {
  s = String(s); if (al) { x -= D.tw(s, z) * al; if (al === .5 && s) x += (pad([...s].pop(), 1) - pad([...s][0], 0)) * z / 2 }
  x = Math.round(x); y = Math.round(y); const q = ol ? Math.max(1, Math.min(2, z - 1)) + fat : 0;
  for (let k = ol ? 0 : 1; k < 2; k++) { let X = x; for (const ch of s) { if (!GR[ch]) { X += 6 * z; continue } const g = glyph(ch, z, q); lay(k ? g.m : g.e, X - g.p, y - g.p, k ? c : ol, T); X += g.a } }
};
// 折行：先在标点后面断，断不开再按宽度断；标点不放行首
D.wrap = (s, w) => {
  const o = []; let t = '';
  for (const ch of s) { if (ch === '\n') { o.push(t); t = ''; continue } if (D.tw(t + ch) > w && t) { if ('，。！？、：）”…'.includes(ch)) { t += ch; continue } let k = -1; for (let i = t.length - 1; i > t.length * .35; i--) if ('，。！？、：…'.includes(t[i])) { k = i; break } if (k >= 0 && k < t.length - 1) { o.push(t.slice(0, k + 1)); t = t.slice(k + 1) } else { o.push(t); t = '' } } t += ch }
  if (t) o.push(t); return o;
};

// ---- 光：取最亮的那处，不叠加。v 到 150 以上就是贴着蜡烛 ----
D.glow = (x, y, r, v, sq = 1) => { v = Math.min(255, v); const W = D.W, H = D.H; x = Math.round(x); y = Math.round(y); const r2 = r * r, ry = r * sq, y0 = Math.max(0, Math.ceil(y - ry)), y1 = Math.min(H - 1, Math.floor(y + ry)); for (let j = y0; j <= y1; j++) { const dy = ((j - y) / sq) ** 2, w = Math.floor(Math.sqrt(Math.max(0, r2 - dy))), a = Math.max(0, x - w), b = Math.min(W - 1, x + w); let o = j * W + a; for (let i = a; i <= b; i++, o++) { const q = 1 - Math.sqrt(((i - x) * (i - x) + dy) / r2), k = v * q; if (k > L[o]) L[o] = k } } };
D.lit = v => L.fill(v);
D.cover = c => T.fill(c);

// ---- 一帧：先铺底，再画，最后换成真颜色 ----
D.begin = bg => { T.fill(0); L.fill(0); if (bg) A.set(bg); else A.fill(ID.ink) };
D.grab = () => A.slice();
// 震屏露出来的边：照镜子补上，别把最边上那一列拉成条
const rf = (v, m) => v < 0 ? -v : v > m ? 2 * m - v : v;
D.end = (flash = 0) => {
  const W = D.W, H = D.H, sx = D.shx | 0, sy = D.shy | 0, F = flash | 0; let o = 0;
  const px = (i, x, by) => { const t = T[i]; if (t !== 0) return LUT[768 + t]; const l = L[i] + F; if (l === 0) return LUT[A[i]]; const q = l + BAY[by + (x & 3)] * 3.4; return LUT[(q > 150 ? 768 : q > 100 ? 512 : q > 56 ? 256 : 0) + A[i]] };
  for (let y = 0; y < H; y++) {
    const yy = rf(y + sy, H - 1) * W, by = (y & 3) * 4;
    if (sx === 0) for (let x = 0; x < W; x += 4, o += 4) { const i = yy + x; if (F === 0 && T4[i >> 2] === 0 && L4[i >> 2] === 0) { out[o] = LUT[A[i]]; out[o + 1] = LUT[A[i + 1]]; out[o + 2] = LUT[A[i + 2]]; out[o + 3] = LUT[A[i + 3]] } else for (let k = 0; k < 4; k++) out[o + k] = px(i + k, x + k, by) }
    else for (let x = 0; x < W; x++, o++) out[o] = px(yy + rf(x + sx, W - 1), x, by);
  }
  ctx.putImageData(img, 0, 0);
};
D.raw = () => ({ A, T, L });
root.Draw = D;
})(window);
