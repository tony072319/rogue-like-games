'use strict';
// 把规则、画、声音、操作拼成一局游戏。
// 画面分三层：地底和家（整像素画，再按屏幕的真像素挪，镜头走起来才顺）、人和拖着的东西（单独一层，跟镜头错开也不抖）、界面。
(function (root) {
const { C, Board, cl } = PX, { Game, DT, TS, MID, TOP, R, CY, FLOOR, N, UP, FOE, LUMP, ROWS } = RULES, { FX, crack, rope, lump, beam } = FXS, { Hud, TXT, GRID } = HUDS, { hash } = MINE;
const MX = MID * TS + TS / 2, TAU = Math.PI * 2, nop = () => 0, Snd = root.Snd || { init: nop, mute: nop, pause: nop, play: nop, set: nop };
const lerp = (a, b, u) => a + (b - a) * u, rand = (a, b) => a + Math.random() * (b - a), buzz = n => { try { navigator.vibrate && navigator.vibrate(n) } catch (e) { } };
const cv = document.getElementById('c'), cx = cv.getContext('2d', { alpha: false }), mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };

// ==================== 屏幕 ====================
let DW = 1, DH = 1, DPR = 1, SU = 4, SF = 3, B, A, wc, wx, wi, ac, axx, ai, uc, ux, ui; const hud = new Hud();
// SU：在地下一个像素放大几倍；SF：打仗时退远看，放大几倍
function resize() {
  DPR = root.devicePixelRatio || 1; const r = cv.getBoundingClientRect(), w = Math.max(64, Math.round(r.width * DPR)), h = Math.max(64, Math.round(r.height * DPR)); if (w === DW && h === DH && B) return; DW = cv.width = w; DH = cv.height = h;
  let f = Math.max(1, Math.floor(Math.min(w / 372, h / 300))); if (h > w && w / (f + 1) >= 300) f++; SU = Math.max(1, Math.floor(Math.min(w / 228, h / 224))); SF = SU > 2 ? Math.max(1, Math.min(f, Math.floor(SU * .76))) : Math.min(SU, f);
  const W = Math.ceil(w / SF) + 7 & ~3, H = Math.ceil(h / SF) + 4; B = new Board(W, H); A = new Board(W, H); A.L = B.L; wc = mk(W, H); wx = wc.getContext('2d', { alpha: false }); wi = new ImageData(B.buf, W, H); ac = mk(W, H); axx = ac.getContext('2d'); ai = new ImageData(A.buf, W, H);
  edge(); hud.resize(w, h); uc = mk(hud.B.S, hud.B.M); ux = uc.getContext('2d'); ui = new ImageData(hud.B.buf, hud.B.S, hud.B.M); cam.s = cam.z0 = cam.z1 = cam.far ? SF : SU; cam.zt = 1;
}

const edge = () => { if (G) G.edge = Math.max(190, Math.min(420, DW / SF / 2 + 24)) }; // 怪从屏幕边上走出来

// ==================== 一局里的东西 ====================
let G, mine, fx, mode = 'title', t = 0, acc = 0, stop = 0, slow = 1, slowT = 0, openT = 0, sel = null, deep = 0, marks = new Map(), dead = [], scarf, hs, white = 0, fade = 0, msg = null, seen = {}, games = 0, mute = false, bankN = 0, bankT = 0, drilling = 0, endT = 0, opened = [], touch = !!(root.matchMedia && matchMedia('(pointer: coarse)').matches);
const cam = { x: 0, y: -60, vx: 0, vy: 0, s: 4, z0: 4, z1: 4, zt: 1, far: false };
function start(seed, m = 'play') {
  G = new Game({ seed: seed == null ? (Math.random() * 1e9 | 0) + 1 : seed }); edge(); mine = new MINE.Mine(G); fx = new FX((x, y) => y > -3 && G.solid(x, y) || y <= -3 && y > -9 && Math.abs(x) > 13 && Math.abs(x) < R); marks = new Map(); dead = []; scarf = MAN.scarf(); hs = { t: 0, hurt: 0, ang: Math.PI / 2, kick: 0, heat: 0, flash: 0, sway: 0, sv: 0, alarm: 0, shelf: [] };
  deep = 0; msg = null; acc = 0; stop = 0; slow = 1; slowT = 0; bankN = 0; opened = []; endT = 0; mode = m; hud.hpv = null; hud.seen = { iron: 0, cobalt: 0 }; for (const k in inp.hold) inp.hold[k] = 0; inp.stick = null; inp.aim = null; aimCam(0, true);
}
const say = (s, c, life = 2.6) => { msg = { s, c, t: 0, life } };
const pan = x => cl((x - cam.x) / (DW / cam.s / 2), -1, 1) * .7, at = x => ({ pan: pan(x) }), far = () => G.me.y > TOP ? .55 : 1;

// ==================== 手 ====================
// 手机：左手随便按哪儿拖，就是摇杆；右手按钮。在炮台上，按哪儿打哪儿。电脑：键盘，炮也可以用鼠标
const inp = { hold: {}, key: {}, ptr: new Map(), stick: null, aim: null, drop: 0, seat: false, use: null, moved: false };
const uiAt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * DPR / hud.z, (e.clientY - r.top) * DPR / hud.z] };
const worldAt = (x, y) => [cam.x + (x * hud.z - DW / 2) / cam.s, cam.y + (y * hud.z - DH / 2) / cam.s];
const down = id => !!inp.hold[id];
function press(id) {
  if (id === 'start') return begin(); if (id === 'again') { Snd.play('tap'); fade = 1; games++; return start() }
  if (id === 'pause') { Snd.play('tap'); mode = 'pause'; Snd.pause(false); return } if (id === 'go') { Snd.play('tap'); mode = 'play'; return } if (id === 'mute') { mute = !mute; Snd.mute(mute); Snd.play('tap'); return }
  if (id === 'shop') return shop(true); if (id === 'close') return shop(false); if (id === 'buy') return buy(); if (id.startsWith('up:')) { const k = id.slice(3); if (sel !== k) Snd.play('tap'); sel = k; return }
  if (id.startsWith('gift:')) { const k = id.slice(5); if (sel !== k) Snd.play('tap'); sel = k; return } if (id === 'take') return take();
  if (id === 'drop') inp.drop = 1; if (id === 'down') inp.seat = true; if (id.startsWith('gad:')) inp.use = id.slice(4);
}
function begin() { if (mode !== 'title') return; Snd.init(); Snd.play('open'); mode = 'play' }
const BEST = ['meter', 'drill', 'carry', 'gun', 'speed', 'hull', 'turn', 'sight', 'fix'];
function shop(on) { if (on) { if (mode !== 'play' || G.me.y > TOP - 6 || G.gun.seat || !G.go) return; mode = 'shop'; openT = 0; seen.shop = 1; if (G.hp < G.maxHp * .5 && G.can('fix')) sel = 'fix'; else sel = BEST.find(k => G.can(k)) || (sel && UP[sel] ? sel : 'drill'); Snd.play('open') } else if (mode === 'shop') { mode = 'play'; Snd.play('close') } }
function buy() { if (!sel || mode !== 'shop') return; if (G.buy(sel)) { seen.buy = 1; if (!G.can(sel)) { const k = BEST.find(k => G.can(k) && k !== 'fix'); if (k && G.cost(sel) == null) sel = k } } events(G.take()) }
function take() { if (mode !== 'offer' || !sel || openT < .35) return; const k = sel; if (G.pick(k)) { mode = 'play'; sel = null; const s = ICON.S[k]; hs.shelf.push(s); events(G.take()); say(`${TXT.gad[k][0]}到手了`, 'vd') } }

cv.addEventListener('pointerdown', e => {
  e.preventDefault(); try { cv.setPointerCapture(e.pointerId) } catch (q) { } touch = e.pointerType !== 'mouse'; Snd.init(); const [x, y] = uiAt(e), id = hud.at(x, y);
  if (id) { inp.ptr.set(e.pointerId, { id }); inp.hold[id] = (inp.hold[id] || 0) + 1; if (id === 'grab') return; if (/^(up|gift):|^(pause|drop|down|gad.*)$/.test(id) || id.startsWith('gad:')) press(id); return }
  if (mode !== 'play') return; if (G.gun.seat) { inp.ptr.set(e.pointerId, { aim: 1 }); inp.aim = [x, y]; return }
  if (!inp.stick) { inp.ptr.set(e.pointerId, { stick: 1 }); inp.stick = { x, y, dx: 0, dy: 0 } }
});
cv.addEventListener('pointermove', e => {
  const p = inp.ptr.get(e.pointerId); if (!p) return; const [x, y] = uiAt(e); if (p.aim) inp.aim = [x, y];
  if (p.stick && inp.stick) { const s = inp.stick, L = 25; let dx = (x - s.x) / L, dy = (y - s.y) / L; const n = Math.hypot(dx, dy); if (n > 1.25) { s.x += dx / n * (n - 1.25) * L; s.y += dy / n * (n - 1.25) * L } if (n > 1) { dx /= n; dy /= n } s.dx = dx; s.dy = dy }
});
const lift = e => { const p = inp.ptr.get(e.pointerId); Snd.init(); if (!p) return; inp.ptr.delete(e.pointerId); if (p.stick) inp.stick = null; if (p.aim && ![...inp.ptr.values()].some(q => q.aim)) inp.aim = null; if (p.id) { inp.hold[p.id] = Math.max(0, (inp.hold[p.id] || 1) - 1); if (e.type === 'pointerup' && /^(start|again|go|mute|shop|close|buy|take)$/.test(p.id)) { const [x, y] = uiAt(e); if (hud.at(x, y) === p.id) press(p.id) } } };
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift); cv.addEventListener('contextmenu', e => e.preventDefault()); for (const k of ['gesturestart', 'touchstart', 'touchmove']) cv.addEventListener(k, e => e.preventDefault(), { passive: false });
const KEY = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', Space: 'a', KeyQ: 'q' };
root.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; const k = KEY[e.code]; if (k || e.code === 'Enter') e.preventDefault(); if (e.repeat) return; touch = false; Snd.init(); if (k) inp.key[k] = 1; const ok = e.code === 'Space' || e.code === 'Enter', esc = e.code === 'Escape';
  if (e.code === 'KeyM') { mute = !mute; return Snd.mute(mute) }
  if (mode === 'title') { if (k || ok) begin(); inp.key.a = 0; return } if (mode === 'end') { if (ok && openT > .8) press('again'); return } if (mode === 'pause') { if (ok || esc || e.code === 'KeyP') press('go'); inp.key.a = 0; return }
  if (mode === 'offer') { const a = G.offer, i = a.indexOf(sel); if (k === 'l') sel = a[0]; if (k === 'r') sel = a[a.length - 1]; if (k === 'l' || k === 'r') Snd.play('tap'); if (ok) { take(); inp.key.a = 0 } return }
  if (mode === 'shop') { if (ok) { buy(); return } if (esc || e.code === 'KeyE') return shop(false); let j = GRID.findIndex(r => r.includes(sel)), i = j < 0 ? 0 : GRID[j].indexOf(sel); if (j < 0) j = 0; if (k === 'l') i = (i + 2) % 3; if (k === 'r') i = (i + 1) % 3; if (k === 'u') j = (j + 2) % 3; if (k === 'd') j = (j + 1) % 3; if ('lrud'.includes(k || '-')) { sel = GRID[j][i]; Snd.play('tap') } return }
  if (esc || e.code === 'KeyP') return press('pause'); if (e.code === 'KeyE') return shop(true); if (k === 'q') { inp.drop = 1; inp.dropT = .3 } const n = +(/^Digit([1-4])$/.exec(e.code) || [])[1]; if (n) { const g = Object.keys(G.gad).filter(q => q !== 'lift')[n - 1]; if (g) inp.use = g }
});
root.addEventListener('keyup', e => { const k = KEY[e.code]; if (k) inp.key[k] = 0 }); root.addEventListener('blur', () => { inp.key = {} });
document.addEventListener('visibilitychange', () => { Snd.pause(document.hidden); if (document.hidden && mode === 'play' && !G.over) mode = 'pause' });
// 这会儿手上按着什么，翻成规则看得懂的
function hands(dt) {
  const K = inp.key, o = { x: (K.r || 0) - (K.l || 0), y: (K.d || 0) - (K.u || 0), grab: !!K.a || down('grab'), fire: !!K.a, aim: null, drop: false, seat: inp.seat, use: inp.use }; inp.seat = false; inp.use = null;
  if (o.x && o.y) { o.x *= .78; o.y *= .78 } if (inp.stick && Math.hypot(inp.stick.dx, inp.stick.dy) > .28) { o.x = inp.stick.dx; o.y = inp.stick.dy; const n = Math.hypot(o.x, o.y), q = cl((n - .2) / .5, 0, 1) / n; o.x *= q; o.y *= q } if (o.x || o.y) inp.moved = true;
  if (K.q || down('drop')) { inp.dropT = (inp.dropT == null ? .3 : inp.dropT) - dt; if (inp.dropT <= 0) { inp.drop = 1; inp.dropT = .12 } } else inp.dropT = .3; if (inp.drop) { o.drop = true; inp.drop = 0 }
  if (G.gun.seat && inp.aim) { const [x, y] = worldAt(...inp.aim), h = CY - y; o.aim = h < 2 ? (x > 0 ? .02 : Math.PI - .02) : Math.atan2(h, x); o.y = 0 } return o;
}

// ==================== 发生了什么 → 看见什么、听见什么 ====================
const CRY = { walker: 'growl', flyer: 'screech', tick: 'chitter', brute: 'roar' };
const ON = {
  hit(e) { const k = e.c + ',' + e.r; marks.set(k, { c: e.c, r: e.r, dx: e.dx, dy: e.dy, hot: .09 }); const hard = e.hard >= 2, x = e.x - e.dx * 12, y = e.y - e.dy * 12; fx.stones(x, y, e.mole ? 2 : 4 + (hard ? 1 : 2), e.layer, e.dx, e.dy, .8, hard); if (!e.mole) { fx.star(x, y, 5 + e.u * 3, 'fa4', .07); fx.flash(x, y, 46, 90, .09); if (hard) fx.sparks(x, y, 5, { a: Math.atan2(-e.dy, -e.dx), v: 130 }); else fx.sparks(x, y, 2, { a: Math.atan2(-e.dy, -e.dx), v: 80 }) } Snd.play(hard ? 'hitHard' : 'hit', { v: e.mole ? .3 : .8, p: 1 + .5 * e.u, ...at(e.x) }) },
  wall(e) { fx.sparks(e.x - e.dx * 12, e.y - e.dy * 12, 5, { a: Math.atan2(-e.dy, -e.dx), v: 120 }); Snd.play('hitHard', { v: .6, p: .7, ...at(e.x) }) },
  break(e) { opened.push([e.c, e.r]); marks.delete(e.c + ',' + e.r); deep = Math.max(deep, e.r + 1); if (!e.room) fx.add({ k: 'pop', x: e.x, y: e.y, c: C.fa4, life: .06 }); fx.stones(e.x, e.y, e.room ? 7 : 13, e.layer, e.dx * .4, e.dy * .4, 1, e.hard >= 2); fx.dust(e.x, e.y, e.room ? 2 : 4, e.layer); if (!e.room) fx.flash(e.x, e.y, 60, 120, .12); if (boomed > 6) return; boomed++; Snd.play('crumble', { v: e.room ? .4 : .9, p: rand(.92, 1.08), ...at(e.x) }); if (e.ore) { const k = e.ore === 'cobalt'; fx.sparks(e.x, e.y, 10, { v: 110, c: k ? ['k3', 'k2', 'k1'] : FIRE }); fx.star(e.x, e.y, 11, k ? 'k3' : 'i3', .2); Snd.play('ore', { p: k ? 1.5 : 1, ...at(e.x) }) } },
  find(e) { fx.ring(e.x, e.y, 6, 40, e.what === 'relic' ? 'q2' : 'vc', .6, 2.4); fx.sparks(e.x, e.y, 18, { v: 90, c: ['fa4', 'vc', 'q1'], life: .8 }); fx.flash(e.x, e.y, 110, 200, .5); Snd.play('find', at(e.x)); stop = .12; buzz(20) },
  grab(e) { fx.star(e.x, e.y, 6, 'wht', .12); Snd.play('grab', { p: 1 + .06 * Math.min(12, e.n), ...at(e.x) }); seen.grab = 1; buzz(6) },
  drop(e) { Snd.play('drop', at(e.x)) }, tok(e) { if (Math.abs(e.x - G.me.x) + Math.abs(e.y - G.me.y) < 150) Snd.play('hit', { v: .14, p: 1.7, ...at(e.x) }) },
  bank(e) { bankN = bankT > 0 ? bankN + 1 : 0; bankT = .7; const k = e.kind === 'cobalt'; fx.star(e.x, e.y, 8, k ? 'k3' : 'i3', .16); fx.sparks(e.x, e.y, 5, { a: -1.57, w: .9, v: 70, c: k ? ['k3', 'k2', 'k1'] : FIRE }); Snd.play('bank', { p: Math.min(2, 2 ** (Math.min(bankN, 12) / 12)) * (k ? 1.12 : 1) }) },
  count() { if (!games) say('怪在路上了，趁这会儿再挖一趟', 'vd', 3.4) },
  offer(e) { mode = 'offer'; sel = e.o[0]; openT = 0; Snd.play('find') }, pick() { Snd.play('buy') }, relic() { Snd.play('find'); white = .5; say('宝贝到家了，守住最后一拨！', 'vc', 4) },
  plant(e) { Snd.play('drop', at(e.x)) }, boom(e) { boomed = 0; fx.bump(6); fx.ring(e.x, e.y, 8, e.r + 10, 'fa4', .35, 4); fx.sparks(e.x, e.y, 46, { v: 260, life: .6, fat: 1 }); for (let i = 0; i < 12; i++) fx.add({ k: 'dust', x: e.x + rand(-30, 30), y: e.y + rand(-30, 30), vx: rand(-40, 40), vy: rand(-50, 20), r: 5, r1: rand(12, 24), c: C[i % 3 ? 's0' : 'h0l'], life: rand(.5, 1.2) }); fx.flash(e.x, e.y, 190, 255, .4); white = .35; stop = .06; Snd.play('boom', { v: .8, ...at(e.x) }); buzz(40) },
  mole(e) { Snd.play('chitter', { v: .6, p: 1.3, ...at(e.x) }) }, moled(e) { fx.dust(e.x, e.y, 5, 0); Snd.play('tap', { v: .5, ...at(e.x) }) },
  tele(e) { for (const q of [e.from, e.to]) { fx.ring(q[0], q[1], 4, 30, 'q2', .4, 3); fx.sparks(q[0], q[1], 20, { v: 90, c: ['q3', 'q2', 'q1'], g: -60, life: .7 }); fx.flash(q[0], q[1], 90, 200, .35) } cam.x = e.to[0]; cam.y = e.to[1]; cam.vx = cam.vy = 0; scarf.on = false; white = .35; Snd.play('open', { p: 1.3 }) },
  deny() { Snd.play('deny') }, buy(e) { Snd.play('buy'); hs.sv += .03; buzz(10) }, soon() { Snd.play('bell'); hs.ring = 2.4; say('快来了！', 'vf', 2) },
  wave(e) { Snd.play('bell'); hs.ring = 3; seen.wave = (seen.wave || 0) + 1; fx.bump(1.4); if (e.final) { fx.bump(4); Snd.play('roar', { v: .8 }) } },
  spawn(e) { const f = e.f; if (f.type === 'tick' && f.id % 5) return; Snd.play(CRY[f.type], { v: far() * .7, pan: f.side * .75, p: rand(.92, 1.1) }); if (f.type !== 'flyer') Snd.play('land', { v: far() * (f.type === 'brute' ? 1 : .55), pan: f.side * .75 }) },
  calm(e) { Snd.play('calm'); if (e.wave === 2 && !games) say('打退了！最底下埋着一只石手，拖回家就赢', 'vh', 4.5); else say(`第 ${e.wave - 1} 拨打退了`, 'vh', 2.2) },
  ouch(e) { const big = e.n >= 30, a = Math.atan2(CY - e.y, e.x), x = Math.cos(a) * R, y = CY - Math.sin(a) * R; if (G.me.y < TOP + 20) { fx.bump(big ? 4.5 : e.fire ? 1.2 : 2, -Math.cos(a) * (big ? 3 : 1.4), Math.sin(a) * .8); white = Math.max(white, big ? .18 : .06) } hs.flash = .09; hs.sv += -Math.cos(a) * (big ? .14 : .05); fx.sparks(x, y, big ? 26 : 9, { c: ['wht', 't9', 't8', 'ob'], a: -a, w: 1.3, v: big ? 170 : 110, life: .6, g: 260 }); if (e.fire) { fx.ring(x, y, 2, 13, 'fa4', .22, 2); fx.sparks(x, y, 12, { v: 90 }) } Snd.play(e.fire ? 'splat' : 'thump', { v: far() * (big ? 1 : .8), ...at(x) }); const q = Math.floor((1 - G.hp / G.maxHp) * 9); if (q > (hs.crk || 0)) Snd.play('crack', { v: far(), ...at(x) }); hs.crk = q; buzz(big ? 50 : 18) },
  spit(e) { const f = e.f; fx.ring(f.x - f.side * 10, f.y, 2, 9, 'fa3', .18, 2); Snd.play('spit', { v: far() * .8, ...at(f.x) }) },
  die(e) { const f = e.f, v = f.vw || (f.vw = {}), big = f.type === 'brute', h = FOE[f.type].cy; Object.assign(v, { st: 'die', u: 0, x: f.x, y: f.y, hp: 0 }); dead.push({ v, t: 0, life: big ? 1.7 : f.type === 'tick' ? .6 : 1 }); let b = null; try { b = BEAST.bits && BEAST.bits(v) } catch (q) { } if (b) fx.bits(b); fx.ash(f.x, f.y - h, big ? 60 : f.type === 'tick' ? 5 : 20, { w: FOE[f.type].r, h: FOE[f.type].r }); fx.ring(f.x, f.y - h, 4, FOE[f.type].r * 1.9, 'fa4', .22, 2); fx.sparks(f.x, f.y - h, big ? 40 : f.type === 'tick' ? 3 : 14, { v: big ? 220 : 130, fat: big }); fx.flash(f.x, f.y - h, 80, 160, .2); if (big) { stop = .1; fx.bump(4); white = .2 } else if (f.type !== 'tick') { stop = .03; fx.bump(.8) } Snd.play(big ? 'dieBig' : 'die', { v: far() * (f.type === 'tick' ? .35 : .9), p: f.type === 'tick' ? 1.5 : rand(.9, 1.1), ...at(f.x) }) },
  seat(e) { Snd.play('tap'); if (e.on) { seen.seat = (seen.seat || 0) + 1; inp.stick = null; for (const [k, p] of inp.ptr) if (p.stick) inp.ptr.delete(k) } }, zap(e) { if (e.on) { Snd.play('zap'); hs.hot = .14 } },
  burn(e) { const v = e.f.vw; if (v) { v.hx = e.x; v.hy = e.y } if (Math.random() < .75) fx.sparks(e.x, e.y, 2, { c: ['zc', 'zb', 'fa4', 'fa2'], v: 130, life: .35 }); if (Math.random() < .25) fx.ash(e.x, e.y, 1, { w: 3, h: 3 }) }, fizz(e) { fx.sparks(e.x, e.y, 10, { v: 90 }); Snd.play('splat', { v: .3, p: 1.5, ...at(e.x) }) },
  save() { white = 1; slow = .25; slowT = 1.3; fx.bump(7); fx.ring(0, CY, 20, 420, 'q2', 1.1, 9); fx.ring(0, CY, 10, 330, 'q3', .9, 5); Snd.play('find', { p: .8 }); Snd.play('boom', { v: .7 }); say('罩子碎了，宝贝替你烧光了怪！', 'vc', 4) },
  win() { endT = .01; Snd.play('win'); for (let i = 0; i < 60; i++) fx.add({ k: 'spark', x: rand(-60, 60), y: CY - R + rand(-10, 20), vx: rand(-60, 60), vy: rand(-150, -40), cs: [C.q3, C.q2, C.vc, C.fa3], life: rand(.8, 2), g: 60, w: 1 }) },
  lose() { endT = .01; slow = .3; slowT = .9; white = .9; fx.bump(9); Snd.play('boom'); Snd.play('crack'); buzz(200); hs.broken = true; for (let i = 0; i < 150; i++) { const a = rand(.05, Math.PI - .05), r = rand(R - 6, R + 2), v = rand(30, 190); fx.add({ k: 'stone', x: Math.cos(a) * r, y: CY - Math.sin(a) * r, vx: Math.cos(a) * v, vy: -Math.sin(a) * v - 30, r: rand(.8, 2.6), c: C[['t9', 't8', 'oc', 'ob', 'wht'][i % 5]], life: rand(.8, 2.2), g: 260 }) } fx.sparks(0, -20, 60, { v: 240, fat: 1, life: .9 }); fx.ash(0, -20, 60, { w: 50, h: 20 }) },
};
const FIRE = ['fa4', 'fa3', 'fa2', 'fa1']; let boomed = 0;
function events(l) { boomed = Math.min(boomed, 0); for (const e of l) (ON[e.k] || nop)(e); if (opened.length) { mine.open(opened); opened = [] } }

// ==================== 提示：第一局一步一句 ====================
function guide(o) {
  const m = G.me, home = m.y < TOP - 6, T = touch, fight = G.phase === 'fight'; o.warn = null; o.up = false; o.demo = false; if (fight && !home && !G.gun.seat) { o.warn = '怪来了，快回家！'; o.up = true; return } if (msg && msg.t < msg.life) { o.hint = msg.s; return } o.hint = null; if (G.over) return; if (fight && home && !G.gun.seat) { o.hint = '往上飞，坐上炮台'; return }
  const near = G.near, tow = G.load.length, has = k => G.lumps.some(q => q.k === k && q.st !== 'bank');
  if (G.gun.seat) { if (seen.seat < 3 && !seen.shot) o.hint = T ? '手指按住天上，炮就往那儿打' : '按住鼠标，炮就往那儿打'; if (G.gun.hit) seen.shot = (seen.shot || 0) + 1; return }
  if (near && near.k === 'box' && !tow) { o.hint = '里头有宝贝，拖回家才打得开'; return } if (near && near.k === 'relic') { o.hint = '就是它！拖回家，再守住一拨就赢了'; return } if (games) return;
  if (!G.dug) { if (m.y < TOP + 20) { o.hint = T ? '按住屏幕往下拖，就往下飞' : '按住 S 往下飞'; o.demo = true } else { o.hint = '顶着土别松手，就会一直挖'; o.demo = true } return }
  if (!G.got.iron) { if (!tow && has('iron') && near) o.hint = T ? '按住「捡」，把铁拴上' : '按住空格，把铁拴上'; else if (tow) o.hint = '往上飞，拖回家。拴得越多飞得越慢'; else if (!has('iron')) o.hint = '再往下挖，找那种橙红的铁'; return }
  if (!fight && home && !seen.buy && G.go && hud.rich(G)) o.hint = T ? '铁够了，点「升级」换家伙' : '铁够了，按 E 换家伙';
}

// ==================== 镜头 ====================
function aimCam(dt, snap) {
  const m = G.me, home = m.y < TOP + 8, far = mode !== 'title' && (G.phase === 'fight' && (home || G.gun.seat) || !!G.over), s1 = far ? SF : SU; cam.far = far; if (s1 !== cam.z1) { cam.z0 = cam.s; cam.z1 = s1; cam.zt = 0 } cam.zt = Math.min(1, cam.zt + dt / 1.1); const u = cam.zt, e = u * u * (3 - 2 * u); cam.s = u >= 1 ? cam.z1 : 1 / lerp(1 / cam.z0, 1 / cam.z1, e);
  const tall = DH > DW, H = DH / s1, W = DW / s1, pt = at0(m); let tx = 0, ty; if (far) ty = -((tall ? .66 : .76) - .5) * H; else if (home) ty = 50 - ((tall ? .7 : .88) - .5) * H; else { const lim = Math.max(0, MX + 24 - W / 2), up = tall ? H * .08 : 0, low = TOP + ROWS * TS + 20 - H / 2 + (tall ? H * .3 : 0); tx = cl(pt[0], -lim, lim); ty = Math.min(pt[1] + up, Math.max(low, 0)) } // 竖屏：人放高一点，下面那截让给手指和按钮
  if (snap) { cam.x = tx; cam.y = ty; cam.vx = cam.vy = 0; cam.s = cam.z0 = cam.z1 = s1; cam.zt = 1; return } const w = far || home ? 3.6 : 4.6; for (let r = dt; r > 1e-5; r -= 1 / 120) { const h = Math.min(r, 1 / 120); cam.vx += (-2 * w * cam.vx - w * w * (cam.x - tx)) * h; cam.vy += (-2 * w * cam.vy - w * w * (cam.y - ty)) * h; cam.x += cam.vx * h; cam.y += cam.vy * h }
}
// 两步之间的位置：屏幕比 60 帧快也顺
let al = 1; const at0 = o => o.X == null || Math.abs(o.x - o.X) + Math.abs(o.y - o.Y) > 30 ? [o.x, o.y] : [lerp(o.X, o.x, al), lerp(o.Y, o.y, al)];
function keep() { const q = o => { o.X = o.x; o.Y = o.y }; q(G.me); G.lumps.forEach(q); G.foes.forEach(q); G.shots.forEach(q); G.moles.forEach(q); G.gun.A = G.gun.a }

// ==================== 画 ====================
function draw(dt) {
  const s = cam.s, W = Math.min(B.S, Math.ceil(DW / s) + 2), H = Math.min(B.M, Math.ceil(DH / s) + 2), sh = fx.shake, qx = cam.x - DW / 2 / s + fx.kx + Math.sin(t * 83) * sh * .55, qy = cam.y - DH / 2 / s + fx.ky + Math.sin(t * 71 + 2) * sh * .55, ox = Math.floor(qx), oy = Math.floor(qy), me = G.me, [mx, my] = at0(me), under = my > TOP - 6, seat = G.gun.seat;
  B.size(W, H); B.begin(C.blk, 30); if (oy < TOP) SKY.draw(B, ox, oy, t); if (oy + H > TOP) B.copy(mine.d, mine.W, mine.H, ox + MX, oy - TOP);
  if (oy < TOP + 8) { hs.t = t; hs.store = G.store; hs.alarm = hs.ring > 0; hs.fight = G.phase === 'fight'; hs.hurt = 1 - G.hp / G.maxHp; HOME.back(B, ox, oy, hs) }
  if (oy + H > TOP) underground(ox, oy, W, H);
  for (const q of G.lumps) if (q.st !== 'tow') thing(B, q, ox, oy);
  if (under || !seat) { const k = under ? 1 : .45; B.light(mx - ox, my - oy, 96, 210 * k, 2); B.light(mx - ox, my - oy, 40, 60 * k) }
  if (oy < TOP + 60) { HOME.lights(B, ox, oy, hs); if (!hs.broken) { hs.ang = G.gun.A == null ? G.gun.a : lerp(G.gun.A, G.gun.a, al); HOME.front(B, ox, oy, hs) } else for (let i = 0; i < 7; i++) { const x = -48 + i * 16, h = 5 + Math.abs(Math.sin(t * (5 + i) + i)) * 9; for (let j = 0; j < h; j++) B.rect(x - ox + Math.sin(t * 9 + j * .5 + i) * 1.5 - (1 - j / h) * 3, -8 - j - oy, (1 - j / h) * 6 + 1, 1, C[j < h * .3 ? 'fa4' : j < h * .6 ? 'fa3' : 'fa2'], 1); B.glow(x - ox, -12 - oy, 26, [150, 60, 16], .8) } }
  if (seat && !hs.broken) sitting(ox, oy); battle(ox, oy); fx.lights(B, ox, oy); fx.draw(B, ox, oy); B.end(); wx.putImageData(wi, 0, 0, 0, 0, W, H);
  cx.imageSmoothingEnabled = false; const dx = -(qx - ox) * s, dy = -(qy - oy) * s; cx.drawImage(wc, 0, 0, W, H, Math.round(dx), Math.round(dy), W * s, H * s);
  if (!seat && !(hs.broken && !under)) actor(ox, oy, W, H, dx, dy, s, mx, my, dt); if (white > .01) { const v = Math.round(Math.min(1, white) * 235); cx.globalCompositeOperation = 'color-dodge'; cx.fillStyle = `rgb(${v},${v * .97 | 0},${v * .86 | 0})`; cx.fillRect(0, 0, DW, DH); cx.globalCompositeOperation = 'source-over' } // 闪一下：亮的地方更亮，黑地还是黑的
  if (fade > .01) { cx.globalAlpha = Math.min(1, fade); cx.fillStyle = '#05060b'; cx.fillRect(0, 0, DW, DH); cx.globalAlpha = 1 }
}
const lock = { q: null, t: 0 };
// 掉出来的矿、箱子、宝贝
function thing(Q, q, ox, oy) {
  const [x0, y0] = at0(q), x = x0 - ox, y = y0 - oy; if (x < -20 || y < -20 || x > Q.W + 20 || y > Q.H + 20) return; if (q.k === 'box' || q.k === 'relic') { Q.spr(ICON.S[q.k], x, y - 2); if (q.st === 'free') { const u = .5 + .5 * Math.sin(t * 3); B.glow(x, y, 26, q.k === 'box' ? [110, 80, 30] : [60, 130, 80], .5 + u * .5); if (Math.random() < .06) fx.sparks(q.x + rand(-9, 9), q.y + rand(-9, 5), 1, { v: 12, g: -40, c: q.k === 'box' ? ['fa4', 'vc'] : ['q3', 'q1'], life: 1 }) } return } lump(Q, q, x, y, t); if (G.near === q && q.st === 'free' && mode === 'play') { if (lock.q !== q) { lock.q = q; lock.t = t } const u = cl((t - lock.t) / .22, 0, 1), r = 7 + Math.sin(t * 7) * .7 + (1 - u) * (1 - u) * 13; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { Q.line(x + a * r, y + b * r, x + a * (r - 2.6), y + b * r, C.vd, 1); Q.line(x + a * r, y + b * r, x + a * r, y + b * (r - 2.6), C.vd, 1) } }
}
function underground(ox, oy, W, H) {
  // 裂口
  for (const [k, q] of marks) { const e = G.at(q.c, q.r); if (!e.solid || e.hp >= e.max) { marks.delete(k); continue } crack(B, q.c, q.r, 1 - e.hp / e.max, (q.c - MID) * TS - TS / 2 - ox, TOP + q.r * TS - oy, q.dx, q.dy, q.hot > 0) }
  // 矿在暗处偶尔闪一下
  const c0 = Math.max(0, Math.floor((ox + MX) / TS)), c1 = Math.min(G.cols - 1, Math.floor((ox + W + MX) / TS)), r0 = Math.max(0, Math.floor((oy - TOP) / TS)), r1 = Math.min(G.rows - 1, Math.floor((oy + H - TOP) / TS)); for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) { const e = G.at(c, r); if (!e.ore || !e.solid) continue; const u = (t * .45 + hash(c, r, 401) * 7) % 3.1; if (u > .22) continue; let op = false; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!G.at(c + i, r + j).solid) op = true; if (!op) continue; const k = Math.floor(t * .45 / 3.1 + 9), x = (c - MID) * TS - TS / 2 + 5 + hash(c, r, k) * 14 - ox, y = TOP + r * TS + 5 + hash(r, c, k) * 14 - oy, l = Math.sin(u / .22 * Math.PI) * 3.4, q = C[e.ore === 'cobalt' ? 'k3' : 'i3']; B.line(x - l, y, x + l, y, q, 1); B.line(x, y - l, x, y + l, q, 1) }
  // 宝贝：升降井的风、回来的记号、炸药、小地鼠
  if (G.gad.lift) { const y1 = G.shaft(); for (let i = 0; i < 40; i++) { const h = y1 - TOP, y = y1 - ((i * 41 + t * 70) % h), x = (hash(i, 3, 71) - .5) * 18; B.line(x - ox, y - oy, x - ox, y - oy - 3 - hash(i, 4, 71) * 4, C.e0s) } B.rect(-10 - ox, y1 - 3 - oy, 20, 2, C.ob); B.rect(-10 - ox, y1 - 3 - oy, 20, 1, C.od) }
  const k = G.gad.tele && G.gad.tele.mark; if (k) { const x = k[0] - ox, y = k[1] - oy; for (let i = 0; i < 3; i++) { const r = 4 + ((t * 9 + i * 5) % 15); B.ring(x, y, r, 1.2, C[i % 2 ? 'q1' : 'q2'], 1) } B.glow(x, y, 30, [40, 130, 80], .8) }
  for (const b of G.bombs) { const x = b.x - ox, y = b.y - oy, on = Math.sin((1.5 - b.t) ** 2 * 26) > 0; B.spr(ICON.S.bomb, x, y); if (on) { B.disc(x, y, 5, C.fa4, 1); B.glow(x, y, 46, [200, 90, 30], 1) } B.ring(x, y, N.boom * TS, 1, on ? C.fa2 : C.fa1, 1); if (Math.random() < .5) fx.sparks(b.x + 4, b.y - 9, 1, { v: 50, a: -1.5 }) }
  for (const q of G.moles) { const [x, y] = at0(q), a = q.dig ? Math.sin(t * 60) * 1.2 : 0; B.spr(ICON.S.mole, x - ox + a * q.dx, y - oy + a * q.dy + Math.abs(Math.sin(t * 16)) * -1.5 * !q.dig, { flip: q.dx < 0, a: q.dy ? q.dy * 1.57 : 0 }); B.light(x - ox, y - oy, 46, 120) }
  // 灰尘在灯光里飘
  if (Math.random() < .3 && G.me.y > TOP) fx.add({ k: 'mote', x: G.me.x + rand(-70, 70), y: G.me.y + rand(-60, 60), vx: rand(-4, 4), vy: rand(-6, 2), c: C.h0l, life: rand(1.5, 3.5) });
}
// 人和拴着的东西：单独一层
function actor(ox, oy, W, H, dx, dy, s, mx, my, dt) {
  const m = G.me, rx = Math.round(mx), ry = Math.round(my), fx0 = mx - rx, fy0 = my - ry, ex = ox + fx0, ey = oy + fy0, D = m.dig, u = D ? 1 - m.cd / N.hitGap : 0, back = D ? Math.sin(Math.min(1, u) * Math.PI) * 2.6 : 0, bob = D || m.ground ? 0 : Math.sin(t * 3.2) * .8, nk = MAN.neck({ x: mx, y: my, face: m.face }); MAN.scarfStep(scarf, nk[0], nk[1], dt, m.y < TOP ? 14 : 0, t);
  A.size(W, H); let x0 = rx - 34, y0 = ry - 30, x1 = rx + 34, y1 = ry + 34; for (const q of G.load) { x0 = Math.min(x0, q.x - 16); y0 = Math.min(y0, q.y - 16); x1 = Math.max(x1, q.x + 16); y1 = Math.max(y1, q.y + 16) } x0 = Math.max(0, Math.floor(x0 - ox)); y0 = Math.max(0, Math.floor(y0 - oy)); x1 = Math.min(W, Math.ceil(x1 - ox)); y1 = Math.min(H, Math.ceil(y1 - oy)); if (x1 <= x0 || y1 <= y0) return;
  for (let y = y0; y < y1; y++) { const i = y * A.S; A.A.fill(0, i + x0, i + x1); A.T.fill(0, i + x0, i + x1) } A.G.length = 0;
  if (G.load.length) { const p = [[mx, my + 5]]; for (const q of G.load) p.push(at0(q)); rope(A, p, ex, ey, t); for (let i = G.load.length - 1; i >= 0; i--) thing(A, G.load[i], ex, ey) }
  MAN.drawScarf(A, scarf, ex, ey); MAN.draw(A, { x: mx, y: my, vx: m.vx, vy: m.vy, face: m.face, dig: D ? { ...D, k: 0 } : null, ground: m.ground || !!D && false, t, still: 1 }, ex, ey); A.cut(x0, y0, x1, y1); axx.putImageData(ai, 0, 0, x0, y0, x1 - x0, y1 - y0);
  const kx = D ? -D.dx * back : 0, ky = (D ? -D.dy * back : 0) + bob; cx.drawImage(ac, x0, y0, x1 - x0, y1 - y0, Math.round(dx + (x0 + fx0 + kx) * s), Math.round(dy + (y0 + fy0 + ky) * s), (x1 - x0) * s, (y1 - y0) * s);
  // 飞起来身后掉几粒火星
  if (!m.ground && !D && Math.hypot(m.vx, m.vy) > 30 && Math.random() < .2) fx.add({ k: 'spark', x: mx - m.face * 5, y: my + 9, vx: rand(-12, 12), vy: rand(20, 50), cs: [C.fa3, C.fa2, C.fa1], life: rand(.3, .6), g: 40, w: 1 });
}
// 坐在炮台上：人吊在镜子底下，抓着把手
function sitting(ox, oy) { const a = G.gun.a; MAN.draw(B, { x: 0, y: -27, vx: 0, vy: 0, face: Math.cos(a) > 0 ? 1 : -1, dig: null, ground: true, t, still: 1 }, ox, oy) }
function battle(ox, oy) {
  const g = G.gun, a = hs.ang, [x0, y0] = HOME.muzzle(a); if (g.seat && G.lv.sight && !g.on) for (let d = 6; d < 330; d += 7) B.px(x0 + Math.cos(a) * d - ox, y0 - Math.sin(a) * d - oy, C.za, 1);
  for (const q of dead) if (q.v.type) BEAST.draw(B, q.v, ox, oy, t);
  for (const f of G.foes) { const v = f.vw || (f.vw = { id: f.id, type: f.type }), [x, y] = at0(f); v.x = x; v.y = y; v.dir = f.dir; v.walk = f.walk; v.st = f.st; v.u = f.u; v.hurt = f.hurt; v.hp = f.hp / f.max; BEAST.draw(B, v, ox, oy, t) }
  for (const q of G.shots) { const [x, y] = at0(q); if (BEAST.spit) BEAST.spit(B, x - (BEAST.spit.length > 6 ? 0 : ox), y - (BEAST.spit.length > 6 ? 0 : oy), q.vx, q.vy, t); else { B.disc(x - ox, y - oy, 3, C.fa3, 1); B.disc(x - ox, y - oy, 1.6, C.fa4, 1) } }
  if (g.on) { const u = Math.cos(a), v = Math.sin(a), x1 = u * g.len, y1 = CY - v * g.len; beam(B, x0 - ox, y0 - oy, x1 - ox, y1 - oy, t, G.lv.gun, Math.max(0, hs.hot || 0) / .14); if (g.hit) { const r = 3 + Math.sin(t * 50) * 1.3 + G.lv.gun * .5; B.disc(x1 - ox, y1 - oy, r + 1, C.zb, 1); B.disc(x1 - ox, y1 - oy, r, C.zc, 1); B.glow(x1 - ox, y1 - oy, 28, [60, 110, 104], .8) } }
}

// ==================== 一帧一帧 ====================
let last = 0, raf = 0;
function frame(now) { raf = requestAnimationFrame(frame); const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; tick(dt) }
function tick(dt) {
  if (!DW || !B) return; t += dt; openT += dt; fade = Math.max(0, fade - dt * 2.6); white = Math.max(0, white - dt * (1.2 + white * 5)); bankT = Math.max(0, bankT - dt); if (msg) msg.t += dt; if (slowT > 0) { slowT -= dt; if (slowT <= 0) slow = 1 }
  const live = mode === 'play' || mode === 'end', o = mode === 'play' ? hands(dt) : null;
  if (stop > 0) stop -= dt; else if (live) { acc += dt * slow; while (acc >= DT && (mode === 'play' || mode === 'end')) { acc -= DT; keep(); events(G.step(o || {})); if (o) { o.drop = o.seat = false; o.use = null } if (G.over) for (const q of G.foes) q.hp = q.hp } } else if (mode === 'shop') { keep(); G.bank(dt); events(G.take()) }
  al = live ? cl(acc / DT, 0, 1) : 1; if (o && o.use) inp.use = o.use; if (o && o.drop) inp.drop = 1; if (o && o.seat) inp.seat = true;
  const fdt = mode === 'pause' || mode === 'offer' ? 0 : dt * (stop > 0 ? .15 : slow); fx.step(fdt); for (const q of marks.values()) q.hot -= dt; for (const d of dead) { d.t += fdt; d.v.u = Math.min(1, d.t / d.life) } dead = dead.filter(d => d.t < d.life); mine.work(3);
  hs.ring = Math.max(0, (hs.ring || 0) - dt); hs.flash = Math.max(0, hs.flash - dt); hs.hot = Math.max(0, (hs.hot || 0) - dt); hs.sv += (-hs.sway * 30 - hs.sv * 2.2) * dt; hs.sway += hs.sv * dt * 6; hs.heat = lerp(hs.heat, G.gun.on ? 1 : 0, 1 - Math.exp(-dt * 18)); hs.kick = G.gun.on ? 1.4 + Math.sin(t * 90) * .5 : hs.kick * Math.exp(-dt * 16);
  if (endT > 0) { endT += dt; if (endT > (G.over === 'win' ? 2.2 : 1.7) && mode !== 'end') { mode = 'end'; openT = 0 } }
  aimCam(mode === 'pause' || mode === 'offer' ? 0 : dt); draw(mode === 'pause' || mode === 'offer' ? 0 : dt); drawHud(dt); noise();
}
const st = { hint: null, warn: null, hintT: 0, off: [], down }; let lastS = '';
function drawHud(dt) {
  guide(st); const s = (st.warn || '') + (st.hint || ''); if (s !== lastS) { st.hintT = 0; lastS = s } st.hintT += dt; const k = cam.s / hud.z, off = []; if (G.phase === 'fight' && cam.far) for (const f of G.foes) { const x = (f.x - cam.x) * k + hud.W / 2, y = (f.y - 10 - cam.y) * k + hud.H / 2; if (x < 2 || x > hud.W - 2) off.push({ x: x < 2 ? -1 : 1, y }) }
  const at = y => (y - cam.y) * k + hud.H / 2; Object.assign(st, { muzzle: at(-106), cellar: at(46), far: cam.far, G, mode, t, touch, sel, openT, stick: mode === 'play' && !G.gun.seat ? inp.stick : null, off, mute, deep, time: G.t }); hud.draw(st, dt); ux.putImageData(ui, 0, 0); cx.imageSmoothingEnabled = false; cx.drawImage(uc, 0, 0, hud.W, hud.H, 0, 0, hud.W * hud.z, hud.H * hud.z);
}
function noise() {
  const m = G.me, live = mode === 'play', dig = live && m.dig, e = dig ? G.at(dig.c, dig.r) : null, fight = G.phase === 'fight'; if (dig) drilling = .12; else drilling = Math.max(0, drilling - 1 / 60);
  Snd.set({ drill: drilling > 0 ? 1 : 0, hard: e ? e.hard / 3 : 0, jet: live && !G.gun.seat ? cl(Math.hypot(m.vx, m.vy) / 90, 0, 1) : 0, load: live ? cl(G.weigh() / 8, 0, 1) : 0, beam: live && G.gun.on ? 1 : 0, burn: live && G.gun.hit ? 1 : 0, depth: cl((m.y - TOP) / (ROWS * TS), 0, 1), out: m.y < TOP - 6 ? 1 : 0, danger: fight ? 1 : G.go ? cl(1 - G.left / (G.lv.meter ? 14 : 9), 0, 1) : 0, fight: fight ? 1 : 0, hp: cl(G.hp / G.maxHp, 0, 1), over: G.over ? 1 : 0 });
}

const q = new URLSearchParams(location.hash.slice(1)); SKY.build(); for (let i = 0; i < 3; i++) MINE.rocks(i);
const seed0 = q.get('seed') ? +q.get('seed') : undefined; G = { me: { x: 0, y: -24 }, gun: {}, phase: 'quiet' }; resize(); start(seed0, 'title'); aimCam(0, true); root.addEventListener('resize', resize); if (root.ResizeObserver) new ResizeObserver(resize).observe(cv);
root.DIG = { get G() { return G }, get mode() { return mode }, set mode(v) { mode = v }, get fx() { return fx }, get cam() { return cam }, get hs() { return hs }, get scale() { return { DW, DH, SU, SF, ui: hud.z, W: hud.W, H: hud.H } }, hud, inp, seen, start, tick, press, stop() { cancelAnimationFrame(raf) }, go() { last = performance.now(); raf = requestAnimationFrame(frame) }, set sel(v) { sel = v } };
document.body.classList.add('on'); last = performance.now(); raf = requestAnimationFrame(frame);
})(window);
