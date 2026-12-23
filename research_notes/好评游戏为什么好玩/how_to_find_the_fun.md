# 独立开发者怎么找到“真正好玩的点”，以及一个人怎么把简单的画面做得好看

整理日期 2026-12-23。怎么读：

- 「」里的外文，都是从存下来的网页里逐字抄的原文，前后配大白话解释。
- 【作者】= 开发者本人说的或写的。【研究】= 论文。【评论者】= 记者、媒体、同行或引擎公司的看法。【数据】= 页面里报的数字，多半是开发者自己报的。【只见摘要】= 只读到论文摘要，没读到正文。
- 开发者的话多是成功后回头讲的，天然带“幸存者偏差”（失败的人没人采访），只能当线索，不能当公式。
- “原型”= 只为试一个想法做的粗糙小版本，试完可以扔。“手感和反馈”= 你按一下，画面、声音、震动给的回应；英文常叫 juice。

## 1. 有哪些被反复验证的做原型方法？

### Takeaway

几路人说的是同一件事：先做一个没有目标、没有输赢、但摆弄着就舒服的“玩具”，几天内做完，一次只试一个问题，不行就扔。游戏创作节（几天内做完一个游戏的活动）只是逼自己这么做的办法。要说清楚：这些是很多开发者的共同经验，没有找到对照实验证明哪种方法更好。

### Cited Findings

**先做玩具，再做游戏**

- 【作者】四个研究生的“实验玩法项目”提出：先做核心动作本身，去掉目标和输赢。「This "toy" should be the core mechanic of the game minus any goals or decisions. There is no win or lose state, just a fun thing to play with.」[《7 天内做出原型》，2005-10-26](https://www.gamedeveloper.com/game-platforms/how-to-prototype-a-game-in-under-7-days)
- 【作者】实际例子：先把“戳泡泡”调到很舒服，才往上加玩法。「I got it tuned to a point where sticking my fingers in bubbles felt really satisfying, so it was time to slap on some gameplay.」[《7 天内做出原型》，2005-10-26](https://www.gamedeveloper.com/game-platforms/how-to-prototype-a-game-in-under-7-days)
- 【作者】但玩具不等于游戏，还得有目标：「Without a gameplay goal, a prototype is just a toy – not a game.」他们觉得最好的目标是从动作里自然长出来的，比如堆塔就是“往上堆”。[《7 天内做出原型》，2005-10-26](https://www.gamedeveloper.com/game-platforms/how-to-prototype-a-game-in-under-7-days)

**七天一个，一个人做**

- 【作者】三条规则，前两条是：「1. Each game must be made in less than seven days, 2. Each game must be made by exactly one person」，第三条是围绕同一个主题。[《7 天内做出原型》，2005-10-26](https://www.gamedeveloper.com/game-platforms/how-to-prototype-a-game-in-under-7-days)
- 【作者】做得久不等于更好：「Surprisingly, we found that there was no correlation between time spent in development and how successful the game ultimately turned out.」这是他们自己的观察，文中没给统计数字。[《7 天内做出原型》，2005-10-26](https://www.gamedeveloper.com/game-platforms/how-to-prototype-a-game-in-under-7-days)
- 【作者】开会想点子没用：「Formal Brainstorming Has a 0% Success Rate」。这是半开玩笑的小标题。[《7 天内做出原型》，2005-10-26](https://www.gamedeveloper.com/game-platforms/how-to-prototype-a-game-in-under-7-days)
- 【作者】《Thronefall》也是一两天一个：「We made a bunch of different prototypes in Unity, just one or two days working on little mini games.」题材从种花、攀爬到卡牌都有。[Pragmatic Engineer 播客文字稿，2025-01-29](https://newsletter.pragmaticengineer.com/p/thronefall)
- 【作者】《Thronefall》作者的粗略估算：「If you can make the gameplay prototype in one or two days, then you can make the game in one or two years.」原型就要两周的话，整个游戏会很久。[GMTK《怎么找到好点子》，2025-02-25](https://gmtk.substack.com/p/how-to-find-amazing-game-ideas)
- 【作者】原型期按总工期定：「if you want to make a game in two years, then maybe spend two months on prototyping.」[Pragmatic Engineer 播客文字稿，2025-01-29](https://newsletter.pragmaticengineer.com/p/thronefall)

**跟着乐趣走**（做的时候哪里意外好玩，就往哪边改，哪怕丢掉原计划）

- 【作者】《Neon White》原本是抽枪牌的构筑游戏，结果发现抽牌正是最差的部分：「The bad part was clearly the randomly drawn cards」。加上计时器发给朋友比成绩，才找到乐趣：「the experience of optimizing when to discard that card to beat Tom’s score was undeniably fun.」[作者博客《When P.Y.G.S. Fly》，2024-02-26](https://www.torahhorse.com/index.php/2024/02/26/when-pygs-fly/)
- 【作者】他把方法反过来叫“证明你的游戏很烂”：「If your job is to prove the idea sucks, then you simply have to build the “good part” and play it.」直接做你以为最好玩的那一段；它都不好玩，就可以安心扔。[作者博客《When P.Y.G.S. Fly》，2024-02-26](https://www.torahhorse.com/index.php/2024/02/26/when-pygs-fly/)
- 【作者】《Ball x Pit》起初是慢吞吞的回合制，几个月后改成即时：「The moment I played it in real-time, I knew I’d made the right choice.」[Dexerto，2025-12-10](https://www.dexerto.com/gaming/ball-x-pit-creator-reveals-how-the-game-was-almost-something-completely-different-3291825/)

**一次只问一个问题，砍到最小**

- 【作者】「Can you frame each new prototype as answering one question or hypothesis?」（每个新原型能不能只回答一个问题？）[Game Developer《Finding the Fun》，2016-02-19](https://www.gamedeveloper.com/design/finding-the-fun)
- 【作者】「if you think your prototype is the simplest it can be, it probably isn't.」（你以为够简单了，多半还没有。）她砍掉一个“扔”的动作后，游戏反而好懂又好玩。[Game Developer《Finding the Fun》，2016-02-19](https://www.gamedeveloper.com/design/finding-the-fun)
- 【作者】《Slime Rancher》：一直砍，砍到只剩两分钟循环（一直重复的那一小圈玩法）。「keep stripping that game down until you’re truly honest with yourself and all you're left with is that two-minute loop.」[Game Developer，2017-08-15](https://www.gamedeveloper.com/design/-i-slime-rancher-i-dev-shares-tips-for-making-the-most-of-the-prototyping-stage)

**游戏创作节**

- 【作者】《Dome Keeper》出自三天的 Ludum Dare 48，是作者们第十次参加，刻意不求新：「this time we didn't want to be clever but just make something non-experimental which we knew we could make good and polish in the three available days.」[Game Developer 访谈，2023-03-13](https://www.gamedeveloper.com/road-to-igf-2023/how-dome-keeper-focuses-on-systems-that-feed-into-one-another)
- 【作者】《Loop Hero》出自 Ludum Dare 45，当时提交的版本根本不能玩：「The game build was completely unplayable」。但概念有人喜欢。[Inverse 访谈，页面日期 2024-02-20](https://www.inverse.com/gaming/loop-hero-interview)
- 【作者】之后没有马上做完整版，先放一个加长试玩：「One of our best decisions was to start with a small extended beta version of the Ludum build, rather than rush into making a full game.」并收到了几百条反馈。[Loop Hero 作者复盘，2021-08-26](https://www.gamedeveloper.com/design/postmortem-loop-hero)

### Inferences

- 我推断：对一个人来说，最省的顺序是“玩具（1–2 天）→ 加一个目标和一个压力（1–2 天）→ 给人玩”。上一个原型被说“都太简陋”，可能是玩具这一关没过就开始铺机制，也可能是核心没人感觉得到；要重新测才知道是哪种。
- 《Dome Keeper》给了一个和“玩具先好玩”不同的路子：挖矿动作故意做得最简单，乐趣来自打怪的时间压力（见第 2 节）。所以如果单独的动作只是“还行”，可以再试一次“加一个压力”，还不行再扔。

### Gaps

- 没找到比较“七天原型”和其他做法谁更容易成功的研究。

## 2. 怎么判断一个核心动作是不是真的好玩？

### Takeaway

最可信的信号是行为，不是夸奖：停不下来、自己主动再来一把、给朋友看、笑出声、没人要求却自己给自己加目标。反过来，你得开口解释“以后还会有别的系统”，就是没成。至于作者能不能自己判断，说法是矛盾的。

### Cited Findings

**自己停不下来**

- 【作者】《俄罗斯方块》：没有分数、没有装饰、连难度变化都没有，就已经停不下来。「So I did have my prototype, without any scoring, any decoration, any even leveling, just the piece on the screen, and I couldn't stop playing it, even to finish program.」[WNYC 电台文字稿，页面未标日期](https://www.wnycstudios.org/story/game-changer)
- 【作者】他假装自己在查错：「without score or decoration, I pretended I was debugging something」，后来承认已经没错可查：「But there’s nothing to debug any more,」。[The Escapist，页面日期 2025-12-20](https://www.escapistmagazine.com/tetris-anniversary-interview/) [Big Issue，2023-04-01](https://www.bigissue.com/culture/film/how-two-men-outran-the-kgb-to-bring-tetris-to-the-world/)
- 【作者】《Slam City Oracles》：和同伴边嫌弃边玩，「When I realized that we hadn't put this ridiculous, tiny pile of code down, I realized that I had something.」[Game Developer《Finding the Fun》，2016-02-19](https://www.gamedeveloper.com/design/finding-the-fun)
- 【作者】《Slots & Daggers》：「I was surprised by how addictive it is, given that I've worked on it for one day,」（只做了一天就上瘾。）[GamesRadar，2025-11-05](https://www.gamesradar.com/games/roguelike/another-roguelike-success-story-has-hit-steam-d-and-d-flavored-slot-machine-slots-and-daggers-sells-100-000-copies-in-10-days-a-surreal-number-for-a-solo-dev-like-me/)

**别人的行为**

- 【作者】一份可以直接用的清单，三条里中两条就算在路上：「The player wants to show or share my game with a friend」「The player breaks out into laughter」「The player wants to play multiple times」。[Game Developer《Finding the Fun》，2016-02-19](https://www.gamedeveloper.com/design/finding-the-fun)
- 【作者】《Balatro》：一个朋友几个月后说玩了几十个小时。「In all my years of sharing projects with friends I had never received feedback like that.」这件事让作者决定做大。[作者博客时间线，2025-03-06](https://localthunk.com/blog/balatro-timeline-3aarh) 对彭博社也说过：「There must be something here if he was playing it for that long.」[PC Gamer 转引彭博社采访，2025-02-10](https://www.pcgamer.com/games/roguelike/localthunk-had-made-hobby-games-in-the-past-but-realized-balatro-was-something-special-when-a-friend-revealed-he-had-played-it-for-20-30-or-40-hours/)
- 【作者】《FTL》：有几个人把最烂的版本玩到了底。「They played the crappiest version of FTL to death, it was just a terrible, awful game, and they just completely played it forever.」[Game Developer 访谈，2018-06-04](https://www.gamedeveloper.com/business/how-subset-games-made-the-jump-from-i-ftl-i-to-i-into-the-breach-i-)
- 【作者】《杀戮尖塔》：早期测试时，反复玩的意愿就高得离谱：「our replayability, even early in playtesting, was off the charts.」[Game Developer 访谈，2020-01-22](https://www.gamedeveloper.com/game-platforms/road-to-the-igf-mega-crit-games-i-slay-the-spire-i-)

**没有奖励，玩家也自己找目标**

- 【作者】《Downwell》：连击系统早就删了，作者却发现自己还在追连击。「during play testing I found myself trying to consistently land on the enemies, doing the combos without the system actually being there.」于是把连击加了回来。[Thumbsticks 记 GDC 演讲，2016-03-15](https://www.thumbsticks.com/gdc-2016-ojiro-fumoto-on-polishing-downwells-gun-boots/)

**同时比较，差距一眼看出**

- 【作者】《Thronefall》两个人马上都同意：「it was just ways ahead of all of the other prototypes we've made so far.」原因说得很朴素：「And yeah, when you see it, you see it.」[Pragmatic Engineer 播客文字稿，2025-01-29](https://newsletter.pragmaticengineer.com/p/thronefall)
- 【作者】《Noita》试过上帝视角、类泰拉瑞亚、即时战略，胜出的是能直接操控角色的那个：「It was Olli's prototype in which you controlled a character directly with WASD + mouse that had the most immediate fun.」[Game Developer 访谈，2019-03-13](https://www.gamedeveloper.com/game-platforms/road-to-the-igf-nolla-games-i-noita-i-)

**坏信号**

- 【作者】要靠解释：测试者说不太对，你只能说「well please just imagine that」（请想象以后还会有别的系统）——他的结论是，那就是没成。[Game Developer，2017-08-15](https://www.gamedeveloper.com/design/-i-slime-rancher-i-dev-shares-tips-for-making-the-most-of-the-prototyping-stage)
- 【作者】一直加东西：「it frequently means you're just putting a bandaid on a not super fun experience.」（往往只是给不好玩的东西贴创可贴。）[Game Developer《Finding the Fun》，2016-02-19](https://www.gamedeveloper.com/design/finding-the-fun)
- 【作者】发出去没人理。《水果忍者》设计者 Luke Muscat 做过一个原型，自认「this might be the smartest thing I’ve ever made.」，结果「And I released it, and no one cared. It was like complete crickets.」他认为这正是原型该给的答案。[GMTK《原型到底有什么用》，2025-11-05](https://gmtk.substack.com/p/whats-the-point-of-prototyping)

**动作简单，乐趣可以来自压力**

- 【作者】《Dome Keeper》挖矿故意最简单，靠怪物来袭的时限才有意思：「This gets interesting because of the time constraint put on the mining by the battles—otherwise you wouldn't really need to decide anything interesting.」[Game Developer 访谈，2023-03-13](https://www.gamedeveloper.com/road-to-igf-2023/how-dome-keeper-focuses-on-systems-that-feed-into-one-another)
- 【作者】《Downwell》作者也说光有枪靴不够：「The gun boots alone wouldn’t have made Downwell all that special, but rather the rules and mechanics I added around it made the whole thing great.」[Thumbsticks 记 GDC 演讲，2016-03-15](https://www.thumbsticks.com/gdc-2016-ojiro-fumoto-on-polishing-downwells-gun-boots/)

**作者自己的判断准不准？说法相反**

- 【作者】准：「There was no game that accidentally or unexpectedly became successful. We always knew ahead of time.」但括号里承认，这没拦住他们去做半生不熟的点子。[《7 天内做出原型》，2005-10-26](https://www.gamedeveloper.com/game-platforms/how-to-prototype-a-game-in-under-7-days)
- 【作者】不准：「As the designer, it's very unlikely that you'll be correct about your guesses with regard to where people will have fun」。[Game Developer《Finding the Fun》，2016-02-19](https://www.gamedeveloper.com/design/finding-the-fun)
- 【评论者】不准：GMTK 主持人说「our brains are terrible video game simulators.」[GMTK《原型到底有什么用》，2025-11-05](https://gmtk.substack.com/p/whats-the-point-of-prototyping)

**朋友的话能不能信？也有分歧**

- 【作者】《Spelunky》作者 Derek Yu 把朋友、家人、同行和展会上当面说的都算“带同情的反馈”，并提醒：「sympathetic feedback won't really tell you if it thinks your game is going to be too niche to sustain a living.」[Derek Yu 谈反馈，未标日期](https://www.derekyu.com/makegames/feedback.html)
- 【作者】同一篇还说：「a LOW VOLUME of positive feedback is worse (from a financial perspective) than a HIGH VOLUME of mixed feedback.」（从赚钱角度看，少数几句好评不如一大堆有褒有贬。）[Derek Yu 谈反馈，未标日期](https://www.derekyu.com/makegames/feedback.html)
- 【作者】玩家说得出感受，不一定说得出原因：「Players will know HOW they feel about your game, but they may not necessarily know WHY they feel that way.」[Derek Yu 谈反馈，未标日期](https://www.derekyu.com/makegames/feedback.html)

### Inferences

- 我推断两边能合起来：“准”的是“这东西我自己玩得停不下来”，“不准”的是“我觉得别人会爱哪里”。所以先过自己这关，再看别人的行为。
- 朋友说“不错”不算数；朋友没人催、隔几天又自己打开，才算数。Balatro 靠的是时长，不是客气话。
- 可以直接记的数：一局结束后，不提醒的情况下有几个人自己再开一局；有没有人把别人叫过来看；玩家有没有自己定目标。人少，只看方向，别算百分比。

### Gaps

- 上面的信号都没有被系统检验过。没人公布“出现这些信号但最后仍失败”的比例。

## 3. 知名小团队扔掉过多少个原型？什么时候继续或放弃？

### Takeaway

扔掉一半以上很平常。早扔的人感觉是“躲过一劫”，晚扔的人差点做不下去。常见的停止理由是：核心不好玩、越做越复杂却看不到头、自己没劲了。常见的继续理由是：明显强过其他原型，或外人自发玩很久。

### Cited Findings

**数量和时间**

| 谁 | 扔了或试了多少（自报） | 出处 |
|---|---|---|
| Luke Muscat（《水果忍者》《Jetpack Joyride》） | 几百个原型，至少一半完全不好玩 | [GMTK《原型到底有什么用》，2025-11-05](https://gmtk.substack.com/p/whats-the-point-of-prototyping) |
| Dinosaur Polo Club（《Mini Motorways》） | 正式开做前近 20 个版本 | [GMTK《原型到底有什么用》，2025-11-05](https://gmtk.substack.com/p/whats-the-point-of-prototyping) |
| Four Quarters（《Loop Hero》） | 参加 15 次左右创作节，只有两个做成商业游戏 | [Loop Hero 作者复盘，2021-08-26](https://www.gamedeveloper.com/design/postmortem-loop-hero) |
| Grizzly Games（《Thronefall》） | 多个一两天的小原型，加一个做了约一个月的卡牌版 | [Pragmatic Engineer 播客文字稿，2025-01-29](https://newsletter.pragmaticengineer.com/p/thronefall) |
| Subset Games（《Into the Breach》） | 三四次扔掉半年的成果，砍掉约六成设计 | [PC Gamer，2019-03-23](https://www.pcgamer.com/into-the-breach-originally-had-city-building-and-tech-trees-creators-reveal/) |
| 任天堂《Splatoon》 | 半年攒了至少 70 个点子 | [任天堂《社长提问》第 1 页，未标日期](https://iwataasks.nintendo.com/interviews/wiiu/splatoon/0/0) |
| 《Hop 'Til You Drop》两人小组 | 两周改了 100 多版（同一个游戏的迭代，不是扔掉的原型） | [Game Developer，2020-06-15](https://www.gamedeveloper.com/design/hop-til-you-drop-finding-the-fun-with-rapid-iteration) |

- 【作者】Muscat 原话：「I have made literally hundreds of prototypes at this point in my career and I would say like at least half of them weren’t fun at all.」[GMTK《原型到底有什么用》，2025-11-05](https://gmtk.substack.com/p/whats-the-point-of-prototyping)
- 【作者】《Loop Hero》原话：「We sometimes thought about making a full commercial game out of our Ludum entry, but only two out of fifteen came out.」[Loop Hero 作者复盘，2021-08-26](https://www.gamedeveloper.com/design/postmortem-loop-hero)
- 【评论者】《Thronefall》从开始做卡牌构筑版、卡住，到新原型完成，一共 41 天：「プロトタイプが完成するまで41日がかかったという。」（记者转述作者视频。）[Automaton 日文站，2022-12-12](https://automaton-media.com/articles/newsjp/20221212-230405/)

**为什么放弃**

- 【作者】卡牌版做了一个月才发现不对：「Then after about a month of development and me over-engineering a cool system, we realized that's not it, and we just scrapped it.」感受是松口气：「We dodged a bullet there.」[Pragmatic Engineer 播客文字稿，2025-01-29](https://newsletter.pragmaticengineer.com/p/thronefall)
- 【作者】死胡同要早认：「It's important to quickly recognize dead-end game ideas, cut your losses and move on.」一位成员做出了完美的软体模拟，但「The only problem was that it was in no way fun.」白费一周。[《7 天内做出原型》，2005-10-26](https://www.gamedeveloper.com/game-platforms/how-to-prototype-a-game-in-under-7-days)
- 【作者】拖得太久的代价，《Into the Breach》：「it’s a little hard after maybe three or four times throwing out six months of work to still feel like, 'There's still something good here'」，再来一次就快放弃了：「I think if we’d had to do that one more time, I would’ve been close to giving up.」[PC Gamer，2019-03-23](https://www.pcgamer.com/into-the-breach-originally-had-city-building-and-tech-trees-creators-reveal/)
- 【作者】它的转机是砍，不是加：「So maybe 60 percent of the game, we just dropped it all」。[PC Gamer，2019-03-23](https://www.pcgamer.com/into-the-breach-originally-had-city-building-and-tech-trees-creators-reveal/)

**为什么继续，或先放一放**

- 【作者】《Balatro》作者没劲了就停：「a very important habit I have developed for creative hobby projects is to stop working on something when I no longer feel the drive.」停过一阵，2022 年 5 月又带着一堆想法回来。他当时有工作、做着玩，不靠这个吃饭。[作者博客时间线，2025-03-06](https://localthunk.com/blog/balatro-timeline-3aarh)
- 【作者】《Splatoon》从 70 个点子里挑中“豆腐块喷墨”，很大原因是它有东西能玩：「I think having that prototype to play was a big factor.」[任天堂《社长提问》第 2 页，未标日期](https://iwataasks.nintendo.com/interviews/wiiu/splatoon/0/1/)
- 【作者】《Downwell》最初只是往下跳的平台游戏，记者的评语是「there wasn’t much there」；到 15 个月开发期的第 10 个月，作者才对枪靴有把握。[Kill Screen，2016-03-15](https://www.killscreen.com/the-tricky-brilliance-of-downwells-gunboots/)

### Inferences

- 我推断可以设两道死线：一个原型最多 3–5 天；连续三个原型都没有出现第 2 节的信号，就换方向，不要在同一个上加系统。天数是我定的，不是谁验证过的。
- 《Into the Breach》和《Downwell》都说明“晚一点才找到”也能成，但它们有前作收入或很小的规模撑着。一个人又没存款时，拖半年的代价高得多。

### Gaps

- 这些数字都是口头回忆，没有统一口径，“原型”“版本”“点子”不能互相比。
- 没找到失败团队公开的“扔了多少个还是没找到”的数据。

## 4. 简陋的原型为什么会误导判断？什么时候要先把手感和反馈做足？

### Takeaway

两种误判都有：太丑，测的人在评“丑”，不是在评玩法；太华丽，做的人把特效当成乐趣。较稳的做法是：靠身体感觉的动作（砍、射、挖）必须带上最基本的反馈再测；靠动脑的玩法（牌、数值、布局）用方块也能测。实验也支持“有一点反馈比没有好，过头会变差”，但研究彼此矛盾，别当定律。

### Cited Findings

**简陋会误导**

- 【作者】实验玩法项目原以为美术和声音没影响，后来认错：「We didn't think art or sound would make any difference at all, but we were wrong!」同一套代码，打磨过的手感就是更好：「Playing with a well-polished game actually feels better in your hands than playing the exact same code but with careless art and poor sound.」[《7 天内做出原型》，2005-10-26](https://www.gamedeveloper.com/game-platforms/how-to-prototype-a-game-in-under-7-days)
- 【作者】Muscat：动作类原型不能一点反馈都不给，否则「It’s completely possible that you’re missing part of what’s going to help it be fun.」《水果忍者》原型极简单，但「even that just had the splatters.」（果汁飞溅一开始就有。）[GMTK《原型到底有什么用》，2025-11-05](https://gmtk.substack.com/p/whats-the-point-of-prototyping)
- 【评论者】Unity 官方博客：「When you present players with bare-bones placeholder art, you’re not just testing the game mechanics in a vacuum – you’re testing how players interact with ugly, unpolished games.」它提的底线通常是三样：剪影认得出、颜色分得清敌人和背景、材质有基本区别。注意，Unity 自己也卖素材，有利益关系。[Unity 官方博客，2026-05-11](https://unity.com/blog/placeholder-asset-problem)
- 【作者】《Slime Rancher》给测试版加了「just enough polish」（刚刚够的打磨），测试者抱怨画面糙，但仍然喜欢玩。[Game Developer，2017-08-15](https://www.gamedeveloper.com/design/-i-slime-rancher-i-dev-shares-tips-for-making-the-most-of-the-prototyping-stage)

**反对意见：别拿特效救核心**

- 【作者】给“转圈圈”套上 60 年代主题和音乐，还是没救：「But no matter how much I polished the game, it still wouldn't shine. Despite all the extra love, it quickly became one of the site's most hated games.」[《7 天内做出原型》，2005-10-26](https://www.gamedeveloper.com/game-platforms/how-to-prototype-a-game-in-under-7-days)
- 【作者】先证明核心成立，再弄好看：「Prove to yourself that your core mechanic is worthwhile with a simple prototype. Once you're convinced, then you can make it pretty.」[《7 天内做出原型》，2005-10-26](https://www.gamedeveloper.com/game-platforms/how-to-prototype-a-game-in-under-7-days)
- 【作者】Muscat 也警告另一头：花一个月加特效，「you’re kind of band-aiding over the problem that the core game isn’t fun.」他说只能诚实地自己判断。[GMTK《原型到底有什么用》，2025-11-05](https://gmtk.substack.com/p/whats-the-point-of-prototyping)
- 【作者】Derek Yu：打磨不能扩大受众：「A mud pie won't taste good to most people no matter how much frosting you put on it, right?」（泥巴饼抹再多奶油也不好吃。）但他也说，有些游戏本来就靠精致，另当别论。[Derek Yu《Death Loops》，未标日期](https://www.derekyu.com/makegames/deathloops.html)
- 【作者】《Thronefall》的玩法原型就是色块：「The gameplay prototype is essentially what we call programmer art, which is just a bunch of squares, sand boxes with colors.」玩法定了才单独试画面。[Pragmatic Engineer 播客文字稿，2025-01-29](https://newsletter.pragmaticengineer.com/p/thronefall)
- 【作者】《俄罗斯方块》没有任何装饰就停不下来（见第 2 节），是“简陋也测得出来”的最强例子。[WNYC 电台文字稿，页面未标日期](https://www.wnycstudios.org/story/game-changer)
- 【评论者】画面和剧情太抢眼也会干扰判断：「it’s hard to evaluate if a gameplay mechanic is fun if your playtesters are caught up on the story or the art style.」[GMTK《原型到底有什么用》，2025-11-05](https://gmtk.substack.com/p/whats-the-point-of-prototyping)

**论文怎么说（结论不一致）**

- 【研究】【只见摘要】3018 人，同一款动作角色扮演游戏的四个版本，反馈分“没有、中、高、极端”。「We find that both None and Extreme amounts of juiciness lead to significantly decreased play time, significantly decreased player experience, significantly decreased intrinsic motivation, and significantly decreased performance relative to both Medium and High.」（没有和过头都更差。）摘要没给差距有多大。[Kao，2020](https://doi.org/10.1016/j.entcom.2020.100359)
- 【研究】1699 人，事先登记过分析计划，也是动作角色扮演游戏。把反馈放大后，“我能影响世界”的感觉（标准化系数 -0.19）和“我很行”的感觉（-0.43）反而下降，对喜欢程度和自愿多玩的时间没有直接影响（这组比较 678 人）。「Success dependence enhanced all motives, while amplification unexpectedly reduced them, possibly because the tested condition unintentionally impeded players' sense of agency.」作者猜是特效盖住了“是我打中的”这件事。摘要见 [Sciety，2024-05-02](https://sciety.org/articles/activity/10.31234/osf.io/f83dp)，正文 [Kao 等，CHI 2024](https://doi.org/10.1145/3613904.3642656)
- 【研究】同一研究里，好奇心和“喜欢”的关系最强，也是唯一和自愿多玩有关的：「curiosity as the strongest enjoyment and only playtime predictor」。做得好才给反馈，比什么都给更有用。这是统计关联，不等于证明了因果。[Sciety](https://sciety.org/articles/activity/10.31234/osf.io/f83dp)
- 【研究】更早的小实验对不上（以下是上面那篇论文的转述，原论文没读）：46 人的消除游戏实验，花哨版和朴素版在易用、评分、成绩上没有显著差别；另两个实验（40 人和 32 人）发现特效让画面更受欢迎，但对好奇、能力感的作用只在三款里的一款出现。作者总结过往证据是结果混杂、样本小。[Kao 等，CHI 2024](https://doi.org/10.1145/3613904.3642656)
- 【研究】适用范围：论文自己说只测了一款动作角色扮演、玩的时间短，也不代表商业级的打磨。[Kao 等，CHI 2024](https://doi.org/10.1145/3613904.3642656)

### Inferences

- 我推断的分界线：

| 玩法类型 | 先测什么 | 最少要有的反馈 |
|---|---|---|
| 砍、射、挖、跳 | 第一天就带反馈测 | 命中闪白、几颗碎屑、一个命中声、敌人后退 |
| 牌、数值、构筑、布局 | 方块和文字就能测 | 数字看得清、结果有先后顺序 |

- 反馈要跟着“做对了”走，别每下都炸屏。这一条最能对上 2024 年那篇研究。
- 一个便宜的自查：关掉所有特效再玩一遍。还想玩，核心没问题；立刻没劲，要分清是“动作类本来就靠反馈”还是“核心是空的”。
- 所以“画风太简陋”和“没找到有趣的点”是两个问题，应当分开测，不能指望修好画面就解决第二个。

### Gaps

- 2020 年那篇的正文没读到，不知道差距大小。没找到用像素 roguelike 做的同类实验。

## 5. 一个人怎么让简单的像素画面好看？

### Takeaway

这些作者很少靠“画得更细”，多是靠统一：颜色少、尺寸定死、剪影清楚，再用光影或滤镜把所有东西粘到一起，最后给几个关键动作配上缩放、粒子和声音。也不必样样自己做：《Thronefall》的卡通着色器就是买的。

（着色器 = 跑在显卡上、决定每个像素最后什么颜色的小程序，可以一次改变整个画面。）

### Cited Findings

**限色、限尺寸**

- 【作者】《Dome Keeper》：创作节里定死 8 种颜色、320x270 分辨率。「Anne chose an 8 color palette and a 320x270 resolution, which leaves very limited room to show details in addition to having a background world. The single-color monsters also meant they were very fast to animate」[Game Developer 访谈，2023-03-13](https://www.gamedeveloper.com/road-to-igf-2023/how-dome-keeper-focuses-on-systems-that-feed-into-one-another)
- 【作者】后来试着给怪物加细节，玩家反而更喜欢纯色剪影：「but the feedback from players was very clear: the single color shapes are best for this.」[Game Developer 访谈，2023-03-13](https://www.gamedeveloper.com/road-to-igf-2023/how-dome-keeper-focuses-on-systems-that-feed-into-one-another)
- 【作者】《Balatro》作者第一次认真画像素画，是用鼠标和 Aseprite（像素画软件）画的，靠规矩统一：「had some restrictions to help everything appear more visually cohesive: rules about colour palette, art resolution, UI standardization, strict card sets, etc.」[PlayDay 访谈，2024-03-09](https://playday.one/2024/03/09/there-is-a-lot-more-design-to-explore-within-balatro-an-interview-with-localthunk/)
- 【评论者】《Downwell》：「red and white character models and pixelated bursts pop boldly against a solid black background」（红白配纯黑底，一眼跳出来）。这是记者的描述，不是作者解释。[Kill Screen，2015-11-19](https://www.killscreen.com/the-story-behind-downwell-one-of-this-years-most-delightful-surprises/)
- 【作者】《Thronefall》两人都没学过美术，所以选了自己做得出的风格：「Neither of us is a trained artist, so it was important to us to find a way to achieve the above without ending up with a super complex art style that neither I nor Jonas could execute.」办法是「We went for a very limited color palette that combined with simple 3D models.」（它是简单 3D，不是像素，思路可借。）[Game Developer 访谈，2023-07-13](https://www.gamedeveloper.com/design/mastering-minimalism-and-layering-complexity-with-strategy-game-thronefall)
- 【作者】Derek Yu 改新手画的第一步：「I'll remove the shading and, at the same time, reduce the color count and increase the contrast of those colors. You'll notice this immediately improves the readability of the various objects in the scene.」（去阴影、减颜色、拉对比。）[Derek Yu《像素画常见错误》，未标日期](https://www.derekyu.com/makegames/pixelart2.html)
- 【作者】别画只有一像素粗的东西：「One loose rule I try to follow is to avoid rendering anything with only a single pixel of thickness」。[Derek Yu《像素画常见错误》，未标日期](https://www.derekyu.com/makegames/pixelart2.html)
- 【作者】调色板不用自己发明：「just pick an existing one (or even a few colors at random) so that you can start pixelling.」他还把 UFO 50 的 32 色板公开给人用。[Derek Yu 像素教程，未标日期](https://www.derekyu.com/makegames/pixelart.html)

**剪影和描边**

- 【作者】《Thronefall》：「the silhouette of objects is the element that communicates the most information to players.」并用描边加强：「reinforcing the readability of the shapes by putting an outline around objects.」[Game Developer 访谈，2023-07-13](https://www.gamedeveloper.com/design/mastering-minimalism-and-layering-complexity-with-strategy-game-thronefall)

**光影和着色器**

- 【作者】《Animal Well》做了大约一年时，作者自己觉得「looked like an NES game, where the art wasn't that striking.」转折点是一个轮廓光着色器（只照亮物体边缘）：「Everything was now kind of in shadow, but the edges were highlighted, and your character sprite in the bushes got blended in with the foreground tiles in a way that tied it all together,」。[Game Developer，2024-11-13](https://www.gamedeveloper.com/design/why-animal-well-s-home-brewed-engine-was-key-to-its-success)
- 【作者】普通引擎的柔光会和像素打架：「have a smooth gradient, and that clashes with pixel art.」（渐变太平滑。）他的水和烟因此要把颜色切成几档：「Special care is also taken to threshold the colors to fit in with the rest of the pixel art.」[Game Developer，2024-11-13](https://www.gamedeveloper.com/design/why-animal-well-s-home-brewed-engine-was-key-to-its-success) [PlayStation 博客，作者本人撰文，2022-07-20](https://blog.playstation.com/2022/07/20/how-animal-well-taps-into-ps5-hardware-to-elevate-2d-pixel-art-platforming/)
- 【作者】背景的法线贴图（告诉光“这面朝哪”的辅助图）是手画的：「I manually draw the normal maps, right alongside the rest of the game’s art.」[PlayStation 博客，作者本人撰文，2022-07-20](https://blog.playstation.com/2022/07/20/how-animal-well-taps-into-ps5-hardware-to-elevate-2d-pixel-art-platforming/)
- 【作者】《Balatro》的老电视滤镜是随手试的：「I think this game would look good with the CRT filter on it.」之后只加协调的东西：「The swirly background and the kind of gyrating cards, and I just felt like it was all cohesive.」他本来就爱写着色器。[Game Informer，2024-03-21](https://www.gameinformer.com/interview/2024/03/21/balatro-was-almost-called-joker-poker-and-other-details-from-its-creator)
- 【作者】《Thronefall》直接买：「The shader we use here is something we bought from the Unity Asset Store.」[Pragmatic Engineer 播客文字稿，2025-01-29](https://newsletter.pragmaticengineer.com/p/thronefall)

**粒子、动画节奏、反馈**

- 【作者】《Thronefall》造房子的爽感很便宜：「On the tech side, those animations are fairly simple — just a bit of scaling on the mesh, a particle system and some sounds.」目的是「The focus was to make players feel like they can exercise great power with a simple button press.」[Game Developer 访谈，2023-07-13](https://www.gamedeveloper.com/design/mastering-minimalism-and-layering-complexity-with-strategy-game-thronefall)
- 【作者】《Dome Keeper》升级要立刻看得见听得到：「you should immediately feel the difference an upgrade makes.」例如「the laser growing in size and sound with the power upgrades you can get」。[Game Developer 访谈，2023-03-13](https://www.gamedeveloper.com/road-to-igf-2023/how-dome-keeper-focuses-on-systems-that-feed-into-one-another)
- 【作者】《Balatro》高分着火是朋友提的，作者起初讨厌：「I hated the idea at first, but I sat with it for a while and knew I was wrong.」[作者博客时间线，2025-03-06](https://localthunk.com/blog/balatro-timeline-3aarh)
- 【评论者】Vlambeer（《Nuclear Throne》团队）的演讲：拿一个无聊的射击游戏，叠 30 个小改动，包括朝开火反方向轻微震屏。「Nijman shows off a fairly dull side-scrolling shooter, then demonstrates 30 minor tweaks that each make the game a bit better.」[Game Developer，2014-01-02](https://www.gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games)
- 【作者】反对照抄：《Animal Well》作者故意不用挤压拉伸和震屏：「There are also a bunch of popular Animation Tips that I've been actively avoiding using. Things like squash and stretch, and screen shake.」因为他觉得几乎每个独立游戏都在用。[Game Developer 访谈，2022-02-22](https://www.gamedeveloper.com/art/creature-feature-the-surreal-pixel-art-and-animation-of-animal-well)
- 【作者】他让代码驱动动画，做出诡异感：「having code drive animations often makes things look uncanny」。适合怪物，不一定适合要干脆的打击。[Game Developer 访谈，2022-02-22](https://www.gamedeveloper.com/art/creature-feature-the-surreal-pixel-art-and-animation-of-animal-well)
- 【作者】用实体旋钮实时调数值：「Just about any variable in my engine can be edited via a midi controller I have hooked up to my computer.」重点是边玩边调。[PlayStation 博客，作者本人撰文，2022-07-20](https://blog.playstation.com/2022/07/20/how-animal-well-taps-into-ps5-hardware-to-elevate-2d-pixel-art-platforming/)

**音效**

- 【作者】《Dome Keeper》同一个声音每次都有一点不同：「The sounds are layered so that each one shifts and changes every time it's played with some degree of randomization.」很多素材就录自家里的小物件。[Game Developer 访谈，2023-03-13](https://www.gamedeveloper.com/road-to-igf-2023/how-dome-keeper-focuses-on-systems-that-feed-into-one-another)
- 【作者】配乐不是越多越好：测试发现「music during the battle actually decreased the tension a bit」，于是战斗改靠环境声，只在最后一波放音乐。[Game Developer 访谈，2023-03-13](https://www.gamedeveloper.com/road-to-igf-2023/how-dome-keeper-focuses-on-systems-that-feed-into-one-another)

**先单独试画面，再合起来**

- 【作者】《Thronefall》开一个没有玩法的空项目，只摆场景：「we just build a scene without any logic.」做出「like hundreds of screenshots of different experiments we made. And then you look at all of them next to each other」，并排挑。[Pragmatic Engineer 播客文字稿，2025-01-29](https://newsletter.pragmaticengineer.com/p/thronefall)
- 【作者】《Loop Hero》：「we tried to limit ourselves to a small number of elements, but polish each of them.」[Loop Hero 作者复盘，2021-08-26](https://www.gamedeveloper.com/design/postmortem-loop-hero) 但像素风不是精心设计的怀旧，作者很坦白：「We just don't know how to make it better.」（主要在说界面。）[Windows Central，2021-03-18](https://www.windowscentral.com/loop-hero-interview)

**画面到底值不值得砸时间**

- 【作者】Derek Yu 泼冷水：「aesthetics have to be REALLY compelling before they start making a significant impact on a game's broad appeal」。美术不自信，就选简约：「A minimalist art style that is crisp and expressive will give back more for your efforts than one that is trying to emulate Cuphead or Metal Slug but falls short.」[Derek Yu 谈风险，未标日期](https://www.derekyu.com/makegames/risk.html)

### Inferences

- 我推断的一个人做画面的顺序：先定死分辨率和 8–16 色 → 把主角、敌人、可捡的东西涂成纯黑，看能不能分清 → 加一个全局的光或滤镜 → 只给三个最常发生的动作做足反馈 → 声音加随机高低 → 其他先不动。
- 限色省的不只是颜色，也省动画。《Dome Keeper》一种颜色的怪物画得快，玩家还更喜欢。
- 《Animal Well》的做法要自己写引擎，不适合照搬；能搬的是“整屏压暗、边缘提亮”这一个主意。
- 自己看很容易看习惯，所以并排放截图比反复改同一张更靠谱。

### Gaps

- 《Downwell》作者本人为什么选三色，没找到原话。《Loop Hero》美术的具体做法（用多少色、怎么上光）也没找到。
- 没找到能证明“加了哪种效果，销量或留存涨多少”的数据。

## 总的分歧

1. 作者能不能预先知道好不好玩：实验玩法项目说能，Slam City Oracles 作者和 Luke Muscat 的经历说不能。
2. 美术什么时候上：实验玩法项目和《Thronefall》主张先证明玩法；Muscat 和 Unity 主张有些东西必须先有一点反馈和可读性。两边都同意特效救不了空核心。
3. 反馈多了好不好：Vlambeer 一派主张多加；Animal Well 作者刻意不用；两篇大样本研究一篇说中高最好，一篇说放大反而减分。
4. 朋友反馈：Balatro 靠朋友玩了几十小时下决心；Derek Yu 提醒朋友的话判断不了市场。
