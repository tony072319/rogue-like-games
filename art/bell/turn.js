// One turn and a half. Whoever picks up a treasure rolls the TREASURE from then on. Here it is a golden alarm clock, and one of its sides rings.
// Everything is a die: the animals, the clock, and the cat. Every noise you do not hush opens one of her six eyes, then she rolls.
const O = '#1a1026', cl = (a, b, f) => Math.max(0, Math.min(1, (f - a) / (b - a)));
const WHO = ['mouse', 'hamster', 'bat', 'frog', 'cricket'], DX = k => 5 + k * 35, F0 = 204, BOX = 72, HX = 23, AT = { mouse: 47, hamster: 69, bat: 90, frog: 112, cricket: 135 };
const T = { rattle: 42, fly1: 41, fly2: 47, door: 176, slow: 53, open: 81, take: 98, swap: 106, end1: 134, ask: 150, press: 162, ring: 188, hush: 200, eye: 208, cat: 222, land: 250, wake: 252, paw: 262, choose: 268 };
const SLOW = [[53, '#f4f0ff', 'what is it…'], [58, '#7ae88a', 'not bad…'], [63, '#6ab8ff', 'oh!'], [68, '#cc8cff', 'OH!'], [74, '#ffd23f', 'GOLD!!!']], lid = f => SLOW.filter(q => f >= q[0]).pop();
// every roll of every die: when it starts, when it lands, which side is up. The frog rolls the clock in its second turn
const B = ['blank'], t = n => ['teeth', n], ROLL = [
  [[-6, 8, t(3)], [136, 144, t(1)], [163, 172, t(3)]],
  [[-5, 10, B], [26, 35, t(2)], [137, 146, B], [163, 173, B]],
  [[-4, 11, B], [26, 37, ['ear']], [137, 147, B], [164, 174, ['hush', 1]]],
  [[-3, 13, t(1)], [27, 39, B], [138, 149, B, 1], [164, 188, ['ring', 5], 1]],
  [[-2, 14, B], [27, 38, ['hush', 2]], [138, 148, ['hush', 2]]]];
const scene = { n: 318, fps: 16, init() {}, draw(f) {
  const P = Pen; P.size(180, 320); P.rect(0, 0, 180, 320, '#1c1836');
  const sh = (a, n) => f >= a && f < a + n ? [[0, 3], [-2, -2], [2, 2], [-1, -1], [1, 1], [0, 0]][(f - a) % 6] : null, j = sh(74, 4) || sh(T.open, 6) || sh(T.ring, 12) || sh(T.wake, 6) || [0, 0];
  room(P, f, j); cat(P, f, j); paw(P, f); fly(P, f); tray(P, 216, f); head(P, f); clockPanel(P, f); catRoll(P, f); shout(P, f);
} };
const eyesAt = f => [2, 5, 1].map((k, i) => [k, T.eye + 3 + i * 4]), openNow = f => { const o = [0, 0, 0, 0, 0, 0], a = [99, 99, 99, 99, 99, 99]; for (const [k, s] of eyesAt(f)) if (f >= s) { o[k] = 1; a[k] = f - s } return [o, a] };
function head(P) { P.rect(0, 0, 180, 13, '#0c0f30'); P.rect(0, 13, 180, 1, O); P.text('NIGHT 3', 5, -2, '#fff4c8', O); P.text('450 of 650', 175, -2, '#ffe066', O, { al: 1 }); P.cheese(173 - P.tw('450 of 650') - 9, 3) }
function cat(P, f, [jx, jy]) {
  P.rect(0, 14, 180, 95, O); P.bands(46, 15, 132, 92, ['#1a1c4c', '#22265e', '#2b2f70', '#333a80'], 8);
  const wx = 54, wy = 19; P.rect(wx - 2, wy - 2, 34, 42, O); P.rect(wx - 1, wy - 1, 32, 40, '#6a5aa0'); P.rect(wx + 1, wy + 1, 28, 36, '#0e1440'); P.disc(wx + 14, wy + 12, 7, '#fff4c8'); P.disc(wx + 11, wy + 10, 1, '#f0dca0'); for (let k = 0; k < 9; k++) P.px(wx + 2 + P.hs(k) * 26, wy + 3 + P.hs(k + 9) * 30, '#cfe0ff'); P.rect(wx + 14, wy, 2, 38, '#6a5aa0'); P.rect(wx, wy + 18, 30, 2, '#6a5aa0');
  P.blob(48, 82, 150, 26, (i, j) => ((i - 75) / 75) ** 2 + ((j - 14) / 14) ** 2 <= 1 || (j > 13 && i > 0), (i, j) => j < 5 ? '#b8547e' : (i + j) % 9 === 0 ? '#a04470' : '#8a3a64', O);
  const wake = f >= T.wake, br = wake ? 0 : Math.sin(f * .16) * 1.4, ear = f >= T.ring, op = wake ? P.back(cl(T.wake, T.wake + 4, f)) : 0, dn = cl(T.paw, T.paw + 4, f);
  P.bigcat(116 + jx, 90 + jy, { breath: br, twitch: ear && !wake && f % 9 < 4 ? [1, -1, 1, 0][f % 9] : 0, ears: [cl(T.ring, T.ring + 3, f), cl(T.eye, T.eye + 5, f)], eyes: wake ? [Math.min(1.1, op), Math.min(1.1, op)] : [f >= T.ring && f < T.ring + 8 ? .2 : 0, 0], lift: wake ? Math.round(5 * op) : 0, mouth: wake && f < T.wake + 8 ? 4 : 0, wag: wake ? Math.sin(f * .6) * 3 : Math.sin(f * .1), whisk: Math.round(br * .5), paws: dn > 0 ? 'left' : 1 });
  if (f < T.ring) P.zzz(146, 46, f);
  // her die, unfolded
  const [o, a] = openNow(f), n = o.reduce((q, v) => q + v, 0); P.rect(2, 15, 43, 92, '#141034'); P.rect(45, 15, 1, 92, O); P.text('HER DIE', 24, 14, '#b0a8e8', null, { al: .5 }); P.six(4, 31, o, { age: a }); P.text(n + ' of 6', 24, 92, n ? '#ff8a7a' : '#8a80c0', null, { al: .5 });
}
function room(P, f, [jx, jy]) {
  const F = F0 + jy, y0 = 109; P.rect(0, y0, 180, 107, O); P.nook(2, y0 + 1, 176, 105, F); P.fardoor(152, F, 25, y0 + 1); P.chairleg(141, y0 + 1, F); P.text('?', 165, F - 70, '#ffe066', O, { al: .5, z: 2 }); if (f < T.door + 7) P.need(163, F - 34, 3); else { P.rect(149, F - 35, 29, 19, O); P.rect(150, F - 34, 27, 17, '#3f9a5e'); P.rect(150, F - 34, 27, 1, '#a0f0b8'); P.text('OPEN', 164, F - 34, '#fffbe8', '#1f5a38', { al: .5 }) }
  P.hole(HX + jx, F, { on: f >= T.wake && f % 6 < 3 });
  const light = cl(T.open, T.open + 8, f) * (1 - .85 * cl(T.take, T.take + 14, f)), dark = Math.max(.62 * cl(T.slow, T.slow + 8, f) * (1 - .3 * cl(T.open, T.open + 6, f)) * (1 - cl(T.take, T.take + 10, f)), .5 * cl(T.paw, T.paw + 6, f) * .6), q = f >= T.slow && f < T.open ? lid(f) : null, lv = q ? SLOW.indexOf(q) : 0, a0 = q ? f - q[0] : 0, shake = q ? (f & 1 ? 1 : -1) * (1 + (lv > 2 ? 1 : 0)) : 0;
  if (dark) P.tone(2, y0 + 1, 176, 105, '#120c2c', dark);
  if (q) { rays(P, BOX, F - 26, f * (1 + lv * .5), 1 + lv * .5, q[1]); P.halo(BOX, F - 26, 30 + lv * 10 + (f & 1) * 3, q[1], .7 + lv * .07) }
  if (light) { rays(P, BOX, F - 26, f, 1.6 * light); P.halo(BOX, F - 26, 60, '#ffd23f', .7 * light) }
  P.jewel(BOX + jx + shake, F, { open: P.back(cl(T.open, T.open + 7, f)) });
  if (q) { const X = BOX + jx + shake, up = lv > 2 ? 2 + (f & 1) * 2 : 1 + (f & 1); P.rect(X - 20, F - 27 - up, 40, up + 2, O); P.rect(X - 18, F - 26 - up, 36, up + 1, q[1]); P.rect(X - 14, F - 26 - up, 28, 1, '#ffffff'); if (a0 < 7) P.burst(BOX, F - 28, a0, { n: 10 + lv * 8, v: 3 + lv, life: 7 + lv, z: lv > 2 ? 2 : 1, seed: 20 + lv, cs: ['#ffffff', q[1], q[1]] }) }
  if (f < T.slow) P.need(BOX, F - 60, f < T.fly1 + 6 ? 5 : 2);
  if (f >= T.open && f < T.open + 3) P.tone(2, y0 + 1, 176, 105, '#fff6d0', [.95, .7, .35][f - T.open]);
  // the crew
  for (const n of ['cricket', 'bat', 'hamster', 'mouse', 'frog']) {
    const joy = f >= 74 && f < T.open ? Math.abs(Math.sin(f * .9 + AT[n])) * 3 : f >= T.open + 4 && f < T.take + 8 ? Math.abs(Math.sin(f * .6 + AT[n])) * 6 : 0, scare = f >= T.ring && f < T.ring + 5 ? Math.sin((f - T.ring) / 5 * 3.14) * 9 : f >= T.wake && f < T.wake + 5 ? Math.sin((f - T.wake) / 5 * 3.14) * 9 : 0, play = n === 'cricket' && f >= T.hush - 3 && f < T.hush + 8 ? (f & 1) : 0;
    const back = f >= T.paw && n !== 'frog' ? P.ease(cl(T.paw, T.paw + 6, f)) * (AT[n] < AT.frog ? -9 : 7) : 0, x = AT[n] + back + (n === 'frog' && f >= T.paw ? (f & 1) : 0), has = n === 'frog' && f >= T.take + 7, ringing = has && f >= T.ring && f < T.eye ? (f & 1 ? 2 : -2) : 0;
    P.pal(n, x, F + 7 - joy - scare - play, { flip: n === 'frog' || n === 'cricket' }); if (has) P.loot('clock', x + ringing, F + 7 - joy - scare);
    if (f >= T.ring + 12 && f < T.wake) P.text('!', x + 1, F - 32, '#ffe066', O, { al: .5 })
  }
  // out of the box: a golden alarm clock
  const s = T.open + 4; if (f >= s && f < T.take + 7) { const u = P.back(cl(s, s + 7, f)), g = P.easeIn(cl(T.take, T.take + 7, f)), y = F - 14 - 24 * u + Math.sin(f * .4) * 1.4, z = g > .6 ? 1 : g > .25 ? 2 : 3, X = BOX + (AT.frog - BOX) * g, Y = y + (F + 4 - y) * g - Math.sin(g * 3.14) * 16; P.burst(BOX, y - 14, f - s, { n: 40, v: 8, life: 18, z: 2, g: .25, seed: 5, cs: ['#fffbe0', '#ffe066', '#ffc83c', '#e08a2c'] }); P.loot('clock', X, Y, { z }) }
  // it rings
  if (f >= T.ring && f < T.eye) { const a = f - T.ring; for (let k = 0; k < 3; k++) { const r = ((a * 5 + k * 20) % 60) + 8; for (let q = 0; q < 70; q++) { const w = -3.14 * q / 69; P.px(AT.frog + Math.cos(w) * r, F - 6 + Math.sin(w) * r, '#ff5a4a'); P.px(AT.frog + Math.cos(w) * (r + 1), F - 6 + Math.sin(w) * (r + 1), '#ffb0a0') } } }
  if (f >= T.hush && f < T.hush + 7) for (let k = 0; k < 3; k++) { const u = cl(k, k + 5, f - T.hush); if (u > 0 && u < 1) { P.icon('hush', AT.cricket - 8 + (AT.frog - AT.cricket) * u, F - 14 - Math.sin(u * 3.1) * 14, ['#ffffff', '#cdb0ff', '#8a9af0'][k]); if (k < 2) P.icon('hush', AT.bat - 6 + (AT.frog - AT.bat) * u, F - 18 - Math.sin(u * 3.1) * 16, ['#ffffff', '#cdb0ff'][k]) } }
  P.tone(2, y0 + 1, 176, 6, O, .35, .7);
}
function rays(P, x, y, f, a, c = '#ffe9a0') { for (let j = 111; j < F0; j++) for (let i = 2; i < 178; i++) { const dx = i - x, dy = j - y, d = Math.hypot(dx, dy); if (d < 12 || d > 110) continue; const w = Math.atan2(dy, dx) + f * .03; if (((w / .3927) % 2 + 2) % 2 < .9) P.tone(i, j, 1, 1, c, .32 * a, 1.1 - d / 110) } }
// her paw hangs over the one with the best thing
function paw(P, f) { if (f < T.paw) return; const u = P.ease(cl(T.paw, T.paw + 5, f)), y = 100 + (F0 - 34 - 100) * u + Math.sin(f * .35) * 2; for (let i = -20; i <= 20; i++) P.tone(AT.frog + i, F0 + 3, 1, 6, '#120a1c', .6 * u, 1.1 - Math.abs(i) / 21); P.bigpaw(AT.frog, y, { h: Math.max(20, y - 92), claw: u > .8 ? 1 : 0 }) }
function token(P, f, a, x0, y0, x1, y1, c, ic, n = 6) { if (f < a || f >= a + n) return; const u = (f - a) / n, at = v => [x0 + (x1 - x0) * v + Math.sin(v * 3.14) * 18, y0 + (y1 - y0) * v * v]; for (let q = 4; q >= 1; q--) { const [x, y] = at(Math.max(0, u - q * .05)); P.disc(x, y, 4 - q * .7, q < 3 ? c : '#c88a1c') } const [x, y] = at(u); P.disc(x, y, 7, O); P.disc(x, y, 6, c); P.icon(ic, x - 6, y - 4, O) }
function fly(P, f) { token(P, f, T.fly1, 20, 262, BOX, F0 - 52, '#ffe066', 'teeth'); token(P, f, T.fly2, 55, 262, BOX, F0 - 52, '#ffe066', 'teeth'); token(P, f, T.door, 20, 262, 163, F0 - 26, '#ffe066', 'teeth', 7); if (f >= T.door + 7 && f < T.door + 15) P.burst(163, F0 - 26, f - T.door - 7, { n: 14, v: 3, life: 8, seed: 3, cs: ['#ffffff', '#a0f0b8', '#5ad080'] }); token(P, f, T.hush - 6, 160, 262, AT.cricket, F0 - 10, '#cdb0ff', 'hush'); token(P, f, T.hush - 4, 90, 262, AT.bat, F0 - 14, '#cdb0ff', 'hush'); token(P, f, T.rattle, 160, 262, AT.cricket, F0 - 10, '#cdb0ff', 'hush', 5);
  if (f >= T.fly1 + 6 && f < T.fly1 + 14) P.burst(BOX, F0 - 52, f - T.fly1 - 6, { n: 10, v: 3, life: 8, seed: 2, cs: ['#ffffff', '#ffe066', '#c88a1c'] });
  // three noises are left: each one opens an eye
  eyesAt(f).forEach(([k, at], i) => { const u = cl(at - 7, at, f); if (u > 0 && u < 1) { const x0 = AT.frog - 6 + i * 6, y0 = F0 - 24, x1 = 13 + (k % 2) * 20, y1 = 40 + (k >> 1) * 20, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - Math.sin(u * 3.14) * 20; P.disc(x, y + 5, 2, '#a02c48'); P.disc(x, y, 5, O); P.disc(x, y, 4, '#ff5a4a'); P.disc(x - 1, y - 1, 1, '#ffd0c8') } }) }
function shout(P, f) { if (f >= T.ring && f < T.ring + 11) { const a = f - T.ring; P.text('RIIING!', 96 + (f & 1) * 2, 116 + (a & 1), '#ffffff', '#c02438', { al: .5, z: a < 2 ? 3 : 2, fat: 1 }) }
  if (f >= T.wake && f < T.wake + 15) { const a = f - T.wake; P.text("SHE'S AWAKE!", 92, 114 + (a & 1), '#ffffff', '#c02438', { al: .5, z: 2, fat: 1 }) } }
// the moment the frog picks it up: this is what it rolls from now on
function clockPanel(P, f) { if (f < T.swap || f >= T.end1) return; const a = f - T.swap, u = P.back(cl(0, 6, a)) * (1 - P.easeIn(cl(T.end1 - 5, T.end1, f))), w = Math.round(172 * u); if (w < 20) return; const x = 90 - w / 2, y = 114; P.rect(x - 1, y - 1, w + 2, 52, O); P.rect(x, y, w, 50, '#2c2450'); P.rect(x, y, w, 1, '#ffe27a'); if (u < .97) return; P.text("the clock's six sides", 90, y - 1, '#ffe9b0', null, { al: .5 }); P.SIDES.clock.forEach((s, k) => { const b = a - 5 - k * 2; if (b < 0) return; const hot = k === 5 && b > 1; if (hot) P.halo(9 + k * 28 + 12, y + 30, 22, '#ff5a4a', .6 + .25 * Math.sin(f * .8)); P.die(k === 5 ? 'ringer' : 'gold', { i: s[0], n: s[1] }, 7 + k * 28 - (k === 5 ? 1 : 0), y + 14 - (b < 2 ? 3 : 0), { s: 26 }) }) }
// she rolls
function catRoll(P, f) { if (f < T.cat || f >= T.wake + 1) return; const a = f - T.cat, inn = P.ease(cl(0, 4, a)); P.tone(2, 110, 176, 105, '#0c0820', .62 * inn); const seq = [1, 0, 0, 1, 0, 1], u = 1 - cl(0, T.land - T.cat, a), sp = 7 * u ** 1.7, i = Math.floor(sp), v = sp - i, hop = Math.abs(Math.sin(sp * 3.14)) * 16 * u; P.disc(92, 196, 34 - hop * .6, '#0a0618', .2); P.bigdie(92, 164 - hop + (1 - inn) * -50, 54, seq[(i + 1) % 6], seq[i % 6], 1 - v); if (f >= T.land) P.burst(92, 160, f - T.land, { n: 26, v: 7, life: 12, z: 2, seed: 4, cs: ['#ffffff', '#ffe066', '#ff5a4a'] }) }
// ---- the dice ----
function tray(P, y, f) {
  P.rect(0, y, 180, 104, '#241f42'); P.rect(0, y, 180, 1, O); P.rect(0, y + 1, 180, 1, '#4a4478');
  const top = f < 26 ? 'Turn 1 · quiet' : f < T.rattle + 6 ? 'Turn 1 · 1 noise' : f < T.end1 ? 'Turn 1 · quiet' : f < T.press + 2 ? 'Turn 2 · quiet' : f < T.ring ? 'Turn 2 · 1 noise' : f < T.hush + 6 ? 'Turn 2 · 6 noise!' : f < T.wake ? 'Turn 2 · 3 noise left' : 'She wants the frog!'; if (f >= T.choose) P.text('200 to go', 175, y + 1, '#ffe066', null, { al: 1 }); P.text(top, 5, y + 1, f >= T.ring ? '#ff9a8a' : '#a8a0dc', null);
  WHO.forEach((w, k) => {
    const x = DX(k), y1 = y + 31, clock = k === 3 && f >= T.swap, r = ROLL[k].filter(q => f >= q[0]).pop() || ROLL[k][0], [s, e, sd, isClock] = r, who = isClock ? 'gold' : w; P.head(w, x + 15, y + 17, {});
    if (clock && f < 138) { const a = f - T.swap, c = ['blank']; if (a < 8) { P.tumble(a < 4 ? 'frog' : 'gold', c, a < 4 ? c : ['loud', 1], a < 4 ? 1 - a / 4 : a / 8, x, y1 - Math.sin(a / 8 * 3.14) * 14); P.burst(x + 15, y1 + 14, a, { n: 18, v: 5, life: 10, z: 2, seed: 8, cs: ['#ffffff', '#ffe066', '#ffb52e'] }) } else { P.die('gold', null, x, y1); P.loot('clock', x + 16, y1 + 28, { z: 1 }); if (a % 8 < 4) frame(P, x, y1, '#fff6c0') } return }
    if (f < e) { const u = (e - f) / (e - s), slow = e - s > 15 && k === 3 && isClock, sp = slow ? 8 * u ** 1.7 : (e - f) / 2.1, i = Math.floor(sp), v = sp - i, seq = isClock ? P.SIDES.clock : P.SIDES[w], fin = Math.max(0, seq.findIndex(q => q[0] === sd[0] && q[1] === sd[1])), hop = Math.abs(Math.sin((1 - u) * 3.14 * (slow ? 4 : 2.5))) * 16 * u; if (slow) P.halo(x + 15, y1 + 15, 28, '#ffd23f', .35 + .2 * Math.sin(f)); P.tumble(who, seq[(fin + i + 1) % 6], seq[(fin + i) % 6], 1 - v, x, y1 - hop); return }
    const a = f - e, used = (k === 0 && f >= T.fly1 && f < 136) || (k === 0 && f >= T.door) || (k === 1 && f >= T.fly2 && f < 137) || (k === 4 && f >= T.rattle && f < 138) || (k === 4 && f >= T.hush - 6) || (k === 2 && f >= T.hush - 4), kept = (k === 0 && f >= 17 && f < T.fly1) || (k === 4 && f >= 152 && f < T.hush - 6), rang = k === 3 && isClock && f >= T.ring && f < T.eye;
    if (rang) P.halo(x + 15, y1 + 15, 30, '#ff5a4a', .7 + .2 * (f & 1)); P.die(rang || (k === 3 && f >= T.ring) ? 'ringer' : who, { i: sd[0], n: sd[1] }, x + (rang ? (f & 1 ? 1 : -1) : 0), y1 + (a < 2 ? 1 : 0) + (used ? 3 : 0), {}); if (kept) frame(P, x, y1, '#ffe066'); if (used) P.tone(x, y1 + 3, 31, 32, '#1a1432', .45);
  });
  if (f >= T.choose) { const b = f % 12 < 6; P.btn('THROW THE CLOCK: lose 208', 5, y + 67, 170, 16, b ? '#e0a02c' : '#c88a1c'); P.btn('RISK IT: 3 in 6, lose both', 5, y + 86, 170, 16, b ? '#c8384c' : '#e0485c'); return }
  const say = f < 16 ? 'roll' : f < 25 ? 'keep the good ones' : f < T.fly1 ? 'roll the rest again' : f < T.slow ? '3 + 2 opens the box' : f < T.open ? lid(f)[2] : f < T.take ? 'a golden alarm clock: 208!' : f < T.swap ? 'the frog grabs it' : f < T.end1 ? 'now the frog rolls the CLOCK' : f < T.ask ? 'go home? no… one more room' : f < T.press + 2 ? 'again? 1 in 6, it rings…' : f < T.door ? 'a 3, please…' : f < T.ring ? 'door open! but the clock…' : f < T.hush - 4 ? 'ring 5, and 1 for the roll' : f < T.eye ? 'cricket and bat hush 3' : f < T.cat ? '3 left: three eyes open' : f < T.wake ? 'now SHE rolls…' : 'uh oh'; P.text(say, 90, y + 66, f >= T.ring ? '#ffb0a0' : f >= T.slow && f < T.open ? lid(f)[1] : '#ffe9b0', null, { al: .5 });
  const p1 = (f >= 23 && f < 27) || (f >= T.press && f < T.press + 4), live = f < T.ring, left = f < 25 || (f >= T.end1 && f < T.press + 1) ? 2 : 1, hot = f >= T.ask && f < T.press && f % 6 < 3; if (live) P.text(left + (left > 1 ? ' rolls left' : ' roll left'), 175, y + 1, '#8a80c0', null, { al: 1 }); const col = !live ? '#4a4478' : p1 || hot ? '#8a9af0' : '#4a62c8', tc = live ? '#fffbe8' : '#8a80c0', d = p1 ? 1 : 0; P.btn('', 5, y + 84, 105, 16, col, { down: d }); P.text('ROLL AGAIN', 11, y + 83 + d, tc, P.mix(col, '#000000', .55)); P.icon('loud', 83, y + 86 + d, live ? '#ffc0b0' : '#8a80c0'); P.text('1', 98, y + 83 + d, live ? '#ffc0b0' : '#8a80c0', P.mix(col, '#000000', .55)); P.btn('END TURN', 114, y + 84, 61, 16, live ? '#c06a2c' : '#4a4478', { c: live ? null : '#8a80c0' });
}
function frame(P, x, y, c) { P.rect(x - 2, y - 2, 35, 1, c); P.rect(x - 2, y + 34, 35, 1, c); P.rect(x - 2, y - 2, 1, 37, c); P.rect(x + 32, y - 2, 1, 37, c) }
