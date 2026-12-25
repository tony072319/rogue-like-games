'use strict';
// 和空跑程序逐项比对：同一个局面打一下（冲或稳），打完的样子、每一刀的先后和 ×几 都要一个不差。
// 用法：node parity.js [局面数=20000] [种子=1]。要有 g++；编译出来的东西放临时目录，跑完就删。
const { execFileSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const R = require('../rules.js'), { rndB, copy } = require('./rnd.js');
const N = +process.argv[2] || 20000, SEED = +process.argv[3] || 1, SIM = path.join(__dirname, '../../../reports/2026-12-25-oldk-run/sim/core.h');

// 这一版故意改得和空跑程序不一样的几处（设计说明里“和定稿不一样的地方”）：把空跑程序里那几行换成新的说法再比。
// 小兵的本事空跑程序里没有，这里造的局面都不带；带本事的在 rules.test.js 里查
const PATCH = [
  ['runUp(lround(b.foe[i]/KK),lround(b.foe[i+1]/KK),lround(b.foe[i+2]/KK))', 'false', '怪没有顺子了'],
  ['double cut=(flush[2]>>l&1)?CL*KK:0;', 'static const double CLB[4]={2,3,4,6};double cut=(flush[2]>>l&1)?CLB[KF]:0;', '梅花同花少挨的写成整数'],
  ['{double F=(b.pool[j]+Av[j])*Mv[j];hurt(j,F,2*KK);if(!b.pool[j])fall(j);}', '{b.pool[j]=max(0,b.pool[j]-2);if(!b.pool[j])fall(j);}', '炸两边就是扣 2 点'],
  ['static int HEALN=99', 'static int HEALN=0', '回血只看打完老K 还站没站着'],
  ['  if(HEALALL&&WAVE&&go){bool h=false;for(int l=0;l<L;l++)h|=ks[l]>=0&&OM[ks[l]]>>O_HEAL&1&&b.cn[l];if(h)for(int l=0;l<L;l++)if(b.cn[l])b.pool[l]=b.mx[l];}\n', '', '回血挪到炸完、红桃回完以后'],
  ['b.pool[l]=min((int)b.mx[l],b.pool[l]+HE);\n', 'b.pool[l]=min((int)b.mx[l],b.pool[l]+HE);\n  if(go){bool h=false;for(int l=0;l<L;l++)h|=ks[l]>=0&&OM[ks[l]]>>O_HEAL&1&&b.cn[l];if(h)for(int l=0;l<L;l++)if(b.cn[l])b.pool[l]=b.mx[l];}\n', '同上'],
  ['if(cv>>O_TRAIN&1)b.up[b.c[l][i]]++;', 'if(cv>>O_TRAIN&1&&(KG[b.c[l][i]]||RK[b.c[l][i]]<12))b.up[b.c[l][i]]++;', '小兵最多 12，当场就不再长'],
  ['int tr=(ok&&(cv>>O_TRAIN&1))?n:0;', 'int tr=(ok&&(cv>>O_TRAIN&1)&&(king||RK[b.c[l][0]]<12))?n:0;', '同上，剩的点数也不长'],
];
let src = fs.readFileSync(SIM, 'utf8'); for (const [a, b, why] of PATCH) { if (src.split(a).length !== 2) throw Error('空跑程序里找不到（或不止一处）：' + why); src = src.replace(a, () => b) }
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'oldk-parity-')), bin = path.join(dir, 'parity'); process.on('exit', () => fs.rmSync(dir, { recursive: true, force: true }));
fs.writeFileSync(path.join(dir, 'core_patched.h'), src); execFileSync('g++', ['-std=c++17', '-O2', '-w', '-I', dir, '-o', bin, path.join(__dirname, 'parity.cpp')]);

const W = ['deck', 'hand', 'lane', 'rest', 'dead', 'lie'], CODE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16]; // CODE：这边的本事编号 → 空跑程序里的
const mask = a => a.reduce((m, k) => m | 1 << CODE[k], 0);
function pack(B, go) { // 局面 → 一行整数
  const o = [B.f, +go, B.drum, B.more, B.deadN, B.rnd, B.c.length];
  for (const c of B.c) o.push(c.r, c.s, +R.isK(c), R.isK(c) ? mask([...B.gold, ...c.ab]) : 0, W.indexOf(c.w), c.kc);
  o.push(B.deck.length, ...B.deck, B.hand.length, ...B.hand);
  for (const a of B.lane) { o.push(a.us.length, ...a.us, a.pool, a.max, a.lie.length, ...a.lie, a.foe ? a.foe.hp : 0, a.foe ? a.foe.boss ? 10 : a.foe.k : 0, a.q.length); for (const e of a.q) o.push(e.hp, e.boss ? 10 : e.k) }
  return o.join(' ');
}
const r10 = x => Math.floor(x * 10 + .5), lround = x => Math.floor(x + .5);
function result(B, ev) { // 打完的样子 → 一样的一行
  const o = [B.drum, B.more, B.plays - R.T.PLAYS, B.deadN, B.rnd, +(B.phase === 'lost')];
  for (const c of B.c) o.push(c.r, W.indexOf(c.w), c.kc);
  o.push(B.deck.length, ...B.deck, B.hand.length, ...B.hand);
  for (const a of B.lane) o.push(a.us.length, ...a.us, a.us.length ? a.pool : 0, a.us.length ? a.max : 0, a.lie.length, ...a.lie, a.foe ? a.foe.hp : 0, a.q.length);
  const cuts = ev.filter(e => e.t === 'duel' || e.t === 'sweep'); o.push(cuts.length);
  const pool = {}; for (const e of ev) if (e.t === 'duel') pool[e.lane] = 1;
  for (const e of cuts) e.t === 'duel' ? o.push(e.lane, e.step, lround(e.exact), r10(e.x), e.add.reduce((n, x) => n + x[1], 0), e.us.to, e.foe.to) : o.push(e.lane, e.step, lround(e.exact), 0, 0, e.pool, e.to);
  return o.join(' ') + ' ';
}

const r = R.rng(SEED), seen = {}, hit = (k, yes = true) => { seen[k] = (seen[k] || 0) + (yes ? 1 : 0) }, Bs = [], lines = [];
for (let q = 0; q < N; q++) { let B; do B = rndB(r, 'place', { traits: 0 }); while (B.c.length > 60); const go = r.n(4) > 0; Bs.push([B, go]); lines.push(pack(B, go)) }
const out = execFileSync(bin, { input: lines.join('\n') + '\n', maxBuffer: 1 << 28 }).toString().split('\n'); let bad = 0;
Bs.forEach(([B, go], q) => {
  const A = copy(B), ev = R.clash(A, go), a = result(A, ev), b = out[q]; cover(B, go, ev);
  if (a !== b && bad++ < 6) { const x = a.trim().split(' '), y = b.trim().split(' '), at = x.findIndex((v, i) => v !== y[i]); console.log(`✗ 第 ${q} 个局面，${go ? '冲' : '稳'}，第 ${at} 个数：这边 ${x.slice(Math.max(0, at - 3), at + 6)}，空跑 ${y.slice(Math.max(0, at - 3), at + 6)}\n   ${lines[q]}\n   ${a}\n   ${b}`) }
});
function cover(B, go, ev) { // 各种情况都碰到了没有：没碰到就等于没比
  const any = f => ev.some(f), of = t => ev.filter(e => e.t === t);
  hit('冲', any(e => e.t === 'charge')); hit('喊了冲可是没老K', go && !any(e => e.t === 'charge')); hit('带着鼓冲', any(e => e.t === 'charge' && e.drum)); hit('两个老K', any(e => e.t === 'charge' && e.kings.length > 1));
  for (const w of ['alive', 'open', 'idle']) hit('断：' + w, any(e => e.t === 'cut' && e.why === w)); hit('老K 自己没砍死', any(e => e.t === 'cut' && !e.dir && e.why === 'alive'));
  hit('两股碰一路', any(e => e.t === 'pass' && ev.some(x => x.t === 'pass' && x.to === e.to && x.from !== e.from && x.step === e.step))); hit('传到最远 ×5', any(e => e.t === 'duel' && e.step === 4)); hit('空路直接过', any(e => e.t === 'pass' && !e.foe));
  for (const e of of('duel')) { for (const [k] of [...e.by, ...e.add]) hit(typeof k === 'number' ? R.ABILITY[k].name : k === 'spade' ? '黑桃同花' : '双刀'); hit('先手 ' + e.first); hit('练兵', e.train.length); hit('换命', e.boom && e.usDie); hit('同归于尽', e.usDie && e.foeDie) }
  hit('横扫', any(e => e.t === 'sweep')); hit('横扫砍死', any(e => e.t === 'sweep' && e.die)); hit('飞传', any(e => e.t === 'jump')); hit('回血', any(e => e.t === 'mend')); hit('点兵', any(e => e.t === 'more' && e.plays));
  hit('铁索', any(e => e.t === 'duel' && e.wave && e.step && !e.foeDie && ev.some(x => x.t === 'pass' && x.from === e.lane && x.step === e.step + 1))); hit('猛冲', any(e => e.t === 'charge' && e.kings.some(l => R.know(B, B.lane[l].us[0]).includes(7))));
  for (const t of ['splash', 'heal', 'down', 'die', 'save', 'gone', 'carry', 'flee', 'won', 'lost', 'run']) hit(t, any(e => e.t === t)); for (const s of [0, 1, 2, 3]) hit('同花 ' + '♠♥♣♦'[s], any(e => e.t === 'flush' && e.s === s));
  for (const e of of('bite')) { for (const x of e.cards) hit('咬 ' + x.from); hit('没东西可咬', e.cards.length < e.n) }
}
console.log('碰到的情况：\n  ' + Object.entries(seen).map(([k, v]) => k + ' ' + v).join('，'));
const thin = Object.keys(seen).filter(k => seen[k] < N / 400); if (thin.length) { bad++; console.log('✗ 碰到得太少，等于没比：' + thin.map(k => k + ' ' + seen[k]).join('，')) }
console.log(bad ? `✗ ${N} 个局面，有 ${bad} 处不对` : `✓ ${N} 个局面全对上了`); process.exitCode = bad ? 1 : 0;
