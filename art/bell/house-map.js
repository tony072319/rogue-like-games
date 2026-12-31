// One week = one climb through the giant's house. Pick a room a night; the big night at the top is known from Monday.
const O = '#1a1026';
function scene() {
  const P = Pen; P.size(180, 320); P.bands(0, 0, 180, 262, ['#0d1036', '#151a50', '#1f2768', '#2c3580', '#3d4694'], 8); for (let k = 0; k < 40; k++) P.px(P.hs(k) * 180, 14 + P.hs(k + 60) * 100, k % 5 ? '#8fa0e0' : '#ffffff'); P.disc(161, 33, 10, '#fff4c8'); P.disc(157, 30, 9, '#1a2058');
  house(P); info(P, 262);
  P.rect(0, 0, 180, 13, '#0c0f30'); P.rect(0, 13, 180, 1, O); P.text('WEEK 2', 5, -2, '#fff4c8', O); P.cheese(57, 3); P.text('910', 68, -2, '#ffe066', O); P.text('SUNDAY: 1350', 175, -2, '#ff9a8a', O, { al: 1 });
}
const W = 52, H = 42, X = c => 9 + c * 55, Y = r => 77 + r * 45; // rows from the top
function frame(P, x, y, w, h, c) { P.rect(x - 2, y - 2, w + 4, 2, c); P.rect(x - 2, y + h, w + 4, 2, c); P.rect(x - 2, y - 2, 2, h + 4, c); P.rect(x + w, y - 2, 2, h + 4, c) }
function house(P) {
  // roof with her bedroom in it
  for (let j = 0; j < 58; j++) { const w = 8 + j * 1.42; P.rect(90 - w, 16 + j, w * 2, 1, j < 2 ? O : j % 6 < 1 ? '#6a2f4a' : '#8a4058'); P.px(90 - w, 16 + j, O); P.px(90 + w - 1, 16 + j, O) } P.rect(128, 19, 13, 26, O); P.rect(129, 20, 11, 24, '#a85a50'); P.rect(127, 17, 15, 4, O); P.rect(128, 18, 13, 2, '#c87a68');
  P.rect(3, 73, 174, 3, O); P.rect(4, 74, 172, 1, '#c87a68'); P.rect(5, 75, 170, 137, O); P.rect(6, 76, 168, 136, '#caa27c'); P.rect(6, 76, 168, 1, '#f0cfa4');
  P.rect(47, 31, 86, 42, O); P.rect(48, 32, 84, 41, '#3b2f72'); for (let i = 0; i < 84; i += 8) P.rect(48 + i, 32, 4, 41, '#43367e'); P.halo(90, 52, 40, '#ffd87a', .35); P.rect(56, 62, 72, 11, O); P.rect(57, 63, 70, 9, '#8a3a64'); P.rect(57, 63, 70, 2, '#e08aac'); P.bigcat(84, 65, { k: .46, whisker: 0 }); P.zzz(108, 44, 9); P.rect(48, 72, 84, 1, O);
  const R = [['study', 'wardrobe', 'bath'], ['nursery', 'ask', 'work'], ['kitchen', 'rat', 'living']];
  R.forEach((row, r) => row.forEach((n, c) => room(P, X(c), Y(r), n)));
  // under the floor: home
  P.rect(0, 212, 180, 50, '#3a241e'); P.rect(0, 212, 180, 1, O); for (let k = 0; k < 60; k++) P.rect(P.hs(k + 4) * 180, 214 + P.hs(k + 40) * 46, 2 + P.hs(k) * 3, 1, k % 2 ? '#2c1a18' : '#543630');
  P.blob(44, 219, 92, 38, (i, j) => j > 22 ? true : ((i - 46) / 46) ** 2 + ((j - 22) / 22) ** 2 <= 1, (i, j) => j > 35 ? '#6a4028' : '#5a3a4a', O); P.halo(90, 240, 40, '#ffb85a', .6, .6); ['mouse', 'cricket', 'bat', 'hamster', 'frog'].forEach((n, k) => P.pal(n, [56, 128, 91, 73, 110][k], 256, { flip: k === 1 || k === 4 })); P.text(window.ZH_ON ? '家' : 'HOME', 10, 232, '#ffd8a0', O);
  // the ways up inside the walls: dots, the chosen ones bright
  const up = (x0, y0, x1, y1, on) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 5); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; P.rect(x - 2, y - 1, 4, 3, O); P.rect(x - 1, y, 2, 1, on ? '#ffe066' : '#e8d8c0') } }, cx = c => X(c) + W / 2;
  up(90, 224, cx(0), 212, 1); up(90, 224, cx(1), 212, 1); up(90, 224, cx(2), 212, 1);
  for (const [a, b, r] of [[0, 0, 1], [0, 1, 1], [1, 1, 1], [2, 1, 1], [2, 2, 1], [0, 0, 0], [1, 0, 0], [1, 2, 0], [2, 2, 0]]) up(cx(a) + (b - a) * 9, Y(r + 1) + 2, cx(b) - (b - a) * 9, Y(r) + H - 1);
  for (const c of [0, 1, 2]) up(cx(c) + (1 - c) * 12, Y(0) + 1, 90 + (c - 1) * 22, 71);
  frame(P, X(0), Y(2), W, H, '#ffe066'); P.art(['.xxxxx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'], X(0) + W / 2 - 3, Y(2) + 3, { x: '#ffe066' });
}
function room(P, x, y, n) {
  const F = y + H - 2, wall = { study: '#4a6a5a', wardrobe: '#7a5a8a', bath: '#5a9ab0', nursery: '#c87a92', ask: '#2a2452', work: '#8a6a4a', kitchen: '#d0a85a', rat: '#4a3a5a', living: '#4a5a9a' }[n], w2 = P.mix(wall, '#ffffff', .12); P.rect(x - 1, y - 1, W + 2, H + 2, O); P.rect(x, y, W, H, wall); if (n !== 'ask') for (let i = 2; i < W; i += 8) P.rect(x + i, y, 4, H - 9, w2); P.rect(x, F - 7, W, 1, P.mix(wall, '#1a1026', .4)); P.rect(x, F, W, 2, '#6a4028');
  if (n === 'kitchen') { P.stove(x + 4, F); P.rect(x + 25, F - 14, 23, 14, O); P.rect(x + 26, F - 13, 21, 2, '#f0d8a8'); P.rect(x + 28, F - 11, 2, 11, '#a8683a'); P.rect(x + 43, F - 11, 2, 11, '#a8683a'); P.rect(x + 30, F - 11, 13, 11, wall); P.loot('cheese', x + 36, F - 13) }
  if (n === 'rat') { P.halo(x + 26, y + 20, 22, '#ffb85a', .5); P.rect(x + 8, F - 13, 36, 13, O); P.rect(x + 9, F - 12, 34, 3, '#c88a4a'); P.rect(x + 9, F - 9, 34, 9, '#8f5a2c'); P.art(['.oo......oo.', 'orroooooorro', '.orrrrrrrro.', '.orwkrrwkro.', '.orrrppprro.', '..orrrrrro..', '...oooooo...'], x + 20, F - 20, { o: O, r: '#7a6a7a', w: '#fff', k: O, p: '#f4a0b0' }); P.die('mouse', null, x + 11, F - 21, { s: 7 }); P.loot('button', x + 38, F - 13); P.text('swap', x + 27, y + 0, '#ffe066', O, { al: .5 }) }
  if (n === 'living') { P.sofa(x + 4, F); P.rect(x + 36, F - 9, 12, 9, O); P.disc(x + 42, F - 4, 6, O); P.disc(x + 42, F - 4, 5, '#d8dcec'); P.rect(x + 37, F - 3, 11, 1, '#5a6484'); P.px(x + 45, F - 6, '#ff5a4a'); P.pic(x + 12, y + 8, 14, 10, 0) }
  if (n === 'nursery') { P.rect(x + 5, F - 13, 24, 13, O); P.rect(x + 6, F - 12, 22, 11, '#f4e4ec'); for (let i = 9; i < 27; i += 4) P.rect(x + i, F - 12, 1, 11, '#c89ab0'); P.disc(x + 13, F - 13, 5, O); P.disc(x + 13, F - 13, 4, '#ffd8b8'); P.rect(x + 11, F - 14, 1, 1, O); P.rect(x + 15, F - 14, 1, 1, O); for (const [i, j, c] of [[34, 7, '#e0484e'], [41, 7, '#4a7ae0'], [38, 14, '#ffd23f']]) { P.rect(x + i, F - j, 7, 7, O); P.rect(x + i + 1, F - j + 1, 5, 5, c) } }
  if (n === 'ask') { P.halo(x + 26, y + 20, 18, '#cdb0ff', .4); P.text('?', x + 27, y + 4, '#ffe066', O, { al: .5, z: 2 }) }
  if (n === 'work') { P.desk(x + 6, F, 28); P.rect(x + 8, y + 6, 26, 9, O); P.rect(x + 9, y + 7, 24, 7, '#b8885a'); P.rect(x + 12, y + 8, 1, 5, '#e8e4f4'); P.rect(x + 17, y + 8, 3, 2, '#e0484e'); P.rect(x + 18, y + 10, 1, 3, '#5a3420'); P.rect(x + 25, y + 8, 4, 1, '#c8d0e4'); P.loot('battery', x + 42, F) }
  if (n === 'study') { P.books(x + 4, y + 5, 22, H - 9, 2); P.safe(x + 38, F, { w: 18, h: 18, dial: 2 }) }
  if (n === 'wardrobe') { P.rect(x + 9, F - 31, 26, 31, O); P.rect(x + 10, F - 30, 24, 29, '#a8683a'); P.rect(x + 12, F - 28, 9, 25, '#8a4f2c'); P.rect(x + 23, F - 28, 9, 25, '#8a4f2c'); P.px(x + 20, F - 15, '#ffd23f'); P.px(x + 23, F - 15, '#ffd23f'); for (const [i, j] of [[40, 24], [44, 15], [39, 10]]) P.art(['x.x', 'xxx', '.x.'], x + i, F - j, { x: '#f0e8d0' }) }
  if (n === 'bath') { P.rect(x + 5, F - 13, 30, 13, O); P.rect(x + 6, F - 12, 28, 11, '#f4f8ff'); P.rect(x + 6, F - 12, 28, 2, '#8fd0f0'); for (const [i, j, r] of [[12, 15, 3], [18, 17, 4], [25, 15, 3]]) P.disc(x + i, F - j, r, '#ffffff'); P.art(['..oo..', '.oyko.', 'ooyyo.', '.oyyyo', '..ooo.'], x + 38, F - 5, { o: O, y: '#ffd23f', k: O }) }
}
function info(P, y) {
  P.rect(0, y, 180, 58, '#1f1a3c'); P.rect(0, y, 180, 1, O); P.rect(0, y + 1, 180, 1, '#4a4478');
  P.text('KITCHEN', 6, y + 1, '#ffe066', O); P.text('6 stops', 174, y + 1, '#a8a0dc', null, { al: 1 }); P.text('Food sells double tonight.', 6, y + 14, '#d8d0ff', null);
  const h = window.ZH_ON ? 2 : 0; P.rect(5, y + 31 - h, 124, 23 + h, O); P.rect(6, y + 32 - h, 122, 21 + h, '#4a2438'); P.text('Sunday: THE RIBBON', 9, y + 30 - h, '#ffb0a0', null, { max: 127 }); P.text('needs two to carry', 9, y + 41 - (h ? 1 : 0), '#ffd8c8', null, { max: 127 }); P.btn('GO', 134, y + 32, 40, 19, '#3f9a5e');
}
