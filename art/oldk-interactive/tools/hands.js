// 网页开头那张牌型表：八种牌型从小到大，五张牌只露牌角，点数花色都看得见。node hands.js 存到哪
process.env.WORDS = '一对两对三条顺子同花葫芦四条';
const { lab, save } = require('./lab');
lab(async p => { save(process.argv[2], await p.evaluate(() => {
  const D = Draw, C = D.C, CW = 15, CH = 24, ST = 11, FW = ST * 4 + CW, GAP = 13, W = FW * 4 + GAP * 3 + 1, RH = 46, H = RH * 2 - 2, cv = document.getElementById('cv'), INK = ['sp', 'he', 'cb', 'di'];
  // 花色：0 黑桃 1 红桃 2 梅花 3 方块。整张表里没有一张牌出现两回
  const L = [['一对', [[14, 0], [14, 1]]], ['两对', [[12, 1], [12, 3], [9, 2], [9, 3]]], ['三条', [[10, 1], [10, 2], [10, 3]]], ['顺子', [[3, 2], [4, 3], [5, 0], [6, 1], [7, 2]]], ['同花', [[2, 1], [5, 1], [7, 1], [9, 1], [11, 1]]], ['葫芦', [[3, 0], [3, 1], [3, 3], [13, 2], [13, 3]]], ['四条', [[8, 0], [8, 1], [8, 2], [8, 3]]], ['同花顺', [[9, 0], [10, 0], [11, 0], [12, 0], [13, 0]]]];
  const seen = new Set(); for (const [n, l] of L) for (const c of l) { if (seen.has(c + '')) throw Error('重了 ' + n + c); seen.add(c + '') }
  D.size(cv, W, H); D.palette({ set: {} }); D.begin(); D.lit(255);
  const card = (r, s, x, y, gold) => { D.rect(x + 1, y, CW - 2, CH, C.ink, 1); D.rect(x, y + 1, CW, CH - 2, C.ink, 1); D.rect(x + 1, y + 1, CW - 2, CH - 2, gold ? C.fa3 : C.p0, 1); D.rect(x + 1, y + 1, CW - 3, CH - 3, gold ? C.fa4 : C.wht, 1); D.rect(x + 2, y + 2, CW - 4, CH - 4, C.p2, 1); D.spr(r === 10 ? 'nT' : 'n' + Army.N(r), x + 2, y + 3, { ax: 0, ay: 0, mono: C[INK[s]], top: 1 }); D.spr('pip' + s, x + 2, y + 14, { ax: 0, ay: 0, top: 1 }) };
  L.forEach(([name, l], i) => { const X = i % 4 * (FW + GAP), Y = (i / 4 | 0) * RH, w = ST * (l.length - 1) + CW, x0 = X + ((FW - w) >> 1), top = i === 7; l.forEach(([r, s], k) => card(r, s, x0 + k * ST, Y + 1, top)); D.text(name, X + FW / 2, Y + CH + 4, C[top ? 'fa4' : 'wht'], 0, 1, .5); if (i % 4 < 3) for (let k = 0; k < 4; k++) D.rect(X + FW + (GAP >> 1) - 2 + k, Y + CH / 2 - 3 + k, 1, 8 - k * 2, C.fa3, 1) });
  D.end(); const z = 4, o = document.createElement('canvas'); o.width = W * z; o.height = H * z; const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(cv, 0, 0, o.width, o.height); { const m = g.getImageData(0, 0, o.width, o.height), d = m.data, [r, a, b] = d; for (let i = 0; i < d.length; i += 4) if (d[i] === r && d[i + 1] === a && d[i + 2] === b) d[i + 3] = 0; g.putImageData(m, 0, 0) } return o.toDataURL() })) });
