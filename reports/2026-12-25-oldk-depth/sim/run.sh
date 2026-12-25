#!/usr/bin/env bash
# 《老K别死》“老K 带头冲”空跑。用法：./run.sh 对不对|总成绩|一招|眼前往后|照抄|规矩|单子|脾气|养法|例子
# 每段在 4 核机器上一分钟上下，只能粗看；说明里的数字局数更多，前面加 N=10 就差不多（要等很久）
# 程序里的叫法和说明不一样的：军令＝规矩，守＝稳一手。打法 1 瞎摆 2 只顾眼前砍人 3 看一步 4 往后想；养法 0 闭眼挑 1 认真挑
set -e
cd "$(dirname "$0")"; O="$(mktemp -d)"; trap 'rm -rf "$O"' EXIT; N="${N:-1}"
cc(){ for x in "$@"; do g++ -std=c++17 -O3 -march=native -o "$O/$x" "$x.cpp" & done; wait; }
jobs4(){ local i=0; while IFS= read -r l; do i=$((i+1)); printf '%s\n' "$l" > "$O/$(printf %03d $i).cmd"; done; ls "$O"/*.cmd | xargs -P4 -I{} sh -c 'cd "$0" && ./$(cat {}) > {}.out 2>&1' "$O"; for f in "$O"/*.cmd; do cat "$f"; sed 's/^ */   /' "$f.out"; done; }
OLD="DRUM=0 PEEK=0 WAVE=0 START=0 PICKN=0 PAYN=0 KUP=0 REFILL=0 PL0=9 PL1=9 K=1,1,1,1 LEAD=0" # 现在的游戏（不含打完第二场换的那条规矩）
HARD="K=1,1.7,2.4,3.4" # 怪再壮一点，好把会玩的也拉开
VERY="K=1,2,3,4.2"
case "${1:-对不对}" in
对不对) cc unit unit2 unit3; for x in unit unit2 unit3; do "$O/$x" | tail -1; done; python3 hand.py ;;
总成绩) cc ladder; { for e in "" "$OLD"; do for x in "1 0 400" "2 0 200" "3 0 200" "3 1 20" "4 0 12" "4 1 8"; do set -- $x; echo "ladder $1 $2 $(($3*N)) 100 brief PLAY=60 $e"; done; done; } | jobs4 ;;
一招) cc narrow; for r in free rush d1 d2 d3 wait4 one two edge mid inner weak strong full stay hop none; do echo "narrow $r $((12*N)) 5000 $HARD"; done > "$O/l"; for r in free rush stay full; do echo "narrow $r $((12*N)) 5000"; done >> "$O/l"; jobs4 < "$O/l" ;; # 后四条是平常的怪
眼前往后) cc dilemma; { echo "dilemma $((60*N)) 11 N=100"; echo "dilemma $((60*N)) 12 N=100"; echo "dilemma $((60*N)) 21 N=100 $OLD"; echo "dilemma $((60*N)) 22 N=100 $OLD"; } | jobs4 ;;
照抄) cc flip; for s in 1 2 3 4; do echo "flip $((40*N)) $s set=抱团+小卒 set=藏锋+亲征 set=横扫+空城 set=连环+花团 set=哀兵+换命"; done | jobs4 ;;
规矩) cc ladder; for s in 1 2 3 4; do echo "ladder 4 0 $((250*N)) ${s}00001 log K=1,1.9,2.8,3.9"; done | jobs4 > "$O/all"; python3 rules.py "$O/all" ;;
单子) cc list ladder; { for e in "step $((40*N)) 10 PLAY=60" "free $((12*N)) 1 PLAY=100 $VERY"; do echo "list $e CAREFUL=1"; # 规矩闭眼挑；照三张单子背；闭眼挑但全压一个老K；认真挑
  for l in 横扫,连环,花团,藏锋,换命,空城,亲征,飞传 藏锋,连环,横扫,花团,小卒,亲征,空城,猛冲 换命,横扫,花团,连环,藏锋,练兵,空城,猛冲; do echo "list $e CAREFUL=1 PRI=$l"; done; echo "list $e CONC=2"; done; echo "ladder 3 1 $((20*N)) 10 brief PLAY=60"; 
  for e in "PF=4" "PF=4 KROLL=1,1.3,1.7,2.1" "PF=4 KROLL=1,1.5,2,2.6" "PF=2 KROLL=1,1.5,2,2.6"; do echo "ladder 4 1 $((4*N)) 1 brief PLAY=100 HALV=1 $e $VERY"; done; } | jobs4 ;; # 怪壮的时候认真挑，眼力有四种调法，说明里是四种加在一起
脾气) cc list; P="PRI=横扫,连环,花团,藏锋,换命,空城,亲征,飞传 CAREFUL=1 PLAY=60"; for m in 0 1; do # SMART=0 死背单子；1 照着脾气换老K、换规矩
  for q in 嫌黑 嫌红; do echo "list free $((40*N)) 20001 $P SMART=$m $VERY FIXQ=$q"; done; echo "list free $((40*N)) 1 $P SMART=$m K=1,2,3,5.5 QN=1 QSET=怕黑桃,怕红桃,怕梅花,怕方块,怕同花,怕小的"; done | jobs4 ;;
养法) cc ladder; for x in "" "SPREAD=1"; do for b in 抱团,小卒,回血,猛冲 连环,练兵,横扫,铁索 花团,藏锋,亲征,猛冲 藏锋,横扫,亲征,换命 空城,飞传,横扫,藏锋 哀兵,换命,铁索,点兵 练兵,回血,点兵,小卒; do echo "ladder 4 1 $((10*N)) 21 brief $x FORCE=$b $HARD"; done; done | jobs4 ;;
例子) cc board; cd "$O"; F="5 6 5 8 6"; H="HK S5 D4 C6 H3 S2 D5 C3"; n=$((60*N))
  (echo "图二，后面那排是大家伙："; ./board 2 "$F" "16 18 14 19 16" "$H" "+HK1 D42 D53 C64 S25" "-H32 C32 D43 S54 C65" n=$n) > 1 &
  (echo "图二，后面那排换成小兵："; ./board 2 "$F" "5 6 3 5 6" "$H" "+HK1 D42 D53 C64 S25" "-D41 S52 C63 S24 HK5" n=$n) > 2 &
  i=2; for r in 横扫 藏锋 抱团; do i=$((i+1)); (echo "图三，老K 带「$r」，依次是横扫、藏锋、抱团的摆法："; ./board 2 "13 6 16 10 8" "13 10 8 8 14" "CK H4 S3 S6 H2 C2 H6 D3" $r "+H41 D32 S64 H64 CK5" "+C21 H42 S33 H24 CK5" "+H41 D32 H23 C23 CK4" n=$n) > $i & done; wait; cat 1 2 3 4 5 ;;
esac
