// 真浏览器里从头打到尾：node test/play.js [只跑哪几种屏幕…]
// 牌是真拖、按钮是真点（手机尺寸用触屏，电脑尺寸用鼠标），主意由 bot.js 出。一边打一边查：
//   拖上去的牌真站在那条路上；开打前写的预览和打出来的一样；没有报错；没有卡住；切到后台再回来、刷新网页都能接着打。
// 名字带“键盘”的那一种只按键盘，不碰鼠标，也得能从头打到尾。
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const OUT = process.env.OUT || path.join(require('os').tmpdir(), 'oldk-play'), PAGE = process.env.PAGE || 'file://' + path.join(__dirname, '..', 'index.html'), BOT = path.join(__dirname, '..', 'bot.js');
const SIZES = [
  { n: '320x568', w: 320, h: 568, q: 2, touch: 1, seed: 11, level: 4 }, { n: '360x640', w: 360, h: 640, q: 3, touch: 1, seed: 12, level: 4 }, { n: '390x700', w: 390, h: 700, q: 3, touch: 1, seed: 13, level: 4, first: 1 },
  { n: '844x390', w: 844, h: 390, q: 3, touch: 1, seed: 14, level: 4 }, { n: '1280x720', w: 1280, h: 720, q: 1, touch: 0, seed: 15, level: 4 }, { n: '390x844-瞎摆', w: 390, h: 844, q: 2, touch: 1, seed: 16, level: 1 }, { n: '700x600', w: 700, h: 600, q: 1, touch: 0, seed: 17, level: 3 },
  { n: '1024x640-键盘', w: 1024, h: 640, q: 1, touch: 0, seed: 18, level: 4, keys: 1 },
].filter(s => process.argv.length < 3 || process.argv.slice(2).some(a => s.n.includes(a)));
fs.mkdirSync(OUT, { recursive: true });

async function run(b, S) {
  const ctx = await b.newContext({ viewport: { width: S.w, height: S.h }, deviceScaleFactor: S.q, hasTouch: !!S.touch, isMobile: !!S.touch }), pg = await ctx.newPage(), cdp = await ctx.newCDPSession(pg), errs = [], log = []; let shots = 0;
  pg.on('pageerror', e => errs.push(e.stack.split('\n').slice(0, 3).join(' | '))); pg.on('console', m => m.type() === 'error' && errs.push(m.text()));
  const fail = s => { throw new Error(S.n + '：' + s) }, ev = (f, a) => pg.evaluate(f, a), step = (k = 1) => ev(k => Main.step(k), k), shot = async t => { await pg.screenshot({ path: path.join(OUT, S.n + '-' + String(shots++).padStart(2, '0') + '-' + t + '.png') }) };
  const boot = async () => { await pg.goto(PAGE); await pg.addScriptTag({ path: BOT }); await ev(() => { Main.manual(true); Main.step(90) }) };
  const at = p => ev(p => { const r = document.getElementById('cv').getBoundingClientRect(), k = r.width / Main.L.W; return [r.left + (p[0] + .5) * k, r.top + (p[1] + .5) * k] }, p);
  // 手指或鼠标
  const touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
  const press = async p => S.touch ? touch('touchStart', p) : (await pg.mouse.move(...p), await pg.mouse.down()), glide = p => S.touch ? touch('touchMove', p) : pg.mouse.move(...p), lift = () => S.touch ? touch('touchEnd') : pg.mouse.up();
  const tap = async p => { const q = await at(p); await press(q); await step(2); await lift(); await step(2) };
  const key = async k => { await pg.keyboard.press(k); await step(3) };
  // 只按键盘时，每个按钮对应的键：挑人、挑规矩按数字，挑牌用左右键加空格，不换按两下 Esc，别的都是回车
  const byKey = async id => { if (/^[pqr]\d$/.test(id)) return key(String(+id[1] + 1)); if (id === 'no') { await key('Escape'); return key('Escape') } if (id[0] === 'c' && +id.slice(1) >= 0) { for (let k = 0; k < 60 && await ev(n => { const c = Main.cur.cards()[Main.cur.cu]; return !c || c.id !== n }, +id.slice(1)); k++) await key('ArrowRight'); return key(' ') } if (id === 'wall') return ev(() => Main.wall()); return key('Enter') };
  const btn = async id => { if (S.keys) return byKey(id); const p = await ev(id => { const h = UI.hits.filter(h => h.id === id).pop(); return h ? [h.x + h.w / 2, h.y + h.h / 2] : null }, id); if (!p) fail('找不到按钮 ' + id); const L = await ev(() => [Main.L.W, Main.L.H]); if (p[0] < 0 || p[1] < 0 || p[0] > L[0] || p[1] > L[1]) fail('按钮跑到屏幕外面 ' + id); await tap(p) };
  const until = async (f, what, max = 4000) => { for (let k = 0; k < max; k += 10) { if (await ev(f)) return; await step(10) } await shot('卡住'); fail('卡住了，等不到：' + what) };
  await boot(); await shot('开头');
  await ev(S => { localStorage.clear(); const f = Rules.newRun; Rules.newRun = (s, o) => f(S.seed, { first: !!S.first }); Bot.seed(S.seed) }, S); await btn('new'); await until(() => Main.cur === Screens.fight && Battle.phase === 'place', '开打');
  let asked = 0, fights = 0, rounds = 0, tapPlace = 0, bad = 0;
  for (let guard = 0; guard < 400; guard++) {
    const w = await ev(() => { const k = Object.keys(Screens).find(k => Screens[k] === Main.cur); return { k, phase: k === 'fight' ? Battle.phase : '', f: Main.run && Main.run.f } });
    if (w.k === 'fight') {
      if (w.phase === 'over' || w.phase === 'intro' || w.phase === 'play') { await until(() => Main.cur !== Screens.fight || ['place', 'keep'].includes(Battle.phase), '回合'); continue }
      const p = await ev(l => { const p = Bot.plan(Battle.B, l); return { retreat: p.retreat, moves: p.moves } }, S.level);
      if (w.phase === 'keep') {
        if (p.retreat >= 0) { if (S.keys) await key(String(p.retreat + 1)); else { const q = await ev(l => [Main.L.lx[l], Main.L.ourY - 12], p.retreat); await tap(q) } if (await ev(() => Battle.B.back) !== p.retreat) fail('点了没撤') } if (rounds < 3) await shot('谁留下'); await btn('go'); await until(() => Main.cur !== Screens.fight || Battle.phase === 'place', '翻牌'); continue }
      if (rounds === 0 || await ev(() => Battle.B.rnd === 0)) await shot((w.f + 1) + '更');
      for (const m of p.moves) {
        const from = await at(await ev(i => Battle.where(i), m.i)), to = await at(await ev(l => [Main.L.lx[l], Main.L.ourY - 6], m.lane));
        if (S.keys) { for (let k = 0; k < 14 && await ev(i => Battle.sel !== i, m.i); k++) await key('ArrowRight'); await key(String(m.lane + 1)) } // 左右键挑牌，数字键放到第几路
        else if (tapPlace++ % 5 === 4) { await press(from); await step(1); await lift(); await step(2); await press(to); await step(1); await lift() } // 也试试先点牌、再点路
        else { await press(from); await step(1); for (let k = 1; k <= 5; k++) { await glide([from[0] + (to[0] - from[0]) * k / 5, from[1] + (to[1] - from[1]) * k / 5]); await step(1) } if (tapPlace === 2) await shot('拎着'); await lift() }
        await step(14); if (!await ev(m => Battle.B.lane[m.lane].us.includes(m.i), m)) { await shot('没放上'); fail('拖了没放上 ' + JSON.stringify(m)) }
      }
      await step(20); if (rounds < 4 || rounds % 6 === 0) await shot('摆好');
      // 预览和真打出来的比：谁死、剩几点、咬几张
      const pv = await ev(() => { const p = Rules.preview(Battle.B), q = Battle.pv; return { ok: JSON.stringify(p) === JSON.stringify(q), want: p.lane.map(x => [x.us.hp, x.us.die, x.foe.hp, x.foe.die]), bites: p.bites, dies: p.dies.length } }); if (!pv.ok) fail('画面上的预览不是最新的');
      rounds++; await btn('go'); if (await ev(() => Battle.phase) === 'place') { if (await ev(() => Battle.pv.lose <= .3 && Battle.pv.kingOdds <= .7 && !Battle.pv.downs.length && !Battle.pv.lane.some(q => q.gone.length) && Battle.B.lane.some(q => q.us.length))) fail('点了开打没反应'); asked++; if (asked === 1) await shot('真打吗'); await step(30); await btn('go') } await step(30); if (rounds < 3) { await step(24); await shot('砍') }
      if (rounds === 3) { // 一直点着快放：打完不能顺手把“翻牌”也点了
        const go = await ev(() => [Main.L.goX + Main.L.goW / 2, Main.L.goY + Main.L.goH / 2]), busy = () => ev(() => Main.cur === Screens.fight && Battle.phase === 'play'), mashGo = () => S.keys ? key('Enter') : tap(go);
        for (let k = 0; k < 400 && await busy(); k++) { await mashGo(); await step(8) }
        if (await ev(() => Main.cur === Screens.fight && Battle.phase === 'keep')) { for (let k = 0; k < 4; k++) { await mashGo(); await step(8) } if (await ev(() => Battle.phase !== 'keep')) fail('连点快放，把“翻牌”也点了'); await step(30); log.push('连点快放不误触') }
      }
      await until(() => Main.cur !== Screens.fight || ['place', 'keep', 'over'].includes(Battle.phase), '打完这回合', 9000);
      const got = await ev(() => ({ us: Battle.B.lane.map(q => q.pool), dead: Battle.B.deadN })); if (pv.want.some((x, l) => x[0] !== got.us[l])) { bad++; fail('预览和打出来的不一样 ' + JSON.stringify([pv.want, got.us])) }
      if (rounds === 2) { await ev(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')) }); await step(3); await ev(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')) }) }
    } else if (w.k === 'after') { await step(60); await until(() => Main.cur.ok, '升点'); await shot('收拾'); await btn('go'); await step(40) }
    else if (w.k === 'loot') { await until(() => Main.cur !== Screens.loot || Main.cur.ok && !Main.cur.got, '洗俘虏'); if (await ev(() => Main.cur !== Screens.loot)) continue; const k = await ev(l => Bot.loot(Main.run, Main.cur.o.map(q => q.c), Math.min(l, 2)), S.level); await btn('p' + k); await step(10); await shot('俘虏'); await btn('take'); await step(120); fights++;
      if (fights === 1) { const f = await ev(() => [Main.run.f, Main.run.cards.length]); await until(() => Main.cur === Screens.fight && Battle.phase === 'place', '第二场'); await boot(); const s = await ev(() => { const h = UI.hits.find(h => h.id === 'cont'); return h ? [h.x + h.w / 2, h.y + h.h / 2] : null }); if (!s) fail('刷新之后没有“接着打”'); await shot('刷新后'); if (S.keys) await key('Enter'); else await tap(s); await step(60); const g = await ev(() => [Main.run.f, Main.run.cards.length]); if (g[0] !== f[0] || g[1] !== f[1]) fail('刷新之后不是原来那一局'); await until(() => Main.cur === Screens.fight && Battle.phase === 'place', '接着打'); log.push('刷新能接着打') } }
    else if (w.k === 'camp') { await shot('换规矩'); const d = await ev(l => Bot.camp(Main.run, Main.cur.ids, Math.min(l, 2)), S.level); if (!d) { await btn('no'); await step(40); continue } const k = await ev(id => Main.cur.ids.indexOf(id), d.id); await btn('r' + k); for (const id of d.pay) await btn('c' + id); await step(6); await shot('扔哪几张'); await btn('pay'); await until(() => Main.cur.got === 2, '烧完'); await step(10); await shot('换到了'); await btn('next'); await step(40) }
    else if (w.k === 'crown') { await shot('加冕'); await btn('q0'); await btn('crown'); await until(() => Main.cur.got === 2, '加冕完'); await shot('登基'); await btn('next'); await step(40) }
    else if (w.k === 'end' || w.k === 'lose') { await step(300); await shot(w.k === 'end' ? '结尾' : '输了'); await btn('wall'); await step(4); await shot('名册'); if (S.keys) await key('Escape'); else await tap([20, 60]); await step(4); const s = await ev(() => ({ f: Main.run.f, won: Main.run.won, n: Main.run.cards.length, dead: Main.run.dead.length })); log.push(`打到第 ${s.f + 1} 场，${s.won ? '过了' : '输了'}，活 ${s.n} 死 ${s.dead}，${rounds} 回合`); await btn('again'); await until(() => Main.cur === Screens.fight && Battle.phase === 'place', '再来一局'); break }
    else await step(10);
    if (errs.length) { await shot('报错'); fail('报错 ' + errs[0]) }
  }
  if (errs.length) fail('报错 ' + errs[0]); await ctx.close(); return S.n + '：' + log.join('；') + `，${shots} 张截图`;
}
(async () => {
  const b = await chromium.launch(); let ok = 0; const jobs = SIZES.slice(), work = async () => { while (jobs.length) { const s = jobs.shift(); try { console.log('✓ ' + await run(b, s)); ok++ } catch (e) { console.log('✗ ' + e.message.split('\n').slice(0, 6).join(' | ')); process.exitCode = 1 } } };
  await Promise.all([work(), work(), work()]); await b.close(); console.log(ok + '/' + SIZES.length + ' 种屏幕打完，截图在 ' + OUT);
})();
