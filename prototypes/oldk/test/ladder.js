'use strict';
// 四种打法各打若干局第一章，看难度。数字都是程序打的，不是真人。
//   node ladder.js                      四种打法都跑一遍：瞎摆 2000 局、只顾杀 600、看一步 600、会往后想 200（一两分钟）
//   node ladder.js 看一步 1000 [种子]   只跑一种打法
//   node ladder.js 梅花A 1000 [种子]    梅花A 固定最后来，和混在怪里比
//   node ladder.js 规矩 1000 [种子]     每条规矩值多少：第二场打完白送一条、照价换一条、白丢几点牌，各接着打后两场
//   node ladder.js 头一场 1000 [种子]   第一次玩的那场摆好的顺序，和平常随机的第一场比
// 环境变量：JOBS=2 分两个进程跑；LEVEL=4 规矩那项改用会往后想；BOSS=24 改梅花A 的点数；COSTS=8,12,… 改 13 条规矩的价钱；
//           MIX=1 梅花A 混着来、PEEK=1 让程序偷看牌堆，两个都开就是旧空跑的样子；SAMP CAND ROLL LM PLAY 想多细，见 bot.js
const { fork } = require('child_process'), R = require('../rules.js'), Bot = require('../bot.js');
const E = process.env, [what = '全部', num, seed0 = 1] = process.argv.slice(2), copy = o => JSON.parse(JSON.stringify(o));
if (E.BOSS) R.T.BOSS = +E.BOSS;
if (E.COSTS) E.COSTS.split(',').forEach((c, i) => { R.RULE[i].cost = +c });
if (E.PEEK) Bot.P.peek = true;
for (const k of ['SAMP', 'CAND', 'ROLL', 'LM', 'PLAY']) if (E[k]) Bot.P[k] = +E[k];

// ── 打一局 ──
// 梅花A 混在怪里（旧空跑的样子）：所有怪重新洗一遍再分到五路
function shuffleIn(B, r) {
  const all = B.lane.flatMap(a => [a.foe, ...a.q]);
  for (let i = all.length - 1; i > 0; i--) { const j = r.n(i + 1), x = all[i]; all[i] = all[j]; all[j] = x }
  B.lane.forEach((a, l) => { [a.foe, ...a.q] = all.filter((_, k) => k % 5 === l) });
}
// 打一场，把这场的数加进 st[第几场]，返回赢没赢
function battle(run, level, st) {
  const f = run.f, size = run.cards.length, B = R.openBattle(run);
  if (Bot.P.mix && f === 3) shuffleIn(B, R.rng(run.seed ^ 0x5bd1e995));
  Bot.fight(B, level);
  const { dead, ups } = R.finish(run, B), won = B.phase === 'won', king = dead.filter(c => c.r === 13).length, up = ups.reduce((n, u) => n + u.to - u.from, 0);
  add(st, { [f]: { in: 1, won: +won, size, dead: dead.length, king, bite: B.stat.bite || 0, up, rnd: B.rnd } });
  return won;
}
function capture(run, level) { while (run.stage === 'loot') { const o = R.offer(run); R.take(run, o[Bot.loot(run, o, level)]) } }
function swap(run, level) { const c = Bot.camp(run, R.camp(run), level); if (!c || !R.pay(run, c.id, c.pay)) R.next(run) }
function chapter(run, level, st) { // 打完一章，返回过没过
  while (battle(run, level, st)) {
    if (run.won) return true;
    capture(run, level); if (run.stage === 'camp') swap(run, level);
  }
  return false;
}

// ── 活儿 ── 每样活儿算一局，返回一把数；n 局分给几个进程，回来加在一起
const add = (a, b) => { for (const k in b) if (typeof b[k] === 'number') a[k] = (a[k] || 0) + b[k]; else a[k] = add(a[k] || {}, b[k]); return a };
const JOB = {
  打法(i, { level }) { const f = {}; Bot.seed(i * 7919 + level); return { n: 1, won: +chapter(R.newRun(i), level, f), f } },
  头一场(i, { level, first }) { const f = {}; Bot.seed(i * 7919 + level); battle(R.newRun(i, { first }), level, f); return { n: 1, f } },
  // 同一副牌打到换规矩的地方停下，再从这里分头接着打后两场，这样比起来最准
  规矩(i, { level }) {
    const run = R.newRun(i), out = { n: 1 }; Bot.seed(i * 7919 + level);
    for (let f = 0; f < 2; f++) { if (!battle(run, level, {})) return out; capture(run, level) }
    let base = null; // 什么都不换时，后两场过没过
    const go = (key, change) => { // change 把这副牌改好、走到第三场；改不成（交不起）就不算
      const t = copy(run), f = {}; if (change(t) === false) return; Bot.seed(i * 104729 + 1);
      const third = battle(t, level, f); if (third) capture(t, level);
      const both = third && battle(t, level, f); if (base === null) base = both;
      out[key] = { in: 1, third: +third, both: +both, more: +(both && !base), less: +(!both && base), dead: Object.values(f).reduce((n, a) => n + a.dead, 0) };
    };
    go('什么都不换', t => R.next(t));
    for (const q of R.RULE) {
      go('送 ' + q.name, t => { t.rules.push(q.id); R.next(t) });
      go('换 ' + q.name, t => { const use = Bot.bill(t, q.cost, false); return !!use && R.pay(t, q.id, use.map(c => c.id)) });
    }
    for (const n of [6, 10, 14, 18]) go('白丢 ' + n + ' 点', t => { const use = Bot.bill(t, n, false); if (!use) return false; t.cards = t.cards.filter(c => !use.some(u => u.id === c.id)); R.next(t) });
    return out;
  },
};
function some(job, from, to, o) { const sum = {}; Bot.P.mix = !!o.mix; for (let i = from; i < to; i++) add(sum, JOB[job](i, o)); return sum }
if (process.send) process.on('message', a => process.send(some(...a), () => process.exit()));
function run(job, n, o) {
  const J = Math.max(1, Math.min(4, +E.JOBS || 1)), at = j => +seed0 + Math.floor(n * j / J); if (J === 1) return some(job, at(0), at(1), o);
  const one = j => new Promise(ok => { const c = fork(__filename); c.on('message', ok); c.send([job, at(j), at(j + 1), o]) });
  return Promise.all(Array.from({ length: J }, (_, j) => one(j))).then(a => a.reduce(add, {}));
}

// ── 报数 ── 括号里的 ± 是 95% 的误差
const per = (a, n) => (100 * a / n).toFixed(1) + '%', pc = (a, n) => { const p = a / n; return `${per(a, n)}（±${(196 * Math.sqrt(p * (1 - p) / n)).toFixed(1)}）` };
const rows = s => Object.entries(s.f).map(([f, a]) => {
  const m = k => (a[k] / a.in).toFixed(2);
  return `    第 ${+f + 1} 场：打 ${a.in} 次，过 ${per(a.won, a.in)}，开打 ${m('size')} 张，死 ${m('dead')} 张（老K ${m('king')}，被咬 ${m('bite')}），升 ${m('up')} 点，${m('rnd')} 回合`;
}).join('\n');
const REPORT = {
  async 打法(plan) {
    for (const [level, n] of plan) { const s = await run('打法', n, { level, mix: E.MIX }); console.log(`${Bot.LEVEL[level]}：过第一章 ${s.won}/${s.n} ＝ ${pc(s.won, s.n)}\n${rows(s)}`) }
  },
  async 梅花A(n) {
    for (const level of [3, 4]) for (const mix of [true, false]) {
      const s = await run('打法', n, { level, mix });
      console.log(`${Bot.LEVEL[level]}，梅花A ${R.T.BOSS} 点${mix ? '混在怪里' : '固定最后来'}：过第一章 ${pc(s.won, s.n)}，打到他的过 ${pc(s.f[3].won, s.f[3].in)}`);
    }
  },
  async 头一场(n) {
    for (let level = 1; level <= 4; level++) for (const first of [false, true]) { const s = await run('头一场', n, { level, first }); console.log(`${Bot.LEVEL[level]}，${first ? '摆好的' : '随机的'}：过 ${pc(s.f[0].won, s.n)}\n${rows(s)}`) }
  },
  async 规矩(n) {
    const level = +E.LEVEL || 3, s = await run('规矩', n, { level });
    const line = k => {
      const x = s[k], q = k.startsWith('换') && R.RULE.find(q => k.endsWith(q.name)), d = x.more - x.less, err = 196 * Math.sqrt(x.more + x.less - d * d / x.in) / x.in; // 同一副牌比，只看结果不一样的那些局
      return `  ${k}${q ? `（${q.cost} 点）` : ''}：过第三场 ${per(x.third, x.in)}，两场都过 ${per(x.both, x.in)}，比不换多 ${(100 * d / x.in).toFixed(1)}（±${err.toFixed(1)}），打仗死 ${(x.dead / x.in).toFixed(2)} 张`;
    };
    console.log(`${Bot.LEVEL[level]}：${s.n} 局里 ${s['什么都不换'].in} 局打到换规矩`);
    for (const head of ['什么', '送', '换', '白丢']) {
      const list = Object.keys(s).filter(k => k.startsWith(head)); if (head !== '白丢') list.sort((a, b) => s[b].both / s[b].in - s[a].both / s[a].in);
      for (const k of list) console.log(line(k));
    }
  },
};
async function main() {
  const t0 = Date.now(), level = Bot.LEVEL.indexOf(what), n = +num || 200;
  if (what === '全部') await REPORT.打法([[1, 2000], [2, 600], [3, 600], [4, 200]]);
  else if (level > 0) await REPORT.打法([[level, n]]);
  else await REPORT[what](n);
  console.log(`用了 ${((Date.now() - t0) / 1000).toFixed(0)} 秒`);
}
if (!process.send) main();
