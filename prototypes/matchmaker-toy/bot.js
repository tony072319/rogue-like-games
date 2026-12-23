'use strict';
// 程序替身：用和玩家一样的方式操作（按住去哪、什么时候松手、往哪边甩）。
// 标题画面后面自己在玩的就是它；调数字时也用它。它不是真人，只能比较好坏。
(function (root) {
const Core = root.Core || require('./core.js'); const { C } = Core, hyp = Math.hypot;
const copy = S => { const o = Object.assign({}, S); o.R = Core.rng(S.R.get()); o.mobs = S.mobs.map(m => ({ ...m })); o.bag = S.bag.map(b => ({ ...b })); o.guests = S.guests.map(g => ({ ...g })); o.head = { ...S.head }; o.rope = [{ x: 0, y: 0 }, { x: S.head.x, y: S.head.y }]; o.ev = []; o.total = { ...S.total }; return o };

// 收线时往哪边甩：找一只赶得上的同类，能带出连锁的优先
function aim(S) {
  let best = null, bs = -1e9; const n = S.bag.length, B = S.bag;
  for (let i = 0; i < n; i++) { if (B[i].taken) continue; let fold = 0, l = i - 1, h = i + 1; while (l >= 0 && h < n && B[l].k === B[h].k) { fold++; l--; h++ }
    const ri = Core.slot(S, i); for (const m of S.mobs) { if (m.k !== B[i].k || m.leap) continue; const q = hyp(m.x, m.y), a = Math.atan2(m.x, -m.y), dt = (ri - q) / S.reel; if (dt < -.22) continue; if (Math.abs(a - S.th) * (ri + q) / 2 > C.SWING * .9 * Math.max(0, dt) + S.leap) continue;
      const v = fold * 120 + q - Math.abs(a - S.th) * 26; if (v > bs) { bs = v; best = { m, a, i } } } }
  return best;
}
// 想几种挂法，在脑子里各走一遍，挑最好的
function plan(S, tries, sizes, R) {
  let best = null; const F = S.mobs, G = S.guests;
  for (let k = 0; k < tries; k++) {
    const D = Math.max(1, sizes[Math.floor(R() * sizes.length)] - G.length), q = []; let x = 0, y = -14; const last = () => q.length ? F[q[q.length - 1]].k : G.length ? G[G.length - 1].k : '';
    const go = f => { let b = -1, bd = 1e9; F.forEach((m, i) => { if (q.includes(i) || !f(m)) return; const d = hyp(m.x - x, m.y - y) * (.5 + R() * 1.5); if (d < bd) { bd = d; b = i } }); if (b < 0) return false; q.push(b); x = F[b].x; y = F[b].y; return true };
    if (D % 2 && D > 1 && R() < .55) { const h = (D - 1) / 2; for (let j = 0; j <= h; j++) if (!go(m => m.k !== last())) break; for (let j = h - 1; j >= 0 && q.length > j; j--) { const t = F[q[j]].k; if (!go(m => m.k === t)) break } }
    else while (q.length < D) { const l = last(); if (!go(m => m.k !== l)) break }
    if (!q.length) continue;
    const T = copy(S); T.phase = 'fly'; T.guests = []; T.bag = G.map((g, i) => ({ id: 9000 + i, k: g.k, guest: 1, x: 0, y: 0, r: 0, t: 0, touch: 0, taken: 0 })); T.mul = 1; T.tripMoney = 0; T.pairs = 0; T.reelPairs = 0; T.backs = 0; T.kick = 0; T.wear = 0;
    const pick = q.map(i => F[i].id); for (const id of pick) { const m = T.mobs.find(o => o.id === id); if (!m) continue; T.mobs.splice(T.mobs.indexOf(m), 1); T.bag.push({ id, k: m.k, guest: 0, x: m.x, y: m.y, r: 0, t: 0, touch: 0, taken: 0 }) }
    T.head.x = x; T.head.y = y; let money = 0, left = 0, over = 0, n = 0; const s0 = T.stars; Core.step(T, 1 / 30, { reel: true });
    while (!over && n++ < 260) { const a = aim(T); Core.step(T, 1 / 30, { aim: a ? a.a : null }); for (const e of T.ev) if (e.type === 'trip') { over = 1; money = e.money; left = e.left } T.ev.length = 0 }
    const v = money - 14 * left - 45 * (s0 - T.stars); if (!best || v > best.v) best = { v, ids: pick };
  }
  return best ? best.ids : [];
}
// skill 0..1：手抖、反应慢多少。mode：look 看路认真甩 / wild 看路乱晃 / still 不动
function player(o) {
  const R = Core.rng(o.seed || 7), skill = o.skill == null ? .6 : o.skill, st = { want: [], wait: .25, lag: 0, aim: null, err: 0 };
  return (S, dt) => {
    if (S.phase === 'idle') { st.wait -= dt; if (st.wait > 0) return {}; st.want = plan(S, o.tries || 40, o.sizes || [2, 3, 4, 5], R); st.pause = 0; const m = S.mobs.find(q => q.id === st.want[0]); return m ? { fly: [m.x, m.y] } : { fly: [0, -100] } }
    if (S.phase === 'fly') { while (st.want.length && !S.mobs.some(m => m.id === st.want[0])) { st.want.shift(); st.pause = (.06 + R() * .16) * (1.6 - skill) } if (!st.want.length) { st.wait = .35 + R() * .3; st.lag = .1; st.aim = null; return st.pause > 0 ? (st.pause -= dt, { fly: [S.head.x, S.head.y] }) : { reel: true } } if (st.pause > 0) { st.pause -= dt; return { fly: [S.head.x, S.head.y] } } const m = S.mobs.find(q => q.id === st.want[0]); return { fly: [m.x, m.y] } }
    if (S.phase === 'reel') {
      if (o.mode === 'still') return {}; if (o.mode === 'wild') { st.lag -= dt; if (st.lag <= 0) { st.lag = .25 + R() * .5; st.d = R() < .5 ? -1 : 1 } return { push: st.d } }
      st.lag -= dt; if (st.lag <= 0) { st.lag = (.1 + R() * .12) * (1.7 - skill); st.aim = aim(S); st.err = (R() + R() - 1) * (1 - skill) * 46 } return { aim: st.aim ? st.aim.a + st.err / Math.max(60, S.r) : null };
    }
    return {};
  };
}
const api = { player, plan, aim };
if (typeof module !== 'undefined') module.exports = api; else root.Bot = api;
})(typeof window !== 'undefined' ? window : globalThis);
