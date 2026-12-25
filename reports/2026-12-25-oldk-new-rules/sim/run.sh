#!/bin/bash
# 编译，再把每种打法各跑一批。四个一起跑，一分钟左右
cd "$(dirname "$0")" && T=$(mktemp -d) && trap 'rm -rf "$T"' EXIT
F="-O3 -march=native -pthread -std=c++17 -w -include chrono -include thread -include atomic -include array -include algorithm -include mutex"
g++ $F -o $T/sim sim.cpp & g++ $F -o $T/boards boards.cpp & wait
B="U=10 lk=20 vs=40 vf=42 vu=46 vq=75 bh=1.8 kf=3 top=1 rel=0 nt=1 know=1 open=5 b0=1 bs=2 bt=3 od=2 esc=1 gb=.5 nck=1 rv=3 sd=17"
g(){ printf "%s：%s\n" "$1" "$($T/sim $B ${@:2} | grep -oE '赢 *[0-9]+%.*剩老K[0-9.]+')"; }
C="stop=0 look=8 n=100"
# 会停的那个，另外数一数每波摸了几把
m(){ local o; o=$($T/sim $B $@ lv=1); echo "看局面停，对着怪换位子：$(grep -oE '赢 *[0-9]+%.*剩老K[0-9.]+' <<<"$o")"; echo "  他每波$(grep -oE '摸几手:.*' <<<"$o")"; }
( m $C perm=16; g "看局面停，不换位子" $C perm=0; g "满了就打" stop=101 perm=16 n=160; g "每波都摸两把" stop=2 perm=16 n=160 ) > $T/1 &
( g "死盯同花" $C perm=16 ch=1; g "只凑对子、葫芦、炸弹" $C perm=16 ch=2; g "每波都摸三把" stop=3 perm=16 n=160 ) > $T/2 &
( g "死盯顺子" $C perm=16 ch=3; g "老K 总站前排" $C perm=16 krow=0; g "每波都摸四把" stop=4 perm=16 n=160 ) > $T/3 &
( g "老K 总站中排" $C perm=16 krow=1; g "老K 总站后排" $C perm=16 krow=2; g "每波都摸五把" stop=5 perm=16 n=160 ) > $T/4 &
wait; cat $T/1 $T/2 $T/3 $T/4; echo; $T/boards
