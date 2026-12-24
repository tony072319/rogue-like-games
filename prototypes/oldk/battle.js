'use strict';
// 一场仗：摆牌、看预览、照着规则吐出来的事件演。规则只管算，这里只管让人看懂、让人过瘾。
(function (root) {
const D = root.Draw, C = D.C, S = root.Soldier, F = root.Fx, T = root.Txt, UI = root.UI;
const Snd = () => root.Snd, play = (n, o) => root.Snd && root.Snd.play(n, o), cl = F.cl;
let L, run, B, V, A, Q, seq, pars, phase, t, done, drag, sel, talk, info, pv, ghost, chosen, fast, banner, big, seen, mood, wait0, overT, st;
// phase：intro 开场 / keep 谁留下 / place 摆牌 / play 正在演 / over 打完了

// ---- 位置 ----
const SPOT = [[[0, 0]], [[-9, 0], [9, 0]], [[-11, -4], [10, -3], [-1, 4]], [[-11, -5], [9, -4], [-8, 4], [12, 5]]];
const laneSpot = (l, k, n) => { const s = SPOT[Math.min(4, n) - 1][k] || [0, 0], g = V && V.lane[l].lie.length ? 1 : 0; return [L.lx[l] + s[0] + g * (n > 1 ? 7 : 11), L.ourY + s[1] + g * 5] }; // 那一路躺着老K：兵站到他右前方护着
const handSpot = (k, n) => { const gap = n > 1 ? Math.min(UI.CW + 1, (L.handW - UI.CW) / (n - 1)) : 0, x = L.handX + L.handW / 2 + (k - (n - 1) / 2) * gap; return [Math.round(x), L.handY] };
const isK = i => B.c[i].r === 13;
let order = 0; const sorted = h => h.slice().sort((a, b) => { a = B.c[a]; b = B.c[b]; return order ? a.s - b.s || a.r - b.r : a.r - b.r || a.s - b.s });

// ---- 看得见的那份状态：演的时候慢慢追上规则 ----
function sync() {
  V = { lane: B.lane.map(q => ({ us: q.us.slice(), pool: q.pool, max: q.max, foe: q.foe ? q.foe.id : null, hp: q.foe ? q.foe.hp : 0, fmax: q.foe ? q.foe.max : 0, lie: q.lie.slice(), q: q.q.map(f => f.id) })), hand: sorted(B.hand), deck: B.deck.length, dead: B.deadN, kst: {} };
  B.c.forEach((c, i) => { if (c.r === 13) V.kst[i] = c.w });
}
function actor(c, i) { return { i, c: { r: c.r, s: c.s, t: c.t, id: c.id * 7 + 3, up: c.up }, x: L.deckX, y: L.deckY, ox: 0, oy: 0, face: '', arm: 0, rot: 0, sx: 1, sy: 1, up: 0, vis: false, card: 1, flash: 0, melt: 0, lie: 0, sc: 1 } }
function foeActor(f, l) { return { f, l, x: L.lx[l], y: L.backY, ox: 0, oy: 0, face: '', arm: 0, rot: 0, sx: 1, sy: 1, up: 0, vis: true, back: 1, flash: 0, walk: 0, melt: 0, pose: 'idle', u: 0, seenHp: f.hp } }
const STILL = { sx: 1, sy: 1, ox: 0, oy: 0, up: 0, arm: 0, rot: 0, flat: 0 }; // 站稳了：不压扁、不悬空
function place0() { // 全部直接就位（换屏幕大小、读档时用）
  V.hand.forEach((i, k) => { const p = handSpot(k, V.hand.length); Object.assign(A[i], STILL, { x: p[0], y: p[1], vis: true, card: 1 }) });
  V.lane.forEach((q, l) => { q.us.forEach((i, k) => { const p = laneSpot(l, k, q.us.length); Object.assign(A[i], STILL, { x: p[0], y: p[1], vis: true, card: 0 }) }); q.lie.forEach(i => Object.assign(A[i], STILL, { x: L.lx[l], y: L.ourY + 2, vis: true, card: 0, lie: 1, down: 1, crown: { x: L.lx[l], y: L.ourY + 1, vy: 0, t: 0 } })); if (q.foe != null) Object.assign(Q[q.foe], STILL, { x: L.lx[l], y: L.foeY, back: 0, walk: 0 }); q.q.forEach(id => Object.assign(Q[id], { x: L.lx[l], y: L.backY, sx: 1, sy: 1 })) });
}
function settle(d = .22) { // 手牌和场上的人各回各位
  V.hand.forEach((i, k) => { if (drag && drag.on && drag.i === i) return; const p = handSpot(k, V.hand.length), a = A[i]; a.vis = true; a.card = 1; F.to(a, { x: p[0], y: p[1] - (sel === i ? 8 : 0) }, d) });
  V.lane.forEach((q, l) => q.us.forEach((i, k) => { const p = laneSpot(l, k, q.us.length), a = A[i]; F.to(a, { x: p[0], y: p[1] }, d) }));
}

// ---- 时间线里常用的 ----
const par = g => { const q = F.seq(); q.go(g); pars.push(q); return q };
function* all() { while (pars.length) yield .016 }
const say = (key, o = {}) => { if (seen[key] || !T.HINT[key]) return false; seen[key] = 1; root.Store.set('hints', seen); talk = { key, text: T.fill(T.HINT[o.as || key], o), t: 0, who: o.who == null ? speaker() : o.who, lane: o.lane }; play('sel', { v: .5 }); return true };
function speaker() { const ks = B.c.map((c, i) => i).filter(i => isK(i) && B.c[i].w !== 'dead' && B.c[i].w !== 'lie'); const h = ks.find(i => B.c[i].s === 1); return B.c[h == null ? (ks[0] == null ? 0 : ks[0]) : h].s }

// ==================== 开场 ====================
function start(run_, cb) {
  L = root.Main.L; run = run_; done = cb; B = root.Rules.openBattle(run); seq = F.seq(); pars = []; t = 0; drag = null; sel = null; talk = null; info = null; ghost = null; chosen = -1; fast = 0; big = null; phase = 'intro'; mood = {}; rips = []; reveal = null; LATER.length = 0; st = { blown: 0 }; overT = 0; seen = root.Store.get('hints', {}); if (!seen || typeof seen !== 'object') seen = {}; order = root.Store.get('order', 0) ? 1 : 0; sure = 0;
  A = B.c.map(actor); Q = {}; B.lane.forEach((q, l) => { if (q.foe) Q[q.foe.id] = foeActor(q.foe, l); q.q.forEach(f => Q[f.id] = foeActor(f, l)) });
  sync(); V.hand = []; V.deck = B.deck.length + B.hand.length; const first = V.lane.map(q => q.foe); V.lane.forEach((q, l) => { if (q.foe != null) { q.q.unshift(q.foe); q.foe = null } });
  F.clear(); st.pal = 0; if (root.Snd) Snd().music('think'); seq.go(intro(first)); calc();
}
function* intro(first) {
  const w = T.FIGHT[run.f]; banner = { a: w.h, b: w.n, t: 0 }; play('watch', { i: run.f + 1 }); yield .5; par(dealIn(B.hand.slice())); yield .95; banner = null; yield* all();
  if (B.lane.some(q => q.q.some(f => f.boss) || (q.foe && q.foe.boss))) { play('roar', { v: .6 }); F.shake(3); yield .5 }
  yield* foesIn(first.map((id, l) => id == null ? null : { lane: l, id }).filter(Boolean));
  sync(); settle(.1); phase = 'place'; pv = root.Rules.preview(B); told = 0; hints();
}
// 新来的怪：走上来，一个个转过身
function* foesIn(list) {
  if (!list.length) return; play('march');
  for (const e of list) { const a = Q[e.id]; V.lane[e.lane].q = V.lane[e.lane].q.filter(x => x !== e.id); V.lane[e.lane].foe = e.id; V.lane[e.lane].hp = a.f.hp; V.lane[e.lane].fmax = a.f.max; a.walk = 11; F.to(a, { y: L.foeY }, .42, 'lin') }
  yield .44; let k = 0;
  for (const e of list) {
    const a = Q[e.id]; a.walk = 0; if (a.f.boss) { yield* bossIn(a); continue }
    F.to(a, { sx: .05 }, .07, 'in'); yield .07; a.back = 0; play('flip', { i: k++, v: a.f.r >= 10 ? 1.2 : .9 }); F.to(a, { sx: 1 }, .12, 'back'); F.dust(a.x, a.y, 4); if (a.f.r >= 10) { F.shake(a.f.r >= 12 ? 4 : 2.5); a.sy = 1.18; F.to(a, { sy: 1 }, .25, 'back') } yield .1;
  }
  yield .12;
}
function* bossIn(a) {
  play('roar'); a.back = 0; F.shake(7); mood.boss = 1; if (root.Snd) Snd().music('boss');
  if (run.f === 3 && !st.blown) { yield .5; a.pose = 'blow'; a.u = 0; F.to(a, { u: 1 }, 1.1, 'lin'); yield .55; play('blow'); F.to(st, { blown: 1 }, .7, 'io'); for (let i = 0; i < 24; i++) F.smoke(L.lx[2] + F.rnd(-50, 50), L.horizon - 10, 1); yield 1; a.pose = 'idle' } else yield .5;
}
function* dealIn(ids) { let k = 0; const n = ids.filter(i => !V.hand.includes(i)).length; if (n) F.text('摸 ' + n + ' 张', L.deckX + 6, L.deckY - 30, C.p1, { d: 1.1, bg: 1, up: 5 }); for (const i of ids) { if (V.hand.includes(i)) continue; const a = A[i]; V.hand = sorted(V.hand.concat(i)); V.deck = Math.max(0, V.deck - 1); Object.assign(a, { x: L.deckX, y: L.deckY - 4, vis: true, card: 1, sx: .1, rot: 0 }); F.to(a, { sx: 1 }, .18); play('draw', { i: k++ }); if (isK(i)) V.kst[i] = 'hand'; settle(.2); yield .07 } yield .12 }

// ==================== 预览和提示 ====================
let odds = [], kp = null;
function calc() { kp = null; odds = []; if (B.phase === 'keep') { odds = B.lane.map((q, l) => root.Rules.stayOdds(B, l)); kp = root.Rules.preview(root.Rules.ahead(B)) } if (B.phase !== 'place') { pv = null; return } pv = ghost ? ghost.pv : root.Rules.preview(B) }
function ghostAt(i, l) { // 假装已经放上去，看看会怎样
  if (ghost && ghost.i === i && ghost.l === l) return; ghost = null;
  if (l >= 0) { const c = JSON.parse(JSON.stringify(B)), from = drag ? drag.from : -1; if (from >= 0) root.Rules.unplace(c, i); const o = swapOut(c, i, l), why = root.Rules.canPlace(c, i, l); if (!why) { root.Rules.place(c, i, l); swapIn(c, o, from); ghost = { i, l, b: c, pv: root.Rules.preview(c) } } else ghost = { i, l, why, b: c, pv: root.Rules.preview(c) } }
  else if (drag && drag.from >= 0) { const c = JSON.parse(JSON.stringify(B)); root.Rules.unplace(c, i); ghost = { i, l: -1, b: c, pv: root.Rules.preview(c) } }
  calc();
}
// 那一路只有这回合刚放的、点数又不一样：换下来；是从别的路拖过来的，就两路对调
function swapOut(b, i, l) { const q = b.lane[l]; if (!q.us.length || !q.us.every(x => q.fresh.includes(x)) || !['rank', 'king'].includes(root.Rules.canPlace(b, i, l)) || run.rules.includes(1) && q.us.length > 1 && q.us.some(x => Math.abs(b.c[x].r - b.c[i].r) <= root.Rules.T.BRO)) return []; const o = q.us.slice(); o.forEach(x => root.Rules.unplace(b, x)); return o }
const swapIn = (b, o, from) => { if (from >= 0) for (const x of o) if (!root.Rules.canPlace(b, x, from)) root.Rules.place(b, x, from) };
const saver = (b, l, k) => b.lane[l].us.some(i => root.Rules.kin(B, B.c[i], k)); // 这一路站着能救 k 的
const want = k => T.SU[k.s] + (run.rules.includes(2) ? '或' + T.SU[(k.s + 2) % 4] : ''); // 要什么花色来救他
// 一次只教一件。要紧的随时说；平常的，一个回合最多一条（头一场开头三条）
let told = 0;
function hints() {
  const tell = (k, o) => say(k, o) && !!++told, lie = B.c.find(c => c.w === 'lie');
  if (phase === 'keep') {
    const g0 = mood.gone; mood.gone = null; if (g0 != null && say('gone', { s: T.SU[g0] }) || lie && say('down', { s: want(lie), who: lie.s, w: '下' })) return;
    // 谁最悬就指谁：老K 有危险先说老K
    let w = null; B.lane.forEach((q, l) => { const o = q.us.length ? root.Rules.stayOdds(B, l) : null; if (!o || o.n < 2 || o.bad < o.n * .3) return; const k = q.us.find(isK), v = o.bad / o.n + (k == null ? 0 : 1); if (!w || v > w.v) w = { n: o.n, bad: o.bad, v, lane: l, k } });
    if (w && say('keep', w.k == null ? w : { ...w, as: 'keepK', who: B.c[w.k].s }) || told) return;
    if (B.lane.some(q => q.us.length && q.pool < q.max) && tell('wound')) return;
    const g = B.lane.findIndex(q => q.us.some(i => B.c[i].kc === 1 && B.c[i].r < 12)); if (g >= 0 && !run.rules.includes(7)) tell('grow', { c: T.name(B.c[B.lane[g].us.find(i => B.c[i].kc === 1 && B.c[i].r < 12)]), lane: g });
    return;
  }
  if (phase !== 'place') return;
  const foes = B.lane.map(q => q.foe), put = B.lane.reduce((n, q) => n + q.fresh.length, 0), ranks = B.hand.map(i => B.c[i].r), first = run.first && !run.f && !B.rnd;
  if (lie && (say('down', { s: want(lie), who: lie.s, w: '这' }) || !canSave(lie) && say('down0', { s: want(lie), who: lie.s }))) return;
  const who = k => foes.findIndex(f => f && !f.boss && f.k === k), at = k => ({ lane: who(k), n: who(k) + 1 });
  if (foes.some(f => f && f.boss) && say('boss', { lane: 2, hp: foes[2].hp, n: Math.ceil(foes[2].hp / (run.rules.includes(12) ? 8 : 5)) }) || foes[2] && foes[2].boss && B.lane[2].us.length && pv && !pv.lane[2].foe.die && say('boss2', { lane: 2 }) || who(1) >= 0 && say('fast', at(1)) || who(2) >= 0 && say('bomb', at(2))) return;
  if (pv && pv.runs.some(r => r[3] === 'foe') && say('efs') || !B.deck.length && B.hand.length && say('empty') || B.c.filter(c => c.r === 13 && c.w !== 'dead').length === 1 && say('last')) return;
  if (told >= (first ? 4 : 1)) return;
  if (!B.rnd && !put && tell('drag') || !put && !B.rnd) return;
  if (B.rnd && !put && B.deck.length && B.hand.length <= perRound() && tell('few', { n: perRound() })) return;
  if (first && put === 1 && num()) return; // 第一次玩：放下头一张，先教怎么看牌子、怎么收回来
  if (first && !seen.run && !(pv && pv.runs.some(r => r[3] === 'us')) && tell('run0')) { seen.run = 1; return } // 第一次玩：手里现成的 4、5、6，直接指给他看
  if (canRun(ranks) && tell('run') || pv && pv.bites && put >= (first ? 3 : 1) && tell('bite')) return;
  const two = ranks.find(r => r < 13 && B.lane.some(q => q.us.length && B.c[q.us[0]].r === r)) || ranks.find((r, k) => r < 13 && ranks.indexOf(r) !== k); if (two && !first && tell('stack')) return;
  if (pv && pv.flush.length && !run.rules.includes(2) && tell('flush', { s: T.SU[pv.flush[0][3]], e: T.FLUSH[pv.flush[0][3]] }) || pv && put && pv.dies.length && tell('see')) return;
  num();
  function num() { const l = pv ? B.lane.findIndex((q, l) => q.fresh.length && q.foe && !q.foe.boss && pv.lane[l].us.hp === Math.max(0, q.pool - q.foe.hp) && pv.lane[l].foe.hp === Math.max(0, q.foe.hp - q.pool)) : -1; // 拿他刚放下的那一路当例子，数目得对得上
    if (l < 0) return; const a = B.lane[l].pool, b = B.lane[l].foe.hp; return tell('num', { a, b, e: a > b ? `${b} 死，${a} 剩 ${a - b}` : a < b ? `${a} 死，${b} 剩 ${b - a}` : '两个一块儿死' }) }
}
const perRound = () => root.Rules.T.DRAW + (run.rules.includes(11) ? 1 : 0); // 每回合摸几张
const canSave = k => B.hand.some(i => root.Rules.kin(B, B.c[i], k)) || pv && pv.lane.some(x => x.save != null);
function canRun(ranks) { const pool = ranks.concat(...B.lane.map(q => q.us.length ? [B.c[q.us[0]].r] : [])); return pool.some(r => pool.includes(r + 1) && pool.includes(r + 2)) }

// ==================== 手指 ====================
function down(x, y, touch) {
  if (phase === 'play' || phase === 'intro') { fast = 1; calm = .4; return }
  if (calm > 0 && !(phase === 'place' && handAt(x, y) != null)) { calm = .4; return } // 刚才还在连点快放：别顺手把“翻牌”“开打”也点了
  const h = UI.at(x, y); info = null; if (h && h.id !== 'lane' && h.id !== 'hand') { UI.press(h.id); return }
  if (phase === 'place') {
    const i = handAt(x, y); if (i != null) { drag = { i, from: -1, x0: x, y0: y, x, y, on: false, touch }; return }
    const l = laneAt(x, y); if (l >= 0) { const q = B.lane[l], f = q.fresh[q.fresh.length - 1]; if (sel == null && f != null) { drag = { i: f, from: l, x0: x, y0: y, x, y, on: false, touch }; return } drag = { lane: l, x0: x, y0: y } }
  } else if (phase === 'keep') { const l = laneAt(x, y); if (l >= 0) drag = { lane: l, x0: x, y0: y } }
}
const handAt = (x, y) => { if (y < L.handY - UI.CH - 10 || y > L.handY + 4) return null; let b = null, bd = 1e9; V.hand.forEach((i, k) => { const p = handSpot(k, V.hand.length), d = Math.abs(x - p[0]); if (d < 16 && d < bd) { bd = d; b = i } }); return b };
const laneAt = (x, y) => y > L.backY - 6 && y < L.plateY + 12 ? L.lane(x) : -1;
function move(x, y) {
  if (!drag || drag.i == null) { hoverAt(x, y); return } drag.x = x; drag.y = y;
  if (!drag.on && Math.hypot(x - drag.x0, y - drag.y0) > 5) { drag.on = true; sel = null; play('pick'); const a = A[drag.i]; a.card = 0; a.vis = true; F.kill(a); a.sx = .1; a.sy = 1; a.up = 0; F.to(a, { sx: 1 }, .16, 'back'); if (drag.from < 0) V.hand = V.hand.filter(i => i !== drag.i); else V.lane[drag.from].us = V.lane[drag.from].us.filter(i => i !== drag.i); settle(.15) }
  if (drag.on) { const yy = y - (drag.touch ? 22 : 6), l = yy < L.plateY + 6 && yy > L.backY - 30 ? L.lane(x) : -1; const g0 = ghost && ghost.l; ghostAt(drag.i, l); if (l >= 0 && l !== g0 && ghost && !ghost.why) play('sel', { v: .6 }) }
}
function hoverAt(x, y) { if (phase !== 'place' && phase !== 'keep') return; const h = UI.at(x, y); UI.hover(h ? h.id : null) }
function up(x, y) {
  const id = UI.downId; if (id) { UI.press(null); const h = UI.at(x, y); if (h && h.id === id) button(id, h.data); return }
  const d = drag; drag = null; if (!d) { fast = fast ? 1 : 0; return }
  if (d.i != null && d.on) { const g = ghost; ghost = null; if (g && !g.why && g.l >= 0) { if (d.from >= 0) root.Rules.unplace(B, d.i); put(d.i, g.l, d.from) } else { if (g && g.why) no(g.why, g.l); if (d.from >= 0) { sure = 0; root.Rules.unplace(B, d.i); play('back') } sync(); A[d.i].card = B.hand.includes(d.i) ? 1 : 0; settle(); calc() } return }
  if (d.i != null && d.from < 0) { sel = sel === d.i ? null : d.i; play('sel'); info = { c: B.c[d.i], t: 0 }; settle(.12); return }
  if (d.i != null) { sure = 0; root.Rules.unplace(B, d.i); play('back'); sync(); settle(); calc(); hints(); return }
  if (phase === 'place' && sel != null && d.lane >= 0) { const i = sel, c = JSON.parse(JSON.stringify(B)); swapOut(c, i, d.lane); const why = root.Rules.canPlace(c, i, d.lane); sel = null; if (why) { no(why, d.lane); settle() } else put(i, d.lane); return }
  if (phase === 'keep' && B.lane[d.lane].us.length) { chosen = chosen === d.lane ? -1 : d.lane; root.Rules.retreat(B, chosen); calc(); play(chosen >= 0 ? 'back' : 'sel'); if (talk && talk.key === 'keep') talk = null; return }
  if (d.lane >= 0) { const q = B.lane[d.lane], mine = d.y0 > (L.foeY + L.ourY - 20) / 2, u = q.us.length ? q.us[0] : q.lie[0]; if (u != null && (mine || !q.foe)) info = { c: B.c[u], t: 0 }; else if (q.foe) info = { f: q.foe, t: 0 }; if (info) play('sel', { v: .6 }) } // 点上面看怪，点下面看自己人
}
function no(why, l) { play('no'); const q = V.lane[l]; const s = why === 'full' ? '最多四张' : why === 'king' ? '一路只站一个老K' : run.rules.includes(1) ? '要和先站的那张差两点以内' : '点数一样才能站一路', w = D.tw(s) / 2 + 6; F.text(s, cl(L.lx[l], w, L.W - w), L.ourY + 20, C.red, { d: 1.3, bg: 1, up: 4 }); q.us.forEach(i => { const a = A[i]; a.ox = 3; F.to(a, { ox: 0 }, .3, 'bounce') }) }
function put(i, l, from = -1) {
  const w0 = root.Rules.canPlace(B, i, l), o = swapOut(B, i, l); if (w0 === 'king') F.text('一路只站一个老K，换他上', cl(L.lx[l], 74, L.W - 74), L.ourY + 20, C.yel, { d: 1.3, bg: 1, up: 4 }); sure = 0; root.Rules.place(B, i, l); swapIn(B, o, from); sync(); sel = null; const a = A[i], q = V.lane[l], n = q.us.length; a.card = 0; a.vis = true; settle(.14); const p = laneSpot(l, q.us.indexOf(i), n); F.kill(a); const big1 = isK(i) || B.c[i].r > 10; a.x = p[0]; a.y = p[1]; a.up = 15; a.sx = 1; a.sy = 1; a.flat = 1; F.to(a, { up: 0 }, .09, 'in');
  setTimeoutF(.09, () => { play('drop', { v: isK(i) ? 1.2 : .8 }); F.dust(a.x, a.y, isK(i) ? 14 : 6); if (isK(i)) F.shake(3) });
  setTimeoutF(.19, () => { a.flat = 0; a.sy = .1; a.sx = 1.35; F.to(a, { sx: 1, sy: 1 }, big1 ? .34 : .28, 'back'); play(n > 1 ? 'stack' : 'stand', { i: n - 1 }); if (isK(i)) F.star(a.x, a.y - 26, 8) });
  calc(); const nr = pv.runs.filter(r => r[3] === 'us').length, nf = pv.flush.length, ns = royal().length, top = ns > (mood.ns || 0), newF = nf > (mood.nf || 0); mood.run = nr > (mood.nr || 0); Object.assign(mood, { nr, nf, ns });
  if (top) { const r = royal().pop(); if (!mood.run) play('run', { v: .7 }); F.shake(2); F.hush(); F.text('同花顺！', L.lx[r[1]], L.foeY - 48, C.yel, { z: 2, d: 1.5, up: 4 }); for (let k = 0; k < 3; k++) F.star(L.lx[r[k]], L.ourY - 20, 10, [C.g2, C.wht, C[S.TINT[r[3]]]]) } // 又连号又同花：两行字并成一行大的
  if (mood.run) { play('run', { v: .7 }); const r = pv.runs.filter(r => r[3] === 'us').pop(); if (!top) label('顺子！先出手', L.lx[r[1]], C.yel); for (let k = 0; k < 3; k++) { const q = V.lane[r[k]].us; q.forEach(x => { A[x].up = 7; F.to(A[x], { up: 0 }, .3, 'bounce', k * .06) }); F.star(L.lx[r[k]], L.ourY - 20, 4) } }
  if (newF) { const r = pv.flush[nf - 1]; play('flush', { i: r[3], v: .8 }); if (!top) label(T.SU[r[3]] + '同花！' + ['多砍 3', '打完回 3', '少挨 2', '多摸一张'][r[3]], L.lx[r[1]], C[S.TINT[r[3]]]) }
  if (talk && (['drag', 'stack', 'run'].includes(talk.key) || talk.key === 'run0' && mood.nr)) talk = null; if (!talk || talk.t > (talk.key === 'run0' ? 7 : 2.5)) { talk = null; hints() } mood.due = !!talk && talk.t > 0; // 又放了一张，可上一句还没看够：等它看够了再换
}
// 凑成了什么：黑底的字条贴在怪的头顶上，不压着任何数字；紧跟着又来一条就往上排
let labT = -9, labK = 0; const LAB = [];
function label(s, x, c) { labK = t >= labT && t - labT < 1.3 ? 1 - labK : 0; labT = t; const old = LAB[labK]; if (old) old.d = Math.min(old.d, old.t); LAB[labK] = F.text(s, x, L.foeY - 25 - labK * 16, c, { d: 1.2, bg: 1, up: 4 }) } // 同一格里上一条还没飘完，先收掉
const royal = () => pv ? pv.flush.filter(f => pv.runs.some(r => r[3] === 'us' && r[0] === f[0])) : []; // 同花顺：同样三路，又连号又同花
let sure = 0, calm = 0; const LATER = []; const setTimeoutF = (d, f) => LATER.push({ d, f });
function button(id) {
  if (id === 'go') go(); else if (id === 'dead') root.Main.wall(); else if (id === 'help') root.Main.help(); else if (id === 'mute') root.Main.mute(); else if (id === 'sort') { order = 1 - order; root.Store.set('order', order); play('draw'); V.hand = sorted(V.hand); settle(.18); F.text(order ? '按花色排' : '按点数排', cl(L.sortX + 10, 34, L.W - 34), L.sortY - 2, C.p1, { d: 1, bg: 1, up: 3 }) }
}
function go() {
  if (phase === 'keep') { phase = 'play'; talk = null; fast = 0; play('ok'); seq.go(nextRound()); return }
  if (phase !== 'place' || sure > 2.2) return; const empty = B.hand.length && !B.lane.some(q => q.us.length) && pv && pv.bites; if ((empty || pv && (pv.lose > .3 || pv.downs.length && !pv.win || pv.kingOdds > .7 || pv.lane.some(q => q.gone.length))) && sure <= 0) { sure = 2.6; play('no'); return } hit();
}
function hit() { sure = 0; mood.auto = 0; phase = 'play'; talk = null; sel = null; ghost = null; fast = 0; play('go'); mood.nr = mood.nf = mood.ns = 0; seq.go(clash()) }

// ==================== 新回合：撤、翻怪、摸牌 ====================
function* nextRound() {
  const ev = root.Rules.advance(B); chosen = -1; const foes = [], cards = [];
  for (const e of ev) {
    if (e.t === 'back') { play('back'); for (const i of e.cards) { const a = A[i]; V.lane[e.lane].us = V.lane[e.lane].us.filter(x => x !== i); if (isK(i)) V.kst[i] = 'rest'; a.walk = 12; a.face = 'happy'; F.to(a, { x: a.x < L.W / 2 ? a.x - 6 : a.x + 6, y: L.handY + 10 }, .5, 'in'); setTimeoutF(.5, () => { a.vis = false; a.walk = 0; a.face = '' }) } yield .25 }
    else if (e.t === 'foe') foes.push({ lane: e.lane, id: e.foe.id }); else if (e.t === 'draw') cards.push(e.i); else if (e.t === 'full') F.text('手里满了', L.W / 2, L.handY - 46, C.org);
  }
  yield* foesIn(foes); yield* dealIn(cards); sync(); settle(.1); phase = 'place'; calc(); mood.nr = pv.runs.filter(r => r[3] === 'us').length; mood.nf = pv.flush.length; mood.ns = royal().length; told = 0; hints(); mood.auto = B.hand.length ? 0 : talk && talk.t < .1 ? 3 : 1.5; // 手里一张都没有：没什么可摆的，看一眼就接着打
}

// ==================== 开打 ====================
function* clash() {
  F.hush(); // 摆牌时飘着的字先收掉，别跟开打喊的叠在一起
  const ev = root.Rules.clash(B); mood.swept = 0; if (root.Snd && !mood.boss) Snd().music('fight'); let k = 0, kills = 0;
  V.lane.forEach(q => { const f = q.foe != null && q.us.length ? Q[q.foe] : null; if (f && f.f.boss) { f.pose = 'raise'; f.u = 0; F.to(f, { u: 1 }, .6, 'lin'); play('roar', { v: .4 }) } }); yield .1; // 大个子先高高举起来，轮到他再砸
  const fin = ev.findIndex(e => e.t === 'duel' && e.foeDie && Q[V.lane[e.lane].foe].f.boss);
  if (fin >= 0) { // 梅花A 就倒在这一回合：别的路先打完、先收尸，最后才轮到他；他一倒，别的怪就跑
    const [d] = ev.splice(fin, 1), pick = f => { const r = ev.filter(f); for (const e of r) ev.splice(ev.indexOf(e), 1); return r }, fell = e => ['subst', 'tough', 'die', 'down'].includes(e.t);
    pick(e => e.t === 'heal'); const run = pick(e => e.t === 'flee'), his = pick(e => fell(e) && e.lane === d.lane), rest = pick(fell); ev.splice(ev.findIndex(e => !['run', 'flush', 'duel'].includes(e.t)), 0, ...rest, d, ...his, ...run);
  }

  for (let n = 0; n < ev.length; n++) {
    const e = ev[n];
    if (e.t === 'run') yield* showRun(e, ev.some(f => f.t === 'flush' && e.side === 'us' && f.lanes[0] === e.lanes[0])); else if (e.t === 'flush') yield* showFlush(e);
    else if (e.t === 'duel') { const list = [e]; while (ev[n + 1] && ev[n + 1].t === 'duel') list.push(ev[++n]); for (const d of list) { if (d.foeDie) d.ki = kills++; d.k = k++; par(duel(d)); yield .34 } yield* all(); yield .08 }
    else if (e.t === 'flee') yield* flee(e); else if (e.t === 'splash') yield* splash(e); else if (e.t === 'heal') { const q = V.lane[e.lane]; q.pool = e.to; play('heal'); F.heart(L.lx[e.lane], L.ourY - 18); F.text('+' + (e.to - e.from), L.lx[e.lane] + 16, L.ourY - 18, C.hl, { num: 1, up: 9 }); yield .22 }
    else if (e.t === 'tough') { const a = A[e.i]; F.text('命硬！', a.x, a.y - 20, C.yel, { up: 4 }); play('phew'); yield* toHand(e.i, e.lane, 'happy') }
    else if (e.t === 'subst') yield* subst(e); else if (e.t === 'die') { yield* tear(e.i, e.lane) } else if (e.t === 'down') yield* kingDown(e);
    else if (e.t === 'bite') yield* bite(e); else if (e.t === 'save') yield* save(e); else if (e.t === 'gone') yield* gone(e);
    else if (e.t === 'carry') { const a = A[e.i]; play('save', { v: .7 }); F.text('抬回来了', a.x, a.y - 30, C.yel); yield* toRest(e.i, e.lane, 1) }
    else if (e.t === 'more') { F.text('下回合多摸 1 张', L.W / 2, L.handY - 48, C.dl, { d: 1.2 }); play('draw'); yield .25 }
    else if (e.t === 'won') { yield* won(); return } else if (e.t === 'lost') { yield* lost(); return }
  }
  yield .2; sync(); settle(.15); for (const i in A) { A[i].face = ''; A[i].arm = 0 } if (root.Snd && !mood.boss) Snd().music('think');
  F.hush(); phase = 'keep'; chosen = -1; calc(); fast = 0; talk = null; told = 0;
  if (!V.lane.some(q => q.us.length)) { phase = 'play'; yield .15; yield* nextRound(); return } hints();
}
function* showRun(e, both) { const us = e.side === 'us', y = us ? L.ourY : L.foeY; play('run', { v: us ? 1 : .8, p: us ? 1 : .75 }); big = { s: both ? '同花顺！' : us ? '顺子！先出手' : '对面顺子！', c: us ? C.yel : C.red, t: 0, x: L.lx[e.lanes[1]], y: L.foeY - (both ? 50 : us ? 38 : 44), z: both ? 2 : 1, bg: us && !both }; if (both) F.shake(3); mood.chain = { lanes: e.lanes, side: e.side, t: 0, c: us ? C.yel : C.red }; for (let k = 0; k < 3; k++) { const q = V.lane[e.lanes[k]]; if (us) q.us.forEach(i => { A[i].up = 9; A[i].face = 'fierce'; F.to(A[i], { up: 0 }, .3, 'bounce') }); else if (q.foe != null) { Q[q.foe].up = 7; Q[q.foe].face = 'fierce'; F.to(Q[q.foe], { up: 0 }, .3, 'bounce') } F.star(L.lx[e.lanes[k]], y - 22, 6, us ? [C.g2, C.g1, C.wht] : [C.red, C.org]); yield .09 } yield .3; big = null }
function* showFlush(e) { play('flush', { i: e.s }); big = { s: T.SU[e.s] + '同花！' + ['多砍 3', '打完回 3', '少挨 2', '多摸一张'][e.s], c: C[S.TINT[e.s]], t: 0, x: L.lx[e.lanes[1]], y: L.foeY - 38, bg: 1 }; for (const l of e.lanes) { V.lane[l].us.forEach(i => { A[i].up = 6; F.to(A[i], { up: 0 }, .3, 'bounce') }); for (let k = 0; k < 4; k++) F.add({ x: L.lx[l] + F.rnd(-10, 10), y: L.ourY - F.rnd(2, 20), vy: F.rnd(-40, -18), dr: 1, d: F.rnd(.4, .8), spr: 'sip' + e.s }) } yield .5; big = null }

// 一路对砍
function* duel(e) {
  const q = V.lane[e.lane], us = q.us.map(i => A[i]), f = Q[q.foe], x = L.lx[e.lane], my = (L.foeY + L.ourY) / 2 - 8, boss = f && f.f.boss; if (!f) return;
  const hitF = function* () { us.forEach((a, k) => { a.face = 'fierce'; a.arm = .9; F.to(a, { oy: -20, arm: -.5 }, .1, 'in', k * .02) }); yield .1; q.hp = Math.max(0, e.foe.to); const v = Math.min(1, e.dealt / 14); play(e.dealt >= 10 ? 'big' : 'hit', { i: e.k, v: .7 + v * .5 }); F.spark(x, my, 6 + v * 14 | 0); F.slash(x, my + 4, 15, 2.6, 5.6, C.wht); F.text('-' + e.dealt, x + (boss ? 26 : 16), L.foeY - 16, C.wht, { num: 1, up: 9 }); f.flash = .09; f.face = 'hurt'; f.oy = 0; F.to(f, { oy: -5 }, .06); F.stop(.03 + v * .05); F.shake(1.5 + v * 4); us.forEach(a => F.to(a, { oy: 0, arm: 0 }, .2, 'out', .05)); if (boss) { f.pose = 'hurt'; f.u = 0; F.to(f, { u: 1 }, .3) } };
  const hitU = function* () { if (boss) { f.pose = 'slam'; f.u = 0; F.to(f, { u: 1 }, .34, 'lin'); yield .16 } else { f.face = 'fierce'; f.arm = -.9; F.to(f, { oy: 20, arm: .6 }, .1, 'in'); yield .1 } q.pool = Math.max(0, e.us.from - e.taken); const v = Math.min(1, e.taken / 14); play(e.cut ? 'block' : e.taken >= 10 ? 'big' : 'hit', { i: e.k, v: .7 + v * .5, p: .8 }); F.spark(x, my + 6, 5 + v * 12 | 0, [C.hl, C.red, C.wht]); F.slash(x, my - 2, 15, -.6, 2.4, C.hl); F.text('-' + e.taken, x + 16, L.ourY - 14, C.red, { num: 1, up: 9 }); us.forEach(a => { a.flash = .09; a.face = 'hurt'; a.oy = 0; F.to(a, { oy: 5 }, .06) }); F.stop(.03 + v * .05); F.shake(1.5 + v * 5); if (!boss) F.to(f, { oy: 0, arm: 0 }, .2, 'out', .05); us.forEach(a => F.to(a, { oy: 0 }, .16, 'out', .06)); if (boss) setTimeoutF(.3, () => { if (f.pose === 'slam') f.pose = 'idle' }) };
  if (e.first === 'us') { yield* hitF(); yield .12; if (e.foe.to > 0 || !e.foeDie) { if (e.taken > 0) { yield .06; yield* hitU() } } } else if (e.first === 'foe') { yield* hitU(); yield .16; if (e.dealt > 0) yield* hitF() } else { par2(hitU); yield* hitF() }
  yield .14; if (e.boom) { play('boom'); F.burst(x, my, 30, C.l2, .4, 12); F.smoke(x, my, 8); F.shake(6); F.text('-' + e.boom, x + 16, L.foeY - 26, C.org, { num: 1, up: 9 }); q.hp = Math.max(0, e.foe.to); yield .15 }
  if (e.tire && q.pool) { q.pool = Math.max(0, e.us.to); F.text('累 -' + e.tire, Math.min(x + 28, L.W - 16), L.ourY - 12, C.org, { up: 6 }); play('phew', { v: .6 }); us.forEach(a => { a.face = 'hurt'; a.oy = 4; F.to(a, { oy: 0 }, .3, 'out') }); yield .2 }
  if (e.usDie) us.forEach(a => { a.face = 'dead'; a.wob = 1 }); else { us.forEach(a => a.face = ''); if (q.pool === 1 && e.taken > 0) { F.text('险！剩 1', x, L.plateY + 23 + (e.lane % 2) * 13, C.org, { d: 1.2, up: 3 }); play('one') } }
  if (e.foeDie) { const small = us.length && us.every(a => a.c.r <= 5) && f.f.max >= 9 && !e.usDie; if (small) { F.text('顶住了！', x, L.foeY - 40, C.yel, { d: 1.2 }); F.star(x, L.foeY - 16, 12) } yield* foeDie(q, f, e.ki || 0) } else f.face = '';
}
const par2 = g => par(g());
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
function* toHand(i, l, face) { const a = A[i], q = V.lane[l]; q.us = q.us.filter(x => x !== i); q.lie = q.lie.filter(x => x !== i); Object.assign(a, { lie: 0, down: 0, rot: 0, wob: 0, face, walk: 12 }); F.to(a, { y: L.handY + 10 }, .4, 'in'); yield .4; Object.assign(a, { walk: 0, face: '', card: 1, sx: .1 }); if (isK(i)) V.kst[i] = 'hand'; V.hand = sorted(V.hand.concat(i)); F.to(a, { sx: 1 }, .18); play('draw'); settle(.2); yield .2 }
function* subst(e) { const b = A[e.by], a = A[e.i]; F.text('替老K 挡了！', cl(L.lx[e.lane], 40, L.W - 40), L.plateY + 14, C.yel, { d: 1.3, bg: 1, up: 4 }); V.hand = V.hand.filter(x => x !== e.by); play('stand'); b.card = 0; F.to(b, { x: L.lx[e.lane], y: L.ourY + 6 }, .22, 'in'); yield .24; b.vis = false; play('rip'); F.shred(b.x, b.y - 12, 18); rips.push({ c: b.c, x: b.x, y: b.y, t: 0, k: .5 }); V.dead++; settle(); yield .2; yield* toHand(e.i, e.lane, 'hurt') }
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
    const c = B.c[x.i], king = c.r === 13, sx = Math.round(L.W / 2), sy = L.tall ? Math.min(L.handY - 42, L.plateY + 100) : Math.min(L.H - 8, L.plateY + 92), slow = k < 2 || king; if (x.from === 'hand') V.hand = V.hand.filter(i => i !== x.i), settle(.1); else if (x.from === 'deck') V.deck = Math.max(0, V.deck - 1); else if (x.from === 'lane') { const u = V.lane[x.lane]; u.us = u.us.filter(i => i !== x.i); if (!u.us.length) u.pool = 0 } const from = x.from === 'lane' ? [A[x.i].x, A[x.i].y] : [L.deckX, L.deckY - 4]; A[x.i].vis = false;
    reveal = { c, x: from[0], y: from[1], sx: 1, back: 1, z: .6 }; F.to(reveal, { x: sx, y: sy, z: 2 }, .16); if (mood.dark < .5) { mood.dark = .62; mood.hole = [sx, sy - 38, 50] } play('turn', { i: k }); yield king ? .42 : slow ? .22 : .16; F.to(reveal, { sx: 0 }, .06, 'in'); yield .07; reveal.back = 0; F.to(reveal, { sx: 1 }, .1, 'back');
    if (king) { play('doom'); F.slow(.35, 1); F.shake(10); F.flash(90); mood.dark = 1; mood.hole = [sx, sy - 38, 52]; F.to(mood, { dark: 0 }, 2, 'in'); big = { s: '咬到老K' + T.SU[c.s] + ' 了！', c: C.red, t: 0, x: L.W / 2, y: sy - 106, z: L.W > 220 ? 2 : 1 }; V.kst[x.i] = 'dead'; yield .9; big = null } else { play('phew', { v: .6 }); yield slow ? .36 : .16 }
    if (boss) { const m = f.mouth || [f.x, f.y - 30]; F.to(reveal, { x: m[0], y: m[1] + 8, z: .4 }, .18, 'in'); yield .18; play('bite', { v: .7 }); F.shake(3); F.shred(m[0], m[1], king ? 40 : 16) } else { play('rip', { v: .8 }); F.shred(sx, sy - 34, king ? 40 : 18); rips.push({ c, x: sx, y: sy - 38, t: 0, z: 2 }) } reveal = null; V.dead++; mood.deadPop = 1; yield slow ? .14 : .08; k++;
  }
  if (mood.dark > 0 && mood.dark < .7) F.to(mood, { dark: 0 }, .25);
  if (boss) { f.pose = 'idle'; if (!mood.stay && B.phase !== 'lost') { mood.stay = 1; big = { s: '他还不走！', c: C.org, t: 0, x: L.W / 2, y: L.ourY - 44 }; yield .9; big = null } } yield .12;
}
function* won() { yield .15; sync(); if (st.blown) { F.to(st, { blown: 0 }, .8, 'io'); play('fire'); yield .5 } F.hush(); play('win'); const boss = run.f === 3; mood.won = { t: 0, s: boss ? '梅花A 倒了！' : '打赢了！' }; V.lane.forEach((q, l) => q.us.forEach((i, k) => { A[i].face = 'happy'; A[i].cheer = 1; F.star(L.lx[l], L.ourY - 26, 8) }));
  for (let k = 0; k < (boss ? 200 : 110); k++) { const up = k % 3 === 0; F.add({ x: F.rnd(0, L.W), y: up ? L.foeY + 6 : -F.rnd(2, 30), vx: up ? F.rnd(-40, 40) : 0, vy: up ? F.rnd(-150, 120) : F.rnd(70, 170), g: 26, dr: up ? 1.6 : .3, d: F.rnd(1.6, 2.8), c: F.pick([C.g2, C.g1, C.yel, C.wht, C.red, C.hl]), w: F.pick([2, 2, 3]), h: F.pick([1, 2, 2]), sway: F.rnd(14, 46), ph: F.rnd(0, 6), delay: up ? .16 : F.rnd(0, boss ? 1.4 : .7) }) } yield boss ? 2.6 : 1.7; mood.won = null; phase = 'over'; done('won', B) }
// 打赢了：一条黑底金边的横幅拉开，金字砸下来
function drawWon() { const w = mood.won, u = Math.min(1, w.t * 6), h = Math.round(44 * u), y = Math.round(L.foeY - 15), z = D.tw(w.s, 3) < L.W - 16 ? 3 : 2, k = w.t < .16 ? 0 : w.t < .22 ? 5 : w.t < .28 ? -2 : 0; D.rect(0, y - h / 2, L.W, h, C.blk, 1); for (const q of [-1, 1]) { D.rect(0, y + q * (h / 2 + 1) - 1, L.W, 2, C.g1, 1); D.rect(0, y + q * (h / 2 - 3), L.W, 1, C.g0, 1) } if (w.t < .16) return; const ty = y - 6 * z - 1 - k; D.text(w.s, L.W / 2, ty + 2, C.g0, C.blk, z, .5); D.text(w.s, L.W / 2, ty, C.g2, 0, z, .5); D.text(w.s, L.W / 2, ty - 1, C.yel, 0, z, .5) }
function* lost() { yield .3; play('lose'); if (root.Snd) Snd().music('lose'); mood.dark = 0; mood.hole = null; F.to(mood, { dark: 1 }, 1, 'io'); yield 1.2; phase = 'over'; done('lost', B) }

// ==================== 每帧 ====================
function tick(dt) {
  if (calm > 0) calm -= dt; const k = fast && (phase === 'play' || phase === 'intro') ? 3 : 1; dt = F.tick(dt * k); t += dt; seq.tick(dt); for (const p of pars) p.tick(dt); pars = pars.filter(p => p.busy);
  for (const q of LATER) { q.d -= dt; if (q.d <= 0) { q.f(); q.done = 1 } } for (let i = LATER.length - 1; i >= 0; i--) if (LATER[i].done) LATER.splice(i, 1);
  for (const a of A) { if (a.flash > 0) a.flash -= dt; if (a.crown && !a.crown.fly) { a.crown.t += dt; a.crown.vy += 300 * dt; a.crown.y += a.crown.vy * dt; const g = a.y - 1; if (a.crown.y > g) { a.crown.y = g; a.crown.vy *= -.35; if (Math.abs(a.crown.vy) < 12) a.crown.vy = 0 } } } for (const id in Q) if (Q[id].flash > 0) Q[id].flash -= dt;
  if (sure > 0) sure -= dt; for (const r of rips) r.t += dt; rips = rips.filter(r => r.t < .8); if (talk) talk.t += dt; if (info) { info.t += dt; if (info.t > 4) info = null } if (big) big.t += dt; if (banner) banner.t += dt; if (mood.won) mood.won.t += dt; if (mood.deadPop) mood.deadPop = Math.max(0, mood.deadPop - dt * 3);
  if ((phase === 'place' || phase === 'keep') && talk && talk.t > 14) { talk = null; hints() } if (phase === 'place' && !talk && !drag) hints();
  if (phase === 'place' && talk && talk.key === 'num' && run.first && !run.f && !B.rnd && !drag && talk.t > (mood.due ? 2.5 : 6)) { talk = null; hints() } // 头一回合：教完怎么看牌子，紧跟着指手里现成的顺子，别等他都摆完了才说
  if (phase === 'place' && mood.auto > 0 && (mood.auto -= dt) <= 0) hit();
}

// ---- 画 ----
const fires = [];
function drawFoe(a, far) {
  if (!a.vis) return; const x = Math.round(a.x + a.ox), y = Math.round(a.y + a.oy);
  if (a.f.boss) { if (root.Giants) a.mouth = root.Giants.club(x, y, { t, pose: a.walk ? 'walk' : a.pose, u: a.u, dir: a.dir || 1, hp: a.f.hp ? cl((V.lane[a.l].foe === a.f.id ? V.lane[a.l].hp : a.f.hp) / a.f.max, 0, 1) : 1, far: far ? 1 : 0, mono: a.flash > 0 ? C.wht : 0, look: [0, a.back ? .3 : 1] }).mouth; return }
  const c = a.back ? { r: 6, s: 0, foe: 1, id: a.f.id } : { r: a.f.r, s: 0, foe: 1, k: a.f.k, id: a.f.id }; // 没翻开的一律一样高，不能漏底
  const q = S.draw(c, x, y, { t, back: a.back, walk: a.walk, face: a.face || (phase === 'place' && ghostKills(a) ? 'hurt' : ''), arm: a.arm, rot: a.rot, sx: a.sx, sy: a.sy, up: a.up, melt: a.melt, map: a.flash > 0 ? S.FLASH : null }); if (q.fire && a.sx > .5 && !a.melt) { S.flame(q.fire[0], q.fire[1], t + a.f.id, q.fire[2] === 2 ? .6 : 1); fires.push([q.fire[0], q.fire[1]]) }
}
const ghostKills = a => pv && V.lane[a.l].foe === a.f.id && pv.lane[a.l].foe && pv.lane[a.l].foe.die;
function drawUs(i, l, o = {}) {
  const a = A[i]; if (!a.vis || a.card) return; if (a.flat) { flat(a.c, Math.round(a.x), Math.round(a.y - a.up), a.up); return } let face = a.face; const p = l >= 0 && pv && phase === 'place' ? pv.lane[l] : null;
  if (!face && p && p.us) face = p.us.die && doomed(V.lane[l].us) ? 'scared' : p.foe && p.foe.die ? 'fierce' : ''; if (!face && phase === 'keep' && l >= 0 && l !== chosen && odds[l] && odds[l].n && odds[l].bad / odds[l].n > .6) face = 'scared';
  const hop = a.cheer ? Math.abs(Math.sin(t * 7 + i)) * 7 : 0, wob = a.wob ? Math.sin(t * 22 + i) * .12 : 0, back = phase === 'keep' && l === chosen;
  S.draw(a.c, Math.round(a.x + a.ox), Math.round(a.y + a.oy), { t, face, arm: a.arm, rot: a.rot + wob, sx: a.sx, sy: a.sy, up: a.up + hop, walk: a.walk || (back ? 9 : 0), map: a.flash > 0 ? S.FLASH : a.map, dangle: o.dangle, noshadow: o.noshadow, top: o.top, hurt: l >= 0 && V.lane[l] && V.lane[l].max ? 1 - V.lane[l].pool / V.lane[l].max : 0, lie: a.lie, nocrown: a.lie || a.crown ? 1 : 0 });
}
// 平拍在桌上的一张牌
function flat(c, x, y, up) {
  if (up > 1) D.rect(x - 9, y + Math.round(up) - 1, 19, 2, C.ink); const k = c.r === 13 ? 3 : 0;
  for (let j = 0; j < 11 + k; j++) { const w = 17 + k * 2 + (j >> 1); D.rect(x - (w >> 1) - 1, y - 9 - k + j, w + 2, 1, C.ink); if (j > 0 && j < 10 + k) D.rect(x - (w >> 1), y - 9 - k + j, w, 1, j > 8 + k ? C.p0 : c.r === 13 && (j < 2 || j > 7 + k) ? C.g1 : C.p2) }
  D.spr('sip' + c.s, x - 5, y - 1, { ay: 5 }); D.spr('sip' + c.s, x + 5, y - 1, { ay: 5 });
}
function drawLying(i) { const a = A[i]; if (!a.vis) return; const x = Math.round(a.x), y = Math.round(a.y); S.draw(a.c, x + (a.lie > .5 ? 14 : 0), y - Math.round(a.lie * 5), { t: 0, still: 1, face: a.face === 'happy' ? 'happy' : a.lie > .5 ? (Math.sin(t * 3) > .9 ? 'blink' : 'hurt') : 'dead', rot: -1.5 * a.lie, up: a.cheer ? Math.abs(Math.sin(t * 7 + i)) * 7 : 0, nohand: a.lie > .4, nocrown: a.crown || a.lie > .1 ? 1 : 0, noshadow: a.lie > .1 ? 1 : 0, map: a.map }); if (a.crown) D.spr('crown', Math.round(a.x) + (a.crown.fly ? Math.round(a.crown.dx) : -17), Math.round(a.crown.y) + 3, { rot: a.crown.vy ? a.crown.t * 6 : -.3, map: a.map || S.SUIT[a.c.s] });
}
// 老K 头上那块牌子：要哪个花色来拖他
function sign(i) { const a = A[i]; if (!a.vis || !a.down || a.map) return; const l = V.lane.findIndex(q => q.lie.includes(i)), ok = phase === 'place' ? pv && pv.lane[l] && pv.lane[l].save === i : phase === 'play' && l >= 0 && saver(V, l, B.c[i]), k = Math.sin(t * 5) > 0 ? 1 : 0, bx = Math.round(a.x) - 12, by = Math.round(a.y) - 31 - k, two = run.rules.includes(2) ? 11 : 0; D.rect(bx - 12, by - 7, 25 + two, 15, C.ink, 1); D.rect(bx - 11, by - 6, 23 + two, 13, ok ? C.grn : k ? C.p2 : C.yel, 1); if (two) D.spr('sip' + (a.c.s + 2) % 4, bx + 18, by + 1, { top: 1, ay: 3 }); D.text(ok ? '救' : '要', bx - 4, by - 7, ok ? C.ink : C.red, 0, 1, .5); D.spr('sip' + a.c.s, bx + 7, by + 1, { top: 1, ay: 3 }) }
// 路上的力气牌
function plate(x, y, n, o = {}) {
  n = String(n); const to = o.to == null ? null : String(o.to), w0 = S.numW(n), w = w0 + 6 + (o.die ? 14 : to ? S.numW(to) + 7 : 0), X = Math.round(x - w / 2), Y = Math.round(y - 6);
  D.rect(X + 1, Y, w - 2, 13, C.blk, 1); D.rect(X, Y + 1, w, 11, C.blk, 1); D.rect(X + 1, Y + 1, w - 2, 11, o.ln || C.ln, 1); D.rect(X + 2, Y + 2, w - 4, 9, C.dk, 1); D.rect(X + 1, Y + 1, w0 + 4, 11, o.bg || C.dk2, 1);
  S.digits(n, X + 3, Y + 2, o.c || C.wht); if (o.die || to) { const ax = X + w0 + 6; D.rect(ax, Y + 5, 1, 3, C.gry, 1); D.px(ax + 1, Y + 6, C.gry, 1); if (o.die) D.spr('skull', X + w - 6, Y + 2, { ay: 0, ax: 4, top: 1, map: o.die === 1 ? SK1 : SK2 }); else S.digits(to, X + w - S.numW(to) - 2, Y + 2, o.tc || C.wht) }
  return [X, X + w];
}
function word(x, y, s, c, ln) { const w = D.tw(s) + 7, X = Math.round(x - w / 2); D.rect(X + 1, y, w - 2, 15, C.blk, 1); D.rect(X, y + 1, w, 13, C.blk, 1); D.rect(X + 1, y + 1, w - 2, 13, ln, 1); D.rect(X + 2, y + 2, w - 4, 11, C.dk, 1); D.text(s, x, y, c, 0, 1, .5); return [X, X + w] } // 写字的牌子
const SK1 = D.swap({ wht: 'red', ink: 'blk' }), SK2 = D.swap({ wht: 'grn', ink: 'blk' });
const doomed = us => { const p = phase === 'place' ? pv : kp; return !!p && us.some(i => p.dies.includes(i) || p.downs.includes(i)) }; // 这几个里有没有真要死、要倒下的
function plates() {
  const show = phase === 'place' || phase === 'play' || phase === 'keep', ed = {}, fd = {}; if (!show) return;
  V.lane.forEach((q, l) => {
    const x = L.lx[l], p = phase === 'place' && pv ? pv.lane[l] : phase === 'keep' && kp && q.foe != null && l !== chosen ? kp.lane[l] : null, bq = ghost && ghost.b ? ghost.b.lane[l] : B.lane[l], pool = phase === 'place' ? bq.pool : q.pool, max = phase === 'place' ? bq.max : q.max, has = phase === 'place' ? bq.us.length : q.us.length;
    if (q.foe != null) { const a = Q[q.foe]; if (!a.back && !a.walk && a.sx > .9) { const hurt = q.hp < q.fmax; if (p && p.foe && p.foe.flee) word(x, L.foeY - 1, '跑', C.grn, C.dgrn); else if (p && p.foe && has) fd[l] = plate(x, L.foeY + 6, q.hp, { c: hurt ? C.org : C.wht, bg: C.r1, ln: p.foe.die ? C.dgrn : C.r3, die: p.foe.die ? 2 : 0, to: p.foe.die ? null : p.foe.hp, tc: C.wht }); else if (hurt || a.f.boss) plate(x, L.foeY + 6, q.hp, { c: hurt ? C.org : C.wht, bg: C.r1, ln: C.r3 }) } }
    if (has) { const hurt = pool < max, out = p && p.us && p.us.die, die = out && doomed(phase === 'place' ? bq.us : q.us); if (out && !die) ed[l] = word(x, L.plateY - 7, '回手', C.grn, C.dgrn); else ed[l] = plate(x, L.plateY, pool, { c: hurt ? C.org : C.wht, ln: die ? C.dred : C.ln, die: die ? 1 : 0, to: p && p.us && !out && (q.foe != null || p.us.hp !== pool) ? p.us.hp : null, tc: p && p.us && p.us.hp >= pool ? C.grn : C.org }) }
    else if (p && p.bite && phase === 'place') { const k = (t * 14 | 0) % 12; if (!q.lie.length) for (const [w, c] of [[4, C.blk], [2, C.red]]) for (let j = 0; j < 3; j++) { const y = L.ourY - 26 + j * 12 + k; if (y < L.ourY + 2) { D.line(x - 4, y - 4, x, y, w, c, 1); D.line(x + 4, y - 4, x, y, w, c, 1) } } D.text('咬' + p.bite, x, L.plateY - 7, C.hl, C.blk, 1, .5) }
  });
  // 砍倒过怪的，脚边有箭头：一个暗的＝再砍一个就升点；亮的＝活到打完就升
  if (phase !== 'play') for (const l in ed) { const q = B.lane[l].us.filter(i => B.c[i].kc && B.c[i].r < 12); if (!q.length) continue; const on = q.some(i => root.Rules.grown(B, i) > B.c[i].r), x = ed[l][0] - 8, y = L.plateY - 4 - (on && Math.sin(t * 5) > .3 ? 1 : 0); if (talk && talk.key === 'grow' && talk.lane === +l) point(x + 2, L.plateY + 9, 1); for (const [c, g] of [[C.blk, 1], [on ? C.g2 : C.g0, 0]]) { for (let k = 0; k < 3; k++) D.rect(x + 2 - k - g, y + k - g, 1 + k * 2 + g * 2, 1 + g * 2, c, 1); D.rect(x + 1 - g, y + 3 - g, 3 + g * 2, 4 + g * 2, c, 1) } }
  // 谁会被旁边炸到：从炸的那个飞一串火星过去
  if (pv && phase === 'place') (ghost && ghost.b || B).lane.forEach((a, s) => { if (!a.foe || a.foe.k !== 2 || pv.lane[s].foe.die) return; for (const l of [s - 1, s + 1]) { if (!pv.lane[l] || !pv.lane[l].splash) continue; const x0 = L.lx[s], y0 = L.foeY - 6, x1 = L.lx[l], y1 = L.ourY - 22; for (let k = 0; k < 9; k++) { const u = (k / 9 + t * .7) % 1, x = Math.round(x0 + (x1 - x0) * u), y = Math.round(y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 12); D.rect(x - 1, y - 1, 4, 4, C.blk, 1); D.rect(x, y, 2, 2, k % 2 ? C.org : C.yel, 1) } D.text('炸2', (x0 + x1) / 2, L.ourY - 37, C.org, C.blk, 1, .5) } });
  // 凑成阵：把三块牌子串起来
  if (pv && phase === 'place') { for (const r of pv.flush) for (let k = 0; k < 2; k++) if (ed[r[k]] && ed[r[k + 1]]) { D.rect(ed[r[k]][1], L.plateY + 2, ed[r[k + 1]][0] - ed[r[k]][1], 3, C.blk, 1); D.rect(ed[r[k]][1], L.plateY + 2, ed[r[k + 1]][0] - ed[r[k]][1], 2, C[S.TINT[r[3]]], 1) } for (const r of pv.runs) { const m = r[3] === 'us' ? ed : fd, y = r[3] === 'us' ? L.plateY - 3 : L.foeY + 5; for (let k = 0; k < 2; k++) if (m[r[k]] && m[r[k + 1]]) { const a = m[r[k]][1], b = m[r[k + 1]][0]; D.rect(a, y, b - a, 3, C.blk, 1); D.rect(a, y, b - a, 2, r[3] === 'us' ? C.yel : C.red, 1); const s = (t * 30 | 0) % Math.max(1, b - a); D.rect(a + s, y, 2, 2, C.wht, 1) } else if (r[3] === 'foe') { D.rect(L.lx[r[k]] + 12, L.foeY - 1, L.lw - 24, 2, C.red, 1) } } }
}
// 全场暗下去，只给一个人留一圈亮
function dim(k) {
  const h = mood.hole; if (!h) { D.dith(0, 0, L.W, L.H, C.blk, k, 1); return } const [x, y, r] = h, y0 = Math.max(0, y - r), y1 = Math.min(L.H, y + r + 1);
  D.dith(0, 0, L.W, y0, C.blk, k, 1); D.dith(0, y1, L.W, L.H - y1, C.blk, k, 1);
  for (let j = y0; j < y1; j++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - (j - y) ** 2))), a = Math.max(0, x - w), b = Math.min(L.W, x + w); if (a > 0) D.dith(0, j, a, 1, C.blk, k, 1); if (b < L.W) D.dith(b, j, L.W - b, 1, C.blk, k, 1) }
}
function laneMarks() { // 手指底下那一路亮一点；选中牌时能放的路都亮
  const g = ghost ? ghost.l : -1; if (g >= 0) { const x = L.lx[g] - (L.lw >> 1) + 1, c = ghost.why ? C.red : C.yel; for (const y of [L.foeY + 14, L.ourY + 6]) { D.rect(x, y - 1, 6, 1, c, 1); D.rect(x + L.lw - 8, y - 1, 6, 1, c, 1) } D.dith(x, L.foeY + 14, L.lw - 2, L.ourY - L.foeY - 8, ghost.why ? C.dred : C.f4, .18, 1) }
  else if (sel != null && phase === 'place') for (let l = 0; l < 5; l++) { const k = Math.sin(t * 6) > 0; D.rect(L.lx[l] - 9, L.ourY + 3, 5, 1, k ? C.yel : C.g1, 1); D.rect(L.lx[l] + 5, L.ourY + 3, 5, 1, k ? C.yel : C.g1, 1) }
}
function draw() {
  if (root.Main.si === 3 && Math.abs(st.blown - st.pal) > .04 || st.blown !== st.pal && (st.blown === 0 || st.blown === 1)) { st.pal = st.blown; root.Scene.palette(root.Main.si, st) } // 蜡烛灭、蜡烛亮，颜色跟着走
  fires.length = 0; UI.begin(0); D.begin(root.Main.bg); root.Scene.back(root.Main.si, t, L, st);
  V.lane.forEach((q, l) => { for (let k = Math.min(2, q.q.length - 1); k >= 0; k--) { const a = Q[q.q[k]]; if (!a.walk) { a.x = L.lx[l] + (k % 2 ? 7 : 0); a.y = L.backY - k * 6 } drawFoe(a, a.f.boss && k > 0 || a.f.boss) } });
  Object.values(Q).filter(a => a.dying && a.vis && !a.run).sort((a, b) => a.y - b.y).forEach(a => drawFoe(a)); for (let l = 0; l < 5; l++) { const q = V.lane[l]; if (q.foe != null) drawFoe(Q[q.foe]) }
  V.lane.forEach(q => q.lie.forEach(drawLying)); V.lane.forEach((q, l) => q.us.slice().sort((a, b) => A[a].y - A[b].y).forEach(i => { if (!(drag && drag.on && drag.i === i)) drawUs(i, l) })); V.lane.forEach(q => q.lie.forEach(sign)); A.forEach((a, i) => { if (a.vis && !a.card && a.walk && !V.lane.some(q => q.us.includes(i) || q.lie.includes(i))) drawUs(i, -1) });
  for (const r of rips) if (!r.z) drawRip(r); root.Scene.front(root.Main.si, t, L, st); F.draw(); root.Scene.light(root.Main.si, t, L, st); for (const f of fires) D.glow(f[0], f[1], 30 + Math.sin(t * 13 + f[0]) * 2, 190); if (mood.dark > .05) dim(mood.dark * .55);
  laneMarks(); plates(); if (phase === 'place' && talk && talk.lane != null && !(drag && drag.on)) { const f = B.lane[talk.lane].foe; if (f) point(L.lx[talk.lane], L.foeY - (f.boss ? 66 : tallOf(f.r) + 8)) } if (phase === 'keep') keepMarks(); hud(); hand(); for (const id in Q) if (Q[id].run && Q[id].vis) drawFoe(Q[id]); if (reveal) UI.card(reveal.c, Math.round(reveal.x), Math.round(reveal.y), { sx: reveal.sx, back: reveal.back, sc: reveal.z }); for (const r of rips) if (r.z) drawRip(r);
  if (drag && drag.on) { const a = A[drag.i], y = drag.y + (drag.touch ? -18 : 8); a.x += (drag.x - a.x) * .5; a.y += (y - a.y) * .5; if (ghost && !ghost.why && ghost.l >= 0) { const n = ghost.b.lane[ghost.l].us.length, p = laneSpot(ghost.l, n - 1, n); S.draw(a.c, p[0], p[1], { t, mono: C.f3, still: 1 }) } drawUs(drag.i, -1, { dangle: 1, noshadow: 1, top: 1 }) }
  F.drawText(); if (big) { const z = big.z || 1, k = big.t < .08 ? 1 : 0, w = D.tw(big.s, z), h = big.bg ? 8 : 4, x = cl(big.x, w / 2 + h, L.W - w / 2 - h), y = big.y - k * 3; if (big.bg) { const X = Math.round(x - w / 2) - 4; D.rect(X, y - 2, w + 8, 17, C.blk, 1); D.rect(X + 1, y - 1, w + 6, 15, big.c, 1); D.rect(X + 2, y, w + 4, 13, C.blk, 1) } D.text(big.s, x, y, big.c, C.blk, z, .5, 0) } if (banner) drawBanner(); if (mood.won) drawWon();
}
function drawRip(r) { const z = r.z || 1, u = r.t / .8, m = r.t * r.t * 70 * z, x = r.x, y = r.y; for (const k of [-1, 1]) UI.half(r.c, x + k * (3 + u * 16) * z, y + m - (1 - u) * 24 * u * z, k, k * u * 1.5, u, r.z) }
function drawBanner() { const u = Math.min(1, banner.t * 5), o = banner.t > 1.2 ? (banner.t - 1.2) / .25 : 0, h = Math.round(46 * u * (1 - Math.min(1, o))), y = Math.round(L.foeY + 8); D.rect(0, y - h / 2, L.W, h, C.blk, 1); D.rect(0, y - h / 2 - 2, L.W, 1, C.g0, 1); D.rect(0, y + h / 2 + 1, L.W, 1, C.g0, 1); if (u >= 1 && !o) { D.text(banner.a, L.W / 2 - 34, y - 17, C.g2, 0, 3, .5); D.text(banner.b, L.W / 2 + 40, y - 10, C.wht, 0, 2, .5) } }
const tallOf = r => S.LEG[S.size(r)] + S.BH[S.size(r)] + (r === 13 ? 22 : r > 10 ? 18 : 16);
function point(x, y, up) { const j = y + (Math.sin(t * 8) > 0 ? 1 : 0), Y = up ? k => j + 4 - k : k => j + k; for (let k = -1; k < 5; k++) D.rect(x - 5 + k, Y(k), 11 - k * 2, 1, C.blk, 1); for (let k = 0; k < 4; k++) D.rect(x - 4 + k, Y(k), 9 - k * 2, 1, C.yel, 1) } // 小黄箭头：朝下指，up 朝上指
function keepMarks() { // 谁留下：每个人头上写着，没露面的怪里几张能砍死他
  V.lane.forEach((q, l) => { if (!q.us.length) return; const x = L.lx[l], od = odds[l] || { n: 0 }, y = L.ourY - Math.max(...q.us.map(i => tallOf(B.c[i].r))) - 16;
    if (talk && talk.lane === l && talk.key !== 'grow' && chosen < 0) point(x, y - 7); // 正说着的就是他
    if (l === chosen) { const h = Math.sin(t * 8) > 0 ? 1 : 0; D.rect(x - 10, y - h, 21, 15, C.blk, 1); D.rect(x - 9, y + 1 - h, 19, 13, C.wht, 1); D.text('撤', x, y + 1 - h, C.ink, 0, 1, .5); return }
    if (!od.n) { D.text('没怪了', x, y + 2, C.gry, C.blk, 1, .5); return } if (od.now) return; // 眼前就有怪：结果写在脚下的牌子上
    const u = od.bad / od.n, c = u > .6 ? C.red : u > .3 ? C.org : C.grn, s = od.bad + '/' + od.n, w = D.tw(s) + 13; D.spr('skull', Math.round(x - w / 2) + 4, y + 4, { ay: 0, ax: 4, top: 1, map: u > .6 ? SK1 : u > .3 ? SK3 : SK2 }); D.text(s, x + 6, y + 2, c, C.blk, 1, .5) });
}
const SK3 = D.swap({ wht: 'org', ink: 'blk' });
function hand() {
  const lie = phase === 'place' && !ghost ? B.c.find(c => c.w === 'lie') : null, need = lie && pv && !pv.lane.some(x => x.save != null) ? lie : null; // 躺着的老K 等谁来拖
  V.hand.forEach((i, k) => { const a = A[i], nx = A[V.hand[k + 1]], vis = nx && nx.vis && !(drag && drag.on && drag.i === V.hand[k + 1]) ? Math.round(nx.x - a.x) : 28; if (!a.vis || (drag && drag.on && drag.i === i)) return; const can = phase === 'place'; const hop = talk && talk.key === 'run0' && a.c.r > 3 && a.c.r < 7 && (a.c.r !== 5 || a.c.s === 3) ? Math.round(Math.max(0, Math.sin(t * 5 - a.c.r * .9)) * 5) : need && root.Rules.kin(B, B.c[i], need) ? Math.round(Math.max(0, Math.sin(t * 6)) * 4) : 0; UI.card(a.c, Math.round(a.x), Math.round(a.y) - hop, { sx: a.sx, sel: sel === i, map: 0, vis, low: !can && phase !== 'intro' }) });
}
// 常驻的信息：老K 在哪、没露面的怪、牌堆、死了几张、说话的框、大按钮
function hud() {
  const ks = Object.keys(V.kst).map(Number), n = ks.length, un = V.lane.flatMap(q => q.q).map(id => Q[id].f).sort((a, b) => a.hp - b.hp || a.k - b.k);
  if (L.tall) {
    D.rect(0, 0, L.W, L.top, C.blk, 1); D.rect(0, L.top, L.W, 1, C.ln, 1); const w = Math.min(40, Math.floor((L.W - 40) / Math.max(4, n))); ks.forEach((i, k) => kingBox(i, 4 + k * w, 0, w)); UI.icons(L.W - 36, 3);
    const y = L.rosterY + 1; let x = 4; const nm = un.length ? '没露面' : '后面没怪了'; D.rect(0, L.top + 1, Math.min(L.W, D.tw(nm) + 9 + un.reduce((a, f) => a + (f.boss || f.r !== 10 ? 10 : 14), 0)), 17, C.blk, 1); D.text(nm, x, y + 1, C.p1, 0); x += D.tw(nm) + 3; for (const f of un) { if (x > L.W - 14) break; x += UI.chip(f, x, y) + 1 }
  } else {
    const w = L.side - 10, thin = w < 96, per = w >= 116 ? 4 : 2, h = 24 * Math.ceil(n / per) + 20; UI.panel(5, 4, w, h); D.text(T.FIGHT[run.f].h + '·' + T.FIGHT[run.f].n, 5 + w / 2, 7, C.g2, 0, 1, .5); ks.forEach((i, k) => kingBox(i, 8 + (k % per) * Math.floor((w - 4) / per), 20 + Math.floor(k / per) * 24));
    const rx = L.W - L.side + 5, rows = Math.max(1, Math.ceil(un.length * 11 / (w - 10))); UI.panel(rx, 4, w, 22 + rows * 15); D.text(un.length ? (thin ? '没露面' : '还没露面') : thin ? '没怪了' : '后面没怪', rx + 6, 7, C.gry, 0); let x = rx + 6, y = 22; for (const f of un) { const cw = f.boss || f.r !== 10 ? 9 : 13; if (x + cw > rx + w - 4) { x = rx + 6; y += 15 } x += UI.chip(f, x, y) + 1 } UI.icons(L.W - 38, 7);
  }
  // 牌堆
  const dy = L.deckY, k = Math.min(6, Math.ceil(V.deck / 3)); for (let j = 0; j < k; j++) UI.sback(L.deckX - (j % 2), dy - j * 2); if (!V.deck) D.text('空', L.deckX, dy - 20, C.red, C.blk, 1, .5); else S.digits(V.deck, L.deckX - S.numW(V.deck) / 2 | 0, dy - 17 - k, C.wht, C.blk); UI.area('dead', L.deckX - 14, dy - 34, 28, 36);
  run.rules.forEach((id, j) => { const x = L.ruleX + j * 16, y = L.ruleY; D.spr('rule' + id, x, y, { top: 1 }); UI.area('help', x - 8, y - 16, 16, 18) });
  // 死人堆
  const q = mood.deadPop ? Math.round(mood.deadPop * 4) : 0; for (let j = 0; j < Math.min(5, V.dead); j++) D.rect(L.deadX - 9 + (j % 2), L.deadY - 4 - j * 2, 18, 3, j % 2 ? C.dgry : C.gry, 1); D.spr('skull', L.deadX - 7, L.deadY - 18 - q, { ay: 0, ax: 4, top: 1, map: SKG }); S.digits(V.dead, L.deadX + 3, L.deadY - 18 - q, C.gry, C.blk); UI.area('dead', L.deadX - 16, L.deadY - 26, 32, 28);
  // 大按钮。场上的怪全砍死、一张都不咬，才是金的“打赢！”；演的时候告诉人能点着快放
  const can = phase === 'place' || phase === 'keep', win = phase === 'place' && pv && pv.win && !pv.bites, busy = phase === 'play' || phase === 'intro'; UI.button('go', L.goX, L.goY, L.goW, L.goH, busy ? (fast ? '快放中' : '点一下快放') : phase === 'keep' ? (chosen >= 0 ? '撤，翻牌' : '翻牌') : sure > 0 ? '真打？' : win ? '打赢！' : '开打', { off: !can, kind: win && sure <= 0 ? 'gold' : undefined, glow: can && (phase === 'keep' || V.hand.length < 3 || B.lane.every(q => !q.foe || q.us.length)), pad: 4 });
  if (V.hand.length > 3) UI.button('sort', L.sortX, L.sortY - (L.tall ? 0 : 3), 20, L.tall ? 15 : 18, '理', { kind: 'dark', pad: 3 }); speech();
}
const SKG = D.swap({ wht: 'gry', ink: 'blk' });
function kingBox(i, x, y) { const s = V.kst[i], c = B.c[i], dead = s === 'dead', lie = s === 'lie', b = lie && Math.sin(t * 8) > 0; UI.kface(c.s, x + 8, y + 21, { map: dead ? UI.GRAY : 0, face: dead ? 'dead' : lie ? 'hurt' : s === 'lane' && phase === 'place' && pv && (pv.dies.includes(i) || pv.downs.includes(i)) ? 'scared' : 'idle' }); const col = dead ? C.dgry : lie ? (b ? C.red : C.wht) : s === 'lane' ? C.yel : s === 'hand' ? C.grn : s === 'rest' ? C.ice : C.gry; D.text(T.STATE[s], x + 17, y + 8, col, C.blk) }
// 手牌上面那两行：照现在这样打，会怎样。bad＝要命的，别的话都给它让路
function summary() {
  if (phase === 'keep') { if (talk && talk.key === 'keep' && L.tall) return null; const no = !V.lane.some(q => q.q.length), clear = !no && chosen < 0 && V.lane.every((q, l) => !q.us.length || !odds[l].n); return { ls: L.tall || L.sumW >= 200 ? ['谁留下？点一路，撤下来歇到打完', [[no ? '后面没怪了，带伤的可以下来' : clear ? '站着的这几路都没怪了，不撤也行' : '骷髅：没露面的里头，几张能砍死他', C.gry]]] : ['谁留下？点谁撤谁', '撤了就歇到打完', ...(no ? ['后面没怪了'] : clear ? ['站着的这几路', '都没怪了'] : ['骷髅：没露面的', '几张能砍死他']).map(s => [[s, C.gry]])] } }
  if (!pv) return null; const wide = L.tall || L.sumW >= 150, q = ghost ? ghost.b : B, N = wide ? 6 : 3, p = Math.round(pv.kingOdds * 100), pc = p > 30 ? C.red : p > 0 ? C.org : C.grn, nm = is => is.slice(0, N).map(i => T.name(q.c[i])).join(' ') + (is.length > N ? '…' : '');
  const bite = wide ? [[['咬 ' + pv.bites + ' 张牌，', C.hl], [p + '%', pc], [' 咬到老K', C.gry]]] : [[['咬 ' + pv.bites + ' 张牌', C.hl]], [[p + '%', pc], [' 咬到老K', C.gry]]], end = [['老K 全没了，要输！', C.red]];
  const dn = pv.downs, lost = pv.dies.filter(i => q.c[i].w === 'lie'), die = pv.dies.filter(i => q.c[i].w !== 'deck' && q.c[i].w !== 'lie'), more = die.length ? '，还死 ' + die.length + ' 张' : '', sv = pv.lane.find(x => x.save != null), can = sv ? [[wide ? '能把' + T.name(q.c[sv.save]) + ' 拖回来！' : '能拖回' + T.name(q.c[sv.save]) + '！', C.yel]] : null;
  const bad = pv.lose > .3 || !pv.win && dn.length > 0 || lost.length > 0, none = !q.lane.some(x => x.us.length), next = pv.win ? 0 : Math.min(perRound() + (pv.flush.some(r => r[3] === 3) ? 1 : 0), Math.max(0, B.deck.length - pv.bites)), idle = B.hand.length || drag ? [] : next ? L.tall || L.sumW >= 164 ? [[['手里没牌了，下回合摸 ' + next + ' 张', C.wht]]] : [[['手里没牌了', C.wht]], [['下回合摸 ' + next + ' 张', C.wht]]] : [[['手里没牌了，接着打', C.wht]]];
  if (none && pv.bites && !lost.length) return { ls: pv.lose > .995 ? [[['还没放牌。这么开打：', C.wht]], end] : [[[B.hand.length ? '还没放牌。这么开打：' : '手里没牌了。这一下：', C.wht]], ...bite], bad };
  const down = dn.length ? [[nm(dn) + (pv.win ? wide ? ' 会倒下，打赢了抬回来' : ' 倒下也抬回来' : ' 会倒下'), pv.win ? C.yel : C.red], [more, C.hl]] : null; // 这一下就打赢：倒下也不要紧
  const a = lost.length ? [[nm(lost) + ' 没人拖，就没了', C.red], [down ? '' : more, C.hl]] : down || (die.length ? [['会死 ', C.gry], [nm(die), C.hl]] : can || [[!pv.bites ? '一个都不会死' : wide && pv.win ? '打完就赢，场上的都不会死' : '场上的都不会死', C.grn]]), two = lost.length && down ? [down] : []; // 一个要没、一个要倒：两句都得说
  const pass = !pv.bites && q.lane.some(x => x.foe && !x.us.length); // 有怪过去，可牌堆、手里、歇着的都空了
  return { ls: idle.concat(pv.lose > .995 ? [a, end] : pv.bites ? [a, ...two, ...bite] : pv.win ? [a, [[wide ? '打完这回合就赢了！' : '打完就赢了！', C.yel]]] : two.length ? [a, ...two] : can && a !== can ? [a, can] : [a, [[pass ? wide ? '放过去的咬不着：牌都在场上' : '放过去的咬不着' : wide ? '没有怪能冲进牌堆' : '牌堆没事', C.gry]]]), bad };
}
function speech() {
  if (phase === 'intro' || phase === 'over' || phase === 'play') return; const held = drag && drag.on, s = summary(), w = L.sumW, ls = s ? s.ls.flatMap(l => flow(typeof l === 'string' ? [[l, C.wht]] : l, w - 6)) : [];
  const y = L.tall ? L.sumY - Math.max(0, ls.length - 2) * 13 : L.sumY - ls.length * 13 - 5, th = info ? 47 : talk && !held ? UI.sayH(talk.text, L.talkW) : 0, tight = L.tall && th && ls.length && y < L.talkY + th; // 竖屏贴着手牌往上长；挤不下两样就只放一样
  if (!(tight && s.bad && !info)) { if (info) infoBox(L.talkX, L.talkY, L.talkW); else if (talk && !held) UI.say(talk.who, talk.text, L.talkX, L.talkY, L.talkW, { talk: talk.t < 1.2 }); if (tight) return }
  if (ls.length) board(ls, L.sumX, y, w);
}
// 一行太长就折下去：先整段挪，一段自己就太长才从中间断
function flow(l, w) {
  const out = [[]]; let X = 0; const put = (s, c) => { out[out.length - 1].push([s, c]); X += D.tw(s) }, nl = () => { out.push([]); X = 0 };
  for (const [s, c] of l) { if (X && X + D.tw(s) > w) nl(); if (D.tw(s) <= w) { put(X ? s : s.trimStart(), c); continue } D.wrap(s, w).forEach((q, i) => { if (i) nl(); put(q, c) }) }
  return out;
}
const lines = (ls, x, y, w) => board(ls.flatMap(l => flow(typeof l === 'string' ? [[l, C.wht]] : l, w - 6)), x, y, w);
function board(ls, x, y, w) {
  UI.panel(x, y - 1, w, ls.length * 13 + 6, { flat: 1 }); ls.forEach((l, k) => { let W = 0; l.forEach(s => W += D.tw(s[0])); if (/[！。，？：]$/.test(l[l.length - 1][0])) W -= 6; let X = Math.round(x + (w - W) / 2); for (const s of l) { D.text(s[0], X, y + 2 + k * 13, s[1], 0); X += D.tw(s[0]) } }) }
function infoBox(x, y, w) {
  if (info.f) { const f = info.f; lines([f.boss ? [['梅花A，剩 ' + f.hp + ' 点。', C.grn], ['砍倒他就赢', C.yel]] : [[f.max + ' 点的怪', C.rn], [f.hp < f.max ? '，剩 ' + f.hp : '', C.org]], f.boss ? '砍不死，旁边两路各挨 2。没人挡，一口吃掉 ' + Math.ceil(f.hp / (run.rules.includes(12) ? 8 : 5)) + ' 张，吃完还不走' : f.k === 1 ? '拿针的：先出手' : f.k === 2 ? '拿炮仗的：这回合砍不死，旁边两路各挨 2' : '放过去会咬死 ' + Math.ceil(f.hp / (run.rules.includes(12) ? 8 : 5)) + ' 张'], x, y, w); return }
  if (info.c.w === 'lie') { const s = want(info.c); lines([[[T.full(info.c) + ' 倒下了', C.red]], '派张' + s + '站这路，打完还站着就拖回手里'], x, y, w); return }
  const c = info.c, R = root.Rules, gr = c.r < 12 ? R.grown(B, B.c.indexOf(c)) : 0; const idx = B.c.indexOf(c), old = B.lane.some(q => q.us.includes(idx) && !q.fresh.includes(idx)); lines([[[T.full(c), C.wht], [c.t ? '·' + R.TRAIT[c.t].name : '', C.yel], [c.kc ? '  这场砍倒 ' + c.kc + ' 个' : '', C.grn]], c.used ? '这场捡回过一条命，再倒就真死了' : c.t ? R.TRAIT[c.t].text : gr > c.r ? '活到打完，就升到 ' + T.r(gr) : c.kc === 1 && c.r < 12 ? '再砍一个、活到打完，就升一点' : old ? '站定了，下回合开头能撤他' : c.up ? '老兵，升过 ' + c.up + ' 点' : '拖到路上，或者再点一条路'], x, y, w);
}
function fit() { L = root.Main.L; if (A && V) { F.clear(); mood.dark = 0; st.pal = -1; if (phase !== 'play' && phase !== 'intro') sync(); place0(); settle(.01); calc() } }
root.Battle = { start, tick, draw, down, move, up, fit, go, get phase() { return phase }, get B() { return B }, get busy() { return phase === 'play' || phase === 'intro' }, get holding() { return !!drag && drag.i != null }, get sel() { return sel }, letgo() { if (drag && !drag.on) drag = null; fast = 0 }, get held() { return !!drag && !!drag.on }, key(k) { if (drag) return; if (k === ' ' || k === 'Enter') { if (phase === 'play' || phase === 'intro') { fast = 1; calm = .4 } else if (calm > 0) calm = .4; else go() } else if (phase === 'place') { const h = V.hand, n = h.length, k2 = h.indexOf(sel); if (n && (k === 'ArrowRight' || k === 'ArrowLeft')) { sel = h[(k2 < 0 ? (k === 'ArrowRight' ? 0 : n - 1) : k2 + (k === 'ArrowRight' ? 1 : n - 1)) % n]; info = { c: B.c[sel], t: 0 }; play('sel'); settle(.12) } else if (sel != null && k >= '1' && k <= '5') { drag = { lane: k - 1 }; info = null; up(-99, -99) } } else if (phase === 'keep' && k >= '1' && k <= '5') { drag = { lane: k - 1 }; up(-99, -99) } }, 
  // 测试用：某张牌现在画在哪、手上那份预览、正在说的话
  where(i) { const a = A[i]; return a ? [Math.round(a.x), Math.round(a.y) - (a.card ? 19 : 14)] : null }, get pv() { return pv }, get talk() { return talk }, get view() { return V } };
})(window);
