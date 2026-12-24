'use strict';
// 特效和时间：纸屑、火星、灰尘、飘字、震动、停顿、慢动作；还有一条能等的“时间线”，演出都写在上面。
(function (root) {
const D = root.Draw, C = D.C, TAU = 6.2832;
const cl = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const EASE = { lin: u => u, out: u => 1 - (1 - u) ** 3, in: u => u * u * u, io: u => u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2, back: u => 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2, bounce: u => { const n = 7.56, d = 2.75; return u < 1 / d ? n * u * u : u < 2 / d ? n * (u -= 1.5 / d) * u + .75 : u < 2.5 / d ? n * (u -= 2.25 / d) * u + .94 : n * (u -= 2.625 / d) * u + .984 } };
const calm = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); // 系统里关了动画的人：不抖屏、不闪白
let P = [], TW = [], TX = [], shake = 0, shT = 0, stop = 0, slow = 1, slowT = 0, flash = 0;

const Fx = {
  t: 0, EASE, rnd, pick, cl,
  // ---- 渐变：把 o 的几个数在 d 秒里变过去 ----
  to(o, v, d = .25, ease = 'out', delay = 0) { for (const k in v) TW = TW.filter(w => !(w.o === o && w.k === k)); for (const k in v) TW.push({ o, k, a: null, b: v[k], d, t: -delay, e: EASE[ease] }); return Fx },
  kill(o) { TW = TW.filter(w => w.o !== o) },
  // ---- 停一下、慢下来、震一下、闪一下 ----
  stop(s) { stop = Math.max(stop, s) }, slow(k, s) { slow = k; slowT = s }, shake(v) { if (!calm) shake = Math.max(shake, v) }, flash(v) { if (!calm) flash = Math.max(flash, v) }, get flashV() { return flash },
  clear() { P = []; TW = []; TX = []; shake = stop = flash = 0; slow = 1; slowT = 0 },
  // ---- 飘字 ----
  text(s, x, y, c = C.wht, o = {}) { const p = { s: String(s), x, y, c, z: o.z || 1, d: o.d || .9, t: -(o.delay || 0), up: o.up == null ? 16 : o.up, ol: o.ol || C.ink, big: o.big, num: o.num, pop: o.pop, bg: o.bg }; TX.push(p); return p },
  hush() { for (const p of TX) p.d = Math.min(p.d, Math.max(0, p.t) + .1) }, // 飘着的字赶紧收掉
  // ---- 碎屑 ----
  add(p) { if (P.length < 700) P.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, dr: 1, t: 0, d: .6, c: C.wht, w: 1, h: 1, top: 1 }, p)) },
  dust(x, y, n = 6, c = C.f4) { for (let i = 0; i < n; i++) Fx.add({ x: x + rnd(-6, 6), y: y + rnd(-1, 1), vx: rnd(-30, 30), vy: rnd(-14, -2), dr: 3, d: rnd(.25, .5), c, w: pick([1, 2, 2]), h: 1, top: 0, dith: 1 }) },
  spark(x, y, n = 8, c = [C.l3, C.l2, C.l1], sp = 90) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(.3, 1) * sp; Fx.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, dr: 4, d: rnd(.18, .42), c: pick(c), line: 1 }) } },
  // 撕碎的纸：慢慢飘下来，翻着面
  shred(x, y, n = 16, cs = [C.p2, C.p1, C.p0]) { for (let i = 0; i < n; i++) Fx.add({ x: x + rnd(-7, 7), y: y + rnd(-10, 6), vx: rnd(-46, 46), vy: rnd(-86, -16), g: 120, dr: 1.8, d: rnd(.7, 1.5), c: pick(cs), w: pick([1, 2, 2, 3]), h: pick([1, 2, 2]), sway: rnd(8, 26), ph: rnd(0, 6), floor: y + rnd(8, 20), top: 0 }) },
  ember(x, y, n = 1, sp = 1) { for (let i = 0; i < n; i++) Fx.add({ x: x + rnd(-2, 2), y, vx: rnd(-7, 7) * sp, vy: rnd(-34, -12) * sp, g: -8, dr: .6, d: rnd(.5, 1.3), c: pick([C.l2, C.l1, C.l0]), sway: 10, ph: rnd(0, 6) }) },
  heart(x, y, n = 5) { for (let i = 0; i < n; i++) Fx.add({ x: x + rnd(-9, 9), y: y + rnd(-6, 2), vy: rnd(-34, -16), dr: .8, d: rnd(.5, .9), spr: 'sip1', delay: i * .05 }) },
  star(x, y, n = 8, c = [C.g2, C.g1, C.wht]) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(24, 80); Fx.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, g: 60, dr: 2, d: rnd(.4, .9), c: pick(c), plus: 1 }) } },
  smoke(x, y, n = 6, c = C.gry, r = 5) { for (let i = 0; i < n; i++) Fx.add({ x: x + rnd(-4, 4), y: y + rnd(-3, 3), vx: rnd(-14, 14), vy: rnd(-26, -8), dr: 1.4, d: rnd(.4, .9), c, puff: rnd(r * .6, r * 1.3) }) },
  burst(x, y, r = 22, c = C.wht, d = .3, n = 9) { Fx.add({ x, y, burst: r, n, c, d, tw: rnd(0, 1) }) },
  ring(x, y, r = 20, c = C.wht, d = .3) { Fx.add({ x, y, ring: r, c, d }) },
  // 一刀：从 a 角到 b 角的弧
  slash(x, y, r, a, b, c = C.wht, d = .16) { Fx.add({ x, y, slash: r, a, b, c, d }) },
  // ---- 每帧 ----
  // 返回这一帧真正走过的时间（停顿时是 0，慢动作时变小）
  tick(dt) {
    if (slowT > 0) { slowT -= dt; if (slowT <= 0) slow = 1 } const real = dt; if (stop > 0) { stop -= dt; dt = 0 } dt *= slowT > 0 ? slow : 1; Fx.t += dt;
    for (const w of TW) { w.t += dt; if (w.t < 0) continue; if (w.a === null) w.a = w.o[w.k]; const u = Math.min(1, w.t / w.d); w.o[w.k] = w.a + (w.b - w.a) * w.e(u); if (u >= 1) w.done = 1 } if (TW.length) TW = TW.filter(w => !w.done);
    for (const p of P) { if (p.delay > 0) { p.delay -= dt; continue } p.t += dt; const k = Math.exp(-p.dr * dt); p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += p.vx * dt + (p.sway ? Math.sin(p.t * 7 + p.ph) * p.sway * dt : 0); p.y += p.vy * dt; if (p.floor && p.y > p.floor) { p.y = p.floor; p.vx = p.vy = 0; p.sway = 0 } } P = P.filter(p => p.t < p.d);
    for (const p of TX) p.t += dt; TX = TX.filter(p => p.t < p.d);
    shT += real; shake = shake > .3 ? shake * Math.exp(-9 * real) : 0; flash = flash > 2 ? flash * Math.exp(-10 * real) : 0;
    D.shx = shake ? Math.round(Math.sin(shT * 71) * shake) : 0; D.shy = shake ? Math.round(Math.cos(shT * 57) * shake * .7) : 0; return dt;
  },
  draw() {
    for (const p of P) { if (p.delay > 0) continue; const u = p.t / p.d;
      if (p.spr) { if (u < .75 || (p.t * 20 | 0) % 2) D.spr(p.spr, Math.round(p.x), Math.round(p.y), { top: 1 }) }
      else if (p.burst) D.burst(p.x, p.y, u, p.n, p.burst * .25, p.burst, p.c, p.tw);
      else if (p.ring) D.ring(p.x, p.y, p.ring * EASE.out(u), u < .5 ? 2 : 1, p.c, 1);
      else if (p.slash) { const a = p.a + (p.b - p.a) * Math.max(0, u * 1.6 - .6), b = p.a + (p.b - p.a) * Math.min(1, u * 1.8), n = 10; let q = null; for (let i = 0; i <= n; i++) { const g = a + (b - a) * i / n, e = [p.x + Math.cos(g) * p.slash, p.y + Math.sin(g) * p.slash * .8]; if (q) D.line(q[0], q[1], e[0], e[1], i > n / 2 ? 2 : 1, p.c, 1); q = e } }
      else if (p.puff) D.puff(p.x, p.y, p.puff * (.6 + u), p.c, .5 * (1 - u), p.top);
      else if (p.line) D.line(p.x, p.y, p.x - p.vx * .03, p.y - p.vy * .03, 1, p.c, 1);
      else if (p.plus) { D.px(p.x, p.y, p.c, 1); if ((p.t * 14 | 0) % 2) { D.px(p.x - 1, p.y, p.c, 1); D.px(p.x + 1, p.y, p.c, 1); D.px(p.x, p.y - 1, p.c, 1); D.px(p.x, p.y + 1, p.c, 1) } }
      else if (p.dith) D.dith(p.x, p.y, p.w + 1, p.h + 1, p.c, .8 * (1 - u), p.top);
      else D.rect(p.x, p.y, p.sway && (p.t * 9 + p.ph | 0) % 3 === 0 ? 1 : p.w, p.h, p.c, p.top); }
  },
  drawText() { for (const p of TX) { if (p.t < 0) continue; const hw = (p.num ? root.Soldier.numW(p.s) : D.tw(p.s, p.z)) / 2 + (p.bg ? 8 : 4); p.x = cl(p.x, hw, Math.max(hw, D.W - hw)); // 不许出框
    const u = p.t / p.d, y = p.y - p.up * EASE.out(Math.min(1, u * 1.6)); if (u > .8 && (p.t * 24 | 0) % 2) continue; if (p.num) root.Soldier.digits(p.s, Math.round(p.x - root.Soldier.numW(p.s) / 2), Math.round(y - 9), p.c, p.ol); else { if (p.bg) { const w = D.tw(p.s) + 8; D.rect(Math.round(p.x - w / 2), Math.round(y) - 14, w, 17, C.blk, 1); D.rect(Math.round(p.x - w / 2) + 1, Math.round(y) - 13, w - 2, 15, p.c, 1); D.rect(Math.round(p.x - w / 2) + 2, Math.round(y) - 12, w - 4, 13, C.blk, 1) } D.text(p.s, p.x, y - 12 * p.z, p.c, p.ol, p.pop && u < .1 ? p.z + 1 : p.z, .5, 0) } } },
  get n() { return P.length },
};

// ---- 时间线：function*(){ yield 秒数; yield* 别的; } ----
Fx.seq = () => { let st = [], w = 0; const q = {
  go(g) { st = [g]; w = 0; q.step() }, stop() { st = []; w = 0 }, get busy() { return st.length > 0 },
  step() { while (st.length && w <= 0) { const r = st[st.length - 1].next(); if (r.done) st.pop(); else if (r.value && r.value.next) st.push(r.value); else w += r.value || 0 } },
  tick(dt) { if (!st.length) return; w -= dt; q.step(); if (!st.length) w = 0 } }; return q };
root.Fx = Fx;
})(window);
