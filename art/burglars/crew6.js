// The crew: every animal is one die, all six sides always in sight.
const O = '#1a1026';
function scene() {
  const P = Pen; P.size(180, 320); P.bands(0, 0, 180, 320, ['#17142e', '#1c1836', '#221d42', '#282250'], 8);
  P.text('YOUR CREW', 90, 1, '#ffe066', O, { al: .5 }); P.text('each animal is one die', 90, 14, '#a8a0dc', null, { al: .5 });
  const L = [
    ['raccoon', 'RACCOON', 'opens locks', [['pick', 3], ['pick', 2], ['pick', 2], ['pick', 1], ['hush', 1], ['blank']]],
    ['cat', 'CAT', 'keeps it quiet', [['hush', 3], ['hush', 2], ['hush', 2], ['jump'], ['pick', 1], ['blank']]],
    ['owl', 'OWL', 'sees in the dark', [['eye'], ['eye'], ['pick', 2], ['hush', 2], ['hush', 1], ['blank']]],
    ['kangaroo', 'KANGAROO', 'carries two', [['jump'], ['pick', 2], ['hush', 2], ['pick', 1], ['paw'], ['blank']]],
    ['skunk', 'SKUNK', 'clears a room', [['stink'], ['stink'], ['hush', 2], ['pick', 1], ['bone'], ['blank']]]];
  L.forEach(([w, n, t, f], k) => row(P, 4, 31 + k * 58, w, n, t, f));
}
function row(P, x, y, w, n, t, f) {
  const c = P.CREW[w]; P.rect(x, y, 172, 54, O); P.rect(x + 1, y + 1, 170, 52, '#2c2752'); P.rect(x + 1, y + 1, 170, 1, '#4a4478'); P.rect(x + 1, y + 1, 33, 52, P.mix(c.dk, '#17142e', .35)); P.halo(x + 17, y + 30, 17, c.die, .4); P.pal(w, x + 18, y + 48);
  P.text(n, x + 39, y, c.lt, O); P.text(t, x + 39, y + 11, '#d8d0ff', null);
  f.forEach(([i, v], j) => side(P, c, x + 38 + j * 22, y + 27, i, v));
}
function side(P, c, x, y, i, v) { const s = 20, off = i === 'blank', m = off ? P.mix(c.die, '#2c2752', .62) : c.die; P.rect(x + 1, y - 1, s - 2, s + 4, O); P.rect(x - 1, y + 1, s + 2, s, O); P.rect(x, y, s, s + 2, O); P.rect(x + 1, y + 1, s - 2, s, off ? P.mix(c.dk, '#2c2752', .5) : c.dk); P.rect(x + 1, y + 1, s - 2, s - 2, m); P.rect(x + 2, y + 1, s - 4, 1, off ? m : c.lt);
  if (off) return P.rect(x + 7, y + 9, 6, 2, P.mix(c.lt, '#2c2752', .5)); const dx = { pick: 3, hush: 3, stink: 3, jump: 4, eye: 3, bone: 4, paw: 4 }[i] || 3; P.icon(i, x + dx, y + (v ? 3 : 5), '#fffbe8'); if (v) for (let k = 0; k < v; k++) { const q = x + s / 2 - (v * 4 - 1) / 2 + k * 4; P.rect(Math.round(q), y + 15, 3, 3, '#ffe066') } }
