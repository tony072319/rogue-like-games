'use strict';
// 飞出来的那些：碎石、土灰、火星、亮闪、圈圈、光炮、拖绳、土块上的裂口。只管好看，不影响规则。
(function (root) {
const PX = root.PX || require('./px.js'), M = root.MINE || require('./mine.js'), { C, BAY, cl, make } = PX, { hash, TS, gem, oreC } = M;
const TAU = Math.PI * 2, R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const FIRE = ['fa4', 'fa4', 'fa3', 'fa2', 'fa1'], RAY = ['zc', 'zb', 'zb', 'za'];

// ---- 掉出来的矿：每种三个样子，各转十二个角度，先画好存着 ----
const gems = {};
function lumpArt(kind) { return gems[kind] || (gems[kind] = Array.from({ length: 3 }, (_, v) => Array.from({ length: 12 }, (_, k) => make(15, 15, p => gem((x, y, c) => p(x, y, c), 7.5, 7.5, 4.7 - v * .35, k / 12 * TAU, oreC(kind), v * 31 + kind.length))))) }

class FX {
  constructor(solid) { this.solid = solid; this.p = []; this.shake = 0; this.kx = 0; this.ky = 0; this.lit = []; this.t = 0 }
  add(o) { if (this.p.length > 900) this.p.splice(0, 60); o.t = 0; this.p.push(o); return o }
  // 震一下：k 多大；往哪边推一把
  bump(k, x = 0, y = 0) { this.shake = Math.min(9, this.shake + k); this.kx += x; this.ky += y }
  flash(x, y, r, v, life = .12) { this.lit.push({ x, y, r, v, life, t: 0 }) }
  // 碎石：往回崩的多，往前的少
  stones(x, y, n, layer, dx = 0, dy = 0, pow = 1, hard = 0) { const c = hard ? ['s0', 's1', 's1', 's2'] : [`r${layer}a`, `r${layer}b`, `r${layer}b`, `r${layer}c`]; for (let i = 0; i < n; i++) { const a = R(0, TAU), v = R(12, 78) * pow; this.add({ k: 'stone', x: x + R(-6, 6), y: y + R(-6, 6), vx: Math.cos(a) * v - dx * R(10, 60) * pow, vy: Math.sin(a) * v - dy * R(10, 60) * pow - 34 * pow, r: Math.random() < .22 ? 2.6 : Math.random() < .5 ? 1.7 : 1, c: C[pick(c)], life: R(.5, 1.5), g: 330 }) } }
  dust(x, y, n, layer, pow = 1) { for (let i = 0; i < n; i++) { const a = R(0, TAU), v = R(4, 26) * pow; this.add({ k: 'dust', x: x + R(-8, 8), y: y + R(-8, 8), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, r: R(2, 4), r1: R(6, 11) * (.7 + .3 * pow), c: C['h' + layer + 'l'], life: R(.4, .95) }) } }
  sparks(x, y, n, o = {}) { const cs = (o.c || FIRE).map(k => C[k]); for (let i = 0; i < n; i++) { const a = o.a == null ? R(0, TAU) : o.a + R(-1, 1) * (o.w == null ? .8 : o.w), v = R(.3, 1) * (o.v || 90); this.add({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, cs, life: R(.5, 1) * (o.life || .4), g: o.g == null ? 180 : o.g, w: o.fat ? 2 : 1 }) } }
  ash(x, y, n, o = {}) { for (let i = 0; i < n; i++) this.add({ k: 'ash', x: x + R(-1, 1) * (o.w || 8), y: y + R(-1, 1) * (o.h || 8), vx: R(-14, 14), vy: R(-44, -10), c: C[pick(o.c || ['b0', 'b1', 'b2', 'fa1'])], life: R(.5, 1.5), r: Math.random() < .3 ? 2 : 1, ph: R(0, 6) }) }
  star(x, y, r, c = 'wht', life = .16) { this.add({ k: 'star', x, y, r, c: C[c], life }) }
  ring(x, y, r0, r1, c, life = .3, w = 1.6) { this.add({ k: 'ring', x, y, r0, r1, c: C[c], life, w }) }
  // 怪散架时的碎块（beasts.js 给的）
  bits(a) { for (const b of a) this.add({ k: 'bit', ...b, life: R(.7, 1.5), g: 300 }) }
  step(dt) {
    this.t += dt; this.shake = Math.max(0, this.shake - dt * (8 + this.shake * 7)); const f = Math.exp(-dt * 14); this.kx *= f; this.ky *= f;
    for (const l of this.lit) l.t += dt; this.lit = this.lit.filter(l => l.t < l.life); let n = 0; const P = this.p;
    for (let i = 0; i < P.length; i++) {
      const p = P[i]; p.t += dt; if (p.t >= p.life) continue; if (p.vx != null) {
        if (p.g) p.vy += p.g * dt; if (p.k === 'dust') { const q = Math.exp(-dt * 4); p.vx *= q; p.vy *= q } if (p.k === 'ash') { p.vx += Math.sin(this.t * 5 + p.ph) * 40 * dt; p.vx *= Math.exp(-dt * 1.5) }
        const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt;
        if (p.k === 'stone' || p.k === 'bit') { if (this.solid(nx, p.y)) { p.vx *= -.35 } else p.x = nx; if (this.solid(p.x, ny)) { p.vy *= -.3; p.vx *= .6 } else p.y = ny } else { p.x = nx; p.y = ny }
      } P[n++] = p;
    } P.length = n;
  }
  lights(B, ox, oy) { for (const l of this.lit) { const u = 1 - l.t / l.life; B.light(l.x - ox, l.y - oy, l.r, l.v * u) } }
  draw(B, ox, oy) {
    for (const p of this.p) {
      const x = p.x - ox, y = p.y - oy, u = p.t / p.life; if (x < -40 || y < -40 || x > B.W + 40 || y > B.H + 40) continue;
      if (p.k === 'stone' || p.k === 'bit') { const r = (p.r || 1) * (u > .7 ? (1 - u) / .3 : 1); if (r < .9) B.px(x, y, p.c); else if (r < 1.6) B.rect(x - .5, y - .5, 2, 2, p.c); else B.disc(x, y, r, p.c) }
      else if (p.k === 'dust') puff(B, x, y, p.r + (p.r1 - p.r) * Math.sqrt(u), p.c, (1 - u) * .62);
      else if (p.k === 'spark') { const c = p.cs[Math.min(p.cs.length - 1, u * p.cs.length | 0)], q = .022; if (p.w > 1) B.line(x, y, x - p.vx * q, y - p.vy * q, c, 1, 2); else B.line(x, y, x - p.vx * q, y - p.vy * q, c, 1) }
      else if (p.k === 'ash') { if (p.r > 1 && u < .6) B.rect(x, y, 2, 2, p.c, 1); else B.px(x, y, p.c, 1) }
      else if (p.k === 'mote') { if (u > .12 && u < .88) B.px(x, y, p.c) }
      else if (p.k === 'star') { const r = p.r * (1 - u * u), w = Math.max(0, r * .22); B.line(x - r, y, x + r, y, p.c, 1); B.line(x, y - r, x, y + r, p.c, 1); if (w > .8) B.disc(x, y, w + 1, p.c, 1); B.glow(x, y, r * 1.6 + 4, [140, 130, 110], 1 - u) }
      else if (p.k === 'ring') { const e = 1 - (1 - u) * (1 - u); B.ring(x, y, p.r0 + (p.r1 - p.r0) * e, Math.max(.9, p.w * (1 - u)), p.c, 1) }
    }
    // 土碎那一下的白块，盖在灰上头
    for (const p of this.p) if (p.k === 'pop') { const r = Math.round(11 * (1 - p.t / p.life * .45)); B.rect(p.x - ox - r, p.y - oy - r, r * 2, r * 2, p.c, 1) }
  }
}
// 一团散开的灰：网点越来越稀
function puff(B, x, y, r, c, a) { const t = a * 16, S = B.S, X0 = Math.max(0, Math.ceil(x - r)), X1 = Math.min(B.W - 1, Math.floor(x + r)), Y0 = Math.max(0, Math.ceil(y - r)), Y1 = Math.min(B.H - 1, Math.floor(y + r)); for (let j = Y0; j <= Y1; j++) for (let i = X0; i <= X1; i++) { const d = ((i - x) * (i - x) + (j - y) * (j - y)) / (r * r); if (d < 1 && BAY[(j & 3) * 4 + (i & 3)] < t * (1.25 - d)) { B.A[j * S + i] = c; B.T[j * S + i] = 0 } } }

// 正在挖的那格：裂口从钻头顶着的那边往里爬，u 是挖掉几成
function crack(B, c, r, u, x0, y0, dx, dy, hot) {
  if (u <= 0) return; const ck = hot ? C.fa4 : C.e0, cs = hot ? C.fa2 : C.blk, top = hot ? 1 : 0; const n = 2 + Math.floor(u * 5), cx = x0 + TS / 2 - dx * TS * .46, cy = y0 + TS / 2 - dy * TS * .46, base = Math.atan2(dy, dx);
  for (let i = 0; i < n; i++) { let a = base + (hash(c, r, 300 + i) - .5) * 2.5, x = cx + (dx ? 0 : (hash(c, r, 310 + i) - .5) * 14), y = cy + (dy ? 0 : (hash(c, r, 320 + i) - .5) * 14); const m = 1 + Math.ceil(u * 3.4); for (let j = 0; j < m; j++) { a += (hash(c * 7 + i, r * 5 + j, 330) - .5) * 1.5; const l = 3 + hash(c + i, r + j, 340) * 4.5, x1 = cl(x + Math.cos(a) * l, x0 + 1, x0 + TS - 2), y1 = cl(y + Math.sin(a) * l, y0 + 1, y0 + TS - 2); B.line(x, y + 1, x1, y1 + 1, cs, top); B.line(x, y, x1, y1, ck, top); if (u > .45 && (i + j) % 2) B.line(x + 1, y, x1 + 1, y1, ck, top); x = x1; y = y1 } }
}
// 拖绳：人 → 第一块 → 第二块 …… 亮一节暗一节，绷得越重越直
function rope(B, pts, ox, oy, t) { let k = Math.floor(t * 10) % 4; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]))), sag = Math.max(0, 5 - n * .22); for (let j = 0; j < n; j++, k++) { const u = j / n, x = a[0] + (b[0] - a[0]) * u - ox, y = a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * sag - oy; B.px(x, y, (k & 3) < 3 ? C.fa3 : C.fa4, (k & 3) < 3) } } }
function lump(B, q, x, y, t) { const a = lumpArt(q.k)[q.id % 3], k = ((Math.round(q.a / TAU * 12) % 12) + 12) % 12; B.spr(a[k], x, y); if ((t * .7 + q.id * .37) % 2.2 < .1) B.px(x - 1, y - 2, C.wht, 1) }

// 光炮：从炮口到碰着的地方。hot 是刚开火那一下多亮
function beam(B, x0, y0, x1, y1, t, lv, hot) {
  const w = 1 + lv * .7 + hot * 1.6 + Math.sin(t * 70) * .35, n = Math.hypot(x1 - x0, y1 - y0), dx = (x1 - x0) / n, dy = (y1 - y0) / n;
  for (let q = 0; q < 2; q++) { let px = x0, py = y0; for (let d = 6; d < n; d += 6) { const o = Math.sin(d * .11 - t * 46 + q * 3.1) * (1.6 + lv * .5) * Math.min(1, d / 30), x = x0 + dx * d - dy * o, y = y0 + dy * d + dx * o; B.line(px, py, x, y, C.za, 1); px = x; py = y } }
  B.limb(x0, y0, w + 1.2, x1, y1, w + 1.2, C.za, 1); B.limb(x0, y0, w + .2, x1, y1, w + .2, C.zb, 1); B.limb(x0, y0, Math.max(.7, w - .8), x1, y1, Math.max(.7, w - .8), C.zc, 1);
  const g = Math.min(.8, .25 + n / 160); for (let d = 0; d < n; d += 22) B.glow(x0 + dx * d, y0 + dy * d, 15 + lv * 3 + hot * 8, [26, 92, 100], g); // 贴脸打的时候别晃眼
  B.disc(x0, y0, w + 2.4 + hot * 2, C.zc, 1);
}
const API = { FX, crack, rope, lump, beam, puff, lumpArt };
if (typeof module !== 'undefined') module.exports = API; root.FXS = API;
})(typeof window !== 'undefined' ? window : globalThis);
