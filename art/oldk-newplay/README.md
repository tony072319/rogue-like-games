# 《老K别死》新打法效果图

一段 22 秒的像素动画、九张画面、一份规则。只能看，不能玩；真游戏（`prototypes/oldk`）一个字没动。

规则为什么这么定、程序空跑出来什么样，在 [`reports/2026-12-25-oldk-new-rules.md`](../../reports/2026-12-25-oldk-new-rules.md)。

## 怎么看

双击 `index.html`。点动画停一下，再点接着放；动画下面七个按钮，想看哪段点哪段；九张图点一下能放大。

## 九张图

| 图 | 说的是什么 |
|---|---|
| `p1` 还摸不摸 | 你摸四张，它们也出四张，摸还是停 |
| `p2` 只能留两张 | 四张里留两张，剩下两张甩出去砸怪 |
| `p2b` 换个位子 | 大块头走最右边，让扛打的梅花K 去挡 |
| `p3b` 一排一招 | 兵自己打，按钮亮了放一招 |
| `p3` 一口收光 | 宝葫芦把一大片怪吸进去 |
| `p4` 牌型大小 | 从小到大九种牌型，每种一招 |
| `p5` 怪长什么样 | 八种小怪、大块头、最后的一条龙 |
| `p6` 打赢挑一样 | 摸了几把就亮几样 |
| `p7` 下一桌去哪 | 好打的赏得少，难打的赏得多 |

## 文件

- `js/`：网页用的。`draw` 底子；`soldier` 牌兵，`tiles` `army` 麻将怪，`boss` 大块头和一条龙，`fx` 招式，`bigcard` 大牌，`word` 毛笔大字；`clip` 是那段动画；`pics` `art2` `pages2` 是画面；`page` 管网页；`art.js` 是烤好的图和字，别手改。
- `tools/`：画图用的，网页用不上。

重画之前先装字体（只用装一次）：

```bash
npm install --prefix art/oldk-newplay/tools/font
```

改完画面，重出九张图：

```bash
node art/oldk-newplay/tools/pics.js
```

改完动画，把图和字重新烤进 `art.js`：

```bash
node art/oldk-newplay/tools/bake.js
```

`tools/strip.js` 从动画里抽几帧拼成一张看，`tools/check.js` 照着手机把整页点一遍。都要用 Playwright。

## 图和字的来路

图全是现画的，没用别人的素材。字体都是 SIL OFL 1.1 开源许可：小字 Fusion Pixel 12px（TakWolf，许可全文在 [`prototypes/oldk/FONT-LICENSE.txt`](../../prototypes/oldk/FONT-LICENSE.txt)），大字马善政楷书（Ma Shan Zheng），标题站酷快乐体（ZCOOL KuaiLe）。
