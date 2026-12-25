'use strict';
// 头目：一条龙。龙头加九张筒子串成的身子，从桌子那头游下来。
(function (root) {
const D = root.Draw, C = D.C, T = root.Tile, TAU = 6.2832, H = T.hash;
// 一到九筒：按真牌的排法摆圈
const LAY = { 1: [[0, 0, 8]], 2: [[0, -5.5, 4.6, 'G'], [0, 5.5, 4.6, 'B']], 3: [[-6, -7, 3.6, 'B'], [0, 0, 3.6, 'R'], [6, 7, 3.6, 'G']], 4: [[-5, -5.5, 4, 'B'], [5, -5.5, 4, 'G'], [-5, 5.5, 4, 'G'], [5, 5.5, 4, 'B']], 5: [[-6, -7, 3.6, 'B'], [6, -7, 3.6, 'G'], [0, 0, 3.6, 'R'], [-6, 7, 3.6, 'G'], [6, 7, 3.6, 'B']], 6: [[-5, -8, 3.3, 'G'], [5, -8, 3.3, 'G'], [-5, 0, 3.3, 'R'], [5, 0, 3.3, 'R'], [-5, 8, 3.3, 'R'], [5, 8, 3.3, 'R']], 7: [[-7, -9, 2.8, 'G'], [0, -6.5, 2.8, 'G'], [7, -4, 2.8, 'G'], [-4.5, 2.5, 2.8, 'R'], [4.5, 2.5, 2.8, 'R'], [-4.5, 9, 2.8, 'R'], [4.5, 9, 2.8, 'R']], 8: [[-4.5, -9.5, 2.7, 'B'], [4.5, -9.5, 2.7, 'B'], [-4.5, -3.2, 2.7, 'B'], [4.5, -3.2, 2.7, 'B'], [-4.5, 3.2, 2.7, 'B'], [4.5, 3.2, 2.7, 'B'], [-4.5, 9.5, 2.7, 'B'], [4.5, 9.5, 2.7, 'B']], 9: [[-7, -8, 2.8, 'B'], [0, -8, 2.8, 'B'], [7, -8, 2.8, 'B'], [-7, 0, 2.8, 'R'], [0, 0, 2.8, 'R'], [7, 0, 2.8, 'R'], [-7, 8, 2.8, 'G'], [0, 8, 2.8, 'G'], [7, 8, 2.8, 'G']] };
function tong(n) {
  const nm = 'tong' + n; if (D.has(nm)) return nm; const w = 29, top = 4, h = 36, H1 = top + h, a = new Uint8Array(w * H1), set = (x, y, c) => { a[y * w + x] = c };
  for (let y = 0; y < H1; y++) for (let x = 0; x < w; x++) { const cx = Math.min(x, w - 1 - x), cy = Math.min(y, H1 - 1 - y); if (cx + cy < 2) continue; const e = cx === 0 || cy === 0 || cx + cy === 2; set(x, y, e ? C.ink : y < top ? (y === 1 ? C.jd3 : y === 2 ? C.jd2 : C.jd1) : y === top || x === 1 ? C.iv3 : x >= w - 3 || y >= H1 - 3 ? C.iv1 : C.iv2) }
  const q = { G: [C.gn1, C.gn0], B: [C.bu1, C.bu0], R: [C.tr1, C.tr0] }, X = 14, Y = top + 17;
  for (const [ox, oy, r, k] of LAY[n]) for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) { const d = Math.hypot(X + Math.round(ox) + x - (X + ox), Y + Math.round(oy) + y - (Y + oy)); if (d > r + .3) continue; let c; if (n === 1) c = d > 6.6 ? C.gn1 : d > 5.2 ? C.iv3 : d > 2.6 ? C.tr1 : d > 1 ? C.iv3 : C.bu1; else c = d > r - 1 ? q[k][1] : d > r * .42 ? q[k][0] : d > r * .3 ? C.iv3 : C.iv3; if (n !== 1 && d <= r * .45) c = C.iv3; if (n !== 1 && d <= .8) c = q[k][0]; set(X + Math.round(ox) + x, Y + Math.round(oy) + y, c) }
  D.MAS[nm] = { w, h: H1, s: 4, d: T.x2(T.x2(a, w, H1), w * 2, H1 * 2) }; return nm;
}
// 龙头：正脸，左右对称。用几块圆算出来，再描边
function head(open = 1) {
  const n = 'dragon' + open; if (D.has(n)) return n; const w = 96, h = 92, cx = 47.5, cy = 46, a = new Uint8Array(w * h), g = new Uint8Array(w * h);
  const put = (x, y, c, k) => { a[y * w + x] = c; g[y * w + x] = k }, dth = (x, y) => ((x * 5 + y * 3) % 8) / 8;
  const el = (x, y, X, Y, rx, ry) => ((x - X) / rx) ** 2 + ((y - Y) / ry) ** 2;
  const seg = (x, y, x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy))); return [Math.hypot(x - x0 - dx * u, y - y0 - dy * u), u] };
  const sh = (l, r) => { const i = Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length))); return C[r[i]] };
  for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) {
    const sx = X - cx, x = Math.abs(sx), y = Y - cy, d = dth(X, Y) * .16, th = Math.atan2(y - 2, x), lx = -sx / 40 * .5;
    // 火一样的鬃毛
    { const q = (th / Math.PI + .5) * 9, f = Math.abs(q % 1 - .5) * 2, r = 24 + (1 - f) * 15 + (y > 6 ? 3 : 0), dd = Math.hypot(x, y - 2); if (dd < r) put(X, Y, sh(1 - (dd - 16) / (r - 12) + d - .1, ['fa0', 'fa1', 'fa1', 'fa2', 'fa3', 'fa3']), 1) }
    // 角
    for (const [x0, y0, x1, y1, r0, r1] of [[9, -16, 17, -30, 3.6, 2.8], [17, -30, 17, -42, 2.8, 1.2], [16, -28, 27, -34, 2.4, 1]]) { const [dd, u] = seg(x, y, x0, y0, x1, y1), r = r0 + (r1 - r0) * u; if (dd < r) put(X, Y, sh(.55 + lx * .6 - (x - (x0 + (x1 - x0) * u)) / r * .3 * (sx < 0 ? -1 : 1) + d, ['g0', 'g0', 'g1', 'g2', 'g2']), 2) }
    // 耳朵
    { const [dd, u] = seg(x, y, 19, -8, 34, -15), r = 5 * Math.sin((.15 + u * .85) * Math.PI); if (dd < r) put(X, Y, dd < r * .45 ? C.tr2 : sh(.6 - u * .3 + d, ['gn0', 'gn1', 'gn2']), 3) }
    // 脸
    { const q = el(x, y, 0, -2, 22, 18); if (q < 1) put(X, Y, sh(.62 + lx - (y + 2) / 18 * .32 - q * .12 + d, ['gn0', 'jd1', 'gn1', 'gn1', 'gn2', 'jd3']), 4) }
    // 腮帮子
    { const q = el(x, y, 17, 9, 8, 7); if (q < 1) put(X, Y, sh(.6 + lx - (y - 9) / 7 * .3 + d, ['gn0', 'gn1', 'gn2', 'jd3']), 5) }
    // 下巴和胡子
    if (open) { const q = el(x, y, 0, 25, 13, 7); if (q < 1) put(X, Y, sh(.5 + lx - (y - 25) / 7 * .3 + d, ['gn0', 'gn1', 'gn2']), 6); const b = x / 13, len = 12 + (Math.abs((x / 4.4) % 1 - .5) * 2) * 9 * (1 - b * .4); if (x < 14 && y > 28 && y < 28 + len * (1 - b * .55)) put(X, Y, sh(1 - (y - 28) / len + d - .1, ['fa1', 'fa2', 'fa3', 'fa4']), 7) }
    // 嘴
    if (open) { const q = el(x, y, 0, 18, 12, 9); if (q < 1 && y > 12) { put(X, Y, el(x, y, 0, 25, 7, 5) < 1 ? (y < 22 ? C.tr2 : C.tr1) : C.xr0, 8); const tt = Math.abs((x + 1.5) % 3.6 - 1.8); if (y > 22.5 + (x / 12) ** 2 * -3 - (1.8 - tt) * 1.2 && x < 10 && y < 25 && el(x, y, 0, 25, 6, 4) > 1) put(X, Y, C.wht, 9) } }
    // 上嘴唇和鼻子
    { const q = el(x, y, 0, 8, 16, 8.5); if (q < 1) put(X, Y, sh(.7 + lx - (y - 8) / 8.5 * .35 - q * .1 + d, ['gn0', 'gn1', 'gn1', 'gn2', 'jd3', 'jd3']), 10) }
    { const q = el(x, y, 6.5, 5, 5, 4); if (q < 1) put(X, Y, sh(.75 + lx - (y - 5) / 4 * .35 + d, ['gn1', 'gn2', 'jd3', 'fa4']), 11); if (el(x, y, 7.5, 6, 2, 1.6) < 1) put(X, Y, C.ink, 11) }
    // 上牙：两颗大的
    if (open) { const [dd, u] = seg(x, y, 9, 14, 9.5, 23), r = 2.4 * (1 - u) + .5; if (y > 13.5 && dd < r) put(X, Y, x < 9 ? C.wht : C.p1, 12); if (y > 14.5 && y < 17.5 - Math.abs((x % 3.2) - 1.6) && x < 7) put(X, Y, C.wht, 12) }
    // 眼
    { const q = Math.hypot(x - 10, (y + 6) * 1.05), lid = y + 6 < -4.5 + (10 - x) * .55; if (q < 6.6) put(X, Y, lid ? sh(.7 + d, ['gn1', 'gn2']) : q > 5.6 ? C.fa1 : Math.hypot(x - 8.8, y + 4.4) < 2.5 ? (sx < 0 ? x > 9.4 : x < 8.4) && y < -4.6 ? C.wht : C.ink : q > 4.6 ? C.fa3 : C.fa4, 13) }
    // 眉毛：往上翘
    { const [dd, u] = seg(x, y, 4, -9, 21, -20), r = 3.6 - Math.abs(u - .4) * 3.6; if (dd < r) put(X, Y, sh(.8 - u * .4 + d, ['fa1', 'fa2', 'fa3', 'fa4']), 14) }
    // 脑门上一颗红珠子
    { const q = Math.hypot(x, y + 16); if (q < 5.2) put(X, Y, q > 4.1 ? C.g1 : Math.hypot(sx + 1.4, y + 17.4) < 1.3 ? C.wht : sx + y + 16 < 0 ? C.tr2 : C.tr1, 15) }
  }
  // 描边：外沿一圈，块和块之间也勾一道
  const o = a.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = g[y * w + x], at = (i, j) => i < 0 || j < 0 || i >= w || j >= h ? 0 : g[j * w + i]; if (!k) { if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) o[y * w + x] = C.ink } else if (k !== 9 && k !== 8) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const e = at(x + i, y + j); if (e > k && e !== 9 && e !== 8 && !(k === 10 && e === 11)) { o[y * w + x] = k === 1 ? C.xr0 : C.ink } } }
  D.MAS[n] = { w, h, s: 4, d: T.x2(T.x2(o, w, h), w * 2, h * 2) }; return n;
}
// 整条龙。path(u)＝[x,y]，u 从头（0）到尾（1）
function draw(path, t, o = {}) {
  const N = 9, at = u => path(u, t), seg = []; for (let i = 0; i < N; i++) { const u = .125 + i * .087, p = at(u), q = at(u + .02), r = at(u - .02); seg.push({ n: i + 1, x: p[0], y: p[1], a: Math.atan2(q[1] - r[1], q[0] - r[0]) - Math.PI / 2 }) }
  // 身子：一条红漆描金的长筒，两边长着火一样的鳍
  const M = 170, pts = []; for (let i = 0; i <= M; i++) pts.push(at(.05 + i / M * .95)); const nrm = i => { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(M, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l, dx / l, dy / l] }, rad = i => i > M * .8 ? 11 * (1 - (i / M - .8) / .2 * .82) : 11;
  for (let i = 0; i < M; i += 3) { const [x, y] = pts[i]; D.dith(x - 9 + 5, y + 22, 18, 3, C.tb0, .5) }
  const fin = (i, c, k) => { const [x, y] = pts[i], [nx, ny, tx, ty] = nrm(i), r = rad(i); for (const s of [-1, 1]) for (let q = 0; q < 8; q++) { const u = q / 8, w = (1 - u) * 3.2 + k, hh = r - 1 + u * (r * .95) + k; D.line(x + nx * hh * s + tx * (u * 6 - w), y + ny * hh * s + ty * (u * 6 - w), x + nx * hh * s + tx * (u * 6 + w), y + ny * hh * s + ty * (u * 6 + w), 2, Array.isArray(c) ? c[Math.min(c.length - 1, u * c.length | 0)] : c) } };
  for (let i = M - 2; i > 8; i -= 5) fin(i, C.ink, 1.3); for (let i = M; i >= 0; i--) D.disc(pts[i][0], pts[i][1], rad(i) + 1.6, C.ink); for (let i = M - 2; i > 8; i -= 5) fin(i, [C.fa1, C.fa2, C.fa3], 0);
  for (let i = M; i >= 0; i--) { const [x, y] = pts[i], r = rad(i), e = i % 6 < 1; D.disc(x, y, r, e ? C.g1 : C.tr0); D.disc(x - 1, y - 1, r - 1.6, e ? C.g2 : C.tr1); if (!e) D.disc(x - 3, y - 3, r * .42, C.tr2) }
  // 影子
  for (let i = N - 1; i >= 0; i--) { const s = seg[i]; T.shade(s.x + 5, s.y + 26, 17, .55) }
  for (let i = N - 1; i >= 0; i--) { const s = seg[i], m = D.mas(tong(s.n)); let a = s.a; while (a > Math.PI / 2) a -= Math.PI; while (a < -Math.PI / 2) a += Math.PI; D.spr(tong(s.n), s.x, s.y, { ax: m.w / 2, ay: m.h / 2, rot: a * .75 }) }
  // 头和须子
  const p = at(.035), n = head(1), wy = p[1] + 12; for (const pass of [0, 1]) for (const s of [-1, 1]) { let lx = p[0] + s * 14, ly = wy; for (let i = 0; i < 30; i++) { const nx = p[0] + s * (14 + i * 1.7), ny = wy + Math.sin(i * .26 - t * 5) * (3 + i * .22) + i * .5; D.line(lx, ly, nx, ny, (i < 12 ? 4 : 3) - pass * 2, pass ? (i < 14 ? C.g1 : C.g2) : C.ink, o.top); lx = nx; ly = ny } }
  D.spr(n, p[0], p[1], { ax: 48, ay: 46, rot: o.rot || Math.sin(t * 2) * .06, top: o.top });
}
root.Boss = { draw, head, tong };
})(window);
