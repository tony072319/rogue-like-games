'use strict';
// 规则的测试：node rules.test.js。不用测试框架，有一条不过就以 1 退出
const fs = require('fs'), path = require('path'), R = require('../rules.js'), { blank, card, foe, rndB, rndRun, rndPlace, rndKeep, copy, mix } = require('./rnd.js');
let fails = 0, checks = 0; const say = {};
const ok = (c, name, more) => { checks++; if (c) return true; fails++; say[name] = (say[name] || 0) + 1; if (say[name] <= 3) console.log(`  ✗ ${name}${more === undefined ? '' : '：' + JSON.stringify(more).slice(0, 900)}`); return false };
const same = (a, b, name) => ok(JSON.stringify(a) === JSON.stringify(b), name, { 得到: a, 应该: b });
const part = (name, f) => { const t = Date.now(), a = fails, note = f(); console.log(`${fails > a ? '✗' : '✓'} ${name}${note ? '：' + note : ''}（${Date.now() - t} 毫秒）`) };
const S = '♠♥♣♦', K = 13;

part('真实局面的五种摆法（reports 里写的那个）', () => {
  const pose = () => {
    const B = blank(), id = {}; for (let s = 0; s < 4; s++) for (const r of [K, 2, 3, 4, 5, 6]) id[S[s] + (r === K ? 'K' : r)] = card(B, 'deck', r, s);
    const put = (n, w) => { B.c[id[n]].w = w; return id[n] };
    for (const n of ['♥4', '♣4', '♠5', '♠3', '♦6', '♦2']) B.hand.push(put(n, 'hand'));
    Object.assign(B.lane[0], { us: [put('♠K', 'lane')], pool: 8, max: 13 }); B.lane[2].lie = [put('♥K', 'lie')];
    B.deck = B.c.map((c, i) => i).filter(i => B.c[i].w === 'deck'); B.rnd = 2;
    [0, 10, 8, 6, 0].forEach((r, l) => { if (r) B.lane[l].foe = foe(l, r) });[7, 5, 9, 4, 6].forEach((r, l) => B.lane[l].q.push(foe(10 + l, r))); return { B, id };
  };
  const want = [ // 摆法，当场死几张（老K 真没了也算一张），其中自己上场的死几张，老K 救没救回来
    ['红桃4 一个人去救', { '♥4': 2 }, 6, 1, false], ['两张 4 叠着去救', { '♥4': 2, '♣4': 2 }, 7, 2, false],
    ['二路 5、三路 4+4、四路 3', { '♠5': 1, '♥4': 2, '♣4': 2, '♠3': 3 }, 2, 2, true], ['二路 3、三路 4+4、四路 5', { '♠3': 1, '♥4': 2, '♣4': 2, '♠5': 3 }, 1, 1, true],
    ['二路 6、三路 5、四路 4+4，不管老K', { '♦6': 1, '♠5': 2, '♣4': 3, '♥4': 3 }, 1, 0, false]];
  for (const [name, plan, dead, ours, saved] of want) {
    const { B, id } = pose(); for (const n in plan) { same(R.canPlace(B, id[n], plan[n]), '', name + ' 能放'); R.place(B, id[n], plan[n]) }
    const pv = R.preview(B); same(pv.lane[2].save, saved ? id['♥K'] : null, name + ' 预览说救不救得回'); R.clash(B);
    same(B.deadN, dead, name + ' 当场死几张'); same(Object.keys(plan).filter(n => B.c[id[n]].w === 'dead').length, ours, name + ' 上场的死几张'); same(B.c[id['♥K']].w, saved ? 'rest' : 'dead', name + ' 老K');
  }
});

part('一万个局面：预览和真打一致，预览不动 B，也不泄露牌堆顺序', () => {
  const r = R.rng(11); let blocked = 0, bitten = 0, saved = 0;
  for (let q = 0; q < 10000; q++) {
    const B = rndB(r); rndPlace(B, r); const was = JSON.stringify(B), pv = R.preview(B); if (!ok(JSON.stringify(B) === was, '预览改动了 B')) return;
    const B2 = copy(B); mix(r, B2.deck); if (!same(R.preview(B2), pv, '牌堆换个顺序，预览应该一样')) return;
    const A = copy(B), ev = R.clash(A), bite = ev.filter(e => e.t === 'bite'), died = A.c.map((c, i) => i).filter(i => A.c[i].w === 'dead' && B.c[i].w !== 'dead');
    B.lane.forEach((b, l) => {
      const a = A.lane[l], p = pv.lane[l], d = ev.find(e => e.t === 'duel' && e.lane === l), z = bite.find(e => e.lane === l), sv = ev.filter(e => e.t === 'save' && e.lane === l).map(e => e.i), gn = ev.filter(e => e.t === 'gone' && e.lane === l).map(e => e.i);
      same([p.us.hp, p.us.die], [a.pool, b.us.length > 0 && !a.us.length], '这一路自己剩几点、死不死');
      if (d) { blocked++; same([p.foe.hp, p.foe.die, p.first, p.bite], [a.foe ? a.foe.hp : 0, !a.foe, d.first, 0], '对面剩几点、谁先出手') }
      else { same([p.foe.hp, p.foe.die, p.first], [b.foe ? b.foe.hp : 0, false, null], '没人挡的那一路'); same(p.bite, z ? z.cards.length : 0, '咬几张') }
      same(p.save, sv.length ? sv[0] : null, '救不救得回老K'); same(p.gone, gn, '哪个老K 会没了'); saved += sv.length;
      same(p.splash, ev.filter(e => e.t === 'splash' && e.to === l).reduce((s, e) => s + e.dmg, 0), '被扫几点'); same(p.heal, ev.filter(e => e.t === 'heal' && e.lane === l).reduce((s, e) => s + e.to - e.from, 0), '回几点');
    });
    same(pv.runs, ev.filter(e => e.t === 'run').map(e => [...e.lanes, e.side]), '顺子'); same(pv.flush, ev.filter(e => e.t === 'flush').map(e => [...e.lanes, e.s]), '同花');
    same(pv.bites, A.stat.bite || 0, '一共咬几张'); bitten += pv.bites; ok(pv.dies.every(i => died.includes(i)), '说会死的真死了', { dies: pv.dies, died });
    ok(died.every(i => pv.dies.includes(i) || B.c[i].w === 'deck'), '没说会死却死了的，只能是牌堆里翻出来的', { dies: pv.dies, died }); same(pv.downs, ev.filter(e => e.t === 'down').map(e => e.i), '哪个老K 会倒下');
    if (pv.win) same(A.phase, 'won', '说赢就赢'); else if (A.phase === 'won') ok(pv.lose > 0, '没敢说赢，只能是老K 可能死光'); if (pv.lose === 1) same(A.phase, 'lost', '说输就输'); if (pv.lose === 0) ok(A.phase !== 'lost', '说不会输就不输');
    if (fails > 30) return;
  }
  return `挡住的 ${blocked} 路，咬死 ${bitten} 张，救回 ${saved} 个老K`;
});

part('咬到老K 的机会、输掉的机会：把老K 在牌堆里的位置全排一遍，真打一遍数出来', () => {
  const r = R.rng(12); let n = 0, mid = 0, lose = 0;
  for (let q = 0; q < 6000 && n < 1500; q++) {
    const B = rndB(r); if (!B.deck.length || B.deck.length > 8) continue; const ks = B.deck.filter(i => B.c[i].r === K), os = B.deck.filter(i => B.c[i].r !== K); if (!ks.length && r.n(4)) continue; n++;
    let all = 0, hit = 0, lost = 0; for (let m = 0; m < 1 << B.deck.length; m++) {
      let k = 0; for (let b = 0; b < B.deck.length; b++) k += m >> b & 1; if (k !== ks.length) continue; let a = 0, o = 0; const A = copy(B); A.deck = B.deck.map((_, b) => m >> b & 1 ? ks[a++] : os[o++]);
      const ev = R.clash(A); all++; hit += ev.some(e => e.t === 'bite' && e.cards.some(x => A.c[x.i].r === K)); lost += A.phase === 'lost' }
    const pv = R.preview(B); ok(Math.abs(pv.kingOdds - hit / all) < 1e-9, '咬到老K 的机会', { 算的: pv.kingOdds, 数的: hit / all }); ok(Math.abs(pv.lose - lost / all) < 1e-9, '输掉的机会', { 算的: pv.lose, 数的: lost / all });
    mid += pv.kingOdds > 0 && pv.kingOdds < 1; lose += pv.lose > 0 && pv.lose < 1; if (fails > 30) return;
  }
  ok(n >= 1000 && mid > 200, '数得够多', { n, mid }); return `${n} 个局面，其中拿不准会不会咬到的 ${mid} 个，拿不准输不输的 ${lose} 个`;
});

part('留不留：没露面的怪里，单挑能砍死这一路的有几张（一张一张真打一遍）', () => {
  const r = R.rng(13); let n = 0, some = 0;
  for (let q = 0; q < 4000; q++) {
    const B = rndB(r, 'keep'), un = R.unseen(B); B.lane.forEach((a, l) => {
      const o = R.stayOdds(B, l); if (!a.us.length) return same([o.n, o.bad], [0, 0], '没人的路');
      const cand = a.foe ? [a.foe] : !a.q.length ? [] : a.q[0].boss ? [a.q[0]] : un.filter(e => !e.boss); let bad = 0;
      for (const e of cand) { // 搬到第三路单挑；四路站个没怪的，免得算上独苗
        const T = blank(B.rules); T.c = copy(B.c); Object.assign(T.lane[2], { us: a.us.slice(), pool: a.pool, max: a.max, foe: copy(e) }); T.lane[3].us = [card(T, 'lane', 2, 0)]; T.lane[3].pool = T.lane[3].max = 2; R.clash(T); bad += !T.lane[2].us.length }
      same([o.n, o.bad, o.now], [cand.length, bad, !!a.foe], '能砍死这一路的张数'); n++; some += bad > 0 && bad < cand.length });
    const X = copy(B), hid = mix(r, X.lane.flatMap(a => a.q.filter(e => !e.boss))); for (const a of X.lane) a.q = a.q.map(e => e.boss ? e : hid.pop());
    same(R.unseen(X), un, '名单不能泄露顺序'); same(X.lane.map((_, l) => R.stayOdds(X, l)), B.lane.map((_, l) => R.stayOdds(B, l)), '留不留的数不能泄露顺序'); if (fails > 30) return;
  }
  return `${n} 路，其中拿不准的 ${some} 路`;
});

// 只看事件，把每一路、每张牌推一遍，要和 B 一样。顺便查：先后对不对、每一步说的数和推出来的一不一样
const RANK = { run: 0, flush: 0, duel: 1, splash: 2, heal: 3, tough: 4, subst: 5, die: 6, down: 6, bite: 7, save: 8, gone: 8, carry: 8, more: 9, won: 10, lost: 10 };
function replay(B, ev, A) {
  const c = copy(B.c), lane = copy(B.lane), pend = new Set(); let hand = B.hand.slice(), deck = B.deck.slice(), last = 0, cut = -1, phase = 'keep', more = 0; for (const a of lane) a.fell = [];
  const leave = a => { a.us.forEach(i => pend.add(i)); a.us = []; a.pool = 0 }; // 一路倒下：每张牌后面都得有个下场
  const end = (i, w) => { ok(pend.delete(i), '没倒下就有了下场', i); c[i].w = w };
  const lost = i => { c[i].w = 'dead'; hand = hand.filter(x => x !== i); deck = deck.filter(x => x !== i) };
  const on = {
    run: () => {}, flush: () => {},
    duel(e, a) {
      ok(e.lane > cut, '从左到右一路一路砍'); cut = e.lane; same([e.us.from, e.foe.from, e.cards], [a.pool, a.foe.hp, a.us], '砍之前的力气');
      same([e.us.to, e.foe.to], [Math.max(0, e.us.from - e.taken), Math.max(0, e.foe.from - e.dealt - e.boom)], '砍了多少、剩多少'); same([e.usDie, e.foeDie], [!e.us.to, !e.foe.to], '谁死');
      a.pool = e.us.to; a.foe.hp = e.foe.to; if (e.foeDie) { a.foe = null; for (const i of e.cards) c[i].kc++ } if (e.usDie) leave(a);
    },
    splash(e, a) { const b = lane[e.to]; ok(a.foe && a.foe.k === 2 && Math.abs(e.to - e.lane) === 1, '谁在扫'); same([e.from, e.left, e.die], [b.pool, Math.max(0, b.pool - e.dmg), b.pool <= e.dmg], '扫了几点'); b.pool = e.left; if (e.die) leave(b) },
    heal(e, a) { same(e.from, a.pool, '回血之前'); ok(e.to > e.from && e.to <= a.max, '回血'); a.pool = e.to },
    tough(e) { c[e.i].used = true; end(e.i, 'rest') },
    subst(e) { end(e.i, 'rest'); lost(e.by) },
    die(e) { end(e.i, 'dead') },
    down(e, a) { end(e.i, 'lie'); a.fell.push(e.i) },
    bite(e, a) { ok(!B.lane[e.lane].us.length, '有人挡就咬不着'); same([e.foe.hp, e.foe.r], [a.foe.hp, a.foe.r], '咬人的是谁'); ok(e.cards.length <= e.n, '咬几张'); for (const x of e.cards) { same(c[x.i].w, x.from, '从哪儿咬的'); lost(x.i) } a.foe = null },
    save(e, a) { ok(a.lie.includes(e.i) && a.us.includes(e.by), '拖他回来的人站在那条路上'); c[e.i].w = 'rest' },
    gone(e, a) { ok(a.lie.includes(e.i), '本来就躺着'); c[e.i].w = 'dead' },
    carry(e, a) { c[e.i].w = 'rest'; a.fell = a.fell.filter(i => i !== e.i) },
    more(e) { more = e.n }, won() { phase = 'won' }, lost() { phase = 'lost' },
  };
  for (const e of ev) { ok(RANK[e.t] >= last, '事件的先后', ev.map(x => x.t)); last = RANK[e.t]; on[e.t](e, lane[e.lane]) }
  same(pend.size, 0, '倒下的都有下场'); same(phase, A.phase, '胜负'); if (phase === 'keep') same(more, A.more, '下回合多摸');
  same(lane.map(a => [a.us, a.pool, a.foe && a.foe.hp, a.fell]), A.lane.map(a => [a.us, a.pool, a.foe && a.foe.hp, a.lie]), '每一路'); same(c.map(x => [x.w, x.kc, x.used]), A.c.map(x => [x.w, x.kc, x.used]), '每张牌');
  same(deck, A.deck, '牌堆'); same(hand.sort(), A.hand.slice().sort(), '手牌');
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
  const all = (h, d, ws, N) => [h, d, ws, N.map(a => [a.us, a.pool, a.foe, a.q])]; same(all(hand, deck, w, lane), all(A.hand, A.deck, A.c.map(c => c.w), A.lane), '翻牌之后'); same(A.phase, 'place', '该摆牌了');
}
part('只看事件就能还原每一路、每张牌', () => {
  const r = R.rng(14), cnt = {}, count = ev => { for (const e of ev) cnt[e.t] = (cnt[e.t] || 0) + 1 };
  for (let q = 0; q < 10000 && fails < 30; q++) {
    const B = rndB(r, 'keep'), A = copy(B); rndKeep(A, r); const back = A.back, e1 = R.advance(A); count(e1); replayAdvance(B, e1, A, back);
    rndPlace(A, r); const mid = copy(A), e2 = R.clash(A); count(e2); replay(mid, e2, A);
  }
  for (const k of [...Object.keys(RANK), 'back', 'foe', 'draw', 'full']) ok(cnt[k] > 50, '每种事件都要碰到', { [k]: cnt[k] || 0 });
  return Object.entries(cnt).map(([k, v]) => k + ' ' + v).join('，');
});

part('边角：随手打一万场都能打完；不出牌、只剩一张老K、手牌满、牌堆空都不卡住', () => {
  const r = R.rng(15), end = { won: 0, lost: 0 }; let most = 0, sum = 0, full = 0, dry = 0;
  const go = (run, place, keep) => { const B = R.openBattle(run); let g = 0; while (B.phase !== 'won' && B.phase !== 'lost') { if (++g > 200) { ok(false, '打了两百回合还没完', run); break } if (B.phase === 'keep') { keep && rndKeep(B, r); full += R.advance(B).some(e => e.t === 'full'); dry += !B.deck.length } place && rndPlace(B, r); ok(B.hand.length <= 10, '手牌最多十张', B.hand.length); R.clash(B) } end[B.phase]++; most = Math.max(most, B.rnd); sum += B.rnd; return B };
  for (let q = 0; q < 10000 && fails < 30; q++) go(rndRun(r), 1, 1); const note = `平均 ${(sum / 10000).toFixed(1)} 回合，最多 ${most} 回合，赢 ${end.won} 输 ${end.lost}，手满 ${full} 次，牌堆空着翻牌 ${dry} 次`;
  for (let q = 0; q < 500; q++) { const run = R.newRun(q); run.f = q % 4; const B = go(run, 0, 0); ok(B.rnd <= 4, '不出牌最多四回合就完', B.rnd); same(B.stat.duel || 0, 0, '不出牌就没有砍') }
  for (let q = 0; q < 500; q++) { const run = R.newRun(q); run.f = q % 4; run.cards = run.cards.filter(c => c.r === K).slice(0, 1); const B = go(run, q % 2, q % 3 === 0); same(B.phase === 'lost', !B.c.some(c => c.w !== 'dead'), '只剩一张老K：他死了才算输') }
  ok(full > 100 && dry > 100, '手满和牌堆空都碰到了', { full, dry }); return note;
});

part('存成 JSON 再读回来接着打，和没存过一样；同一个种子两次开同一场也一样', () => {
  const r = R.rng(16); for (let q = 0; q < 1500 && fails < 30; q++) {
    const run = rndRun(r); let run2 = copy(run); const was = JSON.stringify(run); let A = R.openBattle(run), B = R.openBattle(run2); same(JSON.stringify(run), was, '开场不该改动 run'); same(A, B, '两次开同一场'); same(copy(B), B, 'B 里不能有存不进 JSON 的东西');
    const s = r.n(1e9), ra = R.rng(s), rb = R.rng(s); while (A.phase !== 'won' && A.phase !== 'lost') { if (A.phase === 'keep') { rndKeep(A, ra); rndKeep(B, rb); B = copy(B); same(R.advance(A), R.advance(B), '翻牌') } rndPlace(A, ra); rndPlace(B, rb); B = copy(B); same(R.clash(A), R.clash(B), '开打'); same(A, B, '打完一回合'); if (fails > 30) return }
    run.stage = run2.stage = 'fight'; run2 = copy(run2); const a = R.finish(run, A), b = R.finish(run2, copy(B)); same(a, b, '收场'); same(run, run2, '收场之后的 run');
    if (run.stage === 'loot') { run2 = copy(run2); same(R.offer(run, a.loot), R.offer(run2, b.loot), '亮的三张俘虏') } }
  const seen = new Set(); for (let q = 0; q < 300; q++) { const B = R.openBattle(R.newRun(q)); seen.add(JSON.stringify([B.hand, B.lane.map(a => a.foe.r)])) } ok(seen.size > 295, '换个种子就该不一样', seen.size);
  const a = R.newRun(5); a.f = 1; const b = R.newRun(5); b.f = 2; ok(JSON.stringify(R.openBattle(a).deck) !== JSON.stringify(R.openBattle(b).deck), '第二场和第三场牌序不该一样');
});

part('怎么摆：叠、收回、撤', () => {
  const B = blank([]), a = card(B, 'hand', 5, 0), b = card(B, 'hand', 5, 1), c = card(B, 'hand', 6, 2), d = [3, 0, 1, 2].map(s => card(B, 'hand', 5, s)); B.hand = [a, b, c, ...d]; const lane = B.lane[1];
  same(R.place(B, a, 1), true, '放得下'); same(R.canPlace(B, c, 1), 'rank', '差一点叠不上'); same(R.canPlace(B, a, 2), 'phase', '已经上场的不能再放'); same(R.place(B, c, 1), false, '叠不上就放不下'); R.place(B, b, 1); same([lane.pool, lane.max, lane.us, lane.fresh], [10, 10, [a, b], [a, b]], '力气加起来');
  R.place(B, d[0], 1); R.place(B, d[1], 1); same(R.canPlace(B, d[2], 1), 'full', '一路最多四张'); same(R.unplace(B, a), [a], '收回'); same([lane.us, lane.pool, B.c[a].w, B.hand.includes(a)], [[b, d[0], d[1]], 15, 'hand', true], '收回之后');
  lane.fresh = [d[1]]; same(R.unplace(B, b), [], '以前放的收不回来'); B.phase = 'keep'; same([R.canPlace(B, c, 3), R.unplace(B, d[1])], ['phase', []], '不是摆牌的时候'); same(R.clash(B), [], '没翻牌不能开打');
  same([R.retreat(B, 3), B.back], [false, -1], '没人的路撤不了'); R.retreat(B, 1); same(B.back, 1, '定了撤这路'); R.retreat(B, -1); same(B.back, -1, '又改主意'); R.retreat(B, 1); R.advance(B); same([lane.us, lane.pool, B.c[b].w, B.back], [[], 0, 'rest', -1], '撤下来歇着');
  // 拜把：最下面那张定点数。它一走，差太多的也得跟着回手里
  const P = blank([1]), [x, y, z] = [5, 4, 6].map(r => { const i = card(P, 'hand', r, 0); P.hand.push(i); return i }); R.place(P, x, 0); R.place(P, y, 0); R.place(P, z, 0); same(P.lane[0].pool, 15, '差一点也能叠'); same(R.unplace(P, x), [x, z], '收回最下面那张'); same([P.lane[0].us, P.lane[0].pool, P.hand.slice().sort()], [[y], 4, [x, z]], '剩下的还合规矩');
  // 哀兵、人海：上场时多几点
  const Q = blank([3, 9]), i = card(Q, 'hand', 5, 0); Q.hand = [i]; Q.deadN = 9; for (let k = 0; k < 21; k++) Q.deck.push(card(Q, 'deck', 2, 0)); same(R.value(Q, i), 11, '5 点加 4 加 2'); R.place(Q, i, 0); same([Q.lane[0].pool, Q.lane[0].max], [11, 11], '上场的点数'); R.unplace(Q, i); same([Q.lane[0].pool, Q.lane[0].max], [0, 0], '收回也一样减');
});

part('升点', () => {
  const B = blank([]); [0, 1, 2, 3, 9].forEach(k => card(B, 'rest', 5, 0, 0, { kc: k })); card(B, 'rest', 12, 0, 0, { kc: 5 }); card(B, 'rest', 11, 0, 0, { kc: 4 }); card(B, 'rest', K, 0, 0, { kc: 4 });
  same(B.c.map((_, i) => R.grown(B, i)), [5, 5, 6, 7, 12, 12, 12, 13], '砍倒两个升一点，多一个多一点，最高到 Q');
});

part('第一次玩的第一场：摆好的顺序', () => {
  const run = R.newRun(77, { first: true }), B = R.openBattle(run), nm = i => S[B.c[i].s] + (B.c[i].r === K ? 'K' : B.c[i].r);
  same(B.hand.map(nm).join(' '), '♠4 ♦5 ♥6 ♣5 ♠2 ♥3 ♣K ♦2', '开局手牌'); same(B.lane.map(a => a.foe.r), [3, 5, 6, 9, 2], '第一排'); same(B.lane.map(a => a.q[0].r), [4, 7, 5, 8, 6], '第二排'); same(B.lane.map(a => a.q[1] ? a.q[1].r : 0), [3, 2, 0, 0, 0], '第三排');
  ok(B.lane.every(a => [a.foe, ...a.q].every(e => e.k === 0 && !e.boss && e.hp === e.r)), '都是普通怪'); ok(B.deck.slice(-6).every(i => B.c[i].r !== K), '前六张没有老K', B.deck.slice(-6).map(nm)); same(B.deck.length, 16, '牌堆');
  for (const [i, l] of [[0, 0], [1, 1], [2, 2], [6, 3]]) R.place(B, i === 6 ? B.hand.find(x => B.c[x].r === K) : B.hand.find(x => nm(x) === ['♠4', '♦5', '♥6'][i]), l); const pv = R.preview(B); same(pv.runs, [[0, 1, 2, 'us']], '4-5-6 是顺子'); same(pv.lane.slice(0, 3).map(p => [p.foe.die, p.us.hp]), [[true, 4], [true, 5], [true, 6]], '三路先出手全砍死，不挨打');
  R.clash(B); same(B.lane[3].pool, 4, '老K 剩 4 点'); const o = R.stayOdds(B, 3); ok(o.n === 7 && o.bad >= 4, '名单里多半能砍死他', o);
  const other = R.openBattle(R.newRun(78, { first: true })); same(other.hand.map(nm), B.c.length && ['♠4', '♦5', '♥6', '♣5', '♠2', '♥3', '♣K', '♦2'], '换种子也一样'); run.f = 1; ok(R.openBattle(run).lane.some((a, l) => a.foe.r !== [3, 5, 6, 9, 2][l]), '第二场就随机了');
  run.f = 0; const D = R.openBattle(run); for (const a of D.lane) { a.foe = null; a.q = [] } R.clash(D); const f = R.finish(run, D), three = R.offer(run, f.loot).map(c => S[c.s] + c.r + ' ' + c.t).sort(); same(three, ['♠9 0', '♥3 3', '♦5 1'].sort(), '第一次抓俘虏固定这三张');
  const plain = R.openBattle(R.newRun(77)); ok(JSON.stringify(plain.lane) !== JSON.stringify(B.lane), '不是第一次玩就全随机');
});

part('梅花A：固定在中间那路最后一个来', () => {
  for (let q = 0; q < 500; q++) { const run = R.newRun(q); run.f = 3; const B = R.openBattle(run), all = B.lane.map(a => [a.foe, ...a.q]); same(all.map(a => a.length), [3, 3, 3, 3, 3], '十四张加他'); const e = all[2][2]; ok(e.boss && e.k === 2 && e.r === 0 && e.hp === e.max && e.hp > 13, '他在中间最后', e); same(all.flat().filter(x => x.boss).length, 1, '就他一个'); same(B.loot.length, 14, '抓不到他'); same(B.foeN, 15, '一共几张') }
  for (let f = 0; f < 3; f++) { const run = R.newRun(9); run.f = f; ok(!R.openBattle(run).lane.some(a => [a.foe, ...a.q].some(e => e && e.boss)), '前三场没有他') }
});

// 清空对面，白赢一场
const winNow = run => { const B = R.openBattle(run); for (const a of B.lane) { a.foe = null; a.q = [] } R.clash(B); return R.finish(run, B) };
part('一场接一场：收场、抓俘虏、拿牌换规矩、加冕', () => {
  for (let seed = 1; seed <= 200 && fails < 30; seed++) {
    const run = R.newRun(seed); same([run.seed, run.first, run.f, run.stage, run.cards.length, run.dead, run.rules, run.won], [seed, false, 0, 'fight', 24, [], [], false], '开局'); same(run.cards.filter(c => c.r === K).length, 4, '四张老K'); same(new Set(run.cards.map(c => c.id)).size, 24, '每张牌一个号');
    for (let f = 0; f < 4; f++) {
      same([run.f, run.stage], [f, 'fight'], '第几场'); const n0 = run.cards.length, end = winNow(run); same([run.stage, end.loot.length], ['loot', [12, 13, 14, 14][f]], '赢了就抓俘虏'); ok(end.loot.every(c => c.caught && c.r >= 2 && c.r <= 12 && !run.cards.some(o => o.id === c.id)), '俘虏的号不能和自己人重'); same(R.picks(run), f === 3 ? 4 : 1, '能抓几次');
      for (let p = 0; p < (f === 3 ? 4 : 1); p++) {
        same(run.stage, 'loot', '还在抓'); const o = R.offer(run, end.loot); same(o.length, 3, '亮三张'); same(new Set(o.map(c => c.id)).size, 3, '三张不重复'); same(new Set(o.map(c => [c.r, c.s, c.t].join())).size, 3, '三张看着也不一样'); ok(!o.some(c => run.cards.some(x => x.id === c.id)), '抓过的不再亮'); same(R.offer(run, end.loot), o, '刷新网页还是这三张'); same(R.offer(run), o, '不给名单就用存着的'); R.take(run, o[p % 3]); ok(run.cards.some(c => c.id === o[p % 3].id), '归队了') }
      same(run.cards.length, n0 + (f === 3 ? 4 : 1), '多了几张');
      if (f === 1) {
        same(run.stage, 'camp', '第二场打完换规矩'); const ids = R.camp(run); same([ids.length, new Set(ids).size, R.camp(run)], [3, 3, ids], '亮三条不重复，刷新还是这三条'); const id = ids[seed % 3], cost = R.RULE[id].cost, small = run.cards.filter(c => c.r !== K).sort((a, b) => b.r - a.r), king = run.cards.find(c => c.r === K), was = JSON.stringify(run);
        same([R.pay(run, id, [king.id]), R.pay(run, id, []), R.pay(run, id, [small[0].id, small[0].id, small[0].id, small[0].id]), R.pay(run, id, [99999]), R.pay(run, 99, small.map(c => c.id))], [false, false, false, false, false], '老K 不能交、不够不行、一张不能当几张、没有的牌不行'); same(JSON.stringify(run), was, '没换成就什么都不变');
        if (seed % 4) { const use = []; let sum = 0; for (const c of small) { if (sum >= cost) break; use.push(c.id); sum += c.r } const n = run.cards.length; same(R.pay(run, id, use), true, '够了就换'); same([run.rules, run.cards.length, run.dead.length, run.dead.every(d => d.how === 'fire')], [[id], n - use.length, use.length, true], '交出去的没了') } else R.next(run);
      }
    }
    same([run.stage, run.won, run.f], ['end', true, 3], '打赢梅花A，一章完'); const no = run.cards.find(c => c.r < 12), q = run.cards.find(c => c.r === 12) || Object.assign(run.cards.find(c => c.r < 12 && c !== no), { r: 12 }); same([R.crown(run, no.id), R.crown(run, 99999), R.crown(run, q.id), q.r, R.crown(run, q.id)], [false, false, true, K, false], '只有 Q 能加冕，只加一次'); same(copy(run), run, 'run 能存成 JSON');
  }
  const run = R.newRun(3); same(R.crown(run, run.cards[0].id), false, '没打赢不能加冕'); const B = R.openBattle(run); while (B.phase !== 'lost') { if (B.phase === 'keep') R.advance(B); B.lane.forEach(a => { if (!a.foe) a.q.unshift(foe(1, 13)) }); R.clash(B) } const end = R.finish(run, B); same([run.stage, run.won, run.cards.filter(c => c.r === K).length, end.loot], ['end', false, 0, []], '老K 死光就输'); ok(run.dead.length === end.dead.length && run.dead.every(d => d.f === 0 && d.r >= 2 && d.how && d.by >= 0), '死的都记下来：第几场、被几点的弄死的', run.dead[0]); const was = JSON.stringify(run); R.finish(run, B); same(JSON.stringify(run), was, '收场点两下也只算一次');
});

part('升点写回去、统计写回去', () => {
  const run = R.newRun(4), B = R.openBattle(run); for (const a of B.lane) { a.foe = null; a.q = [] } const i = B.c.findIndex(c => c.r === 5), j = B.c.findIndex(c => c.r === K), d = B.c.findIndex(c => c.r === 2); B.c[i].kc = 3; B.c[j].kc = 4; Object.assign(B.c[d], { w: 'dead', by: 7, how: 'cut' }); B.deck = B.deck.filter(x => x !== d); B.hand = B.hand.filter(x => x !== d); B.deadN = 1; R.clash(B); const end = R.finish(run, B);
  same(end.ups, [{ id: B.c[i].id, from: 5, to: 7 }], '升两点'); const c = run.cards.find(x => x.id === B.c[i].id); same([c.r, c.up, c.kills], [7, 2, 3], '记在牌上'); same([run.cards.find(x => x.id === B.c[j].id).r, run.cards.length], [K, 23], '老K 不升，死的没了'); same([end.dead.length, run.dead[0].by, run.dead[0].f, run.dead[0].how], [1, 7, 0, 'cut'], '谁弄死的');
});

part('给人看的字：短，不出现不该有的词；不用 Math.random', () => {
  const texts = [...R.RULE, ...R.TRAIT.slice(1)]; same([R.RULE.length, R.TRAIT.length], [13, 7], '条数'); R.RULE.forEach((q, k) => { same(q.id, k, '编号'); ok(q.cost >= 6 && q.cost <= 18, '价钱', q) });
  for (const q of texts) ok(q.name && q.text && [...q.text].length <= 24 && !/旗|下注|赌|提现/.test(q.name + q.text), '规矩和本事的说明', [q.name, q.text, [...(q.text || '')].length]);
  for (const f of ['rules.js', 'bot.js']) { const p = path.join(__dirname, '..', f); if (fs.existsSync(p)) ok(!/Math\.random/.test(fs.readFileSync(p, 'utf8')), f + ' 里不能用 Math.random') }
});

console.log(fails ? `✗ ${checks} 处检查，${fails} 处不对` : `✓ ${checks} 处检查全过`); process.exitCode = fails ? 1 : 0;
