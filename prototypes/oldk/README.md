# 《老K别死》第一章

扑克牌 × 自走棋的像素肉鸽。手里就一副牌，打出去的牌站起来当兵，死了就永远少一张；四个老K 全没了就输。

这里是第一章：四场仗，最后一场打梅花A。玩法全文在 [`reports/2026-12-23-core-oldk.md`](../../reports/2026-12-23-core-oldk.md)，设计约定和施工计划在 `docs/superpowers/`。

## 怎么玩

双击 `index.html` 就能开，手机竖着、横着，电脑上都行。不联网，没有外部文件。

- 拖一张牌到五条路里的一条，它就站起来挡怪。也可以先点牌、再点路。放错了，点他一下收回来。
- 没开打就看得见结果：谁会死、剩几点、会不会咬到老K。
- 点数挨着的三路是顺子，先出手；花色一样的三路是同花，四种花色四种好处；点数一样的能站一路，力气加起来。
- 打完一回合可以撤一路回来歇着。
- 电脑键盘：左右挑牌，1 到 5 放到哪条路，空格开打。

进度每场开头存一次，刷新网页能接着打。

## 文件

| 文件 | 管什么 |
|---|---|
| `rules.js` | 全部规则，纯逻辑，不碰画面。想改数值先看开头的 `T` 和 `RULE` |
| `bot.js` | 程序替身，四种水平，用来调难度和自动试玩，游戏里不加载 |
| `draw.js` | 画画的底子：每个像素存颜色编号，再按烛光挑亮暗 |
| `soldier.js` | 牌兵、老K、叛军 |
| `scene.js` | 四场仗的牌桌 |
| `giants.js` | 梅花A、小丑、黑桃A，还有营地和龙椅 |
| `fx.js` | 碎片、火星、震动、停顿 |
| `ui.js` `lay.js` `text.js` | 牌面和按钮、横竖屏排版、所有的字 |
| `battle.js` | 打仗那一屏 |
| `screens.js` | 开头、收拾、俘虏、换规矩、加冕、结尾、输了、名册 |
| `sound.js` | 声音全是现场合成的，没有音频文件 |
| `main.js` | 开机、存档、触屏和鼠标 |
| `art-data.js` | 由 `art-src/` 生成，别手改 |

## 改了图或者字

图都是一格格写在 `art-src/` 里的文字。改完、或者界面上用了新的汉字，要重新生成一次：

```bash
cd art-src && node build.js <Fusion Pixel 字体包的目录>
```

字体包是 npm 上的 `@fontsource/fusion-pixel-12px-proportional-sc`。

## 测试

```bash
node test/rules.test.js
```

```bash
node test/bot.test.js
```

```bash
node test/parity.js
```

```bash
node test/ladder.js
```

```bash
node test/play.js
```

- `rules.test.js`：每条规则，再加随机一万个局面核对“开打前看到的”和“真打出来的”一样。
- `bot.test.js`：替身脑子里那份规则和真规则一样。
- `parity.js`：和当初空跑用的 C++ 程序逐回合对照（要有 `g++`）。
- `ladder.js`：四种水平的替身各能打过几成，每条规矩值多少。
- `play.js`：真浏览器里从头打到尾，六种屏幕，真拖真点（要有 Playwright）。`node test/play.js 390x700` 只跑一种。

程序替身不是真人，它说明不了好不好玩，只能说明有没有得选、难不难。

## 字体

字用的是 [Fusion Pixel 字体](https://github.com/TakWolf/fusion-pixel-font)，SIL OFL 1.1 许可，全文在 `FONT-LICENSE.txt`。
