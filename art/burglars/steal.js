// One turn, moving: roll, keep two, roll again, the safe opens, out of the window before the guard is in.
const O = '#1a1026', cl = (a, b, f) => Math.max(0, Math.min(1, (f - a) / (b - a)));
const who = ['raccoon', 'cat', 'owl', 'kangaroo', 'skunk'];
const SIDES = { raccoon: [['pick', 3], ['pick', 2], ['hush', 1], ['pick', 1], ['blank'], ['pick', 2]], cat: [['hush', 2], ['hush', 3], ['jump'], ['pick', 1], ['blank'], ['hush', 2]], owl: [['pick', 2], ['eye'], ['hush', 2], ['blank'], ['eye'], ['hush', 1]], kangaroo: [['jump'], ['pick', 2], ['blank'], ['hush', 2], ['pick', 1], ['paw']], skunk: [['stink'], ['hush', 2], ['blank'], ['bone'], ['pick', 1], ['stink']] };
const R1 = [0, 0, 3, 4, 2], R2 = [0, 0, 0, 0, 0]; // which side is up after the first and the second roll
const L1 = [10, 12, 14, 16, 18], L2 = [0, 0, 50, 46, 54], HOLD = [26, 30];
const FX = 96, SX = 92, FLOOR = 207; // where the safe stands
const HOP = [118, 122, 126, 130, 134], ORDER = ['kangaroo', 'cat', 'raccoon', 'skunk', 'owl'], HOME = { owl: 66, raccoon: 88, cat: 108, kangaroo: 126, skunk: 145 };
const scene = { n: 176, fps: 14, init() {}, draw(f) {
  const P = Pen; P.size(180, 320); P.rect(0, 0, 180, 320, '#1c1836');
  const jolt = f >= 80 && f < 86 ? [[2, 0], [-2, 1], [2, -1], [-1, 0], [1, 0], [0, 0]][f - 80] : f >= 144 && f < 147 ? [[0, 1], [0, -1], [0, 0]][f - 144] : [0, 0];
  room(P, f, jolt); flying(P, f); tray(P, 216, f); head(P, f);
} };
function room(P, f, [jx, jy]) {
  const y0 = 26, H = 190, F = FLOOR + jy, open = P.back(cl(80, 88, f)), light = cl(80, 90, f) * (1 - .5 * cl(112, 126, f)), dark = .34 * cl(74, 80, f) * (1 - cl(112, 122, f));
  P.rect(0, y0, 180, H, O); P.rect(2, y0 + 2, 176, H - 3, '#93463f');
  for (let i = 0; i < 176; i += 12) { P.rect(2 + i, y0 + 2, 5, 128, '#9e4f47'); for (let j = 12; j < 124; j += 16) { P.px(4 + i, y0 + j, '#c9786a'); P.px(10 + i, y0 + j + 8, '#b5655a') } }
  P.rect(2, y0 + 130, 176, 2, '#e0a868'); P.rect(2, y0 + 132, 176, F - y0 - 132, '#6d3a2c'); for (let i = 0; i < 176; i += 22) { P.rect(5 + i, y0 + 137, 16, 36, '#5c2f25'); P.rect(5 + i, y0 + 137, 16, 1, '#87503a') }
  P.rect(2, F - 3, 176, 3, '#4a241e'); P.rect(2, F, 176, 9, '#a8703f'); for (let i = 0; i < 176; i += 19) P.rect(2 + i, F, 1, 9, '#87542e'); P.rect(2, F, 176, 1, '#d09a5c'); P.rect(44, F + 3, 112, 5, '#c0465a'); P.rect(44, F + 3, 112, 1, '#e8788a'); for (let i = 0; i < 112; i += 8) P.rect(46 + i, F + 6, 3, 1, '#ffd23f');
  // the window: the only way out
  const wx = 9, wy = 62, ww = 44, wh = 110; P.rect(wx - 2, wy - 2, ww + 4, wh + 4, O); P.rect(wx - 1, wy - 1, ww + 2, wh + 2, '#e0a868'); P.bands(wx + 2, wy + 2, ww - 4, wh - 4, ['#101a48', '#1a2a66', '#2a4088', '#4a5ca8', '#7a7cc0'], 6); P.disc(wx + 28, wy + 26, 10, '#fff4c8'); P.disc(wx + 25, wy + 23, 2, '#f0dca0'); P.disc(wx + 31, wy + 29, 2, '#f0dca0'); for (let k = 0; k < 14; k++) P.px(wx + 4 + P.hs(k) * 36, wy + 5 + P.hs(k + 9) * 60, '#cfe0ff'); for (let i = 0; i < ww - 4; i++) { const h = 10 + (P.hs(Math.floor(i / 7) + 3) * 18 | 0); P.rect(wx + 2 + i, wy + wh - 2 - h, 1, h, '#141a40') } for (let k = 0; k < 8; k++) P.px(wx + 4 + P.hs(k + 30) * 36, wy + wh - 5 - P.hs(k + 40) * 10, '#ffd87a');
  const gone = ORDER.map((n, k) => f - HOP[k]); ORDER.forEach((n, k) => { const a = gone[k]; if (a >= 9 && a < 26) hop(P, n, a, F, true) }); // already outside
  P.rect(wx - 4, wy + wh, ww + 8, 5, O); P.rect(wx - 3, wy + wh + 1, ww + 6, 3, '#e0a868'); const fl = Math.sin(f * .3) * 2; for (const s of [0, 1]) for (let j = 0; j < wh + 8; j++) { const w = Math.round(9 + Math.sin(j * .16 + s * 2 + f * .22) * 1.5 + (s ? fl : -fl) * j / wh); P.rect(s ? wx + ww + 2 - w : wx - 2, wy - 5 + j, w, 1, j % 9 < 1 ? '#c86a8a' : '#a84a6e'); P.px(s ? wx + ww + 2 - w : wx - 3 + w, wy - 5 + j, O) } P.rect(wx - 6, wy - 8, ww + 12, 4, O); P.rect(wx - 5, wy - 7, ww + 10, 2, '#d8a23c');
  sign(P, wx + 22, wy - 25, 'OUT', f);
  P.pic(64, 62, 34, 24, 0); P.pic(108, 58, 22, 30, 1); clock(P, 137, F, f);
  // the guard's door
  const go = P.ease(cl(138, 146, f)), sees = cl(20, 138, f); door(P, 154, F, go, sees, f);
  if (dark) P.tone(2, y0 + 2, 176, H - 3, '#1a1026', dark);
  // the safe
  const shake = f >= 72 && f < 80 ? (f & 1 ? 1 : -1) : 0, sx = SX + jx + shake; if (light) { rays(P, sx, F - 24, f, light); P.halo(sx, F - 26, 60, '#ffd23f', .55 * light) } P.safe(sx, F, { w: 44, h: 44, open: f >= 80 ? Math.max(.1, open) : 0, glow: 1, dial: f < 72 ? (f > 60 ? f * .8 : 3) : f * 1.6 });
  const fill = f < 62 ? 0 : f < 64 ? 1 : f < 66 ? 2 : f < 71 ? 3 : f < 73 ? 4 : 5; if (f < 84) pips(P, sx, F - 56, 5, fill, f);
  if (f >= 80 && f < 83) P.tone(2, y0 + 2, 176, H - 3, '#fff6d0', [.95, .7, .35][f - 80])
  // the crown
  const T = 86; if (f >= T && f < 112) { const u = P.back(cl(T, T + 7, f)), g = P.easeIn(cl(105, 112, f)), y = F - 26 - 34 * u + Math.sin(f * .4) * 1.4, z = g > .6 ? 1 : g > .25 ? 2 : 3, X = sx + (HOME.owl - sx) * g, Y = y + (F - 14 - y) * g - Math.sin(g * 3.14) * 14; P.burst(sx, y - 20, f - T, { n: 38, v: 8, life: 18, z: 2, g: .25, seed: 5, cs: ['#fffbe0', '#ffe066', '#ffb52e', '#e08a2c'] }); P.loot('crown', X, Y, { z }); if (f > T + 3 && f < 106) P.text('CROWN', sx, y - 76, '#fff6c0', '#8a3410', { al: .5, z: 2, fat: 1 }) }
  // the animals
  const face = f >= 86 && f < 116; ['skunk', 'kangaroo', 'cat', 'raccoon', 'owl'].forEach(n => { const k = ORDER.indexOf(n), a = gone[k]; if (a < 9) { if (a >= 0) hop(P, n, a, F, false); else { const cheer = face ? Math.abs(Math.sin(f * .6 + k)) * 6 : f > 80 && f < 86 ? 2 : 0; P.pal(n, HOME[n], F + 7 - cheer, { flip: n === 'kangaroo' || n === 'skunk' }); if (n === 'owl' && f >= 112) P.loot('crown', HOME.owl, F - 14 - cheer) } } });
  // the guard walks in and finds nothing
  if (f >= 142) { const u = P.ease(cl(142, 152, f)), gx = 166 - 28 * u; P.dog(gx, F + 7 - (f < 152 && f % 4 < 2 ? 1 : 0), { flip: false }); lamp(P, gx - 14, F - 8, cl(146, 156, f)); if (f >= 154) { const v = P.back(cl(154, 160, f)); bub(P, gx - 2, F - 30 - Math.round(10 * v), '?!') } }
  if (f >= 150) { const v = P.back(cl(150, 158, f)); P.text('GOT AWAY!', 107, 98 + (1 - v) * -40, '#fff6c0', '#1f5a38', { al: .5, z: 2, fat: 1 }) }
  P.tone(2, y0 + 2, 176, 10, O, .3, .7);
}
function hop(P, n, a, F, out) { const x0 = HOME[n], u = a / 11, x = x0 + (31 - x0) * Math.min(1, u), top = 70, y = a <= 11 ? F + 7 + (150 - F - 7) * u - Math.sin(u * 3.14) * top * .5 : 150 + (a - 11) ** 2 * .75; if (y > 206) return; const s = (n === 'raccoon' && 0); P.pal(n, x, y, { flip: n !== 'skunk' ? true : false, dim: out ? .12 : 0 }); if (n === 'owl') P.loot('crown', x, y - 21) }
function flying(P, f) { // the die points fly into the safe
  const go = (a, k, n) => { if (f < a || f >= a + 6) return; const u = (f - a) / 6, x0 = 5 + k * 35 + 15, y0 = 258, x1 = SX, y1 = FLOOR - 52; for (let q = 0; q < 5; q++) { const v = Math.max(0, u - q * .05), x = x0 + (x1 - x0) * v + Math.sin(v * 3.14) * (k ? 26 : -22), y = y0 + (y1 - y0) * v * v; if (q) P.disc(x, y, 4 - q * .7, q < 3 ? '#ffe066' : '#c88a1c'); } const x = x0 + (x1 - x0) * u + Math.sin(u * 3.14) * (k ? 26 : -22), y = y0 + (y1 - y0) * u * u; P.disc(x, y, 7, O); P.disc(x, y, 6, '#ffe066'); P.icon('pick', x - 6, y - 5, O) };
  go(56, 0, 3); go(65, 2, 2); if (f >= 62 && f < 70) P.burst(SX, FLOOR - 52, f - 62, { n: 10, v: 3, life: 8, seed: 2, cs: ['#ffffff', '#ffe066', '#c88a1c'] }); if (f >= 71 && f < 80) P.burst(SX, FLOOR - 52, f - 71, { n: 16, v: 4, life: 9, z: 2, seed: 3, cs: ['#ffffff', '#ffe066', '#c88a1c'] }) }
function rays(P, x, y, f, a) { for (let j = 28; j < FLOOR; j++) for (let i = 2; i < 178; i++) { const dx = i - x, dy = j - y, d = Math.hypot(dx, dy); if (d < 12 || d > 120) continue; const t = Math.atan2(dy, dx) + f * .03; if (((t / .3927) % 2 + 2) % 2 < .9) P.tone(i, j, 1, 1, '#ffe9a0', .3 * a, 1.1 - d / 120) } }
function sign(P, x, y, s, f) { const w = P.tw(s) + 7, on = f >= 112 && f % 8 < 4; x = Math.round(x - w / 2); P.rect(x - 1, y - 1, w + 2, 14, O); P.rect(x, y, w, 12, on ? '#5ad080' : '#3f9a5e'); P.rect(x, y, w, 1, '#8fe0a8'); P.text(s, x + w / 2 + 1, y - 2, '#fffbe8', '#1f5a38', { al: .5 }) }
function door(P, x, F, go, sees, f) { const w = 23, h = 60; P.rect(x - 1, F - h - 1, w + 2, h + 1, O); P.rect(x, F - h, w, h, '#e0a868'); P.rect(x + 2, F - h + 2, w - 4, h - 2, O); if (go > 0) P.rect(x + 3, F - h + 3, w - 6, h - 3, '#fff0a0'); const dw = Math.round((w - 6) * (1 - go * .8)); P.rect(x + w - 3 - dw, F - h + 3, dw, h - 3, '#5a3420'); P.rect(x + w - 3 - dw, F - h + 3, dw, 1, '#8f5a40'); if (go < .3) { P.rect(x + 6, F - h + 8, w - 12, 17, '#43261a'); P.rect(x + 6, F - h + 30, w - 12, 20, '#43261a'); P.rect(x + 5, F - 29, 2, 3, '#ffd23f') }
  if (sees > 0) { P.rect(x + 3, F - 2, w - 6, 2, '#fff0a0'); const r = 8 + sees * 22; for (let j = 0; j < 5; j++) for (let i = 0; i < r; i++) P.tone(x + 12 - i, F + j, 1, 1, '#fff0a0', .5 * (1 - i / r)) } if (f > 30 && f < 138 && f % 22 < 11) bub(P, x + 11, F - h - 17, f % 44 < 22 ? 'tap' : 'tap') }
function lamp(P, x, y, u) { for (let i = 0; i < 90 * u; i++) { const h = 3 + i * .34; for (let j = -h; j < h; j++) P.tone(x - i, Math.round(y + j), 1, 1, '#fff0a0', .4 * (1 - i / 100)) } }
function bub(P, x, y, s) { const w = P.tw(s) + 9; x = Math.round(Math.min(178 - w, x - w / 2)); y = Math.round(y); P.rect(x + 1, y - 1, w - 2, 15, O); P.rect(x - 1, y + 1, w + 2, 11, O); P.rect(x + 1, y, w - 2, 13, '#fffbe8'); P.rect(x, y + 1, w, 11, '#fffbe8'); P.rect(x + w / 2 - 1, y + 12, 3, 2, '#fffbe8'); P.text(s, x + w / 2 + 1, y - 2, '#d0343c', null, { al: .5 }) }
function pips(P, x, y, n, a, f) { const w = n * 9 - 1; P.rect(x - w / 2 - 2, y - 2, w + 4, 11, O); for (let k = 0; k < n; k++) { const on = k < a; P.rect(x - w / 2 + k * 9, y, 7, 7, on ? '#ffe066' : '#4a4478'); P.rect(x - w / 2 + k * 9, y, 7, 1, on ? '#fffbe8' : '#6a649c') } }
function clock(P, x, F, f) { const w = 14, h = 62; x -= 7; P.rect(x - 1, F - h, w + 2, h, O); P.rect(x, F - h + 1, w, h - 1, '#8f5a2c'); P.rect(x, F - h + 1, w, 2, '#c88a4a'); P.disc(x + 7, F - h + 10, 6, O); P.disc(x + 7, F - h + 10, 5, '#fff6dc'); P.line(x + 7, F - h + 10, x + 7, F - h + 7, O); P.line(x + 7, F - h + 10, x + 9, F - h + 11, O); P.rect(x + 3, F - h + 20, 8, 28, O); const s = Math.round(Math.sin(f * .45) * 2); P.line(x + 7, F - h + 21, x + 7 + s, F - h + 38, '#d8a23c'); P.disc(x + 7 + s, F - h + 40, 2, '#ffd23f') }
function head(P, f) { const base = 9, now = f >= 138 ? 9 + Math.round(4 * cl(138, 146, f)) : base; P.rect(0, 0, 180, 25, '#0c0f30'); P.rect(0, 25, 180, 1, O); P.text('NIGHT 3', 5, -1, '#fff4c8', O); P.coin(62, 7, f >= 150 ? f >> 1 : 0); const got = Math.round(180 * cl(152, 168, f)); P.text(String(130 + got), 69, -1, got && got < 180 ? '#ffffff' : '#ffe066', O); P.text('SUNDAY: 240', 175, -1, 130 + got >= 240 ? '#8fe0a8' : '#ff9a8a', O, { al: 1 }); P.text('NOISE', 5, 11, '#c8d0ff', O); P.bar(41, 15, 118, 7, now, 20, f < 138 ? 6 : 0, f); P.siren(163, 13, f, 0) }
// ---- the dice ----
function tray(P, y, f) {
  P.rect(0, y, 180, 104, '#241f42'); P.rect(0, y, 180, 1, O); P.rect(0, y + 1, 180, 1, '#4a4478');
  P.text(f < 138 ? 'Then: the guard walks in' : 'The guard walks in…', 5, y + 1, '#ffb0a0', null);
  who.forEach((w, k) => {
    const x = 5 + k * 35, y1 = y + 31, second = k >= 2 && f >= 36, end = second ? L2[k] : L1[k], start = second ? 36 : -2 + k, seq = SIDES[w], fin = second ? R2[k] : R1[k];
    const rolling = f < end && f >= start; P.head(w, x + 15, y + 16, {});
    if (rolling) { const u = (f - start) / (end - start), left = end - f, sp = 4 * (1 - u) + 1, ph = left / 2.2, i = Math.floor(ph), v = ph - i, A = seq[(fin + i + 1) % 6], B = seq[(fin + i) % 6], hop = Math.abs(Math.sin(u * 3.14 * 2.5)) * 16 * (1 - u); cube(P, w, A, B, 1 - v, x + (second ? 0 : (1 - P.ease(u)) * 24), y1 - hop) }
    else if (f >= end) { const a = f - end, sq = a < 2 ? 1 : 0, held = HOLD[k] != null && f >= HOLD[k] && f < 60, used = (k === 0 && f >= 57) || (k === 2 && f >= 66) || (f >= 118), lift = HOLD[k] != null && f >= HOLD[k] && f < HOLD[k] + 5 ? 3 - Math.abs(f - HOLD[k] - 2) : 0, win = k === 2 && f >= 50 && f < 66; if (win) P.halo(x + 15, y1 + 15, 26, '#ffe066', .5 + .2 * Math.sin(f)); P.die(w, { i: seq[fin][0], n: seq[fin][1] }, x, y1 + sq - Math.round(lift), { held: held || win, off: used }); if (win) P.burst(x + 15, y1 + 14, f - 50, { n: 18, v: 5, life: 11, seed: 7, z: 2, cs: ['#ffffff', '#ffe066', '#ffb52e'] }) }
  });
  P.text(f < 24 ? 'roll' : f < 36 ? 'keep two' : f < 50 ? 'roll the rest again' : f < 82 ? '3 + 2 = open!' : f < 105 ? 'worth 180!' : f < 116 ? 'the owl takes it' : f < 138 ? 'out of the window!' : 'too late, dog', 90, y + 66, '#ffe9b0', null, { al: .5 });
  P.btn('ROLL AGAIN: ' + (f < 36 ? 2 : 1), 5, y + 84, 90, 16, f >= 34 && f < 38 ? '#8a9af0' : '#4a62c8', { down: f >= 34 && f < 38 ? 1 : 0 }); P.btn('END TURN', 101, y + 84, 74, 16, f >= 114 && f < 118 ? '#f0a060' : '#c06a2c', { down: f >= 114 && f < 118 ? 1 : 0 });
}
// a die turning over: side A goes up and away, side B comes up from below
function cube(P, w, A, B, u, x, y) { const c = P.CREW[w], s = 31, h = Math.max(1, Math.min(s - 5, Math.round((s - 4) * u))); x = Math.round(x); y = Math.round(y); P.rect(x + 2, y - 1, s - 4, s + 4, O); P.rect(x - 1, y + 2, s + 2, s - 2, O); P.rect(x, y, s, s + 2, O); P.rect(x + 1, y + 1, s - 2, s - 1, c.dk); half(P, A, x + 1, y + 1, s - 2, s - 4 - h, P.mix(c.die, '#ffffff', .28 * u), c); half(P, B, x + 1, y + 1 + s - 4 - h, s - 2, h, P.mix(c.die, '#000000', .3 * (1 - u)), c); P.rect(x + 1, y + 1 + s - 4 - h, s - 2, 1, c.lt) }
function half(P, [i, n], x, y, w, h, c, cr) { if (h < 1) return; P.rect(x, y, w, h, c); if (h < 5 || i === 'blank') return; const src = P.ICONS[i], m = Math.max(1, Math.round(11 * h / 27)), rows = Array.from({ length: m }, (_, k) => src[Math.min(10, Math.floor((k + .5) * 11 / m))]); P.art(rows, x + (n ? 3 : 8), y + Math.round((h - m) / 2), { x: '#fffbe8' }); if (n && h > 12) P.num(String(n), x + w - 10, y + Math.round((h - 10) / 2), '#fffbe8', 2) }
