// The week: a sleeping town. Pick which house to rob; the big one at the top is known from the first day.
const O = '#1a1026';
function scene() {
  const P = Pen; P.size(180, 320); P.rect(0, 0, 180, 320, '#101a34');
  town(P); info(P, 252);
  P.rect(0, 0, 180, 14, '#0c0f30'); P.rect(0, 14, 180, 1, O); P.text('WEEK 2', 5, -1, '#fff4c8', O); P.coin(62, 7, 0); P.text('130', 69, -1, '#ffe066', O); P.text('SUNDAY: 240', 175, -1, '#ff9a8a', O, { al: 1 });
}
const N = { den: [92, 238], a: [38, 206], b: [92, 196], c: [146, 208], d: [30, 156], e: [80, 150], f: [136, 158], g: [54, 108], h: [118, 110], top: [90, 58] };
function town(P) {
  P.bands(0, 15, 180, 40, ['#0d1238', '#17205a', '#27307a'], 6); for (let k = 0; k < 30; k++) P.px(P.hs(k) * 180, 17 + P.hs(k + 60) * 26, k % 4 ? '#8fa0e0' : '#ffffff'); P.disc(22, 30, 8, '#fff4c8'); P.disc(25, 28, 7, '#17205a');
  // hills
  for (let i = 0; i < 180; i++) { const h = 46 + Math.sin(i * .045) * 5 + Math.sin(i * .11 + 2) * 3; P.rect(i, h, 1, 260 - h, '#1c3a4c') } P.bands(0, 62, 180, 192, ['#1c3a4c', '#1f4452', '#234e56', '#275858', '#2b6258'], 10);
  for (let k = 0; k < 150; k++) { const x = P.hs(k + 2) * 180, y = 64 + P.hs(k + 71) * 186; P.rect(x, y, 1, 2, '#3a7a66'); P.px(x + 1, y, '#3a7a66') }
  // river with the shark in it
  for (let j = 176; j < 254; j++) { const w = 16 + (j - 176) * .42 + Math.sin(j * .15) * 3; P.rect(180 - w * .9, j, w, 1, '#1a3f86'); P.rect(180 - w * .9, j, 2, 1, '#4f8fd0') } for (let k = 0; k < 9; k++) P.rect(152 + P.hs(k) * 24, 214 + k * 4.4, 6, 1, '#3f6fc0');
  // paths
  const go = (p, q, on) => { const [a, b] = N[p], [c, d] = N[q], n = Math.hypot(c - a, d - b) / 6 | 0; for (let k = 1; k < n; k++) { const u = k / n, x = a + (c - a) * u + Math.sin(u * 3.14) * ((a + c + b) % 7 - 3) * 1.6, y = b + (d - b) * u; P.rect(x - 1, y, 4, 2, O); P.rect(x - 1, y - 1, 3, 2, on ? '#ffe066' : '#8fa8a0') } };
  [['den', 'a'], ['den', 'b', 1], ['den', 'c'], ['a', 'd'], ['a', 'e'], ['b', 'e', 1], ['b', 'f'], ['c', 'f'], ['d', 'g'], ['e', 'g'], ['e', 'h'], ['f', 'h'], ['g', 'top'], ['h', 'top']].forEach(q => go(...q));
  for (const [x, y] of [[12, 130], [168, 132], [10, 184], [62, 178], [112, 180], [166, 92], [12, 92], [88, 124], [60, 222], [120, 226], [150, 62], [30, 74], [8, 228]]) tree(P, x, y);
  // places
  house(P, ...N.a, 20, 14, '#8a7a6a', '#6a3a3a'); shop(P, ...N.b); house(P, ...N.c, 20, 14, '#7a8a9a', '#3a4a7a');
  pound(P, ...N.d); house(P, ...N.e, 28, 18, '#e0c8a8', '#a0384a', 1); ask(P, ...N.f); house(P, ...N.g, 26, 18, '#a8b8c8', '#2f5a6a'); fire(P, ...N.h);
  museum(P, ...N.top); denTree(P, ...N.den);
  // the shark
  P.shark(163, 250, {}); for (let j = 236; j < 252; j++) for (let i = 146; i < 180; i++) P.tone(i, j, 1, 1, '#1a3f86', .92, j > 238 ? 1 : .6); P.rect(146, 236, 34, 1, '#8fc0ff'); P.rect(150, 240, 26, 1, '#4f8fd0');
  // chosen: the rich house
  const [x, y] = N.e; for (const [a, b] of [[-19, -27], [15, -27], [-19, 1], [15, 1]]) { P.rect(x + a, y + b, 5, 5, O); P.rect(x + a + 1, y + b + 1, 3, 3, '#ffe066') } P.art(['.xxxxx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'], x - 3, y - 37, { x: '#ffe066' });
}
function tree(P, x, y) { P.rect(x - 1, y - 3, 3, 4, '#3a2420'); for (let j = 0; j < 13; j++) { const w = 1 + (j % 5) * 1 + (j >> 2); P.rect(x - w, y - 16 + j, w * 2 + 1, 1, j % 5 === 0 ? '#3f8a6a' : '#1f5a4e') } }
function house(P, x, y, w, h, c, roof, rich) { x = Math.round(x - w / 2); P.halo(x + w / 2, y + 1, w, '#ffd87a', .28, .35); P.rect(x - 1, y - h, w + 2, h + 1, O); P.rect(x, y - h, w, h, c); P.rect(x, y - 2, w, 2, P.mix(c, '#000000', .3)); for (let j = 0; j < 9; j++) { const k = Math.round((8 - j) * .9); P.rect(x - 4 + k, y - h - 9 + j, w + 8 - k * 2, 1, j === 0 ? O : j % 3 === 1 ? P.mix(roof, '#ffffff', .2) : roof); P.px(x - 4 + k, y - h - 9 + j, O); P.px(x + w + 3 - k, y - h - 9 + j, O) } P.rect(x - 4, y - h, w + 8, 1, O); P.rect(x + w - 7, y - h - 13, 4, 7, O); P.rect(x + w - 6, y - h - 12, 2, 6, c); P.rect(x + (w >> 1) - 3, y - 8, 6, 8, O); P.rect(x + (w >> 1) - 2, y - 7, 4, 7, P.mix(roof, '#000000', .2)); for (const i of w > 24 ? [2, w - 7, 8, w - 13] : [2, w - 6]) { const yy = i === 8 || i === w - 13 ? y - h + 2 : y - h + 5; if (i === 8 || i === w - 13) { P.rect(x + i, yy, 5, 5, O); P.rect(x + i + 1, yy + 1, 3, 3, '#4a5a9a') } else { P.rect(x + i, yy, 5, 6, O); P.rect(x + i + 1, yy + 1, 3, 4, '#ffd87a') } } if (rich) { P.rect(x - 7, y - 12, 4, 12, O); P.rect(x - 6, y - 11, 2, 11, '#f4eee0'); P.rect(x + w + 3, y - 12, 4, 12, O); P.rect(x + w + 4, y - 11, 2, 11, '#f4eee0') } }
function shop(P, x, y) { x = Math.round(x) - 13; P.halo(x + 13, y, 24, '#ffb36a', .35, .4); P.rect(x - 1, y - 14, 28, 15, O); P.rect(x, y - 13, 26, 13, '#7a4a30'); for (let i = 0; i < 28; i += 4) { P.rect(x - 1 + i, y - 20, 4, 7, i % 8 ? '#f4eee0' : '#e0484e'); P.rect(x + i, y - 13, 2, 1, i % 8 ? '#f4eee0' : '#e0484e') } P.rect(x - 2, y - 21, 30, 1, O); P.rect(x + 2, y - 10, 22, 6, '#ffd87a'); P.rect(x + 5, y - 9, 3, 4, '#4a7ae0'); P.rect(x + 11, y - 8, 4, 3, '#e0484e'); P.rect(x + 18, y - 9, 3, 4, '#3f9a5e') }
function pound(P, x, y) { x = Math.round(x) - 13; P.halo(x + 13, y, 22, '#8fc0ff', .3, .4); P.rect(x - 1, y - 21, 28, 22, O); P.rect(x, y - 20, 26, 20, '#6d7894'); P.rect(x, y - 20, 26, 2, '#a4b0cc'); P.rect(x + 3, y - 15, 20, 13, '#120a1c'); P.art(['x...x', 'xx.xx', 'xxxxx', 'yxxxy', 'xxxxx'], x + 9, y - 10, { x: '#5b5590', y: '#ffe066' }); for (let i = 4; i < 23; i += 4) P.rect(x + i, y - 15, 1, 13, '#c8d0e4'); P.text('!', x + 13, y - 39, '#ff9a8a', O, { al: .5 }) }
function ask(P, x, y) { P.halo(x, y - 6, 16, '#cdb0ff', .35); P.disc(x, y - 8, 9, O); P.disc(x, y - 8, 8, '#5a3f98'); P.text('?', x + 1, y - 17, '#ffe066', O, { al: .5 }) }
function fire(P, x, y) { P.halo(x, y - 4, 22, '#ff9a4a', .5, .6); P.rect(x - 8, y - 2, 16, 3, O); P.rect(x - 7, y - 2, 14, 2, '#8f5a2c'); P.art(['....x....', '...xx....', '..xxxx.x.', '.xxyyxxx.', '.xyyyyxx.', 'xxywwyyxx', 'xyywwwyyx', '.xywwwyx.'], x - 4, y - 10, { x: '#f0682a', y: '#ffb52e', w: '#fff0a0' }) }
function museum(P, x, y) { x = Math.round(x) - 34; P.halo(x + 34, y - 6, 52, '#ffe9a0', .32, .6); P.rect(x - 1, y - 20, 70, 21, O); P.rect(x, y - 19, 68, 19, '#c8bca8'); for (let j = 0; j < 9; j++) { const k = (8 - j) * 4; P.rect(x - 2 + k, y - 29 + j, 72 - k * 2, 1, j === 0 ? O : '#e0d4c0'); P.px(x - 3 + k, y - 29 + j, O); P.px(x + 70 - k, y - 29 + j, O) } P.rect(x - 3, y - 20, 74, 2, O); P.rect(x - 2, y - 20, 72, 1, '#fff4dc'); for (let i = 3; i < 66; i += 10) { P.rect(x + i, y - 18, 5, 17, O); P.rect(x + i + 1, y - 18, 3, 17, '#f4eee0') } P.rect(x + 29, y - 12, 10, 12, O); P.rect(x + 30, y - 11, 8, 11, '#8a3a4a'); P.disc(x + 34, y - 24, 2, '#ffd23f'); P.rect(x - 4, y - 1, 76, 3, O); P.rect(x - 3, y - 1, 74, 2, '#a89c88') }
function denTree(P, x, y) { P.halo(x, y - 6, 22, '#ffb36a', .4); P.disc(x, y - 22, 13, O); P.disc(x, y - 22, 12, '#1f6a54'); P.disc(x - 9, y - 16, 8, '#1f6a54'); P.disc(x + 9, y - 16, 8, '#1f6a54'); P.disc(x - 3, y - 26, 6, '#2f8a68'); P.rect(x - 7, y - 13, 15, 14, O); P.rect(x - 6, y - 13, 13, 13, '#6a4028'); P.disc(x, y - 4, 4, O); P.disc(x, y - 4, 3, '#ffd87a'); P.rect(x - 9, y, 19, 2, '#3a2420') }
function info(P, y) {
  P.rect(0, y, 180, 68, '#1f1a3c'); P.rect(0, y, 180, 1, O); P.rect(0, y + 1, 180, 1, '#4a4478');
  P.text('THE BANK MANAGER', 6, y + 1, '#ffe066', O); P.text('9 rooms, 2 dogs, a safe', 6, y + 14, '#d8d0ff', null); P.text('Pig pays double for gold', 6, y + 26, '#ffe9b0', null);
  P.rect(5, y + 41, 122, 23, O); P.rect(6, y + 42, 120, 21, '#4a2438'); P.text('Saturday: MUSEUM', 9, y + 40, '#ffb0a0', null); P.text('cameras see loot', 9, y + 50, '#ffd8c8', null);
  P.btn('GO', 133, y + 42, 41, 19, '#3f9a5e');
}
