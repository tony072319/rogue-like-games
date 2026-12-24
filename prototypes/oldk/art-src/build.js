// 把图和字变成游戏用的数据：node build.js <Fusion Pixel 12px 字体包目录>
// 图有两种画法：字符格（grids.js，一格一个像素）和矢量（props.js、big.js，自动变成像素）。产物是上一层的 art-data.js。
// 字体是 SIL OFL 1.1，游戏里只带用到的字的点阵。
const fs = require('fs'), path = require('path'), S = 4, FONT = process.argv[2], up = f => path.join(__dirname, '..', f);
// 场景和大个子自己加的颜色、图：放在各自的文件里，这里合起来
const own = f => fs.existsSync(path.join(__dirname, f)) ? require('./' + f) : null;
const PAL = { ...require('./pal.js'), ...own('pal-scene.js'), ...own('pal-big.js') }, K = Object.keys(PAL), IX = Object.fromEntries(K.map((k, i) => [k, i + 1]));
if (K.length > 250) throw new Error('颜色太多');
const { CH, G } = require('./grids.js');
for (const f of ['gprops.js', 'gbig.js']) { const q = own(f); if (q) { Object.assign(CH, q.CH); for (const n in q.G) { if (G[n]) throw new Error('重名 ' + n); G[n] = q.G[n] } } }
// 矢量图里每个颜色用一个独一无二的记号色，变成像素后再认回来
const mark = i => '#' + [(i % 8) * 32 + 8, ((i >> 3) % 8) * 32 + 8, (i >> 6) * 64 + 32].map(v => v.toString(16).padStart(2, '0')).join('');
const C = Object.fromEntries(K.map((k, i) => [k, mark(i)]));
const VEC = {}; for (const f of ['props.js', 'big.js']) { const q = own(f); if (q) Object.assign(VEC, q(C)) }
const rle = a => { const o = []; for (let i = 0; i < a.length;) { let n = 1; while (i + n < a.length && a[i + n] === a[i] && n < 255) n++; o.push(a[i], n); i += n } return Buffer.from(o).toString('base64') };
const M = {};
for (const n in G) { const { w, h, rows } = G[n], b = Buffer.alloc(w * h); rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === '.' || c === ' ') return; if (!CH[c] || !IX[CH[c]]) throw new Error(n + ' 里不认识的字符 ' + c); b[y * w + x] = IX[CH[c]] })); M[n] = [w, h, rle(b), 1] }
(async () => {
  const { chromium } = require('playwright'), b = await chromium.launch(), pg = await b.newPage(); await pg.setContent('<canvas></canvas>');
  const names = Object.keys(VEC);
  for (let i = 0; i < names.length; i += 16) {
    const part = names.slice(i, i + 16).map(n => ({ n, ...VEC[n] }));
    const r = await pg.evaluate(async ({ part, S, K, C }) => {
      const map = {}; K.forEach((k, i) => map[parseInt(C[k].slice(1), 16)] = i + 1); const pal = K.map(k => [1, 3, 5].map(i => parseInt(C[k].slice(i, i + 2), 16)));
      const load = s => new Promise((r, j) => { const i = new Image; i.onload = () => r(i); i.onerror = () => j(new Error('svg ' + s.slice(0, 300))); i.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(s) }); const res = [];
      for (const { n, w, h, svg, sw = 1.2 } of part) {
        const im = await load(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * S}" height="${h * S}" viewBox="0 0 ${w} ${h}" stroke="${C.ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" shape-rendering="crispEdges">${svg}</svg>`);
        const c = document.createElement('canvas'); c.width = w * S; c.height = h * S; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, w * S, h * S).data; let t = '', odd = 0;
        for (let i = 0; i < w * S * h * S; i++) { let v = 0; if (d[i * 4 + 3] >= 128) { v = map[d[i * 4] << 16 | d[i * 4 + 1] << 8 | d[i * 4 + 2]]; if (!v) { odd++; let bd = 1e9; pal.forEach((p, q) => { const e = (p[0] - d[i * 4]) ** 2 + (p[1] - d[i * 4 + 1]) ** 2 + (p[2] - d[i * 4 + 2]) ** 2; if (e < bd) { bd = e; v = q + 1 } }) } } t += String.fromCharCode(v) }
        res.push({ n, w, h, odd, t: btoa(t) });
      } return res;
    }, { part, S, K, C });
    for (const q of r) { if (q.odd > q.w * q.h * .2) console.log('颜色对不上', q.n, q.odd); if (M[q.n]) throw new Error('重名 ' + q.n); M[q.n] = [q.w, q.h, rle(Buffer.from(q.t, 'base64'))] }
  }
  // 字：扫一遍所有源文件里出现过的字
  const src = fs.readdirSync(up('.')).filter(f => /\.(js|html)$/.test(f) && f !== 'art-data.js').map(f => fs.readFileSync(up(f), 'utf8')).join('') + ' 0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-×＝=.,/%：，。！？、（）·…“”→';
  const chars = [...new Set(src.replace(/[\x00-\x1f]/g, ''))].filter(c => c.charCodeAt(0) >= 32);
  const css = fs.readFileSync(FONT + '/index.css', 'utf8').replace(/url\(\.\/files\/([^)]+\.woff2)\)[^;]*;/g, (m, f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(FONT, 'files', f)).toString('base64')}) format('woff2');`);
  await pg.setContent(`<style>${css}</style>`); const fam = /font-family:\s*'([^']+)'/.exec(css)[1];
  const GL = await pg.evaluate(async ({ chars, fam }) => {
    await document.fonts.load(`12px "${fam}"`, chars.join('')); await document.fonts.ready; const c = document.createElement('canvas'); c.width = 16; c.height = 14; const g = c.getContext('2d', { willReadFrequently: true }), o = {};
    for (const ch of chars) { g.clearRect(0, 0, 16, 14); g.font = `12px "${fam}"`; g.fillStyle = '#000'; g.textBaseline = 'alphabetic'; g.fillText(ch, 0, 11); const w = Math.round(g.measureText(ch).width), d = g.getImageData(0, 0, 16, 14).data, rows = []; for (let y = 0; y < 14; y++) { let v = 0; for (let x = 0; x < 16; x++) if (d[(y * 16 + x) * 4 + 3] > 110) v |= 1 << x; rows.push(v) } o[ch] = [w, ...rows] } return o;
  }, { chars, fam }); await b.close();
  const out = `// 由 art-src/build.js 生成，别手改。M＝图（宽、高、压缩过的颜色编号、放大倍数，没写就是 ${S} 倍），G＝12 像素小字\nwindow.ART={S:${S},K:${JSON.stringify(K)},PAL:${JSON.stringify(PAL)},\nM:{\n${Object.entries(M).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n},\nG:${JSON.stringify(GL)}};\n`;
  fs.writeFileSync(up('art-data.js'), out); console.log(Object.keys(G).length + ' 张格子图，' + names.length + ' 张矢量图，' + K.length + ' 个颜色，' + chars.length + ' 个字，' + (out.length / 1024).toFixed(0) + 'KB');
})();
