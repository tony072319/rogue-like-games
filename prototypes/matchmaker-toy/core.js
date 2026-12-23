'use strict';
// 《乱点鸳鸯谱》手感小玩具：规则。这里不碰画面和声音，方便用程序替身反复试。
// 单位是像素和秒。原点＝你手里那头线，往上是负的 y。
(function (root) {
const KINDS = ['cat', 'carp', 'gourd', 'mouse', 'rabbit'];
const C = {
  FLY: 315, FLYACC: 3200, DRAG: .045, HOOK: 15,        // 线头飞多快、多跟手、每挂一只慢多少、碰多近算挂上
  TAIL: 17, GAP: 24,                                   // 挂着的跟在线头后面多远、彼此隔多远
  TAUT: .16,                                           // 线绷直要多久
  SWING: 250, ACC: 1250, BRAKE: 2100, AIM: 8, MAXA: 1.36, // 甩多快、起步多快、反向多快、跟手多紧、最多甩到哪
  WHIP: 21, TIP: 9.5, LOOSE: .5,                        // 鞭子：靠里的跟得多紧、最外面的跟得多紧、多松（小于 1 会甩过头）
  LEAP: 26, LEAP1: 29, LEAPT: .085,                    // 同类隔多近会自己扑上来（头一晚宽一点）、扑多久
  BUMP: 14, NEAR: 44, RUSH: 2.4,                       // 撞到别人、差一点、路上再没人可撞时收快多少
  BACK: 26, BACKS: 6, CLOSE: .2,                       // 成一对线弹回多远、最多弹几次、合拢要多久
  HOMER: 36, ROOM: 4600, WEAR: 11, WARN: 1.3, BASE: 10, TRIPS: 6, STARS: 5,
};
const hyp = Math.hypot, cl = (v, a, b) => v < a ? a : v > b ? b : v;

const reelSpeed = top => 38 + top * .095; // 场地越高收得越快，一趟大约三四秒
function rng(seed) { let s = (seed >>> 0) || 1; const f = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 }; f.get = () => s; f.set = v => { s = v }; return f }

// field：half＝场地半宽，top＝场地最远到哪
function night(o) {
  const S = { t: 0, half: o.half || 135, top: o.top || 350, first: !!o.first, safe: !!(o.safe || o.first), leap: o.first ? C.LEAP1 : C.LEAP, rush: 0, seed: o.seed || 1, R: rng(o.seed || 1), id: 1,
    phase: 'idle', pt: 0, mobs: [], bag: [], guests: [], head: { x: 0, y: -14, vx: 0, vy: 0 }, rope: [], r: 0, th: 0, w: 0, kick: 0, backs: 0,
    mul: 1, tripMoney: 0, pairs: 0, reelPairs: 0, flyPairs: 0, hung: 0, wear: 0, money: 0, stars: C.STARS, trip: 0, ev: [],
    total: { pairs: 0, best: 0, clear: 0, bad: 0, snap: 0, most: 0 } };
  S.reel = reelSpeed(S.top);
  stock(S, true); return S;
}
const say = (S, type, o) => { S.ev.push(Object.assign({ type }, o)) };

// 山上该有多少只
const crowd = S => Math.round(cl(S.half * 2 * S.top / C.ROOM, 13, 22));
// 头一晚前三趟是摆好的局：[种类, 左右, 远近, 该第几个挂]。学三件事：撞上、挂远的回来撞近的、中间成了两边也成
const LAY = [
  [['cat', -.1, .62, 1], ['cat', .14, .34, 0], ['carp', -.74, .52], ['carp', -.6, .27], ['mouse', .74, .6], ['mouse', .68, .3], ['gourd', -.42, .88], ['gourd', .46, .86]],
  [['carp', -.28, .82, 1], ['gourd', .2, .93, 2], ['gourd', .3, .62, 0], ['carp', -.42, .32, 0], ['mouse', .84, .46], ['mouse', -.86, .58], ['cat', .82, .22], ['cat', -.8, .9]],
  [['cat', -.42, .7, 1], ['carp', -.02, .9, 2], ['cat', .4, .76, 3], ['carp', .16, .46, 0], ['gourd', -.84, .46], ['gourd', .86, .56], ['mouse', .8, .26], ['mouse', -.78, .22]],
];
function free(S, x, y, gap) { if (hyp(x, y) < 78 || Math.abs(x) > S.half - 15 || y < -S.top || y > -58) return false; for (const m of S.mobs) if (hyp(m.x - x, m.y - y) < gap) return false; return true }
function put(S, k, x, y, wait) { const m = { id: S.id++, k, x, y, vx: (S.R() < .5 ? -1 : 1) * (8 + S.R() * 7), st: 0, kx: 0, ky: 0, leap: 0, born: -(wait || 0), near: 1e9, seed: S.R() * 6.28 }; S.mobs.push(m); say(S, 'spawn', { id: m.id }); return m }
function stock(S, start) {
  const lay = S.first && LAY[S.trip]; for (const m of S.mobs) { m.still = m.tie = 0 }
  if (lay) {
    for (const m of S.mobs) say(S, 'gone', { x: m.x, y: m.y }); S.mobs = []; let i = 0;
    const add = (k, u, v, g) => { const m = put(S, k, u * (g == null ? S.half : Math.min(120, S.half)), -v * S.top, start ? 0 : i++ * .05); m.still = g != null; m.tie = m.x; m.guide = g || 0 }; for (const q of lay) add(...q);
    S.guests.forEach((g, n) => add(g.k, n % 2 ? -.46 : .36, .27 + n * .05, 0)); return; // 门口赖着谁，近处就多放一只能配它的
  }
  const n = crowd(S); let i = 0, guard = 0;
  while (S.mobs.length < n && guard++ < 4000) {
    const x = (S.R() * 2 - 1) * (S.half - 16), y = -(60 + S.R() * (S.top - 60)); if (!free(S, x, y, 38 - guard / 200)) continue;
    const cnt = KINDS.map(k => S.mobs.filter(m => m.k === k).length + (S.guests.some(g => g.k === k) ? -1 : 0));
    const lo = Math.min(...cnt), pool = KINDS.filter((k, j) => cnt[j] <= lo + 1);
    put(S, pool[Math.floor(S.R() * pool.length)], x, y, start ? 0 : i++ * .045);
  }
}

// 松手往回收，每种最远能撞到多远。够得着的才招手：线头飞得越远，亮起来的越多
function reach(S) { const n = S.bag.length, r = S.phase === 'fly' ? hyp(S.head.x, S.head.y) : S.r, R = {}; S.bag.forEach((b, i) => { if (!b.taken) R[b.k] = Math.max(R[b.k] || 0, r - (n - 1 - i) * Math.min(C.GAP, r / (n + 1)) + S.leap) }); return R }
function walk(S, dt) {
  const M = S.mobs, out = S.phase === 'fly' || S.phase === 'taut' || S.phase === 'reel', far = out ? reach(S) : {};
  for (const m of M) {
    m.born += dt; if (m.leap) continue;
    m.want = hyp(m.x, m.y) < (far[m.k] || -99) + (m.want ? 8 : 0) ? 1 : 0;
    if (m.st > 0) { m.st -= dt; m.x += m.kx * dt; m.y += m.ky * dt; const f = Math.exp(-5 * dt); m.kx *= f; m.ky *= f }
    else if (!m.want && !m.still && Math.sin(S.t * .7 + m.seed) > -.35) { m.x += m.vx * dt; if (m.tie && Math.abs(m.x - m.tie) > 13) m.vx = Math.sign(m.tie - m.x) * Math.abs(m.vx) }
    if (m.x < -S.half + 15) { m.x = -S.half + 15; m.vx = Math.abs(m.vx) } if (m.x > S.half - 15) { m.x = S.half - 15; m.vx = -Math.abs(m.vx) }
    m.y = cl(m.y, -S.top, -56); const d = hyp(m.x, m.y); if (d < 70) { m.x *= 70 / d; m.y *= 70 / d }
  }
  for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) { const a = M[i], b = M[j]; if (a.leap || b.leap) continue; const dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy); if (d < 27 && d > .01) { const p = (27 - d) * Math.min(1, dt * 5) / d / 2; a.x -= dx * p; a.y -= dy * p; b.x += dx * p; b.y += dy * p } }
}

// 线：一串点，两头固定，中间自己慢慢拉顺
function ropeStep(S, dt) {
  const P = S.rope, h = S.head; P[0].x = 0; P[0].y = 0; const L = P[P.length - 1]; if (hyp(L.x - h.x, L.y - h.y) > 6) P.push({ x: h.x, y: h.y }); else { L.x = h.x; L.y = h.y }
  const k = Math.min(.45, 330 * dt / 36); let px = P[0].x, py = P[0].y;
  for (let i = 1; i < P.length - 1; i++) { const q = P[i], n = P[i + 1], x = q.x, y = q.y; q.x += ((px + n.x) / 2 - x) * k; q.y += ((py + n.y) / 2 - y) * k; px = x; py = y }
  for (let i = P.length - 2; i > 0; i--) if (hyp(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y) < 2.4) P.splice(i, 1);
}
// 从线头往回数 d 那么长，落在哪
function along(S, d) { const P = S.rope; let i = P.length - 1; for (; i > 0; i--) { const a = P[i], b = P[i - 1], l = hyp(a.x - b.x, a.y - b.y); if (d <= l) { const u = l ? d / l : 0; return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u } } d -= l } return { x: 0, y: 0 } }

function launch(S) {
  S.phase = 'fly'; S.pt = 0; Object.assign(S.head, { x: 0, y: -14, vx: 0, vy: 0 }); S.rope = [{ x: 0, y: 0 }, { x: 0, y: -14 }];
  S.bag = S.guests.map(g => ({ id: S.id++, k: g.k, guest: 1, x: 0, y: 0, r: 0, t: 0, touch: 0, taken: 0 })); S.guests = [];
  S.mul = 1; S.tripMoney = 0; S.pairs = 0; S.reelPairs = 0; S.flyPairs = 0; S.wear = 0; S.kick = 0; S.backs = 0; S.w = 0; S.hung = S.bag.length; S.warn = 0;
  for (const m of S.mobs) { m.near = 1e9; m.missed = 0 }
  say(S, 'launch', { guests: S.bag.length });
}
function fly(S, dt, cmd) {
  const h = S.head, n = S.bag.length, sp = C.FLY * (1 - C.DRAG * Math.min(5, n)); let vx = 0, vy = 0;
  if (cmd.fly) { const dx = cmd.fly[0] - h.x, dy = cmd.fly[1] - h.y, d = hyp(dx, dy); if (d > 1) { const v = Math.min(sp, d * 15); vx = dx / d * v; vy = dy / d * v } }
  else if (cmd.dir) { const d = hyp(cmd.dir[0], cmd.dir[1]); if (d > .1) { vx = cmd.dir[0] / Math.max(1, d) * sp; vy = cmd.dir[1] / Math.max(1, d) * sp } }
  const ax = vx - h.vx, ay = vy - h.vy, a = hyp(ax, ay), lim = C.FLYACC * dt, f = a > lim ? lim / a : 1; h.vx += ax * f; h.vy += ay * f;
  h.x = cl(h.x + h.vx * dt, -S.half - 6, S.half + 6); h.y = cl(h.y + h.vy * dt, -S.top - 8, -12);
  ropeStep(S, dt);
  for (let i = 0; i < n; i++) { const b = S.bag[i], q = along(S, C.TAIL + (n - 1 - i) * C.GAP); const e = 1 - Math.exp(-dt * 26); b.x += (q.x - b.x) * e; b.y += (q.y - b.y) * e; b.t += dt }
  for (const m of S.mobs) if (m.born > .1 && hyp(m.x - h.x, m.y - h.y) < C.HOOK) { hook(S, m); break }
  if (S.bag.length) { const v = S.bag.length * (.5 + hyp(h.x, h.y) / 300) / C.WEAR; S.wear += v * dt; if ((1 - S.wear) / v < C.WARN && !S.warn) { S.warn = 1; say(S, 'fray') } if (S.wear >= 1) { if (S.first && !S.trip) return taut(S); return snap(S) } }
  if (cmd.reel) { if (S.bag.length) taut(S); else zip(S) }
}
function hook(S, m) {
  S.mobs.splice(S.mobs.indexOf(m), 1); const last = S.bag[S.bag.length - 1];
  if (last && last.k === m.k) { S.bag.pop(); S.flyPairs++; S.pairs++; S.tripMoney += C.BASE; say(S, 'pair', { how: 'fly', k: m.k, x: m.x, y: m.y, x2: last.x, y2: last.y, mul: 1, val: C.BASE, guest: last.guest }); return }
  S.bag.push({ id: m.id, k: m.k, guest: 0, x: m.x, y: m.y, r: 0, t: 0, touch: 0, taken: 0 }); S.hung = Math.max(S.hung, S.bag.length); say(S, 'hook', { k: m.k, x: m.x, y: m.y, n: S.bag.length });
}
const star = S => { if (S.safe && S.stars <= 1) return 0; S.stars--; return 1 }; // 头三晚最多扣到剩一颗，不开除
function snap(S) {
  for (const b of S.bag) { const m = put(S, b.k, b.x, b.y, 0); m.born = 1; m.st = 1.1; const a = S.R() * 6.28; m.kx = Math.cos(a) * 130; m.ky = Math.sin(a) * 90 }
  const n = S.bag.length, lost = star(S); S.bag = []; S.total.snap++; S.phase = 'snapped'; S.pt = 0; say(S, 'snap', { x: S.head.x, y: S.head.y, n, lost });
}
// 照现在的角度和剩下的路，b 还赶得上 m 吗
const able = (S, b, m) => { const q = hyp(m.x, m.y), d = b.r - q; return d > -S.leap && Math.abs(Math.atan2(m.x, -m.y) - S.th) * q < C.SWING * Math.max(0, d) / S.reel + S.leap };
const slot = (S, i) => S.r - (S.bag.length - 1 - i) * Math.min(C.GAP, S.r / (S.bag.length + 1));
const polar = (r, th) => ({ x: Math.sin(th) * r, y: -Math.cos(th) * r });
function taut(S) {
  const h = S.head; S.phase = 'taut'; S.pt = 0; S.r = hyp(h.x, h.y); S.r0 = S.r; S.th = cl(Math.atan2(h.x, -h.y), -C.MAXA, C.MAXA); S.w = 0; S.rush = 0; S.bag.forEach((b, i) => { b.x0 = b.x; b.y0 = b.y; b.r = slot(S, i); b.touch = 0; b.a = S.th; b.av = 0 }); S.ta = S.th; S.tv = 0; say(S, 'taut', { n: S.bag.length, x: h.x, y: h.y });
}
function zip(S) { S.phase = 'zip'; S.pt = 0; const h = S.head; S.r = hyp(h.x, h.y); S.th = S.ta = Math.atan2(h.x, -h.y); say(S, 'zip') }

function swing(S, dt, cmd, hold) {
  let want = 0, drive = false;
  if (cmd.push) { want = cmd.push * C.SWING; drive = true } else if (cmd.aim != null) { want = cl((cl(cmd.aim, -C.MAXA, C.MAXA) - S.th) * S.r * C.AIM, -C.SWING, C.SWING); drive = true }
  const acc = !drive ? 520 : (want * S.w < 0 || Math.abs(want) < Math.abs(S.w)) ? C.BRAKE : C.ACC; S.w += cl(want - S.w, -acc * dt, acc * dt); if (hold) return;
  S.th += S.w * dt / Math.max(46, S.r); if (Math.abs(S.th) > C.MAXA) { S.th = cl(S.th, -C.MAXA, C.MAXA); S.w *= -.25 }
}
// 越靠外越拖后：手一换边，它们先顺着原来的劲多走一段，再被拽回来
function whip(S, b, u, dt) { const w = C.WHIP + (C.TIP - C.WHIP) * u; b.av += (w * w * (S.th - b.a) - 2 * C.LOOSE * w * b.av) * dt; b.a = cl(b.a + b.av * dt, S.th - .6, S.th + .6) }
function reel(S, dt, cmd) {
  const taut = S.phase === 'taut'; if (taut) swing(S, dt * 1.6, cmd, true); else { swing(S, dt, cmd); const u = cl(S.pt / 2.6, 0, 1); const live = S.bag.some((b, i) => b.taken || S.bag[i + 1] && S.bag[i + 1].k === b.k || S.mobs.some(m => m.k === b.k && able(S, b, m))); S.rush = cl(S.rush + (live ? -6 : 3.4) * dt, 0, 1); S.r -= S.reel * (.84 + .34 * u) * (1 + C.RUSH * S.rush) * dt; S.r = Math.min(S.r + S.kick * dt, S.r0 + 30); S.kick *= Math.exp(-dt / .1) }
  const n = S.bag.length; S.bag.forEach((b, i) => { b.t += dt; b.r += (slot(S, i) - b.r) * (1 - Math.exp(-dt * 20)); whip(S, b, n > 1 ? i / (n - 1) : .6, dt); const q = polar(b.r, b.a); if (taut) { const u = 1 - (1 - cl(S.pt / C.TAUT, 0, 1)) ** 2; b.x = b.x0 + (q.x - b.x0) * u; b.y = b.y0 + (q.y - b.y0) * u } else { b.x = q.x; b.y = q.y } });
  const e = S.bag[n - 1]; S.ta = e ? e.a : S.th; const hd = polar(S.r, S.ta); S.head.x = hd.x; S.head.y = hd.y;
  // 扑上来的，到了就成
  for (const m of S.mobs) if (m.leap) { const b = S.bag.find(q => q.id === m.leap); if (!b) { m.leap = 0; continue } m.lt -= dt; const u = 1 - cl(m.lt / C.LEAPT, 0, 1); m.x = m.lx + (b.x - m.lx) * u; m.y = m.ly + (b.y - m.ly) * u; if (m.lt <= 0) { S.mobs.splice(S.mobs.indexOf(m), 1); S.bag.splice(S.bag.indexOf(b), 1); score(S, { how: 'hit', k: m.k, x: b.x, y: b.y, guest: b.guest }); return } }
  // 合拢以后挨着的同类，也成
  for (let i = 0; i + 1 < S.bag.length; i++) { const a = S.bag[i], b = S.bag[i + 1]; if (a.k !== b.k || a.taken || b.taken) { a.touch = 0; continue } a.touch += dt; if (a.touch >= C.CLOSE) { S.bag.splice(i, 2); score(S, { how: 'chain', k: a.k, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, guest: a.guest || b.guest }); return } }
  for (let i = S.bag.length - 1; i >= 0; i--) { const b = S.bag[i];
    for (const m of S.mobs) { if (m.leap || m.born < .1) continue; const d = hyp(m.x - b.x, m.y - b.y);
      if (m.k === b.k) { if (b.taken) continue; m.near = Math.min(m.near, d); if (d < S.leap) { m.leap = b.id; m.lt = C.LEAPT * Math.max(.35, d / S.leap); m.lx = m.x; m.ly = m.y; b.taken = 1; say(S, 'leap', { id: m.id, x: m.x, y: m.y }) } }
      else if (d < C.BUMP && m.st < .45) { const end = i === S.bag.length - 1, s = Math.sign(S.w) || 1, tx = Math.cos(S.th) * s, ty = Math.sin(S.th) * s, k = 1 / (d || 1), p = 90 + Math.abs(S.w) * .7; m.kx = ((m.x - b.x) * k * .6 + tx * .8) * p; m.ky = ((m.y - b.y) * k * .6 + ty * .8) * p; m.st = .95; if (!taut) S.w *= end ? .55 : .85; say(S, 'bump', { id: m.id, k: m.k, x: m.x, y: m.y, end, by: b.id }) } } }
  // 差一点：擦过去了，而且已经过了它那一圈
  if (!taut) for (const m of S.mobs) if (!m.missed && !m.leap && m.near < C.NEAR) { const q = hyp(m.x, m.y); if (S.bag.some(b => b.k === m.k && b.r > q - 30)) continue; m.missed = 1;
    // 只有它回家路上再没有别的同类了，才算“差一点”
    const mine = S.bag.filter(b => b.k === m.k); if (mine.length && !S.mobs.some(o => o !== m && o.k === m.k && mine.some(b => hyp(o.x, o.y) < b.r - 4))) say(S, 'near', { id: m.id, k: m.k, x: m.x, y: m.y, d: m.near }) }
  if (taut) { if (S.pt >= C.TAUT) { S.phase = 'reel'; S.pt = 0; say(S, 'reel', { n }) } return }
  if (S.r < C.HOMER && !S.mobs.some(m => m.leap)) arrive(S);
}
function score(S, e) {
  S.pairs++; S.reelPairs++; S.mul++; const val = C.BASE * S.mul; S.tripMoney += val; if (S.backs < C.BACKS) { S.kick = C.BACK / .1; S.backs++ }
  e.mul = S.mul; e.val = val; e.left = S.bag.length; say(S, 'pair', e);
  if (!S.bag.length) { S.phase = 'zip'; S.th = S.ta; S.pt = 0; S.kick = 0; clear(S) }
}
function clear(S) { const bonus = S.tripMoney; S.tripMoney += bonus; S.total.clear++; S.cleared = 1; say(S, 'clear', { bonus, sum: S.tripMoney, pairs: S.pairs }) }
function arrive(S) {
  const left = S.bag, stay = []; S.bag = [];
  for (const b of left) { if (b.guest) { const lost = star(S); S.total.bad++; say(S, 'bad', { k: b.k, lost }) } else stay.push({ k: b.k, id: b.id }) }
  for (let i = 0; i + 1 < stay.length; i++) if (stay[i].k === stay[i + 1].k) { S.pairs++; S.tripMoney += C.BASE; say(S, 'pair', { how: 'door', k: stay[i].k, x: 34 + i * 18, y: 16, mul: 1, val: C.BASE }); stay.splice(i, 2); i = -1 }
  S.guests = stay; for (const g of stay) say(S, 'stay', { k: g.k }); done(S, left.length);
}
function done(S, left) {
  const used = S.pairs || S.hung; if (!used) { S.phase = 'idle'; S.pt = 0; say(S, 'empty'); return }
  S.money += S.tripMoney; S.total.pairs += S.pairs; S.total.best = Math.max(S.total.best, S.tripMoney); S.total.most = Math.max(S.total.most, S.reelPairs); S.trip++;
  say(S, 'trip', { n: S.trip, money: S.tripMoney, pairs: S.pairs, hits: S.reelPairs, left, cleared: S.cleared ? 1 : 0 }); S.cleared = 0; S.pt = 0;
  if (S.stars <= 0 || S.trip >= C.TRIPS) { S.phase = 'over'; say(S, 'over', { fired: S.stars <= 0 }) } else { S.phase = 'idle'; stock(S) }
}
// cmd：fly＝线头飞去哪，dir＝键盘方向，reel＝收线，aim＝线想指向哪个角度，push＝键盘左右
function step(S, dt, cmd) {
  S.t += dt; S.pt += dt; cmd = cmd || {}; walk(S, dt);
  if (S.phase === 'idle') { if (cmd.fly || cmd.dir) launch(S) }
  else if (S.phase === 'fly') fly(S, dt, cmd);
  else if (S.phase === 'taut' || S.phase === 'reel') reel(S, dt, cmd);
  else if (S.phase === 'zip') { S.r -= 640 * dt; const q = polar(Math.max(0, S.r), S.th); S.head.x = q.x; S.head.y = q.y; if (S.r < 20) done(S, 0) }
  else if (S.phase === 'snapped') { if (S.pt > .9) { S.hung = 1; S.tripMoney = 0; S.pairs = 0; S.reelPairs = 0; done(S, 0) } }
}
// 一串里从中间往外、两边对称的同类：中间成了，它们跟着成
function links(S) { const B = S.bag, out = []; for (let c = 0; c < B.length; c++) for (let k = 1; c - k >= 0 && c + k < B.length; k++) { if (B[c - k].k !== B[c + k].k) break; out.push([c - k, c + k, k]) } return out }

const api = { reelSpeed, KINDS, C, night, step, slot, able, polar, links, along, rng };
if (typeof module !== 'undefined') module.exports = api; else root.Core = api;
})(typeof window !== 'undefined' ? window : globalThis);
