// Before sunrise, home behind the wall: every treasure is cheese for Sunday, or something that changes your dice for good.
const O = '#1a1026';
function scene() { const P = Pen; P.size(180, 320); P.rect(0, 0, 180, 320, '#241a2e'); den(P); pick(P); P.rect(0, 0, 180, 13, '#0c0f30'); P.rect(0, 13, 180, 1, O); P.text('SATURDAY', 5, -2, '#ffd8a0', O); const s = '470 of 600'; P.text(s, 175, -2, '#ffe066', O, { al: 1 }); P.cheese(173 - P.tw(s) - 9, 3) }
function den(P) { // behind the skirting board: matchboxes, buttons, a birthday candle for a lamp
  P.bands(0, 14, 180, 138, ['#4a3040', '#5a3a48', '#6a4650', '#7a5258'], 8); for (let i = 0; i < 180; i += 36) { P.rect(i, 14, 1, 122, '#3a2434'); P.rect(i + 1, 14, 1, 122, '#8a6068') } for (let k = 0; k < 40; k++) P.rect(P.hs(k) * 180, 18 + P.hs(k + 9) * 112, 3 + P.hs(k + 4) * 6, 1, '#4e3344');
  P.halo(36, 72, 62, '#ffc060', .55); P.rect(32, 72, 9, 34, O); P.rect(33, 73, 7, 32, '#f4f0ff'); for (let j = 0; j < 32; j += 8) P.rect(33, 75 + j, 7, 3, '#f0688c'); P.rect(36, 68, 1, 5, O); P.art(['..x..', '.xyx.', '.xyx.', 'xywyx', 'xywyx', '.xyx.'], 34, 61, { x: '#f0682a', y: '#ffb52e', w: '#fff6c0' }); P.rect(24, 105, 25, 5, O); P.disc(36, 108, 11, O, .3); P.rect(25, 106, 23, 3, '#3fae9c');
  P.text('KEPT', 62, 16, '#ffd8a0', O); const sy = 58; P.rect(56, sy, 120, 7, O); P.rect(57, sy + 1, 118, 5, '#d8b070'); P.rect(57, sy + 1, 118, 1, '#fff0b8'); for (let i = 0; i < 118; i += 6) P.rect(59 + i, sy + 4, 1, 2, '#8a5a30'); P.loot('battery', 70, sy); P.loot('yarn', 92, sy); for (const x of [112, 131, 150, 168]) { for (let i = 0; i < 14; i += 3) { P.px(x - 7 + i, sy - 15, '#c0909a'); P.px(x - 7 + i, sy - 1, '#c0909a') } for (let i = 0; i < 15; i += 3) { P.px(x - 7, sy - 15 + i, '#c0909a'); P.px(x + 7, sy - 15 + i, '#c0909a') } }
  P.rect(0, 136, 180, 16, '#4a3040'); P.rect(0, 136, 180, 1, '#a87880'); for (let k = 0; k < 26; k++) P.rect(P.hs(k + 3) * 180, 139 + P.hs(k + 7) * 10, 5, 1, '#5e404e');
  // a matchbox for a table, tonight's catch on it
  P.pal('mouse', 70, 121); P.pal('bat', 152, 121, {}); P.pal('cricket', 172, 140, { flip: true }); P.halo(110, 106, 34, '#ffe9a0', .3); P.rect(82, 116, 58, 22, O); P.rect(83, 117, 56, 20, '#3f6ab0'); P.rect(83, 117, 56, 2, '#8fb8f0'); P.rect(83, 131, 56, 6, '#6a3a30'); P.text('MATCH', 111, 116, '#ffe066', '#24407a', { al: .5 }); P.loot('teeth', 97, 116); P.loot('marble', 125, 116); P.pal('hamster', 58, 141);
  // the frog did not make it: an empty bed in a sardine tin
  P.rect(3, 124, 36, 12, O); P.rect(4, 125, 34, 10, '#a8b0c8'); P.rect(4, 125, 34, 2, '#eef2ff'); P.rect(8, 128, 26, 5, '#3fae5c'); P.rect(8, 128, 26, 1, '#a8f0a8'); P.text('frog: in her basket', 4, 136, '#a8f0a8', O);
}
function pick(P) { const y = 152; P.rect(0, y, 180, 168, '#1f1a3c'); P.rect(0, y, 180, 1, O); P.rect(0, y + 1, 180, 1, '#4a4478');
  P.rect(6, y + 6, 54, 46, O); P.rect(7, y + 7, 52, 44, '#3a3468'); P.rect(7, y + 7, 52, 1, '#8a80d0'); P.halo(33, y + 30, 25, '#ffb0c0', .4); P.loot('teeth', 33, y + 45, { z: 3 });
  P.text('FALSE TEETH', 65, y + 2, '#ffe066', O); P.text('the bat rolled this', 65, y + 15, '#b8b0e8', null); P.text('all the way home', 65, y + 27, '#b8b0e8', null);
  [['teeth', 3], ['teeth', 2], ['loud', 1], ['loud', 2], ['loud', 3], ['blank']].forEach((s, k) => P.mini('purple', s, 20 + k * 24, y + 57));
  line(P, y + 84); P.text('KEEP:', 8, y + 86, '#a0f0c8', O); P.text('every bite is 1 stronger', 42, y + 86, '#ffffff', null); P.text('until the run ends', 42, y + 98, '#ffffff', null);
  line(P, y + 114); P.text('SELL:', 8, y + 115, '#ffe066', O); P.text('Sunday is paid tonight', 42, y + 115, '#ffffff', null);
  P.btn('SELL: 136', 6, y + 139, 80, 20, '#c89020'); P.btn('KEEP', 94, y + 139, 80, 20, '#3f9a5e') }
function line(P, y) { for (let i = 6; i < 174; i += 4) P.rect(i, y, 2, 1, '#4a4478') }
