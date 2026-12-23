#!/usr/bin/env bash
# 《宰客》规则空跑。用法：./run.sh 总成绩|一招|禁店|例子（每段在 4 核机器上一分钟上下）
set -e
cd "$(dirname "$0")"
OUT="$(mktemp -d)"; trap 'rm -rf "$OUT"' EXIT
g++ -O3 -march=native -o "$OUT/z" zaike.cpp
Z="$OUT/z"; N=(空 面摊 酒楼 滑梯 踢馆 回头巷 赌坊 饭堂 客栈 镖局 收费站)
short(){ head -1 | sed 's/ 最长.*//'; }
case "${1:-总成绩}" in
总成绩) export INFO=1 CHAIN=1
  $Z 瞎分 1000 1100001 | head -1; $Z 只顾眼前 400 1100001 | head -1; $Z 看一步 400 1100001 | head -1
  for k in 0 1 2 3; do $Z 会往后想 20 $((1100001+k*20)) > "$OUT/$k" & done; wait; cat "$OUT"/[0-3] ;;
一招) (echo "什么都有（对照）：$($Z 会往后想 24 1110001 | short)" > "$OUT/0") &
  (echo "没有菜地：$(NOFARM=1 $Z 会往后想 24 1110001 | short)" > "$OUT/1") &
  (echo "养肥没奖励：$(FAT=0 $Z 会往后想 24 1110001 | short)" > "$OUT/2") &
  (echo "三家转圈白送满级、只靠它：$(PRESET=1 $Z 会往后想 24 1110001 | short)" > "$OUT/3") & wait
  for k in 4 10 6 7; do (echo "只许盖${N[$k]}：$(ONLY=$k $Z 会往后想 10 1130001 | short)" > "$OUT/o$k") & done; wait; cat "$OUT"/[0-3] "$OUT"/o* ;;
禁店) for a in "1 2 3 4" "5 6 7 8" "9 10"; do for k in $a; do (echo "不许盖${N[$k]}：$(OFF=$k $Z 会往后想 14 1120001 | short)" > "$OUT/$k") & done; wait; done; for k in 1 2 3 4 5 6 7 8 9 10; do cat "$OUT/$k"; done ;;
例子) $Z 例子 4000 1; for k in 0 1 2 3; do $Z 例子强 30 $((5000+k*100)) > "$OUT/$k" & done; wait; cat "$OUT"/[0-3] ;;
esac
