'use strict';
// 打仗以外的画面：开头、收拾战场、抓俘虏、拿牌换规矩、加冕、结尾、输了，还有随时能翻的名册和规则。
(function (root) {
const D = root.Draw, C = D.C, S = root.Soldier, F = root.Fx, T = root.Txt, UI = root.UI, R = root.Rules, Store = () => root.Store, M = () => root.Main;
const play = (n, o) => root.Snd && root.Snd.play(n, o), music = m => root.Snd && root.Snd.music(m), cl = F.cl;
let t = 0, seq = F.seq(), later = []; const fires = [];
const after = (d, f) => later.push({ d, f }), up5 = Math.sin;

// 一个画面：按下和抬起在同一样东西上才算点中
const screen = o => ({
  down(x, y) { const h = UI.at(x, y); if (h) UI.press(h.id); this.py = y; this.pd = 0 },
  move(x, y, on) { const h = UI.at(x, y); UI.hover(h ? h.id : null); if (on && this.scroll) { const d = y - this.py; this.pd += Math.abs(d); this.py = y; if (this.pd > 5) { UI.press(null); this.scroll(-d) } } },
  up(x, y) { const id = UI.downId, h = UI.at(x, y); UI.press(null); if (id && h && h.id === id) this.act(id, h.data, x, y) },
  key(k) { if ((k === 'Enter' || k === ' ') && this.main) { const m = this.main(); if (m) this.act(m) } },
  tick(dt) { tick(dt); this.run && this.run(dt) }, act() {}, ...o,
});
function tick(dt) { dt = F.tick(dt); t += dt; seq.tick(dt); for (const q of later) { q.d -= dt; if (q.d <= 0) { q.done = 1; q.f() } } later = later.filter(q => !q.done) }
const enter = () => { t = 0; F.clear(); later = []; seq.stop(); UI.press(null) };
// 拿眼下搭好的牌桌当底
const field = () => { const L = M().L; UI.begin(0); D.begin(M().bg); root.Scene.back(M().si, t, L, { blown: M().blown }); return L };
const lamp = () => { const L = M().L, i = M().si, st = { blown: M().blown }; root.Scene.front(i, t, L, st); F.draw(); root.Scene.light(i, t, L, st) };
// 顶上一条横幅
function head(a, b, c = C.yel) { const L = M().L, h = b ? 32 : 19; D.rect(0, 0, L.W, h, C.blk, 1); D.rect(0, h, L.W, 1, C.g0, 1); D.rect(0, h + 2, L.W, 1, C.ln, 1); D.text(a, L.W / 2, 3, c, 0, 1, .5); if (b) D.text(b, L.W / 2, 17, C.gry, 0, 1, .5); return h + 3 }
const strip = (y, h, u = .72) => D.dith(0, y, M().L.W, h, C.blk, u, 1);
const seg = (ls, x, y, al = .5) => { let w = 0; for (const s of ls) w += D.tw(s[0]); let X = Math.round(x - w * al); for (const s of ls) { D.text(s[0], X, y, s[1], C.blk); X += D.tw(s[0]) } };
// 给几种长短的写法，挑摆得下的最长那种
const segFit = (ls, x, y) => seg(ls.find(l => l.reduce((n, q) => n + D.tw(q[0]), 0) <= M().L.W - 6) || ls[ls.length - 1], x, y);
const tallOf = r => S.LEG[S.size(r)] + S.BH[S.size(r)] + (r === 13 ? 22 : r > 10 ? 18 : 16);
const arrow = (x, y) => { y += Math.sin(t * 8) > 0 ? 1 : 0; for (let j = 0; j < 5; j++) D.rect(x - 5 + j, y + j, 11 - j * 2, 1, C.blk, 1); for (let j = 0; j < 4; j++) D.rect(x - 4 + j, y + j, 9 - j * 2, 1, C.yel, 1) };
// n 个人在五条路上怎么站：双数就空出正中间
const STAND = [[], [2], [1, 3], [1, 2, 3], [0, 1, 3, 4], [0, 1, 2, 3, 4]];
const byRank = (a, b) => a.r - b.r || a.s - b.s || a.id - b.id;

// ---- 小牌：14×17，名册和换规矩用 ----
UI.mini = (c, x, y, o = {}) => {
  const n = 'mini' + c.r + '_' + c.s + '_' + (c.t ? 1 : 0); if (!D.has(n)) D.make(n, 14, 17, p => {
    const k = c.r === 13; for (let j = 0; j < 17; j++) for (let i = 0; i < 14; i++) { const a = Math.min(i, 13 - i), b = Math.min(j, 16 - j); if (a + b === 0) continue; p(i, j, a === 0 || b === 0 ? C.ink : a === 1 || b === 1 ? (k ? C.g1 : i === 1 || j === 1 ? C.p2 : C.p0) : C.p1) }
    const put = (m, x, y, col) => { m = D.mas(m); for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) { const e = m.d[j * m.w + i]; if (e) p(x + i, y + j, col || e) } }, s = S.str(c.r); put(s === '10' ? 'nT' : 'n' + s, 2, 2, C[S.DARK[c.s]]); put('sip' + c.s, 7, 10); if (c.t) { p(10, 3, C.red); p(11, 3, C.red); p(10, 4, C.red); p(11, 4, C.red) }
  });
  const up = o.sel ? 3 : 0; if (o.sel) { D.rect(x - 1, y - up, 16, 17, C.yel, 1); D.rect(x, y - up - 1, 14, 19, C.yel, 1) } D.spr(n, x, y - up, { ax: 0, ay: 0, top: 1, map: o.dead ? UI.GRAY : null }); if (o.off) D.dith(x, y, 14, 17, C.blk, .5, 1);
};

// ==================== 一局从头到尾 ====================
const Flow = root.Flow = {
  fresh() { M().run = R.newRun(Math.random() * 4294967296 >>> 0, { first: !Store().get('done1', 0) }); Flow.go() },
  saved() { const r = Store().get('run', null); return r && r.cards && r.stage !== 'end' ? r : null },
  go() { const r = M().run; Store().set('run', r); M().go(r.stage === 'fight' ? Scr.fight : r.stage === 'loot' ? (r.after ? Scr.after : Scr.loot) : r.stage === 'camp' ? Scr.camp : !r.won ? Scr.lose : !r.crowned && !r.nocrown && r.cards.some(c => c.r === 12) ? Scr.crown : Scr.end, r) },
  done(how, B) {
    const r = M().run, q = R.finish(r, B); r.after = how === 'won' ? { ups: q.ups, dead: q.dead } : null; r.where = B.rnd; if (how === 'won') Store().set('done1', 1);
    const b = Store().get('best', { f: 0, wins: 0, dead: 99 }); b.f = Math.max(b.f, r.f + (how === 'won' ? 1 : 0)); if (r.won) { b.wins++; b.dead = Math.min(b.dead, r.dead.length) } Store().set('best', b); Flow.go();
  },
};
const Scr = root.Screens = {};
Scr.fight = { scene: r => r.f, start(r) { t = 0; root.Battle.start(r, Flow.done) }, tick: dt => root.Battle.tick(dt), draw: () => root.Battle.draw(), down: (x, y, k) => root.Battle.down(x, y, k), move: (x, y, on) => root.Battle.move(x, y, on), up: (x, y) => root.Battle.up(x, y), fit: () => root.Battle.fit(), key: k => root.Battle.key(k) };

// ==================== 开头 ====================
const BOAST = ['谁敢动我脑袋？', '受伤了？来，绑一绑。', '天塌下来，我扛着。', '发牌，发牌！手痒了。'];
Scr.title = screen({
  scene: () => 0,
  start() { enter(); music('title'); this.sv = Flow.saved(); this.best = Store().get('best', null); this.k = [0, 0, 0, 0].map(() => ({ up: 0 })); this.say = null },
  run(dt) { if (this.say && (this.say.t += dt) > 2.4) this.say = null; if (t > 1.4 && Math.random() < dt * .5) { const a = this.k[Math.random() * 4 | 0]; if (!a.up) { a.up = 6; F.to(a, { up: 0 }, .35, 'bounce') } } },
  main() { return this.sv ? 'cont' : 'new' },
  act(id, d) { if (id === 'new') { play('go'); Flow.fresh() } else if (id === 'cont') { play('go'); M().run = this.sv; Flow.go() } else if (id === 'help') M().help(); else if (id === 'mute') M().mute(); else if (id.startsWith('k')) { const s = +id[1]; this.say = { s, t: 0 }; this.k[s].up = 12; F.to(this.k[s], { up: 0 }, .4, 'bounce'); play('stand', { p: 1 - s * .06 }) } },
  draw() {
    const L = field(), W = L.W, H = L.H, tall = L.tall, y0 = tall ? L.ourY - 4 : L.ourY - 16, gap = Math.min(50, W / 4.5), fy = L.backY + (tall ? 12 : 9), bw = tall ? Math.min(30, W / 9.4) : 32;
    for (let i = 0; i < 9; i++) { const x = W / 2 + (i - 4) * bw + ((i * 37) % 7) - 3, r = [4, 8, 3, 10, 6, 9, 2, 7, 5][i], q = S.draw({ r, foe: 1, id: i * 3 + 1 }, Math.round(x), fy + (i % 3) * 5, { t, walk: 5 }); if (q.fire) { S.flame(q.fire[0], q.fire[1], t + i, 1); fires.push(q.fire) } }
    for (let s = 0; s < 4; s++) { const x = Math.round(W / 2 + (s - 1.5) * gap), u = cl((t - .15 - s * .1) * 3, 0, 1), up = this.k[s].up + (1 - F.EASE.bounce(u)) * 60; if (u > 0) S.draw({ r: 13, s, id: s }, x, y0, { t, up, face: this.say && this.say.s === s ? 'fierce' : '' }); UI.area('k' + s, x - 20, y0 - 50, 40, 54) }
    lamp(); for (const f of fires) D.glow(f[0], f[1], 26, 180); fires.length = 0;
    const lz = tall && H < 370 ? 3 : 4, ly = y0 + (tall ? 20 : 15), u = cl(t * 3, 0, 1); if (u >= 1 || t > .1) logo(W / 2, ly + Math.round((1 - F.EASE.bounce(u)) * -90), lz);
    const sy = ly + lz * 13 + (tall ? 8 : 3); if (t > .5) { if (tall && (H >= 340 || W < 250)) { D.text('打出去的牌站起来当兵', W / 2, sy, C.wht, C.blk, 1, .5); D.text('死了，就永远少一张', W / 2, sy + 14, C.hl, C.blk, 1, .5) } else D.text('打出去的牌站起来当兵，死了就永远少一张', W / 2, sy, C.wht, C.blk, 1, .5) }
    if (this.say) { const w = Math.min(W - 16, D.tw(BOAST[this.say.s]) + 14), kx = W / 2 + (this.say.s - 1.5) * gap; UI.bubble(BOAST[this.say.s], cl(Math.round(kx - w / 2), 4, W - w - 4), y0 - 80, w, Math.round(kx)) }
    const b = this.best, sv = this.sv, by = tall ? Math.min(H - 58, sy + 44) : H - 38, tip = b && (b.f || b.wins) ? (b.wins ? '打过第一章 ' + b.wins + ' 次，最少死 ' + b.dead + ' 张' : '最远打到' + T.FIGHT[Math.min(3, b.f)].h) : '';
    if (sv) { UI.button('cont', tall ? W / 2 - 104 + (W < 214 ? 14 : 0) : W / 2 - 130, by, tall && W < 214 ? 112 : 124, 28, '接着打·' + T.FIGHT[sv.f].h, { glow: 1 }); UI.button('new', tall ? W / 2 + (W < 214 ? 26 : 28) : W / 2 + 10, by + 3, tall ? 66 : 92, 22, '重新来', { kind: 'dark' }) } else UI.button('new', W / 2 - 60, by, 120, 30, '开打', { glow: 1 });
    if (tip) { if (tall) D.text(tip, W / 2, Math.min(H - 16, by + 38), C.gry, C.blk, 1, .5); else D.text(tip, 6, H - 16, C.gry, C.blk) }
    UI.icons(W - 38, 4);
  },
});
// 大字标题：一个字一个字歪着，K 上扣着皇冠
function logo(x, y, z) { const ch = [['老', 0, 0], ['K', 2, -2], ['别', 0, 1], ['死', 1, -1]], ws = ch.map(c => D.tw(c[0], z) + (c[0] === 'K' ? 6 : 2)), w = ws.reduce((a, b) => a + b); let X = Math.round(x - w / 2); ch.forEach(([c, a, b], i) => { const yy = y + b * 2 + Math.round(Math.sin(t * 2 + i) * 1), k = c === 'K', d = c === '死'; D.text(c, X + 3, yy + 4, C.blk, C.blk, z); D.text(c, X, yy, k || d ? C.c2 : C.g2, C.blk, z); if (k) D.spr('crown', X + ws[i] / 2 - 4, yy + 11, { top: 1, sc: 2, rot: -.14, ay: 8, map: S.SUIT[1] }); X += ws[i] }) }
UI.icons = (x, y) => { const box = (x, id) => { D.rect(x, y, 15, 15, C.blk, 1); D.rect(x + 1, y + 1, 13, 13, UI.downId === id ? C.ln : C.dk2, 1); UI.area(id, x, y, 15, 15, 4) }; box(x, 'help'); D.text('?', x + 5, y + 1, C.yel, 0); x += 18; box(x, 'mute'); D.rect(x + 3, y + 6, 2, 4, C.wht, 1); D.rect(x + 5, y + 5, 1, 6, C.wht, 1); D.rect(x + 6, y + 4, 1, 8, C.wht, 1); if (M().muted) { D.line(x + 9, y + 5, x + 12, y + 10, 1, C.red, 1); D.line(x + 12, y + 5, x + 9, y + 10, 1, C.red, 1) } else { D.rect(x + 9, y + 6, 1, 4, C.wht, 1); D.rect(x + 11, y + 4, 1, 8, C.wht, 1) } };

// ==================== 收拾战场：谁升点、谁没了 ====================
Scr.after = screen({
  scene: r => r.f,
  start(r) { enter(); music('win'); this.r = r; const by = id => r.cards.find(c => c.id === id); this.ups = r.after.ups.map(u => ({ c: { ...by(u.id), r: u.from, up: (by(u.id).up || 0) - (u.to - u.from) }, from: u.from, to: u.to, up: 40, a: 0 })); this.dead = r.after.dead.slice().sort(byRank); this.ok = 0; seq.go(this.roll()) },
  * roll() { yield .25; for (const u of this.ups) { u.a = 1; F.to(u, { up: 0 }, .22, 'in'); play('stand'); yield .07 } yield .3; for (const u of this.ups) { for (let k = u.from + 1; k <= u.to; k++) { u.c.r = k; u.c.up++; u.up = 14; u.new = 1; F.to(u, { up: 0 }, .32, 'bounce'); play('up', { i: k - u.from }); F.star(u.x, u.y - 26, 12); F.text('+1', u.x + 12, u.y - 34, C.yel, { num: 1 }); yield .3 } } this.ok = 1 },
  main() { return 'go' }, act(id) { if (id === 'go') { if (!this.ok) { seq.stop(); for (const u of this.ups) { F.kill(u); u.a = 1; u.up = 0; u.c.r = u.to } this.ok = 1; return } play('ok'); delete this.r.after; Flow.go() } },
  draw() {
    const r = this.r, L = field(), W = L.W, n = this.ups.length;
    this.ups.forEach((u, k) => { const row = Math.floor(k / 5), m = Math.min(5, n - row * 5); u.x = L.lx[STAND[m][k % 5]]; u.y = L.ourY - row * (L.ourY - L.foeY); if (u.a) S.draw(u.c, u.x, u.y, { t, up: u.up, face: u.new ? 'happy' : '' }) });
    lamp(); this.ups.forEach(u => { if (!u.a) return; const s = S.str(u.from) + '→' + S.str(u.to); D.text(s, u.x, u.y + 4, u.new ? C.yel : C.gry, C.blk, 1, .5) });
    head('这一场打赢了', (q => (n ? '升点的：' : '没人升点：') + (q ? '砍倒一个还活着' : '砍倒两个还活着') + (n ? '，多砍多升' : '，才升'))(r.rules.includes(7)), C.yel);
    const d = this.dead, y = L.tall ? Math.round(L.H * .66) : Math.max(L.H - 82, L.ourY + 35), gp = d.length > 1 ? Math.min(30, (W - 50) / (d.length - 1)) : 0; strip(y - 18, 62, .55);
    if (d.length) { seg([['撕掉 ', C.gry], [String(d.length), C.hl], [' 张，永远没了', C.gry]], W / 2, y - 16); d.forEach((c, k) => UI.card(c, Math.round(W / 2 + (k - (d.length - 1) / 2) * gp), y + 40, { dead: 1 })) } else { D.text('一张都没死！', W / 2, y, C.grn, C.blk, 2, .5) }
    F.drawText(); UI.button('go', W / 2 - 56, L.H - 34, 112, 26, '看看俘虏', { glow: this.ok });
  },
});

// ==================== 抓俘虏：洗掉黑漆才看见花色和本事 ====================
Scr.loot = screen({
  scene: r => r.f,
  start(r) { enter(); music('camp'); this.r = r; this.n = 0; this.deal() },
  deal() { const r = this.r; this.o = R.offer(r).map(c => ({ c, clean: 0, up: 0, dx: 0, sx: 1, walk: 0 })); this.sel = -1; this.ok = 0; this.got = 0; this.bk = null; const mine = r.cards.filter(c => r.loot.some(q => q.id === c.id)).length; this.left = R.picks(r) - mine; this.no = mine; seq.go(this.wash()) },
  pos(k) { const L = M().L, g = L.tall ? Math.min(74, (L.W - 8) / 3) : 100; return [Math.round(L.W / 2 + (k - 1) * g), L.tall ? L.ourY - 8 : L.ourY - 14] },
  * wash() { yield .4; for (let k = 0; k < this.o.length; k++) { const q = this.o[k], [x, y] = this.pos(k), b = this.bk = { x: x - 4, y: y - 58, rot: 0 }; F.to(b, { rot: 2.1 }, .2, 'in'); yield .14; play('wash', { i: k }); for (let j = 0; j < 5; j++) { for (let i = 0; i < 9; i++) F.add({ x: x + F.rnd(-9, 9), y: y - 48 + F.rnd(-3, 3), vx: F.rnd(-12, 12), vy: F.rnd(40, 90), g: 420, dr: .4, d: F.rnd(.2, .34), c: F.pick([C.ice, C.b2, C.ice, C.b1]), w: 1, h: 3 }); yield .035 } for (let i = 0; i < 26; i++) F.add({ x: x + F.rnd(-10, 10), y: y - F.rnd(0, 26), vx: F.rnd(-80, 80), vy: F.rnd(-60, 10), g: 300, dr: 1.4, d: F.rnd(.25, .5), c: F.pick([C.ice, C.b1, C.r2, C.r1]), w: 2, h: 1 }); q.clean = 1; q.sx = 1.4; F.to(q, { sx: 1 }, .3, 'back'); q.up = 8; F.to(q, { up: 0 }, .3, 'bounce'); this.bk = null; if (q.c.t) { yield .1; F.star(x, y - 20, 14); F.text(R.TRAIT[q.c.t].name + '！', x, y - 40, C.yel, { d: 1 }); play('up', { i: 1, v: .7 }) } yield .22 } this.ok = 1 },
  main() { return this.sel >= 0 ? 'take' : null },
  act(id, d) { if (!this.ok || this.got) return; if (id === 'take' && this.sel >= 0) return this.pick(); if (id[0] === 'p') { const k = +id[1]; if (this.sel !== k) { this.sel = k; play('sel'); this.o[k].up = 5; F.to(this.o[k], { up: 0 }, .25, 'bounce') } } else if (id === 'all') M().wall() },
  pick() { this.got = 1; const q = this.o[this.sel], [x, y] = this.pos(this.sel); play('take'); q.up = 16; F.to(q, { up: 0 }, .4, 'bounce'); F.star(x, y - 20, 20); F.heart(x, y - 20, 4); F.text('归队！', x, y - 44, C.yel, { d: 1 }); this.o.forEach((p, k) => { if (k !== this.sel) { p.walk = 13; F.to(p, { dx: k < this.sel ? -160 : 160 }, .7, 'in', .25) } }); after(1.05, () => { R.take(this.r, q.c); if (this.r.stage === 'loot') { Store().set('run', this.r); this.deal() } else Flow.go() }) },
  draw() {
    const r = this.r, L = field(), W = L.W;
    this.o.forEach((q, k) => { const [x0, y] = this.pos(k), x = Math.round(x0 + q.dx), c = q.c; if (this.sel === k && !this.got) S.shadow(x, y, 20, 1); if (q.clean) S.draw(c, x, y, { t, up: q.up, sx: q.sx, walk: q.walk, face: this.sel === k ? 'happy' : q.walk ? 'scared' : '' }); else { S.draw({ r: c.r, foe: 1, id: c.id, k: 0 }, x, y, { t, face: 'hurt', nohand: 1 }); const h = S.BH[S.size(c.r)]; for (const j of [.35, .6]) D.line(x - 11, y - 4 - h * j + 1, x + 10, y - 4 - h * j - 1, 2, C.w4) } });
    lamp(); if (this.bk) D.spr('bucket', this.bk.x, this.bk.y, { rot: this.bk.rot, ay: 5, top: 1 });
    const more = R.picks(r) > 1; head(more ? '抓俘虏：再挑' + ['一', '两', '三', '四'][this.left - 1] + '个' : '抓俘虏：三个里挑一个', '洗掉黑漆，才看得见花色和本事');
    const pw = L.tall ? Math.min(70, Math.floor((W - 12) / 3)) : 92;
    this.o.forEach((q, k) => { if (!q.clean || q.walk) return; const [x, y] = this.pos(k), c = q.c, on = this.sel === k, X = x - (pw >> 1), Y = y + 8, tx = c.t ? R.TRAIT[c.t].text : '没本事，就是个兵', ls = D.wrap(tx, pw - 8), h = 32 + Math.max(L.tall ? 3 : 2, ls.length) * 12;
      if (on) { D.rect(X - 2, Y - 2, pw + 4, h + 4, C.yel, 1); arrow(x, y - tallOf(c.r) - 8) } UI.paper(X, Y, pw, h);
      const s = T.SU[c.s] + S.str(c.r); D.text(s, x, Y + 3, C[S.DARK[c.s]], 0, 1, .5); D.text(c.t ? R.TRAIT[c.t].name : '—', x, Y + 15, c.t ? C.c1 : C.p0, 0, 1, .5); ls.forEach((l, i) => D.text(l, x, Y + 28 + i * 12, c.t ? C.ink : C.w2, 0, 1, .5)); UI.area('p' + k, X, y - 56, pw, h + 64) });
    // 跟家里的牌搭不搭
    if (this.sel >= 0 && !this.got) { const c = this.o[this.sel].c, m = r.cards, same = m.filter(q => q.r === c.r).length, near = m.filter(q => Math.abs(q.r - c.r) === 1 || Math.abs(q.r - c.r) === 2).length, suit = m.filter(q => q.s === c.s || q.t === 4).length, y = L.tall ? L.H - 74 : L.H - 58; strip(y - 2, 16); segFit([['家里 同点 ', ' · 挨着的 ', ' · 同花 ', ' 张'], ['家里 同点 ', ' 挨着的 ', ' 同花 ', ''], ['同点 ', ' 挨着的 ', ' 同花 ', '']].map(g => [[g[0], C.gry], [same + '', same ? C.yel : C.wht], [g[1], C.gry], [near + '', near > 3 ? C.yel : C.wht], [g[2], C.gry], [suit + '', suit > 4 ? C.yel : C.wht], [g[3], C.gry]]), W / 2, y) }
    F.drawText(); const by = L.H - (L.tall ? 44 : 36); UI.button('take', W / 2 - 56, by, 112, 28, this.sel >= 0 ? '带走 ' + T.SU[this.o[this.sel].c.s] + S.str(this.o[this.sel].c.r) : '点一个', { off: this.sel < 0 || this.got || !this.ok, glow: 1 }); UI.button('all', W - 48, by + 4, 42, 22, '名册', { kind: 'dark' });
  },
});

// ==================== 拿牌换规矩：小丑和火堆 ====================
const JOKE = ['规矩是死的，牌是活的。烧几张活的，换一条死的？', '挑一条，再挑几张牌扔火里。烧了可就没了。', '嘿嘿，烧得好。规矩改了。', '不换？也行。火可不等人。'];
Scr.camp = screen({
  scene: () => 4,
  start(r) { enter(); music('camp'); this.r = r; this.ids = R.camp(r); this.sel = -1; this.pick = new Set(); this.walk = []; this.got = 0; this.mood = 'talk'; this.say = 0; this.u = 0; play('fire', { v: .5 }) },
  cards() { return this.r.cards.filter(c => c.r !== 13).sort(byRank) }, sum() { return this.r.cards.filter(c => this.pick.has(c.id)).reduce((n, c) => n + c.r, 0) }, cost() { return this.sel < 0 ? 0 : R.RULE[this.ids[this.sel]].cost },
  main() { return this.sel >= 0 && this.sum() >= this.cost() ? 'pay' : null },
  act(id) {
    if (this.got) { if (id === 'next' && this.got === 2) { play('ok'); Flow.go() } return }
    if (id[0] === 'r') { const k = +id[1]; this.sel = this.sel === k ? -1 : k; this.say = this.sel < 0 ? 0 : 1; this.mood = 'talk'; play('sel') } else if (id[0] === 'c') { const n = +id.slice(1); if (this.pick.has(n)) { this.pick.delete(n); play('back', { v: .6 }) } else if (this.sel < 0) { play('no'); this.say = 1 } else { this.pick.add(n); play('pick'); if (this.sum() >= this.cost()) { this.mood = 'grin'; play('phew', { v: .5 }) } } }
    else if (id === 'pay' && this.sel >= 0 && this.sum() >= this.cost()) { this.got = 1; seq.go(this.burn()) } else if (id === 'no') { play('back'); R.next(this.r); Flow.go() }
  },
  * burn() {
    const id = this.ids[this.sel], cs = this.cards().filter(c => this.pick.has(c.id)), L = M().L, p = root.Giants.campPos(L), y0 = L.tall ? L.H * .62 : L.H * .9; R.pay(this.r, id, cs.map(c => c.id)); this.mood = 'take'; this.rule = id;
    for (const c of cs) { const w = { c, x: L.W / 2 + F.rnd(-30, 30), y: y0, up: 0, sc: 1, melt: 0 }; this.walk.push(w); F.to(w, { x: p.fire[0] + F.rnd(-10, 10), y: p.fire[1] + 12 }, .75, 'lin'); after(.75, () => { F.to(w, { up: 22 }, .14, 'out'); after(.14, () => { F.to(w, { up: 0, y: p.fire[1], melt: 1 }, .2, 'in'); after(.18, () => { play('fire'); F.shake(3); F.ember(p.fire[0], p.fire[1] - 8, 16, 2); F.burst(p.fire[0], p.fire[1] - 8, 24, C.l2, .35); w.gone = 1 }) }) }); yield .28 }
    yield 1.25; play('rule'); F.shake(6); F.flash(90); for (let i = 0; i < 40; i++) F.ember(p.fire[0] + F.rnd(-14, 14), p.fire[1] - F.rnd(0, 20), 1, 3); this.mood = 'grin'; this.say = 2; this.got = 2;
  },
  draw() {
    const L = M().L, W = L.W, G = root.Giants, p = G.campPos(L); UI.begin(0); D.begin(M().bg); G.campDraw(t, L); G.joker(p.joker[0], p.joker[1], { t, mood: this.mood, u: this.u });
    for (const w of this.walk) if (!w.gone) S.draw(w.c, Math.round(w.x), Math.round(w.y), { t, walk: 12, up: w.up, melt: w.melt, face: 'happy' }); F.draw(); G.campLight(t, L); if (Math.random() < .3) F.ember(p.fire[0], p.fire[1] - 10, 1);
    const x0 = L.tall ? 4 : Math.round(W * .46), w = L.tall ? W - 8 : W - x0 - 6; head('拿牌换规矩');
    if (this.got) { if (this.got === 2) { const q = R.RULE[this.rule], y = L.tall ? Math.round(L.H * .52) : Math.round(L.H * .3), cx = Math.round(L.tall ? W / 2 : x0 + w / 2); D.dith(L.tall ? 0 : x0, y - 6, L.tall ? W : W - x0, 82, C.blk, .8, 1); D.spr('rule' + q.id, cx, y + 26, { top: 1, sc: 2 }); D.text(q.name, cx, y + 28, C.yel, C.blk, 2, .5); D.wrap(q.text, w - 20).forEach((l, i) => D.text(l, cx, y + 56 + i * 13, C.wht, C.blk, 1, .5)); UI.button('next', cx - 56, L.H - 40, 112, 28, '接着打', { glow: 1 }) } F.drawText(); return }
    const cs = this.cards(), per = Math.floor((w + 1) / 16), rows = Math.ceil(cs.length / per), tx = this.ids.map(id => D.wrap(R.RULE[id].text, w - 26)), rh = tx.map(l => 19 + l.length * 12), yb = L.H - 32, yc = yb - 8 - rows * 21; let y = yc - 19 - rh.reduce((a, b) => a + b);
    this.ids.forEach((id, k) => { const q = R.RULE[id], on = this.sel === k, h = rh[k]; if (on) D.rect(x0 - 1, y - 1, w + 2, h, C.yel, 1); UI.paper(x0, y, w, h - 2); D.spr('rule' + id, x0 + 11, y + 21, { top: 1 }); D.text(q.name, x0 + 21, y + 2, C.c1, 0); tx[k].forEach((l, i) => D.text(l, x0 + 21, y + 15 + i * 12, C.ink, 0)); const s = q.cost + ' 点牌', tw = D.tw(s); D.rect(x0 + w - tw - 9, y + 2, tw + 6, 12, on ? C.c1 : C.w2, 1); D.text(s, x0 + w - tw - 6, y + 2, C.g2, 0); UI.area('r' + k, x0, y, w, h - 1); y += h });
    const sm = this.sum(), co = this.cost(); D.dith(L.tall ? 0 : x0, yc - 17, L.tall ? W : W - x0, 15, C.blk, .8, 1); seg(this.sel < 0 ? [['先挑一条规矩，再挑扔进火里的牌', C.gry]] : [['扔进火里 ', C.gry], [sm + '', sm >= co ? C.grn : C.org], [' / ' + co + ' 点', C.wht], [sm > co ? '，多了 ' + (sm - co) : sm === co ? '，正好' : '', sm > co ? C.org : C.grn]], x0 + w / 2, yc - 16);
    cs.forEach((c, i) => { const x = x0 + (i % per) * 16 + Math.max(0, (w - Math.min(per, cs.length) * 16) >> 1), y = yc + Math.floor(i / per) * 21, on = this.pick.has(c.id); UI.mini(c, x, y + 2, { sel: on, off: this.sel < 0 }); UI.area('c' + c.id, x, y, 15, 19, .5) });
    UI.button('pay', x0 + w - Math.min(112, w * .5), yb, Math.min(112, w * .5), 26, '扔进火里', { off: this.sel < 0 || sm < co, glow: 1 }); UI.button('no', x0, yb + 2, 64, 22, '不换', { kind: 'dark' });
    UI.bubble(JOKE[this.say], 6, 25, L.tall ? W - 12 : x0 - 14, cl(p.joker[0], 20, (L.tall ? W : x0) - 24));
    F.drawText();
  },
});

// ==================== 加冕：一张 Q 变成老K ====================
Scr.crown = screen({
  scene: () => 3,
  start(r) { enter(); music('win'); this.r = r; this.q = r.cards.filter(c => c.r === 12).map(c => ({ c, up: 0 })); this.sel = this.q.length === 1 ? 0 : -1; this.got = 0; this.cr = null },
  main() { return this.got === 2 ? 'next' : this.sel >= 0 ? 'crown' : null },
  act(id) { if (id === 'next' && this.got === 2) { play('ok'); Flow.go() } if (this.got) return; if (id[0] === 'q') { this.sel = +id.slice(1); play('sel') } else if (id === 'crown' && this.sel >= 0) { this.got = 1; seq.go(this.go()) } else if (id === 'skip') { this.r.nocrown = 1; Flow.go() } },
  * go() { const q = this.q[this.sel]; this.cr = { x: q.x, y: -20 }; F.to(this.cr, { y: q.y - 46 }, .7, 'bounce'); yield .45; play('crown'); F.shake(6); F.flash(140); F.star(q.x, q.y - 30, 40); F.burst(q.x, q.y - 24, 46, C.g2, .5, 14); this.cr = null; R.crown(this.r, q.c.id); q.c = this.r.cards.find(c => c.id === q.c.id); q.up = 16; F.to(q, { up: 0 }, .5, 'bounce'); Store().set('run', this.r); yield .8; this.got = 2 },
  draw() {
    const L = field(), W = L.W, n = this.q.length, y = L.ourY;
    this.q.forEach((q, k) => { q.x = n < 6 ? L.lx[STAND[n][k]] : Math.round(W / 2 + (k - (n - 1) / 2) * (W - 20) / n); q.y = y; if (this.got && k !== this.sel) return; S.draw(q.c, q.x, y, { t, up: q.up, face: this.got === 2 ? 'happy' : this.sel === k ? 'fierce' : '' }); if (!this.got) UI.area('q' + k, q.x - 20, y - 54, 40, 62) });
    lamp(); if (this.sel >= 0 && !this.got) { const q = this.q[this.sel]; arrow(q.x, y - tallOf(12) - 8) } if (this.cr) D.spr('crown', this.cr.x, Math.round(this.cr.y), { top: 1, map: S.SUIT[this.q[this.sel].c.s] });
    head('梅花A 倒了！', '挑一张 Q，戴上他的皇冠，当新老K'); D.text(this.got === 2 ? T.name(this.q[this.sel].c) + ' 登基了！' : this.sel >= 0 ? '就他：' + T.SU[this.q[this.sel].c.s] + 'Q' : '点一张 Q', W / 2, y + 16, C.yel, C.blk, 1, .5); F.drawText();
    if (this.got === 2) UI.button('next', W / 2 - 56, L.H - 40, 112, 28, '接着走', { glow: 1 }); else UI.button('crown', W / 2 - 56, L.H - 40, 112, 28, '加冕', { kind: 'gold', off: this.sel < 0 || this.got, glow: 1 });
  },
});

// ==================== 结尾 ====================
Scr.end = screen({
  scene: () => 5,
  start(r) { enter(); music('win'); this.r = r; this.top = r.dead.filter(d => d.how !== 'fire').sort((a, b) => b.r - a.r || b.up - a.up).slice(0, 5); this.sit = this.top.map(() => ({ up: 60, a: 0 })); this.team = r.cards.slice().sort((a, b) => b.r - a.r); seq.go(this.show()) },
  * show() { yield 1; for (const s of this.sit) { s.a = 1; F.to(s, { up: 0 }, .3, 'in'); yield .3; play('drop', { p: .7 }); F.shake(2); yield .2 } yield .3; this.eye = 1; play('roar', { v: .5, p: .7 }); F.shake(4) },
  main() { return 'again' }, act(id) { if (id === 'again') { play('go'); Flow.fresh() } else if (id === 'home') { play('ok'); M().go(Scr.title) } else if (id === 'wall') M().wall() },
  draw() {
    const r = this.r, L = M().L, W = L.W, G = root.Giants, p = G.thronePos(L); UI.begin(0); D.begin(M().bg); G.throneDraw(t, L); G.spade(p.boss[0], p.boss[1], { t, u: this.eye ? 1 : 0 });
    this.top.forEach((c, k) => { const s = this.sit[k], q = p.chairs[[2, 1, 3, 0, 4][k]]; if (s.a) S.draw(c, Math.round(q[0]), Math.round(q[1]), { t, up: s.up, map: DEADMAP, face: 'dead', nohand: 1, noshadow: 1 }) });
    const tall = L.tall, my = tall ? Math.round(L.H * .66) : L.H - 48, n = this.team.length, gp = tall ? 34 : 46, tot = n * gp + W * .3; this.team.forEach((c, k) => { const x = ((t * 26 - k * gp) % tot + tot) % tot - 30; if (x < W + 30) S.draw(c, Math.round(x), my, { t, walk: 9, face: c.r === 13 ? 'fierce' : 'happy' }) });
    F.draw(); G.throneLight(t, L); D.glow(W / 2, my - 10, W * .7, 130, .5);
    head('第一章，打过了！', tall ? '死得最大的五张，坐到黑桃A 身边去了' : '死得最大的五张，坐到黑桃A 身边去了。第二章还没做，能打到这儿算你狠', C.yel);
    const ks = r.cards.filter(c => c.r === 13).length, s = r.stat, y = tall ? my + 10 : L.H - 40, x = tall ? W / 2 : 10, al = tall ? .5 : 0; strip(y, tall ? 58 : 40, .75);
    seg([['活着 ', C.gry], [n + '', C.grn], ['，死了 ', C.gry], [r.dead.length + '', C.hl], ['，老K 剩 ', C.gry], [ks + '', C.yel], [' 个', C.gry]], x, y + 4, al); seg([['砍倒' + (s.kill || 0), C.wht], [' 顺子' + (s.run || 0), C.wht], [' 同花' + (s.flush || 0), C.wht], [' 救回老K ' + (s.save || 0) + ' 次', C.wht]], x, y + 19, al); if (tall) D.text('第二章还没做。能打到这儿，算你狠。', W / 2, y + 37, C.org, C.blk, 1, .5);
    UI.button('again', tall ? W / 2 - 56 : W - 122, L.H - 36, 112, 28, '再打一局', { glow: 1 }); UI.button('wall', tall ? W - 50 : W - 174, L.H - 33, 44, 22, '名册', { kind: 'dark' }); UI.button('home', tall ? 6 : W - 224, L.H - 33, 44, 22, '开头', { kind: 'dark' });
  },
});
// 坐到黑桃A 身边的死牌：发青
const DEADMAP = new Uint8Array(256); { const lv = [[0, C.n0], [40, C.n2], [80, C.n3], [120, C.m1], [170, C.m2], [225, C.ice]]; root.ART.K.forEach((k, i) => { const h = root.ART.PAL[k][1], v = [1, 3, 5].reduce((a, j, q) => a + parseInt(h.slice(j, j + 2), 16) * [.3, .59, .11][q], 0); let c = C.n0; for (const [a, b] of lv) if (v >= a) c = b; DEADMAP[i + 1] = c }) }

// ==================== 输了 ====================
Scr.lose = screen({
  scene: r => r.f, blown: r => r.f === 3 ? 1 : 0, // 梅花A 吹灭了蜡烛，输了就一直黑着
 
  start(r) { enter(); music('lose'); this.r = r; this.ks = r.dead.filter(d => d.r === 13).slice(-6).map((d, k) => ({ d, y: -40 - k * 30, vy: 0, rot: F.rnd(-2, 2) })); this.tip = T.TIPS[Math.random() * T.TIPS.length | 0] },
  run(dt) { const L = M().L, g = Math.round(L.H * .44); this.ks.forEach((k, i) => { if (t < .4 + i * .25) return; k.vy += 420 * dt; k.y += k.vy * dt; if (k.y > g) { k.y = g; if (k.vy > 60) play('drop', { v: .5, p: 1.6 }); k.vy *= -.4; k.rot *= .5; if (Math.abs(k.vy) < 24) { k.vy = 0; k.rot = (i % 2 ? -.35 : .3) } } }) },
  main() { return 'again' }, act(id) { if (id === 'again') { play('go'); Flow.fresh() } else if (id === 'home') { play('ok'); M().go(Scr.title) } else if (id === 'wall') M().wall() },
  draw() {
    const r = this.r, L = field(), W = L.W, g = Math.round(L.H * .44), n = this.ks.length; this.ks.forEach((k, i) => { const x = Math.round(W / 2 + (i - (n - 1) / 2) * Math.min(40, (W - 30) / n)); if (k.y > -30) { S.shadow(x, g + 1, 9, .8); D.spr('crown', x, Math.round(k.y), { rot: k.rot, map: S.SUIT[k.d.s] }) } });
    F.draw(); D.glow(W / 2, g - 6, W * .42, 175, .55); D.dith(0, 0, W, Math.round(L.H * .2), C.blk, .6, 1);
    const w = T.FIGHT[r.f], s = r.stat; D.text('老K 都没了', W / 2, Math.round(L.H * .2), C.red, C.blk, 2, .5); const y = Math.round(L.H * .5) + 8; strip(y - 2, 46, .75); seg([['倒在 ', C.gry], [w.h + '·' + w.n, C.yel], ['，第 ' + r.where + ' 回合', C.gry]], W / 2, y); segFit([['砍倒 ', ' 个 · 死了 ', ' 张 · 顺子 ', ' 次'], ['砍倒 ', ' 死了 ', ' 顺子 ', '']].map(g => [[g[0] + (s.kill || 0) + g[1] + r.dead.length + g[2] + (s.run || 0) + g[3], C.wht]]), W / 2, y + 14); if (L.tall) { const ls = D.wrap(this.tip, W - 60); ls.forEach((l, i) => D.text(l, W / 2, y + 56 + i * 13, C.p0, C.blk, 1, .5)) } else D.text(this.tip, W / 2, y + 28, C.p0, C.blk, 1, .5);
    UI.button('again', W / 2 - 56, L.H - 40, 112, 30, '再来一局', { glow: 1 }); UI.button('home', 6, L.H - 36, 44, 22, '开头', { kind: 'dark' }); UI.button('wall', W - 50, L.H - 36, 44, 22, '名册', { kind: 'dark' });
  },
});

// ==================== 盖在上面的两页：名册、规则 ====================
// 一页内容切成一块一块往下排，太长就拖着看
const page = o => screen({
  start() { this.sy = 0; this.t0 = 0; this.items = this.list(); play('flip') }, scroll(d) { this.sy = cl(this.sy + d, 0, Math.max(0, this.th - this.vh)) }, fit() { this.items = this.list() }, tick() {}, key() { M().close() }, act(id) { play('back'); M().close() },
  up(x, y) { const was = this.pd; UI.press(null); if (was < 6) this.act('x') },
  draw() { const L = M().L, W = L.W, H = L.H, x = L.tall ? 5 : Math.max(5, (W - 470) >> 1), w = W - x * 2, y0 = 27, y1 = H - 24; D.rect(0, 0, W, H, C.blk, 1); this.vh = y1 - y0; let y = y0 - this.sy; for (const q of this.items) { if (y + q.h > y0 - 40 && y < y1 + 10) q.d(x, y, w); y += q.h } this.th = y + this.sy - y0; D.rect(0, 0, W, y0 - 3, C.blk, 1); D.rect(0, y0 - 3, W, 1, C.g0, 1); D.text(this.name(), W / 2, 6, C.yel, 0, 1, .5); D.rect(0, y1, W, H - y1, C.blk, 1); D.rect(0, y1, W, 1, C.g0, 1); D.text(this.th > this.vh + 2 ? '上下拖着看，点一下关上' : '点一下关上', W / 2, y1 + 6, C.gry, 0, 1, .5); if (this.th > this.vh + 2) { const h = Math.max(14, this.vh * this.vh / this.th); D.rect(W - 3, y0 + (this.vh - h) * this.sy / (this.th - this.vh), 2, h, C.ln, 1) } UI.area('x', 0, 0, W, H) },
  ...o,
});
const HOW = d => d.how === 'fire' ? '扔进火里换了规矩' : d.how === 'subst' ? '替老K 死了' : d.how === 'gone' ? '倒下，没人来拖' : (d.by ? '被 ' + S.str(d.by) : '被梅花A') + (d.how === 'bite' ? ' 咬死在牌堆里' : ' 砍死');
Scr.wall = page({
  name() { const r = M().run; return '名册：活着 ' + (this.alive || r.cards.length) + '，死了 ' + this.nd },
  list() {
    const L = M().L, w = (L.tall ? L.W : Math.min(L.W, 480)) - 10, r = M().run, B = M().cur === Scr.fight ? root.Battle.B : null, out = [], per = Math.floor(w / 16);
    const group = (nm, cs, c) => { if (!cs.length) return; cs = cs.slice().sort(byRank); out.push({ h: 16, d: (x, y) => D.text(nm + ' ' + cs.length + ' 张', x + 2, y + 2, c, C.blk) }); const rows = Math.ceil(cs.length / per); out.push({ h: rows * 20 + 4, d: (x, y) => cs.forEach((q, i) => UI.mini(q, x + (i % per) * 16 + 1, y + Math.floor(i / per) * 20)) }) };
    const dead = r.dead.slice(); if (B) { B.c.forEach(c => { if (c.w === 'dead') dead.push({ ...c, f: r.f }) }); const g = k => B.c.filter(c => c.w === k); group('牌堆里（先后不知道）', g('deck'), C.wht); group('在手里', g('hand'), C.grn); group('在场上', g('lane').concat(g('lie')), C.yel); group('歇着', g('rest'), C.ice); this.alive = B.c.filter(c => c.w !== 'dead').length } else { this.alive = r.cards.length; for (let s = 0; s < 4; s++) group(T.SN[s], r.cards.filter(c => c.s === s), C[S.TINT[s]]) }
    const tr = (B ? B.c.filter(c => c.w !== 'dead') : r.cards).filter(c => c.t); if (tr.length) { out.push({ h: 16, d: (x, y) => D.text('有本事的', x + 2, y + 2, C.org, C.blk) }); for (const c of tr.slice().sort(byRank)) { const ls = D.wrap(R.TRAIT[c.t].name + '：' + R.TRAIT[c.t].text, w - 40); out.push({ h: ls.length * 13 + 2, d: (x, y) => { D.text(T.name(c), x + 4, y + 1, C[S.TINT[c.s]], C.blk); ls.forEach((l, i) => D.text(l, x + 33, y + 1 + i * 13, C.wht, C.blk)) } }) } }
    for (const id of r.rules) { const q = R.RULE[id], ls = D.wrap(q.text, w - 28); out.push({ h: 21 + ls.length * 13, d: (x, y) => { D.spr('rule' + id, x + 10, y + 22, { top: 1 }); D.text('改过的规矩：' + q.name, x + 22, y + 4, C.yel, C.blk); ls.forEach((l, i) => D.text(l, x + 22, y + 17 + i * 13, C.wht, C.blk)) } }) }
    this.nd = dead.length; out.push({ h: 20, d: (x, y) => { D.text(dead.length ? '永远没了的' : '还没人死。', x + 2, y + 5, dead.length ? C.hl : C.grn, C.blk) } });
    for (const d of dead.reverse()) out.push({ h: 21, d: (x, y) => { UI.mini(d, x + 3, y + 1, { dead: 1 }); D.text(T.FIGHT[d.f].h + '，' + HOW(d), x + 24, y + 4, d.r === 13 ? C.hl : C.gry, C.blk) } }); return out;
  },
});
Scr.help = page({
  name: () => '规则',
  list() { const L = M().L, w = (L.tall ? L.W : Math.min(L.W, 480)) - 10, out = [], r = M().run; const add = (a, b, c) => { const ls = D.wrap(b, w - 40); out.push({ h: ls.length * 13 + 6, d: (x, y) => { D.text(a, x + 2, y + 2, c, C.blk); ls.forEach((l, i) => D.text(l, x + 36, y + 2 + i * 13, C.wht, C.blk)) } }) }; out.push({ h: 4, d() {} }); for (const [a, b] of T.RULES) add(a, b, C.yel); if (r) for (const id of r.rules) add(R.RULE[id].name, '（改过的）' + R.RULE[id].text, C.org); return out },
});
})(window);
