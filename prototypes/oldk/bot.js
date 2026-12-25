'use strict';
// 程序替身：瞎摆、只顾杀、看一步、会往后想。自动试玩、量难度、找毛病用，游戏里用不着。
// 规则不另抄一份：拿 rules.js 的 clash 在副本上试，挑结果最好的。看不见的（牌堆先后、第三排往后的怪）先洗乱再想。
(function (root) {
const R = root.Rules || require('./rules.js'), T = R.T, L = R.LANES, isK = R.isK;
const LEVEL = ['', '瞎摆', '只顾杀', '看一步', '会往后想'];
const P = {
  SAMP: 160, // 随手摆几种（冲和稳各算一次），挑打完最好的
  CAND: 8, ROLL: 8, LM: 12, BACK: 6, // 会往后想：挑几种细想、每种往后打几遍、往后打时每回合摆几种、想撤哪一路打几遍
  PLAY: 10, // 场和场之间：每种选法往后打几遍
};
const dice = R.rng(1), any = () => dice.n(4294967296), pickOf = a => a[dice.n(a.length)];
const mix = (r, a) => { for (let i = a.length - 1; i > 0; i--) { const j = r.n(i + 1), x = a[i]; a[i] = a[j]; a[j] = x } return a };
const clone = B => ({ ...B, c: B.c.map(o => ({ ...o })), hand: B.hand.slice(), deck: B.deck.slice(), stat: {}, loot: [], lane: B.lane.map(a => ({ ...a, us: a.us.slice(), fresh: a.fresh.slice(), lie: a.lie.slice(), foe: a.foe && { ...a.foe }, q: a.q.map(e => ({ ...e })) })) });
const over = B => B.phase === 'won' || B.phase === 'lost';
function hide(B, r) { // 牌堆、第三排往后的怪重新洗：替身只知道还剩谁，不知道先后
  mix(r, B.deck.sort((a, b) => a - b)); const at = B.lane.flatMap((a, l) => a.q.map((_, i) => [l, i]).slice(1)), list = mix(r, at.map(([l, i]) => B.lane[l].q[i]).sort((a, b) => a.id - b.id));
  at.forEach(([l, i], k) => { B.lane[l].q[i] = list[k] }); return B;
}

// ── 估值 ── 点数越大越值；老K 头几个最值钱，本事、多长的点数另算
const val = c => Math.min(c.r, 12) ** 1.6 / 5 + (c.r === 12 ? 6 : c.r === 11 ? 2.5 : 0) + (c.t ? 3 : 0), KV = [-400, 0, 45, 75, 97, 112], AB = 14, KP = 2, DV = 3;
function army(B) {
  let v = 0, k = 0, lie = 0;
  B.c.forEach((c, i) => { if (c.w === 'dead') return; const r = R.grown(B, i); if (isK(c)) { k++; if (c.w === 'lie') lie++; v += (AB * c.ab.length + KP * (r - R.KING)) * (c.w === 'lie' ? .5 : 1) } else v += val({ r, t: c.t }) + (c.kc && c.kc < T.NEED && c.w === 'lane' ? .4 : 0) });
  return v + KV[Math.min(k, 5)] - (lie ? .5 * (KV[Math.min(k, 5)] - KV[Math.max(0, k - lie)]) : 0);
}
const FAR = { foe: .5, own: .2 }, KILL = { foe: 1, own: 0 }; // 看重什么：对面剩的点数，手里和场上的点数。看一步用 FAR，只顾杀用 KILL
function score(B, care) {
  if (B.phase === 'lost') return -1e5; let e = 0, o = 0;
  for (const a of B.lane) { if (a.foe) e += a.foe.hp; for (const x of a.q) e += x.hp; if (a.us.length) o += .7 * a.pool } for (const i of B.hand) o += B.c[i].r;
  return army(B) + care.own * o - care.foe * e / T.K[B.f] + (B.phase === 'won' ? 0 : DV * B.drum);
}

// ── 随手摆 ── 一边摆一边记，返回 [{ i, lane }]。careful：多半挑打得过的路，老K 先找能砍死的
function wild(B, r, careful) {
  const out = [], go = (i, lane) => { if (R.place(B, i, lane)) out.push({ i, lane }) }, cap = B.plays; if (!B.hand.length || !cap) return out;
  if (careful) for (let l = 0; l < L; l++) { const a = B.lane[l]; if (!a.lie.length || a.us.length || !r.n(4)) continue; const kin = B.hand.filter(i => R.kin(B.c[i], B.c[a.lie[0]])); if (kin.length) go(kin[r.n(kin.length)], l) } // 老K 躺着的空路，多半派个兄弟去
  const want = careful ? r.n(3) ? cap : Math.min(cap, out.length + 1 + r.n(cap)) : r.n(cap + 1);
  if (careful && out.length < want && (!B.lane.some(a => a.us.length && isK(B.c[a.us[0]])) || !r.n(3)) && r.n(5)) {
    const ks = B.hand.filter(i => isK(B.c[i])); if (ks.length) { const i = ks[r.n(ks.length)], v = B.c[i].r * (R.know(B, i).includes(5) ? T.SELF : 1), at = [0, 1, 2, 3, 4].filter(l => B.lane[l].foe && !B.lane[l].us.length && B.lane[l].foe.hp <= v); if (at.length) go(i, at[r.n(at.length)]) }
  }
  if (careful && out.length < want && B.hand.length && !r.n(3)) { const v = B.c[B.hand[r.n(B.hand.length)]].r, l = r.n(L); if (v < R.KING) for (const i of B.hand.slice()) if (B.c[i].r === v && out.length < want) go(i, l) } // 有时候往一路上叠
  for (let t = 0; out.length < want && B.hand.length && t < 40; t++) {
    const i = B.hand[r.n(B.hand.length)], at = careful && r.n(10) < 6 ? [0, 1, 2, 3, 4].filter(l => { const a = B.lane[l]; return a.foe && !R.canPlace(B, i, l) && (!a.us.length || a.pool <= a.foe.hp) }) : [];
    go(i, at.length ? at[r.n(at.length)] : r.n(L));
  }
  return out;
}
function greedy(B, r, n, care, all) { // 随手摆 n 种，各冲一下、稳一下，挑最好的
  let best = { v: -Infinity, moves: [], go: false };
  for (let k = 0; k < n; k++) {
    const A = clone(B), moves = wild(A, r, true), king = A.lane.some(a => a.us.length && isK(A.c[a.us[0]]));
    for (const go of king ? [true, false] : [false]) { const Z = go ? clone(A) : A; R.clash(Z, go); const x = { v: score(Z, care), moves, go }; if (all) all.push(x); if (x.v > best.v) best = x }
  }
  return best;
}
const apply = (B, p) => { for (const m of p.moves) R.place(B, m.i, m.lane); R.clash(B, p.go) };
function plainBack(B) { // 明摆着活不过下一个的，撤最值钱的那一路：后面那排看得见
  let best = -1, bv = 0;
  B.lane.forEach((a, l) => { const e = a.foe || a.q[0]; if (!a.us.length || !e || a.pool > e.hp) return; const v = a.us.reduce((n, i) => n + (isK(B.c[i]) ? 30 + AB * B.c[i].ab.length : val(B.c[i])), 0); if (v > bv) { bv = v; best = l } });
  return best;
}
function playOut(B, r) { // 用看一步的打法把这场打完，看剩下的家底
  for (let g = 0; g < 18 && !over(B); g++) { if (B.phase === 'keep') { R.retreat(B, plainBack(B)); R.advance(B) } apply(B, greedy(B, r, P.LM, FAR)) }
  return B.phase === 'won' ? army(B) : -400;
}

// ── 往后想 ── 挑出几种，每种都把整场打完几遍，看平均剩多少家底
function think(B) {
  const all = [], pick = []; let last = Infinity; greedy(B, dice, P.SAMP, FAR, all); all.sort((a, b) => b.v - a.v);
  for (const x of all) if (pick.length < P.CAND && Math.abs(x.v - last) > 1e-9) { last = x.v; pick.push(x) } // 分数一模一样的多半是同一种摆法
  for (const go of [true, false]) if (!pick.some(x => x.go === go)) { const x = all.find(x => x.go === go); if (x) pick.push(x) } pick.push({ moves: [], go: false });
  const sum = pick.map(() => 0); for (let k = 0; k < P.ROLL; k++) { const s = any(); pick.forEach((x, i) => { const r = R.rng(s), A = hide(clone(B), r); apply(A, x); sum[i] += playOut(A, r) }) }
  return pick[sum.indexOf(Math.max(...sum))];
}
function thinkBack(B) {
  const list = [-1, ...[0, 1, 2, 3, 4].filter(l => B.lane[l].us.length && (B.lane[l].foe || B.lane[l].q.length))], sum = list.map(() => 0); if (list.length < 2) return -1;
  for (let k = 0; k < P.BACK; k++) { const s = any(); list.forEach((l, i) => { const r = R.rng(s), A = hide(clone(B), r); R.retreat(A, l); R.advance(A); apply(A, greedy(A, r, 24, FAR)); sum[i] += playOut(A, r) }) }
  return list[sum.indexOf(Math.max(...sum))];
}
// 打仗时拿主意：留谁撤谁 { retreat }，或者怎么摆、冲不冲 { moves, go }。不动 B
function plan(B, level = 3) {
  const A = hide(clone(B), dice);
  if (B.phase === 'keep') return { retreat: level === 1 ? pickOf([-1, ...[0, 1, 2, 3, 4].filter(l => B.lane[l].us.length)]) : level === 4 ? thinkBack(A) : plainBack(A) };
  const p = level === 1 ? { moves: wild(A, dice, false), go: !dice.n(2) } : level === 4 ? think(A) : greedy(A, dice, P.SAMP, level === 2 ? KILL : FAR);
  return { moves: p.moves, go: p.go };
}
function fight(B, level) { // 从头到尾打一场
  while (!over(B)) { const p = plan(B, level); if (B.phase === 'keep') { R.retreat(B, p.retreat); R.advance(B) } else apply(B, p) } return B;
}

// ── 场和场之间 ── 瞎摆的瞎挑；只顾杀、看一步照一张“强单子”挑；会往后想的把每种选法都拿去试打
const STRONG = [4, 13, 14, 2, 11, 15, 5, 9, 12, 3, 7, 0, 10, 1, 8, 6], rank = k => STRONG.indexOf(k);
const copy = o => JSON.parse(JSON.stringify(o)), best = (list, f) => list.reduce((m, x) => m === null || f(x) > f(m) ? x : m, null), runVal = run => run.cards.reduce((v, c) => v + (isK(c) ? AB * c.ab.length + KP * (c.r - R.KING) : val(c)), 0) + KV[Math.min(5, run.cards.filter(isK).length)] + run.gold.length * AB * 2;
const boss = run => run.cards.filter(isK).sort((a, b) => b.ab.length - a.ab.length || b.r - a.r)[0];
function future(run, s, n) { // 从这里接着往下打 n 场，中间照单子挑
  const r = R.rng(s); run = copy(run); run.seed = r.n(1e9); // 换个种子：不知道后面真会来什么
  while (run.stage !== 'end' && n > 0) { if (run.stage === 'fight') { const B = R.openBattle(run); if (playOut(B, r) <= -400) return -300 + 20 * run.f; R.finish(run, B); n-- } else act(run, move(run, 3)) }
  return runVal(run);
}
// 这一步怎么走：learn { ab, id }，loot { card }，raid { k, id } 或 {}（不抢了），table { k, lead }
function move(run, level = 3) {
  const s = run.stage, all = options(run); if (!all.length) return {};
  if (level === 1) return pickOf(all);
  if (level === 4 && all.length > 1) { const sum = all.map(() => 0); for (let q = 0; q < P.PLAY; q++) { const z = any(); all.forEach((m, i) => { const t = copy(run); act(t, m); sum[i] += future(t, z, 2) }) } return all[sum.indexOf(Math.max(...sum))] }
  if (s === 'learn') { const ab = best(R.choices(run), k => -rank(k)), st = R.students(run); return { ab, id: best(st, c => c.ab.length * 10 + c.r).id } }
  if (s === 'loot') return best(all, m => { const c = run.loot.find(o => o.id === m.card); return val(c) });
  if (s === 'raid') { const go = all.filter(m => 'k' in m), p = m => R.odds(run.raid.gold[m.k], run.cards.find(c => c.id === m.id).r), sure = go.filter(m => p(m) >= .5); return best(sure, m => p(m) * 10 - val(run.cards.find(c => c.id === m.id)) * .3 - rank(run.raid.gold[m.k].ab) * .05) || {} }
  const want = { gold: 3, king: 2, men: 1 }; return best(all.filter(m => m.lead === boss(run).id), m => want[R.tables(run)[m.k].prize] || 0);
}
function options(run) { // 这一步都能怎么走
  const s = run.stage, ks = run.cards.filter(isK);
  if (s === 'learn') return R.choices(run).flatMap(ab => R.students(run).map(c => ({ ab, id: c.id })));
  if (s === 'loot') return R.picks(run) ? R.offer(run).map(c => ({ card: c.id })) : [];
  if (s === 'raid') return run.raid.over ? [] : [{}, ...[0, 1].flatMap(k => run.raid.gold[k] && (run.raid.at < 0 || run.raid.at === k) ? [...new Map(R.brave(run, k).map(c => [c.r * 8 + c.t, c])).values()].map(c => ({ k, id: c.id })) : [])];
  if (s === 'table') return R.tables(run).flatMap((_, k) => ks.map(c => ({ k, lead: c.id })));
  return [];
}
function act(run, m) {
  const s = run.stage;
  if (s === 'learn') R.learn(run, m.ab, m.id); else if (s === 'loot') 'card' in m ? R.take(run, { id: m.card }) : R.next(run); else if (s === 'raid') { if (!('k' in m) || run.raid.over || !R.send(run, m.k, m.id)) R.next(run) } else if (s === 'table') R.sit(run, m.k, m.lead);
}
const seed = n => { dice.s = n >>> 0 };

const api = { LEVEL, P, seed, plan, fight, move, act, options, wild, clone, army };
root.Bot = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
