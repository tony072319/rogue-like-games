# 《老K别死》第一章 施工计划

> **给动手的人：** 一项一项做，做完一项就测、就提交。只改自己那一项列出的文件。

**目标：** 做出浏览器里能玩的《老K别死》第一章（四场），手机竖屏和电脑横屏都能从头打到尾。

**搭法：** 规则是纯逻辑，不碰画面，吐出一串“事件”，画面照着事件演。画面是一块小画布，每个像素存颜色编号，再按烛光挑亮暗。没有外部依赖，没有打包步骤，一个个 `<script>` 按顺序加载。

**用到的：** 浏览器原生 JS、Canvas 2D、WebAudio；测试用 node 和预装的 Playwright；规则对照 `reports/2026-12-23-oldk-sim/oldk.cpp`。

**约定：** `docs/superpowers/specs/2026-12-24-oldk-chapter1-design.md`；规则全文 `reports/2026-12-23-core-oldk.md`。

## 全局规矩

- 全部放在 `prototypes/oldk/`。每个文件是一个立即执行函数，把东西挂到 `window`（`rules.js`、`bot.js` 同时支持 `module.exports`）。
- 不联网、不引外部文件、不用外部图片和音频。网页要能直接双击打开（`file://`）。
- 花色编号 0♠ 1♥ 2♣ 3♦；点数 2–10，11＝J，12＝Q，13＝K。本事编号 0 无 1 快手 2 硬皮 3 双刀 4 花脸 5 爆竹 6 命硬。怪的种类 k：0 普通 1 先出手 2 打两边。路 0–4 从左到右。
- 画布宽是 4 的倍数；游戏像素放大整数倍；位置取整；不画半个像素。
- 给玩家看的字用大白话中文，短；不出现“旗”“下注”“赌”“提现”。
- 随机数一律走 `Rules.rng(seed)`，规则里不用 `Math.random()`。
- 提交说明用中文，不写模型名字（署名行除外）。

## 最容易坑到玩家的五件事（每件都要有测试盯着）

1. 拖牌时看到的结果和真打出来的不一样 → 任务 1：随机一万个局面，`preview` 和 `clash` 逐路比对。
2. 手机上手指挡住牌、误触、切后台再回来卡死 → 任务 6：触屏脚本 + 切后台脚本。
3. 牌堆空了、手牌满了、场上没人、只剩老K 时程序卡住 → 任务 1：故意造这些局面跑完一万场不死循环。
4. 很矮或很窄的屏幕上按钮被挤出去 → 任务 6：320×568、360×640、390×700、844×390、1280×720 都截图看。
5. 打到一半刷新网页，进度没了 → 任务 6：每场开头存一次，刷新后能接着打。

---

### 任务 1：规则（`rules.js`、`bot.js`、`test/`）

**产出（别的任务照这个接）：**

```js
Rules.rng(seed) -> { n(k): 0..k-1, u(): 0..1, s }            // 可存可还原：s 是状态
Rules.newRun(seed, {first:bool}) -> run
run = { seed, first, f:0..3, cards:[card], dead:[{r,s,t,f,by}], rules:[编号], stage:'fight'|'loot'|'camp'|'end', stat:{} }  // 能 JSON 存取
card = { id, r, s, t, up:累计升过几点, kills:累计砍倒几个, caught:bool }

Rules.openBattle(run) -> B                                    // 洗牌、排怪、第一排怪翻开、摸 8 张；phase='place'
B = { f, rnd, phase:'keep'|'place'|'won'|'lost', rules:[...],
  c:[card 的副本 + {w:'deck'|'hand'|'lane'|'rest'|'lie'|'dead', kc:本场砍倒几个}],
  hand:[牌下标], deck:[牌下标，末尾是最上面],
  lane:[{ us:[牌下标], pool, max, fresh:[这回合刚放的牌下标], foe:null|{hp,max,r,k,boss,id,s,t}, q:[同样的怪], lie:[牌下标] } ×5],
  more, deadN, foeN }
Rules.unseen(B) -> [怪]                                       // 还没露面的，按点数排好，不泄露顺序
Rules.stayOdds(B, lane) -> {n, bad}                           // 没露面的 n 张里有 bad 张单挑能砍死这一路；这路后面没怪则 n=0
Rules.retreat(B, lane|-1)                                     // keep 阶段；-1＝取消；一回合最多一路，可改主意
Rules.advance(B) -> [事件]                                    // 真的撤、翻怪、摸牌；phase='place'
Rules.canPlace(B, i, lane) -> ''|'full'|'rank'|'phase'        // 空串＝能放
Rules.place(B, i, lane); Rules.unplace(B, i)                  // 只能收回这回合刚放的
Rules.preview(B) -> { lane:[{ us:{hp,die}, foe:{hp,die}, first:'us'|'foe'|'both'|null, bite, save:牌下标|null, splash, heal }],
  runs:[[路,路,路,'us'|'foe']], flush:[[路,路,路,花色]], bites:总张数, kingOdds:0..1, dies:[会死的牌下标], win:bool }
Rules.clash(B) -> [事件]                                      // phase 变 keep / won / lost
Rules.finish(run, B) -> { ups:[{id,from,to}], dead:[...], loot:[card] }   // 把结果写回 run
Rules.offer(run, loot) -> [3 张不重复的 card]; Rules.take(run, card)
Rules.picks(run) -> 这一场能抓几次（平时 1，梅花A 之后 4）
Rules.camp(run) -> [3 个规矩编号]; Rules.pay(run, id, [card.id]) -> bool（老K 不能交；加起来要够价钱）
Rules.crown(run, card.id) -> bool                             // 梅花A 之后，一张 Q 变老K
Rules.RULE[编号] = { id, name, cost, text }                   // 13 条；text 一句大白话，24 个字以内
Rules.TRAIT[编号] = { name, text }
```

`clash` 吐的事件，顺序就是演出顺序：

```js
{t:'run', side:'us'|'foe', lanes:[a,b,c]} {t:'flush', s, lanes:[a,b,c]}
{t:'duel', lane, first:'us'|'foe'|'both', us:{from,to}, foe:{from,to}, dealt, taken, plus:{spade,solo,two}, cut, boom, usDie, foeDie, cards:[牌下标]}
{t:'splash', lane, to, dmg, from, left, die} {t:'heal', lane, from, to}
{t:'tough', i, lane} {t:'subst', i:老K, by:牌下标, lane} {t:'die', i, lane, by:怪的点数} {t:'down', i:老K, lane}
{t:'bite', lane, foe:{r,hp,k}, n, cards:[{i, from:'deck'|'hand'|'rest'}]}
{t:'save', i:老K, by:牌下标, lane} {t:'gone', i:老K, lane} {t:'carry', i:老K, lane}   // carry＝打赢了抬回来
{t:'more', n} {t:'won'} {t:'lost'}
// advance 吐的：{t:'back', lane, cards} {t:'foe', lane, foe} {t:'draw', i} {t:'full'}
```

- [ ] 先写对照测试：把 `oldk.cpp` 的 `clash` 包一层小程序，吐出两万个随机局面的前后状态；`test/parity.js` 用 `rules.js` 跑同样的局面，生死、剩余力气、咬死的牌、老K 状态要一个不差。
- [ ] 写 `test/rules.test.js`：描述里那个真实局面的五种摆法结果；`preview` 和 `clash` 一致；空牌堆、满手牌、没人上场、只剩老K 都能打完；存取 JSON 后结果一样；第一次玩的固定开局。
- [ ] 写 `rules.js`，测试全过。`Rules.RULE` 的价钱先填 12。
- [ ] 写 `bot.js`：瞎摆、只顾杀、看一步、会往后想四种打法；`test/ladder.js` 报过第一章的比例。
- [ ] 对照三处改动各跑一遍：梅花A 固定最后来；13 条规矩分开定价；第一次玩的固定开局。报数字，按约定调。

### 任务 2：声音（`sound.js`）

```js
Snd.init()                  // 第一次点屏幕时调用；重复调用没事
Snd.play(name, {v, p, i})   // v 音量倍数，p 音高倍数，i 第几下（连着响时越来越高）
Snd.music(mode)             // 'off'|'title'|'think'|'fight'|'boss'|'camp'|'win'|'lose'，换的时候平滑
Snd.mute(bool); Snd.pause(bool)
```

名字：pick 拎起牌、drop 落桌、stand 站起来、back 收回、no 不能放、sel 点一下、ok 按钮、go 开打、flip 翻开、march 脚步、draw 摸牌、hit 砍、big 重砍、block 挡、kill 砍倒、rip 牌被撕、run 顺子、flush 同花（四种花色 i=0..3 各有一点不同）、stack 叠上、heal 回血、boom 爆竹、splash 横扫、bite 咬、turn 翻看被咬的牌、phew 不是老K、doom 是老K、down 老K 倒下、beat 心跳、save 拖回来、gone 老K 真没了、up 升点、wash 洗脸、take 抓到、fire 牌进火里、rule 换到新规矩、crown 加冕、watch 更夫的梆子（i＝几更）、blow 吹灭蜡烛、roar 梅花A、win、lose、one 只剩一点。

- [ ] 全部现算，不带音频文件。用 `OfflineAudioContext` 把每个声音渲染出来，查：不爆音、不无声、长度合理、音量差不多；拼一张波形和频谱图自己看。
- [ ] 音乐：思考时稀疏（梆子、低音弦），开打加鼓，梅花A 更凶；循环接得上；不盖过音效。

### 任务 3：画面引擎和牌兵（`draw.js`、`soldier.js`、`art-src/`、`art-data.js`、`lay.js`）

- [ ] 从 `prototypes/pagoda-toy/draw.js` 接过来，去掉砖的部分；`art-src/build.js` 同时认矢量和字符格两种画法。
- [ ] `Lay.fit(pw, ph) -> {W,H,tall,s,lx:[5 个路中心],lw,horizon,backY,foeY,ourY,plateY,handY,…}`。
- [ ] `Soldier.draw(c, x, y, pose)`：牌兵、老K、叛军、梅花A、没翻开的；姿势有站、走、举、冲、挨打、躺、倒、欢呼、拎着蹬腿；表情跟着处境变。
- [ ] 截图看，改到好看为止。

### 任务 4：四个场景（`scene.js`）

- [ ] `Scene.build(i, L)` 拼好不动的底；`Scene.draw(i, t, L)` 画会动的；`Scene.light(i, t, L)` 打光。不挡住五条路。

### 任务 5：打仗（`battle.js`、`fx.js`、`text.js`）

- [ ] 拖牌、点牌两种操作；实时预览；照事件演出；老K 说话；点一下加快。

### 任务 6：其余画面和主流程（`screens.js`、`main.js`、`index.html`）

- [ ] 开头、抓俘虏、拿牌换规矩、死人墙、加冕、结尾、规则总表、静音、存档。
- [ ] `test/play.js`：Playwright 自动从头打到尾，五种屏幕大小，查报错和截图。

### 任务 7：挑刺和修

- [ ] 三个不同角度的人挑：第一次玩的人看不看得懂；画面简不简陋；程序有没有毛病。修完重跑全部测试，再交给作者。
