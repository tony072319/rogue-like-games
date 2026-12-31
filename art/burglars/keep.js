// Dawn, back home: every treasure is money or a rule you may bend. Sell it or keep it.
const O = '#1a1026';
function scene() {
  const P = Pen; P.size(180, 320); P.rect(0, 0, 180, 320, '#241a2e');
  den(P); pick(P);
  P.rect(0, 0, 180, 14, '#0c0f30'); P.rect(0, 14, 180, 1, O); P.text('DAWN', 5, -1, '#ffd8a0', O); P.coin(62, 7, 0); P.text('130', 69, -1, '#ffe066', O); P.text('SUNDAY: 240', 175, -1, '#ff9a8a', O, { al: 1 });
}
function den(P) { // a warm hole under a big tree, a shelf, the crew counting
  P.bands(0, 15, 180, 135, ['#4a2c2a', '#5a3530', '#6a3f36', '#784a3c'], 8); for (let k = 0; k < 70; k++) P.rect(P.hs(k) * 180, 18 + P.hs(k + 9) * 120, 2 + P.hs(k + 4) * 3, 1, k % 2 ? '#54322e' : '#83523f');
  for (const [x, l] of [[8, 34], [40, 18], [66, 26], [112, 20], [150, 38], [172, 26]]) for (let j = 0; j < l; j++) { P.rect(x + Math.sin(j * .3 + x) * 3, 15 + j, j < l * .5 ? 4 : 2, 1, '#3a2020'); P.px(x + Math.sin(j * .3 + x) * 3 + 1, 15 + j, '#8a5a40') }
  // round window, the sun is coming up
  P.disc(28, 62, 19, O); P.disc(28, 62, 17, '#c88a4a'); P.disc(28, 62, 15, '#ffb36a'); for (let j = -15; j <= 15; j++) { const w = Math.floor(Math.sqrt(225 - j * j)); P.rect(28 - w, 62 + j, w * 2 + 1, 1, j < -6 ? '#6a7ac8' : j < 0 ? '#c890b8' : j < 6 ? '#ffb88a' : '#ffd890') } P.disc(32, 70, 5, '#fff4c8'); P.rect(27, 47, 2, 31, O); P.rect(13, 61, 31, 2, O);
  // the shelf: kept things, each one bends a rule
  P.text('KEPT', 62, 18, '#ffd8a0', O); const sy = 62; P.rect(58, sy, 116, 6, O); P.rect(59, sy + 1, 114, 4, '#b8783c'); P.rect(59, sy + 1, 114, 1, '#e0a868'); for (const x of [68, 162]) { P.rect(x, sy + 6, 4, 8, O); P.rect(x + 1, sy + 6, 2, 7, '#8f5a2c') }
  P.loot('music', 74, sy); P.loot('gnome', 98, sy); for (const x of [122, 144, 164]) { P.rect(x - 7, sy - 15, 14, 15, '#4a2c2a'); for (let i = 0; i < 14; i += 3) { P.px(x - 7 + i, sy - 15, '#a07050'); P.px(x - 7 + i, sy - 1, '#a07050') } for (let i = 0; i < 15; i += 3) { P.px(x - 7, sy - 15 + i, '#a07050'); P.px(x + 6, sy - 15 + i, '#a07050') } }
  // table with tonight's loot, the crew around it
  P.halo(98, 112, 60, '#ffd890', .3); P.rect(0, 136, 180, 15, '#3a2224'); P.rect(0, 136, 180, 1, '#8a5a40'); for (let k = 0; k < 30; k++) P.rect(P.hs(k + 3) * 180, 139 + P.hs(k + 7) * 10, 4, 1, '#54322e');
  P.pal('owl', 44, 119); P.pal('raccoon', 68, 118); P.pal('kangaroo', 122, 119, { flip: true }); P.pal('skunk', 148, 119);
  P.rect(52, 116, 92, 5, O); P.rect(53, 117, 90, 3, '#c88a4a'); P.rect(53, 117, 90, 1, '#f0b878'); for (const x of [58, 134]) { P.rect(x, 121, 5, 21, O); P.rect(x + 1, 121, 3, 20, '#8f5a2c') }
  P.loot('candle', 84, 116); P.loot('paint', 108, 116); P.rect(96, 88, 6, 0, O); P.halo(96, 100, 14, '#ffd23f', .2);
  // the cat was caught: an empty cushion
  P.rect(12, 129, 28, 9, O); P.rect(13, 130, 26, 7, '#8a5fd0'); P.rect(13, 130, 26, 2, '#cdb0ff'); P.rect(20, 132, 12, 2, '#6a45ac'); P.text('cat: in the pound', 6, 137, '#cdb0ff', O);
}
function pick(P) {
  const y = 152; P.rect(0, y, 180, 168, '#1f1a3c'); P.rect(0, y, 180, 1, O); P.rect(0, y + 1, 180, 1, '#4a4478');
  // the big one
  P.rect(6, y + 7, 54, 60, O); P.rect(7, y + 8, 52, 58, '#3a3468'); P.rect(7, y + 8, 52, 1, '#8a80d0'); P.halo(33, y + 38, 26, '#8ab0ff', .35); P.loot('cuckoo', 33, y + 65, { z: 2.0 | 0 });
  P.text('CUCKOO CLOCK', 66, y + 5, '#ffe066', O); P.text('While you carry it:', 66, y + 20, '#a8a0dc', null); P.text('+3 noise every', 66, y + 32, '#ffb0a0', null); P.text('third turn', 66, y + 44, '#ffb0a0', null);
  line(P, y + 71); P.text('If you KEEP it:', 8, y + 74, '#a8a0dc', null); P.text('every third turn you get', 8, y + 87, '#a0f0c8', null); P.text('one extra roll, all run long', 8, y + 99, '#a0f0c8', null); line(P, y + 116);
  // who buys tonight
  P.text('Goat pays double: clocks', 24, y + 118, '#ffe9b0', null); goat(P, 6, y + 119);
  P.btn('SELL: 120', 6, y + 140, 80, 20, '#c89020'); P.btn('KEEP', 94, y + 140, 80, 20, '#3f9a5e');
}
function line(P, y) { for (let i = 6; i < 174; i += 4) P.rect(i, y, 2, 1, '#4a4478') }
function goat(P, x, y) { P.art(['oo..........oo', 'oho........oho', '.ohooooooooho.', '..owwwwwwwwo..', 'oowwwwwwwwwwoo', 'owwwkwwwwkwwwo', '.oowwwwwwwwoo.', '..owwwqqwwwo..', '..owwqkkqwwo..', '...owwwwwwo...', '....owwwwo....', '.....owwo.....', '......oo......'], x, y, { o: O, h: '#b8a078', w: '#f4eee0', k: O, q: '#e8a0a8' }) }
