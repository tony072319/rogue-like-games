# 重跑报告里的表：48 片沙滩，每种挖法各一遍（大约一分钟）
cd "$(dirname "$0")" && t=$(mktemp -d) && g++ -O3 -march=native -o $t/sim sim.cpp || exit 1
A="-days 15 -it 300 -fill 0 -ord 1 -dec 1 -acc 1 -qs 1.25 -kon 0 -val 2.6 7 0 1.6 1.3"
go() { for s in 101 113 125 137; do echo "$1 $s $2"; done; }
(go 换着挖 "-look 1 -mask 7"; go 只做大塘 "-look 1 -mask 4"; go 只做浅滩 "-look 1 -mask 1"; go 只做深井 "-look 1 -mask 2"; go 只顾今天 "-look 0"; go 捡到破渔网 "-look 1 -tool 1"; go 捡到大浪旗 "-look 1 -tool 4") |
  T=$t A="$A" xargs -P 4 -L 1 sh -c 'n=$0; s=$1; shift; $T/sim -s $s -n 12 $A "$@" > $T/$n.$s'
for n in 换着挖 只做大塘 只做浅滩 只做深井 只顾今天 捡到破渔网 捡到大浪旗; do echo "$n：48 局过 $(cat $t/$n.* | grep -c ^WIN) 局，平均赚 $(cat $t/$n.* | grep -o '15天共 [0-9]*' | awk '{s+=$2}END{printf "%.0f",s/NR}')"; done
