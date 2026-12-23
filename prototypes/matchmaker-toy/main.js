'use strict';
// 画面、操作、停顿和震动。规则在 core.js，画像素的工具在 draw.js，声音在 sound.js。
(() => {
const { C } = Core, D = Draw, I = D.ID, sx = D.sx, sy = D.sy, B = D.B;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, hyp = Math.hypot, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs, rnd = Math.random;
const out = t => 1 - (1 - cl(t)) ** 3, back = t => { t = cl(t) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t }, ease = t => { t = cl(t); return t * t * (3 - 2 * t) };
const Snd = window.Snd || { play() {}, unlock() {}, mood() {}, mute() {}, muted: true };
const cv = document.getElementById('cv'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k, d) { try { const v = localStorage.getItem('yuanyang.' + k); return v == null ? d : JSON.parse(v) } catch (e) { return d } }, set(k, v) { try { localStorage.setItem('yuanyang.' + k, JSON.stringify(v)) } catch (e) {} } };
const SC = .62, FOOT = 13;

// —— 屏幕：选一个整数倍的像素大小，竖屏横屏都铺满
let W = 0, H = 0, PX = 1, BM = 76, half = 120, top = 340;
function fit() {
  const dpr = window.devicePixelRatio || 1, dw = Math.max(160, innerWidth) * dpr, dh = Math.max(160, innerHeight) * dpr; let b = null;
  for (let s = 1; s <= 16; s++) { const w = Math.floor(dw / s), h = Math.floor(dh / s); if (s > 1 && (w < 214 || h < (w > h * 1.15 ? 288 : 232))) break; const W1 = Math.min(w, 900), H1 = Math.min(h, 600), a = abs(Math.log(W1 * H1 / 124000)); if (!b || a < b.a) b = { a, s, w: W1, h: H1 } }
  if (b.w === W && b.h === H && b.s / dpr === PX) return false; W = b.w; H = b.h; PX = b.s / dpr; D.size(cv, W, H); cv.style.width = W * PX + 'px'; cv.style.height = H * PX + 'px';
  BM = H > 400 ? 78 : 60; top = cl(H - BM - (W > H * 1.15 ? 62 : 84), 165, 350); half = cl(W / 2 + (W < H ? 3 : -30), 104, 200); return true;
}
let trees = [], lamps = [];
function scene(seed) {
  const R = Core.rng(seed); const panx = Math.max(0, half + 16 - W / 2) + 12; const side = W > H * 1.15; lamps = [[-half + 6, -top * .3], [half - 6, -top * .56], [-half + 12, -top * .82]]; if (side) lamps.push([half - 20, -top * .16]);
  D.world({ seed, top, half, panx, y0: Math.min(BM - H, -top - 84) - 96, y1: BM + 6, moon: [side ? half * .82 : 8, -top - 58], pond: side && W / 2 > half + 60 ? [half + 62, -top * .42] : null, lights: [[29, 0, 134, 128, 1.15], [103, 1, 106, 128, 1.15], [-8, 6, 74, 118, 1.15], ...lamps.map(([x, y]) => [x + 7, y - 40, 58, 122, 1])] });
  trees = [];
  const ok = (x, y, g) => trees.every(t => hyp(t.x - x, (t.y - y) * 1.6) > g) && lamps.every(l => hyp(l[0] - x, (l[1] - y) * 1.3) > 24);
  const names = ['pine', 'peach', 'pine', 'bush', 'peach', 'pine']; let n = 0;
  for (let y = -top - 4; y < 20; y += 21) for (const s of [-1, 1]) for (let c = 0; c < (side ? 6 : 1); c++) { const x = s * (half + 9 + c * 42 + R() * 22), yy = y + R() * 18; if (abs(x) > W / 2 + panx + 30 || !ok(x, yy, 36)) continue; if (side && s > 0 && hyp(x - half - 62, (yy + top * .42) * 1.7) < 84) continue; trees.push({ n: names[n++ % 6], x, y: yy, p: R() * 6 }) }
  for (const u of [-.62, .6]) { const x = u * half + R() * 10, y = -top - 14 + R() * 4; if (ok(x, y, 26)) trees.push({ n: 'bush', x, y, p: R() * 6 }) }
}

// —— 状态
let S, bot = null, mode = 'title', mt = 0, clock = 0, stop = 0, slow = 0, slowK = 1, flash = 0, shT = 0, shA = 0, vib = 0, vibT = 0, wipe = 0, wipeTo = null, crank = 0, manP = 'idle', manT = 0, shown = 0, coins = [], bits = [], fx = [], duos = [], sky = [], seats = {}, bubble = null, cap = null, camx = 0, camy = 0, best = store.get('best', 0), nights = store.get('nights', 0), tut = {}, starFx = [], tripNote = null, quiet = 0, card = null, dawn = 0, tense = 0, hint = 0;
const fxAdd = (life, draw, delay = 0) => fx.push({ t: -delay, life, draw }); let todo = [], pairAt = -9; const later = (d, f) => todo.push({ d, f }); // 过一会儿再做，只做一次
const light = v => { flash = Math.max(flash, calm ? v * .3 : v) };
const shake = (a, t) => { if (calm) return; if (a >= shA * (shT > 0 ? 1 : 0)) { shA = a; shT = t } };
const say = (s, life = 2.6, icons, pri = 0) => { if (cap && cap.pri > pri) return; if (cap && cap.s === s) { cap.life = Math.max(cap.life, cap.t + life); return } cap = { s, t: 0, life, icons, pri } }; // pri 高的没说完，低的不许盖
function newNight(first, seed) { paused = false; todo = []; pairAt = -9; S = Core.night({ half, top, seed, first, safe: nights < 3 }); coins = []; bits = []; fx = []; duos = []; sky = []; seats = {}; bubble = null; shown = 0; dawn = 0; card = null; starFx = []; tripNote = null; quiet = 0; tense = 0; stop = slow = flash = 0; manP = 'idle'; camx = 0; camy = BM - H; S.ev.length = 0 }
const go = (f) => { if (!wipeTo) { wipeTo = f; wipe = .001 } };
function title() { mode = 'title'; mt = 0; cap = null; newNight(false, 41 + Math.floor(rnd() * 1e6)); bot = Bot.player({ seed: 3 + Math.floor(rnd() * 999), skill: .95, sizes: [3, 3, 4], tries: 14 }) }
function play() { mode = 'play'; mt = 0; bot = null; tut = {}; cap = null; hint = 0; newNight(nights === 0, Math.floor(rnd() * 1e9)) }

// —— 操作：按住＝飞，松手＝收，手指在哪边就往哪边甩
const P = { down: false, x: 0, y: 0, wx: 0, wy: 0, t0: 0, type: 'mouse', seen: false, fresh: false, spd: 0, lock: null }, keys = {}, F = new Map(); let tap = null, idleT = 0, paused = false; // F＝还按着的手指
const place = (x, y) => { P.x = x; P.y = y; P.wx = x - W / 2 + D.camx; P.wy = y + D.camy }; // 山上的位置只在手指动时才算：镜头走了，指的还是老地方
function pos(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / PX, (e.clientY - r.top) / PX] }
const inBox = (b, x, y, m = 0) => b && x >= b[0] - m && y >= b[1] - m && x <= b[0] + b[2] + m && y <= b[1] + b[3] + m;
let muteBox = null, againBox = null;
const swinging = () => S.phase === 'reel' || S.phase === 'taut';
function down(e) {
  e.preventDefault(); try { cv.focus({ preventScroll: true }) } catch (_) {} Snd.unlock(); const [x, y] = pos(e); F.set(e.pointerId, [x, y]); try { cv.setPointerCapture(e.pointerId) } catch (_) {}
  if (P.down && e.pointerId !== P.id) { if (swinging()) { P.id = e.pointerId; place(x, y) } return } // 两个拇指轮流甩：听后按下的那个
  Object.assign(P, { id: e.pointerId, t0: clock, type: e.pointerType, seen: true, spd: 0, moved: 0, lock: null }); place(x, y);
  if (inBox(muteBox, x, y, 7)) { Snd.mute(!Snd.muted); store.set('mute', Snd.muted); return }
  if (mode === 'title') { if (mt > .3) { Snd.play('gong'); go(play) } return }
  if (mode === 'card') { if (card && card.t > .9 && (inBox(againBox, x, y, 6) || card.t > 3)) { Snd.play('gong'); go(play) } return }
  P.down = true; if (paused) { paused = false; P.let = false; tap = null; P.fresh = false } else press();
}
function press() { tap = null; P.fresh = S.phase === 'idle' || S.phase === 'zip' || S.phase === 'snapped' || S.phase === 'reel' && S.r < C.HOMER + S.reel * (P.type === 'mouse' ? .6 : .38) }
// 收线时指向哪：手指点在发光的同类身上，就直奔它；别处只看左右，按高按低一个样
function point() { const x = P.wx, y = P.wy; let b = null, bd = 22; for (const m of S.mobs) if (m.want) { const d = hyp(m.x - x, m.y - y); if (d < bd) { bd = d; b = m } } return b ? Math.atan2(b.x, -b.y) : Math.atan2(x, Math.max(96, -y)) }
function move(e) { const [x, y] = pos(e); if (F.has(e.pointerId)) F.set(e.pointerId, [x, y]); if (P.down ? e.pointerId !== P.id : e.pointerType !== 'mouse') return; const d = hyp(x - P.x, y - P.y); P.moved += d; if (S.phase === 'reel') tut.mv = (tut.mv || 0) + abs(x - P.x); P.spd = P.spd * .6 + d * .4; P.type = e.pointerType; P.seen = true; place(x, y) }
function up(e) {
  Snd.unlock(); F.delete(e.pointerId); if (!P.down || e.pointerId !== P.id) return; const other = [...F].pop();
  if (S.phase === 'fly' && !bot) { if (!other && clock - P.t0 < .17 && P.moved < 12) { const q = target(); tap = { p: [cl(q[0], -S.half - 4, S.half + 4), cl(q[1], -S.top - 6, -16)], t: 0, n: 0 } } else P.let = true }
  if (other) { P.id = other[0]; P.fresh = false; P.lock = null; place(...other[1]) } else P.down = false;
}
cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault()); cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 'go', Enter: 'go' };
addEventListener('keydown', e => { const k = KEY[e.code]; if (e.code === 'KeyM' && !e.repeat) { Snd.mute(!Snd.muted); store.set('mute', Snd.muted) } if (!k) return; e.preventDefault(); if (e.repeat) return; Snd.unlock(); if (paused) { paused = false; return } keys[k] = true; P.seen = false; if (mode === 'title' && mt > .3) { Snd.play('gong'); go(play) } else if (mode === 'card' && card && card.t > .9 && k === 'go') { Snd.play('gong'); go(play) } else if (k === 'go') keys.hit = true });
addEventListener('keyup', e => { const k = KEY[e.code]; if (k) keys[k] = false });
function target() { // 手指停在谁身上就追着谁，挂上了就停在原地；触屏时线头比手指高一点，免得被挡住
  const x = P.wx, y = P.wy, L = P.lock; if (L && hyp(P.x - L.x, P.y - L.y) < 6) { const m = S.mobs.find(q => q.id === L.id); if (m) L.p = [m.x, m.y]; return L.p } P.lock = null;
  if (P.spd < 2.2) { let b = null, bd = 19; for (const m of S.mobs) { const d = hyp(m.x - x, m.y - y); if (d < bd) { bd = d; b = m } } if (b) { P.lock = { id: b.id, x: P.x, y: P.y, p: [b.x, b.y] }; return P.lock.p } } return [x, y - (P.type === 'touch' ? 20 : 0)];
}
function command(dt) {
  if (bot) return bot(S, dt); if (mode !== 'play' || wipeTo) return {};
  const kx = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), ky = (keys.d ? 1 : 0) - (keys.u ? 1 : 0), hit = keys.hit; keys.hit = false;
  if (S.phase === 'idle') { P.let = false; if (S.trip && S.pt < .1) return {}; if (P.down && P.fresh) return { fly: target() }; if (kx || ky) return { dir: [kx, ky] }; return {} }
  if (S.phase === 'fly') {
    if (hit) return { reel: true }; if (P.let) { P.let = false; return { reel: true } } if (kx || ky) return { dir: [kx, ky] }; if (P.down) return { fly: target() };
    if (tap) { const h = S.head; tap.n += dt; if (tap.n > 1.4) { tap = null; return { reel: true } } if (hyp(tap.p[0] - h.x, tap.p[1] - h.y) < 9) tap.t += dt; else { const m = S.mobs.find(q => hyp(q.x - tap.p[0], q.y - tap.p[1]) < 14); if (m) tap.p = [m.x, m.y] } if (tap.t > .5) { tap = null; return { reel: true } } return { fly: tap.p } }
    return P.seen ? { reel: true } : {};
  }
  if (S.phase === 'reel' || S.phase === 'taut') {
    if (kx) return { push: kx }; if (P.down || P.type === 'mouse' && P.seen) { return { aim: point() } } return {};
  }
  return {};
}

// —— 发生了什么 → 看到什么、听到什么
const NAME = { cat: '猫', carp: '鲤鱼', gourd: '葫芦', mouse: '老鼠', rabbit: '兔子' };
const LINES = { cat: ['说好的对象呢？', '我猫粮都没吃。'], carp: ['我都快晒干了。', '你行不行啊？'], gourd: ['我一肚子气。', '白洗澡了。'], mouse: ['差评我写好了。', '下趟再没有，我就发。'], rabbit: ['腿都等麻了。', '我请假来的！'] };
const screenIn = (x, y, m = 26) => [cl(x, m, W - m), cl(y, 44, H - m)];
// 撞上：光在它俩身后炸开，金币从身后往外飞，别盖住主角
function burstAt(x, y, big, c1 = I.yel, c2 = I.red) { const R = 21 + Math.min(6, big) * 1.4; fxAdd(.55, u => { const X = sx(x), Y = sy(y); if (u < .2) { D.disc(X, Y, R + 5 - u * 20, I.ink, 1); D.disc(X, Y, R + 3 - u * 20, u < .1 ? c1 : I.lyel, 1) } D.burst(X, Y, (u - .05) / .9, 10 + big * 2, 24, 48 + big * 8, c1); D.burst(X, Y, (u - .12) / .88, 10 + big * 2, 20, 34 + big * 7, c2, .36, 0); if (u > .12 && u < .75) D.ring(X, Y, R + out(u * 1.2) * (18 + big * 5), 2, I.white, 1) }); fx[fx.length - 1].under = 1 }
function money(x, y, n, val, r0 = 0) { const X = sx(x), Y = sy(y); for (let i = 0; i < n; i++) { const a = -PI / 2 + (i / (n - 1 || 1) - .5) * 2.9 + (rnd() - .5) * .3, v = 95 + rnd() * 75; coins.push({ x: X + cos(a) * r0, y: Y + sin(a) * r0, vx: cos(a) * v, vy: sin(a) * v, t: -.05 - i * .008, hold: .34 + rnd() * .2 + i * .022, val: val / n, p: rnd() * 6, back: r0 ? .2 : 0 }) } }
function puff(x, y, n = 5) { for (let i = 0; i < n; i++) { const a = i / n * 6.28 + rnd(); bits.push({ x, y, vx: cos(a) * (18 + rnd() * 16), vy: sin(a) * 9 - 8, g: 0, t: 0, life: .35 + rnd() * .2, c: I.smk, r: 2.4, top: 0 }) } }
function spark(x, y, n, sp, cs, g = 240) { for (let i = 0; i < n; i++) { const a = rnd() * 6.28, v = sp * (.4 + rnd() * .8); bits.push({ x, y, vx: cos(a) * v, vy: sin(a) * v - sp * .35, g, t: 0, life: .4 + rnd() * .5, c: cs[i % cs.length], r: i % 3 ? 1 : 1.6, top: 1 }) } }
function wordAt(name, x, y, o = {}) { if (mode === 'title') return; if (o.one && o.one !== 'clear') for (const f of fx) if (f.one === o.one) f.life = Math.min(f.life, Math.max(f.t, 0) + .06); const life = o.life || .8; fxAdd(life, (u, t) => { const s0 = o.sc || 1; let z = s0 * (t < .15 ? mix(o.pop || 1.8, 1, Math.round(back(t / .15) * 5) / 5) : 1); if (u > .84) z = s0 * (1 - Math.ceil((u - .84) / .16 * 3) * .25); const [X, Y] = o.fix ? [x, y] : screenIn(sx(x), sy(y), o.m || 34); D.spr('w_' + name, X, Y - (o.rise || 0) * out(u), { sc: Math.max(.1, z), rot: o.rot || 0, top: 1, ay: .5, off: 0 }) }, o.delay || 0); fx[fx.length - 1].one = o.one }
const cut = (one, t) => { for (const f of fx) if (f.one === one) { f.life = Math.min(f.life, Math.max(f.t, 0) + t); if (f.t < 0) f.life = 0 } };
const pose = (p, t = .8) => { manP = p; manT = t };
const EV = {
  spawn() {}, empty() {}, gone(e) { puff(e.x, e.y + 8, 4) },
  launch() { pose('throw', .35); Snd.play('throw'); bubble = null; cut('clear', .1); Snd.mood('fly') },
  hook(e) { buzz(9); stop = Math.max(stop, .045); shake(1.4, .1); Snd.play('hook', { k: e.k, n: e.n }); fxAdd(.3, u => { D.burst(sx(e.x), sy(e.y), u, 8, 12, 27, I.white, .2, 0); D.ring(sx(e.x), sy(e.y), 9 + u * 17, 2, I.yel, 1) }); spark(e.x, e.y, 5, 70, [I.white, I.red]); vib = Math.max(vib, 3); vibT = 0 },
  fray() { Snd.play('fray'); buzz([15, 40, 15]); if (nights === 0) say('线快磨断了，快松手！', 1.2, null, 3) },
  taut(e) { Snd.play('taut', { n: e.n }); vib = 9; vibT = 0; light(14); shake(3.4, .16); slow = .2; slowK = .3; tap = null; const x = e.x, y = e.y; fxAdd(.3, u => D.burst(sx(x), sy(y), u, 12, 16, 46, I.white, .1)); if (e.n >= 4 && e.n > (S.topHung || 3) && mode === 'play') { S.topHung = e.n; quiet = .1; banner = 0; bannerY = sy(e.y) < H * .52 ? .72 : .27 } else if (mode === 'play') fxAdd(.55, (u, t) => { const z = .8 * (t < .04 ? 2 : t < .08 ? 1.5 : 1) * (u > .88 ? .5 : 1); D.spr('w_shou', sx(e.x > 0 ? -58 : 58), sy(-64), { sc: Math.max(.1, z), rot: .1, top: 1, ay: .5, off: 0 }) }); Snd.mood('reel') },
  reel() {}, zip() { Snd.play('zip') },
  leap(e) { Snd.play('leap'); fxAdd(.28, u => D.text('！', sx(e.x), sy(e.y) - 24 - u * 8, I.yel, I.ink, 1, .5)) },
  pair(e) {
    const m = e.mul, q = Math.min(6, m), soft = e.how === 'fly' || e.how === 'door', last = e.left === 0, side = e.x > 0 ? -1 : 1; pairAt = clock; for (const f of fx) if (f.one === 'near') f.life = Math.min(f.life, Math.max(f.t, 0) + .05); buzz(last ? 40 + m * 8 : 10 + m * 6);
    stop = Math.max(stop, soft ? .05 : [0, 0, .06, .085, .12, .165, .2][q] + (last ? .04 + q * .02 : 0)); light(soft ? 14 : 14 + m * 11 + (last ? 26 : 0)); shake(soft ? 1.2 : [0, 0, 1.5, 2.5, 4, 5.2, 6.4][q] + (last ? 1.4 : 0), .13 + m * .014); vib = 5 + m * 1.1; vibT = 0; if (last) { lastY = sy(e.y); Snd.duck && Snd.duck() }
    burstAt(e.x, e.y, soft ? 0 : m); money(e.x, e.y, soft ? 5 : 6 + m * 2, e.val, 15); spark(e.x, e.y, 6 + m * 2, 90 + m * 10, [I.yel, I.red, I.white]); Snd.play('pair', { m, chain: e.how === 'chain', soft, left: e.left });
    if (!soft) wordAt('x' + Math.min(9, m), e.x + side * 42, e.y - 46, { pop: 1.5, life: .7 + m * .03, rot: -side * .13, rise: 10, sc: Math.min(1.1, .8 + m * .045), one: 'x' }); if (e.how === 'chain' && !last) wordAt('again', e.x + side * 62, e.y - 12, { life: .7, rot: -side * .08, delay: .08, one: 'again' });
    duos.push({ k: e.k, x: e.x, y: e.y, t: 0, s: rnd() * 6, dir: -side, m: soft ? 0 : m }); if (last) slow = Math.max(slow, .2), slowK = .35;
  },
  bump(e) { Snd.play('bump', { end: e.end }); shake(e.end ? 1.8 : 1, .09); const m = S.mobs.find(q => q.id === e.id); if (m) m.hitT = clock; spark(e.x, e.y, 3, 60, [I.white, I.lyel]) },
  near(e) { if (clock - pairAt < .7) return; Snd.play('near'); wordAt('near', e.x, e.y - 22, { life: .9, sc: 1, rise: 8, one: 'near', m: 54 }); const m = S.mobs.find(q => q.id === e.id); if (m) m.trip = clock },
  clear(e) { const y = lastY < H * .54 ? H * .6 : H * .28; pose('glad', 1.6); wordAt('clear', W / 2, y, { fix: 1, life: 1.3, sc: Math.min(1, (W - 20) / 175), delay: .06, one: 'clear' }); wordAt('dbl', W / 2, y + 42, { fix: 1, life: 1, sc: .95, rot: -.07, delay: .36, one: 'clear' }); later(.06, () => Snd.play('clear', { p: e.pairs })); later(.36, () => { cut('x', .02); light(70); money(0, -40, Math.min(26, 10 + e.pairs * 3), e.bonus); for (const q of [-46, 0, 46]) spark(q, -26, 14, 150, [I.yel, I.red, I.org, I.white]); shake(4, .25) }) },
  snap(e) { buzz([40, 30, 60]); Snd.play('snap'); stop = .1; shake(5, .3); light(40); pose('shock', 1.2); wordAt('snap', W / 2, H * .34, { fix: 1, life: 1.2, sc: .95 }); const R0 = S.rope.map(q => ({ x: q.x, y: q.y })); fxAdd(.7, u => { const n = R0.length, c = n * .55; const seg = (a, b, pull) => { for (let i = a; i < b - 1; i++) { const f = q => { const p = R0[q], k = out(u); return [sx(mix(p.x, pull[0], k * .8) + sin(q * .9 + u * 20) * 9 * u), sy(mix(p.y, pull[1], k * .8) + u * u * 40)] }; const [x, y] = f(i), [x2, y2] = f(i + 1); D.line(x, y, x2, y2, 2, I.red, 1) } }; seg(0, Math.floor(c), [0, 0]); seg(Math.floor(c), n, [e.x, e.y]) }); if (nights === 0) say(e.lost ? '线断了，全跑了，扣一颗星' : '线断了，全跑了', 2.4, null, 4); if (e.lost) lostStar(); P.fresh = false; todo = [] },
  bad(e) { Snd.play('bad'); pose('shock', 1.3); if (e.lost) lostStar(e.k); say(nights === 0 ? NAME[e.k] + '白等了两趟，给了差评' + (e.lost ? '，扣一颗星' : '') : NAME[e.k] + '给了差评', nights === 0 ? 2.8 : 1.4, null, 2) },
  stay(e) { bubble = { k: e.k, s: LINES[e.k][Math.floor(rnd() * 2)], t: -.35 }; if (!S.guestSaid && nights === 0) { S.guestSaid = 1; say('没撮合成的赖在门口，下一趟得带上', 2.8, null, 1) } },
  trip(e) { Snd.play(e.cleared ? 'home2' : e.left ? 'grumble' : 'home', { n: e.pairs }); tripNote = { t: 0, e }; if (e.left === 1 && e.hits) wordAt('one', W / 2, H * .34, { fix: 1, life: 1.15, sc: .95, rot: -.04, delay: .12, one: 'clear' }); tense = 0; Snd.mood('idle') },
  over(e) { if (mode === 'title') return; mode = 'dawn'; mt = 0; Snd.mood('dawn') },
};
// 大字先算好，免得第一次蹦出来时顿一下
const warm = []; const prewarm = () => { warm.length = 0; for (let m = 2; m <= 6; m++) for (const d of [-1, 1]) warm.push(['w_x' + m, Math.min(1.1, .82 + m * .04), 1, 1, d * .13, 0]); for (const d of [-1, 1]) warm.push(['w_again', 1, 1, 1, d * .08, 0]); warm.push(['w_near', 1, 1, 1, 0, 0], ['w_clear', Math.min(1, (W - 20) / 175), 1, 1, 0, 0], ['w_dbl', .95, 1, 1, -.07, 0], ['w_snap', .95, 1, 1, 0, 0], ['w_one', .95, 1, 1, -.04, 0], ['w_shou', 1.15, 1, 1, .06, 0], ['w_dawn', 1, 1, 1, -.03, 0], ['man_pull', 1.6, 1, 1, -.13, 1.6]); for (const k of Core.KINDS) for (const q of ['ho', 'hp', 'oh', 'wo', 'wp']) for (const z of [.56, .64]) for (let a = -3; a <= 3; a++) warm.push([k + '_' + q, z, 1, 1, a * PI / 32, 1]) };
let banner = -1, bannerY = .3, ticked = 0, lastY = 0;
const buzz = p => { try { if (mode === 'play' && !Snd.muted && navigator.vibrate) navigator.vibrate(p) } catch (e) {} };
function lostStar(k) { const i = S.stars; starFx.push({ i, t: 0 }); if (k) fxAdd(.7, u => { const a = [sx(52), sy(20)], b = [14 + i * 13, 13]; D.spr('slip', mix(a[0], b[0], ease(u)), mix(a[1], b[1], ease(u)) - sin(u * PI) * 40, { sc: 1.1, rot: sin(u * 9) * .4, top: 1, ay: .5 }) }) }

// —— 每一帧
function tick(real) {
  real = Math.min(real, .05); clock += real; mt += real; let dt = real; P.spd *= Math.exp(-real * 9);
  if (banner >= 0) { banner += real; if (banner > .5) banner = -1 } if (quiet > 0) { quiet -= real; dt = 0 } else if (stop > 0) { stop -= real; dt = 0 } else if (slow > 0) { slow -= real; dt *= slowK } else if (tense > 0) dt *= .5;
  const n = Math.max(1, Math.ceil(dt / .009)); for (let i = 0; i < n && dt > 0; i++) { Core.step(S, dt / n, command(dt / n)); if (S.ev.length) { const E = S.ev.splice(0); for (const e of E) (EV[e.type] || (() => {}))(e); if (stop > 0 || quiet > 0) break } }
  // 快擦到最后一两只的对象时，时间慢下来
  tense = Math.max(0, tense - real); if (S.phase === 'reel' && S.bag.length && S.bag.length <= 2 && S.pt > .5 && !(S.tens > clock)) for (const b of S.bag) for (const m of S.mobs) if (m.k === b.k && !m.leap && hyp(m.x - b.x, m.y - b.y) < 50 && S.r < S.r0 * .7) { tense = .42; S.tens = clock + 1.3; Snd.play('heart') }
  const fdt = stop > 0 ? real * .45 : real; flash = Math.max(0, flash - real * 190); shT = Math.max(0, shT - real); vibT += real; vib *= Math.exp(-real * 6.5); manT -= real;
  crank += real * (stop > 0 || quiet > 0 ? 0 : S.phase === 'reel' ? 15 * (1 + 1.6 * S.rush) : S.phase === 'zip' ? 26 : S.phase === 'fly' ? -hyp(S.head.vx, S.head.vy) * .035 : 0);
  if (S.phase === 'reel' && !(stop > 0) && !(quiet > 0)) { const c = Math.floor(crank / 1.26), u = cl(1 - S.r / Math.max(60, S.r0)); if (c !== ticked) { ticked = c; Snd.play('tick', { u }) } Snd.tense && Snd.tense(u) }
  for (const q of todo) q.d -= fdt; const due = todo.filter(q => q.d <= 0); if (due.length) { todo = todo.filter(q => q.d > 0); for (const q of due) q.f() }
  for (const f of fx) f.t += fdt; fx = fx.filter(f => f.t < f.life);
  for (const c of coins) { c.t += fdt; if (c.t < 0) continue; if (c.t < c.hold) { c.x += c.vx * fdt; c.y += c.vy * fdt; c.vy += 330 * fdt } else { const u = Math.min(1, (c.t - c.hold) / .34); if (c.ox == null) { c.ox = c.x; c.oy = c.y } const k = u * u; c.x = mix(c.ox, 60, k); c.y = mix(c.oy, 24, k) - sin(u * PI) * 14; if (u >= 1) { c.dead = 1; shown += c.val; if (mode !== 'title') Snd.play('coin') } } } coins = coins.filter(c => !c.dead); if (!coins.length && S.phase === 'idle') shown = S.money;
  for (const b of bits) { b.t += fdt; b.x += b.vx * fdt; b.y += b.vy * fdt; b.vy += b.g * fdt; b.vx *= Math.exp(-fdt * 1.6) } bits = bits.filter(b => b.t < b.life);
  for (const d of duos) { d.t += fdt; const f = Math.max(0, d.t - .46); d.x += (d.dir * 9 + sin(d.t * 2.2 + d.s) * 9) * fdt * (f > 0 ? 1 : 0); d.y -= fdt * Math.min(118, f * 210); if (d.y < -top - 70 - (d.s * 7) % 34) { d.dead = 1; sky.push({ x: cl(d.x, D.camx - W / 2 + 10, D.camx + W / 2 - 10), y: d.y, s: d.s }) } } duos = duos.filter(d => !d.dead);
  for (const q of sky) { q.x += sin(clock * .5 + q.s) * real * 2; q.y -= real * .5 } for (const q of starFx) q.t += real;
  if (cap) { cap.t += real; if (cap.t > cap.life) cap = null } if (bubble) { bubble.t += real; if (bubble.t > 2.4) bubble = null } if (tripNote) tripNote.t += real;
  if (mode === 'play') teach(real); if (mode === 'dawn' || mode === 'card') { dawn = cl(dawn + real / 1.9); if (mode === 'dawn' && mt > 2.3) result() } if (card) card.t += real;
  if (wipeTo) { wipe += real * 3.4; if (wipe >= 1) { const f = wipeTo; wipeTo = null; f(); wipe = 1 } } else if (wipe > 0) wipe = Math.max(0, wipe - real * 3);
  if (mode === 'title' && S.phase === 'over') title();
  // 镜头：飞的时候往前看，收的时候往家看
  const h = S.head, act = S.phase !== 'idle' && S.phase !== 'over' && S.phase !== 'snapped'; const rest = BM - H, hi = Math.min(rest, -S.top - 46); let ty = act ? cl(h.y - H * (S.phase === 'fly' ? .42 : .3), hi, rest) : rest, tx = act ? h.x * .55 : 0; const px = Math.max(0, S.half - 6 - W / 2); tx = cl(tx, -px, px); if (dawn > 0) ty = mix(rest, Math.min(rest, -top - 84) - 70, ease(dawn));
  const k = 1 - Math.exp(-real * (dawn > 0 ? 9 : 5.5)); camx += (tx - camx) * k; camy += (ty - camy) * k; D.camx = camx; D.camy = camy; D.shx = shT > 0 ? Math.round((rnd() - .5) * 2 * shA) : 0; D.shy = shT > 0 ? Math.round((rnd() - .5) * 2 * shA) : 0;
}
// 头一晚的几句提示，用到才说
function teach(real) {
  if (nights > 0 || S.phase === 'over') return; if ((S.phase === 'reel' || S.phase === 'taut') && !(tut.mv > 26)) { say(P.type === 'touch' ? '按住左右拖，甩它去碰同类' : '左右晃，甩它去碰同类', .3, 'drag'); return } const T = S.trip, p = S.phase, n = S.bag.length, tch = P.type === 'touch' || !P.seen && 'ontouchstart' in window; if (p === 'idle') idleT += real; else idleT = 0;
  if (p === 'idle' && T && S.pt < .5) return;
  if (T === 0) { if (p === 'idle') say(tch ? '按住屏幕，线头就飞过去' : '按住鼠标，线头就飞过去', .4); else if (p === 'fly') say(n ? '挂上了！松手，往回收' : '碰到谁，就挂上谁', .4) }
  else if (T === 1) { if (p === 'idle' || p === 'fly' && !n) say('挂远的，回来路上撞近的', .4); else if (p === 'fly') say(n < 2 ? '再挂一只' : '松手，往回收', .4); else if (p === 'reel' && !S.reelPairs) say('谁碰到同类，谁就成', .4) }
  else if (T === 2) { if (p === 'idle' || p === 'fly' && n < 3) say('照箭头挂：中间成了，两边也成', .4, ['cat', 'carp', 'cat']); else if (p === 'fly') say('松手，往回收', .4) }
  else if (T === 3) { if (p === 'idle') say('挂得越多越赚，线磨断就全跑', .4) }
}
function result() {
  mode = 'card'; const t = S.total, m = S.money, fired = S.stars <= 0; const isBest = m > best && nights > 0 && !fired; if (m > best) { best = m; store.set('best', best) } nights++; store.set('nights', nights);
  const v = fired ? '差评都寄到我家了。' : m < 200 ? '你是来拆散的吧？' : m < 500 ? '凑合。凑合也算一对。' : m < 900 ? '可以啊，明晚接着来。' : m < 1500 ? '我这位子，你坐得挺稳。' : '行了，月老你来当。'; card = { t: 0, m, pairs: t.pairs, most: t.best, stars: Math.max(0, S.stars), v, fired, isBest }; Snd.play(fired ? 'fired' : 'result', { good: m >= 500 });
}

// 还没挂，先看看：指着谁，回家路上能跟它配的就先举手
let eye = null; function peek() { eye = null; if (bot || mode !== 'play' || S.phase !== 'idle' && S.phase !== 'fly' || !(P.down || P.type === 'mouse' && P.seen)) return; let bd = 20; for (const m of S.mobs) { const d = hyp(m.x - P.wx, m.y - P.wy); if (d < bd) { bd = d; eye = m } } if (eye) eye.far = hyp(eye.x, eye.y) + S.leap }

// —— 画
function drawMob(m) {
  const X = sx(m.x), Y = sy(m.y), t = clock, nm = m.k + '_'; if (m.born < 0) return; const b = cl(m.born / .26), z = SC * (b < 1 ? back(b) : 1); if (m.born < .05 && !m.pf) { m.pf = 1; puff(m.x, m.y + 11) } if (z < .05) return;
  if (m.leap) { D.glow(X, Y, 26, 105); D.spr(nm + 'hi', X, Y + 2, { sc: z * 1.08, sx: .9, sy: 1.14, ay: .56, top: 1, flip: m.x > S.head.x }); return }
  const hit = t - (m.hitT || -9), trip = t - (m.trip || -9); D.disc(X, Y + FOOT, 9, I.shad, 0, .35);
  if (m.st > 0) { const u = 1 - m.st / .95; D.spr(nm + 'dz', X, Y + FOOT - abs(sin(u * 9)) * 9 * (1 - u), { sc: z, ay: .97, rot: sin(u * 16) * .5 * (1 - u), sx: hit < .08 ? 1.25 : 1, sy: hit < .08 ? .72 : 1, top: 1, mono: hit < .05 ? I.white : 0 }); for (let i = 0; i < 3; i++) { const a = t * 7 + i * 2.1; D.px(X + cos(a) * 9, Y - 17 + sin(a) * 3, I.yel, 1); D.px(X + cos(a) * 9 + 1, Y - 17 + sin(a) * 3, I.yel, 1) } return }
  if (trip < .5) { D.spr(nm + 'oh', X, Y + FOOT, { sc: z, ay: .97, rot: (X > sx(S.head.x) ? -1 : 1) * sin(trip * 6.2) * .6, top: 1 }); return }
  if (m.want !== m.w0) { m.w0 = m.want; if (m.want) m.see = t }
  if (m.want) { const q = t * 8.5 + m.seed, hop = abs(sin(q)) * 5.5, sq = abs(sin(q)) < .25 ? 1.1 : 1; D.glow(X, Y, 25, 92); D.spr(nm + (hop > 2 ? 'hi' : 'ye'), X, Y + FOOT - hop, { sc: z, ay: .97, sx: sq, sy: 2 - sq, top: 1, flip: m.x > S.head.x }); if (S.bag.some(b => b.guest && !b.taken && b.k === m.k)) { urgent(X, Y - 32 - hop); return } const s = t - (m.see || -9); if (s < .5) D.text('！', X, Y - 30 - out(s * 3) * 5, I.yel, I.ink, 1, .5); return }
  if (eye && m !== eye && m.k === eye.k && hyp(m.x, m.y) < eye.far) { D.glow(X, Y, 22, 74); D.spr(nm + 'ye', X, Y + FOOT - (sin(t * 7 + m.seed) > 0 ? 1 : 0), { sc: z, ay: .97, flip: m.x > eye.x }); return }
  const mv = Math.sin(S.t * .7 + m.seed) > -.35, w = sin(t * 9 + m.seed * 3), f = mv ? (w > .35 ? 'a1' : w < -.35 ? 'a2' : 'a0') : ((t + m.seed) % 3.1 < .13 ? 'bl' : 'a0'); D.spr(nm + f, X, Y + FOOT - (mv ? abs(w) * 1.4 : 0), { sc: z, ay: .97, flip: m.vx > 0, sy: mv ? 1 : 1 + .03 * sin(t * 3 + m.seed) });
}
// 收线时，只圈现在甩过去还赶得上的，最近的三只。圈越小越近，变黄就是马上要碰到
function rings() {
  if (S.phase !== 'reel' && S.phase !== 'taut') return; const L = [];
  for (const m of S.mobs) { if (!m.want || m.st > 0 || m.leap) continue; const q = hyp(m.x, m.y); let g = 1e9, near = 1e9; for (const b of S.bag) if (b.k === m.k && !b.taken && Core.able(S, b, m)) { g = Math.min(g, b.r - q); near = Math.min(near, hyp(b.x - m.x, b.y - m.y)) } if (g < 1e9) L.push([g, near, m]) }
  L.sort((a, b) => a[0] - b[0]); for (const [g, near, m] of L.slice(0, 3)) { const hot = near < 56, R = 17 + cl(g, 0, 90) * .3; D.ring(sx(m.x), sy(m.y), R + 1, 1, I.ink, 1); D.ring(sx(m.x), sy(m.y), R, hot ? 3 : 2, hot ? I.yel : I.white, 1, hot ? 0 : 10, clock * .3) }
}
function rope() {
  const p = S.phase; if (p === 'idle' || p === 'over' || p === 'snapped') return; const pts = []; const h = S.head, A = vib * (stop > 0 ? 1.2 : 1);
  if (p === 'fly') for (const q of S.rope) pts.push([q.x, q.y]);
  else { // 收线：从手里到线头，一路穿过挂着的每一只，越靠外越拖后
    const N = [[0, S.th], ...S.bag.map(b => [b.r, b.a]), [Math.max(1, S.r), S.ta]], u0 = p === 'taut' ? 1 - (1 - cl(S.pt / C.TAUT)) ** 2 : 1, n = 32, first = S.bag.length ? cl(S.bag[0].r / Math.max(1, S.r), .1, 1) : 1, bow = p === 'reel' ? -S.w * .03 : 0; let k = 1;
    for (let i = 0; i <= n; i++) { const u = i / n, ro = u * S.r; while (k < N.length - 1 && N[k][0] < ro) k++; const [r0, a0] = N[k - 1], [r1, a1] = N[k], q = Core.polar(ro, mix(a0, a1, cl((ro - r0) / Math.max(1, r1 - r0)))); let { x, y } = q;
      if (u0 < 1 && S.rope.length > 1) { const w = S.rope[Math.round(u * (S.rope.length - 1))]; x = mix(w.x, x, u0); y = mix(w.y, y, u0) } const v = u < first ? sin(u / first * PI) : 0, o = A * sin(u * PI * 3) * sin(vibT * 95) + bow * v; pts.push([x + cos(S.th) * o, y + sin(S.th) * o]) } }
  const wear = p === 'fly' ? S.wear : 0, bad = cl((wear - .3) / .7), thick = p === 'taut' || stop > 0 && p === 'reel'; for (let i = 0; i < pts.length; i += 4) D.glow(sx(pts[i][0]), sy(pts[i][1]), 17, 46);
  if (bad > 0) for (let i = 1; i + 1 < pts.length; i++) { const k = bad * bad * 3.2 * sin(clock * 70 + i * 2.3); pts[i][0] += k; pts[i][1] += k * .5 } const torn = i => (i * 37 % 100) / 100 < bad * 1.15;
  for (const [w, c] of [[thick ? 5 : 4, I.ink], [thick ? 3 : 2, thick ? I.white : 0]]) for (let i = 0; i + 1 < pts.length; i++) { const t = torn(i); D.line(sx(pts[i][0]), sy(pts[i][1]), sx(pts[i + 1][0]), sy(pts[i + 1][1]), t ? w - 1 : w, c || (t ? I.dred : I.red), 1) }
  if (bad > 0) for (let i = 1; i + 1 < pts.length; i++) if (torn(i)) { const s = i % 2 ? 1 : -1, a = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]) + s * (1.1 + .4 * sin(i * 5)), l = 3 + bad * 4; D.line(sx(pts[i][0]), sy(pts[i][1]), sx(pts[i][0]) + cos(a) * l, sy(pts[i][1]) + sin(a) * l, 1, i % 3 ? I.red : I.org, 1) }
}
const fraying = () => S.phase === 'fly' && S.warn;
function danger() { if (!fraying() || Math.floor(clock * 5) % 2) return; for (const [i, c] of [[0, I.dred], [1, I.red], [2, I.red], [3, I.dred]]) { D.rect(i, i, W - i * 2, 1, c, 1); D.rect(i, H - 1 - i, W - i * 2, 1, c, 1); D.rect(i, i, 1, H - i * 2, c, 1); D.rect(W - 1 - i, i, 1, H - i * 2, c, 1) } }
function links() { if (S.phase !== 'fly' && S.phase !== 'reel') return; for (const [i, j, k] of Core.links(S)) { const a = S.bag[i], b = S.bag[j], dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || 1, s = a.x + b.x > 0 ? -1 : 1, bx = (a.x + b.x) / 2 + s * abs(dy / d) * (17 + k * 9) + (abs(dy) < abs(dx) ? 0 : 0), by = (a.y + b.y) / 2 - abs(dx / d) * (17 + k * 9); const n = 14 + k * 5; for (let q = 1; q < n; q++) { if ((q + Math.floor(clock * 9)) % 3 === 0) continue; const u = q / n, x = (1 - u) * (1 - u) * a.x + 2 * u * (1 - u) * bx + u * u * b.x, y = (1 - u) * (1 - u) * a.y + 2 * u * (1 - u) * by + u * u * b.y; const X = sx(x), Y = sy(y); D.rect(X - 1, Y - 1, 4, 4, I.ink, 1); D.rect(X, Y, 2, 2, I.yel, 1) } } }
function beads() {
  const n = S.bag.length, tags = [], scared = fraying(); if (S.phase === 'snapped') return; S.bag.forEach((b, i) => { const end = i === n - 1, p0 = S.bag[i - 1] || { x: 0, y: 0 }, p1 = S.bag[i + 1] || S.head, dx = p1.x - p0.x, dy = p1.y - p0.y, dl = hyp(dx, dy) || 1, zig = n > 1 ? (i % 2 ? 6 : -6) * cl(b.t / .2) : 0, X = sx(b.x - dy / dl * zig), Y = sy(b.y + dx / dl * zig), pop = cl(b.t / .26), z = (end ? .64 : .56) * mix(1.45, 1, out(pop)) * (S.phase === 'fly' && hyp(b.x, b.y) < 24 ? .6 : 1), f = Math.floor(clock * 8 + i * 1.7) % 2, far = S.phase === 'reel' && S.r < 120; const p = b.t < .3 || S.phase === 'taut' ? 'oh' : far || scared ? (f ? 'wo' : 'wp') : (f ? 'ho' : 'hp'); const rot = S.phase === 'reel' ? (b.a - S.th) * 2.2 - S.w * .0008 + sin(clock * 13 + i * 2) * .1 : sin(clock * (scared ? 34 : 9) + i * 2) * .22; const sq = b.taken ? 1.12 : 1; D.glow(X, Y, 25, 100); D.spr(b.k + '_' + p, X, Y + 2, { sc: z, ay: .5, rot, top: 1, flip: i % 2, sx: sq, sy: 2 - sq }); if (b.guest) tags.push([cl(X + (zig > 0 ? -1 : 1) * 20, 9, W - 9), Y - 10]) }); for (const [x, y] of tags) urgent(x, y);
}
const urgent = (x, y) => { y -= abs(sin(clock * 7 + x)) * 2; D.box(x - 8, y - 7, 16, 15, I.red, I.ink); D.text('急', x - 6, y - 6, I.white) };
function hook() { if (S.phase !== 'fly' && S.phase !== 'zip' && S.phase !== 'reel' && S.phase !== 'taut') return; const h = S.head, X = sx(h.x), Y = sy(h.y); D.glow(X, Y, S.phase === 'fly' ? 34 : 22, 112); let a = S.phase === 'fly' ? (hyp(h.vx, h.vy) > 20 ? Math.atan2(h.vy, h.vx) : S.ha || -PI / 2) : S.th - PI / 2; S.ha = a; if (S.phase === 'reel' || S.phase === 'taut') return; D.spr('hook', X + cos(a) * 3, Y + sin(a) * 3, { sc: 1, rot: a, ay: .5, top: 1 });
  if (S.phase === 'fly' && S.bag.length) { const left = 1 - S.wear, n = 40; for (const [r, c] of [[17, I.ink], [16, 0], [15, I.ink]]) for (let i = 0; i < n * 2; i++) { const u = i / (n * 2); if (c === 0 && u > left) continue; const q = -PI / 2 + u * 6.2832, col = c || (S.warn ? (Math.floor(clock * 12) % 2 ? I.white : I.red) : left < .6 ? I.yel : I.white); D.px(X + cos(q) * r, Y + sin(q) * r, col, 1); if (c === 0) D.px(X + cos(q) * (r + .6), Y + sin(q) * (r + .6), col, 1) } } }
function home(list) {
  const t = clock; list.push([26, () => D.sway('tree', sx(-70), sy(27), sin(t * 1.1) * 1.4)], [31, () => { D.blit(B.booth, sx(66) - 42, sy(32) - 68); const s = '牵线处'; D.box(sx(66) - 22, sy(16), 44, 15, I.dred, I.ink, 0); D.textA(s, sx(66) - 18, sy(16), I.yel) }], [56, () => D.blit(B.bench, sx(60) - 42, sy(57) - 19)]);
  for (const [x, i] of [[29, 0], [103, 1]]) { const w = sin(t * 1.9 + i * 1.3) * .09; list.push([32, () => D.spr('lan', sx(x), sy(-12), { sc: .9, ay: 0, rot: w })]) }
  // 轱辘、架子、小人
  list.push([24, () => { D.spr('stand', sx(0), sy(27), { sc: .72 }) }], [25, () => D.spr('spool', sx(0), sy(0), { sc: .68 * (stop > 0 ? 1.06 : 1), rot: crank % 6.2832, ay: .5 })]);
  let p = manT > 0 ? manP : S.phase === 'reel' || S.phase === 'taut' || S.phase === 'zip' ? 'crank' : S.phase === 'fly' ? 'idle' : (t % 3.4 < .13 ? 'blink' : 'idle'); if (p === 'idle' && S.phase === 'reel') p = 'crank'; const cr = p === 'crank', mx = -28 + (cr ? sin(crank) * 1.6 : 0), my = 34, jump = p === 'glad' || p === 'yay' ? -abs(sin(t * 10)) * 7 : 0;
  list.push([34, () => { D.disc(sx(mx), sy(my), 12, I.shad, 0, .3); if (cr && S.bag.length <= 1 && S.r < 120) p = 'crank2'; D.spr('man_' + p, sx(mx), sy(my) + jump, { sc: .72, rot: cr ? -.1 + sin(crank) * .07 : 0, sy: 1 + .015 * sin(t * 3) }); if (cr) { const hx = cos(crank) * 9, hy = sin(crank) * 9; for (const [ax, ay] of [[mx + 9, my - 17], [mx + 1, my - 15]]) { D.line(sx(ax), sy(ay), sx(hx), sy(hy), 5, I.ink); D.line(sx(ax), sy(ay), sx(hx), sy(hy), 3, I.white) } D.disc(sx(hx), sy(hy), 4, I.ink, 0); D.disc(sx(hx), sy(hy), 2.6, I.skin, 0) } }]);
  if (S.phase !== 'fly' && S.phase !== 'taut' && S.phase !== 'reel') S.guests.forEach((g, i) => { const s = seats[g.id] || (seats[g.id] = { t: clock }), u = cl((clock - s.t) / .4), x = mix(4, 36 + i * 23, u), y = mix(-20, 53, u) - sin(u * PI) * 26, f = Math.floor(t * 5 + i) % 2; list.push([60, () => { D.disc(sx(x), sy(55), 9, I.shad, 0, .3); D.spr(g.k + (u < 1 ? '_oh' : f ? '_an' : '_a3'), sx(x), sy(y), { sc: .62, ay: .97, rot: u < 1 ? u * 6.28 : 0 }) }]) });
}
D.textA = (s, x, y, c) => { const G = ART.G; let X = Math.round(x); for (const ch of s) { const g = G[ch]; for (let j = 0; j < 14; j++) for (let i = 0; i < 16; i++) if (g[j + 1] >> i & 1) D.px(X + i, y + j, c, 0); X += g[0] } };
function drawDuo(d) {
  const X = sx(d.x), Y = sy(d.y), t = d.t, u = cl((t - .34) / .22), sw = sin(d.t * 3 + d.s) * .08; D.glow(X, Y - (t < .34 ? 0 : 22), t < .34 ? 36 : 44, 118);
  if (t < .34) { // 撞扁 → 弹开一点 → 抱着跳
    const hit = t < .045, z = .66 + Math.min(5, d.m) * .02, q = hit ? .8 : t < .08 ? 1.12 : 1, gap = hit ? 9 : 11, hop = t < .08 ? 0 : -sin((t - .08) / .26 * PI) * 14;
    for (const s of [-1, 1]) D.spr(d.k + (hit ? '_oh' : '_hi'), X + s * gap, Y + 14 + hop, { sc: z, sx: q, sy: 2 - q, ay: .97, top: 1, flip: s > 0, rot: hit ? s * .1 : -s * .16, mono: t < .012 ? I.white : 0 }); return }
  const up = t < .8; D.spr('kong', X, Y - 5, { sc: .74 * back(u), ay: 1, rot: sw, top: up }); for (const s of [-1, 1]) D.spr(d.k + '_hi', X + s * 9, Y + 15, { sc: .5, ay: .9, top: up, flip: s > 0, rot: sw - s * .06 })
}
function hud() {
  const w = 100; D.box(5, 5, w, 31, I.dred, I.ink); D.rect(7, 7, w - 4, 1, I.red, 1); for (let i = 0; i < 5; i++) { const f = starFx.find(q => q.i === i); const X = 15 + i * 13, Y = 14; if (i < S.stars) D.spr('star', X, Y, { sc: .72, top: 1, ay: .5, off: 0 }); else { D.spr('star', X, Y, { sc: .72, top: 1, ay: .5, off: 0, mono: I.ink }); if (f && f.t < .9) D.spr('star', X + f.t * 14, Y + f.t * f.t * 120 - f.t * 20, { sc: 1.15, top: 1, ay: .5, rot: f.t * 7, off: 0 }) } }
  D.text('喜钱', 10, 20, I.white); const s = String(Math.round(shown)), pop = coins.some(c => c.t > c.hold + .24) ? 1 : 0; D.text(s, 38, 20 - pop, I.yel); 
  const n = C.TRIPS; D.box(W - 87, 5, 82, 16, I.dred, I.ink); for (let i = 0; i < n; i++) { const X = W - 13 - (n - 1 - i) * 13, Y = 13, used = i < S.trip, cur = i === S.trip && S.phase !== 'over'; D.disc(X, Y, 5.5, I.ink, 1); if (!used) { D.disc(X, Y, 4.2, I.red, 1); D.rect(X - 4, Y, 9, 1, I.yel, 1); D.rect(X, Y - 4, 1, 9, I.yel, 1) } else D.disc(X, Y, 4.2, I.ind, 1); if (cur && S.phase === 'idle') D.ring(X, Y, 7.5 + sin(clock * 6), 1, I.yel, 1) }
}
function muteIcon() { const x = W - 21, y = mode === 'play' || mode === 'dawn' ? 23 : 5; muteBox = [x, y, 16, 15]; D.box(x, y, 16, 15, I.dred, I.ink); D.rect(x + 3, y + 6, 2, 4, I.white, 1); D.line(x + 5, y + 7, x + 7, y + 4, 1, I.white, 1); D.rect(x + 7, y + 3, 1, 10, I.white, 1); D.rect(x + 6, y + 5, 1, 6, I.white, 1); if (Snd.muted) { D.line(x + 10, y + 5, x + 13, y + 10, 1, I.yel, 1); D.line(x + 13, y + 5, x + 10, y + 10, 1, I.yel, 1) } else { D.line(x + 10, y + 6, x + 10, y + 9, 1, I.yel, 1); D.line(x + 12, y + 4, x + 12, y + 11, 1, I.yel, 1) } }
function caption() { if (!cap || banner >= 0 || paused) return; const ic = cap.icons, w = D.tw(cap.s) + 14, h = ic ? 40 : 18, u = out(cap.t / .18), x = Math.round(W / 2 - w / 2), y = Math.round(mix(-10, 0, u) + (W > 430 ? 6 : 42)); D.box(x, y, w, h, I.white, I.ink); D.text(cap.s, x + 7, y + 2, I.ink); if (ic === 'drag') { const cx = W / 2, cy = y + 28, u = sin(clock * 3.6), fx0 = cx + u * 30; D.line(cx - 36, cy, cx + 36, cy, 2, I.ind, 1); for (const q of [-1, 1]) for (let i = 0; i < 5; i++) D.rect(cx + q * (44 - i), cy - i, 1, i * 2 + 2, I.ind, 1); D.disc(fx0, cy + 1, 7, I.ink, 1); D.disc(fx0, cy + 1, 5.4, I.yel, 1) } else if (ic) { D.line(W / 2 - 34, y + 27, W / 2 + 34, y + 27, 2, I.red, 1); const ph = (clock * .8) % 3; ic.forEach((k, i) => { if (ph > 1 && i === 1) return; const q = ph > 1.25 ? (i - 1) * Math.max(9, 24 - (ph - 1.25) * 60) : (i - 1) * 24; const j = ph > 1.55 ? -abs(sin(clock * 11)) * 3 : 0; D.spr(k + (ph > 1.5 ? '_hi' : '_ho'), W / 2 + q, y + 28 + j, { sc: .44, ay: .5, top: 1, flip: i > 1 }) }) } }
function drawBubble() { if (!bubble || bubble.t < 0 || !S.guests.length) return; const u = back(bubble.t / .2), w = D.tw(bubble.s) + 12, i = S.guests.length - 1, X = sx(36 + i * 23), x = cl(X - w * .5, 4, W - w - 4), y = sy(53) - 58; if (u < .4) return; D.box(x, y, w, 19, I.white, I.ink); for (let q = 0; q < 5; q++) { D.rect(X - 1, y + 18 + q, 6 - q, 1, I.white, 1); D.px(X - 2, y + 18 + q, I.ink, 1); D.px(X + 5 - q, y + 18 + q, I.ink, 1) } D.text(bubble.s, x + 6, y + 2, I.ink) }
function note() { if (!tripNote || mode !== 'play') return; const { t, e } = tripNote, t0 = e.cleared ? .5 : .1, up = S.phase !== 'idle'; if (t < t0 || t > t0 + 1.7) return; const u = back((t - t0) / .2), s = e.money ? `这趟 +${e.money}` : '这趟白跑'; if (u < .3) return; const w = D.tw(s) + 12, x = up ? 108 : sx(0) - w / 2, y = up ? 20 : sy(-64); D.box(x, y, w, 17, e.money ? I.red : I.ind, I.ink); D.text(s, x + 6, y + 1, e.money ? I.lyel : I.white); if (e.left === 1 && e.hits && !up && t > t0 + .3) { const q = `翻倍 +${e.money}`, v = D.tw(q) + 12; D.box(sx(0) - v / 2, y + 18, v, 17, I.ind, I.ink); D.text(q, sx(0) - v / 2 + 6, y + 19, I.stone); D.rect(sx(0) - v / 2 + 3, y + 26, Math.round((v - 6) * cl((t - t0 - .45) / .15)), 2, I.red, 1) } }
function cloth(x, y, w, h, t) { // 红布横幅：两头钉着，中间被风吹
  for (let i = 0; i < w; i++) { const u = i / w, s0 = sin(u * PI) * 5, s1 = sin(u * 7 - t * 2.1) * 2.2, scal = Math.round(h - 5 - abs(sin(u * PI * 9)) * 5); let last = -99;
    for (let Y = Math.round(y + s0) - 2; Y < y + h + 10; Y++) { const j = Math.round((Y - y - s0) / (1 + s1 / h)); if (j < -2) continue; if (j > scal + 1) break; last = Y; const e = j < 0 || i < 2 || i >= w - 2 || j > scal - 1, g = !e && (j === 4 || i === 6 || i === w - 7 || j === scal - 5), fold = sin(u * 15 - t * 1.6 + j / h) > .82; D.px(Math.round(x + i), Y, e ? I.ink : g ? I.yel : fold ? I.dred : I.red, 1) } }
}
function logo() {
  const t = mt, two = W < 300, z = two ? cl(W / 234, .8, 1.12) : .92, L = two ? [['luan', -33, 0, -.1], ['dian', 27, 3, .08], ['yuan', -62, 57, .06], ['yang', -4, 61, -.05], ['pu', 56, 56, .09]] : [['luan', -116, 4, -.1], ['dian', -58, 0, .08], ['yuan', 0, 5, -.04], ['yang', 58, 0, .06], ['pu', 116, 5, -.07]]; const cx = Math.round(W / 2), y0 = two ? 60 : 44, cw = Math.round(two ? Math.min(W - 14, 214 * z) : 330 * z), ch = Math.round((two ? 164 : 104) * z), k0 = back(t / .45), top0 = Math.round(mix(-ch - 20, two ? 20 : 8, cl(k0, 0, 1.04)));
  cloth(cx - cw / 2, top0, cw, ch, t); const oy = top0 - (two ? 20 : 8);
  L.forEach(([n, x, y, r], i) => { const u = cl((t - .25 - .08 * i) / .3), k = back(u); if (u <= 0) return; D.spr('w_' + n, cx + x * z, y0 + oy + y * z + sin(t * 2 + i) * 1.2, { sc: z * .96 * mix(1.7, 1, cl(k)), rot: r + sin(t * 1.7 + i) * .03, top: 1, ay: .5, off: 1.4 }) });
  D.text('月老今晚请假，你来顶班', cx, y0 + oy + (two ? 89 : 35) * z, I.lyel, 0, 1, .5);
  const f = q => '_' + (Math.floor(t * 5 + q) % 2 ? 'ho' : 'hp'), hy = top0 + ch - (two ? 8 : 6); for (const [k, x, q] of [['cat', -.36, 0], ['carp', .36, .5]]) { const X = cx + cw * x, a = sin(t * 2.4 + q * 3) * 4; D.line(X, hy, X + a, hy + 15, 4, I.ink, 1); D.line(X, hy, X + a, hy + 15, 2, I.red, 1); D.glow(X + a, hy + 26, 24, 90); D.spr(k + f(q), X + a, hy + 14, { sc: .64, ay: .16, top: 1, rot: a * .04, flip: x > 0 }) }
  const tch = 'ontouchstart' in window, q = tch ? '按一下，开工' : '点一下，开工'; if (t > .7) { const w = D.tw(q, 1) + 26, y = hy + (two ? 20 : 12) - Math.round(abs(sin(t * 3.4)) * 3); D.box(cx - w / 2, y, w, 23, I.yel, I.ink); D.text(q, cx, y + 4, I.ink, 0, 1, .5) } { const s = '手感小玩具，还不是游戏', w = D.tw(s) + 12, x = two ? cx - w / 2 : 6; D.box(x, H - 22, w, 17, I.ind, I.ink); D.text(s, x + 6, H - 21, I.white) }
}
function drawCard() {
  const c = card, t = c.t, w = Math.min(208, W - 16), h = 180, x = Math.round(W / 2 - w / 2), u = back(t / .4), y = Math.round(mix(-h - 40, Math.max(34, H * .5 - h * .5 + 6), cl(u, 0, 1.05))); D.box(x, y, w, h, I.dred, I.ink); D.box(x + 4, y + 4, w - 8, h - 8, I.red, I.yel); D.box(x + 8, y + 30, w - 16, h - 76, I.white, I.ink);
  D.spr(c.fired ? 'w_fired' : 'w_dawn', W / 2, y + 8, { sc: 1, top: 1, ay: .5, off: 0, rot: -.03 }); const row = (i, a, b, col) => { const k = cl((t - .5 - i * .22) / .2); if (k <= 0) return; const Y = y + 42 + i * 19 + (1 - out(k)) * 6; D.text(a, x + 18, Y, I.ink); D.text(b, x + w - 18, Y, col || I.dred, 0, 1, 1) }; const cnt = Math.round(c.m * out((t - 1.1) / .7));
  row(0, '牵成', c.pairs + ' 对'); row(1, '最赚的一趟', String(c.most)); row(2, '口碑', ''); if (t > 1) for (let i = 0; i < 5; i++) D.spr('star', x + w - 24 - (4 - i) * 14, y + 88, { sc: .74, top: 1, ay: .5, off: 0, mono: i < c.stars ? 0 : I.stone }); row(3, '喜钱', String(cnt), I.red); if (t > 1.9) { D.text(c.isBest ? '比以前哪晚都多！' : nights > 1 ? '最好的一晚 ' + best : '', x + 18, y + 118, c.isBest ? I.red : I.ind); D.text('月老：' + c.v, W / 2, y + h - 38, I.lyel, 0, 1, .5) }
  if (t > .9) { const bw = 96, bx = W / 2 - bw / 2, by = y + h - 4 - (y + h + 24 > H ? 18 : 0); againBox = [bx, by, bw, 24]; const p = sin(clock * 5) * 1; D.box(bx, by + p, bw, 24, I.yel, I.ink); D.text('再来一晚', W / 2, by + 5 + p, I.ink, 0, 1, .5) }
}
function render() {
  peek(); D.begin(sin(clock * 11) + sin(clock * 6.3) > .5); D.amb = flash + ease(dawn) * 112 + (calm ? 0 : 0); const t = clock, list = [];
  D.glow(sx(W > H * 1.15 ? half * .82 : 8), sy(-top - 58), 62, 62); for (const [x, y] of lamps) { list.push([y, () => D.blit(B.lamp, sx(x) - 12, sy(y) - 62)]) }
  for (const q of trees) if (abs(sx(q.x) - W / 2) < W / 2 + 40) list.push([q.y, () => D.sway(q.n, sx(q.x), sy(q.y), sin(t * 1.4 + q.p) * 1.4)]);
  if (mode !== 'card') list.push([-top - 6, () => { D.blit(B.sign, sx(-31), sy(-top - 6) - 46); D.textA('相亲角', sx(-18), sy(-top - 6) - 38, I.ink) }]);
  home(list); for (const m of S.mobs) list.push([m.y + FOOT, () => drawMob(m)]); for (const d of duos) if (d.t >= .8) list.push([d.y + 400, () => drawDuo(d)]);
  // 萤火虫和花瓣
  for (let i = 0; i < 9; i++) { const x = sin(i * 91.7 + t * .13) * half, y = -40 - (i * 97 % top) + sin(t * .5 + i) * 12, k = sin(t * 2 + i * 2.3); if (k > .1 && dawn < .5) { D.glow(sx(x), sy(y), 9, 70 * k); list.push([900, () => D.rect(sx(x), sy(y), 2, 2, I.lyel)]) } } for (let i = 0; i < 7; i++) { const u = (t * .05 + i * .143) % 1, x = -half - 20 + u * (half * 2 + 40), y = -top * ((i * .37) % 1) - 60 + u * 90 + sin(t * 1.3 + i) * 10; list.push([901, () => { D.px(sx(x), sy(y), I.peach); D.px(sx(x) + 1, sy(y) + (Math.floor(t * 3 + i) & 1), I.peach) }]) }
  for (const q of sky) { const X = sx(q.x), Y = sy(q.y); D.glow(X, Y, 13, 90 + 14 * sin(t * 3 + q.s)); D.rect(X - 2, Y - 3, 5, 6, I.org, 1); D.rect(X - 1, Y - 2, 3, 4, I.lyel, 1); D.px(X, Y + 4, I.red, 1) }
  list.sort((a, b) => a[0] - b[0]); for (const l of list) l[1](); for (const b of bits) { const X = sx(b.x), Y = sy(b.y), r = b.r * (1 - b.t / b.life * .6); if (b.r > 2) D.disc(X, Y, r + 1, b.c, b.top); else D.rect(X, Y, b.r > 1.2 ? 2 : 1, b.r > 1.2 ? 2 : 1, b.c, 1) }
  rope(); rings(); links(); beads(); hook(); danger(); const coin = c => D.spr('coin', c.x, c.y, { sc: .72, sx: Math.max(.25, abs(cos(c.t * 12 + c.p))), ay: .5, top: 1, off: 0 });
  for (const f of fx) if (f.t >= 0 && f.under) f.draw(cl(f.t / f.life), f.t); for (const c of coins) if (c.t >= 0 && c.t < c.back) coin(c); for (const d of duos) if (d.t < .8) drawDuo(d);
  for (const f of fx) if (f.t >= 0 && !f.under) f.draw(cl(f.t / f.life), f.t); for (const c of coins) if (c.t >= c.back && c.t >= 0) coin(c);
  if (banner >= 0) { const b = banner, y = Math.round(H * bannerY), hh = 74, u = b < .1 ? -(1 - out(b / .1)) : b > .4 ? ((b - .4) / .1) ** 2 : 0, o = b > .4 ? (b - .4) * 9 * W : b < .1 ? -(1 - out(b / .1)) * W : 0, j = sin(clock * 55) * 1.5, mx = Math.max(58, W * .5 - 76) + o - out(b / .4) * 5, my = y + hh / 2 + 3; D.banner(y - hh / 2, y + hh / 2, u, clock);
    D.disc(mx, y - 4, 40, I.yel, 1); D.burst(mx, y - 4, cl(b * 1.6, .05, .8), 16, 40, 74, I.yel, clock * .4, 1); const hx = mx + 38 + j, hy = my - 58; for (const [w, c] of [[9, I.ink], [5, I.red], [1, I.pink]]) { D.line(hx, hy, W + 12, y - 30 + j, w, c, 1); D.line(hx - 12, hy + 10, -12 + o, my - 16, w, c, 1) }
    D.spr('man_pull', mx + 6 + j * .6, my, { sc: 1.6, top: 1, rot: -.13, off: 1.6 }); D.spr('w_shou', W * .5 + 58 - j + (b > .4 ? o : 0), y + 4, { sc: b < .05 ? 1.8 : b < .1 ? 1.45 : 1.15, top: 1, ay: .5, rot: .06, off: 0 }) }
  if (mode === 'play' || mode === 'dawn') { hud(); if (mode === 'play') { note(); drawBubble(); caption(); pointer() } } if (mode === 'title') logo(); if (mode === 'card' && card) drawCard(); muteIcon(); if (paused) { const q = P.type === 'touch' ? '按一下，接着甩' : '点一下，接着甩', w = D.tw(q) + 26, y = (W > 430 ? 7 : 43) + Math.round(abs(sin(performance.now() / 260)) * 3); D.box(W / 2 - w / 2, y, w, 23, I.yel, I.ink); D.text(q, W / 2, y + 4, I.ink, 0, 1, .5) }
  if (wipe > 0) { const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ((B4[(y >> 2 & 3) * 4 + (x >> 2 & 3)] + .5) / 16 < wipe * 1.15 - .08) D.px(x, y, I.ink, 1) } D.end();
}
// 头三趟：指给你看下一只挂谁
function pointer() { if (nights || fx.some(f => f.one === 'clear') || S.phase !== 'idle' && S.phase !== 'fly') return; const m = S.mobs.filter(q => q.guide && q.born > .2).sort((a, b) => a.guide - b.guide)[0]; if (!m) return; const X = sx(m.x), Y = sy(m.y), a = sin(clock * 6) * 3; D.ring(X, Y, 19, 2, I.yel, 1, 12, clock * .25); const x = X, y = Y - 30 + a; for (let i = 0; i < 7; i++) D.rect(x - i, y - i, i * 2 + 1, 1, I.ink, 1); for (let i = 1; i < 6; i++) D.rect(x - i + 1, y - i, i * 2 - 1, 1, I.yel, 1); D.rect(x - 2, y - 14, 5, 7, I.ink, 1); D.rect(x - 1, y - 13, 3, 7, I.yel, 1) }

let last = 0, hidden = false, refit = false;
function loop(now) {
  requestAnimationFrame(loop); if (hidden || window.__manual) { last = now; return } const dt = last ? (now - last) / 1000 : .016; last = now;
  if (fit()) { scene(77); prewarm(); if (!S || mode === 'title') title(); else { refit = true; camx = 0; camy = BM - H } } if (paused) { render(); return }
  if (refit && (S.phase === 'idle' || S.phase === 'over')) { refit = false; const kx = half / S.half, ky = top / S.top; for (const m of S.mobs) { m.x *= kx; m.y *= ky } S.half = half; S.top = top; S.reel = Core.reelSpeed(top) }
  if (mode === 'title' || S.phase === 'idle') { const t = performance.now(); while (performance.now() - t < 3) { if (warm.length) D.get(...warm.shift()); else if (!(Snd.warm && Snd.warm())) break } } tick(dt); render();
}
// 切走再回来：停在原地，等你按下再接着
document.addEventListener('visibilitychange', () => { hidden = document.hidden; if (hidden) { P.down = false; F.clear(); if (mode === 'play' && S.phase !== 'idle' && S.phase !== 'over') paused = true } if (Snd.pause) Snd.pause(hidden) }); addEventListener('blur', () => { for (const k in keys) keys[k] = false });
Snd.mute && Snd.mute(store.get('mute', false)); fit(); scene(77); prewarm(); title(); 
window.__toy = { tick, render, get S() { return S }, get mode() { return mode }, play, title, go, P, F, keys, get paused() { return paused }, setBot(b) { bot = b }, set nights(v) { nights = v }, get size() { return { W, H, PX, half, top } }, down, move, up, get fx() { return { stop, quiet, slow, flash } } };
requestAnimationFrame(loop);
})();
