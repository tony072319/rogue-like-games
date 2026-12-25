'use strict';
// 效果图第二版：每张一个函数
(function (root) {
const D = root.Draw, C = D.C, T = root.Tile, A = root.Army, B = root.Big, S = root.Scene, W = root.Word, P = root.Pics, K = root.Clip, { cl, mix, H, TAU, pin } = S, R = Math.round, { box, VW, VH, brush, small, pill, btn } = P, TK = K.TK;
const open = (n, l = 30) => { D.palette(); D.size(document.getElementById('cv'), VW, VH); S.felt({ rim: 0 }); D.lit(l) };
// ---- 摆牌那一屏，照着给的局面画 ----  o＝{wave, deck, foe 对面的牌, lane 各走哪一路, n 多少只, big, next 下把出几张, row 三排, tag 三排的名, on 亮着的牌型, out 要换下来的}
const deskAt = o => { D.palette(); D.size(document.getElementById('cv'), VW, VH); S.felt({ rim: 0 }); D.lit(18); D.glow(136, 320, 330, 175, 1.05); D.glow(136, 450, 170, 200);
  S.horde(P.mob(o.foe, o.lane, o.seed), .4); P.wall(o.next); P.top({ deck: o.deck, wave: o.wave }); P.strip(140, o.foe, { lane: o.lane, n: o.n, big: o.big });
  o.row.forEach((row, j) => P.SLOTS[j].forEach((q, i) => B.draw({ r: row[i][0], s: row[i][1] }, P.CX(q), P.CY[j], {}))); for (const [j, i] of o.out || []) pill('换', P.CX(P.SLOTS[j][i]) + 11, P.CY[j] - 26, 'fa1', 'fa4', 17);
  o.tag.forEach(([n, q], j) => P.rowTag(j, n, q)); P.ladder(350, o.on) };
// ---- 一：还摸不摸 ----
P.p1 = () => { deskAt({ wave: '第三波', deck: 32, foe: [['t1', 1, '10'], ['bird', 1, '10'], ['t3', 2], ['t7', 1, '70'], ['ba', 1, '50'], ['zh', 2]], lane: { t1: 0, bird: 0, t3: 2, t7: 3, ba: 3, zh: 4 }, n: 300, next: 4, seed: 9,
    row: [[[9, 3], [9, 2], [13, 2]], [[7, 0], [7, 3], [11, 0], [11, 3], [7, 2]], [[3, 1], [6, 1], [10, 1], [12, 1], [4, 0]]], tag: [['一对'], ['葫芦', { hot: 1 }], ['听同花', { c: 'fa3' }]], on: ['一对', '葫芦'], out: [[2, 4]] });
  D.spr(B.suit(1), 226, 366, { ax: 7.5, ay: 0, top: 1, sc: .8 }); D.text('还剩7', 236, 370, C.fa4, C.ink, 1); brush('还摸不摸？', 118, 390, 36, 'gold');
  const x0 = 70, y0 = 442; for (let i = 6; i >= 0; i--) B.draw({ back: 1 }, x0 - 22 - i * .6, y0 + i * 1.4 - 4, { noshadow: i < 6, rot: 0 }); [[-.18, -2, 0], [-.04, 12, -5], [.1, 27, -6], [.24, 41, -1]].forEach(([r, dx, dy], i) => B.draw({ back: 1 }, x0 + dx, y0 + dy + 2, { rot: r, lift: 4 + i }));
  const wall = (x, y) => { D.rect(x + 1, y + 1, 11, 17, C.ink, 1); D.rect(x + 2, y + 2, 9, 5, C.iv2, 1); D.rect(x + 2, y + 2, 9, 1, C.iv3, 1); D.rect(x + 2, y + 7, 9, 10, C.jd2, 1); D.rect(x + 2, y + 7, 9, 1, C.jd3, 1); D.rect(x + 2, y + 16, 9, 1, C.jd1, 1) }; for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) wall(158 + i * 12, 446 - r * 11); for (let i = 0; i < 4; i++) D.spr(P.tback(), 175 + i * 20, 421 - (i === 1 || i === 2 ? 4 : 0), { ax: 8, ay: 9, rot: (i - 1.5) * .12, top: 1 });
  D.text('你摸四张', 70, 474, C.p2, C.ink, 1, .5); D.text('它们出四张', 205, 474, C.p2, C.ink, 1, .5); D.text('六成能凑成同花', 70, 490, C.fa3, C.ink, 1, .5); D.text('三成会碰', 205, 490, C.cy3, C.ink, 1, .5);
  btn('', 10, 512, 122, 44, {}); D.rect(12, 514, 118, 40, C.nv2, 1); small('再摸一把', 71, 526, { px: 22 }); D.text('打赢多亮一样', 71, 539, C.p2, 0, 1, .5); btn('', 140, 512, 122, 44, { red: 1 }); small('开打', 201, 534, { px: 28 }); D.text('已经摸了两把，打赢亮两样，挑一样', 136, 567, C.p1, C.ink, 1, .5) };
// ---- 二：摸到四张，只能留两张 ----
P.p2 = () => { deskAt({ wave: '第三波', deck: 28, foe: [['bird', 1, '10'], ['fa', 1, '50'], ['t7', 1, '70'], ['t9', 1, '90'], ['w8', 2], ['s2', 1, '20'], ['zh', 3]], lane: { bird: 0, fa: 0, t7: 1, t9: 1, w8: 2, s2: 3, zh: 4 }, n: 400, big: 1, next: 5, seed: 3,
    row: [[[11, 0], [11, 3], [5, 3]], [[4, 3], [4, 2], [13, 3], [4, 0], [13, 2]], [[6, 1], [7, 1], [8, 1], [3, 0], [2, 2]]], tag: [['一对'], ['葫芦', { hot: 1 }], ['差两张', { c: 'fa3' }]], on: ['一对', '葫芦'], out: [[2, 3], [2, 4]] });
  brush('只能留两张', 136, 388, 34, 'gold'); const HX = [36, 103, 169, 236], HY = [472, 468, 468, 472], HR = [-.05, -.015, .015, .05];
  [[9, 0, '顺子', '砸八万'], [10, 2, '顺子', '砸八万'], [2, 1, '同花', '砸二条'], [12, 1, '同花', '砸八万']].forEach(([r, s, a, b], i) => { const x = HX[i], f = i > 1; B.draw({ r, s }, x, HY[i], { big: 1, rot: HR[i], lift: 3 }); box(x - 31, 409, 62, 17, f ? 'c1' : 'nv0', f ? 'xr5' : 'fa2'); D.text('凑' + a, x, 411, C.fa4, 0, 1, .5); box(x - 31, 516, 62, 17, 'nv0', 'cy0'); D.text(b, x, 518, C.cy3, 0, 1, .5) });
  D.text('留 9 和 10 是顺子，留 2 和 Q 是同花', 136, 543, C.p2, C.ink, 1, .5); D.text('剩下两张甩出去砸怪', 136, 561, C.p1, C.ink, 1, .5) };
// ---- 二半：换个位子 ----
P.p2b = () => { K.table(TK.s0 + .04);
  const arc = (x0, x1, y, h, c) => { const pt = u => [mix(x0, x1, u), y + h * Math.sin(u * Math.PI)]; for (const [w, k] of [[5, 'ink'], [3, c]]) { for (let i = 0; i < 24; i++) { const a = pt(i / 24), b = pt((i + 1) / 24); D.line(a[0], a[1], b[0], b[1], w, C[k], 1) } for (const q of [-1, 1]) D.line(x1, y, x1 + q * 6 - Math.sign(x1 - x0) * 2, y + Math.sign(h) * 7, w, C[k], 1) } };
  arc(P.CX(2) + 6, P.CX(4), 246, -26, 'fa4'); arc(P.CX(4) - 6, P.CX(2), 288, 20, 'cy3');
  D.text('每种怪认准一路下来，开打前就看得见', 136, 512, C.p1, C.ink, 1, .5); D.text('同一排里随便换位子，牌型不变', 136, 530, C.p1, C.ink, 1, .5) };
// ---- 三：割怪 ----
P.p3 = () => { K.gourd(TK.gourd + 1.12); D.text('大块头得先打残，葫芦才收得动', 136, 561, C.p1, C.ink, 1, .5) };
P.p3b = () => { K.mow(TK.duo + .19); D.text('兵自己打。按钮亮了，点一下放一招', 136, 561, C.p1, C.ink, 1, .5) };
// ---- 四：牌型大小 ----
const mini = (r, s) => { const n = 'mn' + r + '_' + s; if (D.has(n)) return n; return D.make(n, 19, 24, p => { for (let y = 0; y < 24; y++) for (let x = 0; x < 19; x++) { const a = Math.min(x, 18 - x), b = Math.min(y, 23 - y); if (a + b < 2) continue; const e = a === 0 || b === 0 || a + b === 2; p(x, y, e ? C.ink : x === 1 || y === 1 ? C.wht : x === 17 || y === 22 ? C.p0 : C.p2) } const c = C[A.INK[s]]; if (r === 14) ['..##..', '.####.', '.#..#.', '##..##', '######', '##..##', '##..##', '##..##', '##..##'].forEach((q, j) => { for (let i = 0; i < 6; i++) if (q[i] === '#') p(7 + i, 3 + j, c) }); else { const m = D.mas('N' + A.N(r)); A.stamp(p, 'N' + A.N(r), Math.round((19 - m.w) / 2), 1, c) } A.stamp(p, 'mp' + s, 5, 13) }) };
let GREY; const grey = () => GREY || (GREY = D.swap({ wht: 'gry', p2: 'gry', p1: 'gry', p0: 'dgry', sp: 'nv2', sl: 'nv2', b1: 'nv2', he: 'nv2', hl: 'nv2', c0: 'nv1', cb: 'nv2', cg: 'nv2', gn0: 'nv1', di: 'nv2', dl: 'nv2', or1: 'nv1' }));
const ROWS = [
  ['pair', '一对', '', [[8, 0], [8, 1], [13, 3], [6, 2], [3, 0]], 2, '哥俩好', '俩人一起抡大刀'],
  ['two', '两对', '', [[8, 0], [8, 1], [5, 3], [5, 2], [11, 0]], 4, '左右开弓', '左右各砍一刀'],
  ['trips', '三张', '三张一样', [[8, 0], [8, 1], [8, 3], [12, 2], [4, 1]], 3, '三板斧', '斧头绕着圈砍'],
  ['str', '顺子', '五张连着', [[4, 0], [5, 1], [6, 3], [7, 2], [8, 1]], 5, '一路顺风', '排成一队冲到底'],
  ['flush', '同花', '五张同花色', [[13, 1], [11, 1], [7, 1], [4, 1], [2, 1]], 5, '五朵金花', '换个花色换个招'],
  ['full', '葫芦', '三带二', [[9, 0], [9, 1], [9, 3], [13, 2], [13, 3]], 5, '宝葫芦', '把怪吸进去'],
  ['quads', '炸弹', '四张一样', [[8, 0], [8, 1], [8, 2], [8, 3], [14, 0]], 4, '一锅端', '炸掉一大片'],
  ['sf', '同花顺', '', [[5, 0], [6, 0], [7, 0], [8, 0], [9, 0]], 5, '神龙摆尾', '全场扫一遍'],
  ['royal', '皇家同花顺', '', [[10, 1], [11, 1], [12, 1], [13, 1], [14, 1]], 5, '朕不玩了', '掀桌子，全飞'],
];
P.p4 = () => {
  D.palette(); D.size(document.getElementById('cv'), VW, VH); D.begin(); D.rect(0, 0, VW, VH, C.nv0); D.lit(255); for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) if ((x + y) % 4 === 0 && ((x >> 3) + (y >> 3)) % 2) D.px(x, y, C.nv1);
  brush('牌型大小', 136, 22, 33, 'gold'); D.text('越往下越大。单张 2 最小，A 最大', 136, 43, C.p2, 0, 1, .5); D.text('灰的牌是凑数的，不算', 136, 58, C.gry, 0, 1, .5);
  const y0 = 74, dy = 55; ROWS.forEach(([k, name, ex, cs, used, mv, d], i) => { const y = R(y0 + i * dy); box(5, y, VW - 10, 53, 'nv1', 'nv3');
    cs.forEach(([r, s], j) => { const on = j < used, x = 11 + j * 20, yy = y + (on ? 13 : 16); D.rect(x + 1, yy + 2, 19, 24, C.ink, 1, .5); D.spr(mini(r, s), x, yy, { ax: 0, ay: 0, top: 1, map: on ? null : grey() }) });
    D.text(name, 118, y + 3, C.yel, 0, 1); if (ex) D.text(ex, 118 + D.tw(name) + 6, y + 3, C.gry, 0, 1); small(mv, 115, y + 26, { al: 0, px: 23, sty: i > 6 ? 'red' : 'gold' }); D.text(d, 118, y + 38, C.p1, 0, 1);
    P.RART[k](VW - 33 - (k === 'royal' ? 2 : 0), y + 27) });
  D.text('顺子、同花都要五张。A2345 也算顺子', 136, VH - 15, C.p1, 0, 1, .5) };
// ---- 五：怪长什么样 ----
const LIST = [['t1', '一筒', '来十只，好砸'], ['s5', '五条', '来五十，咬人'], ['w8', '八万', '来八十，皮厚'], ['bird', '幺鸡', '专啄后排'], ['zh', '红中', '专找老K'], ['ba', '白板', '挡在前头'], ['fa', '发财', '砍倒有赏'], ['be', '北风', '吹倒一排兵'], ['BIG', '大块头', '三张碰出来']];
P.p5 = (t = .6) => { open(5); D.glow(136, 180, 260, 210); D.glow(136, 470, 240, 230); brush('麻将来啦', 136, 23, 34, 'gold'); D.text('牌上是几，就来几十只。越大越难砸', 136, 44, C.p2, C.ink, 1, .5);
  const w = 86, h = 92, y0 = 61; LIST.forEach(([k, name, d], i) => { const c = i % 3, r = i / 3 | 0, x = 5 + c * (w + 2), y = y0 + r * (h + 2), cx = x + w / 2; box(x, y, w, h, 'nv0', 'tb3'); D.rect(x + 2, y + 2, w - 4, 60, C.tb2, 1); for (let j = 2; j < 62; j++) for (let q = 2; q < w - 2; q++) if ((q + j * 2) % 8 === 0 && (j & 1)) D.px(x + q, y + j, C.tb1, 1); D.rect(x + 2, y + 56, w - 4, 6, C.tb1, 1);
    if (k === 'bird') T.draw('bird', cx, y + 58, { t, ph: .1, sc: 2.6, up: 10, z: 2.4, top: 1, noshadow: 1 }); else T.draw(k === 'BIG' ? 'w8' : k, cx + (k === 'BIG' ? 5 : 0), y + 59, { t, ph: i * .13 + .3, z: 3, still: 1, noarm: k !== 'BIG', top: 1, noshadow: 1 });
    D.text(name, cx, y + 63, C.yel, 0, 1, .5); D.text(d, cx, y + 77, C.p1, 0, 1, .5) });
  root.Boss.draw((u, tt) => { const a = u * 6.1 + .55 + tt * .3; return [142 + Math.sin(a) * 100 * Math.min(1, u * 2.4 + .35) - u * 14, 530 - u * 172 + Math.cos(u * 13) * 4] }, t); brush('一条龙', 50, 542, 32, 'red'); D.text('最后一波的老大', 50, 561, C.p2, C.ink, 1, .5) };
// ---- 六：打赢了，挑一样 ----
const face = (x, y, w, h, o) => { D.rect(x + 2, y + 3, w - 2, h, C.ink, 1, .6); box(x, y, w, h, 'nv1', o.on ? 'fa4' : 'g0'); if (o.on) { D.rect(x - 1, y + 2, 1, h - 4, C.fa3, 1); D.rect(x + w, y + 2, 1, h - 4, C.fa3, 1); D.rect(x + 2, y - 1, w - 4, 1, C.fa3, 1); D.rect(x + 2, y + h, w - 4, 1, C.fa3, 1) } const H1 = o.top || 104; D.rect(x + 2, y + 2, w - 4, H1, C[o.bg], 1); for (let j = 0; j < H1; j++) for (let i = 0; i < w - 4; i++) { const a = Math.atan2(j - H1 * .56, i - (w - 4) / 2); if (((a / TAU * 20 + 40) | 0) & 1) D.px(x + 2 + i, y + 2 + j, C[o.ray], 1) } D.rect(x + 2, y + 2 + H1, w - 4, 1, C[o.on ? 'fa3' : 'g0'], 1) };
const ITEM = [
  { n: '红中归你', d: ['当百搭用', '缺啥顶啥'], bg: 'xr0', ray: 'tr0', f(x, y, t) { T.draw('zh', x, y + 28, { t, z: 3, still: 1, noarm: 1, top: 1, noshadow: 1 }) } },
  { n: '捞个回来', d: ['死掉的牌里', '挑一张救活'], bg: 'nv0', ray: 'nv2', f(x, y) { for (let i = 0; i < 3; i++) B.draw([{ r: 10, s: 1 }, { r: 6, s: 0 }, { r: 12, s: 2 }][i], x - 30 + i * 30, y + (i === 1 ? -8 : 6), { rot: (i - 1) * .16, map: i === 1 ? null : P.GRM || (P.GRM = P.greyMap()), lift: i === 1 ? 6 : 1, top: 1, noshadow: 1 }) } },
  { n: '回马枪', d: ['顺子冲到底', '再冲回来一趟'], bg: 'or0', ray: 'fa0', on: 1, f(x, y) { for (const [d, k] of [[-24, 1], [24, -1]]) for (let j = 0; j < 3; j++) { const yy = y + k * (-20 + j * 17); for (let i = 0; i < 16; i++) for (const q of [-1, 1]) D.line(x + d + q * i, yy + k * i * .75, x + d + q * i, yy + k * i * .75 + 7, 1, i > 14 ? C.ink : k > 0 ? (q < 0 ? C.fa4 : C.fa3) : (q < 0 ? C.cy3 : C.cy2), 1) } } },
  { n: '再弹一下', d: ['甩牌砸掉一张', '弹起来再砸一张'], bg: 'nv0', ray: 'nv1', f(x, y) { const pt = [[-52, 34], [-10, -24], [40, 18]]; for (let i = 0; i < 2; i++) for (let k = 0; k < 26; k++) { const u = k / 25, a = pt[i], b = pt[i + 1], xx = mix(a[0], b[0], u), yy = mix(a[1], b[1], u) - Math.sin(u * 3.14) * 14; if (k % 3) D.rect(x + xx, y + yy, 2, 2, k % 3 > 1 ? C.cy3 : C.cy2, 1) } S.broken('w8', x - 12, y - 6, .3, 3, 1); S.broken('t1', x + 40, y + 34, .22, 5, 1); B.draw({ r: 9, s: 2 }, x + 8, y + 6, { rot: .5, sc: 1, top: 1, noshadow: 1 }) } },
];
// 会动的那段：四张盖着的飞进来，一张一张翻开，最后一张是葫芦送的；点中一张，别的让开
const RW = 126, RH = 192, spot = i => [7 + (i % 2) * (RW + 6), 96 + (i / 2 | 0) * (RH + 8)];
const shot = i => D.snap('rw' + i, RW, RH, () => { const it = { ...ITEM[i], on: 0 }; face(0, 0, RW, RH, it); it.f(RW / 2, 58, .8); small(it.n, RW / 2, 124, { px: 24 }); D.text(it.d[0], RW / 2, 144, C.p2, 0, 1, .5); D.text(it.d[1], RW / 2, 162, C.p2, 0, 1, .5) });
const cover = g => D.snap('rwb' + g, RW, RH, () => { box(0, 0, RW, RH, g ? 'fa1' : 'c1', g ? 'fa4' : 'p2'); D.rect(5, 5, RW - 10, RH - 10, C[g ? 'g1' : 'g0'], 1); D.rect(6, 6, RW - 12, RH - 12, C[g ? 'fa0' : 'c0'], 1); for (let y = 8; y < RH - 8; y++) for (let x = 8; x < RW - 8; x++) if (((x + y) % 12 < 3) !== ((x - y + 600) % 12 < 3)) D.px(x, y, C[g ? 'fa1' : 'c1'], 1); D.disc(RW / 2, RH / 2, 30, C[g ? 'g1' : 'g0'], 1); D.disc(RW / 2, RH / 2, 28, C[g ? 'xr0' : 'nv0'], 1); if (g) D.spr(S.gourd(), RW / 2, RH / 2 + 24, { ax: 36, ay: 104, sc: .46, top: 1 }); else D.spr('crown', RW / 2, RH / 2 - 1, { ax: 7.5, ay: 4, sc: 2.6, top: 1 }) });
P.reveal = t => {
  const { seg, pop, sprg, ring, shake } = K, EA = S.EA; open(6, 20); D.glow(136, 280, 280, 330); for (let i = 0; i < 4; i++) shot(i); cover(0); cover(1); const u = t - TK.pick - .3; P.top({ deck: 37 }); // 开头从黑里亮出来；甩出去的六张回牌堆，31 变 37
  const hit = i => TK.flip + i * .3 + (i === 3 ? .24 : 0), k = pop(u) * cl(u * 8, 0, 1), tp = t - TK.tap;
  D.shx = R(shake(t, hit(3) + .1, .25, 85, 3) + shake(t, TK.tap, .2, 90, 2));
  const list = [0, 1, 3, 2]; for (const i of list) { const [x, y] = spot(i), late = i === 3 ? .55 : i * .07, a = u - .08 - late; if (a <= 0) continue; const e = sprg(a * 1.1, 9, 14), f = seg(t, hit(i), hit(i) + .26), fx = Math.cos((1 - EA.io(f)) * Math.PI), shown = f > .5, pickd = i === 2 && tp > 0, away = tp > 0 && i !== 2 ? EA.in(seg(tp, .05, .4)) : 0; if (away >= 1) continue;
    let X = mix(136, x + RW / 2, e), Y = mix(640, y + RH / 2, e) + away * 520, rot = (1 - cl(a * 3, 0, 1)) * (i & 1 ? .5 : -.5) + away * (i & 1 ? .6 : -.6), sc = 1 + Math.sin(f * Math.PI) * .1; if (pickd) { const g = EA.io(seg(tp, .15, .55)); X = mix(X, 136, g); Y = mix(Y, 262, g); sc = (1 + g * .22) * (tp < .15 ? 1 - Math.sin(tp / .15 * Math.PI) * .05 : 1) }
    if (shown || pickd) { const gl = i === 3 && f > .5 && t < hit(3) + 1 || pickd; if (gl) for (let q = 0; q < 22; q++) { const an = q / 22 * TAU + t * .7, r0 = 62 * sc, r1 = r0 + 60 * Math.min(1, (pickd ? tp : t - hit(3)) * 3) + H(q) * 26; D.line(X + Math.cos(an) * r0, Y + Math.sin(an) * r0 * 1.45, X + Math.cos(an) * r1, Y + Math.sin(an) * r1 * 1.45, q & 1 ? 2 : 1, C[q & 1 ? 'fa3' : 'fa2']) } }
    const n = shown ? shot(i) : cover(i === 3 ? 1 : 0), lift = 3 + Math.sin(f * Math.PI) * 10 + (1 - cl(a * 2, 0, 1)) * 12; for (let j = -RH / 2 | 0; j < RH / 2; j += 1) D.rect(X - RW / 2 * Math.abs(fx) * sc + lift * .6, Y + j * sc + lift * .9, RW * Math.abs(fx) * sc, 1, C.tb0); D.spr(n, X, Y - lift, { ax: RW / 2, ay: RH / 2, rot, sx: Math.max(.03, Math.abs(fx)), sc, top: 1 });
    const v = (t - hit(i) - .13) / .4; if (v > 0 && v < 1) for (let q = 0; q < (i === 3 ? 26 : 12); q++) { const an = q / (i === 3 ? 26 : 12) * TAU + i, r = 60 + EA.out(v) * (i === 3 ? 90 : 46); D.line(X + Math.cos(an) * r * .8, Y + Math.sin(an) * r * 1.25, X + Math.cos(an) * (r * .8 + 9 * (1 - v)), Y + Math.sin(an) * (r * 1.25 + 9 * (1 - v)), 2, C[['fa4', 'fa3', 'wht'][q % 3]], 1) } }
  if (k > .03) brush('打赢了 挑一样', 136, 52, 34, 'gold', { sc: k }); if (u > .25) D.text(t > hit(3) + .1 ? '摸了三把亮三样，宝葫芦又多亮一样' : '摸了三把，亮三样', 136, 74, C.p2, C.ink, 1, .5);
  if (tp > -.7 && tp < .14) { const g = EA.io(seg(tp, -.7, -.05)); ring(mix(150, 78, g), mix(600, 400, g), tp > -.04) }
  if (tp > .45) { small('以后顺子都冲个来回', 136, 424, { px: 22, sc: pop(tp - .45) }); D.text('拿了管一整局，后面还能叠', 136, 446, C.p1, C.ink, 1, .5) }
  if (u < .3) D.dith(0, 27, VW, VH - 27, C.nv0, 1 - cl(u / .3, 0, 1), 1); D.shx = 0 };
P.p6 = (t = .8) => { open(6, 20); D.glow(136, 280, 280, 330); P.top({ deck: 37 }); brush('打赢了 挑一样', 136, 52, 34, 'gold'); D.text('摸了三把亮三样，宝葫芦又多亮一样', 136, 74, C.p2, C.ink, 1, .5);
  const w = 126, h = 192; ITEM.forEach((it, i) => { const x = 7 + (i % 2) * (w + 6), y = 96 + (i / 2 | 0) * (h + 8); face(x, y, w, h, it); it.f(x + w / 2, y + 58, t); small(it.n, x + w / 2, y + 124, { px: 24 }); D.text(it.d[0], x + w / 2, y + 144, C.p2, 0, 1, .5); D.text(it.d[1], x + w / 2, y + 162, C.p2, 0, 1, .5) });
  btn('', 70, 510, 132, 40, { red: 1 }); small('就它了', 136, 530, { px: 24 }); D.text('拿了管一整局，后面还能叠', 136, 562, C.p1, C.ink, 1, .5) };
// ---- 七：下一桌去哪 ----
const tileAt = (k, x, y, rot = 0, sc = 1) => { const num = typeof k === 'number', n = num ? root.Boss.tong(k) : T.make(k, 2), m = D.mas(n); D.spr(n, x, y, { ax: m.w / 2, ay: m.h / 2, rot, top: 1, sc: sc * (num ? .9 : 1) }) };
const TABLE = [
  { n: '清一色', d: ['全是筒子，一筒到九筒都来', '花样少，好防，可是来得多'], r: '打赢挑一样', sty: 'gold', f(x, y) { [1, 3, 5, 7, 8, 9].forEach((k, i) => tileAt(k, x + i * 36, y + (i & 1 ? 4 : -2), (H(i * 3) - .5) * .28)) } },
  { n: '对对胡', d: ['一出就是一对，动不动就碰', '不好打，可是赏得多'], r: '打赢挑两样', sty: 'red', hot: 1, f(x, y) { ['w8', 'w8', 's5', 's5', 'fa', 'fa'].forEach((k, i) => tileAt(k, x + i * 32 + (i / 2 | 0) * 9, y + (i & 1 ? 2 : -2), (i & 1 ? .08 : -.08))) } },
];
P.p7 = (t = .8) => { open(7, 20); D.glow(136, 300, 280, 330); P.top({ deck: 46, wave: '第三波' }); brush('下一桌去哪？', 136, 52, 34, 'gold'); D.text('三波一桌。换桌就把牌全收回来重洗', 136, 74, C.p2, C.ink, 1, .5);
  // 一局四桌：走到哪了
  const px = i => 40 + i * 64; D.rect(px(0), 114, 192, 3, C.ink, 1); D.rect(px(0), 114, 40, 2, C.fa3, 1); for (let i = 0; i < 4; i++) { const x = px(i), y = 115; if (i === 3) { D.spr(root.Boss.head(1), x, y, { ax: 48, ay: 46, sc: .42, top: 1 }) } else { D.disc(x, y, 12, C.ink, 1); D.disc(x, y, 10.5, C[i === 0 ? 'fa2' : 'nv2'], 1); if (i === 0) { D.line(x - 5, y, x - 1, y + 4, 2, C.wht, 1); D.line(x - 1, y + 4, x + 6, y - 5, 2, C.wht, 1) } else D.text(i === 1 ? '？' : '？', x + 1, y - 6, C.p1, 0, 1, .5) } D.text(['头一桌', '第二桌', '第三桌', '一条龙'][i], x, 134, C[i === 0 ? 'fa3' : i === 1 ? 'p2' : 'gry'], C.ink, 1, .5) }
  TABLE.forEach((q, i) => { const x = 8, y = 158 + i * 196, w = 256, h = 186; D.rect(x + 2, y + 3, w - 2, h, C.ink, 1, .6); box(x, y, w, h, 'nv1', q.hot ? 'red' : 'g0'); D.rect(x + 2, y + 2, w - 4, 78, C.tb2, 1); for (let j = 2; j < 80; j++) for (let k = 2; k < w - 2; k++) if ((k + j * 2) % 12 === 0 && (j & 1)) D.px(x + k, y + j, C.tb1, 1); D.rect(x + 2, y + 80, w - 4, 4, C.w2, 1); D.rect(x + 2, y + 80, w - 4, 1, C.w4, 1); D.rect(x + 2, y + 84, w - 4, 1, C.ink, 1); q.f(x + 38, y + 40); brush(q.n, x + 48, y + 106, 32, q.sty); box(x + w - 98, y + 95, 88, 22, q.hot ? 'fa0' : 'nv2', q.hot ? 'fa3' : 'nv3'); D.text(q.r, x + w - 54, y + 100, C[q.hot ? 'fa4' : 'p2'], 0, 1, .5); D.text(q.d[0], x + 14, y + 132, C.p2, 0, 1); D.text(q.d[1], x + 14, y + 152, C.p1, 0, 1) }) };
})(window);
