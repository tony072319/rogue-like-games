'use strict';
// 程序替身从头打到尾，看难度。数字都是程序打的，不是真人。
//   node ladder.js                         几种打法配几种挑法都跑一遍（一分钟左右）
//   node ladder.js 看一步 单子 400 [种子]   只跑一种：打仗用哪种打法、场和场之间怎么挑（瞎挑、单子、往后想）
//   node ladder.js 头一场 400 [种子]        第一次玩的那场摆好的顺序，几种打法各打一遍
// 环境变量：JOBS=3 分几个进程；K=1,1.6,2.2,3 改怪乘几；BOSS=30、FOES=12,13,14,11、MEAN=…、PICKS=… 也能改；SAMP CAND ROLL LM PLAY 想多细，见 bot.js
const { fork } = require('child_process'), R = require('../rules.js'), Bot = require('../bot.js');
const E = process.env, PICK = { 瞎挑: 1, 单子: 3, 往后想: 4 }, [what = '全部', a1, a2, a3] = process.argv.slice(2);
if (E.BOSS) R.T.BOSS = +E.BOSS; for (const k of ['K', 'FOES', 'MEAN', 'PICKS', 'BITE']) if (E[k]) E[k].split(',').forEach((v, f) => { R.T[k][f] = +v });
for (const k of ['SAMP', 'CAND', 'ROLL', 'LM', 'BACK', 'PLAY']) if (E[k]) Bot.P[k] = +E[k];
const add = (a, b) => { for (const k in b) if (typeof b[k] === 'number') a[k] = (a[k] || 0) + b[k]; else a[k] = add(a[k] || {}, b[k]); return a };

function battle(run, level, st) { // 打一场，把这场的数加进 st[第几场]
  const f = run.f, size = run.cards.length, B = R.openBattle(run); let go = 0, stay = 0, drum = 0, lean = 0;
  while (B.phase === 'keep' || B.phase === 'place') {
    const p = Bot.plan(B, level); if (B.phase === 'keep') { R.retreat(B, p.retreat); R.advance(B); continue }
    for (const m of p.moves) R.place(B, m.i, m.lane); const d = B.drum, ev = R.clash(B, p.go), c = ev.some(e => e.t === 'charge'); c ? (go++, drum += d) : stay++; lean += ev.filter(e => e.t === 'pass').length;
  }
  const s = B.stat, { dead } = R.finish(run, B);
  add(st, { [f]: { in: 1, won: +(B.phase === 'won'), size, dead: dead.length, king: dead.filter(R.isK).length, bite: s.bite || 0, rnd: B.rnd, go, stay, drum, lean, most: s.most || 0, topx: s.topx || 0, top: s.top || 0 } });
}
function chapter(i, level, pick, first = false) {
  const st = {}, run = R.newRun(i, { first }); Bot.seed(i * 7919 + level * 10 + pick);
  for (let g = 0; run.stage !== 'end' && g < 300; g++) if (run.stage === 'fight') battle(run, level, st); else Bot.act(run, Bot.move(run, pick));
  return { n: 1, won: +run.won, f: st };
}
const JOB = { 一局: (i, o) => chapter(i, o.level, o.pick), 头一场(i, o) { const st = {}; Bot.seed(i * 7919 + o.level); battle(R.newRun(i, { first: true }), o.level, st); return { n: 1, won: st[0].won, f: st } } };
function some(job, from, to, o) { const sum = {}; for (let i = from; i < to; i++) add(sum, JOB[job](i, o)); return sum }
if (process.send) process.on('message', a => process.send(some(...a), () => process.exit()));
const J = Math.max(1, Math.min(4, +E.JOBS || 3));
function run(job, n, seed, o) { const one = j => new Promise(ok => { const c = fork(__filename); c.on('message', ok); c.send([job, seed + Math.floor(n * j / J), seed + Math.floor(n * (j + 1) / J), o]) }); return Promise.all(Array.from({ length: J }, (_, j) => one(j))).then(a => a.reduce(add, {})) }

const per = (a, n) => (100 * a / n).toFixed(1) + '%', pc = (a, n) => { const p = a / n; return `${per(a, n)}（±${(196 * Math.sqrt(p * (1 - p) / n)).toFixed(1)}）` }; // ± 是 95% 的误差
const rows = s => Object.entries(s.f).map(([f, a]) => { const m = (k, d = 1) => (a[k] / a.in).toFixed(d); return `    第 ${+f + 1} 场：打 ${a.in} 次，过 ${per(a.won, a.in)}，开打 ${m('size')} 张，死 ${m('dead')}（老K ${m('king', 2)}，被咬 ${m('bite')}），${m('rnd')} 回合里冲 ${m('go')} 稳 ${m('stay')}，冲一回带 ${(a.drum / Math.max(1, a.go)).toFixed(1)} 通鼓、传 ${(a.lean / Math.max(1, a.go)).toFixed(1)} 路，一回合最多砍倒 ${m('most')}，最狠一刀 ${m('top', 0)} 点 ×${m('topx')}` }).join('\n');
const say = (name, s) => console.log(`${name}：${pc(s.won, s.n)}，${s.n} 局\n${rows(s)}`);
async function main() {
  const t0 = Date.now(), level = Bot.LEVEL.indexOf(what);
  if (what === '头一场') for (const l of [1, 2, 3]) say(`${Bot.LEVEL[l]}，摆好的第一场`, await run('头一场', +a1 || 400, +a2 || 1, { level: l }));
  else if (level > 0) say(`${what} ＋ ${a1}`, await run('一局', +a2 || 200, +a3 || 1, { level, pick: PICK[a1] }));
  else for (const [l, k, n] of [[1, '瞎挑', 900], [2, '瞎挑', 300], [2, '单子', 300], [3, '瞎挑', 300], [3, '单子', 300]]) say(`${Bot.LEVEL[l]} ＋ ${k}`, await run('一局', n, 1, { level: l, pick: PICK[k] }));
  console.log(`用了 ${((Date.now() - t0) / 1000).toFixed(0)} 秒`);
}
if (!process.send) main();
