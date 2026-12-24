'use strict';
// 和原版空跑程序逐项比对：同一个局面，撤人、翻怪、摸牌、摆牌、开打、升点，每一步之后的状态都要一个不差。
// 用法：node parity.js [局面数=20000] [种子=1]。要有 g++；编译出来的东西放临时目录，跑完就删。
const { execFileSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const R = require('../rules.js');
const N = +process.argv[2] || 20000, SEED = +process.argv[3] || 1, CHUNK = 5000, W = ['deck', 'hand', 'lane', 'rest', 'dead', 'lie'];

// 这一版故意改得和原版不一样的规矩：带着它们的局面里，只有写明的那几处可以不同
const CHANGED = {};

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'oldk-parity-')), bin = path.join(dir, 'parity');
process.on('exit', () => fs.rmSync(dir, { recursive: true, force: true }));
execFileSync('g++', ['-std=c++20', '-O2', '-w', '-o', bin, path.join(__dirname, 'parity.cpp')]);
const lines = (...a) => execFileSync(bin, a.map(String), { maxBuffer: 1 << 28 }).toString().trim().split('\n').map(JSON.parse);

// 原版的状态 → B
const foeOf = ([hp, r, k], id) => hp > 0 ? { hp, max: hp, r, k, boss: r === 0, id, s: 0, t: 0 } : null;
function build(d) {
  const B = R.openBattle(R.newRun(1)), z = d.s0, bits = d.rules;
  B.rules = R.RULE.map(q => q.id).filter(k => bits >> k & 1);
  B.c = d.r.map((r, i) => ({ id: i, r, s: d.s[i], t: d.t[i], up: 0, kills: 0, caught: false, w: W[z.w[i]], kc: z.kc[i], used: !!z.tf[i] }));
  B.deck = z.deck.slice(); B.hand = z.hand.slice(); B.phase = 'keep'; B.back = -1;
  B.lane = z.us.map((us, l) => ({ us: us.slice(), pool: z.pool[l], max: z.max[l], fresh: [], foe: foeOf(z.foe[l], l), q: z.q[l].map((e, i) => foeOf(e, 100 + l * 10 + i)), lie: z.lie[l].slice() }));
  [B.more, B.deadN, B.rnd] = z.n; B.stat = {}; return B;
}
// 两边都摊平成一样的样子再比。路上没人时原版的上限是上一拨人留下的旧数，不算
const view = B => ({ w: B.c.map(c => c.w), kc: B.c.map(c => c.kc), tf: B.c.map(c => !!c.used), deck: B.deck, hand: B.hand, us: B.lane.map(l => l.us), lie: B.lane.map(l => l.lie), pool: B.lane.map(l => l.pool), max: B.lane.map(l => l.us.length ? l.max : 0), foe: B.lane.map(l => l.foe ? [l.foe.hp, l.foe.r, l.foe.k] : 0), q: B.lane.map(l => l.q.map(e => [e.hp, e.r, e.k])), more: B.more, dead: B.deadN, rnd: B.rnd });
const viewC = z => ({ w: z.w.map(k => W[k]), kc: z.kc, tf: z.tf.map(Boolean), deck: z.deck, hand: z.hand, us: z.us, lie: z.lie, pool: z.pool, max: z.max.map((m, l) => z.us[l].length ? m : 0), foe: z.foe.map(e => e[0] > 0 ? e : 0), q: z.q, more: z.n[0], dead: z.n[1], rnd: z.n[2] });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), sorted = h => h.slice().sort((a, b) => a - b);

let bad = 0, cases = 0; const seen = {}, hit = (k, v = 1) => { if (v) seen[k] = (seen[k] || 0) + 1 };
const miss = (d, at, what, js, cc) => { if (bad++ < 8) console.log(`✗ 第 ${cases} 个局面，${at}：${what}\n   这边 ${JSON.stringify(js)}\n   原版 ${JSON.stringify(cc)}\n   ${JSON.stringify(d).slice(0, 1500)}`) };
const diff = (d, at, B, z) => { const a = view(B), b = viewC(z); for (const k in b) if (!same(a[k], b[k])) { miss(d, at, k, a[k], b[k]); return true } return false };

function one(d) {
  cases++; const B = build(d), on = k => d.rules >> k & 1;
  if (diff(d, '起手', B, d.s0)) return;
  if (d.back >= 0) R.retreat(B, d.back);
  const e1 = R.advance(B); if (diff(d, '撤人翻怪摸牌', B, d.s1)) return;
  const can = d.s1.hand.flatMap(i => [0, 1, 2, 3, 4].map(l => R.canPlace(B, i, l) === '' ? 1 : 0)); if (!same(can, d.can)) return miss(d, '能不能放', 'can', can, d.can);
  for (const [i, l] of d.put) R.place(B, i, l);
  // 原版拿走一张手牌时用末尾那张补空位，这边保持顺序；张数对得上就照原版的顺序接着打（同样大的牌谁先被咬和顺序有关）
  if (!same(sorted(B.hand), sorted(d.s2.hand))) return miss(d, '摆牌', 'hand', B.hand, d.s2.hand); B.hand = d.s2.hand.slice();
  if (diff(d, '摆牌', B, d.s2)) return;
  const before = JSON.parse(JSON.stringify(B)), ev = R.clash(B); if (diff(d, '开打', B, d.s3)) return;
  const [, , , bites, down, save, carry, lost, foes] = d.s3.n, st = B.stat, got = [st.bite || 0, st.down || 0, st.save || 0, st.carry || 0, B.phase], want = [bites, down, save, carry, lost ? 'lost' : foes ? 'keep' : 'won'];
  if (!same(got, want)) return miss(d, '开打', '咬死/倒下/拖回/抬回/胜负', got, want);
  const g = B.c.map((c, i) => c.w === 'dead' ? 0 : R.grown(B, i)); if (!same(g, d.grown)) return miss(d, '升点', 'grown', g, d.grown);
  cover(d, before, e1, ev);
}
// 数一数各种情况都碰到了没有：没碰到就等于没比
function cover(d, B, e1, ev) {
  R.RULE.forEach(q => hit('规矩 ' + q.name, d.rules >> q.id & 1)); hit('空牌堆', !B.deck.length); hit('手牌满十张', d.s1.hand.length === 10); hit('摸不下', e1.some(e => e.t === 'full')); hit('撤人', d.back >= 0);
  hit('摸牌多一张', d.s0.n[0]); hit('有人带伤', B.lane.some(l => l.us.length && l.pool < l.max)); hit('叠着的', B.lane.some(l => l.us.length > 1)); hit('有老K 躺着', B.lane.some(l => l.lie.length)); hit('一条路躺两个以上', B.lane.some(l => l.lie.length > 1));
  hit('没人上场', B.lane.every(l => !l.us.length)); hit('哀兵或人海加了点', d.put.length && ((d.rules >> 3 & 1 && d.s1.n[1]) || (d.rules >> 9 & 1 && d.s1.deck.length > 9)));
  for (const e of ev) {
    if (e.t === 'run') hit(e.side === 'us' ? '我方顺子' : '对面顺子'); else if (e.t === 'flush') hit('同花 ' + '♠♥♣♦'[e.s]);
    else if (e.t === 'duel') { const us = e.cards.map(i => B.c[i]), foe = B.lane[e.lane].foe; for (const c of us) hit('本事 ' + (R.TRAIT[c.t].name || '无')); hit('怪 k=' + foe.k); hit('打他的梅花A', !foe.r); hit('先手 ' + e.first); hit('爆竹或敢死', e.boom); hit('炸死的', e.boom && e.foeDie && e.dealt < e.foe.from); hit('同归于尽', e.usDie && e.foeDie); hit('独苗多砍', e.plus.solo); hit('双刀多砍', e.plus.two); hit('少挨到只挨 1', e.taken === 1 && e.cut); hit('没砍死对面被还手', e.first === 'us' && e.taken); hit('老K 单独先出手', d.rules >> 6 & 1 && us.length === 1 && us[0].r === 13) }
    else if (e.t === 'splash') { hit('横扫'); hit('扫死', e.die); hit('没挡的也横扫', !B.lane[e.lane].us.length) } else if (e.t === 'bite') { for (const x of e.cards) hit('咬 ' + x.from); hit('没东西可咬', e.cards.length < e.n) }
    else hit({ heal: '红桃回血', tough: '命硬', subst: '替身', die: '死', down: '老K 倒下', save: '老K 拖回来', gone: '老K 没了', carry: '老K 抬回来', more: '方块多摸', won: '赢', lost: '输' }[e.t]);
  }
}

console.log(`对照 ${N} 个局面……`);
for (let q = 0; q * CHUNK < N; q++) lines('局面', Math.min(CHUNK, N - q * CHUNK), SEED + q).forEach(one);
console.log(`${bad ? '✗' : '✓'} ${cases} 个局面，对不上的 ${bad} 个`);
console.log('碰到的情况（有它的局面或次数）：\n  ' + Object.entries(seen).map(([k, v]) => k + ' ' + v).join('，'));
const WANT = [...R.RULE.map(q => '规矩 ' + q.name), ...R.TRAIT.slice(1).map(q => '本事 ' + q.name), '空牌堆', '手牌满十张', '摸不下', '撤人', '摸牌多一张', '有人带伤', '叠着的', '有老K 躺着', '一条路躺两个以上', '没人上场', '哀兵或人海加了点', '我方顺子', '对面顺子', '同花 ♠', '同花 ♥', '同花 ♣', '同花 ♦', '怪 k=0', '怪 k=1', '怪 k=2', '怪 k=3', '打他的梅花A', '先手 us', '先手 foe', '先手 both', '爆竹或敢死', '炸死的', '同归于尽', '独苗多砍', '双刀多砍', '少挨到只挨 1', '没砍死对面被还手', '老K 单独先出手', '横扫', '扫死', '没挡的也横扫', '咬 deck', '咬 hand', '咬 rest', '没东西可咬', '红桃回血', '命硬', '替身', '死', '老K 倒下', '老K 拖回来', '老K 没了', '老K 抬回来', '方块多摸', '赢', '输'];
const thin = WANT.filter(k => (seen[k] || 0) < N / 1000); if (thin.length) { bad++; console.log('✗ 碰到得太少，等于没比：' + thin.map(k => `${k} ${seen[k] || 0}`).join('，')) }

// 怪和俘虏是随机数造的，两边随机数不一样，比分布：每一格差出 4.5 个标准差就算不对
const M = 20000, WANTN = [12, 13, 14, 15]; let worst = 0;
for (const h of lines('怪', M, SEED)) {
  const r = Array(14).fill(0), k = [0, 0, 0, 0], t = [0, 1, 2].map(() => Array(7).fill(0)), s = [0, 0, 0, 0]; let cnt = 0;
  for (let q = 0; q < M; q++) {
    const run = R.newRun(SEED * 1000003 + q); run.f = h.f; const B = R.openBattle(run), all = B.lane.flatMap(l => [l.foe, ...l.q]); cnt += all.length;
    for (const e of all) if (!e.boss) { r[e.r]++; k[e.k]++ }
    for (const c of B.loot) { t[c.r <= 5 ? 0 : c.r <= 8 ? 1 : 2][c.t]++; s[c.s]++ }
  }
  if (cnt !== WANTN[h.f] * M || h.cnt !== cnt) { bad++; console.log(`✗ 第 ${h.f + 1} 场怪的张数：这边 ${cnt / M}，原版 ${h.cnt / M}`) }
  for (const [nm, a, b] of [['点数', r, h.r], ['种类', k, h.k], ['小牌本事', t[0], h.t[0]], ['中牌本事', t[1], h.t[1]], ['大牌本事', t[2], h.t[2]], ['花色', s, h.s]]) {
    const na = a.reduce((x, y) => x + y, 0), nb = b.reduce((x, y) => x + y, 0);
    a.forEach((v, i) => { const p = (v + b[i]) / (na + nb), sd = Math.sqrt(p * (1 - p) * (1 / na + 1 / nb)), z = sd ? Math.abs(v / na - b[i] / nb) / sd : 0; worst = Math.max(worst, z); if (z > 4.5) { bad++; console.log(`✗ 第 ${h.f + 1} 场 ${nm}[${i}]：这边 ${(v / na * 100).toFixed(2)}%，原版 ${(b[i] / nb * 100).toFixed(2)}%`) } });
  }
}
console.log(`怪和俘虏的分布：每场各 ${M} 次，差得最远的一格 ${worst.toFixed(1)} 个标准差（4.5 以内算对）`);
console.log(bad ? `✗ 有 ${bad} 处不对` : '✓ 全对上了'); process.exitCode = bad ? 1 : 0;
