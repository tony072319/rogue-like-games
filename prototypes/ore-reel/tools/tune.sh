#!/bin/sh
# 同时比较几组难度：sh tools/tune.sh 每组局数
cd "$(dirname "$0")/.."; i=0
while IFS='|' read -r t b; do i=$((i+1)); (echo "== $t 首领$b"; T="$t" BOSS=$b node tools/bots.js $1 | cut -c1-60) > /tmp/tune_$i & done <<X
{"seg":[[26,8],[44,3],[999,1.5]]}|440
{"seg":[[26,6],[42,2.2],[999,1]],"grow":[1.2,2.3,3.6]}|440
X
wait; cat /tmp/tune_1 /tmp/tune_2; rm -f /tmp/tune_1 /tmp/tune_2
