// 条子上的话是不是真话：node test/strip.js [每种屏幕跑几秒]
// 替身一局一局地打。每回合把五条路上的怪、后一个怪、自己人都点一遍，条子上写什么记下来，
// 再拿一份副本真打一遍，一句一句对：他剩几点、会不会死、咬几张、从哪儿咬、咱们剩几点、死了还是回手里、力气怎么算的。
const { chromium } = require('playwright'), path = require('path');
const PAGE = process.env.PAGE || 'file://' + path.join(__dirname, '..', 'index.html'), BOT = path.join(__dirname, '..', 'bot.js'), SEC = +process.argv[2] || 22;
const SIZES = [[390, 700, 3, 100], [390, 700, 1, 500], [414, 896, 2, 600], [320, 568, 2, 200], [667, 375, 2, 300], [1280, 720, 1, 400]]; // 第二、第三种画布最窄，一行写得下的字最少

const inPage = async ([seed, ms]) => {
  Object.assign(Bot.P, { SAMP: 24, CAND: 2 }); const t0 = Date.now(), bad = {}, kinds = {}; let rounds = 0, lines = 0, fights = 0, said = null;
  const old = UI.strip; UI.strip = function (h, a, ...z) { said = a.map(l => l.map(s => s[0]).join('')).join('｜'); return old.call(this, h, a, ...z) };
  const tap = (x, y) => { said = null; Battle.down(x, y); Main.step(1, 1e-4); Battle.up(x, y); Main.step(1, 1e-4); return said }, copy = x => JSON.parse(JSON.stringify(x));
  const real = (B, go) => { const A = copy(B), ev = Rules.clash(A, go); return { A, ev, on: (t, l) => ev.filter(e => e.t === t && e.lane === l) } };
  const no = (why, s, B, l) => { const k = why + ' ' + s.replace(/\d+(\.\d+)?/g, '#'); if (!bad[k]) bad[k] = why + '：' + s + '　第' + (B.f + 1) + '场第' + (l + 1) + '路 ' + (Battle.act ? '冲' : '稳') };
  const fate = (s, z, B, l, who) => { // 咱们会怎样
    const us = B.lane[l].us, w = us.map(i => z.A.c[i].w), m = s.match(new RegExp(who + '剩 ?(\\d+)')), dead = z.ev.some(e => e.t === 'die' && us.includes(e.i)), down = z.ev.some(e => e.t === 'down' && us.includes(e.i));
    if (m && +m[1] !== z.A.lane[l].pool) return '咱们剩几点不对，真剩 ' + z.A.lane[l].pool; if (/回手里/.test(s) && !w.every(x => x === 'hand')) return '没回手里，是 ' + w; if (/老K 倒下/.test(s) && !down) return '老K 没倒';
    if (new RegExp(who + '死').test(s) && !dead) return '咱们没死'; if (!m && !/回手里|老K 倒下/.test(s) && !new RegExp(who + '死').test(s) && (dead || down || z.A.lane[l].pool !== B.lane[l].pool)) return '咱们会掉血、会死，条子没说';
  };
  const foe = (s, B, l) => { // 点前排的怪
    const f = B.lane[l].foe, z = real(B, !!Battle.act), us = B.lane[l].us, a = z.A.lane[l].foe, bite = z.on('bite', l)[0], n = bite ? bite.cards.length : 0, m = {}; const get = (k, r) => (m[k] = s.match(r)), num = +s.match(/(\d+) ?点/)[1];
    if (num !== f.hp) return no('几点不对', s, B, l); const flee = !!z.ev.find(e => e.t === 'flee') && !z.on('duel', l).some(e => e.foeDie) && !z.on('sweep', l).some(e => e.die), dies = !a && !n && !flee && (z.on('duel', l).some(e => e.foeDie) || z.on('sweep', l).some(e => e.die));
    if (/吓跑/.test(s) !== flee) return no('吓跑对不上', s, B, l);
    if (!flee) { if (/他死/.test(s) !== dies) return no('他死不死对不上', s, B, l); if (get('left', /他剩 ?(\d+)/) && (!a || a.hp !== +m.left[1])) return no('他剩几点不对，真是 ' + (a ? a.hp : '不在了'), s, B, l); if (get('took', /咬走 ?(\d+)/) && +m.took[1] !== n) return no('咬走几张不对，真咬 ' + n, s, B, l); if (/他走了/.test(s) && (a || n)) return no('他没走', s, B, l); if (/他过不来/.test(s) && (!a || n)) return no('他过来了', s, B, l); if (n && !m.took) return no('会咬牌，没说', s, B, l); const w = us.length && fate(s, z, B, l, '咱们'); if (w) return no(w, s, B, l) }
    // 不挡会怎样：把这一路的人收回手里再打一遍
    const X = copy(B); X.lane[l].us = []; X.lane[l].pool = X.lane[l].max = 0; for (const i of us) { X.c[i].w = 'hand'; X.hand.push(i) } const y = us.length ? real(X, !!Battle.act) : z, e = y.on('bite', l)[0], k = e ? e.cards.length : 0;
    if (get('b', /不挡就咬(牌堆|手里)? ?(\d+)/)) { if (k !== +m.b[2]) return no('不挡咬几张不对，真咬 ' + k, s, B, l); if (m.b[1] && !e.cards.every(c => c.from === (m.b[1] === '牌堆' ? 'deck' : 'hand'))) return no('不是从' + m.b[1] + '咬的', s, B, l) }
    else if (/吞咱们一路/.test(s)) { if (!e || !e.cards.some(c => c.from === 'lane')) return no('没吞', s, B, l) } else if (/咬不着牌/.test(s)) { if (k) return no('咬着了', s, B, l) } else return no('没说不挡会怎样', s, B, l);
  };
  const men = (s, B, l) => { // 点自己人
    const z = real(B, !!Battle.act), f = B.lane[l].foe, a = z.A.lane[l].foe, boom = z.ev.filter(e => e.t === 'splash' && e.to === l).reduce((n, e) => n + e.dmg, 0), swept = z.on('sweep', l).some(e => e.die), kill = z.on('duel', l).some(e => e.foeDie), flee = z.ev.some(e => e.t === 'flee'); let m;
    if (/吓跑/.test(s)) { if (!flee) no('没吓跑', s, B, l); return } if (/面前没怪|旁边炸/.test(s) && f) return no('面前有怪', s, B, l); if (!f && !/面前没怪|炸/.test(s)) return no('没说面前没怪', s, B, l); if ((m = s.match(/炸 ?(\d+)/)) && +m[1] !== boom) return no('炸几点不对，真炸 ' + boom, s, B, l); if (!f && boom && !/炸/.test(s)) return no('会挨炸，没说', s, B, l);
    if (/砍倒/.test(s) !== !!(f && (kill || swept))) return no('砍没砍倒对不上', s, B, l); if (/替他/.test(s) !== !!(f && swept && !kill)) return no('谁砍倒的不对', s, B, l); if ((m = s.match(/(?:还剩|他剩) ?(\d+)/)) && (!a || a.hp !== +m[1])) return no('他剩几点不对', s, B, l);
    if (!(swept && !boom) && (f || boom)) { const w = fate(s, z, B, l, '自己'); if (w) return no(w, s, B, l) }
    if ((m = s.split('｜')[0]).includes(' = ')) { const [p, q] = m.replace(/[♠♥♣♦]/g, '').replace(/点/g, '').split(' = '), v = Function('return ' + p.replace(/×/g, '*').replace(/[^\d.+*()]/g, ''))(); if (Math.abs(v - +q) > .011) return no('算式不等，左边是 ' + v, s, B, l) } // 力气：左右两边相等
  };
  const look = B => { const L = Main.L, keep = B.lane.map(q => q.fresh); B.lane.forEach(q => { q.fresh = [] }); const put = (s, f, l, k) => { if (s) { lines++; kinds[k + s.replace(/\d+(\.\d+)?/g, '#').replace(/老K.|[♠♥♣♦]/g, '')] = 1; f(s, B, l) } };
    for (let l = 0; l < 5; l++) { const q = B.lane[l]; if (q.foe) put(tap(L.lx[l], L.foeY - 8), foe, l, '怪'); if (q.q.length) { const s = tap(L.lx[l], L.backY - 8); if (s) { lines++; const m = s.match(/不挡就咬 ?(\d+)/), h = q.q[0].hp; if (!m || +m[1] !== Rules.mouth(B, h) || +s.match(/(\d+) ?点/)[1] !== h) no('后一个怪说错了', s, B, l); const more = s.match(/后面还有 ?(\d+)/); if ((more ? +more[1] : 0) !== q.q.length - 1) no('后面还有几个不对', s, B, l) } } if (q.us.length) put(tap(L.lx[l], L.ourY - 6), men, l, '人') }
    B.lane.forEach((q, l) => { q.fresh = keep[l] }) };
  for (let g = 0; Date.now() - t0 < ms; g++) {
    Bot.seed(seed + g); const r = Rules.newRun(seed + g); let guard = 0;
    while (r.stage !== 'end' && guard++ < 90 && Date.now() - t0 < ms) {
      if (r.stage === 'loot' && (!Rules.picks(r) || !Rules.offer(r).length)) { Rules.next(r); continue } if (r.stage !== 'fight') { Bot.act(r, Bot.move(r, 3)); continue }
      fights++; Main.run = r; Main.go(Screens.fight, r); Main.step(200); let k = 0;
      while (r.stage === 'fight' && k++ < 25 && Main.cur === Screens.fight && Date.now() - t0 < ms) {
        for (let z = 0; z < 120 && Battle.phase !== 'place' && Main.cur === Screens.fight; z++) { Battle.down(2, 2); Main.step(20) } if (Main.cur !== Screens.fight || Battle.phase !== 'place') break;
        const B = Battle.B, p = Bot.plan(B, g % 3 ? 3 : 1); rounds++; for (const m of p.moves) if (!Rules.canPlace(B, m.i, m.lane)) Rules.place(B, m.i, m.lane); Battle.fit(); Main.step(30);
        look(B); if (Battle.P1.go) { Battle.choose(!Battle.act); Main.step(2); look(B) } if (Battle.P1.go && !!Battle.act !== !!p.go) Battle.choose(!!p.go); for (let z = 0; z < 8 && Battle.phase === 'place'; z++) { Battle.go(); Main.step(30) }
        for (let z = 0; z < 120 && Battle.phase === 'play' && Main.cur === Screens.fight; z++) { Battle.down(2, 2); Main.step(20) }
      }
    }
  }
  UI.strip = old; return { W: Main.L.W, H: Main.L.H, fights, rounds, lines, kinds: Object.keys(kinds), bad: Object.values(bad) };
};
(async () => {
  const b = await chromium.launch(); let sum = 0;
  await Promise.all(SIZES.map(async ([w, h, q, seed]) => {
    const pg = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: q })).newPage(), errs = []; pg.on('pageerror', e => errs.push(e.stack.split('\n').slice(0, 3).join(' | ')));
    await pg.goto(PAGE); await pg.addScriptTag({ path: BOT }); await pg.evaluate(() => { localStorage.clear(); Main.manual(true); Main.step(90) }); const r = await pg.evaluate(inPage, [seed, SEC * 1000]); sum += r.lines;
    const wrong = [...r.bad, ...errs.map(e => '报错 ' + e)]; if (wrong.length) process.exitCode = 1; console.log(`${wrong.length ? '✗' : '✓'} ${w}x${h}（画布 ${r.W}x${r.H}）：${r.fights} 场 ${r.rounds} 回合，点出 ${r.lines} 条、${r.kinds.length} 种说法` + (wrong.length ? '，不对的：\n    ' + wrong.slice(0, 25).join('\n    ') : '，全是真话')); if (process.env.SHOW) console.log(r.kinds.slice(0, +process.env.SHOW).join('\n'));
  }));
  await b.close(); console.log((process.exitCode ? '✗ 有说错的' : '✓ 全对') + '，一共 ' + sum + ' 条');
})();
