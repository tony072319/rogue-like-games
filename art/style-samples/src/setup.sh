#!/bin/sh
# 安装依赖并下载像素字体（Fusion Pixel，SIL OFL 1.1，可商用）
set -e
cd "$(dirname "$0")"
python3 -m venv build/venv
build/venv/bin/pip install -q bpy==5.3.1 pillow numpy fonttools brotli
mkdir -p build/fonts build/art && cd build/fonts
for s in 10 12; do
  npm pack --silent @fontsource/fusion-pixel-${s}px-proportional-sc@5.3.1 >/dev/null
  tar xzf fontsource-fusion-pixel-${s}px-proportional-sc-5.3.1.tgz
  ../venv/bin/python -c "import glob;from fontTools.ttLib import TTFont;t=TTFont(glob.glob('package/files/*.woff2')[0]);t.flavor=None;t.save('fp${s}.ttf')"
  rm -rf package *.tgz
done
