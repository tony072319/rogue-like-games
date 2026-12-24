'use strict';
// 程序替身：瞎摆、只顾杀、看一步、会往后想四种打法，照空跑程序 oldk.cpp 移植。用来调难度、找毛病、自动试玩。
// 往后想一步要打上万回合，所以里面把一场仗压成一条整数数组，抄一份很快。规则和 rules.js 一样，改规则时两边一起改；test/bot.test.js 拿几万个局面对过。
(function (root) {
const R = root.Rules || require('./rules.js'), T = R.T, L = 5, KING = 13, QUEEN = 12;
const LEVEL = ['', '瞎摆', '只顾杀', '看一步', '会往后想'];
const P = {
  SAMP: 220, // 随手摆几种，挑打完最好的
  CAND: 10, ROLL: 10, LM: 14, // 会往后想：挑几种细想，每种往后打几遍，往后打时每回合摆几种
  BACK: 8, BSAMP: 24, // 想撤哪一路：每种往后打几遍，撤完摆几种
  PLAY: 24, // 挑俘虏、换规矩：每种选法往后打几遍
  peek: false, // 挑摆法时看得见牌堆的真先后：不算数，只在想知道“看得见能强多少”时打开
};
const dice = R.rng(1), any = () => dice.n(4294967296); // 拿主意用
const Z = R.rng(1); // 往后打用：每遍重新给种子，几种摆法碰上同样的运气才好比

// ── 压紧的一场仗 ── S 是一条整数数组，下面是各段从哪儿开始。带 [路*4] 的每路占 4 格
const MX = 64, SZ = 400; // 最多几张牌；一共多长
const W = 0, KC = 64, USED = 128; // 每张牌：在哪、砍倒几个、命硬用过没有
const DP = 192, DN = 361, H = 368, HN = 362; // 牌堆（最后一张是最上面的）和张数，手牌（十张，再加救回来的老K，留 32 格）和张数
const LN = 266, LC = 306, PL = 316, MP = 321; // 每一路：站着的牌[路*4]、几张、还剩几点、上限
const LY = 286, LYC = 311; // 每一路：躺着的老K[路*4]、几个
const EF = 326, EH = 331, EP = 336, EC = 356; // 每一路：眼前的怪（没有是 -1）、他剩几点、后面的怪[路*4]、几个
const MORE = 363, DEAD = 364, RND = 365, LOST = 366; // 下回合多摸几张、死了几张、第几回合、输了没有
const DECK = 0, HAND = 1, LANE = 2, REST = 3, GONE = 4, LIE = 5, WHERE = ['deck', 'hand', 'lane', 'rest', 'dead', 'lie'];
// 打仗时不变的放在外面。牌：点数、花色、本事、能当哪几种花色（按位）；怪：点数、力气、种类、是不是人人都知道他在哪（梅花A）
const RK = new Int32Array(MX), SU = new Int32Array(MX), TR = new Int32Array(MX), SM = new Int32Array(MX), RM = new Int32Array(MX);
const FR = new Int32Array(64), FH = new Int32Array(64), FK = new Int32Array(64), FB = new Int32Array(64);
let N = 0, FG = 0, ids = []; // 几张牌；有哪些规矩（按位）；怪的 id
const on = k => FG >> k & 1; // 编号和 Rules.RULE 一样：0 断桥 1 拜把 2 红黑 3 哀兵 4 敢死 5 独苗 6 亲征 7 伯乐 8 替身 9 人海 10 铁桶 11 军粮 12 绊马
function setCards(cards, rules) {
  N = cards.length; FG = 0;
  for (const k of rules) FG |= 1 << k;
  cards.forEach((c, i) => { RK[i] = c.r; SU[i] = c.s; TR[i] = c.t; RM[i] = c.t === 4 ? 15 : 1 << c.s; SM[i] = c.t === 4 ? 15 : on(2) ? 5 << c.s % 2 : 1 << c.s });
}
function setFoes(list) {
  ids = list.map(e => e.id);
  list.forEach((e, k) => { FR[k] = e.r; FH[k] = e.hp; FK[k] = e.k; FB[k] = e.boss ? 1 : 0 });
}

const die = (S, c) => { S[W + c] = GONE; S[DEAD]++ };
const kin = (a, b) => SM[a] >> SU[b] & 1 || TR[b] === 4;
const can = (S, c, l) => !S[LC + l] || S[LC + l] < T.STACK && Math.abs(RK[S[LN + l * 4]] - RK[c]) <= on(1) * T.BRO && (RK[c] !== KING || crowned(S, l) < T.KINGS);
const crowned = (S, l) => { let n = 0; for (let i = 0; i < S[LC + l]; i++) n += RK[S[LN + l * 4 + i]] === KING; return n }; // 这一路站了几个老K
function runUp(a, b, c, gap) {
  const x = b - a, y = c - b;
  return x >= 1 && x <= gap && y >= 1 && y <= gap || x <= -1 && x >= -gap && y <= -1 && y >= -gap;
}
function left(S) { for (let l = 0; l < L; l++) if (S[EF + l] >= 0 || S[EC + l]) return true; return false } // 还有怪没有
function kings(S) { for (let i = 0; i < N; i++) if (RK[i] === KING && S[W + i] !== GONE) return true; return false }
function step(S) { // 空了的路，后面的怪顶上来
  for (let l = 0; l < L; l++) {
    if (S[EF + l] >= 0 || !S[EC + l]) continue;
    const q = EP + l * 4, e = S[q];
    S[EF + l] = e; S[EH + l] = FH[e]; S[EC + l]--;
    for (let i = 0; i < S[EC + l]; i++) S[q + i] = S[q + i + 1];
  }
}
function draw(S, k) {
  k += on(11) + S[MORE]; S[MORE] = 0;
  for (; k > 0 && S[DN] && S[HN] < T.HMAX; k--) { const c = S[DP + --S[DN]]; S[W + c] = HAND; S[H + S[HN]++] = c }
}
const drop = (S, k) => { const c = S[H + k]; S[H + k] = S[H + --S[HN]]; return c }; // 拿走一张手牌，末尾那张补空位
function put(S, k, l) {
  const v = RK[S[H + k]] + (on(3) ? Math.min(4, S[DEAD]) : 0) + (on(9) ? S[DN] / 10 | 0 : 0), c = drop(S, k);
  if (!S[LC + l]) S[PL + l] = S[MP + l] = 0;
  S[LN + l * 4 + S[LC + l]++] = c; S[W + c] = LANE; S[PL + l] += v; S[MP + l] += v;
}
function back(S, l) {
  for (let i = 0; i < S[LC + l]; i++) S[W + S[LN + l * 4 + i]] = REST;
  S[LC + l] = S[PL + l] = 0;
}

// 开打，每一步和 rules.js 的 clash 一样
const mask = new Int32Array(5), suit = new Int32Array(5); // 每一路：有哪几种花色、凑成了哪几种同花（按位）
const PD = new Int32Array(20), PN = new Int32Array(5); // 上回合就躺着的老K
const DC = new Int32Array(24), DL = new Int32Array(24); let nd = 0; // 这一轮倒下的牌（-1 是已经有了下场）、在哪一路、几张
function fall(S, l) {
  for (let i = 0; i < S[LC + l]; i++) { DC[nd] = S[LN + l * 4 + i]; DL[nd++] = l }
  S[LC + l] = S[PL + l] = 0;
}
function clash(S) {
  let fs = 0, es = 0, form = 0, solo = 0, lone = 0, held = 0; // 都是按路的位：我们先出手、对面先出手、成了阵、独苗、亲征、有人挡
  nd = 0;
  for (let l = 0; l < L; l++) {
    const n = S[LC + l], o = LN + l * 4, bit = 1 << l;
    mask[l] = suit[l] = 0;
    for (let i = 0; i < n; i++) { const c = S[o + i]; mask[l] |= T.BOTH ? SM[c] : RM[c]; if (TR[c] === 1) fs |= bit }
    if (n > 1) form |= bit;
    if (n === 1 && on(6) && RK[S[o]] === KING) { fs |= bit; lone |= bit }
    if (n && on(5) && !(l && S[LC + l - 1]) && !(l < L - 1 && S[LC + l + 1])) solo |= bit;
    if (S[EF + l] >= 0 && FK[S[EF + l]] === 1) es |= bit;
    PN[l] = S[LYC + l]; S[LYC + l] = 0;
    for (let i = 0; i < PN[l]; i++) PD[l * 4 + i] = S[LY + l * 4 + i];
  }
  for (let i = 0; i < 3; i++) {
    const a = S[EF + i], b = S[EF + i + 1], c = S[EF + i + 2], o = LN + i * 4; let m = mask[i] & mask[i + 1] & mask[i + 2];
    if (on(2) && !T.BOTH) for (let s = 0; s < 2; s++) if (!(m & 5 << s) && mask[i] & 5 << s && mask[i + 1] & 5 << s && mask[i + 2] & 5 << s) m |= 1 << s; // 红黑：混着颜色凑的，黑的当黑桃、红的当红桃
    if (S[LC + i] && S[LC + i + 1] && S[LC + i + 2] && runUp(RK[S[o]], RK[S[o + 4]], RK[S[o + 8]], 1 + on(0))) { fs |= 7 << i; form |= 7 << i }
    if (a >= 0 && b >= 0 && c >= 0 && FR[a] && FR[b] && FR[c] && runUp(FR[a], FR[b], FR[c], 1)) es |= 7 << i;
    if (m) { suit[i] |= m; suit[i + 1] |= m; suit[i + 2] |= m; form |= 7 << i }
    if (m & 8) S[MORE] = T.DIAMOND;
  }
  let slain = false; // 梅花A 倒了没有
  // 一路一路砍：p 我们剩几点，x 对面剩几点
  for (let l = 0; l < L; l++) {
    const e = S[EF + l], n = S[LC + l], o = LN + l * 4, bit = 1 << l;
    if (e < 0 || !n) continue;
    let p = S[PL + l], x = S[EH + l], plus = (n > 1 && on(1) ? T.BROS : 0) + (solo & bit ? T.ALONE : 0) + (suit[l] & 1 ? T.SPADE : 0), skin = 0;
    for (let i = 0; i < n; i++) { const c = S[o + i]; if (TR[c] === 3) plus += RK[c]; if (TR[c] === 2) skin = 3 }
    const cut = (suit[l] & 4 ? T.CLUB : 0) + (n > 1 && on(10) ? 3 : 0) + skin, weak = FK[e] === 3 && !(form & bit), us = fs & bit, foe = es & bit;
    if (us && !foe) { x -= weak ? 1 : p + plus; if (x > 0) p -= Math.max(1, x - cut) }
    else if (foe && !us) { p -= Math.max(1, x - cut); if (p > 0) x -= weak ? 1 : p + plus }
    else { const hit = weak ? 1 : p + plus; p -= Math.max(1, x - cut); x -= hit }
    if (lone & bit) p -= T.TIRE;
    if (p <= 0) for (let i = 0; i < n; i++) { const c = S[o + i]; if (TR[c] === 5) x -= 8; if (on(4) && RK[c] <= 5) x -= RK[c] } // 爆竹、敢死
    held |= bit;
    if (x > 0) S[EH + l] = x;
    else { for (let i = 0; i < n; i++) S[KC + S[o + i]]++; S[EF + l] = -1; S[EH + l] = 0; if (FB[e]) slain = true }
    if (p > 0) S[PL + l] = p; else fall(S, l);
  }
  if (slain && T.FLEE) for (let l = 0; l < L; l++) { S[EF + l] = -1; S[EH + l] = S[EC + l] = 0 } // 剩下的全跑
  // 打两边的扫旁边，红桃回血
  for (let l = 0; l < L; l++) {
    if (S[EF + l] < 0 || FK[S[EF + l]] !== 2) continue;
    for (let j = l - 1; j <= l + 1; j += 2) if (j >= 0 && j < L && S[LC + j]) { S[PL + j] -= 2; if (S[PL + j] <= 0) fall(S, j) }
  }
  for (let l = 0; l < L; l++) if (suit[l] & 2 && S[LC + l]) S[PL + l] = Math.min(S[MP + l], S[PL + l] + T.HEART);
  // 倒下的：有替身的老K 回手里，命硬的头一回也回手里，别的老K 躺下，剩下的死
  const spare = i => { const c = DC[i]; DC[i] = -1; if (T.SPARED === 'hand') { S[W + c] = HAND; S[H + S[HN]++] = c } else S[W + c] = REST }, tough = c => TR[c] === 6 && !S[USED + c];
  if (on(8)) for (let i = 0; i < nd; i++) {
    if (RK[DC[i]] !== KING || tough(DC[i]) || !S[HN]) continue;
    let b = 0; for (let k = 1; k < S[HN]; k++) if (RK[S[H + k]] < RK[S[H + b]]) b = k;
    if (RK[S[H + b]] === KING) continue;
    die(S, drop(S, b)); spare(i);
  }
  for (let i = 0; i < nd; i++) if (DC[i] >= 0 && tough(DC[i])) { S[USED + DC[i]] = 1; spare(i) }
  for (let i = 0; i < nd; i++) {
    const c = DC[i], l = DL[i]; if (c < 0) continue;
    if (RK[c] === KING) { S[W + c] = LIE; S[LY + l * 4 + S[LYC + l]++] = c } else die(S, c);
  }
  // 没人挡的咬牌，咬完就走；梅花A 不走，没咬够还要吞掉一路
  for (let l = 0; l < L; l++) {
    if (S[EF + l] < 0 || held >> l & 1) continue;
    let k = Math.ceil(S[EH + l] / (T.BITE + (on(12) ? 3 : 0)));
    while (k > 0 && bite(S)) k--;
    if (!FB[S[EF + l]]) { S[EF + l] = -1; S[EH + l] = 0 } else if (k) gulp(S);
  }
  // 躺了一回合的老K
  const won = !left(S);
  for (let l = 0; l < L; l++) for (let i = 0; i < PN[l]; i++) {
    const x = PD[l * 4 + i]; let by = false;
    for (let q = 0; q < S[LC + l]; q++) if (kin(S[LN + l * 4 + q], x)) by = true;
    if (by && T.SPARED === 'hand') { S[W + x] = HAND; S[H + S[HN]++] = x } else if (by || won) S[W + x] = REST; else die(S, x);
  }
  if (won) for (let l = 0; l < L; l++) { for (let i = 0; i < S[LYC + l]; i++) S[W + S[LY + l * 4 + i]] = REST; S[LYC + l] = 0 }
  if (!kings(S)) S[LOST] = 1;
  S[RND]++;
}
function bite(S) { // 咬一张：牌堆最上面的，手里最大的，歇着的最大的；没得咬返回 false
  let b = 0;
  if (S[DN]) { die(S, S[DP + --S[DN]]); return true }
  if (S[HN]) { for (let i = 1; i < S[HN]; i++) if (RK[S[H + i]] > RK[S[H + b]]) b = i; die(S, drop(S, b)); return true }
  b = -1; for (let i = 0; i < N; i++) if (S[W + i] === REST && (b < 0 || RK[i] > RK[b])) b = i;
  if (b >= 0) die(S, b);
  return b >= 0;
}

function gulp(S) { // 场上剩得最多的那一路整个没了
  let b = -1; for (let l = 0; l < L; l++) if (S[LC + l] && (b < 0 || S[PL + l] > S[PL + b])) b = l;
  if (b < 0) return;
  for (let i = 0; i < S[LC + b]; i++) die(S, S[LN + b * 4 + i]);
  S[LC + b] = S[PL + b] = 0;
}

// ── 估值 ── 点数越大越值，有本事加一点；老K 头几个最值钱
const VAL = [], TV = [0, 4, 3, 3, 2, 2, 4], KV = [-400, 0, 45, 75, 97, 113, 125, 134, 141, 147, 152];
for (let r = 0; r < 14; r++) for (let t = 0; t < 7; t++) VAL[r * 8 + t] = Math.min(r, 12) ** 1.6 / 5 + (r === 12 ? 6 : r === 11 ? 2.5 : 0) + TV[t];
const kv = k => KV[Math.min(k, 10)];
const need = () => on(7) ? 1 : T.NEED; // 砍倒几个才升点
function grown(S, i) { // 和 Rules.grown 一样
  const r = RK[i], up = Math.max(0, S[KC + i] - need() + 1);
  return r >= QUEEN ? r : Math.min(QUEEN, r + up + (up && on(7) ? 1 : 0));
}
function army(S) { // 剩下的家底
  let v = 0, k = 0, lie = 0;
  for (let i = 0; i < N; i++) {
    const w = S[W + i], n = S[KC + i]; if (w === GONE) continue;
    if (RK[i] === KING) { k++; if (w === LIE) lie++ }
    else v += VAL[grown(S, i) * 8 + TR[i]] + (n && n < need() && w === LANE ? .4 : 0); // 还站着、快升点的多值一点
  }
  return v + kv(k) - (lie ? .5 * (kv(k) - kv(k - lie)) : 0); // 躺着的老K 只算一半
}
const FAR = { foe: .35, own: .12 }, KILL = { foe: 1, own: 0 }; // 看重什么：对面剩的力气，手里和场上的力气。看一步用 FAR，只顾杀用 KILL
function score(S, care) {
  if (S[LOST]) return -1e5;
  let v = army(S), e = 0;
  for (let l = 0; l < L; l++) {
    if (S[EF + l] >= 0) e += S[EH + l];
    for (let i = 0; i < S[EC + l]; i++) e += FH[S[EP + l * 4 + i]];
    if (S[LC + l]) v += care.own * .7 * S[PL + l];
  }
  for (let i = 0; i < S[HN]; i++) v += care.own * RK[S[H + i]];
  return v - care.foe * e;
}

// ── 随手摆 ── 一边摆一边记到 out 里（牌、路、牌、路……），返回摆了几张。careful：多半挑打得过的路
const C2 = new Int32Array(5);
function wild(S, r, careful, out) {
  let n = 0; const go = (k, l) => { out[n * 2] = S[H + k]; out[n * 2 + 1] = l; n++; put(S, k, l) };
  if (!S[HN]) return 0;
  for (let l = 0; l < L; l++) { // 老K 躺着的空路，多半派个兄弟去
    if (!S[LYC + l] || S[LC + l] || !r.n(4)) continue;
    let b = -1; for (let i = 0; i < S[HN]; i++) if (kin(S[H + i], S[LY + l * 4]) && (b < 0 || r.n(2))) b = i;
    if (b >= 0) go(b, l);
  }
  if (!S[HN]) return n;
  const want = Math.min(10, n + (careful ? 1 + r.n(Math.min(S[HN], 8)) : r.n(S[HN] + 1)));
  for (let t = 0; n < want && S[HN] && t < 40; t++) {
    const k = r.n(S[HN]), c = S[H + k], l = careful && r.n(10) < 7 ? fit(S, c, r) : r.n(L);
    if (l >= 0 && can(S, c, l)) go(k, l);
  }
  return n;
}
function fit(S, c, r) { // 给这张牌挑一条有怪、还没压住的路，多半挑刚好打得过的；没有就是 -1
  let k = 0, best = -1, bd = 99;
  for (let l = 0; l < L; l++) if (S[EF + l] >= 0 && can(S, c, l) && (!S[LC + l] || S[PL + l] <= S[EH + l])) C2[k++] = l;
  if (!k) return -1;
  if (!r.n(3)) return C2[r.n(k)];
  for (let i = 0; i < k; i++) {
    const l = C2[i], d = RK[c] + (S[LC + l] ? S[PL + l] : 0) - S[EH + l], a = d > 0 ? d : 20 - d;
    if (a < bd) { bd = a; best = l }
  }
  return best;
}
function apply(S, plan, n) { for (let i = 0; i < n; i++) for (let k = 0; k < S[HN]; k++) if (S[H + k] === plan[i * 2]) { put(S, k, plan[i * 2 + 1]); break } }
// 随手摆 M 种，各打一下，最好的留在 BEST 里，返回它摆了几张；给了 all 就每种都存下来
const Q = new Int16Array(SZ), TMP = new Int16Array(24), BEST = new Int16Array(24);
function greedy(S, r, M, care, all) {
  let bv = -Infinity, bn = 0;
  for (let k = 0; k < M; k++) {
    Q.set(S); const n = wild(Q, r, true, TMP);
    clash(Q); const v = score(Q, care);
    if (all) all.push({ v, n, plan: TMP.slice(0, n * 2) });
    if (v > bv) { bv = v; bn = n; BEST.set(TMP) }
  }
  return bn;
}
// 明摆着活不过下一个的，撤最值钱的那一路。下一个：眼前的，或后面站着的梅花A，或没露面的平均
function plainBack(S) {
  let t = 0, k = 0, best = -1, bv = 0;
  for (let l = 0; l < L; l++) for (let i = 0; i < S[EC + l]; i++) { const e = S[EP + l * 4 + i]; if (!FB[e]) { t += FH[e]; k++ } }
  const mean = k ? t / k | 0 : 0;
  for (let l = 0; l < L; l++) {
    const q = S[EP + l * 4], next = S[EF + l] >= 0 ? S[EH + l] : !S[EC + l] ? 0 : FB[q] ? FH[q] : mean;
    if (!S[LC + l] || !next || S[PL + l] > next) continue;
    let v = 0; for (let i = 0; i < S[LC + l]; i++) { const c = S[LN + l * 4 + i]; v += RK[c] === KING ? 30 : VAL[RK[c] * 8 + TR[c]] }
    if (v > bv) { bv = v; best = l }
  }
  return best;
}
// 没翻开的怪和没抽到的牌都重新洗：程序只知道名单，不知道先后
const PO = new Int32Array(20);
function hide(S, r) {
  const swap = (a, b) => { const x = S[a]; S[a] = S[b]; S[b] = x };
  let k = 0; for (let l = 0; l < L; l++) for (let i = 0; i < S[EC + l]; i++) if (!FB[S[EP + l * 4 + i]]) PO[k++] = EP + l * 4 + i;
  for (let i = k - 1; i > 0; i--) swap(PO[i], PO[r.n(i + 1)]);
  for (let i = S[DN] - 1; i > 0; i--) swap(DP + i, DP + r.n(i + 1));
}
function finish(S, r) { // 用看一步的打法把这场打完，看剩下的家底
  for (let g = 0; g < 16 && !S[LOST] && left(S); g++) {
    if (S[RND]) { const b = plainBack(S); if (b >= 0) back(S, b); step(S); draw(S, T.DRAW) }
    apply(S, BEST, greedy(S, r, P.LM, FAR)); clash(S);
  }
  return S[LOST] ? -400 : army(S);
}

// ── 往后想 ── 挑出几种，每种都从这里把整场打完好多遍，看平均剩多少家底
const X = new Int16Array(SZ);
function think(S) {
  const all = [], pick = []; let last = Infinity;
  greedy(S, dice, P.SAMP, FAR, all); all.sort((a, b) => b.v - a.v);
  for (const x of all) if (pick.length < P.CAND && Math.abs(x.v - last) >= 1e-9) { last = x.v; pick.push(x) } // 分数一模一样的多半是同一种摆法，只留一个
  pick.push({ n: 0, plan: [] }); // 一张不出也算一种
  const sum = pick.map(() => 0);
  for (let k = 0; k < P.ROLL; k++) {
    const s = any();
    pick.forEach((x, i) => { Z.s = s; X.set(S); hide(X, Z); apply(X, x.plan, x.n); clash(X); sum[i] += finish(X, Z) });
  }
  return pick[sum.indexOf(Math.max(...sum))].plan;
}
function thinkBack(S) {
  const seeds = Array.from({ length: P.BACK }, any), lanes = [0, 1, 2, 3, 4].filter(l => S[LC + l] && (S[EF + l] >= 0 || S[EC + l]));
  let best = -1, bv = -Infinity; if (!lanes.length) return -1;
  for (const l of [-1, ...lanes]) {
    let t = 0;
    for (const s of seeds) {
      Z.s = s; X.set(S); hide(X, Z); if (l >= 0) back(X, l);
      step(X); draw(X, T.DRAW); apply(X, BEST, greedy(X, Z, P.BSAMP, FAR)); clash(X); t += finish(X, Z);
    }
    if (t > bv) { bv = t; best = l }
  }
  return best;
}

// ── 从 B 搬进来 ── 先按编号排好再洗，牌堆和怪的真先后一点都不看
function load(B, peek = P.peek) {
  const S = new Int16Array(SZ), list = B.lane.flatMap(a => a.foe ? [a.foe, ...a.q] : a.q), at = new Map(list.map((e, k) => [e, k]));
  const seen = e => peek || e.boss, hidden = B.lane.flatMap(a => a.q.filter(e => !seen(e))).sort((a, b) => b.id - a.id);
  setCards(B.c, B.rules); setFoes(list.map(e => ({ ...e, hp: e.max })));
  B.c.forEach((c, i) => { S[W + i] = WHERE.indexOf(c.w); S[KC + i] = c.kc; S[USED + i] = c.used ? 1 : 0 });
  S.set(peek ? B.deck : B.deck.slice().sort((a, b) => a - b), DP); S[DN] = B.deck.length;
  S.set(B.hand, H); S[HN] = B.hand.length;
  B.lane.forEach((a, l) => {
    S.set(a.us, LN + l * 4); S[LC + l] = a.us.length; S[PL + l] = a.pool; S[MP + l] = a.max;
    S.set(a.lie, LY + l * 4); S[LYC + l] = a.lie.length;
    S[EF + l] = a.foe ? at.get(a.foe) : -1; S[EH + l] = a.foe ? a.foe.hp : 0;
    a.q.forEach((e, i) => { S[EP + l * 4 + i] = at.get(seen(e) ? e : hidden.pop()) }); S[EC + l] = a.q.length;
  });
  S[MORE] = B.more; S[DEAD] = B.deadN; S[RND] = B.rnd;
  if (!peek) hide(S, dice);
  return S;
}
function plan(B, level = 4) {
  const S = load(B);
  if (B.phase === 'keep') {
    if (level > 1) return { retreat: level === 4 ? thinkBack(S) : plainBack(S) };
    const l = dice.n(L); return { retreat: S[LC + l] && dice.n(2) ? l : -1 };
  }
  let p = TMP, n = 0;
  if (level === 1) n = wild(S, dice, false, TMP);
  else if (level === 4) { p = think(S); n = p.length / 2 }
  else { n = greedy(S, dice, P.SAMP, level === 2 ? KILL : FAR); p = BEST }
  return { moves: Array.from({ length: n }, (_, i) => ({ i: p[i * 2], lane: p[i * 2 + 1] })) };
}

// ── 挑俘虏、换规矩 ── 每种选法都拿去用看一步的打法往后打几场，看哪种家底最厚
const F = new Int16Array(SZ);
function ahead(cards, rules, f, fights) {
  cards = cards.map(c => ({ r: c.r, s: c.s, t: c.t }));
  for (let q = 0; q < fights && f < T.FOES.length; q++, f++) {
    const S = F, list = R.foes(f, Z);
    setCards(cards, rules); setFoes(list);
    S.fill(0); S[DN] = N; for (let i = 0; i < N; i++) S[DP + i] = i;
    for (let i = N - 1; i > 0; i--) { const j = Z.n(i + 1), x = S[DP + i]; S[DP + i] = S[DP + j]; S[DP + j] = x }
    for (let l = 0; l < L; l++) S[EF + l] = -1;
    list.forEach((_, k) => { const l = k % L; S[EP + l * 4 + S[EC + l]++] = k });
    draw(S, T.HAND); step(S); finish(S, Z);
    if (S[LOST] || left(S)) return -300 + 20 * q;
    cards = cards.filter((c, i) => { c.r = grown(S, i); return S[W + i] !== GONE });
  }
  let v = 0, k = 0;
  for (const c of cards) if (c.r === KING) k++; else v += VAL[c.r * 8 + c.t];
  return v + kv(k);
}
function choose(opts, f, fights) {
  const sum = opts.map(() => 0);
  for (let q = 0; q < P.PLAY; q++) { const s = any(); opts.forEach((o, i) => { Z.s = s; sum[i] += ahead(o.cards, o.rules, f, fights) }) }
  return sum.indexOf(Math.max(...sum));
}
const loot = (run, cards, level = 4) => level === 1 ? 0 : choose(cards.map(c => ({ cards: [...run.cards, c], rules: run.rules })), run.f + 1, 2);
// 交哪几张凑够 cost 点：big 假，从最不值钱的交起；big 真，挑几张大一点的，张数少。凑不够是 null
function bill(run, cost, big) {
  const list = run.cards.filter(c => c.r !== KING).sort((a, b) => VAL[a.r * 8 + a.t] - VAL[b.r * 8 + b.t]), use = []; let sum = 0;
  if (big) list.reverse();
  for (const c of list) if (sum < cost && (!big || c.r <= Math.floor((cost + 1) / 2) + 1)) { use.push(c); sum += c.r }
  return sum < cost ? null : use;
}
function camp(run, offer, level = 4) {
  const deals = [], add = (id, big) => { const use = bill(run, R.RULE[id].cost, big); if (use) deals.push({ id, use, cards: run.cards.filter(c => !use.includes(c)), rules: [...run.rules, id] }) };
  if (level === 1) add(offer[0], false); else for (const id of offer) { add(id, false); add(id, true) }
  const d = level === 1 ? deals[0] : deals[choose([{ cards: run.cards, rules: run.rules }, ...deals], run.f + 1, 3) - 1]; // 第一种选法是不换
  return d ? { id: d.id, pay: d.use.map(c => c.id) } : null;
}

// 从头到尾打一场，返回打完的 B
function fight(B, level) {
  while (B.phase === 'keep' || B.phase === 'place') {
    const p = plan(B, level);
    if (B.phase === 'keep') { R.retreat(B, p.retreat); R.advance(B) }
    else { for (const m of p.moves) R.place(B, m.i, m.lane); R.clash(B) }
  }
  return B;
}
const seed = n => { dice.s = n >>> 0 };

// 给测试看的：把 S 摊开成和 B 好比的样子
const cut = (S, at, n) => Array.from(S.subarray(at, at + n));
const viewLane = (S, l) => [cut(S, LN + l * 4, S[LC + l]), S[PL + l], S[LC + l] ? S[MP + l] : 0, S[EF + l] >= 0 ? S[EH + l] : 0, cut(S, EP + l * 4, S[EC + l]).map(k => ids[k]), cut(S, LY + l * 4, S[LYC + l])];
const view = S => ({ w: cut(S, W, N).map(k => WHERE[k]), kc: cut(S, KC, N), used: cut(S, USED, N).map(Boolean), deck: cut(S, DP, S[DN]), hand: cut(S, H, S[HN]), lane: [0, 1, 2, 3, 4].map(l => viewLane(S, l)), more: S[MORE], dead: S[DEAD], rnd: S[RND] });
const api = { LEVEL, P, seed, plan, loot, camp, bill, fight, _: { MX, load, view, step, draw, put, back, can, clash, grown, lost: S => !!S[LOST] } };
root.Bot = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
