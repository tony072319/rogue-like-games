'use strict';
// 画面引擎：每个像素存一个颜色编号。A 层吃光（夜色 → 被烧红的砖照亮），T 层自己发亮（字、特效、烧红的砖）。
(function (root) {
const { S: SS, K, PAL, M: MR, G: GR } = root.ART, ID = {}; K.forEach((k, i) => ID[k] = i + 1);
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
const unrle = (t, n) => { const s = atob(t), o = new Uint8Array(n); let j = 0; for (let i = 0; i < s.length; i += 2) { const v = s.charCodeAt(i), r = s.charCodeAt(i + 1); if (v) o.fill(v, j, j + r); j += r } return o };
const MAS = {}; for (const k in MR) MAS[k] = { w: MR[k][0], h: MR[k][1], z: MR[k][2], d: null };
const mas = k => { const m = MAS[k]; if (!m) throw new Error('没有这张图 ' + k); if (!m.d) { m.d = unrle(m.z, m.w * SS * m.h * SS); m.z = null } return m };

// 砖的冷热：八档，每档四色（边、底、亮边、高光）。压得越重越靠后
const HEAT = [['#0b0e22', '#27304f', '#394568', '#53628a'], ['#130f24', '#38304e', '#50425f', '#6f6078'], ['#1d1022', '#58323f', '#7c4447', '#a3605a'], ['#2c0f1c', '#8a3a34', '#b55338', '#de7a48'], ['#4a1518', '#c4502c', '#ec7a34', '#ffa652'], ['#722412', '#ee8030', '#ffac42', '#ffd57a'], ['#94430f', '#ffb640', '#ffda72', '#fff3b8'], ['#c07026', '#ffe590', '#fff6cc', '#ffffff']];
const NK = K.length, HB = 200; // 200 起是砖的颜色
const h2 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), rgb = (r, g, b) => (255 << 24 | cl(b | 0, 0, 255) << 16 | cl(g | 0, 0, 255) << 8 | cl(r | 0, 0, 255)) >>> 0;
const LUT = new Uint32Array(1024); // 四档：夜、微亮、照着、贴着
// 每座塔换一套天色：o.sky 六个颜色从天顶到天边；o.tint 夜色往哪偏
const SKYK = ['s0', 's1', 's2', 's3', 's4', 's5'];
function palette(o = {}) {
  const t = o.tint || [1, 1, 1], ex = o.set || {}, warm = [255, 150, 70];
  K.forEach((k, i) => { let n = h2(PAL[k][0]), a = h2(PAL[k][1]); const s = SKYK.indexOf(k); if (s >= 0 && o.sky) { n = h2(o.sky[s]); a = n.map((v, j) => v + (warm[j] - v) * .24) } else if (ex[k]) { n = h2(ex[k]); a = n.map((v, j) => v + (warm[j] - v) * .4) } else if (o.tint && /^(ro|ri|sto|wo|h\d|wa|gn|le|tr|cld|sm|du|in)/.test(k)) n = n.map((v, j) => v * t[j]);
    for (let q = 0; q < 4; q++) { const u = [0, .34, .68, 1][q]; LUT[q * 256 + i + 1] = rgb(...n.map((v, j) => v + (a[j] - v) * u)) } });
  HEAT.forEach((r, h) => r.forEach((c, j) => { const n = h2(c), a = h2(HEAT[Math.min(7, h + 2)][j]); for (let q = 0; q < 4; q++) { const u = [0, .3, .6, .9][q]; LUT[q * 256 + HB + h * 4 + j] = rgb(...n.map((v, z) => v + (a[z] - v) * u)) } }));
}
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const MAPH = HEAT.map((_, h) => { const m = new Uint8Array(256); for (let i = 0; i < 256; i++) m[i] = i; m[ID.b0] = HB + h * 4; m[ID.b1] = HB + h * 4 + 1; m[ID.b2] = HB + h * 4 + 2; m[ID.b3] = HB + h * 4 + 3; return m });

const D = { W: 0, H: 0, ID, HB, HEAT, MAPH, shx: 0, shy: 0, MAS, palette }; let A, T, L, T4, L4, out, img, ctx; D.bg = null;
D.size = (cv, W, H) => { cv.width = W; cv.height = H; ctx = cv.getContext('2d', { alpha: false }); img = ctx.createImageData(W, H); out = new Uint32Array(img.data.buffer); A = new Uint8Array(W * H); T = new Uint8Array(W * H); L = new Uint8Array(W * H); T4 = new Uint32Array(T.buffer); L4 = new Uint32Array(L.buffer); D.W = W; D.H = H }; // W 必须是 4 的倍数
D.px = (x, y, c, top) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= D.W || y >= D.H) return; const o = y * D.W + x; if (top) T[o] = c; else { A[o] = c; T[o] = 0 } };
D.rect = (x, y, w, h, c, top) => { x = Math.round(x); y = Math.round(y); const W = D.W, a = Math.max(0, x), b = Math.min(W, x + Math.round(w)), P = top ? T : A; if (b <= a) return; for (let j = Math.max(0, y); j < Math.min(D.H, y + Math.round(h)); j++) { P.fill(c, j * W + a, j * W + b); if (!top) T.fill(0, j * W + a, j * W + b) } };
// 网点填色：u 是盖住的比例
D.dith = (x, y, w, h, c, u, top) => { x = Math.round(x); y = Math.round(y); const W = D.W, P = top ? T : A, t = u * 16; for (let j = Math.max(0, y); j < Math.min(D.H, y + h); j++) for (let i = Math.max(0, x); i < Math.min(W, x + w); i++) if (BAY[(j & 3) * 4 + (i & 3)] < t) { P[j * W + i] = c; if (!top) T[j * W + i] = 0 } };
// 任意角度、任意大小贴图：直接从 4 倍底稿里取。ax,ay＝锚点（图上的像素），x0,x1＝只画这一截
D.spr = (name, x, y, o = {}) => {
  const m = mas(name), d = m.d, mw = m.w * SS, mh = m.h * SS, rot = o.rot || 0, sx = (o.sc || 1) * (o.sx || 1) * (o.flip ? -1 : 1), sy = (o.sc || 1) * (o.sy || 1), ax = o.ax == null ? m.w / 2 : o.ax, ay = o.ay == null ? m.h : o.ay, ca = Math.cos(rot), sa = Math.sin(rot), P = o.top ? T : A, W = D.W, H = D.H, map = o.map, mono = o.mono, c0 = (o.x0 || 0) * SS, c1 = o.x1 ? o.x1 * SS : mw;
  let ex = 1e9, ey = 1e9, fx = -1e9, fy = -1e9; for (const [u, v] of [[c0 / SS - ax, -ay], [c1 / SS - ax, -ay], [c0 / SS - ax, m.h - ay], [c1 / SS - ax, m.h - ay]]) { const p = x + u * sx * ca - v * sy * sa, q = y + u * sx * sa + v * sy * ca; ex = Math.min(ex, p); fx = Math.max(fx, p); ey = Math.min(ey, q); fy = Math.max(fy, q) }
  const X0 = Math.max(0, Math.floor(ex)), X1 = Math.min(W - 1, Math.ceil(fx)), Y0 = Math.max(0, Math.floor(ey)), Y1 = Math.min(H - 1, Math.ceil(fy)), ix = ca / sx * SS, iy = sa / sx * SS, jx = -sa / sy * SS, jy = ca / sy * SS;
  for (let Y = Y0; Y <= Y1; Y++) { const dy = Y + .5 - y; let u = (X0 + .5 - x) * ix + dy * iy + ax * SS, v = (X0 + .5 - x) * jx + dy * jy + ay * SS, k = Y * W + X0; for (let X = X0; X <= X1; X++, k++, u += ix, v += jx) { if (u < c0 || v < 0 || u >= c1 || v >= mh) continue; const c = d[(v | 0) * mw + (u | 0)]; if (c) { P[k] = mono || (map ? map[c] : c); if (P === A) T[k] = 0 } } }
};
D.line = (x0, y0, x1, y1, w, c, top) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), P = top ? T : A, W = D.W, H = D.H, o = (w - 1) / 2; for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n - o), y = Math.round(y0 + (y1 - y0) * k / n - o); for (let j = 0; j < w; j++) { const yy = y + j; if (yy < 0 || yy >= H) continue; for (let i = 0; i < w; i++) { const xx = x + i; if (xx >= 0 && xx < W) { P[yy * W + xx] = c; if (!top) T[yy * W + xx] = 0 } } } } };
D.disc = (x, y, r, c, top, sq = 1) => { for (let j = -Math.floor(r * sq); j <= r * sq; j++) { const w = Math.floor(Math.sqrt(Math.max(0, r * r - (j / sq) ** 2))); D.rect(Math.round(x) - w, Math.round(y) + j, w * 2 + 1, 1, c, top) } };
D.puff = (x, y, r, c, u, top) => { const W = D.W, H = D.H, P = top ? T : A, x0 = Math.max(0, Math.ceil(x - r)), x1 = Math.min(W - 1, Math.floor(x + r)), y0 = Math.max(0, Math.ceil(y - r)), y1 = Math.min(H - 1, Math.floor(y + r)); for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const q = 1 - ((i - x) ** 2 + (j - y) ** 2) / (r * r); if (q > 0 && BAY[(j & 3) * 4 + (i & 3)] < q * u * 26) { P[j * W + i] = c; if (!top) T[j * W + i] = 0 } } };
D.ring = (x, y, r, w, c, top) => { const n = Math.ceil(r * 7), P = top ? T : A, W = D.W, H = D.H; for (let k = 0; k < n; k++) { const ca = Math.cos(k / n * 6.2832), sa = Math.sin(k / n * 6.2832); for (let q = 0; q < w; q++) { const a = Math.round(x + ca * (r - q)), b = Math.round(y + sa * (r - q)); if (a >= 0 && b >= 0 && a < W && b < H) P[b * W + a] = c } } };
D.burst = (x, y, t, n, r0, r1, c, tw = .2, fat = 1) => { if (t < 0 || t >= 1) return; const o = v => 1 - (1 - v) ** 3; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + tw, k = .8 + .4 * ((i * 7) % 5) / 5, ra = r0 + (r1 * k - r0) * o(t), rb = r0 + (r1 * k - r0) * o(t * t); D.line(x + Math.cos(a) * rb, y + Math.sin(a) * rb, x + Math.cos(a) * ra, y + Math.sin(a) * ra, t < .5 ? 1 + fat : 1, c, 1) } };
D.box = (x, y, w, h, c, ink, top = 1) => { x = Math.round(x); y = Math.round(y); D.rect(x + 1, y, w - 2, h, ink, top); D.rect(x, y + 1, w, h - 2, ink, top); D.rect(x + 1, y + 1, w - 2, h - 2, c, top) };

// 字
D.tw = (s, z = 1) => { let w = 0; for (const c of String(s)) w += (GR[c] ? GR[c][0] : 6) * z; return w };
// 每个字先切成一条条横线（描边一份、字身一份）存着，画的时候直接填
const GC = new Map(), spans = (m, w, h) => { const o = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y * w + x]) { const a = x; while (x < w && m[y * w + x]) x++; o.push(y, a, x) } return o };
function glyph(ch, z, q) { const k = ch + z + '|' + q; let g = GC.get(k); if (g) return g; const a = GR[ch], p = q + 2, w = 16 * z + p * 2, h = 14 * z + p * 2 + 1, m = new Uint8Array(w * h), e = new Uint8Array(w * h); for (let j = 0; j < 14; j++) for (let i = 0; i < 16; i++) if (a[j + 1] >> i & 1) for (let v = 0; v < z; v++) for (let u = 0; u < z; u++) m[(j * z + v + p) * w + i * z + u + p] = 1;
  if (q) for (const [dx, dy] of [[-q, 0], [q, 0], [0, -q], [0, q], [-q, -q], [q, -q], [-q, q], [q, q], ...(z > 2 ? [[0, q + 1]] : [])]) for (let y = p; y < h - p; y++) for (let x = p; x < w - p; x++) if (m[y * w + x]) e[(y + dy) * w + x + dx] = 1; g = { p, a: a[0] * z, m: spans(m, w, h), e: q ? spans(e, w, h) : null }; GC.set(k, g); return g }
const lay = (sp, X, Y, c) => { const W = D.W, H = D.H; for (let i = 0; i < sp.length; i += 3) { const y = Y + sp[i]; if (y < 0 || y >= H) continue; const a = Math.max(0, X + sp[i + 1]), b = Math.min(W, X + sp[i + 2]); if (b > a) T.fill(c, y * W + a, y * W + b) } };
const pad = (ch, end) => { const a = GR[ch]; if (!a) return 0; let b = 0; for (let j = 1; j < 15; j++) b |= a[j]; if (!b) return 0; return end ? a[0] - (32 - Math.clz32(b)) : 31 - Math.clz32(b & -b) };
D.text = (s, x, y, c, ol, z = 1, al = 0, fat = 0) => { s = String(s); if (al) { x -= D.tw(s, z) * al; if (al === .5 && s) x += (pad([...s].pop(), 1) - pad([...s][0], 0)) * z / 2 } x = Math.round(x); y = Math.round(y); const q = ol ? Math.max(1, Math.min(2, z - 1)) + fat : 0; for (let k = ol ? 0 : 1; k < 2; k++) { let X = x; for (const ch of s) { if (!GR[ch]) { X += 6 * z; continue } const g = glyph(ch, z, q); lay(k ? g.m : g.e, X - g.p, y - g.p, k ? c : ol); X += g.a } } };
D.wrap = (s, w) => { if (D.tw(s) > w && s.includes('，')) { const k = s.indexOf('，'); return [s.slice(0, k + 1), ...D.wrap(s.slice(k + 1), w)] } const o = []; let t = ''; for (const ch of s) { if (D.tw(t + ch) > w) { o.push(t); t = '' } t += ch } if (t) o.push(t); return o };

// 光：取最亮的那处，不叠加
D.glow = (x, y, r, v) => { const W = D.W, H = D.H; x = Math.round(x); y = Math.round(y); const r2 = r * r, y0 = Math.max(0, Math.ceil(y - r)), y1 = Math.min(H - 1, Math.floor(y + r)); for (let j = y0; j <= y1; j++) { const dy = (j - y) * (j - y), w = Math.floor(Math.sqrt(Math.max(0, r2 - dy))), a = Math.max(0, x - w), b = Math.min(W - 1, x + w); let o = j * W + a; for (let i = a; i <= b; i++, o++) { const q = 1 - Math.sqrt(((i - x) * (i - x) + dy) / r2), k = v * q; if (k > L[o]) L[o] = k } } };
D.dim = c => { for (let i = 0; i < A.length; i++) T[i] = c };
// 底：先拼好的一张背景，按镜头截一块
D.begin = (camx, camy) => { T.fill(0); L.fill(0); const b = D.bg, W = D.W, H = D.H, x0 = cl(Math.round(camx) + b.ox, 0, b.w - W), y0 = Math.round(camy); for (let y = 0; y < H; y++) { const r = cl(y0 + y, 0, b.h - 1) * b.w + x0; A.set(b.d.subarray(r, r + W), y * W) } };
// 水里的倒影：把水面以上的画面上下翻过来，一行一行错开
D.reflect = (y0, y1, t, amp) => { const W = D.W, H = D.H, wat = ID.wat, wl = ID.watl, wd = ID.watd; for (let y = Math.max(0, y0 | 0); y < Math.min(H, y1); y++) { const q = y - y0, sy = Math.round(y0 - 2 - q * 2.6), dx = Math.round(Math.sin(y * .9 + t * 2.1) * amp * (.4 + q * .05)); if (sy < 0) continue; for (let x = 0; x < W; x++) { const o = y * W + x, a = A[o]; if (a !== wat && a !== wl && a !== wd) continue; let xx = x + dx; if (xx < 0 || xx >= W) continue; const s = sy * W + xx, h = T[s], l = L[s]; if (h >= HB + 14 && (x + y) % 2 === 0) A[o] = h; else if (l > 60 && ((x * 3 + y * 5) & 3) < 2) L[o] = Math.max(L[o], l * .9) } } };
D.end = (flash = 0) => {
  const W = D.W, H = D.H, sx = D.shx | 0, sy = D.shy | 0, F = flash | 0; let o = 0;
  const px = (i, x, by) => { const t = T[i]; if (t !== 0) return LUT[t]; const l = L[i] + F; if (l === 0) return LUT[A[i]]; const q = l + BAY[by + (x & 3)] * 3.4; return LUT[(q > 150 ? 768 : q > 100 ? 512 : q > 56 ? 256 : 0) + A[i]] };
  for (let y = 0; y < H; y++) { const yy = cl(y + sy, 0, H - 1) * W, by = (y & 3) * 4;
    if (sx === 0) for (let x = 0; x < W; x += 4, o += 4) { const i = yy + x; if (F === 0 && T4[i >> 2] === 0 && L4[i >> 2] === 0) { out[o] = LUT[A[i]]; out[o + 1] = LUT[A[i + 1]]; out[o + 2] = LUT[A[i + 2]]; out[o + 3] = LUT[A[i + 3]] } else for (let k = 0; k < 4; k++) out[o + k] = px(i + k, x + k, by) }
    else for (let x = 0; x < W; x++, o++) out[o] = px(yy + cl(x + sx, 0, W - 1), x, by) }
  ctx.putImageData(img, 0, 0);
};
D.raw = () => ({ A, T, L }); D.lut = LUT;
root.Draw = D;
})(window);
