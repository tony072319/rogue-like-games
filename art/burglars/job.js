// One turn of a job: the house as a map on top, the room we are in, the dice below.
const O = '#1a1026';
function scene() {
  const P = Pen; P.size(180, 320); P.rect(0, 0, 180, 320, '#1c1836');
  sky(P); map(P, 35, 40); room(P, 0, 114); tray(P, 216); head(P);
}
function sky(P) {
  P.bands(0, 0, 180, 114, ['#0a0e2c', '#0f1740', '#172356', '#22306c', '#33407e', '#4a4c8c'], 5);
  for (let k = 0; k < 40; k++) P.px(P.hs(k) * 180, 26 + P.hs(k + 60) * 70, k % 5 ? '#8fa0e0' : '#ffffff');
  P.disc(162, 44, 11, '#ffe9a0'); P.disc(163, 45, 10, '#fff4c8'); P.disc(159, 42, 2, '#f0dca0'); P.disc(166, 49, 2, '#f0dca0');
  for (let i = 0; i < 180; i++) { const h = 8 + (P.hs(Math.floor(i / 11)) * 22 | 0); P.rect(i, 114 - h, 1, h, '#141a40') } for (let k = 0; k < 26; k++) P.px(P.hs(k + 5) * 180, 96 + P.hs(k + 8) * 16, '#ffd87a');
}
// ---- the house as a map: 3 rooms wide, 4 floors ----
function map(P, X, Y) {
  const w = 34, h = 16, W = w * 3 + 4, col = { b: '#8478c0', s: '#8f5a40', l: '#4a8a86', k: '#d8c090', c: '#5e5878', v: '#54648a', h: '#a05a68' };
  P.rect(X + 77, Y - 20, 9, 14, O); P.rect(X + 78, Y - 19, 7, 14, '#8a5468');
  for (let j = 0; j < 14; j++) { const hw = 8 + j * 4; P.rect(X + W / 2 - hw - 1, Y - 14 + j, hw * 2 + 2, 1, O); P.rect(X + W / 2 - hw, Y - 14 + j, hw * 2, 1, j % 4 < 1 ? '#4a3a78' : '#5d4a92') } P.rect(X + W / 2 - 9, Y - 15, 18, 1, O);
  P.rect(X - 1, Y - 1, W + 2, h * 4 + 6, O); P.rect(X, Y, W, h * 4 + 4, '#8a5468');
  const R = [['b', 1, 1], ['h', 1, 0], ['b', 0, 1], ['l', 0, 1], ['h', 0, 0], ['b', 0, 0], ['k', 0, 1], ['l', 1, 0], ['s', 0, 1], ['c', 1, 0], ['v', 1, 0], ['c', 1, 0]];
  R.forEach(([c, dark, win], i) => { const x = X + 1 + (i % 3) * (w + 1), y = Y + 1 + (i / 3 | 0) * (h + 1); P.rect(x, y, w, h, col[c]); P.rect(x, y + h - 2, w, 2, '#4a2c22'); if (win) { const wx = i % 3 === 2 ? x + w - 11 : x + 3; P.rect(wx, y + 3, 8, 8, O); P.rect(wx + 1, y + 4, 6, 6, '#8fd0ff'); P.rect(wx + 3, y + 4, 1, 6, O) } if (dark) P.tone(x, y, w, h, '#0a0c26', .7) });
  const at = i => [X + 1 + (i % 3) * (w + 1), Y + 1 + (i / 3 | 0) * (h + 1)], q = (i, dx = 14) => { const [x, y] = at(i); P.text('?', x + dx, y - 1, '#ffe066', O) };
  const gap = (i, down) => { const [x, y] = at(i); if (down) { P.rect(x + 13, y + h - 2, 8, 4, '#e8c890'); for (let k = 0; k < 4; k++) P.rect(x + 13 + k * 2, y + h - 2 + k, 8 - k * 2, 1, '#a87848') } else P.rect(x + w - 1, y + 6, 3, h - 8, '#e8c890') };
  [0, 1, 3, 4, 6, 7, 9, 10].forEach(i => gap(i)); [1, 3, 5, 7].forEach(i => gap(i, 1));
  [0, 1, 7, 9, 11].forEach(i => q(i));
  let [x, y] = at(10); P.disc(x + 17, y + 7, 6, O); P.disc(x + 17, y + 7, 5, '#b8c4de'); P.line(x + 14, y + 7, x + 20, y + 7, '#ffd23f'); P.line(x + 17, y + 4, x + 17, y + 10, '#ffd23f');
  [x, y] = at(2); P.text('z', x + 5, y - 2, '#c8d0ff', O); P.text('Z', x + 11, y - 3, '#c8d0ff', O);
  const foot = (a, b, n = 4) => { for (let k = 0; k < n; k++) P.rect(a + k * 5, b + (k & 1) * 2, 2, 1, '#fff4c8') }; [x, y] = at(8); foot(x + 4, y + 9, 3); [x, y] = at(5); foot(x + 14, y + 10, 2);
  // the guard, one room behind us
  [x, y] = at(5); P.art(['.cccc.', 'cccyc.', 'CCCCCC', '.bkbk.', '.bbbb.', 'cccccc', 'cccccc', '.k..k.'], x + 4, y + 5, { c: '#4a72c8', C: '#22345f', y: '#ffd23f', b: '#e0ac74', k: O }, { flip: true });
  // us
  [x, y] = at(4); P.rect(x - 2, y - 2, w + 4, 1, '#ffe066'); P.rect(x - 2, y + h + 1, w + 4, 1, '#ffe066'); P.rect(x - 2, y - 2, 1, h + 4, '#ffe066'); P.rect(x + w + 1, y - 2, 1, h + 4, '#ffe066');
  ['#b9bed2', '#5b5590', '#c89058', '#e8a468', '#4a4566'].forEach((c, k) => { P.rect(x + 4 + k * 5, y + 8, 4, 5, O); P.rect(x + 4 + k * 5, y + 9, 4, 3, c); P.px(x + 4 + k * 5, y + 8, c); P.px(x + 7 + k * 5, y + 8, c) });
}
// ---- the room we are in ----
function room(P, x, y) {
  const H = 102, F = y + H - 9; P.rect(x, y, 180, H, O);
  P.rect(x + 2, y + 2, 176, H - 3, '#93463f'); for (let i = 0; i < 176; i += 12) { P.rect(x + 2 + i, y + 2, 5, 56, '#9e4f47'); P.px(x + 4 + i, y + 12, '#c9786a'); P.px(x + 4 + i, y + 28, '#c9786a'); P.px(x + 10 + i, y + 20, '#b5655a'); P.px(x + 10 + i, y + 36, '#b5655a') }
  P.rect(x + 2, y + 58, 176, 2, '#e0a868'); P.rect(x + 2, y + 60, 176, F - y - 60, '#6d3a2c'); for (let i = 0; i < 176; i += 22) { P.rect(x + 5 + i, y + 64, 16, F - y - 69, '#5c2f25'); P.rect(x + 5 + i, y + 64, 16, 1, '#87503a') }
  P.rect(x + 2, F - 3, 176, 3, '#4a241e'); P.rect(x + 2, F, 176, 8, '#a8703f'); for (let i = 0; i < 176; i += 19) P.rect(x + 2 + i, F, 1, 8, '#87542e'); P.rect(x + 2, F, 176, 1, '#d09a5c'); P.rect(x + 34, F + 3, 112, 4, '#c0465a'); P.rect(x + 34, F + 3, 112, 1, '#e8788a'); for (let i = 0; i < 112; i += 8) P.rect(x + 36 + i, F + 5, 3, 1, '#ffd23f');
  P.pic(x + 88, y + 14, 22, 15, 1);
  // left: the way to a room with a window
  door(P, x + 8, F, '#4a9a5a', 2); sign(P, x + 20, F - 61, 'OUT');
  // up: a ladder into the dark
  const lx = x + 118; P.rect(lx - 4, y + 2, 24, 9, O); P.rect(lx - 2, y + 2, 20, 7, '#0a0c1e'); for (const k of [1, 13]) { P.rect(lx + k - 1, y + 5, 4, F - y - 5, O); P.rect(lx + k, y + 5, 2, F - y - 5, '#c88a4a') } for (let k = y + 13; k < F - 3; k += 7) { P.rect(lx + 2, k - 1, 12, 4, O); P.rect(lx + 2, k, 12, 2, '#e0a868') } P.text('?', lx + 8, y - 2, '#ffe066', O, { al: .5 }); lock(P, lx + 8, y + 30, 4);
  // right: the door we came through, and the guard behind it
  const gx = x + 149; door(P, gx, F, '#5a3420'); P.rect(gx + 17, F - 43, 3, 43, '#fff0a0'); for (let j = 0; j < 46; j++) for (let i = 0; i < 30; i++) if (i < 6 + (46 - j) * .1 + j * .5) P.tone(gx + 17 - i, F - 44 + j, 1, 1, '#fff0a0', .3 * (1 - i / 32)); bubble(P, gx + 12, F - 66, '+3');
  // the safe, almost open, gold light through the gap
  const sx = x + 58; P.halo(sx, F - 18, 32, '#ffd23f', .4); P.safe(sx, F, { w: 36, h: 36, dial: 3 }); P.rect(sx + 17, F - 33, 1, 30, '#fffbe0'); P.rect(sx + 18, F - 34, 1, 32, '#ffd23f'); pips(P, sx, F - 47, 5, 3);
  // clock and parrot
  clock(P, x + 91, F); bubble(P, x + 91, F - 68, '+1');
  parrot(P, x + 98, F - 65); bubble(P, x + 109, F - 82, '+2');
  // the crew
  P.pal('owl', x + 38, F + 5); P.vase(x + 33, F - 4); P.pal('raccoon', x + 73, F + 4, { flip: true }); P.pal('cat', x + 94, F + 6); P.pal('kangaroo', x + 114, F + 6, { flip: true }); P.pal('skunk', x + 137, F + 6);
  P.tone(x + 2, y + 2, 176, 9, '#1a1026', .3, .7); P.tone(x + 2, y + 2, 12, H - 3, '#1a1026', .25, .5);
}
function sign(P, x, y, s) { const w = P.tw(s) + 7; x = Math.round(x - w / 2); P.rect(x - 1, y - 1, w + 2, 14, O); P.rect(x, y, w, 12, '#3f9a5e'); P.rect(x, y, w, 1, '#8fe0a8'); P.text(s, x + w / 2 + 1, y - 2, '#fffbe8', '#1f5a38', { al: .5 }) }
function lock(P, cx, y, n) { P.rect(cx - 6, y, 13, 14, O); P.rect(cx - 5, y + 1, 11, 12, '#ffd23f'); P.rect(cx - 5, y + 1, 11, 1, '#fff0a0'); P.rect(cx - 3, y - 4, 7, 5, O); P.rect(cx - 2, y - 3, 5, 4, '#d8deec'); P.rect(cx - 1, y - 2, 3, 3, O); P.num(String(n), cx - 2, y + 4, O) }
function arrow(P, x, y, c) { P.art(['.xxx.', '.xxx.', 'xxxxx', '.xxx.', '..x..'], x - 0, y, { x: c }) }
function door(P, x, F, c, n) { const w = 23, h = 47; P.rect(x - 1, F - h - 1, w + 2, h + 1, O); P.rect(x, F - h, w, h, '#e0a868'); P.rect(x + 2, F - h + 2, w - 4, h - 2, O); P.rect(x + 3, F - h + 3, w - 6, h - 3, c); const d = P.mix(c, '#000000', .35), l = P.mix(c, '#ffffff', .25); P.rect(x + 3, F - h + 3, w - 6, 1, l); P.rect(x + 6, F - h + 7, w - 12, 13, d); P.rect(x + 6, F - h + 24, w - 12, 15, d); P.rect(x + w - 7, F - 24, 2, 3, '#ffd23f'); if (n) lock(P, x + (w >> 1), F - 22, n) }
function pips(P, x, y, n, a) { const w = n * 7 - 1; P.rect(x - w / 2 - 2, y - 2, w + 4, 9, O); for (let k = 0; k < n; k++) { P.rect(x - w / 2 + k * 7, y, 5, 5, k < a ? '#ffe066' : '#4a4478'); P.rect(x - w / 2 + k * 7, y, 5, 1, k < a ? '#fffbe8' : '#6a649c') } }
function bubble(P, x, y, s) { const w = P.tw(s) + 9; x = Math.round(x - w / 2); P.rect(x + 1, y - 1, w - 2, 15, O); P.rect(x - 1, y + 1, w + 2, 11, O); P.rect(x + 1, y, w - 2, 13, '#fffbe8'); P.rect(x, y + 1, w, 11, '#fffbe8'); P.rect(x + w / 2 - 2, y + 13, 4, 2, O); P.rect(x + w / 2 - 1, y + 12, 3, 2, '#fffbe8'); P.text(s, x + w / 2 + 1, y - 2, '#d0343c', null, { al: .5 }) }
function parrot(P, x, y) { P.art(['.....ooooo......', '....orrrrro.....', '...orrwwwrro....', '..oorrwkwrro....', '.oyyorwwwrro....', '.oyyyorrrrrro...', '..oyoorrrrrro...', '...o.orrrbbbro..', '.....orrbbbbbo..', '.....orrrbbgbo..', '......orrbggbo..', '......oorrggbo..', '.......oyyrrbo..', '......oyoyoorbo.', '............orbo', '.............obo', '..............oo'], x, y, { o: O, r: '#e0484e', w: '#fff6dc', k: O, y: '#ffb52e', b: '#4a7ae0', g: '#4cc083' }) }
function clock(P, x, F) { const w = 18, h = 52; x -= 9; P.rect(x - 1, F - h, w + 2, h, O); P.rect(x, F - h + 1, w, h - 1, '#8f5a2c'); P.rect(x, F - h + 1, w, 2, '#c88a4a'); P.disc(x + 9, F - h + 11, 7, O); P.disc(x + 9, F - h + 11, 6, '#fff6dc'); P.line(x + 9, F - h + 11, x + 9, F - h + 7, O); P.line(x + 9, F - h + 11, x + 12, F - h + 12, O); P.rect(x + 4, F - h + 22, 10, 22, O); P.rect(x + 5, F - h + 23, 8, 20, '#3a2418'); P.line(x + 9, F - h + 23, x + 11, F - h + 36, '#d8a23c'); P.disc(x + 11, F - h + 37, 2, '#ffd23f') }
// ---- the top line ----
function head(P) { P.rect(0, 0, 180, 25, '#0c0f30'); P.rect(0, 25, 180, 1, O); P.text('NIGHT 3', 5, -1, '#fff4c8', O); P.coin(62, 7, 0); P.text('130', 69, -1, '#ffe066', O); P.text('SUNDAY: 240', 175, -1, '#ff9a8a', O, { al: 1 }); P.text('NOISE', 5, 11, '#c8d0ff', O); P.bar(41, 15, 118, 7, 11, 20, 6); P.siren(163, 13) }
// ---- the dice ----
function tray(P, y) {
  P.rect(0, y, 180, 104, '#241f42'); P.rect(0, y, 180, 1, O); P.rect(0, y + 1, 180, 1, '#4a4478');
  P.text('Then: the guard walks in', 5, y + 1, '#ffb0a0', null); P.rect(154, y + 3, 22, 12, O); P.rect(155, y + 4, 20, 10, '#d0343c'); P.text('+6', 165, y, '#fff', null, { al: .5 });
  const D = [['raccoon', { i: 'pick', n: 3 }, 1], ['cat', { i: 'hush', n: 2 }], ['kangaroo', { i: 'jump' }], ['skunk', { i: 'stink' }], ['owl', null, 0, 1]];
  D.forEach(([w, f, held, full], k) => { const x = 5 + k * 35; P.die(w, f, x, y + 30, { held, off: full }); P.head(w, x + 15, y + 15, { dim: full ? .45 : 0 }); if (full) { P.vase(x + 11, y + 33); P.text('full', x + 16, y + 43, '#c8c0f0', O, { al: .5 }) } });
  // all six sides of the chosen animal
  P.text('all six:', 5, y + 65, '#a8a0dc', null); [['pick', 3], ['pick', 2], ['pick', 2], ['pick', 1], ['hush', 1], ['blank']].forEach(([i, n], k) => { const x = 52 + k * 21; P.rect(x - 1, y + 67, 20, 13, O); P.rect(x, y + 68, 18, 11, k === 0 ? '#4f8fd0' : '#35588c'); if (i !== 'blank') { small(P, i, x + 2, y + 70); P.num(String(n), x + 11, y + 70, '#fffbe8') } else P.rect(x + 6, y + 73, 6, 1, '#8fb0dc') });
  P.btn('ROLL AGAIN: 1', 5, y + 84, 90, 16, '#4a62c8'); P.btn('END TURN', 101, y + 84, 74, 16, '#c06a2c');
}
function small(P, i, x, y) { const S = { pick: ['.xxx.', '.x.x.', 'xxxxx', 'xx.xx', 'xx.xx', 'xxxxx'], hush: ['..x....', '.xx.x.x', 'xxx..x.', 'xxx..x.', '.xx.x.x', '..x....'] }; P.art(S[i], x, y, { x: '#fffbe8' }) }
