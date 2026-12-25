'use strict';
// 打仗以外的画面共用的零件：换色、大字、折行、牌子、小牌、老K 一排、十六样本事的大牌。
(function (root) {
const D = root.Draw, C = D.C, S = root.Soldier, F = root.Fx, T = root.Txt, UI = root.UI, R = root.Rules, M = () => root.Main, rd = Math.round;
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
const KEEP = '梅花A 黑桃A 花掉 传到 劲就 接着 往外传 后面的人 冲到谁 不挨咬 一路怪 带头冲 冲的兵 拿针的 一块儿 时候 没人挡 多派几个 多派 多摸 几个 几张 自己永远 永远 每路都 每路 一路 这路 蓝线 橙线 炮仗的 炮仗 名单上 拖回来 抬回来 加起来 放过去的 那么多点 那一路 那路 一张 一路 一条 一个数 一个 一点 一份 一样的 一样 一回合 一回 两点 两个 两路 几张 他的 替他死 最小的 更小的 多一点 升两点 升一点 多升一点 手里 自己的 自己 对面 死的时候 头一回 每有 每回合 当回合 下回合 回合 上场的 场上 最能打的 多摸一张 点数 花色的 花色 死不算 下去 歇着 不挨打 少挨 多砍 每次 砍死了 砍不死 砍倒 要砍倒才算 咬死 本事 身边 黑漆 皇冠 牌堆 单独 先出手 没人的 没人 力气 零头 也算 才算 都算 还活着 还站着 打赢了 打完 累掉 这场 没了 旁边 扔火里 谁也不服谁 吃完 吃牌 最多四张 最多 马上 别攥着 就拖回手里 就拖回来 也抬回来 他每回合 后上场的 颜色 连号 开头 小兵 永远 冲进 倒下不死 倒下不算死 倒下 不死 不算死 回到 回去 黑的当♠ 红的当♥ 黑的 红的 同花色的 同花色 同花 顺子 对砍 开局 左右都没人的 左右 活着 站着 只有 那么 名单 挨着的 差两点 差一点 先站的 那张 叠着的 叠在 多那么多 再砍 替他 站一路 去哪儿 叠几张 每留 每死 每路 三路 砍死 接着砍 隔壁 那刀 也不断 没砍死 劲头 就有 再往外 多派 传得过去 传 那个怪 咬不着牌 咬不着 咬 永远 半刀 全回满 回满 几路 连号 同花 挨着 有怪 冲完 多出来的 后面 有人'.split(' ').sort((a, b) => b.length - a.length).join('|');
const WORDS = new RegExp('(?:像 )?\\d(?:、\\d)+(?: 也算)?|\\+\\d+(?: 点)?|就? ?×[0-9.几]+|老K[♠♥♣♦]?|[♠♥♣♦]?(?:每|多砍|少挨|打完回|各挨|累掉|对面) \\d+ [点张]|\\d+ [点张路个次]|' + KEEP + '|[A-Za-z0-9]+|.', 'gu'), LN = new Map(), DOT = '，。！？、：；）”';
const TAIL = '不没被把就也都才再还最每一两三四五几多少能会要先和在是替当同那这只各谁往对回救拿派砍咬去', HEAD = '了着的过里上下时们张点个路回次号死倒完来一', JOIN = '就也都才再还像'; // 一行别停在这些字上；下一行别拿这些字开头；没标点时最好断在这些字前头
function lines(s, w, even) { // even：1 几行尽量一样长；2 再让行尾的标点伸出去一点
  const k = s + w + 'e' + (even || 0); if (LN.has(k)) return LN.get(k);
  const a = []; for (const q of s.match(WORDS)) { if (a.length && DOT.includes(q)) a[a.length - 1] += q; else a.push(q) }
  const n = a.length, B = [[0, 0, -1]]; // B[i]＝前 i 截排好：[几行, 难看多少, 上一刀在哪]
  for (let i = 1; i <= n; i++) {
    const z = a.slice(0, i).join('').trimEnd().slice(-1), y = a.slice(i).join('').trimStart()[0], cut = i === n || DOT.includes(z) ? 0 : (even ? 60 : 45) + (TAIL.includes(z) || HEAD.includes(y) ? 90 : 0) - (JOIN.includes(y) ? 20 : 0); let t = '';
    for (let j = i - 1; j >= 0; j--) { t = a[j] + t; const dot = DOT.includes(t[t.length - 1]), r = D.tw(t.trim()) - (dot && even !== 1 ? 7 : 0); if (r > w && j < i - 1) break; const e = (w - r) / 12, last = i === n, q = [B[j][0] + 1, B[j][1] + (last && !even ? (r < 32 ? 14 : 0) : e * e * (even ? 1 : .5)) + cut, j]; if (!B[i] || q[0] < B[i][0] || q[0] === B[i][0] && q[1] < B[i][1]) B[i] = q } }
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
  const L = M().L; if (!L.tall) return sign(o.a2 || a, ls, o); const h = b ? 32 : 19; if (o.a2 && D.tw(a) > L.W - 48) a = o.a2; const x = Math.min(L.W / 2, L.W - 43 - D.tw(a) / 2); // 右上角有两个小按钮：太长就往左让一让
  D.rect(0, 0, L.W, h, C.blk, 1); D.rect(0, h, L.W, 1, C.g0, 1); D.rect(0, h + 2, L.W, 1, C.ln, 1); D.text(a, x, 3, C.yel, 0, 1, .5); if (b) Array.isArray(b) ? seg(b, L.W / 2, 17) : D.text(b, L.W / 2, 17, C.gry, 0, 1, .5); return h + 3;
}
// 一行里换几种颜色的字
const segW = ls => ls.reduce((n, s) => n + D.tw(s[0]), 0), seg = (ls, x, y, al = .5) => { let X = rd(x - segW(ls) * al); for (const s of ls) { D.text(s[0], X, y, s[1], C.blk); X += D.tw(s[0]) } };
// 给几种长短的写法，挑摆得下的最长那种
const fitting = (ls, w = M().L.W - 14) => ls.find(l => segW(l) <= w) || ls[ls.length - 1];
// 一行字垫一条实底，长短跟着字走
const chalk = (ls, x, y) => { const w = segW(ls) + 14; UI.panel(rd(x - w / 2), y - 3, w, 18, { c: C.blk }); seg(ls, x, y) };
const tallOf = r => S.LEG[S.size(r)] + S.BH[S.size(r)] + (r >= 13 ? 22 : r > 10 ? 18 : 16);
const arrow = (x, y) => { y += Math.sin(UI.t * 8) > 0 ? 1 : 0; for (let j = 0; j < 5; j++) D.rect(x - 5 + j, y + j, 11 - j * 2, 1, C.blk, 1); for (let j = 0; j < 4; j++) D.rect(x - 4 + j, y + j, 9 - j * 2, 1, C.yel, 1) };
// n 个人在五条路上怎么站：双数就空出正中间
const STAND = [[], [2], [1, 3], [1, 2, 3], [0, 1, 3, 4], [0, 1, 2, 3, 4]];
const byRank = (a, b) => a.r - b.r || a.s - b.s || a.id - b.id;

// ---- 小牌：14×19，名册、规则、派兵用 ----
UI.mini = (c, x, y, o = {}) => {
  const n = 'mini' + Math.min(13, c.r) + '_' + c.s + '_' + (c.t ? 1 : 0); if (!D.has(n)) D.make(n, 14, 19, p => {
    const k = c.r >= 13; for (let j = 0; j < 19; j++) for (let i = 0; i < 14; i++) { const a = Math.min(i, 13 - i), b = Math.min(j, 18 - j); if (a + b === 0) continue; p(i, j, a === 0 || b === 0 ? C.ink : a === 1 || b === 1 ? (k ? C.g1 : i === 1 || j === 1 ? C.p2 : C.p0) : C.p1) }
    const put = (m, x, y, col) => { m = D.mas(m); for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) { const e = m.d[j * m.w + i]; if (e) p(x + i, y + j, col || e) } }, s = S.str(c.r); put(s === '10' ? 'nT' : 'n' + s, 2, 2, C[S.DARK[c.s]]); put('sip' + c.s, 7, 12); if (c.t) { p(10, 3, C.red); p(11, 3, C.red); p(10, 4, C.red); p(11, 4, C.red) }
  });
  const up = o.sel ? 3 : 0; if (o.sel) { D.rect(x - 1, y - up, 16, 19, C.yel, 1); D.rect(x, y - up - 1, 14, 21, C.yel, 1) } pin(n, x, y - up, { map: o.dead ? TORN : o.off ? DIM : null });
};
// 牌抽走了留下的空格
const hole = (x, y) => { D.box(x, y, 14, 19, C.dk, C.blk); D.rect(x + 2, y + 1, 10, 1, C.blk, 1); D.rect(x + 1, y + 17, 12, 1, C.dk2, 1) };
UI.icons = (x, y) => { const box = (x, id) => { D.rect(x, y, 15, 15, C.blk, 1); D.rect(x + 1, y + 1, 13, 13, UI.downId === id ? C.ln : C.dk2, 1); UI.area(id, x, y, 15, 15, 4) }; box(x, 'help'); D.text('?', x + 5, y + 1, C.yel, 0); x += 18; box(x, 'mute'); D.rect(x + 3, y + 6, 2, 4, C.wht, 1); D.rect(x + 5, y + 5, 1, 6, C.wht, 1); D.rect(x + 6, y + 4, 1, 8, C.wht, 1); if (M().muted) { D.line(x + 9, y + 5, x + 12, y + 10, 1, C.red, 1); D.line(x + 12, y + 5, x + 9, y + 10, 1, C.red, 1) } else { D.rect(x + 9, y + 6, 1, 4, C.wht, 1); D.rect(x + 11, y + 4, 1, 8, C.wht, 1) } };

// ==================== 本事的大牌 ====================
// 上头一格画，画的是冲起来什么样；中间名字，底下一句话。金本事是金边金底。宽窄跟着屏幕走，高矮跟着字数走
const PIC = 42; // 那格画多高
const deal = (w, h, r) => { D.rect(r, 0, w - r * 2, h, C.ink, 1); D.rect(0, r, w, h - r * 2, C.ink, 1); D.rect(1, 1, w - 2, h - 2, C.ink, 1); D.rect(2, 1, w - 4, h - 2, C.p2, 1); D.rect(1, 2, w - 2, h - 4, C.p2, 1); D.rect(2, 2, w - 3, h - 4, C.p0, 1); D.rect(2, 2, w - 4, h - 4, C.p1, 1) };
const edge = (x, y, w, h, c) => { D.rect(x, y, w, 1, c, 1); D.rect(x, y + h - 1, w, 1, c, 1); D.rect(x, y, 1, h, c, 1); D.rect(x + w - 1, y, 1, h, c, 1) };
const GHOST = ramp([[0, C.b0], [90, C.b1], [160, C.b2], [220, C.ice]]);
const still = { t: 0, still: 1, top: 1, noshadow: 1, nohand: 1 };
const man = (r, s, x, y, o = {}) => S.draw({ r, s, id: r * 7 + s, ...o.c }, x, y, { ...still, ...o }), foe = (r, x, y, o = {}) => S.draw({ r, foe: 1, id: r, k: 0 }, x, y, { ...still, ...o });
const num = (s, x, y, c) => S.digits(s, x, y, c || C.yel, C.ink), dead = (x, y, o) => D.spr('skull', x, y, { top: 1, ...o }), king = (s, x, y, o) => UI.kface(s, x, y, o);
const link = (x, y, w) => { for (let i = 0; i * 6 < w; i++) { const X = x + i * 6, k = i % 2; D.rect(X, y + (k ? 1 : 0), 7, k ? 3 : 5, C.ink, 1); D.rect(X + 1, y + 1 + (k ? 1 : 0), 5, k ? 1 : 3, k ? C.m2 : C.m1, 1); if (!k) D.rect(X + 2, y + 2, 3, 1, C.ink, 1) } }; // 一截铁链
const upto = (x, y) => { for (const [e, c] of [[1, C.ink], [0, C.g1]]) { for (let j = 0; j < 6; j++) D.rect(x - j - e, y + j - e, j * 2 + 1 + e * 2, 1 + e * 2, c, 1); D.rect(x - 2 - e, y + 6 - e, 5 + e * 2, 9 + e * 2, c, 1) } D.rect(x - 2, y + 6, 1, 9, C.g2, 1) }; // 往上的大箭头
// (x,y)＝正中、脚底；左右各能用 27 格，往上能用 37 格
const SHOW = [
  (x, y) => { [[-26, -21, 0], [-18, -26, 1], [-10, -21, 2]].forEach(([a, b, s]) => UI.mini({ r: 7, s }, x + a, y + b)); UI.plate(x + 8, y - 21, 3) },
  (x, y) => { man(4, 1, x - 13, y, { nohand: 0, face: 'fierce', arm: -.2 }); UI.plate(x + 7, y - 24, 2) },
  (x, y) => { UI.sback(x - 18, y); UI.sback(x - 10, y - 4); UI.sback(x - 2, y); num('+3', x + 12, y - 20) },
  (x, y) => { for (const [i, j] of [[-21, 12], [-17, 27], [-5, 31]]) { dead(x + i, y - j + 6, { map: GHOST }); for (let k = 0; k < 3; k++) D.rect(x + i - 2 + k * 2, y - j + 6, 1, 3 + (k & 1) * 2, C.b1, 1) } man(4, 1, x + 1, y, { face: 'fierce' }); num('+3', x + 14, y - 25) },
  (x, y) => { foe(4, x + 5, y, { face: 'hurt' }); foe(3, x + 22, y, { face: 'hurt' }); man(6, 2, x - 17, y, { face: 'fierce' }); for (let i = 0; i < 40; i++) { const Y = y - 11 - Math.sin(i / 39 * 3.14) * 6; D.rect(x - 12 + i, Y - 1, 1, 4, C.ink, 1); D.rect(x - 12 + i, Y, 1, 2, i > 30 ? C.g2 : C.wht, 1) } },
  (x, y) => { man(13, 0, x - 14, y + 9, { nohand: 0, face: 'fierce', arm: .2 }); UI.plate(x + 2, y - 27, 1.5) },
  (x, y) => { link(x - 21, y - 14, 42); foe(4, x, y, { face: 'fierce' }); UI.plate(x - 27, y - 18, 2); UI.plate(x + 11, y - 18, 3) },
  (x, y) => { king(1, x - 19, y, { face: 'fierce' }); UI.plate(x - 8, y - 17, 3); UI.plate(x + 11, y - 27, 4); for (const [a, b, n] of [[-6, -2, 20], [2, -7, 14], [-10, -30, 12]]) D.rect(x + a, y + b, n, 1, C.g2, 1) },
  (x, y) => { dead(x - 20, y - 5); D.text('→', x - 14, y - 14, C.g2, C.ink); man(5, 3, x + 8, y, { face: 'happy' }); num('+1', x + 16, y - 28) },
  (x, y) => { foe(3, x, y, { face: 'fierce' }); man(5, 0, x - 19, y, { face: 'happy' }); man(5, 1, x + 19, y, { face: 'happy' }); for (let i = 0; i <= 26; i++) { const a = i / 26 * 3.14, X = rd(x - Math.cos(a) * 16), Y = rd(y - 23 - Math.sin(a) * 11); if (i % 4 < 3) D.rect(X - 1, Y - 1, 3, 3, C.ink, 1) } for (let i = 0; i <= 26; i++) { const a = i / 26 * 3.14, X = rd(x - Math.cos(a) * 16), Y = rd(y - 23 - Math.sin(a) * 11); if (i % 4 < 3) D.px(X, Y, C.g2, 1) } },
  (x, y) => { man(6, 1, x - 11, y, { nohand: 0, face: 'happy', arm: .3, c: { up: 3 } }); upto(x + 15, y - 21); num('+1', x + 11, y - 34) },
  (x, y) => { man(5, 2, x - 24, y - 6, { rot: 1.57, face: 'dead' }); foe(5, x + 19, y, { face: 'hurt' }); for (const [e, c] of [[3, C.ink], [1, C.wht]]) D.line(x + 8, y - 27, x + 26, y - 6, e, c, 1) },
  (x, y) => { man(13, 3, x, y + 9, { face: 'happy' }); for (const [a, b] of [[-21, -6], [-18, -24], [17, -26], [21, -9]]) D.spr('pip1', x + a, y + b + 6, { top: 1 }) },
  (x, y) => { [4, 5, 6].forEach((r, i) => UI.mini({ r, s: [3, 0, 1][i] }, x - 27 + i * 11, y - 19 - i * 5)); UI.plate(x + 11, y - 15, 3) },
  (x, y) => { [2, 5, 3].forEach((r, i) => UI.mini({ r, s: 1 }, x - 27 + i * 11, y - (i % 2 ? 25 : 21))); UI.plate(x + 11, y - 15, 2) },
  (x, y) => { foe(6, x - 15, y - 5, { nohand: 0, face: 'fierce' }); D.ring(x - 15, y, 11, 1, C.p0, 1, .36); UI.plate(x + 1, y - 26, 1.5) },
];
const GLOW = { gold: ['or0', 'g0', 'w0'], 0: ['c0', 'c1', 'xr0'], 1: ['b0', 'n3', 'n1'], 2: ['tg0', 'dgrn', 'f0'] }; // 画的底色：放光的两道，和远处
const abLines = (id, w) => lines(R.ABILITY[id].text, w - 9, 2), ABH = {};
const abH = w => ABH[w] || (ABH[w] = PIC + 34 + 12 * Math.max(...R.ABILITY.map(a => abLines(a.id, w).length)) + 7);
const abCard = (id, w, gold) => D.snap('scab' + id + '_' + w + (gold ? 'g' : ''), w, abH(w), () => {
  const h = abH(w), ls = abLines(id, w), pw = w - 8, cx = w / 2, [g1, g2, g3] = GLOW[gold ? 'gold' : UI.abKind(id)]; deal(w, h, 2);
  edge(2, 2, w - 4, h - 4, gold ? C.g1 : C.p0); if (gold) { edge(3, 3, w - 6, h - 6, C.g2); for (const [a, b] of [[2, 2], [w - 5, 2], [2, h - 5], [w - 5, h - 5]]) D.rect(a, b, 3, 3, C.g0, 1) }
  D.rect(3, 3, pw + 2, PIC + 2, gold ? C.g0 : C.ink, 1);
  pin(D.snap('scabp' + id + '_' + w + (gold ? 'g' : ''), pw, PIC, () => {
    const fy = PIC - 5; for (let y = 0; y < PIC; y++) for (let x = 0; x < pw; x++) { const a = x + .5 - pw / 2, b = y - fy + 15, d = Math.hypot(a, b * 1.15), ray = Math.floor(Math.atan2(b, a) / 6.2832 * 20 + 20) % 2; D.px(x, y, y >= fy ? (y === fy ? C[g2] : C[g3]) : d > 34 && (x + y) % 2 ? C[g3] : ray ? C[g2] : C[g1], 1) }
    SHOW[id](rd(pw / 2), fy + 2);
  }), 4, 4);
  big(R.ABILITY[id].name, cx, PIC + 6, 'ink'); const y0 = PIC + 34 + rd((h - PIC - 34 - 6 - ls.length * 12) / 2); ls.forEach((l, i) => D.text(l, cx, y0 + i * 12, C.ink, 0, 1, .5));
});
const abBack = w => D.snap('scabback' + w, w, abH(w), () => { const h = abH(w); deal(w, h, 2); D.rect(4, 4, w - 8, h - 8, C.g0, 1); D.rect(5, 5, w - 10, h - 10, C.c0, 1); for (let y = 5; y < h - 5; y++) for (let x = 5; x < w - 5; x++) if ((x + y) % 8 === 0 || (x - y + 800) % 8 === 0) D.px(x, y, C.c2, 1); edge(7, 7, w - 14, h - 14, C.g1); D.disc(w / 2, h / 2, 17, C.g0, 1); D.disc(w / 2, h / 2, 15, C.c0, 1); D.spr(twice('crown'), w / 2, h / 2 + 8, { top: 1 }) });

// ==================== 老K 一排 ====================
// 四格：头像、几点、会什么。o.id 点了叫什么；o.sel 选中的是谁（牌的 id）；o.can(c) 能不能点；o.add 正要教给选中那个的本事，闪着
const KH = 47, ABW = 41;
function kings(r, x, y, w, o = {}) {
  const g = Math.floor(w / 4), spots = []; x += (w - g * 4) >> 1;
  for (let s = 0; s < 4; s++) {
    const c = r.cards.find(c => R.isK(c) && c.s === s), X = x + s * g + 1, W = g - 2, can = c && (!o.can || o.can(c)), on = c && o.sel === c.id, bx = X + ((W - ABW) >> 1), by = y + 30;
    if (on) { D.rect(X - 1, y - 2, W + 2, KH + 4, C.yel, 1); D.rect(X - 2, y - 1, W + 4, KH + 2, C.yel, 1) } UI.panel(X, y, W, KH, { c: on ? C.r1 : C.dk, ln: on ? C.ink : C.ln });
    if (!c) { UI.kface(s, bx + 6, y + 26, { map: UI.GRAY, face: 'dead' }); D.text('没了', bx + 16, y + 9, C.dgry, 0); continue }
    const hop = on && o.hop ? rd(o.hop) : 0; UI.kface(s, bx + 6, y + 26 - hop, { face: on ? 'happy' : 'idle', map: can ? 0 : DIM }); S.digits(c.r, bx + 17, y + 11, can ? C.wht : C.gry, C.blk); D.text('点', bx + 18 + S.numW(c.r), y + 9, can ? C.gry : C.dgry, 0);
    for (let j = 0; j < 3; j++) { const a = c.ab[j]; if (a != null) UI.badge(a, bx + j * 14, by, { dim: !can }); else if (on && o.add != null && j === c.ab.length) { if (UI.t * 2.4 % 1 < .7) UI.badge(o.add, bx + j * 14, by); else UI.slot(bx + j * 14, by) } else UI.slot(bx + j * 14, by) }
    spots[c.id] = [bx + Math.min(2, c.ab.length) * 14 + 6, by + 7]; if (can && o.id) UI.area(o.id, X, y, W, KH, 1, c.id);
  }
  return spots; // 每个老K 下一样本事落在哪一格
}

root.Cards = { pin, ramp, wood, DEADMAP, DIM, TORN, torn, twice, big, bigImg, lines, plate, sign, head, seg, segW, fitting, chalk, tallOf, arrow, STAND, byRank, hole, man, foe, abCard, abBack, abH, kings, KH };
})(window);
