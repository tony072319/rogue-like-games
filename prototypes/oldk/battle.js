'use strict';
// 一场仗：摆牌、看预览、照着规则吐出来的事件演。规则只管算，这里只管让人看懂、让人过瘾。
(function (root) {
const D = root.Draw, C = D.C, S = root.Soldier, F = root.Fx, T = root.Txt, UI = root.UI, R = root.Rules;
const Snd = () => root.Snd, play = (n, o) => root.Snd && root.Snd.play(n, o), cl = F.cl;
let L, run, B, V, A, Q, seq, pars, phase, t, done, settled, drag, sel, talk, info, ghost, fast, banner, big, seen, mood, st;
let pv, P1, P0, act = false, want = null; // P1 冲的预览，P0 稳的预览，pv＝眼下亮着的那个。want：玩家自己挑的（null＝没挑，替他挑）
// phase：intro 开场 / place 摆牌 / play 正在演 / over 打完了
// ---- 位置 ----
const SPOT = [[[0, 0]], [[-10, 0], [10, 0]], [[-10, 2], [10, 2], [0, -8]], [[-10, 2], [10, 2], [-10, -8], [10, -8]]]; // 叠着的排成方阵：先站前头两个，再站后头
const laneSpot = (l, k, n) => { const s = SPOT[Math.min(4, n) - 1][k] || [0, 0], g = V && V.lane[l].lie.length ? 1 : 0; return [L.lx[l] + s[0] + g * (n > 1 ? 7 : 11), L.ourY + s[1] + g * 3] }; // 那一路躺着老K：兵站到他右前方护着
// 手牌：同花色的挨着，花色之间空一条缝
function handRow() {
  const h = V.hand, brk = k => k > 0 && !order && B.c[h[k]].s !== B.c[h[k - 1]].s, m = h.filter((_, k) => brk(k)).length, q = 5, gap = h.length > 1 ? Math.min(UI.CW + 1, (L.handW - UI.CW - m * q) / (h.length - 1)) : 0;
  let x = L.handX + L.handW / 2 - ((h.length - 1) * gap + m * q) / 2; return h.map((_, k) => { if (k) x += gap + (brk(k) ? q : 0); return Math.round(x) });
}
const handSpot = k => [handRow()[k], L.handY];
const isK = i => R.isK(B.c[i]);
let order = 0; const sorted = h => h.slice().sort((a, b) => { a = B.c[a]; b = B.c[b]; return order ? a.r - b.r || a.s - b.s : a.s - b.s || a.r - b.r }); // 0 按花色（默认），1 按大小

// ---- 看得见的那份状态：演的时候慢慢追上规则 ----
function sync() {
  V = { lane: B.lane.map(q => ({ us: q.us.slice(), pool: q.pool, max: q.max, foe: q.foe ? q.foe.id : null, hp: q.foe ? q.foe.hp : 0, fmax: q.foe ? q.foe.max : 0, lie: q.lie.slice(), q: q.q.map(f => f.id) })), hand: sorted(B.hand), deck: B.deck.length, dead: B.deadN, drum: B.drum, kst: {} };
  B.c.forEach((c, i) => { if (isK(i)) V.kst[i] = c.w; Object.assign(A[i].c, { r: c.r, up: c.up }) });
}
function actor(c, i) { return { i, c: { r: c.r, s: c.s, t: c.t, id: c.id * 7 + 3, up: c.up }, x: L.deckX, y: L.deckY, ox: 0, oy: 0, face: '', arm: 0, rot: 0, sx: 1, sy: 1, up: 0, vis: false, card: 1, flash: 0, melt: 0, lie: 0, sc: 1 } }
function foeActor(f, l) { return { f, l, x: L.lx[l], y: L.backY, ox: 0, oy: 0, face: '', arm: 0, rot: 0, sx: 1, sy: 1, up: 0, vis: true, back: 1, flash: 0, walk: 0, melt: 0, pose: 'idle', u: 0, seenHp: f.hp } }
const STILL = { sx: 1, sy: 1, ox: 0, oy: 0, up: 0, arm: 0, rot: 0, flat: 0 }; // 站稳了：不压扁、不悬空
function place0() { // 全部直接就位（换屏幕大小、读档时用）
  V.hand.forEach((i, k) => { const p = handSpot(k); Object.assign(A[i], STILL, { x: p[0], y: p[1], vis: true, card: 1 }) });
  V.lane.forEach((q, l) => { q.us.forEach((i, k) => { const p = laneSpot(l, k, q.us.length); Object.assign(A[i], STILL, { x: p[0], y: p[1], vis: true, card: 0 }) }); q.lie.forEach(i => Object.assign(A[i], STILL, { x: L.lx[l], y: L.ourY + 2, vis: true, card: 0, lie: 1, down: 1, crown: { x: L.lx[l], y: L.ourY + 1, vy: 0, t: 0 } })); if (q.foe != null) Object.assign(Q[q.foe], STILL, { x: L.lx[l], y: L.foeY, back: 0, walk: 0 }); q.q.forEach(id => Object.assign(Q[id], { x: L.lx[l], y: L.backY, sx: 1, sy: 1 })) });
}
function settle(d = .22) { // 手牌和场上的人各回各位
  V.hand.forEach((i, k) => { if (drag && drag.on && drag.i === i) return; const p = handSpot(k), a = A[i]; a.vis = true; a.card = 1; F.to(a, { x: p[0], y: p[1] - (sel === i ? 8 : 0) }, d) });
  V.lane.forEach((q, l) => q.us.forEach((i, k) => { const p = laneSpot(l, k, q.us.length), a = A[i]; F.to(a, { x: p[0], y: p[1] }, d) }));
}

// ---- 时间线里常用的 ----
const par = g => { const q = F.seq(); q.go(g); pars.push(q); return q };
function* all() { while (pars.length) yield .016 }
const say = (key, o = {}) => { if (seen[key] || !T.HINT[key]) return false; seen[key] = 1; root.Store.set('hints', seen); talk = { key, text: T.fill(T.HINT[o.as || key], o), t: 0, who: o.who == null ? speaker() : o.who, lane: o.lane, at: o.at, up: o.up }; play('sel', { v: .5 }); return true };
function speaker() { const ks = B.c.map((c, i) => i).filter(i => isK(i) && B.c[i].w !== 'dead' && B.c[i].w !== 'lie'); const h = ks.find(i => B.c[i].s === 1); return B.c[h == null ? (ks[0] == null ? 0 : ks[0]) : h].s }

// ==================== 开场 ====================
let tallRow = 0; // 右边牌子上“后面还有几个”最多占几行
function start(run_, cb, end) { // cb：规则一分出胜负就叫（先存档）；end：画面演完了再叫（换屏）
  tallRow = 0;
  L = root.Main.L; run = run_; settled = cb; done = end; B = R.openBattle(run); seq = F.seq(); pars = []; t = 0; drag = null; sel = null; talk = null; info = null; ghost = null; fast = 0; big = null; phase = 'intro'; mood = {}; rips = []; reveal = null; LATER.length = 0; st = { blown: 0 }; seen = root.Store.get('hints', {}); if (!seen || typeof seen !== 'object') seen = {}; order = root.Store.get('byrank', 0) ? 1 : 0; sure = 0; want = null;
  A = B.c.map(actor); Q = {}; B.lane.forEach((q, l) => { if (q.foe) Q[q.foe.id] = foeActor(q.foe, l); q.q.forEach(f => Q[f.id] = foeActor(f, l)) });
  sync(); V.hand = []; V.deck = B.deck.length + B.hand.length; const first = V.lane.map(q => q.foe); V.lane.forEach((q, l) => { if (q.foe != null) { q.q.unshift(q.foe); q.foe = null } });
  F.clear(); st.pal = 0; if (root.Snd) Snd().music('think'); seq.go(intro(first)); calc();
}
function* intro(first) {
  const w = T.FIGHT[run.f]; banner = { a: w.h, b: w.n, t: 0 }; play('watch', { i: run.f + 1 }); yield .5; par(dealIn(B.hand.slice())); yield .95; banner = null; yield* all();
  if (B.lane.some(q => q.q.some(f => f.boss) || (q.foe && q.foe.boss))) { play('roar', { v: .6 }); F.shake(3); yield .5 }
  yield* foesIn(first.map((id, l) => id == null ? null : { lane: l, id }).filter(Boolean));
  sync(); settle(.1); round();
}
function round() { phase = 'place'; want = null; told = 0; Object.assign(mood, { nr: 0, nf: 0, ns: 0, w: [], pass: [], cuts: [] }); calc(); mood.nr = pv.runs.length; mood.nf = pv.flush.length; mood.ns = royal().length; hints() }
// 新来的怪：走上来。头一排边走边转过身；后一排跟着亮相，早早看清下一个是几点
function* foesIn(list) {
  if (list.length) play('march');
  for (const e of list) { const a = Q[e.id], q = V.lane[e.lane]; q.q = q.q.filter(x => x !== e.id); q.foe = e.id; q.hp = a.f.hp; q.fmax = a.f.max; a.walk = 11; F.to(a, { y: L.foeY }, .42, 'lin') }
  if (list.length) yield .44; let k = 0;
  for (const e of list) {
    const a = Q[e.id]; a.walk = 0; if (a.f.boss) { yield* bossIn(a); continue }
    if (a.back) { yield* turnUp(a, k++); yield .1 } else { a.sy = .86; F.to(a, { sy: 1 }, .16, 'back'); F.dust(a.x, a.y, 4); if (a.f.r >= 10) F.shake(2) }
  }
  for (const q of V.lane) { const a = q.q.length ? Q[q.q[0]] : null; if (a && a.back) { par(turnUp(a, k++, .6)); yield .07 } } // 后一排
  yield* all(); yield .08;
}
function* turnUp(a, k, v = .9) { F.to(a, { sx: .05 }, .07, 'in'); yield .07; a.back = 0; play('flip', { i: k, v: a.f.r >= 10 ? v + .3 : v }); F.to(a, { sx: 1 }, .12, 'back'); F.dust(a.x, a.y, 4); if (a.f.r >= 10 && v > .8) { F.shake(a.f.r >= 12 ? 4 : 2.5); a.sy = 1.18; F.to(a, { sy: 1 }, .25, 'back') } }
function* bossIn(a) {
  play('roar'); a.back = 0; F.shake(7); mood.boss = 1; if (root.Snd) Snd().music('boss');
  if (run.f === 3 && !st.blown) { yield .5; a.pose = 'blow'; a.u = 0; F.to(a, { u: 1 }, 1.1, 'lin'); yield .55; play('blow'); F.to(st, { blown: 1 }, .7, 'io'); for (let i = 0; i < 24; i++) F.smoke(L.lx[2] + F.rnd(-50, 50), L.horizon - 10, 1); yield 1; a.pose = 'idle' } else yield .5;
}
function* dealIn(ids) { let k = 0; const n = ids.filter(i => !V.hand.includes(i)).length; if (n) F.text('摸 ' + n + ' 张', L.deckX + 14, Math.min(L.sortY - 2, L.deckY - 22), C.p1, { d: 1.1, bg: 1, up: 4 }); for (const i of ids) { if (V.hand.includes(i)) continue; const a = A[i]; V.hand = sorted(V.hand.concat(i)); V.deck = Math.max(0, V.deck - 1); Object.assign(a, { x: L.deckX, y: L.deckY - 4, vis: true, card: 1, sx: .1, rot: 0 }); F.to(a, { sx: 1 }, .18); play('draw', { i: k++ }); if (isK(i)) V.kst[i] = 'hand'; settle(.2); yield .07 } yield .12 }

// ==================== 预览 ====================
// 冲、稳各算一遍。玩家没挑的时候：冲得动就亮冲，不然亮稳
function calc() {
  if (B.phase !== 'place') { pv = P1 = P0 = null; act = false; return } const b = ghost ? ghost.b : B;
  P1 = R.preview(b, true); P0 = P1.go ? R.preview(b, false) : P1; act = P1.go && (want == null ? P1.pass.length > 0 || P1.kills > P0.kills : !!want); pv = act ? P1 : P0; if (!ghost && talk && MOOT[talk.key] && MOOT[talk.key]()) talk = null;
}
// 说到一半，牌一挪就不对了的话：马上收掉
const MOOT = { cut: () => !act || !pv.cut.some(c => c[2] === 'alive' && c[1]), open: () => !act || !pv.cut.some(c => c[2] === 'open'), bite: () => !pv.bites, pull: () => weak() < 0, calm: () => !!P1.go, limit: () => R.spare(B) > 0, swap: () => false, idle: () => !P1.cut.some(c => c[2] === 'idle'), weak: () => !P1.cut.some(c => c[2] === 'alive' && !c[1]) };
const weak = () => { let w = -1; if (!B.off) B.lane.forEach((q, l) => { if (old(l).length && pv.lane[l].us.die && doomed(q.us) && (w < 0 || q.us.some(isK))) w = l }); return w }; // 以前就站着、这回合撑不过去的是哪一路：先说老K。命硬的头一回倒下是回手里，不算
function ghostAt(i, l) { // 假装已经放上去，看看会怎样
  if (ghost && ghost.i === i && ghost.l === l) return; ghost = null;
  const c = JSON.parse(JSON.stringify(B)), from = drag ? drag.from : -1; if (from >= 0) R.unplace(c, i);
  if (l >= 0) { const o = swapOut(c, i, l), why = R.canPlace(c, i, l); if (!why) { R.place(c, i, l); swapIn(c, o, from); ghost = { i, l, b: c } } else { for (const x of o) R.place(c, x, l); ghost = { i, l, why, b: c } } }
  else if (from >= 0) ghost = { i, l: -1, b: c };
  calc();
}
// 那一路只有这回合刚放的、点数又不一样：换下来；是从别的路拖过来的，就两路对调
function swapOut(b, i, l) { const q = b.lane[l]; if (!q.us.length || !q.us.every(x => q.fresh.includes(x)) || !['rank', 'king'].includes(R.canPlace(b, i, l))) return []; const o = q.us.slice(); o.forEach(x => R.unplace(b, x)); return o }
const swapIn = (b, o, from) => { if (from >= 0) for (const x of o) if (!R.canPlace(b, x, from)) R.place(b, x, from) };
const saver = (b, l, k) => b.lane[l].us.some(i => R.kin(B.c[i], k)); // 这一路站着能救 k 的
const old = l => B.lane[l].us.filter(i => !B.lane[l].fresh.includes(i)); // 以前就站在那儿的

// ==================== 提示 ====================
// 一次只教一件。要紧的随时说；平常的，一个回合最多一条
let told = 0;
const novice = () => run.first && !run.f && !B.rnd; // 第一次玩的头一回合：手把手
function lead() { // 摆到哪步说哪句。先往一头铺：隔壁、再隔壁……铺到头了再铺另一头
  const kl = B.lane.findIndex(q => q.us.some(isK)), free = [1, 2, 3, 4, -1, -2, -3, -4].find(d => kl + d >= 0 && kl + d < 5 && !B.lane[kl + d].us.length), n = Math.abs(free || 0), boss = B.c[kl >= 0 ? B.lane[kl].us[0] : B.hand.find(isK)], cut = [...Array(Math.max(0, n - 1)).keys()].map(d => kl + (d + 1) * Math.sign(free)).find(l => !P1.lane[l].foe.die); // cut：中间哪一路没砍死，劲就到不了下一路
  const [k, o] = kl < 0 ? ['king', { lane: 2 }] : act && pv.kills === 5 ? ['go', { at: 'go' }] : cut != null ? ['weak', { lane: cut, up: 1 }] : free == null || !R.spare(B) ? ['near', {}] : [n > 1 ? 'three' : B.lane.some((q, l) => l !== kl && q.us.length) ? 'side' : 'two', { lane: kl + free, up: 1 }], s = T.fill(T.LEAD[k], { n: n + 1 });
  if (talk && talk.key === 'L' + k) Object.assign(talk, { lane: null, at: null, up: 0, text: s }, o); else talk = { key: 'L' + k, text: s, t: 0, who: boss ? boss.s : speaker(), stay: 1, ...o };
}
function hints() {
  if (phase !== 'place') return; if (novice()) { lead(); return }
  const tell = (k, o) => say(k, o) && !!++told, lie = B.c.find(c => c.w === 'lie'), g0 = mood.gone; mood.gone = null; if (g0 != null && say('gone', { s: T.SU[g0] })) return;
  if (lie && (say('down', { s: T.SU[lie.s], who: lie.s, w: '这' }) || !canSave(lie) && say('down0', { s: T.SU[lie.s], who: lie.s }))) return;
  const foes = B.lane.map(q => q.foe), put = B.lane.reduce((n, q) => n + q.fresh.length, 0), ranks = B.hand.map(i => B.c[i].r), kl = B.lane.findIndex(q => q.us.some(isK)), who = k => foes.findIndex(f => f && !f.boss && f.k === k), at = k => ({ lane: who(k) });
  if (foes[2] && foes[2].boss && (say('boss', { lane: 2, hp: foes[2].hp, n: Math.ceil(foes[2].hp / R.T.BITE[B.f]) }) || B.lane[2].us.length && !pv.lane[2].foe.die && say('boss2', { lane: 2 })) || who(1) >= 0 && say('fast', at(1)) || who(2) >= 0 && say('bomb', at(2))) return;
  if (!B.deck.length && B.hand.length && say('empty') || B.c.filter(c => R.isK(c) && c.w !== 'dead').length === 1 && say('last')) return;
  if (mood.bank) { mood.bank = 0; if (say('drum', { at: 'go' })) return }
  if (told >= 1) return;
  if (kl >= 0 && !put && P1.lane[kl].foe.die && tell('again', { who: B.c[B.lane[kl].us[0]].s, lane: kl })) return;
  // 谁站不住了：先说老K
  const w = weak(); if (w >= 0) { const i = old(w)[0], k = isK(i); if (tell('pull', { c: T.name(B.c[i]), as: k ? 'pullK' : 'pull', who: k ? B.c[i].s : undefined, lane: w, up: 1 })) return }
  if (kl < 0 && !B.hand.some(isK) && tell('calm', { at: 'stay' })) return;
  if (kl >= 0) { const ks = B.lane[kl].us.find(isK), n = B.c[ks].ab.length; if (n && tell('ab', { s: '老K' + T.SU[B.c[ks].s], n })) return }
  const no0 = !P1.pass.length && P1.cut.find(c => !c[1]); if (no0 && put && tell(no0[2] === 'idle' ? 'idle' : 'weak', { who: B.c[B.lane[no0[0]].us[0]].s, lane: no0[0], up: 1 })) return; // 老K 冲不起来：说清为什么
  if (act && pv.cut.some(c => c[2] === 'alive' && c[1]) && tell('cut') || act && pv.cut.some(c => c[2] === 'open') && tell('open')) return;
  if (put && !R.spare(B) && B.hand.length && tell('limit')) return;
  if (canRun(ranks) && tell('run') || pv.bites && put && tell('bite')) return;
  const two = ranks.find(r => r < 13 && B.lane.some(q => q.us.length && B.c[q.us[0]].r === r)) || ranks.find((r, k) => r < 13 && ranks.indexOf(r) !== k); if (two && B.rnd && tell('stack')) return;
  if (pv.flush.length && tell('flush', { s: T.SU[pv.flush[0][3]], e: T.flush(pv.flush[0][3], B.f) })) return;
  const g = B.lane.findIndex(q => q.us.some(i => B.c[i].kc === 1 && B.c[i].r < 12)); if (g >= 0 && B.rnd && tell('grow', { c: T.name(B.c[B.lane[g].us.find(i => B.c[i].kc === 1 && B.c[i].r < 12)]), lane: g, up: 1 })) return;
}
const canSave = k => B.hand.some(i => R.kin(B.c[i], k)) || pv && pv.lane.some(x => x.save != null);
function canRun(ranks) { const pool = ranks.concat(...B.lane.map(q => q.us.length ? [B.c[q.us[0]].r] : [])).filter(r => r < 13); return pool.some(r => pool.includes(r + 1) && pool.includes(r + 2)) }

// ==================== 手指 ====================
function down(x, y, touch) {
  if (phase === 'play' || phase === 'intro') { fast = 1; calm = .4; return }
  if (calm > 0 && !(phase === 'place' && handAt(x, y) != null)) { calm = .4; return } // 刚才还在连点快放：别顺手把“冲”也点了
  const h = UI.at(x, y); if (!h || h.id !== 'pull') info = null; if (h) { UI.press(h.id); return } if (phase !== 'place') return; // “撤下来”就写在那条字上：手指抬起来之前不能收掉
  const i = handAt(x, y); if (i != null) { drag = { i, from: -1, x0: x, y0: y, x, y, on: false, touch }; return }
  const l = laneAt(x, y); if (l < 0) return; const q = B.lane[l], f = y > (L.foeY + L.ourY - 20) / 2 ? q.fresh[q.fresh.length - 1] : null;
  drag = sel == null && f != null ? { i: f, from: l, x0: x, y0: y, x, y, on: false, touch } : { lane: l, x0: x, y0: y };
}
const handAt = (x, y) => { if (y < L.handY - UI.CH - 10 || y > L.handY + 4) return null; let b = null, bd = 1e9; const row = handRow(); V.hand.forEach((i, k) => { const p = [row[k]], d = Math.abs(x - p[0]); if (d < 16 && d < bd) { bd = d; b = i } }); return b };
const laneAt = (x, y) => y > L.backY - 24 && y < L.plateY + 12 ? L.lane(x) : -1;
function move(x, y) {
  if (!drag || drag.i == null) { hoverAt(x, y); return } drag.x = x; drag.y = y;
  if (!drag.on && Math.hypot(x - drag.x0, y - drag.y0) > 5) { drag.on = true; sel = null; play('pick'); const a = A[drag.i]; a.card = 0; a.vis = true; F.kill(a); a.sx = .1; a.sy = 1; a.up = 0; F.to(a, { sx: 1 }, .16, 'back'); if (drag.from < 0) V.hand = V.hand.filter(i => i !== drag.i); else V.lane[drag.from].us = V.lane[drag.from].us.filter(i => i !== drag.i); settle(.15) }
  if (drag.on) { const yy = y - (drag.touch ? 22 : 6), l = yy < L.plateY + 6 && yy > L.backY - 30 ? L.lane(x) : -1; const g0 = ghost && ghost.l; ghostAt(drag.i, l); if (l >= 0 && l !== g0 && ghost && !ghost.why) play('sel', { v: .6 }) }
}
function hoverAt(x, y) { if (phase !== 'place') return; const h = UI.at(x, y); UI.hover(h ? h.id : null) }
function up(x, y) {
  const id = UI.downId; if (id) { UI.press(null); const h = UI.at(x, y); if (h && h.id === id) button(id, h.data); return }
  const d = drag; drag = null; if (!d) { fast = fast ? 1 : 0; return }
  if (d.i != null && d.on) { const g = ghost; ghost = null; if (g && !g.why && g.l >= 0) { if (d.from >= 0) R.unplace(B, d.i); put(d.i, g.l, d.from) } else { if (g && g.why) no(g.why, g.l); if (d.from >= 0) { sure = 0; R.unplace(B, d.i); play('back') } sync(); A[d.i].card = B.hand.includes(d.i) ? 1 : 0; settle(); calc(); hints() } return }
  if (d.i != null && d.from < 0) { sel = sel === d.i ? null : d.i; play('sel'); info = { c: B.c[d.i], t: 0 }; settle(.12); return }
  if (d.i != null) { sure = 0; R.unplace(B, d.i); play('back'); sync(); settle(); calc(); hints(); return }
  if (d.lane != null && laneAt(x, y) === d.lane) tap(d.lane, d.y0); // 按下以后滑到别处松手，就是反悔了
}
function tap(l, y0) {
  if (phase !== 'place') return; const q = B.lane[l];
  if (sel != null) { const i = sel, c = JSON.parse(JSON.stringify(B)); swapOut(c, i, l); const why = R.canPlace(c, i, l); sel = null; if (why) { no(why, l); settle() } else put(i, l); return }
  const mine = y0 > (L.foeY + L.ourY - 20) / 2; info = mine && q.us.length ? { l, t: 0 } : mine && q.lie.length ? { c: B.c[q.lie[0]], t: 0 } : y0 < L.backY + 4 && q.q.length ? { f: q.q[0].id, l, next: 1, t: 0 } : q.foe ? { f: q.foe.id, l, t: 0 } : null; if (info) { play('sel', { v: .6 }); if (talk && !talk.stay) talk = null } // 点上面看怪，点下面看自己人这一刀怎么算的
}
function no(why, l) { play('no'); const q = V.lane[l], s = why === 'limit' ? '这回合派满了，先收一个' : why === 'full' ? '最多四张' : why === 'king' ? '老K 一个人站一路' : '点数一样才能站一路', w = D.tw(s) / 2 + 6; F.text(s, cl(L.lx[l], w, L.W - w), L.bonY + 14, C.red, { d: 1.4, bg: 1, up: 2 }); q.us.forEach(i => { const a = A[i]; a.ox = 3; F.to(a, { ox: 0 }, .3, 'bounce') }) }
function put(i, l, from = -1) {
  const o = swapOut(B, i, l); sure = 0; R.place(B, i, l); swapIn(B, o, from); sync(); sel = null; const a = A[i], q = V.lane[l], n = q.us.length; a.card = 0; a.vis = true; settle(.14); const p = laneSpot(l, q.us.indexOf(i), n); F.kill(a); const big1 = isK(i) || B.c[i].r > 10; a.x = p[0]; a.y = p[1]; a.up = 15; a.sx = 1; a.sy = 1; a.flat = 1; F.to(a, { up: 0 }, .09, 'in');
  setTimeoutF(.09, () => { play('drop', { v: isK(i) ? 1.2 : .8 }); F.dust(a.x, a.y, isK(i) ? 14 : 6); if (isK(i)) F.shake(3) });
  setTimeoutF(.19, () => { a.flat = 0; a.sy = .1; a.sx = 1.35; F.to(a, { sx: 1, sy: 1 }, big1 ? .34 : .28, 'back'); play(n > 1 ? 'stack' : 'stand', { i: n - 1 }); if (isK(i)) F.star(a.x, a.y - 26, 8) });
  calc(); const nr = pv.runs.length, nf = pv.flush.length, ns = royal().length, top = ns > (mood.ns || 0), newF = nf > (mood.nf || 0), newR = nr > (mood.nr || 0); Object.assign(mood, { nr, nf, ns });
  if (top) { const r = royal().pop(); if (!newR) play('run', { v: .7 }); F.shake(2); F.hush(); F.text('同花顺！', L.lx[r[1]], L.bonY + 20, C.yel, { z: 2, d: 1.5, up: 4 }); for (let k = 0; k < 3; k++) F.star(L.lx[r[k]], L.ourY - 20, 10, [C.g2, C.wht, C[S.TINT[r[3]]]]) } // 又连号又同花：两行字并成一行大的
  if (newR) { play('run', { v: .7 }); const r = pv.runs[nr - 1]; mood.flash = .25; mood.flashRun = 1; for (let k = 0; k < 3; k++) { const q = V.lane[r[k]].us; q.forEach(x => { A[x].up = 7; F.to(A[x], { up: 0 }, .3, 'bounce', k * .06) }); F.star(L.lx[r[k]], L.ourY - 20, 4) } }
  if (newF) { const r = pv.flush[nf - 1]; play('flush', { i: r[3], v: .8 }); mood.flash = .25; mood.flashRun = newR ? 1 : 0 }
  if (talk && !talk.stay && (['stack', 'run', 'limit', 'again', 'drum'].includes(talk.key) || talk.t > 2.5)) talk = null; if (!talk || talk.stay) hints(); if (!talk) info = { l, t: 0 }; // 没话说的时候，把刚放下的这一刀算给他看
}
// 凑成了什么：字条贴在脚底下那一条，不压着人和数字
const labs = {}; // 每一路各一张，中间还有一张；挤到一块时，旧的让新的
function label(s, x, c, k = 'mid') { const w = D.tw(s) / 2 + 6, X = cl(x, w, L.W - w); for (const j in labs) { const o = labs[j]; if (o.t < o.d && (j === k + '' || Math.abs(o.x - X) < o.lw + w - 3)) o.d = o.t } labs[k] = F.text(s, X, L.bonY + 14, c, { d: 1.2, bg: 1, up: 2 }); labs[k].lw = w }
const royal = () => pv ? pv.flush.filter(f => pv.runs.some(r => r[0] === f[0])) : []; // 同花顺：同样三路，又连号又同花
let sure = 0, calm = 0; const LATER = []; const setTimeoutF = (d, f) => LATER.push({ d, f });
function button(id, data) {
  if (id === 'go' || id === 'stay') choose(id === 'go'); else if (id === 'nogo') { play('no'); talk = null; info = { s: ['场上没有老K，冲不起来。', B.hand.some(isK) ? '先把他派上去。' : '这回合先稳一手。'], t: 0 } } else if (id === 'dead') root.Main.wall(); else if (id === 'help') root.Main.help(); else if (id === 'mute') root.Main.mute();
  else if (id === 'sort') { order = 1 - order; root.Store.set('byrank', order); play('draw'); V.hand = sorted(V.hand); settle(.18) } else if (id === 'king') { play('sel'); if (talk && !talk.stay) talk = null; info = { k: data, t: 0 } } else if (id === 'pull') pull(data);
}
// 点暗着的那个：先换过来看看；点亮着的：真打。要出大事的，再问一句
function choose(go) {
  if (phase !== 'place' || go && !P1.go) return;
  if (go !== act) { want = go ? 1 : 0; sure = 0; calc(); play('sel'); mood.pick = .3; if (!talk || !talk.stay) { talk = null; say('swap') } return }
  if (sure > 2.2) return; const idle = B.hand.length && R.spare(B) > 0 && !B.lane.some(q => q.us.length) && pv.bites, risk = pv.lose > .3 || !pv.win && (pv.downs.length || pv.lane.some(q => q.gone.length)) || pv.kingOdds > .7;
  if ((idle || risk) && sure <= 0) { sure = 2.6; play('no'); return } hit();
}
const go = () => choose(act);
function hit() { const m = act; sure = 0; phase = 'play'; talk = null; info = null; sel = null; ghost = null; fast = 0; play(m ? 'go' : 'ok'); mood.runs = pv.runs; seq.go(clash(m)) }
// 撤：站着的那几个走下来歇着，这场不上了
function pull(l) {
  const us = old(l); if (!R.pull(B, l)) { play('no'); return } play('back'); info = null; if (talk && talk.key === 'pull') talk = null; sync(); settle(); calc();
  for (const i of us) { const a = A[i]; Object.assign(a, { vis: true, card: 0, walk: 12, face: 'happy' }); F.to(a, { x: a.x < L.W / 2 ? a.x - 6 : a.x + 6, y: L.handY + 10 }, .5, 'in'); setTimeoutF(.5, () => { a.vis = false; a.walk = 0; a.face = '' }) }
  hints();
}

// ==================== 开打 ====================
const WAVE = { duel: 1, pass: 1, sweep: 1, jump: 1, cut: 1 };
function* clash(go) {
  F.hush(); // 摆牌时飘着的字先收掉，别跟开打喊的叠在一起
  const ev = R.clash(B, go); if (B.phase !== 'keep') settled(B.phase, B); mood.swept = 0; mood.k = mood.ki = mood.tick = 0; mood.cuts = []; mood.pass = []; mood.w = []; if (root.Snd && !mood.boss) Snd().music('fight');
  V.lane.forEach(q => { const f = q.foe != null && q.us.length ? Q[q.foe] : null; if (f && f.f.boss) { f.pose = 'raise'; f.u = 0; F.to(f, { u: 1 }, .6, 'lin'); play('roar', { v: .4 }) } }); yield .1; // 大个子先高高举起来，轮到他再砸
  const fin = ev.findIndex(e => (e.t === 'duel' && e.foeDie || e.t === 'sweep' && e.die) && Q[V.lane[e.lane].foe].f.boss);
  if (fin >= 0) { // 梅花A 就倒在这一回合：别的路先打完、先收尸，最后才轮到他；他一倒，别的怪就跑
    const l = ev[fin].lane, pick = f => { const r = ev.filter(f); for (const e of r) ev.splice(ev.indexOf(e), 1); return r }, fell = e => ['tough', 'die', 'down'].includes(e.t);
    pick(e => e.t === 'heal' || e.t === 'mend'); const his = pick(e => e.lane === l && (e.t === 'duel' || e.t === 'sweep')), run = pick(e => e.t === 'flee'), mine = pick(e => fell(e) && e.lane === l), rest = pick(fell); his.forEach(e => { e.step = 9 }); ev.splice(ev.findIndex(e => !WAVE[e.t] && !['run', 'flush', 'charge'].includes(e.t)), 0, ...rest, ...his, ...mine, ...run);
  }
  for (let n = 0; n < ev.length; n++) {
    const e = ev[n];
    if (e.t === 'run') yield* showRun(e, ev.some(f => f.t === 'flush' && f.lanes[0] === e.lanes[0])); else if (e.t === 'flush') yield* showFlush(e); else if (e.t === 'charge') yield* charge(e);
    else if (WAVE[e.t]) { const list = [e]; while (ev[n + 1] && WAVE[ev[n + 1].t]) list.push(ev[++n]); yield* waves(list) }
    else if (e.t === 'drum') { if (e.to > e.from) { V.drum = e.to; mood.beat = .3; mood.bank = 1; play('bank', { i: e.to - 1 }); F.text('鼓 +1', L.stay[0] + L.stay[2] / 2, L.stay[1] - 2, C.g2, { d: 1, bg: 1, up: 6 }); yield .3 } else V.drum = e.to }
    else if (e.t === 'mend') { play('heal'); for (const x of e.lanes) { const q = V.lane[x.lane]; q.pool = x.to; q.us.forEach(i => { A[i].face = 'happy' }); F.heart(L.lx[x.lane], L.ourY - 18); F.text('+' + (x.to - x.from), L.lx[x.lane] + 12, L.ourY - 18, C.grn, { num: 1, up: 9 }) } label(R.ABILITY[12].name + '！全满', L.W / 2, C.grn); yield .45 }
    else if (e.t === 'flee') yield* flee(e); else if (e.t === 'splash') yield* splash(e); else if (e.t === 'heal') { const q = V.lane[e.lane]; q.pool = e.to; play('heal'); F.heart(L.lx[e.lane], L.ourY - 18); F.text('+' + (e.to - e.from), L.lx[e.lane] + 16, L.ourY - 18, C.hl, { num: 1, up: 9 }); yield .22 }
    else if (e.t === 'tough') { const a = A[e.i]; F.text('命硬！', a.x, a.y - 20, C.yel, { up: 4 }); play('phew'); yield* toHand(e.i, e.lane, 'happy') }
    else if (e.t === 'die') { yield* tear(e.i, e.lane) } else if (e.t === 'down') yield* kingDown(e);
    else if (e.t === 'bite') yield* bite(e); else if (e.t === 'save') yield* save(e); else if (e.t === 'gone') yield* gone(e);
    else if (e.t === 'carry') { const a = A[e.i]; play('save', { v: .7 }); F.text('抬回来了', a.x, a.y - 30, C.yel); yield* toRest(e.i, e.lane, 1) }
    else if (e.t === 'more') { const s = (e.plays ? '多派 ' + e.plays + ' 个' : '') + (e.plays && e.n ? '，' : '') + (e.n ? '多摸 ' + e.n + ' 张' : ''); F.text('下回合' + s, L.W / 2, L.handY - 48, C.dl, { d: 1.3, bg: 1 }); play('draw'); yield .3 }
    else if (e.t === 'won') { yield* won(); return } else if (e.t === 'lost') { yield* lost(); return }
  }
  mood.runs = null; yield .15; sync(); settle(.15); for (const i in A) { A[i].face = ''; A[i].arm = 0 } if (root.Snd && !mood.boss) Snd().music('think');
  F.hush(); yield* nextRound();
}
// 后面的怪上来，补牌，接着摆
function* nextRound() {
  const ev = R.advance(B), foes = ev.filter(e => e.t === 'foe').map(e => ({ lane: e.lane, id: e.foe.id })); if (ev.some(e => e.t === 'full')) F.text('手里满了', L.W / 2, L.handY - 46, C.org);
  if (foes.length || V.lane.some(q => q.q.length)) yield* foesIn(foes); yield* dealIn(ev.filter(e => e.t === 'draw').map(e => e.i)); sync(); settle(.1); round(); fast = 0;
}

// ---- 冲 ---- 先擂攒下的鼓，再喊“冲！”；老K 砍倒面前的，一步一步往两边传，越远 ×几 越大、越响、越震
function* charge(e) {
  for (let d = 0; d < e.drum; d++) { play('drum', { i: d }); V.drum = Math.max(0, V.drum - 1); mood.beat = .2; F.shake(2 + d * 1.5); for (const l of e.kings) { plate(l, 1 + R.T.DRUM * (d + 1)); F.ring(L.lx[l], L.ourY - 18, 18 + d * 7, C.g2, .3) } yield .24 }
  big = { go: 1, t: 0, x: L.W / 2, y: Math.round((L.foeY + L.ourY) / 2) - 40 }; play('charge', { i: e.drum }); F.shake(4 + e.drum); F.flash(40);
  for (const l of e.kings) V.lane[l].us.forEach(i => { const a = A[i]; a.face = 'fierce'; a.arm = -.9; a.up = 10; F.to(a, { up: 0 }, .32, 'bounce') }); yield .42; big = null;
}
const plate = (l, x, add = 0) => { mood.w[l] = { x, add, t: 0 } }, extra = a => a.reduce((n, q) => n + q[1], 0); // 演的时候那一路金牌子上写几
function* waves(list) {
  for (let s = 0; s < 5; s++) {
    const now = list.filter(e => e.step === s), of = t => now.filter(e => e.t === t); if (!now.length) continue;
    const to = [...new Set(of('pass').map(e => e.to))]; // 传到谁那儿：箭头亮起来，金牌子砸下来
    if (to.length) { for (const e of of('pass')) mood.pass.push([e.from, e.to]); play('times', { i: mood.tick = s }); for (const l of to) { const e = of('pass').find(e => e.to === l); plate(l, e.w); V.lane[l].us.forEach(i => { A[i].up = 5 + s; A[i].face = 'fierce'; F.to(A[i], { up: 0 }, .22, 'bounce') }); F.star(L.lx[l], L.ourY - 16, 4 + s * 2) } yield .16 }
    for (const e of of('jump')) label('飞过去了', L.lx[e.lane], C.ice);
    if (of('sweep').length) { for (const e of of('sweep')) par(sweep(e)); yield* all() }
    if (of('duel').length) { for (const e of of('duel')) par(duel(e, s)); yield* all() }
    for (const e of of('cut')) cutAt(e); if (of('cut').some(e => e.why !== 'idle' || !e.dir)) yield .22;
  }
  for (const d of list) if (d.step >= 8) { par(d.t === 'sweep' ? sweep(d) : duel(d, d.step > 8 ? 4 : 0)); yield .3 } yield* all(); yield .06; // 8 是没冲到的，各打各的；9 是砍倒梅花A 的那一刀
}
function cutAt(e) { // 断了：一声闷响，边上一个红叉
  mood.cuts.push([e.lane, e.dir, e.why]); if (e.dir && (e.lane + e.dir < 0 || e.lane + e.dir > 4)) return; // 到头了，没地方可断
  play('cut'); F.shake(3); const x = e.dir ? (L.lx[e.lane] + L.lx[e.lane + e.dir]) / 2 : L.lx[e.lane]; F.smoke(x, L.ourY - 20, 4); const s = e.dir ? '断了' : e.why === 'idle' ? '面前没怪，冲不起来' : '没砍死，冲不起来'; F.text(s, x, L.ourY - 34, C.red, { d: 1, bg: 1, up: 4 });
}
function* sweep(e) { // 横扫：隔壁多出来的力气，一刀横着过来
  const q = V.lane[e.lane], f = Q[q.foe], x = L.lx[e.lane], y = L.foeY - 16; if (!f) return; label('横扫 -' + e.dmg, x, C.org); play('sweep'); F.slash(x, y, 22, 2.8, 6.6, C.g2, .22); yield .08; q.hp = Math.max(0, e.to); f.flash = .09; f.face = 'hurt'; F.text('-' + e.dmg, x + 13, L.foeY - 6, C.wht, { num: 1, up: 10 }); F.shake(3); yield .16; if (e.die) yield* foeDie(q, f, mood.ki++); else f.face = '';
}
const plus = k => k === 'spade' ? '♠' : k === 'two' ? '双刀' : R.ABILITY[k].name; // 多砍的几点是哪来的
// 本事一样一样亮出来，金牌子跟着翻
function* power(e) {
  const l = e.lane, x = L.lx[l], n = e.add.length + e.by.length, d = n > 3 ? .1 : .15; let m = e.w, ad = 0; if (e.x > 1 || m > 1) plate(l, m);
  for (const [k, v] of e.add) { ad += v; plate(l, m, ad); label(plus(k) + '+' + v, x, C.b2, l); play('add', { i: mood.tick }); yield d }
  for (const [k, v] of e.by) { m *= v; plate(l, m, ad); label(R.ABILITY[k].name + UI.x(v), x, C.yel, l); play('times', { i: ++mood.tick }); yield d }
}
// 一路对砍。s 第几步：越远越狠
function* duel(e, s) {
  const q = V.lane[e.lane], us = q.us.map(i => A[i]), f = Q[q.foe], x = L.lx[e.lane], my = (L.foeY + L.ourY) / 2 - 8, boss = f && f.f.boss; if (!f) return; const k = mood.k++; if (e.add.length || e.by.length) yield* power(e);
  const lose = e.usDie ? e.us.from : Math.max(0, e.us.from - e.us.to + e.train.length), v = Math.min(1, e.hit / (14 * R.T.K[B.f])) , u = Math.min(1, lose / 14), hot = e.x >= 12 ? 3 : e.x >= 2 ? 2 : 0;
  const hitF = function* () { us.forEach((a, k) => { a.face = 'fierce'; a.arm = .9; F.to(a, { oy: -20, arm: -.5 }, .1, 'in', k * .02) }); yield .1; q.hp = e.boom ? Math.max(e.foeDie ? 1 : e.foe.to, e.foe.from - e.hit) : e.foe.to; play(v > .7 || e.x >= 4 ? 'big' : 'hit', { i: k + s * 2, v: .7 + v * .5 }); F.spark(x, my, 6 + v * 14 + s * 4 | 0); F.slash(x, my + 4, 15 + s * 2, 2.6, 5.6, e.x >= 2 ? C.g2 : C.wht); if (hot) F.text(UI.x(e.x), x, my - 6, e.x >= 6 ? C.org : C.yel, { z: hot, d: .7, up: 18 }); F.text('-' + e.hit, x + (boss ? 24 : 13), L.foeY - 6, C.wht, { num: 1, up: 10 }); f.flash = .09; f.face = 'hurt'; f.oy = 0; F.to(f, { oy: -5 }, .06); F.stop(.03 + v * .04 + s * .012); F.shake(1.5 + v * 3 + s * 1.4 + (e.x >= 6 ? 2 : 0)); us.forEach(a => F.to(a, { oy: 0, arm: 0 }, .2, 'out', .05)); if (boss) { f.pose = 'hurt'; f.u = 0; F.to(f, { u: 1 }, .3) } };
  const hitU = function* () { if (boss) { f.pose = 'slam'; f.u = 0; F.to(f, { u: 1 }, .34, 'lin'); yield .16 } else { f.face = 'fierce'; f.arm = -.9; F.to(f, { oy: 20, arm: .6 }, .1, 'in'); yield .1 } q.pool = e.usDie ? 0 : e.us.to; play(u > .7 ? 'big' : 'hit', { i: k, v: .7 + u * .5, p: .8 }); F.spark(x, my + 6, 5 + u * 12 | 0, [C.hl, C.red, C.wht]); F.slash(x, my - 2, 15, -.6, 2.4, C.hl); if (lose > 0) F.text('-' + lose, x + 13, L.ourY - 12, C.red, { num: 1, up: 10 }); us.forEach(a => { if (lose > 0) { a.flash = .09; a.face = 'hurt' } a.oy = 0; F.to(a, { oy: 5 }, .06) }); F.stop(.03 + u * .05); F.shake(1.5 + u * 5); if (!boss) F.to(f, { oy: 0, arm: 0 }, .2, 'out', .05); us.forEach(a => F.to(a, { oy: 0 }, .16, 'out', .06)); if (boss) setTimeoutF(.3, () => { if (f.pose === 'slam') f.pose = 'idle' }) };
  if (e.first === 'us') { yield* hitF(); yield .12; if (lose > 0) { yield .06; yield* hitU() } } else if (e.first === 'foe') { yield* hitU(); yield .16; if (e.hit > 0) yield* hitF() } else { par(hitU()); yield* hitF() }
  F.to(f, { oy: 0 }, .12, 'out', .06); yield .14; if (e.boom) { play('boom'); F.burst(x, my, 30, C.l2, .4, 12); F.smoke(x, my, 8); F.shake(6); F.text('-' + e.boom, x + 16, L.foeY - 26, C.org, { num: 1, up: 9 }); q.hp = Math.max(0, e.foe.to); yield .15 } q.hp = Math.max(0, e.foe.to);
  if (e.usDie) us.forEach(a => { a.face = 'dead'; a.wob = 1 }); else { us.forEach(a => a.face = ''); if (q.pool === 1 && lose > 0) { F.text('险！', x, L.bonY + 13, C.org, { d: 1.2, up: 2 }); play('one') } }
  if (e.train.length) { play('up', { i: 1 }); for (const i of e.train) { Object.assign(A[i].c, { r: B.c[i].r, up: B.c[i].up }); F.text('+1', A[i].x + 8, A[i].y - 34, C.grn, { num: 1, up: 8 }) } q.max = Math.max(q.max, q.pool) }
  if (e.foeDie) yield* foeDie(q, f, mood.ki++); else f.face = '';
}
function* foeDie(q, f, k) {
  play('kill', { i: k }); const x = f.x, y = f.y; q.foe = null;
  if (f.f.boss) { F.slow(.35, 1.6); play('roar'); F.shake(10); F.flash(120); f.pose = 'die'; f.u = 0; f.dying = 1; F.to(f, { u: 1 }, 1.5, 'lin'); for (let i = 0; i < 5; i++) { F.shred(x + F.rnd(-20, 20), y - F.rnd(10, 50), 16, [C.r1, C.r2, C.r3, C.p1]); F.burst(x + F.rnd(-16, 16), y - F.rnd(10, 46), 26, C.l3); yield .16 } yield .5; f.vis = false; if (st.blown) { F.to(st, { blown: 0 }, .8, 'io'); play('fire'); yield .35 } return }
  F.burst(x, y - 14, 20, C.wht, .22, 8); F.shred(x, y - 12, 14 + f.f.r, [C.r1, C.r2, C.r3, C.r0, C.c1]); f.dying = 1; F.to(f, { up: 22, rot: F.rnd(-1.6, 1.6), melt: 1, ox: F.rnd(-10, 10) }, .32, 'out'); yield .1; setTimeoutF(.25, () => f.vis = false);
}
// 梅花A 一倒，剩下的吓破了胆：先一哆嗦，再一齐转身，一溜烟跑没影
function* flee(e) {
  const list = e.foes.map(id => Q[id]); V.lane.forEach(q => { q.foe = null; q.q = [] }); play('no'); let said = 0;
  for (const a of list) { Object.assign(a, { dying: 1, walk: 0, arm: 0, face: 'scared' }); a.up = a.back ? 5 : 11; F.to(a, { up: 0 }, .3, 'bounce'); if (!a.back && said++ < 2) F.text('快跑！', a.x, a.y - tallOf(a.f.r) - 12, C.wht, { d: .9 }) } yield .5;
  for (const a of list) if (!a.back) F.to(a, { sx: .05 }, .07, 'in'); yield .08; play('march'); let k = 0;
  for (const a of list) { F.kill(a); Object.assign(a, { back: 1, sx: 1, oy: 0, up: 0, walk: 19 }); F.dust(a.x, a.y, 5); F.to(a, { x: a.x + F.rnd(-7, 7), y: L.horizon + 3 }, .46 + .03 * (k++ % 5), 'in') } yield .3; play('march', { i: 1, v: .7 }); yield .28; for (const a of list) a.vis = false; yield .2;
}
// 我们的人没了：变回一张牌，撕成两半
function* tear(i, l) {
  const a = A[i]; V.lane[l].us = V.lane[l].us.filter(x => x !== i); a.vis = false; play('rip'); F.shake(3); F.stop(.05); F.shred(a.x, a.y - 14, 18); rips.push({ c: a.c, x: a.x, y: a.y, t: 0, k: S.hash(i + t * 60 | 0) }); V.dead++; mood.deadPop = 1; yield .24;
}
let rips = [];
function* toRest(i, l, joy) { const a = A[i]; V.lane[l].us = V.lane[l].us.filter(x => x !== i); V.lane[l].lie = V.lane[l].lie.filter(x => x !== i); if (isK(i)) V.kst[i] = 'rest'; a.lie = a.down = 0; a.rot = 0; a.face = joy ? 'happy' : 'hurt'; a.walk = 12; F.to(a, { y: L.handY + 12 }, .5, 'in'); yield .3; setTimeoutF(.25, () => { a.vis = false; a.walk = 0 }) }
// 老K 走回手边，变回一张牌
function* toHand(i, l, face) { const a = A[i], q = V.lane[l]; q.us = q.us.filter(x => x !== i); q.lie = q.lie.filter(x => x !== i); Object.assign(a, { lie: 0, down: 0, rot: 0, wob: 0, face, walk: 12, crown: null }); F.to(a, { y: L.handY + 10 }, .4, 'in'); yield .4; Object.assign(a, { walk: 0, face: '', card: 1, sx: .1 }); if (isK(i)) V.kst[i] = 'hand'; V.hand = sorted(V.hand.concat(i)); F.to(a, { sx: 1 }, .18); play('draw'); settle(.2); yield .2 }
// 老K 倒下：全场慢下来
function* kingDown(e) {
  const a = A[e.i], l = e.lane; V.lane[l].us = V.lane[l].us.filter(x => x !== e.i); V.lane[l].lie.push(e.i); V.kst[e.i] = 'lie'; play('down'); F.slow(.4, .8); F.shake(8); F.flash(60); a.wob = 0; a.face = 'dead'; a.down = 0; a.crown = { x: a.x, y: a.y - 40, vy: -60, t: 0 }; mood.dark = 1; mood.hole = [L.lx[l], L.ourY - 14, 42]; F.to(mood, { dark: 0 }, 1.6, 'in'); F.to(a, { lie: 1, x: L.lx[l], y: L.ourY + 2 }, .45, 'bounce'); big = { s: '老K' + T.SU[a.c.s] + ' 倒下了', c: C.red, t: 0, x: L.lx[l], y: L.ourY - 44 }; yield .34; F.dust(a.x, a.y, 16); play('beat'); yield .55; big = null; a.down = 1;
}
function* gone(e) { const a = A[e.i]; mood.gone = a.c.s; play('gone'); F.slow(.45, 1); mood.dark = 1; mood.hole = [L.lx[e.lane], L.ourY - 10, 38]; F.to(mood, { dark: 0 }, 2.2, 'in'); V.lane[e.lane].lie = V.lane[e.lane].lie.filter(x => x !== e.i); V.kst[e.i] = 'dead'; a.map = UI.GRAY; big = { s: '老K' + T.SU[a.c.s] + ' 没了', c: C.wht, t: 0, x: L.W / 2, y: L.ourY - 60, z: 2 }; yield .7; a.vis = false; play('rip'); F.shred(a.x, a.y - 8, 34, [C.p1, C.p0, C.g1, C.c1]); rips.push({ c: a.c, x: a.x, y: a.y, t: 0, k: .3 }); V.dead++; yield .7; big = null }
// 拖回来：全场暗下去只剩这一路，兄弟弯腰扶他起来，皇冠弹回头上，一块儿松口气
function* save(e) {
  const a = A[e.i], b = A[e.by], x = L.lx[e.lane], y = L.ourY; mood.dark = 1; mood.hole = [x, y - 16, 40]; F.to(mood, { dark: 0 }, 1.9, 'in'); play('beat'); b.face = 'fierce'; F.to(b, { x: x + 12, oy: 5 }, .2); yield .34;
  play('save'); F.stop(.05); F.flash(70); F.shake(4); F.burst(x, y - 16, 36, C.g2, .4, 13); F.star(x - 6, y - 16, 26); if (a.crown) { Object.assign(a.crown, { fly: 1, dx: -17, vy: 0 }); F.to(a.crown, { dx: 0, y: y - 40 }, .26, 'out') }
  F.to(a, { lie: 0, x: x - 12, y: y + 2 }, .28, 'back'); F.to(b, { oy: 0 }, .2, 'out'); a.face = b.face = 'happy'; big = { s: '拖回来了！', c: C.yel, t: 0, x, y: y - 74, z: L.W > 220 ? 2 : 1 }; yield .28;
  a.crown = null; F.heart(x - 6, y - 26, 10); a.cheer = b.cheer = 1; yield .7; a.cheer = b.cheer = 0; big = null; yield* toHand(e.i, e.lane, 'happy'); b.face = ''; F.to(b, { x: laneSpot(e.lane, Math.max(0, V.lane[e.lane].us.indexOf(e.by)), V.lane[e.lane].us.length)[0] }, .2);
}
function* splash(e) {
  const f = Q[V.lane[e.lane].foe], x = L.lx[e.to], y = L.ourY - 14, q = V.lane[e.to];
  if (f && f.f.boss) { const dir = e.to < e.lane ? -1 : 1; if (mood.swept !== dir) { mood.swept = dir; f.pose = 'sweep'; f.dir = dir; f.u = 0; F.to(f, { u: 1 }, .42, 'lin'); play('splash'); yield .22 } } else if (f) { const s = { x: f.x, y: f.y - 20 }; F.add({ x: s.x, y: s.y, vx: (x - s.x) / .3, vy: -60, g: 420, dr: 0, d: .3, c: C.red, w: 3, h: 3 }); yield .28; play('boom', { v: .7 }) }
  F.burst(x, y, 20, C.org, .3, 9); F.smoke(x, y, 4); F.shake(4); F.text('-' + e.dmg, x - 15, L.ourY - 14, C.org, { num: 1, up: 9 }); q.pool = Math.max(0, e.left); q.us.forEach(i => { const a = A[i]; a.flash = .1; a.face = e.die ? 'dead' : 'hurt'; a.wob = e.die ? 1 : 0; a.ox = e.to < e.lane ? -5 : 5; F.to(a, { ox: 0 }, .25) }); yield .24; if (f && f.f.boss) setTimeoutF(.2, () => { if (f.pose === 'sweep') f.pose = 'idle' });
}
// 没人挡的冲进牌堆，一张张咬，翻开看是谁
let reveal = null;
function* bite(e) {
  const q = V.lane[e.lane], f = Q[q.foe], boss = f && f.f.boss; if (!boss) q.foe = null;
  if (boss) { f.pose = 'raise'; f.u = 0; F.to(f, { u: 1 }, .4, 'lin'); play('roar', { v: .7 }); yield .46; f.pose = 'slam'; f.u = 0; F.to(f, { u: 1 }, .34, 'lin'); yield .16; F.shake(6) } // 梅花A 不走：一锤砸下来，牌一张张飞进他嘴里
  else if (f) { f.dying = f.run = 1; f.walk = 17; f.face = 'fierce'; F.to(f, { x: L.deckX, y: L.deckY - 2 }, .52, 'in'); play('march', { v: .8 }); yield .52; f.walk = 0 }
  F.shake(5); play('bite'); F.burst(L.deckX, L.deckY - 20, 22, C.red, .3); F.shred(L.deckX, L.deckY - 18, 10); let k = 0;
  if (f && !boss) { F.to(f, { up: 14, melt: 1 }, .3); setTimeoutF(.3, () => f.vis = false) }
  for (const x of e.cards) {
    const c = B.c[x.i], king = R.isK(c), sx = Math.round(L.W / 2), sy = L.tall ? Math.min(L.handY - 42, L.plateY + 100) : Math.min(L.H - 8, L.plateY + 92), slow = k < 2 || king; if (x.from === 'hand') V.hand = V.hand.filter(i => i !== x.i), settle(.1); else if (x.from === 'deck') V.deck = Math.max(0, V.deck - 1); else if (x.from === 'lane') { const u = V.lane[x.lane]; u.us = u.us.filter(i => i !== x.i); if (!u.us.length) u.pool = 0 } const from = x.from === 'lane' ? [A[x.i].x, A[x.i].y] : [L.deckX, L.deckY - 4]; A[x.i].vis = false;
    reveal = { c, x: from[0], y: from[1], sx: 1, back: 1, z: .6 }; F.to(reveal, { x: sx, y: sy, z: 2 }, .16); if (mood.dark < .5) { mood.dark = .62; mood.hole = [sx, sy - 38, 50] } play('turn', { i: k }); yield king ? .42 : slow ? .22 : .16; F.to(reveal, { sx: 0 }, .06, 'in'); yield .07; reveal.back = 0; F.to(reveal, { sx: 1 }, .1, 'back');
    if (king) { play('doom'); F.slow(.35, 1); F.shake(10); F.flash(90); mood.dark = 1; mood.hole = [sx, sy - 38, 52]; F.to(mood, { dark: 0 }, 2, 'in'); big = { s: '咬到老K' + T.SU[c.s] + ' 了！', c: C.red, t: 0, x: L.W / 2, y: sy - 106, z: L.W > 220 ? 2 : 1 }; V.kst[x.i] = 'dead'; yield .9; big = null } else { play('phew', { v: .6 }); yield slow ? .36 : .16 }
    if (boss) { const m = f.mouth || [f.x, f.y - 30]; F.to(reveal, { x: m[0], y: m[1] + 8, z: .4 }, .18, 'in'); yield .18; play('bite', { v: .7 }); F.shake(3); F.shred(m[0], m[1], king ? 40 : 16) } else { play('rip', { v: .8 }); F.shred(sx, sy - 34, king ? 40 : 18); rips.push({ c, x: sx, y: sy - 38, t: 0, z: 2 }) } reveal = null; V.dead++; mood.deadPop = 1; yield slow ? .14 : .08; k++;
  }
  if (mood.dark > 0 && mood.dark < .7) F.to(mood, { dark: 0 }, .25);
  if (boss) { f.pose = 'idle'; if (!mood.stay && B.phase !== 'lost') { mood.stay = 1; big = { s: '他还不走！', c: C.org, t: 0, x: L.W / 2, y: L.ourY - 44 }; yield .9; big = null } } yield .12;
}
function* showRun(e, both) { play('run'); big = { s: both ? '同花顺！' : '顺子！先出手', c: C.yel, t: 0, x: L.lx[e.lanes[1]], y: L.bonY - (both ? 5 : 0), z: both ? 2 : 1, bg: !both }; if (both) F.shake(3); for (const l of e.lanes) { V.lane[l].us.forEach(i => { A[i].up = 9; A[i].face = 'fierce'; F.to(A[i], { up: 0 }, .3, 'bounce') }); F.star(L.lx[l], L.ourY - 22, 6, [C.g2, C.g1, C.wht]); yield .09 } yield .3; big = null }
function* showFlush(e) { play('flush', { i: e.s }); big = { s: T.SU[e.s] + '同花！' + T.flush(e.s, B.f), c: C[S.TINT[e.s]], t: 0, x: L.lx[e.lanes[1]], y: L.bonY, bg: 1 }; for (const l of e.lanes) { V.lane[l].us.forEach(i => { A[i].up = 6; F.to(A[i], { up: 0 }, .3, 'bounce') }); for (let k = 0; k < 4; k++) F.add({ x: L.lx[l] + F.rnd(-10, 10), y: L.ourY - F.rnd(2, 20), vy: F.rnd(-40, -18), dr: 1, d: F.rnd(.4, .8), spr: 'sip' + e.s }) } yield .5; big = null }
function* won() { yield .15; sync(); if (st.blown) { F.to(st, { blown: 0 }, .8, 'io'); play('fire'); yield .5 } F.hush(); play('win'); const boss = run.f === 3; mood.won = { t: 0, s: boss ? '梅花A 倒了！' : '打赢了！' }; V.lane.forEach((q, l) => q.us.forEach((i, k) => { A[i].face = 'happy'; A[i].cheer = 1; F.star(L.lx[l], L.ourY - 26, 8) }));
  for (let k = 0; k < (boss ? 200 : 110); k++) { const up = k % 3 === 0; F.add({ x: F.rnd(0, L.W), y: up ? L.foeY + 6 : -F.rnd(2, 30), vx: up ? F.rnd(-40, 40) : 0, vy: up ? F.rnd(-150, 120) : F.rnd(70, 170), g: 26, dr: up ? 1.6 : .3, d: F.rnd(1.6, 2.8), c: F.pick([C.g2, C.g1, C.yel, C.wht, C.red, C.hl]), w: F.pick([2, 2, 3]), h: F.pick([1, 2, 2]), sway: F.rnd(14, 46), ph: F.rnd(0, 6), delay: up ? .16 : F.rnd(0, boss ? 1.4 : .7) }) } yield boss ? 2.6 : 1.7; mood.won = null; phase = 'over'; done() }
// 打赢了：一条黑底金边的横幅拉开，金字砸下来
function drawWon() { const w = mood.won, u = Math.min(1, w.t * 6), h = Math.round(44 * u), y = Math.round(L.foeY - 15), z = D.tw(w.s, 3) < L.W - 16 ? 3 : 2, k = w.t < .16 ? 0 : w.t < .22 ? 5 : w.t < .28 ? -2 : 0; D.rect(0, y - h / 2, L.W, h, C.blk, 1); for (const q of [-1, 1]) { D.rect(0, y + q * (h / 2 + 1) - 1, L.W, 2, C.g1, 1); D.rect(0, y + q * (h / 2 - 3), L.W, 1, C.g0, 1) } if (w.t < .16) return; const ty = y - 6 * z - 1 - k; D.text(w.s, L.W / 2, ty + 2, C.g0, C.blk, z, .5); D.text(w.s, L.W / 2, ty, C.g2, 0, z, .5); D.text(w.s, L.W / 2, ty - 1, C.yel, 0, z, .5) }
function* lost() { yield .3; play('lose'); if (root.Snd) Snd().music('lose'); mood.dark = 0; mood.hole = null; F.to(mood, { dark: 1 }, 1, 'io'); yield 1.2; phase = 'over'; done() }


// ==================== 每帧 ====================
function tick(dt) {
  if (calm > 0) calm -= dt; const k = fast && (phase === 'play' || phase === 'intro') ? 3 : 1; dt = F.tick(dt * k); t += dt; seq.tick(dt); for (const p of pars) p.tick(dt); pars = pars.filter(p => p.busy);
  for (const q of LATER) { q.d -= dt; if (q.d <= 0) { q.f(); q.done = 1 } } for (let i = LATER.length - 1; i >= 0; i--) if (LATER[i].done) LATER.splice(i, 1);
  for (const a of A) { if (a.flash > 0) a.flash -= dt; if (a.crown && !a.crown.fly) { a.crown.t += dt; a.crown.vy += 300 * dt; a.crown.y += a.crown.vy * dt; const g = a.y - 1; if (a.crown.y > g) { a.crown.y = g; a.crown.vy *= -.35; if (Math.abs(a.crown.vy) < 12) a.crown.vy = 0 } } } for (const id in Q) if (Q[id].flash > 0) Q[id].flash -= dt;
  if (sure > 0) sure -= dt; for (const k of ['flash', 'beat', 'pick']) if (mood[k] > 0) mood[k] -= dt; for (const w of mood.w || []) if (w) w.t += dt; drain(dt); for (const r of rips) r.t += dt; rips = rips.filter(r => r.t < .8); if (talk) talk.t += dt; if (info) { info.t += dt; if (info.t > (info.k != null ? 9 : 5) && !(phase === 'place' && info.l != null && info.f == null && R.canPull(B, info.l))) info = null } if (big) big.t += dt; if (banner) banner.t += dt; if (mood.won) mood.won.t += dt; if (mood.deadPop) mood.deadPop = Math.max(0, mood.deadPop - dt * 3);
  if (phase !== 'place' || drag) return; if (talk && !talk.stay && talk.t > 12) talk = null; if (!talk && !info) hints();
}

// ---- 画 ----
const fires = [];
function drawFoe(a, far) {
  if (!a.vis) return; const x = Math.round(a.x + a.ox), y = Math.round(a.y + a.oy);
  if (a.f.boss) { if (root.Giants) a.mouth = root.Giants.club(x, y, { t, pose: a.walk ? 'walk' : a.pose, u: a.u, dir: a.dir || 1, hp: a.f.hp ? cl((V.lane[a.l].foe === a.f.id ? V.lane[a.l].hp : a.f.hp) / a.f.max, 0, 1) : 1, far: far ? 1 : 0, mono: a.flash > 0 ? C.wht : 0, look: [0, a.back ? .3 : 1] }).mouth; return }
  const c = a.back ? { r: 6, s: 0, foe: 1, id: a.f.id } : { r: a.f.r, s: 0, foe: 1, k: a.f.k, id: a.f.id }; // 没翻开的一律一样高，不能漏底
  const q = S.draw(c, x, y, { t, back: a.back, walk: a.walk, face: a.face || (phase === 'place' && ghostKills(a) ? 'hurt' : ''), arm: a.arm, rot: a.rot, sx: a.sx, sy: a.sy, up: a.up, melt: a.melt, map: a.flash > 0 ? S.FLASH : null }); if (q.fire && a.sx > .5 && !a.melt) { S.flame(q.fire[0], q.fire[1], t + a.f.id, q.fire[2] === 2 ? .6 : 1); fires.push([q.fire[0], q.fire[1]]) }
}
const ghostKills = a => pv && V.lane[a.l].foe === a.f.id && pv.lane[a.l].foe.die;
function drawUs(i, l, o = {}) {
  const a = A[i]; if (!a.vis || a.card) return; if (a.flat) { flat(a.c, Math.round(a.x), Math.round(a.y - a.up), a.up); return } let face = a.face; const p = l >= 0 && pv && phase === 'place' ? pv.lane[l] : null;
  if (!face && p && p.us) face = p.us.die && doomed(V.lane[l].us) ? 'scared' : p.foe && p.foe.die ? 'fierce' : '';
  const hop = a.cheer ? Math.abs(Math.sin(t * 7 + i)) * 7 : 0, wob = a.wob ? Math.sin(t * 22 + i) * .12 : 0;
  S.draw(a.c, Math.round(a.x + a.ox), Math.round(a.y + a.oy), { t, face, arm: a.arm, rot: a.rot + wob, sx: a.sx, sy: a.sy, up: a.up + hop, walk: a.walk, map: a.flash > 0 ? S.FLASH : a.map, dangle: o.dangle, noshadow: o.noshadow, top: o.top, hurt: l >= 0 && V.lane[l] && V.lane[l].max ? 1 - V.lane[l].pool / V.lane[l].max : 0, lie: a.lie, nocrown: a.lie || a.crown ? 1 : 0 });
}
// 平拍在桌上的一张牌
function flat(c, x, y, up) {
  if (up > 1) D.rect(x - 9, y + Math.round(up) - 1, 19, 2, C.ink); const k = R.isK(c) ? 3 : 0;
  for (let j = 0; j < 11 + k; j++) { const w = 17 + k * 2 + (j >> 1); D.rect(x - (w >> 1) - 1, y - 9 - k + j, w + 2, 1, C.ink); if (j > 0 && j < 10 + k) D.rect(x - (w >> 1), y - 9 - k + j, w, 1, j > 8 + k ? C.p0 : R.isK(c) && (j < 2 || j > 7 + k) ? C.g1 : C.p2) }
  D.spr('sip' + c.s, x - 5, y - 1, { ay: 5 }); D.spr('sip' + c.s, x + 5, y - 1, { ay: 5 });
}
function drawLying(i) { const a = A[i]; if (!a.vis) return; const x = Math.round(a.x), y = Math.round(a.y); S.draw(a.c, x + (a.lie > .5 ? 14 : 0), y - Math.round(a.lie * 5), { t: 0, still: 1, face: a.face === 'happy' ? 'happy' : a.lie > .5 ? (Math.sin(t * 3) > .9 ? 'blink' : 'hurt') : 'dead', rot: -1.5 * a.lie, up: a.cheer ? Math.abs(Math.sin(t * 7 + i)) * 7 : 0, nohand: a.lie > .4, nocrown: a.crown || a.lie > .1 ? 1 : 0, noshadow: a.lie > .1 ? 1 : 0, map: a.map }); if (a.crown) D.spr('crown', Math.round(a.x) + (a.crown.fly ? Math.round(a.crown.dx) : -17), Math.round(a.crown.y) + 3, { rot: a.crown.vy ? a.crown.t * 6 : -.3, map: a.map || S.SUIT[a.c.s] });
}
// 老K 头上那块牌子：要哪个花色来拖他
function sign(i) { const a = A[i]; if (!a.vis || !a.down || a.map) return; const l = V.lane.findIndex(q => q.lie.includes(i)), ok = phase === 'place' ? pv && pv.lane[l] && pv.lane[l].save === i : phase === 'play' && l >= 0 && saver(V, l, B.c[i]), k = Math.sin(t * 5) > 0 ? 1 : 0, bx = Math.round(a.x) - 12, by = Math.round(a.y) - 31 - k; D.rect(bx - 12, by - 7, 25, 15, C.ink, 1); D.rect(bx - 11, by - 6, 23, 13, ok ? C.grn : k ? C.p2 : C.yel, 1); D.text(ok ? '救' : '要', bx - 4, by - 7, ok ? C.ink : C.red, 0, 1, .5); D.spr('sip' + a.c.s, bx + 7, by + 1, { top: 1, ay: 3 }) }
const doomed = us => !!pv && us.some(i => pv.dies.includes(i) || pv.downs.includes(i)); // 这几个里有没有真要死、要倒下的
const bites = hp => Math.ceil(hp / R.T.BITE[B.f]); // 剩这么多点的怪，没人挡咬几张
// 刚掉的血先发白，停一下再缩回去
const lag = [0, 1, 2, 3, 4].map(() => ({ f: 0, u: 0, hf: 0, hu: 0 }));
function drain(dt) { V.lane.forEach((q, l) => { const g = lag[l]; for (const [k, h, to] of [['f', 'hf', q.foe != null ? q.hp : 0], ['u', 'hu', q.pool]]) { if (phase !== 'play' || to >= g[k]) { g[k] = to; g[h] = .28 } else if ((g[h] -= dt) <= 0) { g[k] -= (g[k] - to) * Math.min(1, dt * 9); if (g[k] - to < .3) { g[k] = to; g[h] = .28 } } } }) }
// 每一路两条：上头是怪还剩几点；下头是他会对咱们怎样——有人挡就是咱们剩几点，没人挡就是咬几张
function bars() {
  if (phase !== 'place' && phase !== 'play') return;
  const w = L.lw - 4, h = L.bar, b = ghost ? ghost.b : B, on = phase === 'place', runs = on ? pv.runs : mood.runs || [];
  V.lane.forEach((q, l) => {
    const x = L.lx[l], lane = on ? b.lane[l] : q, us = lane.us, a = q.foe != null ? Q[q.foe] : null, vis = a && !a.back && !a.walk && a.sx > .9, p = on ? pv.lane[l] : null;
    if (vis && p && p.foe.flee) UI.cell(x, L.barF, w, h, '吓跑', C.grn);
    else if (vis) UI.bar(x, L.barF, w, h, { kind: 'foe', n: q.hp, max: q.fmax, was: lag[l].f, to: p && (us.length || p.sweep) ? p.foe.hp : null, die: p && p.foe.die, bolt: a.f.k === 1 });
    if (us.length) { const out = p && p.us.die, die = out && doomed(us); if (out && !die) UI.cell(x, L.barU, w, h, '回手里', C.grn, C.dgrn); else UI.bar(x, L.barU, w, h, { kind: 'us', n: lane.pool, max: lane.max, was: lag[l].u, to: p && (a || p.us.hp !== lane.pool) ? p.us.hp : null, die, red: 1, tc: p && p.us.hp > lane.pool ? C.grn : C.yel, bolt: runs.some(r => r.includes(l)) || us.some(i => B.c[i].t === 1), ln: die && Math.sin(t * 8) > 0 ? C.red : 0 }) }
    else if (vis && !(p && (p.foe.flee || p.foe.die))) { const n = p ? p.bite : bites(q.hp); if (n) UI.cell(x, L.barU, w, h, '咬' + n + '张', C.yel, C.c0); else UI.cell(x, L.barU, w, h, '咬不着', C.gry) }
  });
  // 带炮仗的这回合砍不死：火星从他那条崩到旁边那条
  if (on) b.lane.forEach((q, s) => { if (!q.foe || q.foe.k !== 2 || pv.lane[s].foe.die) return; for (const l of [s - 1, s + 1]) if (pv.lane[l] && pv.lane[l].splash) D.spr('boom', Math.round((L.lx[s] + L.lx[l]) / 2) + (Math.sin(t * 9) > 0 ? 0 : 1), L.barU, { ax: 3, ay: 3, top: 1 }) });
}
// 冲：每一路多几点（蓝）、吃到 ×几（金牌子）、劲头往哪边传（金箭头）、断在哪（红字）。空着的路写大字：谁站这儿谁吃
function marks() {
  const on = phase === 'place', b = ghost ? ghost.b : B, y = L.ourY - 17, pass = on ? pv.pass : phase === 'play' ? mood.pass || [] : [], cut = on ? act || !P1.pass.length ? P1.cut : [] : phase === 'play' ? mood.cuts || [] : [], mid = (p, q) => Math.round((L.lx[p] + L.lx[q]) / 2);
  for (const [p, q] of pass) UI.arrow(mid(p, q), y, q > p ? 1 : -1, t);
  for (const [l, dir] of cut) for (const d of dir ? [dir] : [-1, 1]) if (l + d >= 0 && l + d < 5) UI.cross(mid(l, l + d), y);
  const under = L.barU + L.bar, wide = (m, add) => (add ? S.numW('+' + add) + 5 : 0) + (m === 1 ? 0 : UI.plateW(m)), top = (us, m, add) => us.length && R.isK(B.c[us[0]]) && L.ourY - 42 < under + 8 && wide(m, add) > (L.lw >> 1) - 5 ? Math.min(L.ourY, L.bonY) - 13 : under; // 屏幕太矮、牌子又宽得挡住老K 的脸，才挂到他脚边
  V.lane.forEach((q, l) => {
    const x = L.lx[l] - (L.lw >> 1) + 2, w = on ? null : phase === 'play' && mood.w ? mood.w[l] : null, p = on ? pv.lane[l] : null;
    if (w && (w.x !== 1 || w.add)) UI.plate(x, top(q.us, w.x, w.add) - (w.t < .05 ? -3 : w.t < .1 ? 1 : 0), w.x, { add: w.add, w: L.lw }); if (!p) return;
    if (b.lane[l].us.length) { const add = extra(p.add); if (p.x !== 1 || add) UI.plate(x, top(b.lane[l].us, p.x, add), p.x, { add, w: L.lw }) } else if (p.w > 1 && !(drag && drag.on && ghost && ghost.l === l)) { const k = Math.sin(t * 4 + l) > 0 ? 1 : 0; D.text(UI.x(p.w), L.lx[l], y - 14 - k, C.yel, C.ink, 2, .5) }
  });
}
// 后一排：下一个是几点，写在他胸口；再后面还排着几个，画个小怪头写在旁边
function nextUp() {
  V.lane.forEach((q, l) => {
    const a = q.q.length ? Q[q.q[0]] : null; if (!a || a.back || a.walk || a.sx < .9 || !a.vis) return; const x = Math.round(a.x); UI.tag(a.f, x, L.backY - (a.f.boss ? 24 : 17));
    if (q.q.length > 1) { const n = q.q.length - 1, X = x + (L.lw >> 1) - 11 - S.numW(n); D.spr('foeh', X, L.backY - 5, { ax: 0, ay: 0, top: 1 }); S.digits(n, X + 10, L.backY - 6, C.wht, C.ink) }
  });
}
// 脚底下那一条：三路连号、三路同花都写在这儿，一道线连着三路，中间写好处。打完能升点的，脚边写个“升”
function bonus() {
  if (phase !== 'place') return; const y = L.bonY, w = L.lw - 4, b = ghost ? ghost.b : B, sp = [], add = (r, k) => { const o = sp.find(o => o.k === k && r[0] <= o.b); if (o) o.b = r[2]; else sp.push({ a: r[0], b: r[2], k }) };
  for (const r of pv.runs) add(r, 9); for (const r of pv.flush) add(r, r[3]); if (!sp.length) return ups(b);
  const mid = o => (L.lx[o.a] + L.lx[o.b]) / 2, col = o => o.k === 9 ? C.yel : C[S.TINT[o.k]], word = (o, z) => o.k === 9 ? z ? '先出手' : '顺子 先出手' : T.SU[o.k] + (z ? '' : '同花 ') + T.flushS(o.k, B.f), wide = z => sp.reduce((n, o) => n + D.tw(word(o, z)) + 7, -1), left = L.lx[0] - (w >> 1), right = L.lx[4] + (w >> 1), z = wide(0) > right - left || sp.length > 2;
  sp.sort((a, b) => mid(a) - mid(b) || b.k - a.k); let X = left, rest = wide(z); // 几块字挨着排，别顶出两头
  for (const o of sp) { o.s = word(o, z); o.w = D.tw(o.s) + 6; o.x = Math.max(X, Math.min(right - rest, Math.round(mid(o) - o.w / 2))); X = o.x + o.w + 1; rest -= o.w + 1; if (L.bon) D.rect(L.lx[o.a] - (w >> 1), y + 6, L.lx[o.b] - L.lx[o.a] + w, 1, col(o), 1) }
  for (const o of sp) { const hot = mood.flash > 0 && (o.k === 9) === !!mood.flashRun; D.rect(o.x, y, o.w, 13, hot ? col(o) : C.blk, 1); D.text(o.s, o.x + 3, y, hot ? C.blk : col(o), 0) } ups(b);
}
const ups = b => b.lane.forEach((q, l) => { if (q.us.some(i => B.c[i].r < 12 && R.grown(B, i) > B.c[i].r)) D.text('升', L.lx[l] + (L.lw >> 1) - 14, L.ourY - 8 - (Math.sin(t * 5) > .3 ? 1 : 0), C.g2, C.ink) });
// 全场暗下去，只给一个人留一圈亮
function dim(k) {
  const h = mood.hole; if (!h) { D.dith(0, 0, L.W, L.H, C.blk, k, 1); return } const [x, y, r] = h, y0 = Math.max(0, y - r), y1 = Math.min(L.H, y + r + 1);
  D.dith(0, 0, L.W, y0, C.blk, k, 1); D.dith(0, y1, L.W, L.H - y1, C.blk, k, 1);
  for (let j = y0; j < y1; j++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - (j - y) ** 2))), a = Math.max(0, x - w), b = Math.min(L.W, x + w); if (a > 0) D.dith(0, j, a, 1, C.blk, k, 1); if (b < L.W) D.dith(b, j, L.W - b, 1, C.blk, k, 1) }
}
function laneMarks() { // 手指底下那一格描一圈亮边；选中牌时能放的格子都描
  const box = (l, c) => { const x = L.lx[l] - (L.lw >> 1) + 3, y = L.barU + L.bar + 3, w = L.lw - 6, h = L.ourY + 5 - y; for (const [a, b, u, v] of [[x + 1, y, w - 2, 1], [x + 1, y + h - 1, w - 2, 1], [x, y + 1, 1, h - 2], [x + w - 1, y + 1, 1, h - 2]]) D.rect(a, b, u, v, c) };
  const g = ghost ? ghost.l : -1; if (g >= 0) box(g, ghost.why ? C.red : C.yel); else if (phase === 'place' && !info && talk && talk.up && talk.lane != null && sel == null) box(talk.lane, Math.sin(t * 6) > 0 ? C.g2 : C.g1); else if (phase === 'place' && info && info.l != null && info.f == null && sel == null) box(info.l, C.g1); else if (sel != null && phase === 'place') for (let l = 0; l < 5; l++) box(l, Math.sin(t * 6) > 0 ? C.g2 : C.g1);
}
function draw() {
  if (root.Main.si === 3 && Math.abs(st.blown - st.pal) > .04 || st.blown !== st.pal && (st.blown === 0 || st.blown === 1)) { st.pal = st.blown; root.Scene.palette(root.Main.si, st) } // 蜡烛灭、蜡烛亮，颜色跟着走
  fires.length = 0; UI.begin(0); D.begin(root.Main.bg); root.Scene.back(root.Main.si, t, L, st);
  laneMarks(); V.lane.forEach((q, l) => { for (let k = Math.min(2, q.q.length - 1); k >= 0; k--) { const a = Q[q.q[k]]; if (!a.walk) { a.x = L.lx[l]; a.y = L.backY - k * 6 } drawFoe(a, a.f.boss) } });
  Object.values(Q).filter(a => a.dying && a.vis && !a.run).sort((a, b) => a.y - b.y).forEach(a => drawFoe(a)); for (let l = 0; l < 5; l++) { const q = V.lane[l]; if (q.foe != null) drawFoe(Q[q.foe]) }
  V.lane.forEach(q => q.lie.forEach(drawLying)); V.lane.forEach((q, l) => q.us.slice().sort((a, b) => A[a].y - A[b].y).forEach(i => { if (!(drag && drag.on && drag.i === i)) drawUs(i, l) })); V.lane.forEach(q => q.lie.forEach(sign)); A.forEach((a, i) => { if (a.vis && !a.card && a.walk && !V.lane.some(q => q.us.includes(i) || q.lie.includes(i))) drawUs(i, -1) });
  for (const r of rips) if (!r.z) drawRip(r); root.Scene.front(root.Main.si, t, L, st); F.draw(); root.Scene.light(root.Main.si, t, L, st); for (const f of fires) D.glow(f[0], f[1], 30 + Math.sin(t * 13 + f[0]) * 2, 190); if (mood.dark > .05) dim(mood.dark * .55);
  if (phase === 'place' || phase === 'play' || phase === 'intro') nextUp(); bars(); marks(); bonus(); hud(); hand(); pointers(); for (const id in Q) if (Q[id].run && Q[id].vis) drawFoe(Q[id]); if (reveal) UI.card(reveal.c, Math.round(reveal.x), Math.round(reveal.y), { sx: reveal.sx, back: reveal.back, sc: reveal.z }); for (const r of rips) if (r.z) drawRip(r);
  if (drag && drag.on) { const a = A[drag.i], y = drag.y + (drag.touch ? -18 : 8); a.x += (drag.x - a.x) * .5; a.y += (y - a.y) * .5; if (ghost && !ghost.why && ghost.l >= 0) { const n = ghost.b.lane[ghost.l].us.length, p = laneSpot(ghost.l, n - 1, n); S.draw(a.c, p[0], p[1], { t, mono: C.f3, still: 1 }) } drawUs(drag.i, -1, { dangle: 1, noshadow: 1, top: 1 }) }
  F.drawText(); if (big && big.go) UI.stamp(big.x, big.y - (big.t < .05 ? 6 : big.t < .1 ? 2 : 0)); else if (big) { const z = big.z || 1, k = big.t < .08 ? 1 : 0, w = D.tw(big.s, z), h = big.bg ? 8 : 4, x = cl(big.x, w / 2 + h, L.W - w / 2 - h), y = big.y - k * 3; if (big.bg) { const X = Math.round(x - w / 2) - 4; D.rect(X, y - 2, w + 8, 17, C.blk, 1); D.rect(X + 1, y - 1, w + 6, 15, big.c, 1); D.rect(X + 2, y, w + 4, 13, C.blk, 1) } D.text(big.s, x, y, big.c, C.blk, z, .5, 0) } if (banner) drawBanner(); if (mood.won) drawWon();
}
function drawRip(r) { const z = r.z || 1, u = r.t / .8, m = r.t * r.t * 70 * z, x = r.x, y = r.y; for (const k of [-1, 1]) UI.half(r.c, x + k * (3 + u * 16) * z, y + m - (1 - u) * 24 * u * z, k, k * u * 1.5, u, r.z) }
function drawBanner() { const u = Math.min(1, banner.t * 5), o = banner.t > 1.2 ? (banner.t - 1.2) / .25 : 0, h = Math.round(46 * u * (1 - Math.min(1, o))), y = Math.round(L.foeY + 8); D.rect(0, y - h / 2, L.W, h, C.blk, 1); D.rect(0, y - h / 2 - 2, L.W, 1, C.g0, 1); D.rect(0, y + h / 2 + 1, L.W, 1, C.g0, 1); if (u >= 1 && !o) { D.text(banner.a, L.W / 2, y - 20, C.g2, 0, 1, .5); D.text(banner.b, L.W / 2, y - 6, C.wht, 0, 2, .5) } }
const tallOf = r => S.LEG[S.size(r)] + S.BH[S.size(r)] + (r >= 13 ? 22 : r > 10 ? 18 : 16);
function point(x, y, up) { const j = y + (Math.sin(t * 8) > 0 ? 1 : 0), Y = up ? k => j + 4 - k : k => j + k; for (let k = -1; k < 5; k++) D.rect(x - 5 + k, Y(k), 11 - k * 2, 1, C.blk, 1); for (let k = 0; k < 4; k++) D.rect(x - 4 + k, Y(k), 9 - k * 2, 1, C.yel, 1) } // 小黄箭头：朝下指，up 朝上指
const lined = l => !!pv && [...pv.runs, ...pv.flush].some(r => l >= r[0] && l <= r[2]); // 这一路脚底下写着顺子、同花没有
// 正说着谁，就指着谁
function pointers() {
  if (phase !== 'place' || drag && drag.on) return;
  if (info) { const l = info.l; if (l == null) return; if (info.f != null) { const f = Q[info.f].f; if (info.next) point(L.lx[l], L.backY - tallOf(f.r) - 8); else point(L.lx[l], L.foeY - (f.boss ? 66 : tallOf(f.r) + 8)) } else if (B.lane[l].us.length && !lined(l)) point(L.lx[l], L.ourY + 5, 1); return } // 点了谁，条子上说谁，就指着谁
  if (!talk) return; const l = talk.lane;
  if (l != null) { const f = B.lane[l].foe; if (talk.up) { if (!lined(l)) point(L.lx[l], L.ourY + 5, 1) } else if (f) point(L.lx[l], L.foeY - (f.boss ? 66 : tallOf(f.r) + 8)) }
  if (talk.at) { const b = L[talk.at]; point(Math.round(b[0] + b[2] / 2), b[1] - 7) }
}
function hand() {
  const lie = phase === 'place' && !ghost ? B.c.find(c => c.w === 'lie') : null, need = lie && pv && !pv.lane.some(x => x.save != null) ? lie : null, full = phase === 'place' && !(drag && drag.on) && R.spare(B) <= 0; // 躺着的老K 等谁来拖；派满了，手牌暗下去
  V.hand.forEach((i, k) => { const a = A[i], nx = A[V.hand[k + 1]], vis = nx && nx.vis && !(drag && drag.on && drag.i === V.hand[k + 1]) ? Math.round(nx.x - a.x) : 28; if (!a.vis || (drag && drag.on && drag.i === i)) return; const lead = talk && talk.key === 'Lking' && isK(i), hop = need && R.kin(B.c[i], need) || lead ? Math.round(Math.max(0, Math.sin(t * 6)) * 4) : 0; UI.card(a.c, Math.round(a.x), Math.round(a.y) - hop, { sx: a.sx, sel: sel === i || lead && Math.sin(t * 6) > -.3, map: full ? UI.DIM : 0, vis, low: phase === 'play' }) });
}
// 常驻的信息：老K 在哪、会什么；牌堆、死了几张；还能派几个；两个大按钮
function hud() {
  const ks = [0, 1, 2, 3].flatMap(s => { const a = Object.keys(V.kst).map(Number).filter(i => B.c[i].s === s); return a.length ? a : [-1 - s] }), left = V.lane.reduce((n, q) => n + q.q.length, 0), gold = B.gold;
  if (L.tall) {
    D.rect(0, 0, L.W, L.head, C.blk, 1); D.rect(0, L.head, L.W, 1, C.ln, 1); const iw = L.W - L.ix * 2, ng = gold.length, lab = ng < 3 || iw > 224 ? 13 : 0, w = Math.min(54, Math.floor((iw - Math.max(40, 7 + lab + ng * 13)) / ks.length)), x0 = L.ix; ks.forEach((i, k) => { kingBox(i, x0 + 3 + k * w, 0, w); D.rect(x0 + 1 + (k + 1) * w, 4, 1, L.head - 8, C.dk2, 1) }); UI.icons(L.W - x0 - 36, 3);
    if (ng) { const gx = L.W - x0 - 3 - lab - ng * 13; if (lab) goldCap(gx + 5, 30); gold.forEach((id, k) => UI.badge(id, gx + lab + k * 13, 23, { gold: 1 })); UI.area('king', gx - 2, 22, 4 + lab + ng * 13, 16, 0, -9) }
  } else {
    const w = L.side - 10, per = w >= 172 ? 4 : 2, cw = Math.floor((w - 4) / per), h = 38 * Math.ceil(ks.length / per) + 21, cx = Math.round((cw - 42) / 2); UI.panel(5, 4, w, h); D.text(T.FIGHT[run.f].h + '·' + T.FIGHT[run.f].n, 5 + w / 2, 7, C.g2, 0, 1, .5); ks.forEach((i, k) => kingBox(i, 7 + cx + (k % per) * cw, 19 + Math.floor(k / per) * 38, cw));
    const rx = L.W - L.side + 5, un = V.lane.flatMap(q => q.q.slice(1)).map(id => Q[id].f).sort((a, b) => a.hp - b.hp || a.k - b.k); const y0 = w < 124 ? 38 : 23; let x = rx + 6, y = y0; const at = []; for (const f of un) { const W = S.numW(f.hp) + 4; if (x + W > rx + w - 4) { if (y + 28 > 4 + h - (gold.length ? 18 : 2)) break; x = rx + 6; y += 15 } at.push([f, x, y]); x += W + 1 }
    tallRow = Math.max(tallRow, at.length ? (y - 8) / 15 : 0); const same = per === 4 ? h : 0, gy = Math.max(tallRow ? 24 + tallRow * 15 : y0 - 1, same - 14), rh = Math.max(same, (gold.length ? gy + 17 : gy) - 3); UI.panel(rx, 4, w, rh); // 宽的和左边一样高；窄的有几行字就多高，这一场里不变
    D.text(left ? '后面 ' + left + ' 个' : '后面没了', rx + 6, y0 - 16, C.gry, 0); UI.icons(rx + w - 37, 7); for (const a of at) UI.chip(...a);
    if (gold.length) { goldCap(rx + 11, gy + 7); gold.forEach((id, k) => UI.badge(id, rx + 21 + k * 14, gy, { gold: 1 })); UI.area('king', rx + 4, gy - 1, w - 8, 16, 0, -9) }
  }
  // 牌堆、死人堆：图上写着几张
  const dy = L.deckY, k = Math.min(4, Math.ceil(V.deck / 5)), pop = mood.deadPop ? Math.round(mood.deadPop * 4) : 0, n = String(V.deck), m = String(V.dead); if (!k) { D.rect(L.deckX - 8, dy - 24, 17, 24, C.blk, 1); D.rect(L.deckX - 7, dy - 23, 15, 22, C.dk2, 1) }
  for (let j = 0; j < k; j++) UI.sback(L.deckX, dy - j * 2); S.digits(n, L.deckX - Math.round(S.numW(n) / 2) + 1, dy - 16 - Math.max(0, k - 1) * 2, V.deck ? C.wht : C.red, C.blk); UI.area('dead', L.deckX - 12, dy - 32, 24, 34);
  D.spr('skull', L.deadX, L.deadY - 24 - pop, { ay: 0, ax: 4, top: 1, map: V.dead ? SKR : SKG }); S.digits(m, L.deadX - Math.round(S.numW(m) / 2) + 1, L.deadY - 11, V.dead ? C.hl : C.gry, C.blk); UI.area('dead', L.deadX - 12, L.deadY - 32, 24, 34);
  // 还能派几个；会不会咬到老K
  const on = phase === 'place', b = ghost ? ghost.b : B, sp = on ? R.spare(b) : 0, p = on && !(talk && talk.key === 'Lking') ? Math.round(pv.kingOdds * 100) : 0, say = !on ? [] : [B.hand.length || ghost ? sp > 0 ? [(b.lane.every(q => q.us.length) ? '还能叠 ' : '还能派 ') + sp + ' 个', C.wht] : ['派满了', C.gry] : ['手里没牌', C.gry], ...(p ? [[p + '% 咬到老K', p > 30 ? C.red : C.org]] : [])], fw = UI.flipW('花色', '大小');
  if (L.tall) { D.rect(0, L.sortY - 1, L.W, 17, C.blk, 1); D.rect(0, L.sortY - 2, L.W, 1, C.dk2, 1); let x = L.playX; for (const s of say) { if (x + D.tw(s[0]) > L.W - fw - 6) break; D.text(s[0], x, L.playY, s[1], 0); x += D.tw(s[0]) + 8 } }
  else say.forEach((s, k) => D.text(s[0], L.playX, L.playY - 14 * k, s[1], C.blk, 1, .5));
  if (V.hand.length > 1) UI.flip('sort', L.sortX - (L.tall ? fw : 0), L.sortY, '花色', '大小', order);
  // 两个大按钮：各写着这样打砍倒几个、死几张。亮着的再点就真打；演的时候合成一条，点一下快放
  const [sx, sy, sw] = L.stay, [gx, gy, gw] = L.go, h = L.goH; if (!on) { const busy = phase !== 'over'; UI.button('fast', Math.min(sx, gx), sy, sy === gy ? gx + gw - sx : sw, sy === gy ? h : gy + h - sy, busy ? fast ? '快放中' : '点一下快放' : '', { off: 1 }); return speech() }
  const sum = P => P.lose > .995 ? [['要输！', C.red]] : P.win ? [['就赢！', C.yel], ...(P.lost ? [['死' + P.lost, C.hl]] : [])] : P.downs.length ? [P.lost ? ['死' + P.lost, C.hl] : ['砍' + P.kills, C.wht], ['K倒', C.red]] : [['砍' + P.kills, C.wht], ['死' + P.lost, P.lost ? C.hl : C.grn]], ask = sure > 0 ? [['真打？', C.yel]] : null, glow = !sp || !B.hand.length || b.lane.every(q => !q.foe || q.us.length);
  UI.duo('stay', sx, sy, sw, h, { word: '稳', lit: !act, top: !act && ask || (B.drum < R.T.DRUMS ? [['鼓', C.g2, 2], ['+1', C.g2]] : [[sw < 80 ? '满了' : '鼓满了', C.gry]]), sub: sum(P0), glow });
  UI.duo('go', gx, gy, gw, h, { word: '冲', lit: act, off: !P1.go, top: act && ask || [...(gw < 80 ? [] : [['鼓', V.drum ? C.g2 : C.gry, 2]]), ...[0, 1, 2].map(k => ({ drum: k < V.drum }))], sub: P1.go ? sum(P1) : [['没老K', C.gry]], glow }); if (!P1.go) UI.area('nogo', gx, gy, gw, h);
  speech();
}
const SKG = D.swap({ wht: 'gry', ink: 'blk' }), SKR = D.swap({ wht: 'hl', ink: 'blk' });
// 金本事前头放一顶皇冠：四个老K 都会
const goldCap = (x, y) => { const m = D.mas('crown'); D.spr('crown', x, y, { top: 1, ax: m.w >> 1, ay: m.h >> 1 }) };
// 一个老K 一格：头像，他在哪；底下三个小格是他的本事
function kingBox(i, x, y, w) {
  const s = i < 0 ? 'dead' : V.kst[i], dead = s === 'dead', lie = s === 'lie', col = dead ? C.dgry : lie ? (Math.sin(t * 8) > 0 ? C.red : C.wht) : s === 'lane' ? C.yel : s === 'hand' ? C.grn : s === 'rest' ? C.ice : C.gry, gap = w < 42 ? 12 : 13;
  UI.kface(i < 0 ? -1 - i : B.c[i].s, x + 8, y + 21, { map: dead ? UI.GRAY : 0, face: dead ? 'dead' : lie ? 'hurt' : s === 'lane' && phase === 'place' && doomed([i]) ? 'scared' : 'idle' }); D.text(T.STATE[s], x + 17, y + 5, col, 0); if (dead) return;
  const ab = B.c[i].ab; for (let j = 0; j < 3; j++) if (ab[j] != null) UI.badge(ab[j], x + j * gap, y + 23); else UI.slot(x + j * gap, y + 23); UI.area('king', x - 1, y, w, 38, 0, i);
}
// 该说话了就说：看牌的时候说牌，不然老K 说
function speech() {
  if (phase !== 'place') return; if (info) { infoBox(); return } if (drag && drag.on && !(talk && talk.stay)) return;
  if (talk) UI.say(talk.who, talk.text, L.talkX, L.talkY, L.talkW, { h: L.talkH, talk: talk.t < 1.2 });
}
// 一行太长就折下去：先整段挪，一段自己就太长才从中间断
function flow(l, w) {
  const out = [[]]; let X = 0; const put = (s, c) => { out[out.length - 1].push([s, c]); X += D.tw(s) }, nl = () => { out.push([]); X = 0 };
  for (const [s, c] of l) { if (X && X + D.tw(s) > w) nl(); if (D.tw(s) <= w) { put(X ? s : s.trimStart(), c); continue } D.wrap(s, w).forEach((q, i) => { if (i) nl(); put(q, c) }) }
  return out;
}
const strip = (head, ls, btn) => { const w = btn ? 48 : 0, a = ls.flatMap(l => flow(l, UI.stripW(L.talkW) - w)).slice(0, 3), more = a.length > 2 ? 13 : 0, up = Math.max(0, more - Math.max(0, (L.tall ? L.sortY - 3 : L.handY - 45) - L.talkY - L.talkH)); UI.strip(head || ((x, y) => UI.kface(speaker(), x, y)), a, L.talkX, L.talkY - up, L.talkW, L.talkH + more); /* 三行：底下有空就往下长，不够才往上顶 */ if (btn) UI.button(btn[0], L.talkX + L.talkW - 48, L.talkY + 4, 43, 21, btn[1], { kind: 'dark', data: btn[2], pad: 2 }) };
const foeHead = f => (x, y, h) => { if (!f.boss) return UI.bust({ foe: 1, r: f.r, k: f.k }, x, y, h); if (!D.has('bossbust' + h)) D.snap('bossbust' + h, 24, h, () => root.Giants.club(12, 46, { t: 0, pose: 'idle', u: 0, dir: 1, hp: 1 })); D.spr('bossbust' + h, x - 12, y + 3 - h, { ax: 0, ay: 0, top: 1 }) };
// 点了谁就说谁：头像是他，最多两行字
const fits = (w, ...c) => c.find(a => D.tw([].concat(a).join('')) <= w) || c[c.length - 1]; // 几种说法里，挑第一个一行放得下的
function infoBox() {
  if (info.s) { strip(null, info.s.map(s => [[s]])); return } if (info.k != null) { abBox(info.k); return }
  if (info.l != null && info.f == null) { if (B.lane[info.l].us.length) laneBox(info.l); else info = null; return }
  if (info.f != null) {
    // 点怪：他几点、不挡会怎样、有什么花样，再说这样打下去两边各剩多少
    const l = info.l, w = UI.stripW(L.talkW), f = Q[info.f].f, now = info.next ? f.hp : V.lane[l].hp, p = pv.lane[l], us = B.lane[l].us.length, more = V.lane[l].q.length - 1, a = (info.next ? '下一个 ' : f.boss ? '梅花A ' : '') + now + ' 点，', X = info.next ? { bite: R.mouth(B, now) } : us ? missed(l) : p, bite = s => !X.bite ? '咬不着牌' : X.from === 'lane' ? '不挡就吞咱们一路' : '不挡就咬' + s + X.bite + ' 张', b0 = bite(' '), b = bite({ deck: '牌堆 ', hand: '手里 ' }[X.from] || ' ');
    const how = f.boss ? '砍倒他，这一章就过了' : f.k === 1 ? '拿针：他先出手' : f.k === 2 ? fits(w, '拿炮仗：砍不死就炸两边 2 点', '炮仗：砍不死就炸两边2点') : '', no = s => s.replace(/ /g, '');
    const end = info.next ? more ? '他后面还有 ' + more + ' 个' : '他后面没人了' : p.foe.flee ? '梅花A 一倒，他就吓跑' : fits(w, ...['这样打：', ''].map(h => h + (p.foe.die ? '他死' : us ? '他剩 ' + p.foe.hp : p.bite ? '咬走 ' + p.bite + ' 张' : p.out ? '没牌可咬，他走了' : '他过不来') + (us ? '，' + fate(l, '咱们') : '')));
    if (!L.tall && L.handY - 45 - L.talkY - L.talkH < 13 && how) { const s = end.replace('这样打：', '').replace('他后面', '后面'); strip(foeHead(f), [[[fits(w, a + b, a + b0, no(a) + no(b0)), X.bite ? C.c1 : C.ink]], [[(f.boss ? '砍倒就过关，' : f.k === 1 ? '拿针先出手，' : '砍不死就炸，') + s]]]); return }
    const [a1, b1] = fits(w, [a, b], [a, b0], [no(a), no(b0)]); strip(foeHead(f), [[[a1, C.ink], [b1, X.bite ? C.c1 : C.cb]], ...how ? [[[how, C.cb]]] : [], [[end]]]); return
  }
  const c = info.c, i = B.c.indexOf(c), gr = c.r < 12 ? R.grown(B, i) : 0, head = (x, y, h) => UI.bust(c, x, y, h, { face: c.w === 'lie' ? 'hurt' : 'idle' });
  if (c.w === 'lie') { strip(head, [[[T.name(c) + ' 倒下了！', C.c1]], [[`派张${T.SU[c.s]}站这路，就能救他。`]]]); return } if (R.isK(c)) { abBox(i); return }
  strip(head, [[[T.full(c)], [c.t ? '·' + R.TRAIT[c.t].name : '', C.c1], [c.kc ? `　砍倒 ${c.kc} 个` : '', C.cb]], [[c.used ? '捡回过一条命，再倒就真死了。' : c.t ? R.TRAIT[c.t].text + (R.TRAIT[c.t].more || '') + '。' : gr > c.r ? `活到打完，升到 ${T.r(gr)} 点。` : c.kc === 1 && c.r < 12 ? '再砍倒一个，就升一点。' : c.up ? `老兵，升过 ${c.up} 点。` : '拖到路上，或者点一条路。']]]);
}
const num = x => String(Math.round(x * 100) / 100);
// 这一路要是没人挡会怎样：把人收回手里，当真再打一遍。画一帧算一次太费，条子没换就用上回的
function missed(l) {
  if (info.pv === pv) return info.miss; const c = JSON.parse(JSON.stringify(B)), q = c.lane[l]; for (const i of q.us) { c.c[i].w = 'hand'; c.hand.push(i) } Object.assign(q, { us: [], fresh: [], pool: 0, max: 0 }); info.pv = pv; return info.miss = R.preview(c, act).lane[l];
}
// 这一路打完，咱们会怎样
const fate = (l, who) => { const us = B.lane[l].us, h = pv.lane[l].us; return !h.die ? who + '剩 ' + h.hp : !doomed(us) ? (who === '自己' ? '' : who) + '回手里' : R.isK(B.c[us[0]]) ? '老K 倒下' : who + '死' };
// 这一路这一刀怎么算的：(几点＋多砍几点) ×几 = 一共砍多少；打完怎样
function laneBox(l) {
  const q = B.lane[l], p = pv.lane[l], n = q.us.length, c = B.c[q.us[0]], k = R.isK(c), plus1 = p.add.length > 0, times = p.x !== 1, a = [[(plus1 && times ? '(' : '') + q.pool + (plus1 ? '' : ' 点'), C.ink]], can = R.canPull(B, l), w = UI.stripW(L.talkW) - (can ? 48 : 0);
  for (const [w, v] of p.add) a.push(['+' + v + (w === 'spade' ? '♠' : plus(w)), C.b1]); if (plus1) a.push([times ? ')' : ' 点', C.ink]); if (p.w > 1) a.push([' ' + UI.x(p.w), C.c1]); for (const [w, v] of p.by) a.push([' ' + R.ABILITY[w].name + UI.x(v), C.c1]); if (times || plus1) a.push([' = ' + num(p.exact), C.ink]);
  const swept = p.sweep && p.foe.die && !p.first, me = fate(l, '自己'), it = p.foe.die ? '砍倒 ' + (q.foe && q.foe.hp) + ' 点的' : (q.foe && q.foe.hp) + ' 点的还剩 ' + p.foe.hp, e = p.foe.flee ? '砍倒梅花A，他就吓跑' : !q.foe ? p.splash ? fits(w, '面前没怪，旁边炸 ' + p.splash + ' 点，' + me, '旁边炸 ' + p.splash + ' 点，' + me, '挨炸，' + me) : '面前没怪' : swept ? p.splash ? fits(w, '隔壁替他砍倒了，挨炸，' + me, '挨炸，' + me) : fits(w, '隔壁一刀扫过来，替他砍倒了', '隔壁替他砍倒了') : D.tw(it + '，' + me) <= w ? it + '，' + me : me + (p.foe.die ? '，砍倒他' : '，他剩 ' + p.foe.hp);
  if (a.reduce((x, s) => x + D.tw(s[0]), 0) > w) a.splice(0, a.length, [q.pool + ' 点，砍 ' + num(p.exact), C.ink]); if (swept) a.splice(0, a.length, [fits(w, q.pool + ' 点，这回合不用动手', '这回合不用动手'), C.ink]);
  strip((x, y, h) => UI.bust(c, x, y, h, { face: p.us.die ? 'scared' : 'idle' }), [a, [[e, p.us.die && doomed(q.us) ? C.c1 : C.ink]]], can ? ['pull', '撤下来', l] : null);
}
// 老K 会什么：一样一行。-9 是看金本事
function abBox(i) {
  const c = i >= 0 ? B.c[i] : null, own = c ? c.ab : [], w = L.talkW - 40, ls = c ? [['老K' + T.SU[c.s] + '，' + c.r + ' 点。' + (own.length || B.gold.length ? '冲的时候：' : '还没有本事。'), C.ink]] : [['金的，四个老K 都会：', C.c1]];
  for (const [id, g] of [...own.map(x => [x, 0]), ...B.gold.map(x => [x, 1])]) root.Cards.lines(R.ABILITY[id].text, w).forEach((s, k) => ls.push([k ? '' : R.ABILITY[id].name, g ? C.g0 : UI.abC(id), s])); if (c && !own.length && !B.gold.length) ls.push(['每打赢一场，就能给一个老K 挑一样。', C.ink]);
  const h = ls.length * 13 + 8; UI.sheet(ls, L.talkX, Math.max(2, L.talkY + L.talkH - h), L.talkW, h);
}
function fit() { L = root.Main.L; tallRow = 0; if (A && V) { F.clear(); mood.dark = 0; big = null; st.pal = -1; if (phase !== 'play' && phase !== 'intro') sync(); place0(); settle(.01); calc() } }
root.Battle = { start, tick, draw, down, move, up, fit, go, choose, get phase() { return phase }, get B() { return B }, get busy() { return phase === 'play' || phase === 'intro' }, get holding() { return !!drag && drag.i != null }, get sel() { return sel }, letgo() { if (drag && !drag.on) drag = null; fast = 0 }, get held() { return !!drag && !!drag.on },
  key(k) {
    if (drag) return; if (k === ' ' || k === 'Enter') { if (phase === 'play' || phase === 'intro') { fast = 1; calm = .4 } else if (calm > 0) calm = .4; else go(); return } if (phase !== 'place') return; const h = V.hand, n = h.length, j = h.indexOf(sel);
    if (k === 'ArrowUp' || k === 'ArrowDown') { if (P1.go) choose(!act) } else if (n && (k === 'ArrowRight' || k === 'ArrowLeft')) { sel = h[(j < 0 ? (k === 'ArrowRight' ? 0 : n - 1) : j + (k === 'ArrowRight' ? 1 : n - 1)) % n]; info = { c: B.c[sel], t: 0 }; play('sel'); settle(.12) } else if (k >= '1' && k <= '5') { info = null; tap(k - 1, L.ourY) } else if ((k === 'Backspace' || k === 'Delete') && info && info.l != null && info.f == null && R.canPull(B, info.l)) pull(info.l)
  },
  // 测试用：某张牌现在画在哪、手上那份预览、正在说的话
  where(i) { const a = A[i]; return a ? [Math.round(a.x), Math.round(a.y) - (a.card ? 19 : 14)] : null }, get pv() { return pv }, get act() { return act }, get P1() { return P1 }, get P0() { return P0 }, get talk() { return talk }, get info() { return info }, get view() { return V } };
})(window);
