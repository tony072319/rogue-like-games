# 素材来源

画面里的角色、怪物、图标、场景都是真人画师的作品，页面上标注的授权都是 CC0（可商用，不强制署名）。下载日期 2026-12-22。

| 素材包 | 作者 | 用在 | 链接 |
|---|---|---|---|
| Tiny Creatures | Clint Bellanger | 1 | https://opengameart.org/content/tiny-creatures |
| Superpowers Assets: Characters | Sparklin Labs / Pixel-boy | 3、4、6 | https://opengameart.org/content/superpowers-assets-characters |
| Superpowers Assets: Various 2D | Sparklin Labs / Pixel-boy | 1 至 4、6、7 | https://opengameart.org/content/superpowers-assets-various-2d |
| 496 Pixel Art Icons for Medieval/Fantasy RPG | gnola14 | 2、5、6 | https://opengameart.org/content/496-pixel-art-icons-for-medievalfantasy-rpg |
| Adventure Awaits Asset Pack 1.0 | IshtartPixels | 6 | https://opengameart.org/content/adventure-awaits-asset-pack-10 |
| Zelda-like Tilesets and Sprites | ArMM1998 | 6 | https://opengameart.org/content/zelda-like-tilesets-and-sprites |
| GothicVania Patreon's Collection | ansimuz | 5、7 | https://opengameart.org/content/gothicvania-patreons-collection |
| GothicVania Cemetery Pack | ansimuz | 7 | https://opengameart.org/content/gothicvania-cemetery-pack |
| Gothicvania Magic Pack 9 | ansimuz | 3、7 | https://opengameart.org/content/gothicvania-magic-pack-9 |
| Animated Explosions | ansimuz | 3 | https://opengameart.org/content/animated-explosions |

中文像素字体：改自 TakWolf 的 Fusion Pixel，SIL OFL 1.1，授权全文在 `assets/OFL.txt`。只保留了用到的字，并按授权要求改了内部名称。

第 5 种画风的老虎机由 `tools/machine.py` 用 Blender 建模渲染。排版、配色、光效、动效和代码由 AI 编写。

## 重新生成

`python tools/machine.py <渲染目录>`，然后 `python tools/build_assets.py <素材目录> <渲染目录> <字体目录>`。改动画面文字后要重新跑第二步，否则新字没有字形。
