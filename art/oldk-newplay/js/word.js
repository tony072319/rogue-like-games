'use strict';
// 招式名的大字：把毛笔字体描成像素，再上金、上红、上描边。先 await Word.load([...])，再 Word.img(字, 高, 样子)
(function (root) {
const D = root.Draw, C = D.C, BASE = 'font/node_modules/@fontsource/';
const FONTS = { ma: ['ma-shan-zheng', 'Ma Shan Zheng'], kl: ['zcool-kuaile', 'ZCOOL KuaiLe'], hy: ['zcool-qingke-huangyou', 'ZCOOL QingKe HuangYou'], zm: ['zhi-mang-xing', 'Zhi Mang Xing'] };
const STY = { gold: ['fa4', 'fa3', 'fa2', 'fa1', 'xr0'], red: ['xr5', 'fa2', 'fa1', 'tr0', 'ink'], ice: ['cy3', 'cy2', 'cy1', 'cy0', 'nv0'], jade: ['jd3', 'gn2', 'gn1', 'gn0', 'ink'], white: ['wht', 'wht', 'p1', 'p0', 'ink'], dim: ['p0', 'gry', 'dgry', 'nv2', 'ink'], vio: ['vi3', 'vi2', 'vi1', 'vi0', 'nv0'] };
async function load(text) { for (const k in FONTS) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + FONTS[k][0] + '/400.css'; await new Promise(r => { l.onload = r; l.onerror = r; document.head.appendChild(l) }); await document.fonts.load('48px "' + FONTS[k][1] + '"', text) } }
function img(s, px, sty = 'gold', f = 'ma', o = {}) {
  const n = ['wd', s, px, sty, f, o.fat || 0, o.clean || 0].join('_'); if (D.has(n)) return n; const cv = document.createElement('canvas'), W0 = Math.ceil(px * 1.3 * [...s].length) + 30, H0 = Math.ceil(px * 1.7); cv.width = W0; cv.height = H0; const g = cv.getContext('2d', { willReadFrequently: true });
  g.font = px + 'px "' + FONTS[f][1] + '"'; g.textBaseline = 'middle'; g.fillStyle = '#000'; let X = 12; for (const ch of s) { g.fillText(ch, X, H0 / 2); if (o.fat) g.fillText(ch, X + o.fat, H0 / 2); X += g.measureText(ch).width + (o.sp || 0) } const d = g.getImageData(0, 0, W0, H0).data, m = new Uint8Array(W0 * H0); let l = W0, r = 0, t = H0, b = 0; for (let i = 0; i < m.length; i++) if (d[i * 4 + 3] > 118) { m[i] = 1; const x = i % W0, y = i / W0 | 0; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y) }
  const P = 4, w = r - l + 1 + P * 2, h = b - t + 1 + P * 2 + 3, on = (x, y) => { x += l - P; y += t - P; return x >= 0 && y >= 0 && x < W0 && y < H0 && m[y * W0 + x] }, c = STY[sty].map(k => C[k]);
  // clean：小字用的，两个颜色加一圈黑边，不拖红影子，缩小了也认得清
  if (o.clean) return D.make(n, w, h - 2, p => { for (let y = 0; y < h - 2; y++) for (let x = 0; x < w; x++) { let v = 0; if (on(x, y)) { const u = (y - P) / (h - P * 2 - 3); v = u < .52 ? c[0] : c[1] } else if (on(x, y - 1)) v = c[4] === C.ink ? C.ink : c[3]; else { let e = 0; for (let j = -2; j <= 3 && !e; j++) for (let i = -2; i <= 2 && !e; i++) if (Math.abs(i) + Math.abs(j < 0 ? j : Math.max(0, j - 1)) < 3 && on(x - i, y - j)) e = 1; if (e) v = C.ink } if (v) p(x, y, v) } });
  return D.make(n, w, h, p => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0;
    if (on(x, y)) { const u = (y - P) / (h - P * 2 - 3); v = !on(x, y - 1) && !on(x - 1, y - 1) ? c[0] : u + ((x * 5 + y * 3) % 8) / 40 < .42 ? c[0] : u + ((x * 5 + y * 3) % 8) / 40 < .72 ? c[1] : c[2]; if (!on(x, y + 1)) v = c[2] }
    else if (on(x, y - 1) || on(x, y - 2) || on(x, y - 3)) v = c[3];
    else { let e = 0; for (let j = -2; j <= 5 && !e; j++) for (let i = -2; i <= 2 && !e; i++) if (Math.abs(i) + Math.abs(j < 0 ? j : Math.max(0, j - 3)) < 3 && on(x - i, y - j)) e = 1; if (e) v = c[4] }
    if (v) p(x, y, v) } });
}
// 小字：Fusion Pixel 里缺的字现取
async function glyphs(text) { const G = root.ART.G, miss = [...new Set(text)].filter(c => !G[c] && c.charCodeAt(0) >= 32); if (!miss.length) return; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + 'fusion-pixel-12px-proportional-sc/index.css'; await new Promise(r => { l.onload = r; l.onerror = r; document.head.appendChild(l) }); let fam = 'Fusion Pixel 12px Proportional SC Variable'; for (const sh of document.styleSheets) if (sh.href === l.href) try { for (const r of sh.cssRules) if (r.style && r.style.fontFamily) { fam = r.style.fontFamily.replace(/["']/g, ''); break } } catch (e) { }
  await document.fonts.load('12px "' + fam + '"', miss.join('')); const c = document.createElement('canvas'); c.width = 16; c.height = 14; const g = c.getContext('2d', { willReadFrequently: true }); for (const ch of miss) { g.clearRect(0, 0, 16, 14); g.font = '12px "' + fam + '"'; g.fillStyle = '#000'; g.textBaseline = 'alphabetic'; g.fillText(ch, 0, 11); const w = Math.round(g.measureText(ch).width), d = g.getImageData(0, 0, 16, 14).data, rows = []; for (let y = 0; y < 14; y++) { let v = 0; for (let x = 0; x < 16; x++) if (d[(y * 16 + x) * 4 + 3] > 110) v |= 1 << x; rows.push(v) } G[ch] = [w, ...rows] } return fam + ' ' + miss.length }
root.Word = { load, img, glyphs };
})(window);
