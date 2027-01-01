'use strict';
// 程序替身：照普通人的路子玩，用来量快慢。它只看得见玩家看得见的东西：洞边露出来的矿。
const R = require('../rules.js'), { TS, MID, TOP, COLS, ROWS, N } = R;
const CAP = [3, 6, 9, 14], PLAN = ['drill', 'meter', 'carry', 'speed', 'gun', 'drill', 'turn', 'speed', 'carry', 'gun', 'drill', 'hull', 'turn', 'speed', 'carry', 'gun'];
class Bot {
  // o.skill 1＝老手：看着表回家；0＝新手：拖够了或者怪来了才回家。o.slop 手有多笨：发愣、瞄不准、瞄得慢
  constructor(g, o = {}) { this.g = g; this.o = { skill: 1, deep: true, ...o }; this.r = R.rnd(g.seed * 31 + 5); this.goal = null; this.wait = 0; this.log = [] }
  cell() { const m = this.g.me; return [Math.floor(m.x / TS + .5) + MID, Math.max(-1, Math.floor((m.y - TOP) / TS))] }
  // 从人在的地方到每一格要多久：空的只算飞，实的还要算挖
  field() {
    const g = this.g, [c0, r0] = this.cell(), D = new Float32Array(COLS * ROWS).fill(1e9), P = new Int32Array(COLS * ROWS).fill(-1), Q = [], v = TS / g.speed, pow = N.drill[g.lv.drill];
    const s = Math.max(0, r0) * COLS + c0; D[s] = r0 < 0 ? 2 : 0; Q.push(s);
    while (Q.length) { let b = 0; for (let i = 1; i < Q.length; i++) if (D[Q[i]] < D[Q[b]]) b = i; const k = Q.splice(b, 1)[0], c = k % COLS, r = k / COLS | 0; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = c + i, e = r + j; if (a < 0 || e < 0 || a >= COLS || e >= ROWS) continue; const t = g.at(a, e); if (t.wall) continue; const q = e * COLS + a, d = D[k] + v + (t.solid ? Math.ceil(t.hp / pow) * N.hitGap : 0); if (d < D[q]) { D[q] = d; P[q] = k; if (!Q.includes(q)) Q.push(q) } } }
    return { D, P, s };
  }
  seen(t) { const g = this.g; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!g.at(t.c + i, t.r + j).solid) return true; return false }
  to(F, k) { let n = k; while (F.P[n] >= 0 && F.P[n] !== F.s) n = F.P[n]; return [n % COLS, n / COLS | 0] }
  act() {
    const g = this.g, m = g.me, out = { x: 0, y: 0 }; if (g.over) return out; if (g.offer) { g.pick(g.offer[this.r() * g.offer.length | 0]); return out }
    for (const k of ['bomb', 'mole']) if (g.ready(k) && this.r() < .004) { out.use = k; return out }
    if (this.o.slop && g.t < this.idle) { if (!g.gun.seat) return out } else if (this.o.slop && this.r() < .012 * this.o.slop) this.idle = g.t + .3 + this.r() * 1.3 * this.o.slop; // 发愣
    if (g.gun.seat) { // 打离家最近的；飞的先打
      if (this.o.slop) { if (g.t < (this.look || 0)) { out.aim = this.held; return out } this.look = g.t + .18 + this.r() * .35 * this.o.slop }
      let b = null, bd = 1e9; for (const f of g.foes) { const F = R.FOE[f.type], a = Math.atan2(-(f.y - F.cy - R.CY), f.x), d = Math.hypot(f.x, f.y) - R.R + Math.abs(a - g.gun.a) * 30 + (f.type === 'brute' ? 20 : 0); if (d < bd) { bd = d; b = a } } if (b != null && this.o.slop) b += (this.r() - .5) * .26 * this.o.slop; this.held = b; out.aim = b; return out }
    const w = g.weigh(), cap = CAP[g.lv.carry], [c, r] = this.cell(), key = c + ',' + r + ',' + g.dug + ',' + w; if (this.key !== key || g.t - this.ft > .7) { this.key = key; this.ft = g.t; this.F = this.field() } const F = this.F, homeT = F.D[MID] + 1.2;
    const late = g.phase === 'fight' || this.o.skill && g.lv.meter + this.o.skill > 0 && g.go && g.left < homeT + 2.5;
    if (m.y < 10 && g.phase === 'quiet') { // 在家：先换东西
      if (!g.lumps.some(q => q.st === 'bank') && !g.load.length) {
        if (g.hp < g.maxHp * .7 && g.can('fix')) out.buy = 'fix'; else { let i = 0; const own = { ...g.lv }; while (i < PLAN.length) { if (own[PLAN[i]] > 0) { own[PLAN[i]]--; i++; continue } break } const nx = PLAN[i]; if (nx && g.can(nx)) out.buy = nx } if (out.buy) return out }
      if (g.load.length) { out.y = m.y > 8 ? -1 : 0; return out }
      if (g.left < 7) { out.y = m.y > -26 ? -1 : 0; return out }
    }
    if (late || w >= cap) { // 回家
      this.goal = null; if (m.y < TOP + 16 && c === MID || m.y < TOP) { out.y = m.y > (g.phase === 'fight' || g.left < 7 ? -40 : 4) ? -1 : 0; if (Math.abs(m.x) > 5) out.x = -Math.sign(m.x); return out } return this.go(F, MID, out) }
    // 地上有掉下来的就捡
    const near = g.lumps.filter(q => q.st === 'free' && q.y > TOP).map(q => [q, Math.hypot(q.x - m.x, q.y - m.y)]).sort((a, b) => a[1] - b[1])[0];
    if (near) { if (near[1] < 32) { out.grab = true; return out } const k = Math.max(0, Math.floor((near[0].y - TOP) / TS)) * COLS + Math.floor(near[0].x / TS + .5) + MID; if (F.D[k] < 6) return this.go(F, k, out) }
    // 看得见的矿里挑最近的；没有就往下、往旁边探
    let b = null, bd = 1e9; for (const t of g.map.g) if (t.ore && t.solid && this.seen(t)) { const d = F.D[t.r * COLS + t.c] * (t.ore === 'iron' ? 1 : 1.3); if (d < bd) { bd = d; b = t } }
    if (b && bd < 12) { this.goal = null; return this.go(F, b.r * COLS + b.c, out) }
    if (!this.goal || !this.goal.solid) { const lim = [8, 15, 24, ROWS - 2][Math.min(3, g.lv.drill)]; let p = null, pd = 1e9; for (let k = 0; k < 40; k++) { const a = 1 + (this.r() * (COLS - 2) | 0), e = 1 + (this.r() * lim | 0), t = g.at(a, e); if (!t.solid || t.wall) continue; const d = F.D[e * COLS + a] - e * (this.o.deep ? .35 : .1) + (this.seen(t) ? 6 : 0) + this.r() * 4; if (d < pd) { pd = d; p = t } } this.goal = p }
    if (this.goal) return this.go(F, this.goal.r * COLS + this.goal.c, out); return out;
  }
  go(F, k, out) {
    const m = this.g.me; if (k === F.s) { out.y = m.y > TOP + 12 ? -1 : m.y < TOP ? 1 : 0; return out } const [c, r] = this.to(F, k), x = (c - MID) * TS, y = TOP + r * TS + 12, [c0, r0] = this.cell(); if (r0 < 0) { if (Math.abs(m.x) > 4) out.x = -Math.sign(m.x); else out.y = 1; return out }
    if (c !== c0) { if (Math.abs(m.y - y) > 3.2) out.y = Math.sign(y - m.y); else out.x = Math.sign(c - c0) } else { if (Math.abs(m.x - x) > 3.2) out.x = Math.sign(x - m.x); else out.y = Math.sign(r - r0) || Math.sign(y - m.y) } return out;
  }
}
module.exports = { Bot };
// node test/bot.js 几局 最多几秒 难度 手多笨（0 老手 … 1 很笨） 从第几个种子起 只要一行
if (require.main === module) {
  const [n, max, diff, slop, from, brief] = process.argv.slice(2).map(Number), A = [];
  for (let s = from || 1; s < (from || 1) + (n || 6); s++) {
    const g = new R.Game({ seed: s, diff: diff || 0 }), b = new Bot(g, { slop: slop || 0, skill: slop >= 1 ? 0 : 1 }), L = [], H = []; const T = () => g.t.toFixed(0);
    while (!g.over && g.t < (max || 600)) { const i = b.act(); if (i.buy) { if (g.buy(i.buy)) L.push(`${T()}秒 换${i.buy}${g.lv[i.buy]}`) } for (const e of g.step(i)) { if (e.k === 'bank' && g.got.iron + g.got.cobalt === 1) L.push(`${T()}秒 头一块入库`); if (e.k === 'wave') L.push(`【${T()}秒 第${e.n}拨 ${g.power().toFixed(0)}：${e.list.join(' ')} 家${Math.round(g.hp)} 铁${g.got.iron}】`); if (e.k === 'calm') { L.push(`${T()}秒 打完，家${Math.round(g.hp)}`); H.push(Math.round(g.hp)) } if (e.k === 'box' || e.k === 'relic' || e.k === 'save') L.push(`${T()}秒 ${e.k}`); if (e.k === 'find') L.push(`${T()}秒 挖到${e.what}`) } }
    A.push(g.over || '没完'); console.log(`种子${s} ${g.over || '没完'} ${T()}秒 第${g.wave}拨 挖${g.dug}格 铁${g.got.iron}/${g.iron} 钴${g.got.cobalt} 家${Math.round(g.hp)}` + (brief ? ` ｜ ${H.join(' ')}` : '\n  ' + L.join('，')));
  }
}
