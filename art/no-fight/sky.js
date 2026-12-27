// 《天塌了》：十三层楼，几点住几楼；天往下压，顶楼的人举着手撑住，电梯一趟只装得下五个
window.scene = () => { const P = Pen, H = P.H; P.size(180, 320); const FH = 17, BASE = 276, L = 12, R = 168, SX = 65, SW = 50, fy = r => BASE - r * FH; // fy(r)：第 r 层的天花板
  P.bands(0, 0, 180, 290, ['#2a1840', '#4a2454', '#7a2f5c', '#b4485a', '#e07050', '#f4a060'], 8); for (let i = 0; i < 26; i++) { const x = H(i) * 180, y = H(i + 40) * 150; P.px(x, y, '#e8b8c8') }
  // 远处的楼
  for (let i = 0; i < 12; i++) { const x = i * 16 - 4, h = 60 + H(i + 5) * 70; P.rect(x, 284 - h, 14, h, '#5a2a4e'); for (let j = 0; j < h - 8; j += 7) for (let k = 0; k < 3; k++) if (H(i * 31 + j + k) > .62) P.rect(x + 2 + k * 4, 288 - h + j, 2, 3, '#f0a860') }
  // 楼
  P.rect(L - 3, fy(13), R - L + 6, 13 * FH + 6, '#1a1020'); P.rect(L - 2, fy(13), R - L + 4, 13 * FH + 6, '#3a2436');
  const WALL = [['#e8b48a', '#d89a70'], ['#9ac0b0', '#7aa494'], ['#e8d08a', '#d4b464'], ['#b0a4d0', '#9084b8'], ['#e89a94', '#d07c78'], ['#9cc4e0', '#7aa8cc']];
  for (let r = 1; r <= 13; r++) { const y = fy(r), w = WALL[r % 6]; for (const [a, b] of [[L, SX - 2], [SX + SW + 2, R]]) { P.rect(a, y + 1, b - a, FH - 3, w[0]); for (let x = a + 2; x < b; x += 6) P.rect(x, y + 1, 1, FH - 3, w[1]); P.tone(a, y + 1, b - a, 2, '#1a1020', .35); P.rect(a, y + FH - 4, b - a, 2, '#8a5a40'); P.rect(a, y + FH - 2, b - a, 2, '#3a2436') }
    // 家当：灯、窗、画、花
    const k = H(r * 7); P.rect(k < .5 ? L + 4 : R - 13, y + 3, 9, 7, '#2a1c38'); P.rect(k < .5 ? L + 5 : R - 12, y + 4, 7, 5, '#f4a868'); P.rect(k < .5 ? L + 8 : R - 9, y + 4, 1, 5, '#2a1c38');
    P.rect(SX - 11, y + 1, 1, 3, '#2a1c38'); P.rect(SX - 13, y + 4, 5, 2, '#ffe6a0'); P.tone(SX - 16, y + 6, 11, 6, '#fff2b0', .3, .7); }
  // 电梯井
  P.rect(SX - 1, fy(13), SW + 2, 13 * FH + 3, '#140c1c'); for (let y = fy(13); y < BASE; y += FH) P.rect(SX, y, SW, 1, '#2e2040'); P.rect(SX + 23, fy(13), 1, 6 * FH, '#8a8aa0'); P.rect(SX + 26, fy(13), 1, 6 * FH, '#8a8aa0');
  // 小牌人：手举着、站着、慌了
  const CC = ['#26234c', '#d83434', '#1f7a3a', '#d2661a'], one = (x, y, r, s, o = {}) => { const c = CC[s], n = P.NM(r), w = r === 10 ? 11 : 9; P.rect(x, y - 13, w, 11, '#1a0f1c'); P.rect(x + 1, y - 12, w - 2, 9, '#fff8e4'); P.num(n, x + (w - P.numw(n)) / 2 + .4, y - 11, c); P.px(x + 2, y - 2, '#1a0f1c'); P.px(x + 2, y - 1, '#1a0f1c'); P.px(x + w - 3, y - 2, '#1a0f1c'); P.px(x + w - 3, y - 1, '#1a0f1c'); if (o.up) { P.rect(x - 2, y - 15, 1, 6, '#1a0f1c'); P.rect(x + w + 1, y - 15, 1, 6, '#1a0f1c'); P.px(x - 1, y - 10, '#1a0f1c'); P.px(x + w, y - 10, '#1a0f1c') } if (o.sweat) { P.px(x + w + 1, y - 13, '#bfe8ff'); P.px(x + w + 2, y - 12, '#7ac8f0') } if (o.wave) { P.px(x - 1, y - 9, '#1a0f1c'); P.px(x - 2, y - 11, '#1a0f1c'); P.px(x - 2, y - 10, '#1a0f1c') } };
  const KG = ['..y..yy..y..', '..yy.yy.yy..', '..yYyyyyYy..', '..yyyyyyyy..', '.osssssssso.', '.oseesseeso.', '.osssnnssso.', '.obbbbbbbbo.', '.oobbbbbboo.', 'orrrbbbbrrro', 'orrrrbbrrrro', '.oorrrrrroo.', '..oo....oo..'], king = (x, y, r, b) => { P.art(KG, x, y - 13, { o: '#1a0f1c', y: '#f4b430', Y: '#fff0a0', s: '#ffd3a4', e: '#1a0f12', n: '#e8906a', r, b }) };
  // 谁住几楼（每层站在地板上）
  const at = r => fy(r) + FH - 3;
  const arms = (x, y) => { P.rect(x - 1, y - 16, 2, 9, '#1a0f1c'); P.rect(x + 11, y - 16, 2, 9, '#1a0f1c'); P.rect(x - 1, y - 17, 2, 2, '#ffd3a4'); P.rect(x + 11, y - 17, 2, 2, '#ffd3a4'); for (const [i, j] of [[-4, -12], [15, -13], [-5, -9], [16, -9]]) { P.px(x + i, y + j, '#bfe8ff'); P.px(x + i, y + j + 1, '#5ab0f0') } };
  const top = () => { for (const [x, r, b] of [[30, '#a5243f', '#f6efe0'], [134, '#1f7a5a', '#8a4a2a']]) { arms(x, at(13)); king(x, at(13) + 1, r, b) } };
  one(20, at(12), 12, 1, { wave: 1 }); one(40, at(12), 12, 2); one(122, at(12), 12, 0); one(142, at(12), 12, 3, { wave: 1 });
  one(26, at(11), 11, 0); one(128, at(11), 11, 3, { wave: 1 }); one(122, at(10), 10, 1); one(144, at(10), 10, 0);
  one(24, at(9), 9, 3, { wave: 1 }); one(40, at(9), 9, 2); one(132, at(8), 8, 2); one(22, at(8), 8, 0); one(20, at(6), 6, 0); one(120, at(6), 6, 3); one(150, at(6), 6, 1, { wave: 1 });
  one(36, at(5), 5, 2); one(124, at(4), 4, 1); one(140, at(4), 4, 0); one(22, at(3), 3, 0); one(40, at(3), 3, 1); one(148, at(3), 3, 3); one(128, at(2), 2, 2); one(30, at(1), 1, 0);
  // 电梯：正好五个人，一手牌
  { const y = fy(7); P.rect(SX - 1, y - 3, SW + 2, FH + 4, '#1a0f1c'); P.rect(SX, y - 2, SW, FH + 2, '#ffd75a'); P.rect(SX + 1, y - 1, SW - 2, FH, '#5a4a7a'); P.tone(SX + 1, y - 1, SW - 2, 4, '#fff2b0', .5, .7); const f = y + FH - 1; [[8, 1], [7, 3], [7, 2], [7, 0], [7, 1]].forEach(([r, s], i) => one(SX + 1 + i * 10, f, r, s)); }
  // 塌下来的天：一大块蓝天，底下全是裂口
  const RK = 45, tooth = x => { const k = x / 11.3 | 0, u = (x / 11.3) % 1, d = 4 + H(k + 3) * 9; return RK + 5 + Math.round(d * (1 - Math.abs(u - .35 - H(k + 9) * .3) * 1.7) + H(x) * 1.2) }; for (let x = 0; x < 180; x++) { const e = Math.max(RK + 5, tooth(x)); for (let y = 0; y < e; y++) { const u = y / RK; P.px(x, y, y >= RK ? (y === RK ? '#e8f6ff' : e - y < 2 ? '#1a1020' : ((x * 3 + y * 5) % 11) < 3 ? '#4a3c62' : y < RK + 4 ? '#8a7aa2' : '#64547e') : u < .3 ? '#3f8ee0' : u < .64 ? '#5caaf0' : '#86c8fa') } }
  P.dith(0, 13, 180, 3, '#3f8ee0', .5); P.dith(0, 29, 180, 3, '#5caaf0', .5); const cloud = (x, y, s) => { for (const [a, b, r] of [[0, 0, 7], [9, -4, 9], [20, -1, 8], [29, 2, 5], [-7, 3, 5]]) P.disc(x + a * s, y + b * s, r * s, '#ffffff'); P.rect(x - 11 * s, y + 4 * s, 44 * s, 4 * s, '#ffffff'); P.rect(x - 9 * s, y + 7 * s, 40 * s, 2, '#cfe6fa') }; cloud(112, 31, .75); cloud(84, 14, .4);
  P.disc(158, 16, 8, '#fff3b0'); P.disc(158, 16, 6, '#fffde8'); // 裂缝
  for (const [x0, y0, d] of [[74, 44, -1], [104, 44, 1], [160, 44, -1]]) { let x = x0, y = y0; for (let i = 0; i < 20 && y > 6; i++) { P.px(x, y, '#1a2c5c'); P.px(x + 1, y, '#2a4c8c'); y -= 1; x += H(i + x0) > .5 ? d : H(i * 3 + x0) > .6 ? -d : 0 } }
  for (let i = 0; i < 26; i++) { const x = H(i + 200) * 176, y = 62 + H(i + 230) * 30; P.rect(x, y, 1 + (H(i) * 3 | 0), 1 + (H(i + 9) * 3 | 0), H(i + 3) > .5 ? '#cfe8f8' : '#7a6a8a') } top(); for (const [x, y, r] of [[3, 60, 6], [12, 64, 4], [177, 60, 7], [168, 65, 4], [61, 61, 3], [118, 62, 3]]) { P.disc(x, y, r, '#8a7a9e'); P.disc(x - 1, y - 1, r - 2, '#b4a6c4') }
  // 两个老K 刚跑出来
  P.rect(0, BASE + 3, 180, 50, '#3a2a48'); P.rect(0, BASE + 3, 180, 2, '#6a5278'); P.rect(0, BASE + 24, 180, 30, '#2a1e38'); P.rect(SX - 1, BASE - 14, SW + 2, 17, '#1a1020'); P.rect(SX + 1, BASE - 12, SW - 2, 15, '#ffd98a'); P.rect(SX + 20, BASE - 12, 2, 15, '#c88a4a');
  king(134, BASE + 22, '#5a3a9c', '#3a2a30'); king(150, BASE + 20, '#d2661a', '#f0c060'); one(18, BASE + 21, 11, 1, { wave: 1 }); one(32, BASE + 22, 10, 2); one(47, BASE + 21, 9, 0, { wave: 1 }); 
  P.text('老K，再撑一会儿！', 90, 303, '#ffe07a', '#1a1020', { al: .5, fat: 1 }); P.title('天塌了', 6, 2, '#ffffff', '#1a2c5c');
};
