'use strict';
// 从动画里抽几帧拼成一张，挑毛病用。node strip.js 输出.png 几列 一格多宽 第几秒 第几秒 ……
const { lab, save } = require('./lab'), [out, cols, w, ...ts] = process.argv.slice(2);
lab(async p => save(out, await p.evaluate(({ ts, cols, w }) => { const h = Math.round(w * 588 / 272), o = document.createElement('canvas'); o.width = cols * (w + 6); o.height = Math.ceil(ts.length / cols) * (h + 6); const g = o.getContext('2d'); g.imageSmoothingEnabled = w % 272 !== 0; g.font = '14px sans-serif'; ts.forEach((t, i) => { Clip.draw(Clip.at(+t)); const x = (i % cols) * (w + 6), y = (i / cols | 0) * (h + 6); g.drawImage(document.getElementById('cv'), x, y, w, h); g.fillStyle = '#ff0'; g.fillText(t, x + 4, y + h - 6) }); return o.toDataURL() }, { ts, cols: +cols, w: +w })));
