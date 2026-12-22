# 矿老虎 · 试玩原型

**这是试验品，用完就扔，不是正式代码。** 只想回答一个问题：打完第三晚，想不想再来一局？

白天在地下一格一格挖矿，晚上挖到的矿变成 3×3 转盘上的图案，转出来就开火守家。三天三夜一局。

## 运行

在这个文件夹里执行，然后用浏览器打开 `http://localhost:8000`：

```bash
python3 -m http.server 8000
```

## 文件

| 文件 | 内容 |
|---|---|
| `core.js` | 全部规则，没有画面。数值都在开头几张表里 |
| `ui.js`、`index.html` | 画面、操作、声音 |
| `tools/bots.js` | 自动玩的机器人，用来调难度：`node tools/bots.js 60` |
| `tools/build_assets.py` | 切图和裁字体。改了界面文字要重新跑，否则新字没有字形 |

## 和最初设想不同的地方

- 加了最晚天黑时间（第 58、64、70 步）。那时没到家，背包里的矿全丢。
- “炸药”换成了“爆晶”，因为现成素材里有合适的红色晶体。
- 待得越晚，怪来得越快：白天每 8 步 1 只，傍晚每 3 步 1 只，入夜每 1.5 步 1 只。

## 机器人试玩（每种 40 局）

| 打法 | 通关 |
|---|---|
| 看这张图富什么矿再决定 | 90% |
| 只专心一种矿（铜、宝石、爆晶、骨头） | 65%～83% |
| 见什么挖什么，会锁会重转 | 15% |
| 见什么挖什么，从不重转 | 3% |
| 每天都早早收工 | 57% |

说明选择会影响胜负，也没有哪种矿一定最强。机器人每炮都算得很准，比新手强得多，所以这些数字**不代表好不好玩**，也不代表真人的通关率。

## 素材来源

角色、怪物、场景、图标都是真人画师的作品，页面上标注的授权都是 CC0（可商用，不强制署名）。

| 素材包 | 作者 | 链接 |
|---|---|---|
| Superpowers Assets: Characters | Sparklin Labs / Pixel-boy | https://opengameart.org/content/superpowers-assets-characters |
| Superpowers Assets: Background Elements | Sparklin Labs / Pixel-boy | https://opengameart.org/content/superpowers-assets-background-elements |
| Superpowers Assets: Various 2D | Sparklin Labs / Pixel-boy | https://opengameart.org/content/superpowers-assets-various-2d |
| 496 Pixel Art Icons for Medieval/Fantasy RPG | gnola14 | https://opengameart.org/content/496-pixel-art-icons-for-medievalfantasy-rpg |

铜矿、铜线圈、点金手的图标改过颜色，地块是用原图重新拼的。中文像素字体改自 TakWolf 的 Fusion Pixel（SIL OFL 1.1，全文在 `assets/OFL.txt`），只保留用到的字并改了内部名称。声音由代码现场合成。
