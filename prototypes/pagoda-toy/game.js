'use strict';
// 规则：砖压得越重越亮、越亮越值钱；抽出来的加起来是底数，塔歪几度再乘上去；塔砸下来之前得跑。
(function (root) {
const W = root.Tower || require('./tower.js'), H = 1 / 120;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

// 八座塔。off＝哪层坠着东西往一边偏；iron＝箍了铁的层，抽不动也不弯；gone＝早就缺了的砖；gust＝风
const STAGES = [
  { n: '矮塔', rows: [5, 5, 4, 4, 3], goal: 150, time: 60, hollow: 2, boom: 0, c0: 2.2 },
  { n: '砖塔', rows: [5, 5, 5, 4, 4, 3], goal: 320, time: 34, hollow: 2, boom: 1 },
  { n: '挂钟塔', rows: [5, 5, 5, 4, 4, 3, 3], goal: 650, time: 32, hollow: 3, boom: 1, bell: 3, c0: 1.45 },
  { n: '瘦塔', rows: [4, 4, 4, 4, 3, 3, 3], goal: 1100, time: 30, hollow: 3, boom: 1, c0: 1.1 },
  { n: '风口塔', rows: [5, 5, 5, 4, 4, 3, 3], goal: 2200, time: 30, hollow: 3, boom: 2, gust: .035 },
  { n: '铁腰塔', rows: [5, 5, 5, 5, 4, 4, 3], goal: 4000, time: 30, hollow: 3, boom: 2, iron: [2] },
  { n: '缺牙塔', rows: [5, 5, 5, 5, 4, 4, 3], goal: 7000, time: 28, hollow: 3, boom: 2, gone: 4, c0: 1.45 },
  { n: '雷峰塔', rows: [6, 6, 5, 5, 4, 4, 3], goal: 12000, time: 32, hollow: 4, boom: 3, last: true },
];
// 好东西：每样都改手上的做法，或者改“什么时候跑”
const CHARMS = [
  { id: 'vine', n: '藤骨', d: '每层多弯五度才断' },
  { id: 'swing', n: '秋千', d: '塔每晃过正中，倍数加三' },
  { id: 'yank', n: '猛劲', d: '一口气拽出的砖，价钱翻倍' },
  { id: 'full', n: '满载', d: '背篓一装满，倍数加六' },
  { id: 'hot', n: '烫手', d: '抽全塔最亮那块，价翻倍' },
  { id: 'boom', n: '炮仗铺', d: '炮仗砖多两块，炸出的价翻倍' },
  { id: 'left', n: '左撇子', d: '往左倒，倍数多一半' },
  { id: 'red', n: '红了眼', d: '进了红线，一度顶四度' },
  { id: 'slow', n: '慢半拍', d: '塔倒得慢一半' },
  { id: 'brace', n: '一口气', d: '头一回要倒，塔自己挺住' },
  { id: 'combo', n: '手快', d: '连着抽不歇手，一块比一块贵' },
  { id: 'find', n: '摸金', d: '空心砖多两块' },
  { id: 'late', n: '赶夜路', d: '更夫走快一倍，砖价多一半' },
  { id: 'near', n: '贴脸', d: '塔尖进了金线才跑，翻倍' },
  { id: 'one', n: '一根筋', d: '老抽同一边，第二块起多六' },
  { id: 'pair', n: '连根拔', d: '底下那块跟着出来，价翻倍' },
];
const FIND = [['coin', 36, 6], ['silver', 28, 12], ['gold', 14, 25], ['pearl', 7, 0], ['charm', 5, 0], ['bats', 10, 4]]; // 空心砖里有什么
const has = (run, id) => run.charms.includes(id);

function newRun(seed) { return { seed, R: W.rng(seed), stage: 0, lives: 3, charms: [], total: 0, best: 0, bestLean: 0, bestMul: 0, towers: 0, luck: 0 } }
function newTower(run, o = {}) {
  const st = STAGES[Math.min(run.stage, STAGES.length - 1)], R = run.R, rows = st.rows, n = rows.length, dir = R() < .5 ? -1 : 1, off = rows.map(() => 0); if (st.bell != null) off[st.bell] = dir * 11;
  const tw = W.make({ rows, off, iron: st.iron, c0: st.c0, snap: W.T.SNAP + (has(run, 'vine') ? 5 : 0) });
  const S = { run, st, tw, dir, phase: 'pull', slots: [], extra: 0, x2: 1, swing: 0, cap: 6, time: st.time * (has(run, 'late') ? .5 : 1), time0: st.time * (has(run, 'late') ? .5 : 1), hold: null, back: [], ev: [], t: 0, fall: null, combo: 0, popT: -9, pops: 0, braced: !has(run, 'brace'), gong: false, gongT: 0, booms: [], gustT: 1.5, lastSide: 0, res: null, mul: 1, base: 0, score: 0, goal: st.goal };
  const all = tw.b.flat().filter(b => !(st.iron || []).includes(b.r)); for (const b of tw.b.flat()) { b.kind = (st.iron || []).includes(b.r) ? 'iron' : 'brick'; b.look = Math.floor(R() * 3); b.v = 1 }
  const put = (kind, k, f) => { let g = 0; while (k > 0 && g++ < 200) { const b = all[Math.floor(R() * all.length)]; if (b.kind !== 'brick' || f && !f(b)) continue; b.kind = kind; k-- } };
  if (st.gone) for (let g = 0; g < 12; g++) { // 缺哪几块随机，但放着不动不许自己倒
    for (const b of all) if (b.was) b.on = true, b.was = false; let k = st.gone, u = 0; while (k > 0 && u++ < 60) { const b = all[Math.floor(R() * all.length)]; if (!b.on || b.r > 4 || b.j === 0 || b.j === rows[b.r] - 1 || tw.b[b.r].filter(x => !x.on).length > 1) continue; b.on = false; b.was = true; k-- }
    const q = W.copy(tw); for (let i = 0; i < 200; i++) W.step(q, 1 / 60, 9); q.t = 0; const still = W.copy(q); if (q.broken >= 0 || Math.abs(W.lean(q)) > 3 || W.ahead(still, 15)) { if (g < 11) continue; for (const b of all) if (b.was) b.on = true, b.was = false; break } tw.phi = q.phi; tw.om = q.om; tw.y = q.y; tw.th = q.th; q.b.forEach((r, i) => r.forEach((b, j) => { tw.b[i][j].q = b.q; tw.b[i][j].f = b.f; tw.b[i][j].dmg = 0 })); break
  }
  if (o.first) { tw.b[0][2].kind = 'hollow'; tw.b[0][2].gift = 'silver'; tw.b[2][1].kind = 'hollow' } else put('hollow', st.hollow + (has(run, 'find') ? 2 : 0), b => b.on); put('boom', st.boom + (has(run, 'boom') ? 2 : 0), b => b.on && b.r < n - 1);
  run.towers++; tally(S); return S;
}
// 一块砖值多少，by 是哪几样好东西改的价。手里看到的和落进背篓的是同一条算式
function worth(S, b, q, how = 'slow', top = isTop(S, b)) {
  const on = id => has(S.run, id), by = [], hand = how === 'slow' || how === 'fast'; let v = 4 * q ** 1.5; const x = (id, f) => { if (on(id)) { v = f(v); by.push(id) } };
  if (top) x('hot', v => v * 2); x('late', v => v * 1.5); if (how === 'fast') x('yank', v => v * 2); if (how === 'pair') x('pair', v => v * 2); if (how === 'boom') x('boom', v => v * 2); v = Math.max(1, Math.round(v));
  const sd = side(b), c = S.t - S.popT < 1.7 ? S.combo + 1 : 0; if (hand && sd && sd === S.lastSide) x('one', v => v + 6); if (hand && c) x('combo', v => v + c * 2); return { v, by };
}
const side = b => b.p < -1 ? -1 : b.p > 1 ? 1 : 0, isTop = (S, b) => S.tw.b.every(r => r.every(o => !o.on || o === b || o.kind === 'iron' || o.q <= b.q + 1e-6)), price = (S, q, b) => worth(S, b, q).v;
// 塔歪到 L 度时乘几。红线以里一度算一度，红线以外翻着算
function mulAt(S, L) {
  const f = S.phase === 'fall' ? S.fall : null; let a = Math.abs(L); if (f && f.d * L > f.Lr) a += (a - f.Lr) * redK(S);
  let m = Math.max(1, a) + bonus(S); if (L < 0 && has(S.run, 'left')) m *= 1.5; if (S.gold && f && f.d * L >= S.gold) m *= 2; return m;
}
const bonus = S => S.swing + (S.slots.length >= S.cap && has(S.run, 'full') ? 6 : 0);
// 倒过来问：往 d 那边歪到几度，倍数正好是 m。刻度和小旗都照这个画
function degFor(S, d, m) {
  const z = zone(S), k = d < 0 && has(S.run, 'left') ? 1.5 : 1, inv = m => { const a = m / k - bonus(S); return z && z.d === d && a > z.Lr ? z.Lr + (a - z.Lr) / (1 + redK(S)) : a }; let a = inv(m); if (z && z.d === d && has(S.run, 'near')) { const g = z.Lr + (z.Lx - z.Lr) * .5; if (a > g) a = Math.max(g, inv(m / 2)) } return Math.max(0, a);
}
const zone = S => S.phase === 'fall' ? S.fall : S.hold && S.hold.zone || null; // 正在倒，或者手里这块一抽就要倒：哪边、从几度起危险、最远几度
function tally(S) {
  let b = S.extra; for (const x of S.slots) b += x.v; const f = S.phase === 'fall' ? S.fall : null; S.gold = f && has(S.run, 'near') ? f.Lr + (f.Lx - f.Lr) * .5 : 0;
  S.base = Math.round(b * S.x2); S.lean = W.lean(S.tw); S.mul = mulAt(S, S.lean); S.score = Math.round(S.base * S.mul);
}
const redK = S => has(S.run, 'red') ? 3 : 1, RED = .55, GAIN = 9; // 红线划在倒的过程的多少处；一倒至少多歪几度
// 真要倒了：先把整个倒法一步步算完记下来，再按定好的快慢放。这样红线前绝不会断，也不会突然没了
function plan(S) {
  const q = W.copy(S.tw), rec = [], cr = [], L0 = W.lean(q), keep = () => rec.push({ L: W.lean(q), phi: q.phi.slice(), y: q.y.slice(), q: q.b.map(r => r.map(b => b.q)) }); let row = -1, d = 0;
  for (let i = 0; i < 600; i++) { keep(); q.broken = -1; W.step(q, 1 / 120); for (const e of q.ev.splice(0)) cr.push({ i, r: e.b.r, j: e.b.j }); if (q.broken < 0) { if (i > 200) q.stiff *= .985; continue } const L = W.lean(q); if (row < 0) { row = q.broken; d = L < 0 ? -1 : 1 } if (d * L >= d * L0 + GAIN || q.snap > .7 || !q.b[q.broken].some(b => b.on)) break; q.snap *= 1.1 }
  if (row < 0) { row = 0; d = L0 < 0 ? -1 : 1 } keep(); if (d * L0 < -1 || d * W.lean(q) < d * L0 + GAIN - .5 || rec.some(a => d * a.L < d * L0 - 3)) return bend(S, row);
  return { rec, cr, row, d, L0: d * L0, Lx: d * W.lean(q) };
}
// 只有塔顶那几层松了，塔尖歪不出去：换成整座塔一层带一层弯下去
function bend(S, row) {
  const q = W.copy(S.tw), L0 = W.lean(q), j = q.th[row], d = Math.abs(L0) > 1 ? (L0 < 0 ? -1 : 1) : j < 0 ? -1 : 1, p0 = q.phi.slice(), y0 = q.y.slice(), rec = [], far = GAIN + (row * 2.3 + S.pops * 1.7) % 5;
  for (let k = 0; k < 200; k++) { const a = d * k * .005; for (let i = 0; i < q.n; i++) q.phi[i] = p0[i] + a * (.3 + .7 * (i + 1) / q.n) * (i >= row ? 1.25 : 1); for (let i = 0; i < q.n; i++) q.y[i] = y0[i] + Math.abs(q.phi[i] - p0[i] - (i ? q.phi[i - 1] - p0[i - 1] : 0)) * q.rows[i] * W.BW * .45; rec.push({ L: W.lean(q), phi: q.phi.slice(), y: q.y.slice(), q: q.b.map(r => r.map(b => b.q)) }); if (d * W.lean(q) >= d * L0 + far) break }
  return { rec, cr: [], row, d, L0: d * L0, Lx: d * W.lean(q) };
}
const dist = (S, q) => (13 + 8 * Math.min(3, q)); // 拽多远才出来（像素）
function grab(S, r, j) {
  if (S.phase !== 'pull' || S.gong || S.hold) return null; const b = S.tw.b[r] && S.tw.b[r][j]; if (!b || !b.on) return null; if (b.kind === 'iron') { S.ev.push({ type: 'stuck', b }); return null }
  S.back = S.back.filter(x => x !== b); S.hold = { b, q: b.q, top: isTop(S, b), t: 0, d: 0, s0: b.s, need: dist(S, b.q), ok: 0, risk: false }; S.ev.push({ type: 'grab', b }); return b;
}
function drag(S, d) { const h = S.hold; if (!h) return; h.d = Math.max(h.d * .0 + d, 0); const s = cl((d - 4) / (h.need - 4)); if (s < .2) { h.q = Math.max(h.q, h.b.q); h.need = Math.max(h.need, dist(S, h.q)) } h.b.s = s; if (s >= 1) pop(S) }
function drop(S) { const h = S.hold; if (!h) return; S.hold = null; S.back.push(h.b); S.ev.push({ type: 'drop', b: h.b }) }
function put1(S, b, q, how, top) {
  const w = worth(S, b, q, how, top), x = { v: w.v, q, by: w.by }; let out = null;
  if (how === 'slow' || how === 'fast') { S.combo = S.t - S.popT < 1.7 ? S.combo + 1 : 0; S.popT = S.t; if (side(b)) S.lastSide = side(b) }
  if (b.kind === 'hollow' && has(S.run, 'find')) x.by.push('find'); if (S.slots.length === S.cap - 1 && has(S.run, 'full')) x.by.push('full');
  S.slots.push(x); if (S.slots.length > S.cap) { let k = 0; S.slots.forEach((y, i) => { if (y.v < S.slots[k].v) k = i }); out = S.slots.splice(k, 1)[0] } return { x, out };
}
// 手里这块一抽出来，塔还站不站得住？边拽边在心里试一遍，往前看五秒；要倒的话，往哪边、红线在哪也一起算出来。分几帧算，免得卡
function* look(S) {
  const h = S.hold, q = W.copy(S.tw), seen = []; q.b[h.b.r][h.b.j].on = false;
  for (let k = 0; k < 300 && q.broken < 0; k++) { if (k % 6 === 0) { seen.push(W.copy(q)); if (seen.length > 11) seen.shift() } W.step(q, 1 / 60); if (k % 60 === 59) yield }
  if (q.broken < 0) { if (++h.ok > 1) { h.risk = false; h.zone = null } return } yield;
  const p = plan({ ...S, tw: seen[0] }); h.ok = 0; h.risk = true; h.zone = { d: p.d, Lr: p.L0 + (p.Lx - p.L0) * RED, Lx: p.Lx };
}
function pop(S) {
  const h = S.hold, b = h.b; S.hold = null; b.on = false; b.s = 1; S.pops++; const how = h.t < .16 ? 'fast' : 'slow', r = put1(S, b, h.q, how, h.top); if (how === 'fast') { const d = b.p < 0 ? -1 : 1; for (let i = b.r; i < S.tw.n; i++) S.tw.om[i] += d * .07 } /* 拽得猛，塔晃得也猛 */ S.ev.push({ type: 'pop', b, v: r.x.v, x: r.x, out: r.out, how });
  if (b.kind === 'hollow') gift(S, b); if (b.kind === 'boom') S.booms.push({ b, t: .16 });
  if (has(S.run, 'pair') && b.r > 0) { const lo = S.tw.b[b.r - 1], c = lo.filter(x => x.on && x.kind !== 'iron').sort((x, y) => Math.abs(x.p - b.p) - Math.abs(y.p - b.p))[0]; if (c && Math.abs(c.p - b.p) < W.BW * .9 && lo.filter(x => x.on).length > 1) { c.on = false; const z = put1(S, c, c.q, 'pair'); S.ev.push({ type: 'pop', b: c, v: z.x.v, x: z.x, out: z.out, how: 'pair' }); if (c.kind === 'hollow') gift(S, c); if (c.kind === 'boom') S.booms.push({ b: c, t: .2 }) } }
  tally(S);
}
function gift(S, b) { const R = S.run.R; let k = b.gift; if (!k) { let t = R() * 100; for (const f of FIND) { t -= f[1]; if (t <= 0) { k = f[0]; break } } k = k || 'coin'; if (k === 'charm' && S.run.charms.length > 13) k = 'gold' } const e = { type: 'gift', b, k, v: (FIND.find(f => f[0] === k) || [])[2] }; if (k === 'pearl') S.x2 *= 2; else if (k === 'charm') { e.c = offer(S.run, 1)[0]; S.run.charms.push(e.c.id) } else S.extra += e.v; if (k === 'bats') for (let i = 0; i < S.tw.n; i++) S.tw.om[i] += (R() < .5 ? -1 : 1) * .1; if (k !== 'coin' && k !== 'bats') S.run.luck++; S.ev.push(e) }
function blast(S, b) { const far = has(S.run, 'boom') ? 2 : 1, tw = S.tw, got = []; for (const o of tw.b[b.r]) if (o.on && o.kind !== 'iron' && Math.abs(o.j - b.j) <= far) got.push(o); for (const [rr, d] of [[b.r + 1, 0], [b.r - 1, 0]]) if (far > 1 && tw.b[rr]) { const o = tw.b[rr].filter(x => x.on && x.kind !== 'iron').sort((x, y) => Math.abs(x.p - b.p) - Math.abs(y.p - b.p))[0]; if (o && Math.abs(o.p - b.p) < 16) got.push(o) }
  const d = b.p > 1 ? -1 : b.p < -1 ? 1 : S.run.R() < .5 ? -1 : 1; for (let i = b.r; i < tw.n; i++) tw.om[i] += d * .55; S.ev.push({ type: 'boom', b }); for (const o of got) { if (S.hold && S.hold.b === o) S.hold = null; o.on = false; const z = put1(S, o, o.q, 'boom'); S.ev.push({ type: 'pop', b: o, v: z.x.v, x: z.x, out: z.out, how: 'boom' }); if (o.kind === 'hollow') gift(S, o); if (o.kind === 'boom') S.booms.push({ b: o, t: .2 }) } tally(S) }
const canRun = S => (S.phase === 'fall' && S.fall.age > .2) || S.gong || (S.phase === 'pull' && !S.hold && S.score >= S.goal);
function run(S) { if (!canRun(S)) return false; tally(S); end(S, false); return true }
function end(S, bust) {
  const was = S.phase, most = was === 'fall' && !bust ? Math.round(S.base * mulAt(S, S.fall.d * S.fall.Lb)) : 0; S.phase = 'done'; const pass = !bust && S.score >= S.goal, r = S.run; S.res = { bust, pass, gold: pass && S.score >= S.goal * 2, base: S.base, mul: S.mul, lean: S.lean, score: bust ? 0 : S.score, had: S.score, fall: was === 'fall', near: S.fall ? S.fall.Lb - Math.abs(S.lean) : null, most, row: S.tw.broken };
  if (pass) { r.total += S.score; r.best = Math.max(r.best, S.score); r.bestMul = Math.max(r.bestMul, S.mul); r.bestLean = Math.max(r.bestLean, Math.abs(S.lean)) } else r.lives--; S.ev.push({ type: bust ? 'bust' : 'run', res: S.res });
}
function offer(run, k = 3) { const R = run.R, L = CHARMS.filter(c => !has(run, c.id)), o = []; while (o.length < k && L.length) o.push(L.splice(Math.floor(R() * L.length), 1)[0]); return o }

function step(S, real) {
  const tw = S.tw; if (S.phase === 'done') return; S.t += real; let dt = real;
  if (S.phase === 'fall') return falling(S, real);
  if (S.hold) { S.hold.t += S.hold.b.s > .05 ? real : 0; if (!S.hold.it || S.hold.it.next().done) S.hold.it = look(S) }
  for (const b of S.back) b.s = Math.max(0, b.s - real * 9); if (S.back.length) { const n = S.back.filter(b => b.s > 0); if (n.length < S.back.length) for (let i = 0; i < tw.n; i++) tw.om[i] *= .55; S.back = n }
  for (const b of S.booms) { b.t -= real; if (b.t <= 0) blast(S, b.b) } S.booms = S.booms.filter(b => b.t > 0);
  if (S.st.gust && S.phase === 'pull') { S.gustT -= real; if (S.gustT < 0) { S.gustT = 4.4 + S.run.R() * 2; S.gust = (S.run.R() < .5 ? -1 : 1) * S.st.gust; S.ev.push({ type: 'gust', d: Math.sign(S.gust) }) } tw.wind += ((S.gustT > 3.6 ? S.gust || 0 : 0) - tw.wind) * Math.min(1, real * 3) }
  const was = S.lean, n = Math.max(1, Math.round(dt / H)); for (let i = 0; i < n && tw.broken < 0; i++) W.step(tw, dt / n); for (const e of tw.ev.splice(0)) S.ev.push(e);
  const L = W.lean(tw); if (S.phase === 'pull') { if (Math.abs(L) > .8) { if (S.sw && S.sw * L < 0 && has(S.run, 'swing')) { S.swing += 3; S.ev.push({ type: 'swing', n: S.swing }) } S.sw = Math.sign(L) } }
  tally(S);
  if (tw.broken >= 0) { tw.broken = -1; return startFall(S, { row: tw.weak || 0 }) } // 断得再突然，也要让人看着它倒
  if (S.phase === 'pull') {
    if (!S.gong) { S.time -= real; if (S.time <= 0) { S.time = 0; S.gong = true; S.gongT = .35; if (S.hold) drop(S); S.ev.push({ type: 'gong' }) } }
    else { S.gongT -= real; if (S.gongT <= 0) { S.gongT = .3; const L0 = L < 0 ? -1 : 1, c = tw.b.flat().filter(b => b.on && b.kind !== 'iron' && b.r < 4).sort((a, b) => (b.q + (b.p * L0 > 0 ? 1 : 0)) - (a.q + (a.p * L0 > 0 ? 1 : 0)))[0]; if (c) { c.on = false; S.ev.push({ type: 'crush', b: c }) } } }
    S.look = (S.look || 0) - real; if (S.look <= 0) { S.look = .05; const a = Math.abs(L) > 2.5 || S.gong ? W.ahead(tw, 1.3) : null; if (a && a.t < 1.05) startFall(S, a) }
  }
}
function startFall(S, a) {
  if (!S.braced) { // 扶正，再往最吃劲的那层塞砖，塞到放着不动也站得住
    S.braced = true; const tw = S.tw; for (let i = 0; i < tw.n; i++) { tw.phi[i] *= .2; tw.om[i] = 0 } for (let g = 0; g < 6; g++) { const f = W.ahead(tw, 4); if (!f) break; const d = f.lean < 0 ? -1 : 1, m = tw.b[f.row].filter(b => !b.on && !b.was).sort((x, y) => d * (y.p - x.p))[0]; if (m) { m.on = true; m.s = 0; m.kind = 'iron'; m.k *= 1.6; m.dmg = 0 } else for (let i = 0; i < tw.n; i++) tw.phi[i] *= .4 }
    S.ev.push({ type: 'brace' }); return
  }
  if (S.hold) { S.hold.b.s = 1; pop(S) } for (const b of S.booms.splice(0)) blast(S, b.b); const p = plan(S), R = S.run.R, first = S.run.towers === 1 && S.run.first;
  S.phase = 'fall'; const g = p.Lx - p.L0; S.fall = { ...p, age: 0, i: 0, T: (1.35 + .035 * Math.min(18, g) + (R() - .5) * .3 + (first ? .7 : 0)) * (has(S.run, 'slow') ? 2 : 1), Lr: p.L0 + g * RED }; S.fall.Lb = S.fall.Lr + (p.Lx - S.fall.Lr) * (first ? 1 : Math.sqrt(.04 + .96 * R())); S.ev.push({ type: 'fall', row: p.row, lean: p.Lx });
}
// 放：歪度先慢后快；到了断点就砸
function falling(S, real) {
  const tw = S.tw, f = S.fall, old = tw.phi.slice(); f.age += real; const u = f.age / f.T, L = f.L0 + (f.Lx - f.L0) * (.35 * u + .65 * u * u); while (f.i < f.rec.length - 2 && f.d * f.rec[f.i + 1].L < L) f.i++; const a = f.rec[f.i], b = f.rec[f.i + 1] || a, w = cl((L - f.d * a.L) / ((f.d * (b.L - a.L)) || 1)), mix = Math.min(1, f.age / .14);
  for (let i = 0; i < tw.n; i++) { const p = a.phi[i] + (b.phi[i] - a.phi[i]) * w, y = a.y[i] + (b.y[i] - a.y[i]) * w; tw.phi[i] += (p - tw.phi[i]) * mix; tw.y[i] += (y - tw.y[i]) * mix; tw.om[i] = (tw.phi[i] - old[i]) / Math.max(.004, real); tw.th[i] = tw.phi[i] - (i ? tw.phi[i - 1] : 0) } a.q.forEach((r, i) => r.forEach((q, j) => { tw.b[i][j].q = q })); tw.weak = f.row; tw.worst = .7 + .3 * cl((L - f.L0) / (f.Lx - f.L0));
  while (f.cr.length && f.cr[0].i <= f.i) { const c = f.cr.shift(), k = tw.b[c.r][c.j]; if (k.on) { k.on = false; S.ev.push({ type: 'crush', b: k }) } } if (!f.in && L >= f.Lr) { f.in = true; S.ev.push({ type: 'red' }) } tally(S); if (S.gold && !f.au && L >= S.gold) { f.au = true; S.ev.push({ type: 'gold' }) } if (L >= f.Lb) { tw.broken = f.row; end(S, true) }
}
const api = { STAGES, CHARMS, FIND, newRun, newTower, step, grab, drag, drop, run, canRun, offer, price, worth, has, tally, redK, zone, degFor };
root.Game = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
