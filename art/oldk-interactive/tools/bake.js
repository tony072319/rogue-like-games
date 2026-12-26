'use strict';
// 把每段动画用到的图、小字、毛笔大字全烤进 <网页>/js/art.js，网页就不用再装字体；顺手存六个动词的大字图。node bake.js 网页文件夹
const fs = require('fs'), path = require('path'), P = path, OUT = path.resolve(process.argv[2] || __dirname + '/..') + '/', KEYS = ['loop', 'stack', 'push', 'snap', 'spin', 'slam', 'foes'].filter(k => fs.existsSync(__dirname + '/../js/c_' + k + '.js'));
process.env.MODS = KEYS.map(k => 'c_' + k).join(','); process.env.WORDS = [...new Set(KEYS.map(k => fs.readFileSync(__dirname + '/../js/c_' + k + '.js', 'utf8').replace(/\/\/.*$/gm, '')).join('').match(/[^\x00-\x7f]/g)), ...'绕叠推夹转砸'].join('');
const { lab, save } = require('./lab');
const CLIPS = KEYS.flatMap(k => k === 'foes' ? ['foes', 'more'] : [k]); // 六种怪和六样料写在同一个文件里
lab(async p => {
  const s = await p.evaluate(KEYS => {
    const own = Object.keys(ART.M), ch = new Set(), ot = Draw.text, ow = Draw.tw, use = new Set(), om = Draw.mas; Draw.text = (...a) => { for (const c of String(a[0])) ch.add(c); return ot(...a) }; Draw.tw = (...a) => { for (const c of String(a[0])) ch.add(c); return ow(...a) };
    const cv = document.getElementById('cv'); Draw.size(cv, 240, 424); for (const k of KEYS) for (let t = 0; t < Clips[k].len; t += 1 / 30) Clips[k].draw(t);
    const rle = d => { let o = ''; for (let i = 0; i < d.length;) { let r = 1; while (r < 255 && i + r < d.length && d[i + r] === d[i]) r++; o += String.fromCharCode(d[i], r); i += r } return btoa(o) }, M = {}, G = {}, bad = [];
    for (const k in Draw.MAS) if (k.startsWith('wd_') || own.includes(k) && Draw.MAS[k].d) { const m = Draw.MAS[k]; M[k] = [m.w, m.h, rle(m.d), m.s] }
    for (const c of ch) if (ART.G[c]) G[c] = ART.G[c]; else if (c.charCodeAt(0) > 32) bad.push(c); return [JSON.stringify({ S: ART.S, K: ART.K, PAL: ART.PAL, M, G }), bad.join(''), Object.keys(M).filter(k => k.startsWith('wd_')), [...ch].join('')] }, CLIPS);
  fs.writeFileSync(OUT + 'js/art.js', "'use strict';\n// 动画用到的图和字：K＝颜色名（顺序就是编号），PAL＝每个颜色的暗、亮两样，M＝图（宽、高、压缩过的编号、放大倍数），G＝12 像素小字\nwindow.ART = " + s[0].replace(/"(M|G|PAL|K)":/g, '\n"$1":') + ';\n'); console.log('art.js', fs.statSync(OUT + 'js/art.js').size, '缺的字', s[1] || '没有', '大字', s[2].join(' ')); console.log('小字', s[3]);
  for (const [n, c] of [['rao', '绕'], ['die', '叠'], ['tui', '推'], ['jia', '夹'], ['zhuan', '转'], ['za', '砸']]) save(OUT + 'img/v-' + n + '.png', await p.evaluate(c => { const m = Draw.mas(Word.img(c, 64, 'gold', 'ma')), x = document.createElement('canvas'), Z = 3; x.width = m.w * Z; x.height = m.h * Z; const g = x.getContext('2d'); for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) { const e = m.d[j * m.w + i]; if (e) { g.fillStyle = ART.PAL[ART.K[e - 1]][1]; g.fillRect(i * Z, j * Z, Z, Z) } } return x.toDataURL('image/png') }, c));
  for (const f of ['draw', 'soldier', 'tiles', 'army', 'bigcard', 'word', 'foe', 'kit', ...KEYS.map(k => 'c_' + k)]) if (P.resolve(__dirname + '/../js') !== P.resolve(OUT + 'js')) fs.copyFileSync(__dirname + '/../js/' + f + '.js', OUT + 'js/' + f + '.js');
});
