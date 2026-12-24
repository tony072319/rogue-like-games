'use strict';
// 测试共用：空桌子、随手造的局面、随手开的一场、随手打
const R = require('../rules.js');
const clip = v => Math.max(2, Math.min(13, v)), copy = o => JSON.parse(JSON.stringify(o));
const mix = (r, a) => { for (let i = a.length - 1; i > 0; i--) { const j = r.n(i + 1), x = a[i]; a[i] = a[j]; a[j] = x } return a };

// 空桌子：字段和 openBattle 给的一样全
function blank(rules = []) {
  const B = R.openBattle(R.newRun(1));
  for (const l of B.lane) Object.assign(l, { us: [], pool: 0, max: 0, fresh: [], foe: null, q: [], lie: [] });
  return Object.assign(B, { f: 0, rnd: 1, phase: 'place', rules, c: [], hand: [], deck: [], more: 0, deadN: 0, foeN: 0, loot: [], stat: {}, back: -1 });
}
const card = (B, w, r, s, t = 0, o = {}) => B.c.push({ id: B.c.length, r, s, t, up: 0, kills: 0, caught: false, w, kc: 0, used: false, ...o }) - 1; // 返回下标
const foe = (id, r, k = 0, hp = r) => ({ hp, max: hp, r, k, boss: r === 0, id, s: 0, t: 0 });

// 造一个局面：各种规矩、本事、躺着的老K、剩余力气、空牌堆、满手牌、先出手和打两边的怪都会碰到。phase 给 'keep' 就是还没定谁留下
function rndB(r, phase = 'place') {
  const coin = p => r.u() * 100 < p, dense = [6, 25, 60][r.n(3)];
  const B = blank(R.RULE.map(q => q.id).filter(() => coin(dense)));
  const s0 = r.n(4), suits = coin(45) ? 1 + r.n(2) : 4, traits = coin(50) ? 15 : 60, noKing = coin(12), bai = B.rules.includes(1); // 花色少一点，同花才常有
  const rank = () => !noKing && coin(14) ? 13 : 2 + r.n(11);
  const add = (rk, w) => {
    const t = coin(traits) ? 1 + r.n(6) : 0;
    return card(B, w, rk, (s0 + r.n(suits)) % 4, t, { kc: coin(w === 'lane' ? 60 : 20) ? r.n(4) : 0, used: t === 6 && coin(30) });
  };
  let id = 0; const mk = rk => { const e = foe(++id, rk, coin(65) ? 0 : 1 + r.n(2)); return coin(5) ? foe(id, 0, 2, 26) : e };

  const run = coin(45), base = 2 + r.n(12), dir = coin(50) ? 1 : -1, gap = coin(30) ? 2 : 1; // 将近一半的局面照着顺子摆
  for (let l = 0; l < 5; l++) {
    const a = B.lane[l];
    if (coin(72)) {
      const top = run ? clip(base + dir * gap * l) : rank();
      for (let n = coin(30) ? 2 + r.n(3) : 1; n-- > 0;) {
        const rk = a.us.length && bai ? clip(top + r.n(3) - 1) : top;
        a.us.push(add(rk, 'lane')); a.max += rk + (coin(30) ? r.n(5) : 0);
      }
      a.pool = coin(50) ? a.max : 1 + r.n(a.max);
    }
    if (coin(22)) for (let n = coin(80) ? 1 : 2 + r.n(3); n-- > 0;) { const i = add(13, 'lie'); a.lie.push(i); B.c[i].by = 2 + i % 12 } // by 是被几点的怪砍倒的
  }
  for (let n = coin(20) ? 10 : r.n(11); n-- > 0;) B.hand.push(add(rank(), 'hand'));
  for (let n = r.n(4); n-- > 0;) add(rank(), 'rest');
  for (let n = r.n(7); n-- > 0;) { add(rank(), 'dead'); B.deadN++ }
  for (let n = coin(30) ? 0 : coin(35) ? 1 + r.n(3) : r.n(26); n-- > 0;) B.deck.push(add(rank(), 'deck'));

  const frun = coin(40), fb = 2 + r.n(12), fd = coin(50) ? 1 : -1, last = coin(25); // 怪也常凑成顺子；四分之一的局面后面没怪了
  for (let l = 0; l < 5; l++) {
    const a = B.lane[l];
    if (coin(75)) { a.foe = mk(frun ? clip(fb + fd * l) : 2 + r.n(12)); if (coin(40)) a.foe.hp = 1 + r.n(a.foe.hp) }
    if (!last) for (let n = r.n(4); n-- > 0;) a.q.push(mk(2 + r.n(12)));
  }
  B.foeN = id; B.rnd = 1 + r.n(6); B.more = coin(20) ? 1 : 0; B.phase = phase;
  return B;
}
// 真的开一场，牌、规矩、第几场都随手来
function rndRun(r) {
  const run = R.newRun(r.n(1e9)), dense = r.u() * .6;
  run.f = r.n(4); run.rules = R.RULE.map(q => q.id).filter(() => r.u() < dense); run.cards = [];
  for (let i = 0, n = 1 + r.n(36); i < n; i++) run.cards.push({ id: i, r: i && r.u() > .15 ? 2 + r.n(11) : 13, s: r.n(4), t: r.u() < .4 ? 1 + r.n(6) : 0, up: 0, kills: 0, caught: false });
  return run;
}
// 随手摆：能放就放，放几张也随缘
function rndPlace(B, r, want = r.n(B.hand.length + 1)) {
  for (let t = 0; want > 0 && B.hand.length && t < 40; t++) { const i = B.hand[r.n(B.hand.length)], l = r.n(5); if (R.place(B, i, l)) want-- }
}
function rndKeep(B, r) { if (r.n(2)) R.retreat(B, r.n(5)) }

module.exports = { blank, card, foe, rndB, rndRun, rndPlace, rndKeep, copy, mix, clip };
