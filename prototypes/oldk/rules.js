'use strict';
// 《老K别死》的规则：纯逻辑，不碰画面。advance / clash 一边改 B 一边吐事件，画面照着事件演。
// 冲和 16 样本事的准绳是 reports/2026-12-25-oldk-run/sim/core.h，test/parity.js 拿几万个局面和它逐项比；故意改掉的几处都写了“改”。
(function (root) {
const LANES = 5, KING = 13, QUEEN = 12, LAST = 3; // 老K 都是 13 点起，会一直长；小兵最大到 Q。LAST：第一章最后一场的 f
const T = { // 可以调的数
  HAND: 8, HMAX: 10, FIRST: 5, PLAYS: 3, STACK: 4, // 每回合手里补到几张、最多几张、头回合派几个、以后每回合派几个、一路最多叠几张
  FOES: [12, 13, 14, 11], MEAN: [6, 6.6, 7.2, 7.8], K: [1, 1.6, 2.2, 3], SPECIAL: 8, BOSS: 30, // 每场几个怪（第四场另有梅花A）、平均点数、点数再乘几、百分之几带“先出手”或“炸两边”、梅花A 乘之前几点
  BITE: [5, 8, 11, 15], CLUB: [2, 3, 4, 6], // 没挡的怪每几点咬一张、梅花同花少挨几点：都跟着怪一起涨。改：原来是 2×K，有零头
  SPADE: 3, HEART: 3, DIAMOND: 1, SPLASH: 2, // 同花：多砍、回血、多摸；炸两边各掉几点（改：原来跟着怪涨、还按力气打折，算不清）
  NEED: 2, DRUMS: 3, DRUM: 2, // 小兵砍倒几个才升点；鼓最多攒几通、一通鼓让 ×几 多几
  OWN: 3, HOLD: 3, MOURN: 8, SMALL: 6, SELF: 1.5, OPEN: 1.5, LASTCUT: .5, BOOM: 8, // 一个老K 自己最多几样；藏锋、哀兵最多加几点；小卒是几点以下；亲征、空城 ×几；换命那刀几成；爆竹炸几点
  PICKS: [1, 3, 3, 0], FEW: 12, MORE: 2, GROW: 4, // 每场打完抓几个；家里不到几张就多抓一个；桌上写“多抓几个”是几个；写“老K 都长”是几点
  TABLE: [{ n: 1, k: 1 }, { n: 1.5, k: .7 }, { n: .65, k: 1.35 }], // 平常、小怪一大堆、几个大个子：个数和点数各乘几
  WIDE: 7, OVER: 3, TOP: 14, // 守金本事的：几个数里随便一个、最大比你最大的兵大几点、最大到几
};

// 老K 的本事：只在冲的时候管用，劲头传到谁，谁就吃。easy：一句话就懂的，头两回只亮这些
const [抱团, 小卒, 藏锋, 哀兵, 横扫, 亲征, 铁索, 猛冲, 点兵, 飞传, 练兵, 换命, 回血, 连环, 花团, 空城] = Array(16).keys();
const ABILITY = [
  ['抱团', '一路叠几张，就 ×几', 1],
  ['小卒', '6 点和更小的，×2', 1],
  ['藏锋', '手里每留一张，每路 +1，最多 +3'],
  ['哀兵', '这场每死一个，每路 +1，最多 +8'],
  ['横扫', '多出来的力气，接着砍隔壁'],
  ['亲征', '老K 自己，×1.5', 1],
  ['铁索', '后面的人没砍死，也往外传'],
  ['猛冲', '隔壁 ×3，再往外 ×4', 1],
  ['点兵', '砍死几个，下回合就多派、多摸几个'],
  ['飞传', '没人挡的路也能传，还不挨咬'],
  ['练兵', '砍死一个，自己永远 +1 点'],
  ['换命', '倒下时，再砍半刀'],
  ['回血', '冲完老K 还站着，场上的人全回满'],
  ['连环', '几路连号，就 ×几。两路也算', 1],
  ['花团', '挨着三路同花的，×2', 1],
  ['空城', '留一路怪不挡，冲到谁谁 ×1.5'],
].map(([name, text, easy], id) => ({ id, name, text, easy: !!easy }));
// 小兵的本事：只管自己，冲不冲都管用
const [, 快手, 硬皮, 双刀, 花脸, 爆竹, 命硬] = Array(7).keys();
const TRAIT = [
  { name: '', text: '' },
  { name: '快手', text: '先出手，砍死了就不挨打', more: '。碰上拿针的，一块儿砍' },
  { name: '硬皮', text: '挨打只挨一半' },
  { name: '双刀', text: '多砍一份自己的点数' },
  { name: '花脸', text: '四种花色都算' },
  { name: '爆竹', text: '被砍死时炸对面 8 点，冲的时候也 ×几' },
  { name: '命硬', text: '每场头一次倒下，回到手里' },
];

// 第一次玩的第一场。牌从上往下，老K 打头阵已经在手里，前七张跟着他
const FIRST = {
  deck: '♠4 ♦5 ♥6 ♣5 ♠2 ♥3 ♦3 ♥5 ♣6 ♣K ♦6 ♦4 ♥4 ♠6 ♥2 ♣3 ♠3 ♣4 ♦2 ♥K ♠5 ♣2 ♦K'.split(' ').map(x => ({ s: '♠♥♣♦'.indexOf(x[0]), r: +x.slice(1) || KING })),
  foes: [7, 9, 7, 8, 6, 2, 4, 5, 6, 3, 8, 3], // 按路轮着排。头一排：大一点的挨着老K，小的站远一点吃 ×3，正好五个全倒
  prize: [[1, 0, 0], [6, 1, 双刀], [7, 3, 快手]], // 打完给挑的三张：第几个怪、花色、本事。一张大的没本事，两张小的有本事
};

// ── 随机数 ── 状态就是 s，一个 32 位整数；拿 rng(r.s) 就能接着掷
function rng(seed) {
  const r = { s: seed >>> 0, n: k => Math.floor(r.u() * k), u: () => {
    let t = r.s = r.s + 0x6D2B79F5 >>> 0;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  } };
  return r;
}
// 每件事各用各的一串随机数，都从种子和第几场算出来：刷新网页重开这一场，牌序、怪序、亮的俘虏、亮的本事都不变
const D = { FOES: 1, DECK: 2, LOOT: 3, LOOT2: 5, GOLD: 6, LEARN: 7, TABLE: 8, RAID: 9 };
function dice(run, what, k = 0) {
  let h = 0x9E3779B9;
  for (const v of [run.seed, run.f, what, k]) { h = Math.imul(h ^ v, 0x85EBCA6B); h = Math.imul(h ^ h >>> 13, 0xC2B2AE35); h ^= h >>> 16 }
  return rng(h);
}
const shuffle = (r, a) => { for (let i = a.length - 1; i > 0; i--) { const j = r.n(i + 1), x = a[i]; a[i] = a[j]; a[j] = x } return a };
const copy = o => JSON.parse(JSON.stringify(o)), sum = (a, f) => a.reduce((n, x) => n + f(x), 0), isK = c => c.r >= KING;

// ── 开局、开场 ──
// 一局走到哪儿看 stage：learn 挑本事 → fight → loot 抓俘虏 → learn → raid 抢金本事 → table 挑桌子 → fight …… → end
function newRun(seed, o = {}) {
  const cards = [];
  for (let s = 0; s < 4; s++) for (const r of [KING, 2, 3, 4, 5, 6]) cards.push({ id: cards.length, r, s, t: 0, up: 0, kills: 0, caught: false, ...(r === KING ? { ab: [] } : {}) });
  const run = { v: 2, seed: seed >>> 0, first: !!o.first, f: 0, cards, dead: [], gold: [], stage: 'learn', todo: 1, got: 0, lead: 0, table: null, raid: null, stat: {}, loot: [], won: false, crowned: false };
  if (run.first) { run.todo = 0; next(run) } // 第一次玩：先打一场再说
  return run;
}
// 第 f 场的怪，按到场的先后；id 在洗之前就定好，看 id 猜不出先后。r 是牌面（抓来就是几点），hp 是打仗时几点
function foes(f, r, kind = 0, fixed = false) {
  const list = [], t = T.TABLE[kind], n = Math.min(25, Math.round(T.FOES[f] * t.n));
  for (let i = 0; i < n; i++) {
    const v = fixed ? FIRST.foes[i] : Math.max(2, Math.min(KING, Math.round(T.MEAN[f] + (r.u() + r.u() - 1) * 4.5))), hp = Math.max(1, Math.round(v * T.K[f] * t.k));
    const k = !fixed && r.n(100) < T.SPECIAL ? 1 + r.n(2) : 0, s = r.n(4), able = r.n(100) < (v <= 5 ? 75 : v <= 8 ? 35 : 5) ? 1 + r.n(6) : 0; // 小个子才常有本事
    list.push({ hp, max: hp, r: v, k, boss: false, id: 100 * (f + 1) + i, s, t: able });
  }
  if (fixed) { for (const [k, s, t] of FIRST.prize) Object.assign(list[k], { s, t }); return list }
  shuffle(r, list);
  if (f === LAST) { const hp = Math.round(T.BOSS * T.K[f]); list.splice(7, 0, { hp, max: hp, r: 0, k: 2, boss: true, id: 100 * (f + 1) + 99, s: 2, t: 0 }) } // 梅花A 固定站在中间那路第二个
  return list;
}
function openBattle(run) {
  const fixed = run.first && run.f === 0, list = foes(run.f, dice(run, D.FOES), run.table ? run.table.kind : 0, fixed);
  const prize = fixed ? FIRST.prize.map(([k]) => list[k]) : list.filter(e => !e.boss).sort((a, b) => a.id - b.id); // 打赢了能抓谁
  const c = run.cards.map(o => ({ ...copy(o), w: 'deck', kc: 0, used: false })), ids = c.map((_, i) => i);
  let lead = ids.find(i => c[i].id === run.lead && isK(c[i])); if (lead === undefined) lead = leader(run, c); // 打头阵的一定在手里
  const deck = (fixed ? FIRST.deck.map(x => ids.find(i => c[i].r === x.r && c[i].s === x.s)).reverse() : shuffle(dice(run, D.DECK), ids)).filter(i => i !== lead);
  const B = { f: run.f, rnd: 0, phase: 'place', gold: run.gold.slice(), c, hand: [], deck, more: 0, off: false, plays: T.FIRST, drum: 0, deadN: 0, foeN: list.length, back: -1, stat: {},
    lane: Array.from({ length: LANES }, (_, l) => ({ us: [], pool: 0, max: 0, fresh: [], foe: null, q: list.filter((_, k) => k % LANES === l), lie: [] })),
    loot: prize.map(e => ({ id: e.id, r: Math.min(QUEEN, e.r), s: e.s, t: e.t, up: 0, kills: 0, caught: true })) };
  if (lead >= 0) { c[lead].w = 'hand'; B.hand.push(lead) }
  draw(B, []); flip(B, []); return B;
}
// 没点名的时候谁打头阵：本事多的，一样多就点数大的
function leader(run, cards = run.cards) {
  let b = -1; cards.forEach((c, i) => { if (isK(c) && (b < 0 || c.ab.length > cards[b].ab.length || c.ab.length === cards[b].ab.length && c.r > cards[b].r)) b = i }); return b;
}

// ── 小工具 ──
const kin = (a, b) => a.s === b.s || a.t === 花脸 || b.t === 花脸; // 兄弟：同花色，能把老K 拖回来
const runUp = (a, b, c) => b - a === c - b && Math.abs(b - a) === 1;
const bits = a => a.reduce((m, k) => m | 1 << k, 0), can = (cv, k) => cv >> k & 1;
const know = (B, i) => [...B.gold, ...(B.c[i].ab || [])]; // 这个老K 眼下会哪几样
// 打完这场变成几点：小兵砍倒两个升一点，多砍一个多升一点，最高到 Q；老K 亲手砍倒几个就长几点
function grown(B, i) {
  const { r, kc } = B.c[i]; return isK(B.c[i]) ? r + kc : Math.max(r, Math.min(QUEEN, r + Math.max(0, kc - T.NEED + 1)));
}
const unseen = B => B.lane.flatMap(a => a.q.slice(1)).map(e => ({ ...e })).sort((a, b) => a.hp - b.hp || a.k - b.k || a.id - b.id); // 还看不见是谁、什么时候来的
const queued = B => sum(B.lane, a => a.q.length);

// ── 撤、翻牌 ──
function retreat(B, lane) {
  if (B.phase !== 'keep' || lane !== -1 && !(B.lane[lane] && B.lane[lane].us.length)) return false;
  B.back = lane; return true;
}
// 往下一回合走，但是一张新牌都不摸、不摆：给“都留下会怎样”看的。牌堆先理一遍，免得从结果里猜出下面是什么牌
function ahead(B) {
  const A = copy(B); A.deck.sort((a, b) => A.c[b].r - A.c[a].r || a - b);
  const a = A.lane[A.back]; if (a) { for (const i of a.us) A.c[i].w = 'rest'; a.us = []; a.pool = a.max = 0 }
  flip(A, []); A.back = -1; A.phase = 'place'; return A;
}
function flip(B, ev) {
  B.lane.forEach((a, lane) => { if (!a.foe && a.q.length) { a.foe = a.q.shift(); ev.push({ t: 'foe', lane, foe: { ...a.foe } }) } });
}
function draw(B, ev) { // 补满，方块同花、点兵多摸的再往上加
  let k = Math.max(0, T.HAND - B.hand.length) + B.more; B.more = 0;
  for (; k > 0 && B.deck.length; k--) {
    if (B.hand.length >= T.HMAX) { ev.push({ t: 'full' }); return }
    const i = B.deck.pop(); B.c[i].w = 'hand'; B.hand.push(i); ev.push({ t: 'draw', i });
  }
}
function advance(B) {
  if (B.phase !== 'keep') return [];
  const ev = [], a = B.lane[B.back];
  if (a) {
    ev.push({ t: 'back', lane: B.back, cards: a.us }); for (const i of a.us) B.c[i].w = 'rest';
    a.us = []; a.pool = a.max = 0;
  }
  flip(B, ev); draw(B, ev);
  B.off = !!a; B.back = -1; B.phase = 'place'; return ev;
}
// 摆牌的时候也能撤：一回合一路，下来就歇到这场打完。画面上用的是这个：后面的怪上来了、牌也摸到了，看清楚再决定。这回合刚放上去的不算撤，先回手里
const canPull = (B, lane) => { const a = B.lane[lane]; return B.phase === 'place' && !B.off && !!a && a.us.length > a.fresh.length };
function pull(B, lane) {
  if (!canPull(B, lane)) return false; const a = B.lane[lane];
  for (const i of a.fresh.slice()) unplace(B, i); for (const i of a.us) B.c[i].w = 'rest';
  a.us = []; a.pool = a.max = 0; B.off = true; return true;
}

// ── 摆 ── 一路里最先放的那张（us[0]）定点数：能不能叠、算不算顺子都看它
const spare = B => B.plays - sum(B.lane, a => a.fresh.length); // 这回合还能派几个
function canPlace(B, i, lane) {
  const us = B.lane[lane].us; if (B.phase !== 'place' || !B.hand.includes(i)) return 'phase';
  return us.length && (isK(B.c[i]) || isK(B.c[us[0]])) ? 'king' : us.length >= T.STACK ? 'full' : us.length && B.c[us[0]].r !== B.c[i].r ? 'rank' : spare(B) <= 0 ? 'limit' : '';
}
function place(B, i, lane) {
  if (canPlace(B, i, lane)) return false;
  const a = B.lane[lane], v = B.c[i].r;
  B.hand.splice(B.hand.indexOf(i), 1); B.c[i].w = 'lane'; a.us.push(i); a.fresh.push(i); a.pool += v; a.max += v;
  return true;
}
function unplace(B, i) { // 收回这回合刚放的
  const a = B.lane.find(a => a.fresh.includes(i)), v = B.c[i].r; if (B.phase !== 'place' || !a) return false;
  a.us.splice(a.us.indexOf(i), 1); a.fresh.splice(a.fresh.indexOf(i), 1); a.pool -= v; a.max -= v;
  B.c[i].w = 'hand'; B.hand.push(i); return true;
}

// ── 开打 ──
// go：冲。场上的老K 先砍，砍得死面前的，劲头就一路一路往两边传：隔壁 ×2，再隔壁 ×3……传到谁，老K 的本事谁也吃。
// 断了以后的路、不冲的时候，都是各打各的。力气＝（剩几点＋多砍几点）×几；力气花掉几成，自己就掉几成。
const EPS = 1e-9, up = x => Math.ceil(x - EPS), down = x => Math.floor(x + EPS); // 有 ×1.5，留神小数
function clash(B, go = true) {
  if (B.phase !== 'place') return [];
  const N = B.lane, c = B.c, f = B.f, ev = [];
  const dead = (i, by, how, from = '') => { Object.assign(c[i], { w: 'dead', by, how, from, at: B.deadN++ }) }; // by 死在来的时候几点的怪手里（0 是梅花A），how 怎么死的，from 被咬的时候在哪儿（boom 是旁边炸的），at 第几个死的
  const tag = e => e.boss ? 0 : e.max;
  const best = (list, better) => list.reduce((b, x, k) => better(c[x].r, c[list[b]].r) ? k : b, 0); // 一样大的取排在前面的
  const pull = k => { const i = B.hand[k]; B.hand[k] = B.hand[B.hand.length - 1]; B.hand.pop(); return i }; // 拿末尾那张补空位
  const old = N.map(a => a.lie); for (const a of N) { a.lie = []; a.fresh = [] } // 上回合就躺着的老K 先记下来，这一轮新倒下的另算
  B.plays = T.PLAYS; B.more = 0; B.off = false;

  // 凑阵：相邻三路的顺子、同花；还有几路连着号（连环用，两路也算）
  const has = l => N[l] && N[l].us.length > 0, face = l => c[N[l].us[0]].r;
  const on = N.map(() => ({ run: false, suit: [], long: 1 }));
  for (let i = 0; i + 2 < LANES; i++) {
    const lanes = [i, i + 1, i + 2]; if (!lanes.every(has)) continue;
    if (runUp(...lanes.map(face))) { for (const l of lanes) on[l].run = true; ev.push({ t: 'run', lanes: lanes.slice() }) }
    for (let s = 0; s < 4; s++) if (lanes.every(l => N[l].us.some(k => c[k].s === s || c[k].t === 花脸))) {
      for (const l of lanes) on[l].suit[s] = true; ev.push({ t: 'flush', s, lanes: lanes.slice() });
      if (s === 3) B.more = T.DIAMOND;
    }
  }
  for (const d of [-1, 1]) for (let i = 0, j; i < LANES; i = j > i ? j : i + 1) {
    for (j = i; has(j) && has(j + 1) && face(j + 1) - face(j) === d; j++);
    for (let l = i; l <= j; l++) on[l].long = Math.max(on[l].long, j - i + 1);
  }

  const king = N.map(a => a.us.length && isK(c[a.us[0]]) ? a.us[0] : -1); if (king.every(i => i < 0)) go = false; // 没老K，喊冲也只是稳
  const open = N.some((a, l) => a.foe && !has(l)), held = [], fell = []; // held：这一路的怪这回合过不来
  let slain = false; // 梅花A 这一轮倒了没有
  const fall = (lane, by, from = '') => { const a = N[lane]; for (const i of a.us) fell.push({ i, lane, by, from }); a.us = []; a.pool = a.max = 0 };
  const slay = (lane, cv) => { if (N[lane].foe.boss) slain = true; N[lane].foe = null; if (can(cv, 点兵)) { B.plays++; B.more++ } };
  // 打一路。cv 吃到哪几样本事，w 劲头 ×几，step 第几步（8 是没冲到的）。返回多出来的力气，没砍死是 -1
  const duel = (lane, cv, w, step) => {
    const a = N[lane], e = a.foe, x = on[lane], n = a.us.length, us = a.us.map(i => c[i]), any = t => us.some(o => o.t === t), from = a.pool, hp = e.hp, by = [], add = [];
    let M = w; const times = (id, k) => { if (can(cv, id) && k !== 1) { M *= k; by.push([id, k]) } }, plus = (what, k) => { if (k) add.push([what, k]) };
    times(抱团, n); times(小卒, !isK(us[0]) && us[0].r <= T.SMALL ? 2 : 1); times(连环, x.long); times(花团, x.suit.some(Boolean) ? 2 : 1); times(亲征, isK(us[0]) ? T.SELF : 1); times(空城, open ? T.OPEN : 1);
    plus('spade', x.suit[0] ? T.SPADE : 0); plus('two', sum(us, o => o.t === 双刀 ? o.r : 0));
    if (can(cv, 藏锋)) plus(藏锋, Math.min(T.HOLD, B.hand.length)); if (can(cv, 哀兵)) plus(哀兵, Math.min(T.MOURN, B.deadN));
    const F = (from + sum(add, o => o[1])) * M, quick = x.run || any(快手), sharp = e.k === 1, hurt = p => Math.max(1, p - (x.suit[2] ? T.CLUB[f] : 0)) * (any(硬皮) ? .5 : 1);
    let left = F, E = hp, hit = 0; // left 力气还剩多少，E 怪还剩多少，hit 我们砍出去多少
    if (quick && !sharp) { hit = F; E -= F; if (E > EPS) left -= hurt(E) } // 没砍死，怪用剩下的力气还手
    else if (sharp && !quick) { left -= hurt(E); if (left > EPS) { hit = left; E -= left } }
    else { hit = F; E -= F; left -= hurt(hp) }
    const die = left <= EPS, boom = die ? (can(cv, 换命) ? F * T.LASTCUT : 0) + sum(us, o => o.t === 爆竹 ? T.BOOM * M : 0) : 0; E -= boom; // boom 倒下的时候又砍了多少
    const kill = E <= EPS, train = kill && can(cv, 练兵) ? a.us.filter(i => isK(c[i]) || c[i].r < QUEEN) : [];
    if (kill) for (const i of a.us) c[i].kc++; // 砍倒算这一路每张牌的，哪怕自己也死了
    e.hp = kill ? 0 : Math.max(1, up(E)); a.pool = die ? 0 : Math.max(1, Math.min(from, up(from * left / F)));
    for (const i of train) { c[i].r++; c[i].up++; if (!die) { a.pool++; a.max++ } } // 改：牌面当场就长，不等打完
    ev.push({ t: 'duel', lane, step, wave: step < 8, first: quick === sharp ? 'both' : quick ? 'us' : 'foe', us: { from, to: a.pool }, foe: { from: hp, to: e.hp }, w, x: M, by, add, force: down(F), exact: F, hit: down(hit), boom: down(boom), usDie: die, foeDie: kill, train, cards: a.us.slice() });
    held[lane] = true; if (kill) slay(lane, cv); if (die) fall(lane, tag(e));
    return kill ? Math.max(0, F - hp) : -1;
  };

  // 冲：老K 先砍，再一步一步往外传
  const done = [], D0 = go ? B.drum * T.DRUM : 0;
  if (go) {
    const waves = [], all = king.map(i => i < 0 ? 0 : bits(know(B, i))); // waves：一股劲头在哪一路、往哪边、×几减一、带着哪几样本事、多出来的力气
    ev.push({ t: 'charge', drum: B.drum, kings: king.flatMap((i, l) => i < 0 ? [] : [l]) });
    king.forEach((i, l) => {
      if (i < 0) return; done[l] = true;
      const more = N[l].foe ? duel(l, all[l], 1 + D0, 0) : -1;
      if (more < 0) { ev.push({ t: 'cut', lane: l, dir: 0, step: 0, why: N[l].foe ? 'alive' : 'idle' }); return } // 他自己没砍死，或者面前没怪：冲不起来
      for (const dir of [-1, 1]) waves.push({ at: l, dir, s: 1 + can(all[l], 猛冲) + D0, cv: all[l], carry: can(all[l], 横扫) ? more : 0, on: true });
    });
    for (let step = 1; step < LANES; step++) {
      const here = N.map(() => []);
      for (const v of waves) {
        if (!v.on) continue; const l = v.at += v.dir;
        if (l < 0 || l >= LANES || done[l] && (king[l] >= 0 || held[l])) v.on = false; else if (!done[l]) here[l].push(v); // 到头了；碰到别的老K、砍过的路就停
      }
      here.forEach((vs, l) => {
        if (!vs.length) return; done[l] = true;
        const a = N[l], cv = vs.reduce((m, v) => m | v.cv, 0), w = 1 + sum(vs, v => v.s), carry = sum(vs, v => v.carry), empty = !a.us.length;
        let grow = false, pass = true, more = 0, why = '';
        for (const v of vs) ev.push({ t: 'pass', from: l - v.dir, to: l, step, w, foe: !!a.foe });
        if (a.foe && carry > EPS) { // 横扫：隔壁多出来的力气先砍过来
          const e = a.foe, from = e.hp, E = from - carry, die = E <= EPS; e.hp = die ? 0 : Math.max(1, up(E));
          ev.push({ t: 'sweep', lane: l, step, dmg: down(carry), exact: carry, from, to: e.hp, die, pool: a.pool });
          if (die) { held[l] = true; slay(l, cv); more = -E; grow = true }
        }
        if (a.foe) {
          if (!empty) { more = duel(l, cv, w, step); grow = more >= 0 || !!can(cv, 铁索); pass = grow; why = 'alive'; if (more < 0) more = 0 }
          else { pass = grow = !!can(cv, 飞传); why = 'open'; if (pass) { held[l] = true; ev.push({ t: 'jump', lane: l, step }) } }
        }
        for (const v of vs) {
          if (!pass) { v.on = false; ev.push({ t: 'cut', lane: l, dir: v.dir, step, why, w }); continue }
          if (grow) v.s++; v.carry = can(v.cv, 横扫) ? more : 0;
        }
      });
    }
  }
  N.forEach((a, l) => { if (!done[l] && a.foe && a.us.length) duel(l, 0, 1, 8) }); // 没冲到的，各打各的
  const drum = go ? 0 : Math.min(T.DRUMS, B.drum + 1); if (drum !== B.drum) ev.push({ t: 'drum', from: B.drum, to: drum }); B.drum = drum;

  if (slain) { // 梅花A 一倒，别的怪全跑，当场就赢
    const run = []; for (const a of N) { if (a.foe) run.push(a.foe.id); run.push(...a.q.map(e => e.id)); a.foe = null; a.q = [] }
    if (run.length) ev.push({ t: 'flee', foes: run });
  }
  // 炸两边的怪，打完还活着就炸旁边两路；没人挡的也炸
  N.forEach((a, lane) => {
    if (a.foe && a.foe.k === 2) for (const to of [lane - 1, lane + 1]) {
      if (!has(to)) continue;
      const from = N[to].pool, left = Math.max(0, from - T.SPLASH);
      N[to].pool = left; ev.push({ t: 'splash', lane, to, dmg: T.SPLASH, from, left, die: !left });
      if (!left) fall(to, tag(a.foe), 'boom');
    }
  });
  // 红桃同花回血，不超过上限
  N.forEach((a, lane) => {
    const from = a.pool, to = Math.min(a.max, from + T.HEART); if (!on[lane].suit[1] || !a.us.length || to === from) return;
    a.pool = to; ev.push({ t: 'heal', lane, from, to });
  });
  if (go && king.some((i, l) => i >= 0 && has(l) && know(B, i).includes(回血))) { // 改：炸完、回完，老K 还站着，全场回满
    const lanes = N.flatMap((a, lane) => a.us.length && a.pool < a.max ? [{ lane, from: a.pool, to: a.max }] : []); for (const x of lanes) N[x.lane].pool = x.to;
    if (lanes.length) ev.push({ t: 'mend', lanes });
  }

  // 倒下的各有下场：命硬的头一回不死，回手里；剩下的，老K 躺着，别人死
  for (const x of fell) {
    if (c[x.i].t !== 命硬 || c[x.i].used) continue;
    c[x.i].used = x.ok = true; c[x.i].w = 'hand'; B.hand.push(x.i); ev.push({ t: 'tough', i: x.i, lane: x.lane });
  }
  for (const { i, lane, by, from, ok } of fell) {
    if (ok) continue;
    if (isK(c[i])) { Object.assign(c[i], { w: 'lie', by, from }); N[lane].lie.push(i); ev.push({ t: 'down', i, lane }) }
    else { dead(i, by, 'cut', from); ev.push({ t: 'die', i, lane, by }) }
  }

  // 没人挡的冲进牌堆咬人，咬完就走：先咬最上面的，牌堆空了咬手里最大的，再没有就咬歇着的最大的。
  // 梅花A 咬完不走，非砍倒他不可；牌不够他咬，就把场上剩得最多的那一路整个吞了（from 是 lane）
  const prey = () => {
    if (B.deck.length) return { i: B.deck.pop(), from: 'deck' };
    if (B.hand.length) return { i: pull(best(B.hand, (a, b) => a > b)), from: 'hand' };
    const out = c.map((_, i) => i).filter(i => c[i].w === 'rest');
    return out.length ? { i: out[best(out, (a, b) => a > b)], from: 'rest' } : null;
  };
  N.forEach((a, lane) => {
    const e = a.foe, cards = []; if (!e || held[lane]) return;
    const n = mouth(B, e.hp);
    for (let k = 0, x; k < n && (x = prey()); k++) { dead(x.i, tag(e), 'bite', x.from); cards.push(x) }
    if (!e.boss) a.foe = null;
    else if (cards.length < n && N.some(b => b.us.length)) {
      const l = N.reduce((m, b, j) => b.us.length && (m < 0 || b.pool > N[m].pool) ? j : m, -1), b = N[l];
      for (const i of b.us) { dead(i, tag(e), 'bite', 'lane'); cards.push({ i, from: 'lane', lane: l }) }
      b.us = []; b.pool = b.max = 0;
    }
    ev.push({ t: 'bite', lane, foe: { r: e.r, hp: e.hp, max: e.max, k: e.k, boss: e.boss }, n, cards });
  });

  // 躺了一回合的老K：同花色的兄弟还站在那条路上就拖回来（回到手里）；这一仗赢了就抬回来；不然真没了
  const clear = !N.some(a => a.foe || a.q.length);
  N.forEach((a, lane) => {
    for (const i of old[lane]) {
      const by = a.us.find(k => kin(c[k], c[i]));
      if (by !== undefined) { c[i].w = 'hand'; B.hand.push(i); ev.push({ t: 'save', i, by, lane }) }
      else if (clear) { c[i].w = 'rest'; ev.push({ t: 'carry', i, lane }) }
      else { dead(i, c[i].by, 'gone', c[i].from); ev.push({ t: 'gone', i, lane }) }
    }
  });
  if (clear) N.forEach((a, lane) => { for (const i of a.lie) { c[i].w = 'rest'; ev.push({ t: 'carry', i, lane }) } a.lie = [] }); // 刚倒下的也抬

  B.rnd++; B.phase = !c.some(x => isK(x) && x.w !== 'dead') ? 'lost' : clear ? 'won' : 'keep';
  if (B.phase !== 'keep') ev.push({ t: B.phase }); else if (B.more || B.plays > T.PLAYS) ev.push({ t: 'more', n: B.more, plays: B.plays - T.PLAYS });
  tally(B.stat, ev);
  return ev;
}
// 数一数：每种事件几次（咬按张数；顺子、同一种花色的同花，一回合只算一次），kill 砍倒几个；most 一回合最多砍倒几个，top 最狠的一刀、topx 那一刀 ×几
function tally(st, ev) {
  const add = (k, n) => { st[k] = (st[k] || 0) + n }, once = new Set(); let kill = 0; // 四路、五路连着的会报两三回
  for (const e of ev) {
    const k = e.t + (e.t === 'flush' ? e.s : ''), again = (e.t === 'run' || e.t === 'flush') && once.has(k); once.add(k);
    add(e.t, e.t === 'bite' ? e.cards.length : again ? 0 : 1);
    if (e.foeDie || e.t === 'sweep' && e.die) kill++;
    if (e.t === 'duel' && e.force > (st.top || 0)) { st.top = e.force; st.topx = e.x }
  }
  if (kill) add('kill', kill); st.most = Math.max(st.most || 0, kill);
}

const mouth = (B, hp) => Math.ceil(hp / T.BITE[B.f]); // 没人挡，他一口咬几张

// ── 预览 ── 拿一份副本真打一遍，再把玩家不该知道的（牌堆顺序）换成机会
// 每一路：us、foe 打完剩几点、死不死；w 劲头 ×几（没人站的路也写：谁站这儿谁吃），x 连本事一共 ×几，force 力气一共几点；cut 劲头在这儿断了，why 为什么
function preview(B, go = true) {
  const A = copy(B), ev = clash(A, go), of = t => ev.filter(e => e.t === t), king = i => isK(B.c[i]);
  const bites = of('bite').flatMap(e => e.cards), n = B.deck.length, m = bites.filter(x => x.from === 'deck').length, dies = []; // 牌堆 n 张，咬掉上面 m 张
  const lane = B.lane.map((b, l) => ({
    us: { hp: A.lane[l].pool, die: b.us.length > 0 && !A.lane[l].us.length }, foe: { hp: b.foe ? b.foe.hp : 0, die: false },
    first: null, bite: 0, save: null, gone: [], splash: 0, heal: 0, w: 0, x: 1, by: [], add: [], force: 0, exact: 0, wave: false, sweep: 0, from: '', out: !!b.foe && !A.lane[l].foe, // out：打完，这个怪已经不在这一路了（死了、跑了，或者冲过去了）；from：咬的都是哪儿的牌，lane 是吞了场上一路
  }));
  const pass = [], cut = [];
  for (const e of ev) {
    const p = lane[e.lane];
    if (e.t === 'duel') { p.first = e.first; p.foe = { hp: e.foe.to, die: e.foeDie }; Object.assign(p, { w: e.w, x: e.x, by: e.by, add: e.add, force: e.force, exact: e.exact, wave: e.wave }) }
    else if (e.t === 'sweep') { p.sweep = e.dmg; p.foe = { hp: e.to, die: e.die } }
    else if (e.t === 'pass') { pass.push([e.from, e.to]); if (e.foe) { const q = lane[e.to]; if (!B.lane[e.to].us.length) q.w = q.x = e.w } }
    else if (e.t === 'cut') cut.push([e.lane, e.dir, e.why]);
    else if (e.t === 'flee') lane.forEach((q, l) => { if (B.lane[l].foe && !q.foe.die) q.foe.flee = true }); // 梅花A 倒了，没砍死的也跑了
    else if (e.t === 'splash') lane[e.to].splash += e.dmg;
    else if (e.t === 'heal') p.heal = e.to - e.from;
    else if (e.t === 'die') dies.push(e.i);
    else if (e.t === 'gone') { p.gone.push(e.i); dies.push(e.i) }
    else if (e.t === 'save') p.save = p.save === null ? e.i : p.save;
    else if (e.t === 'bite') { const at = e.cards.map(x => x.from); p.bite = at.length; p.from = at.includes('lane') ? 'lane' : at.every(x => x === at[0]) ? at[0] || '' : ''; for (const x of e.cards) if (x.from !== 'deck' || m === n) dies.push(x.i) } // 牌堆里咬到谁不说，除非整堆都咬光
  }
  // 牌堆里有 k 个老K：none 一个都没咬到的机会，all 全咬光的机会
  const inDeck = B.deck.filter(king), k = inDeck.length; let none = 1, all = 1;
  for (let j = 0; j < m; j++) none *= Math.max(0, n - k - j) / (n - j);
  for (let j = 0; j < k; j++) all *= Math.max(0, m - j) / (n - j);
  const kingOdds = bites.some(x => x.from !== 'deck' && king(x.i)) ? 1 : 1 - none;
  const safe = A.c.some((x, i) => isK(x) && x.w !== 'dead' && !inDeck.includes(i)), lose = safe ? 0 : all; // 牌堆以外还有活着的老K 就输不了
  return {
    go: of('charge').length > 0, lane, pass, cut, runs: of('run').map(e => e.lanes), flush: of('flush').map(e => [...e.lanes, e.s]),
    kills: lane.filter(p => p.foe.die).length, bites: bites.length, kingOdds, dies: dies.sort((a, b) => a - b), lost: A.deadN - B.deadN, downs: of('down').map(e => e.i),
    lose, win: !A.lane.some(a => a.foe || a.q.length) && !lose,
  };
}

// ── 打完之后 ──
function finish(run, B) {
  if (run.stage !== 'fight' || B.phase !== 'won' && B.phase !== 'lost') return { ups: [], dead: [], loot: run.loot };
  const at = new Map(B.c.map((c, i) => [c.id, i])), won = B.phase === 'won', ups = [], dead = [], alive = [], gift = won && run.table.prize === 'king' ? T.GROW : 0; // gift：桌上写的“老K 都长几点”
  for (const o of run.cards) {
    const i = at.get(o.id), c = B.c[i], to = grown(B, i) + (isK(o) ? gift : 0); o.kills += c.kc;
    if (c.w === 'dead') { dead.push([c.at, { ...o, f: run.f, by: c.by, how: c.how, from: c.from }]); continue }
    if (to > o.r) { ups.push({ id: o.id, from: o.r, to }); o.up += to - o.r; o.r = to }
    alive.push(o);
  }
  const gone = dead.sort((a, b) => a[0] - b[0]).map(d => d[1]), st = run.stat; run.cards = alive; run.dead.push(...gone); // 按死的先后记
  for (const [k, n] of [...Object.entries(B.stat), ['rnd', B.rnd]]) if (k !== 'most' && k !== 'top' && k !== 'topx') st[k] = (st[k] || 0) + n;
  if ((B.stat.top || 0) > (st.top || 0)) { st.top = B.stat.top; st.topx = B.stat.topx } st.most = Math.max(st.most || 0, B.stat.most || 0);
  run.won = won && run.f === LAST; run.loot = won ? copy(B.loot) : [];
  run.stage = won ? 'loot' : 'end';
  return { ups, dead: gone, loot: copy(run.loot) };
}
// 往下走一步。抓够了、挑好了会自己走；不想抢了就直接叫它；挑桌子得用 sit。过不去的（没有老K 能再学、没有小兵能派）自己跳过
function next(run) {
  const s = run.stage; let to = '';
  if (s === 'loot') { run.loot = []; run.todo = run.first && !run.f ? 2 : 1; to = run.f === LAST ? 'end' : 'learn' }
  else if (s === 'learn') to = run.table ? 'raid' : 'fight';
  else if (s === 'raid') { run.raid = null; to = 'table' }
  else return;
  if (to === 'learn' && !students(run).length) to = 'raid';
  if (to === 'raid' && !guard(run)) to = 'table';
  if (to === 'fight') run.table = { kind: 0, prize: 'gold', gold: spareAb(run, dice(run, D.GOLD)).slice(0, 2) }; // 头一场不用挑桌子，奖品一定是金本事
  run.stage = to;
}

// ── 抓俘虏 ──
const picks = run => T.PICKS[run.f] && T.PICKS[run.f] + (run.cards.length - taken(run) < T.FEW ? 1 : 0) + (run.table.prize === 'men' ? T.MORE : 0), mine = run => new Set(run.cards.map(c => c.id));
const taken = run => { const me = mine(run); return run.loot.filter(c => me.has(c.id)).length }; // 这一场已经抓了几个
// 亮三张俘虏：抓走的不再亮，看着一样的（点数花色本事都同）不一起亮；三张里至少有一张带本事的（还有得挑的话）
function offer(run, loot = run.loot) {
  const me = mine(run), out = [], twin = (a, b) => a.r === b.r && a.s === b.s && a.t === b.t;
  for (const c of shuffle(dice(run, D.LOOT, taken(run)), loot.slice())) {
    if (out.length < 3 && !me.has(c.id) && !out.some(o => twin(o, c))) out.push({ ...c });
  }
  const able = out.length < 3 || out.some(c => c.t) ? [] : loot.filter(c => c.t && !me.has(c.id));
  if (able.length) out[2] = { ...shuffle(dice(run, D.LOOT2, taken(run)), able)[0] };
  return out;
}
function take(run, card) {
  const c = run.stage === 'loot' && run.loot.find(o => o.id === card.id); if (!c || mine(run).has(c.id)) return false;
  run.cards.push({ ...c });
  if (taken(run) >= picks(run)) next(run);
  return true;
}

// ── 老K 挑本事 ── 哪个老K 身上有的不再亮（他真死了，那几样以后还可能碰到）；桌上写着的那两样金本事，那场打完也不亮
const students = run => run.cards.filter(c => isK(c) && c.ab.length < T.OWN); // 还学得下的老K
const owned = run => [...run.gold, ...run.cards.flatMap(c => c.ab || [])];
const spareAb = (run, r, no = []) => { const have = [...owned(run), ...no]; return shuffle(r, ABILITY.map(a => a.id)).filter(k => !have.includes(k)) };
function choices(run) {
  if (run.stage !== 'learn') return [];
  const easy = run.first && run.got < 2, all = spareAb(run, dice(run, D.LEARN, run.got), run.table ? run.table.gold : []);
  return (easy ? [...all.filter(k => ABILITY[k].easy), ...all.filter(k => !ABILITY[k].easy)] : all).slice(0, 3);
}
function learn(run, ab, id) {
  const c = students(run).find(c => c.id === id); if (!c || !choices(run).includes(ab)) return false;
  c.ab.push(ab); run.got++; if (!run.table) run.lead = c.id; // 开局学了本事的那个，头一场就他打头阵
  if (--run.todo <= 0 || !students(run).length) next(run);
  return true;
}

// ── 抢金本事 ── 两样里抢一样，各有一个人守着：是 lo 到 hi 里随便一个。派小兵去比大小，一样大或更大就到手，人也回来；小了，人没了，还能再派更大的
const menOf = run => run.cards.filter(c => !isK(c));
function guard(run) { // 把守的人定下来；没有东西可抢、没有小兵就是 false
  const t = run.table, men = menOf(run); if (!t || t.prize !== 'gold' || !t.gold.length || !men.length || run.raid) return !!run.raid;
  const r = dice(run, D.RAID), big = Math.max(...men.map(c => c.r));
  run.raid = { at: -1, won: false, over: false, sent: [], gold: t.gold.map(ab => { const hi = Math.min(T.TOP, big + r.n(T.OVER + 1)), lo = Math.max(2, hi - T.WIDE + 1); return { ab, lo, hi, g: lo + r.n(hi - lo + 1) } }) };
  return true;
}
const odds = (x, r) => Math.max(0, Math.min(x.hi, r) - x.lo + 1) / (x.hi - x.lo + 1); // 派 r 点的去，几成把握
const brave = (run, k) => menOf(run).filter(c => c.r >= run.raid.gold[k].lo); // 派谁去才有用
function send(run, k, id) {
  const q = run.stage === 'raid' && run.raid; if (!q || q.over || q.at >= 0 && q.at !== k || !q.gold[k]) return null;
  const x = q.gold[k], c = brave(run, k).find(c => c.id === id); if (!c) return null;
  q.at = k; q.sent.push({ ...c }); q.won = c.r >= x.g;
  if (q.won) { run.gold.push(x.ab); q.over = true }
  else { run.cards = run.cards.filter(o => o !== c); run.dead.push({ ...c, f: run.f, by: x.g, how: 'raid' }); x.lo = c.r + 1; q.over = !brave(run, k).length }
  return { won: q.won, g: x.g };
}

// ── 挑桌子 ── 两张桌子：一样小怪一大堆，一样几个大个子；奖品三样里抽两样。最后一场只有梅花A，不用挑，只点谁打头阵
function tables(run) {
  if (run.stage !== 'table') return []; if (run.f + 1 === LAST) return [{ kind: 0, prize: '', gold: [] }];
  const r = dice(run, D.TABLE), kind = shuffle(r, [1, 2]), prize = shuffle(r, ['men', 'king', 'gold']);
  return kind.map((k, i) => ({ kind: k, prize: prize[i], gold: prize[i] === 'gold' ? spareAb(run, r).slice(0, 2) : [] }));
}
// 桌上坐着几个、平均几点：照下一场真要来的那些算（梅花A 另说）
function crowd(run, t) {
  const g = { ...run, f: run.f + 1 }, a = foes(g.f, dice(g, D.FOES), t.kind).filter(e => !e.boss); return { n: a.length, hp: Math.round(sum(a, e => e.hp) / a.length) };
}
function sit(run, k, lead) {
  const t = tables(run)[k], c = run.cards.find(c => c.id === lead && isK(c)); if (!t || !c) return false;
  run.table = t; run.lead = c.id; run.f++; run.stage = 'fight'; return true;
}

// 过了第一章，梅花A 的皇冠给活下来的小兵戴：最大的五个里挑一个当老K，只能一次
const heirs = run => run.won && !run.crowned ? menOf(run).sort((a, b) => b.r - a.r || b.kills - a.kills || a.id - b.id).slice(0, 5) : [];
function crown(run, id) {
  const c = heirs(run).find(c => c.id === id); if (!c) return false;
  c.was = c.r; c.r = KING; c.ab = []; run.crowned = true;
  return true;
}

const api = { T, LANES, KING, QUEEN, LAST, ABILITY, TRAIT, rng, isK, newRun, foes, openBattle, leader, unseen, queued, kin, know, ahead, retreat, advance, spare, canPlace, place, unplace, canPull, pull, preview, mouth, clash, grown, finish, next, picks, taken, offer, take, students, owned, choices, learn, odds, brave, send, tables, crowd, sit, heirs, crown };
root.Rules = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
