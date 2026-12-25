'use strict';
// 程序替身的测试：node bot.test.js。主意要合规矩、不偷看、不改动局面，几种打法真的一个比一个强
const R = require('../rules.js'), Bot = require('../bot.js'), { ok, same, part, bad, done } = require('./check.js'), { rndB, copy, mix } = require('./rnd.js');
Object.assign(Bot.P, { SAMP: 40, CAND: 4, ROLL: 2, LM: 6, BACK: 2, PLAY: 2 }); // 只查对不对，想粗一点

function scramble(B, r) { // 看不见的换个先后：牌堆、第三排往后的怪
  const X = copy(B), at = X.lane.flatMap((a, l) => a.q.map((_, i) => [l, i]).slice(1)), list = mix(r, at.map(([l, i]) => X.lane[l].q[i])); mix(r, X.deck); at.forEach(([l, i], k) => { X.lane[l].q[i] = list[k] }); return X;
}
part('打仗的主意：合规矩，不动局面，看不见的换了先后主意不变', () => {
  const r = R.rng(31); let n = 0;
  for (let q = 0; q < 1200 && bad() < 20; q++) for (const level of q % 12 ? [1, 2, 3] : [4]) {
    const B = rndB(r, r.n(3) ? 'place' : 'keep'), was = JSON.stringify(B), s = r.n(1e9); if (B.phase === 'place' && r.n(2)) B.plays = 3 + r.n(3); const now = JSON.stringify(B);
    Bot.seed(s); const p = Bot.plan(B, level); ok(JSON.stringify(B) === now, '不能动 B'); if (level > 1) { Bot.seed(s); same(Bot.plan(scramble(B, r), level), p, '不偷看') }
    if (B.phase === 'keep') ok(p.retreat === -1 || B.lane[p.retreat].us.length > 0, '撤的路上有人', p.retreat); else { ok(p.moves.length <= B.plays && typeof p.go === 'boolean', '不多派'); for (const m of p.moves) ok(R.place(B, m.i, m.lane), '放得下', m); n++ } ok(was, '');
  }
  return n + ' 回合';
});
part('场和场之间的主意：每一步都走得下去，几种挑法都能把一局走完', () => {
  const seen = {}; for (let q = 0; q < 60 && bad() < 20; q++) for (const pick of q < 3 ? [1, 3, 4] : [1, 3]) {
    const run = R.newRun(q, { first: q % 3 === 0 }); Bot.seed(q); let g = 0;
    for (; run.stage !== 'end' && g < 300; g++) { seen[run.stage] = (seen[run.stage] || 0) + 1; if (run.stage === 'fight') { const B = R.openBattle(run); B.lane.forEach(a => { a.foe = null; a.q = [] }); R.clash(B, false); R.finish(run, B); continue } const was = JSON.stringify(run), m = Bot.move(run, pick); ok(JSON.stringify(run) === was, '拿主意不能动 run'); Bot.act(run, m); ok(JSON.stringify(run) !== was, '走了就要有动静', [run.stage, m]) }
    ok(run.stage === 'end', '走得到头', run.stage);
  }
  return Object.entries(seen).map(([k, v]) => k + ' ' + v).join('，');
});
part('只顾杀比瞎摆强得多：各打 60 场第二场', () => {
  const win = level => { let w = 0; for (let q = 0; q < 60; q++) { const run = R.newRun(q, { first: true }); run.first = false; run.f = 1; Bot.seed(q); w += Bot.fight(R.openBattle(run), level).phase === 'won' } return w }, a = win(1), b = win(2); ok(b > a + 25, '强不了多少', { a, b }); return `瞎摆赢 ${a}，只顾杀赢 ${b}`;
});
done();
