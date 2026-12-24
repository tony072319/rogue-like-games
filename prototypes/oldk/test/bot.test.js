'use strict';
// 替身的测试：里面那套压紧了的打法要和 rules.js 一个不差；四种打法给的主意都得合规矩、不改 B、不偷看牌堆和怪的先后
const R = require('../rules.js'), Bot = require('../bot.js');
const { ok, same, part, bad, done } = require('./check.js'), { rndB, rndRun, copy, mix } = require('./rnd.js');

// B 摊开成和 Bot._.view 一样的样子
const view = B => ({
  w: B.c.map(c => c.w), kc: B.c.map(c => c.kc), used: B.c.map(c => !!c.used), deck: B.deck, hand: B.hand,
  lane: B.lane.map(a => [a.us, a.pool, a.us.length ? a.max : 0, a.foe ? a.foe.hp : 0, a.q.map(e => e.id), a.lie]), more: B.more, dead: B.deadN, rnd: B.rnd,
});
part('压紧的那套和 rules.js 逐项比：撤、翻怪、摸牌、摆、开打、升点', () => {
  const r = R.rng(21), I = Bot._; let n = 0;
  while (n < 30000 && bad() < 10) {
    const B = rndB(r, 'keep'); if (B.c.length > I.MX) continue;
    const S = I.load(B, true), l = r.n(7); n++;
    if (!same(I.view(S), view(B), '搬进来')) continue;
    if (l < 5 && R.retreat(B, l)) I.back(S, l);
    R.advance(B); I.step(S); I.draw(S, R.T.DRAW);
    if (!same(I.view(S), view(B), '翻牌之后')) continue;
    for (let k = r.n(6); k > 0 && B.hand.length; k--) {
      const i = B.hand[r.n(B.hand.length)], to = r.n(5);
      same(I.can(S, i, to), R.canPlace(B, i, to) === '', '能不能放');
      if (R.place(B, i, to)) I.put(S, I.view(S).hand.indexOf(i), to);
    }
    B.hand = I.view(S).hand; // 手牌的顺序两边不一样，照压紧的那边接着打
    if (!same(I.view(S), view(B), '摆好之后')) continue;
    R.clash(B); I.clash(S);
    same(I.view(S), view(B), '开打之后'); same(I.lost(S), B.phase === 'lost', '输没输');
    same(B.c.map((c, i) => c.w === 'dead' || I.grown(S, i)), B.c.map((c, i) => c.w === 'dead' || R.grown(B, i)), '升点');
  }
  return n + ' 个局面';
});

// 把看不见的打乱：牌堆的先后、没翻开的怪谁先来（梅花A 人人都知道在哪，不动）
function scramble(B, r) {
  const X = copy(B), hidden = mix(r, X.lane.flatMap(a => a.q.filter(e => !e.boss)));
  mix(r, X.deck); for (const a of X.lane) a.q = a.q.map(e => e.boss ? e : hidden.pop());
  return X;
}
part('四种打法的主意都合规矩，不改 B，同一个种子主意一样，不偷看', () => {
  const r = R.rng(22); let n = 0;
  for (let q = 0; q < 60 && bad() < 10; q++) for (let level = 1; level <= 4; level++) {
    if (level === 4 && q % 6) continue; // 会往后想的慢，少打几局
    const B = R.openBattle(rndRun(r));
    while ((B.phase === 'place' || B.phase === 'keep') && ok(B.rnd < 200, '打了两百回合还没完')) {
      const was = JSON.stringify(B), s = r.n(1e9); n++;
      Bot.seed(s); const p = Bot.plan(B, level); ok(JSON.stringify(B) === was, '不能动 B');
      Bot.seed(s); same(Bot.plan(scramble(B, r), level), p, '看不见的换了先后，主意不该变');
      if (B.phase === 'keep') {
        ok(p.retreat === -1 || B.lane[p.retreat].us.length > 0, '撤的那路要有人', p);
        R.retreat(B, p.retreat); R.advance(B);
      } else {
        for (const m of p.moves) ok(R.place(B, m.i, m.lane), '摆得下', m);
        R.clash(B);
      }
    }
  }
  return n + ' 个主意';
});

part('挑俘虏、换规矩：给的下标和牌都对，不动 run', () => {
  for (let q = 0; q < 24 && bad() < 10; q++) for (let level = 1; level <= 4; level++) {
    const run = R.newRun(q); run.f = q % 3; run.loot = R.openBattle(run).loot; run.stage = 'loot';
    const was = JSON.stringify(run), three = R.offer(run); Bot.seed(q);
    ok([0, 1, 2].includes(Bot.loot(run, three, level)), '下标'); ok(JSON.stringify(run) === was, '不能动 run');
    run.f = 1; run.stage = 'camp'; const was2 = JSON.stringify(run), ids = R.camp(run), c = Bot.camp(run, ids, level);
    ok(JSON.stringify(run) === was2, '不能动 run');
    if (c) { ok(ids.includes(c.id), '换的是亮出来的'); ok(R.pay(run, c.id, c.pay), '付得起') }
  }
});

part('第一次玩的第一场：只顾杀也得过 95% 以上；第一回合照教的摆，死不了几张', () => {
  const S = '♠♥♣♦', N = 200, one = taught => {
    let won = 0, dead = 0;
    for (let q = 0; q < N; q++) {
      const B = R.openBattle(R.newRun(q, { first: true })); Bot.seed(q);
      if (taught) { ['♠4', '♦5', '♥6', '♣K'].forEach((n, l) => R.place(B, B.hand.find(i => S[B.c[i].s] + (B.c[i].r === 13 ? 'K' : B.c[i].r) === n), l)); R.clash(B) }
      won += Bot.fight(B, 2).phase === 'won'; dead += B.deadN;
    }
    return { won: won / N, dead: dead / N };
  };
  const free = one(false), taught = one(true);
  ok(free.won >= .95 && taught.won >= .95, '过关', { free, taught }); ok(taught.dead < 4 && taught.dead < free.dead, '照教的摆要少死', { free, taught });
  return `自己摆过 ${100 * free.won}%、死 ${free.dead.toFixed(1)} 张，第一回合照教的摆过 ${100 * taught.won}%、死 ${taught.dead.toFixed(1)} 张`;
});
done();
