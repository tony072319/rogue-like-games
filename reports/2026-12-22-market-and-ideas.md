# 像素风「赌感」roguelike：市场调研与玩法方案

日期：2026-12-22

**假设（没确认过，不对请改）：** 单人或很小的团队；先上 Steam 的单机买断制；像素风；没有真钱付费或抽卡。

## 结论

1. **方向成立，但很挤。** 牌组构筑类 roguelike 今年 1–9 月的发售量是去年同期的两倍，跑出来的爆款数量也大约翻倍，被挤掉的看起来是中间层。
2. **「换一个赌具」已经不够当卖点。** 扑克、老虎机、弹珠、抓娃娃、推币、骰子、象棋、刮刮乐都有人做了，赌石、强化装备、扭蛋、赛马也都有成品或预告。新意要放在**规则**上。
3. **这类游戏常见的差评是「全看命」（主要依据 CloverPit 的几篇评测）。** 机会在于：保留开奖的刺激，但让玩家觉得输赢是自己选的。
4. **建议先做方案一《借运当铺》的原型。** 范围最小，而且正面回应第 3 点。

## 市场数据

### 发售量和成功率

自行统计：Steam 商店搜索，标签 Roguelike Deckbuilder，2026-12-22 抓取，共 1263 款已发售游戏。

| 发售时间 | 款数 | ≥100 评测 | ≥500 评测 | ≥1000 评测 |
|---|---|---|---|---|
| 2024 年 1–9 月 | 97 | 37（38%） | 21（22%） | 12（12%） |
| 2025 年 1–9 月 | 165 | 61（37%） | 15（9%） | 9（5%） |
| 2026 年 1–9 月 | 331 | 76（23%） | 33（10%） | 16（5%） |

读这张表要注意：

- 评测数多为**英文**评测（Steam 从 2025 年 8 月起按语言显示），所以低估了中文、日文玩家多的游戏。
- 2026 年的游戏积累评测的时间更短，≥100 的比例下降有一部分是这个原因。
- 抢先体验转正的游戏，按转正日期计算。
- 发售量有第三方印证：Steam Page Analyzer 统计 2024 年 143 款、2025 年 224 款，2026 年截至 9 月 27 日 316 款，同比 +93%；另有 905 个页面尚未发售（2026 年 9 月）。

### 像素风会不会吃亏？

2025 年 1 月到 2026 年 9 月发售的同类游戏中，带「像素」标签的有 14%（22/155）达到 500 条评测，不带的是 8%（33/401）。热门游戏本来就会被打上更多标签，所以**不能说像素风更好卖，只能说没看到它拖后腿**。

反面意见：营销博客 How To Market A Game 认为 Reddit 和社交媒体更偏爱 3D 画面（2026 年 8 月）。像素风要靠动效和手感补回来。

### 参考案例

| 游戏 | 赌具 | 团队 | 原价 | 成绩 |
|---|---|---|---|---|
| Balatro 小丑牌 | 扑克 | 个人 | $14.99 | 500 万+ 份（官方，2025 年 1 月）* |
| CloverPit | 老虎机 | 小团队 | $9.99 | 两周 75 万份，全靠自然传播（GameDiscoverCo，2025 年 10 月）；100 万份（PC Gamer，2025 年 11 月） |
| RACCOIN | 推币机 | – | $11.99 | 首日 10 万份（开发者公布，2026 年 4 月）* |
| Dungeon Clawler | 抓娃娃 | 核心 2 人 | $14.99（抢先体验约 $10） | 约 2 个月：Steam 16.5 万 + 手机 8 万（GameDiscoverCo，2025 年 1 月） |
| Ballionaire | 弹珠 | 个人，约 1 年 | $12.34 | 10 周约 20 万份（开发者自述） |
| Gambonanza | 象棋 | 个人 | $14.99 | 两周 20 万+ 份（Automaton，2026 年 5 月）* |
| Nubby's Number Factory | 弹珠 | 个人 | $4.99 | 英文评测 1.7 万条，好评 97%（Steam，2026 年 12 月） |
| Slay the Spire 2 | 卡牌 | 工作室 | $24.99 | 约 790 万份，中国占 32%（Alinea 估算，2026 年 11 月） |
| Mewgenics | 繁殖 | 知名开发者 | $29.99 | 200 万+ 份（WN Hub 引开发者，2026 年 11 月） |

\* 来自搜索摘要，未读到原文全文。

这些都是**活下来的例子**。同期大多数同类游戏连 100 条英文评测都没有。

### 玩家在骂什么

- CloverPit：前期「像是完全由命运决定」（Rogueliker，2026 年 8 月）；「流派单一」（TheXboxHub，2025 年 11 月）；「有个性，但深度不够留住人」（PC Gamer，2025 年 10 月）。
- 小丑牌作者的说法正好相反：随机性很多，但高手玩的是「降低风险」（Rogueliker 采访，2024 年 3 月）。

### 小丑牌值得学的四点

1. **规则零学习成本。** 作者说扑克主题主要是为了让人快速上手，机制上除了牌型几乎和扑克无关。
2. **随机的是开局，不是结局。** 先发牌，玩家再决定；不是先决定，再掷骰子判生死。
3. **改规则的道具才是乐趣来源。** 小丑牌改变的是「什么算好牌」，所以同一手牌每局价值都不同。
4. **结算过程就是开奖。** 数字一段段往上跳，赢的瞬间被拉长。

（第 2–4 点是我的设计分析，不是作者原话。）

### 要避开的坑

- **不要用真实赌场规则。** 欧洲分级 PEGI 对模拟赌场或投注站玩法仍给 18+。小丑牌申诉后因为「奇幻元素」降到 12（Game Developer，2025 年 2 月）。
- **不要做赌石。** 最符合「一刀天堂一刀地狱」，但 Steam 上已经有至少 10 款相关页面，其中多数还没发售。
- **先出试玩版。** 近期几个小团队爆款都是试玩版上线后才起量（How To Market A Game，2026 年 8 月）。

## 玩法方案

### 方案一：《借运当铺》（推荐）

> 倒霉的时候可以借运，但霉运不会消失，只会记账。

**一局怎么玩**

1. 每晚有一个目标金额。你从袋子里一枚一枚摸东西：铜钱加分，金蟾翻倍，随时可以收手。
2. 摸到「霉运」，今晚的钱就全没了，**除非你选择借运**：这枚霉运当没发生，但会进入桌上的「霉运罐」，外加一枚利息。
3. 天亮后去当铺，买新物件放进袋子，或买「法器」改规则。
4. 每三晚鬼差来收债：罐子里的霉运全部倒回你的袋子，再打这一关。

```
 第 2 晚   目标 300      手上 160（×2）
 ┌────────┐   摸到了：铜钱 铜钱 金蟾 [霉运!]
 │ 袋子 7  │
 │ 霉运 1  │   [认栽：今晚归零]
 └────────┘   [借运：保住 160，霉运罐 +2]
 霉运罐 ●●●○○○   鬼差还有 1 晚到
```

- **赌感：** 「再摸一枚？」每一次都是自己选的。
- **策略：** 袋子就是你的牌组，剩下几枚霉运看得见、算得出。
- **流派例子：** 罐子越满倍率越高的「老赖流」；把霉运炼成铜钱的「炼化流」；从不借运、拿干净奖励的「清白流」。
- **为什么是它：** 直接解决「全看命」的差评；单屏、几十个小图标，美术量最小；「借运」题材在 Steam 上没搜到同类玩法。
- **风险：** 静音短视频不如方案二抓眼球，霉运罐的演出（变满、震动、炸开）要做足。摸袋子本身是桌游里的老机制，新意全压在「借运记账」上，它不好玩就整个不成立。

### 方案二：《基因老虎机》

> 两只怪物配种，父母的基因就是老虎机的转轮。

**一局怎么玩**

1. 选两只怪物当父母，它们的头、身体、腿会变成三条转轮上的图案。
2. 拉杆，停下来的组合就是孩子，还有小概率突变。
3. 每三代打一场自动战斗，赢了拿新血统，输了结束。

- **赌感：** 拉杆，然后跳出一只没见过的怪东西。
- **策略：** 选父母就是在改概率。两只都是火头，火头几乎必出；但近亲配种会往转轮里加「缺陷」。
- **为什么是它：** 最容易传播，也最适合像素风：10 个头 × 10 个身体 × 10 双腿就是 1000 种怪。Mewgenics 证明了繁殖 + roguelike 有市场，我们做的是它的短局、轻量版。
- **风险：** 会被拿来和 Mewgenics 比；要做战斗和大量特性，平衡工作多。已有一款 Gene Jackpot（2026 年 4 月）用了「拿基因赌博」的概念，但它是打牌变异自己，不是配种。

### 方案三：《地下城庄家》

> 你不是勇者，你是给勇者开盘口的人，而且你会作弊。

**一局怎么玩**

1. 勇者自动闯地下城。开始前你下注：死在第几层、能不能捡到剑、会不会通关。
2. 用手牌偷偷动手脚：放陷阱、塞药水、贿赂史莱姆。
3. 看他闯关，按赔率结算。动作太明显会涨「嫌疑值」，满了就出局。

- **赌感：** 盯着屏幕喊「快死啊」或者「别死啊」。
- **策略：** 冷门赔率高，你的工作是让冷门发生。
- **为什么是它：** 视角最新鲜，适合直播。没搜到地下城版本；最接近的是赛马 roguelike《Bookie》（预计 2027 年第一季度）。
- **风险：** 范围最大，要做自动战斗和实时赔率计算；下注题材最可能碰到 18+ 分级。

### 对比（我的判断）

| | 借运当铺 | 基因老虎机 | 地下城庄家 |
|---|---|---|---|
| 开奖刺激 | 强 | 最强 | 中 |
| 策略深度 | 强 | 中 | 最强 |
| 美术量 | 最小 | 中（可拼装） | 最大 |
| 开发难度 | 低 | 中 | 高 |
| 短视频传播 | 中 | 最强 | 强 |
| 主要风险 | 核心规则不够有趣 | 被比作 Mewgenics | 做不完 |

## 怎么判断该继续还是该放弃

1. **原型阶段**（没有美术，只验证规则）：找 5–10 人试玩。没人主动开第三局，就改规则；改两轮还不行就换方案。（门槛是我的判断）
2. **试玩版阶段**：看游玩时长中位数。How To Market A Game 的评级里约 38 分钟算「金」；今年爆款 How Many Dudes? 是 2 小时 2 分，Sir, We Have an Orc Problem 是 1 小时 26 分（2026 年 8 月）。

## 来源

- Steam 商店搜索与商店页（2026-12-22 抓取，原价为美区）
- [Steam Page Analyzer：Roguelike Deckbuilder](https://www.steampageanalyzer.com/niches/roguelike-deckbuilder)
- [GameDiscoverCo：CloverPit 数据](https://newsletter.gamediscover.co/p/real-data-how-cloverpit-hit-750k) · [Dungeon Clawler 数据](https://newsletter.gamediscover.co/p/how-dungeon-clawler-grabbed-200k)
- [PC Gamer：CloverPit 100 万份](https://www.pcgamer.com/games/roguelike/slot-machine-roguelike-cloverpit-sells-1-million-copies-and-its-developer-celebrates-the-payout-by-adding-its-most-requested-feature-yet) · [PC Gamer 评测](https://www.pcgamer.com/games/roguelike/cloverpit-review)
- [Gematsu：Balatro 500 万份](https://www.gematsu.com/2025/01/balatro-sales-top-five-million) · [Rogueliker：Balatro 作者采访](https://rogueliker.com/balatro-interview/)
- [Instant Gaming：RACCOIN 首日 10 万份](https://news.instant-gaming.com/en/articles/18835-raccoin-coin-pusher-roguelike-has-sold-100-000-units-in-just-24-hours) · [Slay the Spire 2 约 790 万份](https://news.instant-gaming.com/en/articles/23101-slay-the-spire-2-has-sold-nearly-8-million-copies)
- [Ballionaire 开发者自述](https://hn.svelte.dev/item/43186406) · [Automaton：Gambonanza](https://automaton-media.com/en/news/it-still-feels-a-bit-random-honestly-solo-indie-dev-whose-breakout-hit-sold-200000-units-in-two-weeks-shares-detailed-breakdown-of-sales-and-what-boosted-wishli/) · [WN Hub：Mewgenics](https://wnhub.io/news/finance/item-52695)
- [Rogueliker：CloverPit 评测](https://rogueliker.com/cloverpit-review/) · [TheXboxHub：CloverPit 评测](https://www.thexboxhub.com/cloverpit-review/)
- [Game Developer：Balatro 的 PEGI 分级](https://www.gamedeveloper.com/business/balatro-s-contentious-pegi-18-rating-has-been-amended-thanks-to-mitigating-fantastical-elements-)
- How To Market A Game：[小团队爆款 1](https://howtomarketagame.com/2026/08/18/the-week-of-the-golden-age/) · [2](https://howtomarketagame.com/2026/08/20/part-2-the-week-of-the-golden-age/) · [3](https://howtomarketagame.com/2026/08/21/part-3-the-week-of-the-golden-age-how-many-dudes/)
- [PC Gamer：Steam 按语言显示评测](https://www.pcgamer.com/games/steam-launches-language-specific-review-scores-because-customers-in-different-regions-of-the-world-may-have-vastly-different-experiences-from-each-other-for-the-same-game)
