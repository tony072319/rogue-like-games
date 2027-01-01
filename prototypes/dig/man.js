'use strict';
// 小矿工：大头盔、头灯、红围巾、背后一个喷气包。身子是几张小图，围巾是一串会甩的点，喷气、钻头现画。
(function (root) {
const PX = root.PX || require('./px.js'), { C, cl, sprite } = PX;
const CH = { a: 'ma', b: 'mb', c: 'mc', f: 'fa', s: 'fb', k: 'ink', d: 'ca', e: 'cb', g: 'cc', r: 'ra', t: 'rb', u: 'rc', o: 'ba', n: 'bb', x: 'ga', y: 'gb', z: 'gc', l: 'od' };
const sp = s => sprite(s.trim().split('\n').map(r => r.trim()), CH, { ax: 7, ay: 9 });
// 朝右。头盔 7 行、脸 3 行、身子 5 行、脚 2 行
const HEAD = `
....kkkkkk....
..kkbbcccbkk..
.kabbccccbbkk.
.kabbbccbbbyzk
kaabbbbbbbbxyk
kaaaabbbbbbbkk
kkaaaaaaaaaaak
.kkffssssssk..
..kffsskssk...
..kkfsssssk...`;
const BODY = {
  // 悬着：两条腿垂着，微微屈
  fly: `
.xxkrttttuk...
xyxkddeeegk...
xyxkddeeesk...
xxxkkddeekk...
.xx.knkknk....
....kok.kok...`,
  // 往前飞：腿甩在后面
  go: `
.xxkrttttuk...
xyxkddeeegsk..
xyxkddeeekk...
xxkkdddekk....
.kknnkkk......
.kokk.........`,
  // 踩着地
  stand: `
.xxkrttttuk...
xyxkddeeegk...
xyxkddeeesk...
xxxkkddeekk...
.xx.knkknk....
....kookook...`,
  // 两手往前顶着钻头
  drill: `
.xxkrttttuk...
xyxkddeeeggsk.
xyxkdddeeesk..
xxxkkddeekk...
.xx.knkknk....
....kok.kok...`,
};
const S = {}; for (const k in BODY) S[k] = sp(HEAD + BODY[k]);
// 眨眼：把眼珠盖掉
const blink = {}; for (const k in S) { const s = S[k], d = s.d.slice(); for (let i = 0; i < d.length; i++) if (((i / s.w) | 0) === 8 && i % s.w === 7) d[i] = C.fa; blink[k] = { ...s, d } }

// 围巾：六节，头一节拴在脖子后面，后面的跟着甩
const scarf = () => ({ p: Array.from({ length: 7 }, () => ({ x: 0, y: 0, vx: 0, vy: 0 })), on: false });
function scarfStep(s, x, y, dt, wind = 0, t = 0) {
  const p = s.p; if (!s.on || Math.hypot(p[0].x - x, p[0].y - y) > 60) { p.forEach((q, i) => { q.x = x - i * 2; q.y = y + i; q.vx = q.vy = 0 }); s.on = true }
  p[0].x = x; p[0].y = y;
  for (let i = 1; i < p.length; i++) { const q = p[i], a = p[i - 1]; q.vx += (wind + Math.sin(t * 5 + i * 1.1) * 18) * dt; q.vy += (70 + Math.cos(t * 6.3 + i * 1.3) * 26) * dt; const f = Math.exp(-5.5 * dt); q.vx *= f; q.vy *= f; const ox = q.x, oy = q.y; q.x += q.vx * dt; q.y += q.vy * dt; const dx = q.x - a.x, dy = q.y - a.y, d = Math.hypot(dx, dy) || 1, L = 2.5; if (d > L) { q.x = a.x + dx / d * L; q.y = a.y + dy / d * L; if (dt > 0) { q.vx += ((q.x - ox) / dt - q.vx) * .55; q.vy += ((q.y - oy) / dt - q.vy) * .55 } } }
}
function drawScarf(B, s, ox, oy) { const p = s.p; for (let i = p.length - 1; i > 0; i--) { const a = p[i - 1], b = p[i], w = i > 4 ? 1 : 2; B.line(a.x - ox, a.y - oy, b.x - ox, b.y - oy, i === p.length - 1 ? C.ra : i % 2 ? C.rb : C.ra, 0, w) } }

// 钻头：朝 (dx,dy) 伸出去，转着花纹。k 是这会儿往回弹了多少
function drill(B, x, y, dx, dy, t, k, lv = 0) {
  const px = -dy, py = dx, L = 9 + lv, b = 4.5 - k; for (let i = 0; i < L; i++) { const w = Math.max(.5, (1 - i / L) * (3.1 + lv * .25)), X = x + dx * (b + i), Y = y + dy * (b + i), st = (i + t * 30) % 3 < 1; for (let j = -Math.floor(w); j <= Math.floor(w); j++) B.px(X + px * j, Y + py * j, st ? C.ga : j * (px + py) < 0 ? C.gc : C.gb) }
  B.rect(x + dx * (b - 1) - (dx ? 1 : 3.5), y + dy * (b - 1) - (dy ? 1 : 3.5), dx ? 2 : 7, dy ? 2 : 7, lv ? C.oc : C.ob);
}
// 画人。m＝{x,y,vx,vy,face 1/-1, dig:{dx,dy,k,lv}|null, ground, t, boost}
function draw(B, m, ox, oy) {
  const x = m.x - ox, y = m.y - oy, sp = Math.hypot(m.vx, m.vy), t = m.t, fl = m.face < 0, D = m.dig, bob = D || m.ground || m.still ? 0 : Math.sin(t * 3.2) * .9;
  const k = D ? (D.dy === 0 ? 'drill' : 'fly') : m.ground ? 'stand' : Math.abs(m.vx) > 38 ? 'go' : 'fly', im = (t % 3.7 < .12 ? blink : S)[k], tilt = D ? 0 : cl(m.vx / 190, -.26, .26);
  const kx = D ? -D.dx * D.k : 0, ky = D ? -D.dy * D.k : 0, X = x + kx, Y = y + ky + bob;
  // 喷气：往上飞喷得长，往下几乎不喷
  if (!m.ground) { const p = cl(.35 - m.vy / 90 + (m.boost || 0), .12, 1.4), bx = X - m.face * 5.5, n = 2 + p * 6; for (let i = 0; i < n; i++) { const w = 1.6 * (1 - i / n), j = Math.sin(t * 50 + i * 2) * .6; B.rect(bx - w + j - m.vx * .012 * i, Y + 6 + i, Math.max(1, w * 2), 1, i < n * .3 ? C.fa4 : i < n * .65 ? C.fa3 : C.fa2, 1) } B.glow(bx, Y + 8, 11, [150, 70, 20], .5 + p * .4) }
  if (D && D.dy < 0) drill(B, X, Y - 3, D.dx, D.dy, t, 0, D.lv);
  B.spr(im, X, Y, { flip: fl, a: tilt, n: 72 });
  if (D && D.dy >= 0) drill(B, X + D.dx * 2, Y + 3 + D.dy * 1, D.dx, D.dy, t, 0, D.lv);
  const lx = X + m.face * 6.5, ly = Y - 5; B.px(lx, ly, C.fa4, 1); B.px(lx, ly + 1, C.t9, 1); B.glow(lx, ly, 9, [120, 100, 60], .9);
}
// 围巾拴在哪儿
const neck = m => [m.x - m.face * 2.5, m.y + 1.6];
const API = { S, draw, drill, scarf, scarfStep, drawScarf, neck };
if (typeof module !== 'undefined') module.exports = API; root.MAN = API;
})(typeof window !== 'undefined' ? window : globalThis);
