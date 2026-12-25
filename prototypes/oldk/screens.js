'use strict';
// 打仗以外的画面：开头、收拾战场、抓俘虏、给老K 挑本事、抢金本事、挑桌子、加冕、结尾、输了，还有随时能翻的名册和规则。小件都在 cards.js。
(function (root) {
const D = root.Draw, C = D.C, S = root.Soldier, F = root.Fx, T = root.Txt, UI = root.UI, R = root.Rules, Store = () => root.Store, M = () => root.Main;
const { pin, wood, DEADMAP, DIM, torn, twice, big, bigImg, lines, plate, sign, head, seg, segW, fitting, chalk, tallOf, arrow, STAND, byRank, hole, abCard, abBack, abH, kings, KH } = root.Cards;
const play = (n, o) => root.Snd && root.Snd.play(n, o), music = m => root.Snd && root.Snd.music(m), cl = F.cl, rd = Math.round;
let t = 0, seq = F.seq(), later = []; const fires = [];
const after = (d, f) => later.push({ d, f });

// 一个画面：按下和抬起在同一样东西上才算点中
const screen = o => ({
  down(x, y) { const h = UI.at(x, y); if (h) UI.press(h.id); this.py = y; this.pd = 0 },
  move(x, y, on) { const h = UI.at(x, y); UI.hover(h ? h.id : null); if (on && this.scroll) { const d = y - this.py; this.pd += Math.abs(d); this.py = y; if (this.pd > 5) { UI.press(null); this.scroll(-d) } } },
  up(x, y) { const id = UI.downId, h = UI.at(x, y); UI.press(null); if (id && h && h.id === id) this.act(id, h.data, x, y) },
  key(k) { if ((k === 'Enter' || k === ' ') && this.main) { const m = this.main(); if (m) this.act(m) } },
  tick(dt) { tick(dt); this.run && this.run(dt) }, act() {}, ...o,
});
function tick(dt) { dt = F.tick(dt); t += dt; seq.tick(dt); for (const q of later) { q.d -= dt; if (q.d <= 0) { q.done = 1; q.f() } } later = later.filter(q => !q.done) }
// 键盘挑东西：左右键挪一个，数字键直接点；没按对就是 -1
const step = (k, i, n) => k === 'ArrowRight' ? (i + 1) % n : k === 'ArrowLeft' ? (i < 1 ? n : i) - 1 : k >= '1' && k <= String(n) && k.length === 1 ? k - 1 : -1;
const SURE = 2.2; // 问过“真的？”以后头 0.4 秒不认：手滑连点两下，不能算答应了
const enter = () => { t = 0; F.clear(); later = []; seq.stop(); UI.press(null) };
// 拿眼下搭好的牌桌当底
const field = () => { const L = M().F; UI.begin(0); D.begin(M().bg); root.Scene.back(M().si, t, L, { blown: M().blown }); return L };
const lamp = () => { const L = M().L, i = M().si, st = { blown: M().blown }; root.Scene.front(i, t, L, st); F.draw(); root.Scene.light(i, t, L, st) };

// ==================== 一局从头到尾 ====================
const Flow = root.Flow = {
  fresh() { M().run = R.newRun(Math.random() * 4294967296 >>> 0, { first: !Store().get('done1', 0) }); Flow.go() },
  // 存档缺了东西、是老版本留下的：就当没有
  saved() {
    const r = Store().get('run', null), has = Array.isArray, ok = c => c && c.id != null && c.r >= 2 && [0, 1, 2, 3].includes(c.s) && (!R.isK(c) || has(c.ab));
    if (!r || r.v !== 2 || ![0, 1, 2, 3].includes(r.f) || !['learn', 'fight', 'loot', 'raid', 'table', 'end'].includes(r.stage) || !['cards', 'dead', 'loot', 'gold'].every(k => has(r[k])) || !r.stat || !r.cards.every(ok) || !r.cards.some(R.isK)) return null;
    if (r.stage === 'fight' && !r.table || r.stage === 'raid' && !(r.raid && has(r.raid.gold)) || r.after && !(has(r.after.ups) && has(r.after.dead) && r.after.ups.every(u => r.cards.some(c => c.id === u.id)))) return null;
    return r.stage !== 'end' || r.won ? r : null; // 打赢了的，看过结尾才算完
  },
  // 该上哪一屏。没人可抓（最后一场）就直接往下走
  go() { const r = M().run; if (r.stage === 'loot' && !r.after && (!R.picks(r) || !R.offer(r).length)) R.next(r); Store().set('run', r); M().go(r.after ? Scr.after : r.stage !== 'end' ? Scr[r.stage] : !r.won ? Scr.lose : R.heirs(r).length ? Scr.crown : Scr.end, r) },
  done(how, B) {
    const r = M().run, q = R.finish(r, B); r.after = how === 'won' ? { ups: q.ups, dead: q.dead } : null; r.where = B.rnd; if (how === 'won') Store().set('done1', 1);
    const b = Store().get('best', { f: 0, wins: 0, dead: 99 }); b.f = Math.max(b.f, r.f + (how === 'won' ? 1 : 0)); if (r.won) { b.wins++; b.dead = Math.min(b.dead, fell(r)) } Store().set('best', b); Store().set('run', r);
  },
};
const fell = r => r.dead.length; // 死了几张
const Scr = root.Screens = {};
Scr.fight = { scene: r => r.f, start(r) { t = 0; root.Battle.start(r, Flow.done, Flow.go) }, tick: dt => root.Battle.tick(dt), draw: () => root.Battle.draw(), down: (x, y, k) => root.Battle.down(x, y, k), move: (x, y, on) => root.Battle.move(x, y, on), up: (x, y) => root.Battle.up(x, y), fit: () => root.Battle.fit(), key: k => root.Battle.key(k) };

// ==================== 开头 ====================
const BOAST = ['谁敢动我脑袋？', '受伤了？来，绑一绑。', '天塌下来，我扛着。', '发牌，发牌！手痒了。'];
const LAND = i => .5 + i * .13; // 标题第 i 个字几时砸到桌上，第四个是皇冠
Scr.title = screen({
  scene: () => 0,
  start() { enter(); music('title'); this.sv = Flow.saved(); this.best = Store().get('best', null); this.k = [0, 0, 0, 0].map(() => ({ up: 0 })); this.say = null; this.hit = 0; this.sure = 0; this.cu = -1 },
  run(dt) {
    while (this.hit < 5 && t > LAND(this.hit)) { F.shake(this.hit === 4 ? 4 : 2); if (this.hit === 4 && this.gem) F.star(this.gem[0], this.gem[1], 22); this.hit++ }
    if (this.sure > 0) this.sure -= dt; if (this.say && (this.say.t += dt) > 2.4) this.say = null; if (t > 1.4 && Math.random() < dt * .5) { const a = this.k[Math.random() * 4 | 0]; if (!a.up) { a.up = 6; F.to(a, { up: 0 }, .35, 'bounce') } }
  },
  main() { return this.sv && this.cu !== 1 ? 'cont' : 'new' },
  key(k) { if (this.sv && k.startsWith('Arrow')) { this.cu = this.cu === 1 ? 0 : k === 'ArrowLeft' ? 0 : 1; play('sel') } else if ((k === 'Enter' || k === ' ')) this.act(this.main()) }, // 有存档时，方向键在两个按钮之间换
  more: sv => sv.won ? R.heirs(sv).length ? '去加冕' : '看结尾' : '接着打·' + T.FIGHT[sv.stage === 'fight' || !sv.table ? sv.f : Math.min(3, sv.f + 1)].h, // 存着的那一局，接下来是什么
  act(id, d) { if (id === 'new') { if (this.sure > SURE) return; if (this.sv && !(this.sure > 0)) { this.sure = 2.6; play('sel'); return } play('go'); Flow.fresh() } else if (id === 'cont') { play('go'); M().run = this.sv; Flow.go() } else if (id === 'help') M().help(); else if (id === 'mute') M().mute(); else if (id.startsWith('k')) { const s = +id[1]; this.say = { s, t: 0 }; this.k[s].up = 12; F.to(this.k[s], { up: 0 }, .4, 'bounce'); play('stand', { p: 1 - s * .06 }) } },
  draw() {
    const L = field(), W = L.W, H = L.H, tall = L.tall, kx = s => L.lx[[0, 1, 3, 4][s]], fy = L.backY + (tall ? 12 : 9), bw = tall ? Math.min(30, W / 9.4) : 32;
    // 下半屏从上往下：标题、一句话、按钮、最好的一次。屏幕高就松快点，矮就用小一号的字
    const b = this.best, sv = this.sv, tip = b && (b.f || b.wins) ? (b.wins ? '打过第一章 ' + b.wins + ' 次，最少死 ' + b.dead + ' 张' : '最远打到' + T.FIGHT[Math.min(3, b.f)].h) : !Store().ok ? '这个浏览器记不住进度，关了就没了' : '';
    const rest = H - L.plateY, bigger = W >= 202 && rest >= (tall ? 152 : 138), k = bigger ? 'logo' : 'logos', lh = LOGO[k].h, two = tall && (rest >= 178 || W < 246), sh = two ? 34 : 14;
    let ly, sy, by, bh, y0 = L.ourY;
    if (tall) { bh = rest < 140 ? 28 : 30; const ex = Math.max(0, rest - 10 - lh - 5 - sh - 6 - bh - (tip ? 19 : 4)); ly = L.plateY + 10 + Math.min(24, ex * .34); sy = ly + lh + 5 + Math.min(9, ex * .14); by = sy + sh + 6 + Math.min(24, ex * .3) }
    else { bh = H < 256 ? 24 : H < 300 ? 26 : 28; by = H - bh - 5; ly = L.plateY + (bigger ? cl(rest - 128, 8, 20) : cl(rest - 96, 5, 16)); const up = Math.max(0, ly + lh + 21 - by); ly -= up; y0 -= up; sy = (ly + lh + by) / 2 - 6 } // 横屏矮：标题和四个老K 一起往上提，那行字上下都空得出来
    ly = rd(ly); sy = rd(sy); by = rd(by); y0 = rd(y0);
    for (let i = 0; i < 9; i++) { const x = W / 2 + (i - 4) * bw + ((i * 37) % 7) - 3, r = [4, 8, 3, 10, 6, 9, 2, 7, 5][i], q = S.draw({ r, foe: 1, id: i * 3 + 1 }, rd(x), fy + (i % 3) * 5, { t, walk: 5 }); if (q.fire) { S.flame(q.fire[0], q.fire[1], t + i, 1); fires.push(q.fire) } }
    for (let s = 0; s < 4; s++) { const x = kx(s), u = cl((t - .15 - s * .1) * 3, 0, 1), up = this.k[s].up + (1 - F.EASE.bounce(u)) * 60; if (u > 0) S.draw({ r: 13, s, id: s }, x, y0, { t, up, face: this.say && this.say.s === s ? 'fierce' : '' }); UI.area('k' + s, x - 20, y0 - 50, 40, 54) }
    lamp(); for (const f of fires) D.glow(f[0], f[1], 26, 180); fires.length = 0; D.glow(W / 2, ly + lh / 2, 128, 120, .55);
    this.gem = logo(W / 2, ly, k);
    if (t > .75) { const a = '打出去的牌站起来当兵', z = '死了，就永远少一张'; if (two) { D.text(a, W / 2, sy, C.wht, C.blk, 1, .5); ribbon(z, W / 2, sy + 16) } else if (by - ly - lh > 25) ribbon(a + '，死了就永远少一张', W / 2, sy - 2); else D.text(a + '，死了就永远少一张', W / 2, sy, C.wht, C.blk, 1, .5) }
    if (this.say) { const w = Math.min(W - 16, D.tw(BOAST[this.say.s]) + 14), x = kx(this.say.s); UI.bubble(BOAST[this.say.s], cl(rd(x - w / 2), 4, W - w - 4), y0 - 80, w, x) }
    if (sv) { const a = tall && W < 214 ? 112 : 124, z = tall ? 66 : 80, x = rd((W - a - z - 8) / 2); if (this.cu >= 0) { const [X, Y, w, h] = this.cu ? [x + a + 8, by + 3, z, bh - 6] : [x, by, a, bh]; D.rect(X - 2, Y - 1, w + 4, h + 5, C.yel, 1); D.rect(X - 1, Y - 2, w + 2, h + 7, C.yel, 1) } UI.button('cont', x, by, a, bh, this.more(sv), { glow: 1 }); UI.button('new', x + a + 8, by + 3, z, bh - 6, this.sure > 0 ? '真重来？' : '重新来', this.sure > 0 ? {} : { kind: 'dark' }) } else UI.button('new', W / 2 - 60, by, 120, bh, '开打', { glow: 1 });
    if (tip) { if (tall) D.text(tip, W / 2, Math.min(H - 14, by + bh + 7), C.p0, C.blk, 1, .5); else tip.split('，').forEach((l, i, a) => D.text(l, 8, H - 15 - (a.length - 1 - i) * 14, C.p0, C.blk)) }
    UI.icons(W - 38, 4);
  },
});
// 大字标题“老K别死”：art-src/big.js 里一格一格画的，两号大小。at＝每个字的左上角，最后一个是扣在 K 上的皇冠
const LOGO = { logo: { w: 199, h: 61, at: [[-3, -3], [48, -1], [93, -2], [146, -3], [49, -24]] }, logos: { w: 161, h: 50, at: [[-3, -3], [38, -1], [75, -2], [118, -3], [39, -19]] } };
const SHINE = D.swap({ g2: 'wht', yel: 'l3', g1: 'g2', or2: 'yel', di: 'or2', l3: 'wht', w1: 'w2', w0: 'w1', xr5: 'wht', xr4: 'xr5', c2: 'xr5', red: 'xr4', he: 'c2', c1: 'red', c0: 'c1', dred: 'c1', xr0: 'c0' });
function logo(cx, y, k) {
  const q = LOGO[k], g = M().L.W < 212 && k === 'logo' ? 1 : 0, X = rd(cx - (q.w - g * 3) / 2), kick = t % 5.4 - 4.9, hop = kick > 0 ? rd(Math.sin(kick * 6.28) * 5) : 0; let gem;
  q.at.forEach(([dx, dy], i) => {
    const u = cl(1 - (LAND(i) - t) / .24, 0, 1), v = t - LAND(i); if (u <= 0) return; // 从上头砸下来，弹一下，然后一直轻轻晃
    const up = u < 1 ? (1 - u * u) * 110 : v < .2 ? Math.sin(v / .2 * 3.14) * 5 : i === 4 ? hop : 0, sway = v > .5 ? Math.sin((i === 4 ? 1 : i) * 1.4 + t * 2.1) * 1.2 : 0;
    const x = X + dx - g * (i === 4 ? 1 : i), yy = rd(y + dy + sway) - rd(up); pin(k + i, x, yy, { sc: 4 }); if (i === 4) gem = [x + D.mas(k + 4).w * 2, yy + 12];
  });
  // 隔几秒一道亮光斜着扫过去
  const s = (t - 1.7) % 4.6; if (s > 0 && s < .75) { const { T: P } = D.raw(), W = D.W, x0 = X - 34 + (q.w + 74) * s / .75, y0 = y - 24, y1 = Math.min(D.H, y + q.h); for (let j = Math.max(0, y0); j < y1; j++) { const a = rd(x0 - (j - y0) * .55); for (let i = 0; i < 15; i++) { if (i > 9 && i < 13) continue; const x = a + i; if (x >= 0 && x < W) { const o = j * W + x; P[o] = SHINE[P[o]] } } } }
  return gem;
}
// 红绸带：两头折到后面
const ribbon = (s, x, y) => { const w = D.tw(s) + 40; pin(D.make('scrib' + w, w, 22, p => { for (let y = 0; y < 22; y++) for (let x = 0; x < w; x++) { const e = Math.min(x, w - 1 - x), j = y - 5; if (e < 14 && j >= 0 && j < 17) { const v = Math.abs(j - 8), n = Math.max(0, 6 - rd(v * .75)); if (e >= n) p(x, y, e === n || e < n + 1 || j === 0 || j === 16 ? C.ink : e > 9 && j > 0 ? C.xr0 : j === 1 ? C.c1 : C.c0) } if (e >= 9 && y < 17) p(x, y, e === 9 || y === 0 || y === 16 ? C.ink : y === 1 ? C.c2 : y === 15 ? C.c0 : C.c1) } }), rd(x - w / 2), y); D.text(s, x, y + 3, C.p2, 0, 1, .5) };

// ==================== 收拾战场：谁升点、谁没了 ====================
Scr.after = screen({
  scene: r => r.f,
  start(r) {
    enter(); music('win'); this.r = r; const by = id => r.cards.find(c => c.id === id); this.ups = r.after.ups.slice().sort((a, b) => a.to - b.to || a.from - b.from).map(u => ({ c: { ...by(u.id), r: u.from, up: (by(u.id).up || 0) - (u.to - u.from) }, from: u.from, to: u.to, up: 40, a: 0 })); this.dead = r.after.dead.slice().sort(byRank);
    // 没人升点：活下来的站出来高兴一下，老K 在前，最多五个
    this.skip = 0; this.crew = this.ups.length ? [] : r.cards.slice().sort((a, b) => b.r - a.r || a.s - b.s).slice(0, 5).map(c => ({ c, up: 40, a: 0 })); this.ok = 0; seq.go(this.roll());
  },
  * roll() {
    const all = this.ups.concat(this.crew), tot = this.ups.reduce((s, u) => s + u.to - u.from, 0), gap = Math.min(.3, 3.6 / tot); yield .25; for (const u of all) { u.a = 1; F.to(u, { up: 0 }, .22, 'in'); play('stand'); yield Math.min(.07, .8 / all.length) } yield .3; for (const u of this.crew) u.new = 1;
    for (const u of this.ups) { for (let k = u.from + 1; k <= u.to; k++) { u.c.r = k; u.c.up++; u.up = 14; u.new = 1; F.to(u, { up: 0 }, .32, 'bounce'); play('up', { i: k - u.from }); F.star(u.x, u.y - 26, 12); F.text('+1', u.x + 12, u.y - 34, C.yel, { num: 1 }); yield gap } } this.ok = 1;
  },
  run(dt) { if (this.crew.length && this.ok && Math.random() < dt * 2.4) { const u = F.pick(this.crew); F.star(u.x + F.rnd(-12, 12), u.y - 44, 4) } },
  main() { return 'go' }, act(id) { if (id === 'mute') return M().mute(); if (id === 'help') return M().help(); if (id === 'go') { if (!this.ok) { seq.stop(); for (const u of this.ups.concat(this.crew)) { F.kill(u); u.a = u.new = 1; u.up = 0; if (u.to) { u.c.up += u.to - u.c.r; u.c.r = u.to } } this.ok = 1; this.skip = t + .5; return } if (t < this.skip) return; play('ok'); delete this.r.after; Flow.go() } },
  draw() {
    const r = this.r, L = field(), W = L.W, tall = L.tall, n = this.ups.length, m = this.crew.length;
    // 升点的：十个以内站在圈里，前后两排；再多就肩并肩挤成两排，脚下只写加了几点
    const mob = n > 10, per = mob ? Math.ceil(n / 2) : 5, step = (L.lx[4] - L.lx[0] + L.lw * .2) / (per - 1), back = L.ourY - L.foeY;
    this.ups.forEach((u, k) => { const row = Math.floor(k / per), i = k % per, m = Math.min(per, n - row * per); u.x = mob ? rd(L.lx[2] + (i - (m - 1) / 2) * step) : L.lx[STAND[m][i]]; u.y = L.ourY - row * back - (mob ? (i % 2) * 6 : 0) });
    this.ups.slice().sort((a, b) => a.y - b.y).forEach(u => { if (u.a) S.draw(u.c, u.x, u.y, { t, up: u.up, face: u.new ? 'happy' : '' }) });
    this.crew.forEach((u, k) => { u.x = L.lx[STAND[m][k]]; u.y = L.ourY; if (u.a) S.draw(u.c, u.x, u.y, { t, up: u.new ? Math.abs(Math.sin(t * 4.6 + k * 1.3)) * 6 : u.up, arm: u.new ? Math.sin(t * 4.6 + k * 1.3) * .22 : 0, face: 'happy' }) });
    lamp(); this.ups.forEach(u => { if (!u.a || mob && !u.new) return; const Y = u.y + (u.y < L.ourY - 20 && back < 56 ? 1 : 4); if (mob) { const s = '+' + (u.c.r - u.from); S.digits(s, u.x - (S.numW(s) >> 1), Y, C.yel, C.ink) } else D.text(R.isK(u.c) ? u.from + '→' + u.to : S.str(u.from) + '→' + S.str(u.to), u.x, Y, u.new ? C.yel : C.gry, C.blk, 1, .5) });
    const gift = r.table.prize === 'king'; head(r.won ? '砍倒梅花A 了！' : '这一场打赢了', r.won ? 0 : gift ? '桌上写的：老K 都长 ' + R.T.GROW + ' 点' : n ? '砍倒一个升一点，小兵头一个不算' : '没人升点：小兵要砍倒 2 个才升', gift ? ['桌上写的：', '老K 都长 ' + R.T.GROW + ' 点'] : n ? ['砍倒一个升一点，', '小兵头一个不算'] : ['没人升点：小兵', '要砍倒 2 个才升']);
    const d = this.dead, by = L.H - (tall ? 37 : 33), nk = d.filter(R.isK).length, s = [['死了 ', C.gry], [String(d.length), C.hl], [nk ? ' 张，里头有 ' : ' 张，回不来了', C.gry], ...(nk ? [[nk + ' 个老K', C.hl]] : [])], h = tall ? 67 : 61, y = rd((L.plateY + 3 + by - h) / 2);
    if (d.length) { const w = tall ? Math.min(W - 8, 300) : Math.min(W - 16, Math.max(segW(s) + 60, d.length * 30 + 26)), fit = (w - 46) / Math.max(1, d.length - 1), gp = fit >= 30 ? 30 : Math.min(14, fit), x = rd((W - w) / 2), q = segW(s) / 2 + 12; plate(x, y, w, h, { e: 'ln', hi: 'n4' }); seg(s, W / 2, y + 5); for (const k of [-1, 1]) D.spr('skull', W / 2 + k * q, y + 15, { top: 1, map: DIM }); d.forEach((c, k) => torn(c, rd(W / 2 + (k - (d.length - 1) / 2) * gp), y + h - 4, k < d.length - 1 ? gp : 28)) }
    else { const w = tall ? Math.min(W - 8, 240) : 208; plate(rd((W - w) / 2), y, w, h); big('一张都没死！', W / 2, y + rd(h / 2) - 24, 'grn'); D.text('一个不少，全都回来了。', W / 2, y + rd(h / 2) + 9, C.p0, C.blk, 1, .5) }
    F.drawText(); UI.button('go', W / 2 - 56, by, 112, tall ? 28 : 27, !this.ok ? '点一下快进' : R.picks(r) ? '看看俘虏' : '接着走', { glow: this.ok }); UI.icons(W - 38, tall ? 2 : 4);
  },
});

// ==================== 抓俘虏：洗掉黑漆才看见花色和本事 ====================
Scr.loot = screen({
  scene: r => r.f,
  start(r) { enter(); music('camp'); this.r = r; this.n = 0; this.deal() },
  deal() { const r = this.r; this.o = R.offer(r).map(c => ({ c, clean: 0, up: 0, dx: 0, sx: 1, walk: 0 })); this.sel = -1; this.ok = 0; this.got = 0; this.bk = null; const mine = r.cards.filter(c => r.loot.some(q => q.id === c.id)).length; this.left = cl(R.picks(r) - mine, 1, 6); this.no = mine; seq.go(this.wash()) },
  paperW() { const L = M().F; return L.tall ? Math.min(90, Math.floor((L.W - 16) / 3), L.lw * 2 - 6) : Math.min(94, L.lw * 2 - 6) }, // 脚底下那张纸多宽
  pos(k) { const L = M().F, n = this.o.length, w = this.paperW(); return [rd(L.W / 2 + (k - (n - 1) / 2) * Math.min(L.lw * 2, w + 10, Math.floor((L.W - 10 - w) / 2))), L.ourY] }, // 三个人隔得一样远，站在自己那张纸的正上方
  down(x, y) { if (this.ok || t < .5) { const h = UI.at(x, y); if (h) UI.press(h.id); return } this.skip() },
  skip() { seq.stop(); this.bk = null; for (const q of this.o) { F.kill(q); q.clean = q.sx = 1; q.up = 0 } play('wash'); this.ok = 1 }, // 洗到一半点一下，就全洗完
  key(k) { const n = this.o.length, go = k === 'Enter' || k === ' '; if (this.got) return; if (!this.ok) { if (go && t >= .5) this.skip(); return } if (go) { if (this.sel >= 0) this.act('take') } else { const i = step(k, this.sel, n); if (i >= 0) this.act('p' + i) } },
  plain(c) { const top = Math.max(0, ...this.r.cards.filter(q => !R.isK(q)).map(q => q.r)); return c.r > top && this.o.every(q => q.c.r <= c.r) ? '没本事，点数最大' : c.r > 8 ? '没本事，点数大' : '没本事' },
  * wash() { yield .4; for (let k = 0; k < this.o.length; k++) { const q = this.o[k], [x, y] = this.pos(k), b = this.bk = { x: x - 4, y: y - 58, rot: 0 }; F.to(b, { rot: 2.1 }, .2, 'in'); yield .14; play('wash', { i: k }); for (let j = 0; j < 5; j++) { for (let i = 0; i < 9; i++) F.add({ x: x + F.rnd(-9, 9), y: y - 48 + F.rnd(-3, 3), vx: F.rnd(-12, 12), vy: F.rnd(40, 90), g: 420, dr: .4, d: F.rnd(.2, .34), c: F.pick([C.ice, C.b2, C.ice, C.b1]), w: 1, h: 3 }); yield .035 } for (let i = 0; i < 26; i++) F.add({ x: x + F.rnd(-10, 10), y: y - F.rnd(0, 26), vx: F.rnd(-80, 80), vy: F.rnd(-60, 10), g: 300, dr: 1.4, d: F.rnd(.25, .5), c: F.pick([C.ice, C.b1, C.r2, C.r1]), w: 2, h: 1 }); q.clean = 1; q.sx = 1.4; F.to(q, { sx: 1 }, .3, 'back'); q.up = 8; F.to(q, { up: 0 }, .3, 'bounce'); this.bk = null; if (q.c.t) { yield .1; F.star(x, y - 20, 14); F.text(R.TRAIT[q.c.t].name + '！', x, y - 40, C.yel, { d: 1 }); play('up', { i: 1, v: .7 }) } yield .22 } this.ok = 1 },
  main() { return this.sel >= 0 ? 'take' : null },
  act(id, d) { if (id === 'mute') return M().mute(); if (id === 'help') return M().help(); if (!this.ok || this.got) return; if (id === 'take' && this.sel >= 0) return this.pick(); if (id[0] === 'p') { const k = +id[1]; if (this.sel !== k) { this.sel = k; play('sel'); this.o[k].up = 5; F.to(this.o[k], { up: 0 }, .25, 'bounce') } } else if (id === 'all') M().wall() },
  pick() { this.got = 1; const q = this.o[this.sel], [x, y] = this.pos(this.sel); play('take'); q.up = 16; F.to(q, { up: 0 }, .4, 'bounce'); F.star(x, y - 20, 20); F.heart(x, y - 20, 4); F.text('归队！', x, y - 44, C.yel, { d: 1 }); this.o.forEach((p, k) => { if (k !== this.sel) { p.walk = 13; F.to(p, { dx: k < this.sel ? -M().L.W * .7 : M().L.W * .7 }, .7, 'in', .25) } }); after(.85, () => { R.take(this.r, q.c); if (this.r.stage === 'loot') { Store().set('run', this.r); this.deal() } else Flow.go() }) },
  draw() {
    const r = this.r, L = field(), W = L.W, tall = L.tall;
    this.o.forEach((q, k) => { const [x0, y] = this.pos(k), x = rd(x0 + q.dx), c = q.c; if (this.sel === k && !this.got) S.shadow(x, y, 20, 1); if (q.clean) S.draw(c, x, y, { t, up: q.up, sx: q.sx, walk: q.walk, face: this.sel === k ? 'happy' : q.walk ? 'scared' : '' }); else { S.draw({ r: c.r, foe: 1, id: c.id, k: 0 }, x, y, { t, face: 'hurt', nohand: 1 }); const h = S.BH[S.size(c.r)]; for (const j of [.35, .6]) D.line(x - 11, y - 4 - h * j + 1, x + 10, y - 4 - h * j - 1, 2, C.w4) } });
    lamp(); if (this.bk) D.spr('bucket', this.bk.x, this.bk.y, { rot: this.bk.rot, ay: 5, top: 1 });
    const pn = R.picks(r), z = pn > 1 ? ' ' + (pn - this.left + 1) + '/' + pn : '', men = r.table.prize === 'men', few = pn > R.T.PICKS[r.f] + (men ? R.T.MORE : 0);
    // 顶上第二行：桌上写了多抓、家里人少多抓，就先说这个
    const [b, ls] = !this.no && (men || few) ? men ? ['桌上写的：多抓 ' + R.T.MORE + ' 个', ['桌上写的：', '多抓 ' + R.T.MORE + ' 个']] : ['家里人少，这回多抓一个', ['家里人少，', '这回多抓一个']] : ['挑一个带走，进你的牌里', ['挑一个带走，', '进你的牌里']];
    head('抓俘虏' + z, b, ls);
    // 每人脚底下一张纸：抬头是花色点数和本事，尖角指着他自己
    const pw = this.paperW(), by = L.H - (tall ? 37 : 33), say = c => lines(c.t ? R.TRAIT[c.t].text : this.plain(c), pw - 4, 1), rows = Math.max(2, ...this.o.map(q => say(q.c).length)); // 三张纸一样高
    this.o.forEach((q, k) => {
      if (!q.clean || q.walk) return; const [x, y] = this.pos(k), c = q.c, on = this.sel === k, X = x - (pw >> 1), Y = y + (tall ? 20 : 16), ls = say(c), h = 23 + rows * 12, px = cl(x, X + 9, X + pw - 10), e = on ? C.yel : C.ink;
      if (on) { D.rect(X - 2, Y - 1, pw + 4, h + 2, C.yel, 1); D.rect(X - 1, Y - 2, pw + 2, h + 4, C.yel, 1); arrow(x, y - tallOf(c.r) - 8) }
      UI.paper(X, Y, pw, h); D.rect(X + 1, Y + 1, pw - 2, 16, C[S.DARK[c.s]], 1); D.rect(X + 2, Y + 1, pw - 4, 1, C[S.LITE[c.s]], 1); D.rect(X, Y + 17, pw, 1, C.ink, 1);
      for (let j = 0; j < 6; j++) { D.rect(px - j - 1, Y - 6 + j, j * 2 + 3, 1, e, 1); if (j > 1) D.rect(px - j + 1, Y - 6 + j, j * 2 - 1, 1, C[S.LITE[c.s]], 1) }
      const a = S.str(c.r), z = c.t ? R.TRAIT[c.t].name : '', zw = 15 + D.tw(a) + (z ? 5 + D.tw(z) : 0), zx = X + rd((pw - zw) / 2); D.text(T.SU[c.s], zx, Y + 3, C.wht, C.ink); D.text(a, zx + 15, Y + 3, C.wht, C.ink); D.text(z, zx + zw - D.tw(z), Y + 3, C.g2, C.ink); ls.forEach((l, i) => D.text(l, X + pw / 2, Y + 20 + rd((rows - ls.length) * 6) + i * 12, c.t ? C.ink : C.pe, 0, 1, .5)); UI.area('p' + k, X, y - 52, pw, Y + h - y + 54);
    });
    // 跟家里的牌搭不搭
    if (this.sel >= 0 && !this.got) {
      const c = this.o[this.sel].c, m = r.cards, same = m.filter(q => q.r === c.r).length, near = m.filter(q => m.some(w => { const [x, y, z] = [c, q, w].map(k => k.r).sort((a, b) => a - b); return y === x + 1 && z === y + 1 })).length, suit = m.filter(q => q.s === c.s || q.t === 4).length;
      const nn = (a, n, hot) => [[a + ' ', C.gry], [n + '', n >= hot ? C.yel : C.wht]], q = [' · ', C.gry], A = nn('同点', same, 1), B = nn('同花', suit, 5), N = nn('连号', near, 4);
      if (tall) chalk(fitting([[['你已经有：', C.gry], ...A, q, ...B, q, ...N], [['你有：', C.gry], ...A, q, ...B, q, ...N], [...A, q, ...B, q, ...N]], W - 18), W / 2, by - 22); else { const ls = [[['你已经有', C.p0]], A, B, N], w = Math.max(...ls.map(segW)) + 15; plate(4, L.ourY - 58, w, 64); ls.forEach((l, i) => seg(l, 12, L.ourY - 53 + i * 14, 0)) }
    }
    const mw = Math.min(112, W - 108); F.drawText(); UI.button('take', W / 2 - mw / 2, by, mw, tall ? 28 : 27, this.sel >= 0 ? '带走 ' + T.SU[this.o[this.sel].c.s] + S.str(this.o[this.sel].c.r) : '点一个', { off: this.sel < 0 || this.got || !this.ok, glow: 1 }); UI.button('all', W - 48, by + 3, 42, 22, '名册', { kind: 'dark' }); UI.icons(W - 38, tall ? 2 : 4);
  },
});

// ==================== 场和场之间的三屏：给老K 挑本事、抢金本事、挑桌子 ====================
// 底子是小丑和火堆。竖屏东西摆在下半边，横屏摆在右半边
const camp = () => { const L = M().L, G = root.Giants, p = G.campPos(L); UI.begin(0); D.begin(M().bg); G.campDraw(t, L); G.joker(p.joker[0], p.joker[1], { t, mood: Scr.mood || 'idle', u: 0 }); F.draw(); G.campLight(t, L); if (Math.random() < .3) F.ember(p.fire[0], p.fire[1] - 10, 1); return L };
// 摆东西的那一块：x0、w；by 是底下按钮的上沿
const spot = L => { const iw = Math.min(L.W, 308), m = L.W < 200 ? 3 : 5, x0 = L.tall ? rd((L.W - iw) / 2) + m : rd(L.W * (L.W < 480 ? .4 : .43)), r = low(L) ? 43 : 6, w = L.tall ? iw - m * 2 : Math.min(320, L.W - x0 - r); return { x0: L.tall ? x0 : rd((x0 + L.W - r - w) / 2), w, cx: L.tall ? L.W / 2 : rd((x0 + L.W - r) / 2), by: L.H - (L.tall ? 37 : 33) } };
const flipCard = (id, w, gold, x, y, f, o = {}) => { const k = Math.cos(f * Math.PI), h = abH(w), back = k > 0, flat = Math.abs(k) > .97 && !o.sc; D.spr(back ? abBack(w) : abCard(id, w, gold), flat ? x + (w % 2 ? 0 : 0) : x, y + h / 2, { ax: w / 2, ay: h / 2, top: 1, sx: flat ? 1 : Math.max(.05, Math.abs(k)), sc: o.sc || 1, map: o.map }) }; // (x,y)＝上边正中；f 从 0 翻到 1
const low = L => !L.tall && L.H < 290, icons = L => UI.icons(L.W - 38, L.tall ? 2 : 4); // 横屏太矮：牌会顶到上沿，就往左让一让，给右上角两个小按钮留地方
const ringOf = (x, y, w, h) => { D.rect(x - 2, y - 1, w + 4, h + 2, C.yel, 1); D.rect(x - 1, y - 2, w + 2, h + 4, C.yel, 1) };

Scr.learn = screen({
  scene: () => 4,
  start(r) { enter(); music('camp'); this.r = r; this.ids = R.choices(r); this.sel = -1; const ks = R.students(r); this.who = ks.length === 1 ? ks[0].id : -1; this.card = this.ids.map(() => ({ f: 0, up: 0, drop: 0 })); this.ok = this.got = 0; this.fly = null; this.k = { up: 0 }; this.n = r.todo; seq.go(this.open()) },
  * open() { yield .3; for (let k = 0; k < this.card.length; k++) { F.to(this.card[k], { f: 1 }, .3, 'io'); play('flip', { i: k }); yield .17 } yield .15; this.ok = 1 },
  skip() { seq.stop(); for (const c of this.card) { F.kill(c); c.f = 1 } this.ok = 1 },
  down(x, y) { if (!this.ok) { if (t > .3) this.skip(); return } const h = UI.at(x, y); if (h) UI.press(h.id) },
  main() { return this.ok && !this.got && this.sel >= 0 && this.who >= 0 ? 'learn' : null },
  key(k) { if (this.got) return; if (!this.ok) { if ((k === 'Enter' || k === ' ') && t > .3) this.skip(); return } if (k === 'Enter' || k === ' ') { if (this.main()) this.act('learn') } else if (k === 'ArrowUp' || k === 'ArrowDown') { const ks = R.students(this.r).sort((a, b) => a.s - b.s), i = ks.findIndex(c => c.id === this.who); this.act('who', ks[(i + (k === 'ArrowDown' ? 1 : ks.length - (i < 0 ? 0 : 1))) % ks.length].id) } else { const i = step(k, this.sel, this.ids.length); if (i >= 0) this.act('a' + i) } }, // 左右挑本事，上下挑老K
  act(id, d) {
    if (id === 'mute') return M().mute(); if (id === 'help') return M().help(); if (id === 'all') return M().wall(); if (!this.ok || this.got) return;
    if (id[0] === 'a') { this.sel = +id[1]; play('sel'); const c = this.card[this.sel]; c.up = 6; F.to(c, { up: 0 }, .25, 'bounce') } else if (id === 'who') { this.who = d; play('stand', { p: 1.1 }); this.k.up = 7; F.to(this.k, { up: 0 }, .3, 'bounce') } else if (id === 'learn') { this.got = 1; seq.go(this.give()) }
  },
  * give() { // 牌缩小，飞进老K 那一格
    const g = this.geo(), k = this.sel, q = this.fly = { x: g.x(k), y: g.cy + g.ch / 2, z: 1 }, [tx, ty] = this.spots[this.who]; play('take'); this.card.forEach((c, i) => { if (i !== k) F.to(c, { drop: 1 }, .35, 'in') });
    F.to(q, { x: tx, y: ty }, .42, 'in'); F.to(q, { z: .12 }, .42, 'in'); yield .42; this.fly = null; R.learn(this.r, this.ids[k], this.who); play('rule'); F.shake(3); F.star(tx, ty, 26); F.burst(tx, ty, 34, C.g2, .4, 12); this.k.up = 12; F.to(this.k, { up: 0 }, .4, 'bounce'); F.text('学会了！', tx, ty - 34, C.yel, { d: 1 }); yield .95; Flow.go();
  },
  geo() { const L = M().L, q = spot(L), cw = Math.min(92, Math.floor((q.w - 8) / 3)), gap = Math.min(10, (q.w - cw * 3) / 2), ch = abH(cw), ky = q.by - 7 - KH, n = this.ids.length, cy = Math.max(L.tall ? 38 : 4, ky - 9 - ch - (L.tall ? Math.max(0, (L.H - 420) * .06) : 0)); return { ...q, cw, gap, ch, ky, cy, x: k => q.cx + (k - (n - 1) / 2) * (cw + gap) } },
  draw() {
    const r = this.r, L = camp(), W = L.W, g = this.geo(), own = r.cards.find(c => c.id === this.who), first = !r.table, tot = r.first && r.f === 0 && r.table ? 2 : 1, say = first ? ['谁学，头一场就谁打头阵', ['谁学，头一场', '就谁打头阵']] : ['他带头冲，跟着冲的兵都沾光', ['他带头冲，', '跟着冲的兵都沾光']];
    head('给老K 挑本事' + (tot > 1 ? this.n > 1 ? ' 1/2' : ' 2/2' : ''), ...say);
    this.ids.forEach((id, k) => { const c = this.card[k], x = g.x(k), y = g.cy - rd(c.up) + rd(c.drop * (L.H - g.cy)); if (this.got && k === this.sel) return; const on = this.sel === k && !this.got; if (on) ringOf(rd(x - g.cw / 2), y, g.cw, g.ch); flipCard(id, g.cw, 0, x, y, c.f); if (!this.got) UI.area('a' + k, x - g.cw / 2, y, g.cw, g.ch, 1); if (on) arrow(x, y - 9) });
    this.spots = kings(r, g.x0, g.ky, g.w, { id: this.ok && !this.got ? 'who' : 0, sel: this.who, can: c => this.got || c.ab.length < R.T.OWN, add: this.sel >= 0 && !this.got ? this.ids[this.sel] : null, hop: this.k.up });
    if (this.fly) D.spr(abCard(this.ids[this.sel], g.cw, 0), rd(this.fly.x), rd(this.fly.y), { ay: g.ch / 2, top: 1, sc: this.fly.z });
    F.drawText(); const ready = this.main(); if (!this.got) UI.button('learn', g.cx - 56, g.by, 112, L.tall ? 28 : 27, ready ? '教给' + T.name(own) : this.sel < 0 ? '先挑一样' : '点一个老K', { off: !ready, glow: 1 }); icons(L);
  },
});

// ---- 抢金本事：两样里抢一样，各有一张暗牌守着；派个小兵去比大小 ----
Scr.raid = screen({
  scene: () => 4,
  start(r) { enter(); music('camp'); this.r = r; this.n0 = this.men().length; this.q = r.raid; this.sel = this.q.at; this.who = -1; this.card = this.q.gold.map(() => ({ f: 0, up: 0 })); this.ok = 0; this.d = null; this.busy = 0; this.end = this.q.over ? 1 : 0; this.won = this.q.won ? 1 : 0; this.sure = 0; seq.go(this.open()) },
  * open() { yield .3; for (let k = 0; k < this.card.length; k++) { F.to(this.card[k], { f: 1 }, .34, 'io'); play('flip', { i: k + 2 }); yield .22 } yield .15; this.ok = 1 },
  skip() { seq.stop(); for (const c of this.card) { F.kill(c); c.f = 1 } this.ok = 1 },
  run(dt) { if (this.sure > 0) this.sure -= dt },
  down(x, y) { if (!this.ok) { if (t > .3) this.skip(); return } const h = UI.at(x, y); if (h) UI.press(h.id) },
  men() { return this.r.cards.filter(c => !R.isK(c)).sort((a, b) => b.r - a.r || a.s - b.s) }, // 从大到小
  can(c) { return this.sel >= 0 && c.r >= this.q.gold[this.sel].lo }, // 派他去有没有用
  main() { return !this.ok || this.busy ? null : this.end ? 'next' : this.sel >= 0 && this.who >= 0 ? 'send' : null },
  key(k) { if (this.busy) return; if (!this.ok) { if ((k === 'Enter' || k === ' ') && t > .3) this.skip(); return } if (k === 'Enter' || k === ' ') { if (this.main()) this.act(this.main()) } else if (k === 'Escape') this.act('no'); else if (k === '1' || k === '2') this.act('g' + (k - 1)); else if (k === 'ArrowLeft' || k === 'ArrowRight') { const m = this.men().filter(c => this.can(c)); if (m.length) this.act('c', m[step(k, m.findIndex(c => c.id === this.who), m.length)].id) } }, // 1、2 挑哪样，左右挑谁去，Esc 算了
  act(id, d) {
    if (id === 'mute') return M().mute(); if (id === 'help') return M().help(); if (!this.ok || this.busy) return;
    if (id === 'next') { play('ok'); R.next(this.r); return Flow.go() } if (this.end) return;
    if (id[0] === 'g') { const k = +id[1]; if (this.q.at >= 0 && this.q.at !== k) { play('no'); return } if (this.sel !== k) { this.sel = k; if (this.who >= 0 && !this.can(this.men().find(c => c.id === this.who))) this.who = -1 } play('sel'); const c = this.card[k]; c.up = 6; F.to(c, { up: 0 }, .25, 'bounce') }
    else if (id === 'c') { const c = this.men().find(c => c.id === d); if (!this.can(c)) { play('no'); return } this.who = d; play('pick') }
    else if (id === 'send' && this.main() === 'send') { this.busy = 1; seq.go(this.duel()) } else if (id === 'no') { if (this.sure > SURE) return; if (!(this.sure > 0)) { this.sure = 2.6; play('sel'); return } play('back'); R.next(this.r); Flow.go() }
  },
  // 小兵走过去站好，暗牌抖一阵，翻开，比大小
  * duel() {
    const r = this.r, k = this.sel, c = { ...this.men().find(c => c.id === this.who) }, g = this.geo(), p = this.mini[c.id] || [g.cx, g.my], d = this.d = { c, k, x: p[0], y: p[1] + 14, u: 0, f: 0, foe: 0, dx: 0, die: 0, jit: 0, p: rd(R.odds(r.raid.gold[k], c.r) * 100) }; play('march');
    F.to(d, { u: 1 }, .45, 'io'); yield .55; play('stand'); yield .15; play('turn', { i: 2 }); d.jit = 1; yield .8; d.jit = 0; const q = R.send(r, k, c.id); d.g = q.g; Store().set('run', r); play('flip'); F.to(d, { f: 1 }, .26, 'io'); yield .3; d.foe = 1; F.shake(2); play('drop'); yield .45;
    if (q.won) { F.to(d, { dx: 12 }, .1, 'in'); yield .1; play('big'); F.shake(5); F.flash(70); const [x, y] = this.at(k); F.shred(x + 16, y - 14, 18, [C.r1, C.r2, C.c1]); F.star(x + 14, y - 18, 20); d.foe = 2; F.to(d, { dx: 0 }, .25, 'out'); yield .35; play('crown'); d.happy = 1; this.won = 1; F.flash(110); const X = g.x(k); F.burst(X, g.cy + g.ch / 2, 90, C.g2, .5, 18); F.star(X, g.cy + g.ch / 2, 46); F.text('抢到了！', X, g.cy - 2, C.yel, { d: 1.6, up: 8 }); yield 1.1; this.end = 1 }
    else { F.to(d, { dx: -3 }, .1, 'out'); yield .12; play('rip'); F.shake(4); const [x, y] = this.at(k); d.die = 1; F.shred(x - 18, y - 14, 26); F.text('死了', x - 18, y - 30, C.hl, { d: 1.2 }); yield .8; play('gone', { v: .4 }); this.d = null; this.who = -1; if (this.q.over) this.end = 1 }
    this.busy = 0;
  },
  geo() {
    // 木板上左、中、右三条缝一样宽
    const L = M().L, q = spot(L), most = L.tall ? 100 : 120, m = q.w + 4 < most * 2 + 30 ? 6 : 10, cw = Math.min(most, Math.floor((q.w + 4 - m * 3) / 2)), ch = abH(cw), sh = low(L), top = L.tall ? 38 : 8;
    // 小兵一排排摆在底下：先照宽松的摆；地方不够就挤紧一点，还不够就省掉中间那行字。矮横屏那行字写在左边，小兵占满整个屏幕宽。人数照刚进来时算，少一个也不挪地方
    const room = sh ? L.W - 12 : q.w, n = Math.max(1, this.n0); let f; for (const [cp, rp, line] of sh ? [[22, 28, 0], [20, 28, 0], [18, 28, 0]] : [[22, 31, 1], [20, 30, 1], [18, 30, 1], [18, 29, 0]]) { const one = Math.floor((room + cp - 14) / cp), rows = Math.ceil(n / one), per = Math.ceil(n / rows), my = q.by - (sh ? 3 : 5) - rows * rp, cy = my - (line ? 73 : 58) - ch; f = { cp, rp, line, rows, per, my, cy: Math.max(top, cy), w0: per * cp - cp + 14 }; if (cy >= top) break }
    return { ...q, ...f, cw, ch, m, sh, mx: rd(cl(q.cx - f.w0 / 2, 6, L.W - 6 - f.w0)), gy: f.cy + ch + 40, x: k => q.cx + (k ? 1 : -1) * (cw + m) / 2 };
  },
  at(k) { const g = this.geo(); return [rd(g.x(k)), g.gy] }, // 守着的那张牌和来抢的人站在哪儿：正中、脚底
  draw() {
    const r = this.r, q = this.q, L = camp(), W = L.W, g = this.geo(), d = this.d, men = this.men(), lock = q.at >= 0;
    const hb = head('抢金本事，四个老K 都会', '派兵比大小：平了算赢，输了就死', ['派兵比大小：', '平了算赢，输了就死'], L.tall ? { a2: '抢金本事' } : {});
    { const w = g.cw * 2 + g.m * 3; pin(wood(w, g.gy - g.cy + 15), rd(g.cx - w / 2), g.cy - 7) } // 摊子的木板
    q.gold.forEach((x, k) => {
      const c = this.card[k], X = g.x(k), y = g.cy - rd(c.up), on = this.sel === k && !this.end, off = lock && q.at !== k; if (on) ringOf(rd(X - g.cw / 2), y, g.cw, g.ch); if (this.won && q.at === k) D.glow(X, y + g.ch / 2, 100, 210); flipCard(x.ab, g.cw, 1, X, y, c.f, off || this.end && !this.won ? { map: DIM } : {}); UI.area('g' + k, X - g.cw / 2, y, g.cw, g.ch + 42, 1);
      if (c.f < .5) return; const [gx, gy] = this.at(k), me = d && d.k === k, done = this.end && q.at === k;
      if (off || done && !me) return;
      // 左边写几点到几点，右边一张扣着的牌；有人来抢，字让给他站
      const jit = me && d.jit ? rd(Math.sin(t * 60) * 1.4) : 0, bx = gx + 16; UI.panel(gx - g.cw / 2, gy - 38, g.cw, 40, { c: C.f1, ln: C.ink }); D.rect(rd(gx - g.cw / 2) + 3, gy - 5, g.cw - 6, 5, C.f2, 1);
      if (!me) { const s = x.lo === x.hi ? x.lo + '' : x.lo + '～' + x.hi; D.text('守着的', gx - g.cw / 2 + 6, gy - 34, C.p1, C.blk); D.text((x.lo === x.hi ? '' : x.lo + '到') + x.hi + '点', gx - g.cw / 2 + 6, gy - 19, C.wht, C.blk) }
      if (!me || !d.foe) { const u = me ? d.f : 0, sx = Math.max(.06, Math.abs(Math.cos(u * 1.57))); D.spr(smallBack(), bx + jit + (me ? 0 : 6), gy - 4, { ax: 8, ay: 24, top: 1, sx: u ? sx : 1 }) } else if (d.foe === 1) { S.draw({ r: Math.min(13, d.g), foe: 1, id: 7, k: 0 }, bx, gy - 3, { t, top: 1, noshadow: 1, nohand: 1, face: 'fierce' }); UI.tag({ hp: d.g }, bx, gy - 24) }
    });
    // 小兵从大到小排开，底下写几成把握；够不着的压暗
    const u = d ? 0 : 1; this.mini = {}; men.slice(0, g.per * g.rows).forEach((c, i) => {
      const row = Math.floor(i / g.per), x = g.mx + (i % g.per) * g.cp, y = g.my + row * g.rp, can = this.can(c) && !this.end && !d, on = this.who === c.id && !this.end; this.mini[c.id] = [x + 7, y]; if (d && d.c.id === c.id && !d.die) return hole(x, y);
      UI.mini(c, x, y, { sel: on, off: !can }); if (can) { const p = rd(R.odds(q.gold[this.sel], c.r) * 100), s = p + (p < 100 && g.cp > 19 ? '%' : ''); S.digits(s, x + 7 - (S.numW(s) >> 1), y + 20, p >= 70 ? C.grn : p >= 40 ? C.yel : C.hl, C.blk) } if (!this.end) UI.area('c', x + 7 - g.cp / 2, y - 3, g.cp, g.rp - 1, 0, c.id);
    });
    const w = men.find(c => c.id === this.who), ab = this.sel >= 0 ? R.ABILITY[q.gold[this.sel].ab].name : '';
    { const ls = d ? [[T.name(d.c), C[S.TINT[d.c.s]]], [d.happy ? ' 赢了' : d.die ? ' 输了' : ' 去比大小，', C.gry], ...(d.happy || d.die ? [] : [[d.p + '%', C.yel], [' 能赢', C.gry]])] : this.end ? this.won ? [['金' + ab, C.yel], ['到手，四个老K 都会了', C.grn]] : [[men.length ? '没抢到，剩下的都比他小' : '没抢到，小兵也没了', C.hl]] : this.sel < 0 ? null : !w ? [['牌底下写着', C.gry], ['几成把握', C.yel]] : [[T.name(w), C[S.TINT[w.s]]], [' 去，', C.gry], [rd(R.odds(q.gold[this.sel], w.r) * 100) + '%', C.yel], [' 能赢', C.gry]]; if (!ls || !g.sh && !g.line && !d && !this.end); else if (g.sh) chalk(ls, 13 + segW(ls) / 2, hb + 9); else chalk(ls, g.cx, g.my - 20) }
    if (d) { const [ax, ay] = this.at(d.k), e = d.u, x = d.x + (ax - 20 - d.x) * e + d.dx, y = d.y + (ay - 3 - d.y) * e - Math.sin(e * 3.14) * 22; if (!d.die) S.draw(d.c, rd(x), rd(y), { t, top: 1, noshadow: 1, walk: e < 1 ? 14 : 0, face: d.happy ? 'happy' : d.jit ? 'scared' : 'fierce', nohand: 1 }) }
    F.drawText(); const m = this.main(), bw = 112; if (this.busy); else if (this.end) UI.button('next', g.cx - 56, g.by, bw, L.tall ? 28 : 27, '接着走', { glow: 1 }); else { UI.button('send', g.cx - 56 + 32, g.by, bw, L.tall ? 28 : 27, w ? '派' + T.name(w) + ' 去' : this.sel < 0 ? '先挑一样' : '点一个兵', { off: m !== 'send', glow: 1 }); UI.button('no', g.cx - 88, g.by + 3, 58, 22, this.sure > 0 ? '真不抢？' : '不抢了', this.sure > 0 ? {} : { kind: 'dark' }) } icons(L);
  },
});
const smallBack = () => { UI.sback(-99, -99); return 'smallback' };

// ---- 挑桌子：两桌里挑一桌，再点谁打头阵 ----
Scr.table = screen({
  scene: () => 4,
  start(r) { enter(); music('camp'); this.r = r; this.nx = T.FIGHT[r.f + 1]; this.ts = R.tables(r).map(x => ({ ...x, ...R.crowd(r, x) })); this.boss = !this.ts[0].prize; this.sel = this.boss ? 0 : -1; this.who = r.cards[R.leader(r)].id; this.tip = null; this.got = 0; this.k = { up: 0 }; this.hop = this.ts.map(() => ({ up: 0 })) },
  main() { return this.sel >= 0 && this.who >= 0 && !this.got ? 'go' : null },
  key(k) { if (k === 'Enter' || k === ' ') { if (this.main()) this.act('go') } else if (k === 'ArrowUp' || k === 'ArrowDown') { const ks = this.r.cards.filter(R.isK).sort((a, b) => a.s - b.s), i = ks.findIndex(c => c.id === this.who); this.act('who', ks[(i + (k === 'ArrowDown' ? 1 : ks.length - 1)) % ks.length].id) } else { const i = step(k, this.sel, this.ts.length); if (i >= 0) this.act('t' + i) } },
  act(id, d) { if (id === 'mute') return M().mute(); if (id === 'help') return M().help(); if (this.got) return; if (id === 'who') { this.who = d; play('stand', { p: 1.1 }); this.k.up = 7; F.to(this.k, { up: 0 }, .3, 'bounce') } else if (id === 'ab' || id[0] === 't') { const k = id === 'ab' ? d[0] : +id[1]; this.tip = id === 'ab' && this.tip !== d[1] ? d[1] : null; this.sel = k; play('sel'); const u = this.hop[this.sel]; u.up = 5; F.to(u, { up: 0 }, .25, 'bounce') } else if (id === 'go' && this.main()) { this.got = 1; play('go'); R.sit(this.r, this.sel, this.who); Flow.go() } },
  geo() { const L = M().L, q = spot(L), n = this.ts.length, gap = 6, tw = n > 1 ? Math.min(146, (q.w - gap) >> 1) : Math.min(210, q.w), ky = q.by - 7 - KH, room = ky - 8 - (L.tall ? 38 : 4), th = Math.min(this.boss ? (L.tall ? 138 : 156) : 160, room), ty = ky - 9 - th - (L.tall ? rd(Math.max(0, room - th) * .06) : 0); return { ...q, tw, ky, th, ty, x: k => rd(q.cx + (k - (n - 1) / 2) * (tw + gap)) } },
  draw() {
    const r = this.r, L = camp(), W = L.W, g = this.geo(), nx = this.nx, own = r.cards.find(c => c.id === this.who);
    head(nx.h + '·' + nx.n, this.boss ? '砍倒他就过关。打头阵的开场在手里' : '挑一桌。打头阵的老K 开场就在手里', [this.boss ? '砍倒他就过关。' : '挑一桌，再挑谁打头阵：', '他开场就在手里']);
    this.ts.forEach((q, k) => this.desk(q, k, g, rd(g.x(k) - g.tw / 2), g.ty - rd(this.hop[k].up)));
    kings(r, g.x0, g.ky, g.w, { id: this.got ? 0 : 'who', sel: this.who, hop: this.k.up });
    if (this.tip != null) { const w = Math.min(L.tall ? W - 10 : g.x0 - 14, 250), ls = lines(R.ABILITY[this.tip].text, w - 40).map((q, i) => [i ? '' : R.ABILITY[this.tip].name, C.g0, q]), h = ls.length * 13 + 8; UI.sheet(ls, L.tall ? rd((W - w) / 2) : 5, L.tall ? 37 : L.H - h - (low(L) ? 26 : 6), w, h) } // 点了哪块金牌子，就说哪一样
    F.drawText(); UI.button('go', g.cx - 56, g.by, 112, L.tall ? 28 : 27, this.sel < 0 ? '先挑一桌' : '带' + T.name(own) + ' 开打', { off: !this.main(), glow: 1 }); icons(L);
  },
  // 一张桌子：上头坐着谁，底下写几个、几点、打赢给什么
  desk(q, k, g, x, y) {
    const w = g.tw, h = g.th, on = this.sel === k, cx = x + w / 2, ph = h - (q.prize ? 76 : 40), fy = y + 4 + ph; if (on) ringOf(x, y, w, h); UI.paper(x, y, w, h); D.rect(x + 3, y + 3, w - 6, ph + 2, C.ink, 1); D.rect(x + 4, y + 4, w - 8, ph, C.f1, 1); D.rect(x + 4, y + 4, w - 8, rd(ph * .3), C.f0, 1); D.dith(x + 4, y + 4 + rd(ph * .3), w - 8, 4, C.f0, .5, 1); D.rect(x + 4, fy - 6, w - 8, 6, C.f2, 1); D.dith(x + 4, fy - 9, w - 8, 3, C.f2, .5, 1); UI.area('t' + k, x, y, w, h, 2);
    if (q.kind === 1) for (let j = 0; j < 3; j++) { const n = 5 - (j & 1), gp = Math.min(19, (w - 26) / 4); for (let i = 0; i < n; i++) S.draw({ r: [3, 5, 4, 6, 3, 4, 5][(i + j * 3) % 7], foe: 1, id: i * 5 + j * 11 + 2, k: 0 }, rd(cx + (i - (n - 1) / 2) * gp), fy - 4 - (2 - j) * rd((ph - 36) / 2), { t, top: 1, noshadow: 1, nohand: 1 }) }
    else if (q.kind === 2) [[-.5, 1], [.5, 1], [-1, .12], [1, .12], [0, 0]].forEach(([a, b], i) => S.draw({ r: [11, 12, 12, 11, 13][i], foe: 1, id: i * 7 + 3, k: 0 }, rd(cx + a * Math.min(32, w / 3.3)), fy - 4 - rd(b * (ph - 44)), { t, top: 1, noshadow: 1, face: 'fierce', nohand: i < 4 }));
    else { for (const [i, a, b] of [[0, -1, 20], [1, 1, 20], [2, -1, 0], [3, 1, 0]]) S.draw({ r: [5, 4, 7, 6][i], foe: 1, id: i * 5 + 1, k: 0 }, rd(cx + a * (b ? .3 : .38) * w), fy - 4 - b, { t, top: 1, noshadow: 1, nohand: 1 }); root.Giants.club(cx, fy - 2, { t, pose: 'idle', dir: 1, hp: 1, far: 0, top: 1 }) }
    const Y = fy + 6, row = (ls, y) => { let X = rd(cx - segW(ls) / 2); for (const s of ls) { D.text(s[0], X, y, s[1], 0); X += D.tw(s[0]) } };
    if (this.boss) { row([['梅花A ' + R.T.BOSS * R.T.K[r3] + ' 点', C.c1]], Y); row([['还带着 ' + q.n + ' 个怪', C.ink]], Y + 13); return }
    row([[['', '小怪 ', '大个子 '][q.kind], C.ink], [q.n + ' 个', C.c1]], Y); row([['平均 ', C.ink], [q.hp + ' 点', C.c1]], Y + 13); D.rect(x + 6, Y + 28, w - 12, 1, C.p0, 1); const z = Y + 31;
    if (q.prize === 'gold') { row([['打赢：', C.pe], ['抢金本事', C.g0]], z); const n = q.gold.length, gp = Math.min(44, rd((w - 8) / n)), X = rd(cx - (n * gp - gp + 38) / 2); q.gold.forEach((i, j) => { const x = X + j * gp; goldTag(i, x, z + 13, this.tip === i); UI.area('ab', x, z + 13, 38, 17, 3, [k, i]) }) }
    else { row([['打赢：', C.pe]], z); row(q.prize === 'men' ? [['多抓 ', C.ink], [R.T.MORE + ' 个', C.g0], ['俘虏', C.ink]] : [['老K 都长 ', C.ink], [R.T.GROW + ' 点', C.g0]], z + 14) }
  },
});
// 金本事的小牌子：鼓起来的一块，带个问号，点一下就说它管什么
const goldTag = (id, x, y, on) => { D.rect(x + 1, y, 36, 17, C.ink, 1); D.rect(x, y + 1, 38, 15, C.ink, 1); D.rect(x + 1, y + 1, 36, 13, on ? C.g2 : C.g1, 1); D.rect(x + 1, y + 1, 36, 1, on ? C.wht : C.g2, 1); D.rect(x + 1, y + 14, 36, 2, C.g0, 1); D.text(R.ABILITY[id].name, x + 4, y + 2, C.ink, 0); D.text('?', x + 29, y + 2, C.w1, 0) };
const r3 = 3; // 梅花A 在第几场


// ==================== 加冕：活下来最大的几个里挑一个，变成老K ====================
Scr.crown = screen({
  scene: () => 3,
  start(r) { enter(); music('win'); this.r = r; this.q = R.heirs(r).map(c => ({ c, up: 0 })); this.sel = this.q.length === 1 ? 0 : -1; this.got = 0; this.cr = null },
  main() { return this.got === 2 ? 'next' : this.sel >= 0 && !this.got ? 'crown' : null },
  key(k) { if (k === 'Enter' || k === ' ') { const m = this.main(); if (m) this.act(m) } else if (!this.got) { const i = step(k, this.sel, this.q.length); if (i >= 0) this.act('q' + i) } },
  act(id) { if (id === 'next' && this.got === 2) { play('ok'); Flow.go() } if (this.got) return; if (id[0] === 'q') { this.sel = +id.slice(1); play('sel') } else if (id === 'crown' && this.sel >= 0) { this.got = 1; seq.go(this.go()) } },
  * go() { const q = this.q[this.sel]; this.cr = { x: q.x, y: -20 }; F.to(this.cr, { y: q.y - tallOf(q.c.r) + 5 }, .7, 'bounce'); yield .45; play('crown'); F.shake(6); F.flash(140); F.star(q.x, q.y - 30, 40); F.burst(q.x, q.y - 24, 46, C.g2, .5, 14); this.cr = null; R.crown(this.r, q.c.id); q.c = this.r.cards.find(c => c.id === q.c.id); q.up = 16; F.to(q, { up: 0 }, .5, 'bounce'); Store().set('run', this.r); yield .8; this.got = 2 },
  draw() {
    const L = field(), W = L.W, tall = L.tall, n = this.q.length, y = L.ourY, me = this.sel >= 0 ? this.q[this.sel] : null, king = me && R.isK(me.c);
    // 没选上的留在原地，跟着高兴
    this.q.forEach((q, k) => { q.x = n < 6 ? L.lx[STAND[n][k]] : rd(W / 2 + (k - (n - 1) / 2) * (W - 20) / n); q.y = y; const on = this.sel === k; S.draw(q.c, q.x, y, { t, up: on ? q.up : king ? Math.abs(Math.sin(t * 5 + k * 1.7)) * 6 : 0, face: king ? 'happy' : on ? 'fierce' : '' }); if (!this.got) UI.area('q' + k, q.x - 20, y - 54, 40, 62) });
    if (king) D.glow(me.x, y - 20, 60, 220); lamp(); if (me && !this.got) arrow(me.x, y - tallOf(me.c.r) - 8); if (this.cr) D.spr('crown', this.cr.x, rd(this.cr.y), { top: 1, map: S.SUIT[me.c.s] });
    // 竖屏的横幅只留一行，小字放到底下，别切掉大蜡烛的火苗
    const how = ['挑一个兵，戴上他的皇冠，当新老K', '挑个兵戴上皇冠，当新老K'].find((q, i) => i || D.tw(q) <= W - 28), low = h => rd(((tall ? L.by1 + 4 : L.plateY + 6) + by - h) / 2), s = king ? T.name(me.c) + ' 登基了！' : me ? '就他：' + T.name(me.c) : '点一个', by = L.H - (tall ? 37 : 33), bh = tall ? 28 : 27; head('梅花A 倒了！', 0, ['挑一个兵戴皇冠，', '他就是新老K']);
    if (king) { const w = D.mas(bigImg(s, 'gold')).w + 28, Y = low(39); plate((W - w) / 2, Y, w, 39); big(s, W / 2, Y + 6, 'gold') } else { const ls = tall ? [...lines(how, W - 28, 1), s] : [s], w = Math.max(...ls.map(l => D.tw(l))) + 22, h = ls.length * 15 + 9, Y = low(h); plate((W - w) / 2, Y, w, h, { e: 'ln', hi: 'n4' }); ls.forEach((l, i) => D.text(l, W / 2, Y + 6 + i * 15, l === s ? C.yel : C.p0, C.blk, 1, .5)) }
    F.drawText(); if (this.got === 2) UI.button('next', W / 2 - 56, by, 112, bh, '接着走', { glow: 1 }); else UI.button('crown', W / 2 - 56, by, 112, bh, '加冕', { kind: 'gold', off: this.sel < 0 || this.got, glow: 1 });
  },
});

// ==================== 结尾 ====================
Scr.end = screen({
  scene: () => 5, hold: 1.2,
  start(r) { enter(); music('win'); this.r = r; this.top = r.dead.slice().sort((a, b) => b.r - a.r || b.up - a.up).slice(0, 5); this.sit = this.top.map(() => ({ up: 60, a: 0 })); this.team = r.cards.slice().sort((a, b) => b.r - a.r); this.eye = 0; seq.go(this.show()) },
  * show() { yield 1; for (const s of this.sit) { s.a = 1; F.to(s, { up: 0 }, .3, 'in'); yield .3; play('drop', { p: .7 }); F.shake(2); yield .2 } yield .3; this.eye = 1; play('roar', { v: .5, p: .7 }); F.shake(4) },
  main() { return 'again' }, act(id) { if (id === 'again') { play('go'); Flow.fresh() } else if (id === 'home') { play('ok'); M().drop(); M().go(Scr.title) } else if (id === 'wall') M().wall() }, // 看过结尾，这一局才算完
  draw() {
    const r = this.r, L = M().L, W = L.W, G = root.Giants, p = G.thronePos(L); UI.begin(0); D.begin(M().bg); G.throneDraw(t, L); G.spade(p.boss[0], p.boss[1], { t, u: this.eye ? 1 : 0 });
    this.top.forEach((c, k) => { const s = this.sit[k], q = p.chairs[[2, 1, 3, 0, 4][k]]; if (s.a) S.draw(c, rd(q[0]), rd(q[1]), { t, up: s.up, map: DEADMAP, face: 'dead', nohand: 1, noshadow: 1 }) });
    const tall = L.tall, my = tall ? rd(L.H * .66) : L.H - 48, n = this.team.length, gp = tall ? 34 : 46, tot = n * gp + W * .3; this.team.forEach((c, k) => { const x = ((t * 26 - k * gp) % tot + tot) % tot - 30; if (x < W + 30) S.draw(c, rd(x), my, { t, walk: 9, face: R.isK(c) ? 'fierce' : 'happy' }) });
    F.draw(); G.throneLight(t, L); D.glow(W / 2, my - 10, W * .7, 130, .5); head('第一章，打过了！', '最大的五张死牌，坐到黑桃A 身边', ['最大的五张死牌，', '坐到黑桃A 身边']);
    const ks = r.cards.filter(R.isK).length, s = r.stat, bw = Math.min(W - 6, 300), room = tall ? bw - 16 : W - 252, a = [['活着 ', C.gry], [n + '', C.grn], ['，死了 ', C.gry], [fell(r) + '', C.hl], ['，老K 剩 ', C.gry], [ks + '', C.yel], [' 个', C.gry]], b = fitting([[['最狠一刀 ', C.gry], [UI.x(s.topx || 1), C.yel], [' 砍 ', C.gry], [(s.top || 0) + ' 点', C.org], ['，一共砍倒 ' + (s.kill || 0), C.gry]], [['最狠一刀 ', C.gry], [UI.x(s.topx || 1), C.yel], [' 砍 ', C.gry], [(s.top || 0) + ' 点', C.org]]], room), z = [[W < 218 ? '第二章还没做。打到这儿算你狠。' : '第二章还没做。能打到这儿，算你狠。', C.org]], by = L.H - (tall ? 37 : 33);
    if (tall) { const y = rd((my + 6 + by - 58) / 2); plate(rd((W - bw) / 2), y, bw, 58); seg(a, W / 2, y + 6); seg(b, W / 2, y + 22); seg(z, W / 2, y + 39) } else { const w = Math.min(W - 232, Math.max(segW(a), segW(b)) + 20); plate(4, L.H - 41, w, 37); seg(a, 14, L.H - 36, 0); seg(b, 14, L.H - 21, 0); sign('第二章还没做', ['能打到这儿，', '算你狠'], { right: 1 }) }
    const mw = tall ? Math.min(112, W - 112) : 112; UI.button('again', tall ? W / 2 - mw / 2 : W - 122, by, mw, tall ? 28 : 27, '再来一局', { glow: 1 }); UI.button('wall', tall ? W - 50 : W - 174, by + 3, 44, 22, '名册', { kind: 'dark' }); UI.button('home', tall ? 6 : W - 224, by + 3, 44, 22, '开头', { kind: 'dark' });
  },
});

// ==================== 输了 ====================
Scr.lose = screen({
  scene: r => r.f, hold: 1.2, blown: r => r.f === 3 ? 1 : 0, // 梅花A 吹灭了蜡烛，输了就一直黑着
  start(r) { enter(); music('lose'); this.r = r; this.ks = r.dead.filter(R.isK).slice(-6).sort((a, b) => a.s - b.s).map((d, k) => ({ d, y: -40 - k * 30, vy: 0, rot: F.rnd(-2, 2) })); const ks = r.dead.filter(R.isK); this.fell = ks.length && T.fell ? T.fell(ks[ks.length - 1]) : ''; this.tip = T.why ? T.why(ks) : T.TIPS[Math.random() * T.TIPS.length | 0] },
  floor() { const L = M().L; return rd(L.tall ? L.H * .44 : Math.min(L.H * (L.H < 264 ? .32 : .35), L.H - 186)) }, // 皇冠掉在哪儿
  run(dt) { const g = this.floor(); this.ks.forEach((k, i) => { if (t < .4 + i * .25) return; k.vy += 420 * dt; k.y += k.vy * dt; if (k.y > g) { k.y = g; if (k.vy > 60) play('drop', { v: .5, p: 1.6 }); k.vy *= -.4; k.rot *= .5; if (Math.abs(k.vy) < 24) { k.vy = 0; k.rot = (i % 2 ? -.35 : .3) } } }) },
  main() { return 'again' }, act(id) { if (id === 'again') { play('go'); Flow.fresh() } else if (id === 'home') { play('ok'); M().go(Scr.title) } else if (id === 'wall') M().wall() },
  draw() {
    const r = this.r, L = field(), W = L.W, tall = L.tall, g = this.floor(), n = this.ks.length, marks = []; this.ks.forEach((k, i) => { const x = rd(W / 2 + (i - (n - 1) / 2) * Math.min(40, (W - 30) / n)); if (k.y > -30) { S.shadow(x, g + 1, 9, .8); D.spr('crown', x, rd(k.y), { rot: k.rot, map: S.SUIT[k.d.s] }); if (!k.vy && k.y === g) marks.push([T.SU[k.d.s], x, g + 5, C[S.TINT[k.d.s]]]) } });
    F.draw(); D.glow(W / 2, tall ? g - 6 : g + 4, tall ? W * .42 : 140, 175, tall ? .55 : .4); for (const m of marks) D.text(m[0], m[1], m[2], m[3], C.blk, 1, .5);
    // 标题垫实底：竖屏顶上一条黑带；横屏跟底下的话写在一块牌子上，不挡吹灭的大蜡烛
    const s = '老K 都死了', drop = rd((1 - F.EASE.out(cl(t * 3, 0, 1))) * -50); if (tall) { D.rect(0, 0, W, 44 + drop, C.blk, 1); D.rect(0, 44 + drop, W, 1, C.c1, 1); D.rect(0, 46 + drop, W, 1, C.xr0, 1); big(s, W / 2, 9 + drop, 'red') }
    // 牌子上先说最后一个老K 怎么没的、下回怎么防，再写这一局打了多少
    const w = T.FIGHT[r.f], q = r.stat, by = L.H - (tall ? 37 : 33), bw = tall ? Math.min(W - 8, 300) : Math.min(W - 16, 340), num = g => [[g[0] + (q.kill || 0) + g[1] + fell(r) + g[2] + UI.x(q.topx || 1) + g[3], C.wht]], LONG = ['砍倒 ', ' 个 · 死了 ', ' 张 · 最狠 ', ''], SHORT = ['砍倒 ', ' 死了 ', ' 最狠 ', ''], info = [[w.h + '·' + w.n, C.yel], ['，第 ' + r.where + ' 回合', C.gry]];
    const A = this.fell ? lines(this.fell, bw - 22, 1) : [], B = lines(this.tip, bw - 22, 1), rows = tall ? [[['倒在 ', C.gry], ...info], fitting([num(LONG), num(SHORT)], bw - 14)] : [fitting([[LONG, info], [SHORT, info], [SHORT, [[w.h, C.yel], info[1]]]].map(([g, q]) => [...q, ['   ', C.gry], ...num(g)]), bw - 16)];
    const o = tall ? 0 : 33, h = o + 16 + (A.length + B.length) * 13 + 5 + rows.length * 14, x = (W - bw) / 2; let y = rd(Math.max(g + 21, (g + 8 + by - h) / 2)) - (tall ? 0 : drop * 3); plate(x, y, bw, h, tall ? { e: 'ln', hi: 'n4' } : { e: 'c1', hi: 'c2' }); if (o) big(s, W / 2, y + 7, 'red');
    y += o + 6; for (const l of A) { D.text(l, W / 2, y, C.hl, C.blk, 1, .5); y += 13 } y += 2; for (const l of B) { D.text(l, W / 2, y, C.p1, C.blk, 1, .5); y += 13 } D.rect(x + 12, y + 3, bw - 24, 1, C.ln, 1); y += 7; for (const l of rows) { seg(l, W / 2, y); y += 14 }
    const mw = Math.min(112, W - 112); UI.button('again', W / 2 - mw / 2, by, mw, tall ? 28 : 27, '再来一局', { glow: 1 }); UI.button('home', 6, by + 3, 44, 22, '开头', { kind: 'dark' }); UI.button('wall', W - 50, by + 3, 44, 22, '名册', { kind: 'dark' });
  },
});

// ==================== 盖在上面的两页：名册、规则 ====================
// 底子是牌背的暗花；一条一条的牌子往下排，横屏分两列，太长就拖着看
const pageBg = (w, h) => D.make('scpage' + w + '_' + h, w, h, p => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = (x + y) % 12, b = (x - y + 12000) % 12; p(x, y, a === 0 || b === 0 ? C.dk2 : a === 6 && b === 6 ? C.dk2 : C.dk) } });
const page = o => screen({
  start() { this.sy = 0; this.t0 = 0; this.fit(); play('flip') }, tick(dt) { this.t0 += dt }, key(k) { const d = { ArrowDown: 1, ArrowUp: -1, PageDown: 3, PageUp: -3 }[k]; if (d) this.scroll(d * 44) }, act(id) { play('back'); M().close() }, scroll(d) { this.sy = cl(this.sy + d, 0, Math.max(0, this.th - this.vh)) },
  fit() {
    const L = M().L, W = L.W, n = this.n = L.tall ? 1 : 2, m = this.m = L.tall ? 4 : Math.max(6, (W - 600) >> 1), w = this.cw = Math.floor((W - m * 2 - 3 - (n - 1) * 8) / n), a = this.items = this.list(w).map(q => ({ g: 4, ...q }));
    // 两列怎么分：说了放哪列（col）的听它的；没说的顺着排，头一列装满一半再换
    let sum = 0; const all = a.reduce((s, q) => s + q.h + q.g, 0), y = [0, 0]; for (const q of a) { const c = n < 2 ? 0 : q.col != null ? q.col : sum + q.h / 2 >= all / 2 ? 1 : 0; sum += q.h + q.g; q.c = c; q.y = y[c]; y[c] += q.h + q.g }
    this.y0 = 24; this.y1 = L.tall ? L.H - 19 : L.H; this.vh = this.y1 - this.y0; this.th = Math.max(...y) + 4; this.sy = cl(this.sy, 0, Math.max(0, this.th - this.vh));
  },
  up(x, y) { const was = this.pd; UI.press(null); if (was < 6) this.act('x') },
  draw() {
    const L = M().L, W = L.W, H = L.H, { y0, y1, vh, th } = this, more = th > vh + 2; opened = { p: this, at: performance.now() }; const tip = more ? '上下拖着看' : '点一下关上'; D.raw().T.set(D.mas(pageBg(W, H)).d);
    for (const q of this.items) { const y = y0 + 4 + q.y - rd(this.sy); if (y + q.h > y0 - 4 && y < y1 + 4) q.d(this.m + q.c * (this.cw + 8), y, this.cw, this.t0) }
    D.rect(0, 0, W, y0 - 2, C.c0, 1); D.rect(0, 0, W, 1, C.c1, 1); D.rect(0, y0 - 5, W, 1, C.g0, 1); D.rect(0, y0 - 3, W, 1, C.g1, 1); D.rect(0, y0 - 2, W, 1, C.g0, 1); D.rect(0, y0 - 1, W, 2, C.blk, 1); D.text(this.name(), L.tall ? W / 2 : this.m + 4, 4, C.g2, C.ink, 1, L.tall ? .5 : 0);
    if (L.tall) { D.rect(0, y1 - 1, W, H - y1 + 1, C.blk, 1); D.rect(0, y1, W, 1, C.g0, 1); D.text(tip, W / 2, y1 + 4, C.gry, 0, 1, .5) } else D.text(tip, W - this.m - 24, 4, C.p0, C.ink, 1, 1);
    const X = W - (L.tall ? 18 : this.m + 17); D.box(X, 3, 14, 14, C.c1, C.ink); for (let i = 0; i < 6; i++) { D.rect(X + 4 + i, 7 + i, 2, 1, C.g2, 1); D.rect(X + 9 - i, 7 + i, 2, 1, C.g2, 1) }
    if (more) { const h = Math.max(14, vh * vh / th); D.rect(W - 3, y0 + 2, 2, vh - 4, C.blk, 1); D.rect(W - 3, y0 + 2 + (vh - 4 - h) * this.sy / (th - vh), 2, h, C.g0, 1) } UI.area('x', 0, 0, W, H);
  },
  ...o,
});
let opened = null; root.addEventListener('wheel', e => { if (opened && performance.now() - opened.at < 300) opened.p.scroll(e.deltaMode ? e.deltaY * 14 : e.deltaY * M().L.H / root.innerHeight) }, { passive: true });
const title = (s, c, col, n) => ({ h: 14, g: 2, col, d: (x, y, w) => { const a = D.tw(s); D.text(s, x + 2, y + 1, c, C.blk); if (n != null) D.text(n, x + 6 + a, y + 1, C.gry, C.blk); const b = a + (n != null ? D.tw(n) + 4 : 0) + 8; D.rect(x + b, y + 7, w - b, 1, C.ln, 1); D.rect(x + b, y + 8, w - b, 1, C.blk, 1) } });
const HOW = (d, tight) => { const who = d.by ? '被 ' + d.by + (tight ? ' 点' : ' 点的怪') : '被梅花A'; return d.how === 'raid' ? (tight ? '抢本事输给 ' : '抢金本事，输给 ') + d.by + ' 点' : d.how === 'gone' ? '倒下，没人来救' : d.from === 'boom' ? who + (d.by ? '炸死' : '扫死') : d.how !== 'bite' ? who + '砍死' : d.from === 'lane' ? who + '一口吞了' : ((tight ? { hand: '手里', rest: '歇着' } : { hand: '在手里', rest: '歇着时' })[d.from] || (tight ? '牌堆' : '在牌堆')) + who + '咬死' }; // tight：窄屏上短一点的说法
Scr.wall = page({
  name() { const r = M().run; return '名册：活着 ' + (this.alive || r.cards.length) + '，死了 ' + this.nd },
  list(w) {
    const r = M().run, B = M().cur === Scr.fight && r.stage === 'fight' ? root.Battle.B : null, out = [];
    // 一格牌：左边一块牌子写花色（或者在哪儿）和张数，右边一排排小牌
    const group = (nm, cs, c, s) => {
      if (!cs.length) return; cs = cs.slice().sort(byRank); const tw = nm ? 30 : 24, per = Math.floor((w - tw - 5) / 16), rows = Math.ceil(cs.length / per), h = Math.max(rows * 21 + 7, 28), N = cs.length + '';
      out.push({ h, col: 0, d: (x, y) => { D.box(x, y, w, h, C.blk, C.ink); D.rect(x + 1, y + 1, w - 2, h - 2, C.dk2, 1); D.rect(x + 1, y + h - 2, w - 2, 1, C.dk, 1); D.rect(x + 1, y + 1, tw - 1, h - 2, c, 1); D.rect(x + 1, y + 1, tw - 1, 1, C.p0, 1); D.rect(x + tw, y + 1, 1, h - 2, C.ink, 1); const my = y + rd(h / 2); if (nm) D.text(nm, x + tw / 2 + .5, my - 12, C.wht, C.ink, 1, .5); else D.text(T.SU[s], x + tw / 2 + 1, my - 12, C.p2, C.ink, 1, .5); S.digits(N, rd(x + tw / 2 + .5 - S.numW(N) / 2), my + 2, C.p2, C.ink); cs.forEach((q, i) => UI.mini(q, x + tw + 4 + (i % per) * 16, y + 4 + Math.floor(i / per) * 21)) } });
    };
    const dead = r.dead.slice(); if (B) { B.c.forEach(c => { if (c.w === 'dead') dead.push({ ...c, f: r.f }) }); const g = k => B.c.filter(c => c.w === k), deck = g('deck'); if (deck.length) out.push(title('牌堆里的先后，谁也不知道', C.gry, 0)); group('牌堆', deck, C.r1); group('手里', g('hand'), C.dgrn); group('场上', g('lane').concat(g('lie')), C.w2); group('歇着', g('rest'), C.b0); this.alive = B.c.filter(c => c.w !== 'dead').length } else { this.alive = r.cards.length; for (let s = 0; s < 4; s++) group('', r.cards.filter(c => c.s === s), C[S.DARK[s]], s) }
    // 有本事的：同一样本事的站一块儿
    const tr = (B ? B.c.filter(c => c.w !== 'dead') : r.cards).filter(c => c.t).sort(byRank); if (tr.length) { out.push(title('有本事的', C.yel, 1)); const by = R.TRAIT.map((q, k) => tr.filter(c => c.t === k && k)), wide = a => 14 + (a.length - 1) * Math.min(16, Math.floor(48 / a.length)), mw = Math.max(...by.filter(a => a.length).map(wide)); by.forEach((cs, k) => { if (!cs.length) return; const q = R.TRAIT[k], st = Math.min(16, Math.floor(48 / cs.length)), ls = lines(q.text + (q.more || ''), w - mw - 45), h = Math.max(25, ls.length * 12 + 7); out.push({ h, g: 2, col: 1, d: (x, y) => { UI.paper(x, y, w, h); cs.forEach((c, i) => UI.mini(c, x + 4 + i * st, y + rd(h / 2) - 9)); ls.forEach((l, i) => { const Y = y + rd((h - ls.length * 12) / 2) + i * 12, X = x + mw + 10; if (!i) D.text(q.name, X, Y, C.c1, 0); D.text(l, X + 29, Y, C.ink, 0) }) } }) }) }
    // 活着的老K：几点、会什么，一样一行；金的四个都会
    const ks = (B ? B.c.filter(c => c.w !== 'dead') : r.cards).filter(R.isK).sort((a, b) => a.s - b.s), who = [...ks.map(c => [c, c.ab, 0]), ...(r.gold.length ? [[null, r.gold, 1]] : [])]; out.push(title('老K 和他们的本事', C.yel, 1));
    for (const [c, ab, g] of who) { const ls = ab.length ? ab.flatMap(id => lines(R.ABILITY[id].text, w - 64).map((q, i) => [i ? null : id, q])) : [[null, '']], h = Math.max(38, ls.length * 14 + 6); out.push({ h, g: 2, col: 1, d: (x, y) => { const m = y + rd(h / 2), N = c ? c.r + '' : ''; UI.paper(x, y, w, h); D.rect(x + 2, y + 2, 22, h - 4, g ? C.g0 : C[S.DARK[c.s]], 1); if (c) { UI.kface(c.s, x + 13, m + 5); S.digits(N, x + 13 - (S.numW(N) >> 1), m + 7, C.wht, C.ink) } else { D.spr('crown', x + 13, m - 1, { top: 1 }); D.text('金', x + 13, m + 1, C.wht, C.ink, 1, .5) } if (!ab.length) return D.text('还没有本事', x + 29, m - 6, C.pe, 0); ls.forEach(([id, q], i) => { const Y = y + 4 + rd((h - 8 - ls.length * 14) / 2) + i * 14; if (id != null) D.text(R.ABILITY[id].name, x + 29, Y, g ? C.g0 : UI.abC(id), 0); D.text(q, x + 58, Y, C.ink, 0) }) } }) }
    // 死了的接在活人底下；太多了就分一半到另一列，两列差不多齐。右边本来空着，就整段放右边
    const n = this.nd = dead.length, tall = c => out.reduce((s, q) => s + (this.n < 2 || q.col === c ? q.h + (q.g == null ? 4 : q.g) : 0), 0), a = tall(0), b = tall(1), right = this.n > 1 && !b && n * 22 <= a + 88 ? 1 : 0, k = this.n < 2 || right ? n : cl(Math.ceil((b + n * 22 - a) / 44), Math.min(n, 4), n); out.push(n ? title('死了的', C.yel, right, n + ' 张') : title('还没人死', C.yel, right));
    dead.reverse().forEach((d, i) => { if (i === k) out.push(title('死了的，接着', C.yel, 1)); out.push({ h: 21, g: 1, col: i < k ? right : 1, d: (x, y) => { D.rect(x, y, w, 21, C.blk, 1); D.rect(x, y + 20, w, 1, C.dk2, 1); UI.mini(d, x + 3, y + 1, { dead: 1 }); D.text(T.FIGHT[d.f].h, x + 24, y + 4, C.gry, 0); D.text(HOW(d, w < 200), x + 66, y + 4, R.isK(d) ? C.hl : C.p0, 0) } }) }); return out;
  },
});
// 规则页每条左边的小画。(x,y)＝画框左上角，30 宽
const FIG = {
  打仗: (x, y, h, t) => S.draw({ r: 5, s: 0, id: 3 }, x + 14, y + h - 3, { t, top: 1, noshadow: 1 }),
  派人: (x, y, h) => { const c = y + rd(h / 2); UI.sback(x + 9, c + 14); UI.mini({ r: 4, s: 0 }, x + 9, c - 15); UI.mini({ r: 6, s: 1 }, x + 14, c - 8) },
  叠: (x, y, h) => [[2, 3], [8, 0], [14, 3]].forEach(([a, b], i) => UI.mini({ r: 7, s: [0, 2, 1][i] }, x + a, y + rd(h / 2) - 11 + b)),
  顺子: (x, y, h) => [4, 5, 6].forEach((r, i) => UI.mini({ r, s: [3, 0, 1][i] }, x + 1 + i * 7, y + rd(h / 2) - 7 - i * 3)),
  同花: (x, y, h) => [0, 1, 2, 3].forEach(s => D.text(T.SU[s], x + 9 + (s % 2) * 13, y + rd(h / 2) - 14 + (s >> 1) * 13, C[S.TINT[s]], C.ink, 1, .5)),
  漏了: (x, y, h, t) => { const q = S.draw({ r: 6, foe: 1, id: 5 }, x + 16, y + h - 3, { t, walk: 9, top: 1, noshadow: 1 }); if (q.fire) S.flame(q.fire[0], q.fire[1], t, 1) },
  撤: (x, y, h, t) => { S.draw({ r: 3, s: 2, id: 8 }, x + 13, y + h - 3, { t, top: 1, noshadow: 1, face: 'blink', nohand: 1 }); const k = Math.floor(t * 1.6) % 3; for (let i = 0; i <= k; i++) { const a = x + 20 + i * 3, b = y + 9 - i * 3; D.rect(a, b, 3, 1, C.ice, 1); D.px(a + 1, b + 1, C.ice, 1); D.rect(a, b + 2, 3, 1, C.ice, 1) } },
  老K: (x, y, h) => pin(D.make('scfigk' + h, 30, h, p => { const m = D.mas(D.snap('scfigk', 30, 48, () => S.draw({ r: 13, s: 1, id: 1 }, 15, 46, { t: 0, still: 1, top: 1, noshadow: 1, nohand: 1 }))); for (let j = 0; j < h - 1; j++) for (let i = 0; i < 30; i++) { const c = m.d[(j + 2) * 30 + i]; if (c) p(i, j + 1, c) } }), x, y), // 半身像，占满画框
  升点: (x, y, h, t) => { S.draw({ r: 3, s: 0, id: 6, up: 1 }, x + 11, y + h - 3, { t, top: 1, noshadow: 1, face: 'happy', nohand: 1 }); S.digits('+1', x + 18, y + 4 + (Math.sin(t * 5) > 0 ? 1 : 0), C.yel, C.ink) },
  怪: (x, y, h, t) => S.draw({ r: 5, foe: 1, k: 1, id: 9 }, x + 17, y + h - 3, { t, top: 1, noshadow: 1, face: 'fierce' }),
  冲: (x, y, h) => { UI.kface(0, x + 7, y + h - 6, { face: 'fierce' }); UI.plate(x + 14, y + h - 19, 2); UI.plate(x + 14, y + h - 34, 3) },
  断: (x, y, h) => { UI.plate(x, y + rd(h / 2) - 6, 2); UI.cross(x + 22, y + rd(h / 2)) },
  掉几点: (x, y, h) => { S.digits(6, x + 3, y + rd(h / 2) - 4, C.wht, C.ink); D.spr('tri', x + 11, y + rd(h / 2) - 2, { ax: 0, ay: 0, top: 1, mono: C.p1 }); S.digits(2, x + 19, y + rd(h / 2) - 4, C.yel, C.ink) },
  稳一手: (x, y, h) => { for (const k of [0, 1, 2]) UI.drum(x + [10, 4, 16][k], y + rd(h / 2) - 11 + (k ? 12 : 0), 1) },
  本事: (x, y, h) => { UI.badge(5, x + 1, y + rd(h / 2) - 14); UI.badge(2, x + 16, y + rd(h / 2) - 14); UI.badge(10, x + 1, y + rd(h / 2) + 2); UI.badge(3, x + 16, y + rd(h / 2) + 2, { gold: 1 }) },
  两个老K: (x, y, h) => { UI.kface(0, x + 7, y + h - 6, { face: 'fierce' }); UI.kface(1, x + 22, y + h - 6, { face: 'fierce' }) },
  梅花A: (x, y, h) => D.spr(twice('pip2'), x + 15, y + rd(h / 2) + 7, { top: 1 }),
  死了: (x, y, h) => D.spr(twice('skull'), x + 15, y + rd(h / 2) + 9, { top: 1 }),
};
Scr.help = page({
  name: () => '规则',
  list(w) {
    const out = []; for (const [a, b] of T.RULES) { const ls = lines(b, w - 51), h = Math.max(41, ls.length * 12 + 21), f = FIG[a]; out.push({ h, d: (x, y, w, t) => { UI.paper(x, y, w, h); const fh = Math.min(h - 6, 46), fy = y + rd((h - fh) / 2); D.rect(x + 3, fy, 32, fh, C.w1, 1); D.rect(x + 4, fy + 1, 30, fh - 2, C.dk2, 1); D.rect(x + 4, fy + fh - 6, 30, 5, C.f1, 1); D.rect(x + 4, fy + fh - 6, 30, 1, C.f2, 1); if (f) f(x + 4, fy, fh - 1, t); else D.spr(twice('pip1'), x + 19, fy + rd(fh / 2) + 7, { top: 1 }); const Y = y + rd((h - ls.length * 12 - 15) / 2); D.text(a, x + 40, Y, C.c1, 0); D.rect(x + 44 + D.tw(a), Y + 6, w - 50 - D.tw(a), 1, C.p0, 1); ls.forEach((l, i) => D.text(l, x + 40, Y + 14 + i * 12, C.ink, 0)) } }) }
    return out;
  },
});
})(window);
