'use strict';
// 怪：四种，全是黑影子，只有眼睛亮。没有贴图，每一帧拿骨头现搭：先在一小块草稿上拼出身子、腿、毛、翅膀，
// 再翻面、描边、盖到画布上。草稿上记的不是颜色，是“这一点属于身上哪一块”，前后两块挨着的地方自动留一道缝，才不会糊成一坨。
(function (root) {
const PX = root.PX || require('./px.js'), { C, cl, BAY, FULL, LUT, LV, Board } = PX, TAU = Math.PI * 2, { sin, cos, max, min, abs, exp, round, hypot, atan2 } = Math;
const sm = u => u * u * (3 - 2 * u), mix = (a, b, u) => a + (b - a) * u, fr = x => x - Math.floor(x);
// 每只怪自己的骰子：id 一样，长得就一样
const dice = (i, k) => { let h = Math.imul(i | 0, 374761393) + Math.imul(k, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296 };

// ---- 正在画的这一只 ----
// W 蓄了几成力，H 撞出去几成，I 撞上那一下压扁几成，G 走着没有，D 死到几成；lim 瘸几成，ec 眼睛颜色（0＝闭着），mood 神情；(wx,wy) 毛尖这会儿甩到哪；fx 脚要补的零头
let id = 0, d = 1, t = 0, W = 0, H = 0, I = 0, G = 0, D = 0, lim = 0, ec = 0, mood = 0, wx = 0, wy = 0, fx = 0, dt = 0, M = null;
const r = (k, a, b) => a + (b - a) * dice(id, k);

// ---- 草稿 ----
const S = new Board(144, 128), BOX = { walker: [64, 46, 30, 38], flyer: [76, 80, 38, 34], tick: [36, 30, 16, 24], brute: [124, 108, 54, 98] }; // 宽、高、原点
let K = 1, ma = 1, mb = 0, mc = 0, md = 1, me = 0, mf = 0, ax = 0, ay = 0;
// 换一副坐标：绕 (px,py) 转 a、拉 (sx,sy) 倍，再挪 (dx,dy)
const at = (px, py, a = 0, sx = 1, sy = 1, dx = 0, dy = 0) => { const c = cos(a), s = sin(a); ma = c * sx * K; mc = -s * sy * K; mb = s * sx * K; md = c * sy * K; me = ax + (px + dx) * K - ma * px - mc * py; mf = ay + (py + dy) * K - mb * px - md * py };
const X = (x, y) => ma * x + mc * y + me, Y = (x, y) => mb * x + md * y + mf;
const limb = (x0, y0, r0, x1, y1, r1, c) => S.limb(X(x0, y0), Y(x0, y0), r0 * K, X(x1, y1), Y(x1, y1), r1 * K, c);
const thin = (x0, y0, x1, y1, c) => S.line(x0 - .5, y0 - .5, x1 - .5, y1 - .5, c); // 一个像素粗的线，草稿坐标
// 一撮毛：根粗尖细，尖跟着甩，g 是甩多少
const tuft = (x, y, a, l, w, c, g = 1) => { const x1 = x + cos(a) * l, y1 = y + sin(a) * l; S.limb(X(x, y), Y(x, y), w * K, X(x1, y1) + wx * g, Y(x1, y1) + wy * g, .3, c) };
// 第几块、多深：z 越大越靠前；深浅 0 最黑、1、2 浅一点，3 是翅膀上的皮，4 也是最黑，只是缝勾得轻，5 是细腿、刺毛，不勾边不留缝（小虫子叠成一堆的时候，条条都勾就成雪花点了）
const P = (z, tone = 0) => z * 8 + tone;
// 眼睛：平常、发狠、吓着、没力气。大个子的眼睛里有眼珠
const EYE = { 2: [['##', '##'], ['#.', '##'], ['##', '##', '##'], ['##']], 4: [['####', '##.#', '.##.'], ['#...', '###.', '####'], ['.##.', '####', '####', '.##.'], ['####', '.##.']] };
// 一对眼睛先定中点再往两边排，不然各自取整会各跳各的；gap 隔多远
const eye = (x, y, n, gap = 0) => {
  if (!ec) return; const e = EYE[n][mood], h = e.length, w = e[0].length, u = X(x, y), v = Y(x, y), tilt = round(mb / K * gap * .8);
  for (let k = gap ? -1 : 0; k < 2; k += 2) { const a = round(u - w / 2 + k * gap / 2), b = round(v - h / 2 + k * tilt / 2), fl = k > 0 && mood === 1; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (e[j][fl ? w - 1 - i : i] === '#') S.px(a + i, b + j, ec, 1) }
};

// ---- 走路 ----
// 一只脚：p 第几步，c 踩着地的时候占几成，走一整步身子过去 L，抬脚 h 高。踩着的时候正好跟地面一起往后退，不打滑
const step = (p, L, c, h) => { p = fr(p); if (p < c) return [L * c * (.5 - p / c), 0]; const u = (p - c) / (1 - c); return [L * c * (sm(u) - .5), -h * sin(Math.PI * u)] };
// 踩实了：先一沉，再慢慢顶起来
const sink = p => { p = fr(p); return p < .26 ? sm(p / .26) : 1 - sm((p - .26) / .74) };
// 两节的胳膊：肩膀、拳头定了，胳膊肘往 s 那边拐
const bend = (x0, y0, x1, y1, a, b, s) => { const X = x1 - x0, Y = y1 - y0, l = hypot(X, Y) || 1e-6, m = min(l, a + b - .01), k = cl((a * a + m * m - b * b) / (2 * a * m), -1, 1), h = a * Math.sqrt(1 - k * k) * s; return [x0 + X / l * a * k - Y / l * h, y0 + Y / l * a * k + X / l * h] };

// ---- 动作 ----
// hit 做到 AT 的时候正好碰上（跟 rules.js 扣血的那一刻对齐），碰上以后弹回来。大个子沉，砸下去先趴一会儿再起身
const AT = { walker: .4, flyer: .2, tick: .4, brute: .4 };
const act = (k, st, u) => { let w = 0, h = 0, i = 0; if (st === 'wind') w = sm(cl(u * 1.15, 0, 1)); else if (st === 'hit') { if (u < AT[k]) { const q = u / AT[k]; w = 1 - q * q; h = q * q * q } else { const v = (u - AT[k]) / (1 - AT[k]); h = k === 'brute' ? 1 - .5 * v * v : exp(-3.6 * v) * cos(v * 6.2) * (1 - v); i = exp(-7 * v) * (1 - v) * sm(min(1, v * 9)) } } return [w, h, i, st === 'go' ? 1 : 0] };
// 记着每只怪上一帧什么样：换动作的时候从上一帧接着来，不会跳一下。按号码记，外头每帧拷一份新的传进来也不要紧
const MEM = new Map(), KEY = { walker: 0, flyer: 1, tick: 2, brute: 3 }, key = f => (f.id | 0) * 4 + KEY[f.type];
function sense(f) {
  const v = act(f.type, f.st, cl(f.u || 0, 0, 1)), no = key(f); let m = MEM.get(no);
  if (!m) { if (MEM.size > 160) for (const [k, q] of MEM) if (abs(t - q.t) > 2) MEM.delete(k); MEM.set(no, m = { st: f.st, t, at: t, v, o: [0, 0, 0, 0], px: 0, py: 0, vx: 0, vy: 0, sx: 0, sy: 0, on: false }) }
  dt = t - m.t; if (dt < 0 || dt > .3) { m.o.fill(0); m.on = false; m.st = f.st; dt = 0 }
  if (m.st !== f.st) { for (let i = 0; i < 4; i++) m.o[i] = dt > 0 ? m.v[i] - v[i] : 0; m.st = f.st; m.at = m.t }
  const q = (t - m.at) * ({ tick: 32, brute: 14 }[f.type] || 22), k = (1 + q) * exp(-q); for (let i = 0; i < 4; i++) v[i] += m.o[i] * k; m.v = v; m.t = t; M = m; [W, H, I, G] = v;
}
// 毛尖拴着弹簧，追着身子跑：(x,y) 是身子这会儿在哪（世界坐标）
function shake(x, y, k = 260, c = 15) {
  const m = M; if (!m.on || hypot(x - m.px, y - m.py) > 30) { m.on = true; m.sx = m.sy = m.vx = m.vy = 0 }
  else if (dt > 0) { m.sx -= x - m.px; m.sy -= y - m.py; const n = Math.ceil(dt / .012), h = min(dt, .06) / n; for (let i = 0; i < n; i++) { m.vx += (-k * m.sx - c * m.vx) * h; m.vy += (-k * m.sy - c * m.vy) * h; m.sx += m.vx * h; m.sy += m.vy * h } m.sx = cl(m.sx, -4, 4); m.sy = cl(m.sy, -4, 4) }
  m.px = x; m.py = y; wx = m.sx * d; wy = m.sy;
}

// ==================== 走兽 ====================
// 一座毛茸茸的驼背，四条短腿，头低低地挂在前面，两只弯角
function walker(f) {
  const L = 24, p = f.walk / L + r(1, 0, 1), br = sin(t * 2.6 + r(2, 0, 6)) * .5, fall = sm(min(1, D * 1.7));
  const bob = (sink(p * 2) * 1.8 + lim * sink(p + .1) * 2.4) * G + br * (1 - G * .6), rot = (sin(p * TAU) * .05 + lim * .07 * sink(p + .1)) * G - W * .36 + H * .2 + fall * .12, dx = -3.5 * W + 7 * H - I, dy = bob - 1 + W * .5 - abs(H) * .5 + fall * 5;
  shake(f.x + d * dx * K, f.y + dy * K - rot * 9);
  const body = () => at(-7, -3, rot, 1 + .1 * H * (1 - I) - .13 * I + fall * .1, 1 - .05 * W + .1 * I - fall * .22, dx, dy);
  // 腿：那一侧的先画，浅一档。后仰的时候前腿跟着抬起来
  const leg = (hx, ph, z, lame) => { const s = step(p + ph, L, .5, lame ? 1 : 3.4), px = X(hx, -7), py = Y(hx, -7), up = hx > 0 ? cl(W, 0, 1) : 0, gx = mix(ax + (hx + s[0] * (.45 + .55 * G) + fall * hx * .35) * K + fx, px + 3.4 * K, up), gy = mix(ay + s[1] * G * K, py + 6 * K, up); S.limb(px, py, 2.6 * K, gx, gy - 1.6 * K, 1.7 * K, z); S.limb(gx - .7 * K, gy - 1.1 * K, 1.1 * K, gx + 1.6 * K, gy - 1 * K, 1 * K, z) };
  body(); leg(6.2, .5, P(1, 1)); leg(-4.6, 0, P(1, 1));
  const hx = 9.8 + H * 2.4 - W * .8, hy = -9.2 + bob * .35 + W * .8 + H * 1.4 - fall * 2.6, kind = dice(id, 3), hl = r(4, .85, 1.15), old = dice(id, 7) < .22;
  // 角：多半是弯月；有的往外撇，有的打了个卷，有的断了一只
  const horn = (s, k, c) => {
    const x = hx + .4 + s * 2.8, y = hy - 2.6, x1 = x + s * k; limb(x, y, 1.8, x1, y - 2, 1.5, c); if (old && s < 0) return;
    if (kind < .5) limb(x1, y - 2, 1.5, x1 - s * .4, y - 2.6 - 5 * hl, .5, c); else if (kind < .78) { limb(x1, y - 2, 1.5, x1 + s * 1.2, y - 4.6 * hl, 1, c); limb(x1 + s * 1.2, y - 4.6 * hl, 1, x1 + s * 2.8, y - 6.4 * hl, .4, c) } else { limb(x1, y - 2, 1.6, x1 + s * 1.2, y - 4.4, 1.3, c); limb(x1 + s * 1.2, y - 4.4, 1.3, x1 - s * .4, y - 6.4, 1, c); limb(x1 - s * .4, y - 6.4, 1, x1 - s * 2, y - 5.4, .5, c) }
  };
  horn(1, 2.2, P(2, 1));
  // 身子：屁股、驼背、脖子
  const B = P(3); const hu = r(8, -1, 1); limb(-6.9, -9.8, 4.8 - hu * .3, 1, -9.6, 4.8, B); limb(-5, -12.8, 6, -2.6 + hu, -13.8 - hu * .5, 6.1 + hu * .3, B); limb(-1, -11.4, 5.4, 5.4, -9.8, 4, B);
  // 一身毛：沿着背一撮一撮往后倒，蓄力的时候全竖起来
  const n = 7 + (r(9, 0, 2.99) | 0), fl = r(10, .8, 1.2); for (let i = 0; i < n; i++) { const u = i / (n - 1), a = mix(-1.15, -3.45, u), x = -3.7 + cos(a) * (6 + u * 1.1), y = -12.5 + sin(a) * 6 + u * 1.6; tuft(x, y, a - .55 + r(20 + i, -.14, .14) + W * .4, (i & 1 ? 4.6 : 6.4) * (1 - u * .2) * fl * r(40 + i, .8, 1.15) * (1 + W * .35), 2.5, B, .5 + u * .5) }
  tuft(-10.6, -9, 2.9, 4.4, 1.6, B, 1.3); // 尾巴
  for (let i = 0; i < 3; i++) tuft(-7.5 + i * 3.6, -7.2, 1.9 + r(60 + i, -.3, .3), 3 * r(70 + i, .8, 1.2), 1.7, B, .8);
  // 身上再盖两层毛，黑里头看得出层次
  for (let i = 0; i < 5; i++) tuft(-1.8 - i * 2.2, -13.2 + (i & 1) * 3 + i * .3, 2.5 + r(80 + i, -.2, .2), 5, 2, P(4, 4), .7);
  leg(-7.9, .5, B, lim > 0); leg(3, 0, B);
  // 头
  body(); const A = P(5); tuft(hx - 2.4, hy - 1.5, -2.8, 4.6, 2, A, 1); tuft(hx - 2, hy + 1.5, 2.7, 4.4, 2, A, 1); limb(hx, hy - .4, 4.2, hx + .8, hy + .6, 4.1, A); limb(hx + 1, hy + 2, 3.1, hx + 2.6, hy + 2.8, 2.5, A);
  tuft(hx - .6, hy + 3.4, 1.9, 3.6, 1.7, A, 1); tuft(hx + 1.6, hy + 4, 1.6, 3, 1.5, A, 1);
  horn(-1, 1.5, P(6, 1)); eye(hx + 1, hy, 2, 4); return [hx + 1, hy, 6];
}

// ==================== 飞的 ====================
// 往下拍得快、往上收得慢；1 是举到顶，-1 是拍到底
const flap = w => { w = fr(w); return w < .4 ? cos(w / .4 * Math.PI) : -cos((w - .4) / .6 * Math.PI) };
function flyer(f) {
  const w = t * r(1, 1.7, 2) + r(2, 0, 1), Hh = max(0, H), fall = sm(min(1, D * 1.5)), hold = c => mix(mix(mix(c, .95, cl(W, 0, 1) * .9), -1, Hh), 1, fall);
  const c0 = hold(flap(w)), q = fr(w), up = q > .4 ? sin((q - .4) / .6 * Math.PI) * (1 - W) * (1 - fall) : 0;
  const dx = sin(t * .9 + r(3, 0, 6)) * .8 - 2.5 * W + 4 * H, dy = c0 * 1.8 + sin(t * 1.3 + r(4, 0, 6)) + lim * sin(t * 5) * 1.6 + D * D * 16, rot = .1 * G - .18 * W + .22 * H + lim * .18 + fall * .5;
  shake(f.x + d * dx * K, f.y + dy * K); at(0, 0, rot, 1, 1, dx, dy);
  // 尾巴：一节一节往后甩，尖上是个小铲子
  { let x = -1, y = 4, a = mix(1.8, 2.2, G) - W * .5 + H * .7, rr = 1.5; for (let i = 0; i < 8; i++) { const b = a + i * .12 + sin(t * 3.4 - i * .85 + r(5, 0, 6)) * (.12 + i * .09), x1 = x + cos(b) * 2.7, y1 = y + sin(b) * 2.7 - wy * .12 * i; limb(x, y, rr, x1, y1, rr * .88, P(3)); rr *= .88; x = x1; y = y1; if (i === 7) { const x2 = x + cos(b) * 1.6, y2 = y + sin(b) * 1.6; limb(x, y, .6, x2, y2, 1.8, P(3)); limb(x2, y2, 1.8, x + cos(b) * 4.6, y + sin(b) * 4.6, .3, P(3)) } } }
  // 翅膀：胳膊、手腕、三根长指头，中间绷着皮；皮的下边豁了口，还破着洞
  const wing = (s, k) => {
    const weak = s < 0 ? 1 - lim * .55 : 1, h = l => (hold(flap(w - l)) * weak + 1) / 2, a1 = mix(.05, .9, h(0)), a2 = mix(-.35, 1.2, h(.03)) + up * .25, a3 = mix(-1, .5, h(.09)) - up * .45, op = mix(.8, 1, h(.05)), go = (v, a, l) => [v[0] + s * cos(a) * l * k, v[1] - sin(a) * l * k];
    const sh = [s * 1.4, -2], el = go(sh, a1, 4.8), wr = go(el, a2, 5.8), T1 = go(wr, a3, 10.4), T2 = go(wr, a3 - .62 * op, 10.2), T3 = go(wr, a3 - 1.3 * op, 8.4), hip = [s * .8, 3.6], mid = (a, b, u) => [mix((a[0] + b[0]) / 2, wr[0], u), mix((a[1] + b[1]) / 2, wr[1], u)];
    const p = []; for (const v of [sh, el, wr, T1, mid(T1, T2, r(10 + s, .2, .34)), T2, mid(T2, T3, r(13 + s, .2, .38)), T3, mid(T3, hip, r(16 + s, .1, .25)), hip]) p.push(X(v[0], v[1]), Y(v[0], v[1])); S.poly(p, P(1, 3));
    const hole = (v, u, q) => S.disc(X(mix(wr[0], v[0], u), mix(wr[1], v[1], u)), Y(mix(wr[0], v[0], u), mix(wr[1], v[1], u)), q * K, 0); hole(mid(T2, T3, 0), r(20 + s, .5, .62), r(22 + s, 1, 1.5)); hole(mid(T3, hip, 0), r(24 + s, .55, .8), r(26 + s, .7, 1.2));
    for (const v of [T1, T2, T3]) limb(...wr, .8, ...v, .45, P(2)); limb(...sh, 1.6, ...el, 1.2, P(2)); limb(...el, 1.2, ...wr, .95, P(2)); limb(...wr, .9, wr[0] + s * .6, wr[1] - 2.6, .3, P(2));
  };
  wing(1, .92); wing(-1, 1);
  // 身子、两只小爪子
  const B = P(4); for (const s of [-1, 1]) { const sw = sin(t * 3 + s) * .4 - wx * .2, x = s * 1.1 + sw; limb(s * .8 + .2, 4.4, 1, x, 7, .7, B); limb(x, 7, .6, x + 1.4, 7.8, .4, B) }
  limb(-.8, 2.8, 2.2, .7, -1.5, 2.9, B); tuft(-1.8, -2.6, -2.3, 3, 1.5, B, .6); tuft(1.4, 1.4, 1.2, 3, 1.5, B, .6); tuft(-2, 1.6, 2.4, 2.8, 1.4, B, .6);
  // 脖子弯着往前探。蓄力的时候缩回来，吐的时候一下子伸出去
  const hx = 9.6 - W * 4 + H * 5.5, hy = -.2 + sin(t * 2.1) * .5 - W * 1.6 + H * 1.8 + fall * 3, nx = 5.4 - W * 4.4 + H * 1.5, ny = -5 - W * 3 + H * 3.4 + fall * 3, mo = cl(W * .5 + Hh * 1.1 + fall * .4, 0, 1);
  { let x = 1.4, y = -2.2; for (let i = 1; i <= 4; i++) { const u = i / 4, v = 1 - u, x1 = v * v * 1.4 + 2 * u * v * nx + u * u * hx, y1 = v * v * -2.2 + 2 * u * v * ny + u * u * hy; limb(x, y, 2.05 - u * .5, x1, y1, 1.95 - u * .5, P(5)); x = x1; y = y1 } }
  const A = P(6), ja = .3 + mo * .8; tuft(hx - .6, hy - 1.4, -2.05, 5.2 * r(30, .8, 1.25), 1.4, A, .8); tuft(hx - 1.6, hy - .6, -2.75, 4.4 * r(31, .8, 1.25), 1.3, A, .8);
  limb(hx + .4, hy + 1.2, 1.4, hx + .4 + cos(ja) * 4, hy + 1.2 + sin(ja) * 4, .6, A); limb(hx - .7, hy, 2.4, hx + .8, hy, 2.4, A); limb(hx + 1.2, hy + .1, 1.7, hx + 5.4, hy + 1.1 - mo * 1.2, .7, A);
  // 嘴里的火
  const gx = hx + 3.8, gy = hy + 1.8 + mo * .6, fire = max(W * W, Hh * .9) * (1 - fall); M.mouth = [(X(gx + 2, gy) - ax) * d, Y(gx + 2, gy) - ay];
  if (fire > .12) { const q = (.6 + fire * 2.1 + sin(t * 40) * .25) * K, x = X(gx, gy), y = Y(gx, gy); S.disc(x, y, q, C.fa2, 1); S.disc(x, y, q * .68, C.fa3, 1); S.disc(x, y, q * .36, C.fa4, 1); if (W > .3) for (let i = 0; i < 4; i++) { const u = fr(t * 2.2 + i / 4), a = i * 1.7 + r(33, 0, 6), l = (1 - u) * 7 * K; S.px(x + cos(a) * l, y + sin(a) * l, u < .5 ? C.fa2 : C.fa3, 1) } M.fire = [x, y, 5 + fire * 9, fire * .9] }
  eye(hx + .8, hy - .4, 2); return [hx + .8, hy, 6];
}

// ==================== 小的 ====================
// 一颗小圆球，六条腿，膝盖比肚子高，一蹦一蹦
function tick(f) {
  const L = 16, a = fr(f.walk / L + r(1, 0, 1)), c = .3, v = a < c ? 0 : (a - c) / (1 - c), air = 4 * v * (1 - v) * G, Hh = max(0, H), fall = sm(min(1, D * 2));
  const sq = (a < c ? sin(a / c * Math.PI) * .26 : -.12 * abs(cos(v * Math.PI))) * G + W * .42 - Hh * .2 + I * .3 + fall * .4;
  const dx = (L * (v - a) + 2) * G - 1.5 * W + 6 * H, dy = -air * (5.4 - lim * 2.5) - Hh * 6.5 + sin(t * 7 + r(2, 0, 6)) * .25 * (1 - G), rot = (a < c ? 0 : (v - .5) * .5) * G + lim * .15 - H * .3;
  shake(f.x + d * dx * K, f.y + dy * K, 420, 16); at(0, 0, rot, 1 + sq * .6, 1 - sq, dx, dy);
  // 腿：落地撑开，跳起来往后蹬。i 从后往前数
  const fly = cl(air * 1.6 + Hh * 1.5, 0, 1), FT = [-6, -4.1, -1.9, 1.9, 4.2, 6.2], KN = [[-4.6, -6], [-3.7, -4], [-1.9, -2], [1.9, -2], [4, -4], [5.1, -6]];
  const leg = (i, z) => { const u = i / 5, px = X(mix(-2, 2.2, u), -3.6), py = Y(mix(-2, 2.2, u), -3.6), gx = mix(ax + (FT[i] + dx * .3) * K, px + mix(-5.4, 4.4, u) * K, fly), gy = mix(ay - .1, py + mix(4 - 2.4 * v, 1 + 3 * v, u) * K, fly), kx = mix(X(...KN[i]), (px + gx) / 2, fly * .8), ky = mix(min(ay - 2 * K, Y(...KN[i]) - sq * 2), (py + gy) / 2 - 2 * K, fly * .8); thin(px, py, kx, ky, z); thin(kx, ky, gx, gy, z) };
  const B = P(2), F = P(2, 5); leg(1, P(1, 5)); leg(3, P(1, 5)); leg(5, P(1, 5)); leg(0, F); leg(2, F); leg(4, F);
  for (let i = 0; i < 3; i++) tuft(-2 + i * 1.3, -6 - (i === 1 ? .6 : 0), -2.4 + i * .4, 2.6 * r(10 + i, .6, 1.3), .9, F, .5);
  limb(-.8, -4.6, 2.7, .8, -4.5, 2.7, B); limb(1.4, -4, 2, 2.2, -3.9, 1.8, B);
  eye(1.7, -4.6, 2); return [1.7, -4.6, 3.6];
}

// ==================== 大个子 ====================
// 一座会走的小山丘：背上长草、长枯树，两条长胳膊撑着地，四只眼
const HILL = [[12, -36, -.6], [8, -40.5, -1], [3, -43, -1.4], [-2, -43, -1.6], [-7, -41.5, -1.7], [-12, -39.5, -1.8], [-17, -37.5, -2], [-21.5, -34.5, -2.25], [-25, -30.5, -2.5], [-27.2, -25.5, -2.85], [-28.3, -20, -3.1]];
function brute(f) {
  const L = 38, p = f.walk / L + r(1, 0, 1), br = sin(t * 1.5 + r(2, 0, 6)), Hh = max(0, H), fall = sm(min(1, D * 1.4));
  const bob = (sink(p * 2) * 2.2 + lim * sink(p + .1) * 3) * G + br * .7, rot = (sin(p * TAU) * .03 + lim * .04 * sink(p + .1)) * G - W * .27 + H * .16 + fall * .1, dx = -2 * W + 3 * H, dy = bob + Hh * 2.5 + I * 2 - W + fall * 12;
  shake(f.x + d * dx * K, f.y + dy * K - rot * 30, 150, 9);
  const body = () => at(-15, -4, rot, 1 + I * .05 + fall * .12, 1 - I * .08 - fall * .25, dx, dy);
  // 后腿：又短又粗，碎步
  const leg = (hx, ph, z) => { const s = step(p * 2 + ph, L / 2, .62, 3.5), px = X(hx, -14), py = Y(hx, -14), gx = ax + (hx - 1 + s[0] * (.4 + .6 * G)) * K + fx, gy = ay + s[1] * G * K; S.limb(px, py, 6 * K, gx, gy - 4 * K, 4.2 * K, z); S.limb(gx - 2 * K, gy - 2.4 * K, 2.4 * K, gx + 4.5 * K, gy - 2.1 * K, 2.1 * K, z) };
  // 前臂：平时撑地；蓄力先贴着胸口提上来，再举过头顶，两只拳头碰到一块；然后抡开了一起砸下来
  const arm = (sx, sy, rest, hit, top, ph, k, z, tn) => {
    const s = step(p + ph, L, .64, 8), px = X(sx, sy), py = Y(sx, sy), gx = ax + (rest + s[0] * (.35 + .65 * G) + fall * (rest - 8) * .3) * K + fx, gy = ay + (s[1] * G - 5.2) * K, q = K * k, c = P(z, tn), to = (x, y) => [atan2(y - py, x - px), hypot(x - px, y - py)];
    const o = to(gx, gy), h = to(ax + hit * K, ay - 5 * K), v = to(ax + top * K, ay - 61 * K), a = mix(mix(o[0], h[0], Hh), v[0], W), l = mix(mix(o[1], h[1], Hh), v[1], W) + sin(Math.PI * cl(W, 0, 1)) * mix(-11, 7, min(1, Hh * 8)) * K;
    const ca = cos(a), sa = sin(a), hx = px + ca * l, hy = py + sa * l, e = bend(px, py, hx, hy, 16 * K, 18 * K, tn ? 1 : mix(1, -1, W)); S.limb(px, py, 7 * q, e[0], e[1], 4.7 * q, c); S.limb(e[0], e[1], 4.7 * q, hx - ca * 2 * q, hy - sa * 2 * q, 4.9 * q, c); S.limb(hx - (ca + 1.6) * q, hy - sa * q, 5.6 * q, hx + (ca + 1.6) * q, hy + sa * q, 6 * q, c); for (let i = -1; i < 2; i++) thin(hx + (ca * 3.4 - sa * i * 3) * q, hy + (sa * 3.4 + ca * i * 3) * q, hx + (ca * 6 - sa * i * 3) * q, hy + (sa * 6 + ca * i * 3) * q, P(z, 2));
    for (let i = 0; i < 4; i++) { const u = .1 + i * .24, x = mix(e[0], hx, u), y = mix(e[1], hy, u); S.limb(x - 2 * q, y + 2 * q, 1.9 * q, x - 3.5 * q + wx, y + (7 + r(180 + i + z, 0, 4)) * q + wy, .3, c) }
  };
  body(); arm(11, -30, 24, 33, 20, .5, .92, 1, 1); leg(-14.5, .5, P(1, 1));
  // 身子：一整座小山
  const B = P(3); limb(-13, -25, 14.5, 1, -29, 14.5, B); limb(-19, -18, 9.5, -8, -16, 8, B); leg(-20, 0, B);
  for (let i = 0; i < 11; i++) {
    const [x, y, a] = HILL[i], n = 2 + (r(20 + i, 0, 1.8) | 0), x0 = X(x, y), y0 = Y(x, y); tuft(x, y + 1, a, 3, 2.4, B, .3);
    for (let j = 0; j < n; j++) { const b = mix(a, -1.57, .5) + rot + (j - (n - 1) / 2) * .5 + r(40 + i * 4 + j, -.12, .12), l = r(100 + i * 4 + j, 3.5, 7.5) * K; thin(x0 + j - 1, y0, x0 + j - 1 + cos(b) * l + wx * l * .12, y0 + sin(b) * l + wy * l * .12, B) }
  }
  // 枯树：树干分叉，叉再分叉，跟着身子晃
  const twig = (x, y, a, l, w, n, k) => { const b = a + wx * .03 * (4 - n), x1 = x + cos(b) * l, y1 = y + sin(b) * l; limb(x, y, w, x1, y1, w * .68, B); if (!n) return; twig(x1, y1, a - r(k, .3, .65), l * r(k + 1, .6, .78), w * .68, n - 1, k * 2 + 1); twig(x1, y1, a + r(k + 2, .3, .8), l * r(k + 3, .55, .75), w * .62, n - 1, k * 2 + 2) };
  twig(-11, -39, -1.8 + r(160, -.15, .15), r(161, 6, 8), 1.6, 3, 200); twig(4, -41, -1.2 + r(162, -.2, .2), r(163, 5, 7), 1, 1, 210); twig(-24, -31, -2.5, r(164, 4, 6), 1.2, 1, 220);
  // 头：低低地夹在两条胳膊中间，下巴往外兜着，挂着一把草胡子
  // 近的那条胳膊：平时在头前面；抡起来的时候从头后面过，不挡脸
  const swing = W > .02 || Hh > .02, near = () => arm(-1, -30, 4, 20, 9, 0, 1, swing ? 4 : 8, 0); if (swing) { near(); body() }
  const A = P(5), J = P(6, 4), hx = 17 + H * 2 - W, hy = -25.5 + br * .4 + bob * .3 - W + fall * 4, jaw = W * 2.4 + Hh * 2; limb(hx - 1, hy - .5, 8, hx + 4, hy + .5, 7.6, A); limb(hx - 4, hy - 4.5, 4.2, hx + 7.5, hy - 4.5, 3.8, A);
  limb(hx - 2, hy + 7.5 + jaw, 5, hx + 6, hy + 8 + jaw * 1.3, 4.6, J); for (let i = 0; i < 5; i++) tuft(hx - 3 + i * 2.6, hy + 10.5 + jaw, 1.7, r(170 + i, 3, 7), 1.5, J, 1);
  for (let i = 0; i < 4; i++) { const x = X(hx - 3 + i * 3.5, hy + 4 + jaw), y = Y(hx - 3 + i * 3.5, hy + 4 + jaw), l = 2 + (dice(id, 186 + i) * 2 | 0); for (let j = 0; j < l; j++) S.row(round(x), round(x) + (j < l - 1 ? 2 : 1), round(y) - j, P(7, 2)) }
  for (let i = 0; i < 4; i++) tuft(hx - 3 + i * 3.2, hy - 7.5, -1.9 + i * .25, r(190 + i, 3, 5), 1.3, A, .8);
  eye(hx + 4, hy + .8, 4, 7); eye(hx + 4, hy - 4.2, 2, 5);
  if (!swing) { near(); body() } return [hx + 4, hy, 11];
}

// ==================== 盖到画布上 ====================
const DRAW = { walker, flyer, tick, brute };
const SIZE = { walker: { w: 29, h: 24, cy: 12 }, flyer: { w: 36, h: 24, cy: 0 }, tick: { w: 11, h: 9, cy: 5 }, brute: { w: 62, h: 54, cy: 27 } };
function draw(B, f, ox, oy, time) {
  const box = BOX[f.type], x0 = f.x - ox, X0 = round(x0), Y0 = round(f.y - oy); if (X0 < -box[0] || X0 > B.W + box[0] || Y0 < -box[1] || Y0 > B.H + box[1] || f.st === 'die' && f.u >= 1) return;
  const hurt = f.st === 'die' ? cl(.9 - (f.u || 0) * 3, 0, 1) : cl(f.hurt || 0, 0, 1), hp = f.hp == null ? 1 : f.hp / (f.max || 1); id = f.id | 0; d = f.dir < 0 ? -1 : 1; t = time; sense(f); D = f.st === 'die' ? cl(f.u || 0, 0, 1) : 0;
  K = r(0, .92, 1.08); ax = box[2]; ay = box[3]; fx = (x0 - X0) * d; lim = hp < .38 && !D ? cl((.42 - hp) / .2, 0, 1) : 0;
  // 眼睛：血多黄、血少橙、快死红；挨着光就瞪圆了发白
  const wink = fr(t / r(5, 2.6, 4.6) + r(6, 0, 1)) < .035 && hurt < .1 && W < .1 && !D; mood = hurt > .15 || D ? 2 : W > .25 ? 1 : lim ? 3 : 0; ec = wink || D > .17 ? 0 : hurt > .15 || D ? C.wht : hp < .34 ? C.br : hp < .67 ? C.bo : C.by;
  S.size(box[0], box[1]); S.begin(0, 0); M.fire = null; const e = DRAW[f.type](f), jx = hurt > .1 ? round(sin(t * 97 + id) * (.4 + hurt * .7)) : 0;
  stamp(B, X0 + jx, Y0, box, hurt, f.type === 'flyer' ? 999 : ay, f);
  if (ec && e) B.glow(X0 + jx + d * (X(e[0], e[1]) - ax), Y0 + Y(e[0], e[1]) - ay, e[2] * K, ec === C.wht ? [110, 110, 110] : ec === C.br ? [100, 18, 18] : ec === C.bo ? [80, 40, 12] : [60, 46, 16], .6);
  if (M.fire) B.glow(X0 + jx + d * (M.fire[0] - ax), Y0 + M.fire[1] - ay, M.fire[2], [170, 84, 26], M.fire[3]);
}
// 背后亮就是纯黑的影子；背后也暗，朝天、朝前的边上就借一点晚霞的紫，不然看不见；挨着光，朝着炮的那几面先发红。
// 死掉：从挨打的那一头开始烂，烂到哪儿，哪儿就碎成黑灰往上飘，碎之前边上红一下，像纸烧着了
function stamp(B, X0, Y0, box, hurt, floor, f) {
  const [w, h] = box, a = S.A, e = S.T, n = S.S, { A, T, L, S: bs, H: bh, W: bw } = B, { b0, b1, b2, br, bo } = C, TONE = [b0, b1, b2, b1, b0, b0], RIM = C.m1, RIM2 = C.m2, FAINT = C.m4;
  const dim = k => { const q = T[k] ? FULL[T[k]] : LUT[A[k] * LV + (L[k] >> 2)]; return (q & 255) * .3 + (q >> 8 & 255) * .59 + (q >> 16 & 255) * .11 < 42 }, back = (q, z) => q && q >> 3 < z && (q & 7) !== 3, open = q => (q & 7) === 5 ? 0 : q;
  const spark = t * 18 | 0, z0 = SIZE[f.type], far = hypot(z0.w, z0.h) * K, big = 9 + far * .45, hx = f.hx == null ? ax + z0.w * .42 * K : ax + (f.hx - f.x) * d, hy = f.hy == null ? ay - (z0.cy + z0.h * .3) * K : ay + f.hy - f.y;
  for (let y = 1; y < h - 1 && y < floor; y++) for (let x = 1, i = y * n + 1; x < w - 1; x++, i++) {
    const p = a[i], q = e[i]; if (!p && !q) continue; let age = -1;
    if (D) {
      const c1 = dice(x >> 1, (y >> 1) * 7 + 500), c2 = dice(x >> 1, (y >> 1) * 7 + 501); age = D - (.05 + min(.64, .72 * hypot(x - hx, y - hy) / far) + .1 * c1);
      if (age >= 0) {
        const g = age / (.2 + .12 * c2); if (g >= 1 || BAY[(y & 3) * 4 + (x & 3)] / 16 < g * .8 + .2 - (c1 > .9 ? .2 : 0)) continue;
        const up = g * big * (.45 + .6 * c2), u = round(x + sin((y - up) * .2 + c1 * 1.5 + D * 8) * 3 * g), v = round(y - up), bx = d > 0 ? X0 + u - ax : X0 + ax - 1 - u, by = Y0 + v - ay; if (bx < 0 || by < 0 || bx >= bw || by >= bh) continue;
        const k = by * bs + bx; A[k] = b0; T[k] = c1 > .9 && g < .6 ? g < .3 ? bo : br : 0; continue;
      }
    }
    const bx = d > 0 ? X0 + x - ax : X0 + ax - 1 - x, by = Y0 + y - ay; if (bx < 1 || by < 1 || bx >= bw - 1 || by >= bh) continue;
    const k = by * bs + bx; if (q) { T[k] = q; continue }
    const u = open(a[i - n]), v = open(a[i + 1]), l = open(a[i - 1]), g = open(a[i + n]), z = p >> 3, tn = p & 7; let c = TONE[tn], top = 0; if (c === b1 && !hurt && dim(k)) c = b0;
    if (tn === 5) { top = hurt > .3 || age > -.03 ? b2 : dim(k) ? FAINT : 0; A[k] = b0; T[k] = top; continue }
    if (back(u, z) || back(v, z) || back(l, z)) c = tn === 4 ? b1 : b2;
    if (hurt > .05 && tn === 3) top = hurt > .5 ? b2 : b1;
    if (hurt > .4 && u && v && (!a[i - n * 2] || !a[i + 2])) top = b1;
    if (!u || !v || !l || !g) {
      if (hurt > .05 && hurt * 1.5 > (!u ? .1 : !v ? .2 : !l ? .7 : .9) + BAY[(y & 3) * 4 + (x & 3)] / 40) top = hurt > .55 && (!u || !v) && dice(x * 31 + y, spark) < hurt * .09 ? bo : b2;
      if (!top) { if (!u && dim(a[i - n] ? k : k - bs)) top = RIM; else if (!v && dim(a[i + 1] ? k : k + d)) top = RIM2 }
    }
    if (age > -.04) top = age > -.016 ? br : b2;
    A[k] = c; T[k] = top;
  }
}
// 炸开的碎块：世界坐标、一秒走多少像素，c 是颜色编号。往炮的反方向、往上崩；重力、落地由外头管
function bits(f) {
  const z = SIZE[f.type], n = { tick: 12, walker: 24, flyer: 18, brute: 40 }[f.type], o = [], dir = f.dir < 0 ? -1 : 1, big = .6 + Math.sqrt(z.w * z.h) / 46, q = i => dice(f.id, 300 + i);
  for (let i = 0; i < n; i++) { const a = q(i) * TAU, l = Math.sqrt(q(i + 50)), x = cos(a) * l * z.w * .42, y = sin(a) * l * z.h * .42, k = q(i + 100), hot = i % 7 === 3; o.push({ x: f.x + x, y: f.y - z.cy + y, vx: x * 2.2 - dir * (10 + 45 * q(i + 150)), vy: y * 1.6 - 35 - 75 * q(i + 200), r: hot ? .6 : (.5 + k * k * k * 1.1) * big, c: hot ? C.bo : k > .88 ? C.b2 : k > .6 ? C.b1 : C.b0 }) }
  return o;
}
// 飞的吐出来的一团火：(x,y) 是屏幕坐标，(vx,vy) 只管尾巴往哪边拖。前头圆，后头是往后舔的火苗，最末两口黑烟
function spit(B, x, y, vx, vy, t) {
  const l = hypot(vx, vy) || 1, ux = vx / l, uy = vy / l, go = (k, j) => [x + ux * k - uy * j, y + uy * k + ux * j], dab = (k, j, q, c, top = 1) => { const p = go(k, j); B.disc(p[0], p[1], q, c, top) };
  const lick = (j, len, w, c) => { const a = go(.5, j), b = go(-len, j * 1.25 + sin(t * 31 + j * 2 + len) * 1.1); B.limb(a[0], a[1], w, b[0], b[1], .3, c, 1) };
  for (let i = 2; i > 0; i--) { const u = fr(t * 5 + i * .5); dab(-12 - u * 5, sin(t * 9 + i * 2.4) * 1.8, 1.5 - u * .9, C.b1, 0) }
  const len = 10.5 + sin(t * 41) * 1.6; lick(0, len + 2, 3.3, C.fa1); lick(2, 6.5 + sin(t * 37) * 1.5, 1.9, C.fa1); lick(-2, 6.5 + cos(t * 33) * 1.5, 1.9, C.fa1); dab(0, 0, 3.7, C.fa1);
  lick(0, len - 2, 2.5, C.fa2); dab(.2, 0, 2.9, C.fa2); lick(0, 5, 1.7, C.fa3); dab(.5, 0, 2.1, C.fa3); dab(.9, 0, 1.3, C.fa4);
  B.glow(x, y, 13 + sin(t * 30), [110, 46, 12], .8); B.glow(x - ux * 5, y - uy * 5, 8, [60, 24, 8], .8);
}
// 火从哪儿吐出来（世界坐标）：画过的就按嘴这会儿在哪，没画过的给个大概
const mouth = f => { const m = MEM.get(key(f)); return m && m.mouth ? [f.x + m.mouth[0], f.y + m.mouth[1]] : [f.x + (f.dir < 0 ? -19 : 19), f.y + 4] };
const API = { draw, spit, bits, mouth, size: SIZE, AT };
if (typeof module !== 'undefined') module.exports = API; root.BEAST = API;
})(typeof window !== 'undefined' ? window : globalThis);
