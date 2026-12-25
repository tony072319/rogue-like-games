'use strict';
// 把动画用到的图、字、招名全烤进 ../js/art.js，网页就不用再装字体；顺手存一张题目 ../img/title.png
const fs = require('fs'), { lab } = require('./lab'), out = __dirname + '/../js/';
lab(async p => {
  const s = await p.evaluate(() => {
    const own = Object.keys(ART.M), ch = new Set(), ot = Draw.text, ow = Draw.tw; Draw.text = (...a) => { for (const c of String(a[0])) ch.add(c); return ot(...a) }; Draw.tw = (...a) => { for (const c of String(a[0])) ch.add(c); return ow(...a) };
    for (let i = 0; i < Clip.LEN * 60; i++) Clip.draw(i / 60);
    const rle = d => { let o = ''; for (let i = 0; i < d.length;) { let r = 1; while (r < 255 && i + r < d.length && d[i + r] === d[i]) r++; o += String.fromCharCode(d[i], r); i += r } return btoa(o) }, M = {}, G = {};
    for (const k in Draw.MAS) if (k.startsWith('wd_') || own.includes(k) && Draw.MAS[k].d) { const m = Draw.MAS[k]; M[k] = [m.w, m.h, rle(m.d), m.s] }
    for (const c of ch) if (ART.G[c]) G[c] = ART.G[c]; return JSON.stringify({ S: ART.S, K: ART.K, PAL: ART.PAL, M, G }) });
  fs.writeFileSync(out + 'art.js', "'use strict';\n// 小样用到的图和字：K＝颜色名（顺序就是编号），PAL＝每个颜色的暗、亮两样，M＝图（宽、高、压缩过的编号、放大倍数），G＝12 像素小字\nwindow.ART = " + s.replace(/"(M|G|PAL|K)":/g, '\n"$1":') + ';\n'); console.log('art.js', fs.statSync(out + 'art.js').size);
  // 题目：老K别死
  const t = await p.evaluate(() => { const c = document.getElementById('cv'), n = Word.img('老K别死', 72, 'gold', 'ma', { sp: -6 }), m = Draw.mas(n); Draw.palette(); const x = document.createElement('canvas'); x.width = m.w * 3; x.height = m.h * 3; const g = x.getContext('2d'); for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) { const e = m.d[j * m.w + i]; if (e) { g.fillStyle = ART.PAL[ART.K[e - 1]][1]; g.fillRect(i * 3, j * 3, 3, 3) } } return [m.w, m.h, x.toDataURL('image/png')] }); fs.writeFileSync(out + '../img/title.png', Buffer.from(t[2].split(',')[1], 'base64')); console.log('题目', t[0], t[1])
});
