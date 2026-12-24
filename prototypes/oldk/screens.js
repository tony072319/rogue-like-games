'use strict';
// 打仗以外的画面：开头、收拾战场、抓俘虏、拿牌换规矩、加冕、结尾、输了，还有随时能翻的名册和规则。
(function (root) {
const D = root.Draw, C = D.C, S = root.Soldier, F = root.Fx, T = root.Txt, UI = root.UI, R = root.Rules, Store = () => root.Store, M = () => root.Main;
const play = (n, o) => root.Snd && root.Snd.play(n, o), music = m => root.Snd && root.Snd.music(m), cl = F.cl, rd = Math.round;
let t = 0, seq = F.seq(), later = []; const fires = [];
const after = (d, f) => later.push({ d, f });

// 一个画面：按下和抬起在同一样东西上才算点中
const screen = o => ({
  down(x, y) { const h = UI.at(x, y); if (h) UI.press(h.id); this.py = y; this.pd = 0 },
  move(x, y, on) { const h = UI.at(x, y); UI.hover(h ? h.id : null); if (on && this.scroll) { const d = y - this.py; this.pd += Math.abs(d); this.py = y; if (this.pd > 5) { UI.press(null); this.scroll(-d) } } },
  up(x, y) { const id = UI.downId, h = UI.at(x, y); UI.press(null); if (id && h && h.id === id) this.act(id, h.data, x, y) },
  key(k) { if ((k === 'Enter' || k === ' ') && this.main) { const m = this.main(); if (m) this.act(m) } },
  tick(dt) { tick(dt); this.run && this.run(dt) }, act() {}, ...o,
});
function tick(dt) { dt = F.tick(dt); t += dt; seq.tick(dt); for (const q of later) { q.d -= dt; if (q.d <= 0) { q.done = 1; q.f() } } later = later.filter(q => !q.done) }
// 键盘挑东西：左右键挪一个，数字键直接点；没按对就是 -1
const step = (k, i, n) => k === 'ArrowRight' ? (i + 1) % n : k === 'ArrowLeft' ? (i < 1 ? n : i) - 1 : k >= '1' && k <= String(n) && k.length === 1 ? k - 1 : -1;
const SURE = 2.2; // 问过“真的？”以后头 0.4 秒不认：手滑连点两下，不能算答应了
const enter = () => { t = 0; F.clear(); later = []; seq.stop(); UI.press(null) };
// 拿眼下搭好的牌桌当底
const field = () => { const L = M().L; UI.begin(0); D.begin(M().bg); root.Scene.back(M().si, t, L, { blown: M().blown }); return L };
const lamp = () => { const L = M().L, i = M().si, st = { blown: M().blown }; root.Scene.front(i, t, L, st); F.draw(); root.Scene.light(i, t, L, st) };
const pin = (n, x, y, o) => D.spr(n, x, y, { ax: 0, ay: 0, top: 1, ...o }); // 图的左上角对准 (x,y)

// ---- 换色 ----
// 按明暗换成几档颜色
const ramp = lv => { const m = new Uint8Array(256); root.ART.K.forEach((k, i) => { const h = root.ART.PAL[k][1], v = [1, 3, 5].reduce((a, j, q) => a + parseInt(h.slice(j, j + 2), 16) * [.3, .59, .11][q], 0); let c = lv[0][1]; for (const [a, b] of lv) if (v >= a) c = b; m[i + 1] = c }); return m };
const DEADMAP = ramp([[0, C.n0], [40, C.n2], [80, C.n3], [120, C.m1], [170, C.m2], [225, C.ice]]); // 坐到黑桃A 身边的死牌：发青
// 眼下用不上的小牌：整张压暗，数字和花色还认得清
const DIM = ramp([[0, C.blk], [45, C.dk], [80, C.dgry], [130, C.en0], [190, C.gry], [235, C.en1]]); for (const [a, b] of [['sp', 'n0'], ['he', 'c0'], ['cb', 'tg0'], ['di', 'or0'], ['red', 'c0'], ['g1', 'g0']]) DIM[C[a]] = C[b];

// 死牌：跟 UI.GRAY 一样褪成灰的，只是点数和花色压深一点，橙的绿的也认得清
const TORN = UI.GRAY.slice(); for (const k of S.DARK) TORN[C[k]] = C.dgry;
const torn = (c, x, y, vis = 28) => { UI.card(c, x, y, { map: TORN, vis }); if (c.t) { const nm = R.TRAIT[c.t].name, cut = vis < 27; D.rect(x - 12, y - 12, 24, 10, TORN[C.p1], 1); D.text(cut ? nm[0] : nm, cut ? x - 14 + (vis >> 1) : x, y - 13, C.dgry, 0, 1, .5) } }; // 本事名也用深灰重写一遍；vis＝露出来多宽，挤着排时只写头一个字

// ---- 大字和大图标：小的放大一倍再把边角磨圆，一格还是一个像素，不跟别的东西打架 ----
const smooth = (at, w, h, p) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = at(x, y), u = at(x, y - 1), r = at(x + 1, y), l = at(x - 1, y), d = at(x, y + 1); p(x * 2, y * 2, l === u && l !== d && u !== r ? u : o); p(x * 2 + 1, y * 2, u === r && u !== l && r !== d ? r : o); p(x * 2, y * 2 + 1, d === l && d !== r && l !== u ? l : o); p(x * 2 + 1, y * 2 + 1, r === d && r !== u && d !== l ? d : o) } };
const twice = n => { const q = 'sc2_' + n; if (D.has(q)) return q; const m = D.mas(n), w = m.w * m.s, h = m.h * m.s; return D.make(q, w * 2, h * 2, p => smooth((x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : m.d[y * w + x], w, h, p)) };
// 每种写法：脸、上沿、下半截、下沿、厚度、描边（纸上的字不要厚度和描边）
const BIG = { red: ['c2', 'xr5', 'red', 'c1', 'c0', 'blk'], grn: ['grn', 'wht', 'cg', 'dgrn', 'tg0', 'blk'], gold: ['yel', 'l3', 'or2', 'g0', 'w0', 'blk'], ink: ['he', 'c2', 'c1', 'c0', 0, 0] };
function bigImg(s, st) {
  const n = 'scbig_' + st + s; if (D.has(n)) return n;
  const G = root.ART.G, gs = [...s].map(c => G[c] || G[' ']), W = gs.reduce((a, g) => a + g[0] * 2, 0) + 7, H = 30, m = new Uint8Array(W * H), c = BIG[st].map(k => k ? C[k] : 0); let X = 2;
  for (const g of gs) { smooth((x, y) => x < 0 || y < 0 || x > 15 || y > 13 ? 0 : g[y + 1] >> x & 1, 16, 14, (x, y, v) => { const o = (y + 1) * W + X + x; if (v && X + x + 1 < W && y < H - 1) m[o] = m[o + 1] = 1 }); X += g[0] * 2 }
  const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && m[y * W + x], ed = (x, y) => on(x, y) || c[4] && (on(x, y - 1) || on(x, y - 2));
  let l = W, r = 0; for (let i = 0; i < m.length; i++) if (m[i]) { l = Math.min(l, i % W); r = Math.max(r, i % W) } // 只留有笔画的那一段，好对正中（感叹号右边是空的）
  return D.make(n, r - l + 5, H, p => { for (let y = 0; y < H; y++) for (let x = l - 2; x < r + 3; x++) { let c1 = 0; if (on(x, y)) c1 = !on(x, y - 1) ? c[1] : !on(x, y + 1) ? c[3] : y > 16 || y > 12 && (x + y) % 2 ? c[2] : c[0]; else if (ed(x, y)) c1 = c[4]; else if (c[5]) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (ed(x + i, y + j)) c1 = c[5]; if (c1) p(x - l + 2, y, c1) } });
}
const big = (s, x, y, st) => { const n = bigImg(s, st), w = D.mas(n).w; pin(n, rd(x - w / 2), rd(y)); return w }; // 正中对准 x，上边对准 y，高 27 格

// 折行：不把词拆开，标点跟着前面的字；行数最少，尽量断在标点后头，其次断在“就、也、都”前头。even＝几行尽量一样长（居中的短句用）。算过的记住
const KEEP = '梅花A 黑桃A 蓝线 橙线 炮仗的 炮仗 名单上 拖回来 抬回来 加起来 放过去的 那么多点 那一路 那路 一张 一路 一条 一个数 一个 一点 一份 一样的 一样 一回合 一回 两点 两个 两路 几张 他的 替他死 最小的 更小的 多一点 升两点 升一点 多升一点 手里 自己的 自己 对面 死的时候 头一回 每有 每回合 当回合 下回合 回合 上场的 场上 最能打的 多摸一张 点数 花色的 花色 死不算 下去 歇着 不挨打 少挨 多砍 每次 砍死了 砍不死 砍倒 要砍倒才算 咬死 本事 身边 黑漆 皇冠 牌堆 单独 先出手 没人的 没人 力气 零头 也算 才算 都算 还活着 还站着 打赢了 打完 累掉 这场 没了 旁边 扔火里 谁也不服谁 吃完 吃牌 最多四张 最多 马上 别攥着 就拖回手里 就拖回来 也抬回来 他每回合 后上场的 颜色 连号 开头 小兵 永远 冲进 倒下不死 倒下不算死 倒下 不死 不算死 回到 回去 黑的当♠ 红的当♥ 黑的 红的 同花色的 同花色 同花 顺子 对砍 开局 左右都没人的 左右 活着 站着 只有 那么 名单 挨着的 差两点 差一点 先站的 那张 叠着的 叠在 多那么多 再砍 替他 站一路 去哪儿'.split(' ').sort((a, b) => b.length - a.length).join('|');
const WORDS = new RegExp('(?:像 )?\\d(?:、\\d)+(?: 也算)?|老K[♠♥♣♦]?|[♠♥♣♦]?(?:每|多砍|少挨|打完回|各挨|累掉|对面) \\d+ [点张]|\\d+ [点张路个次]|' + KEEP + '|[A-Za-z0-9]+|.', 'gu'), LN = new Map(), DOT = '，。！？、：；）”';
const TAIL = '不没被把就也都才再还最每一两三四五几多少能会要先和在是替当同那这只各谁往对回救拿派砍咬去', HEAD = '了着的过里上下时们张点个路回次号死倒完来一', JOIN = '就也都才再还像'; // 一行别停在这些字上；下一行别拿这些字开头；没标点时最好断在这些字前头
function lines(s, w, even) {
  const k = s + w + (even ? 'e' : ''); if (LN.has(k)) return LN.get(k);
  const a = []; for (const q of s.match(WORDS)) { if (a.length && DOT.includes(q)) a[a.length - 1] += q; else a.push(q) }
  const n = a.length, B = [[0, 0, -1]]; // B[i]＝前 i 截排好：[几行, 难看多少, 上一刀在哪]
  for (let i = 1; i <= n; i++) {
    const z = a.slice(0, i).join('').trimEnd().slice(-1), y = a.slice(i).join('').trimStart()[0], cut = i === n || DOT.includes(z) ? 0 : (even ? 60 : 45) + (TAIL.includes(z) || HEAD.includes(y) ? 90 : 0) - (JOIN.includes(y) ? 20 : 0); let t = '';
    for (let j = i - 1; j >= 0; j--) { t = a[j] + t; const dot = DOT.includes(t[t.length - 1]), r = D.tw(t.trim()) - (dot && !even ? 7 : 0); if (r > w && j < i - 1) break; const e = (w - r) / 12, last = i === n, q = [B[j][0] + 1, B[j][1] + (last && !even ? (r < 32 ? 14 : 0) : e * e * (even ? 1 : .5)) + cut, j]; if (!B[i] || q[0] < B[i][0] || q[0] === B[i][0] && q[1] < B[i][1]) B[i] = q } }
  const o = []; for (let i = n; i > 0; i = B[i][2]) o.unshift(a.slice(B[i][2], i).join('').trim()); LN.set(k, o); return o;
}

// ---- 牌子 ----
// 黑漆描金的牌子：实底，后面的东西一点不透
function plate(x, y, w, h, o = {}) {
  x = rd(x); y = rd(y); w = rd(w); h = rd(h); const e = C[o.e || 'g0'], hi = C[o.hi || 'g1'], c = C[o.c || 'dk'], q = (d, k) => { D.rect(x + d + 2, y + d, w - d * 2 - 4, h - d * 2, k, 1); D.rect(x + d + 1, y + d + 1, w - d * 2 - 2, h - d * 2 - 2, k, 1); D.rect(x + d, y + d + 2, w - d * 2, h - d * 2 - 4, k, 1) };
  q(0, C.blk); q(1, e); D.rect(x + 3, y + 1, w - 6, 1, hi, 1); q(2, c); for (const [a, b] of [[4, 4], [w - 5, 4], [4, h - 5], [w - 5, h - 5]]) D.px(x + a, y + b, e, 1);
}
// 木牌子：一块旧木板，两颗铜钉
const wood = (w, h) => D.make('scwood' + w + '_' + h, w, h, p => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = Math.min(x, w - 1 - x), b = Math.min(y, h - 1 - y); if (a + b < 1) continue; p(x, y, a === 0 || b === 0 || a + b === 2 ? C.ink : y === 1 ? C.w2 : y === h - 2 ? C.w0 : x === 1 ? C.w2 : x === w - 2 ? C.wl2 : S.hash(Math.floor((x + S.hash(y) * 11) / 9) + y * 131) > .8 ? C.wl2 : C.w1) } for (const x of [4, w - 5]) { p(x, 4, C.g1); p(x, 5, C.w0) } });
// 挂在上头的小木牌：头一行黄字，底下几行小字。cx＝牌子正中，right＝挂右上角，都不给就挂左上角
function sign(a, ls = [], o = {}) {
  const w = Math.max(D.tw(a), ...ls.map(l => D.tw(l))) + 18, h = 20 + (ls.length && ls.length * 13 + 2), x = o.cx != null ? rd(o.cx - w / 2) : o.right ? M().L.W - 6 - w : 6, y = 6;
  for (const k of [8, w - 10]) for (let j = 0; j < y + 1; j++) D.rect(x + k, j, 2, 1, j & 2 ? C.w3 : C.pe, 1);
  pin(wood(w, h), x, y); D.text(a, x + w / 2, y + 4, C.g2, C.ink, 1, .5); ls.forEach((l, i) => D.text(l, x + w / 2, y + 19 + i * 13, C.p1, C.ink, 1, .5)); return y + h;
}
// 顶上的话：竖屏一条横幅 (a 大字，b 小字)；横屏挂一块刚好包住字的木牌，不挡后墙、月亮和蜡烛。ls＝横屏用的短句，a2＝横屏用的短标题
function head(a, b, ls, o = {}) {
  const L = M().L; if (!L.tall) return sign(o.a2 || a, ls, o); const h = b ? 32 : 19;
  D.rect(0, 0, L.W, h, C.blk, 1); D.rect(0, h, L.W, 1, C.g0, 1); D.rect(0, h + 2, L.W, 1, C.ln, 1); D.text(a, L.W / 2, 3, C.yel, 0, 1, .5); if (b) Array.isArray(b) ? seg(b, L.W / 2, 17) : D.text(b, L.W / 2, 17, C.gry, 0, 1, .5); return h + 3;
}
// 一行里换几种颜色的字
const segW = ls => ls.reduce((n, s) => n + D.tw(s[0]), 0), seg = (ls, x, y, al = .5) => { let X = rd(x - segW(ls) * al); for (const s of ls) { D.text(s[0], X, y, s[1], C.blk); X += D.tw(s[0]) } };
// 给几种长短的写法，挑摆得下的最长那种
const fitting = (ls, w = M().L.W - 14) => ls.find(l => segW(l) <= w) || ls[ls.length - 1];
// 一行字垫一条实底，长短跟着字走
const chalk = (ls, x, y) => { const w = segW(ls) + 14; UI.panel(rd(x - w / 2), y - 3, w, 18, { c: C.blk }); seg(ls, x, y) };
const tallOf = r => S.LEG[S.size(r)] + S.BH[S.size(r)] + (r === 13 ? 22 : r > 10 ? 18 : 16);
const arrow = (x, y) => { y += Math.sin(t * 8) > 0 ? 1 : 0; for (let j = 0; j < 5; j++) D.rect(x - 5 + j, y + j, 11 - j * 2, 1, C.blk, 1); for (let j = 0; j < 4; j++) D.rect(x - 4 + j, y + j, 9 - j * 2, 1, C.yel, 1) };
// n 个人在五条路上怎么站：双数就空出正中间
const STAND = [[], [2], [1, 3], [1, 2, 3], [0, 1, 3, 4], [0, 1, 2, 3, 4]];
const byRank = (a, b) => a.r - b.r || a.s - b.s || a.id - b.id;

// ---- 小牌：14×19，名册和换规矩用 ----
UI.mini = (c, x, y, o = {}) => {
  const n = 'mini' + c.r + '_' + c.s + '_' + (c.t ? 1 : 0); if (!D.has(n)) D.make(n, 14, 19, p => {
    const k = c.r === 13; for (let j = 0; j < 19; j++) for (let i = 0; i < 14; i++) { const a = Math.min(i, 13 - i), b = Math.min(j, 18 - j); if (a + b === 0) continue; p(i, j, a === 0 || b === 0 ? C.ink : a === 1 || b === 1 ? (k ? C.g1 : i === 1 || j === 1 ? C.p2 : C.p0) : C.p1) }
    const put = (m, x, y, col) => { m = D.mas(m); for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) { const e = m.d[j * m.w + i]; if (e) p(x + i, y + j, col || e) } }, s = S.str(c.r); put(s === '10' ? 'nT' : 'n' + s, 2, 2, C[S.DARK[c.s]]); put('sip' + c.s, 7, 12); if (c.t) { p(10, 3, C.red); p(11, 3, C.red); p(10, 4, C.red); p(11, 4, C.red) }
  });
  const up = o.sel ? 3 : 0; if (o.sel) { D.rect(x - 1, y - up, 16, 19, C.yel, 1); D.rect(x, y - up - 1, 14, 21, C.yel, 1) } pin(n, x, y - up, { map: o.dead ? TORN : o.off ? DIM : null });
};
// 牌抽走了留下的空格
const hole = (x, y) => { D.box(x, y, 14, 19, C.dk, C.blk); D.rect(x + 2, y + 1, 10, 1, C.blk, 1); D.rect(x + 1, y + 17, 12, 1, C.dk2, 1) };
// 一条规矩：左边一格图标，右边名字和说明。cost 不给就不写价钱
const ruleH = (id, w) => 21 + lines(R.RULE[id].text, w - 41).length * 12;
function ruleStrip(id, x, y, w, o = {}) {
  const q = R.RULE[id], h = ruleH(id, w) - 2; if (o.on) { D.rect(x - 1, y - 2, w + 2, h + 4, C.yel, 1); D.rect(x - 2, y - 1, w + 4, h + 2, C.yel, 1) } UI.paper(x, y, w, h);
  D.rect(x + 3, y + 3, 23, h - 6, C.w1, 1); D.rect(x + 4, y + 4, 21, h - 8, o.on ? C.c0 : C.r0, 1); D.spr('rule' + id, x + 14, y + rd(h / 2) + 7, { top: 1, ax: 6 });
  D.text(q.name, x + 31, y + 3, C.c1, 0); if (o.tag) D.text(o.tag, x + 35 + D.tw(q.name), y + 3, C.pe, 0); lines(q.text, w - 41).forEach((l, i) => D.text(l, x + 31, y + 16 + i * 12, C.ink, 0));
  if (o.cost) { const s = q.cost + ' 点牌', tw = D.tw(s); D.rect(x + w - tw - 9, y + 1, tw + 7, 14, C.ink, 1); D.rect(x + w - tw - 8, y + 2, tw + 5, 12, o.on ? C.c1 : C.w2, 1); D.text(s, x + w - tw - 5, y + 2, C.g2, 0) }
}

// ==================== 一局从头到尾 ====================
const Flow = root.Flow = {
  fresh() { M().run = R.newRun(Math.random() * 4294967296 >>> 0, { first: !Store().get('done1', 0) }); Flow.go() },
  // 存档可能是老版本留下的、缺了东西的：能补就补上，补不了就当没有
  saved() {
    const r = Store().get('run', null), ok = c => c && c.r >= 2 && c.r <= 13 && [0, 1, 2, 3].includes(c.s) && c.id != null, has = Array.isArray;
    if (!r || !has(r.cards) || ![0, 1, 2, 3].includes(r.f) || !['fight', 'loot', 'camp', 'end'].includes(r.stage)) return null;
    r.cards = r.cards.filter(ok); if (!r.cards.some(c => c.r === 13)) return null;
    for (const k of ['dead', 'loot']) r[k] = has(r[k]) ? r[k].filter(ok) : []; r.dead = r.dead.filter(d => T.FIGHT[d.f]); r.rules = has(r.rules) ? r.rules.filter(i => R.RULE[i]) : []; r.stat = r.stat && typeof r.stat === 'object' ? r.stat : {}; r.seed = r.seed >>> 0;
    if (r.after) r.after = has(r.after.ups) && has(r.after.dead) ? { ups: r.after.ups.filter(u => r.cards.some(c => c.id === u.id)), dead: r.after.dead.filter(ok) } : null;
    return r.stage !== 'end' || r.won && !r.nocrown && R.heirs(r).length ? r : null; // 打赢了还没加冕的也接得上
  },
  go() { const r = M().run; if (r.stage === 'loot' && !r.after && (!R.picks(r) || !R.offer(r).length)) R.next(r); Store().set('run', r); M().go(r.stage === 'fight' ? Scr.fight : r.stage === 'loot' ? (r.after ? Scr.after : Scr.loot) : r.stage === 'camp' ? Scr.camp : !r.won ? Scr.lose : !r.nocrown && R.heirs(r).length ? Scr.crown : Scr.end, r) }, // 最后一场不抓俘虏，收拾完直接加冕
  done(how, B) {
    const r = M().run, q = R.finish(r, B); r.after = how === 'won' ? { ups: q.ups, dead: q.dead } : null; r.where = B.rnd; if (how === 'won') Store().set('done1', 1);
    const b = Store().get('best', { f: 0, wins: 0, dead: 99 }); b.f = Math.max(b.f, r.f + (how === 'won' ? 1 : 0)); if (r.won) { b.wins++; b.dead = Math.min(b.dead, fell(r)) } Store().set('best', b); Flow.go();
  },
};
const fell = r => r.dead.filter(d => d.how !== 'fire').length; // 死了几张：自己扔进火里的不算
const Scr = root.Screens = {};
Scr.fight = { scene: r => r.f, start(r) { t = 0; root.Battle.start(r, Flow.done) }, tick: dt => root.Battle.tick(dt), draw: () => root.Battle.draw(), down: (x, y, k) => root.Battle.down(x, y, k), move: (x, y, on) => root.Battle.move(x, y, on), up: (x, y) => root.Battle.up(x, y), fit: () => root.Battle.fit(), key: k => root.Battle.key(k) };

// ==================== 开头 ====================
const BOAST = ['谁敢动我脑袋？', '受伤了？来，绑一绑。', '天塌下来，我扛着。', '发牌，发牌！手痒了。'];
const LAND = i => .5 + i * .13; // 标题第 i 个字几时砸到桌上，第四个是皇冠
Scr.title = screen({
  scene: () => 0,
  start() { enter(); music('title'); this.sv = Flow.saved(); this.best = Store().get('best', null); this.k = [0, 0, 0, 0].map(() => ({ up: 0 })); this.say = null; this.hit = 0; this.sure = 0; this.cu = -1 },
  run(dt) {
    while (this.hit < 5 && t > LAND(this.hit)) { F.shake(this.hit === 4 ? 4 : 2); if (this.hit === 4 && this.gem) F.star(this.gem[0], this.gem[1], 22); this.hit++ }
    if (this.sure > 0) this.sure -= dt; if (this.say && (this.say.t += dt) > 2.4) this.say = null; if (t > 1.4 && Math.random() < dt * .5) { const a = this.k[Math.random() * 4 | 0]; if (!a.up) { a.up = 6; F.to(a, { up: 0 }, .35, 'bounce') } }
  },
  main() { return this.sv && this.cu !== 1 ? 'cont' : 'new' },
  key(k) { if (this.sv && k.startsWith('Arrow')) { this.cu = this.cu === 1 ? 0 : k === 'ArrowLeft' ? 0 : 1; play('sel') } else if ((k === 'Enter' || k === ' ')) this.act(this.main()) }, // 有存档时，方向键在两个按钮之间换
  act(id, d) { if (id === 'new') { if (this.sure > SURE) return; if (this.sv && !(this.sure > 0)) { this.sure = 2.6; play('sel'); return } play('go'); Flow.fresh() } else if (id === 'cont') { play('go'); M().run = this.sv; Flow.go() } else if (id === 'help') M().help(); else if (id === 'mute') M().mute(); else if (id.startsWith('k')) { const s = +id[1]; this.say = { s, t: 0 }; this.k[s].up = 12; F.to(this.k[s], { up: 0 }, .4, 'bounce'); play('stand', { p: 1 - s * .06 }) } },
  draw() {
    const L = field(), W = L.W, H = L.H, tall = L.tall, y0 = L.ourY, kx = s => L.lx[[0, 1, 3, 4][s]], fy = L.backY + (tall ? 12 : 9), bw = tall ? Math.min(30, W / 9.4) : 32;
    for (let i = 0; i < 9; i++) { const x = W / 2 + (i - 4) * bw + ((i * 37) % 7) - 3, r = [4, 8, 3, 10, 6, 9, 2, 7, 5][i], q = S.draw({ r, foe: 1, id: i * 3 + 1 }, rd(x), fy + (i % 3) * 5, { t, walk: 5 }); if (q.fire) { S.flame(q.fire[0], q.fire[1], t + i, 1); fires.push(q.fire) } }
    for (let s = 0; s < 4; s++) { const x = kx(s), u = cl((t - .15 - s * .1) * 3, 0, 1), up = this.k[s].up + (1 - F.EASE.bounce(u)) * 60; if (u > 0) S.draw({ r: 13, s, id: s }, x, y0, { t, up, face: this.say && this.say.s === s ? 'fierce' : '' }); UI.area('k' + s, x - 20, y0 - 50, 40, 54) }
    // 下半屏从上往下：标题、一句话、按钮、最好的一次。屏幕高就松快点，矮就用小一号的字
    const b = this.best, sv = this.sv, tip = b && (b.f || b.wins) ? (b.wins ? '打过第一章 ' + b.wins + ' 次，最少死 ' + b.dead + ' 张' : '最远打到' + T.FIGHT[Math.min(3, b.f)].h) : '';
    const rest = H - L.plateY, bigger = W >= 202 && rest >= (tall ? 152 : 138), k = bigger ? 'logo' : 'logos', lh = LOGO[k].h, two = tall && (rest >= 178 || W < 246), sh = two ? 34 : 14;
    let ly, sy, by, bh;
    if (tall) { bh = rest < 140 ? 28 : 30; const ex = Math.max(0, rest - 10 - lh - 5 - sh - 6 - bh - (tip ? 19 : 4)); ly = L.plateY + 10 + Math.min(24, ex * .34); sy = ly + lh + 5 + Math.min(9, ex * .14); by = sy + sh + 6 + Math.min(24, ex * .3) }
    else { bh = H < 256 ? 24 : H < 300 ? 26 : 28; by = H - bh - 5; ly = L.plateY + (bigger ? cl(rest - 128, 8, 20) : cl(rest - 96, 5, 16)); sy = (ly + lh + by) / 2 - 6 }
    ly = rd(ly); sy = rd(sy); by = rd(by);
    lamp(); for (const f of fires) D.glow(f[0], f[1], 26, 180); fires.length = 0; D.glow(W / 2, ly + lh / 2, 128, 120, .55);
    this.gem = logo(W / 2, ly, k);
    if (t > .75) { const a = '打出去的牌站起来当兵', z = '死了，就永远少一张'; if (two) { D.text(a, W / 2, sy, C.wht, C.blk, 1, .5); ribbon(z, W / 2, sy + 16) } else if (by - ly - lh > 25) ribbon(a + '，死了就永远少一张', W / 2, sy - 2); else D.text(a + '，死了就永远少一张', W / 2, sy, C.wht, C.blk, 1, .5) }
    if (this.say) { const w = Math.min(W - 16, D.tw(BOAST[this.say.s]) + 14), x = kx(this.say.s); UI.bubble(BOAST[this.say.s], cl(rd(x - w / 2), 4, W - w - 4), y0 - 80, w, x) }
    if (sv) { const a = tall && W < 214 ? 112 : 124, z = tall ? 66 : 80, x = rd((W - a - z - 8) / 2); if (this.cu >= 0) { const [X, Y, w, h] = this.cu ? [x + a + 8, by + 3, z, bh - 6] : [x, by, a, bh]; D.rect(X - 2, Y - 1, w + 4, h + 5, C.yel, 1); D.rect(X - 1, Y - 2, w + 2, h + 7, C.yel, 1) } UI.button('cont', x, by, a, bh, sv.stage === 'end' ? '去加冕' : '接着打·' + T.FIGHT[sv.f].h, { glow: 1 }); UI.button('new', x + a + 8, by + 3, z, bh - 6, this.sure > 0 ? '真重来？' : '重新来', this.sure > 0 ? {} : { kind: 'dark' }) } else UI.button('new', W / 2 - 60, by, 120, bh, '开打', { glow: 1 });
    if (tip) { if (tall) D.text(tip, W / 2, Math.min(H - 14, by + bh + 7), C.p0, C.blk, 1, .5); else tip.split('，').forEach((l, i, a) => D.text(l, 8, H - 15 - (a.length - 1 - i) * 14, C.p0, C.blk)) }
    UI.icons(W - 38, 4);
  },
});
// 大字标题“老K别死”：art-src/big.js 里一格一格画的，两号大小。at＝每个字的左上角，最后一个是扣在 K 上的皇冠
const LOGO = { logo: { w: 199, h: 61, at: [[-3, -3], [48, -1], [93, -2], [146, -3], [49, -24]] }, logos: { w: 161, h: 50, at: [[-3, -3], [38, -1], [75, -2], [118, -3], [39, -19]] } };
const SHINE = D.swap({ g2: 'wht', yel: 'l3', g1: 'g2', or2: 'yel', di: 'or2', l3: 'wht', w1: 'w2', w0: 'w1', xr5: 'wht', xr4: 'xr5', c2: 'xr5', red: 'xr4', he: 'c2', c1: 'red', c0: 'c1', dred: 'c1', xr0: 'c0' });
function logo(cx, y, k) {
  const q = LOGO[k], g = M().L.W < 212 && k === 'logo' ? 1 : 0, X = rd(cx - (q.w - g * 3) / 2), kick = t % 5.4 - 4.9, hop = kick > 0 ? rd(Math.sin(kick * 6.28) * 5) : 0; let gem;
  q.at.forEach(([dx, dy], i) => {
    const u = cl(1 - (LAND(i) - t) / .24, 0, 1), v = t - LAND(i); if (u <= 0) return; // 从上头砸下来，弹一下，然后一直轻轻晃
    const up = u < 1 ? (1 - u * u) * 110 : v < .2 ? Math.sin(v / .2 * 3.14) * 5 : i === 4 ? hop : 0, sway = v > .5 ? Math.sin((i === 4 ? 1 : i) * 1.4 + t * 2.1) * 1.2 : 0;
    const x = X + dx - g * (i === 4 ? 1 : i), yy = rd(y + dy + sway) - rd(up); pin(k + i, x, yy, { sc: 4 }); if (i === 4) gem = [x + D.mas(k + 4).w * 2, yy + 12];
  });
  // 隔几秒一道亮光斜着扫过去
  const s = (t - 1.7) % 4.6; if (s > 0 && s < .75) { const { T: P } = D.raw(), W = D.W, x0 = X - 34 + (q.w + 74) * s / .75, y0 = y - 24, y1 = Math.min(D.H, y + q.h); for (let j = Math.max(0, y0); j < y1; j++) { const a = rd(x0 - (j - y0) * .55); for (let i = 0; i < 15; i++) { if (i > 9 && i < 13) continue; const x = a + i; if (x >= 0 && x < W) { const o = j * W + x; P[o] = SHINE[P[o]] } } } }
  return gem;
}
// 红绸带：两头折到后面
const ribbon = (s, x, y) => { const w = D.tw(s) + 40; pin(D.make('scrib' + w, w, 22, p => { for (let y = 0; y < 22; y++) for (let x = 0; x < w; x++) { const e = Math.min(x, w - 1 - x), j = y - 5; if (e < 14 && j >= 0 && j < 17) { const v = Math.abs(j - 8), n = Math.max(0, 6 - rd(v * .75)); if (e >= n) p(x, y, e === n || e < n + 1 || j === 0 || j === 16 ? C.ink : e > 9 && j > 0 ? C.xr0 : j === 1 ? C.c1 : C.c0) } if (e >= 9 && y < 17) p(x, y, e === 9 || y === 0 || y === 16 ? C.ink : y === 1 ? C.c2 : y === 15 ? C.c0 : C.c1) } }), rd(x - w / 2), y); D.text(s, x, y + 3, C.p2, 0, 1, .5) };
UI.icons = (x, y) => { const box = (x, id) => { D.rect(x, y, 15, 15, C.blk, 1); D.rect(x + 1, y + 1, 13, 13, UI.downId === id ? C.ln : C.dk2, 1); UI.area(id, x, y, 15, 15, 4) }; box(x, 'help'); D.text('?', x + 5, y + 1, C.yel, 0); x += 18; box(x, 'mute'); D.rect(x + 3, y + 6, 2, 4, C.wht, 1); D.rect(x + 5, y + 5, 1, 6, C.wht, 1); D.rect(x + 6, y + 4, 1, 8, C.wht, 1); if (M().muted) { D.line(x + 9, y + 5, x + 12, y + 10, 1, C.red, 1); D.line(x + 12, y + 5, x + 9, y + 10, 1, C.red, 1) } else { D.rect(x + 9, y + 6, 1, 4, C.wht, 1); D.rect(x + 11, y + 4, 1, 8, C.wht, 1) } };

// ==================== 收拾战场：谁升点、谁没了 ====================
Scr.after = screen({
  scene: r => r.f,
  start(r) {
    enter(); music('win'); this.r = r; const by = id => r.cards.find(c => c.id === id); this.ups = r.after.ups.slice().sort((a, b) => a.to - b.to || a.from - b.from).map(u => ({ c: { ...by(u.id), r: u.from, up: (by(u.id).up || 0) - (u.to - u.from) }, from: u.from, to: u.to, up: 40, a: 0 })); this.dead = r.after.dead.slice().sort(byRank);
    // 没人升点：活下来的站出来高兴一下，老K 在前，最多五个
    this.crew = this.ups.length ? [] : r.cards.slice().sort((a, b) => b.r - a.r || a.s - b.s).slice(0, 5).map(c => ({ c, up: 40, a: 0 })); this.ok = 0; seq.go(this.roll());
  },
  * roll() {
    const all = this.ups.concat(this.crew), tot = this.ups.reduce((s, u) => s + u.to - u.from, 0), gap = Math.min(.3, 3.6 / tot); yield .25; for (const u of all) { u.a = 1; F.to(u, { up: 0 }, .22, 'in'); play('stand'); yield Math.min(.07, .8 / all.length) } yield .3; for (const u of this.crew) u.new = 1;
    for (const u of this.ups) { for (let k = u.from + 1; k <= u.to; k++) { u.c.r = k; u.c.up++; u.up = 14; u.new = 1; F.to(u, { up: 0 }, .32, 'bounce'); play('up', { i: k - u.from }); F.star(u.x, u.y - 26, 12); F.text('+1', u.x + 12, u.y - 34, C.yel, { num: 1 }); yield gap } } this.ok = 1;
  },
  run(dt) { if (this.crew.length && this.ok && Math.random() < dt * 2.4) { const u = F.pick(this.crew); F.star(u.x + F.rnd(-12, 12), u.y - 44, 4) } },
  main() { return 'go' }, act(id) { if (id === 'go') { if (!this.ok) { seq.stop(); for (const u of this.ups.concat(this.crew)) { F.kill(u); u.a = u.new = 1; u.up = 0; if (u.to) { u.c.up += u.to - u.c.r; u.c.r = u.to } } this.ok = 1; return } play('ok'); delete this.r.after; Flow.go() } },
  draw() {
    const r = this.r, L = field(), W = L.W, tall = L.tall, n = this.ups.length, m = this.crew.length;
    // 升点的：十个以内站在圈里，前后两排；再多就肩并肩挤成两排，脚下只写加了几点
    const mob = n > 10, per = mob ? Math.ceil(n / 2) : 5, step = (L.lx[4] - L.lx[0] + L.lw * .2) / (per - 1), back = L.ourY - L.foeY;
    this.ups.forEach((u, k) => { const row = Math.floor(k / per), i = k % per, m = Math.min(per, n - row * per); u.x = mob ? rd(L.lx[2] + (i - (m - 1) / 2) * step) : L.lx[STAND[m][i]]; u.y = L.ourY - row * back - (mob ? (i % 2) * 6 : 0) });
    this.ups.slice().sort((a, b) => a.y - b.y).forEach(u => { if (u.a) S.draw(u.c, u.x, u.y, { t, up: u.up, face: u.new ? 'happy' : '' }) });
    this.crew.forEach((u, k) => { u.x = L.lx[STAND[m][k]]; u.y = L.ourY; if (u.a) S.draw(u.c, u.x, u.y, { t, up: u.new ? Math.abs(Math.sin(t * 4.6 + k * 1.3)) * 6 : u.up, arm: u.new ? Math.sin(t * 4.6 + k * 1.3) * .22 : 0, face: 'happy' }) });
    lamp(); this.ups.forEach(u => { if (!u.a || mob && !u.new) return; const Y = u.y + (u.y < L.ourY - 20 && back < 56 ? 1 : 4); if (mob) { const s = '+' + (u.c.r - u.from); S.digits(s, u.x - (S.numW(s) >> 1), Y, C.yel, C.ink) } else D.text(S.str(u.from) + '→' + S.str(u.to), u.x, Y, u.new ? C.yel : C.gry, C.blk, 1, .5) });
    const one = r.rules.includes(7), k = one ? '砍倒一个' : '砍倒两个'; head(r.won ? '梅花A 砍倒了！' : '这一场打赢了', r.won ? 0 : n ? k + (one ? '升两点' : '升一点') + '，多砍多升' : k + '、自己还活着，才升点', n ? [k + '还活着，', '就升点，多砍多升'] : ['没人升点：' + k.slice(0, 2), k.slice(2) + '还活着，才升']);
    const d = this.dead, by = L.H - 34, s = [['撕掉 ', C.gry], [String(d.length), C.hl], [' 张，永远没了', C.gry]], h = tall ? 67 : 61, y = rd((L.plateY + 3 + by - h) / 2);
    if (d.length) { const w = tall ? W - 8 : Math.min(W - 16, Math.max(segW(s) + 60, d.length * 30 + 26)), gp = d.length > 1 ? Math.min(30, (w - 46) / (d.length - 1)) : 0, x = rd((W - w) / 2), q = segW(s) / 2 + 12; plate(x, y, w, h, { e: 'ln', hi: 'n4' }); seg(s, W / 2, y + 5); for (const k of [-1, 1]) D.spr('skull', W / 2 + k * q, y + 15, { top: 1, map: DIM }); d.forEach((c, k) => torn(c, rd(W / 2 + (k - (d.length - 1) / 2) * gp), y + h - 4, k < d.length - 1 ? gp : 28)) }
    else { const w = tall ? W - 8 : 208; plate(rd((W - w) / 2), y, w, h); big('一张都没死！', W / 2, y + rd(h / 2) - 24, 'grn'); D.text('一个不少，全都回来了。', W / 2, y + rd(h / 2) + 9, C.p0, C.blk, 1, .5) }
    F.drawText(); UI.button('go', W / 2 - 56, by, 112, 26, !this.ok ? '点一下快进' : R.picks(r) ? '看看俘虏' : '接着走', { glow: this.ok });
  },
});

// ==================== 抓俘虏：洗掉黑漆才看见花色和本事 ====================
Scr.loot = screen({
  scene: r => r.f,
  start(r) { enter(); music('camp'); this.r = r; this.n = 0; this.deal() },
  deal() { const r = this.r; this.o = R.offer(r).map(c => ({ c, clean: 0, up: 0, dx: 0, sx: 1, walk: 0 })); this.sel = -1; this.ok = 0; this.got = 0; this.bk = null; const mine = r.cards.filter(c => r.loot.some(q => q.id === c.id)).length; this.left = cl(R.picks(r) - mine, 1, 4); this.no = mine; seq.go(this.wash()) },
  pos(k) { const L = M().L; return [L.lx[[0, 2, 4][k]], L.ourY] }, // 站在圈里：一、三、五路
  down(x, y) { if (this.ok || t < .5) { const h = UI.at(x, y); if (h) UI.press(h.id); return } this.skip() },
  skip() { seq.stop(); this.bk = null; for (const q of this.o) { F.kill(q); q.clean = q.sx = 1; q.up = 0 } play('wash'); this.ok = 1 }, // 洗到一半点一下，就全洗完
  key(k) { const n = this.o.length, go = k === 'Enter' || k === ' '; if (this.got) return; if (!this.ok) { if (go && t >= .5) this.skip(); return } if (go) { if (this.sel >= 0) this.act('take') } else { const i = step(k, this.sel, n); if (i >= 0) this.act('p' + i) } },
  plain(c) { const top = Math.max(0, ...this.r.cards.filter(q => q.r < 13).map(q => q.r)); return c.r > top && this.o.every(q => q.c.r <= c.r) ? '没本事，兵里数他大' : c.r > 8 ? '没本事，力气不小' : '没本事，就是个兵' },
  * wash() { yield .4; for (let k = 0; k < this.o.length; k++) { const q = this.o[k], [x, y] = this.pos(k), b = this.bk = { x: x - 4, y: y - 58, rot: 0 }; F.to(b, { rot: 2.1 }, .2, 'in'); yield .14; play('wash', { i: k }); for (let j = 0; j < 5; j++) { for (let i = 0; i < 9; i++) F.add({ x: x + F.rnd(-9, 9), y: y - 48 + F.rnd(-3, 3), vx: F.rnd(-12, 12), vy: F.rnd(40, 90), g: 420, dr: .4, d: F.rnd(.2, .34), c: F.pick([C.ice, C.b2, C.ice, C.b1]), w: 1, h: 3 }); yield .035 } for (let i = 0; i < 26; i++) F.add({ x: x + F.rnd(-10, 10), y: y - F.rnd(0, 26), vx: F.rnd(-80, 80), vy: F.rnd(-60, 10), g: 300, dr: 1.4, d: F.rnd(.25, .5), c: F.pick([C.ice, C.b1, C.r2, C.r1]), w: 2, h: 1 }); q.clean = 1; q.sx = 1.4; F.to(q, { sx: 1 }, .3, 'back'); q.up = 8; F.to(q, { up: 0 }, .3, 'bounce'); this.bk = null; if (q.c.t) { yield .1; F.star(x, y - 20, 14); F.text(R.TRAIT[q.c.t].name + '！', x, y - 40, C.yel, { d: 1 }); play('up', { i: 1, v: .7 }) } yield .22 } this.ok = 1 },
  main() { return this.sel >= 0 ? 'take' : null },
  act(id, d) { if (!this.ok || this.got) return; if (id === 'take' && this.sel >= 0) return this.pick(); if (id[0] === 'p') { const k = +id[1]; if (this.sel !== k) { this.sel = k; play('sel'); this.o[k].up = 5; F.to(this.o[k], { up: 0 }, .25, 'bounce') } } else if (id === 'all') M().wall() },
  pick() { this.got = 1; const q = this.o[this.sel], [x, y] = this.pos(this.sel); play('take'); q.up = 16; F.to(q, { up: 0 }, .4, 'bounce'); F.star(x, y - 20, 20); F.heart(x, y - 20, 4); F.text('归队！', x, y - 44, C.yel, { d: 1 }); this.o.forEach((p, k) => { if (k !== this.sel) { p.walk = 13; F.to(p, { dx: k < this.sel ? -M().L.W * .7 : M().L.W * .7 }, .7, 'in', .25) } }); after(.85, () => { R.take(this.r, q.c); if (this.r.stage === 'loot') { Store().set('run', this.r); this.deal() } else Flow.go() }) },
  draw() {
    const r = this.r, L = field(), W = L.W, tall = L.tall;
    this.o.forEach((q, k) => { const [x0, y] = this.pos(k), x = rd(x0 + q.dx), c = q.c; if (this.sel === k && !this.got) S.shadow(x, y, 20, 1); if (q.clean) S.draw(c, x, y, { t, up: q.up, sx: q.sx, walk: q.walk, face: this.sel === k ? 'happy' : q.walk ? 'scared' : '' }); else { S.draw({ r: c.r, foe: 1, id: c.id, k: 0 }, x, y, { t, face: 'hurt', nohand: 1 }); const h = S.BH[S.size(c.r)]; for (const j of [.35, .6]) D.line(x - 11, y - 4 - h * j + 1, x + 10, y - 4 - h * j - 1, 2, C.w4) } });
    lamp(); if (this.bk) D.spr('bucket', this.bk.x, this.bk.y, { rot: this.bk.rot, ay: 5, top: 1 });
    const pn = R.picks(r), z = pn > 1 ? '第' + '一二三四'[pn - this.left] + '个，共' + '一二三四'[pn - 1] + '个' : ''; const eat = Math.ceil(R.T.BOSS / (r.rules.includes(12) ? 8 : R.T.BITE)), nc = r.cards.length, few = [nc + '', nc < 10 ? C.hl : C.wht];
    // 顶上第二行：家里人少多抓了一个，先说这个；下一场是梅花A，就先给他打个招呼
    const [b, ls] = R.picks(r) > R.T.PICKS[r.f] && !this.no ? ['家里人少，这回多抓一个', ['家里人少，', '这回多抓一个']] : r.f === 2 ? [fitting([[['下一场梅花A，一回合吃 ' + eat + ' 张。家里 ', C.gry], few, [' 张', C.gry]], [['下一场梅花A。家里 ', C.gry], few, [' 张', C.gry]]]), ['下一场是梅花A，', '一回合吃 ' + eat + ' 张，', '家里有 ' + nc + ' 张']] : ['洗掉黑漆，才看得见花色和本事', ['洗掉黑漆才看得见', '花色和本事']];
    head('抓俘虏：' + (z || '三个里挑一个'), b, ls, { a2: '抓俘虏：' + (z || '三挑一') });
    // 每人脚底下一张纸：抬头是花色点数和本事，尖角指着他自己
    const pw = tall ? Math.min(90, Math.floor((W - 10) / 3), L.lw * 2 - 6) : Math.min(94, L.lw * 2 - 6), by = L.H - (tall ? L.H < 320 ? 36 : 44 : 33);
    this.o.forEach((q, k) => {
      if (!q.clean || q.walk) return; const [x, y] = this.pos(k), c = q.c, on = this.sel === k, X = cl(x - (pw >> 1), 2, W - 2 - pw), Y = y + (tall ? 20 : 16), ls = lines(c.t ? R.TRAIT[c.t].text : this.plain(c), pw - 4, 1), h = 23 + Math.max(2, ls.length) * 12, px = cl(x, X + 9, X + pw - 10), e = on ? C.yel : C.ink;
      if (on) { D.rect(X - 2, Y - 1, pw + 4, h + 2, C.yel, 1); D.rect(X - 1, Y - 2, pw + 2, h + 4, C.yel, 1); arrow(x, y - tallOf(c.r) - 8) }
      UI.paper(X, Y, pw, h); D.rect(X + 1, Y + 1, pw - 2, 16, C[S.DARK[c.s]], 1); D.rect(X + 2, Y + 1, pw - 4, 1, C[S.LITE[c.s]], 1); D.rect(X, Y + 17, pw, 1, C.ink, 1);
      for (let j = 0; j < 6; j++) { D.rect(px - j - 1, Y - 6 + j, j * 2 + 3, 1, e, 1); if (j > 1) D.rect(px - j + 1, Y - 6 + j, j * 2 - 1, 1, C[S.LITE[c.s]], 1) }
      const a = S.str(c.r), z = c.t ? R.TRAIT[c.t].name : '', zw = 15 + D.tw(a) + (z ? 5 + D.tw(z) : 0), zx = X + rd((pw - zw) / 2); D.text(T.SU[c.s], zx, Y + 3, C.wht, C.ink); D.text(a, zx + 15, Y + 3, C.wht, C.ink); D.text(z, zx + zw - D.tw(z), Y + 3, C.g2, C.ink); ls.forEach((l, i) => D.text(l, X + pw / 2, Y + 20 + i * 12, c.t ? C.ink : C.pe, 0, 1, .5)); UI.area('p' + k, X, y - 52, pw, Y + h - y + 54);
    });
    // 跟家里的牌搭不搭
    if (this.sel >= 0 && !this.got) {
      const c = this.o[this.sel].c, m = r.cards, same = m.filter(q => q.r === c.r).length, gap = r.rules.includes(0) ? 2 : 1, near = m.filter(q => m.some(w => { const [x, y, z] = [c.r, q.r, w.r].sort((a, b) => a - b); return y > x && z > y && y - x <= gap && z - y <= gap })).length, suit = m.filter(q => q.s === c.s || q.t === 4).length;
      const A = [[S.str(c.r) + ' 有 ', C.gry], [same + '', same ? C.yel : C.wht], [' 张', C.gry]], B = [[T.SU[c.s] + ' 有 ', C.gry], [suit + '', suit > 4 ? C.yel : C.wht], [' 张', C.gry]], N = [['能连号的 ', C.gry], [near + '', near > 3 ? C.yel : C.wht], [' 张', C.gry]], G = ['家里：', C.gry], q = ['，', C.gry];
      if (tall) chalk(fitting([[G, ...A, q, ...B, q, ...N], [G, ...A, q, ...B]]), W / 2, by - 22); else { const ls = [[['家里已经有', C.p0]], A, B, N], w = Math.max(...ls.map(segW)) + 15; plate(4, L.ourY - 58, w, 64); ls.forEach((l, i) => seg(l, 12, L.ourY - 53 + i * 14, 0)) }
    }
    const mw = Math.min(112, W - 108); F.drawText(); UI.button('take', W / 2 - mw / 2, by, mw, tall ? 28 : 26, this.sel >= 0 ? '带走 ' + T.SU[this.o[this.sel].c.s] + S.str(this.o[this.sel].c.r) : '点一个', { off: this.sel < 0 || this.got || !this.ok, glow: 1 }); UI.button('all', W - 48, by + (tall ? 4 : 2), 42, 22, '名册', { kind: 'dark' });
  },
});

// ==================== 拿牌换规矩：小丑和火堆 ====================
const JOKE = ['规矩是死的，牌是活的。烧几张活的，换一条死的？', '挑一条，再挑几张牌扔火里。烧了可就没了。', '嘿嘿，烧得好。规矩改了。', '不换？也行。火可不等人。', '排好队，一个一个往里跳。'];
// 换来的规矩：一张大纸牌，两道金框，图标画在放光的红底上。背面是牌背
const CW = 120, CH = 150;
const deal = (w, h, r) => { D.rect(r, 0, w - r * 2, h, C.ink, 1); D.rect(0, r, w, h - r * 2, C.ink, 1); D.rect(1, 1, w - 2, h - 2, C.ink, 1); D.rect(2, 1, w - 4, h - 2, C.p2, 1); D.rect(1, 2, w - 2, h - 4, C.p2, 1); D.rect(2, 2, w - 3, h - 4, C.p0, 1); D.rect(2, 2, w - 4, h - 4, C.p1, 1) };
const edge = (x, y, w, h, c) => { D.rect(x, y, w, 1, c, 1); D.rect(x, y + h - 1, w, 1, c, 1); D.rect(x, y, 1, h, c, 1); D.rect(x + w - 1, y, 1, h, c, 1) };
// 每条规矩的插画：拿牌兵现摆。(x,y)＝正中、脚底
const man = (r, s, x, y, o = {}) => S.draw({ r, s, id: r * 7 + s, ...o.c }, x, y, { t: 0, still: 1, top: 1, noshadow: 1, nohand: 1, ...o });
const ART13 = [
  // 断桥：4 和 6 中间空一格
  (x, y) => { D.rect(x - 46, y - 1, 92, 4, C.ink, 1); for (let i = -46; i < 46; i++) if (i < -22 || i > -5) D.rect(x + i, y, 1, 2, i % 6 ? C.w3 : C.w1, 1); for (const [i, h] of [[-23, 4], [-22, 2], [-5, 3], [-4, 5]]) D.rect(x + i, y - 1, 1, h, C.w2, 1); man(4, 0, x - 33, y); man(6, 1, x + 7, y, { face: 'happy' }); man(7, 2, x + 32, y) },
  // 拜把：手拉手
  (x, y) => { man(5, 0, x - 15, y, { face: 'happy' }); man(6, 1, x + 15, y, { face: 'happy' }); D.line(x - 7, y - 15, x + 7, y - 15, 3, C.ink, 1); D.line(x - 7, y - 15, x + 7, y - 15, 1, C.s1, 1); D.disc(x, y - 15, 2, C.ink, 1); D.disc(x, y - 15, 1, C.s1, 1) },
  // 红黑：两红一伙，两黑一伙
  (x, y) => { D.rect(x + 6, y - 5, 40, 7, C.n1, 1); D.rect(x + 6, y - 5, 40, 1, C.b1, 1); man(3, 1, x - 21, y, { face: 'happy' }); man(5, 3, x - 4, y, { face: 'happy' }); man(6, 0, x + 17, y, { face: 'happy' }); man(4, 2, x + 35, y, { face: 'happy' }) },
  // 哀兵：身边死了人，更狠
  (x, y) => { for (const [i, j] of [[-30, 14], [-17, 27], [19, 27], [32, 13]]) { D.spr('skull', x + i, y - j, { top: 1, map: GHOST }); for (let k = 0; k < 3; k++) D.rect(x + i - 2 + k * 2, y - j, 1, 3 + (k & 1) * 2, C.b1, 1) } man(6, 1, x, y, { nohand: 0, face: 'fierce', arm: -.35 }) },
  // 敢死：抱着个大炸弹
  (x, y) => { man(4, 3, x - 19, y, { face: 'fierce' }); D.spr(twice('rule4'), x + 12, y, { top: 1 }); D.spr('flame', x + 20, y - 21, { top: 1 }); D.line(x - 12, y - 13, x - 2, y - 13, 3, C.ink, 1); D.line(x - 12, y - 13, x - 2, y - 13, 1, C.s1, 1) },
  // 独苗：左右都空着
  (x, y) => { for (const k of [-1, 1]) D.ring(x + k * 31, y - 1, 11, 1, C.p0, 1, .36); man(7, 2, x, y, { nohand: 0, face: 'fierce', arm: -.3 }) },
  // 亲征：老K 自己上
  (x, y) => man(13, 0, x - 2, y, { nohand: 0, face: 'fierce', arm: .25 }),
  // 伯乐：一下蹿两截
  (x, y) => { man(9, 1, x, y, { nohand: 0, face: 'happy', arm: .3, c: { up: 3 } }); for (const k of [-33, 33]) for (const [d, c] of [[1, C.ink], [0, C.g1]]) for (const q of [0, 10]) for (let j = 0; j < 7; j++) for (const g of [-1, 1]) D.rect(x + k + g * j - d, y - 30 + q + j - d, 1 + d * 2, 4 + d * 2, c === C.g1 && !q ? C.yel : c, 1) },
  // 替身：小兵挡在老K 前头
  (x, y) => { man(13, 1, x + 13, y - 2, { face: 'scared' }); man(2, 2, x - 10, y + 1, { nohand: 0, face: 'fierce' }); D.spr('fork', x - 26, y - 15, { top: 1, rot: 1.57, ax: 3.5, ay: 10 }) },
  // 人海：一眼望不到头
  (x, y) => { [[4, 2], [5, 0], [6, 3], [5, 1], [4, 0]].forEach(([r, s], i) => man(r, s, x - 36 + i * 18, y - 9)); [[3, 1], [5, 2], [6, 0], [4, 3]].forEach(([r, s], i) => man(r, s, x - 27 + i * 18, y + 1, { face: 'happy' })) },
  // 铁桶：钻在桶里，谁也扎不动
  (x, y) => { man(9, 0, x, y - 2, { face: 'happy' }); D.spr(twice('rule10'), x, y, { top: 1 }); for (const k of [-1, 1]) { D.spr('fork', x + k * 24, y - 12, { top: 1, rot: -k * 1.2, ax: 3.5, ay: 10 }) } },
  // 军粮：吃饱了好打仗
  (x, y) => { man(5, 3, x - 28, y, { face: 'happy' }); man(8, 1, x + 29, y, { face: 'happy' }); for (const [r, s, a] of [[7, 0, -.35], [9, 1, .3]]) { UI.mini({ r, s }, -99, 0); D.spr('mini' + r + '_' + s + '_0', x + a * 22, y - 13, { top: 1, rot: a }) } D.spr(twice('rule11'), x, y, { top: 1 }) },
  // 绊马：一根绳子放倒一个
  (x, y) => { for (const k of [-34, 26]) { D.rect(x + k, y - 13, 5, 14, C.ink, 1); D.rect(x + k + 1, y - 12, 3, 12, C.w2, 1); D.rect(x + k + 1, y - 12, 1, 12, C.w3, 1) } D.spr('pick', x - 26, y - 22, { top: 1, rot: -1.1, ay: 10 }); S.draw({ r: 8, foe: 1, id: 4 }, x + 8, y - 3, { t: 0, still: 1, top: 1, noshadow: 1, rot: -.42, face: 'hurt', dangle: 1, nohand: 1 }); D.line(x - 30, y - 7, x + 27, y - 7, 1, C.p1, 1); D.line(x - 30, y - 6, x + 27, y - 6, 1, C.w1, 1) },
];
const GHOST = ramp([[0, C.b0], [90, C.b1], [160, C.b2], [220, C.ice]]);
const ruleCard = id => D.snap('scrule' + id, CW, CH, () => {
  const q = R.RULE[id], w = CW, h = CH, ls = lines(q.text, w - 23, 1), cx = w / 2, px = 14, pw = w - 28, py = 13, ph = 50 - Math.max(0, ls.length - 3) * 11, cy = py + ph / 2; deal(w, h, 2);
  edge(5, 5, w - 10, h - 10, C.g0); edge(6, 6, w - 12, h - 12, C.g1); edge(8, 8, w - 16, h - 16, C.g0); for (const [a, b] of [[5, 5], [w - 9, 5], [5, h - 9], [w - 9, h - 9]]) { D.rect(a - 1, b - 1, 6, 6, C.p1, 1); D.rect(a, b, 4, 4, C.g0, 1); D.rect(a, b, 3, 3, C.g1, 1); D.px(a, b, C.g2, 1) }
  D.rect(px - 2, py - 1, pw + 4, ph + 2, C.g0, 1); D.rect(px - 1, py, pw + 2, ph, C.ink, 1);
  // 底下一条地，后头放光，再站上人
  const gy = py + ph - 8; for (let y = 0; y < ph - 2; y++) for (let x = 0; x < pw; x++) { const Y = py + 1 + y, a = x + .5 - pw / 2, b = Y - gy + 16, d = Math.hypot(a, b * 1.15), ray = Math.floor(Math.atan2(b, a) / 6.2832 * 24 + 24) % 2; D.px(px + x, Y, Y >= gy ? (Y === gy ? C.or0 : (x + Y) % 2 && Y < gy + 3 ? C.w0 : C.xr0) : d < 20 ? (ray ? C.he : C.c1) : d > 40 && (x + y) % 2 ? C.xr0 : ray ? C.c1 : C.c0, 1) }
  if (ART13[id]) ART13[id](cx, gy + 5); else D.spr(twice('rule' + id), cx, gy, { top: 1 });
  D.rect(px - 1, py, 18, 18, C.ink, 1); D.rect(px - 1, py, 17, 17, C.g0, 1); D.rect(px - 1, py, 16, 16, C.ink, 1); D.rect(px, py + 1, 15, 15, C.r0, 1); D.spr('rule' + id, px + 7, py + 15, { top: 1, ax: 6 }); // 角上是小图标，打仗时左下角画的就是它
  big(q.name, cx, py + ph + 2, 'ink'); const y = py + ph + 33; D.rect(20, y, w - 40, 1, C.g0, 1); for (let j = -2; j <= 2; j++) D.rect(cx - 2 + Math.abs(j), y + j, 5 - Math.abs(j) * 2, 1, j < 0 ? C.g2 : C.g1, 1);
  const y0 = y + 5 + Math.max(0, 3 - ls.length) * 5; ls.forEach((l, i) => D.text(l, cx, y0 + i * 12, C.ink, 0, 1, .5));
});
const ruleBack = () => D.snap('scruleback', CW, CH, () => { const w = CW, h = CH; deal(w, h, 2); D.rect(5, 5, w - 10, h - 10, C.g0, 1); D.rect(6, 6, w - 12, h - 12, C.c0, 1); for (let y = 6; y < h - 6; y++) for (let x = 6; x < w - 6; x++) if ((x + y) % 8 === 0 || (x - y + 800) % 8 === 0) D.px(x, y, C.c2, 1); edge(9, 9, w - 18, h - 18, C.g1); D.disc(w / 2, h / 2, 20, C.g0, 1); D.disc(w / 2, h / 2, 18, C.c0, 1); D.spr(twice('crown'), w / 2, h / 2 + 8, { top: 1 }) });
Scr.camp = screen({
  scene: () => 4,
  start(r) { enter(); music('camp'); this.r = r; this.ids = R.camp(r); this.sel = -1; this.pick = new Set(); this.walk = []; this.got = 0; this.mood = 'talk'; this.say = 0; this.u = 0; this.all = null; this.gone = new Set(); this.cd = null; this.sink = 0; this.sure = 0; this.cu = -1; play('fire', { v: .5 }) },
  run(dt) { if (this.sure > 0) this.sure -= dt },
  // 键盘：数字或上下键挑规矩，左右键挪到哪张牌、空格勾上，回车扔进火里，Esc 不换
  key(k) { const cs = this.cards(), n = cs.length; if (this.got) { if (k === 'Enter' || k === ' ') this.act('next'); return } if (k === 'ArrowLeft' || k === 'ArrowRight') { if (n) this.cu = step(k, this.cu, n) } else if (k === ' ') { if (cs[this.cu]) this.act('c' + cs[this.cu].id) } else if (k === 'Enter') { if (this.main()) this.act('pay') } else if (k === 'Escape') this.act('no'); else { const m = this.ids.length, i = k === 'ArrowDown' ? (this.sel + 1) % m : k === 'ArrowUp' ? (this.sel < 1 ? m : this.sel) - 1 : step(k, 0, m); if (i >= 0 && i !== this.sel) this.act('r' + i) } },
  cards() { return this.r.cards.filter(c => c.r !== 13).sort(byRank) }, sum() { return this.r.cards.filter(c => this.pick.has(c.id)).reduce((n, c) => n + c.r, 0) }, cost() { return this.sel < 0 ? 0 : R.RULE[this.ids[this.sel]].cost },
  main() { return this.got ? this.got === 2 ? 'next' : null : this.sel >= 0 && this.sum() >= this.cost() ? 'pay' : null },
  act(id) {
    if (this.got) { if (id === 'next' && this.got === 2) { play('ok'); Flow.go() } return }
    if (id[0] === 'r') { const k = +id[1]; this.sel = this.sel === k ? -1 : k; this.say = this.sel < 0 ? 0 : 1; this.mood = 'talk'; play('sel') } else if (id[0] === 'c') { const n = +id.slice(1); if (this.pick.has(n)) { this.pick.delete(n); play('back', { v: .6 }) } else if (this.sel < 0) { play('no'); this.say = 1 } else { this.pick.add(n); play('pick'); if (this.sum() >= this.cost()) { this.mood = 'grin'; play('phew', { v: .5 }) } } }
    else if (id === 'pay' && this.sel >= 0 && this.sum() >= this.cost()) { this.got = 1; seq.go(this.burn()) } else if (id === 'no') { if (this.sure > SURE) return; if (!(this.sure > 0)) { this.sure = 2.6; play('sel'); return } play('back'); R.next(this.r); Flow.go() }
  },
  // 东西摆哪儿：三条规矩，底下是小牌。竖屏占下半边，横屏占右半边
  geo() {
    const L = M().L, W = L.W, tall = L.tall, cs = this.all || this.cards(), low = !tall && L.H < 264, yb = L.H - (low ? 30 : 32), sum = a => a.reduce((x, y) => x + y, 0); let x0, w, per, yc, rh, gx, k = tall ? 0 : .46; const gy = tall || L.H < 280 ? 21 : 24;
    do { x0 = tall ? 4 : rd(W * k); w = tall ? W - 8 : W - x0 - 6; per = Math.floor((w + 1) / 16); per = Math.max(1, Math.ceil(cs.length / Math.max(1, Math.ceil(cs.length / per)))); gx = Math.min(22, Math.floor((w + 1) / per)); rh = this.ids.map(id => ruleH(id, w)); yc = yb - (low ? 4 : 8) - Math.ceil(cs.length / per) * gy; k -= .02 } while (!tall && yc - 20 - sum(rh) < 29 && k > .35); // 横屏摆不下就往左让一让
    const m = Math.max(0, (w - Math.min(per, cs.length) * gx + gx - 16) >> 1);
    return { x0, w, cs, yb, yc, rh, cx: x0 + w / 2, y0: yc - 20 - sum(rh), gx, gy, at: i => [x0 + (i % per) * gx + m, yc + Math.floor(i / per) * gy] };
  },
  // 牌一张张从格子里跳出来，站成兵，排着队往火里跳；完了火里翻出一张大牌
  * burn() {
    this.all = this.cards(); const id = this.ids[this.sel], g = this.geo(), L = M().L, p = root.Giants.campPos(L), cs = g.cs.filter(c => this.pick.has(c.id)), gap = Math.min(.28, 1.8 / cs.length), ry = g.yc - 20 - g.rh[this.sel];
    R.pay(this.r, id, cs.map(c => c.id)); this.mood = 'take'; this.say = 4; this.rule = id; this.ry = g.y0 + g.rh.slice(0, this.sel).reduce((a, b) => a + b, 0); F.to(this, { ry }, .3, 'io'); yield .3;
    for (const c of cs) {
      const [sx, sy] = g.at(g.cs.indexOf(c)), w = { c, x: sx + 7, y: sy + 10, fly: 1, rot: 0, up: 0, melt: 0 }, tx = L.tall ? cl(sx + 7, L.W / 2 - 60, L.W / 2 + 60) : g.x0 - 18 + F.rnd(-8, 8), ty = L.tall ? ry - 10 : L.H - 34 + F.rnd(-6, 6); this.gone.add(c.id); this.walk.push(w); play('pick', { v: .5 });
      F.to(w, { x: tx, rot: F.pick([-6.28, 6.28]) }, .28, 'out'); F.to(w, { y: ty - 14 }, .28, 'back'); after(.28, () => { w.fly = 0; w.y = ty; F.dust(tx, ty, 5); F.to(w, { x: p.fire[0] + F.rnd(-10, 10), y: p.fire[1] + 12 }, .6, 'lin') });
      after(.88, () => { F.to(w, { up: 22 }, .14, 'out'); after(.14, () => { F.to(w, { up: 0, y: p.fire[1], melt: 1 }, .2, 'in'); after(.18, () => { play('fire'); F.shake(3); F.ember(p.fire[0], p.fire[1] - 8, 16, 2); F.burst(p.fire[0], p.fire[1] - 8, 24, C.l2, .35); w.gone = 1 }) }) }); yield gap;
    }
    yield 1.25 - gap; play('rule'); F.shake(6); F.flash(90); for (let i = 0; i < 40; i++) F.ember(p.fire[0] + F.rnd(-14, 14), p.fire[1] - F.rnd(0, 20), 1, 3); this.mood = 'grin'; this.say = 2;
    const b = this.spot(); F.to(this, { sink: 1 }, .35, 'in'); this.cd = { x: p.fire[0], y: p.fire[1] - 20, a: 9.42, z: .25 }; F.to(this.cd, { x: b[0], y: b[1], z: 1 }, .55, 'out'); F.to(this.cd, { a: 0 }, .75, 'out'); yield .75; F.shake(4); play('stand'); F.star(b[0], b[1], 34); F.burst(b[0], b[1], 90, C.g2, .4, 16); this.got = 2;
  },
  // 大牌落在哪儿：竖屏在火堆和按钮中间，横屏在右半边
  spot() { const L = M().L, g = this.geo(), p = root.Giants.campPos(L), bot = L.H - 46; return [rd(g.cx), rd(L.tall ? Math.max(bot - CH / 2 - Math.max(0, (bot - CH - p.fire[1] - 14) / 2), 30 + CH / 2) : Math.min(bot - CH / 2, L.H * .47))] },
  draw() {
    const L = M().L, W = L.W, tall = L.tall, G = root.Giants, p = G.campPos(L), g = this.geo(), x0 = g.x0, w = g.w, cx = g.cx; UI.begin(0); D.begin(M().bg); G.campDraw(t, L); G.joker(p.joker[0], p.joker[1], { t, mood: this.mood, u: this.u });
    F.draw(); G.campLight(t, L); if (Math.random() < .3) F.ember(p.fire[0], p.fire[1] - 10, 1); head('拿牌换规矩', 0, [], { cx });
    const say = () => { const m = tall ? W - 12 : x0 - 14, ls = lines(JOKE[this.say], m - 16), bw = Math.min(m, Math.max(...ls.map(l => D.tw(l))) + 18), y = tall ? 25 : Math.max(6, p.joker[1] - 91 - ls.length * 13); UI.bubble(ls.join('\n'), cl(rd(p.joker[0] - bw / 2), 6, 6 + m - bw), y, bw, p.joker[0]) }; // 话框正好包住字，尖角指着小丑
    const minis = o => g.cs.forEach((c, i) => { const [x, y] = g.at(i), on = this.pick.has(c.id), Y = y + 1 + rd(this.sink * (L.H - g.yc + 24)); if (Y > L.H) return; if (this.gone.has(c.id)) hole(x, Y); else UI.mini(c, x, Y, { sel: on, ...o }); if (!this.got) UI.area('c' + c.id, x - (g.gx - 16) / 2, y - (g.gy - 21) / 2, g.gx - 1, g.gy - 2, .5) });
    if (this.got) {
      // 正烧着：没烧的牌和换的那条规矩都还在，烧掉的留个空格
      if (this.sink < 1) { const dn = rd(this.sink * (L.H - g.yc + 24)), n = this.gone.size; ruleStrip(this.rule, x0, rd(this.ry) + dn, w, { on: 1 }); chalk([['扔进火里 ', C.gry], [n + '', C.org], [' 张，还剩 ', C.gry], [g.cs.length - n + this.r.cards.filter(c => c.r === 13).length + '', C.grn], [' 张', C.gry]], cx, g.yc - 17 + dn); minis({}) }
      for (const q of this.walk) if (!q.gone) q.fly ? D.spr('mini' + q.c.r + '_' + q.c.s + '_' + (q.c.t ? 1 : 0), q.x, q.y, { ay: 9.5, top: 1, rot: q.rot }) : S.draw(q.c, rd(q.x), rd(q.y), { t, walk: 12, up: q.up, melt: q.melt, face: 'happy', top: 1, noshadow: 1 });
      if (this.cd) { const c = this.cd, k = Math.cos(c.a), b = this.spot(); if (this.got === 2) { c.x = b[0]; c.y = b[1] } D.glow(c.x, c.y, 128 * c.z, 210); if (this.got === 2) { UI.button('next', cx - 56, L.H - 40, 112, 28, '接着打', { glow: 1 }); if (Math.random() < .06) F.star(c.x + F.rnd(-60, 60), c.y + F.rnd(-74, 60), 3) } const full = this.got === 2; D.spr(k < 0 ? ruleBack() : ruleCard(this.rule), rd(c.x), rd(c.y), { ay: CH / 2, top: 1, sx: full ? 1 : Math.max(.04, Math.abs(k)), sc: full ? 1 : c.z }) }
      if (!this.cd || this.got === 2) say(); F.drawText(); return;
    }
    let y = g.y0; this.ids.forEach((id, k) => { const h = g.rh[k]; ruleStrip(id, x0, y, w, { on: this.sel === k, cost: 1 }); UI.area('r' + k, x0, y, w, h - 1); y += h });
    const sm = this.sum(), co = this.cost(); chalk(this.sel < 0 ? [['先挑一条规矩，再挑扔进火里的牌', C.gry]] : [['扔进火里 ', C.gry], [sm + '', sm >= co ? C.grn : C.org], [' / ' + co + ' 点', C.wht], [sm > co ? '，多了 ' + (sm - co) : sm === co ? '，正好' : '', sm > co ? C.org : C.grn]], cx, g.yc - 17);
    minis({ off: this.sel < 0 }); const bw = Math.min(112, w * .5);
    UI.button('pay', x0 + w - bw, g.yb, bw, 26, '扔进火里', { off: this.sel < 0 || sm < co, glow: 1 }); if (g.cs[this.cu]) { const [x, y] = g.at(this.cu); arrow(x + 7, y - (this.pick.has(g.cs[this.cu].id) ? 8 : 5)) } UI.button('no', x0, g.yb + 2, 64, 22, this.sure > 0 ? '真不换？' : '不换', this.sure > 0 ? {} : { kind: 'dark' }); say(); F.drawText();
  },
});

// ==================== 加冕：活下来最大的几个里挑一个，变成老K ====================
Scr.crown = screen({
  scene: () => 3,
  start(r) { enter(); music('win'); this.r = r; this.q = R.heirs(r).map(c => ({ c, up: 0 })); this.sel = this.q.length === 1 ? 0 : -1; this.got = 0; this.cr = null },
  main() { return this.got === 2 ? 'next' : this.sel >= 0 && !this.got ? 'crown' : null },
  key(k) { if (k === 'Enter' || k === ' ') { const m = this.main(); if (m) this.act(m) } else if (!this.got) { const i = step(k, this.sel, this.q.length); if (i >= 0) this.act('q' + i) } },
  act(id) { if (id === 'next' && this.got === 2) { play('ok'); Flow.go() } if (this.got) return; if (id[0] === 'q') { this.sel = +id.slice(1); play('sel') } else if (id === 'crown' && this.sel >= 0) { this.got = 1; seq.go(this.go()) } else if (id === 'skip') { this.r.nocrown = 1; Flow.go() } },
  * go() { const q = this.q[this.sel]; this.cr = { x: q.x, y: -20 }; F.to(this.cr, { y: q.y - tallOf(q.c.r) + 5 }, .7, 'bounce'); yield .45; play('crown'); F.shake(6); F.flash(140); F.star(q.x, q.y - 30, 40); F.burst(q.x, q.y - 24, 46, C.g2, .5, 14); this.cr = null; R.crown(this.r, q.c.id); q.c = this.r.cards.find(c => c.id === q.c.id); q.up = 16; F.to(q, { up: 0 }, .5, 'bounce'); Store().set('run', this.r); yield .8; this.got = 2 },
  draw() {
    const L = field(), W = L.W, tall = L.tall, n = this.q.length, y = L.ourY, me = this.sel >= 0 ? this.q[this.sel] : null, king = me && me.c.r === 13;
    // 没选上的留在原地，跟着高兴
    this.q.forEach((q, k) => { q.x = n < 6 ? L.lx[STAND[n][k]] : rd(W / 2 + (k - (n - 1) / 2) * (W - 20) / n); q.y = y; const on = this.sel === k; S.draw(q.c, q.x, y, { t, up: on ? q.up : king ? Math.abs(Math.sin(t * 5 + k * 1.7)) * 6 : 0, face: king ? 'happy' : on ? 'fierce' : '' }); if (!this.got) UI.area('q' + k, q.x - 20, y - 54, 40, 62) });
    if (king) D.glow(me.x, y - 20, 60, 220); lamp(); if (me && !this.got) arrow(me.x, y - tallOf(me.c.r) - 8); if (this.cr) D.spr('crown', this.cr.x, rd(this.cr.y), { top: 1, map: S.SUIT[me.c.s] });
    // 竖屏的横幅只留一行，小字放到底下，别切掉大蜡烛的火苗
    const how = ['挑一个兵，戴上他的皇冠，当新老K', '挑个兵戴上皇冠，当新老K'].find((q, i) => i || D.tw(q) <= W - 28), low = h => tall ? Math.max(L.sumY + 2, L.plateY + 38) : rd((L.plateY + 6 + by - h) / 2), s = king ? T.name(me.c) + ' 登基了！' : me ? '就他：' + T.name(me.c) : '点一个', by = L.H - 40; head('梅花A 倒了！', 0, ['挑一个兵戴皇冠，', '他就是新老K']);
    if (king) { const w = D.mas(bigImg(s, 'gold')).w + 28, Y = low(39); plate((W - w) / 2, Y, w, 39); big(s, W / 2, Y + 6, 'gold') } else { const ls = tall ? [...lines(how, W - 28, 1), s] : [s], w = Math.max(...ls.map(l => D.tw(l))) + 22, h = ls.length * 15 + 9, Y = low(h); plate((W - w) / 2, Y, w, h, { e: 'ln', hi: 'n4' }); ls.forEach((l, i) => D.text(l, W / 2, Y + 6 + i * 15, l === s ? C.yel : C.p0, C.blk, 1, .5)) }
    F.drawText(); if (this.got === 2) UI.button('next', W / 2 - 56, by, 112, 28, '接着走', { glow: 1 }); else UI.button('crown', W / 2 - 56, by, 112, 28, '加冕', { kind: 'gold', off: this.sel < 0 || this.got, glow: 1 });
  },
});

// ==================== 结尾 ====================
Scr.end = screen({
  scene: () => 5, hold: 1.2,
  start(r) { enter(); music('win'); this.r = r; this.top = r.dead.filter(d => d.how !== 'fire').sort((a, b) => b.r - a.r || b.up - a.up).slice(0, 5); this.sit = this.top.map(() => ({ up: 60, a: 0 })); this.team = r.cards.slice().sort((a, b) => b.r - a.r); this.eye = 0; seq.go(this.show()) },
  * show() { yield 1; for (const s of this.sit) { s.a = 1; F.to(s, { up: 0 }, .3, 'in'); yield .3; play('drop', { p: .7 }); F.shake(2); yield .2 } yield .3; this.eye = 1; play('roar', { v: .5, p: .7 }); F.shake(4) },
  main() { return 'again' }, act(id) { if (id === 'again') { play('go'); Flow.fresh() } else if (id === 'home') { play('ok'); M().go(Scr.title) } else if (id === 'wall') M().wall() },
  draw() {
    const r = this.r, L = M().L, W = L.W, G = root.Giants, p = G.thronePos(L); UI.begin(0); D.begin(M().bg); G.throneDraw(t, L); G.spade(p.boss[0], p.boss[1], { t, u: this.eye ? 1 : 0 });
    this.top.forEach((c, k) => { const s = this.sit[k], q = p.chairs[[2, 1, 3, 0, 4][k]]; if (s.a) S.draw(c, rd(q[0]), rd(q[1]), { t, up: s.up, map: DEADMAP, face: 'dead', nohand: 1, noshadow: 1 }) });
    const tall = L.tall, my = tall ? rd(L.H * .66) : L.H - 48, n = this.team.length, gp = tall ? 34 : 46, tot = n * gp + W * .3; this.team.forEach((c, k) => { const x = ((t * 26 - k * gp) % tot + tot) % tot - 30; if (x < W + 30) S.draw(c, rd(x), my, { t, walk: 9, face: c.r === 13 ? 'fierce' : 'happy' }) });
    F.draw(); G.throneLight(t, L); D.glow(W / 2, my - 10, W * .7, 130, .5); head('第一章，打过了！', '最大的五张死牌，坐到黑桃A 身边', ['最大的五张死牌，', '坐到黑桃A 身边']);
    const ks = r.cards.filter(c => c.r === 13).length, s = r.stat, burnt = r.dead.length - fell(r), A = [['活着 ', C.gry], [n + '', C.grn], ['，死了 ', C.gry], [fell(r) + '', C.hl]], K = [['，老K 剩 ', C.gry], [ks + '', C.yel], [' 个', C.gry]], a = fitting(burnt ? [[...A, ['，烧了 ', C.gry], [burnt + '', C.org], ...K], [...A, ...K]] : [[...A, ...K]], tall ? W - 22 : W - 252), b = fitting([['救回老K ', ' 次'], ['救老K ', ' 次'], ['救回', '']].map(q => [['砍倒' + (s.kill || 0) + ' 顺子' + (s.run || 0) + ' 同花' + (s.flush || 0) + ' ' + q[0] + (s.save || 0) + q[1], C.wht]]), tall ? W - 22 : W - 252), z = [[W < 218 ? '第二章还没做。打到这儿算你狠。' : '第二章还没做。能打到这儿，算你狠。', C.org]], by = L.H - 36;
    if (tall) { const y = rd((my + 6 + by - 58) / 2); plate(3, y, W - 6, 58); seg(a, W / 2, y + 6); seg(b, W / 2, y + 22); seg(z, W / 2, y + 39) } else { const w = Math.min(W - 232, Math.max(segW(a), segW(b)) + 20); plate(4, L.H - 41, w, 37); seg(a, 14, L.H - 36, 0); seg(b, 14, L.H - 21, 0); sign('第二章还没做', ['能打到这儿，', '算你狠'], { right: 1 }) }
    const mw = tall ? Math.min(112, W - 112) : 112; UI.button('again', tall ? W / 2 - mw / 2 : W - 122, by, mw, 28, '再来一局', { glow: 1 }); UI.button('wall', tall ? W - 50 : W - 174, by + 3, 44, 22, '名册', { kind: 'dark' }); UI.button('home', tall ? 6 : W - 224, by + 3, 44, 22, '开头', { kind: 'dark' });
  },
});

// ==================== 输了 ====================
Scr.lose = screen({
  scene: r => r.f, hold: 1.2, blown: r => r.f === 3 ? 1 : 0, // 梅花A 吹灭了蜡烛，输了就一直黑着
  start(r) { enter(); music('lose'); this.r = r; this.ks = r.dead.filter(d => d.r === 13).slice(-6).map((d, k) => ({ d, y: -40 - k * 30, vy: 0, rot: F.rnd(-2, 2) })); const ks = r.dead.filter(d => d.r === 13); this.fell = ks.length && T.fell ? T.fell(ks[ks.length - 1]) : ''; this.tip = T.why ? T.why(ks) : T.TIPS[Math.random() * T.TIPS.length | 0] },
  floor() { const L = M().L; return rd(L.tall ? L.H * .44 : Math.min(L.H * (L.H < 264 ? .32 : .35), L.H - 186)) }, // 皇冠掉在哪儿
  run(dt) { const g = this.floor(); this.ks.forEach((k, i) => { if (t < .4 + i * .25) return; k.vy += 420 * dt; k.y += k.vy * dt; if (k.y > g) { k.y = g; if (k.vy > 60) play('drop', { v: .5, p: 1.6 }); k.vy *= -.4; k.rot *= .5; if (Math.abs(k.vy) < 24) { k.vy = 0; k.rot = (i % 2 ? -.35 : .3) } } }) },
  main() { return 'again' }, act(id) { if (id === 'again') { play('go'); Flow.fresh() } else if (id === 'home') { play('ok'); M().go(Scr.title) } else if (id === 'wall') M().wall() },
  draw() {
    const r = this.r, L = field(), W = L.W, tall = L.tall, g = this.floor(), n = this.ks.length, marks = []; this.ks.forEach((k, i) => { const x = rd(W / 2 + (i - (n - 1) / 2) * Math.min(40, (W - 30) / n)); if (k.y > -30) { S.shadow(x, g + 1, 9, .8); D.spr('crown', x, rd(k.y), { rot: k.rot, map: S.SUIT[k.d.s] }); if (!k.vy && k.y === g) marks.push([T.SU[k.d.s], x, g + 5, C[S.TINT[k.d.s]]]) } });
    F.draw(); D.glow(W / 2, tall ? g - 6 : g + 4, tall ? W * .42 : 140, 175, tall ? .55 : .4); for (const m of marks) D.text(m[0], m[1], m[2], m[3], C.blk, 1, .5);
    // 标题垫实底：竖屏顶上一条黑带；横屏跟底下的话写在一块牌子上，不挡吹灭的大蜡烛
    const s = '老K 都没了', drop = rd((1 - F.EASE.out(cl(t * 3, 0, 1))) * -50); if (tall) { D.rect(0, 0, W, 44 + drop, C.blk, 1); D.rect(0, 44 + drop, W, 1, C.c1, 1); D.rect(0, 46 + drop, W, 1, C.xr0, 1); big(s, W / 2, 9 + drop, 'red') }
    // 牌子上先说最后一个老K 怎么没的、下回怎么防，再写这一局打了多少
    const w = T.FIGHT[r.f], q = r.stat, by = L.H - 40, bw = tall ? W - 8 : Math.min(W - 16, 340), num = g => [[g[0] + (q.kill || 0) + g[1] + fell(r) + g[2] + (q.run || 0) + g[3], C.wht]], LONG = ['砍倒 ', ' 个 · 死了 ', ' 张 · 顺子 ', ' 次'], SHORT = ['砍倒 ', ' 死了 ', ' 顺子 ', ''], info = [[w.h + '·' + w.n, C.yel], ['，第 ' + r.where + ' 回合', C.gry]];
    const A = this.fell ? lines(this.fell, bw - 22, 1) : [], B = lines(this.tip, bw - 22, 1), rows = tall ? [[['倒在 ', C.gry], ...info], fitting([num(LONG), num(SHORT)], bw - 14)] : [fitting([LONG, SHORT].map(g => [...info, ['   ', C.gry], ...num(g)]), bw - 16)];
    const o = tall ? 0 : 33, h = o + 16 + (A.length + B.length) * 13 + 5 + rows.length * 14, x = (W - bw) / 2; let y = rd(Math.max(g + 21, (g + 8 + by - h) / 2)) - (tall ? 0 : drop * 3); plate(x, y, bw, h, tall ? { e: 'ln', hi: 'n4' } : { e: 'c1', hi: 'c2' }); if (o) big(s, W / 2, y + 7, 'red');
    y += o + 6; for (const l of A) { D.text(l, W / 2, y, C.hl, C.blk, 1, .5); y += 13 } y += 2; for (const l of B) { D.text(l, W / 2, y, C.p1, C.blk, 1, .5); y += 13 } D.rect(x + 12, y + 3, bw - 24, 1, C.ln, 1); y += 7; for (const l of rows) { seg(l, W / 2, y); y += 14 }
    const mw = Math.min(112, W - 112); UI.button('again', W / 2 - mw / 2, by, mw, 30, '再来一局', { glow: 1 }); UI.button('home', 6, by + 4, 44, 22, '开头', { kind: 'dark' }); UI.button('wall', W - 50, by + 4, 44, 22, '名册', { kind: 'dark' });
  },
});

// ==================== 盖在上面的两页：名册、规则 ====================
// 底子是牌背的暗花；一条一条的牌子往下排，横屏分两列，太长就拖着看
const pageBg = (w, h) => D.make('scpage' + w + '_' + h, w, h, p => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = (x + y) % 12, b = (x - y + 12000) % 12; p(x, y, a === 0 || b === 0 ? C.dk2 : a === 6 && b === 6 ? C.dk2 : C.dk) } });
const page = o => screen({
  start() { this.sy = 0; this.t0 = 0; this.fit(); play('flip') }, tick(dt) { this.t0 += dt }, key(k) { const d = { ArrowDown: 1, ArrowUp: -1, PageDown: 3, PageUp: -3 }[k]; if (d) this.scroll(d * 44); else M().close() }, act(id) { play('back'); M().close() }, scroll(d) { this.sy = cl(this.sy + d, 0, Math.max(0, this.th - this.vh)) },
  fit() {
    const L = M().L, W = L.W, n = this.n = L.tall ? 1 : 2, m = this.m = L.tall ? 4 : Math.max(6, (W - 600) >> 1), w = this.cw = Math.floor((W - m * 2 - 3 - (n - 1) * 8) / n), a = this.items = this.list(w).map(q => ({ g: 4, ...q }));
    // 两列怎么分：说了放哪列（col）的听它的；没说的顺着排，头一列装满一半再换
    let sum = 0; const all = a.reduce((s, q) => s + q.h + q.g, 0), y = [0, 0]; for (const q of a) { const c = n < 2 ? 0 : q.col != null ? q.col : sum + q.h / 2 >= all / 2 ? 1 : 0; sum += q.h + q.g; q.c = c; q.y = y[c]; y[c] += q.h + q.g }
    this.y0 = 24; this.y1 = L.tall ? L.H - 19 : L.H; this.vh = this.y1 - this.y0; this.th = Math.max(...y) + 4; this.sy = cl(this.sy, 0, Math.max(0, this.th - this.vh));
  },
  up(x, y) { const was = this.pd; UI.press(null); if (was < 6) this.act('x') },
  draw() {
    const L = M().L, W = L.W, H = L.H, { y0, y1, vh, th } = this, more = th > vh + 2; opened = { p: this, at: performance.now() }; const tip = more ? '上下拖着看，点一下关上' : '点一下关上'; D.raw().T.set(D.mas(pageBg(W, H)).d);
    for (const q of this.items) { const y = y0 + 4 + q.y - rd(this.sy); if (y + q.h > y0 - 4 && y < y1 + 4) q.d(this.m + q.c * (this.cw + 8), y, this.cw, this.t0) }
    D.rect(0, 0, W, y0 - 2, C.c0, 1); D.rect(0, 0, W, 1, C.c1, 1); D.rect(0, y0 - 5, W, 1, C.g0, 1); D.rect(0, y0 - 3, W, 1, C.g1, 1); D.rect(0, y0 - 2, W, 1, C.g0, 1); D.rect(0, y0 - 1, W, 2, C.blk, 1); D.text(this.name(), L.tall ? W / 2 : this.m + 4, 4, C.g2, C.ink, 1, L.tall ? .5 : 0);
    if (L.tall) { D.rect(0, y1 - 1, W, H - y1 + 1, C.blk, 1); D.rect(0, y1, W, 1, C.g0, 1); D.text(tip, W / 2, y1 + 4, C.gry, 0, 1, .5) } else D.text(tip, W - this.m - 24, 4, C.p0, C.ink, 1, 1);
    const X = W - (L.tall ? 18 : this.m + 17); D.box(X, 3, 14, 14, C.c1, C.ink); for (let i = 0; i < 6; i++) { D.rect(X + 4 + i, 7 + i, 2, 1, C.g2, 1); D.rect(X + 9 - i, 7 + i, 2, 1, C.g2, 1) }
    if (more) { const h = Math.max(14, vh * vh / th); D.rect(W - 3, y0 + 2, 2, vh - 4, C.blk, 1); D.rect(W - 3, y0 + 2 + (vh - 4 - h) * this.sy / (th - vh), 2, h, C.g0, 1) } UI.area('x', 0, 0, W, H);
  },
  ...o,
});
let opened = null; root.addEventListener('wheel', e => { if (opened && performance.now() - opened.at < 300) opened.p.scroll(e.deltaMode ? e.deltaY * 14 : e.deltaY * M().L.H / root.innerHeight) }, { passive: true });
const title = (s, c, col, n) => ({ h: 14, g: 2, col, d: (x, y, w) => { const a = D.tw(s); D.text(s, x + 2, y + 1, c, C.blk); if (n != null) D.text(n, x + 6 + a, y + 1, C.gry, C.blk); const b = a + (n != null ? D.tw(n) + 4 : 0) + 8; D.rect(x + b, y + 7, w - b, 1, C.ln, 1); D.rect(x + b, y + 8, w - b, 1, C.blk, 1) } });
const HOW = d => d.how === 'fire' ? '扔进火里换了规矩' : d.how === 'subst' ? '替老K 死了' : d.how === 'gone' ? '倒下，没人来拖' : d.from === 'boom' ? (d.by ? '被 ' + S.str(d.by) + ' 炸死' : '被梅花A 扫死') : (d.by ? '被 ' + S.str(d.by) : '被梅花A') + (d.how !== 'bite' ? ' 砍死' : { hand: ' 咬死在手里', lane: ' 一口吞了', rest: ' 咬死，正歇着' }[d.from] || ' 咬死在牌堆里');
Scr.wall = page({
  name() { const r = M().run; return '名册：活着 ' + (this.alive || r.cards.length) + '，没了 ' + this.nd },
  list(w) {
    const r = M().run, B = M().cur === Scr.fight ? root.Battle.B : null, out = [];
    // 一格牌：左边一块牌子写花色（或者在哪儿）和张数，右边一排排小牌
    const group = (nm, cs, c, s) => {
      if (!cs.length) return; cs = cs.slice().sort(byRank); const tw = nm ? 30 : 24, per = Math.floor((w - tw - 5) / 16), rows = Math.ceil(cs.length / per), h = Math.max(rows * 21 + 7, 28), N = cs.length + '';
      out.push({ h, col: 0, d: (x, y) => { D.box(x, y, w, h, C.blk, C.ink); D.rect(x + 1, y + 1, w - 2, h - 2, C.dk2, 1); D.rect(x + 1, y + h - 2, w - 2, 1, C.dk, 1); D.rect(x + 1, y + 1, tw - 1, h - 2, c, 1); D.rect(x + 1, y + 1, tw - 1, 1, C.p0, 1); D.rect(x + tw, y + 1, 1, h - 2, C.ink, 1); const my = y + rd(h / 2); if (nm) D.text(nm, x + tw / 2 + .5, my - 12, C.wht, C.ink, 1, .5); else D.text(T.SU[s], x + tw / 2 + 1, my - 12, C.p2, C.ink, 1, .5); S.digits(N, rd(x + tw / 2 + .5 - S.numW(N) / 2), my + 2, C.p2, C.ink); cs.forEach((q, i) => UI.mini(q, x + tw + 4 + (i % per) * 16, y + 4 + Math.floor(i / per) * 21)) } });
    };
    const dead = r.dead.slice(); if (B) { B.c.forEach(c => { if (c.w === 'dead') dead.push({ ...c, f: r.f }) }); const g = k => B.c.filter(c => c.w === k), deck = g('deck'); if (deck.length) out.push(title('牌堆里的先后，谁也不知道', C.gry, 0)); group('牌堆', deck, C.r1); group('手里', g('hand'), C.dgrn); group('场上', g('lane').concat(g('lie')), C.w2); group('歇着', g('rest'), C.b0); this.alive = B.c.filter(c => c.w !== 'dead').length } else { this.alive = r.cards.length; for (let s = 0; s < 4; s++) group('', r.cards.filter(c => c.s === s), C[S.DARK[s]], s) }
    // 有本事的：同一样本事的站一块儿
    const tr = (B ? B.c.filter(c => c.w !== 'dead') : r.cards).filter(c => c.t).sort(byRank); if (tr.length) { out.push(title('有本事的', C.org, 1)); for (let k = 1; k < R.TRAIT.length; k++) { const cs = tr.filter(c => c.t === k); if (!cs.length) continue; const q = R.TRAIT[k], st = Math.min(16, Math.floor(64 / cs.length)), mw = 14 + (cs.length - 1) * st, ls = lines(q.name + '：' + q.text, w - mw - 20), h = Math.max(25, ls.length * 12 + 7), n = D.tw(q.name); out.push({ h, g: 2, col: 1, d: (x, y) => { UI.paper(x, y, w, h); cs.forEach((c, i) => UI.mini(c, x + 4 + i * st, y + rd(h / 2) - 9)); ls.forEach((l, i) => { const Y = y + rd((h - ls.length * 12) / 2) + i * 12, X = x + mw + 10; if (i) return D.text(l, X, Y, C.ink, 0); D.text(q.name, X, Y, C.c1, 0); D.text(l.slice(q.name.length), X + n, Y, C.ink, 0) }) } }) } }
    if (r.rules.length) { out.push(title('改过的规矩', C.yel, 1)); for (const id of r.rules) out.push({ h: ruleH(id, w) - 2, g: 2, col: 1, d: (x, y) => ruleStrip(id, x, y, w) }) }
    // 死了的接在活人底下；太多了就分一半到另一列，两列差不多齐。右边本来空着，就整段放右边
    const n = this.nd = dead.length, tall = c => out.reduce((s, q) => s + (this.n < 2 || q.col === c ? q.h + (q.g == null ? 4 : q.g) : 0), 0), a = tall(0), b = tall(1), right = this.n > 1 && !b && n * 22 <= a + 88 ? 1 : 0, k = this.n < 2 || right ? n : cl(Math.ceil((b + n * 22 - a) / 44), Math.min(n, 4), n); out.push(n ? title('永远没了的', C.hl, right, n + ' 张') : title('还没人死。', C.grn, right));
    dead.reverse().forEach((d, i) => { if (i === k) out.push(title('永远没了的，接着', C.hl, 1)); out.push({ h: 21, g: 1, col: i < k ? right : 1, d: (x, y) => { D.rect(x, y, w, 21, C.blk, 1); D.rect(x, y + 20, w, 1, C.dk2, 1); UI.mini(d, x + 3, y + 1, { dead: 1 }); D.text(T.FIGHT[d.f].h + '，' + HOW(d), x + 24, y + 4, d.r === 13 ? C.hl : C.gry, 0) } }) }); return out;
  },
});
// 规则页每条左边的小画。(x,y)＝画框左上角，30 宽
const FIG = {
  打仗: (x, y, h, t) => S.draw({ r: 5, s: 0, id: 3 }, x + 14, y + h - 3, { t, top: 1, noshadow: 1 }),
  摸牌: (x, y, h) => { const c = y + rd(h / 2); UI.sback(x + 9, c + 14); UI.mini({ r: 4, s: 0 }, x + 9, c - 15); UI.mini({ r: 6, s: 1 }, x + 14, c - 8) },
  叠: (x, y, h) => [[2, 3], [8, 0], [14, 3]].forEach(([a, b], i) => UI.mini({ r: 7, s: [0, 2, 1][i] }, x + a, y + rd(h / 2) - 11 + b)),
  顺子: (x, y, h) => [4, 5, 6].forEach((r, i) => UI.mini({ r, s: [3, 0, 1][i] }, x + 1 + i * 7, y + rd(h / 2) - 7 - i * 3)),
  同花: (x, y, h) => [0, 1, 2, 3].forEach(s => D.text(T.SU[s], x + 9 + (s % 2) * 13, y + rd(h / 2) - 14 + (s >> 1) * 13, C[S.TINT[s]], C.ink, 1, .5)),
  漏了: (x, y, h, t) => { const q = S.draw({ r: 6, foe: 1, id: 5 }, x + 16, y + h - 3, { t, walk: 9, top: 1, noshadow: 1 }); if (q.fire) S.flame(q.fire[0], q.fire[1], t, 1) },
  撤: (x, y, h, t) => { S.draw({ r: 3, s: 2, id: 8 }, x + 13, y + h - 3, { t, top: 1, noshadow: 1, face: 'blink', nohand: 1 }); const k = Math.floor(t * 1.6) % 3; for (let i = 0; i <= k; i++) { const a = x + 20 + i * 3, b = y + 9 - i * 3; D.rect(a, b, 3, 1, C.ice, 1); D.px(a + 1, b + 1, C.ice, 1); D.rect(a, b + 2, 3, 1, C.ice, 1) } },
  赢: (x, y, h, t) => S.draw({ r: 6, s: 1, id: 2 }, x + 14, y + h - 3, { t, top: 1, noshadow: 1, face: 'happy', up: Math.abs(Math.sin(t * 5)) * 3 }),
  老K: (x, y, h) => pin(D.make('scfigk' + h, 30, h, p => { const m = D.mas(D.snap('scfigk', 30, 48, () => S.draw({ r: 13, s: 1, id: 1 }, 15, 46, { t: 0, still: 1, top: 1, noshadow: 1, nohand: 1 }))); for (let j = 0; j < h - 1; j++) for (let i = 0; i < 30; i++) { const c = m.d[(j + 2) * 30 + i]; if (c) p(i, j + 1, c) } }), x, y), // 半身像，占满画框
  升点: (x, y, h, t) => { S.draw({ r: 3, s: 0, id: 6, up: 1 }, x + 11, y + h - 3, { t, top: 1, noshadow: 1, face: 'happy', nohand: 1 }); S.digits('+1', x + 18, y + 4 + (Math.sin(t * 5) > 0 ? 1 : 0), C.yel, C.ink) },
  怪: (x, y, h, t) => S.draw({ r: 5, foe: 1, k: 1, id: 9 }, x + 17, y + h - 3, { t, top: 1, noshadow: 1, face: 'fierce' }),
  死了: (x, y, h) => D.spr(twice('skull'), x + 15, y + rd(h / 2) + 9, { top: 1 }),
};
Scr.help = page({
  name: () => '规则',
  list(w) {
    const r = M().run, out = []; for (const [a, b] of T.RULES) { const ls = lines(b, w - 51), h = Math.max(41, ls.length * 12 + 21), f = FIG[a]; out.push({ h, d: (x, y, w, t) => { UI.paper(x, y, w, h); const fh = Math.min(h - 6, 46), fy = y + rd((h - fh) / 2); D.rect(x + 3, fy, 32, fh, C.w1, 1); D.rect(x + 4, fy + 1, 30, fh - 2, C.dk2, 1); D.rect(x + 4, fy + fh - 6, 30, 5, C.f1, 1); D.rect(x + 4, fy + fh - 6, 30, 1, C.f2, 1); if (f) f(x + 4, fy, fh - 1, t); else D.spr(twice('pip1'), x + 19, fy + rd(fh / 2) + 7, { top: 1 }); const Y = y + rd((h - ls.length * 12 - 15) / 2); D.text(a, x + 40, Y, C.c1, 0); D.rect(x + 44 + D.tw(a), Y + 6, w - 50 - D.tw(a), 1, C.p0, 1); ls.forEach((l, i) => D.text(l, x + 40, Y + 14 + i * 12, C.ink, 0)) } }) }
    if (r && r.rules.length) { out.push(title('改过的规矩', C.yel)); for (const id of r.rules) out.push({ h: ruleH(id, w) - 2, d: (x, y) => ruleStrip(id, x, y, w) }) } return out;
  },
});
})(window);
