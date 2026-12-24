'use strict';
// 声音的检查：人听不见的时候，靠数字和图把关。用预装的 Playwright 开一个空白页，把每个声音离线渲染出来量。
//   node test/sound.js              全查一遍
//   node test/sound.js sfx music    只查几段：none 没有浏览器 / raw 料 / sfx 音效 / music 曲子 / turns 换曲子 / crowd 挤在一起 / live 真的开一次声音
//   --out 目录                      顺便把波形和频谱画成 PNG 存进去
//   --only hit,rip                  音效只查这几个
//   --sr 48000                      换一个采样率（默认 44100；手机多半是 48000）
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
const SRC = path.join(__dirname, '..', 'sound.js'), argv = process.argv.slice(2), opt = k => { const i = argv.indexOf('--' + k); return i < 0 ? null : argv.splice(i, 2)[1] };
const OUT = opt('out'), SR = +(opt('sr') || 44100), ONLY = (opt('only') || '').split(',').filter(Boolean), PARTS = argv.length ? argv : ['none', 'raw', 'sfx', 'music', 'turns', 'crowd', 'live'];

const NAMES = 'pick drop stand back no sel ok go flip march draw hit big block kill rip run flush stack heal boom splash bite turn phew doom down beat save gone up wash take fire rule crown watch blow roar win lose one'.split(' ');
const TUNES = 'off title think fight boss camp win lose'.split(' ');
// 响度分五档，越重的动作越响（K 计权，最响的那 0.125 秒）；上下容 2 分贝
const TIER = [[-26, 'sel march draw back pick'], [-22.5, 'drop no ok flip heal'], [-19, 'stand hit block stack up take wash fire one beat kill turn phew'], [-15.8, 'big rip run flush splash bite go watch save rule blow'], [-13.5, 'boom doom down gone crown roar win lose']];
const tierOf = n => TIER.find(t => t[1].split(' ').includes(n))[0];
const MAXLEN = { gone: 3.4, doom: 3.4, down: 3.2, crown: 3.4, win: 3.2, lose: 3.6, roar: 3, rule: 2.8, watch: 2.6, blow: 2.8, boom: 1.6 }; // 别的音效不许超过 1.9 秒
// 曲子：整段平均响度该在哪（上下容 2.5）
const TUNE = { title: -28.5, think: -32, fight: -25.5, boss: -25, camp: -30, win: -26.5, lose: -27 };

let bad = 0; const say = (...a) => console.log(...a), check = (ok, what) => { if (!ok) bad++; say((ok ? '  过  ' : '  不过  ') + what); return ok };
const pad = (s, n) => { s = String(s); let w = 0; for (const c of s) w += c.charCodeAt(0) > 255 ? 2 : 1; return s + ' '.repeat(Math.max(0, n - w)) }, f1 = v => (+v).toFixed(1), f2 = v => (+v).toFixed(2);

// ==================== 页面里的量具 ====================
function gear() {
  const db = v => 20 * Math.log10(Math.max(1e-7, v));
  function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t } } for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const p = i + k, q = p + len / 2, xr = re[q] * cr - im[q] * ci, xi = re[q] * ci + im[q] * cr; re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t } } } }
  function biquad(x, b0, b1, b2, a1, a2) { const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v } return y }
  function shelf(x, sr) { const G = 3.999843853973347, Q = .7071752369554196, K = Math.tan(Math.PI * 1681.974450955533 / sr), Vh = 10 ** (G / 20), Vb = Vh ** .4996667741545416, a0 = 1 + K / Q + K * K; return biquad(x, (Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0) }
  function high(x, sr, f, Q) { const K = Math.tan(Math.PI * f / sr), a0 = 1 + K / Q + K * K; return biquad(x, 1 / a0, -2 / a0, 1 / a0, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0) }
  const kw = (x, sr) => high(shelf(x, sr), sr, 38.13547087602444, .5003270373238773), phone = (x, sr) => high(high(x, sr, 520, .5412), sr, 520, 1.3066); // phone：手机喇叭，五百来赫兹往下就没了
  const sums = chs => { const n = chs[0].length, c = new Float64Array(n + 1); for (let i = 0; i < n; i++) { let e = 0; for (const x of chs) e += x[i] * x[i]; c[i + 1] = c[i] + e } return c };
  const lufs = e => 10 * Math.log10(Math.max(1e-14, e)) - .691;
  function loud(c, sr, sec = .125) { const n = Math.floor(sec * sr), h = Math.max(1, n >> 3); let best = 0, at = 0; for (let i = 0; i + n < c.length; i += h) { const e = (c[i + n] - c[i]) / n; if (e > best) { best = e; at = i } } return [lufs(best), at / sr] }
  const span = (c, sr, a, b) => { const i = Math.max(0, Math.floor(a * sr)), j = Math.min(c.length - 1, Math.floor(b * sr)); return lufs((c[j] - c[i]) / Math.max(1, j - i)) };
  // 咔哒：波形断了一截，拐弯只急在一两个点上，前后几点都平平的。纸的颗粒再尖也是连着好几个点都急，不算
  function clicks(x, sr) { const out = [], bend = i => Math.abs(x[i] - 2 * x[i - 1] + x[i - 2]); for (let i = 12; i < x.length - 12; i++) { const d = bend(i); if (d < .004) continue; let m = 0; for (let k = 1; k < 9; k++) m = Math.max(m, bend(i - k), bend(i + 1 + k)); if (d > 6 * m) { out.push(i / sr); i += 200 } } return out }
  function tops(x, sr, at) { const N = 8192, re = new Float64Array(N), im = new Float64Array(N), s = Math.max(0, Math.floor(at * sr)), m = [], P = []; for (let i = 0; i < N; i++) re[i] = (x[s + i] || 0) * (.5 - .5 * Math.cos(2 * Math.PI * i / N)); fft(re, im); let c = 0, e = 0; for (let i = 0; i < N / 2; i++) { m[i] = Math.hypot(re[i], im[i]); c += m[i] * m[i] * i; e += m[i] * m[i] } for (let i = 3; i < N / 2 - 3; i++) if (m[i] > m[i - 1] && m[i] >= m[i + 1] && m[i] > m[i - 2] && m[i] > m[i + 2]) P.push([i * sr / N, m[i]]); P.sort((a, b) => b[1] - a[1]); return { mid: Math.round(c / e * sr / N), top: P.slice(0, 3).map(p => Math.round(p[0])) } }
  // 弦准不准：自相关找周期
  function pitch(x, sr, f) { const s = Math.floor(.06 * sr), n = Math.floor(.25 * sr), v = []; let best = 0, bl = 0; for (let l = Math.floor(sr / f / 1.25); l <= Math.ceil(sr / f * 1.25); l++) { let a = 0, b = 0, c = 0; for (let i = 0; i < n; i++) { const p = x[s + i], q = x[s + i + l] || 0; a += p * q; b += p * p; c += q * q } v[l] = a / Math.sqrt(b * c + 1e-12); if (v[l] > best) { best = v[l]; bl = l } } const a = v[bl - 1] || 0, b = v[bl], c = v[bl + 1] || 0; return sr / (bl + (a - c) / (2 * (a - 2 * b + c) || 1)) }
  const HEAT = Array.from({ length: 256 }, (_, i) => { const s = [[0, 0, 4], [40, 11, 84], [101, 21, 110], [159, 42, 99], [212, 72, 66], [245, 125, 21], [250, 193, 39], [252, 255, 164]], k = Math.min(6.999, i / 255 * 7), a = s[Math.floor(k)], b = s[Math.floor(k) + 1]; return a.map((v, j) => Math.round(v + (b[j] - v) * (k % 1))) });
  // 一格图：上面波形，下面频谱（纵轴对数，50 到 16000 赫兹，横线是 100、1000、10000）
  function tile(g, x, sr, X, Y, W, H, title, dur, N = 1024, marks = []) {
    const wh = Math.floor(H * .3), sh = H - wh - 14, per = dur * sr / W, lo = Math.log(50), hi = Math.log(16000); g.fillStyle = '#101418'; g.fillRect(X, Y, W, H); g.fillStyle = '#7fd1ff';
    for (let c = 0; c < W; c++) { let a = 0, b = 0; for (let i = Math.floor(c * per), e = Math.min(x.length, Math.ceil((c + 1) * per)); i < e; i++) { if (x[i] < a) a = x[i]; if (x[i] > b) b = x[i] } g.fillRect(X + c, Y + 14 + wh / 2 - b * wh / 2, 1, Math.max(1, (b - a) * wh / 2)) }
    const img = g.createImageData(W, sh), re = new Float64Array(N), im = new Float64Array(N);
    for (let c = 0; c < W; c++) { const s = Math.floor(c * per - N / 2); for (let i = 0; i < N; i++) { re[i] = (x[s + i] || 0) * (.5 - .5 * Math.cos(2 * Math.PI * i / N)); im[i] = 0 } fft(re, im); for (let r = 0; r < sh; r++) { let m = 0; const a = Math.floor(Math.exp(hi - (hi - lo) * (r + 1) / sh) * N / sr), b = Math.max(a, Math.floor(Math.exp(hi - (hi - lo) * r / sh) * N / sr)); for (let k = a; k <= b; k++) m = Math.max(m, Math.hypot(re[k], im[k])); const u = Math.max(0, Math.min(255, Math.round((db(m * 4 / N) + 88) / 88 * 255))), p = (r * W + c) * 4; img.data.set(HEAT[u], p); img.data[p + 3] = 255 } }
    g.putImageData(img, X, Y + 14 + wh); g.fillStyle = 'rgba(255,255,255,.22)'; for (const f of [100, 1000, 10000]) g.fillRect(X, Math.round(Y + 14 + wh + (hi - Math.log(f)) / (hi - lo) * sh), W, 1);
    const st = dur > 20 ? 5 : dur > 6 ? 1 : dur > 1.5 ? .5 : .1; g.fillStyle = 'rgba(255,255,255,.4)'; for (let t = st; t < dur; t += st) g.fillRect(X + Math.round(t / dur * W), Y + 14 + wh - 3, 1, 6); g.fillStyle = '#5f5'; for (const t of marks) g.fillRect(X + Math.round(t / dur * W), Y + 14, 1, H - 14); g.fillStyle = '#fff'; g.font = '11px sans-serif'; g.fillText(title, X + 3, Y + 11);
  }
  const sheet = (n, cols, W, H) => { const c = document.createElement('canvas'); c.width = cols * (W + 4); c.height = Math.ceil(n / cols) * (H + 4); const g = c.getContext('2d'); g.fillStyle = '#333'; g.fillRect(0, 0, c.width, c.height); return { c, g, at: i => [(i % cols) * (W + 4), Math.floor(i / cols) * (H + 4), W, H], png: () => c.toDataURL('image/png').split(',')[1] } };
  // 离线跑一段。每 0.05 秒叫一次 script(k, 第几秒)，跟真玩时一样一点点往前排。0、1 声道是成品，2、3 是削顶之前的
  async function take(sec, script, sr = window.SR || 44100, step = .05) {
    const c = new OfflineAudioContext(4, Math.ceil(sec * sr), sr), k = Snd.kit(c), sp = c.createChannelSplitter(2), mg = c.createChannelMerger(4); k.level.connect(sp); sp.connect(mg, 0, 2); sp.connect(mg, 1, 3); mg.connect(c.destination);
    script(k, 0); k.pump(); for (let j = 1; j * step < sec; j++) c.suspend(j * step).then(() => { script(k, j * step); k.pump(); c.resume() });
    const b = await c.startRendering(), ch = [0, 1, 2, 3].map(i => b.getChannelData(i)), pk = x => { let m = 0; for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); if (!(v <= m)) m = v } return m };
    const K = [kw(ch[0], sr), kw(ch[1], sr)], mono = new Float32Array(ch[0].length); for (let i = 0; i < mono.length; i++) mono[i] = (ch[0][i] + ch[1][i]) / 2; return { k, sr, ch, mono, K, sum: sums(K), peak: Math.max(pk(ch[0]), pk(ch[1])), pre: Math.max(pk(ch[2]), pk(ch[3])) };
  }
  window.G = { db, kw, phone, sums, loud, span, clicks, tops, pitch, tile, sheet, take, lufs };
}

// ==================== 各段 ====================
const PART = {
  // 没有浏览器、没有 AudioContext、AudioContext 一开就报错：都要安安静静什么也不做
  async none() {
    const run = (what, win) => { let err = ''; try { const box = vm.createContext(Object.assign({ console, setTimeout, setInterval, Date, Math }, win)); if (win.window) box.window = box; vm.runInContext(fs.readFileSync(SRC, 'utf8'), box); const S = box.Snd; if (!S) throw Error('没挂上 Snd'); S.play('hit', { i: 2 }); S.music('think'); S.init(); S.init(); for (const n of NAMES) S.play(n, { v: 1, p: 1, i: 3 }); for (const m of TUNES) S.music(m); S.mute(true); S.mute(false); S.pause(true); S.pause(false); S.play('没有这个'); S.music('没有这个') } catch (e) { err = e.stack } check(!err, what + (err ? '：' + err : '')) };
    run('node 里直接跑', {}); run('有 window 但没有 AudioContext', { window: 1 }); run('AudioContext 一开就报错', { window: 1, document: { hidden: false, addEventListener() {} }, addEventListener() {}, AudioContext: class { constructor() { throw Error('不给开') } } });
    const S = require(SRC); check(NAMES.every(n => S.names.includes(n)) && S.names.length === NAMES.length, '四十二个名字一个不多一个不少'); check(TUNES.every(n => S.tunes.includes(n)), '八段曲子都在'); check(['init', 'play', 'music', 'mute', 'pause'].every(k => typeof S[k] === 'function'), '五个接口都在');
  },

  async raw(pg) { // 每样料、每根弦：有声、头尾归零、没有直流；弦要准
    const self = await pg.evaluate(() => { const sr = 44100, w = f => Float32Array.from({ length: sr }, (_, i) => f(i / sr)), tone = t => .3 * Math.sin(2 * Math.PI * 300 * t); return [G.clicks(w(tone), sr).length, G.clicks(w(t => t < .5008 ? tone(t) : 0), sr).length, G.clicks(w(t => tone(t) + (t > .3 ? .02 : 0)), sr).length] }); check(self[0] === 0 && self[1] === 1 && self[2] === 1, '抓咔哒的办法管用：好的不冤枉，硬切一刀、跳一小步都抓得到 ' + self);
    const r = await pg.evaluate(async want => {
      const out = [], sh = want && G.sheet(60, 8, 180, 130), A = new OfflineAudioContext(1, 1, SR), L = Snd.kit(A).L; let n = 0;
      { const keys = L.names.concat(Array.from({ length: 16 }, (_, i) => 's' + (i - 5)), Array.from({ length: 18 }, (_, i) => 'p' + (i + 5))); for (const k of keys) { const t = performance.now(), b = L.get(k), x = b.getChannelData(0), sr = b.sampleRate, ms = performance.now() - t; let pk = 0, dc = 0; for (const v of x) { pk = Math.max(pk, Math.abs(v)); dc += v } const o = { k, ms, pk, dc: dc / x.length, head: Math.abs(x[0]), tail: Math.abs(x[x.length - 1]) }; if (/^[sp]-?\d/.test(k)) { const m = +k.slice(1), f = 110 * 2 ** (Math.floor(m / 5) + [0, 3, 5, 7, 10][((m % 5) + 5) % 5] / 12); o.off = 1200 * Math.log2(G.pitch(x, sr, f) / f) } out.push(o); if (sh && n < 60) G.tile(sh.g, x, sr, ...sh.at(n++), k + ' ' + (x.length / sr).toFixed(2) + ' 秒', x.length / sr) } }
      return { out, png: sh && sh.png() };
    }, !!OUT); save('料.png', r.png);
    const o = r.out, str = o.filter(x => x.off != null), worst = (f, l = o) => l.reduce((a, b) => f(b) > f(a) ? b : a), ms = o.reduce((s, x) => s + x.ms, 0);
    check(o.every(x => x.pk > .2 && x.pk < 2), o.length + ' 段料都有声，没有坏数'); let w = worst(x => Math.max(x.head, x.tail)); check(w.head < 1e-3 && w.tail < 1e-3, '头尾都归零，最大 ' + Math.max(w.head, w.tail).toExponential(1) + '（' + w.k + '）'); w = worst(x => Math.abs(x.dc)); check(Math.abs(w.dc) < .004, '没有直流，最大 ' + w.dc.toFixed(5) + '（' + w.k + '）'); w = worst(x => Math.abs(x.off), str); check(Math.abs(w.off) < 5, str.length + ' 根弦都准，最偏 ' + f1(w.off) + ' 音分（' + w.k + '）'); w = worst(x => x.ms); say('  全部料算一遍 ' + Math.round(ms) + ' 毫秒，最慢一段 ' + f1(w.ms) + ' 毫秒（' + w.k + '）');
  },

  async sfx(pg) { // 每个音效
    const list = []; for (const n of NAMES) { if (ONLY.length && !ONLY.includes(n)) continue; const I = { flush: [0, 1, 2, 3], watch: [1, 2, 3, 4], draw: [0, 4, 9], flip: [0, 4], hit: [0, 4, 9, 14], kill: [0, 4, 9], turn: [0, 3, 9], march: [0, 1], fire: [0, 4] }[n] || [null]; I.forEach((i, j) => list.push({ n, o: i == null ? {} : { i }, main: !j })); if ('stand hit big run save rip'.includes(n)) list.push({ n, o: { p: .7 } }, { n, o: { p: 1.4 } }); if (n === 'hit' || n === 'down' || n === 'boom') list.push({ n, o: { v: 2 }, loud: 1 }) }
    const r = await pg.evaluate(async ([list, want]) => {
      const out = [], sh = want && G.sheet(list.length, 6, 246, 170); let j = 0;
      for (const q of list) { const T = await G.take(4.2, (k, t) => { if (t === .2) k.play(q.n, q.o) }), { mono: x, sr } = T, [lk, at] = G.loud(T.sum, sr), P = G.sums([G.phone(T.K[0], sr), G.phone(T.K[1], sr)]); let end = 0, dc = 0; for (let i = 0; i < x.length; i++) { if (Math.abs(x[i]) > .001) end = i; dc += x[i] } let tl = 0; for (let i = Math.max(0, end - 88); i <= end; i++) tl = Math.max(tl, Math.abs(x[i])); const n = Object.assign({ peak: T.peak, pre: T.pre, lk, ph: G.loud(P, sr)[0], len: end / sr - .2, dc: dc / Math.max(1, end), tl, click: G.clicks(T.ch[0], sr).concat(G.clicks(T.ch[1], sr)), at }, G.tops(x, sr, Math.max(0, at)), q); out.push(n); if (sh) G.tile(sh.g, x, sr, ...sh.at(j++), q.n + ' ' + JSON.stringify(q.o).replace(/[{}"]/g, '') + '  ' + n.len.toFixed(2) + '秒 ' + lk.toFixed(1), Math.max(.4, Math.min(4.2, n.len * 1.08))) }
      return { out, png: sh && sh.png() };
    }, [list, !!OUT]); save('音效.png', r.png);
    say('  ' + pad('名字', 16) + pad('峰值', 7) + pad('削顶前', 8) + pad('响度', 8) + pad('该在', 8) + pad('手机少', 8) + pad('长度', 7) + pad('重心', 7) + '最响的三个频率');
    const fail = []; for (const o of r.out) { const want = tierOf(o.n), why = []; if (!(o.peak <= .98)) why.push('爆音'); if (o.pre > 1.05 && !o.loud) why.push('削得太多'); if (!(o.lk > -45)) why.push('没声'); if (o.main && Math.abs(o.lk - want) > 2) why.push('响度不在档上'); if (!o.main && !o.loud && Math.abs(o.lk - want) > 4) why.push('响度离档太远'); if (o.lk - o.ph > 9) why.push('手机上太虚'); if (o.len > (MAXLEN[o.n] || 1.9) / Math.min(1, o.o.p || 1)) why.push('太长'); if (o.len < .04) why.push('太短'); if (Math.abs(o.dc) > .002) why.push('有直流'); if (o.tl > .006) why.push('尾巴咔一下'); if (o.click.length) why.push('咔哒在 ' + o.click.map(f2)); if (why.length) fail.push(o.n);
      say('  ' + pad(o.n + ' ' + JSON.stringify(o.o).replace(/[{}"]/g, ''), 16) + pad(f2(o.peak), 7) + pad(f2(o.pre), 8) + pad(f1(o.lk), 8) + pad(want, 8) + pad(f1(o.lk - o.ph), 8) + pad(f2(o.len), 7) + pad(o.mid, 7) + pad(o.top.join(' '), 18) + (why.length ? '← ' + why.join('、') : '')) }
    check(!fail.length, r.out.length + ' 种放法' + (fail.length ? '，有毛病的：' + [...new Set(fail)].join(' ') : '都过了')); const up = n => { const L = r.out.filter(o => o.n === n && o.o.i != null && !o.o.p).map(o => o.mid); return L.length > 1 && L[1] > L[0] }; check(['draw', 'hit', 'kill', 'turn'].every(n => !r.out.some(o => o.n === n) || up(n)), 'draw、hit、kill、turn 的 i 越大音越高');
  },

  async music(pg) { // 每段曲子至少转两圈
    const r = await pg.evaluate(async want => {
      const out = [], LEN = { title: 80, think: 100, fight: 34, boss: 72, camp: 100, win: 36, lose: 14 }, sh = want && G.sheet(7, 1, 1500, 180); let j = 0;
      for (const m of Object.keys(LEN)) { const seam = [], T = await G.take(LEN[m], (k, t) => { if (!t) { k.onpage = at => seam.push(at); k.music(m) } }), { sr, sum } = T, L = LEN[m]; const sec = []; for (let t = 0; t + .4 <= L; t += .1) sec.push(G.span(sum, sr, t, t + .4)); let hole = 0, run = 0; for (const v of sec.slice(4)) { run = v < -52 ? run + .1 : 0; hole = Math.max(hole, run) } const all = sec.slice().sort((a, b) => a - b), p95 = all[Math.floor(all.length * .95)];
        out.push({ m, L, seam, peak: T.peak, avg: G.span(sum, sr, .1, m === 'lose' ? 7 : L), top: Math.max(...sec), p95, hole, click: G.clicks(T.ch[0], sr).concat(G.clicks(T.ch[1], sr)), tail: G.span(sum, sr, L - 2, L), loops: seam.slice(0, -1).map((s, i) => G.span(sum, sr, s, seam[i + 1])), edge: seam.slice(1).filter(s => s < L - 1.6).map(s => [G.span(sum, sr, s - 1.5, s), G.span(sum, sr, s, s + 1.5), Math.max(...[0, .1, .2].map(d => G.span(sum, sr, s + d - .1, s + d)))]), ph: G.lufs((() => { const P = G.sums([G.phone(T.K[0], sr), G.phone(T.K[1], sr)]); return P[P.length - 1] / (P.length - 1) })()) }); if (sh) G.tile(sh.g, T.mono, sr, ...sh.at(j++), m + '（绿线是接缝）', L, 2048, seam.slice(1)) }
      return { out, png: sh && sh.png() };
    }, !!OUT); save('曲子.png', r.png);
    say('  ' + pad('段', 8) + pad('一圈', 8) + pad('峰值', 7) + pad('平均响度', 10) + pad('该在', 8) + pad('手机少', 8) + pad('最静的空当', 12) + '每圈响度 / 接缝前后 1.5 秒');
    for (const o of r.out) { const one = o.seam.length > 1 ? o.seam[1] - o.seam[0] : 0, why = []; if (!(o.peak <= .98)) why.push('爆音'); if (Math.abs(o.avg - TUNE[o.m]) > 2.5) why.push('响度不对'); if (o.click.length) why.push('咔哒在 ' + o.click.map(f2).join(' ')); if (o.m !== 'lose' && o.seam.filter(s => s < o.L).length < 3) why.push('没转够两圈'); if (o.m !== 'lose' && Math.max(...o.loops) - Math.min(...o.loops) > 2.5) why.push('两圈响度差太多'); if (o.m !== 'lose' && o.hole > { think: 5, camp: 5 }[o.m] || o.hole > 2.6 && !['think', 'camp', 'lose'].includes(o.m)) why.push('断了 ' + f1(o.hole) + ' 秒'); if (o.m === 'lose' && o.tail > -60) why.push('没停下来');
      check(!why.length, pad(o.m, 8) + pad(one ? f1(one) + '秒' : '一句', 8) + pad(f2(o.peak), 7) + pad(f1(o.avg), 10) + pad(TUNE[o.m], 8) + pad(f1(o.avg - o.ph), 8) + pad(f1(o.hole) + '秒', 12) + o.loops.map(f1).join(' ') + ' / ' + o.edge.map(e => f1(e[0]) + '→' + f1(e[1])).join(' ') + (why.length ? ' ← ' + why.join('、') : '')) }
  },

  async turns(pg) { // 每两段之间都换一次
    const r = await pg.evaluate(async ([T, want]) => {
      const out = [], all = [], show = [['think', 'fight'], ['fight', 'think'], ['think', 'boss'], ['boss', 'win'], ['win', 'camp'], ['camp', 'title'], ['fight', 'lose'], ['title', 'think']], sh = want && G.sheet(show.length, 2, 740, 170); for (const a of T) for (const b of T) if (a !== b) all.push([a, b]);
      for (const [a, b] of all) { const go = a === 'think' && b === 'fight', R = await G.take(8, (k, t) => { if (!t) { k.quietly = 1; k.music(a) } if (Math.abs(t - 3) < .01) { if (go) k.play('go'); k.music(b) } }), { sr, sum } = R, w = (x, y) => G.span(sum, sr, x, y), step = []; for (let t = 1; t < 7.8; t += .05) step.push([t, w(t, t + .2)]);
        const before = Math.max(...step.filter(s => s[0] < 2.8).map(s => s[1])), after = Math.max(...step.filter(s => s[0] > 5).map(s => s[1])), mid = Math.max(...step.filter(s => s[0] >= 2.8 && s[0] <= 5).map(s => s[1])); let first = 9; for (const s of step) if (s[0] >= 3.02 && s[1] > -48) { const p = step.find(q => Math.abs(q[0] - s[0] + .05) < .01); if (p && s[1] > p[1] + 3) { first = s[0] - 3; break } }
        out.push({ a, b, go, peak: R.peak, before, after, mid, first, click: G.clicks(R.ch[0], sr).concat(G.clicks(R.ch[1], sr)), end: w(6.5, 7.9) }); const i = show.findIndex(s => s[0] === a && s[1] === b); if (sh && i >= 0) G.tile(sh.g, R.mono, sr, ...sh.at(i), a + ' → ' + b + '（绿线那时换）', 8, 2048, [3]) }
      return { out, png: sh && sh.png() };
    }, [TUNES, !!OUT]); save('换曲子.png', r.png);
    const o = r.out, list = f => o.filter(f).map(x => x.a + '→' + x.b).join(' '); check(o.every(x => x.peak <= .98), o.length + ' 种换法都没爆，最高 ' + f2(Math.max(...o.map(x => x.peak)))); check(o.every(x => !x.click.length), '换的时候没有咔哒 ' + list(x => x.click.length)); const jump = x => x.mid - Math.max(x.before, x.after); check(o.every(x => x.go || jump(x) < 3), '换的那一下没有突然响起来，最多比两边高 ' + f1(Math.max(...o.filter(x => !x.go).map(jump))) + ' 分贝 ' + list(x => !x.go && jump(x) >= 3)); check(o.filter(x => x.b === 'off').every(x => x.end < -60), '关掉以后真没声了'); const late = o.filter(x => x.b !== 'off'); check(late.every(x => x.first < 1.6), '换过去最慢 ' + f2(Math.max(...late.map(x => x.first))) + ' 秒就听见新的 ' + list(x => x.b !== 'off' && x.first >= 1.6));
  },

  async crowd(pg) { // 全挤在一起：打 Boss 的曲子上头，一秒里喊八十个声音
    const r = await pg.evaluate(async ([N, want]) => {
      let most = 0, n = 0, ms = 0, worst = 0; const T = await G.take(6, (k, t) => { if (!t) { for (const x of k.L.names) k.L.get(x); k.music('boss') } if (t > 2 && t < 3.01) for (let j = 0; j < 4; j++) { const s = performance.now(); k.play(N[(n * 17 + j * 5) % N.length], { i: n % 12, v: 1.2 }); const d = performance.now() - s; ms += d; worst = Math.max(worst, d); n++ } most = Math.max(most, k.busy) });
      const U = await G.take(4, (k, t) => { if (t > .4 && t < .5) for (let j = 0; j < 30; j++) k.play('big', { v: 1.5 }); if (t > 1.4 && t < 2) for (const x of ['kill', 'big', 'boom', 'down', 'roar']) k.play(x, { v: 1.5, i: 3 }) }), sh = want && G.sheet(2, 1, 1400, 220); if (sh) { G.tile(sh.g, T.mono, T.sr, ...sh.at(0), '打 Boss 时一秒八十个声音', 6); G.tile(sh.g, U.mono, U.sr, ...sh.at(1), '同一下喊三十遍；五样最重的一直喊', 4) }
      return { n, most, avg: ms / n, worst, a: [T.peak, T.pre, G.clicks(T.ch[0], T.sr).length], b: [U.peak, U.pre, G.clicks(U.ch[0], U.sr).length], png: sh && sh.png() };
    }, [NAMES, !!OUT]); save('挤.png', r.png);
    check(r.a[0] <= .98 && r.b[0] <= .98, r.n + ' 个声音挤一秒，峰值 ' + f2(r.a[0]) + '；三十遍重砍加五样最重的 ' + f2(r.b[0]) + '（削顶前 ' + f2(r.a[1]) + '、' + f2(r.b[1]) + '）'); check(r.most <= 80, '音效同时最多 ' + r.most + ' 层'); check(r.avg < 1.5, '喊一个声音平均占 ' + f2(r.avg) + ' 毫秒，最慢 ' + f1(r.worst) + ' 毫秒'); check(!r.a[2] && !r.b[2], '掐掉旧声音时没有咔哒');
  },

  async live(_, { chromium }) { // 真的开一次声音：没碰屏幕之前不许出声，碰了就响；静音立刻；切后台停
    const b = await chromium.launch({ args: ['--autoplay-policy=document-user-activation-required'] }), pg = await b.newPage(), errs = [], html = path.join(fs.mkdtempSync(path.join(require('os').tmpdir(), 'oldk-snd-')), 'a.html'); pg.on('pageerror', e => errs.push(e.message));
    // 碰屏幕之前的事得让页面自己做：从外面 evaluate 进去，浏览器会当成手指碰过
    const early = () => { const O = AudioContext; window.made = []; window.AudioContext = class extends O { constructor(o) { super(o); made.push(this); this.an = this.createAnalyser(); this.an.fftSize = 2048; const d = this.destination, an = this.an, c = AudioNode.prototype.connect; an.connect(d); AudioNode.prototype.connect = function (to, ...r) { return c.call(this, to === d && this !== an ? an : to, ...r) } } }; window.lv = () => { const x = new Float32Array(2048); made[0].an.getFloatTimeDomainData(x); let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); return m }; window.most = async ms => { const t = performance.now(); let m = 0; while (performance.now() - t < ms) { await new Promise(r => setTimeout(r, 20)); m = Math.max(m, lv()) } return m } };
    const first = () => { Snd.play('hit'); Snd.music('title'); Snd.init(); Snd.init(); Snd.play('ok'); addEventListener('pointerdown', () => { Snd.init(); Snd.play('roar') }); setTimeout(() => { window.s0 = [made.length, made[0].state, lv()] }, 250) };
    fs.writeFileSync(html, '<!DOCTYPE html><meta charset="utf-8"><body style="height:100vh"><script>(' + early + ')()</script><script>' + fs.readFileSync(SRC, 'utf8') + '</script><script>(' + first + ')()</script>'); await pg.goto('file://' + html); const wait = ms => pg.waitForTimeout(ms), ev = f => pg.evaluate(f); await wait(500);
    await pg.mouse.click(50, 50); await wait(300); const s0 = await ev(() => s0); check(s0[0] === 1, '反复 init 只开一个'); check(s0[1] === 'suspended' && s0[2] === 0, '没碰屏幕之前：' + s0[1] + '，没声'); const s1 = await ev(() => [made[0].state, lv()]); check(s1[0] === 'running' && s1[1] > .02, '点一下以后：' + s1[0] + '，电平 ' + f2(s1[1]) + '（点的那一下的声音也补上了）');
    const m = await ev(async () => { Snd.play('roar'); await new Promise(r => setTimeout(r, 250)); const a = lv(), t = performance.now(); Snd.mute(true); let b = 1; while (b > 0 && performance.now() - t < 1000) { await new Promise(r => setTimeout(r, 4)); b = lv() } const d = performance.now() - t; Snd.play('boom'); await new Promise(r => setTimeout(r, 200)); const c = lv(); Snd.mute(false); Snd.play('hit'); await new Promise(r => setTimeout(r, 60)); return [a, d, c, lv()] }); check(m[0] > .02 && m[1] < 160 && m[2] === 0, '静音：之前 ' + f2(m[0]) + '，' + Math.round(m[1]) + ' 毫秒后量到全静（量的窗口自己占 46 毫秒），静着喊也没声'); check(m[3] > .005, '取消静音马上又有声 ' + f2(m[3]));
    const p = await ev(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); Snd.pause(true); await w(120); const t0 = made[0].currentTime, s = made[0].state; Snd.play('boom'); await w(300); const t1 = made[0].currentTime; Snd.pause(false); await w(200); return [s, t1 - t0, made[0].state, made[0].currentTime - t1] }); check(p[0] === 'suspended' && p[1] === 0, '暂停：' + p[0] + '，时间不走'); check(p[2] === 'running' && p[3] > .05, '回来：' + p[2]);
    const h = await ev(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), set = v => { Object.defineProperty(document, 'hidden', { value: v, configurable: true }); document.dispatchEvent(new Event('visibilitychange')) }; set(true); await w(120); const a = made[0].state; set(false); await w(150); return [a, made[0].state] }); check(h[0] === 'suspended' && h[1] === 'running', '切后台自己停、回来自己响：' + h.join('、'));
    const j = await ev(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); Snd.music('fight'); await w(1500); const t = performance.now(); while (performance.now() - t < 700); const a = await most(600); let worst = 0, sum = 0; for (let k = 0; k < 200; k++) { const s = performance.now(); Snd.play(Snd.names[k % 42], { i: k % 10 }); const d = performance.now() - s; worst = Math.max(worst, d); sum += d; if (k % 5 === 4) await w(16) } return [a, sum / 200, worst] }); check(j[0] > .003, '页面卡 0.7 秒以后曲子还接得上，电平 ' + f2(j[0])); check(j[1] < 2, '连喊 200 个，平均 ' + f2(j[1]) + ' 毫秒，最慢 ' + f1(j[2]) + ' 毫秒'); check(!errs.length, '没有报错 ' + errs.join('；')); await b.close(); fs.rmSync(path.dirname(html), { recursive: true, force: true });
  },
};
function save(name, png) { if (!OUT || !png) return; fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, name), Buffer.from(png, 'base64')); say('  图存在 ' + path.join(OUT, name)) }

(async () => {
  let pw; try { pw = require('playwright') } catch (e) { pw = require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')) }
  const TITLE = { none: '没有浏览器', raw: '料', sfx: '音效', music: '曲子', turns: '换曲子', crowd: '挤在一起', live: '真的开一次声音' }, off = PARTS.some(p => ['raw', 'sfx', 'music', 'turns', 'crowd'].includes(p)), b = off && await pw.chromium.launch(), pg = b && await b.newPage(); if (pg) { pg.on('pageerror', e => { bad++; say('  页面报错：' + e.stack) }); await pg.goto('about:blank'); await pg.addScriptTag({ path: SRC }); await pg.evaluate(sr => { window.SR = sr }, SR); await pg.evaluate(gear); if (SR !== 44100) say('采样率 ' + SR) }
  for (const p of PARTS) { const t = Date.now(); say('【' + TITLE[p] + '】'); await PART[p](pg, pw); say('  用了 ' + f1((Date.now() - t) / 1000) + ' 秒') }
  if (b) await b.close(); say(bad ? '有 ' + bad + ' 条没过' : '全过'); process.exit(bad ? 1 : 0);
})();
