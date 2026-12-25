// 真浏览器里从头打到尾：node test/play.js [只跑哪几种屏幕…]
// 牌是真拖、按钮是真点（手机尺寸用触屏，电脑尺寸用鼠标），主意由 bot.js 出。一边打一边查：
//   拖上去的牌真站在那条路上；点暗着的那个只是换过来看；开打前写的预览和打出来的一样；没有报错；没有卡住；
//   切到后台再回来、随便在哪一屏刷新网页，都能接着打，要挑的东西不变。
// 名字带“键盘”的那一种只按键盘，不碰鼠标，也得能从头打到尾。
// “专挑刺”那几项不从头打，专门试容易卡住的局面，和别人挑出来过的毛病。
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const OUT = process.env.OUT || path.join(require('os').tmpdir(), 'oldk-play'), PAGE = process.env.PAGE || 'file://' + path.join(__dirname, '..', 'index.html'), BOT = path.join(__dirname, '..', 'bot.js');
const SIZES = [
  { n: '320x568', w: 320, h: 568, q: 2, touch: 1, seed: 11, level: 3, at: 'learn' }, { n: '360x640', w: 360, h: 640, q: 3, touch: 1, seed: 12, level: 3, at: 'loot' }, { n: '390x700-头一回', w: 390, h: 700, q: 3, touch: 1, seed: 13, level: 3, first: 1, at: 'learn' },
  { n: '844x390', w: 844, h: 390, q: 3, touch: 1, seed: 14, level: 3, at: 'table' }, { n: '1280x720', w: 1280, h: 720, q: 1, touch: 0, seed: 15, level: 3, at: 'raid' }, { n: '390x844-瞎摆', w: 390, h: 844, q: 2, touch: 1, seed: 16, level: 1, at: 'fight' }, { n: '700x600', w: 700, h: 600, q: 1, touch: 0, seed: 17, level: 3, at: 'after' },
  { n: '1024x640-键盘', w: 1024, h: 640, q: 1, touch: 0, seed: 18, level: 3, keys: 1, at: 'raid' }, { n: '专挑刺', w: 390, h: 700, q: 2, touch: 1, seed: 5, level: 3, odd: 1 },
  { n: '专挑刺二', w: 390, h: 700, q: 2, touch: 1, seed: 5, level: 3, odd: 2 }, { n: '专挑刺三-电脑', w: 1280, h: 720, q: 1, touch: 0, seed: 5, level: 3, odd: 3 },
].filter(s => process.argv.length < 3 || process.argv.slice(2).some(a => s.n.includes(a)));
fs.mkdirSync(OUT, { recursive: true });

async function run(b, S) {
  const ctx = await b.newContext({ viewport: { width: S.w, height: S.h }, deviceScaleFactor: S.q, hasTouch: !!S.touch, isMobile: !!S.touch }), pg = await ctx.newPage(), cdp = await ctx.newCDPSession(pg), errs = [], log = []; let shots = 0;
  pg.on('pageerror', e => errs.push(e.stack.split('\n').slice(0, 3).join(' | '))); pg.on('console', m => m.type() === 'error' && errs.push(m.text()));
  const fail = s => { throw new Error(S.n + '：' + s) }, ev = (f, a) => pg.evaluate(f, a), step = (k = 1) => ev(k => Main.step(k), k), shot = async t => { await pg.screenshot({ path: path.join(OUT, S.n + '-' + String(shots++).padStart(2, '0') + '-' + t + '.png') }) };
  const boot = async () => { await pg.goto(PAGE); await pg.addScriptTag({ path: BOT }); await ev(S => { Object.assign(Bot.P, { SAMP: 60, CAND: 4 }); Bot.seed(S.seed); Main.manual(true); Main.step(90) }, S) };
  const at = p => ev(p => { const r = document.getElementById('cv').getBoundingClientRect(), k = r.width / Main.L.W; return [r.left + (p[0] + .5) * k, r.top + (p[1] + .5) * k] }, p);
  // 手指或鼠标
  const touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
  const press = async p => S.touch ? touch('touchStart', p) : (await pg.mouse.move(...p), await pg.mouse.down()), glide = p => S.touch ? touch('touchMove', p) : pg.mouse.move(...p), lift = () => S.touch ? touch('touchEnd') : pg.mouse.up();
  const tap = async p => { const q = await at(p); await press(q); await step(2); await lift(); await step(2) };
  const key = async k => { await pg.keyboard.press(k); await step(3) };
  const where = (id, data) => ev(([id, data]) => { const h = UI.hits.filter(h => h.id === id && (data == null || h.data === data)).pop(); return h ? [h.x + h.w / 2, h.y + h.h / 2, Main.L.W, Main.L.H] : null }, [id, data]);
  const btn = async (id, data) => { const p = await where(id, data); if (!p) { await shot('没按钮'); fail('找不到按钮 ' + id + (data == null ? '' : ' ' + data)) } if (p[0] < 0 || p[1] < 0 || p[0] > p[2] || p[1] > p[3]) fail('按钮跑到屏幕外面 ' + id); await tap(p) };
  const press1 = async k => { for (let i = 0; i < k[1]; i++) await key(k[0]) }, turn = async (k, f, a, max = 40) => { for (let i = 0; i < max; i++) { if (await ev(f, a)) return; await key(k) } fail('键盘换不到想要的 ' + k + ' ' + JSON.stringify(a)) };
  const until = async (f, what, max = 4000) => { for (let k = 0; k < max; k += 10) { if (await ev(f)) return; await step(10) } await shot('卡住'); fail('卡住了，等不到：' + what) };
  const now = () => ev(() => { const k = Object.keys(Screens).find(k => Screens[k] === Main.cur); return { k, phase: k === 'fight' ? Battle.phase : '', f: Main.run && Main.run.f } });
  const ready = what => until(() => { const c = Main.cur; return !Main.fading && (c === Screens.fight ? Battle.phase === 'place' : c === Screens.after || c === Screens.loot || c === Screens.learn || c === Screens.raid ? c.ok && !c.busy : true) }, what || '画面摆好');
  // 刷新网页：接着打，要挑的东西一样不变
  const sees = () => ev(() => { const r = Main.run, c = Main.cur, k = Object.keys(Screens).find(k => Screens[k] === c); return JSON.stringify([k, r.f, r.cards.map(c => c.id), r.dead.length, k === 'learn' ? c.ids : k === 'loot' ? c.o.map(o => o.c.id) : k === 'raid' ? [r.raid.gold, r.raid.at, r.raid.over] : k === 'table' ? c.ts : 0]) });
  const reload = async () => { await ready(); const a = await sees(); await boot(); if (!await where('cont')) fail('刷新之后没有“接着打”'); await shot('刷新后'); if (S.keys) await key('Enter'); else await btn('cont'); await step(60); await ready('刷新后接着打'); const z = await sees(); if (a !== z) fail('刷新之后不是原来那一屏 ' + a + ' → ' + z); log.push('在 ' + JSON.parse(a)[0] + ' 刷新能接着打') };
  const drag = async (i, l, from) => { from = await at(from || await ev(i => Battle.where(i), i)); const to = await at(l < 0 ? await ev(() => [Main.L.W / 2, Main.L.handY - 10]) : await ev(l => [Main.L.lx[l], Main.L.ourY - 6], l)); await press(from); await step(1); for (let k = 1; k <= 5; k++) { await glide([from[0] + (to[0] - from[0]) * k / 5, from[1] + (to[1] - from[1]) * k / 5]); await step(1) } await lift(); await step(14) };
  await boot(); await shot('开头');
  const say = s => log.push(s), open = async (scr, f) => { await ev(([scr, f]) => { localStorage.clear(); const r = Rules.newRun(5); (0, eval)('(' + f + ')')(r); Main.run = r; Main.go(Screens[scr], r); Main.step(60) }, [scr, f.toString()]); await ready(scr) };
  const fight = f => open('fight', `r => { r.stage = 'fight'; r.table = { kind: 0, prize: '', gold: [] }; (${f || (r => 0)})(r) }`);
  if (S.odd) { await [odd, odd2, odd3][S.odd - 1](); if (errs.length) fail('报错 ' + errs[0]); await ctx.close(); return S.n + '：' + log.join('；') }
  await ev(S => { localStorage.clear(); const f = Rules.newRun; Rules.newRun = (s, o) => f(S.seed, { first: !!S.first }) }, S); if (S.keys) await key('Enter'); else await btn('new'); await until(() => Main.cur !== Screens.title && !Main.fading, '开局');
  let asked = 0, rounds = 0, tapPlace = 0, pulls = 0, swaps = 0, loaded = 0, mashed = 0; const seen = {}, go = [0, 0];
  for (let guard = 0; guard < 600; guard++) {
    const w = await now(); if (!loaded && w.k === S.at && !(w.k === 'fight' && !w.f)) { loaded = 1; await reload(); continue } const fresh = !seen[w.k]; seen[w.k] = (seen[w.k] || 0) + 1;
    if (w.k === 'fight') {
      if (w.phase !== 'place') { await until(() => Main.cur !== Screens.fight || Battle.phase === 'place', '回合'); continue }
      if (await ev(() => Battle.B.rnd === 0)) await shot((w.f + 1) + '更');
      // 站着的人这回合冲不冲都得死：撤下来
      const back = await ev(() => { const B = Battle.B, P = [Rules.preview(B, true), Rules.preview(B, false)]; let b = -1; for (let l = 0; l < 5; l++) if (Rules.canPull(B, l) && P.every(p => p.lane[l].us.die) && B.c[B.lane[l].us[0]].r > 5) b = l; return b });
      if (back >= 0) { const n = await ev(l => Battle.B.lane[l].us.length, back); if (S.keys) { await key(String(back + 1)); if (pulls < 1) await shot('撤不撤'); await key('Backspace') } else { await tap(await ev(l => [Main.L.lx[l], Main.L.ourY - 6], back)); if (pulls < 1) await shot('撤不撤'); await btn('pull') } if (await ev(l => Battle.B.lane[l].us.length, back) >= n || !await ev(() => Battle.B.off)) fail('点了没撤'); pulls++; await step(20) }
      const p = await ev(l => { const p = Bot.plan(Battle.B, l); return { moves: p.moves, go: p.go } }, S.level);
      for (const m of p.moves) {
        if (S.keys) { await turn('ArrowRight', i => Battle.sel === i, m.i); await key(String(m.lane + 1)) } // 左右键挑牌，数字键放到第几路
        else if (tapPlace++ % 5 === 4) { const a = await at(await ev(i => Battle.where(i), m.i)), z = await at(await ev(l => [Main.L.lx[l], Main.L.ourY - 6], m.lane)); await press(a); await step(1); await lift(); await step(2); await press(z); await step(1); await lift() } // 也试试先点牌、再点路
        else await drag(m.i, m.lane);
        await step(14); if (!await ev(m => Battle.B.lane[m.lane].us.includes(m.i), m)) { await shot('没放上'); fail('拖了没放上 ' + JSON.stringify(m)) }
      }
      await step(20);
      // 冲还是稳：点暗着的那个只是换过来看看，不能就开打
      if (await ev(g => Battle.act !== g && (!g || !!Battle.P1.go), p.go)) { const r = await ev(() => Battle.B.rnd); if (S.keys) await key('ArrowUp'); else await btn(p.go ? 'go' : 'stay'); swaps++; if (await ev(([g, r]) => Battle.act !== g || Battle.phase !== 'place' || Battle.B.rnd !== r, [p.go, r])) fail('点暗着的那个，没换过来或者直接开打了'); await step(6) }
      if (rounds < 4 || rounds % 6 === 0) await shot('摆好');
      // 预览和真打出来的比：谁死、剩几点、咬几张
      const pv = await ev(() => { const a = Battle.act, p = Rules.preview(Battle.B, a), q = Battle.pv; return { a, ok: JSON.stringify(p) === JSON.stringify(q), want: p.lane.map(x => [x.us.hp, x.us.die, x.foe.hp, x.foe.die]) } }); if (!pv.ok) fail('画面上的预览不是最新的');
      rounds++; go[+pv.a]++; const hit = pv.a ? 'go' : 'stay', spot = await where(hit), fire = () => S.keys ? key('Enter') : btn(hit); await fire();
      if (await ev(() => Main.cur === Screens.fight && Battle.phase === 'place')) { asked++; if (asked === 1) await shot('真打吗'); await step(30); await fire(); if (await ev(() => Battle.phase === 'place')) fail('点了开打没反应') }
      await step(30); if (rounds < 3) { await step(24); await shot('砍') }
      if (rounds > 2 && mashed < 2) { // 一直点着快放：打完不能顺手把“冲”也点了
        const busy = () => ev(() => Main.cur === Screens.fight && Battle.phase === 'play'), mash = () => S.keys ? key('Enter') : tap(spot);
        for (let k = 0; k < 400 && await busy(); k++) { await mash(); await step(8) }
        if (await ev(() => Main.cur === Screens.fight && Battle.phase === 'place')) { const r = await ev(() => Battle.B.rnd); for (let k = 0; k < 4; k++) { await mash(); await step(8) } if (await ev(r => Battle.phase !== 'place' || Battle.B.rnd !== r, r)) fail('连点快放，把下一回合也点了'); await step(40); if (++mashed === 2) log.push('连点快放不误触') }
      }
      await until(() => Main.cur !== Screens.fight || ['place', 'over'].includes(Battle.phase), '打完这回合', 9000);
      const got = await ev(() => ({ us: Battle.B.lane.map(q => q.pool), over: Battle.phase !== 'place' })); if (!got.over && pv.want.some((x, l) => x[0] !== got.us[l])) fail('预览和打出来的不一样 ' + JSON.stringify([pv.want, got.us]));
      if (rounds === 2) { await ev(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')) }); await step(3); await ev(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')) }) }
    }
    else if (w.k === 'after') { await step(60); await until(() => Main.cur.ok, '升点'); await shot('收拾'); if (S.keys) await key('Enter'); else await btn('go'); await step(40) }
    else if (w.k === 'loot') {
      await until(() => Main.cur !== Screens.loot || Main.cur.ok && !Main.cur.got, '洗俘虏'); if (await ev(() => Main.cur !== Screens.loot)) continue; const k = await ev(l => { const m = Bot.move(Main.run, l); return Main.cur.o.findIndex(q => q.c.id === m.card) }, S.level === 1 ? 1 : 3); if (k < 0) fail('没人可抓却停在抓俘虏');
      const n = await ev(() => Main.run.cards.length); if (S.keys) await key(String(k + 1)); else await btn('p' + k); await step(10); if (fresh) await shot('俘虏'); if (S.keys) await key('Enter'); else await btn('take'); await step(120); if (await ev(() => Main.run.cards.length) !== n + 1) fail('抓了没进家');
    }
    else if (w.k === 'learn') {
      await ready('亮本事'); await shot('挑本事'); const m = await ev(l => { const m = Bot.move(Main.run, l); return { k: Main.cur.ids.indexOf(m.ab), ...m, n: Main.run.cards.find(c => c.id === m.id).ab.length } }, S.level === 1 ? 1 : 3);
      if (S.keys) { await key(String(m.k + 1)); await turn('ArrowDown', id => Main.cur.who === id, m.id) } else { await btn('a' + m.k); await step(16); await btn('who', m.id) } await step(20); if (fresh) await shot('教给谁'); if (S.keys) await key('Enter'); else await btn('learn');
      await until(() => Main.cur !== Screens.learn || !Main.cur.got, '学会'); if (await ev(m => { const c = Main.run.cards.find(c => c.id === m.id); return c.ab.length !== m.n + 1 || !c.ab.includes(m.ab) }, m)) fail('点了学会，没学上');
    }
    else if (w.k === 'raid') {
      await ready('亮金本事'); if (fresh) await shot('金本事'); if (await ev(() => Main.cur.end)) { await shot(await ev(() => Main.cur.won ? '抢到了' : '没人了')); if (S.keys) await key('Enter'); else await btn('next'); await step(40); continue }
      const m = await ev(l => Bot.move(Main.run, l), S.level === 1 ? 1 : 3); if (m.k == null) { if (S.keys) { await key('Escape'); await step(30); await key('Escape') } else { await btn('no'); await step(30); await btn('no') } await step(40); if (await ev(() => Main.cur === Screens.raid && !Main.fading)) fail('算了，却走不掉'); continue }
      const g = await ev(() => [Main.run.gold.length, Main.run.cards.length]); if (S.keys) { await key(String(m.k + 1)); await turn('ArrowRight', id => Main.cur.who === id, m.id) } else { await btn('g' + m.k); await step(16); await btn('c', m.id) } await step(16); await shot('派谁去'); if (S.keys) await key('Enter'); else await btn('send'); await step(80); await shot('翻牌'); await until(() => !Main.cur.busy, '比完'); await step(20);
      const z = await ev(() => [Main.run.gold.length, Main.run.cards.length, Main.cur.won]); if (z[2] ? z[0] !== g[0] + 1 || z[1] !== g[1] : z[0] !== g[0] || z[1] !== g[1] - 1) fail('比大小的结果没记对 ' + JSON.stringify([g, z]));
    }
    else if (w.k === 'table') {
      await step(30); const m = await ev(l => Bot.move(Main.run, l), S.level === 1 ? 1 : 3); if (S.keys) { await key(String(m.k + 1)); await turn('ArrowDown', id => Main.cur.who === id, m.lead) } else { if (await ev(() => Main.cur.ts.length > 1)) await btn('t' + m.k); await btn('who', m.lead) } await step(20); await shot('挑桌子'); if (S.keys) await key('Enter'); else await btn('go'); await until(() => Main.cur === Screens.fight && Battle.phase === 'place', '开下一场');
      if (!await ev(id => Battle.B.hand.some(i => Battle.B.c[i].id === id), m.lead)) fail('打头阵的老K 不在手里');
    }
    else if (w.k === 'crown') { await shot('加冕'); if (S.keys) { await key('1'); await key('Enter') } else { await btn('q0'); await btn('crown') } await until(() => Main.cur.got === 2, '加冕完'); await shot('登基'); if (S.keys) await key('Enter'); else await btn('next'); await step(40) }
    else if (w.k === 'end' || w.k === 'lose') {
      await step(300); await shot(w.k === 'end' ? '结尾' : '输了'); if (S.keys) await ev(() => Main.wall()); else await btn('wall'); await step(4); await shot('名册'); if (S.keys) await key('Escape'); else await tap([20, 60]); await step(4); const s = await ev(() => ({ f: Main.run.f, won: Main.run.won, n: Main.run.cards.length, dead: Main.run.dead.length, gold: Main.run.gold.length, ab: Main.run.cards.reduce((n, c) => n + (c.ab ? c.ab.length : 0), 0) }));
      log.push(`打到第 ${s.f + 1} 场，${s.won ? '过了' : '输了'}，活 ${s.n} 死 ${s.dead}，本事 ${s.ab}＋金 ${s.gold}；${rounds} 回合：冲 ${go[1]} 稳 ${go[0]}，撤 ${pulls}，换着看 ${swaps}，问真打 ${asked}`); if (S.keys) await key('Enter'); else await btn('again'); await until(() => Main.cur !== Screens.end && Main.cur !== Screens.lose && !Main.fading, '再来一局'); break
    }
    else await step(10);
    if (errs.length) { await shot('报错'); fail('报错 ' + errs[0]) }
  }
  if (!loaded) log.push('没走到 ' + S.at + '，没试刷新'); if (errs.length) fail('报错 ' + errs[0]); await ctx.close(); return S.n + '：' + log.join('；') + `，${shots} 张截图`;

  // ==================== 专挑刺 ====================
  async function odd() {
    // 1. 场上只有一个老K：收回来，“冲”就灰了，条子换成稳的；点灰的要说为什么
    await fight(); const k = await ev(() => Battle.B.hand.find(i => Rules.isK(Battle.B.c[i]))); await drag(k, 2); if (!await ev(() => Battle.act && Battle.P1.go)) fail('老K 上场了，还不能冲');
    await drag(k, -1, await ev(() => [Main.L.lx[2], Main.L.ourY - 8])); if (await ev(() => Battle.B.lane[2].us.length || Battle.act || Battle.P1.go || JSON.stringify(Battle.pv) !== JSON.stringify(Rules.preview(Battle.B, false)))) fail('收回老K，还显示着冲'); await btn('nogo'); if (!await ev(() => Battle.info && Battle.info.s)) fail('点灰的“冲”没说为什么'); await shot('没老K'); if (S.touch) await btn('stay'); say('收回老K 就不能冲');
    // 2. 派满了再拖：不收，并且说清楚
    await fight(); await ev(() => { const B = Battle.B, h = B.hand.slice(); let l = 0; for (const i of h) if (Rules.spare(B) > 0 && l < 5 && !Rules.canPlace(B, i, l)) { Rules.place(B, i, l++) } Battle.fit(); Main.step(5) }); const m = await ev(() => { const B = Battle.B; if (Rules.spare(B) > 0) return null; for (const i of B.hand) for (let l = 0; l < 5; l++) if (Rules.canPlace(B, i, l) === 'limit' && B.c[B.lane[l].us[0]].r === B.c[i].r && B.c[i].r < 13) return [i, l]; return [B.hand[0], 0] }); if (!m) fail('没派满');
    const n = await ev(() => Battle.B.hand.length); await drag(m[0], m[1]); await shot('派满了'); if (await ev(() => Battle.B.hand.length) !== n) fail('派满了还能派'); say('派满了就不收');
    // 3. 老K 都学满了：跳过挑本事；只剩一个没满：自动点上他
    const full = await ev(() => { const r = Rules.newRun(5); r.cards.forEach(c => { if (Rules.isK(c)) c.ab = [0, 1, 2] }); r.stage = 'loot'; r.f = 0; r.table = { kind: 0, prize: 'men', gold: [] }; r.loot = []; Rules.next(r); return r.stage }); if (full === 'learn') fail('都满了还让挑本事');
    await open('learn', r => { const ks = r.cards.filter(Rules.isK); ks.slice(1).forEach(c => { c.ab = [0, 1, 2] }) }); if (!await ev(() => Main.cur.who >= 0)) fail('只剩一个能学，没自动点上他'); await shot('只剩一个能学'); await btn('a0'); await step(16); await btn('learn'); await until(() => Main.cur !== Screens.learn || !Main.cur.got, '学会'); say('学满了不卡');
    // 4. 没有小兵、小兵都太小：抢金本事不能卡住；刷新不能换守着的牌
    const raid = f => open('raid', `r => { r.table = { kind: 1, prize: 'gold', gold: [3, 6] }; r.stage = 'learn'; r.todo = 1; r.cards.forEach(c => { if (Rules.isK(c)) c.ab = [0, 1, 2] }); (${f})(r); r.stage = 'raid'; r.raid = r.raid || { at: -1, won: false, over: false, sent: [], gold: [{ ab: 3, lo: 6, hi: 12, g: 12 }, { ab: 6, lo: 5, hi: 11, g: 11 }] } }`);
    await raid(r => { r.cards = r.cards.filter(c => Rules.isK(c) || c.r === 2) }); await btn('g0'); await shot('小兵都太小'); await btn('no'); await step(30); await btn('no'); await until(() => Main.cur !== Screens.raid, '小兵都太小时走得掉'); say('兵太小也走得掉');
    await raid(r => { r.cards.filter(c => !Rules.isK(c)).forEach((c, i) => { c.r = 6 + i % 3 }) }); await btn('g0'); await step(16); const c = await ev(() => { const c = Main.cur.men().filter(c => Main.cur.can(c)).pop(); return c.id }); await btn('c', c); await step(10); await btn('send'); await until(() => !Main.cur.busy, '输一回'); await step(20); const g = await ev(() => JSON.stringify(Main.run.raid)); await ev(() => Store.set('run', Main.run)); await reload(); if (await ev(() => JSON.stringify(Main.run.raid)) !== g) fail('刷新换了守着的牌'); await shot('输过一回再来'); if (await ev(() => Main.cur.sel) !== 0) fail('输过一回，刷新后没停在原来那样'); await btn('g1'); if (await ev(() => Main.cur.sel) !== 0) fail('输过一回还能换一样抢'); say('输了刷新也不换牌');
    // 5. 只剩一个老K 也能打、能挑桌子；打到最后一场不抓俘虏
    await open('table', r => { r.cards = r.cards.filter((c, i, a) => !Rules.isK(c) || c === a.find(Rules.isK)); r.f = 1; r.stage = 'table'; r.table = { kind: 0, prize: '', gold: [] } }); await btn('t1'); await shot('只剩一个老K'); await btn('go'); await until(() => Main.cur === Screens.fight && Battle.phase === 'place', '一个老K 开打'); say('一个老K 也打得下去');
    // 6. 多抓两个又人少：一回抓六个，写得下
    await open('loot', r => { const ks = r.cards.filter(Rules.isK); r.cards = [...ks, ...r.cards.filter(c => !Rules.isK(c)).slice(0, 3)]; r.f = 2; r.table = { kind: 1, prize: 'men', gold: [] }; r.stage = 'fight'; const B = Rules.openBattle(r); B.lane.forEach(a => { a.foe = null; a.q = [] }); Rules.clash(B, false); Rules.finish(r, B) }); const np = await ev(() => Rules.picks(Main.run)); await shot('多抓' + np + '个'); for (let q = 0; q < np; q++) { await until(() => Main.cur !== Screens.loot || Main.cur.ok && !Main.cur.got, '洗俘虏'); if (await ev(() => Main.cur !== Screens.loot)) break; await btn('p0'); await step(8); if (q === np - 1) await shot('最后一个'); await btn('take'); await step(120) } await until(() => Main.cur !== Screens.loot && !Main.fading, '抓完'); say('一回抓 ' + np + ' 个');
  }

  // ==================== 专挑刺二：手机上，别人挑出来过的毛病，每条走一遍 ====================
  async function odd2() {
    const stage = () => ev(() => { const v = localStorage.getItem('oldk2.run'); return v ? JSON.parse(v).stage : '没存' }), scr = async () => (await now()).k, lanes = () => ev(() => Battle.B.lane.map(a => a.us.length).join(''));
    // 1. 点前排、后排的怪：条子写清楚，画面不冻住
    await fight(); for (const [y, t] of [['foeY', '前排'], ['backY', '后排']]) { await tap(await ev(y => [Main.L.lx[1], Main.L[y] - 8], y)); await step(12); if (!await ev(() => Battle.info && Battle.info.f != null)) fail('点了' + t + '的怪，没出条子'); await shot('点' + t + '的怪'); await step(420) } say('点怪不冻住');
    // 2. 挑好牌，按住一条路又滑走：不能放下去
    const man = await ev(() => Battle.B.hand.find(i => !Rules.isK(Battle.B.c[i])));
    for (const to of [[3, 0], [-1, 0]]) { await tap(await ev(i => Battle.where(i), man)); await step(6); const a = await at(await ev(() => [Main.L.lx[0], Main.L.ourY - 6])), z = to[0] < 0 ? [2, 2] : await at(await ev(l => [Main.L.lx[l], Main.L.ourY - 6], to[0])); await press(a); await step(1); for (let q = 1; q <= 5; q++) { await glide([a[0] + (z[0] - a[0]) * q / 5, a[1] + (z[1] - a[1]) * q / 5]); await step(1) } await lift(); await step(16); if (await lanes() !== '00000') fail('手指滑走了，还是放下去了 ' + await lanes()); await ev(() => { Battle.B && 0 }) } say('滑走不算');
    // 3. 站过一回合的人：条子上的“撤下来”不会自己没了
    await fight(); await ev(() => { const B = Battle.B, i = B.hand.find(i => !Rules.isK(B.c[i])); Rules.place(B, i, 2); B.lane[2].fresh = []; Battle.fit(); Main.step(5) }); await tap(await ev(() => [Main.L.lx[2], Main.L.ourY - 6])); await step(900); if (!await where('pull')) fail('“撤下来”自己没了'); await btn('pull'); await step(20); if (await lanes() !== '00000') fail('点了撤下来没撤'); say('撤下来一直在');
    // 4. 刚打赢，动画还在放就刷新：这一场不用重打，死了的也还是死了
    await fight(); await ev(() => { const B = Battle.B, k = B.hand.find(i => Rules.isK(B.c[i])); B.lane.forEach((a, l) => { a.q = []; if (l !== 2) a.foe = null }); B.lane[2].foe.hp = 1; Rules.place(B, k, 2); Battle.fit(); Main.step(5) }); await btn('go'); if (await ev(() => Battle.phase === 'place')) { await step(30); await btn('go') } await step(12);
    if (await scr() !== 'fight' || await ev(() => Battle.B.phase) !== 'won') fail('没摆出“刚打赢”'); if (await stage() === 'fight') fail('打赢了还没存'); await boot(); await btn('cont'); await step(60); if (await scr() !== 'after') fail('刷新之后没接着往下走，在 ' + await scr()); say('刚打赢就刷新，不用重打');
    await fight(`r => { r.f = 3 }`); await ev(() => { const B = Battle.B, k = B.hand.find(i => Rules.isK(B.c[i])); B.lane.forEach((a, l) => { a.q = []; if (l !== 2) a.foe = null }); Object.assign(B.lane[2], { foe: { ...B.lane[2].foe, hp: 1 } }); Rules.place(B, k, 2); Battle.fit(); Main.step(5) }); await btn('go'); if (await ev(() => Battle.phase === 'place')) { await step(30); await btn('go') } await step(12);
    if (!await ev(() => Main.run.won)) fail('没摆出“刚打赢梅花A”'); await boot(); const word = await ev(() => Main.cur.more(Main.cur.sv)); await shot('赢了再刷新'); if (/接着打/.test(word)) fail('打赢了梅花A，开头还写着 ' + word); await btn('cont'); await step(60); if (await scr() !== 'after') fail('赢了刷新之后没接着往下走，在 ' + await scr()); say('赢了再刷新不说反话');
    // 5. 收拾那一屏：连点两下只是快进，不会一下跳过去
    await open('after', r => { r.f = 0; r.stage = 'loot'; r.table = { kind: 0, prize: 'men', gold: [] }; r.loot = Rules.openBattle({ ...r, stage: 'fight' }).loot; const ks = r.cards.filter(c => c.r >= 5).slice(0, 4); r.after = { ups: ks.map(c => ({ id: c.id, from: c.r, to: c.r + 3 })), dead: r.cards.slice(8, 13).map(c => ({ ...c, f: 0, by: 5, how: 'cut' })) } }).catch(() => 0);
    await ev(() => { Main.go(Screens.after, Main.run); Main.step(45) }); if (await ev(() => Main.cur.ok)) fail('升点的动画太快，没法试连点'); await btn('go'); await step(4); await btn('go'); await step(40); if (await scr() !== 'after') fail('连点两下就跳过了收拾'); await btn('go'); await step(60); if (await scr() === 'after') fail('收拾完走不掉'); say('收拾那屏连点不跳过');
    // 6. 抢到金本事就刷新：还是“抢到了”；下一回输了，不能还写着抢到了
    const raid = async (g, f) => { await open('raid', `r => { r.f = ${f}; r.table = { kind: 1, prize: 'gold', gold: [3, 6] }; r.cards.forEach(c => { if (!Rules.isK(c)) c.r = 6 }); ${g > 6 ? 'r.cards = r.cards.filter((c, i, a) => Rules.isK(c) || c === a.find(c => !Rules.isK(c)));' : ''} r.stage = 'raid'; r.raid = { at: -1, won: false, over: false, sent: [], gold: [{ ab: 3, lo: 3, hi: 9, g: ${g} }, { ab: 6, lo: 3, hi: 9, g: ${g} }] } }`); await btn('g0'); await step(16); await btn('c', await ev(() => Main.cur.men()[0].id)); await step(10); await btn('send'); await until(() => !Main.cur.busy, '比完'); await step(20) };
    await raid(4, 0); if (!await ev(() => Main.cur.won && Main.run.gold.length === 1)) fail('该抢到却没抢到'); await shot('抢到了'); await boot(); await btn('cont'); await step(60); await ready('接着看抢到'); if (!await ev(() => Main.cur === Screens.raid && Main.cur.won && Main.cur.end)) fail('抢到了，刷新之后不认账'); await btn('next'); await step(60); if (await scr() === 'raid') fail('抢到了却走不掉');
    await raid(9, 1); if (await ev(() => Main.cur.won || Main.run.gold.length)) fail('输了还写着抢到了'); await shot('没抢到'); say('抢本事不说反话');
    // 7. 加冕完刷新：还能看到结尾，看完才算完
    await open('crown', r => { r.f = 3; r.won = true; r.stage = 'end'; r.table = { kind: 0, prize: '', gold: [] } }); await btn('q0'); await btn('crown'); await until(() => Main.cur.got === 2, '加冕完'); await boot(); await shot('加冕后刷新'); await btn('cont'); await step(80); if (await scr() !== 'end') fail('加冕完刷新，看不到结尾，在 ' + await scr()); await step(240); await btn('home'); await step(60); if (await scr() !== 'title' || await where('cont')) fail('看过结尾，这一局还没算完'); say('加冕后刷新还能看结尾');
    // 8. 转屏：老K 被拖回来的一瞬间把手机横过来，皇冠不能掉在半空
    await fight(); const K = await ev(() => { const B = Battle.B, K = B.hand.find(i => Rules.isK(B.c[i])), s = B.c[K].s; B.hand.splice(B.hand.indexOf(K), 1); B.c[K].w = 'lie'; B.c[K].by = 9; B.lane[2].lie = [K]; B.lane[2].foe.hp = 1; let m = B.hand.find(i => !Rules.isK(B.c[i])); B.c[m].s = s; B.c[m].r = 9; Battle.fit(); Main.step(4); Rules.place(B, m, 2); Battle.fit(); Main.step(4); const f = Snd.play; window.hit = 0; Snd.play = (n, o) => { if (n === 'save') hit = 1; return f(n, o) }; return K });
    await btn('stay'); if (await ev(() => Battle.phase === 'place')) { await step(30); await btn('stay') } await until(() => hit, '老K 被拖回来'); await step(20); await pg.setViewportSize({ width: 700, height: 390 }); await pg.waitForTimeout(200); await step(5); await shot('拖回来时转屏'); await until(() => Battle.phase === 'place', '转屏后接着打'); await pg.setViewportSize({ width: 390, height: 700 }); await pg.waitForTimeout(200); await step(30); await shot('转回来'); if (!await ev(K => Battle.B.hand.includes(K), K)) fail('老K 没回到手里'); say('打到一半转屏不乱');
    // 9. 浏览器不让存东西（无痕模式、关了 Cookie）：照样能玩，开头说一声
    await pg.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('no', 'SecurityError') } })); await boot(); await step(60); if (await ev(() => Store.ok)) fail('没装出“不让存”'); await shot('不让存'); await btn('new'); await until(() => Main.cur !== Screens.title && !Main.fading, '不让存也能开局'); await ready('不让存也能打'); say('不让存也能玩');
  }

  // ==================== 专挑刺三：电脑上 ====================
  async function odd3() {
    // 1. 按 Ctrl 加减号放大、缩小网页：画面一直塞得进窗口，按钮不会掉到外面
    const fits = async what => { const r = await ev(() => { const r = document.getElementById('cv').getBoundingClientRect(), k = r.width / Main.L.W; return { w: innerWidth, h: innerHeight, l: r.left, t: r.top, r: r.right, b: r.bottom, out: UI.hits.filter(h => ['go', 'stay', 'nogo', 'new', 'help', 'mute'].includes(h.id) && (r.left + (h.x + h.w) * k > innerWidth + 1 || r.top + (h.y + h.h) * k > innerHeight + 1)).map(h => h.id) } }); if (r.l < -1 || r.t < -1 || r.r > r.w + 1 || r.b > r.h + 1 || r.out.length) { await shot('装不下'); fail(what + ' 画面跑到窗口外面 ' + JSON.stringify(r)) } };
    for (const z of [1.1, 1.25, 1.5, 2, .9, .8, .67, .5, 1]) { await cdp.send('Emulation.setDeviceMetricsOverride', { width: Math.round(1280 / z), height: Math.round(720 / z), deviceScaleFactor: z, mobile: false }); await pg.waitForTimeout(200); await step(3); await fits('网页放大到 ' + z * 100 + '%') } say('放大缩小网页都装得下');
    // 2. 名册开着时按 Shift、Tab：不会被关掉；按 Esc 才关
    await fight(); await ev(() => { Main.wall(); Main.step(3) }); for (const k of ['Shift', 'Tab', 'a']) { await key(k); if (!await where('x')) fail('按 ' + k + ' 把名册关了') } await key('Escape'); await step(4); if (await where('x')) fail('按 Esc 关不掉名册'); say('只有 Esc、空格、回车能关名册');
    // 3. 各种怪尺寸的窗口，每一屏的按钮都在画面里，也没被别的盖住
    const bad = []; for (const [w, h] of [[320, 480], [375, 553], [412, 915], [480, 320], [568, 320], [640, 360], [667, 375], [740, 300], [932, 430], [500, 500], [768, 1024], [900, 500], [1366, 650], [1920, 950], [2560, 1080]]) {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false }); await pg.waitForTimeout(120); const r = await ev(() => {
        const res = [], mk = { learn: r => { r.stage = 'learn' }, raid: r => { r.f = 2; for (let i = 0; i < 8; i++) r.cards.push({ id: 900 + i, r: 5 + i % 5, s: i % 4, t: i % 7, up: 0, kills: 0 }); r.stage = 'raid'; r.raid = { at: -1, won: false, over: false, sent: [], gold: [{ ab: 3, lo: 3, hi: 9, g: 9 }, { ab: 6, lo: 3, hi: 9, g: 9 }] } }, table: r => { r.stage = 'table'; r.f = 1 }, fight: r => { r.stage = 'fight'; r.gold = [1, 2] }, loot: r => { r.f = 2; r.stage = 'loot'; r.loot = Rules.openBattle({ ...r, f: 2 }).loot }, crown: r => { r.f = 3; r.won = true; r.stage = 'end' }, end: r => { r.f = 3; r.won = true; r.crowned = true; r.stage = 'end' }, lose: r => { r.f = 2; r.stage = 'end'; r.where = 4 } };
        for (const k in mk) { localStorage.clear(); const r = Rules.newRun(5); r.table = { kind: 1, prize: 'men', gold: [] }; mk[k](r); Main.run = r; Main.go(Screens[k], r); Main.step(k === 'fight' ? 500 : 300); const W = Main.L.W, H = Main.L.H; for (const h of UI.hits) { if (h.x < -6 || h.y < -6 || h.x + h.w > W + 6 || h.y + h.h > H + 6) res.push(k + ' ' + h.id + ' 出界'); if (!['go', 'stay', 'send', 'no', 'learn', 'take', 'next', 'again', 'crown', 'home', 'wall', 'all', 'sort', 'help', 'mute'].includes(h.id)) continue; const a = UI.at(h.x + h.w / 2, h.y + h.h / 2); if (a && a.id !== h.id) res.push(k + ' ' + h.id + ' 被 ' + a.id + ' 盖住') } } return res });
      if (r.length) bad.push(w + 'x' + h + '：' + [...new Set(r)].join('，')) } if (bad.length) fail(bad.join('；')); say('十五种窗口按钮都点得到');
  }
}
(async () => {
  const b = await chromium.launch(); let ok = 0; const jobs = SIZES.slice(), work = async () => { while (jobs.length) { const s = jobs.shift(); try { console.log('✓ ' + await run(b, s)); ok++ } catch (e) { console.log('✗ ' + e.message.split('\n').slice(0, 6).join(' | ')); process.exitCode = 1 } } };
  await Promise.all([work(), work(), work()]); await b.close(); console.log(ok + '/' + SIZES.length + ' 种屏幕打完，截图在 ' + OUT);
})();
