// The idea in one picture: five thieves, one alarm clock, and one eye that has just opened.
function scene() {
  const P = Pen, O = '#1a1026'; P.size(180, 320); P.bands(0, 0, 180, 320, ['#0d1036', '#151a50', '#1f2768', '#2c3580', '#3d4694', '#55569c'], 10);
  P.halo(90, 104, 92, '#ffe9a0', .3); P.disc(90, 104, 62, '#ffe9a0'); P.disc(90, 104, 60, '#fff4c8'); for (const [a, b, r] of [[-30, -20, 7], [24, -34, 5], [38, 2, 8], [-42, 12, 5], [-8, -46, 4]]) P.disc(90 + a, 104 + b, r, '#f4e0a4'); for (let k = 0; k < 60; k++) { const x = P.hs(k) * 180, y = P.hs(k + 60) * 190; if (Math.hypot(x - 90, y - 104) > 66) P.px(x, y, k % 5 ? '#8fa0e0' : '#ffffff') }
  P.blob(-14, 236, 208, 86, (i, j) => j > 14 - 14 * Math.sqrt(Math.max(0, 1 - ((i - 104) / 108) ** 2)), (i, j) => j < 7 ? '#c25c88' : (i + j) % 11 === 0 ? '#a04470' : '#8a3a64', O);
  P.bigcat(90, 236, { k: 1.62, bx: 22, eyes: [0, .95], ears: [0, 1], look: -3 });
  // the bat with the clock, right above her nose
  P.halo(90, 112, 30, '#fff0a0', .6); wings(P, 90, 92); P.pal('bat', 90, 106); P.loot('clock', 90, 134, { z: 2 }); for (const s of [-1, 1]) { P.text('!', 90 + s * 27, 108, '#ff5a6a', '#fff6e0', { al: .5, z: 2 }) }
  // the others stand still. Their dice lie on the blanket
  P.pal('mouse', 20, 268, {}); P.pal('hamster', 47, 270, {}); P.pal('frog', 134, 270, { flip: true }); P.pal('cricket', 162, 268, { flip: true });
  P.mini('mouse', ['teeth', 3], 66, 247); P.mini('bat', ['ring', 5], 91, 251);
  P.text('NOT A', 90, 1, '#fff6c0', '#8a1c3c', { al: .5, z: 2, fat: 1 }); P.text('SQUEAK', 90, 24, '#ffd23f', '#8a1c3c', { al: .5, z: 3, fat: 1 });
  P.rect(0, 275, 180, 45, '#140f2e'); P.rect(0, 274, 180, 1, O); P.text('Five tiny thieves. Five dice.', 90, 274, '#e8e0ff', null, { al: .5 }); P.text('One cat, asleep. Mostly.', 90, 287, '#e8e0ff', null, { al: .5 }); P.text('What you steal, you roll.', 90, 301, '#ffe066', null, { al: .5 });
}
function wings(P, x, y) { const O = '#1a1026'; for (const s of [-1, 1]) P.blob(s < 0 ? x - 32 : x + 6, y - 8, 27, 20, (i, j) => { const u = s < 0 ? 26 - i : i, top = 7 - Math.sin(u / 26 * 2.6) * 8 + u * .12, low = 13 + Math.abs(Math.sin(u * .36)) * -5 + (u < 4 ? 2 : 0) + u * .06; return j >= top && j <= low + 3 }, (i, j) => { const u = s < 0 ? 26 - i : i; return u % 9 === 0 ? '#43367a' : j < 5 ? '#7a68b8' : '#5a4a94' }, O) }
