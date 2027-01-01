'use strict';
// 画画的底子：每个像素先只记“哪种颜色”和“有多亮”，一帧画完再一起换成真颜色。
// A 层吃光：同一种颜色在暗处、灯下、贴着灯，是三个不同的样子（见 pal.js）。T 层自己发亮，不管光。
// 网页里和 Node 里都能跑：Node 里跑是为了不开浏览器就能出图看效果。
(function (root) {
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const C = {}, NAMES = [''], LV = 64;
const FULL = new Uint32Array(256), DARK = new Uint32Array(256), LUT = new Uint32Array(256 * LV);
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const pack = c => (255 << 24 | cl(c[2] + .5 | 0, 0, 255) << 16 | cl(c[1] + .5 | 0, 0, 255) << 8 | cl(c[0] + .5 | 0, 0, 255)) >>> 0;
const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

// 颜色表：名字 → [暗处, 灯下, 贴着灯]；只写一个就是不管光
function colors(def) {
  for (const k in def) {
    const d = Array.isArray(def[k]) ? def[k] : [def[k]];
    let id = C[k]; if (!id) { id = NAMES.length; if (id > 255) throw new Error('颜色太多'); NAMES.push(k); C[k] = id }
    const a = hex(d[0]), b = d[1] ? hex(d[1]) : a, c = d[2] ? hex(d[2]) : d[1] ? mix(b, [255, 236, 200], .22) : a;
    FULL[id] = pack(b); DARK[id] = pack(a);
    for (let q = 0; q < LV; q++) { const u = q / (LV - 1); LUT[id * LV + q] = pack(u < .66 ? mix(a, b, u / .66) : mix(b, c, (u - .66) / .34)) }
  }
}

// 图：一格一个字符写成的小画。ch 是 字符 → 颜色名，或者 字符 → 颜色编号
const sprite = (rows, ch, o = {}) => {
  const h = rows.length, w = Math.max(...rows.map(r => r.length)), d = new Uint8Array(w * h);
  rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const k = r[x]; if (k === '.' || k === ' ') continue; const c = ch[k]; if (c == null) throw new Error('图里有不认识的字符 ' + k); const id = typeof c === 'number' ? c : C[c]; if (!id) throw new Error('没有这种颜色 ' + c); d[y * w + x] = id } });
  return { w, h, d, ax: o.ax == null ? w / 2 : o.ax, ay: o.ay == null ? h / 2 : o.ay };
};
// 现画一张小图：fn(点, 取)
const make = (w, h, fn, o = {}) => { const d = new Uint8Array(w * h); fn((x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h) d[y * w + x] = c }, (x, y) => x >= 0 && y >= 0 && x < w && y < h ? d[y * w + x] : 0); return { w, h, d, ax: o.ax == null ? w / 2 : o.ax, ay: o.ay == null ? h / 2 : o.ay } };
// 放大一倍又不糊：边角看左右上下的邻居磨圆。转小图之前先放大两回，转出来才不烂
function up2(s) {
  const { w, h, d } = s, W = w * 2, o = new Uint8Array(W * h * 2), at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : d[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const e = at(x, y), n = at(x, y - 1), g = at(x - 1, y), f = at(x + 1, y), b = at(x, y + 1), i = (y * 2) * W + x * 2, ok = n !== b && g !== f;
    o[i] = ok && g === n ? g : e; o[i + 1] = ok && n === f ? f : e; o[i + W] = ok && g === b ? g : e; o[i + W + 1] = ok && b === f ? f : e;
  }
  return { w: W, h: h * 2, d: o, ax: s.ax * 2, ay: s.ay * 2 };
}
// 转好的小图存着：一圈 N 个角度
const spun = new WeakMap();
function turn(s, a, N = 24) {
  let t = spun.get(s); if (!t) { t = { big: up2(up2(s)), r: [] }; spun.set(s, t) }
  const k = ((Math.round(a / (Math.PI * 2) * N) % N) + N) % N; if (!k) return s; if (t.r[k]) return t.r[k];
  const b = t.big, R = Math.ceil(Math.hypot(s.w, s.h) / 2) + 1, w = R * 2 + 1, d = new Uint8Array(w * w), c = Math.cos(-k / N * Math.PI * 2), n = Math.sin(-k / N * Math.PI * 2);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const u = x - R, v = y - R, p = Math.floor(b.ax + (u * c - v * n) * 4 + 1e-6), q = Math.floor(b.ay + (u * n + v * c) * 4 + 1e-6); if (p >= 0 && q >= 0 && p < b.w && q < b.h) d[y * w + x] = b.d[q * b.w + p] }
  return t.r[k] = { w, h: w, d, ax: R + .5, ay: R + .5 };
}

// ---- 字：12 像素的点阵，z＝放大几倍，ol＝描边颜色，al＝0 靠左 .5 居中 1 靠右 ----
let GR = {}; const font = g => { GR = g };
const tw = (s, z = 1) => { let w = 0; for (const c of String(s)) w += (GR[c] ? GR[c][0] : 6) * z; return w };
const GC = new Map(), spans = (m, w, h) => { const o = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y * w + x]) { const a = x; while (x < w && m[y * w + x]) x++; o.push(y, a, x) } return o };
function glyph(ch, z, q) {
  const k = ch + z + '|' + q; let g = GC.get(k); if (g) return g;
  const a = GR[ch], p = q + 2, w = 16 * z + p * 2, h = 14 * z + p * 2 + 1, m = new Uint8Array(w * h), e = new Uint8Array(w * h);
  const at = (i, j) => i < 0 || j < 0 || i > 15 || j > 13 ? 0 : a[j + 1] >> i & 1;
  for (let j = 0; j < 14; j++) for (let i = 0; i < 16; i++) {
    const o = at(i, j), n = at(i, j - 1), e1 = at(i + 1, j), s1 = at(i, j + 1), w1 = at(i - 1, j), nw = w1 === n && n !== e1 && w1 !== s1, ne = n === e1 && n !== w1 && e1 !== s1, sw = w1 === s1 && w1 !== n && s1 !== e1, se = s1 === e1 && s1 !== w1 && e1 !== n;
    for (let v = 0; v < z; v++) for (let u = 0; u < z; u++) {
      let b = o; if (z > 1) { const L = u < z / 2 - .5, R = u > z / 2 - .5, T = v < z / 2 - .5, B = v > z / 2 - .5, c = Math.min(u, z - 1 - u) + Math.min(v, z - 1 - v) < z / 2 - .5; if (c) { if (T && L && nw) b = n; else if (T && R && ne) b = n; else if (B && L && sw) b = s1; else if (B && R && se) b = s1 } }
      if (b) m[(j * z + v + p) * w + i * z + u + p] = 1;
    }
  }
  if (q) for (const [dx, dy] of [[-q, 0], [q, 0], [0, -q], [0, q], [-q, -q], [q, -q], [-q, q], [q, q]]) for (let y = p; y < h - p; y++) for (let x = p; x < w - p; x++) if (m[y * w + x]) e[(y + dy) * w + x + dx] = 1;
  g = { p, a: a[0] * z, m: spans(m, w, h), e: q ? spans(e, w, h) : null }; GC.set(k, g); return g;
}
const wrap = (s, w, z = 1) => {
  const o = []; let t = '';
  for (const ch of String(s)) { if (ch === '\n') { o.push(t); t = ''; continue } if (tw(t + ch, z) > w && t) { if ('，。！？、：；）”…'.includes(ch)) { t += ch; continue } o.push(t); t = ch === ' ' ? '' : ch } else t += ch }
  if (t) o.push(t); return o;
};

// ==================== 一块画布 ====================
// mw、mh 是最大多大；W、H 是眼下用多大，可以随时改小（拉近、拉远用），每行之间隔 mw
class Board {
  constructor(mw, mh) {
    mw = mw + 3 & ~3; this.S = mw; this.M = mh; this.W = mw; this.H = mh;
    this.A = new Uint8Array(mw * mh); this.T = new Uint8Array(mw * mh); this.L = new Uint8Array(mw * mh); this.T4 = new Uint32Array(this.T.buffer);
    this.buf = new Uint8ClampedArray(mw * mh * 4); this.out = new Uint32Array(this.buf.buffer); this.G = [];
  }
  size(w, h) { this.W = Math.min(w, this.S); this.H = Math.min(h, this.M) }
  // 开头：底色、底光
  begin(c = 0, l = 0) { const n = this.S * this.H; this.A.fill(c, 0, n); this.T.fill(0, 0, n); this.L.fill(l, 0, n); this.G.length = 0 }
  px(x, y, c, top) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.W || y >= this.H) return; const i = y * this.S + x; if (top) this.T[i] = c; else { this.A[i] = c; this.T[i] = 0 } }
  row(x0, x1, y, c, top) { if (y < 0 || y >= this.H) return; if (x0 < 0) x0 = 0; if (x1 > this.W) x1 = this.W; if (x1 <= x0) return; const i = y * this.S; if (top) this.T.fill(c, i + x0, i + x1); else { this.A.fill(c, i + x0, i + x1); this.T.fill(0, i + x0, i + x1) } }
  rect(x, y, w, h, c, top) { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); for (let j = y; j < y + h; j++) this.row(x, x + w, j, c, top) }
  // 网点填色：u 是盖住几成
  dith(x, y, w, h, c, u, top) { x = Math.round(x); y = Math.round(y); const t = u * 16, x1 = Math.min(this.W, x + Math.round(w)), y1 = Math.min(this.H, y + Math.round(h)), P = top ? this.T : this.A; for (let j = Math.max(0, y); j < y1; j++) for (let i = Math.max(0, x), k = j * this.S + i; i < x1; i++, k++) if (BAY[(j & 3) * 4 + (i & 3)] < t) { P[k] = c; if (!top) this.T[k] = 0 } }
  line(x0, y0, x1, y1, c, top, w = 1) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), o = (w - 1) / 2; for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; if (w === 1) this.px(x, y, c, top); else this.rect(x - o, y - o, w, w, c, top) } }
  disc(x, y, r, c, top, sq = 1) { const ry = r * sq; for (let j = Math.ceil(y - ry - .5); j <= y + ry; j++) { const v = (j + .5 - y) / sq, q = r * r - v * v; if (q < 0) continue; const w = Math.sqrt(q); this.row(Math.round(x - w), Math.round(x + w), j, c, top) } }
  // 圆圈，w 是圈有多粗
  ring(x, y, r, w, c, top, sq = 1) { const a = Math.max(0, r - w / 2), b = r + w / 2; for (let j = Math.ceil(y - b * sq - .5); j <= y + b * sq; j++) { const v = (j + .5 - y) / sq, q = b * b - v * v; if (q < 0) continue; const p = a * a - v * v, o = Math.sqrt(q); if (p <= 0) this.row(Math.round(x - o), Math.round(x + o), j, c, top); else { const n = Math.sqrt(p); this.row(Math.round(x - o), Math.max(Math.round(x - o) + 1, Math.round(x - n)), j, c, top); this.row(Math.min(Math.round(x + o) - 1, Math.round(x + n)), Math.round(x + o), j, c, top) } } }
  // 一头粗一头细的圆棍：画胳膊腿、尾巴、树枝
  limb(x0, y0, r0, x1, y1, r1, c, top) {
    const X0 = Math.max(0, Math.floor(Math.min(x0 - r0, x1 - r1))), X1 = Math.min(this.W - 1, Math.ceil(Math.max(x0 + r0, x1 + r1))), Y0 = Math.max(0, Math.floor(Math.min(y0 - r0, y1 - r1))), Y1 = Math.min(this.H - 1, Math.ceil(Math.max(y0 + r0, y1 + r1)));
    const dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1e-9, P = top ? this.T : this.A, S = this.S;
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const px = x + .5 - x0, py = y + .5 - y0; let t = (px * dx + py * dy) / q; t = t < 0 ? 0 : t > 1 ? 1 : t; const r = r0 + (r1 - r0) * t, a = px - dx * t, b = py - dy * t; if (a * a + b * b <= r * r) { P[y * S + x] = c; if (!top) this.T[y * S + x] = 0 } }
  }
  // 多边形：p = [x,y,x,y,…]
  poly(p, c, top) {
    let y0 = 1e9, y1 = -1e9; for (let i = 1; i < p.length; i += 2) { if (p[i] < y0) y0 = p[i]; if (p[i] > y1) y1 = p[i] }
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(this.H - 1, y1); y++) {
      const v = y + .5, xs = []; for (let i = 0, n = p.length; i < n; i += 2) { const ax = p[i], ay = p[i + 1], bx = p[(i + 2) % n], by = p[(i + 3) % n]; if (ay <= v && by > v || by <= v && ay > v) xs.push(ax + (v - ay) / (by - ay) * (bx - ax)) }
      xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) this.row(Math.round(xs[i]), Math.round(xs[i + 1]), y, c, top);
    }
  }
  // 贴图：o.flip 左右翻，o.mono 整张一个颜色，o.map 换色表，o.a 转多少，o.melt 0..1 用网点化掉，o.top 自己发亮
  spr(s, x, y, o = {}) {
    if (o.a) s = turn(s, o.a, o.n); const { w, h, d } = s, P = o.top ? this.T : this.A, S = this.S, fl = o.flip, X = Math.round(x - (fl ? w - s.ax : s.ax)), Y = Math.round(y - s.ay), m = o.mono, map = o.map, me = o.melt ? o.melt * 16 : 0;
    for (let j = Math.max(0, -Y); j < h && Y + j < this.H; j++) { const b = (Y + j) * S + X; for (let i = Math.max(0, -X); i < w && X + i < this.W; i++) { const e = d[j * w + (fl ? w - 1 - i : i)]; if (!e) continue; if (me && BAY[((Y + j) & 3) * 4 + ((X + i) & 3)] < me) continue; P[b + i] = m || (map ? map[e] || e : e); if (!o.top) this.T[b + i] = 0 } }
  }
  // 从一张大底稿上剪一块过来：src 宽 sw，从 (sx,sy) 开始铺满整块画布。底稿里的 0 是空的：over 为真就留着下面的
  // kind：每一行是空的(0)、有空有实(1)、全实(2)，见 rows()。有它就只在该挑的行里挑
  copy(src, sw, sh, sx, sy, over, y0 = 0, y1 = this.H, kind) {
    sx |= 0; sy |= 0; const a = Math.max(0, -sx), b = Math.min(this.W, sw - sx), S = this.S, A = this.A; if (b <= a) return;
    for (let y = Math.max(y0, -sy); y < y1 && y + sy < sh; y++) { const p = (y + sy) * sw + sx, q = y * S; const k = over ? kind ? kind[y + sy] : 1 : 2; if (!k) continue; if (k === 2) A.set(src.subarray(p + a, p + b), q + a); else for (let x = a; x < b; x++) { const e = src[p + x]; if (e) A[q + x] = e } }
  }
  // 灯：往底光上加。k 越大越集中在中间
  light(x, y, r, v, k = 1) {
    const L = this.L, S = this.S, r2 = r * r, X0 = Math.max(0, Math.ceil(x - r)), X1 = Math.min(this.W - 1, Math.floor(x + r)), Y0 = Math.max(0, Math.ceil(y - r)), Y1 = Math.min(this.H - 1, Math.floor(y + r));
    for (let j = Y0; j <= Y1; j++) { const b = (j - y) * (j - y); for (let i = X0, p = j * S + X0; i <= X1; i++, p++) { const q = ((i - x) * (i - x) + b) / r2; if (q >= 1) continue; let f = 1 - q; if (k === 2) f *= f; const u = L[p] + v * f; L[p] = u > 255 ? 255 : u < 0 ? 0 : u } }
  }
  // 光晕：最后盖在上面，只往亮里加。c 是 [红,绿,蓝]
  glow(x, y, r, c, k = 1) { if (r > .5 && k > .01) this.G.push(x, y, r, c, k) }
  text(s, x, y, c, ol, z = 1, al = 0) {
    s = String(s); if (al) x -= tw(s, z) * al; x = Math.round(x); y = Math.round(y); const q = ol ? Math.max(1, z - 1) : 0;
    for (let k = ol ? 0 : 1; k < 2; k++) { let X = x; for (const ch of s) { if (!GR[ch]) { X += 6 * z; continue } const g = glyph(ch, z, q), sp = k ? g.m : g.e; for (let i = 0; i < sp.length; i += 3) this.row(X - g.p + sp[i + 1], X - g.p + sp[i + 2], y - g.p + sp[i], k ? c : ol, 1); X += g.a } }
  }
  // 只把画过的换成真颜色，别处透明：人单独一层，浮在地底上面
  cut(x0, y0, x1, y1) { const { S, A, T, L, out } = this; for (let y = y0; y < y1; y++) for (let i = y * S + x0, e = y * S + x1; i < e; i++) { const t = T[i], a = A[i]; out[i] = t ? FULL[t] : a ? LUT[a * LV + (L[i] >> 2)] : 0 } }
  // 换成真颜色。clear 为真：没画的地方透明，底光当成“盖一层黑”有多黑（界面用）
  end(clear) {
    const { S, W, H, A, T, T4, L, out } = this;
    if (clear) for (let y = 0; y < H; y++) for (let i = y * S, e = i + W; i < e; i++) { const t = T[i]; out[i] = t ? FULL[t] : L[i] ? (L[i] << 24) >>> 0 : 0 }
    else for (let y = 0; y < H; y++) for (let i = y * S, e = i + W; i < e; i += 4) {
      if (T4[i >> 2] === 0) { out[i] = LUT[A[i] * LV + (L[i] >> 2)]; out[i + 1] = LUT[A[i + 1] * LV + (L[i + 1] >> 2)]; out[i + 2] = LUT[A[i + 2] * LV + (L[i + 2] >> 2)]; out[i + 3] = LUT[A[i + 3] * LV + (L[i + 3] >> 2)] } // 四个一组，大多数地方没有发亮的东西
      else for (let j = i; j < i + 4; j++) { const t = T[j]; out[j] = t ? FULL[t] : LUT[A[j] * LV + (L[j] >> 2)] }
    }
    const b = this.buf; for (let g = 0; g < this.G.length; g += 5) {
      const x = this.G[g], y = this.G[g + 1], r = this.G[g + 2], c = this.G[g + 3], k = this.G[g + 4], r2 = r * r, X0 = Math.max(0, Math.ceil(x - r)), X1 = Math.min(W - 1, Math.floor(x + r)), Y0 = Math.max(0, Math.ceil(y - r)), Y1 = Math.min(H - 1, Math.floor(y + r));
      for (let j = Y0; j <= Y1; j++) { const q = (j - y) * (j - y); for (let i = X0, p = (j * S + X0) * 4; i <= X1; i++, p += 4) { let f = 1 - ((i - x) * (i - x) + q) / r2; if (f <= 0) continue; f = f * f * k; b[p] += c[0] * f; b[p + 1] += c[1] * f; b[p + 2] += c[2] * f } }
    }
  }
}
// 一张大底稿里，每一行是空的、有空有实，还是全实
const rows = (d, w, h) => { const k = new Uint8Array(h); for (let y = 0; y < h; y++) { let n = 0; for (let i = y * w, e = i + w; i < e; i++) if (d[i]) n++; k[y] = n === 0 ? 0 : n === w ? 2 : 1 } return k };
const PX = { rows, C, NAMES, BAY, FULL, DARK, LUT, LV, colors, sprite, make, up2, turn, font, tw, wrap, Board, cl, pack, hex };
if (typeof module !== 'undefined') module.exports = PX; root.PX = PX;
})(typeof window !== 'undefined' ? window : globalThis);
