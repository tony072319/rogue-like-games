'use strict';
// 规则的测试：node rules.test.js。和原版逐项比的在 parity.js，这里查预览、机会、事件、收场这些原版没有的
const fs = require('fs'), path = require('path'), vm = require('vm'), R = require('../rules.js');
const { ok, same, part, bad, done } = require('./check.js'), { blank, card, foe, rndB, rndRun, rndPlace, rndKeep, copy, mix } = require('./rnd.js');
const S = '♠♥♣♦', K = 13, name = c => S[c.s] + (c.r === K ? 'K' : c.r);
const over = B => B.phase === 'won' || B.phase === 'lost' || !ok(B.rnd < 200, '打了两百回合还没完'); // 规则改坏了可能永远打不完，别卡在这儿

part('真实局面的五种摆法（reports 里写的那个）', () => {
  // 二回合打完：♠K 在一路没人打，♥K 躺在三路，手里六张
  const pose = () => {
    const B = blank(), id = {}, front = [0, 10, 8, 6, 0], next = [7, 5, 9, 4, 6];
    for (let s = 0; s < 4; s++) for (const r of [K, 2, 3, 4, 5, 6]) id[name({ r, s })] = card(B, 'deck', r, s);
    const move = (n, w) => { B.c[id[n]].w = w; return id[n] };
    B.hand = ['♥4', '♣4', '♠5', '♠3', '♦6', '♦2'].map(n => move(n, 'hand'));
    Object.assign(B.lane[0], { us: [move('♠K', 'lane')], pool: 8, max: 13 }); B.lane[2].lie = [move('♥K', 'lie')];
    B.deck = B.c.map((_, i) => i).filter(i => B.c[i].w === 'deck'); B.rnd = 2;
    B.lane.forEach((a, l) => { if (front[l]) a.foe = foe(l, front[l]); a.q = [foe(10 + l, next[l])] });
    return { B, id };
  };
  const want = [ // 摆法（路从 0 数），当场死几张（老K 真没了也算一张），其中自己上场的死几张，老K 救没救回来
    ['红桃4 一个人去救', { '♥4': 2 }, 6, 1, false],
    ['两张 4 叠着去救', { '♥4': 2, '♣4': 2 }, 7, 2, false],
    ['二路 5、三路 4+4、四路 3', { '♠5': 1, '♥4': 2, '♣4': 2, '♠3': 3 }, 2, 2, true],
    ['二路 3、三路 4+4、四路 5', { '♠3': 1, '♥4': 2, '♣4': 2, '♠5': 3 }, 1, 1, true],
    ['二路 6、三路 5、四路 4+4，不管老K', { '♦6': 1, '♠5': 2, '♣4': 3, '♥4': 3 }, 1, 0, false],
  ];
  for (const [what, plan, dead, ours, saved] of want) {
    const { B, id } = pose();
    for (const n in plan) ok(R.place(B, id[n], plan[n]), what + ' 能放');
    same(R.preview(B).lane[2].save, saved ? id['♥K'] : null, what + ' 预览说救不救得回');
    R.clash(B);
    same(B.deadN, dead, what + ' 当场死几张'); same(Object.keys(plan).filter(n => B.c[id[n]].w === 'dead').length, ours, what + ' 上场的死几张');
    same(B.c[id['♥K']].w, saved ? 'hand' : 'dead', what + ' 老K');
  }
});

part('一万个局面：预览和真打一致，预览不动 B，也不泄露牌堆顺序', () => {
  const r = R.rng(11); let blocked = 0, bitten = 0, saved = 0;
  for (let q = 0; q < 10000 && bad() < 30; q++) {
    const B = rndB(r); rndPlace(B, r);
    const was = JSON.stringify(B), pv = R.preview(B); ok(JSON.stringify(B) === was, '预览改动了 B');
    const X = copy(B); mix(r, X.deck); same(R.preview(X), pv, '牌堆换个顺序，预览应该一样');

    const A = copy(B), ev = R.clash(A), of = (t, l, key = 'lane') => ev.filter(e => e.t === t && (l === undefined || e[key] === l)), ids = t => of(t).map(e => e.i);
    B.lane.forEach((b, l) => {
      const a = A.lane[l], p = pv.lane[l], d = of('duel', l)[0], z = of('bite', l)[0], save = of('save', l).map(e => e.i);
      same(p.us, { hp: a.pool, die: b.us.length > 0 && !a.us.length }, '这一路自己剩几点、死不死');
      if (b.foe && of('flee').length && !(d && d.foeDie)) same([p.foe, p.first, p.bite], [{ hp: d ? d.foe.to : b.foe.hp, die: false, flee: true }, d ? d.first : null, 0], '梅花A 倒了，没砍死的也跑了，不咬');
      else if (d) same([p.foe, p.first, p.bite], [{ hp: a.foe ? a.foe.hp : 0, die: !a.foe }, d.first, 0], '对面剩几点、死不死，谁先出手');
      else same([p.foe, p.first, p.bite], [{ hp: b.foe ? b.foe.hp : 0, die: false }, null, z ? z.cards.length : 0], '没人挡的那一路，咬几张');
      same(p.save, save.length ? save[0] : null, '救不救得回老K'); same(p.gone, of('gone', l).map(e => e.i), '哪个老K 会没了');
      same(p.splash, of('splash', l, 'to').reduce((n, e) => n + e.dmg, 0), '被扫几点'); same(p.heal, of('heal', l).reduce((n, e) => n + e.to - e.from, 0), '回几点');
      blocked += !!d; saved += save.length;
    });
    same(pv.runs, of('run').map(e => [...e.lanes, e.side]), '顺子'); same(pv.flush, of('flush').map(e => [...e.lanes, e.s]), '同花');
    same(pv.bites, A.stat.bite || 0, '一共咬几张'); same(pv.downs, ids('down'), '哪个老K 会倒下'); bitten += pv.bites;

    const died = A.c.map((_, i) => i).filter(i => A.c[i].w === 'dead' && B.c[i].w !== 'dead');
    ok(pv.dies.every(i => died.includes(i)), '说会死的真死了', { dies: pv.dies, died });
    ok(died.every(i => pv.dies.includes(i) || B.c[i].w === 'deck'), '没说会死却死了的，只能是牌堆里翻出来的', { dies: pv.dies, died });
    if (pv.win) same(A.phase, 'won', '说赢就赢'); else ok(A.phase !== 'won' || pv.lose > 0, '没敢说赢，只能是老K 可能死光');
    if (pv.lose === 1) same(A.phase, 'lost', '说输就输');
    if (pv.lose === 0) ok(A.phase !== 'lost', '说不会输就不输');
  }
  return `挡住的 ${blocked} 路，咬死 ${bitten} 张，救回 ${saved} 个老K`;
});

part('咬到老K 的机会、输掉的机会：把老K 在牌堆里的位置全排一遍，真打一遍数出来', () => {
  const r = R.rng(12), near = (a, b, what) => ok(Math.abs(a - b) < 1e-9, what, { 算的: a, 数的: b }); let n = 0, mid = 0, risk = 0;
  for (let q = 0; q < 6000 && n < 1500 && bad() < 30; q++) {
    const B = rndB(r), D = B.deck, ks = D.filter(i => B.c[i].r === K), os = D.filter(i => B.c[i].r !== K);
    if (!D.length || D.length > 8 || !ks.length && r.n(4)) continue; // 牌堆太厚排不过来；没有老K 的少要一点
    let all = 0, hit = 0, lost = 0; n++;
    for (let m = 0; m < 1 << D.length; m++) { // m 的每一位：这个位置是不是老K
      const at = D.map((_, b) => m >> b & 1); if (at.reduce((x, y) => x + y, 0) !== ks.length) continue;
      const A = copy(B); let a = 0, o = 0; A.deck = at.map(k => k ? ks[a++] : os[o++]);
      const ev = R.clash(A); all++; lost += A.phase === 'lost';
      hit += ev.some(e => e.t === 'bite' && e.cards.some(x => A.c[x.i].r === K));
    }
    const pv = R.preview(B); near(pv.kingOdds, hit / all, '咬到老K 的机会'); near(pv.lose, lost / all, '输掉的机会');
    mid += pv.kingOdds > 0 && pv.kingOdds < 1; risk += pv.lose > 0 && pv.lose < 1;
  }
  ok(n >= 1000 && mid > 200, '数得够多', { n, mid });
  return `${n} 个局面，其中拿不准会不会咬到的 ${mid} 个，拿不准输不输的 ${risk} 个`;
});

part('留不留：没露面的怪里，能砍死这一路的有几张', () => {
  // 自己算得清的几种
  const pose = (rs, next, more = () => {}) => { const B = blank(); rs.forEach((v, l) => { if (v) Object.assign(B.lane[l], { us: [card(B, 'lane', v, l % 4)], pool: v, max: v }) }); next.forEach((v, k) => B.lane[k % 5].q.push(foe(k + 1, v))); more(B); B.phase = 'keep'; return B }, bads = B => B.lane.map((_, l) => R.stayOdds(B, l).bad);
  const run = pose([4, 5, 6, 0, 3], [4, 7, 5, 8, 6, 3, 2]); // 4-5-6 先出手：5、6、7 剩下的力气砍不死 4，只有 8 行
  same([R.stayOdds(run, 0).n, ...bads(run)], [7, 1, 0, 0, 0, 6], '顺子先出手也要算上'); R.retreat(run, 1); same(bads(run), [5, 0, 3, 0, 6], '撤掉中间那路，顺子就没了；要撤的那路不用算');
  const boss = foe(9, 0, 2, 26); same(R.stayOdds(pose([0, 0, 6], [3, 3, 3], B => B.lane[2].q = [boss]), 2), { n: 1, bad: 1, now: false }, '后面站的是梅花A，就只能是他');
  same(bads(pose([5], [3])), [0, 0, 0, 0, 0], '5 打 3 死不了'); same(bads(pose([5], [3], B => B.lane[1].foe = foe(8, 9, 2))), [1, 0, 0, 0, 0], '旁边那个拿炮仗的没人挡，还要挨他 2 点');
  same(R.stayOdds(pose([5], [3], B => B.lane[0].foe = foe(8, 9)), 0), { n: 1, bad: 1, now: true }, '眼前的还没死，就还是他');

  // 随手造的：一张一张真翻出来，再照预览说的数
  const r = R.rng(13); let n = 0, some = 0;
  const dies = (B, l, e) => { const X = copy(B); X.lane.forEach((a, k) => { a.q = a.q.filter((x, i) => k !== l && !i && x.boss); if (k === l && !a.foe) a.q = [copy(e)] }); X.deck.sort((a, b) => X.c[b].r - X.c[a].r); R.advance(X); const pv = R.preview(X); return B.lane[l].us.some(i => pv.dies.includes(i) || pv.downs.includes(i)) }; // 真有人死、真有老K 倒下才算
  for (let q = 0; q < 4000 && bad() < 30; q++) {
    const B = rndB(r, 'keep'); rndKeep(B, r); const un = R.unseen(B), was = JSON.stringify(B), odds = B.lane.map((_, l) => R.stayOdds(B, l)); ok(JSON.stringify(B) === was, '算的时候不能动 B');
    B.lane.forEach((a, l) => {
      const o = odds[l]; if (!a.us.length || l === B.back) return same([o.n, o.bad], [0, 0], '没人的路、要撤的路');
      const may = a.foe ? [a.foe] : !a.q.length ? [] : a.q[0].boss ? [a.q[0]] : un.filter(e => !e.boss), kill = may.filter(e => dies(B, l, e)).length;
      same([o.n, o.bad, o.now], [may.length, kill, !!a.foe], '能砍死这一路的张数'); n++; some += kill > 0 && kill < may.length;
    });
    const X = copy(B), hidden = mix(r, X.lane.flatMap(a => a.q.filter(e => !e.boss))); for (const a of X.lane) a.q = a.q.map(e => e.boss ? e : hidden.pop()); X.deck = mix(r, X.deck.slice());
    same(R.unseen(X), un, '名单不能泄露顺序'); same(X.lane.map((_, l) => R.stayOdds(X, l)), odds, '留不留的数不能泄露顺序');
  }
  return `${n} 路，其中拿不准的 ${some} 路`;
});

// 只看事件，把每一路、每张牌推一遍，要和 B 一样，连谁死在谁手里、怎么死的都要对。顺便查：先后对不对、每一步说的数和推出来的一不一样
const RANK = { run: 0, flush: 0, duel: 1, flee: 1.5, splash: 2, heal: 3, subst: 4, tough: 5, die: 6, down: 6, bite: 7, save: 8, gone: 8, carry: 8, more: 9, won: 10, lost: 10 };
function replay(B, ev, A) {
  const c = copy(B.c), lane = copy(B.lane), fallen = new Set(); let slain = false, hand = B.hand.slice(), deck = B.deck.slice(), last = 0, cut = -1, phase = 'keep', more = 0;
  for (const a of lane) { a.fell = []; a.killer = null }
  const leave = (a, killer) => { a.us.forEach(i => fallen.add(i)); a.us = []; a.pool = 0; a.killer = killer }; // 一路倒下：每张牌后面都得有个下场
  const end = (i, w) => { ok(fallen.delete(i), '没倒下就有了下场', i); c[i].w = w };
  const lose = (i, by, how) => { Object.assign(c[i], { w: 'dead', by, how }); hand = hand.filter(x => x !== i); deck = deck.filter(x => x !== i) };
  const on = {
    run() {}, flush() {},
    duel(e, a) {
      ok(e.lane > cut, '从左到右一路一路砍'); cut = e.lane;
      same([e.us.from, e.foe.from, e.cards], [a.pool, a.foe.hp, a.us], '砍之前的力气');
      same([e.us.to, e.foe.to], [Math.max(0, e.us.from - e.taken - e.tire), Math.max(0, e.foe.from - e.dealt - e.boom)], '砍了多少、剩多少'); same(e.tire, B.rules.includes(6) && e.cards.length === 1 && c[e.cards[0]].r === K ? 3 : 0, '只有老K 单独亲征才累'); same([e.usDie, e.foeDie], [!e.us.to, !e.foe.to], '谁死');
      a.pool = e.us.to; a.foe.hp = e.foe.to; if (e.usDie) leave(a, a.foe.r);
      if (e.foeDie) { slain = slain || a.foe.boss; a.foe = null; for (const i of e.cards) c[i].kc++ }
    },
    flee(e) { ok(slain, '梅花A 倒了才跑'); same(e.foes, lane.flatMap(a => [...a.foe ? [a.foe] : [], ...a.q].map(x => x.id)), '跑的是剩下的所有怪'); for (const a of lane) { a.foe = null; a.q = [] } },
    splash(e, a) {
      const b = lane[e.to]; ok(a.foe && a.foe.k === 2 && Math.abs(e.to - e.lane) === 1, '谁在扫');
      same([e.from, e.left, e.die], [b.pool, Math.max(0, b.pool - e.dmg), b.pool <= e.dmg], '扫了几点'); b.pool = e.left; if (e.die) leave(b, a.foe.r);
    },
    heal(e, a) { same(e.from, a.pool, '回血之前'); ok(e.to > e.from && e.to <= a.max, '回血'); a.pool = e.to },
    tough(e) { ok(c[e.i].t === 6 && !c[e.i].used, '命硬只算头一回'); c[e.i].used = true; end(e.i, 'hand'); hand.push(e.i) },
    subst(e, a) { end(e.i, 'hand'); lose(e.by, a.killer, 'subst'); hand.push(e.i); ok(hand.length <= 10, '他回到手里，手也不会满过头') },
    die(e, a) { same(e.by, a.killer, '死在谁手里'); end(e.i, 'dead'); Object.assign(c[e.i], { by: a.killer, how: 'cut' }) },
    down(e, a) { end(e.i, 'lie'); c[e.i].by = a.killer; a.fell.push(e.i) },
    bite(e, a) {
      ok(!B.lane[e.lane].us.length, '有人挡就咬不着'); same([e.foe.hp, e.foe.r], [a.foe.hp, a.foe.r], '咬人的是谁'); 
      const gulp = e.cards.filter(x => x.from === 'lane'); ok(e.cards.length - gulp.length <= e.n, '咬几张');
      if (gulp.length) { // 梅花A 不够咬，吞掉剩得最多的一路
        const b = lane[gulp[0].lane]; ok(e.foe.boss && e.cards.length - gulp.length < e.n, '谁在吞'); same(gulp.map(x => x.i), b.us, '吞的是一整路'); ok(lane.every(q => q.pool <= b.pool), '剩得最多的那一路');
        b.us = []; b.pool = 0;
      }
      for (const x of e.cards) { same(c[x.i].w, x.from, '从哪儿咬的'); lose(x.i, e.foe.r, 'bite') }
      if (!e.foe.boss) a.foe = null; // 梅花A 咬完不走
    },
    save(e, a) { ok(a.lie.includes(e.i) && a.us.includes(e.by), '拖他回来的人站在那条路上'); c[e.i].w = 'hand'; hand.push(e.i) },
    gone(e, a) { ok(a.lie.includes(e.i), '本来就躺着'); lose(e.i, c[e.i].by, 'gone') }, // 真没了，还算在砍倒他的那个头上
    carry(e, a) { c[e.i].w = 'rest'; a.fell = a.fell.filter(i => i !== e.i) },
    more(e) { more = e.n }, won() { phase = 'won' }, lost() { phase = 'lost' },
  };
  for (const e of ev) { ok(RANK[e.t] >= last, '事件的先后', ev.map(x => x.t)); last = RANK[e.t]; on[e.t](e, lane[e.lane]) }
  if (slain) ok(phase !== 'keep' && !lane.some(a => a.foe || a.q.length), '梅花A 一倒，当场见分晓'); same(lane.map(a => a.q.map(x => x.id)), A.lane.map(a => a.q.map(x => x.id)), '后面排着的');
  same(fallen.size, 0, '倒下的都有下场'); same(phase, A.phase, '胜负'); if (phase === 'keep') same(more, A.more, '下回合多摸');
  same(lane.map(a => [a.us, a.pool, a.foe && a.foe.hp, a.fell]), A.lane.map(a => [a.us, a.pool, a.foe && a.foe.hp, a.lie]), '每一路');
  const card1 = x => [x.w, x.kc, x.used, x.by, x.how]; same(c.map(card1), A.c.map(card1), '每张牌'); same(deck, A.deck, '牌堆'); same(hand.sort(), A.hand.slice().sort(), '手牌');
}
// 翻牌那一步也一样：先撤、再翻怪、再摸牌
function replayAdvance(B, ev, A, back) {
  const w = B.c.map(c => c.w), lane = copy(B.lane), hand = B.hand.slice(), deck = B.deck.slice(), order = { back: 0, foe: 1, draw: 2, full: 3 }; let last = 0;
  const on = {
    back(e, a) { same([e.lane, e.cards], [back, a.us], '撤的是哪一路'); a.us.forEach(i => { w[i] = 'rest' }); a.us = []; a.pool = 0 },
    foe(e, a) { ok(!a.foe, '有怪就不来新的'); a.foe = a.q.shift(); same(e.foe, a.foe, '来的是谁') },
    draw(e) { same(e.i, deck.pop(), '摸最上面那张'); w[e.i] = 'hand'; hand.push(e.i) },
    full() { ok(hand.length === 10 && deck.length > 0, '手满了才说满') },
  };
  for (const e of ev) { ok(order[e.t] >= last, '先撤、再翻怪、再摸牌', ev.map(x => x.t)); last = order[e.t]; on[e.t](e, lane[e.lane]) }
  const all = (h, d, where, N) => [h, d, where, N.map(a => [a.us, a.pool, a.foe, a.q])];
  same(all(hand, deck, w, lane), all(A.hand, A.deck, A.c.map(c => c.w), A.lane), '翻牌之后'); same(A.phase, 'place', '该摆牌了');
}
part('只看事件就能还原每一路、每张牌', () => {
  const r = R.rng(14), cnt = {}, count = ev => { for (const e of ev) cnt[e.t] = (cnt[e.t] || 0) + 1 };
  for (let q = 0; q < 10000 && bad() < 30; q++) {
    const B = rndB(r, 'keep'), A = copy(B); rndKeep(A, r);
    const back = A.back, e1 = R.advance(A); count(e1); replayAdvance(B, e1, A, back);
    rndPlace(A, r); const mid = copy(A), e2 = R.clash(A); count(e2); replay(mid, e2, A);
  }
  for (const k of [...Object.keys(RANK), 'back', 'foe', 'draw', 'full']) ok(cnt[k] > 50, '每种事件都要碰到', { [k]: cnt[k] || 0 });
  return Object.entries(cnt).map(([k, v]) => k + ' ' + v).join('，');
});

part('边角：随手打一万场都能打完；不出牌、只剩一张老K、手牌满、牌堆空都不卡住', () => {
  const r = R.rng(15), end = { won: 0, lost: 0 }; let most = 0, sum = 0, full = 0, dry = 0;
  const go = (run, place, keep) => {
    const B = R.openBattle(run);
    while (!over(B)) {
      const had = B.hand.length; if (B.phase === 'keep') { if (keep) rndKeep(B, r); full += R.advance(B).some(e => e.t === 'full'); dry += !B.deck.length }
      ok(B.hand.length <= Math.max(10, had) && had <= 14, '摸牌最多摸到十张，回手里的可以多出来几张', [had, B.hand.length]); if (place) rndPlace(B, r); R.clash(B);
    }
    ok(B.phase in end, '打完要有胜负', B.phase); end[B.phase]++; most = Math.max(most, B.rnd); sum += B.rnd; return B;
  };
  for (let q = 0; q < 10000 && bad() < 30; q++) go(rndRun(r), true, true);
  const note = `平均 ${(sum / 10000).toFixed(1)} 回合，最多 ${most} 回合，赢 ${end.won} 输 ${end.lost}，手满 ${full} 次，牌堆空着翻牌 ${dry} 次`;
  ok(full > 100 && dry > 100, '手满和牌堆空都碰到了', { full, dry });
  for (let q = 0; q < 500; q++) { // 一张都不出
    const run = R.newRun(q); run.f = q % 4; const B = go(run, false, false);
    ok(B.rnd <= (run.f === 3 ? 8 : 4), '不出牌几回合就完', [run.f, B.rnd]); if (run.f === 3) same(B.phase, 'lost', '不砍倒梅花A 就赢不了'); same(B.stat.duel || 0, 0, '不出牌就没有砍');
  }
  for (let q = 0; q < 500; q++) { // 只剩一张老K
    const run = R.newRun(q); run.f = q % 4; run.cards = run.cards.filter(c => c.r === K).slice(0, 1);
    const B = go(run, q % 2, q % 3 === 0); same(B.phase === 'lost', !B.c.some(c => c.w !== 'dead'), '他死了才算输');
  }
  return note;
});

part('存成 JSON 再读回来接着打，和没存过一样；同一个种子两次开同一场也一样', () => {
  const r = R.rng(16);
  for (let q = 0; q < 1500 && bad() < 30; q++) {
    const run = rndRun(r), was = JSON.stringify(run); let run2 = copy(run), A = R.openBattle(run), B = R.openBattle(run2);
    ok(JSON.stringify(run) === was, '开场不该改动 run'); same(A, B, '两次开同一场'); same(copy(B), B, 'B 里不能有存不进 JSON 的东西');
    const s = r.n(1e9), ra = R.rng(s), rb = R.rng(s); // 两边照同样的随手打法打，B 每一步都存一遍再读回来
    while (!over(A) && bad() < 30) {
      if (A.phase === 'keep') { rndKeep(A, ra); rndKeep(B, rb); B = copy(B); same(R.advance(A), R.advance(B), '翻牌') }
      rndPlace(A, ra); rndPlace(B, rb); B = copy(B); same(R.clash(A), R.clash(B), '开打'); same(A, B, '打完一回合');
    }
    run2 = copy(run2); same(R.finish(run, A), R.finish(run2, copy(B)), '收场'); same(run, run2, '收场之后的 run');
    if (run.stage === 'loot') same(R.offer(run), R.offer(copy(run2)), '亮的三张俘虏');
  }
  const seen = new Set(); for (let q = 0; q < 300; q++) { const B = R.openBattle(R.newRun(q)); seen.add(JSON.stringify([B.hand, B.lane.map(a => a.foe.r)])) }
  ok(seen.size > 295, '换个种子就该不一样', seen.size);
  const a = R.newRun(5), b = R.newRun(5); a.f = 1; b.f = 2;
  ok(JSON.stringify(R.openBattle(a).deck) !== JSON.stringify(R.openBattle(b).deck), '第二场和第三场牌序不该一样');
});

part('怎么摆：叠、收回、撤', () => {
  const B = blank(), [a, b, c, d, e, f] = [[5, 0], [5, 1], [6, 2], [5, 3], [5, 0], [5, 1]].map(([r, s]) => card(B, 'hand', r, s)), lane = B.lane[1]; B.hand = [a, b, c, d, e, f];
  ok(R.place(B, a, 1), '放得下'); same(R.canPlace(B, c, 1), 'rank', '差一点叠不上'); same(R.canPlace(B, a, 2), 'phase', '已经上场的不能再放'); same(R.place(B, c, 1), false, '叠不上就放不下');
  R.place(B, b, 1); same([lane.pool, lane.max, lane.us, lane.fresh], [10, 10, [a, b], [a, b]], '力气加起来');
  R.place(B, d, 1); R.place(B, e, 1); same(R.canPlace(B, f, 1), 'full', '一路最多四张');
  same(R.unplace(B, a), [a], '收回'); same([lane.us, lane.pool, B.c[a].w, B.hand.includes(a)], [[b, d, e], 15, 'hand', true], '收回之后');
  lane.fresh = [e]; same(R.unplace(B, b), [], '以前放的收不回来');
  // 老K 谁也不服谁：一路只站一个，有拜把也一样
  const M = blank([1]), [k1, k2, q1] = M.hand = [[K, 0], [K, 1], [12, 2]].map(([r, s]) => card(M, 'hand', r, s)); R.place(M, k1, 0); same([R.canPlace(M, k2, 0), R.place(M, k2, 0), R.canPlace(M, k2, 1)], ['king', false, ''], '一路只站一个老K');
  ok(R.place(M, q1, 0), '有拜把，Q 能挨着老K'); same(R.canPlace(M, k2, 0), 'king', '再来一个老K 还是不行');
  B.phase = 'keep'; same([R.canPlace(B, c, 3), R.unplace(B, e)], ['phase', []], '不是摆牌的时候'); same(R.clash(B), [], '没翻牌不能开打');
  same([R.retreat(B, 3), B.back], [false, -1], '没人的路撤不了');
  R.retreat(B, 1); same(B.back, 1, '定了撤这路'); R.retreat(B, -1); same(B.back, -1, '又改主意');
  R.retreat(B, 1); R.advance(B); same([lane.us, lane.pool, B.c[b].w, B.back], [[], 0, 'rest', -1], '撤下来歇着');
  // 拜把：最先放的那张定点数。它一走，差太多的也得跟着回手里
  const P = blank([1]), [x, y, z, far] = P.hand = [5, 3, 7, 8].map(r => card(P, 'hand', r, 0)), us = P.lane[0];
  for (const i of [x, y, z]) R.place(P, i, 0);
  same([us.pool, R.canPlace(P, far, 0)], [15, 'rank'], '差两点以内能叠，差三点不行'); same(R.unplace(P, x), [x, z], '收回最先放的那张'); same([us.us, us.pool, P.hand.slice().sort()], [[y], 3, [x, z, far]], '剩下的还合规矩');
  // 哀兵、人海：上场时多几点
  const Q = blank([3, 9]), i = card(Q, 'hand', 5, 0); Q.hand = [i]; Q.deadN = 9; for (let k = 0; k < 21; k++) Q.deck.push(card(Q, 'deck', 2, 0));
  same(R.value(Q, i), 11, '5 点加 4 加 2'); R.place(Q, i, 0); same([Q.lane[0].pool, Q.lane[0].max], [11, 11], '上场的点数');
  R.unplace(Q, i); same([Q.lane[0].pool, Q.lane[0].max], [0, 0], '收回也一样减');
});

part('亲征、独苗、替身、红黑、命硬：几条规矩一条一条算', () => {
  const fight = (rules, us, foes, hand = []) => { // 第一路起挨着站；每一路给 [点数…]，怪给 0 就是没有
    const B = blank(rules); us.forEach((v, l) => { if (v) Object.assign(B.lane[l], { us: [].concat(v).map(r => card(B, 'lane', r, l % 4)), pool: [].concat(v).reduce((a, b) => a + b), max: 26 }) });
    foes.forEach((v, l) => { if (v) B.lane[l].foe = foe(l, v) }); B.hand = hand.map(r => card(B, 'hand', r, 0)); B.lane[4].q = [foe(9, 2)]; card(B, 'rest', K, 3); R.clash(B); return B;
  }, us = B => B.lane.map(a => a.pool), foes = B => B.lane.map(a => a.foe ? a.foe.hp : 0);
  let B = fight([], [K], [9]); same([us(B)[0], foes(B)[0]], [4, 0], '没有亲征：一块儿砍，13 剩 4');
  B = fight([6], [K], [9]); same([us(B)[0], foes(B)[0]], [10, 0], '亲征：先出手，砍死了不挨打，累掉 3 点');
  B = fight([6, 1], [[K, 12]], [9]); same([us(B)[0], foes(B)[0]], [16, 0], '身边叠着个 Q 就不算单独');
  B = fight([6], [0, 9], [0, 9]); same([us(B)[1], foes(B)[1]], [0, 0], '小兵不算');
  B = fight([6], [K], [0]); same(us(B)[0], K, '前头没有怪就不累');
  B = blank([6]); const k = card(B, 'lane', K, 0); card(B, 'rest', K, 1); Object.assign(B.lane[0], { us: [k], pool: 3, max: K, foe: foe(1, 3) }); B.lane[1].q = [foe(2, 2)]; R.clash(B); same([B.lane[0].foe, B.c[k].w], [null, 'lie'], '只剩 3 点还上，砍死了自己也累倒');
  B = fight([5], [5, 0, 5, 5], [12, 0, 12, 12]); same(foes(B), [0, 0, 7, 7, 0], '独苗：左右都没人的多砍 7 点'); same(us(B), [0, 0, 0, 0, 0], '挨打还是一样挨');
  B = fight([8], [K], [K], [4, 2, 6]); same([B.c[0].w, B.hand.map(i => B.c[i].r).sort((a, b) => a - b), B.phase], ['hand', [4, 6, K], 'keep'], '替身：手里最小的死，老K 回到手里');
  B = fight([8], [K], [K], [K]); same([B.c[0].w, B.hand.length], ['lie', 1], '手里只剩老K，没人能替');
  B = fight([8], [[K, K]], [15, 0], [3]); same([B.c[0].w, B.c[1].w], ['lane', 'lane'], '没倒就用不着');
  // 红黑：混着颜色凑的只拿一样，真同花拿自己那一样，不会一次拿两样
  const flush = (rules, suits, traits = []) => { const B = blank(rules); suits.forEach((s, l) => { const i = card(B, 'lane', 6, s, traits[l] || 0); Object.assign(B.lane[l], { us: [i], pool: 6, max: 6 }) }); card(B, 'rest', K, 3); B.lane[4].q = [foe(9, 2)]; return R.clash(B).filter(e => e.t === 'flush').map(e => e.s) };
  same([flush([], [0, 2, 0]), flush([2], [0, 2, 0]), flush([2], [1, 3, 3]), flush([2], [2, 2, 2]), flush([2], [3, 3, 3]), flush([2], [0, 0, 0]), flush([2], [0, 1, 2])], [[], [0], [1], [2], [3], [0], []], '红黑：黑的当黑桃，红的当红桃，真同花照旧');
  same([flush([], [0, 1, 0], [0, 4, 0]), flush([2], [0, 1, 2], [0, 4, 0]), flush([], [0, 1, 2], [4, 4, 4])], [[0], [0], [0, 1, 2, 3]], '花脸四种都算；有红黑时也能混着凑');
  // 命硬：头一回回手里，再倒就真死；叠在一起的别人照死；有替身的时候，他不替别人死（他还没回来）
  B = blank([]); const h = card(B, 'lane', 5, 1, 6), m = card(B, 'lane', 5, 0); card(B, 'rest', K, 3); Object.assign(B.lane[0], { us: [h, m], pool: 10, max: 10, foe: foe(1, 12) }); B.lane[4].q = [foe(2, 2)]; R.clash(B);
  same([B.c[h].w, B.c[h].used, B.hand, B.c[m].w, B.phase], ['hand', true, [h], 'dead', 'keep'], '命硬的回手里，叠着的那个死了'); R.advance(B); R.place(B, h, 1); B.lane[1].foe = foe(3, 9); B.lane[4].q.push(foe(4, 2)); R.clash(B); same(B.c[h].w, 'dead', '第二回就真死了');
  // 死的先后、炸死的
  B = blank([]); const a = card(B, 'lane', 9, 2), b = card(B, 'lane', 2, 0); card(B, 'rest', K, 3); Object.assign(B.lane[0], { us: [a], pool: 9, max: 9, foe: foe(1, 12) }); Object.assign(B.lane[2], { us: [b], pool: 2, max: 2 }); B.lane[1].foe = foe(3, 4, 2); B.lane[4].q = [foe(2, 2)]; R.clash(B);
  same([B.c[a].at, B.c[a].from, B.c[b].at, B.c[b].from, B.c[b].by], [0, '', 1, 'boom', 4], '谁先死记谁；炸死的另记');
});

part('升点', () => {
  const list = [[5, 0], [5, 1], [5, 2], [5, 3], [5, 9], [12, 5], [11, 4], [K, 4]], up = rules => { const B = blank(rules); return list.map(([r, kc]) => R.grown(B, card(B, 'rest', r, 0, 0, { kc }))) };
  same(up([]), [5, 5, 6, 7, 12, 12, 12, K], '砍倒两个升一点，多一个多一点，最高到 Q'); same(up([7]), [5, 7, 8, 9, 12, 12, 12, K], '有伯乐：砍倒一个就升两点，多一个多一点');
});

part('第一次玩的第一场：摆好的顺序', () => {
  const run = R.newRun(77, { first: true }), B = R.openBattle(run), hand = '♠4 ♦5 ♥6 ♣5 ♠2 ♥3 ♣K ♦2', names = (B, a) => a.map(i => name(B.c[i])).join(' '), at = n => B.hand.find(i => name(B.c[i]) === n);
  same(names(B, B.hand), hand, '开局手牌'); same(B.deck.length, 16, '牌堆'); ok(B.deck.slice(-6).every(i => B.c[i].r !== K), '前六张没有老K', names(B, B.deck));
  same([0, 1].map(k => B.lane.map(a => [a.foe, ...a.q][k].r)), [[3, 5, 6, 9, 2], [4, 7, 5, 8, 6]], '前两排'); same(B.lane.map(a => a.q[1] ? a.q[1].r : 0), [3, 2, 0, 0, 0], '第三排');
  ok(B.lane.every(a => [a.foe, ...a.q].every(e => e.k === 0 && !e.boss && e.hp === e.r)), '都是普通怪');
  ['♠4', '♦5', '♥6', '♣K'].forEach((n, l) => R.place(B, at(n), l)); const pv = R.preview(B);
  same(pv.runs, [[0, 1, 2, 'us']], '4-5-6 是顺子'); same(pv.lane.slice(0, 3).map(p => [p.foe.die, p.us.hp]), [[true, 4], [true, 5], [true, 6]], '三路先出手全砍死，不挨打');
  R.clash(B); same(B.lane[3].pool, 4, '老K 剩 4 点'); same(B.lane.slice(0, 4).map((_, l) => R.stayOdds(B, l)), [1, 0, 0, 5].map(bad => ({ n: 7, bad, now: false })), '顺子那三路几乎砍不死，老K 多半会死');

  const other = R.openBattle(R.newRun(78, { first: true })); same(names(other, other.hand), hand, '换种子也一样');
  const plain = R.openBattle(R.newRun(77)); ok(names(plain, plain.hand) !== hand, '不是第一次玩就随机了');
  run.f = 1; ok(JSON.stringify(R.openBattle(run).lane.map(a => a.foe.r)) !== '[3,5,6,9,2]', '第二场就随机了'); run.f = 0;
  same(winNow(run).loot.length, 3, '能抓的只有三张'); same(R.offer(run).map(c => name(c) + R.TRAIT[c.t].name).sort(), ['♠9', '♥3双刀', '♦5快手'].sort(), '第一次抓俘虏固定这三张');
});

part('梅花A：固定站在中间那路第二个', () => {
  for (let q = 0; q < 500; q++) {
    const run = R.newRun(q); run.f = 3; const B = R.openBattle(run), all = B.lane.map(a => [a.foe, ...a.q]), e = all[2][1];
    same(all.map(a => a.length), [3, 3, 2, 2, 2], '十一张加他'); ok(e.boss && e.k === 2 && e.r === 0 && e.hp === e.max && e.hp > K, '他在中间第二个', e);
    same(all.flat().filter(x => x.boss).length, 1, '就他一个'); same([B.loot.length, B.foeN], [11, 12], '抓不到他');
  }
  for (let f = 0; f < 3; f++) { const run = R.newRun(9); run.f = f; ok(!R.openBattle(run).lane.some(a => [a.foe, ...a.q].some(e => e && e.boss)), '前三场没有他') }
});

part('梅花A：没人挡就咬，咬完不走；不够咬就吞掉剩得最多的一路；砍倒他才算赢', () => {
  const pose = (deck, hand, rest, lanes, hp = 26) => {
    const B = blank(), put = (w, list) => list.map(v => card(B, w, v, 0)); B.deck = put('deck', deck); B.hand = put('hand', hand); put('rest', rest);
    lanes.forEach((v, l) => { if (v) Object.assign(B.lane[l], { us: put('lane', [].concat(v)), pool: [].concat(v).reduce((a, b) => a + b), max: 99 }) }); B.lane[2].foe = foe(1, 0, 2, hp); return B;
  };
  const left = B => ['deck', 'hand', 'rest', 'lane'].map(w => B.c.filter(c => c.w === w).map(c => c.r)), go = (...a) => { const B = pose(...a), pv = R.preview(B), ev = R.clash(B); same(pv.bites, ev.filter(e => e.t === 'bite').reduce((n, e) => n + e.cards.length, 0), '预览说的张数'); return B };
  let B = go([2, 3, 4, 5, 6, 2, 3, 4], [K], [], [9]); same([left(B), B.lane[2].foe.hp, B.phase], [[[2, 3], [K], [], [9]], 26, 'keep'], '26 点咬六张，全从牌堆咬，咬完还在');
  B = go([2, 3], [4, 9, K], [5, 6], [8]); same([left(B), B.phase], [[[], [], [5], [8]], 'lost'], '牌堆、手里、歇着的挨着咬，手里和歇着的先咬大的；老K 没了就输');
  B = go([2, 3], [K], [], [5, 0, 0, [4, 4], 6]); same([left(B), B.lane.map(a => a.pool), B.phase, B.deadN], [[[], [], [], [5, 6]], [5, 0, 0, 0, 6], 'lost', 5], '不够六张，吞掉剩得最多的一路（四路被扫掉 2，剩 6，和五路一样多，先吞左边的）');
  B = go([], [], [], [0, 0, [9, 9, 9], 0, K]); same([B.phase, B.lane[2].foe, B.lane[2].pool, left(B)[3]], ['won', null, 1, [9, 9, 9, K]], '三张 9 叠着砍倒他：赢了');
  B = go([], [], [2], [0, 0, 0, 0, K], 6); same([B.phase, left(B)], ['lost', [[], [], [], []]], '老K 在场上被一口吞了，不倒下，直接没了');
  const r = R.rng(17); let stay = 0, gulp = 0;
  for (let q = 0; q < 4000 && bad() < 30; q++) {
    const A = rndB(r), l = r.n(5); Object.assign(A.lane[l], { us: [], pool: 0, max: 0, foe: foe(999, 0, 2, 1 + r.n(26)) }); A.c.forEach(c => { if (c.w === 'lane' && !A.lane.some(a => a.us.includes(A.c.indexOf(c)))) c.w = 'dead' });
    if (r.n(2)) { A.deck.splice(r.n(3)).forEach(i => A.c[i].w = 'dead'); A.hand.splice(r.n(2)).forEach(i => A.c[i].w = 'dead') } // 牌少一点，才吞得着
    rndPlace(A, r); if (A.lane[l].us.length || A.lane.some((a, k) => k !== l && a.foe && a.foe.boss)) continue; const hp = A.lane[l].foe.hp, X = copy(A), ev = R.clash(A), e = ev.find(e => e.t === 'bite' && e.lane === l);
    ok(A.phase !== 'won' && A.lane[l].foe && A.lane[l].foe.hp === hp, '他还站在那儿，没赢'); same(e.n, Math.ceil(hp / (X.rules.includes(12) ? 8 : 5)), '咬几张'); stay++;
    const field = A.lane.some(a => a.us.length), more = ['deck', 'hand', 'rest'].some(w => A.c.some((c, i) => c.w === w && !ev.some(x => (x.t === 'save' || x.t === 'carry') && x.i === i))), g = e.cards.some(x => x.from === 'lane'); gulp += g;
    if (e.cards.length < e.n && !g) ok(!field && !more, '没咬够又没吞，就是一张都不剩了', [field, more]); if (g) ok(!more, '别处还有，就不吞场上的');
  }
  ok(gulp > 200, '吞的也要碰到', gulp); return `${stay} 次没人挡，其中吞掉一路 ${gulp} 次`;
});

part('梅花A 一倒，别的怪全跑，当场就赢', () => {
  const B = blank(), put = (w, v, s) => card(B, w, v, s), us = (l, v, s = 0) => { const i = put('lane', v, s); B.lane[l].us.push(i); B.lane[l].pool += v; B.lane[l].max += v; return i };
  const deck = [2, 3, 4, 5].map(v => put('deck', v, 1)); B.deck = deck.slice(); B.hand = [put('hand', 6, 1)]; const k = put('lie', K, 2); B.lane[4].lie = [k]; B.c[k].by = 9;
  us(0, 3, 3); us(1, 7); us(1, 7, 1); us(2, 9); us(2, 9, 1); us(2, 9, 2);
  B.lane[0].foe = foe(1, 8); B.lane[1].foe = foe(2, 11, 2); B.lane[2].foe = foe(3, 0, 2, 26); B.lane[3].foe = foe(4, 10); B.lane[4].foe = foe(5, 12); B.lane[0].q = [foe(6, 4)]; B.lane[3].q = [foe(7, 5), foe(8, 6)];
  const pv = R.preview(B), ev = R.clash(B), of = t => ev.filter(e => e.t === t);
  same([B.phase, pv.win, pv.bites, of('bite').length, of('splash').length], ['won', true, 0, 0, 0], '赢了，没人挡的两路也没咬着，炮仗也没炸');
  same(of('flee').map(e => e.foes), [[1, 6, 4, 7, 8, 5]], '剩下的都跑了：砍伤的、没人挡的、排队的');
  same(pv.lane.map(p => [p.foe.hp, !!p.foe.die, !!p.foe.flee]), [[5, false, true], [0, true, false], [0, true, false], [10, false, true], [12, false, true]], '预览也这么说');
  same([of('die').map(e => B.c[e.i].r), of('carry').map(e => e.i), B.c[k].w, B.deck], [[3], [k], 'rest', deck], '这一下里打输的照样死；躺着的老K 抬回来；牌堆没动');
  const C = blank(); C.hand = [card(C, 'hand', K, 0)]; const i = card(C, 'lane', 9, 0); Object.assign(C.lane[1], { us: [i], pool: 9, max: 9, foe: foe(1, 5) }); C.lane[2].foe = foe(2, 0, 2, 26); R.clash(C);
  same([C.phase, !!C.lane[2].foe], ['lost', true], '砍倒的不是他，就没人跑；没人挡，他把手里的老K 吃了');
});

// 清空对面，白赢一场
function winNow(run) { const B = R.openBattle(run); for (const a of B.lane) { a.foe = null; a.q = [] } R.clash(B); return R.finish(run, B) }
// 抓一次俘虏，挑第 k 张
function capture(run, k) {
  same(run.stage, 'loot', '还在抓'); const o = R.offer(run), mine = run.cards.map(c => c.id);
  same([o.length, new Set(o.map(c => c.id)).size, new Set(o.map(c => name(c) + c.t)).size], [3, 3, 3], '亮三张，不重复，看着也不一样'); ok(!o.some(c => mine.includes(c.id)), '抓过的不再亮'); ok(o.some(c => c.t) || !run.loot.some(c => c.t && !mine.includes(c.id)), '还有带本事的，就至少亮一张');
  same(R.offer(run), o, '刷新网页还是这三张'); same(R.offer(run, run.loot), o, '把名单传进去也一样');
  ok(R.take(run, o[k]) && run.cards.some(c => c.id === o[k].id), '归队了'); return o[k];
}
// 拿牌换规矩：先试各种换不成的，再真换
function trade(run, seed) {
  same(run.stage, 'camp', '第二场打完换规矩');
  const ids = R.camp(run), id = ids[seed % 3], cost = R.RULE[id].cost, list = run.cards.filter(c => c.r !== K).sort((a, b) => b.r - a.r), king = run.cards.find(c => c.r === K), was = JSON.stringify(run), n = run.cards.length;
  same([ids.length, new Set(ids).size, R.camp(run)], [3, 3, ids], '亮三条不重复，刷新还是这三条');
  same(R.pay(run, id, [king.id, ...list.map(c => c.id)]), false, '老K 不能交'); same(R.pay(run, id, []), false, '不够不行'); same(R.pay(run, id, Array(4).fill(list[0].id)), false, '一张不能当几张');
  same(R.pay(run, id, [99999]), false, '没有的牌不行'); same(R.pay(run, 99, list.map(c => c.id)), false, '没有的规矩不行'); ok(JSON.stringify(run) === was, '没换成就什么都不变');
  if (seed % 4 === 0) return R.next(run); // 有时候不换
  const use = []; let sum = 0; for (const c of list) if (sum < cost) { use.push(c.id); sum += c.r }
  ok(R.pay(run, id, use), '够了就换'); same([run.rules, run.cards.length, run.dead.length], [[id], n - use.length, use.length], '交出去的没了'); ok(run.dead.every(d => d.how === 'fire'), '记着是交出去的');
}
part('一场接一场：收场、抓俘虏、拿牌换规矩、加冕', () => {
  for (let seed = 1; seed <= 200 && bad() < 30; seed++) {
    const run = R.newRun(seed); same([run.seed, run.first, run.f, run.stage, run.dead, run.rules, run.won], [seed, false, 0, 'fight', [], [], false], '开局');
    same([run.cards.length, run.cards.filter(c => c.r === K).length, new Set(run.cards.map(c => c.id)).size], [24, 4, 24], '二十四张，四张老K，每张一个号');
    for (let f = 0; f < 4; f++) {
      same([run.f, run.stage], [f, 'fight'], '第几场'); const n = run.cards.length, { loot } = winNow(run), times = [1, 3, 3, 0][f];
      same(loot.length, [12, 13, 14, 11][f], '能抓的有几张'); same(R.picks(run), times, '能抓几次');
      ok(loot.every(c => c.caught && c.r >= 2 && c.r <= 12 && !run.cards.some(o => o.id === c.id)), '俘虏的号不能和自己人重');
      for (let p = 0; p < times; p++) capture(run, p % 3); if (!times) R.next(run);
      same(run.cards.length, n + times, '多了几张'); if (f === 1) trade(run, seed);
    }
    same([run.stage, run.won, run.f], ['end', true, 3], '打赢梅花A，一章完'); same(copy(run), run, 'run 能存成 JSON');
    const five = R.heirs(run), least = Math.min(...five.map(c => c.r)), rest = run.cards.filter(c => c.r !== K && !five.includes(c)), q = run.cards.find(c => c.id === five[seed % 5].id), was = q.r;
    ok(five.length === 5 && rest.length && rest.every(c => c.r <= least) && five.every((c, i) => c.r !== K && (!i || c.r <= five[i - 1].r)), '活下来的小兵里最大的五个', five.map(name));
    same([R.crown(run, rest[0].id), R.crown(run, run.cards.find(c => c.r === K).id), R.crown(run, 99999)], [false, false, false], '别人不能戴'); same([R.crown(run, q.id), q.r, q.was, R.crown(run, q.id), R.heirs(run)], [true, K, was, false, []], '只加一次');
  }
});
part('输了怎么收场', () => {
  const run = R.newRun(3), B = R.openBattle(run); same([R.crown(run, run.cards[1].id), R.heirs(run)], [false, []], '没打赢不能加冕');
  while (!over(B)) { if (B.phase === 'keep') R.advance(B); for (const a of B.lane) if (!a.foe) a.foe = foe(1, K); R.clash(B) } // 一直来新怪，咬到老K 死光
  const end = R.finish(run, B), was = JSON.stringify(run); same([run.stage, run.won, run.cards.filter(c => c.r === K).length, end.loot], ['end', false, 0, []], '老K 死光就输');
  ok(run.dead.length === end.dead.length && run.dead.every(d => d.f === 0 && d.r >= 2 && d.how === 'bite' && d.by >= 2), '死的都记下来：第几场、怎么死的、被几点的弄死的', run.dead[0]);
  R.finish(run, B); ok(JSON.stringify(run) === was, '收场点两下也只算一次');
});
part('家里人少就多抓一个；死的先后记对；顺子同花一回合只算一次', () => {
  for (const [size, more] of [[12, 0], [11, 1], [4, 1]]) for (let f = 0; f < 4; f++) {
    const run = R.newRun(3); run.f = f; run.cards = run.cards.slice(0, size); run.stage = 'loot'; run.loot = Array.from({ length: 12 }, (_, k) => ({ id: 900 + k, r: 3, s: k % 4, t: k % 7, up: 0, kills: 0, caught: true })); const n = [1, 3, 3, 0][f];
    same(R.picks(run), n && n + more, '打完剩 ' + size + ' 张'); if (!n) continue; for (let p = 0; p < n + more; p++) { same(R.picks(run), n + more, '抓着抓着不能变'); ok(run.stage === 'loot' && R.take(run, R.offer(run)[0]), '还能抓') } ok(run.stage !== 'loot', '抓够了就往下走');
  }
  const run = R.newRun(5), B = R.openBattle(run); B.phase = 'place'; const kings = B.c.map((c, i) => i).filter(i => B.c[i].r === K); // 四个老K 倒着的次序死
  kings.slice().reverse().forEach((i, k) => { Object.assign(B.c[i], { w: 'dead', by: 5, how: 'cut', from: '', at: k }) }); B.phase = 'lost'; R.finish(run, B); same(run.dead.map(d => d.s), kings.slice().reverse().map(i => B.c[i].s), '按死的先后记，最后一个就是最后没的');
  const W = blank([]); for (let l = 0; l < 5; l++) { const i = card(W, 'lane', l + 2, 3); Object.assign(W.lane[l], { us: [i], pool: l + 2, max: l + 2 }) } card(W, 'rest', K, 0); W.lane[0].q = [foe(9, 2)]; const ev = R.clash(W); same([ev.filter(e => e.t === 'flush').length, ev.filter(e => e.t === 'run').length, W.stat.flush, W.stat.run, W.more], [3, 3, 1, 1, 1], '五路连着，报三回，只记一次');
});

part('升点写回去、统计写回去', () => {
  const run = R.newRun(4), B = R.openBattle(run), at = r => B.c.findIndex(c => c.r === r), [five, king, two] = [5, K, 2].map(at), id = B.c[five].id;
  for (const a of B.lane) { a.foe = null; a.q = [] }
  B.c[five].kc = 3; B.c[king].kc = 4; Object.assign(B.c[two], { w: 'dead', by: 7, how: 'cut' }); B.deck = B.deck.filter(x => x !== two); B.hand = B.hand.filter(x => x !== two); B.deadN = 1;
  R.clash(B); const end = R.finish(run, B), c = run.cards.find(x => x.id === id), d = run.dead[0];
  same(end.ups, [{ id, from: 5, to: 7 }], '升两点'); same([c.r, c.up, c.kills], [7, 2, 3], '记在牌上'); same([run.cards.find(x => x.id === B.c[king].id).r, run.cards.length], [K, 23], '老K 不升，死的没了');
  same([end.dead.length, d.by, d.f, d.how], [1, 7, 0, 'cut'], '谁弄死的'); same([run.stat.won, run.stat.rnd], [1, 1], '统计');
});

part('给人看的字：短，不出现不该有的词；不用 Math.random；浏览器里直接能用', () => {
  same([R.RULE.length, R.TRAIT.length], [13, 7], '条数'); R.RULE.forEach((q, k) => { same(q.id, k, '编号'); ok(Number.isInteger(q.cost) && q.cost >= 6 && q.cost <= 18, '价钱', q) });
  for (const q of [...R.RULE, ...R.TRAIT.slice(1)]) ok(q.name && q.text && [...q.text].length <= 24 && !/旗|下注|赌|提现/.test(q.name + q.text), '规矩和本事的说明', [q.name, q.text, [...(q.text || '')].length]);
  const src = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), window = {}, page = vm.createContext({ window }); // 只有 window，没有 require 和 module
  for (const f of ['rules.js', 'bot.js']) { ok(!/Math\.random/.test(src(f)), f + ' 里不能用 Math.random'); vm.runInContext(src(f), page) }
  const { Rules, Bot } = window, B = Rules.openBattle(Rules.newRun(1)); Bot.seed(1); ok(over(Bot.fight(B, 3)), '只有 window 也能从头打到尾');
});
done();
