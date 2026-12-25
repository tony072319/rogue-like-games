#!/usr/bin/env bash
# 《老K别死》一整局怎么走，空跑。用法：./run.sh 对比|坐哪桌|抢哪条|派谁|路口|录一局|开头一样|没变
# 每段在 4 核机器上一两分钟，只能粗看。说明里的数字：前面加 N=6 是每样 240 局，N=3 是每样 120 局（要等很久）
# 程序里的叫法和说明不一样的：门＝桌子，人海＝小怪一大堆，抢＝派谁去比，WHICH＝抢哪一条（0 随便 1 把握最大 2 最强 3 看着手下）
set -e
cd "$(dirname "$0")"; N=${N:-1}; O=$(mktemp -d); trap 'rm -rf "$O"' EXIT
cc(){ for x in "$@"; do g++ -w -std=c++17 -O2 -march=native -o "$O/$x" "$x.cpp"; done; }
# 每行：名字 参数……；四个一起跑，同名的加起来
jobs4(){ xargs -P4 -I{} bash -c 'set -- {}; n=$1; shift; echo "$n $('"$O"'/whole "$@" | tail -1)"' | awk '{split($3,a,"/");w[$1]+=a[1];t[$1]+=a[2]}END{for(k in w)printf "%s  %d/%d = %.0f%%\n",k,w[k],t[k],100*w[k]/t[k]}' | sort; }
STR=横扫,连环,花团,藏锋,换命,空城,亲征,飞传; HIT=横扫,连环,花团,换命,藏锋; GROW=点兵,回血,练兵,哀兵,空城; RUSH=猛冲,小卒,亲征,藏锋,飞传; PILE=抱团,铁索,哀兵,小卒,回血
BASE="PLAY=40 TP=1,.93,.70,1.35,1.05 TPR=1,.93,.80,1.27,1.05 KUPT=4"; THINK="KROLL=1,1.4,1.85,2 PF=4 DN=300 GN=150"; ALL="$THINK HALV=1 规矩=细挑 门=细挑 抢=细挑 WHICH=3"; K="K=1.2,2.8,4.2,4.4"
each(){ for s in $(seq 0 $((2*N-1))); do echo "$1 20 $((12001+20*s)) $BASE $K ${*:2}"; done; }
case "$1" in
对比) cc whole; { each 看着手下挑 $ALL; each 强单子坐大个子 规矩=$STR 门=大个子 抢=最大 WHICH=2; each 重刀单子坐大个子 规矩=$HIT 门=大个子 抢=最大 WHICH=2; each 养兵单子坐小怪 规矩=$GROW 门=人海 抢=最大 WHICH=2
  each 强单子随便坐 规矩=$STR 门=随便 抢=最大 WHICH=2; each 强单子坐小怪 规矩=$STR 门=人海 抢=最大 WHICH=2; each 强单子先拿金边 规矩=$STR 门=奖金王人 抢=最大 WHICH=2; each 瞎挑 规矩=瞎挑 门=随便 抢=随便 WHICH=0 CAPM=0; } | jobs4 ;;
坐哪桌) cc whole; for t in 人海 大个子; do each 强单子_$t 规矩=$STR 门=$t 抢=最大 WHICH=2; each 越砍越壮_$t 规矩=$GROW 门=$t 抢=最大 WHICH=2; each 一刀砍得狠_$t 规矩=$HIT 门=$t 抢=最大 WHICH=2; each 猛冲那套_$t 规矩=$RUSH 门=$t 抢=最大 WHICH=2; each 抱团那套_$t 规矩=$PILE 门=$t 抢=最大 WHICH=2; done | jobs4 ;;
抢哪条) cc whole; { each 从来不抢 规矩=$STR 门=随便 抢=没有; each 随便抢一条 规矩=$STR 门=随便 抢=最大 WHICH=0; each 抢把握最大的 规矩=$STR 门=随便 抢=最大 WHICH=1; each 抢最强的 规矩=$STR 门=随便 抢=最大 WHICH=2; each 看着手下抢 $THINK 规矩=$STR 门=随便 抢=最大 WHICH=3; } | jobs4 ;;
派谁) cc whole; for g in 没有 从小到大 过半 最大; do each 只摆一条_$g 规矩=$STR 门=随便 抢=$g TWO=0; done | cat - <(each 只摆一条_细挑 $THINK 规矩=$STR 门=随便 抢=细挑 TWO=0) | jobs4 ;;
路口) cc whole; M="♠2 ♠3 ♥3 ♥3 ♣3 ♦3 ♦3 ♥4 ♣4 ♣4 ♣4 ♦4 ♥5 ♣5 ♣5 ♦5 ♥6 ♣6 ♦6 ♥8"; go(){ "$O/whole" 20 $2 $BASE $K 从=2 规矩=$3 门=随便 抢=最大 WHICH=2 "局面=$4 | $M" 桌=小怪:人 桌=大个:王 | sed -n "s/^\(.*\) 过 \([0-9]*\/[0-9]*\) .*/$1 \1 \2/p"; }
  for s in $(seq 1 $((2*N))); do go 人少也能打 $((900+20*s)) $STR "♠K(16)[藏锋、横扫、花团、金空城、金小卒] ♥K(15)[金空城、金小卒] ♣K(16)[金空城、金小卒]" & go 砍死一个长一点 $((900+20*s)) $GROW "♠K(16)[练兵、回血、哀兵、金点兵、金空城] ♥K(15)[金点兵、金空城] ♣K(16)[金点兵、金空城]" & [ $((s%2)) = 0 ] && wait; done | awk '{split($3,a,"/");k=$1" 坐 "$2;w[k]+=a[1];t[k]+=a[2]}END{for(k in w)printf "%s  %d/%d = %.0f%%\n",k,w[k],t[k],100*w[k]/t[k]}' | sort ;;
录一局) cc whole; "$O/whole" 1 "${2:-12226}" LOG=1 $BASE $K $ALL ;;
开头一样) cc whole; for s in 12001 12021 12041 12061; do "$O/whole" 20 $s LOG=1 $BASE $K $ALL > "$O/l.$s" & done; wait; python3 pairs.py "$O"/l.* ;;
没变) # 新加的这层关掉，和上一版的程序一字不差
  D=../../2026-12-25-oldk-depth/sim; mkdir "$O/a" "$O/b"; cp $D/*.cpp $D/core.h "$O/a"; cp $D/*.cpp core.h "$O/b"
  for d in a b; do for p in unit unit2 unit3 ladder narrow; do g++ -w -std=c++17 -O2 -march=native -o "$O/$d/$p" "$O/$d/$p.cpp" & done; wait; (cd "$O/$d"; { ./unit; ./unit2; ./unit3; ./ladder 4 1 4 777 log PLAY=30 K=1,1.9,2.8,3.9; ./ladder 2 0 60 100 log; ./narrow free 6 5000; } > ../$d.txt); done; cmp "$O/a.txt" "$O/b.txt" && echo "一字不差（$(wc -c < "$O/a.txt") 字节）" ;;
*) sed -n 2,4p "$0" ;;
esac
