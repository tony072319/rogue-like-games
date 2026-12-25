'use strict';
// 声音全部现算，没有音频文件。半夜散了局的牌桌，能响的只有桌上那些东西：纸牌、木签、麻将牌、搪瓷缸、瓜子、蜡烛，外加一把低音三弦、一把琵琶、一面闷鼓。
// 分三层：MAKE 是料，一样东西敲一下，算成一小段波形存着；FX 是音效，把料按时间摆开，一个名字一段；最后是曲子，按拍子往前排。
// 音都落在同一个五声音阶上：0 是低音 A，加 5 高八度。音效和曲子怎么撞都不打架。
(function (root) {
const SCALE = [0, 3, 5, 7, 10], hz = n => 110 * 2 ** (Math.floor(n / 5) + SCALE[((n % 5) + 5) % 5] / 12);
const dice = s => { const z = new Int32Array([Math.imul(s, 0x9e3779b1) ^ 0x5bd1e995]); return () => ((z[0] = Math.imul(z[0], 1664525) + 1013904223) >>> 0) / 4294967296 }; // 自己的骰子：同一样料每次算出来都一样，好查
const ramp = (a, b, u) => { u = Math.max(0, Math.min(1, (u - a) / (b - a))); return u * u * (3 - 2 * u) };

// ==================== 料 ====================
// 都按 44100 算，不管手机实际用多少，放的时候浏览器自己会换算。这样不必等第一次点屏幕，开头画面闲着时就能先算好
const sr = 44100, TAU = Math.PI * 2, bank = {};
function Lab(A) {
  // 会滑的滤波器：at 定频率，b 带通、l 低通、h 高通。数都存在定长数组里，存成普通变量会慢四五倍
  function svf(q) {
    const k = 1 / q, z = new Float64Array(6), run = x => { const v = z[3] * (z[0] + z[2] * (x - z[1])), w = z[1] + z[2] * v; z[0] = 2 * v - z[0]; z[1] = 2 * w - z[1]; z[4] = v; z[5] = w };
    return { at(f) { z[2] = Math.tan(Math.PI * Math.min(.45, f / sr)); z[3] = 1 / (1 + z[2] * (z[2] + k)) }, b(x) { run(x); return z[4] * k }, l(x) { run(x); return z[5] }, h(x) { run(x); return x - k * z[4] - z[5] } };
  }
  // 敲一下：几根各自衰下去的正弦。一根 = [频率, 多响, 几秒衰没, 刚敲时高几成（负的是先低后高）, 几秒回正, 几秒才起来, 起头的相位]
  function ring(d, at, v, list) {
    const s0 = Math.round(at * sr);
    for (const [f, a, T, bend = 0, bt = .03, up = 0, ph = 0] of list) {
      if (f > sr * .45) continue;
      const r = 10 ** (-3 / (T * sr)), n = Math.min(d.length - s0, Math.ceil(T * 1.2 * sr)), k = up ? Math.exp(-1 / (up * sr)) : 0; let c = a * v * Math.cos(ph), s = a * v * Math.sin(ph), cw = 0, sw = 0, e = up ? 1 : 0;
      for (let j = 0; j < n; j++) {
        if (!(j & 31) && (!j || bend)) { const w = TAU * f * (1 + bend * Math.exp(-j / sr / bt)) / sr; cw = Math.cos(w) * r; sw = Math.sin(w) * r }
        d[s0 + j] += s * (1 - e); e *= k; const x = c * cw - s * sw; s = s * cw + c * sw; c = x;
      }
    }
  }
  // 一口气：噪声过滤波器。k 是 b 带通、l 低通、h 高通；f0 滑到 f1；a 几秒起来；s 收得多快（3＝到头正好没了），也可以给一个轮廓 s(u)
  function hiss(d, R, at, dur, v, k, f0, f1, q = 1, a = .002, s = 3) {
    const s0 = Math.round(at * sr), n = Math.min(d.length - s0, Math.floor(dur * sr)), F = svf(q), out = F[k], an = a * sr, zn = .004 * sr, own = typeof s === 'function', fall = own ? 1 : Math.exp(-2.3 * s / n); let e = v;
    for (let j = 0; j < n; j++) { if (!(j & 15)) { F.at(f0 * (f1 / f0) ** (j / n)); if (own) e = v * s(j / n) } d[s0 + j] += out(R() * 2 - 1) * e * Math.min(1, j / an, (n - j) / zn); e *= fall }
  }
  // 颗粒：一粒粒小爆裂过一个会滑的带通。纸撕开、火里噼啪、瓜子响都是它。r0、r1 是一秒几粒，shape(u) 是轮廓
  function grit(d, R, at, dur, v, r0, r1, f0, f1, q = 1, shape = u => Math.exp(-6 * u)) {
    const s0 = Math.round(at * sr), n = Math.min(d.length - s0, Math.floor(dur * sr)), F = svf(q); let e = 0, y = 0;
    for (let j = 0; j < n; j++) { const u = j / n; if (!(j & 15)) { F.at(f0 * (f1 / f0) ** u); e = shape(u) * v } const x = R() < (r0 + (r1 - r0) * u) / sr ? (R() < .5 ? -1 : 1) * (.25 + R() ** 3 * 1.6) : 0; y += (x - y) * .5; d[s0 + j] += F.b(y) * 11 * e } // y：把每一粒的尖头磨圆一点
  }
  const drive = (d, k) => { const z = Math.tanh(k); for (let j = 0; j < d.length; j++) d[j] = Math.tanh(d[j] * k) / z };

  // 弦：拨片一拨，鼓包在弦上来回跑，每跑一圈高音掉一点。三弦蒙皮，闷、短、带一声“嘣”；琵琶是木面，亮一点
  const STR = { s: { T: 1.8, ref: 110, hf: 2500, Th: .22, w: .00015, pos: .13, dry: .5, body: [[196, 2.6, .55], [430, 2.2, .8], [1020, 1.5, .8]], tap: [[178, .5, .06], [322, .5, .045], [560, .3, .03]], tick: .3 }, p: { T: 1.5, ref: 440, hf: 3800, Th: .26, w: .00008, pos: .11, dry: .8, body: [[520, 2, .5], [1350, 1.6, .5]], tap: [[420, .3, .035], [810, .25, .025]], tick: .22 } };
  function string(kind, n) {
    const S = STR[kind], f = hz(n), T = S.T * (S.ref / f) ** .45, len = Math.floor(sr * T * .95), d = new Float32Array(len), R = dice(77 + (n + 20) * 131);
    const rho = 10 ** (-3 / (T * f)), G = Math.min(.999, 10 ** (-3 / (S.Th * f)) / rho) ** 2, ch = Math.cos(TAU * S.hf / sr), B = 1 - G * ch, C = 1 - G, a = (B - Math.sqrt(B * B - C * C)) / C, w = TAU * f / sr;
    const N = sr / f - Math.atan2(a * Math.sin(w), 1 - a * Math.cos(w)) / w, M = Math.floor(N - .5), fr = N - M, c = (1 - fr) / (1 + fr), L = new Float32Array(M), wid = Math.max(1.2, S.w * sr), hop = Math.round(M * S.pos); let m = 0, z = 0;
    const bump = x => { x = (x % M + M) % M; return Math.exp(-((Math.min(x, M - x) / wid) ** 2)) }; for (let j = 0; j < M; j++) { z += (R() * 2 - 1 - z) * .5; L[j] = bump(j - wid * 2) - bump(j - wid * 2 - hop) + z * .22; m += L[j] / M }
    for (let j = 0; j < M; j++) L[j] -= m;
    let p = 0, lp = 0, px = 0, py = 0; const raw = new Float32Array(len);
    for (let j = 0; j < len; j++) { const x = L[p]; lp = (1 - a) * x + a * lp; const y = rho * lp, q = c * y + px - c * py; px = y; py = q; L[p] = q; if (++p === M) p = 0; raw[j] = x; d[j] = x * S.dry }
    for (const [bf, q, v] of S.body) { const g = Math.tan(Math.PI * bf / sr), k = 1 / q, h = 1 / (1 + g * (g + k)); let u = 0, z = 0; for (let j = 0; j < len; j++) { const v1 = h * (u + g * (raw[j] - z)), v2 = z + g * v1; u = 2 * v1 - u; z = 2 * v2 - z; d[j] += v1 * k * v } }
    ring(d, 0, S.tick * 1.4, S.tap); hiss(d, R, 0, .007, S.tick, 'b', 2400, 1500, .8, .0004, 2);
    // 再垫一层差一丝丝的长音，声音才活。先量好原来那根泛音的高低和相位，跟着它走，免得半路互相抵消
    const m0 = Math.round(sr * .06); for (const [k, g, off] of [[1, .16, 1.0009], [2, .1, .9993], [3, .06, 1.0011]]) { let re = 0, im = 0; for (let j = 0; j < m0; j++) { re += d[j] * Math.cos(w * k * j); im += d[j] * Math.sin(w * k * j) } ring(d, 0, Math.hypot(re, im) * 2 * g / m0, [[f * k * off, 1, T * 1.2, 0, .03, .004, Math.atan2(re, im)]]) }
    return d;
  }

  const MAKE = {
    // —— 纸 ——
    card: [.1, (d, R) => { const k = .88 + .24 * R(); hiss(d, R, 0, .003, .5, 'h', 3500, 3500, .7, .0005, 1.5); hiss(d, R, .003, .05, 1.1, 'b', 2900 * k, 1700 * k, .8, .0006, 3); hiss(d, R, .003, .022, .8, 'b', 5600 * k, 4200, .7, .0005, 3); hiss(d, R, .003, .036, 1.1, 'b', 820 * k, 560 * k, 1.1, .001, 3); ring(d, .003, .12, [[430 * k, 1, .04], [790 * k, .7, .028]]) }, 3],
    slide: [.15, (d, R) => { hiss(d, R, 0, .14, 1, 'b', 1700, 4300, 1.1, .035, 1.1); grit(d, R, 0, .13, .16, 420, 760, 2600, 4400, 1.2, u => Math.sin(Math.PI * u)); hiss(d, R, .125, .014, .8, 'b', 3600, 2400, .8, .0006, 3) }, 3],
    felt: [.2, (d, R) => { ring(d, 0, 1, [[150, .8, .1, .7, .012], [262, .7, .07, .3, .01], [420, .6, .05, .2, .01], [690, .4, .032]]); hiss(d, R, 0, .055, 1.2, 'l', 1700, 450, .7, .001); hiss(d, R, 0, .024, .6, 'b', 2400, 1700, .8, .0008) }],
    shuf: [.42, (d, R) => { let t = 0, g = .034; for (let k = 0; k < 19; k++) { const v = .5 + .5 * k / 19; hiss(d, R, t, .015, v, 'b', 2700 + R() * 1500, 1900, .9, .0005, 2.6); hiss(d, R, t, .02, v * .5, 'b', 700 + 200 * R(), 560, 1.2, .001, 3); t += g; g = Math.max(.011, g * .91) } }],
    // 撕：先“嗤”地开个口子，再一路“啦——”撕到底。声音越来越低，颗粒越来越稀，最后断开那一下
    rip: [.54, (d, R) => {
      const jerk = u => .5 + .5 * Math.abs(Math.sin(u * 46 + 1.6 * Math.sin(u * 11))) ** .6, go = u => (.9 * Math.exp(-u / .03) + ramp(.04, .26, u) * (1 - ramp(.86, .97, u)) * (.6 + .4 * u)) * jerk(u);
      grit(d, R, 0, .48, 1, 2800, 230, 5400, 820, 2.1, go); grit(d, R, 0, .48, .42, 1300, 160, 2500, 430, 1.4, go); hiss(d, R, 0, .48, .75, 'b', 5600, 1000, 1.5, .001, go); hiss(d, R, 0, .3, .16, 'h', 6500, 5000, .7, .001, u => go(u) * (1 - u));
      ring(d, 0, .22, [[250, 1, .05, .5, .01], [470, .6, .03]]); hiss(d, R, .455, .04, 1.3, 'b', 2100, 1100, .8, .0005); hiss(d, R, .455, .035, 1.1, 'b', 720, 480, 1.1, .001);
    }, 3],
    crunch: [.36, (d, R) => { grit(d, R, 0, .07, 1, 4200, 2000, 3300, 1500, .9, u => Math.exp(-4 * u)); ring(d, 0, .8, [[172, 1, .07, .5, .012], [318, .8, .05], [610, .5, .03]]); grit(d, R, .1, .22, .9, 2600, 420, 2700, 850, 1, u => Math.exp(-3.6 * u)); hiss(d, R, .1, .14, .35, 'b', 3900, 1500, 1, .003, 2.4); ring(d, .1, .5, [[140, 1, .08, .4, .012], [262, .7, .05]]) }, 2],
    // —— 木、骨、瓷 ——
    stick: [.09, (d, R) => { const k = .96 + .08 * R(); ring(d, 0, 1, [[1760, 1, .036], [2890 * k, .6, .024], [4430 * k, .4, .016], [6650 * k, .22, .011], [640 * k, .35, .024]]); hiss(d, R, 0, .003, .5, 'h', 2500, 2500, .7, .0004, 1.5) }, 3],
    knock: [.17, (d, R) => { ring(d, 0, 1, [[196, .8, .07, .25, .01], [318, .85, .06], [497, .8, .048], [742, .65, .038], [1180, .4, .024], [1790, .2, .014]]); hiss(d, R, 0, .009, .6, 'l', 2600, 1000, .7, .0005) }],
    bang: [.5, (d, R) => { ring(d, 0, 1, [[659, 1, .21, .012, .01], [1009, .5, .1], [1595, .38, .06], [2470, .22, .034], [3690, .12, .02], [329, .3, .1]]); hiss(d, R, 0, .004, .4, 'b', 3000, 2400, .8, .0004, 2) }],
    tile: [.15, (d, R) => { const k = .94 + .12 * R(), hit = (t, v, z) => { ring(d, t, v, [[2380 * z, 1, .027], [3290 * z, .8, .023], [4720 * z, .55, .017], [6900 * z, .32, .011], [1240 * z, .45, .032]]); hiss(d, R, t, .002, v * .5, 'h', 3000, 3000, .7, .0003, 1.5) }; hit(0, 1, k); hit(.016 + .01 * R(), .5, k * 1.05); ring(d, .001, .7, [[225, 1, .06], [382, .8, .045], [640, .4, .03]]) }, 3],
    mug: [.75, (d, R) => { ring(d, 0, 1, [[1318.5, 1, .55, -.055, .05], [1326, .7, .5, -.055, .05], [3010, .42, .3, -.03, .04], [3049, .33, .28, -.03, .04], [4890, .24, .19], [6720, .13, .12], [659, .3, .2, -.05, .05]]); hiss(d, R, 0, .003, .4, 'h', 4000, 4000, .7, .0004, 1.5) }],
    crown: [1.15, (d, R) => { let t = 0, g = .17, v = 1; for (let k = 0; k < 17 && t < 1.05; k++) { const z = 1 + (k % 2 ? .035 : 0) + .01 * R(), T = Math.max(.05, .3 - k * .02); ring(d, t, v, [[1480 * z, 1, T], [2212 * z, .7, T * .8], [3391 * z, .5, T * .6], [4870 * z, .32, T * .4], [6620 * z, .18, T * .28], [420, .5, .04]]); t += g; g = Math.max(.02, g * .8); v = Math.max(.12, v * .86) } }],
    seed: [.14, (d, R) => { grit(d, R, 0, .12, .8, 1500, 260, 6400, 5200, 1.1, u => Math.exp(-3.4 * u)); hiss(d, R, 0, .075, .7, 'h', 6000, 5600, .7, .0012) }, 3],
    // —— 皮、铜 ——
    drum: [.55, (d, R) => { let p = 0; for (let j = 0; j < d.length; j++) { const t = j / sr; p += TAU * 72 * (1 + 1.7 * Math.exp(-t / .016) + .25 * Math.exp(-t / .07)) / sr; d[j] = Math.sin(p) * Math.exp(-t / .075) * Math.min(1, t / .001) } drive(d, 2.8); for (let j = 0; j < d.length; j++) d[j] *= .72; ring(d, 0, 1.25, [[158, .5, .17, .12, .02], [222, .9, .17, .1, .02], [345, .95, .14, .06, .02], [512, .75, .1], [760, .45, .07], [1130, .25, .04]]); hiss(d, R, 0, .016, 1.4, 'l', 3200, 800, .7, .0006); hiss(d, R, 0, .045, 1.1, 'b', 1500, 750, 1, .001) }],
    tom: [.32, (d, R) => { ring(d, 0, 1, [[131, .7, .15, .45, .018], [209, .8, .13, .2, .012], [301, .95, .11, .1, .012], [466, .85, .085], [702, .6, .06], [1060, .32, .04]]); hiss(d, R, 0, .013, 1.1, 'l', 3000, 900, .7, .0006); drive(d, 1.1) }],
    heart: [.32, (d, R) => { ring(d, 0, 1, [[57, .42, .14, .9, .02], [114, .48, .13, .5, .02], [196, .9, .13, .25, .015], [318, 1.05, .12, .2, .012], [470, 1, .1], [690, .68, .065], [980, .3, .035]]); hiss(d, R, 0, .035, .8, 'l', 1400, 450, .7, .002); drive(d, 1.2) }],
    gong: [2.6, (d, R) => { ring(d, 0, 1, [[1, .8, 2.3], [1.004, .45, 2.1], [1.34, .22, 1.4], [1.5, .6, 1.9], [2, .62, 1.6], [2.47, .4, 1.1], [3.01, .66, 1.25], [3.52, .42, 1], [4.03, .56, .95], [4.9, .44, .8], [5.6, .4, .7], [6.7, .36, .6], [8.1, .28, .5], [9.7, .2, .42], [12.3, .13, .34], [15.1, .08, .28]].map(([k, a, T]) => [220 * k * (1 + .004 * R()), a, T, .085, .11, k > 2.2 ? .0035 * k : 0])); ring(d, 0, .7, [[150, 1, .09, .4, .015], [330, .7, .05], [560, .4, .035]]); hiss(d, R, 0, .03, .6, 'l', 3000, 900, .7, .0008); hiss(d, R, 0, .4, .12, 'h', 4200, 5200, .7, .03, 2.4) }],
    low: [3.4, (d, R) => { ring(d, 0, 1, [[.5, .4, 2.2], [1, .75, 3], [1.012, .42, 2.8], [1.49, .5, 2.5], [1.98, .75, 2.3], [2.6, .7, 1.9], [3.04, 1, 1.9], [3.9, .85, 1.5], [4.7, .76, 1.25], [5.9, .62, 1], [7.3, .5, .8], [9.1, .36, .6], [11.6, .22, .42]].map(([k, a, T]) => [110 * k * (1 + .004 * R()), a, T, .075, .16, k > 3 ? .003 * k : 0])); ring(d, 0, .9, [[84, 1, .16, .7, .02], [230, .8, .08], [410, .7, .055], [730, .4, .035]]); hiss(d, R, 0, .05, .7, 'l', 2200, 600, .7, .001) }],
    // —— 气、火、水 ——
    pop: [.09, (d, R) => { ring(d, 0, 1, [[920, 1, .062, -.62, .014], [1840, .16, .035, -.62, .014]]); hiss(d, R, 0, .002, .15, 'h', 2500, 2500, .7, .0004, 1.5) }],
    whip: [.26, (d, R) => { hiss(d, R, 0, .25, 1, 'b', 480, 2600, 1.5, .13, .9); hiss(d, R, .02, .22, .06, 'h', 3000, 5200, .7, .11, 1) }],
    breath: [.75, (d, R) => { hiss(d, R, 0, .72, 1, 'b', 900, 400, 1.1, .07, 1.5); hiss(d, R, 0, .66, .26, 'b', 2000, 1100, 1.6, .06, 1.7); hiss(d, R, 0, .3, .03, 'h', 4800, 4200, .7, .05, 2) }],
    flame: [1, (d, R) => { hiss(d, R, 0, .98, 1, 'b', 260, 620, .8, .13, 1.3); hiss(d, R, 0, .6, .6, 'b', 700, 1700, .8, .1, 1.7); for (let j = 0; j < d.length; j++) { const t = j / sr; d[j] *= .72 + .28 * Math.sin(TAU * (12 * t + .5 * Math.sin(TAU * 3.1 * t))) } grit(d, R, .04, .9, .42, 60, 18, 3000, 1700, 2.4, u => 1 - .7 * u) }],
    spark: [.07, (d, R) => { const f = 1500 + 2600 * R(); hiss(d, R, 0, .003, .8, 'h', f, f, .7, .0003, 1.5); ring(d, 0, 1, [[f, 1, .014], [f * 1.7, .5, .009], [f * .4, .4, .02]]) }, 4],
    crack: [.6, (d, R) => { hiss(d, R, 0, .02, 2.6, 'h', 900, 900, .7, .0003, 2); hiss(d, R, 0, .11, 2, 'b', 2300, 700, .6, .0004); hiss(d, R, 0, .28, .7, 'l', 1000, 180, .7, .001, 2.6); ring(d, 0, .5, [[92, 1, .2, 1.2, .02], [234, .8, .1, .4, .015], [402, .7, .07], [690, .4, .045]]); drive(d, 1.6); grit(d, R, .1, .48, .3, 150, 30, 4200, 2300, 1.6, u => 1 - u) }],
    drip: [.14, (d, R) => { const f = 820 + 700 * R(); ring(d, 0, 1, [[f, 1, .085, -.38, .028], [f * 2, .15, .04, -.38, .028]]) }, 4],
    splosh: [.42, (d, R) => { hiss(d, R, 0, .3, .8, 'b', 700, 2600, .8, .02, 2); hiss(d, R, .01, .16, .4, 'h', 3200, 4200, .7, .02, 2.2); for (let k = 0; k < 11; k++) { const f = 420 + 1100 * R(); ring(d, .02 + .28 * R(), .3 + .3 * R(), [[f, 1, .05 + .05 * R(), -.32, .025]]) } }],
    // 梅花A 吼：“哇——呀呀呀呀”，戏台上花脸那一嗓子，压低、压粗
    roar: [1.8, (d, R) => {
      const SY = [[0, .52, 'w'], [.52, .18, 'y'], [.7, .17, 'y'], [.87, .17, 'y'], [1.04, .74, 'y']], FB = { w: [290, 620, 2100, 3200], y: [280, 1900, 2600, 3400], a: [740, 1120, 2350, 3300] }, F = [4, 5, 7, 8].map(svf), [F0, F1, F2, F3] = F; let ph = 0, nz = 0, step = 0, open = 0, loud = 0, k = 0;
      for (let j = 0; j < d.length; j++) {
        if (!(j & 15)) { // 嘴怎么张、调门多高、多响，都是慢慢变的，十六点算一次就够
          const t = j / sr; while (k < 4 && t >= SY[k + 1][0]) k++; const [s0, len, on] = SY[k], u = (t - s0) / len; open = ramp(0, k ? .065 : .12, t - s0);
          F.forEach((f, m) => f.at((FB[on][m] + (FB.a[m] - FB[on][m]) * open) * .92));
          const tone = k === 0 ? 1 + .55 * ramp(0, .55, u) - .1 * ramp(.7, 1, u) : k < 4 ? 1.4 + .09 * k + .3 * Math.sin(Math.PI * u) : 1.95 - 1.1 * ramp(.06, 1, u); step = 94 * tone * (1 + .025 * Math.sin(TAU * 6.3 * t)) / sr;
          loud = Math.min(1, t / .04) * (.22 + .78 * open) * (k < 4 ? 1 - .75 * ramp(len - .035, len, t - s0) : 1 - ramp(.3, 1, u)) * (k === 0 ? .75 + .25 * u : k < 4 ? .9 : 1);
        }
        ph += step * (1 + .02 * (R() - .5)); nz += (R() * 2 - 1 - nz) * .4; const saw = 1 - 2 * (ph % 1), x = saw * saw * saw * (Math.floor(ph) % 2 ? .5 : 1) + nz * (.22 + .5 * (1 - open));
        d[j] = (F0.b(x) + F1.b(x) * .9 + F2.b(x) * .45 + F3.b(x) * .28) * loud;
      }
      drive(d, 1.5);
    }],
  };

  // 收拾一段波形：去直流、调到一样高、尾巴收干净。弦按耳朵觉得的响度调，不按最高点调，不然高音总比低音吵
  function trimUp(d, str) {
    const k = 1 - Math.exp(-TAU * 24 / sr), k2 = 1 - Math.exp(-TAU * 320 / sr); let lo = 0, pk = 1e-6, l2 = 0, en = 0; const m = Math.min(d.length, Math.floor(sr * .3));
    for (let j = 0; j < d.length; j++) { lo += (d[j] - lo) * k; d[j] -= lo; pk = Math.max(pk, Math.abs(d[j])); if (str && j < m) { l2 += (d[j] - l2) * k2; en += (d[j] - l2) ** 2 } }
    const g = str ? .1 / Math.sqrt(en / m + 1e-9) : 1 / pk, a = Math.floor(sr * .0006), z = Math.floor(Math.min(d.length * .3, sr * .03)); for (let j = 0; j < d.length; j++) d[j] *= g; for (let j = 0; j < a; j++) d[j] *= ramp(0, a, j); for (let j = 0; j < z; j++) d[d.length - 1 - j] *= ramp(0, z, j); return d;
  }
  const turn = {}; // 同一样料有几个样子，轮着用，连着响不像机关枪
  // 取料。'card' 轮着来；'<gong' 是倒着放；'s-3' 是三弦第 -3 个音
  function get(k) {
    if (bank[k]) return bank[k]; let d; if (k[0] === '<') { d = Float32Array.from(get(k.slice(1)).getChannelData(0)).reverse() } else if (/^[sp]-?\d+$/.test(k)) d = trimUp(string(k[0], +k.slice(1)), true); else { const [name, v] = k.split(':'), [len, f] = MAKE[name]; d = new Float32Array(Math.ceil(len * sr)); f(d, dice(1009 + name.charCodeAt(0) * 7919 + name.charCodeAt(1) * 104729 + (+v || 0) * 7907)); trimUp(d) }
    return keep(k, d);
  }
  const keep = (k, d) => { const b = A.createBuffer(1, d.length, sr); b.getChannelData(0).set(d); return bank[k] = b };
  const pickOne = k => { const n = MAKE[k] && MAKE[k][2]; return n ? k + ':' + (turn[k] = ((turn[k] || 0) + 1) % n) : k };
  // names 是要预先算好的单子。弦的上下头照实际用到的定：少一根，用到它时就得现算，会顿一下（test/sound.js 会核对）
  const row = (k, lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => k + (lo + i));
  return { get, keep, one: k => get(pickOne(k)), names: [...Object.keys(MAKE).flatMap(k => MAKE[k][2] ? row(k + ':', 0, MAKE[k][2] - 1) : [k]), ...row('s', -5, 14), ...row('p', 0, 24)] };
}

// ==================== 音效 ====================
const up = i => i < 10 ? i : 8 + i % 3; // 连着响就一级级往上；到顶了在上头打转，不再往上钻耳朵
const st = n => 2 ** (n / 12), GO = .19; // st：高 n 个半音是几倍。GO：“开打”那一锤在第几秒，画面上第一刀也是这时候落
// 弦上的音遇到 p（整体高低）时，找最近的那个音级，免得跑调
const near = (n, q) => { if (q === 1) return n; const f = Math.log2(hz(n) * q); let b = n, e = 9; for (let k = n - 12; k <= n + 12; k++) { const x = Math.abs(Math.log2(hz(k)) - f); if (x < e) { e = x; b = k } } return b };
// 每个名字：[多响, 混响多少, 把曲子压到几成, 压几秒]。写了后两样的是要紧的声音，再挤也不会被掐掉
const MIX = {
  pick: [.22, .08], drop: [.49, .1], stand: [.44, .12], back: [.15, .08], no: [.38, .06], sel: [.38, .06], ok: [.4, .12], go: [.32, .2], flip: [.24, .12], march: [.37, .1], draw: [.14, .1],
  hit: [.79, .1], big: [.72, .16], block: [.83, .12], kill: [.29, .16], rip: [.49, .12], run: [.39, .22], flush: [.44, .24], stack: [.37, .14], heal: [.27, .3], boom: [.84, .22], splash: [.25, .14],
  bite: [.67, .1, .3, .6], turn: [.37, .16, .3, 1.1], phew: [.25, .2], doom: [.45, .4, .02, 2.6], down: [.48, .35, .08, 2], beat: [.32, .1, .3, .7], save: [.37, .3, .3, 1], gone: [.49, .35, .06, 2.2],
  up: [.34, .2], wash: [.2, .14], take: [.34, .16], fire: [.46, .16], rule: [.53, .35, .2, 1.4], crown: [.39, .3, .1, 2], watch: [1, .75, .2, 1.6], blow: [.31, .25, .02, 1.8], roar: [.51, .3, .15, 1.6],
  win: [.43, .25, .08, 1.7], lose: [.66, .3, .02, 2.4], one: [.34, .25],
  drum: [.5, .22], charge: [.33, .26], times: [.36, .18], add: [.54, .12], sweep: [.36, .14], cut: [.5, .12], bank: [.33, .2],
};
// 谁一响，就把谁的余音收掉：悬着的那口气一揭晓就断；更夫一敲，“开打”那声锣让开
const CUTS = { turn: 'turn', phew: 'turn', doom: 'turn', watch: 'go' };
// a(料, 第几秒, 多响, 快慢, o) 摆一样料；p(第几个音, 第几秒, 多响, o) 拨一下琵琶；s(…) 拨一下三弦。o 里能写什么，看 put()
const FX = ({ a, p, s }) => ({
  // —— 手上的 ——
  pick() { a('slide', 0, .5, 1.25); a('card', .075, .75, 1.25) },
  drop() { a('felt', 0, 1); a('card', .002, .42, .82) },
  stand() { a('card', 0, 1, .92); a('felt', 0, .4, 1.15); a('pop', .1, 1.05) }, // 啪、啵
  back() { a('slide', 0, .8, .92); a('card', .13, .4, 1.3) },
  no() { a('knock', 0, .9, .8); a('knock', .1, .75, .71); s(-1, 0, .3, { cut: .14 }) },
  sel() { a('stick', 0, 1, 1.05); a('card', 0, .25, 1.5) },
  ok() { a('knock', 0, .7, 1.15); a('tile', .004, .4, .85); p(10, .01, .5, { cut: .32 }) },
  go() { [0, .06, .108, .148].forEach((t, k) => { a('tom', t, .4 + k * .13, 1 + k * .03); a('stick', t, .2 + k * .06, .6) }); a('drum', GO, 1.1); a('gong', GO, .32, 1); a('card', GO, .8, .8); a('seed', GO, .5) }, // 一把撒开的鼓点，落在 GO 那一下，正好赶上第一刀
  flip(i) { a('slide', 0, .5, .85); a('card', .085, .85, .9); s(up(i), .088, .7, { cut: .34 }) },
  march(i) { const r = i % 2 ? 1.08 : 1; for (const [t, v] of [[0, 1], [.17, .8]]) { a('felt', t, v, 1.35 * r + t * .5); a('card', t + .003, .25 * v, .72) } },
  draw(i) { a('slide', 0, .85, 1 + .02 * up(i)); p(8 + up(i), .07, .5, { cut: .3 }) },
  // —— 开打 ——
  hit(i) { const u = up(i); a('card', 0, .7, 1.1); a('stick', .002, 1.7, hz(15 + u) / 1760); p(10 + u, .002, .26, { cut: .16 }) },
  big() { a('card', 0, .9, .75); a('stick', 0, .8, .5); a('knock', .002, .8, .8); a('drum', .004, 1.1); a('crunch', .01, .35, 1.2) },
  block() { a('tile', 0, 1, .9); a('knock', .002, .7, .95); a('tile', .06, .4, 1.12) },
  kill(i) { const u = up(i); a('stick', 0, 1.2, hz(12 + u) / 1760); a('card', .001, 1.1, .8); a('tom', .002, .7, 1.05); p(10 + u, 0, .45, { cut: .3 }); p(12 + u, .075, .6, { cut: .5 }) },
  rip() { a('rip', 0, 1); s(8, .3, .3, { to: st(-5), gd: .02, gt: .4, cut: .55 }) },
  run() { [10, 11, 12].forEach((n, k) => { a('card', k * .085, .7, 1 + .12 * k); a('stick', k * .085, .4, hz(15 + k) / 1760); p(n, k * .085, .6, { cut: .4 }) }); p(15, .27, .9); p(10, .27, .5); a('mug', .27, .4); a('tom', .27, .8); a('seed', .27, .5) },
  flush(i) {
    a('shuf', 0, .6, 1.6); const t = .24, one = [
      () => { p(10, t, .7); p(13, t, .6); s(0, t, .7); a('stick', t, .8, .45); a('drum', t, .8); a('whip', t - .12, .4, 1.6) }, // 黑桃：长枪捅出去
      () => { p(11, t, .6); p(13, t + .02, .6); p(14, t + .04, .7); a('heart', t, .7, 1.15); a('heart', t + .17, .5, 1.3) }, // 红桃：心口暖一下
      () => { p(9, t, .6); p(12, t, .6); for (let k = 0; k < 3; k++) { a('tile', t + k * .065, .8 - k * .12, .8 + k * .07); a('knock', t + k * .065, .6 - k * .1, .9) } }, // 梅花：盾一面面立起来
      () => { p(13, t, .5); p(15, t + .05, .55); p(17, t + .1, .6); a('crown', t, .3, 1.7, { cut: .5 }); a('slide', t + .02, .5, 1.3) }, // 方块：钱袋子一抖
    ]; one[i % 4]();
  },
  stack(i) { const u = up(Math.max(1, i)) - 1; a('card', 0, .8, .9); a('card', .1, 1, 1.05); a('felt', .1, .8, 1.05); s(5 + u, .102, .7, { cut: .6 }); p(10 + u, .106, .6, { cut: .6 }) }, // 摞得越高音越高
  heal() { [8, 11, 13].forEach((n, k) => { p(n, k * .08, .5 + k * .08, { in: .012 }); a('drip', .02 + k * .09, .35, .8 + k * .2) }) },
  boom() { a('crack', 0, 1); a('drum', 0, .8, 1.15); a('knock', .004, .5, .7); for (let k = 0; k < 6; k++) a('spark', .14 + k * k * .017, .5 - k * .06, 1.2) },
  splash() { a('whip', 0, .9, .9); for (const [t, v, r] of [[.2, 1, .8], [.3, .6, .92]]) { a('knock', t, v, r); a('card', t, v * .9, r); a('tom', t + .001, v * .8, r) } }, // 抡起来，0.2 秒扫到
  // —— 揪心的 ——
  bite() { a('whip', 0, .35, 1.5); a('crunch', .07, 1.1, .92); a('drum', .07, .8, .95); a('knock', .07, .5, .7) },
  turn(i) { a('slide', 0, .6, .8); const n = 7 + up(i); for (let k = 0; k < 11; k++) { const u = Math.min(1, k / 5); p(n, .03 + k * .06, .2 + .5 * u, { cut: .17, r: st(.5 * u) }) } p(n, .69, .6, { r: st(.55), wob: [6, .006] }) }, // 轮指越拧越紧，悬着不落
  phew() { a('breath', 0, .8, 1.5); a('card', .02, .5, 1.15); p(8, .04, .45, { cut: .3 }); p(5, .15, .65); s(0, .15, .5) },
  doom() { a('low', 0, 1.1); a('drum', 0, 1, .85); a('card', 0, .6, .7); s(-5, .01, 1) },
  down() { // 先是锣和往下滑的弦。画面那时放慢了：人 0.41 秒砸在桌上，0.82 秒弹第二下，帽子 1.23 秒才掉下来，磕三磕
    a('low', 0, .8, 1.12); a('drum', 0, 1, .9); s(5, .04, 1, { to: .5, gd: .06, gt: .85 }); s(8, .07, .75, { to: .5, gd: .06, gt: .95 });
    a('felt', .41, 1.2, .72); a('card', .41, 1, .7); a('tom', .41, .9, .75); a('felt', .82, .6, .85); [[1.23, .3], [1.61, .16], [1.75, .08]].forEach(([t, v]) => { a('mug', t, v, 1.587); a('tile', t, v * .8, .8) });
  },
  beat() { a('heart', 0, 1); a('heart', .2, .75, 1.14) },
  save() { a('<gong', 0, .6, 1, { skip: 2.21, in: .2 }); s(0, 0, .7, { to: 2, gd: .02, gt: .34, cut: .5 }); s(3, .03, .6, { to: 2, gd: .02, gt: .32, cut: .46 }); a('card', .38, 1, .95); a('drum', .38, .8); a('pop', .47, .6); [10, 13, 15].forEach((n, k) => p(n, .38 + k * .045, .8)); a('mug', .38, .4) }, // 倒着放的锣把人往回拽，弦往上滑，到 0.38 秒站住
  gone() { a('low', 0, .95, .84); a('drum', 0, .9, .8); s(0, .09, 1, { to: .56, gd: .1, gt: 1.1 }); s(3, .12, .6, { to: .56, gd: .1, gt: 1.2 }); a('crown', .42, .5, .92) }, // 皇冠自己滚了一圈才停。撕纸那一声由画面另外放
  // —— 好事 ——
  up(i) { const u = up(Math.max(1, i)) - 1; a('card', 0, .5, 1.2); a('pop', .01, .9, .95); p(10 + u, .06, .5, { cut: .3 }); p(13 + u, .14, .6, { cut: .4 }); p(15 + u, .22, .85); a('mug', .22, .3) },
  wash(i) { const u = up(i); a('splosh', 0, 1); a('slide', .03, .55, .78); a('slide', .1, .5, .95); a('card', .18, .8, 1.15); p(10 + u, .18, .6, { cut: .4 }); p(13 + u, .25, .7); a('mug', .25, .2); a('drip', .36, .4); a('drip', .5, .35, 1.2) }, // 哗——搓两把，0.18 秒亮出本来面目
  take() { a('slide', 0, .7, .9); a('card', .1, 1, .85); a('knock', .1, .7, 1.1); p(8, .15, .5, { cut: .28 }); p(10, .23, .55, { cut: .28 }); p(13, .31, .8) },
  fire(i) { const r = 1 + .06 * up(i); a('card', 0, .5, .9); a('flame', .04, 1, r); for (let k = 0; k < 7; k++) a('spark', .12 + k * .085, .4 - k * .03, r) },
  rule() { a('card', 0, .7, .6); a('drum', 0, 1, .85); a('knock', 0, .8, .72); a('gong', .02, .4, .7); [[6, .16], [8, .34], [5, .52]].forEach(([n, t]) => { p(n, t, .6, { r: st(.35) }); p(n + 5, t + .012, .3) }) },
  crown() { // 皇冠一扣上就是一锣，跟着“才，仓，才，仓！”，0.8 秒最后那一声正好“登基了”
    [[0, .75, 1], [.4, .5, .8], [.8, .85, 1.1]].forEach(([t, g, d], k) => { a('gong', t, g, 1.06); a('drum', t, d); if (k < 2) { a('seed', t + .2, .7); a('mug', t + .2, .25) } }); a('card', 0, .9, .8); a('crown', .02, .35, 1.2, { cut: .5 });
    for (let k = 0; k < 8; k++) p(8 + k, .5 + k * .036, .3 + k * .06, { cut: .4 }); [15, 18, 20].forEach((n, k) => p(n, .8 + k * .03, .85 - k * .15)); a('mug', .8, .5); a('card', .8, .7);
  },
  // —— 大场面 ——
  watch(i) { [0, .64, .92, 1.2].slice(0, Math.max(1, Math.min(4, i))).forEach((t, k) => { a('bang', t, k ? .85 : 1); a('knock', t, .22, 1.2) }) }, // 更夫：第一下长，后面紧跟，几更就几下
  blow() { a('breath', 0, 1, 1.3); a('flame', .06, .8, 1.25, { cut: .5 }); a('pop', .5, .6, .5); a('felt', .5, .8, .8); a('low', .62, .42, .75, { in: .12, cut: 1.5 }) }, // 呼——噗，灯灭了，底下剩一点嗡嗡声
  roar() { a('roar', 0, 1); a('drum', 0, .9, .8); a('drum', .52, .5, .9); a('drum', 1.04, .9, .75); a('low', 0, .4, .8) },
  win() { for (let k = 0; k < 5; k++) a('tom', k * .062, .3 + k * .1); a('drum', .34, 1); a('gong', .34, .4, 1.19); [11, 13, 14].forEach((n, k) => { p(n, .34 + k * .14, .7, { cut: .4 }); a('seed', .41 + k * .14, .35) }); [11, 13, 16].forEach((n, k) => p(n, .8 + k * .012, .8)); a('drum', .8, 1); a('gong', .8, .6, 1.19); a('mug', .8, .45); a('mug', 1, .25, 1.19) },
  lose() { [[5, 0], [3, .3], [1, .62]].forEach(([n, t]) => s(n, t, .8)); s(0, 1, 1, { to: st(-3), gd: .2, gt: .9 }); a('drum', 1, .8, .85); a('low', 1, .6, .84, { cut: 1.9 }) },
  // —— 冲 ——
  drum(i) { i = Math.min(3, i); a('drum', 0, .8 + .1 * i, 1 + .05 * i); a('tom', .001, .8 + .1 * i, 1 + .06 * i); a('knock', .001, .7, .9 + .05 * i); a('card', .002, .6, .8); a('seed', .004, .3) }, // 攒下的鼓，一通比一通急
  charge(i) { i = Math.min(3, i); a('drum', 0, 1.1, .92); a('gong', 0, .42 + .08 * i, 1.12); a('card', 0, .7, .8); a('whip', .01, .5, 1.2); [0, .07, .13, .18].forEach((t, k) => a('tom', .1 + t, .4 + .1 * k, 1 + .05 * k)); [5, 8, 10, 13].forEach((n, k) => p(n, .03 + k * .035, .45 + .08 * k, { cut: .5 })) },
  times(i) { const u = up(i); a('tile', 0, .7, 1 + .03 * u); a('knock', .001, .4, 1.1); p(12 + u, .002, .7, { cut: .3 }); a('mug', .002, .18, 1 + .05 * u) }, // 金牌子一块块拍下来，一块比一块高
  add(i) { const u = up(i); a('stick', 0, 1, hz(10 + u) / 1760); p(8 + u, .002, .4, { cut: .2 }) },
  sweep() { a('whip', 0, .8, 1.5); a('card', .08, .9, .9); a('stick', .08, 1, .8) },
  cut() { a('knock', 0, 1, .62); a('felt', 0, 1, .7); a('drum', .002, .5, .72); s(-3, 0, .5, { to: st(-4), gd: .01, gt: .15, cut: .2 }) }, // 一声闷响：劲断了
  bank(i) { const u = Math.min(3, i) * 2; a('tom', 0, .9, .95); a('drum', .002, .7, 1.1); p(8 + u, .12, .5, { cut: .3 }); p(10 + u, .2, .6, { cut: .5 }) },
  one() { a('stick', 0, .4, 1.2); p(15, .01, .8, { wob: [7, .012] }); a('mug', .01, .22, 1.335); a('heart', .06, .5, 1.3) },
});

// ==================== 曲子 ====================
// 一句两小节、十六格，一格半拍；'.' 空着，数字是第几个音。/ 从下面滑进来，\ 从上面压下来，~ 揉，! 弹重（带一个高八度的琵琶），= 轮指越轮越响
// 起承转合各存几句，每回随便接，十几分钟里不会老听见同一段。节奏都认更夫那一下：长，短短。开打那几句就是起承转合快一倍
const LINE = {
  qi: ['/0 . . . -2 -1 . . 0 . . . . . . .', '/5 . . . 3 4 . . 5 . . . . . . .', '/0 . . . 3 2 . . /3 . . . . . . .', '/3 . . . 4 3 . . 5 . . . . . 3 .', '0 . . 3 . . 2 . /3 . . . . . . .', '5 . . . . 4 3 . 4 . . . . . . .'],
  cheng: ['1 . . . 0 1 . . /2 . . . . . . .', '/3 . . . 2 3 . . 4 . 3 . . . . .', '5 . . . 4 3 . . 2 . . . /3 . . .', '2 . . . 3 2 . . 1 . . . 2 . . .', '/2 . . . 1 2 . . 3 . . . . . . .', '4 . . . 3 2 . . 3 . . 1 . . . .'],
  zhuan: ['/3 . . . 4 3 . . 2 . 1 2 . . . .', '/6 . . . 5 4 . . 5 . . . . . 3 .', '7 . . 6 5 . . . 4 . . 3 . . . .', '/5 . . . 6 5 . . 4 . 3 . 2 . . .', '8 . . . 7 6 . . 5 . . . 4 . . .', '/4 . . . 5 4 . . 3 . 2 . 1 . . .'],
  he: ['1 . . . 0 -1 . . ~0 . . . . . . .', '2 . . . 1 -1 . . ~0 . . . . . . .', '/3 . 1 . 0 . -1 . ~0 . . . . . . .', '-1 . . . 1 -1 . . ~0 . . . -5 . . .', '1 . 2 . 1 . -1 . ~0 . . . . . . .', '3 . . . 0 1 . . -1 . . . ~0 . . .'],
  fight: ['!0 . . . -2 -1 . . !0 . . . 1 0 -1 .', '!1 . . . 0 1 . . !2 . . . 1 . 0 .', '!3 . . . 4 3 . . 2 . 1 2 . . 0 .', '!1 . . . 0 -1 . . !0 . . 0 . -1 -2 -1'],
  boss: ['!-5 . . . -2 -1 . . !-5 . . . -4 -5 . .', '!-4 . . . -5 -4 . . !-3 . . . -4 . -5 .', '\\0 . . . -2 -1 . . \\0 . . . -5 . -5 .', '!-5 . . -5 . . -5 . -4 . . -4 . . -3 .'],
  dark: ['\\-2 . . . . . -4 -5 =-5 . . . . . . .', '=-5 . . . . . . . =-4 . . . . . . .'], // 打 Boss 中间空下来的那几句
  rise: ['!-5 . -5 . -4 . -4 . -3 . -3 . -2 -1 \\0 .'],
  camp: ['~5 . . . . . . . . . . . ~6 . . .', '. . . . ~3 . . . . . 4 . ~3 . . .', '~1 . . . . . 0 . . . . . . . . .', '. . ~8 . . . . . \\7 . . . . . . .', '~3 . . . . . ~4 . . . . . . . . .', '. . ~7 . . . \\6 . . . . . ~5 . . .'],
  win: ['!6 . . . 4 5 . . 6 . . . 8 . . .', '9 . . . 8 9 . . 8 . . . 6 . . .', '!10 . . . 9 8 . . 9 . 8 . 6 . 7 .', '8 . . . 7 5 . . ~6 . . . . . . .'],
  under: ['1 . . . -1 . . . 1 . . . 0 . . .', '-1 . . . 1 . . . 3 . . . 1 . . .', '0 . . . 3 . . . -1 . . . 1 . . .', '2 . . . -1 . . . 1 . . . . . . .'], // 赢了那段底下垫的
  lose: ['1 . . . 0 -1 . . \\-2 . . . . . . .'],
};
// 鼓点里一个字母是一样东西：[料, 多响, 快慢]。D 闷鼓 d 敲桌子 k 梆子 t 搪瓷缸当小锣 c 瓜子当钹 G 锣 L 低锣 x 麻将牌 f 火星子
const BEAT = { D: ['drum', .9, 1], d: ['tom', .5, 1], k: ['bang', .5, 1], t: ['mug', .16, 1], c: ['seed', .3, 1], G: ['gong', .3, .9], L: ['low', .45, 1], x: ['tile', .35, .8], f: ['spark', .35, 1] };
// 每段：一分钟几拍、多响、混响多少。开打是 150 拍：画面上每路对砍隔 0.4 秒，刀正好落在拍子上
const TUNE = { title: [104, .35, .4], think: [96, .29, .5], fight: [150, .25, .22], boss: [112, .32, .25], camp: [80, .34, .6], win: [126, .27, .3], lose: [84, .41, .5] };

function kit(A) {
  const L = Lab(A), R = dice(20261224), amp = (v, to) => { const g = A.createGain(); g.gain.value = v; if (to) g.connect(to); return g };
  // 总线：音效、曲子 → 切掉听不见的超低音 → 压一压 → 软削顶（怎么堆都过不了 1）→ 总开关
  const master = amp(1, A.destination), clip = A.createWaveShaper(), fit = amp(1 / 2.5, clip), glue = A.createDynamicsCompressor(), cutLow = A.createBiquadFilter(), sfx = amp(1, cutLow), mus = amp(1, cutLow), rev = A.createConvolver(), room = amp(1, cutLow);
  { const C = new Float32Array(4097); for (let j = 0; j < 4097; j++) { const x = (j / 2048 - 1) * 2.5, y = Math.abs(x); C[j] = y < .78 ? x : Math.sign(x) * (.78 + .19 * Math.tanh((y - .78) / .19)) } clip.curve = C }
  cutLow.type = 'highpass'; cutLow.frequency.value = 38; glue.threshold.value = -14; glue.ratio.value = 4; glue.knee.value = 10; glue.attack.value = .003; glue.release.value = .16;
  const level = amp(.78, fit); cutLow.connect(glue); glue.connect(level); clip.connect(master); rev.connect(room); // level：压缩器自己会把整体抬高，这里收回来
  // 屋子的回声：一秒多一点，越往后越闷。这一段得按设备的采样率算
  {
    const rate = A.sampleRate, n = Math.floor(rate * 1.25), b = A.createBuffer(2, n, rate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c), r = dice(31 + c * 57); let lp = 0, k = 0, e = 0;
      for (let j = Math.floor(rate * .012); j < n; j++) { if (!(j & 15) || !e) { k = .55 - .42 * j / n; e = (1 - j / n) ** 2.6 } lp += (r() * 2 - 1 - lp) * k; d[j] = lp * e }
      for (const [t, v] of [[.011, .7], [.019, -.55], [.029, .45], [.041, -.35]]) d[Math.floor(rate * (t + c * .0023))] += v * 1.6; // 头几下是从墙上弹回来的
    }
    rev.buffer = b;
  }

  // ---- 把料摆出去
  let cur = null, quiet = false; // cur：这会儿往哪一组里摆
  function put(buf, dt, v, r, o = {}) {
    if (quiet || !(v > 0)) return;
    const g = cur, t = g.t + dt, S = A.createBufferSource(), e = amp(v, g.out), q = S.playbackRate, skip = o.skip || 0, ft = o.from ? o.ft || .08 : 0; r *= o.r || 1; S.buffer = buf; S.connect(e); // r 整个快慢；skip 从料的第几秒放起
    q.value = r * (o.from || 1); q.setValueAtTime(q.value, t); // 先直接写上 value：快慢是一小截一小截读的，不写的话开头两毫秒会按原速放，听着像咔一下
    if (ft) q.exponentialRampToValueAtTime(r, t + ft); // from、ft：从几倍音高滑进来，滑几秒
    if (o.to) { const t1 = t + Math.max(o.gd || 0, ft); q.setValueAtTime(r, t1); q.exponentialRampToValueAtTime(r * o.to, t1 + o.gt) } // to、gd、gt：滑到几倍，几秒后开始，滑几秒
    if (o.wob) for (let k = 0; k < 12; k++) q.linearRampToValueAtTime(r * (1 + (k % 2 ? -1 : 1) * o.wob[1] * Math.min(1, k / 3)), t + Math.max(.07, ft) + k * .5 / o.wob[0]); // wob：揉弦 [一秒几下, 多大]
    if (o.in) { e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + o.in) } // in：几秒才起来
    let end = t + (buf.duration - skip) / (r * Math.min(1, o.to || 1));
    if (o.cut) { e.gain.setTargetAtTime(0, t + o.cut * .6, o.cut * .12); end = Math.min(end, t + o.cut * 1.6) } // cut：几秒掐住
    S.start(t, skip); if (o.cut) S.stop(end); g.end = Math.max(g.end, end); g.src.push(S);
  }
  const a = (k, dt, v, r = 1, o) => put(L.one(k), dt, v * (.94 + .12 * R()), r * cur.p * (.99 + .02 * R()), o); // 每次轻重快慢差一丝丝，才不像机器
  const p = (n, dt, v, o) => put(L.get('p' + near(n, cur.p)), dt, v, 1, o), s = (n, dt, v, o) => put(L.get('s' + near(n, cur.p)), dt, v, 1, o);
  const fx = FX({ a, p, s });

  // ---- 音效
  const MAX = 40; let live = []; // 同时响到这么多层就开始收旧的
  const hush = (g, t) => { g.out.gain.cancelScheduledValues(t); g.out.gain.setTargetAtTime(0, t, .012); for (const S of g.src) try { S.stop(t + .08) } catch (e) {} g.end = Math.min(g.end, t + .08); g.dead = true };
  let duckTo = 1, duckEnd = 0; function duck(to, sec, t) { if (t < duckEnd && to > duckTo) return; duckTo = to; duckEnd = t + sec; const g = mus.gain; g.cancelScheduledValues(t); g.setTargetAtTime(to, t, .03); g.setTargetAtTime(1, t + sec, .35) }
  function play(name, o = {}) {
    const M = MIX[name]; if (!M || quiet) return; const t = Math.max(A.currentTime + .004, .09), key = M[2] != null; // 浏览器的压缩器刚开机那一会儿是闷的，头一声让一让
    live = live.filter(g => g.end > t || (g.out.disconnect(), g.wet.disconnect(), false));
    // 一模一样的同时喊两遍，只响一次（两边互砍音高不同，都要响）；挨得很近的，一个比一个轻；同名的最多留五个
    const id = name + ' ' + o.i + ' ' + o.p, same = live.filter(g => g.name === name && !g.dead), close = same.filter(g => t - g.t < .06); if (close.some(g => g.id === id && t - g.t < .02)) return; if (same.length > 4) hush(same[0], t);
    if (CUTS[name]) for (const g of live) if (g.name === CUTS[name]) hush(g, t);
    // 太挤了：先收不要紧的，从最老的收起；还挤，要紧的也收
    let n = me.busy; const thin = (cap, all) => { for (const g of live) { if (n < cap) return; if (!g.dead && (all || !g.key)) { n -= g.src.length; hush(g, t) } } }; thin(MAX); thin(MAX + 12, true);
    const out = amp(M[0] * (o.v == null ? 1 : o.v) * (1 - .15 * Math.min(4, close.length))), wet = amp(M[1], rev); out.connect(wet);
    if (o.x && A.createStereoPanner) { const w = A.createStereoPanner(); w.pan.value = Math.max(-1, Math.min(1, o.x)); out.connect(w); w.connect(sfx) } else out.connect(sfx);
    cur = { name, id, t, p: o.p || 1, out, wet, end: t, src: [], key }; live.push(cur); if (key) duck(M[2], M[3], t); if (name === 'go') goAt = t;
    fx[name](o.i == null ? +(name === 'watch') : Math.max(0, Math.floor(o.i) || 0));
  }

  // ---- 曲子
  let mode = 'off', lay = null, old = [], page = [], pos = 0, next = 0, bpm = 100, goAt = -9; const last = {};
  const any = k => { const n = LINE[k].length; let i = Math.floor(R() * n); if (i === last[k]) i = (i + 1) % n; last[k] = i; return LINE[k][i] }; // 不连着抽到同一句
  const at = n => page[n] || (page[n] = []);
  const HOW = { '/': { from: st(-2), ft: .1 }, '\\': { from: st(1), ft: .16 }, '~': { wob: [5.2, .007] } };
  // 把一句写进谱子。skip：中间的音有几成机会不弹，留白
  function sing(n0, line, who, v, o = {}, skip = 0) {
    const W = line.split(' '), on = W.map((w, k) => w === '.' ? -1 : k).filter(k => k >= 0);
    for (const k of on) {
      if (skip && k !== on[0] && k !== on[on.length - 1] && R() < skip) continue;
      const h = W[k][0], deg = +W[k].replace(/[^\d-]/g, ''), loud = v * (h === '!' ? 1.25 : 1) * (.9 + .2 * R()), how = Object.assign({}, o, HOW[h]), cell = at(n0 + k);
      if (h === '=') cell.push(() => { for (let j = 0; j < 13; j++) who(deg, j * .07 + .008 * R(), loud * (.12 + .034 * j), { cut: .2 }) }); else cell.push(() => who(deg, .01 * R(), loud, how));
      if (who === s && h === '!') cell.push(() => p(deg + 5, .014, v * .4, o));
      if (who === s && h === '~' && R() < .5) at(n0 + k + 3).push(() => p(deg + 10, 0, v * .2, { in: .01 })); // 收尾的长音后头，隔一会儿飘一个高的
    }
  }
  const beat = (n0, line, v = 1) => [...line.replace(/ /g, '')].forEach((c, k) => { if (c !== '.') { const [m, w, r] = BEAT[c]; at(n0 + k).push(() => a(m, 0, v * w, r)) } });
  const SCORE = { // 排出下一轮
    title() {
      const plan = ['qi', 'cheng', 'zhuan', 'he', 'qi', 'cheng', 'zhuan', 'he'], drum = ['k...kk..........', '....d.......d...', 'D.......d...dd..', '....t...D.......', 'D...kk......d...', 'c.c.d...c.c.d.t.', 'D.c.d.c.D.c.dd..', 'D...t...D...k.kk'];
      plan.forEach((k, j) => { sing(j * 16, any(k), s, 1, {}, .08); beat(j * 16, drum[j], .55); if (j > 3) sing(j * 16 + 8, '. . . . ' + [10, 8, 9, 10][j - 4] + ' . . .', p, .3) });
    },
    // 最静的一段：弹两句，空一句
    think() { ['qi', 'cheng', 0, 'zhuan', 'he', 0].forEach((k, j) => { if (k) sing(j * 16, any(k), s, 1, {}, .22); else beat(j * 16, j > 3 ? '....k...kk......' : '........d.......', .4) }); beat(0, 'd...............', .35) },
    // 仓才台才，锣鼓那一套，家伙换成桌上的。一回合只响几秒，所以每次换一句起头
    fight() {
      const drum = ['D...DD..D...D.d.', 'D...DD..D.D.D.d.', 'D...DD..D...D.dd', 'D...DD..DdDdDDDD'], top = ['.cc.t.cc.c..t.c.', '.c..t.cc.c..t.c.', '.cc.t.cc.c..t.c.', '.cc.t.cc....t...'], f = last.f = ((last.f || 0) + 1) % 4;
      for (let j = 0; j < 4; j++) { sing(j * 16, LINE.fight[(f + j) % 4], s, 1, { cut: .7 }); beat(j * 16, drum[j]); beat(j * 16, top[j]) }
    },
    boss() {
      const plan = ['boss', 'boss', 'boss', 'rise', 'dark', 'dark', 'boss', 'rise'], drum = ['D..D..D.D..D..D.', 'D..D..D.D..DD.D.', 'D..D..D.D..D..D.', 'D.D.D.D.DDD.DDDD', 'D.......D.D.....', 'D.......D.D...DD', 'D..D..D.D..D..D.', 'D.D.D.D.DDD.DDDD'];
      const top = ['L...x.......x..x', '..x...x...x...x.', '....x...G...x..x', '..x...x...x...x.', 'L.....x.......x.', '......x.......x.', 'G...x.......x..x', '..x...x...x...x.'];
      plan.forEach((k, j) => { sing(j * 16, any(k), s, 1.1, { cut: 1 }); beat(j * 16, drum[j]); beat(j * 16, top[j]) });
    },
    // 诡异：两把琵琶差一丝丝，第二个音级故意不准，每圈末了锣倒着放
    camp() {
      const odd = (n, dt, v, o) => { const r = ((n % 5) + 5) % 5 === 1 ? st(.45) : 1; p(n, dt, v, Object.assign({ r }, o)); p(n, dt + .02, v * .5, { r: r * st(-.18) }); s(n - 5, dt, v * .5, { r }) };
      for (let j = 0; j < 4; j++) { sing(j * 16, any('camp'), odd, 1); beat(j * 16, j % 2 ? '......f......f..' : 'd...f......f....', .6) }
      at(52).push(() => a('<gong', 0, .3, .5, { skip: .2, in: 1.4 }));
    },
    // 一圈热闹一圈松
    win() {
      const busy = ['D.c.t.c.D.c.t.c.', 'D.c.t.c.D.c.t.c.', 'D.c.t.c.D.c.t.dd', 'D.c.t.c.D...t...'], easy = ['d...k...d...k.k.', 'd...k...d...k...', 'd...k...d...k.k.', 'd...k...D.......'], drum = (last.w = !last.w) ? busy : easy;
      LINE.win.forEach((w, j) => { sing(j * 16, w, p, 1); if (j % 2) sing(j * 16, w, s, .45); sing(j * 16, LINE.under[j], s, .8, { cut: .6 }); beat(j * 16, drum[j], .6) });
    },
    lose() { if (last.lost) { page = null; return } last.lost = 1; sing(0, LINE.lose[0], s, 1.1); at(16).push(() => { s(-5, 0, 1.1); a('low', 0, .6); a('drum', 0, .7, .9) }) },
  };
  function music(m) {
    if (m === mode || (m !== 'off' && !TUNE[m])) return; const t = A.currentTime, was = mode, stop = m === 'off' || m === 'lose', onGo = m === 'fight' && t < goAt + GO - .02;
    // 从旧曲子的下一拍接上；刚喊了“开打”，就落在那一锤上
    let start = Math.max(t + .08, .12); if (onGo) start = goAt + GO; else if (lay && next > t && !stop) start = pos % 2 ? next + 30 / bpm : next;
    if (lay) { lay.out.gain.setTargetAtTime(0, stop ? t : start - .03, m === 'lose' ? .12 : .28); old.push([lay, start + 3]) } // 旧的响到那一拍再慢慢退
    if (was === 'think') last.page = [page, Math.ceil(pos / 16) * 16]; mode = m; lay = null; if (m === 'off') return;
    const [b, v, w] = TUNE[m], out = amp(v, mus), wet = amp(w, rev); out.connect(wet); lay = { out, wet, t: 0, p: 1, end: 0, src: [] }; next = start; last.lost = 0;
    if (was === 'off' || was === 'lose' || onGo) bpm = b; // 别的时候快慢是慢慢变过去的
    if (m === 'think' && last.page && last.page[1] < last.page[0].length) [page, pos] = last.page; else turnPage(); // 想事情那段接着上回停的那一句走，不老是从头来
    if (me.onpage) me.onpage(start);
  }
  const turnPage = () => { page = []; pos = 0; SCORE[mode]() };
  // 每 0.05 秒来一次，把往后 0.22 秒里该响的排上。卡住了就跳过去，不补放
  function pump(ahead = .22) {
    const t = A.currentTime; old = old.filter(([g, e]) => e > t || (g.out.disconnect(), g.wet.disconnect(), false)); if (!lay) return;
    while (page && next < t + ahead) {
      if (next > t - .02) { cur = lay; cur.t = Math.max(next, t); for (const f of page[pos] || []) f(); lay.src.length = 0 }
      next += 30 / bpm; bpm += (TUNE[mode][0] - bpm) * .22; if (++pos >= Math.max(16, Math.ceil(page.length / 16) * 16)) { turnPage(); if (me.onpage) me.onpage(next) }
    }
  }
  const sw = v => { const g = master.gain, t = A.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + .012) };
  const me = { A, L, play, music, pump, level, onpage: null, get busy() { return live.reduce((n, g) => n + (g.dead || g.end < A.currentTime ? 0 : g.src.length), 0) }, get mode() { return mode }, mute(v) { sw(v ? 0 : 1); quiet = v } }; // onpage、busy、level 只给检查脚本用
  return me;
}

// ==================== 对外 ====================
let ctx = null, K = null, want = 'off', held = false, late = null;
const away = () => held || (typeof document !== 'undefined' && document.hidden);
function wake() { // 只有手指碰屏幕时叫得醒：iPhone 第一次出声、来电话或锁屏回来，都靠它
  if (!ctx || away() || ctx.state === 'running') return;
  try { const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); s.connect(ctx.destination); s.start(0); ctx.resume().then(() => { const q = late; late = null; if (q && Date.now() - q.t < 900) Snd.play(q.n, q.o) }, () => {}) } catch (e) {}
}
const sync = () => { if (!ctx) return; if (away()) try { ctx.suspend().catch(() => {}) } catch (e) {} else wake() }; // 来电话的时候 iPhone 会不让停，不理它
// 料先算好，免得头一回用到时顿一下。放到后台线程里算，画面一点不卡；网页不让开后台线程，就在页面里算一会儿歇四倍
let warmed = false;
function warm() {
  const OC = root.OfflineAudioContext || root.webkitOfflineAudioContext; if (warmed || !OC) return; warmed = true;
  const L = Lab(new OC(1, 1, sr)), todo = L.names.slice();
  const here = () => { const t = Date.now(); do L.get(todo.shift()); while (todo.length && Date.now() - t < 6); if (todo.length) setTimeout(here, Math.max(30, 4 * (Date.now() - t))) };
  try { // 后台线程里没有这个文件，把算料要用的几样原样抄过去
    const job = () => { const L = Lab({ createBuffer: (c, n) => { const d = new Float32Array(n); return { getChannelData: () => d } } }); onmessage = e => { for (const k of e.data) postMessage([k, L.get(k).getChannelData(0)]); postMessage([]) } };
    const code = `'use strict'; const sr = ${sr}, TAU = ${TAU}, bank = {}, SCALE = [${SCALE}], hz = ${hz}, dice = ${dice}, ramp = ${ramp}; ${Lab}; (${job})()`;
    const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' })), W = new root.Worker(url), end = () => { W.terminate(); URL.revokeObjectURL(url) };
    W.onmessage = e => { const [k, d] = e.data; if (!k) end(); else if (!bank[k]) L.keep(k, d) };
    W.onerror = e => { e.preventDefault(); end(); here() }; W.postMessage(todo);
  } catch (e) { setTimeout(here, 150) }
}
const Snd = {
  muted: false, names: Object.keys(MIX), tunes: ['off', ...Object.keys(TUNE)], kit,
  init() {
    const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
    try {
      if (!ctx) {
        ctx = new AC({ latencyHint: 'interactive' }); K = kit(ctx); K.mute(Snd.muted); K.music(want); setInterval(() => { if (ctx.state === 'running') K.pump() }, 50);
        for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) root.addEventListener(e, wake, true); document.addEventListener('visibilitychange', sync);
      }
      warm(); wake();
    } catch (e) {}
  },
  play(n, o) { if (!K || Snd.muted || away()) return; if (ctx.state !== 'running') { late = { n, o, t: Date.now() }; return } try { K.play(n, o) } catch (e) {} }, // 手机上要等手指抬起才通：先记着，一通就补上
  music(m) { want = m; try { if (K) K.music(m); else warm() } catch (e) {} },
  mute(v) { Snd.muted = !!v; if (K) K.mute(Snd.muted) },
  pause(h) { held = !!h; sync() },
};
root.Snd = Snd; if (typeof module !== 'undefined' && module.exports) module.exports = Snd;
})(typeof window !== 'undefined' ? window : globalThis);
