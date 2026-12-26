# 打怪的六种打法：会动的效果

作者否掉麻将以后重新想的六种打法，每种一段十秒左右、自己循环的像素动画。只能看，不能玩；游戏 `prototypes/oldk` 没动。
六种打法怎么玩、难在哪、像谁，见 `reports/2026-12-25-oldk-interactive-ideas.md`。

| 动词 | 名字 | 文件 |
|---|---|---|
| 绕 | 咬尾巴 | `js/c_loop.js` |
| 叠 | 叠巨人 | `js/c_stack.js` |
| 推 | 推倒一片 | `js/c_push.js` |
| 夹 | 一合夹扁 | `js/c_snap.js` |
| 转 | 转着打 | `js/c_spin.js` |
| 砸 | 不看就砸 | `js/c_slam.js` |
| — | 六种怪怎么祸害牌 | `js/c_foes.js`（`foes`） |
| — | 还能加的料：会长大、拉一把、捡了就跑、各干各的、百搭、越打越猛 | `js/c_foes.js`（`more`） |

- `six.png`：六种打法各一格，拼在一张图上，发给人看用的（`tools/poster.js` 画的）。
- `index.html`、`js/page.js`：网页。看到哪段放哪段，点一下停，再点接着放。
- `img/hands.png`：开头那张牌型表，八种从小到大（`tools/hands.js` 画的）。
- `js/kit.js`：共用零件（能倒能翻的牌、牌兵、怪潮、炸、手指、牌子、大字、停顿和慢动作），怎么用见 `tools/KIT.md`。
- `js/foe.js`：怪。`js/draw.js`、`soldier.js`、`tiles.js`、`army.js`、`bigcard.js`、`word.js`：画图的底子，从 `art/oldk-newplay` 接着用的。
- `js/art.js` 是烤出来的，别手改。改完动画要重新烤。

## 怎么改
字体不进仓库，借用 `art/oldk-newplay/tools/font` 里装好的那份（没装过就照 `art/oldk-newplay/README.md` 装一次）。然后在 `tools` 里：

```bash
node strip.js loop 6 240 0.4 1.9 3.7 5.3 6.9 9.6
```

把某一段的几帧排成一张图，存在 `tools/out/`。改满意了重新烤，再照着手机和电脑查一遍：

```bash
node bake.js .. && node check_page.js ..
```
