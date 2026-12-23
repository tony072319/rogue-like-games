#!/usr/bin/env bash
# 《老K别死》规则空跑。用法：./run.sh 总成绩|一招|关规则|例子（每段在 4 核机器上一分钟上下；N=5 可以快跑一遍看通不通）
set -e
cd "$(dirname "$0")"
OUT="$(mktemp -d)"; trap 'rm -rf "$OUT"' EXIT
g++ -std=c++20 -O3 -march=native -o "$OUT/k" oldk.cpp
K="$OUT/k"; N="${N:-50}"; S=110001
one(){ printf '%s：%s\n' "$1" "$(env $2 "$K" 会往后想 "$N" $S | cut -d'|' -f1)"; }
case "${1:-总成绩}" in
总成绩) ("$K" 瞎摆 $((N*8)) $S; "$K" 只顾杀 $((N*6)) $S; "$K" 看一步 $((N*4)) $S) | cut -d'|' -f1 > "$OUT/0" &
  INFO=1 "$K" 会往后想 "$N" $S > "$OUT/1" &
  (echo "想得更多："; CAND=20 ROLL=24 SAMP=500 LM=20 "$K" 会往后想 $((N/2)) $S | cut -d'|' -f1) > "$OUT/2" & wait; cat "$OUT"/[0-2] ;;
一招) (one 对照 A=0; one 老K从不上场 NOK=1; one 从不撤人 QB=1) > "$OUT/0" &
  (one 从不专门去救 QR=1; one 见倒就救 QR=2) > "$OUT/1" &
  (one 只抓最大的 PICK=0; one 专抓同点 PICK=1; one 专抓同花 PICK=2) > "$OUT/2" &
  (one 专抓连号 PICK=3; one 只抓最小的 PICK=4; one 从不换旗 FPICK=9; one 随便换旗 FPICK=0) > "$OUT/3" & wait; cat "$OUT"/[0-3] ;;
关规则) (one 不能叠 STACK=0; one 没有顺子 STR=0) > "$OUT/0" & (one 没有同花 FLU=0; one 老K救不回来 LIE=0) > "$OUT/1" &
  (one 不抓俘虏 LOOT=0; one 俘虏没本事 TRAIT=0) > "$OUT/2" & (one 叫不醒死掉的兄弟 WAKE=0; one 不能加冕 CROWN=0) > "$OUT/3" & wait; cat "$OUT"/[0-3] ;;
例子) "$K" 局面 3000 ;;
esac
