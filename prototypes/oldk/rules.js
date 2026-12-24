'use strict';
// 《老K别死》的规则：纯逻辑，不碰画面。advance / clash 一边改 B 一边吐事件，画面照着事件演。
// 准绳是 reports/2026-12-23-oldk-sim/oldk.cpp，test/parity.js 拿两万个局面和它逐项比；故意改掉的几处都写了“改”。
(function (root) {
const LANES = 5, KING = 13, QUEEN = 12, LAST = 3; // LAST：第一章最后一场的 f
const T = { // 可以调的数，空跑时从外面改
  HAND: 8, DRAW: 2, HMAX: 10, STACK: 4, KINGS: 1, // 开局摸几张、每回合摸几张、手里最多几张、一路最多叠几张、一路最多站几个老K（原版不限，可四个老K 叠一路闭着眼睛也能赢五成）
  BITE: 5, NEED: 2, // 没挡的怪每几点咬一张；砍倒几个才升点
  SPADE: 3, HEART: 3, CLUB: 2, DIAMOND: 1, // 同花：多砍、回血、少挨、多摸
  ALONE: 7, TIRE: 3, SPARED: 'hand', // 独苗多砍几点；亲征打完累掉几点；倒下又救回来的（兄弟拖回来的老K、替身替下来的老K、命硬的）去哪儿（原版是 4、0、rest）
  FLEE: true, // 梅花A 一倒，别的怪全跑，当场就赢（原版要全砍完，最响的一下以后还得收拾小的，气就泄了）
  BRO: 2, BROS: 3, // 拜把：和先站的那张差几点以内能叠、叠着的多砍几点（原版 1、0，白送都不顶用）
  BOTH: false, // 红黑：混着颜色凑的同花，好处拿两样还是只拿一样（原版拿两样，强得一亮就该拿）
  FOES: [12, 13, 14, 11], MEAN: [6, 6.6, 7.2, 7.8], SPECIAL: 8, // 每场几张怪（四更另有梅花A）、平均点数、百分之几带“先出手”或“打两边”
  BOSS: 30, PICKS: [1, 3, 3, 0], FEW: 12, CAMP: 1, // 梅花A 几点；每场打完抓几个（第二章还没有，最后一场就不抓了）；家里不到几张就多抓一个；第几场打完换规矩
};

const [断桥, 拜把, 红黑, 哀兵, 敢死, 独苗, 亲征, 伯乐, 替身, 人海, 铁桶, 军粮, 绊马] = Array(13).keys();
const RULE = [ // 名字、价钱（交几点牌，越强越贵；怎么定的见 test/ladder.js 的“规矩”）、说明
  ['断桥', 14, '顺子里挨着的差两点也算，像 4、6、8'],
  ['拜把', 10, '差两点以内就能叠，叠着的多砍 3 点'],
  ['红黑', 14, '颜色一样也算同花，混着时黑当♠红当♥，也能救老K'],
  ['哀兵', 12, '这场每死一张，后上场的多一点，最多四点'],
  ['敢死', 10, '5 点和更小的，被砍死时再砍自己那么多点'],
  ['独苗', 6, '左右都没人的那一路，多砍 7 点'],
  ['亲征', 18, '老K 单独站一路就先出手，打完累掉 3 点'],
  ['伯乐', 6, '砍倒一个就升两点，多砍一个多升一点'],
  ['替身', 8, '老K 倒下时，手里最小的替他死，他回到手里'],
  ['人海', 6, '牌堆里每有 10 张，上场的就多一点'],
  ['铁桶', 14, '叠着的，对砍时少挨 3 点'],
  ['军粮', 10, '每次多摸一张，开局也多一张'],
  ['绊马', 6, '没挡的怪，每 8 点才咬一张'],
].map(([name, cost, text], id) => ({ id, name, cost, text }));
const [, 快手, 硬皮, 双刀, 花脸, 爆竹, 命硬] = Array(7).keys();
const TRAIT = [
  { name: '', text: '' },
  { name: '快手', text: '先出手，砍死了就不挨打' },
  { name: '硬皮', text: '对砍时少挨 3 点' },
  { name: '双刀', text: '多砍一份自己的点数' },
  { name: '花脸', text: '四种花色都算' },
  { name: '爆竹', text: '被砍死时炸对面 8 点' },
  { name: '命硬', text: '每场头一回倒下不死，回到手里' },
];

// 第一次玩的第一场。牌从上往下，前八张是开局的手牌；接着摸到的 3 和 5 正好和手里的叠，再下来的 ♣6 能去救 ♣K；老K 都压在后面
const FIRST = {
  deck: '♠4 ♦5 ♥6 ♣5 ♠2 ♥3 ♣K ♦2 ♠3 ♥5 ♣6 ♦6 ♦4 ♥4 ♠6 ♥2 ♣3 ♠K ♣4 ♦3 ♥K ♠5 ♣2 ♦K'.split(' ').map(x => ({ s: '♠♥♣♦'.indexOf(x[0]), r: +x.slice(1) || KING })),
  foes: [3, 5, 6, 9, 2, 4, 7, 5, 8, 6, 3, 2], // 按路轮着排
  prize: [[3, 0, 0], [0, 1, 双刀], [1, 3, 快手]], // 打完给挑的三张：第几张怪、花色、本事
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
// 每件事各用各的一串随机数，都从种子和第几场算出来：刷新网页重开这一场，牌序、怪序、亮的俘虏都不变
function dice(run, what, k = 0) {
  let h = 0x9E3779B9;
  for (const v of [run.seed, run.f, what, k]) { h = Math.imul(h ^ v, 0x85EBCA6B); h = Math.imul(h ^ h >>> 13, 0xC2B2AE35); h ^= h >>> 16 }
  return rng(h);
}
const shuffle = (r, a) => { for (let i = a.length - 1; i > 0; i--) { const j = r.n(i + 1), x = a[i]; a[i] = a[j]; a[j] = x } return a };
const copy = o => JSON.parse(JSON.stringify(o)), sum = (a, f) => a.reduce((n, x) => n + f(x), 0);

// ── 开局、开场 ──
function newRun(seed, o = {}) {
  const cards = [];
  for (let s = 0; s < 4; s++) for (const r of [KING, 2, 3, 4, 5, 6]) cards.push({ id: cards.length, r, s, t: 0, up: 0, kills: 0, caught: false });
  return { seed: seed >>> 0, first: !!o.first, f: 0, cards, dead: [], rules: [], stage: 'fight', stat: {}, loot: [], won: false, crowned: false };
}
// 第 f 场的怪，按到场的先后；id 在洗之前就定好，看 id 猜不出先后
function foes(f, r, fixed) {
  const list = [];
  for (let k = 0; k < T.FOES[f]; k++) {
    const v = fixed ? FIRST.foes[k] : Math.max(2, Math.min(KING, Math.round(T.MEAN[f] + (r.u() + r.u() - 1) * 4.5)));
    const kind = !fixed && r.n(100) < T.SPECIAL ? 1 + r.n(2) : 0, s = r.n(4), t = r.n(100) < (v <= 5 ? 75 : v <= 8 ? 35 : 5) ? 1 + r.n(6) : 0; // 小个子才常有本事
    list.push({ hp: v, max: v, r: v, k: kind, boss: false, id: 100 * (f + 1) + k, s, t });
  }
  if (fixed) { for (const [k, s, t] of FIRST.prize) Object.assign(list[k], { s, t }); return list }
  shuffle(r, list);
  if (f === LAST) list.splice(7, 0, { hp: T.BOSS, max: T.BOSS, r: 0, k: 2, boss: true, id: 100 * (f + 1) + 99, s: 2, t: 0 }); // 改：梅花A 不再混在里面，固定站在中间那路第二个
  return list;
}
function openBattle(run) {
  const fixed = run.first && run.f === 0, list = foes(run.f, dice(run, 1), fixed);
  const prize = fixed ? FIRST.prize.map(([k]) => list[k]) : list.filter(e => !e.boss).sort((a, b) => a.id - b.id); // 打赢了能抓谁
  const c = run.cards.map(o => ({ ...o, w: 'deck', kc: 0, used: false })), ids = c.map((_, i) => i);
  const deck = fixed ? FIRST.deck.map(x => ids.find(i => c[i].r === x.r && c[i].s === x.s)).reverse() : shuffle(dice(run, 2), ids);
  const B = { f: run.f, rnd: 0, phase: 'place', rules: run.rules.slice(), c, hand: [], deck, more: 0, deadN: 0, foeN: list.length, back: -1, stat: {},
    lane: Array.from({ length: LANES }, (_, l) => ({ us: [], pool: 0, max: 0, fresh: [], foe: null, q: list.filter((_, k) => k % LANES === l), lie: [] })),
    loot: prize.map(e => ({ id: e.id, r: Math.min(QUEEN, e.r), s: e.s, t: e.t, up: 0, kills: 0, caught: true })) };
  draw(B, T.HAND, []); flip(B, []); return B;
}

// ── 小工具 ──
const has = (B, k) => B.rules.includes(k);
const oneSuit = (B, c, s) => c.s === s || c.t === 花脸 || has(B, 红黑) && c.s % 2 === s % 2;
const kin = (B, a, b) => oneSuit(B, a, b.s) || b.t === 花脸; // 兄弟：同花色，能把老K 拖回来
const near = (B, i, j) => Math.abs(B.c[i].r - B.c[j].r) <= (has(B, 拜把) ? T.BRO : 0); // 能叠在一路
const runUp = (a, b, c, gap) => { const up = d => d >= 1 && d <= gap; return up(b - a) && up(c - b) || up(a - b) && up(b - c) };
// 一张牌现在上场算几点
const value = (B, i) => B.c[i].r + (has(B, 哀兵) ? Math.min(4, B.deadN) : 0) + (has(B, 人海) ? Math.floor(B.deck.length / 10) : 0);
// 打完这场变成几点：砍倒两个升一点，多砍一个多升一点，最高到 Q
// 改：有伯乐，砍倒一个就算数，再多升一点。原版要砍倒两个才多升，白送都几乎没用
function grown(B, i) {
  const { r, kc } = B.c[i], bole = has(B, 伯乐), up = Math.max(0, kc - (bole ? 1 : T.NEED) + 1);
  return r >= QUEEN ? r : Math.min(QUEEN, r + up + (up && bole ? 1 : 0));
}

// ── 谁留下、翻牌 ──
const unseen = B => B.lane.flatMap(a => a.q).map(e => ({ ...e })).sort((a, b) => a.hp - b.hp || a.k - b.k || a.id - b.id);
// 这一路留下来会碰上谁：眼前的怪还在就还是他（now），后面站的是梅花A 就是梅花A（他藏不住），不然没露面的都有可能。
// 一个一个拿副本真打一遍，数几个能砍死这一路：顺子、同花、旁边扫过来的都算上。命硬的、有替身的倒下了也不死，不算
function stayOdds(B, lane) {
  const a = B.lane[lane], e = a.foe || a.q[0]; if (!a.us.length || !e || lane === B.back) return { n: 0, bad: 0, now: false };
  const may = a.foe || e.boss ? [e] : unseen(B).filter(x => !x.boss);
  const falls = x => clash(ahead(B, lane, x)).some(e => (e.t === 'die' || e.t === 'down') && a.us.includes(e.i) || e.t === 'bite' && e.cards.some(y => a.us.includes(y.i)));
  return { n: may.length, bad: may.filter(falls).length, now: !!a.foe };
}
// 翻完牌的样子，只用现在就说得准的：说了要撤的那路撤掉；梅花A 该上来就上来；别的路会来谁不知道，就当没来（lane 那路当来的是 x）；
// 也当他一张新牌都没摆。牌堆先理一遍，免得从结果里猜出下面是什么牌
function ahead(B, lane = -1, x = null) {
  const A = copy(B); A.deck.sort((a, b) => A.c[b].r - A.c[a].r || a - b);
  A.lane.forEach((a, l) => { a.q = l !== lane ? a.q.slice(0, 1).filter(y => y.boss) : a.foe ? [] : [{ ...x }] });
  advance(A); return A;
}
function retreat(B, lane) {
  if (B.phase !== 'keep' || lane !== -1 && !(B.lane[lane] && B.lane[lane].us.length)) return false;
  B.back = lane; return true;
}
function flip(B, ev) {
  B.lane.forEach((a, lane) => { if (!a.foe && a.q.length) { a.foe = a.q.shift(); ev.push({ t: 'foe', lane, foe: { ...a.foe } }) } });
}
function draw(B, k, ev) {
  k += (has(B, 军粮) ? 1 : 0) + B.more; B.more = 0;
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
  flip(B, ev); draw(B, T.DRAW, ev);
  B.back = -1; B.phase = 'place'; return ev;
}

// ── 摆 ── 一路里最先放的那张（us[0]）定点数：能不能叠、算不算顺子都看它
function canPlace(B, i, lane) {
  const us = B.lane[lane].us; if (B.phase !== 'place' || !B.hand.includes(i)) return 'phase';
  return !us.length ? '' : us.length >= T.STACK ? 'full' : !near(B, us[0], i) ? 'rank' : B.c[i].r === KING && us.filter(k => B.c[k].r === KING).length >= T.KINGS ? 'king' : '';
}
function place(B, i, lane) {
  if (canPlace(B, i, lane)) return false;
  const a = B.lane[lane], v = value(B, i);
  B.hand.splice(B.hand.indexOf(i), 1); B.c[i].w = 'lane'; a.us.push(i); a.fresh.push(i); a.pool += v; a.max += v;
  return true;
}
// 收回这回合刚放的，返回回到手里的牌。有“拜把”时最先放的那张一走，剩下的可能差太多，也跟着回手里
function unplace(B, i) {
  const a = B.lane.find(a => a.fresh.includes(i)), out = []; if (B.phase !== 'place' || !a) return out;
  for (let x = i; x !== undefined; x = a.us.find(k => !near(B, a.us[0], k))) {
    const v = value(B, x);
    a.us.splice(a.us.indexOf(x), 1); a.fresh.splice(a.fresh.indexOf(x), 1); a.pool -= v; a.max -= v;
    B.c[x].w = 'hand'; B.hand.push(x); out.push(x);
  }
  return out;
}

// ── 开打 ──
// 一路自己带的本事，不看左右两路：先出手、多砍几点、少挨几点、打完自己累掉几点
function own(B, us) {
  const c = us.map(i => B.c[i]), any = t => c.some(x => x.t === t), lone = has(B, 亲征) && c.length === 1 && c[0].r === KING;
  return {
    first: any(快手) || lone, tire: lone ? T.TIRE : 0,
    two: sum(c, x => x.t === 双刀 ? x.r : 0) + (has(B, 拜把) && c.length > 1 ? T.BROS : 0),
    cut: (any(硬皮) ? 3 : 0) + (has(B, 铁桶) && c.length > 1 ? 3 : 0),
  };
}
// 我们 P 点和对面 E 点砍一轮。us、foe 谁能先出手；plus 多砍；cut 少挨，最低还是挨 1；weak 只砍得动 1 点
function strike(P, E, { us, foe, plus, cut, weak }) {
  const at = p => weak ? 1 : p + plus, hurt = e => Math.max(1, e - cut), first = !us === !foe ? 'both' : us ? 'us' : 'foe';
  let dealt = 0, taken = 0;
  if (first === 'us') { dealt = at(P); if (E > dealt) taken = hurt(E - dealt) } // 没砍死，对面用剩下的力气还手
  else if (first === 'foe') { taken = hurt(E); if (P > taken) dealt = at(P - taken) }
  else { dealt = at(P); taken = hurt(E) }
  return { first, dealt, taken };
}
function clash(B) {
  if (B.phase !== 'place') return [];
  const N = B.lane, c = B.c, ev = [];
  const rest = i => { c[i].w = 'rest' };
  const dead = (i, by, how, from = '') => { Object.assign(c[i], { w: 'dead', by, how, from, at: B.deadN++ }) }; // by 死在几点的怪手里（0 是梅花A），how 怎么死的，from 被咬的时候在哪儿（boom 是旁边炸的），at 第几个死的
  const best = (list, better) => list.reduce((b, x, k) => better(c[x].r, c[list[b]].r) ? k : b, 0); // 一样大的取排在前面的
  const pull = k => { const i = B.hand[k]; B.hand[k] = B.hand[B.hand.length - 1]; B.hand.pop(); return i }; // 照原版：拿末尾那张补空位
  const old = N.map(a => a.lie); for (const a of N) { a.lie = []; a.fresh = [] } // 上回合就躺着的老K 先记下来，这一轮新倒下的另算

  // 凑阵：相邻三路的顺子、同花。form＝成了阵（只给第二章的 Boss 用：k=3，不成阵只挨 1 点）
  const free = l => !N[l] || !N[l].us.length;
  const on = N.map((a, l) => ({ run: false, foeRun: false, suit: [], form: a.us.length > 1, solo: has(B, 独苗) && free(l - 1) && free(l + 1), fight: !!a.foe && a.us.length > 0 }));
  for (let i = 0; i + 2 < LANES; i++) {
    const lanes = [i, i + 1, i + 2], three = lanes.map(l => N[l]), mark = f => lanes.forEach(l => f(on[l]));
    if (three.every(a => a.us.length) && runUp(...three.map(a => c[a.us[0]].r), has(B, 断桥) ? 2 : 1)) {
      mark(x => { x.run = x.form = true }); ev.push({ t: 'run', side: 'us', lanes: lanes.slice() });
    }
    if (three.every(a => a.foe && a.foe.r) && runUp(...three.map(a => a.foe.r), 1)) {
      mark(x => { x.foeRun = true }); ev.push({ t: 'run', side: 'foe', lanes: lanes.slice() });
    }
    const all = f => three.every(a => a.us.some(k => f(c[k]))), real = s => all(x => x.s === s || x.t === 花脸);
    for (let s = 0; s < 4; s++) {
      // 改：有红黑时，混着颜色凑的，黑的当黑桃、红的当红桃，只拿一样好处；真同花照旧拿自己那一样
      if (!(has(B, 红黑) && T.BOTH ? all(x => oneSuit(B, x, s)) : real(s) || has(B, 红黑) && s < 2 && !real(s + 2) && all(x => oneSuit(B, x, s)))) continue;
      mark(x => { x.suit[s] = x.form = true }); ev.push({ t: 'flush', s, lanes: lanes.slice() });
      if (s === 3) B.more = T.DIAMOND;
    }
  }

  // 一路一路砍
  let slain = false; // 梅花A 这一轮倒了没有
  const fell = [], fall = (lane, by, from = '') => { const a = N[lane]; for (const i of a.us) fell.push({ i, lane, by, from }); a.us = []; a.pool = a.max = 0 };
  N.forEach((a, lane) => {
    const x = on[lane], e = a.foe; if (!x.fight) return;
    const from = a.pool, hp = e.hp, me = own(B, a.us), cut = me.cut + (x.suit[2] ? T.CLUB : 0);
    const plus = { spade: x.suit[0] ? T.SPADE : 0, solo: x.solo ? T.ALONE : 0, two: me.two }; // 多砍的几份
    const { first, dealt, taken } = strike(from, hp, { us: me.first || x.run, foe: e.k === 1 || x.foeRun, plus: plus.spade + plus.solo + plus.two, cut, weak: e.k === 3 && !x.form });
    const left = Math.max(0, from - taken - me.tire), boom = left ? 0 : sum(a.us, i => (c[i].t === 爆竹 ? 8 : 0) + (has(B, 敢死) && c[i].r <= 5 ? c[i].r : 0)); // boom 死的时候炸对面几点
    a.pool = left; e.hp = Math.max(0, hp - dealt - boom);
    if (!e.hp) for (const i of a.us) c[i].kc++; // 砍倒算这一路每张牌的，哪怕自己也死了
    ev.push({ t: 'duel', lane, first, us: { from, to: left }, foe: { from: hp, to: e.hp }, dealt, taken, tire: me.tire, plus, cut, boom, usDie: !left, foeDie: !e.hp, cards: a.us.slice() });
    if (!e.hp) { a.foe = null; if (e.boss) slain = true }
    if (!left) fall(lane, e.r, from > taken ? 'tire' : ''); // tire：没被砍倒，是自己累倒的
  });
  if (slain && T.FLEE) {
    const run = []; for (const a of N) { if (a.foe) run.push(a.foe.id); run.push(...a.q.map(e => e.id)); a.foe = null; a.q = [] }
    if (run.length) ev.push({ t: 'flee', foes: run });
  }
  // 打两边的怪，打完还活着就扫旁边两路；没人挡的也扫
  N.forEach((a, lane) => {
    if (a.foe && a.foe.k === 2) for (const to of [lane - 1, lane + 1]) {
      if (free(to)) continue;
      const from = N[to].pool, left = Math.max(0, from - 2);
      N[to].pool = left; ev.push({ t: 'splash', lane, to, dmg: 2, from, left, die: !left });
      if (!left) fall(to, a.foe.r, 'boom');
    }
  });
  // 红桃同花回血，不超过上限
  N.forEach((a, lane) => {
    const from = a.pool, to = Math.min(a.max, from + T.HEART); if (!on[lane].suit[1] || !a.us.length || to === from) return;
    a.pool = to; ev.push({ t: 'heal', lane, from, to });
  });

  // 倒下的各有下场：有替身的老K 让手里最小的顶上，自己回手里；命硬的头一回不死，也回手里；剩下的，老K 躺着，别人死
  // 改：原版是先看命硬、再看替身，都下去歇着。回手里的话得先看替身，不然刚回来的命硬又被拉去替死
  const spare = x => { x.ok = true; c[x.i].w = T.SPARED; if (T.SPARED === 'hand') B.hand.push(x.i) };
  if (has(B, 替身)) for (const x of fell) {
    if (c[x.i].r !== KING || c[x.i].t === 命硬 && !c[x.i].used || !B.hand.length) continue;
    const k = best(B.hand, (a, b) => a < b); if (c[B.hand[k]].r === KING) continue; // 手里全是老K，没人能顶
    const by = pull(k); dead(by, x.by, 'subst');
    spare(x); ev.push({ t: 'subst', i: x.i, by, lane: x.lane });
  }
  for (const x of fell) {
    if (x.ok || c[x.i].t !== 命硬 || c[x.i].used) continue;
    c[x.i].used = true; spare(x); ev.push({ t: 'tough', i: x.i, lane: x.lane });
  }
  for (const { i, lane, by, from, ok } of fell) {
    if (ok) continue;
    if (c[i].r === KING) { Object.assign(c[i], { w: 'lie', by, from }); N[lane].lie.push(i); ev.push({ t: 'down', i, lane }) }
    else { dead(i, by, 'cut', from); ev.push({ t: 'die', i, lane, by }) }
  }

  // 没人挡的冲进牌堆咬人，咬完就走：先咬最上面的，牌堆空了咬手里最大的，再没有就咬歇着的最大的。
  // 改：梅花A 咬完不走，非砍倒他不可；牌不够他咬，就把场上剩得最多的那一路整个吞了（from 是 lane）
  const prey = () => {
    if (B.deck.length) return { i: B.deck.pop(), from: 'deck' };
    if (B.hand.length) return { i: pull(best(B.hand, (a, b) => a > b)), from: 'hand' };
    const out = c.map((_, i) => i).filter(i => c[i].w === 'rest');
    return out.length ? { i: out[best(out, (a, b) => a > b)], from: 'rest' } : null;
  };
  N.forEach((a, lane) => {
    const e = a.foe, cards = []; if (!e || on[lane].fight) return;
    const n = Math.ceil(e.hp / (T.BITE + (has(B, 绊马) ? 3 : 0)));
    for (let k = 0, x; k < n && (x = prey()); k++) { dead(x.i, e.r, 'bite', x.from); cards.push(x) }
    if (!e.boss) a.foe = null;
    else if (cards.length < n && N.some(b => b.us.length)) {
      const l = N.reduce((m, b, j) => b.us.length && (m < 0 || b.pool > N[m].pool) ? j : m, -1), b = N[l];
      for (const i of b.us) { dead(i, e.r, 'bite', 'lane'); cards.push({ i, from: 'lane', lane: l }) }
      b.us = []; b.pool = b.max = 0;
    }
    ev.push({ t: 'bite', lane, foe: { r: e.r, hp: e.hp, k: e.k, boss: e.boss }, n, cards });
  });

  // 躺了一回合的老K：同花色的兄弟还站在那条路上就拖回来（回到手里）；这一仗赢了就抬回来；不然真没了
  const clear = !N.some(a => a.foe || a.q.length);
  N.forEach((a, lane) => {
    for (const i of old[lane]) {
      const by = a.us.find(k => kin(B, c[k], c[i]));
      if (by !== undefined) { c[i].w = T.SPARED; if (T.SPARED === 'hand') B.hand.push(i); ev.push({ t: 'save', i, by, lane }) }
      else if (clear) { rest(i); ev.push({ t: 'carry', i, lane }) }
      else { dead(i, c[i].by, 'gone', c[i].from); ev.push({ t: 'gone', i, lane }) }
    }
  });
  if (clear) N.forEach((a, lane) => { for (const i of a.lie) { rest(i); ev.push({ t: 'carry', i, lane }) } a.lie = [] }); // 刚倒下的也抬

  B.rnd++; B.phase = !c.some(x => x.r === KING && x.w !== 'dead') ? 'lost' : clear ? 'won' : 'keep';
  if (B.phase !== 'keep') ev.push({ t: B.phase }); else if (B.more) ev.push({ t: 'more', n: B.more });
  tally(B.stat, ev);
  return ev;
}
// 数一数：每种事件几次（咬按张数，顺子只算自己的；顺子、同一种花色的同花，一回合只算一次），kill 是砍倒几个
function tally(st, ev) {
  const add = (k, n) => { st[k] = (st[k] || 0) + n };
  const once = new Set(); // 四路、五路连着的会报两三回
  for (const e of ev) {
    const k = e.t + (e.t === 'flush' ? e.s : ''), again = (e.t === 'run' || e.t === 'flush') && once.has(k);
    if (e.side !== 'foe') once.add(k);
    add(e.t, e.t === 'bite' ? e.cards.length : e.side === 'foe' || again ? 0 : 1);
    if (e.foeDie) add('kill', 1);
  }
}

// ── 预览 ── 拿一份副本真打一遍，再把玩家不该知道的（牌堆顺序）换成机会
function preview(B) {
  const A = copy(B), ev = clash(A), of = t => ev.filter(e => e.t === t), king = i => B.c[i].r === KING;
  const bites = of('bite').flatMap(e => e.cards), n = B.deck.length, m = bites.filter(x => x.from === 'deck').length, dies = []; // 牌堆 n 张，咬掉上面 m 张
  const lane = B.lane.map((b, l) => ({
    us: { hp: A.lane[l].pool, die: b.us.length > 0 && !A.lane[l].us.length }, foe: { hp: b.foe ? b.foe.hp : 0, die: false },
    first: null, bite: 0, save: null, gone: [], splash: 0, heal: 0,
  }));
  for (const e of ev) {
    const p = lane[e.lane];
    if (e.t === 'duel') { p.first = e.first; p.foe = { hp: e.foe.to, die: e.foeDie } }
    else if (e.t === 'flee') lane.forEach((q, l) => { if (B.lane[l].foe && !q.foe.die) q.foe.flee = true }); // 梅花A 倒了，没砍死的也跑了
    else if (e.t === 'splash') lane[e.to].splash += e.dmg;
    else if (e.t === 'heal') p.heal = e.to - e.from;
    else if (e.t === 'die') dies.push(e.i);
    else if (e.t === 'subst') dies.push(e.by);
    else if (e.t === 'gone') { p.gone.push(e.i); dies.push(e.i) }
    else if (e.t === 'save') p.save = p.save === null ? e.i : p.save;
    else if (e.t === 'bite') { p.bite = e.cards.length; for (const x of e.cards) if (x.from !== 'deck' || m === n) dies.push(x.i) } // 牌堆里咬到谁不说，除非整堆都咬光
  }
  // 牌堆里有 k 个老K：none 一个都没咬到的机会，all 全咬光的机会
  const inDeck = B.deck.filter(king), k = inDeck.length; let none = 1, all = 1;
  for (let j = 0; j < m; j++) none *= Math.max(0, n - k - j) / (n - j);
  for (let j = 0; j < k; j++) all *= Math.max(0, m - j) / (n - j);
  const kingOdds = bites.some(x => x.from !== 'deck' && king(x.i)) ? 1 : 1 - none;
  const safe = A.c.some((x, i) => x.r === KING && x.w !== 'dead' && !inDeck.includes(i)), lose = safe ? 0 : all; // 牌堆以外还有活着的老K 就输不了
  return {
    lane, runs: of('run').map(e => [...e.lanes, e.side]), flush: of('flush').map(e => [...e.lanes, e.s]),
    bites: bites.length, kingOdds, dies: dies.sort((a, b) => a - b), downs: of('down').map(e => e.i),
    lose, win: !A.lane.some(a => a.foe || a.q.length) && !lose,
  };
}

// ── 打完之后 ── stage 自己往下走：打赢 loot → 抓够了 → （第二场后）camp → 下一场 fight；打完梅花A 或老K 死光是 end
function finish(run, B) {
  if (run.stage !== 'fight' || B.phase !== 'won' && B.phase !== 'lost') return { ups: [], dead: [], loot: run.loot };
  const at = new Map(B.c.map((c, i) => [c.id, i])), won = B.phase === 'won', ups = [], dead = [], alive = [];
  for (const o of run.cards) {
    const i = at.get(o.id), c = B.c[i], to = grown(B, i); o.kills += c.kc;
    if (c.w === 'dead') { dead.push([c.at, { ...o, f: run.f, by: c.by, how: c.how, from: c.from }]); continue }
    if (to > o.r) { ups.push({ id: o.id, from: o.r, to }); o.up += to - o.r; o.r = to }
    alive.push(o);
  }
  const gone = dead.sort((a, b) => a[0] - b[0]).map(d => d[1]); run.cards = alive; run.dead.push(...gone); // 按死的先后记
  for (const [k, n] of [...Object.entries(B.stat), ['rnd', B.rnd]]) run.stat[k] = (run.stat[k] || 0) + n;
  run.won = won && run.f === LAST; run.loot = won ? copy(B.loot) : [];
  run.stage = won ? 'loot' : 'end';
  return { ups, dead: gone, loot: copy(run.loot) };
}
// 往下走一步。抓够了、换好了会自己走；不想换规矩就直接叫它
function next(run) {
  if (run.stage === 'loot') { run.loot = []; run.stage = run.f === LAST ? 'end' : run.f === T.CAMP ? 'camp' : 'fight' }
  else if (run.stage === 'camp') run.stage = 'fight';
  else return;
  if (run.stage === 'fight') run.f++;
}
const picks = run => T.PICKS[run.f] && T.PICKS[run.f] + (run.cards.length - taken(run) < T.FEW ? 1 : 0), mine = run => new Set(run.cards.map(c => c.id));
const taken = run => { const me = mine(run); return run.loot.filter(c => me.has(c.id)).length }; // 这一场已经抓了几个
// 亮三张俘虏：抓走的不再亮，看着一样的（点数花色本事都同）不一起亮。改：三张里至少有一张带本事的（还有得挑的话）
function offer(run, loot = run.loot) {
  const me = mine(run), out = [], twin = (a, b) => a.r === b.r && a.s === b.s && a.t === b.t;
  for (const c of shuffle(dice(run, 3, taken(run)), loot.slice())) {
    if (out.length < 3 && !me.has(c.id) && !out.some(o => twin(o, c))) out.push({ ...c });
  }
  const able = out.length < 3 || out.some(c => c.t) ? [] : loot.filter(c => c.t && !me.has(c.id));
  if (able.length) out[2] = { ...shuffle(dice(run, 5, taken(run)), able)[0] };
  return out;
}
function take(run, card) {
  const c = run.stage === 'loot' && run.loot.find(o => o.id === card.id); if (!c || mine(run).has(c.id)) return false;
  run.cards.push({ ...c });
  if (taken(run) >= picks(run)) next(run);
  return true;
}
// 换规矩：亮三条没有的；交牌，点数加起来够价钱就行，老K 不能交
const camp = run => shuffle(dice(run, 4), RULE.map(q => q.id).filter(k => !run.rules.includes(k))).slice(0, 3);
function pay(run, id, ids) {
  const q = RULE[id], use = run.cards.filter(c => ids.includes(c.id));
  if (run.stage !== 'camp' || !q || run.rules.includes(id)) return false;
  if (use.length !== ids.length || use.some(c => c.r === KING) || sum(use, c => c.r) < q.cost) return false;
  run.cards = run.cards.filter(c => !use.includes(c)); run.dead.push(...use.map(c => ({ ...c, f: run.f, by: -1, how: 'fire' })));
  run.rules.push(id); next(run);
  return true;
}
// 过了第一章，梅花A 的皇冠给活下来的小兵戴：最大的五个里挑一个当老K，只能一次。改：原来只有 Q 能戴，可打完第一章手里有 Q 的十局里不到一局
const heirs = run => run.won && !run.crowned ? run.cards.filter(c => c.r !== KING).sort((a, b) => b.r - a.r || b.kills - a.kills || a.id - b.id).slice(0, 5) : [];
function crown(run, id) {
  const c = heirs(run).find(c => c.id === id); if (!c) return false;
  c.was = c.r; c.r = KING; run.crowned = true;
  return true;
}

const api = { T, LANES, RULE, TRAIT, rng, newRun, foes, openBattle, unseen, kin, stayOdds, ahead, retreat, advance, value, canPlace, place, unplace, preview, clash, grown, finish, picks, offer, take, next, camp, pay, heirs, crown };
root.Rules = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
