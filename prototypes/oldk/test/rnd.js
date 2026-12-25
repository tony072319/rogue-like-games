'use strict';
// 测试共用：空桌子、随手造的局面、随手开的一场、随手打
const R = require('../rules.js'), K = R.KING;
const clip = v => Math.max(2, Math.min(13, v)), copy = o => JSON.parse(JSON.stringify(o));
const mix = (r, a) => { for (let i = a.length - 1; i > 0; i--) { const j = r.n(i + 1), x = a[i]; a[i] = a[j]; a[j] = x } return a };

// 空桌子：字段和 openBattle 给的一样全
function blank(o = {}) {
  const B = R.openBattle(R.newRun(1, { first: true }));
  for (const l of B.lane) Object.assign(l, { us: [], pool: 0, max: 0, fresh: [], foe: null, q: [], lie: [] });
  return Object.assign(B, { f: 0, rnd: 1, phase: 'place', gold: [], c: [], hand: [], deck: [], more: 0, plays: 99, drum: 0, deadN: 0, foeN: 0, loot: [], stat: {}, back: -1 }, o);
}
const card = (B, w, r, s, t = 0, o = {}) => B.c.push({ id: B.c.length, r, s, t, up: 0, kills: 0, caught: false, ...(r >= K ? { ab: [] } : {}), w, kc: 0, used: false, ...o }) - 1; // 返回下标
const foe = (id, r, k = 0, hp = r, boss = r === 0) => ({ hp, max: hp, r, k, boss, id, s: 0, t: 0 });

// 造一个局面：各种本事、躺着的老K、剩余力气、空牌堆、满手牌、先出手和炸两边的怪、几通鼓都会碰到。phase 给 'keep' 就是还没定撤谁
// o.traits=0 小兵都没本事；o.f 定死第几场
function rndB(r, phase = 'place', o = {}) {
  const coin = p => r.u() * 100 < p, f = o.f === undefined ? r.n(4) : o.f, G = R.T.K[f], dense = [4, 12, 30][r.n(3)], ids = R.ABILITY.map(a => a.id);
  const B = blank({ f, gold: ids.filter(() => coin(dense / 2)), drum: coin(50) ? 0 : r.n(4), plays: phase === 'keep' ? 3 + r.n(3) : 99 });
  const s0 = r.n(4), suits = coin(45) ? 1 + r.n(2) : 4, traits = o.traits === 0 ? 0 : coin(50) ? 15 : 60, noKing = coin(8); // 花色少一点，同花才常有
  const some = () => mix(r, ids.filter(k => !B.gold.includes(k))).slice(0, r.n(4));
  const add = (rk, w) => {
    const t = rk < K && coin(traits) ? 1 + r.n(6) : 0;
    return card(B, w, rk, (s0 + r.n(suits)) % 4, t, { kc: coin(w === 'lane' ? 60 : 20) ? r.n(4) : 0, used: t === 6 && coin(30), ...(rk >= K ? { ab: some() } : {}) });
  };
  const king = () => K + (coin(40) ? r.n(8) : 0), rank = () => !noKing && coin(14) ? king() : 2 + r.n(11);
  let id = 0; const mk = v => { const e = foe(++id, v, coin(65) ? 0 : 1 + r.n(2), Math.max(1, Math.round(v * G * [1, .7, 1.35][r.n(3)]))); return coin(5) ? foe(id, 0, 2, Math.round(30 * G)) : e };

  const run = coin(45), base = 2 + r.n(11), dir = coin(50) ? 1 : -1, at = noKing ? -1 : r.n(5); // 将近一半的局面照着顺子摆；多半有一路站着老K
  for (let l = 0; l < 5; l++) {
    const a = B.lane[l], big = l === at && coin(80) || !noKing && coin(12);
    if (big || coin(66)) {
      const top = big ? king() : run ? Math.max(2, Math.min(12, base + dir * l)) : 2 + r.n(11);
      for (let n = !big && coin(35) ? 2 + r.n(3) : 1; n-- > 0;) { a.us.push(add(top, 'lane')); a.max += top + (coin(30) ? r.n(5) : 0) }
      a.pool = coin(55) ? a.max : 1 + r.n(a.max);
    }
    if (coin(22)) for (let n = coin(80) ? 1 : 2 + r.n(3); n-- > 0;) { const i = add(king(), 'lie'); a.lie.push(i); B.c[i].by = 2 + i % 12 } // by 是被几点的怪砍倒的
  }
  for (let n = coin(20) ? 10 : r.n(11); n-- > 0;) B.hand.push(add(rank(), 'hand'));
  for (let n = r.n(4); n-- > 0;) add(rank(), 'rest');
  for (let n = r.n(7); n-- > 0;) { add(rank(), 'dead'); B.deadN++ }
  for (let n = coin(30) ? 0 : coin(35) ? 1 + r.n(3) : r.n(26); n-- > 0;) B.deck.push(add(rank(), 'deck'));

  const last = coin(25); // 四分之一的局面后面没怪了
  for (let l = 0; l < 5; l++) {
    const a = B.lane[l];
    if (coin(80)) { a.foe = mk(2 + r.n(12)); if (coin(40)) a.foe.hp = 1 + r.n(a.foe.hp) }
    if (!last) for (let n = r.n(4); n-- > 0;) a.q.push(mk(2 + r.n(12)));
  }
  B.foeN = id; B.rnd = 1 + r.n(6); B.more = coin(20) ? 1 + r.n(3) : 0; B.phase = phase;
  return B;
}
// 真的开一场，牌、本事、第几场、哪张桌子都随手来
function rndRun(r) {
  const run = R.newRun(r.n(1e9), { first: true }), dense = r.u() * .3; run.first = false;
  run.f = r.n(4); run.table = { kind: run.f && run.f < 3 ? r.n(3) : 0, prize: ['men', 'king', 'gold'][r.n(3)], gold: [] }; run.gold = R.ABILITY.map(a => a.id).filter(() => r.u() < dense / 2); run.cards = [];
  for (let i = 0, n = 1 + r.n(36); i < n; i++) { const k = !i || r.u() < .15; run.cards.push({ id: i, r: k ? K + r.n(6) : 2 + r.n(11), s: r.n(4), t: !k && r.u() < .4 ? 1 + r.n(6) : 0, up: 0, kills: 0, caught: false, ...(k ? { ab: R.ABILITY.map(a => a.id).filter(q => !run.gold.includes(q) && r.u() < dense).slice(0, 3) } : {}) }) }
  run.lead = 0; return run;
}
// 随手摆：能放就放，放几张也随缘
function rndPlace(B, r, want = r.n(B.hand.length + 1)) {
  for (let t = 0; want > 0 && B.hand.length && t < 40; t++) { const i = B.hand[r.n(B.hand.length)], l = r.n(5); if (R.place(B, i, l)) want-- }
}
function rndKeep(B, r) { if (r.n(2)) R.retreat(B, r.n(5)) }

module.exports = { blank, card, foe, rndB, rndRun, rndPlace, rndKeep, copy, mix, clip };
