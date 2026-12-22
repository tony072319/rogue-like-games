# 像素小游戏画风研究

日期：2026-12-22。看了 48 款游戏的 Steam 官方截图，每款 4 张；其中少数不是严格的像素画，只作对照。截图版权归原作者，所以不存进仓库，只放链接。

## 上一版错在哪

上一版把整个画面当成一张大插画来画，好的像素小游戏不是这样做的。

| | 它们 | 上一版样图 |
|---|---|---|
| 角色高度 | 15–27 像素 | 175–200 像素 |
| 画面重点 | 很多小东西重复、组合、动起来 | 一两个大人物站着 |
| 氛围来源 | 统一底色、特效、界面 | 花纹和明暗细节 |

角色越大，越考验绘画功底，瑕疵也越明显。角色高度是在放大的截图上量的：Celeste 约 15，Kingdom 小怪约 16，Enter the Gungeon 约 20，Rusty's Retirement 约 23，Vampire Survivors 约 27。

## 七类画风

“一个人能不能做”是我的估计，不是统计结果。

| 编号 | 画风 | 代表 | 一个人做 |
|---|---|---|---|
| 1 | 黑底小图标 | [Tiny Rogues](https://store.steampowered.com/app/2088570/)、[He is Coming](https://store.steampowered.com/app/2824490/)、[Downwell](https://store.steampowered.com/app/360740/)、[Loop Hero](https://store.steampowered.com/app/1282730/) | 最轻松 |
| 2 | 牌桌和图标 | [Balatro](https://store.steampowered.com/app/2379780/)、[Luck be a Landlord](https://store.steampowered.com/app/1404850/)、[Dungeons & Degenerate Gamblers](https://store.steampowered.com/app/2400510/)、[Gambonanza](https://store.steampowered.com/app/3509230/) | 轻松 |
| 3 | 俯视小人 + 满屏特效 | [Enter the Gungeon](https://store.steampowered.com/app/311690/)、[Nuclear Throne](https://store.steampowered.com/app/242680/)、[Vampire Survivors](https://store.steampowered.com/app/1794680/)、[BALL x PIT](https://store.steampowered.com/app/2062430/) | 可以，用现成素材 |
| 4 | 横版小人 + 道具栏 | [Peglin](https://store.steampowered.com/app/1296610/)、[Backpack Hero](https://store.steampowered.com/app/1970580/)、[Die in the Dungeon](https://store.steampowered.com/app/2026820/)、[Slice & Dice](https://store.steampowered.com/app/1775490/) | 可以，怪物要一只只画 |
| 5 | 3D 机器 + 像素滤镜 | [Slots & Daggers](https://store.steampowered.com/app/3631290/)、[RACCOIN](https://store.steampowered.com/app/3784030/)、[Vampire Crawlers](https://store.steampowered.com/app/3265700/)、[Halls of Torment](https://store.steampowered.com/app/2218750/) | 可以，场景少但要打磨 |
| 6 | 明亮可爱的小世界 | [Stardew Valley](https://store.steampowered.com/app/413150/)、[Rusty's Retirement](https://store.steampowered.com/app/2666510/)、[Wargroove 2](https://store.steampowered.com/app/1346020/)、[Eastward - Octopia](https://store.steampowered.com/app/2305370/) | 很难，要画的东西太多 |
| 7 | 暗色大场景 | [Hyper Light Drifter](https://store.steampowered.com/app/257850/)、[Kingdom Two Crowns](https://store.steampowered.com/app/701160/)、[ANIMAL WELL](https://store.steampowered.com/app/813230/)、[Celeste](https://store.steampowered.com/app/504230/) | 很难，最吃美术功底 |

## 它们怎么做的

- **先定死规则。** Balatro 作者用鼠标和 Aseprite 画完所有图，并限定了配色、分辨率、界面和卡牌的统一规范（[采访](https://playday.one/2024/03/09/there-is-a-lot-more-design-to-explore-within-balatro-an-interview-with-localthunk/)）。
- **颜色少、画布小。** Dome Keeper 最初由夫妻两人制作，用 8 种颜色和 320×270 的分辨率，工具是 Aseprite 和 Godot（[采访](https://www.gamedeveloper.com/road-to-igf-2023/how-dome-keeper-focuses-on-systems-that-feed-into-one-another)）。
- **用现成素材。** Vampire Survivors 作者用了早年买的素材包，图和声音一共花了约 1100 英镑（[PC Gamer](https://www.pcgamer.com/uk/vampire-survivors-creator-didnt-have-a-vision-when-he-started-making-the-game-that-allowed-him-to-quit-his-job/)，读的是搜索摘要）。后来因部分图太像《恶魔城》又换掉了，所以选素材要查来源。
- **3D 转像素。** Halls of Torment 在 Blender 里建模，再用脚本渲染成小图（[开发者回复](https://steamcommunity.com/app/2218750/discussions/0/3803901984159893279)，读的是搜索摘要）。
- **精细的代价是时间。** Eastward 做了 6 年多（[采访](https://www.gamedeveloper.com/art/eastward-s-creators-share-insights-on-making-pixel-art-adventures)）。

## 下一版的做法

1. **先选画风，再动手。** 从七类里挑一类，或点名一款游戏。
2. **先做小样。** 只做一个角色、三个道具和一小块界面，点头后再铺开。
3. **优先用真人画师的素材。** 统一改成同一套颜色，缺的再补画。
   - [Kenney](https://kenney.nl/support)：CC0，可商用，不用署名。
   - [Dungeon Crawl 32×32](https://opengameart.org/content/dungeon-crawl-32x32-tiles-supplemental)：CC0，约 6000 个小图，适合道具多的肉鸽。
   - itch.io 上的素材更多，但云端环境打不开，需要自己下载后上传。
4. **引擎用 Godot。** Dome Keeper 和 [Luck be a Landlord](https://godotengine.org/showcase/luck-be-a-landlord/) 都用它。Unreal 对这类 2D 小游戏太重。
