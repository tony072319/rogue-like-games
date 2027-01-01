'use strict';
// 一条一条查规则：node test/rules.js
const R = require('../rules.js'), { Game, N, TOP, TS, MID, FOE, DT } = R; let bad = 0, n = 0;
const ok = (c, s) => { n++; if (!c) { bad++; console.log('✗', s) } }, near = (a, b, e, s) => ok(Math.abs(a - b) <= e, `${s}：要 ${b}，得 ${typeof a === 'number' ? a.toFixed(3) : a}`);
const run = (g, sec, i = {}, until) => { const L = []; for (let k = 0; k < sec / DT; k++) { for (const e of g.step(typeof i === 'function' ? i(g) : i)) L.push(e); if (until && until(g, L)) break } return L }, has = (L, k) => L.filter(e => e.k === k);
const open = (g, c, r0, r1) => { for (let r = r0; r <= r1; r++) { const t = g.at(c, r); t.solid = false; t.ore = null; t.room = null } };

{ // 挖：裸钻头敲第一格 3 下，铁 4 下、掉两块；每 0.35 秒一下
  const g = new Game({ seed: 3 }), L = run(g, 9, { y: 1 }), h = has(L, 'hit'), b = has(L, 'break'); const a = h.filter(e => e.r === b[0].r && e.c === b[0].c).length, c = h.filter(e => e.r === b[1].r && e.c === b[1].c).length;
  ok(b[0].r === 2 && b[1].r === 3, '先碎第 2 格再碎第 3 格'); near(a, 3, 0, '头一格要敲几下'); near(c, 4, 0, '铁要敲几下'); ok(b[1].ore === 'iron' && b[1].n === 2, '第一团铁掉两块'); }
{ const g = new Game({ seed: 3 }); let last = null, gaps = []; for (let k = 0; k < 60 * 6; k++) for (const e of g.step({ y: 1 })) if (e.k === 'hit') { if (last && last.r === e.r) gaps.push(g.t - last.t); last = { r: e.r, t: g.t } } near(gaps.reduce((a, b) => a + b) / gaps.length, .35, .02, '两下隔多久') }
{ // 拖：越多越慢，照公式
  const g = new Game({ seed: 1 }); for (const [k, v] of [[0, 1], [1, .943], [2, .829], [3, .658], [4, .43], [5, .145]]) near(g.drag(k), v, .001, `拖 ${k} 块剩几成速度`); g.lv.carry = 1; near(g.drag(7), .398, .001, '力气 1 级拖 7 块'); }
{ // 飞多快
  const g = new Game({ seed: 1 }); open(g, MID, 0, 20); g.me.y = TOP + 30; run(g, .6, { y: 1 }); const y = g.me.y; run(g, 1, { y: 1 }); near(g.me.y - y, 56, 1.5, '一秒飞几像素'); }
{ // 拖回家：铁进箱子，倒计时才开始走
  const g = new Game({ seed: 3 }); ok(!g.go, '没运回铁之前不倒计时'); run(g, 9, { y: 1 }); const L = run(g, 20, q => q.load.length >= 2 ? { y: -1 } : { grab: true }, q => q.store.iron >= 2); ok(g.store.iron === 2, `铁进了箱子（${g.store.iron}）`); ok(g.go && has(L, 'count').length === 1, '头一块铁进箱子，倒计时开始'); near(g.len, 60, 0, '头一拨等多久');
  // 买东西
  ok(g.can('meter') && !g.can('drill'), '两块铁买得起钟，买不起钻头'); ok(g.buy('meter') && g.store.iron === 0 && g.lv.meter === 1, '买钟'); ok(!g.buy('drill'), '铁不够就买不了'); g.take();
  const M = run(g, 70, {}, (q, l) => has(l, 'wave').length); ok(has(M, 'soon').length === 1, '买了钟会先响一回'); const w = has(M, 'wave')[0]; ok(w && w.list.length === 1 && w.list[0] === 'walker', '头一拨只来一只走路的');
  run(g, 1.5, { y: -1 }); ok(g.gun.seat, '打起来，人进了罩子就坐上炮台'); g.step({ seat: true }); run(g, .5); ok(!g.gun.seat && g.home, '打到一半能下来，不会被拽回去'); run(g, 1, { y: -1 }); ok(g.gun.seat, '往上一飞又坐上去'); const P = run(g, 30, q => ({ aim: q.foes[0] ? Math.atan2(-(q.foes[0].y - 11 - R.CY), q.foes[0].x) : null }), (q, l) => has(l, 'calm').length); ok(has(P, 'die').length === 1 && has(P, 'calm').length === 1, '打死了就歇下来'); ok(!g.gun.seat, '打完自己下炮台'); ok(g.hp >= 764, `上上下下耽误了两秒，也就挨一两下（${g.hp}）`); near(g.len, 60, 6, '下一拨等多久'); }
{ // 光炮烧死走路的要多久
  const g = new Game({ seed: 1 }); g.phase = 'fight'; g.ft = 0; g.sit(true); g.spawn('walker', 1); const f = g.foes[0]; f.x = 200; const a = Math.atan2(-(f.y - 11 - R.CY), f.x); g.gun.a = a; let s = 0; while (g.foes.length && s < 9) { const q = g.foes[0]; g.gun.a = Math.atan2(-(q.y - 11 - R.CY), q.x); g.step({ aim: g.gun.a }); s += DT } near(s, 40 / 15, .1, '烧死走路的要几秒'); }
{ // 炮跑得多快
  const g = new Game({ seed: 1 }); g.phase = 'fight'; g.due = [{ t: 99, k: 'walker', side: 1 }]; g.ft = 0; g.sit(true); g.gun.a = .02; let s = 0; while (g.gun.a < Math.PI - .03 && s < 9) { g.step({ aim: Math.PI }); s += DT } near(s, 5, .2, '炮从最右跑到最左'); }
{ // 走路的撞罩子：一下 12，大约 1.33 秒一下
  const g = new Game({ seed: 1 }); g.phase = 'fight'; g.ft = 0; g.me.y = TOP + 40; g.spawn('walker', -1); g.foes[0].x = -90; const L = run(g, 20), o = has(L, 'ouch'); ok(o.every(e => e.n === 12), '一下 12'); near(20 / o.length, 1.4, .25, '隔多久撞一下'); }
{ // 放下、线不会断、按住一直捡
  const g = new Game({ seed: 1 }); open(g, MID, 0, 12); g.me.y = TOP + 200; for (let k = 0; k < 4; k++) g.lump('iron', (k - 2) * 5, TOP + 205).t = 1; run(g, .8, { grab: true }); ok(g.load.length === 4, `按住就一块接一块拴上（${g.load.length}）`); run(g, 3, { y: -1 }); ok(g.load.every(q => Math.hypot(q.x - g.me.x, q.y - g.me.y) < 60), '都跟在身后'); g.step({ drop: true }); ok(g.load.length === 3, '放一块'); }
{ // 四样宝贝
  const mk = k => { const g = new Game({ seed: 2 }); open(g, MID, 0, 10); g.gad[k] = { cd: 0, mark: null }; g.me.y = TOP + 200; return g };
  let g = mk('tele'); g.step({ use: 'tele' }); ok(g.home, '传送圈：一按到家'); ok(g.ready('tele'), '能回去'); g.step({ use: 'tele' }); near(g.me.y, TOP + 200, 2, '传送圈：再按回原地'); ok(!g.ready('tele'), '用完要等');
  g = mk('lift'); const q = g.lump('iron', 0, TOP + 190); q.t = 1; run(g, 6); ok(g.store.iron === 1, '升降井把铁送上去');
  g = mk('bomb'); const d = g.dug; g.step({ use: 'bomb' }); g.me.y = TOP + 20; const L = run(g, 2); ok(has(L, 'boom').length === 1 && g.dug - d >= 8, `炸药炸开 ${g.dug - d} 格`);
  g = mk('mole'); const e = g.dug; g.me.dir = [1, 0]; g.step({ use: 'mole' }); run(g, 12); ok(g.dug - e >= 5, `小地鼠挖了 ${g.dug - e} 格`); ok(g.moles.length === 0, '挖完就没了'); }
{ // 箱子到家：两样挑一样；拿过的不再来
  const g = new Game({ seed: 4 }); g.gad.lift = { cd: 0 }; const q = g.lump('box', 0, 20); q.t = 1; const L = run(g, 2); ok(has(L, 'offer').length === 1 && g.offer.length === 2 && !g.offer.includes('lift'), '两样挑一样，没有重的'); const o = g.offer[0]; const t = g.t; g.step({}); ok(g.t === t, '挑的时候停着'); ok(g.pick(o) && g.gad[o], '拿到手'); }
{ // 宝贝到家 → 最后一拨 → 打完就赢
  const g = new Game({ seed: 4 }); g.hp = 5e5; const q = g.lump('relic', 0, 20); q.t = 1; let L = run(g, 2); ok(g.final && g.phase === 'fight', '宝贝到家，最后一拨来了'); g.lv.gun = 3; g.lv.turn = 3; L = run(g, 120, k => { const f = k.foes.slice().sort((a, b) => Math.abs(a.x) - Math.abs(b.x))[0]; return { aim: f ? Math.atan2(-(f.y - FOE[f.type].cy - R.CY), f.x) : null } }, k => k.over); ok(g.over === 'win', '打完就赢：' + g.over); }
{ // 最后一拨家被打穿：宝贝替你挡下来
  const g = new Game({ seed: 4 }); const q = g.lump('relic', 0, 20); q.t = 1; run(g, 2); g.hp = 8; g.me.y = TOP + 30; g.gun.seat = false; const L = run(g, 60, {}, k => k.over); ok(has(L, 'save').length === 1 && g.over === 'win', '宝贝挡下最后一下，赢了'); }
{ // 平常被打穿：输
  const g = new Game({ seed: 4 }); g.go = true; g.left = .1; g.hp = 10; g.me.y = TOP + 30; const L = run(g, 60, {}, k => k.over); ok(g.over === 'lose' && has(L, 'lose').length === 1, '家打没了就输'); }
{ // 补罩子：80＋一成半
  const g = new Game({ seed: 4 }); g.hp = 300; g.store.cobalt = 1; ok(g.buy('fix'), '有钴能补'); near(g.hp, 500, 0, '补多少'); g.hp = 800; g.store.cobalt = 1; ok(!g.buy('fix'), '没坏就不用补'); }
{ // 一百张地图：头一团铁在脚下，铁够多，宝贝都够得着
  let lo = 1e9, hi = 0; for (let s = 1; s <= 100; s++) { const g = new Game({ seed: s }); lo = Math.min(lo, g.iron); hi = Math.max(hi, g.iron); ok(g.at(MID, 3).ore === 'iron' && g.at(MID, 3).n === 2, `种子 ${s} 脚下没有铁`); ok(g.map.rooms.length === 3 && g.map.rooms.every(r => r.c > 0 && r.c + r.w < R.COLS), `种子 ${s} 小屋出界`); const up = g.map.g.filter(t => t.ore === 'iron' && t.r < 12).reduce((a, t) => a + t.n, 0); ok(up >= 20, `种子 ${s} 上头的铁太少：${up}`) } console.log(`一百张地图，铁 ${lo} 到 ${hi} 块`); }
console.log(bad ? `${n} 条里错了 ${bad} 条` : `${n} 条都对`); process.exit(bad ? 1 : 0);
