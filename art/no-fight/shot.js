'use strict';
// 在 art/no-fight 里跑：node shot.js climb climb.png 4（画哪张、存成什么、放大几倍）
// 小图和字体借 art/oldk-interactive 和 art/oldk-newplay 的（字体没装过就照 art/oldk-newplay 的 README 装一次）
const fs = require('fs'), at = f => fs.readFileSync(__dirname + '/' + f, 'utf8'), { lab, save } = require('../oldk-interactive/tools/lab');
const [n, out, z] = [process.argv[2], process.argv[3], +(process.argv[4] || 4)], src = at(n + '.js');
lab(async p => {
  await p.addScriptTag({ content: at('pen.js') }); await p.evaluate(t => Pen.font(t), [...new Set(src.match(/[^\x00-\x7f]/g) || [])].join(''));
  await p.addScriptTag({ content: at('kit.js') }); await p.addScriptTag({ content: src });
  save(__dirname + '/' + out, await p.evaluate(z => { scene(); return Pen.out(z) }, z));
});
