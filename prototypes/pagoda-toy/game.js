'use strict';
// 规则：砖压得越重越亮、越亮越值钱；抽出来的加起来是底数，塔歪几度再乘上去；塔砸下来之前得跑。
(function (root) {
const W = root.Tower || require('./tower.js'), H = 1 / 120;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

// 八座塔。off＝哪层坠着东西往一边偏；iron＝箍了铁的层，抽不动也不弯；gone＝早就缺了的砖；gust＝风
const STAGES = [
  { n: '矮塔', rows: [5, 5, 4, 4, 3], goal: 150, time: 60, hollow: 2, boom: 0, c0: 2.2 },
  { n: '砖塔', rows: [5, 5, 5, 4, 4, 3], goal: 400, time: 40, hollow: 2, boom: 1 },
  { n: '挂钟塔', rows: [5, 5, 5, 4, 4, 3, 3], goal: 800, time: 36, hollow: 3, boom: 1, bell: 3 },
  { n: '瘦塔', rows: [4, 4, 4, 4, 3, 3, 3], goal: 1400, time: 34, hollow: 3, boom: 1 },
  { n: '风口塔', rows: [5, 5, 5, 4, 4, 3, 3], goal: 2400, time: 34, hollow: 3, boom: 2, gust: .035 },
  { n: '铁腰塔', rows: [5, 5, 5, 5, 4, 4, 3], goal: 4000, time: 34, hollow: 3, boom: 2, iron: [2] },
  { n: '缺牙塔', rows: [5, 5, 5, 5, 4, 4, 3], goal: 6500, time: 32, hollow: 3, boom: 2, gone: 4 },
  { n: '雷峰塔', rows: [6, 6, 5, 5, 4, 4, 3], goal: 11000, time: 36, hollow: 4, boom: 3, last: true },
];
// 好东西：每样都改手上的做法，或者改“什么时候跑”
const CHARMS = [
  { id: 'vine', n: '藤骨', d: '每层多弯五度才断' },
  { id: 'swing', n: '秋千', d: '塔每晃过正中，倍数加一' },
  { id: 'yank', n: '猛劲', d: '一口气拽出的砖，价钱翻倍' },
  { id: 'bag', n: '大背篓', d: '背篓多装两块' },
  { id: 'hot', n: '烫手', d: '最亮的砖，价钱再翻倍' },
  { id: 'boom', n: '炮仗铺', d: '炮仗砖多两块，炸得更远' },
  { id: 'left', n: '左撇子', d: '往左倒，倍数多一半' },
  { id: 'red', n: '红了眼', d: '过了红线，一度顶三度' },
  { id: 'slow', n: '慢半拍', d: '塔倒得慢一半' },
  { id: 'brace', n: '一口气', d: '头一回要倒，塔自己挺住' },
  { id: 'oil', n: '油手', d: '砖滑溜溜，一碰就出来' },
  { id: 'find', n: '摸金', d: '空心砖多三块' },
  { id: 'late', n: '夜猫子', d: '灯笼过了桥心，砖价翻倍' },
  { id: 'peak', n: '眼尖', d: '按刚才歪得最狠那下算' },
  { id: 'one', n: '一根筋', d: '一直抽同一边，每块多六' },
  { id: 'pair', n: '连根拔', d: '抽一块，把底下那块也带出来' },
];
const FIND = [['coin', 34, 8], ['silver', 27, 16], ['gold', 15, 32], ['pearl', 9, 0], ['charm', 5, 0], ['bats', 10, 5]]; // 空心砖里有什么
const has = (run, id) => run.charms.includes(id);

function newRun(seed) { return { seed, R: W.rng(seed), stage: 0, lives: 3, charms: [], total: 0, best: 0, bestLean: 0, bestMul: 0, towers: 0, luck: 0 } }
function newTower(run, o = {}) {
  const st = STAGES[Math.min(run.stage, STAGES.length - 1)], R = run.R, rows = st.rows, n = rows.length, dir = R() < .5 ? -1 : 1, off = rows.map(() => 0); if (st.bell != null) off[st.bell] = dir * 11;
  const tw = W.make({ rows, off, iron: st.iron, c0: st.c0, snap: W.T.SNAP + (has(run, 'vine') ? 5 : 0) });
  const S = { run, st, tw, dir, phase: 'pull', slots: [], extra: 0, x2: 1, swing: 0, cap: 6 + (has(run, 'bag') ? 2 : 0), time: st.time, time0: st.time, hold: null, back: [], ev: [], t: 0, fall: null, red: 0, redT: 0, peak: [], pops: 0, sideRun: 0, braced: !has(run, 'brace'), gong: false, gongT: 0, booms: [], gustT: 1.5, lastSide: 0, res: null, mul: 1, base: 0, score: 0, goal: st.goal };
  const all = tw.b.flat().filter(b => !(st.iron || []).includes(b.r)); for (const b of tw.b.flat()) { b.kind = (st.iron || []).includes(b.r) ? 'iron' : 'brick'; b.look = Math.floor(R() * 3); b.v = 1 }
  const put = (kind, k, f) => { let g = 0; while (k > 0 && g++ < 200) { const b = all[Math.floor(R() * all.length)]; if (b.kind !== 'brick' || f && !f(b)) continue; b.kind = kind; k-- } };
  if (st.gone) { let k = st.gone, g = 0; while (k > 0 && g++ < 60) { const b = all[Math.floor(R() * all.length)]; if (!b.on || b.r > 4) continue; const q = W.copy(tw); q.b[b.r][b.j].on = false; let ok = true; for (let i = 0; i < 120 && ok; i++) { W.step(q, 1 / 60, 4); ok = q.broken < 0 } if (!ok || Math.abs(W.lean(q)) > 6.5) continue; b.on = false; b.was = true; k-- } for (let i = 0; i < 200; i++) W.step(tw, 1 / 60, 9); tw.t = 0 }
  if (o.first) { tw.b[0][2].kind = 'hollow'; tw.b[0][2].gift = 'silver'; tw.b[2][1].kind = 'hollow' } else put('hollow', st.hollow + (has(run, 'find') ? 3 : 0), b => b.on); put('boom', st.boom + (has(run, 'boom') ? 2 : 0), b => b.on && b.r < n - 1);
  run.towers++; tally(S); mark(S); return S;
}
// 一块砖现在值多少
function price(S, q, b) { let v = 4 * q ** 1.5; if (v >= 12 && has(S.run, 'hot')) v *= 2; if (S.time < S.time0 / 2 && has(S.run, 'late')) v *= 2; return Math.max(1, Math.round(v)) }
function tally(S) {
  let b = S.extra; for (const x of S.slots) b += x.v; S.base = Math.round(b * S.x2); const L = W.lean(S.tw); let a = Math.abs(L); if (has(S.run, 'peak')) { for (const p of S.peak) if (p[1] * L > 0) a = Math.max(a, Math.abs(p[1])) }
  if (S.red && a > S.red && has(S.run, 'red')) a += (a - S.red) * 2; let m = 1 + a + S.swing; if (L < 0 && has(S.run, 'left')) m *= 1.5; S.lean = L; S.mul = m; S.score = Math.round(S.base * m);
}
// 红线：要是现在倒，歪到几度会断
function mark(S) { const q = W.copy(S.tw), d = W.lean(q) < 0 ? -1 : 1, s0 = q.stiff; let r = null; for (let i = 0; i < 260 && !r; i++) { q.stiff = s0 * Math.max(.12, 1 - i / 60); for (let k = 0; k < q.n; k++) q.om[k] += d * .02; W.step(q, 1 / 60); if (q.broken >= 0) r = Math.abs(W.lean(q)) } S.redAt = r || 20 }
const dist = (S, q) => (13 + 8 * Math.min(3, q)) * (has(S.run, 'oil') ? .5 : 1); // 拽多远才出来（像素）
function grab(S, r, j) {
  if (S.phase !== 'pull' || S.gong || S.hold) return null; const b = S.tw.b[r] && S.tw.b[r][j]; if (!b || !b.on) return null; if (b.kind === 'iron') { S.ev.push({ type: 'stuck', b }); return null }
  S.back = S.back.filter(x => x !== b); S.hold = { b, q: b.q, t: 0, d: 0, s0: b.s, need: dist(S, b.q) }; S.ev.push({ type: 'grab', b }); return b;
}
function drag(S, d) { const h = S.hold; if (!h) return; h.d = Math.max(h.d * .0 + d, 0); const s = cl((d - 4) / (h.need - 4)); if (s < .2) { h.q = Math.max(h.q, h.b.q); h.need = Math.max(h.need, dist(S, h.q)) } h.b.s = s; if (s >= 1) pop(S) }
function drop(S) { const h = S.hold; if (!h) return; S.hold = null; S.back.push(h.b); S.ev.push({ type: 'drop', b: h.b }) }
function put1(S, b, q, how) { let v = price(S, q, b); if (how === 'fast' && has(S.run, 'yank')) v *= 2; if (how !== 'boom' && has(S.run, 'one')) { const sd = b.p < -1 ? -1 : b.p > 1 ? 1 : 0; if (sd && sd !== S.lastSide) S.sideRun = 0; if (sd) { S.lastSide = sd; S.sideRun++ } if (S.sideRun > 1 && sd) v += 6 } const x = { v, q }; let out = null; S.slots.push(x); if (S.slots.length > S.cap) { let k = 0; S.slots.forEach((y, i) => { if (y.v < S.slots[k].v) k = i }); out = S.slots.splice(k, 1)[0] } return { x, out } }
function pop(S) {
  const h = S.hold, b = h.b; S.hold = null; b.on = false; b.s = 1; S.pops++; const how = h.t < .16 ? 'fast' : 'slow', r = put1(S, b, h.q, how); S.ev.push({ type: 'pop', b, v: r.x.v, x: r.x, out: r.out, how });
  if (b.kind === 'hollow') gift(S, b); if (b.kind === 'boom') S.booms.push({ b, t: .16 });
  if (has(S.run, 'pair') && b.r > 0) { const lo = S.tw.b[b.r - 1], c = lo.filter(x => x.on && x.kind !== 'iron').sort((x, y) => Math.abs(x.p - b.p) - Math.abs(y.p - b.p))[0]; if (c && Math.abs(c.p - b.p) < W.BW * .9 && lo.filter(x => x.on).length > 1) { c.on = false; const z = put1(S, c, c.q, 'pair'); S.ev.push({ type: 'pop', b: c, v: z.x.v, x: z.x, out: z.out, how: 'pair' }); if (c.kind === 'hollow') gift(S, c); if (c.kind === 'boom') S.booms.push({ b: c, t: .2 }) } }
  tally(S); S.redT = 0;
}
function gift(S, b) { const R = S.run.R; let k = b.gift; if (!k) { let t = R() * 100; for (const f of FIND) { t -= f[1]; if (t <= 0) { k = f[0]; break } } k = k || 'coin'; if (k === 'charm' && S.run.charms.length > 13) k = 'gold' } const e = { type: 'gift', b, k, v: (FIND.find(f => f[0] === k) || [])[2] }; if (k === 'pearl') S.x2 *= 2; else if (k === 'charm') { e.c = offer(S.run, 1)[0]; S.run.charms.push(e.c.id) } else S.extra += e.v; if (k === 'bats') for (let i = 0; i < S.tw.n; i++) S.tw.om[i] += (R() < .5 ? -1 : 1) * .1; if (k !== 'coin' && k !== 'bats') S.run.luck++; S.ev.push(e) }
function blast(S, b) { const far = has(S.run, 'boom') ? 2 : 1, tw = S.tw, got = []; for (const o of tw.b[b.r]) if (o.on && o.kind !== 'iron' && Math.abs(o.j - b.j) <= far) got.push(o); for (const [rr, d] of [[b.r + 1, 0], [b.r - 1, 0]]) if (far > 1 && tw.b[rr]) { const o = tw.b[rr].filter(x => x.on && x.kind !== 'iron').sort((x, y) => Math.abs(x.p - b.p) - Math.abs(y.p - b.p))[0]; if (o && Math.abs(o.p - b.p) < 16) got.push(o) }
  const d = b.p > 1 ? -1 : b.p < -1 ? 1 : S.run.R() < .5 ? -1 : 1; for (let i = b.r; i < tw.n; i++) tw.om[i] += d * .55; S.ev.push({ type: 'boom', b }); for (const o of got) { o.on = false; const z = put1(S, o, o.q, 'boom'); S.ev.push({ type: 'pop', b: o, v: z.x.v, x: z.x, out: z.out, how: 'boom' }); if (o.kind === 'hollow') gift(S, o); if (o.kind === 'boom') S.booms.push({ b: o, t: .2 }) } tally(S); S.redT = 0 }
const canRun = S => (S.phase === 'fall' && S.fall.age > .2) || S.gong || (S.phase === 'pull' && !S.hold && S.score >= S.goal);
function run(S) { if (!canRun(S)) return false; tally(S); end(S, false); return true }
function end(S, bust) {
  const was = S.phase; S.phase = 'done'; const pass = !bust && S.score >= S.goal, r = S.run; S.res = { bust, pass, gold: pass && S.score >= S.goal * 2, base: S.base, mul: S.mul, lean: S.lean, score: bust ? 0 : S.score, had: S.score, fall: was === 'fall', near: S.fall ? S.fall.lean - Math.abs(S.lean) : null, row: S.tw.broken };
  if (pass) { r.total += S.score; r.best = Math.max(r.best, S.score); r.bestMul = Math.max(r.bestMul, S.mul); r.bestLean = Math.max(r.bestLean, Math.abs(S.lean)) } else r.lives--; S.ev.push({ type: bust ? 'bust' : 'run', res: S.res });
}
function offer(run, k = 3) { const R = run.R, L = CHARMS.filter(c => !has(run, c.id)), o = []; while (o.length < k && L.length) o.push(L.splice(Math.floor(R() * L.length), 1)[0]); return o }

function step(S, real) {
  const tw = S.tw; if (S.phase === 'done') return; S.t += real; let dt = real;
  if (S.phase === 'fall') { const f = S.fall; f.age += real; dt = real * f.t / f.T * (.5 + cl(f.age / f.T)) } // 先慢后快，头一段留给人反应
  if (S.hold) S.hold.t += S.hold.b.s > .05 ? real : 0;
  for (const b of S.back) b.s = Math.max(0, b.s - real * 9); if (S.back.length) { const n = S.back.filter(b => b.s > 0); if (n.length < S.back.length) for (let i = 0; i < tw.n; i++) tw.om[i] *= .55; S.back = n }
  for (const b of S.booms) { b.t -= real; if (b.t <= 0) blast(S, b.b) } S.booms = S.booms.filter(b => b.t > 0);
  if (S.st.gust && S.phase === 'pull') { S.gustT -= real; if (S.gustT < 0) { S.gustT = 4.4 + S.run.R() * 2; S.gust = (S.run.R() < .5 ? -1 : 1) * S.st.gust; S.ev.push({ type: 'gust', d: Math.sign(S.gust) }) } tw.wind += ((S.gustT > 3.6 ? S.gust || 0 : 0) - tw.wind) * Math.min(1, real * 3) }
  const was = S.lean, n = Math.max(1, Math.round(dt / H)); for (let i = 0; i < n && tw.broken < 0; i++) W.step(tw, dt / n); for (const e of tw.ev.splice(0)) S.ev.push(e);
  const L = W.lean(tw); if (S.phase === 'pull') { if (Math.abs(L) > 2.2) { if (S.sw && S.sw * L < 0 && has(S.run, 'swing')) { S.swing++; S.ev.push({ type: 'swing', n: S.swing }) } S.sw = Math.sign(L) } }
  S.peak.push([S.t, L]); while (S.peak.length && S.t - S.peak[0][0] > 1.1) S.peak.shift(); tally(S);
  if (tw.broken >= 0) return end(S, true);
  if (S.phase === 'pull') {
    if (!S.gong) { S.time -= real; if (S.time <= 0) { S.time = 0; S.gong = true; S.gongT = .35; if (S.hold) drop(S); S.ev.push({ type: 'gong' }) } }
    else { S.gongT -= real; if (S.gongT <= 0) { S.gongT = .3; const L0 = L < 0 ? -1 : 1, c = tw.b.flat().filter(b => b.on && b.kind !== 'iron' && b.r < 4).sort((a, b) => (b.q + (b.p * L0 > 0 ? 1 : 0)) - (a.q + (a.p * L0 > 0 ? 1 : 0)))[0]; if (c) { c.on = false; S.ev.push({ type: 'crush', b: c }) } } }
    S.look = (S.look || 0) - real; if (S.look <= 0) { S.look = .05; const a = Math.abs(L) > 2.5 || S.gong ? W.ahead(tw, 1.3) : null; if (a && a.t < 1.05) startFall(S, a) }
    S.redT -= real; if (S.redT <= 0 && S.phase === 'pull' && !S.hold) { S.redT = .5; mark(S); S.red = S.redAt }
  }
}
function startFall(S, a) {
  if (!S.braced) { S.braced = true; const tw = S.tw; for (let i = 0; i < tw.n; i++) { tw.phi[i] *= .45; tw.om[i] = -tw.om[i] * .3 } S.ev.push({ type: 'brace' }); const L = S.lean < 0 ? -1 : 1, row = tw.b[a.row] || tw.b[0]; const miss = row.filter(b => !b.on && !b.was && b.p * L > 0)[0] || row.filter(b => !b.on)[0]; if (miss) { miss.on = true; miss.s = 0; miss.kind = 'iron'; miss.k *= 1.6; miss.dmg = 0 } return }
  if (S.hold) { S.hold.b.s = 1; pop(S) } S.phase = 'fall'; const lean = Math.abs(a.lean); S.fall = { t: a.t, T: (1.15 + .55 * cl(lean / 34) + (S.run.towers === 1 && S.run.first ? .7 : 0)) * (has(S.run, 'slow') ? 1.5 : 1), lean, row: a.row, age: 0 }; S.red = Math.min(lean * .72, S.red || 99); S.ev.push({ type: 'fall', row: a.row, lean });
}
const api = { STAGES, CHARMS, FIND, newRun, newTower, step, grab, drag, drop, run, canRun, offer, price, has, tally };
root.Game = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
