'use strict';
// 程序替身：按几种路数自己玩，用来调难度、找毛病，也给标题画面当演示
(function (root) {
const W = root.Tower || require('./tower.js'), G = root.Game || require('./game.js');
// how：smart 先掏中间再从一边匀着抽；bright 见亮就抽；wild 乱抽；timid 够了就跑
function player(o = {}) {
  const R = W.rng(o.seed || 1), how = o.how || 'smart', slow = o.pace || 1; let wait = .6, tgt = null, d = 0, sp = 60, side = 0, aim = 0, plan = 0;
  const pick = S => { const on = S.tw.b.flat().filter(b => b.on && b.kind !== 'iron'), cnt = r => S.tw.b[r].filter(b => b.on).length; if (!on.length) return null;
    if (how === 'plan') { // 每块都先在心里抽一遍：还站得住的里挑最值钱的；背篓差不多了，就挑能弯得最远的那块收尾
      const see = b => { const q = W.copy(S.tw), c = q.b[b.r][b.j]; let lo = 0; for (let i = 0; i < 90 && q.broken < 0; i++) { c.s = Math.min(1, i / 18); if (i === 18) { c.on = false; if (b.kind === 'boom') for (const o of q.b[b.r]) if (Math.abs(o.j - b.j) === 1) o.on = false } W.step(q, 1 / 60); lo = Math.max(lo, Math.abs(W.lean(q))) } const e = W.lean(q); return { b, fell: q.broken >= 0, end: Math.abs(e) * (e < 0 && G.has(S.run, 'left') ? 1.5 : 1), lo, v: G.price(S, b.q, b) + (b.kind === 'hollow' ? 14 : 0) } };
      const L = on.map(see), ok = L.filter(x => !x.fell || R() < (o.slip || 0)); const full = S.slots.length >= S.cap + (o.more || 0) || S.time < 7 || !ok.length;
      if (!full) return ok.sort((a, b) => (b.v - b.end * (o.care == null ? .8 : o.care)) - (a.v - a.end * (o.care == null ? .8 : o.care)))[0].b;
      return L.sort((a, b) => (b.fell ? (S.base + b.v * .6) * (1 + b.end) : (S.base + b.v * .4) * (1 + b.end) * .95) - (a.fell ? (S.base + a.v * .6) * (1 + a.end) : (S.base + a.v * .4) * (1 + a.end) * .95))[0].b }
    if (how === 'wild') return on[Math.floor(R() * on.length)];
    if (how === 'bright') return on.slice().sort((a, b) => b.q - a.q)[Math.floor(R() * 3)];
    const mid = on.filter(b => cnt(b.r) >= 4 && Math.abs(b.p) < W.BW * 1.2).sort((a, b) => (b.kind !== 'brick' ? 1 : 0) + b.q - (a.kind !== 'brick' ? 1 : 0) - a.q); if (plan < 4 && mid.length && S.time > 10) { plan++; return mid[0] }
    if (!side) side = Math.abs(S.lean) > 1.5 ? Math.sign(S.lean) : R() < .5 ? -1 : 1; const e = on.filter(b => b.p * side > 0 && cnt(b.r) >= S.tw.rows[b.r] - 2).sort((a, b) => cnt(b.r) - cnt(a.r) || a.r - b.r || Math.abs(b.p) - Math.abs(a.p)); return e[0] || mid[0] || on[0] };
  return (S, dt) => {
    if (S.phase === 'done') return; if (S.phase === 'fall') { if (!aim) { const f = S.fall, x = o.dare != null ? o.dare : how === 'timid' ? -.6 : how === 'plan' ? .1 : .3, need = S.base ? S.goal / S.base - 1 : 99, k = 1 + G.redK(S), want = need > f.Lr ? f.Lr + (need - f.Lr) / k + .2 : 0; aim = Math.max(f.L0 + .5, f.Lr + (f.Lx - f.Lr) * (G.has(S.run, 'near') && how === 'plan' ? .56 : x + (R() + R() - 1) * (o.err == null ? .2 : o.err)), want && want < f.Lr + (f.Lx - f.Lr) * .85 ? want : 0) } if (S.fall.age > .3 && Math.abs(S.lean) >= aim) G.run(S); return }
    if (S.gong) { if (S.score >= S.goal || S.lean && Math.abs(S.lean) > 12) G.run(S); return }
    if (S.score >= S.goal && (how === 'timid' || S.score >= S.goal * 2 && R() < .02)) { if (!S.hold && G.run(S)) return }
    wait -= dt; if (S.hold) { d += sp * dt; G.drag(S, d); if (!S.hold) wait = (.45 + R() * .7) * slow * (G.has(S.run, 'combo') ? .6 : 1); return } if (wait > 0) return; tgt = pick(S); if (!tgt) return; d = 0; sp = how === 'wild' ? 50 + R() * 200 : G.has(S.run, 'yank') && R() < .75 ? 260 : 45 + R() * 40; if (!G.grab(S, tgt.r, tgt.j)) wait = .2;
  };
}
// 整局跑一遍。charm：怎么挑好东西
function play(o = {}) { const run = G.newRun(o.seed || 1), log = []; while (run.lives > 0 && run.stage < G.STAGES.length) { if (o.stage != null) run.stage = o.stage; const S = G.newTower(run), b = player({ ...o, seed: (o.seed || 1) * 31 + run.towers }); let t = 0; while (S.phase !== 'done' && t < 120) { b(S, 1 / 60); G.step(S, 1 / 60); S.ev.length = 0; t += 1 / 60 } log.push({ stage: run.stage, t, ...S.res, pops: S.pops }); if (S.res.pass) { for (let i = 0; i < (S.res.gold ? 2 : 1) && !o.bare; i++) { const c = G.offer(run)[0]; if (c) run.charms.push(c.id) } run.stage++ } if (o.stage != null) break } return { run, log } }
const api = { player, play }; root.Bot = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
