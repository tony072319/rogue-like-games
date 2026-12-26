// 在 art/oldk-why 里跑 node still.js → why.png。画图的底子借 art/oldk-interactive，字体借 art/oldk-newplay/tools/font（没装过就照那边的 README 装一次）
const fs = require('fs'), src = fs.readFileSync(__dirname + '/rank.js', 'utf8').replace(/\/\/.*$/gm, '');
process.env.MODS = '../../oldk-why/rank'; process.env.WORDS = [...new Set(src.match(/[^\x00-\x7f]/g) || [])].join('');
const { lab, save } = require('../oldk-interactive/tools/lab'), z = +(process.argv[2] || 4), f = __dirname + '/' + (process.argv[3] || 'why.png');
lab(async p => save(f, await p.evaluate(z => { const cl = Clips.rank, cv = document.getElementById('cv'), h = cl.tall; Draw.size(cv, 240, h); cl.draw(0); const o = document.createElement('canvas'); o.width = 240 * z; o.height = h * z; const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(cv, 0, 0, o.width, o.height); return o.toDataURL() }, z))).then(() => console.log(f));
