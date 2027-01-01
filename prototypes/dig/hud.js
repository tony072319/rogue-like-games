'use strict';
// 盖在画面上的那一层：矿有多少、怪还有多久、家伤得多重、按钮、换东西、挑宝贝、开头和结尾。
// 单独一块画布，点阵字，整数倍放大。能点的地方记在 hot 里，main.js 拿去对手指和鼠标。
(function (root) {
const PX = root.PX || require('./px.js'), R = root.RULES || require('./rules.js'), { C, Board, cl, tw, wrap, make } = PX, { N, UP, FOE, TOP, TS, ROWS } = R;
const TXT = {
  title: '挖矿守家', sub: '练手版', tap: '点一下开始', key: '按空格开始',
  up: { drill: '钻头', speed: '喷气', carry: '力气', gun: '火力', turn: '转炮', sight: '瞄准线', hull: '加固', meter: '来怪钟', fix: '补罩子' },
  row: ['人', '炮', '家'],
  gad: { lift: ['升降井', '竖井里的矿自己往上飘，不用你拖'], tele: ['传送圈', '按一下就到家，再按一下回到原地'], bomb: ['炸药', '炸开一大片，里头的矿全掉出来'], mole: ['小地鼠', '放出去，替你往前挖一条道'] },
};
const GRID = [['drill', 'speed', 'carry'], ['gun', 'turn', 'sight'], ['hull', 'meter', 'fix']];
const HANDY = [3, 7, 12, 17];
// 换了以后变成什么样：一句话，数都是真的
const what = (G, id) => {
  const l = G.lv[id], top = l >= UP[id].cost.length && !UP[id].many, to = (a, f = x => x) => top ? `${f(a[l])}` : `${f(a[l])} → ${f(a[l + 1])}`;
  return { drill: () => `一下敲得更狠：${to(N.drill)}`, speed: () => `飞得更快：${to(N.speed)}`, carry: () => `拖这么多块还算轻松：${to(HANDY)}`, gun: () => `光炮更烫：${to(N.gun)}`, turn: () => `炮跑得更快：${to(N.turn, x => Math.round(x * 100))}`, sight: () => '看得见炮正指着哪儿', hull: () => `罩子更结实：${to(N.hull)}`, meter: () => '看得见怪还有多久来，快到了会先响铃', fix: () => `补上 ${Math.round(80 + .15 * G.maxHp)}，现在 ${Math.ceil(Math.max(0, G.hp))}／${G.maxHp}` }[id]();
};
// 小图放大几倍，给大卡片用
const bigs = new WeakMap(), big = (s, z) => { let m = bigs.get(s); if (!m) bigs.set(s, m = {}); return m[z] || (m[z] = make(s.w * z, s.h * z, p => { for (let y = 0; y < s.h * z; y++) for (let x = 0; x < s.w * z; x++) { const c = s.d[(y / z | 0) * s.w + (x / z | 0)]; if (c) p(x, y, c) } })) };

// 眼下按不了的：图还认得出来，只是发暗
const DIM = Array.from(PX.FULL, v => { const l = (v & 255) * .3 + (v >> 8 & 255) * .59 + (v >> 16 & 255) * .11; return l < 40 ? C.ua : l < 110 ? C.ud : l < 190 ? C.ue : C.uf });
class Hud {
  constructor() { this.B = null; this.hot = []; this.z = 3; this.seen = { iron: 0, cobalt: 0 }; this.pop = { iron: 0, cobalt: 0 }; this.hpv = null; this.hpt = 0 }
  // dw、dh 是屏幕有多少个真像素
  resize(dw, dh) { const z = Math.max(1, Math.floor(Math.min(dw / 284, dh / 290))), W = Math.ceil(dw / z), H = Math.ceil(dh / z); this.z = z; if (!this.B || this.B.W !== W || this.B.H !== H) this.B = new Board(W, H); this.W = W; this.H = H }
  ico(name, x, y, o = {}) { const I = root.ICON, s = I && I.S[name]; if (!s) { this.B.rect(x - 5, y - 5, 10, 10, C.ue, 1); return } if (o.z > 1) this.B.spr(big(s, o.z), x, y, { top: 1 }); else I.draw(this.B, name, x, y, { top: 1, ...o }) }
  text(s, x, y, c = C.uh, al = 0, z = 1, ol = C.ua) { this.B.text(s, x, y, c, ol, z, al) }
  // 板子：深底、细边、四个铜角
  panel(x, y, w, h, o = {}) {
    const B = this.B; x = Math.round(x); y = Math.round(y); B.rect(x + 1, y, w - 2, h, C.ua, 1); B.rect(x, y + 1, w, h - 2, C.ua, 1); B.rect(x + 1, y + 1, w - 2, h - 2, o.edge || C.ud, 1); B.rect(x + 2, y + 2, w - 4, h - 4, o.fill || C.ub, 1);
    if (o.nail) for (const [a, b] of [[2, 2], [w - 5, 2], [2, h - 5], [w - 5, h - 5]]) { B.rect(x + a, y + b, 3, 3, C.va, 1); B.px(x + a, y + b, C.vc, 1) }
  }
  // 圆按钮
  round(id, name, x, y, r, o = {}) {
    const B = this.B, on = o.down, off = o.off; B.disc(x, y + 1, r + 1, C.ua, 1); B.disc(x, y, r, off ? C.uc : on ? C.vd : o.hot ? C.vc : C.va, 1); B.disc(x, y, r - 1.6, off ? C.ub : on ? C.vb : C.uc, 1); if (!off && !on) B.ring(x, y - .5, r - 3.4, 1, C.ud, 1);
    this.ico(name, x, y + (on ? 1 : 0), off ? { map: DIM } : {}); if (o.cd) { for (let a = 0; a < 48; a++) if (a / 48 > o.cd) { const q = a / 48 * 6.283 - 1.571; B.px(x + Math.cos(q) * (r - 1), y + Math.sin(q) * (r - 1), C.vc, 1) } }
    if (o.label) this.text(o.label, x, y + r + 1, off ? C.ue : C.ug, .5); this.hot.push({ id, x, y, r: r + 5 });
  }
  // 长方按钮
  plate(id, x, y, w, h, s, o = {}) { const B = this.B; x = Math.round(x); this.panel(x, y, w, h, { edge: o.off ? C.uc : o.hot ? C.vd : C.vc, fill: o.off ? C.ub : o.down ? C.vc : C.va }); let X = x + w / 2; if (o.icon) { X -= 8; this.ico(o.icon, x + w / 2 + tw(s) / 2 + 1, y + h / 2) } this.text(s, X, y + (h - 14) / 2 + (o.down ? 1 : 0), o.off ? C.ue : C.uh, .5); this.hot.push({ id, x: x - 3, y: y - 3, w: w + 6, h: h + 6 }) }
  bar(x, y, w, h, u, c, c1) { const B = this.B; B.rect(x - 1, y - 1, w + 2, h + 2, C.ua, 1); B.rect(x, y, w, h, C.uc, 1); const n = Math.round(w * cl(u, 0, 1)); if (n) { B.rect(x, y, n, h, c, 1); B.rect(x, y, n, 1, c1, 1) } }
  at(x, y) { for (let i = this.hot.length - 1; i >= 0; i--) { const q = this.hot[i]; if (q.r ? Math.hypot(x - q.x, y - q.y) < q.r : x >= q.x && y >= q.y && x < q.x + q.w && y < q.y + q.h) return q.id } return null }

  // st：{G, mode, t, touch, down(id), hint, warn, sel, stick, off:[{x,y}], mute, demo, scrim}
  draw(st, dt) {
    const B = this.B, { G, mode } = st; B.begin(0, 0); this.hot = []; this.t = st.t;
    if (mode === 'title') this.title(st); else { this.top(st, dt); if (mode === 'play') { this.hints(st); this.keys(st) } if (mode === 'shop') this.shop(st); if (mode === 'offer') this.offer(st); if (mode === 'end') this.end(st); if (mode === 'pause') this.pause(st) }
    B.end(true);
  }
  title(st) {
    const B = this.B, { W, H, t } = this, z = 4, y = Math.round(Math.max(6, Math.min(H * .17, st.muzzle - 14 * z - 16))); B.L.fill(0); this.text(TXT.title, W / 2, y, C.vc, .5, z, C.ua); this.text(TXT.sub, W / 2, y + 14 * z + 2, C.ug, .5, 1);
    if (Math.sin(t * 4) > -.5) this.text(st.touch ? TXT.tap : TXT.key, W / 2, Math.round(Math.min(H - 20, Math.max(H * .86, st.cellar + 6))), C.uh, .5, 1); this.hot.push({ id: 'start', x: 0, y: 0, w: W, h: H });
  }
  // ---- 顶上那一条 ----
  top(st, dt) {
    const B = this.B, { G } = st, { W, t } = this; let y = 6;
    for (const k of ['iron', 'cobalt']) {
      if (G.store[k] !== this.seen[k]) { this.pop[k] = .25; this.seen[k] = G.store[k] } this.pop[k] = Math.max(0, this.pop[k] - dt); if (k === 'cobalt' && !G.got.cobalt && !G.cut.cobalt) continue;
      const p = this.pop[k] > 0 ? Math.round(Math.sin(this.pop[k] / .25 * Math.PI) * 3) : 0; this.ico(k, 13, y + 8 - p); this.text(G.store[k], 22, y + 1 - p, p ? C.vd : C.uh); y += 17;
    }
    // 怪：没买钟，只有一只闭着的眼；买了，看得见还有多久
    const mid = Math.round(W / 2), fight = G.phase === 'fight', left = G.foes.length + G.due.length; let yy = 7;
    if ((G.go || fight) && !G.over) {
      const near = !fight && G.lv.meter && G.left < 10, w = 84, x = mid - w / 2 + 8, lit = fight ? Math.sin(t * 9) > -.3 : near && Math.sin(t * 12) > 0;
      if (fight) { const s = G.final ? `最后一拨 ${left}` : `还有 ${left} 只`; this.ico('eye', mid - tw(s) / 2 - 2, yy + 7, lit ? {} : { mono: C.ve }); this.text(s, mid + 7, yy, C.vc, .5) }
      else if (G.lv.meter) { this.ico('eye', x - 10, yy + 7, lit || near ? {} : { mono: C.uf }); this.bar(x, yy + 5, w, 4, 1 - G.left / G.len, near ? C.ve : C.ue, near ? C.vf : C.uf) } else this.ico('eye', mid, yy + 7, { mono: C.ue });
      yy += 17;
    }
    if (this.hpv == null) this.hpv = G.hp; if (G.hp < this.hpv) this.hpt = .5; this.hpv += (G.hp - this.hpv) * Math.min(1, dt * 7); this.hpt = Math.max(0, this.hpt - dt);
    if ((fight || G.hp < G.maxHp) && !G.over) { const u = G.hp / G.maxHp, w = 84, x = mid - w / 2 + 8, sh = this.hpt > 0 ? Math.round(Math.sin(t * 60) * 1.4) : 0, low = u < .3; this.ico('heart', x - 10 + sh, yy + 6, low && Math.sin(t * 10) > 0 ? { mono: C.vd } : {}); this.bar(x + sh, yy + 4, w, 4, this.hpv / G.maxHp, C.vd, C.vd); const n = Math.round(w * cl(u, 0, 1)); B.rect(x + sh, yy + 4, n, 4, low ? C.ve : C.vg, 1); B.rect(x + sh, yy + 4, n, 1, low ? C.vf : C.vh, 1) }
    if (st.mode === 'play') { const x = W - 13; B.rect(x - 8, 5, 17, 19, C.ua, 1); B.rect(x - 9, 6, 19, 17, C.ua, 1); this.ico('pause', x, 14, { mono: st.down('pause') ? C.vc : C.uh }); this.hot.push({ id: 'pause', x: W - 28, y: 0, w: 28, h: 30 }); if (!st.far) this.depth(st) }
  }
  // 右边一条：现在多深，宝贝在最底下
  depth(st) {
    const B = this.B, { G } = st, x = this.W - 11, y0 = 36, h = Math.min(120, this.H * .3 | 0), v = (y) => y0 + h * cl((y - TOP) / ((ROWS - 3) * TS), 0, 1); if (G.final) return;
    B.rect(x - 2, y0 - 1, 5, h + 3, C.ua, 1); B.rect(x - 1, y0, 3, h, C.uc, 1); const m = Math.round(v(G.me.y)); B.rect(x - 1, y0, 3, Math.max(1, m - y0), C.va, 1);
    const q = G.lumps.find(l => l.k === 'relic'); this.ico('relic', x - 1, y0 + h + 12); const r = q ? Math.round(v(q.y)) : 0; if (q && q.y > TOP) B.disc(x, r, 3, C.vh, 1);
    B.disc(x, m, 3.4, C.ua, 1); B.disc(x, m, 2.4, C.vc, 1);
  }
  // ---- 提示：一次一句，放在上头，手挡不着 ----
  hints(st) {
    const B = this.B, { W, H, t } = this, y = Math.round(Math.max(52, H * .17)); let s = st.warn || st.hint; if (!s) return; const c = st.warn ? C.vf : C.uh, ls = wrap(s, Math.min(W - 40, 250)), w = Math.max(...ls.map(l => tw(l))), h = ls.length * 14 + 6, x = W / 2, a = cl(st.hintT * 6, 0, 1), yy = y - Math.round((1 - a) * 5);
    if (a < .3) return; B.rect(x - w / 2 - 6, yy - 3, w + 12, h, C.ua, 1); B.rect(x - w / 2 - 7, yy - 2, w + 14, h - 2, C.ua, 1); if (st.warn) { B.rect(x - w / 2 - 6, yy - 3, w + 12, 1, C.ve, 1); B.rect(x - w / 2 - 6, yy + h - 4, w + 12, 1, C.ve, 1) }
    ls.forEach((l, i) => this.text(l, x, yy + i * 14, c, .5));
    if (st.warn && st.up) { const k = Math.round(Math.abs(Math.sin(t * 6)) * 4); for (let i = 0; i < 5; i++) B.rect(x - i - 1, yy - 15 + i - k, i * 2 + 2, 1, C.vf, 1); B.rect(x - 2, yy - 10 - k, 4, 4, C.vf, 1) }
  }
  // ---- 玩的时候能按的 ----
  keys(st) {
    const B = this.B, { G, touch } = st, { W, H, t } = this, home = G.me.y < TOP - 6, seat = G.gun.seat, rich = this.rich(G), D = id => st.down(id);
    if (G.over) return;
    // 看不见的怪从哪边来
    for (const f of st.off || []) { const on = Math.sin(t * 10 + f.y) > -.4, x = f.x < 0 ? 5 : W - 6, y = cl(f.y, 60, H - 60), d = f.x < 0 ? 1 : -1; if (on) for (let i = 0; i < 6; i++) B.rect(x + (d > 0 ? i : -i), y - i, 1, i * 2 + 1, C.vf, 1) }
    if (st.stick) { const s = st.stick; B.ring(s.x, s.y, 25, 1.5, C.ue, 1); B.dith(s.x - 7, s.y - 7, 14, 14, C.ue, .25, 1); B.disc(s.x + s.dx * 25, s.y + s.dy * 25, 10, C.ua, 1); B.disc(s.x + s.dx * 25, s.y + s.dy * 25, 9, C.uf, 1); B.disc(s.x + s.dx * 25, s.y + s.dy * 25 - 1, 7, C.ug, 1) }
    else if (st.demo && touch) { const u = (t % 1.9) / 1.9, k = cl((u - .18) * 3.4, 0, 1), x = W * .32, y = H * .7, e = k * k * (3 - 2 * k); B.ring(x, y, 25, 1.5, C.ue, 1); if (u < .9) { B.disc(x, y + e * 22, 10, C.ua, 1); B.disc(x, y + e * 22, 9, C.uf, 1); B.disc(x, y + e * 22 - 1, 7, C.ug, 1) } for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) B.rect(x - 4 + i, y + 34 + j * 6 + i, 8 - i * 2, 1, j === (t * 4 | 0) % 2 ? C.vc : C.ue, 1) }
    if (touch) {
      if (seat) this.round('down', 'climb', W / 2, H - 30, 20, { down: D('down'), label: '' });
      else if (home) { if (G.go) this.round('shop', 'build', W - 38, H - 50, 23, { down: D('shop'), hot: rich && Math.sin(t * 6) > 0, label: '升级' }) }
      if (!seat && (!home || G.load.length)) { this.round('grab', 'grab', W - 38, H - 62, 24, { down: D('grab'), off: !G.near, hot: G.near && Math.sin(t * 7) > 0, label: '捡' }); if (G.load.length) this.round('drop', 'release', W - 89, H - 42, 18, { down: D('drop'), label: '放' }) }
      let i = 0; for (const k in G.gad) { if (k === 'lift' || seat) continue; const g = G.gad[k], ok = G.ready(k); if (k !== 'tele' && home) continue; if (k === 'tele' && home && !ok) continue; this.round('gad:' + k, k, W - 32 - i * 46, H - 124, 18, { down: D('gad:' + k), off: !ok, cd: g.cd ? 1 - g.cd / { bomb: N.boomGap, mole: N.moleGap, tele: N.teleGap }[k] : 0 }); i++ }
    } else {
      // 电脑上：只写现在按得动的键
      const a = []; if (seat) a.push(['空格', '开炮', 'fire'], ['S', '下去', 'down']); else { if (home && G.go) a.push(['E', '升级', 'shop', rich]); if (!home && G.near) a.push(['空格', '捡', 'grab', 1]); if (G.load.length) a.push(['Q', '放一块', 'drop']); let i = 1; for (const k in G.gad) { if (k === 'lift') continue; if (G.ready(k)) a.push(['' + i, TXT.gad[k][0], 'gad:' + k]); i++ } }
      let w = 0; for (const q of a) w += tw(q[0]) + tw(q[1]) + 22; let x = Math.round(W / 2 - w / 2); const y = H - 24; for (const [k, s, id, hot] of a) { const kw = tw(k) + 8, lit = D(id) || hot && Math.sin(t * 6) > 0; this.panel(x, y, kw, 17, { edge: lit ? C.vc : C.ue, fill: lit ? C.va : C.uc }); this.text(k, x + kw / 2, y + 1, C.uh, .5); this.text(s, x + kw + 4, y + 1, hot ? C.vd : C.ug); if (id !== 'fire') this.hot.push({ id, x: x - 2, y: y - 3, w: kw + tw(s) + 10, h: 24 }); x += kw + tw(s) + 14 }
    }
  }
  rich(G) { return Object.keys(UP).some(k => G.can(k) && !(k === 'fix' && G.hp > G.maxHp * .8)) }
  scrim(v) { this.B.L.fill(v) }
  // ---- 换东西 ----
  shop(st) {
    const B = this.B, { G, sel } = st, { W, H, t } = this; this.scrim(150); const pw = Math.min(W - 10, 276), cw = Math.floor((pw - 26) / 3), ch = 58, ph = 30 + 3 * (ch + 3) + 54, x = Math.round((W - pw) / 2), y = Math.round(Math.max(2, (H - ph) / 2)); this.hot.push({ id: 'close', x: 0, y: 0, w: W, h: H });
    this.hot.push({ id: 'none', x, y, w: pw, h: ph }); this.panel(x, y, pw, ph, { nail: 1 }); this.ico('iron', x + 18, y + 16); this.text(G.store.iron, x + 27, y + 9, C.vc); this.ico('cobalt', x + 62, y + 16); this.text(G.store.cobalt, x + 71, y + 9, C.uh); this.ico('x', x + pw - 16, y + 15, { mono: st.down('close') ? C.vc : C.ug }); this.hot.push({ id: 'close', x: x + pw - 32, y, w: 32, h: 28 });
    GRID.forEach((row, j) => { const yy = y + 28 + j * (ch + 3); this.text(TXT.row[j], x + 6, yy + ch / 2 - 7, C.uf); row.forEach((id, i) => {
      const xx = x + 20 + i * (cw + 2), cost = G.cost(id), can = G.can(id), on = sel === id, k = G.kind(id), full = cost == null; this.panel(xx, yy, cw, ch, { edge: on ? C.vc : can ? C.ue : C.uc, fill: on ? C.uc : C.ub }); const dim = full || !can;
      this.ico(id, xx + cw / 2, yy + 16); if (dim && !full) B.dith(Math.round(xx + cw / 2) - 12, yy + 4, 24, 24, on ? C.uc : C.ub, .55, 1); this.text(TXT.up[id], xx + cw / 2, yy + 28, on ? C.vd : dim && !full ? C.uf : C.uh, .5);
      const n = UP[id].many ? 0 : UP[id].cost.length; for (let p = 0; p < n; p++) { B.rect(xx + 7 + p * 6, yy + 47, 4, 4, p < G.lv[id] ? C.vc : C.uc, 1); if (p >= G.lv[id]) { B.rect(xx + 7 + p * 6, yy + 47, 4, 1, C.ue, 1); B.rect(xx + 7 + p * 6, yy + 50, 4, 1, C.ue, 1); B.px(xx + 7 + p * 6, yy + 48, C.ue, 1); B.px(xx + 7 + p * 6, yy + 49, C.ue, 1); B.px(xx + 10 + p * 6, yy + 48, C.ue, 1); B.px(xx + 10 + p * 6, yy + 49, C.ue, 1) } }
      if (full) this.text('满', xx + cw - 9, yy + 42, C.vg, .5); else { const s = '' + cost; this.ico(k, xx + cw - 12, yy + 49, can ? {} : { mono: C.ue }); this.text(s, xx + cw - 19, yy + 42, can ? C.uh : C.ue, 1) } this.hot.push({ id: 'up:' + id, x: xx, y: yy, w: cw, h: ch }) }) });
    const yy = y + 30 + 3 * (ch + 3); if (sel) { const cost = G.cost(sel), can = G.can(sel), k = G.kind(sel), bw = 78, full = cost == null, hurtless = sel === 'fix' && G.hp >= G.maxHp; wrap(what(G, sel), pw - bw - 34).slice(0, 3).forEach((l, i) => this.text(l, x + 12, yy + 4 + i * 14, C.ug)); this.plate('buy', x + pw - bw - 11, yy + 9, bw, 30, full ? '满了' : hurtless ? '没坏' : can ? `换上 ${cost}` : `还差 ${cost - G.store[k]}`, { off: !can, icon: full || hurtless ? null : k, down: st.down('buy'), hot: Math.sin(t * 6) > 0 }) }
  }
  // ---- 两样挑一样 ----
  offer(st) {
    const B = this.B, { G, t } = { G: st.G, t: this.t }, { W, H } = this, a = G.offer || [], side = W > 300 ? 130 : 128, gap = 8, h = 150, tot = a.length * side + (a.length - 1) * gap, x0 = Math.round((W - tot) / 2), y = Math.round(H / 2 - h / 2), u = cl(st.openT * 4, 0, 1); this.scrim(Math.round(170 * u));
    this.text(a.length > 1 ? '两样里挑一样' : '拿着', W / 2, y - 26, C.vd, .5); a.forEach((k, i) => { const x = x0 + i * (side + gap), on = st.sel === k, yy = y + Math.round((1 - u) * 20) - (on ? 3 : 0); this.panel(x, yy, side, h, { nail: 1, edge: on ? C.vc : C.ue, fill: on ? C.uc : C.ub }); B.disc(x + side / 2, yy + 40, 28, C.ua, 1); B.ring(x + side / 2, yy + 40, 28, 1.4, on ? C.vc : C.ud, 1); this.ico(k, x + side / 2, yy + 40 + Math.round(Math.sin(t * 3 + i * 2) * 1.5), { z: 2 }); this.text(TXT.gad[k][0], x + side / 2, yy + 76, C.vc, .5); wrap(TXT.gad[k][1], side - 20).forEach((l, j) => this.text(l, x + side / 2, yy + 94 + j * 14, C.ug, .5)); this.hot.push({ id: 'gift:' + k, x, y: yy, w: side, h }) });
    const k = st.sel; if (k) this.plate('take', W / 2 - 50, y + h + 14, 100, 30, '就要它', { down: st.down('take'), hot: Math.sin(t * 6) > 0 });
  }
  end(st) {
    const { G } = st, { W, H, t } = this, B = this.B, win = G.over === 'win', u = cl(st.openT * 2.2, 0, 1), pw = Math.min(W - 24, 230), ph = 168, x = Math.round((W - pw) / 2), y = Math.round(H / 2 - ph / 2 + (1 - u) * 26); this.scrim(Math.round(140 * u)); if (u < .35) return;
    this.panel(x, y, pw, ph, { nail: 1 }); this.text(win ? '守住了！' : '家没了', W / 2, y + 12, win ? C.vc : C.vf, .5, 2); const m = Math.floor(st.time / 60), s = Math.floor(st.time % 60), L = [[win ? '打退了' : '撑到第', win ? `${G.wave} 拨怪` : `${G.wave} 拨`], ['最深挖到', `${st.deep} 格`], ['运回家的铁', `${G.got.iron} 块`], ['用了', `${m} 分 ${s} 秒`]]; L.forEach(([a, b], i) => { this.text(a, x + 24, y + 48 + i * 17, C.uf); this.text(b, x + pw - 24, y + 48 + i * 17, C.uh, 1) });
    this.plate('again', W / 2 - 56, y + ph - 42, 112, 30, '再来一局', { down: st.down('again'), hot: Math.sin(t * 6) > 0 });
  }
  pause(st) { const { W, H } = this, pw = 160, ph = 142, x = Math.round((W - pw) / 2), y = Math.round((H - ph) / 2); this.scrim(150); this.panel(x, y, pw, ph, { nail: 1 }); this.text('歇会儿', W / 2, y + 9, C.ug, .5); this.plate('go', x + 20, y + 28, pw - 40, 28, '接着玩', { down: st.down('go') }); this.plate('mute', x + 20, y + 62, pw - 40, 28, st.mute ? '声音：关' : '声音：开', { down: st.down('mute') }); this.plate('again', x + 20, y + 96, pw - 40, 28, '从头来', { down: st.down('again') }) }
}
const API = { Hud, TXT, GRID, what };
if (typeof module !== 'undefined') module.exports = API; root.HUDS = API;
})(typeof window !== 'undefined' ? window : globalThis);
