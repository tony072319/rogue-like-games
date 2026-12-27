// 《火别灭》：大雪夜，牌人围着一堆火；火亮到哪儿，人才走得到哪儿。火快灭了，外头还有人，烧谁？
window.scene = () => { const P = Pen, H = P.H; P.size(180, 320); const FX = 88, FY = 212, R = 66, SQ = .74, BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dist = (x, y) => Math.hypot(x - FX, (y - FY) / SQ) / R;
  // 天和雪地：离火越远越冷
  P.bands(0, 0, 180, 62, ['#060a20', '#0a1030', '#101a44', '#1a2858'], 5); for (let i = 0; i < 40; i++) P.px(H(i) * 180, H(i + 50) * 46, i % 5 ? '#7f92c8' : '#e8f0ff');
  const LIT = ['#fff2b8', '#ffd684', '#ffb060', '#e8845a', '#b65a68', '#74407a', '#40306e', '#2a2c66', '#1e2558', '#171d4a', '#12173e'];
  for (let y = 56; y < 320; y++) for (let x = 0; x < 180; x++) { const d = dist(x, y) + (H(x * 7 + y * 13) - .5) * .02, u = d < 1 ? d * 6 : 6 + (d - 1) * 3.2, k = Math.max(0, Math.min(LIT.length - 1, Math.floor(u + (BY[(y & 3) * 4 + (x & 3)] / 16 - .5) * .9))); P.px(x, y, LIT[k]) }
  for (let i = 0; i < 90; i++) { const x = H(i + 300) * 180, y = 66 + H(i + 400) * 246, w = 3 + H(i) * 7 | 0, d = dist(x, y); P.tone(x, y, w, 1, d < 1 ? '#fff6d8' : '#8fa4e6', d < 1 ? .4 : .22); P.tone(x + 1, y + 1, w - 2, 1, '#0a0e2c', .16) }
  // 林子
  const tree = (x, y, h, c, t) => { for (let j = 0; j < h; j++) { const s = j / h, w = 1 + (s * h * .36) * (.55 + .45 * ((j % 7) / 7)); P.rect(x - w, y - h + j, w * 2 + 1, 1, c); if (j % 7 === 0 && j > 0) P.rect(x - w * .5, y - h + j, w, 1, t) } P.rect(x - 1, y, 3, 3, '#0a0a1c') };
  for (const [x, y, h] of [[6, 74, 34], [24, 68, 26], [44, 72, 32], [66, 66, 22], [84, 70, 28], [104, 66, 24], [122, 72, 34], [144, 68, 26], [160, 74, 36], [176, 70, 30]]) tree(x, y, h, '#0c1232', '#3a4a88'); for (const [x, y, h] of [[4, 132, 40], [174, 118, 38], [178, 176, 44], [2, 196, 42], [12, 266, 44], [170, 262, 46]]) tree(x, y, h, '#0e1436', '#46589c');
  // 牌人：一张站着的小牌
  const CC = ['#2a2856', '#e03a38', '#1c7a40', '#e06a18'], INK = '#170d1a';
  const man = (x, y, r, s, o = {}) => { const n = P.NM(r), w = r === 10 ? 13 : 12, h = 20, X = Math.round(x - w / 2), Y = y - h - 2, f = o.cold ? '#a9bdf0' : '#fff8e4', c = CC[s]; if (!o.noshade) P.tone(x - 8, y - 1, 17, 3, '#0a0818', .4, .8);
    P.rect(X + 2, y - 3, 2, 3, INK); P.rect(X + w - 4, y - 3, 2, 3, INK); P.rect(X + 1, Y, w - 2, h, INK); P.rect(X, Y + 1, w, h - 2, INK); P.rect(X + 1, Y + 1, w - 2, h - 2, f); P.rect(X + 1, Y + h - 3, w - 2, 2, o.cold ? '#7f96d6' : '#e8c896'); P.num(n, X + (w - P.numw(n)) / 2 + .4, Y + 2, c); P.suit(s, X + (w - 7) / 2 + .4, Y + 10, c);
    if (o.snow) { P.rect(X + 1, Y - 1, w - 2, 2, '#e8f0ff'); P.px(X + 3, Y - 2, '#e8f0ff'); P.px(X + 4, Y - 2, '#e8f0ff') }
    for (const [a, b, p, q] of o.arms || []) P.line(X + a, Y + b, X + p, Y + q, INK); return { X, Y, w, h } };
  const KG = ['..y..yy..y..', '..yy.yy.yy..', '..yYyyyyYy..', '..yyyyyyyy..', '.osssssssso.', '.oseesseeso.', '.osssnnssso.', '.obbbbbbbbo.', '.oobbbbbboo.', 'orrrbbbbrrro', 'orrrrbbrrrro', 'orrrrrrrrrro', 'orrrrrrrrrro', '.oorrrrrroo.', '..oo....oo..'], king = (x, y, r, b) => { P.tone(x - 7, y - 1, 15, 3, '#0a0818', .4, .8); P.art(KG, x - 6, y - 15, { o: INK, y: '#ffc23c', Y: '#fff3b0', s: '#ffd9ac', e: INK, n: '#ee9a74', r, b }) };
  // 雪地里的脚印
  for (let i = 0; i < 13; i++) { const u = i / 12, x = 74 - 46 * u + Math.sin(i) * 2, y = 186 - 66 * u; P.rect(x + (i & 1 ? 2 : -1), y, 2, 1, dist(x, y) < 1 ? '#a8506a' : '#0c1130') }
  // 黑地里：♠9 拖着箱子往回走，身上快没热气了
  { P.tone(34, 116, 26, 4, '#0a0818', .4, .8); const B = ['oooooooooooooo', 'obbbbbyybbbbbo', 'obddddyyddddbo', 'oooooooooooooo', 'obbbbyookbbbbo'.replace('k', 'y'), 'obddddyyddddbo', 'obddddddddddbo', 'obddddddddddbo', 'oooooooooooooo']; P.line(38, 108, 22, 113, '#5a4a7a'); P.art(B, 12, 109, { o: INK, b: '#8a6ac0', d: '#5e4696', y: '#d8c060' }); man(44, 118, 9, 0, { cold: 1, snow: 1, arms: [[0, 12, -5, 13]] }); }
  // 更远处：不知道是箱子还是人
  P.disc(140, 102, 5, '#26306c'); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) P.px(140 + a, 102 + b, a || b ? '#ffd97a' : '#fffbe0'); P.text('？', 146, 86, '#ffe9a8', '#0a0e2c', { fat: 1 });
  // 两个一样高的抬一根大木头，抬得平
  { const y = 180, t = y - 34; man(118, y, 8, 1, { arms: [[0, 7, -2, 0], [11, 7, 13, 0]] }); man(150, y, 8, 2, { arms: [[0, 7, -2, 0], [11, 7, 13, 0]] }); P.rect(102, t, 62, 10, INK); P.rect(103, t + 1, 60, 8, '#a8623a'); P.rect(103, t + 1, 60, 2, '#e09a5e'); P.rect(103, t + 7, 60, 2, '#74402c'); for (let i = 0; i < 9; i++) P.rect(108 + i * 6, t + 4 + (i & 1), 3, 1, '#74402c'); P.disc(163, t + 4, 5, INK); P.disc(163, t + 4, 4, '#f0c48a'); P.disc(163, t + 4, 2, '#c8844e'); P.px(163, t + 4, '#74402c'); P.rect(107, t - 1, 13, 2, '#f4f8ff'); P.rect(136, t - 1, 16, 2, '#f4f8ff') }
  // 火：底下是柴，中间一张正烧着的牌
  P.disc(FX, FY + 4, 17, '#8a3a30', .4); P.disc(FX, FY + 4, 14, '#4a1a20', .4); for (const [a, b, c, d] of [[-14, 6, 10, -1], [14, 6, -10, -1], [-9, 8, 12, 5]]) { P.line(FX + a, FY + b, FX + c, FY + d, INK, 5); P.line(FX + a, FY + b, FX + c, FY + d, '#7a3c26', 3); P.line(FX + a, FY + b - 1, FX + c, FY + d - 1, '#d87a3c', 1) }
  const flame = (x, y, w, h, sw, ph) => { const LY = [[1, '#e83a1c'], [.78, '#ff7a1e'], [.54, '#ffb52e'], [.3, '#ffee9a']]; for (const [k, c] of LY) for (let j = 0; j < h * (.35 + .65 * k); j++) { const t = j / (h * (.35 + .65 * k)), ww = w * k * Math.pow(Math.sin(Math.PI * Math.min(1, .28 + t * .72)), .8), cx = x + Math.sin(t * 4.2 + ph) * sw * t; P.rect(cx - ww, y - j, ww * 2 + 1, 1, c) } };
  flame(FX - 9, FY + 5, 7, 26, 3, 1); flame(FX + 10, FY + 5, 7, 23, 3, 3); flame(FX, FY + 6, 10, 40, 4, 0);
  { const X = FX - 7, Y = FY - 24; P.rect(X + 1, Y, 12, 21, INK); P.rect(X, Y + 1, 14, 19, INK); P.rect(X + 1, Y + 1, 12, 19, '#fff0c4'); P.num(5, X + 5, Y + 3, CC[3]); P.suit(3, X + 3, Y + 11, CC[3]); for (const [a, b, w] of [[1, 1, 3], [1, 2, 2], [1, 3, 1], [10, 1, 3], [11, 2, 2], [12, 3, 1], [12, 4, 1], [1, 16, 2], [11, 15, 2]]) P.rect(X + a, Y + b, w, 1, '#2a1216'); for (const [a, b] of [[4, 1], [3, 2], [2, 3], [9, 1], [10, 2], [11, 3], [11, 4], [3, 16], [10, 15]]) P.px(X + a, Y + b, '#ff8a1e'); P.line(X, Y + 8, X - 4, Y + 2, INK); P.line(X + 13, Y + 8, X + 17, Y + 2, INK) }
  flame(FX - 8, FY + 7, 5, 16, 2, 2); flame(FX + 8, FY + 7, 5, 15, 2, 4); flame(FX, FY + 8, 7, 13, 2, 1); for (let i = 0; i < 22; i++) { const a = H(i + 700), y = FY - 28 - a * 62; P.px(FX + (H(i + 720) - .5) * (18 + a * 26), y, i % 3 ? '#ffb52e' : '#fff0a0') }
  // 围着火的人
  king(50, 214, '#c02c48', '#fffaf0'); king(126, 218, '#1f8a62', '#a8582e'); king(64, 246, '#6a44b0', '#3a2a34'); king(112, 248, '#e07820', '#ffd070');
  man(34, 232, 11, 1); man(142, 236, 3, 2, { arms: [[12, 8, 16, 1]] }); man(88, 258, 6, 3);
  // 还能烧几下
  for (let i = 0; i < 4; i++) { const x = 72 + i * 9; P.rect(x - 1, 270, 7, 9, '#170d1a'); P.art(['..r..', '..rr.', '.rro.', 'rroor', 'rooor', 'royor', '.ryr.'], x, 271, i < 2 ? { r: '#ff5a1f', o: '#ffa52e', y: '#fff0a0' } : { r: '#4a3a62', o: '#5e4a78', y: '#74609a' }) }
  // 雪
  for (let i = 0; i < 150; i++) { const x = H(i + 800) * 180, y = H(i + 960) * 290, d = dist(x, y); if (d < .45) continue; P.px(x, y, d < 1 ? '#fff4dc' : '#c4d2ff'); if (i % 4 === 0) { P.px(x + 1, y, d < 1 ? '#fff4dc' : '#c4d2ff'); P.px(x, y + 1, d < 1 ? '#fff4dc' : '#9fb2ee') } }
  P.tone(0, 286, 180, 34, '#060818', .75, (i, j) => (j - 284) / 16); P.text('火快灭了，烧谁？', 90, 299, '#ffe07a', '#0a0818', { al: .5, fat: 1 }); P.title('火别灭', 6, 4, '#ffb347', '#1a0c1c');
};
