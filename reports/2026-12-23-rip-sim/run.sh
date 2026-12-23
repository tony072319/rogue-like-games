#!/usr/bin/env bash
# 重跑报告里的表，四核约四十秒。第一个数是局数，第二个数是从第几号地牢开始。
set -euo pipefail
cd "$(dirname "$0")"
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
g++ -O2 -march=native -o "$out/rip" rip.cpp
printf '%s\n' "全会 100 9001" "全会 100 9101" "不拍怪 100 9001" "只拍怪 100 9001" "只焊自己 100 9001" "只焊刀 100 9001" \
  "攥着不用 100 9001" "撕光才砍 100 9001" "每只只撕一张 100 9001" "只砍 100 9001" "直觉 2000 9001" \
  | xargs -P "$(nproc)" -L 1 "$out/rip"
