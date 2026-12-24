// 战场上的矢量图：黑屋子里的剪影。光从左边来，右边的翻过来用。
module.exports = C => {
  const N = 'stroke="none"', S = {}, add = (n, w, h, svg, sw = 1) => { S['p_' + n] = { w, h, svg, sw } };
  const p = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`, r = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`, e = (x, y, a, b, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`, l = (d, c, w = 1, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${o}/>`;
  const k = `stroke="${C.wl0}"`;
  // 暖水瓶
  add('thermos', 20, 38, l('M13 9q6 1 6 8t-5 8', C.wl2, 2) + p('M4 12q0 -4 4 -5h4q4 1 4 5v23q0 2 -2 2h-8q-2 0 -2 -2Z', C.wl1, k) + r(7, 1, 6, 6, C.wl2, k) + r(4, 13, 12, 2, C.wl2, N) + r(4, 31, 12, 2, C.wl2, N) + r(5, 15, 2, 16, C.wl3, N) + r(8, 2, 1, 4, C.wl4, N) + r(5, 9, 2, 3, C.wl3, N));
  // 茶壶
  add('teapot', 32, 22, l('M24 8q6 -1 6 4t-7 6', C.wl2, 2) + p('M7 13q-4 -1 -6 -8h3q1 3 4 4Z', C.wl2, k) + p('M6 13q0 -7 10 -7t10 7q0 5 -4 8h-12q-4 -3 -4 -8Z', C.wl1, k) + p('M10 6q0 -3 6 -3t6 3Z', C.wl2, k) + e(16, 2.500, 1.5, 1.5, C.wl3, N) + l('M8.500 12q0 -3.500 4 -4.500', C.wl4, 1.2) + l('M2 6l2 0', C.wl4, 1));
  // 酒瓶
  add('bottle', 13, 34, p('M4 10q0 -2 1 -3v-6h3v6q1 1 1 3q3 2 3 5v16q0 2 -2 2h-7q-2 0 -2 -2v-16q0 -3 3 -5Z', C.wl1, k) + r(4.500, 1, 4, 2.500, C.wl3, N) + r(2, 18, 9, 9, C.wl2, N) + r(4, 20, 5, 5, C.wl1, N) + l('M3 16v16', C.wl3, 1));
  // 双铃闹钟
  add('clock', 22, 26, l('M6 22l-2 3M16 22l2 3', C.wl2, 2) + p('M2 6q1 -5 7 -4l-5 6Z', C.wl2, k) + p('M20 6q-1 -5 -7 -4l5 6Z', C.wl2, k) + e(11, 14, 8.5, 8.5, C.wl1, k) + e(11, 14, 6, 6, C.wl2, N) + l('M11 14v-4M11 14l3 2', C.wl4, 1) + l('M3.500 12q1 -4 4.500 -5.500', C.wl4, 1) + r(10, 1, 2, 3, C.wl2, N));
  // 老收音机
  add('radio', 40, 24, l('M33 3l5 -3', C.wl2, 1) + r(1, 3, 38, 20, C.wl1, `rx="2" ${k}`) + r(3, 5, 20, 16, C.wl0, N) + [6, 8, 10, 12, 14, 16, 18].map(y => r(4, y, 18, 1, C.wl2, N)).join('') + e(31, 15, 4.5, 4.5, C.wl2, k) + r(25, 6, 12, 3, C.wl2, N) + r(28, 6, 1, 3, C.wl4, N) + l('M2.500 5v16', C.wl3, 1) + l('M31 15l-2 -3', C.wl4, 1));
  // 罐子
  add('jar', 18, 24, p('M3 8q-2 2 -2 6v7q0 2 2 2h12q2 0 2 -2v-7q0 -4 -2 -6Z', C.wl1, k) + r(3, 3, 12, 5, C.wl2, k) + r(7, 1, 4, 2, C.wl2, k) + l('M2.500 13v8', C.wl3, 1) + l('M4 5h4', C.wl4, 1) + p('M9 12l4 4 -4 4 -4 -4Z', C.wl2, N));
  return S;
};
