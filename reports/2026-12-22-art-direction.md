# 美术方向（已否决）

> **A、B、C 三种画风都被否决了**，不要再沿用。新的依据见 [像素小游戏画风研究](2026-12-22-pixel-art-study.md)。工具和 AI 声明两节仍可参考。

日期：2026-12-22

三张样图画的是同一个场景（《借运当铺》主界面），方便直接比风格。玩法还没定，换成另外两个方案，风格也能沿用。

| | A 平面卡牌 | B 立体像素 | C 皮影剪影（推荐） |
|---|---|---|---|
| 样图 | [A](../art/style-samples/A-flat-card.png) | [B](../art/style-samples/B-3d-pixel.png) | [C](../art/style-samples/C-shadow-puppet.png)，[动画](../art/style-samples/C-shadow-puppet.gif) |
| 做法 | 平面小图标 + 老电视屏幕光效 | Blender 建模打光，缩成 480×270，再描边、限定色板 | 黑色剪影 + 镂空花纹 + 背光 |
| 好处 | 信息最清楚，做得最快 | 氛围最足，光影不用手画 | 一眼能认出来，画起来最省 |
| 坏处 | 和小丑牌太像 | 每样东西都要建模，角色动画最费工 | 颜色少，道具多了要防止长得都一样 |
| 新增一个道具 | 画一个 56 像素图标 | 建一个模型再渲染 | 画一个剪影团花 |
| 角色动画 | 几乎不需要 | 绑骨骼，逐帧渲染 | 转动关节，不用逐帧画 |

## 为什么推荐 C

1. **工作量最适合一个人。** 剪影不用画明暗，角色由头、身体、手臂拼成，转关节就能动。
2. **辨识度最高。** 小丑牌之后的同类游戏很多，C 的缩略图不会被认错。
3. **题材吻合。** 当铺、鬼差、借运本来就是民间故事。选《基因老虎机》也合适：皮影本来就是可拆换的部件。

A 的卡牌排版最清楚，正式做时把它的信息布局搬到 C 里。

## 选 C 时的规范

- **画布：** 480×270，整数倍放大，不允许半像素和混用像素大小。
- **颜色：** 只用 16 种。背光从黑到米白 9 级，加朱红、米黄、铜绿、褐和三档紫。**紫色只留给霉运**，玩家看到紫色就知道有代价。
- **明暗：** 只有背景可以用网点过渡，角色和道具一律纯色。
- **字体：** Fusion Pixel 10/12 像素（SIL OFL 1.1，可商用），大数字用 12 像素的整数倍。
- **动作：** 只做转关节、上下浮动、烛光闪烁，再加中奖时的震屏和爆光。

## 工具

| 工具 | 要不要 | 说明 |
|---|---|---|
| Blender | 选 B 才需要 | 已能在云端直接运行，不用你安装 |
| Cinema 4D、3ds Max | 不需要 | 收费，而且像素风用不到它们的长处 |
| Aseprite | 可选，约 $20 买断 | 你想亲手改像素图时再买 |
| SpriteCook、PixelLab（AI 生成像素图，可连接） | 现在不建议 | 每张图风格容易漂移，一致性反而难保证 |
| Meshy（AI 生成 3D 模型） | 不需要 | 只有选 B 且模型很多时才值得考虑 |

## AI 美术要公开声明

Steam 要求声明游戏里玩家能看到的、借助 AI 工具制作的内容，包括图片（[Steamworks 文档](https://partner.steamgames.com/doc/gettingstarted/contentsurvey)，2026-12-22 查阅）。**我画的这些样图如果直接放进游戏，也应当按这一条声明。**

这有代价：有数据分析称，声明用了 AI 的 Steam 游戏评测数少约 53%（[PC Gamer](https://www.pcgamer.com/software/ai/data-analyst-finds-ai-stigma-on-steam-can-reduce-the-number-of-reviews-a-game-gets-by-around-53-percent-and-the-reviews-it-does-get-are-more-negative/)，2026 年 6 月；只读到标题和摘要，没看到统计方法，不能证明是 AI 本身造成的）。

可选的做法：

1. **原型和试玩阶段用我画的图**，先验证好不好玩。
2. **确定要上架后，由你或请一位画师按上面的规范重画**主角、道具和商店封面。C 风格重画的量最小。
3. 只要还有 AI 做的画面留在游戏里，就如实声明。

## 复现样图

```bash
art/style-samples/src/setup.sh
```

```bash
cd art/style-samples/src && for f in scene3d a b c; do build/venv/bin/python $f.py; done
```

结果在 `art/style-samples/src/build/art/`。
