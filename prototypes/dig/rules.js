'use strict';
// 规则：只管发生了什么，不管怎么画、怎么响。一步 1/60 秒；同一个种子、同样的按法，结果一模一样。
// 数字尽量照《穹顶守护者》查到的来（出处写在 README.md），为了小地图改过的地方都标了“改”。
// 坐标跟画一致：x＝0 是家的正中，y＝0 是地面，往下是正的；一格土 24 像素。
(function (root) {
const TS = 24, COLS = 19, ROWS = 32, MID = 9, TOP = 44, R = 64, CY = -7, FLOOR = -7, DT = 1 / 60;
const N = {
  hitGap: .35,                 // 钻头隔多久敲一下
  drill: [2, 7, 18, 46],       // 一下敲掉多少
  speed: [56, 74, 94, 116],    // 一秒飞几个像素
  loss: [5.7, 2.15, .9, .42],  // 拖东西有多碍事：慢掉的百分比＝它 ×（1＋2＋…＋块数）
  gun: [15, 30, 55, 110],      // 光炮一秒烧掉多少
  turn: [.2, .3, .45, .65],    // 炮一秒跑过几成弧线
  slow: [.6, .5, .42, .36],    // 一边烧一边跑，只剩几成速度
  hull: [800, 1100, 1400],     // 罩子有多结实
  quiet: 60,                   // 两拨怪之间歇多久；铁挖得越多歇得越长
  quietMore: 35,
  soil: [2.6, 4.2, 11.6, 22.4], deeper: 2.22, ore: 7.4, // 软、一般、硬、很硬四种土要敲掉多少；每深一层再乘多少；带矿的（一般是四下）
  lift: 74, boom: 2.35, boomGap: 40, teleGap: 45, moleGap: 26, moleRun: 9, // 四样宝贝的数：升降台多快、炸多大、各自隔多久能再用
};
// 能换的东西：cost 是一级一级的价钱
const UP = {
  drill: { cost: [4, 8, 14] }, speed: { cost: [4, 8, 12] }, carry: { cost: [4, 8, 12] },
  gun: { cost: [6, 12, 20] }, turn: { cost: [6, 10, 20] }, sight: { cost: [4] },
  hull: { cost: [5, 10] }, meter: { cost: [2] }, fix: { cost: [1], k: 'cobalt', many: 1 },
};
// 地下小屋里的宝贝，拖回家两样挑一样
const GAD = ['lift', 'tele', 'bomb', 'mole'];
// 怪：w 多难缠，min 攒到多凶才会来，hp 血，hit 打一下多疼，gap 隔多久打一下，v 走多快，r、cy 身子多大、身子中心比脚高多少
const FOE = {
  walker: { w: 20, min: 0, hp: 40, hit: 12, gap: 1.33, v: 50, r: 11, cy: 11, stop: 15 },
  flyer: { w: 25, min: 30, hp: 20, hit: 15, gap: 7.3, v: 74, r: 11, cy: 0, shot: 105 },
  tick: { w: 30, min: 70, hp: 2, hit: 10, v: 34, r: 5.5, cy: 5, stop: 9, pack: 14 },
  brute: { w: 100, min: 150, hp: 200, hit: 40, gap: 2.6, v: 24, r: 25, cy: 27, stop: 30 },
};
const EDGE = 350; // 怪从多远的地方走过来；网页会按屏幕多宽改它（g.edge），走到家要的工夫不变
const LUMP = { iron: { r: 4, n: 1 }, cobalt: { r: 4, n: 1 }, box: { r: 8, n: 2 }, relic: { r: 9, n: 3 } }; // n：一件顶几块重
const BIN = { iron: [-43, 30], cobalt: [-25, 30], box: [30, 20], relic: [0, 12] };

const rnd = s => { let a = s >>> 0; return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } };
const cl = (v, a, b) => v < a ? a : v > b ? b : v, sgn = v => v < 0 ? -1 : 1;

// ==================== 地下长什么样 ====================
// 三层土，越深越硬；铁一团一团的，越深一团越大；头一团铁一定在竖井底下不远
function build(seed) {
  const r = rnd(seed * 7919 + 13), g = new Array(COLS * ROWS), at = (c, y) => c < 0 || y < 0 || c >= COLS || y >= ROWS ? null : g[y * COLS + c];
  const nx = (q, s) => { const a = Array.from({ length: 12 }, () => r()); return c => { const x = c / q, i = Math.floor(x), u = x - i; return a[(i + s) % 12] * (1 - u) + a[(i + s + 1) % 12] * u } }, w1 = nx(5, 1), w2 = nx(5, 4);
  // 硬石头成片
  const pat = Array.from({ length: 9 * 12 }, () => r()), noise = (c, y) => { const X = c / 3.2, Y = y / 3.2, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, p = (a, b) => pat[(b % 12) * 9 + a % 9]; return (p(i, j) * (1 - u) + p(i + 1, j) * u) * (1 - v) + (p(i, j + 1) * (1 - u) + p(i + 1, j + 1) * u) * v };
  for (let y = 0; y < ROWS; y++) for (let c = 0; c < COLS; c++) {
    const deep = y >= ROWS - 6 ? 3 : y < 8 + w1(c) * 3 ? 0 : y < 17 + w2(c) * 3 ? 1 : 2, h = noise(c, y) * .8 + r() * .2, wall = c === 0 || c === COLS - 1 || y === ROWS - 1, near = y < 6 && Math.abs(c - MID) < 3;
    g[y * COLS + c] = { c, r: y, solid: true, wall, deep, layer: Math.min(2, deep), hard: wall ? 3 : deep === 3 ? 2 : near ? 1 : h > .72 ? 3 : h > .6 ? 2 : h > .42 ? 1 : 0, ore: null, n: 0, hp: 0, max: 0, room: null };
  }
  // 竖井：开头已经通了两格
  for (let y = 0; y < 2; y++) at(MID, y).solid = false;
  const free = t => t && t.solid && !t.wall && !t.ore && !t.room && t.deep < 3 && !(t.c === MID && t.r < 3);
  const room = (c, y, w, h, kind) => { const o = { kind, c, r: y, w, h, open: false }; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const t = at(c + i, y + j); t.room = o; t.hard = 1; t.ore = null } return o };
  // 宝贝：上头两间小屋，一左一右；最底下正中一件，拖回家就快赢了
  const side = r() < .5 ? -1 : 1, rooms = [], q = (s, d) => s > 0 ? MID + d : MID - d - 1;
  rooms.push(room(q(side, 3 + (r() * 4 | 0)), 8 + (r() * 2 | 0), 2, 2, 'box')); rooms.push(room(q(-side, 3 + (r() * 4 | 0)), 17 + (r() * 3 | 0), 2, 2, 'box')); rooms.push(room(MID - 1, ROWS - 4, 3, 2, 'relic'));
  // 撒一团矿：从一格长开去
  const blob = (c, y, size, kind, n) => { const out = []; let t = at(c, y); if (!free(t)) return 0; const edge = [t]; while (out.length < size && edge.length) { t = edge.splice(r() * edge.length | 0, 1)[0]; if (!free(t) || out.includes(t)) continue; out.push(t); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = at(t.c + i, t.r + j); if (free(q)) edge.push(q) } } for (const q of out) { q.ore = kind; q.n = n(); q.hard = 1 } return out.length };
  const pick = (a, b) => a + (r() * (b - a + 1) | 0);
  // 竖井正下方第二格一定是铁，一定掉两块：头一分钟先尝到甜头
  const t0 = at(MID, 3); t0.ore = 'iron'; t0.n = 2; t0.hard = 1; blob(MID + (r() < .5 ? -1 : 1) * pick(1, 2), 5 + pick(0, 1), 3, 'iron', () => pick(1, 2));
  // 把地图切成一块块，每块里头落一团，这样往哪边走都有盼头；越深一团越大
  const plant = (y0, y1, gw, gh, kind, size, n, skip = 0) => { for (let y = y0; y < y1; y += gh) for (let c = 1; c < COLS - 1; c += gw) { if (r() < skip) continue; for (let k = 0; k < 8; k++) { const a = c + (r() * Math.min(gw, COLS - 1 - c) | 0), b = y + (r() * Math.min(gh, y1 - y) | 0); if (y < 7 && Math.abs(a - MID) < 3) continue; if (blob(a, b, size(), kind, n)) break } } };
  plant(1, 9, 6, 4, 'iron', () => pick(2, 4), () => pick(1, 2)); plant(9, 17, 6, 4, 'iron', () => pick(2, 4), () => pick(1, 3)); plant(17, ROWS - 6, 6, 5, 'iron', () => pick(4, 8), () => pick(2, 3));
  plant(7, ROWS - 6, 9, 5, 'cobalt', () => pick(1, 2), () => 1, .1);
  for (const t of g) t.max = t.hp = t.wall ? Infinity : (t.ore ? N.ore : N.soil[t.hard]) * N.deeper ** t.deep;
  return { g, at, rooms, cols: COLS, rows: ROWS };
}
const WALL = { solid: true, wall: true, hard: 2, ore: null, layer: 0, hp: Infinity, max: Infinity };

// ==================== 一局 ====================
class Game {
  constructor(o = {}) {
    this.seed = o.seed || 1; this.diff = o.diff || 0; this.rng = rnd(this.seed * 104729 + 7); this.map = build(this.seed); this.t = 0; this.ev = [];
    this.me = { x: 0, y: -24, vx: 0, vy: 0, face: 1, dig: null, cd: 0, gt: 0, ground: false }; this.trail = [[0, -24]]; this.load = []; this.lumps = []; this.ids = 0;
    this.store = { iron: 0, cobalt: 0 }; this.got = { iron: 0, cobalt: 0, box: 0 }; this.cut = { iron: 0, cobalt: 0 }; this.lv = {}; for (const k in UP) this.lv[k] = 0;
    this.hp = N.hull[0]; this.wave = 1; this.phase = 'quiet'; this.len = this.left = N.quiet; this.foes = []; this.shots = []; this.due = [];
    this.edge = o.edge || EDGE; this.go = false; this.gad = {}; this.offer = null; this.bombs = []; this.moles = []; this.boxes = 0;
    this.gun = { a: Math.PI / 2, on: false, seat: false, hit: null, len: 0 }; this.over = null; this.final = false; this.dug = 0; this.bankT = 0; this.stuck = 0; this.near = null;
    this.iron = this.map.g.reduce((s, t) => s + (t.ore === 'iron' ? t.n : 0), 0);
    // 给画矿洞的那一头看的
    this.cols = COLS; this.rows = ROWS;
  }
  at(c, r) { return this.map.at(c, r) || WALL }
  say(k, o) { this.ev.push({ k, ...o }) }
  // 这一步里发生的事，拿走就清空；暂停时换东西出的声也从这儿拿
  take() { const e = this.ev; this.ev = []; return e }
  get maxHp() { return N.hull[this.lv.hull] }
  // ---- 哪儿是实的 ----
  solid(x, y) {
    if (y >= TOP) return this.at(Math.floor(x / TS + .5) + MID, Math.floor((y - TOP) / TS)).solid;
    if (y >= 0) return Math.abs(x) > 52; if (y >= FLOOR) return Math.abs(x) > 13; const v = y - CY; return x * x + v * v > (R - 3) * (R - 3);
  }
  hit(x, y, w = 6.5, h = 8.5) { for (let i = 0; i < 4; i++) { const v = y - h + i * h * 2 / 3; if (this.solid(x - w, v) || this.solid(x + w, v)) return true } return this.solid(x, y - h) || this.solid(x, y + h) }
  // ---- 拖着 n 份东西还能飞多快 ----
  weigh() { let n = 0; for (const q of this.load) n += LUMP[q.k].n; return n }
  drag(n = this.weigh()) { return cl(1 - .01 * N.loss[this.lv.carry] * n * (n + 1) / 2, .05, 1) }
  get speed() { return N.speed[this.lv.speed] * this.drag() }
  // 人在不在家：地窖以上都算
  get home() { return this.me.y < TOP - 6 }

  // ==================== 一步 ====================
  // i＝{x,y 往哪推, grab 按着“捡”, drop 按了“放”, fire 按着开炮, aim 想打的方向（弧度）或 null, seat 上炮台、下炮台, use 用哪样宝贝}
  step(i = {}) {
    if (this.over || this.offer) { this.bank(DT); return this.take() } const dt = DT; this.t += dt;
    if (this.gun.seat) this.shoot(i, dt); else { this.gun.on = false; this.move(i, dt); if (i.use) this.use(i.use) }
    this.haul(i, dt); this.bank(dt); this.fall(dt); this.tools(dt); this.clock(dt); this.fight(dt); return this.take();
  }
  // ---- 飞、挖 ----
  move(i, dt) {
    const m = this.me; let x = i.x || 0, y = i.y || 0; const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n } if (n < .12) x = y = 0;
    // 推得差不多横就当正横，差不多竖就当正竖，挖起来才直
    if (Math.abs(y) < Math.abs(x) * .5) { x = sgn(x) * Math.min(1, n); y = 0 } else if (Math.abs(x) < Math.abs(y) * .5) { y = sgn(y) * Math.min(1, n); x = 0 }
    const sp = this.speed, k = 1 - Math.exp(-dt * (x || y ? 15 : 20)); m.vx += (x * sp - m.vx) * k; m.vy += (y * sp - m.vy) * k; if (Math.abs(x) > .2) m.face = sgn(x); if (x || y) m.dir = Math.abs(x) >= Math.abs(y) ? [sgn(x), 0] : [0, sgn(y)];
    m.cd = Math.max(0, m.cd - dt); let bx = 0, by = 0;
    // 先走一个方向，再走另一个；撞上了，看旁边挪几个像素能不能钻过去
    const slip = (dx, dy, ax) => { for (let d = 1; d <= 9; d++) for (const q of [1, -1]) if (ax ? !this.hit(m.x + dx, m.y + d * q) && !this.hit(m.x, m.y + Math.min(d, 1) * q) : !this.hit(m.x + d * q, m.y + dy) && !this.hit(m.x + Math.min(d, 1) * q, m.y)) { const s = Math.min(d, 62 * dt) * q; if (ax) m.y += s; else m.x += s; return true } return false };
    const dx = m.vx * dt, dy = m.vy * dt;
    if (dx) { if (!this.hit(m.x + dx, m.y)) m.x += dx; else { if (!(Math.abs(x) >= Math.abs(y) && slip(sgn(dx) * 2, 0, true))) bx = x ? sgn(x) : 0; m.vx *= .2 } }
    if (dy) { if (!this.hit(m.x, m.y + dy)) m.y += dy; else { if (!(Math.abs(y) >= Math.abs(x) && slip(0, sgn(dy) * 2, false))) by = y ? sgn(y) : 0; m.vy *= .2 } }
    // 顶着土就挖：横竖都顶着，挖推得更使劲的那边
    let d = null; if (bx && Math.abs(x) >= Math.abs(y)) d = [bx, 0]; else if (by) d = [0, by]; else if (bx) d = [bx, 0];
    m.dig = null; m.ground = !x && !y && this.solid(m.x, m.y + 10.5);
    if (d && m.y > TOP - 12) {
      const c = Math.floor(m.x / TS + .5) + MID + d[0], r = Math.floor((m.y - TOP) / TS) + d[1], t = this.at(c, r);
      if (t.solid) {
        // 一边挖一边把自己对正，土一碎就能进去
        const cx = (c - MID) * TS, cy = TOP + r * TS + TS / 2; if (d[0]) { const e = cl(cy - m.y, -30 * dt, 30 * dt); if (!this.hit(m.x, m.y + e)) m.y += e } else { const e = cl(cx - m.x, -30 * dt, 30 * dt); if (!this.hit(m.x + e, m.y)) m.x += e }
        m.dig = { dx: d[0], dy: d[1], c, r, k: 0, lv: this.lv.drill }; if (d[0]) m.face = d[0];
        if (m.cd <= 0) { m.cd = N.hitGap; this.knock(t, N.drill[this.lv.drill], d) }
      }
    }
    if (m.dig) m.dig.k = m.cd > N.hitGap - .12 ? (m.cd - (N.hitGap - .12)) / .12 : 0;
    const l = this.trail, e = l[l.length - 1]; if (Math.hypot(m.x - e[0], m.y - e[1]) >= 2) { l.push([m.x, m.y]); if (l.length > 220) l.shift() }
    // 打起来了，人一进罩子就上炮台；往下推就下来
    if (this.phase === 'fight' && m.y < FLOOR - 6 && !(y > .5)) this.sit(true); else if (i.seat && m.y < FLOOR) this.sit(true);
  }
  // drop：打到一半自己跳下来，落到地板的洞口；往上一飞又坐回去
  sit(on, drop) { const g = this.gun, m = this.me; if (g.seat === on) return; g.seat = on; g.on = false; m.vx = m.vy = 0; m.dig = null; m.x = 0; m.y = on ? -27 : drop ? -9 : -30; this.trail = [[m.x, m.y]]; this.say('seat', { on }) }
  // 敲一下
  knock(t, pow, d = [0, 0]) {
    const x = (t.c - MID) * TS, y = TOP + t.r * TS + TS / 2; if (t.wall) { this.say('wall', { x, y, dx: d[0], dy: d[1] }); return }
    t.hp -= pow; const u = 1 - Math.max(0, t.hp) / t.max; this.say('hit', { c: t.c, r: t.r, x, y, dx: d[0], dy: d[1], u, hard: t.hard, layer: t.layer, ore: t.ore }); if (t.hp <= 1e-6) this.open(t, d);
  }
  open(t, d = [0, 0]) {
    const x = (t.c - MID) * TS, y = TOP + t.r * TS + TS / 2, ore = t.ore, n = t.n; t.solid = false; t.ore = null; this.dug++; if (ore) this.cut[ore] += n;
    this.say('break', { c: t.c, r: t.r, x, y, dx: d[0], dy: d[1], ore, n, layer: t.layer, hard: t.hard });
    for (let k = 0; k < n; k++) this.lump(ore, x + (k - (n - 1) / 2) * 7, y - 2, (this.rng() - .5) * 50 - d[0] * 30, -40 - this.rng() * 40 - Math.max(0, d[1]) * 20);
    // 挖穿了小屋的墙：整间屋子一下子露出来
    const near = t.room ? [t] : [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => this.at(t.c + i, t.r + j)).filter(q => q.room && !q.room.open);
    for (const q of near) { const m = q.room; if (m.open) continue; m.open = true; for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) { const e = this.at(m.c + i, m.r + j); if (e.solid) { e.solid = false; this.say('break', { c: e.c, r: e.r, x: (e.c - MID) * TS, y: TOP + e.r * TS + 12, dx: 0, dy: 0, ore: null, n: 0, layer: e.layer, hard: 0, room: true }) } } const mx = (m.c + m.w / 2 - .5 - MID) * TS, my = TOP + (m.r + m.h) * TS; this.lump(m.kind, mx, my - LUMP[m.kind].r - 4, 0, 0); this.say('find', { what: m.kind, x: mx, y: my - 20 }) }
  }
  lump(k, x, y, vx = 0, vy = 0) { const q = { id: ++this.ids, k, x, y, vx, vy, r: LUMP[k].r, a: this.rng() * 6.28, st: 'free', t: 0 }; this.lumps.push(q); return q }

  // ---- 捡、拖、放、入库 ----
  haul(i, dt) {
    const m = this.me; m.gt = Math.max(0, m.gt - dt);
    // 够得着的里头最近的一块
    let best = null, bd = 34; for (const q of this.lumps) if (q.st === 'free' && q.t > .15) { const d = Math.hypot(q.x - m.x, q.y - m.y); if (d < bd) { bd = d; best = q } } this.near = best;
    if (i.grab && best && m.gt <= 0 && !this.gun.seat) { m.gt = .11; best.st = 'tow'; this.load.push(best); this.say('grab', { kind: best.k, x: best.x, y: best.y, n: this.weigh(), slow: this.drag() }) }
    if (i.drop && this.load.length) { const q = this.load.pop(); q.st = 'free'; q.t = -.6; q.vx *= .4; q.vy *= .4; this.say('drop', { kind: q.k, x: q.x, y: q.y, n: this.weigh(), slow: this.drag() }) }
    // 排成一串跟在身后：沿着人走过的路，所以不会卡在拐角
    const l = this.trail; let run = 0, j = l.length - 1, px = m.x, py = m.y, want = 11;
    for (const q of this.load) {
      want += q.r; while (j > 0 && run < want) { const d = Math.hypot(px - l[j][0], py - l[j][1]); run += d; px = l[j][0]; py = l[j][1]; j-- }
      const ax = (px - q.x) * 150 - q.vx * 17, ay = (py + 2.5 - q.y) * 150 - q.vy * 17; q.vx += ax * dt; q.vy += ay * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += (q.vx * .1 + Math.sin(this.t * 2 + q.id) * .5) * dt; want += q.r - 1.5;
    }
    for (const q of this.load) for (const p of this.load) if (p.id > q.id) { const dx = q.x - p.x || .01, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, w = q.r + p.r + .5; if (d < w) { const k = (w - d) * 26 * dt; q.vx += dx / d * k * 30; q.vy += dy / d * k * 30; p.vx -= dx / d * k * 30; p.vy -= dy / d * k * 30 } }
  }
  // 到家：一块接一块自己飞进箱子。看升级的时候也照样进
  bank(dt) {
    const m = this.me; this.bankT = Math.max(0, this.bankT - dt); if (m.y < TOP - 2 && this.load.length && this.bankT <= 0) { const q = this.load.shift(); q.st = 'bank'; q.t = 0; q.x0 = q.x; q.y0 = q.y; this.bankT = .13 }
    for (const q of this.lumps) if (q.st === 'free' && q.y < TOP - 4 && Math.abs(q.t) > .2) { q.st = 'bank'; q.t = 0; q.x0 = q.x; q.y0 = q.y }
    for (const q of this.lumps) if (q.st === 'bank') {
      q.t += dt; const u = Math.min(1, q.t / .34), e = u * u * (3 - 2 * u), b = BIN[q.k]; q.x = q.x0 + (b[0] - q.x0) * e; q.y = q.y0 + (b[1] - q.y0) * e - Math.sin(u * Math.PI) * 9; q.a += dt * 7; if (u < 1) continue;
      q.st = 'gone'; if (q.k === 'box') { this.got.box++; this.say('box', { x: b[0], y: b[1] }); this.deal() } else if (q.k === 'relic') { this.say('relic', { x: b[0], y: b[1] }); this.last() }
      else { this.store[q.k]++; this.got[q.k]++; this.say('bank', { kind: q.k, n: this.store[q.k], x: b[0], y: b[1] }); if (!this.go && q.k === 'iron') { this.go = true; this.say('count') } }
    }
    if (this.lumps.some(q => q.st === 'gone')) this.lumps = this.lumps.filter(q => q.st !== 'gone');
  }

  // ---- 宝贝：箱子拖到家，两样挑一样 ----
  deal() { const a = GAD.filter(k => !this.gad[k]), o = []; while (o.length < 2 && a.length) o.push(a.splice(this.rng() * a.length | 0, 1)[0]); if (o.length) { this.offer = o; this.say('offer', { o }) } }
  pick(k) { if (!this.offer || !this.offer.includes(k)) return false; this.offer = null; this.gad[k] = { cd: 0, mark: null }; this.say('pick', { id: k }); return true }
  get deepIn() { return this.me.y > TOP + 14 }
  ready(k) { const g = this.gad[k]; if (!g || k === 'lift') return false; if (k === 'tele') return this.home ? !!g.mark && this.phase === 'quiet' : g.cd <= 0 && this.deepIn; return g.cd <= 0 && this.deepIn }
  use(k) {
    const g = this.gad[k], m = this.me; if (!this.ready(k)) { if (g && k !== 'lift') this.say('deny', { id: k }); return }
    if (k === 'bomb') { g.cd = N.boomGap; this.bombs.push({ id: ++this.ids, x: m.x, y: m.y, t: 1.5 }); this.say('plant', { x: m.x, y: m.y }) }
    if (k === 'mole') { g.cd = N.moleGap; const d = m.dir || [m.face, 0]; this.moles.push({ id: ++this.ids, x: m.x, y: m.y, dx: d[0], dy: d[1], left: N.moleRun, cd: 0, t: 0 }); this.say('mole', { x: m.x, y: m.y }) }
    if (k === 'tele') {
      const from = [m.x, m.y]; let to; if (this.home) { to = g.mark; g.mark = null } else { g.mark = from; g.cd = N.teleGap; to = [0, 26] }
      const dx = to[0] - m.x, dy = to[1] - m.y; m.x = to[0]; m.y = to[1]; m.vx = m.vy = 0; for (const q of this.load) { q.x += dx; q.y += dy; q.vx = q.vy = 0 } this.trail = this.trail.map(p => [p[0] + dx, p[1] + dy]); this.say('tele', { from, to });
    }
  }
  tools(dt) {
    for (const k in this.gad) this.gad[k].cd = Math.max(0, this.gad[k].cd - dt);
    for (const b of this.bombs) { b.t -= dt; if (b.t > 0) continue; b.done = true; this.say('boom', { x: b.x, y: b.y, r: N.boom * TS }); for (const t of this.map.g) if (t.solid && !t.wall && Math.hypot((t.c - MID) * TS - b.x, TOP + t.r * TS + 12 - b.y) < N.boom * TS) this.open(t) } if (this.bombs.some(b => b.done)) this.bombs = this.bombs.filter(b => !b.done);
    for (const q of this.moles) {
      q.t += dt; q.cd -= dt; const c = Math.floor(q.x / TS + .5) + MID, r = Math.floor((q.y - TOP) / TS), a = this.at(c + q.dx, r + q.dy), cx = (c - MID) * TS, cy = TOP + r * TS + 12, edge = q.dx ? (cx - q.x) * q.dx : (cy - q.y) * q.dy;
      if (q.dx) q.y += cl(cy - q.y, -40 * dt, 40 * dt); else q.x += cl(cx - q.x, -40 * dt, 40 * dt);
      if (a.solid && edge <= 0) { q.dig = true; if (a.wall || q.left <= 0) q.done = true; else if (q.cd <= 0) { q.cd = .09; a.hp -= a.max * .25 + .01; this.say('hit', { c: a.c, r: a.r, x: (a.c - MID) * TS, y: TOP + a.r * TS + 12, dx: q.dx, dy: q.dy, u: 1 - Math.max(0, a.hp) / a.max, hard: a.hard, layer: a.layer, ore: a.ore, mole: true }); if (a.hp <= 0) { q.left--; this.open(a, [q.dx, q.dy]) } } }
      else { q.dig = false; q.x += q.dx * 92 * dt; q.y += q.dy * 92 * dt; if (q.y < TOP + 8 || q.t > 9) q.done = true } if (q.done) this.say('moled', { x: q.x, y: q.y });
    } if (this.moles.some(q => q.done)) this.moles = this.moles.filter(q => !q.done);
  }
  // 竖井从上往下连着通到哪儿
  shaft() { let r = 0; while (r < ROWS && !this.at(MID, r).solid) r++; return TOP + r * TS }
  // 没人拖的：掉到地上，滚两下
  fall(dt) {
    const up = this.gad.lift ? this.shaft() : 0;
    for (const q of this.lumps) {
      if (q.st !== 'free') continue; q.t += dt; if (up && Math.abs(q.x) < 13 && q.y < up && q.t > 0) { q.rest = false; q.up = true; q.x += cl(-q.x, -30 * dt, 30 * dt); q.vx = 0; q.vy += (-N.lift - q.vy) * Math.min(1, dt * 6); q.y += q.vy * dt; continue } q.up = false; if (q.rest && this.solid(q.x, q.y + q.r + 1)) continue; q.rest = false; q.vy = Math.min(170, q.vy + 260 * dt);
      const nx = q.x + q.vx * dt; if (this.solid(nx + sgn(q.vx) * q.r, q.y)) { q.vx *= -.35 } else q.x = nx; const ny = q.y + q.vy * dt;
      if (this.solid(q.x, ny + sgn(q.vy) * q.r)) { if (q.vy > 30) this.say('tok', { x: q.x, y: q.y, v: q.vy }); q.vy *= -.28; q.vx *= .7; if (Math.abs(q.vy) < 14) { q.vy = 0; q.vx *= .6; if (Math.abs(q.vx) < 4) { q.vx = 0; q.rest = true } } } else q.y = ny; q.a += q.vx * dt * .2;
      // 掉在一块儿的互相让一让
      for (const p of this.lumps) if (p !== q && p.st === 'free') { const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, w = q.r + p.r - 1; if (d < w && Math.abs(dy) < w) { const s = (w - d) * .3 * (dx || (q.id - p.id)) / Math.max(1, Math.abs(dx || 1)); if (!this.solid(q.x + s + sgn(s) * q.r, q.y)) { q.x += s; q.rest = false } } }
    }
  }

  // ---- 换东西 ----
  cost(id) { const u = UP[id], l = this.lv[id]; return u.many ? u.cost[0] : l < u.cost.length ? u.cost[l] : null }
  kind(id) { return UP[id].k || 'iron' }
  can(id) { const c = this.cost(id); return c != null && this.store[this.kind(id)] >= c && !(id === 'fix' && this.hp >= this.maxHp) }
  buy(id) {
    if (!this.can(id)) { this.say('deny', { id }); return false } this.store[this.kind(id)] -= this.cost(id);
    if (id === 'fix') this.hp = Math.min(this.maxHp, this.hp + 80 + .15 * this.maxHp); else { this.lv[id]++; if (id === 'hull') this.hp += N.hull[this.lv.hull] - N.hull[this.lv.hull - 1] } this.say('buy', { id, lv: this.lv[id] }); return true;
  }

  // ---- 歇着、来怪 ----
  clock(dt) {
    if (this.phase === 'quiet') { if (!this.go) return; const was = this.left; this.left -= dt; if (this.lv.meter && was > 10 && this.left <= 10) this.say('soon', { left: this.left }); if (this.left <= 0) this.start() }
    else if (!this.due.length && !this.foes.length) { if (this.final) { this.over = 'win'; this.say('win'); return } this.phase = 'quiet'; this.wave++; const mined = 1 - this.map.g.reduce((s, t) => s + (t.ore === 'iron' ? t.n : 0), 0) / this.iron; this.len = this.left = N.quiet + N.quietMore * mined; this.say('calm', { wave: this.wave }); if (this.gun.seat) this.sit(false) }
  }
  // 这一拨有多凶：挖碎的矿越多越凶，拖得越久越凶
  power() { const g = this.cut, c = this.wave, d = this.diff; return Math.max(15, (10 + g.iron * .6 + g.cobalt * 2.2 + this.got.box * 8 + Math.round(c * (9 + d + c * .15)) + c * 2) * (1 + d * .1)) }
  start(extra = 1, wait = .4) {
    this.phase = 'fight'; this.left = 0; let w = this.power() * extra; this.due = []; let t = wait, side = this.rng() < .5 ? -1 : 1; const all = Object.keys(FOE).filter(k => FOE[k].min <= w), list = [];
    while (w > 8) { const ok = all.filter(k => FOE[k].w <= w + 8); if (!ok.length) break; const k = ok[this.rng() * ok.length | 0]; list.push(k); w -= FOE[k].w }
    for (const k of list) { side = this.rng() < .5 ? -1 : 1; if (k === 'tick') for (let n = 0; n < FOE.tick.pack; n++) this.due.push({ t: t + n * .16 + this.rng() * .2, k, side }); else this.due.push({ t, k, side }); t += list.length > 6 ? .9 + this.rng() * .9 : 1.4 + this.rng() * 1.6 }
    this.due.sort((a, b) => a.t - b.t); this.ft = 0; this.say('wave', { n: this.wave, list, final: this.final });
  }
  // 宝贝到家：最后一拨。先静三秒，让人来得及站稳。这一拨守不守得住都算赢（罩子破了，宝贝自己会救场），跟原作一样
  last() { this.final = true; this.due = []; if (this.phase === 'quiet') this.start(2.6, 3.2); else { const f = this.foes; this.start(2.6, 3.2); this.foes = f } }
  spawn(k, side) {
    const F = FOE[k], f = { id: ++this.ids, type: k, x: side * (this.edge + this.rng() * 20), y: 0, dir: -side, walk: this.rng() * 30, st: 'go', u: 0, t: 0, hurt: 0, hp: F.hp, max: F.hp, side, v: F.v * (.9 + this.rng() * .2) * Math.max(.3, (this.edge - 80) / (EDGE - 80)), off: this.rng() * 6 - 1 };
    if (k === 'flyer') { f.y = -150 - this.rng() * 60; f.x = side * (this.edge + 10); this.spot(f); f.rest = 1.2 + this.rng() } this.foes.push(f); this.say('spawn', { f });
  }
  // 飞的挑一个地方悬着：家的斜上方
  spot(f) { const a = f.side > 0 ? .5 + this.rng() * .85 : Math.PI - .5 - this.rng() * .85, d = 118 + this.rng() * 34; f.tx = Math.cos(a) * d; f.ty = CY - Math.sin(a) * d }
  fight(dt) {
    if (this.phase !== 'fight') return; this.ft += dt; while (this.due.length && this.due[0].t <= this.ft) { const d = this.due.shift(); this.spawn(d.k, d.side) }
    for (const f of this.foes) {
      const F = FOE[f.type]; f.t += dt; const held = f.hurt > .3 ? .5 : 1; f.hurt = Math.max(0, f.hurt - dt * 5);
      if (f.type === 'flyer') this.fly(f, F, dt, held);
      else if (f.st === 'go') { const stop = R + F.stop + f.off, v = f.v * held; if (Math.abs(f.x) > stop) { f.x += f.dir * v * dt; f.walk += v * dt } else { f.st = 'wind'; f.t = 0 } }
      else if (f.st === 'wind') { const w = f.type === 'tick' ? .45 : f.type === 'brute' ? 1.1 : .6; f.u = Math.min(1, f.t / w); if (f.t >= w) { f.st = 'hit'; f.t = 0; f.u = 0 } }
      else if (f.st === 'hit') { const w = f.type === 'brute' ? .5 : .3; f.u = Math.min(1, f.t / w); if (!f.did && f.u > .4) { f.did = true; this.ouch(F.hit, f.x * .86, f.y - F.cy, f); if (f.type === 'tick') { f.hp = 0; f.pop = true } } if (f.t >= w) { f.st = 'idle'; f.t = 0; f.did = false } }
      else if (f.st === 'idle') { if (f.t >= F.gap - (f.type === 'brute' ? 1.6 : .9)) { f.st = 'wind'; f.t = 0; f.u = 0 } }
    }
    for (const s of this.shots) { s.x += s.vx * dt; s.y += s.vy * dt; s.t += dt; if (s.x * s.x + (s.y - CY) * (s.y - CY) < (R + 2) * (R + 2)) { s.dead = true; this.ouch(FOE.flyer.hit, s.x, s.y, null, true) } else if (s.t > 6) s.dead = true } this.shots = this.shots.filter(s => !s.dead);
    for (const f of this.foes) if (f.hp <= 0 && !f.dead) { f.dead = true; this.say('die', { f, pop: !!f.pop }) } this.foes = this.foes.filter(f => !f.dead);
  }
  fly(f, F, dt, held) {
    if (f.st === 'go') { const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy), v = F.v * held; f.dir = sgn(-f.x); if (d < 4) { f.st = 'idle'; f.t = 0 } else { const s = Math.min(1, d / 40) * .7 + .3; f.x += dx / d * v * s * dt; f.y += dy / d * v * s * dt; f.walk += v * dt } }
    else if (f.st === 'idle') { f.y += Math.sin(this.t * 3 + f.id) * 5 * dt; f.walk += 30 * dt; if (f.t > f.rest) { f.st = 'wind'; f.t = 0; f.left = 2 + (this.rng() * 3 | 0) } }
    else if (f.st === 'wind') { f.u = Math.min(1, f.t / .55); f.walk += 20 * dt; if (f.t >= .55) { f.st = 'hit'; f.t = 0; f.did = false } }
    else if (f.st === 'hit') { f.u = Math.min(1, f.t / .22); if (!f.did) { f.did = true; const a = Math.atan2(CY - 24 + this.rng() * 30 - f.y, (this.rng() - .5) * 50 - f.x); this.shots.push({ id: ++this.ids, x: f.x + Math.cos(a) * 12, y: f.y + Math.sin(a) * 12, vx: Math.cos(a) * F.shot, vy: Math.sin(a) * F.shot, t: 0 }); this.say('spit', { f }) } if (f.t >= .22) { f.t = 0; if (--f.left > 0) { f.st = 'wind'; f.t = .25 } else { f.st = 'go'; this.spot(f); f.rest = 1.6 + this.rng() * 2 } } }
  }
  ouch(n, x, y, f, fire) {
    if (this.over) return; this.hp -= n; this.say('ouch', { n, x, y, f, fire, hp: Math.max(0, this.hp) });
    if (this.hp > 0) return;
    // 宝贝已经在家：它替你挡下最后一下，把怪全清掉
    if (this.final) { this.hp = 1; this.say('save'); for (const q of this.foes) q.hp = 0; this.due = []; this.shots = []; return } this.hp = 0; this.over = 'lose'; this.say('lose');
  }
  // ---- 炮 ----
  shoot(i, dt) {
    const g = this.gun, lv = this.lv, full = N.turn[lv.turn] * Math.PI; let fire = !!i.fire, want = 0;
    if ((i.y || 0) > .6 && i.aim == null || i.seat) { g.out = (g.out || 0) + dt; if (g.out > .18 || i.seat) { g.out = 0; this.sit(false, true); return } } else g.out = 0;
    // 手指按在哪儿，炮先全速跑过去，快到了才开；拖着手指走就一边烧一边追
    if (i.aim != null) { const d = cl(i.aim, .02, Math.PI - .02) - g.a; fire = Math.abs(d) < (g.on ? .2 : .1); const v = full * (fire ? N.slow[lv.gun] : 1) * dt; g.a += Math.abs(d) <= v ? d : sgn(d) * v }
    else { const x = i.x || 0; if (Math.abs(x) > .15) want = -sgn(x); g.v = (g.v || 0) + (want * full * (fire ? N.slow[lv.gun] : 1) - (g.v || 0)) * (1 - Math.exp(-dt * 18)); g.a = cl(g.a + g.v * dt, .02, Math.PI - .02) }
    if (fire !== g.on) { g.on = fire; this.say('zap', { on: fire }) } g.hit = null; g.len = 420; if (!fire) return;
    // 光从罩子表面直着射出去，碰到头一个就停
    const ux = Math.cos(g.a), uy = -Math.sin(g.a); let best = null, bd = 420;
    for (const f of this.foes) { const F = FOE[f.type], px = f.x, py = f.y - F.cy - CY, al = px * ux + py * uy, off = Math.abs(px * uy - py * ux); if (al < R - 14 || off > F.r + 2) continue; const e = Math.max(R + 4, al - Math.sqrt(Math.max(0, F.r * F.r - off * off)) * .6); if (e < bd) { bd = e; best = f } }
    for (const s of this.shots) { const px = s.x, py = s.y - CY, al = px * ux + py * uy; if (lv.gun > 1 && al > R && al < bd && Math.abs(px * uy - py * ux) < 5) { s.dead = true; this.say('fizz', { x: s.x, y: s.y }) } }
    if (best) { best.hp -= N.gun[lv.gun] * dt; best.hurt = 1; g.hit = best; g.len = bd; this.say('burn', { f: best, x: ux * bd, y: CY + uy * bd }) }
  }
}
const API = { Game, build, N, UP, GAD, FOE, LUMP, BIN, TS, COLS, ROWS, MID, TOP, R, CY, FLOOR, EDGE, DT, rnd };
if (typeof module !== 'undefined') module.exports = API; root.RULES = API;
})(typeof window !== 'undefined' ? window : globalThis);
