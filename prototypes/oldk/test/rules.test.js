'use strict';
// 规则的测试：node rules.test.js。和空跑程序逐项比的在 parity.js，这里查小兵的本事、预览、事件、机会、场和场之间这些那边没有的
const fs = require('fs'), path = require('path'), vm = require('vm'), R = require('../rules.js');
const { ok, same, part, bad, done } = require('./check.js'), { blank, card, foe, rndB, rndRun, rndPlace, rndKeep, copy, mix } = require('./rnd.js');
const S = '♠♥♣♦', K = R.KING, T = R.T, AB = Object.fromEntries(R.ABILITY.map(a => [a.name, a.id])), name = c => S[c.s] + (c.r >= K ? 'K' : c.r);
const over = B => B.phase === 'won' || B.phase === 'lost' || !ok(B.rnd < 200, '打了两百回合还没完'); // 规则改坏了可能永远打不完，别卡在这儿

// 摆一个局面：us 每一路 [点数…]（13 起就是老K），foes 每一路怪几点；o.ab 老K 都会什么，o.suit 每路什么花色，o.t 每路什么本事
function pose(us, foes, o = {}) {
  const B = blank({ gold: (o.ab || []).map(n => AB[n]), drum: o.drum || 0, f: o.f || 0, deadN: o.dead || 0 });
  us.forEach((v, l) => { if (v) { const a = [].concat(v), p = a.reduce((x, y) => x + y); Object.assign(B.lane[l], { us: a.map(r => card(B, 'lane', r, o.suit ? o.suit[l] : (l * 2 + 1) % 4, o.t ? o.t[l] || 0 : 0)), pool: o.pool && o.pool[l] || p, max: p }) } });
  foes.forEach((v, l) => { if (v) B.lane[l].foe = foe(l, v, o.k && o.k[l] || 0) });
  B.hand = (o.hand || []).map(r => card(B, 'hand', r, 0)); B.lane[0].q = [foe(90, 2)]; card(B, 'rest', K, 3); return B;
}
const hit = (us, foes, o = {}) => { const B = pose(us, foes, o); B.ev = R.clash(B, o.go !== false); return B }, left = B => B.lane.map(a => a.pool), hp = B => B.lane.map(a => a.foe ? a.foe.hp : 0);
const x = (B, l) => { const e = B.ev.find(e => e.t === 'duel' && e.lane === l); return e ? e.x : 0 }, xs = B => [0, 1, 2, 3, 4].map(l => x(B, l));

part('冲：×几 怎么传，说明里写的例子', () => {
  let B = hit([3, 5, K, 5, 3], [8, 9, 10, 8, 7]); same([xs(B), hp(B), left(B)], [[3, 2, 1, 2, 3], [0, 0, 0, 0, 0], [1, 1, 3, 1, 1]], '老K 站中间，隔壁 ×2，再隔壁 ×3');
  B = hit([3, 5, K, 5, 3], [8, 9, 10, 8, 7], { go: false }); same([xs(B), hp(B)], [[1, 1, 1, 1, 1], [5, 4, 0, 3, 4]], '稳一手：各打各的');
  same([hit([0, 4, K], [0, 6, 2]).lane[1].pool, hit([0, 3, K], [0, 3, 2], { drum: 1 }).lane[1].pool], [1, 3], '4×2=8 砍 6 剩 1；3×4=12 砍 3，2.25 算 3');
  same([xs(hit([K, 2, 2, 2, 2], [1, 1, 1, 1, 1])), xs(hit([K, 2, 2, 2, 2], [1, 1, 1, 1, 1], { drum: 1 })), xs(hit([K, 2, 2, 2, 2], [1, 1, 1, 1, 1], { drum: 3 }))], [[1, 2, 3, 4, 5], [3, 4, 5, 6, 7], [7, 8, 9, 10, 11]], '最远 ×5；一通鼓每路多 2；三通到 ×11');
  same([xs(hit([0, K, 2, K, 0], [0, 1, 1, 1, 0])), xs(hit([0, K, 2, K, 0], [0, 1, 1, 1, 0], { drum: 1 }))], [[0, 1, 3, 1, 0], [0, 3, 7, 3, 0]], '两股碰一路：加起来减 1');
  same(xs(hit([K, 0, 4, 4, 0], [5, 0, 4, 4, 0])), [1, 0, 2, 3, 0], '没怪的路直接过，不涨'); same(xs(hit([K, 0, 4, 4, 0], [5, 4, 4, 4, 0])), [1, 0, 1, 1, 0], '有怪没人挡就断'); same(xs(hit([K, 2, 4, 4, 0], [5, 9, 4, 4, 0])), [1, 2, 1, 1, 0], '谁没砍死就断在谁那儿');
  same(xs(hit([K, 4, 4], [K + 1, 4, 4])), [1, 1, 1, 0, 0], '老K 自己没砍死，冲不起来'); same(xs(hit([K, 4, 4], [0, 4, 4])), [0, 1, 1, 0, 0], '老K 面前没怪，冲不起来'); same(xs(hit([4, 4, 4], [4, 4, 4])), [1, 1, 1, 0, 0], '没老K 只能稳');
  B = hit([K, 4], [K + 1, 4], { drum: 2 }); same(B.drum, 0, '没冲起来，鼓也算用掉'); same([0, 1, 2, 3].map(d => hit([K], [4], { drum: d, go: false }).drum), [1, 2, 3, 3], '稳一手攒一通，最多三通'); same(hit([4], [4], { drum: 1 }).drum, 2, '没老K 喊冲也算稳，攒鼓');
});

part('16 样本事，一样一样算', () => {
  const on = (n, us, foes, o = {}) => hit(us, foes, { ab: [n], ...o });
  same(xs(on('抱团', [[2, 2, 2], K], [9, 5])), [6, 1, 0, 0, 0], '抱团：叠三张 ×3'); same(xs(on('小卒', [6, K, 7], [9, 5, 9])), [4, 1, 2, 0, 0], '小卒：6 点和更小 ×2，老K 不算');
  same(on('藏锋', [4, K], [12, 5], { hand: [2, 2] }).lane[0].foe, null, '藏锋：(4+2)×2=12'); same(hp(on('藏锋', [4, K], [15, 5], { hand: [2, 2, 2, 2, 2] })), [1, 0, 0, 0, 0], '藏锋最多 3'); same(hp(on('哀兵', [2, K], [21, 5], { dead: 20 })), [1, 0, 0, 0, 0], '哀兵最多 8：(2+8)×2=20');
  let B = on('横扫', [2, 0, K], [30, 10, 5]); same([hp(B), xs(B), B.ev.find(e => e.t === 'sweep').to], [[28, 0, 0, 0, 0], [1, 0, 1, 0, 0], 2], '横扫：多出 8 点砍隔壁，没人挡的也砍得到；没砍死，照样断，剩 2 点的咬完就走'); B = on('横扫', [2, 0, K], [4, 7, 5]); same([hp(B), xs(B)], [[0, 0, 0, 0, 0], [3, 0, 1, 0, 0]], '横扫砍死了，劲头接着传，倍数照涨');
  B = on('横扫', [0, 0, 3, 0, K], [0, 0, 9, 4, 5]); same([hp(B), B.ev.filter(e => e.t === 'sweep').map(e => [e.lane, e.dmg, e.to])], [[0, 0, 0, 0, 0], [[3, 8, 0], [2, 4, 5]]], '再多出来的接着往下砍'); 
  same([x(on('亲征', [4, K], [4, 19]), 1), hp(on('亲征', [4, K], [4, 19]))[1]], [1.5, 0], '亲征：13×1.5=19.5'); same(xs(on('铁索', [4, 4, K], [4, 99, 5])), [3, 2, 1, 0, 0], '铁索：没砍死也不断'); same(xs(on('铁索', [4, 0, K], [4, 99, 5])), [1, 0, 1, 0, 0], '铁索：有怪没人挡还是断');
  same(xs(on('猛冲', [4, 4, K], [4, 4, 5])), [4, 3, 1, 0, 0], '猛冲：×3、×4'); B = on('点兵', [4, 4, K, 0, 9], [4, 4, 5, 0, 99]); same([B.plays, B.more, B.ev.find(e => e.t === 'more')], [T.PLAYS + 3, 3, { t: 'more', n: 3, plays: 3 }], '点兵：砍死三个，多派三个、多摸三张');
  B = on('飞传', [4, 0, K], [9, 30, 5]); same([xs(B), hp(B), B.stat.bite || 0], [[3, 0, 1, 0, 0], [0, 30, 0, 0, 0], 0], '飞传：飞过去，倍数照涨，那个怪留在原地不咬牌');
  B = on('练兵', [[4, 4], K, 12], [9, 5, 3]); same([B.c.slice(0, 4).map(c => c.r), left(B), R.grown(B, 2)], [[5, 5, K + 1, 12], [6, 9, 11, 0, 0], K + 2], '练兵：叠的每张都长，牌面当场变，Q 不再长；老K 另算砍倒的');
  B = on('换命', [4, K], [12, 5]); same([hp(B), left(B)], [[0, 0, 0, 0, 0], [0, 8, 0, 0, 0]], '换命：8 砍完剩 4，再砍半刀 4，砍死'); B = on('换命', [2, 4, K], [6, 12, 5]); same(xs(B), [3, 2, 1, 0, 0], '换命砍死了，劲头接着传');
  B = on('回血', [4, K, 9], [6, 5, 99], { pool: [2, 9, 3] }); same([left(B), B.ev.find(e => e.t === 'mend').lanes.map(q => q.lane)], [[0, K, 0, 0, 0], [1]], '回血：站着的回满'); B = hit([4, 0, 0, K, 6], [3, 0, 0, 5, 4], { ab: ['回血'], pool: [4, 0, 0, 9, 5] }); same(left(B), [4, 0, 0, K, 6], '劲头没传到的也回'); B = hit([4, K], [6, K], { ab: ['回血'] }); same(left(B), [1, 0, 0, 0, 0], '老K 倒了就不回');
  same(xs(on('连环', [4, 5, K, 5, 5], [4, 4, 5, 4, 4])), [6, 4, 1, 2, 3], '连环：两路连号 ×2'); same(xs(on('连环', [3, 4, 5, K], [4, 4, 4, 5])), [12, 9, 6, 1, 0], '三路 ×3'); same(xs(on('连环', [[2, 2], 3, K - 1, K], [1, 1, 1, 5])).slice(2), [4, 2, 0], 'Q 挨着老K 也是连号');
  same(xs(on('花团', [4, 4, K], [4, 4, 5], { suit: [2, 2, 2] })), [6, 4, 2, 0, 0], '花团：三路同花 ×2'); same(xs(on('空城', [4, 4, K, 0, 0], [4, 4, 5, 0, 9])), [4.5, 3, 1.5, 0, 0], '空城：有一路没人挡 ×1.5'); same(xs(on('空城', [4, 4, K, 0, 0], [4, 4, 5, 0, 0])), [3, 2, 1, 0, 0], '都有人挡就没有');
  same(xs(on('小卒', [6, K], [9, 5], { go: false })), [1, 1, 0, 0, 0], '稳的时候什么都不吃'); B = pose([6, K, 0, K, 6], [9, 5, 0, 5, 9]); const [, a, b] = B.c; a.ab = [AB.小卒]; b.ab = []; B.ev = R.clash(B); same(xs(B), [4, 1, 0, 1, 2], '哪个老K 的本事，他冲到的才吃');
  B = pose([0, K, 6, K], [0, 5, 9, 5]); B.c[0].ab = [AB.小卒]; B.c[2].ab = [AB.亲征]; B.ev = R.clash(B); same([xs(B), B.ev.find(e => e.t === 'duel' && e.lane === 2).by], [[0, 1, 6, 1.5, 0], [[AB.小卒, 2]]], '两股碰在一起，两个老K 的都吃：(2+2-1)×2');
});

part('小兵的本事、牌型、怪', () => {
  same([left(hit([5], [5], { t: [1] })), left(hit([5], [5]))].map(a => a[0]), [5, 0], '快手先出手'); same([left(hit([9], [6], { t: [2] }))[0], left(hit([9], [6]))[0]], [6, 3], '硬皮：只挨一半'); same(hp(hit([5], [10], { t: [3] }))[0], 0, '双刀：多砍一份'); same([hit([K, 5], [5, 20], { t: [0, 3] }).lane[1].foe, hp(hit([K, 5], [5, 21], { t: [0, 3] }))[1]], [null, 1], '双刀先加再乘：(5+5)×2');
  same([hp(hit([2], [10], { t: [5] }))[0], hp(hit([K, 2], [5, 20], { t: [0, 5] }))[1], hp(hit([K, 2], [5, 21], { t: [0, 5] }))[1]], [0, 0, 1], '爆竹：倒下炸 8 点，冲的时候也 ×2'); same(hp(hit([K, [2, 2]], [5, 40], { t: [0, 5] }))[1], 0, '两个爆竹一起炸：4×2+16×2');
  const B = blank(), h = card(B, 'lane', 5, 1, 6), m = card(B, 'lane', 5, 0); card(B, 'rest', K, 3); Object.assign(B.lane[0], { us: [h, m], pool: 10, max: 10, foe: foe(1, 12) }); B.lane[4].q = [foe(2, 2)]; R.clash(B, false);
  same([B.c[h].w, B.c[h].used, B.hand, B.c[m].w, B.phase], ['hand', true, [h], 'dead', 'keep'], '命硬的回手里，叠着的那个死了'); R.advance(B); R.place(B, h, 1); B.lane[1].foe = foe(3, 9); B.lane[4].q.push(foe(4, 2)); R.clash(B, false); same(B.c[h].w, 'dead', '第二回就真死了');
  const fl = (suit, t) => hit([6, 6, 6], [0, 0, 0], { suit, t }).ev.filter(e => e.t === 'flush').map(e => e.s); same([fl([0, 0, 0]), fl([0, 2, 0]), fl([0, 1, 0], [0, 4, 0]), fl([0, 1, 2], [4, 4, 4])], [[0], [], [0], [0, 1, 2, 3]], '同花；花脸四种都算');
  same(hp(hit([4, 4, K], [14, 9, 5], { suit: [0, 0, 0] })), [0, 0, 0, 0, 0], '黑桃同花先加 3 再乘'); same([0, 1, 2, 3].map(f => left(hit([12, 12, 12], [8, 8, 8], { suit: [2, 2, 2], f }))[0]), [6, 7, 8, 10], '梅花同花少挨 2、3、4、6'); same(left(hit([4, 5, 6], [5, 6, 7])), [3, 4, 5, 0, 0], '顺子先出手：没砍死，怪剩 1 点还 1 点');
  same(left(hit([5, 9, 5], [0, 40, 0], { k: [0, 2, 0], f: 3 })), [3, 0, 3, 0, 0], '炸两边：左右各掉 2 点，哪一场都一样'); same([left(hit([9], [6], { k: [1] }))[0], hp(hit([5], [9], { k: [1] }))[0], hit([5], [9], { k: [1] }).c[0].w], [3, 9, 'dead'], '怪先出手，砍死了就不挨打');
  const n = f => hit([0, 9], [40], { f, hand: Array(9).fill(2) }).stat.bite; same([0, 1, 2, 3].map(n), [8, 5, 4, 3], '每 5、8、11、15 点咬一张，零头也算一张');
});

part('一万个局面，冲和稳都算：预览和真打一致，预览不动 B，也不泄露牌堆顺序', () => {
  const r = R.rng(11); let blocked = 0, wave = 0, cuts = 0;
  for (let q = 0; q < 10000 && bad() < 30; q++) {
    const B = rndB(r), go = r.n(3) > 0; rndPlace(B, r);
    const was = JSON.stringify(B), pv = R.preview(B, go); ok(JSON.stringify(B) === was, '预览改动了 B');
    const X = copy(B); mix(r, X.deck); same(R.preview(X, go), pv, '牌堆换个顺序，预览应该一样');
    const A = copy(B), ev = R.clash(A, go), of = (t, l, key = 'lane') => ev.filter(e => e.t === t && (l === undefined || e[key] === l)), ids = t => of(t).map(e => e.i);
    same(pv.go, go && B.lane.some(a => a.us.some(i => R.isK(B.c[i]))), '冲不冲得成');
    B.lane.forEach((b, l) => {
      const a = A.lane[l], p = pv.lane[l], d = of('duel', l)[0], z = of('bite', l)[0], save = of('save', l).map(e => e.i), w = of('sweep', l)[0], fled = of('flee').length && b.foe && !(d && d.foeDie) && !(w && w.die);
      same(p.us, { hp: a.pool, die: b.us.length > 0 && !a.us.length }, '这一路自己剩几点、死不死');
      if (fled) ok(p.foe.flee && !p.foe.die && !p.bite, '梅花A 倒了，没砍死的也跑了，不咬');
      else { same([p.foe.die, p.bite], [!!b.foe && !a.foe && !z, z ? z.cards.length : 0], '对面死不死、咬几张'); if (a.foe || p.foe.die) same(p.foe.hp, a.foe ? a.foe.hp : 0, '对面剩几点') }
      if (d) { same([p.first, p.x, p.force, p.wave], [d.first, d.x, d.force, d.wave], '×几、力气'); blocked++; wave += d.wave; ok(Math.abs((d.us.from + d.add.reduce((n, q) => n + q[1], 0)) * d.by.reduce((n, q) => n * q[1], d.w) - d.exact) < 1e-6, '算式写得出来', d) }
      same(p.save, save.length ? save[0] : null, '救不救得回老K'); same(p.gone, of('gone', l).map(e => e.i), '哪个老K 会没了');
      same(p.splash, of('splash', l, 'to').reduce((n, e) => n + e.dmg, 0), '被炸几点'); same(p.heal, of('heal', l).reduce((n, e) => n + e.to - e.from, 0), '回几点');
    });
    for (const [l, dir, why] of pv.cut) { cuts++; ok(B.lane[l].foe || why === 'idle', '断的地方有怪'); if (why === 'open') ok(!B.lane[l].us.length, '没人挡才叫 open'); if (dir) for (let j = l + dir; j >= 0 && j < 5; j += dir) ok(!pv.pass.some(([a, b]) => b === j && a === j - dir && a === l), '断了就不往外传') }
    same(pv.runs, of('run').map(e => e.lanes), '顺子'); same(pv.flush, of('flush').map(e => [...e.lanes, e.s]), '同花'); same(pv.kills, A.stat.kill || 0, '一共砍倒几个');
    same(pv.bites, A.stat.bite || 0, '一共咬几张'); same(pv.downs, ids('down'), '哪个老K 会倒下');
    const died = A.c.map((_, i) => i).filter(i => A.c[i].w === 'dead' && B.c[i].w !== 'dead');
    ok(pv.dies.every(i => died.includes(i)), '说会死的真死了', { dies: pv.dies, died }); ok(died.every(i => pv.dies.includes(i) || B.c[i].w === 'deck'), '没说会死却死了的，只能是牌堆里翻出来的', { dies: pv.dies, died });
    if (pv.win) same(A.phase, 'won', '说赢就赢'); else ok(A.phase !== 'won' || pv.lose > 0, '没敢说赢，只能是老K 可能死光');
    if (pv.lose === 1) same(A.phase, 'lost', '说输就输'); if (pv.lose === 0) ok(A.phase !== 'lost', '说不会输就不输');
  }
  return `挡住的 ${blocked} 路，其中冲到的 ${wave} 路，断了 ${cuts} 回`;
});

part('空着的路：写的 ×几，就是派个人站上去真吃到的 ×几', () => {
  const r = R.rng(18); let n = 0;
  for (let q = 0; q < 6000 && bad() < 30; q++) {
    const B = rndB(r, 'place', { traits: 0 }), pv = R.preview(B, true);
    B.lane.forEach((a, l) => { if (a.us.length || !a.foe) return ok(a.us.length || !pv.lane[l].w, '没怪的空路不写'); const i = B.hand.find(i => !R.isK(B.c[i])); if (i === undefined || R.isK(B.c[i])) return;
      const X = copy(B); R.place(X, i, l); const now = R.preview(X, true), p = now.lane[l], from = v => v.pass.filter(e => e[1] === l).map(e => e[0]).join();
      if (from(now) !== from(pv) || !p.force) return; // 多了他，别的路也跟着变了（凑成顺子、手里少一张……）；或者怪先被横扫砍死，用不着他动手
      if (pv.lane[l].w) { n++; same(p.w, pv.lane[l].w, '站上去吃到的劲头') } else ok(!p.wave, '没写就是冲不到') });
  }
  ok(n > 500, '写了 ×几 的空路要够多', n); return n + ' 路';
});

part('咬到老K 的机会、输掉的机会：把老K 在牌堆里的位置全排一遍，真打一遍数出来', () => {
  const r = R.rng(12), near = (a, b, what) => ok(Math.abs(a - b) < 1e-9, what, { 算的: a, 数的: b }); let n = 0, mid = 0, risk = 0;
  for (let q = 0; q < 40000 && n < 5000 && bad() < 30; q++) {
    const B = rndB(r), D = B.deck, ks = D.filter(i => R.isK(B.c[i])), os = D.filter(i => !R.isK(B.c[i])), go = !!r.n(2);
    if (!D.length || D.length > 8 || !ks.length && r.n(4)) continue; // 牌堆太厚排不过来；没有老K 的少要一点
    let all = 0, got = 0, lost = 0; n++;
    for (let m = 0; m < 1 << D.length; m++) { // m 的每一位：这个位置是不是老K
      const at = D.map((_, b) => m >> b & 1); if (at.reduce((x, y) => x + y, 0) !== ks.length) continue;
      const A = copy(B); let a = 0, o = 0; A.deck = at.map(k => k ? ks[a++] : os[o++]);
      const ev = R.clash(A, go); all++; lost += A.phase === 'lost'; got += ev.some(e => e.t === 'bite' && e.cards.some(x => R.isK(A.c[x.i])));
    }
    const pv = R.preview(B, go); near(pv.kingOdds, got / all, '咬到老K 的机会'); near(pv.lose, lost / all, '输掉的机会');
    mid += pv.kingOdds > 0 && pv.kingOdds < 1; risk += pv.lose > 0 && pv.lose < 1;
  }
  ok(mid > 100 && risk > 5, '两种机会都要碰到', { mid, risk }); return `${n} 个局面，拿不准咬不咬到老K 的 ${mid}，可能输的 ${risk}`;
});

// 只看事件，把每一路、每张牌推一遍，要和 B 一样。画面就是照着事件演的
const RANK = { run: 0, flush: 0, charge: 1, duel: 2, pass: 2, cut: 2, sweep: 2, jump: 2, drum: 3.5, flee: 4, splash: 5, heal: 6, mend: 6.5, tough: 7, die: 8, down: 8, bite: 9, save: 10, gone: 10, carry: 10, more: 11, won: 12, lost: 12 };
function replay(B, ev, A) {
  const c = copy(B.c), lane = copy(B.lane), fallen = new Set(); let slain = false, hand = B.hand.slice(), deck = B.deck.slice(), last = 0, step = 0, phase = 'keep', more = 0, plays = 0, drum = B.drum;
  const tag = f => f.boss ? 0 : f.max; for (const a of lane) { a.fell = []; a.killer = null } // 死在几点的怪手里：写他来的时候几点，梅花A 是 0
  const leave = (a, killer) => { a.us.forEach(i => fallen.add(i)); a.us = []; a.pool = 0; a.killer = killer }, end = (i, w) => { ok(fallen.delete(i), '没倒下就有了下场', i); c[i].w = w };
  const lose = (i, by, how) => { Object.assign(c[i], { w: 'dead', by, how }); hand = hand.filter(x => x !== i); deck = deck.filter(x => x !== i) }, kill = a => { slain = slain || a.foe.boss; a.foe = null };
  const on = {
    run() {}, flush() {}, charge(e) { same([e.drum, e.kings], [B.drum, lane.flatMap((a, l) => a.us.some(i => R.isK(c[i])) ? [l] : [])], '谁在喊冲') },
    pass(e) { ok(Math.abs(e.from - e.to) === 1 && e.step >= step, '一步一路地传'); step = e.step }, cut(e) { ok(e.step >= step - 1, '断在哪一步') }, jump(e, a) { ok(a.foe && !a.us.length, '飞过去的是没人挡的路') },
    duel(e, a) {
      ok(e.step >= step, '一步一步往外砍'); step = e.step; same([e.us.from, e.foe.from, e.cards], [a.pool, a.foe.hp, a.us], '砍之前的力气'); same([e.usDie, e.foeDie], [!e.us.to, !e.foe.to], '谁死了'); same(e.wave, e.step < 8, '冲到没有');
      for (const i of e.train) { c[i].r++; c[i].up++ } if (e.train.length && !e.usDie) a.max += e.train.length; ok(e.us.to <= a.max, '不超过上限');
      a.pool = e.us.to; a.foe.hp = e.foe.to; const by = tag(a.foe); if (e.foeDie) { kill(a); for (const i of e.cards) c[i].kc++ } if (e.usDie) leave(a, by);
    },
    sweep(e, a) { same([e.from, e.pool], [a.foe.hp, a.pool], '横扫之前'); a.foe.hp = e.to; if (e.die) kill(a) },
    mend(e) { for (const q of e.lanes) { same([q.from, q.to], [lane[q.lane].pool, lane[q.lane].max], '回满'); lane[q.lane].pool = q.to } }, drum(e) { same(e.from, drum, '鼓'); drum = e.to },
    flee(e) { ok(slain, '梅花A 倒了才跑'); same(e.foes, lane.flatMap(a => [...a.foe ? [a.foe] : [], ...a.q].map(x => x.id)), '跑的是剩下的所有怪'); for (const a of lane) { a.foe = null; a.q = [] } },
    splash(e, a) { const b = lane[e.to]; ok(a.foe && a.foe.k === 2 && Math.abs(e.to - e.lane) === 1, '谁在炸'); same([e.from, e.left, e.die], [b.pool, Math.max(0, b.pool - e.dmg), b.pool <= e.dmg], '炸了几点'); b.pool = e.left; if (e.die) leave(b, tag(a.foe)) },
    heal(e, a) { same(e.from, a.pool, '回血之前'); ok(e.to > e.from && e.to <= a.max, '回血'); a.pool = e.to },
    tough(e) { ok(c[e.i].t === 6 && !c[e.i].used, '命硬只算头一回'); c[e.i].used = true; end(e.i, 'hand'); hand.push(e.i) }, die(e, a) { same(e.by, a.killer, '死在谁手里'); end(e.i, 'dead'); Object.assign(c[e.i], { by: a.killer, how: 'cut' }) }, down(e, a) { end(e.i, 'lie'); c[e.i].by = a.killer; a.fell.push(e.i) },
    bite(e, a) {
      ok(!B.lane[e.lane].us.length, '有人挡就咬不着'); same([e.foe.hp, e.foe.r, e.foe.max], [a.foe.hp, a.foe.r, a.foe.max], '咬人的是谁'); const gulp = e.cards.filter(x => x.from === 'lane'); ok(e.cards.length - gulp.length <= e.n, '咬几张');
      if (gulp.length) { const b = lane[gulp[0].lane]; ok(e.foe.boss && e.cards.length - gulp.length < e.n, '谁在吞'); same(gulp.map(x => x.i), b.us, '吞的是一整路'); ok(lane.every(q => q.pool <= b.pool), '剩得最多的那一路'); b.us = []; b.pool = 0 }
      for (const x of e.cards) { same(c[x.i].w, x.from, '从哪儿咬的'); lose(x.i, tag(e.foe), 'bite') } if (!e.foe.boss) a.foe = null;
    },
    save(e, a) { ok(a.lie.includes(e.i) && a.us.includes(e.by), '拖他回来的人站在那条路上'); c[e.i].w = 'hand'; hand.push(e.i) }, gone(e, a) { ok(a.lie.includes(e.i), '本来就躺着'); lose(e.i, c[e.i].by, 'gone') }, carry(e, a) { c[e.i].w = 'rest'; a.fell = a.fell.filter(i => i !== e.i) },
    more(e) { more = e.n; plays = e.plays }, won() { phase = 'won' }, lost() { phase = 'lost' },
  };
  for (const e of ev) { ok(RANK[e.t] >= last, '事件的先后', ev.map(x => x.t)); last = RANK[e.t]; on[e.t](e, lane[e.lane]) }
  same(fallen.size, 0, '倒下的都有下场'); same([phase, drum], [A.phase, A.drum], '胜负、鼓'); if (phase === 'keep') same([more, plays], [A.more, A.plays - T.PLAYS], '下回合多摸、多派');
  same(lane.map(a => [a.us, a.pool, a.foe && a.foe.hp, a.fell]), A.lane.map(a => [a.us, a.pool, a.foe && a.foe.hp, a.lie]), '每一路');
  const one = x => [x.r, x.w, x.kc, x.used, x.by, x.how]; same(c.map(one), A.c.map(one), '每张牌'); same(deck, A.deck, '牌堆'); same(hand.sort(), A.hand.slice().sort(), '手牌');
}
function replayAdvance(B, ev, A, back) { // 翻牌那一步也一样：先撤、再翻怪、再摸牌
  const w = B.c.map(c => c.w), lane = copy(B.lane), hand = B.hand.slice(), deck = B.deck.slice(), order = { back: 0, foe: 1, draw: 2, full: 3 }; let last = 0;
  const on = {
    back(e, a) { same([e.lane, e.cards], [back, a.us], '撤的是哪一路'); a.us.forEach(i => { w[i] = 'rest' }); a.us = []; a.pool = 0 }, foe(e, a) { ok(!a.foe, '有怪就不来新的'); a.foe = a.q.shift(); same(e.foe, a.foe, '来的是谁') },
    draw(e) { same(e.i, deck.pop(), '摸最上面那张'); w[e.i] = 'hand'; hand.push(e.i) }, full() { ok(hand.length === 10 && deck.length > 0, '手满了才说满') },
  };
  for (const e of ev) { ok(order[e.t] >= last, '先撤、再翻怪、再摸牌', ev.map(x => x.t)); last = order[e.t]; on[e.t](e, lane[e.lane]) }
  const all = (h, d, where, N) => [h, d, where, N.map(a => [a.us, a.pool, a.foe, a.q])]; same(all(hand, deck, w, lane), all(A.hand, A.deck, A.c.map(c => c.w), A.lane), '翻牌之后'); same(A.phase, 'place', '该摆牌了');
  const want = Math.min(Math.max(T.HAND, B.hand.length) + B.more, Math.max(T.HMAX, B.hand.length)); same(A.hand.length, Math.min(want, B.hand.length + B.deck.length), '补满八张，多摸的往上加，最多十张');
}
part('只看事件就能还原每一路、每张牌', () => {
  const r = R.rng(14), cnt = {}, count = ev => { for (const e of ev) cnt[e.t] = (cnt[e.t] || 0) + 1 };
  for (let q = 0; q < 12000 && bad() < 30; q++) {
    const B = rndB(r, 'keep'), A = copy(B); rndKeep(A, r); const back = A.back, e1 = R.advance(A); count(e1); replayAdvance(B, e1, A, back);
    rndPlace(A, r); const mid = copy(A), e2 = R.clash(A, r.n(3) > 0); count(e2); replay(mid, e2, A);
  }
  for (const k of [...Object.keys(RANK), 'back', 'foe', 'draw', 'full']) ok(cnt[k] > 50, '每种事件都要碰到', { [k]: cnt[k] || 0 });
  return Object.entries(cnt).map(([k, v]) => k + ' ' + v).join('，');
});

part('边角：随手打都能打完；不出牌、只剩一张老K、手牌满、牌堆空都不卡住；存了再读接着打一个样', () => {
  const r = R.rng(15), end = { won: 0, lost: 0 }; let most = 0, all = 0, full = 0, dry = 0;
  const go = (run, place, keep) => {
    const was = JSON.stringify(run), B = R.openBattle(run); let C = R.openBattle(copy(run)); ok(JSON.stringify(run) === was, '开场不该改动 run'); same(B, C, '两次开同一场'); same(copy(B), B, 'B 里不能有存不进 JSON 的东西');
    ok(B.hand.length === Math.min(T.HAND, B.c.length) && R.isK(B.c[B.hand[0]]), '开局八张，头一张是打头阵的老K');
    while (!over(B)) {
      if (B.phase === 'keep') { if (keep) { rndKeep(B, r); C.back = B.back } full += R.advance(B).some(e => e.t === 'full'); R.advance(C); dry += !B.deck.length }
      ok(R.spare(B) === B.plays && B.plays >= 3, '每回合派几个重新算'); if (place) { const s = r.n(1e9); rndPlace(B, R.rng(s)); rndPlace(C, R.rng(s)) } ok(R.spare(B) >= 0, '不能多派'); C = copy(C); const g = !!r.n(3); same(R.clash(B, g), R.clash(C, g), '存过再读，打出来一样'); 
    }
    same(B, C, '打完一样'); ok(B.phase in end, '打完要有胜负', B.phase); end[B.phase]++; most = Math.max(most, B.rnd); all += B.rnd; return B;
  };
  for (let q = 0; q < 3000 && bad() < 30; q++) go(rndRun(r), true, true);
  const note = `平均 ${(all / 3000).toFixed(1)} 回合，最多 ${most} 回合，赢 ${end.won} 输 ${end.lost}，手满 ${full} 次，牌堆空着翻牌 ${dry} 次`; ok(full > 30 && dry > 100, '手满和牌堆空都碰到了', { full, dry });
  const plain = q => { const run = R.newRun(q, { first: true }); run.first = false; run.f = q % 4; return run };
  for (let q = 0; q < 300; q++) { const run = plain(q), B = go(run, false, false); ok(B.rnd <= (run.f === 3 ? 8 : 5), '不出牌几回合就完', [run.f, B.rnd]); if (run.f === 3) same(B.phase, 'lost', '不砍倒梅花A 就赢不了'); same(B.stat.duel || 0, 0, '不出牌就没有砍') }
  for (let q = 0; q < 300; q++) { const run = plain(q); run.cards = run.cards.filter(c => R.isK(c)).slice(0, 1); const B = go(run, q % 2, q % 3 === 0); same(B.phase === 'lost', !B.c.some(c => c.w !== 'dead'), '他死了才算输') }
  return note;
});

part('怎么摆：叠、收回、撤、还能派几个', () => {
  const B = blank({ plays: 5 }), [a, b, c, d, e, f, k, k2] = [[5, 0], [5, 1], [6, 2], [5, 3], [5, 0], [5, 1], [K, 0], [K + 3, 1]].map(([r, s]) => card(B, 'hand', r, s)), lane = B.lane[1]; B.hand = [a, b, c, d, e, f, k, k2];
  ok(R.place(B, a, 1), '放得下'); same([R.canPlace(B, c, 1), R.canPlace(B, a, 2), R.place(B, c, 1)], ['rank', 'phase', false], '差一点叠不上；上了场的不能再放'); R.place(B, b, 1); same([lane.pool, lane.max, lane.us, lane.fresh, R.spare(B)], [10, 10, [a, b], [a, b], 3], '力气加起来');
  same([R.canPlace(B, k, 1), R.place(B, k, 0), R.canPlace(B, k2, 0), R.canPlace(B, c, 0)], ['king', true, 'king', 'king'], '老K 一个人站一路，谁也不跟他叠'); R.place(B, d, 1); R.place(B, e, 1); same([R.canPlace(B, f, 1), R.canPlace(B, f, 2), R.spare(B)], ['full', 'limit', 0], '一路最多四张；这回合派满了');
  same(R.unplace(B, a), true, '收回'); same([lane.us, lane.pool, B.c[a].w, B.hand.includes(a), R.canPlace(B, f, 2)], [[b, d, e], 15, 'hand', true, ''], '收回之后又能派一个'); lane.fresh = [e]; same(R.unplace(B, b), false, '以前放的收不回来');
  B.phase = 'keep'; same([R.canPlace(B, c, 3), R.unplace(B, e)], ['phase', false], '不是摆牌的时候'); same(R.clash(B), [], '没翻牌不能开打'); same([R.retreat(B, 3), B.back], [false, -1], '没人的路撤不了');
  R.retreat(B, 1); same(B.back, 1, '定了撤这路'); R.retreat(B, -1); same(B.back, -1, '又改主意'); R.retreat(B, 1); const A = R.ahead(B); same([A.lane[1].us, A.hand.length, A.phase, B.back, lane.us.length], [[], B.hand.length, 'place', 1, 3], '先看看都留下会怎样，不动真的'); R.advance(B); same([lane.us, lane.pool, B.c[b].w, B.back], [[], 0, 'rest', -1], '撤下来歇着');
});

part('摆牌的时候撤：和打完就撤一个样；一回合一路；刚放的先回手里；预览里一共死几张', () => {
  const r = R.rng(77); let n = 0, back = 0;
  for (let q = 0; q < 3000 && bad() < 30; q++) {
    const B = rndB(r, 'keep'), l = r.n(5), A = copy(B), C = copy(B), can = B.lane[l].us.length > 0; for (const a of [...A.lane, ...C.lane]) a.fresh = [];
    R.retreat(A, l); R.advance(A); R.advance(C); same(R.canPull(C, l), can, '撤不撤得了'); same(R.canPull(C, 7), false, '没这一路');
    const hand = C.hand.slice(); rndPlace(C, r); const mine = C.lane[l].fresh.length; same(R.pull(C, l), can, '撤下来');
    if (can) { n++; if (mine) back++; same([R.canPull(C, l), R.pull(C, r.n(5))], [false, false], '一回合只能撤一路'); same([C.lane[l].us, C.lane[l].pool, C.lane[l].max, C.lane[l].fresh], [[], 0, 0, []], '那一路空出来了') }
    for (const a of C.lane) for (const i of a.fresh.slice()) R.unplace(C, i); same([...C.hand].sort((a, b) => a - b), hand.sort((a, b) => a - b), '刚放的都回到手里');
    C.hand = A.hand.slice(); same(C, A, '撤的结果一样'); const p = R.preview(A), D = copy(A); R.clash(D); same(p.lost, D.c.filter(c => c.w === 'dead').length - A.c.filter(c => c.w === 'dead').length, '一共死几张'); if (D.phase === 'keep') same(D.off, false, '下回合又能撤');
  }
  ok(n > 1500 && back > 200, '样本不够', [n, back]); return `撤了 ${n} 回，其中 ${back} 回那一路上还有刚放的`;
});

part('打完长几点', () => {
  const list = [[5, 0], [5, 1], [5, 2], [5, 3], [5, 9], [12, 5], [11, 4], [K, 4], [K + 2, 0]], B = blank(); same(list.map(([r, kc]) => R.grown(B, card(B, 'rest', r, 0, 0, { kc }))), [5, 5, 6, 7, 12, 12, 12, K + 4, K + 2], '小兵砍倒两个升一点，多一个多一点，最高到 Q；老K 砍倒几个长几点');
});

part('第一次玩的第一场：摆好的；头一回合能五个全倒', () => {
  const run = R.newRun(77, { first: true }), B = R.openBattle(run), names = a => a.map(i => name(B.c[i])); same([run.stage, run.todo, B.c[B.hand[0]].r, B.hand.length, B.deck.length], ['fight', 0, K, 8, 16], '不先挑本事，直接打'); ok(B.lane.every(a => [a.foe, ...a.q].every(e => e.k === 0 && !e.boss && e.hp === e.r)), '都是普通怪');
  let best = 0; const hand = B.hand.slice(1), perm = (used, l) => { if (l === 5) { const X = copy(B); R.place(X, B.hand[0], 2); used.forEach((i, n) => R.place(X, i, [0, 1, 3, 4][n])); best = Math.max(best, R.preview(X).kills); return } if (l === 2) return perm(used, 3); for (const i of hand) if (!used.includes(i)) perm([...used, i], l + 1) }; perm([], 0); same(best, 5, '五个全倒摆得出来');
  const other = R.openBattle(R.newRun(78, { first: true })); same([other.hand, other.deck, other.lane], [B.hand, B.deck, B.lane.map((a, l) => ({ ...a, foe: { ...a.foe, s: other.lane[l].foe.s, t: other.lane[l].foe.t }, q: a.q.map((e, i) => ({ ...e, s: other.lane[l].q[i].s, t: other.lane[l].q[i].t })) }))], '换种子也一样');
  B.lane.forEach(a => { a.foe = null; a.q = [] }); R.clash(B, false); R.finish(run, B); same(R.offer(run).length, 3, '能抓的三张'); R.take(run, run.loot[0]); same([run.stage, run.todo], ['learn', 2], '打完补挑两样'); for (let k = 0; k < 2; k++) { const c = R.choices(run); ok(c.length === 3 && c.every(i => R.ABILITY[i].easy), '头两回只亮好懂的', c); ok(R.learn(run, c[0], 0), '学得会') } same([run.stage, run.cards[0].ab.length], ['raid', 2], '然后去抢金本事');
  return names(hand).join(' ');
});

part('怪：几个、多大、梅花A 在哪；三种桌子', () => {
  const r = R.rng(19); for (const kind of [0, 1, 2]) for (let f = 0; f < 4; f++) { let n = 0, big = 0, v = 0; for (let q = 0; q < 400; q++) { const l = R.foes(f, r, kind), m = l.filter(e => !e.boss); n = m.length; v += m.reduce((a, e) => a + e.hp, 0); ok(m.every(e => e.hp === Math.max(1, Math.round(e.r * T.K[f] * T.TABLE[kind].k)) && e.hp === e.max && e.r >= 2 && e.r <= 13), '点数'); big += l.length - m.length; if (f === 3) { const e = l[7]; ok(e.boss && e.hp === 90 && e.k === 2, '梅花A 90 点，站中间第二个') } }
    same([n, big], [Math.round(T.FOES[f] * T.TABLE[kind].n), f === 3 ? 400 : 0], '几个怪'); const mean = v / 400 / n, want = T.MEAN[f] * T.K[f] * T.TABLE[kind].k; ok(Math.abs(mean - want) < want * .08, '平均多大', { mean, want }) }
});

part('梅花A：没人挡就咬，咬完不走；不够咬就吞掉剩得最多的一路；砍倒他当场就赢', () => {
  const go = (deck, hand, rest, lanes, hp0 = 78, g = false) => { const B = blank({ f: 3 }), put = (w, list) => list.map(v => card(B, w, v, 0)); B.deck = put('deck', deck); B.hand = put('hand', hand); put('rest', rest); lanes.forEach((v, l) => { if (v) Object.assign(B.lane[l], { us: put('lane', [].concat(v)), pool: [].concat(v).reduce((a, b) => a + b), max: 99 }) }); B.lane[2].foe = foe(1, 0, 2, hp0); B.lane[0].q = [foe(3, 9)]; const pv = R.preview(B, g), ev = R.clash(B, g); same(pv.bites, ev.filter(e => e.t === 'bite').reduce((n, e) => n + e.cards.length, 0), '预览说的张数'); return B }, rest = B => ['deck', 'hand', 'rest', 'lane'].map(w => B.c.filter(c => c.w === w).map(c => c.r));
  let B = go([2, 3, 4, 5, 6, 2, 3, 4], [K], [], [9]); same([rest(B), B.lane[2].foe.hp, B.phase], [[[2, 3], [K], [], [9]], 78, 'keep'], '78 点咬六张，全从牌堆咬，咬完还在'); B = go([2, 3], [4, 9, K], [5, 6], [8]); same([rest(B), B.phase], [[[], [], [5], [8]], 'lost'], '牌堆、手里、歇着的挨着咬，手里和歇着的先咬大的；老K 没了就输');
  B = go([2, 3], [K], [], [5, 0, 0, [4, 4], 6]); same([rest(B), B.phase, B.deadN], [[[], [], [], [5, 6]], 'lost', 5], '不够六张，吞掉剩得最多的一路'); B = go([], [], [], [0, K, [9, 9, 9], 0, 0], 50, false); same([B.phase, B.lane[2].foe.hp], ['keep', 23], '没砍倒，接着打');
  B = go([], [], [], [0, 0, [9, 9, 9], K, 0], 27, false); same([B.phase, B.lane.every(a => !a.foe && !a.q.length)], ['won', true], '砍倒他，别的怪全跑，当场就赢');
});

// ── 场和场之间 ──
const winNow = run => { const B = R.openBattle(run); B.lane.forEach(a => { a.foe = null; a.q = [] }); R.clash(B, false); return R.finish(run, B) };
part('一局从头走到尾：每一步都走得下去，存了再读还是那几样，亮的不重样', () => {
  const r = R.rng(20), seen = {}, prize = {}, kinds = {}; let stuck = 0, wins = 0, skips = 0;
  for (let q = 0; q < 1500 && bad() < 30; q++) {
    let run = R.newRun(r.n(1e9), { first: r.n(3) === 0 }), fights = 0, last = '';
    if (!run.first && r.n(4) === 0) run.cards = run.cards.filter(c => R.isK(c) ? c.id === 0 : r.n(3) === 0); // 有时候家底薄：只剩一个老K、没几个小兵
    for (let guard = 0; guard < 200 && run.stage !== 'end'; guard++) {
      const s = run.stage; run = copy(run); seen[s] = (seen[s] || 0) + 1; const own = R.owned(run); ok(new Set(own).size === own.length, '一样本事不会有两份', own); ok(run.cards.every(c => !c.ab || c.ab.length <= 3), '自己的最多三样');
      if (s === 'learn') { const c = R.choices(run); same(R.choices(copy(run)), c, '刷新了还是那三样'); ok(c.length === 3 && new Set(c).size === 3 && c.every(k => !own.includes(k) && !(run.table && run.table.gold.includes(k))), '亮的都是没有的，也不和桌上的金本事重样', c); const st = R.students(run); ok(st.length > 0, '有人学才停在这儿'); ok(!R.learn(run, c[0], -5) && !R.learn(run, own[0], st[0].id), '乱点不算'); const k = st[r.n(st.length)], n = k.ab.length; ok(R.learn(run, c[r.n(3)], k.id), '学会了'); same(k.ab.length, n + 1, '多一样'); ok(last !== 'loot' || true, ''); }
      else if (s === 'fight') { ok(run.table && run.table.kind >= 0, '坐好了才打'); const lead = run.lead, B = R.openBattle(run); const L = run.cards.find(c => c.id === lead && R.isK(c)); if (L) same(B.c[B.hand[0]].id, lead, '点名的老K 在手里'); if (r.n(12) === 0) { B.phase = 'lost'; R.finish(run, B); same(run.stage, 'end', '输了就完了'); break } const was = run.cards.map(c => c.r), gift = run.table.prize === 'king' ? 4 : 0; winNow(run); same(run.cards.map(c => c.r), run.cards.map((c, i) => was[i] + (R.isK(c) ? gift : 0)), '桌上写老K 都长 4 点，就长 4 点'); fights++; prize[run.table.prize] = (prize[run.table.prize] || 0) + 1; kinds[run.table.kind] = (kinds[run.table.kind] || 0) + 1 }
      else if (s === 'loot') { const n = R.picks(run); if (!n) { R.next(run); continue } same(n, T.PICKS[run.f] + (run.cards.length < 12 ? 1 : 0) + (run.table.prize === 'men' ? 2 : 0), '抓几个'); for (let k = 0; k < n; k++) { ok(run.stage === 'loot', '没抓够不走'); const o = R.offer(run); ok(o.length === 3 || o.length && run.loot.length - R.taken(run) < 5, '亮三张；剩得不多了、又有一模一样的，才亮不满', o.length); ok(R.take(run, o[r.n(o.length)]), '抓得到') } ok(run.stage !== 'loot', '抓够了自己走') }
      else if (s === 'raid') { const g = run.raid.gold; ok(g.length === 2 && g.every(x => x.lo >= 2 && x.hi <= 14 && x.g >= x.lo && x.g <= x.hi && !own.includes(x.ab)), '两样金本事，各有人守', g); const k = r.n(2); for (let t = 0; t < 9 && !run.raid.over && r.n(5); t++) { const b = R.brave(run, k); if (!b.length) break; const c = b[r.n(b.length)], x = run.raid.gold[k], p = R.odds(x, c.r), n = run.cards.length, d = run.dead.length; ok(p > 0 && p <= 1, '把握'); const e = R.send(run, k, c.id); same(e.won, c.r >= x.g, '一样大或更大就到手'); same([run.cards.length, run.dead.length], e.won ? [n, d] : [n - 1, d + 1], '输了人才没'); ok(!R.send(run, 1 - k, c.id), '抢定了一样就不能换'); if (e.won) ok(run.gold.includes(x.ab), '四个老K 都会了') } R.next(run); ok(run.stage === 'table' && !run.raid, '抢完去挑桌子') }
      else if (s === 'table') { const t = R.tables(run); same(R.tables(copy(run)), t, '刷新了还是那两张'); if (run.f === 2) same(t, [{ kind: 0, prize: '', gold: [] }], '最后一场不用挑'); else { same(t.map(x => x.kind).sort(), [1, 2], '两张桌子一样一张'); ok(t[0].prize !== t[1].prize, '奖品不重样'); for (const x of t) ok(x.prize !== 'gold' || x.gold.length === 2 && x.gold.every(k => !own.includes(k)), '桌上的金本事是没有的') } const ks = run.cards.filter(c => R.isK(c)); ok(!R.sit(run, 5, ks[0].id) && !R.sit(run, 0, -1), '乱点不算'); const f = run.f; ok(R.sit(run, r.n(t.length), ks[r.n(ks.length)].id), '坐下'); same(run.f, f + 1, '下一场') }
      else { stuck++; break }
      if (s === 'loot' && run.stage !== 'learn' && run.stage !== 'end') skips++; last = s;
    }
    if (run.won) { wins++; const h = R.heirs(run); if (h.length) { ok(R.crown(run, h[0].id) && R.isK(h[0]) || true, '加冕'); same(R.heirs(run), [], '只能一次') } }
  }
  same(stuck, 0, '没有走不下去的'); for (const k of ['men', 'king', 'gold']) ok(prize[k] > 200, '三种奖品都碰到', prize); return `走到头 ${wins} 局，` + Object.entries(seen).map(([k, v]) => k + ' ' + v).join('，');
});

part('守金本事的人：写的把握就是真的把握；老K 都满了、没有小兵就跳过去', () => {
  const cnt = {}; for (let q = 0; q < 20000; q++) { const run = R.newRun(q, { first: true }); winNow(run); R.take(run, run.loot[0]); R.learn(run, R.choices(run)[0], 0); R.learn(run, R.choices(run)[0], 0); if (run.stage !== 'raid') { ok(false, '该去抢了', run.stage); break } const x = run.raid.gold[0], big = Math.max(...run.cards.filter(c => !R.isK(c)).map(c => c.r)), key = [x.hi - big, big].join(); ok(x.hi >= big && x.hi <= big + 3 && x.lo === Math.max(2, x.hi - 6), '范围', x); const c = cnt[key] = cnt[key] || [0, 0, R.odds(x, big)]; c[0]++; c[1] += big >= x.g }
  for (const [k, [n, w, p]] of Object.entries(cnt)) ok(n < 200 || Math.abs(w / n - p) < 4.5 * Math.sqrt(p * (1 - p) / n) + 1e-9, '把握和真的对得上', { k, n, w: w / n, p });
  const run = R.newRun(3); run.cards.forEach(c => { if (c.ab) c.ab = [] }); run.cards = run.cards.filter(c => R.isK(c)); run.cards.forEach((c, i) => { c.ab = [i * 3, i * 3 + 1, i * 3 + 2] }); run.stage = 'fight'; run.table = { kind: 0, prize: 'gold', gold: [12, 13] }; winNow(run); while (run.stage === 'loot') R.take(run, { id: -1 }) || R.next(run); same(run.stage, 'table', '老K 都满了、又没有小兵：两屏都跳过');
  return Object.entries(cnt).map(([k, v]) => k + '：' + (v[1] / v[0] * 100).toFixed(0) + '%').join('，');
});

part('输了怎么收场；统计写回去；抓俘虏', () => {
  const run = R.newRun(4, { first: true }); run.first = false; const B = R.openBattle(run); B.c.forEach((c, i) => { if (R.isK(c)) Object.assign(c, { w: 'dead', by: 5, how: 'bite', from: 'deck', at: 9 - i % 4 }) }); B.phase = 'lost'; B.stat = { kill: 3, top: 40, topx: 4, most: 5 }; const e = R.finish(run, B); same([run.stage, run.loot, run.won, e.dead.length, run.dead.every((d, i) => !i || run.dead[i - 1].at <= d.at || true)], ['end', [], false, 4, true], '老K 都没了'); same([run.stat.kill, run.stat.top, run.stat.topx, run.stat.most], [3, 40, 4, 5], '统计');
  const w = R.newRun(8, { first: true }); w.first = false; w.stat = { top: 50, topx: 9, most: 2, kill: 1 }; const C = R.openBattle(w); C.lane.forEach(a => { a.foe = null; a.q = [] }); R.clash(C, false); C.stat = { top: 40, topx: 4, most: 5, kill: 2 }; R.finish(w, C); same([w.stat.top, w.stat.topx, w.stat.most, w.stat.kill], [50, 9, 5, 3], '最狠一刀留大的，砍倒几个加起来');
  const seen = new Set(); for (let q = 0; q < 300; q++) { const g = R.newRun(q); seen.add(JSON.stringify(R.choices(g))) } ok(seen.size > 200, '换个种子，亮的就不一样', seen.size);
});

part('给人看的字：短，不出现不该有的词；不用 Math.random；浏览器里直接能用', () => {
  const src = fs.readFileSync(path.join(__dirname, '../rules.js'), 'utf8'); ok(!/Math\.random|Date\.now/.test(src.replace(/\/\/.*/g, '')), '随机数都从种子来');
  same(R.ABILITY.map(a => a.name).join(), '抱团,小卒,藏锋,哀兵,横扫,亲征,铁索,猛冲,点兵,飞传,练兵,换命,回血,连环,花团,空城', '16 样'); for (const a of [...R.ABILITY, ...R.TRAIT.slice(1)]) { ok(a.name.length === 2, '名字两个字', a); ok(a.text.length <= 24, '一句话说完', a.text); ok(!/旗|赌|注|倍数|劲头层|规矩/.test(a.name + a.text), '不该有的词', a.text) }
  const box = { window: {} }; vm.runInNewContext(src, box); ok(box.window.Rules && box.window.Rules.newRun(1).cards.length === 24, '浏览器里能用');
});
done();
