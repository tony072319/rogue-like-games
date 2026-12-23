'use strict';
// 画面引擎：每个像素存一个颜色编号。A 层吃灯光，T 层不吃（红线、挂着的、特效、字）。
(function (root) {
const { S: SS, K, PAL, M: MR, B: BR, G: GR } = root.ART, ID = {}; K.forEach((k, i) => ID[k] = i + 1);
const cl = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot;
const unrle = (t, n) => { const s = atob(t), o = new Uint8Array(n); let j = 0; for (let i = 0; i < s.length; i += 2) { const v = s.charCodeAt(i), r = s.charCodeAt(i + 1); if (v) o.fill(v, j, j + r); j += r } return o };
const MAS = {}, B = {}; for (const k in MR) MAS[k] = { w: MR[k][0], h: MR[k][1], z: MR[k][2], d: null }; for (const k in BR) B[k] = { w: BR[k][0], h: BR[k][1], d: unrle(BR[k][2], BR[k][0] * BR[k][1]) };
const mas = k => { const m = MAS[k]; if (!m) throw new Error('没有这张图 ' + k); if (!m.d) { m.d = unrle(m.z, m.w * SS * m.h * SS); m.z = null } return m };

// 三档颜色：夜里、灯影边上、灯下。用网点过渡
const h2 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), LUT = new Uint32Array(192), rgb = (r, g, b) => (255 << 24 | b << 16 | g << 8 | r) >>> 0;
K.forEach((k, i) => { const a = h2(PAL[k][0]), n = h2(PAL[k][1]), m = a.map((v, j) => cl(Math.round(v * .5 + n[j] * .5 + (j === 0 ? 12 : j === 1 ? -6 : 4)), 0, 255)); LUT[i + 1] = rgb(...n); LUT[64 + i + 1] = rgb(...m); LUT[128 + i + 1] = rgb(...a) });
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => Math.round((v + .5) / 16 * 50));

const D = { W: 0, H: 0, camx: 0, camy: 0, amb: 0, shx: 0, shy: 0, ID, B };
let A, T, L, out, img, ctx, bg = null;
D.size = (cv, W, H) => { cv.width = W; cv.height = H; ctx = cv.getContext('2d', { alpha: false }); img = ctx.createImageData(W, H); out = new Uint32Array(img.data.buffer); A = new Uint8Array(W * H); T = new Uint8Array(W * H); L = new Uint8Array(W * H); D.W = W; D.H = H };
D.sx = x => Math.round(x - D.camx + D.W / 2); D.sy = y => Math.round(y - D.camy);

D.px = (x, y, c, top) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= D.W || y >= D.H) return; (top ? T : A)[y * D.W + x] = c };
D.rect = (x, y, w, h, c, top) => { const W = D.W, a = Math.max(0, x | 0), b = Math.min(W, (x | 0) + w), P = top ? T : A; if (b <= a) return; for (let j = Math.max(0, y | 0); j < Math.min(D.H, (y | 0) + h); j++) P.fill(c, j * W + a, j * W + b) };
D.blit = (b, x, y, top, mono, flip) => { x = Math.round(x); y = Math.round(y); const W = D.W, H = D.H, P = top ? T : A, w = b.w, d = b.d; const i0 = Math.max(0, -x), i1 = Math.min(w, W - x); if (i1 <= i0) return; for (let j = Math.max(0, -y); j < Math.min(b.h, H - y); j++) { let o = (y + j) * W + x + i0; const r = j * w; for (let i = i0; i < i1; i++, o++) { const c = d[r + (flip ? w - 1 - i : i)]; if (c) P[o] = mono || c } } };

// 底稿 → 任意大小、角度、压扁的像素图，算过的存起来
const cache = new Map(); const cs = new Uint8Array(9);
function bake(name, sc, sx, sy, rot, off) {
  const m = mas(name), d = m.d, mw = m.w * SS, mh = m.h * SS, X = sc * sx, Y = sc * sy, ca = Math.cos(rot), sa = Math.sin(rot);
  const hw = Math.ceil((Math.abs(m.w * X * ca) + Math.abs(m.h * Y * sa)) / 2) + 2, hh = Math.ceil((Math.abs(m.w * X * sa) + Math.abs(m.h * Y * ca)) / 2) + 2, w = hw * 2 + 1, h = hh * 2 + 1, o = new Uint8Array(w * h);
  const kx = SS / X, ky = SS / Y, q = [-.33, 0, .33], inkT = 4;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let n = 0, c = 0, ink = 0;
    for (const v of q) for (const u of q) { let dx = i - hw + u, dy = j - hh + v; let a = Math.floor((dx * ca + dy * sa) * kx + mw / 2), b = Math.floor((-dx * sa + dy * ca) * ky + mh / 2); if (a >= 0 && b >= 0 && a < mw && b < mh && d[b * mw + a] & 64) ink++;
      dx -= off; dy -= off * .5; a = Math.floor((dx * ca + dy * sa) * kx + mw / 2); b = Math.floor((-dx * sa + dy * ca) * ky + mh / 2); if (a >= 0 && b >= 0 && a < mw && b < mh) { const f = d[b * mw + a] & 63; if (f) cs[n++] = f } }
    if (ink >= inkT) { o[j * w + i] = ID.ink; continue } if (n < 5) continue; let bn = 0; for (let a = 0; a < n; a++) { let z = 0; for (let b = 0; b < n; b++) if (cs[b] === cs[a]) z++; if (z > bn) { bn = z; c = cs[a] } } o[j * w + i] = c }
  return { w, h, hw, hh, d: o };
}
const RS = Math.PI / 32;
D.get = (name, sc = 1, sx = 1, sy = 1, rot = 0, off = 1) => { const a = Math.max(1, Math.round(sc * 40)), b = Math.max(1, Math.round(sx * 20)), c = Math.max(1, Math.round(sy * 20)), r = ((Math.round(rot / RS) % 64) + 64) % 64, k = name + '|' + a + '|' + b + '|' + c + '|' + r + '|' + off; let s = cache.get(k); if (!s) { if (cache.size > 2600) { let n = 0; for (const q of cache.keys()) { cache.delete(q); if (++n > 500) break } } s = bake(name, a / 40, b / 20, c / 20, r * RS, off); cache.set(k, s) } return s };
D.cacheSize = () => cache.size;
// x,y 是锚点落在屏幕的位置；ax,ay 是锚点在图里的比例（默认脚底）
D.spr = (name, x, y, o = {}) => { const { sc = 1, sx = 1, sy = 1, rot = 0, flip = 0, top = 0, ax = .5, ay = 1, off = 1, mono = 0 } = o; const m = MAS[name], r = Math.round((flip ? -rot : rot) / RS) * RS, s = D.get(name, sc, sx, sy, r, off); const vx = (.5 - ax) * m.w * sc * sx, vy = (.5 - ay) * m.h * sc * sy, ca = Math.cos(r), sa = Math.sin(r); let cx = vx * ca - vy * sa; const cy = vx * sa + vy * ca; if (flip) cx = -cx; D.blit(s, x + cx - s.hw, y + cy - s.hh, top, mono, flip) };

D.line = (x0, y0, x1, y1, w, c, top) => { const n = Math.max(1, Math.ceil(hyp(x1 - x0, y1 - y0))), P = top ? T : A, W = D.W, H = D.H, o = (w - 1) / 2; for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n - o), y = Math.round(y0 + (y1 - y0) * k / n - o); for (let j = 0; j < w; j++) { const yy = y + j; if (yy < 0 || yy >= H) continue; for (let i = 0; i < w; i++) { const xx = x + i; if (xx >= 0 && xx < W) P[yy * W + xx] = c } } } };
D.ring = (x, y, r, w, c, top, dash = 0, ph = 0) => { const n = Math.ceil(r * 7), P = top ? T : A, W = D.W, H = D.H; for (let k = 0; k < n; k++) { const u = k / n; if (dash && ((u + ph) * dash % 1 + 1) % 1 > .58) continue; const ca = Math.cos(u * 6.2832), sa = Math.sin(u * 6.2832); for (let q = 0; q < w; q++) { const a = Math.round(x + ca * (r - q)), b = Math.round(y + sa * (r - q)); if (a >= 0 && b >= 0 && a < W && b < H) P[b * W + a] = c } } };
D.disc = (x, y, r, c, top, sq = 1) => { for (let j = -Math.floor(r * sq); j <= r * sq; j++) { const w = Math.floor(Math.sqrt(Math.max(0, r * r - (j / sq) ** 2))); D.rect(Math.round(x) - w, Math.round(y) + j, w * 2 + 1, 1, c, top) } };
D.burst = (x, y, t, n, r0, r1, c, tw = .2, fat = 1) => { if (t < 0 || t >= 1) return; const o = v => 1 - (1 - v) ** 3; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + tw, k = .8 + .4 * ((i * 7) % 5) / 5, ra = r0 + (r1 * k - r0) * o(t), rb = r0 + (r1 * k - r0) * o(t * t); D.line(x + Math.cos(a) * rb, y + Math.sin(a) * rb, x + Math.cos(a) * ra, y + Math.sin(a) * ra, t < .5 ? 1 + fat : 1, c, 1) } };
D.box = (x, y, w, h, c, ink, top = 1) => { x = Math.round(x); y = Math.round(y); D.rect(x + 1, y, w - 2, h, ink, top); D.rect(x, y + 1, w, h - 2, ink, top); D.rect(x + 1, y + 1, w - 2, h - 2, c, top) };
D.dim = (k) => { for (let i = 0; i < L.length; i++) L[i] = L[i] * k };

// 小字
D.tw = (s, z = 1) => { let w = 0; for (const c of s) w += (GR[c] ? GR[c][0] : 6) * z; return w };
D.text = (s, x, y, c, ol, z = 1, al = 0) => { if (al) x -= D.tw(s, z) * al; x = Math.round(x); y = Math.round(y); const put = (ox, oy, col) => { let X = x; for (const ch of s) { const g = GR[ch]; if (!g) { X += 6 * z; continue } for (let j = 0; j < 14; j++) { const v = g[j + 1]; if (!v) continue; for (let i = 0; i < 16; i++) if (v >> i & 1) z === 1 ? D.px(X + i + ox, y + j + oy, col, 1) : D.rect(X + i * z + ox, y + j * z + oy, z, z, col, 1) } X += g[0] * z } }; if (ol) { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (a || b) put(a, b, ol) } put(0, 0, c) };

// 灯：取最亮的那盏，不叠加
D.glow = (x, y, r, v) => { const W = D.W, H = D.H; x = Math.round(x); y = Math.round(y); const r2 = r * r, y0 = Math.max(0, Math.ceil(y - r)), y1 = Math.min(H - 1, Math.floor(y + r)); for (let j = y0; j <= y1; j++) { const dy = (j - y) * (j - y), w = Math.floor(Math.sqrt(Math.max(0, r2 - dy))), a = Math.max(0, x - w), b = Math.min(W - 1, x + w); let o = j * W + a; for (let i = a; i <= b; i++, o++) { const k = v * (1 - ((i - x) * (i - x) + dy) / r2); if (k > L[o]) L[o] = k } } };
// 山坡：一层叠一层，像剪纸。每次开局按屏幕大小现拼一张
D.world = (o) => {
  const X0 = -Math.ceil(D.W / 2) - Math.ceil(o.panx) - 10, X1 = -X0, Y0 = Math.floor(o.y0) - 10, Y1 = Math.ceil(o.y1) + 10, w = X1 - X0, h = Y1 - Y0, d = new Uint8Array(w * h); const R = root.Core.rng(o.seed || 5), I = ID, top = o.top, half = o.half;
  const set = (x, y, c) => { x = Math.round(x) - X0; y = Math.round(y) - Y0; if (x >= 0 && y >= 0 && x < w && y < h) d[y * w + x] = c }, at = (x, y) => { x = Math.round(x) - X0; y = Math.round(y) - Y0; return x >= 0 && y >= 0 && x < w && y < h ? d[y * w + x] : 0 };
  const stamp = (n, x, y, f) => { const b = B[n]; x = Math.round(x); y = Math.round(y); for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) { const c = b.d[j * b.w + (f ? b.w - 1 - i : i)]; if (c) set(x + i, y + j, c) } };
  const hor = -top - 24; d.fill(I.sky);
  for (let i = 0; i < 46; i++) { const x = X0 + R() * w, y = Y0 + R() * (hor - 60 - Y0); set(x, y, I.cld); if (R() < .25) { set(x + 1, y, I.cld); set(x, y + 1, I.cld) } }
  const mx = o.moon; stamp('moon', mx[0] - 30, mx[1] - 30); stamp('cloudA', mx[0] - 44, mx[1] + 8); stamp('cloudB', mx[0] + 6, mx[1] - 22, 1);
  for (let i = 0; i < 5; i++) stamp(i % 2 ? 'cloudA' : 'cloudB', X0 + (i + .2 + R() * .5) * w / 5, hor - 118 - R() * 60, i & 1);
  stamp('range', -380, hor - 84);
  const LV = [[hor, 'g1', 5, .021, 1.2, 12], [-top * .74, 'g2', 6, .026, 4.1, 10], [-top * .46, 'gnd', 7, .023, 2.2, 13], [-top * .19, 'g4', 5, .027, .4, 16]];
  LV.forEach(([y, c, a, f, ph, dome], n) => { for (let x = X0; x < X1; x++) { const u = x / Math.max(150, half), e = Math.round(y + a * Math.sin(x * f + ph) + 2 * Math.sin(x * f * 2.7 + ph * 2) + dome * u * u); for (let q = e; q < Y1; q++) set(x, q, I[c]); set(x, e, I.ink); set(x, e + 1, I.rim); if ((x * 7 + n * 3) % 5 < 3) set(x, e + 2, I.rim); if ((x * 3 + n) % 7 < 2) set(x, e + 4, I.rim) } });
  // 小路
  const P = [[6, 34], [10, -20], [34, -top * .24], [-16, -top * .48], [22, -top * .76], [4, hor + 6]]; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 60; k++) { const u = k / 60, s = u * u * (3 - 2 * u), x = P[i][0] + (P[i + 1][0] - P[i][0]) * s, y = P[i][1] + (P[i + 1][1] - P[i][1]) * u, r = 13 - 8 * ((i + u) / 5); for (let q = -r; q <= r; q++) { const e = Math.abs(q) > r - 1.6; if (e && (k + i) % 3 === 0) continue; set(x + q, y, I.path) } if (k % 7 === 3) { const q = (R() * 2 - 1) * (r - 4); set(x + q, y, I.gnd2); set(x + q + 1, y, I.gnd2); set(x + q + 2, y, I.gnd2) } }
  const inPath = (x, y) => at(x, y) === I.path, spots = []; const far = (x, y, g) => { for (const q of spots) if (hyp(q[0] - x, q[1] - y) < g) return false; spots.push([x, y]); return true };
  if (o.pond) stamp('pond', o.pond[0] - 64, o.pond[1] - 29);
  const area = w * (Y1 - hor); for (let i = 0; i < area / 260; i++) { const x = X0 + R() * w, y = hor + 14 + R() * (Y1 - hor - 14); if (inPath(x, y) || at(x, y) === I.wat || !far(x, y, 13)) continue; const r = R(); if (r < .34) stamp('tuft0', x - 6, y - 9); else if (r < .62) stamp('tuft1', x - 6, y - 8); else if (r < .74) stamp('tuft2', x - 3, y - 8); else if (r < .96) stamp('flow' + Math.floor(R() * 4), x - 5, y - 9); else stamp(R() < .5 ? 'rockA' : 'rockB', x - 11, y - 13) }
  stamp('fence', -half * .98 - 20, 40); stamp('fence', -half * .98 + 26, 40); stamp('fence', half * .98 - 4, 52); 
  const light = k => { const l = new Uint8Array(w * h); for (const [lx, ly, r, v, q] of o.lights || []) { const rr = r * k, y0 = Math.max(0, Math.ceil(ly - Y0 - rr / q)), y1 = Math.min(h - 1, Math.floor(ly - Y0 + rr / q)); for (let y = y0; y <= y1; y++) { const dy = (y + Y0 - ly) * q, x0 = Math.max(0, Math.ceil(lx - X0 - rr)), x1 = Math.min(w - 1, Math.floor(lx - X0 + rr)); for (let x = x0; x <= x1; x++) { const z = v * (1 - Math.sqrt((x + X0 - lx) ** 2 + dy * dy) / rr), i = y * w + x; if (z > l[i]) l[i] = z } } } return l };
  bg = { d, w, h, X0, Y0, l: [light(1), light(1.035)] }; sway.clear();
};
D.begin = (flick) => { T.fill(0); const W = D.W, H = D.H, x0 = Math.round(D.camx - W / 2) - bg.X0, y0 = Math.round(D.camy) - bg.Y0, a = cl(x0, 0, Math.max(0, bg.w - W)), n = Math.min(W, bg.w), l = bg.l[flick ? 1 : 0]; for (let y = 0; y < H; y++) { const r = cl(y0 + y, 0, bg.h - 1) * bg.w + a; A.set(bg.d.subarray(r, r + n), y * W); L.set(l.subarray(r, r + n), y * W) } };
const LV = new Uint8Array(1024); for (let i = 0; i < 1024; i++) LV[i] = i >= 100 ? 128 : i >= 50 ? 64 : 0;
D.end = () => {
  const W = D.W, H = D.H, amb = Math.max(0, D.amb | 0), ox = Math.round(D.camx - W / 2) & 3, oy = Math.round(D.camy) & 3, sx = D.shx | 0, sy = D.shy | 0, b = [0, 0, 0, 0]; let o = 0;
  for (let y = 0; y < H; y++) { const yy = cl(y + sy, 0, H - 1) * W, by = ((y + sy + oy) & 3) * 4; for (let k = 0; k < 4; k++) b[k] = BAY[by + ((k + sx + ox) & 3)] + amb;
    if (sx === 0) for (let x = 0, i = yy; x < W; x++, i++, o++) { const t = T[i]; out[o] = t ? LUT[128 + t] : LUT[LV[L[i] + b[x & 3]] + A[i]] }
    else for (let x = 0; x < W; x++, o++) { let xx = x + sx; if (xx < 0) xx = 0; else if (xx >= W) xx = W - 1; const i = yy + xx, t = T[i]; out[o] = t ? LUT[128 + t] : LUT[LV[L[i] + b[x & 3]] + A[i]] } }
  ctx.putImageData(img, 0, 0);
};
// 树被风吹：上半截左右错开一点，错过的样子存起来
const sway = new Map(); D.sway = (n, x, y, sh) => { const q = Math.round(sh * 2), k = n + q, b = B[n]; let s = sway.get(k); if (!s) { const w = b.w + 6, d = new Uint8Array(w * b.h); for (let j = 0; j < b.h; j++) { const o = 3 + Math.round(q / 2 * (1 - j / b.h) ** 1.4); for (let i = 0; i < b.w; i++) d[j * w + i + o] = b.d[j * b.w + i] } s = { w, h: b.h, d }; sway.set(k, s) } D.blit(s, Math.round(x) - (s.w >> 1), Math.round(y) - b.h, 0) };
// 横幅：整条屏幕宽的红底和速度线
D.banner = (y0, y1, u, t) => { for (let y = Math.round(y0); y < y1; y++) { const s = Math.floor((y - y0) / 3), a = Math.sin(s * 127.1) * 43758.5, h = a - Math.floor(a), b = Math.sin(s * 311.7) * 1543.7, h3 = b - Math.floor(b); const e = y < y0 + 3 || y >= y1 - 3, xe = u < 0 ? Math.round(D.W * (1 + u)) : D.W, xs = u > 0 ? Math.round(D.W * u) : 0; D.rect(xs, y, xe - xs, 1, e ? ID.ink : ID.red, 1); if (!e) { const X = ((t * 700 * (.5 + h) + h * 900) % (D.W + 160)) - 120, w = 30 + h3 * 70; const l = Math.max(xs, X), r = Math.min(xe, X + w); if (r > l) D.rect(l, y, r - l, 1, h > .5 ? ID.org : ID.dred, 1) } } };
root.Draw = D;
})(window);
