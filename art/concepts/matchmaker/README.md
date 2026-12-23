# 《乱点鸳鸯谱》概念动画

`concept.gif` 是概念动画，不是游戏，也不是游戏录像。画和动作都是这里的代码画出来的，没有用现成素材。

重新生成（在 `src/` 里）：

1. 下载并解开字体包 `@fontsource/fusion-pixel-12px-proportional-sc@5.3.1`（Fusion Pixel 12px，SIL OFL 1.1），把路径设为环境变量 `FUSION_PIXEL_DIR`。
2. `node build.js`：把图画成像素图集 `atlas.json`（约 27 MB，不进仓库）和文字 `text.json`。
3. `mkdir -p out && node render.js 0 1`：逐帧画到 `out/`，再用 ffmpeg 合成 GIF。

`node anim.js 5.4 8.6` 可以只看某几秒的画面，拼在 `mon.png` 里。
