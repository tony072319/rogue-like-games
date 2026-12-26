// 在 art/oldk-why 里跑：node still.js 4 why.png rank，node still.js 4 steal.png steal（放大几倍、存成什么、画哪张）
// 画图的底子借 art/oldk-interactive，字体借 art/oldk-newplay/tools/font（没装过就照那边的 README 装一次）
const fs = require('fs'), src = ['rank', 'steal'].map(n => fs.readFileSync(__dirname + '/' + n + '.js', 'utf8')).join('').replace(/\/\/.*$/gm, '');
process.env.MODS = '../../oldk-why/rank,../../oldk-why/steal'; process.env.WORDS = [...new Set(src.match(/[^\x00-\x7f]/g) || [])].join('');
const { lab, save } = require('../oldk-interactive/tools/lab'), z = +(process.argv[2] || 4), f = __dirname + '/' + (process.argv[3] || 'why.png'), clip = process.argv[4] || 'rank';
lab(async p => save(f, await p.evaluate(([z, n]) => { const cl = Clips[n], cv = document.getElementById('cv'), h = cl.tall; Draw.size(cv, 240, h); cl.draw(0); const o = document.createElement('canvas'); o.width = 240 * z; o.height = h * z; const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(cv, 0, 0, o.width, o.height); return o.toDataURL() }, [z, clip]))).then(() => console.log(f));
