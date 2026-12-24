'use strict';
// 替身的测试：里面那套压紧了的打法要和 rules.js 一个不差；四种打法给的主意都得合规矩、不改 B、不偷看牌堆和怪的先后
const R = require('../rules.js'), Bot = require('../bot.js'), { rndB, rndRun, copy, mix } = require('./rnd.js');
let fails = 0, checks = 0; const say = {};
const same = (a, b, name) => { checks++; a = JSON.stringify(a); b = JSON.stringify(b); if (a === b) return true; fails++; say[name] = (say[name] || 0) + 1; if (say[name] <= 3) console.log(`  ✗ ${name}\n    得到 ${a.slice(0, 700)}\n    应该 ${b.slice(0, 700)}`); return false };
const part = (name, f) => { const t = Date.now(), a = fails, note = f(); console.log(`${fails > a ? '✗' : '✓'} ${name}${note ? '：' + note : ''}（${Date.now() - t} 毫秒）`) };
const view = B => ({ w: B.c.map(c => c.w), kc: B.c.map(c => c.kc), used: B.c.map(c => !!c.used), deck: B.deck, hand: B.hand, lane: B.lane.map(a => [a.us, a.pool, a.us.length ? a.max : 0, a.foe ? a.foe.hp : 0, a.q.map(e => e.id), a.lie]), more: B.more, dead: B.deadN, rnd: B.rnd });

part('压紧的那套和 rules.js 逐项比：撤、翻怪、摸牌、摆、开打、升点', () => {
  const r = R.rng(21), I = Bot._; let n = 0;
  while (n < 30000 && fails < 10) {
    const B = rndB(r, 'keep'); if (B.c.length > I.MX) continue; n++; const S = I.load(B, true); if (!same(I.view(S), view(B), '搬进来')) continue;
    const l = r.n(7); if (l < 5 && R.retreat(B, l)) I.back(S, l); R.advance(B); I.step(S); I.draw(S, R.T.DRAW); if (!same(I.view(S), view(B), '翻牌之后')) continue;
    for (let k = r.n(6); k > 0 && B.hand.length; k--) { const i = B.hand[r.n(B.hand.length)], to = r.n(5); if (!same(I.can(S, i, to), R.canPlace(B, i, to) === '', '能不能放')) break; if (R.place(B, i, to)) I.put(S, I.view(S).hand.indexOf(i), to) }
    B.hand = I.view(S).hand; if (!same(I.view(S), view(B), '摆好之后')) continue;
    R.clash(B); I.clash(S); same([...I.view(S).lane, I.lost(S)], [...view(B).lane, B.phase === 'lost'], '开打之后的五路') && same(I.view(S), view(B), '开打之后'); same(B.c.map((c, i) => c.w === 'dead' || I.grown(S, i)), B.c.map((c, i) => c.w === 'dead' || R.grown(B, i)), '升点');
  }
  return n + ' 个局面';
});

part('四种打法的主意都合规矩，不改 B，同一个种子主意一样，不偷看', () => {
  const r = R.rng(22); let n = 0;
  for (let q = 0; q < 60 && fails < 10; q++) for (let level = 1; level <= 4; level++) {
    if (level === 4 && q % 6) continue; const B = R.openBattle(rndRun(r));
    while (B.phase === 'place' || B.phase === 'keep') {
      const was = JSON.stringify(B), s = r.n(1e9); Bot.seed(s); const p = Bot.plan(B, level); same(JSON.stringify(B) === was, true, '不能动 B'); n++;
      // 把看不见的打乱：牌堆的先后、没翻开的怪谁先来。主意必须一模一样
      const X = copy(B); mix(r, X.deck); const hid = mix(r, X.lane.flatMap(a => a.q.filter(e => !e.boss))); for (const a of X.lane) a.q = a.q.map(e => e.boss ? e : hid.pop()); Bot.seed(s); same(Bot.plan(X, level), p, '看不见的换了先后，主意不该变');
      if (B.phase === 'keep') { same(p.retreat === -1 || B.lane[p.retreat].us.length > 0, true, '撤的那路要有人'); R.retreat(B, p.retreat); R.advance(B) }
      else { for (const m of p.moves) same(R.place(B, m.i, m.lane), true, '摆得下'); R.clash(B) }
    }
  }
  return n + ' 个主意';
});

part('挑俘虏、换规矩：给的下标和牌都对，不动 run', () => {
  for (let q = 0; q < 24 && fails < 10; q++) for (let level = 1; level <= 4; level++) {
    const run = R.newRun(q); run.f = q % 3; run.stage = 'loot'; const B = R.openBattle(run); run.loot = B.loot; const was = JSON.stringify(run), o = R.offer(run); Bot.seed(q); const k = Bot.loot(run, o, level); same(k >= 0 && k < 3 && Number.isInteger(k), true, '下标'); same(JSON.stringify(run) === was, true, '不能动 run');
    run.f = 1; run.stage = 'camp'; const w2 = JSON.stringify(run), ids = R.camp(run), c = Bot.camp(run, ids, level); same(JSON.stringify(run) === w2, true, '不能动 run'); if (c) { same(ids.includes(c.id), true, '换的是亮出来的'); same(R.pay(run, c.id, c.pay), true, '付得起') }
  }
});
console.log(fails ? `✗ ${checks} 处检查，${fails} 处不对` : `✓ ${checks} 处检查全过`); process.exitCode = fails ? 1 : 0;
