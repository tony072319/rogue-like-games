#include "core.h"
// 稳一手／冲、鼓、和其余几条规矩的手算局面
static Bt B;static int N;
static int card(int r,int s,bool k=false,int om=0){int i=N++;RK[i]=r;SU[i]=s;KG[i]=k;OM[i]=om;B.n=N;B.wh[i]=2;return i;}
static void clear(int d=0){memset(&B,0,sizeof B);N=0;KK=1;KF=0;DRUM=1;DM=1;B.drum=d;}
static void at(int l,int c){B.c[l][B.cn[l]++]=c;B.pool[l]+=RK[c];B.mx[l]+=RK[c];}
static void foe(int a,int b,int c,int d,int e){int f[]={a,b,c,d,e};for(int l=0;l<L;l++)B.foe[l]=f[l];}
static void hold(int n){for(int i=0;i<n;i++){int c=card(2,i%4);B.wh[c]=1;B.h[B.hn++]=c;}}
static int bad=0;static void eq(const char*w,vector<int>got,vector<int>want){bool ok=got==want;bad+=!ok;printf("%s %s：",ok?"✓":"✗",w);for(int x:got)printf("%d ",x);if(!ok){printf("  应该是 ");for(int x:want)printf("%d ",x);}puts("");}
static vector<int> us(){vector<int>v;for(int l=0;l<L;l++)v.push_back(B.pool[l]);return v;}static vector<int> fo(){vector<int>v;for(int l=0;l<L;l++)v.push_back(B.foe[l]);return v;}
int main(){initVal();
  // 稳一手：各打各的 ×1，鼓 +1。13 对 9 剩 4；4 对 6 剩怪 2；5 对 5 都倒
  clear(1);foe(9,6,5,0,0);at(0,card(13,0,true,1<<O_SELF));at(1,card(4,1));at(2,card(5,2));clash(B,false);eq("稳一手 我们",us(),{4,0,0,0,0});eq("怪剩",fo(),{0,2,0,0,0});eq("鼓",{B.drum},{2});
  // 稳到三通封顶
  clear(3);foe(9,0,0,0,0);at(0,card(13,0,true));clash(B,false);eq("鼓封顶",{B.drum},{3});
  // 攒了两通再冲：老K ×3＝39 对 30 剩 ceil(13*9/39)=3；后面 2 3 4 5 连着，是顺子，先出手，不挨打
  clear(2);foe(30,7,14,20,34);at(0,card(13,0,true));at(1,card(2,1));at(2,card(3,3));at(3,card(4,1));at(4,card(5,3));clash(B,true);eq("两通鼓再冲 我们",us(),{3,2,3,4,5});eq("怪",fo(),{0,0,0,0,0});eq("冲完鼓归零",{B.drum},{0});
  // 场上没老K：按了冲也只能稳，鼓照涨
  clear(1);foe(9,6,0,0,0);at(0,card(4,1));clash(B,true);eq("没老K只能稳",{B.drum,B.foe[0]},{2,5});
  // 猛冲：隔壁从 ×3 起：2×3=6 对 5
  clear();foe(5,5,0,0,0);at(0,card(13,0,true,1<<O_DRUM));at(1,card(2,1));clash(B,true);eq("猛冲 我们",us(),{8,1,0,0,0});
  // 亲征：老K 自己多半倍 19.5 对 18 剩 1；旁边还是 ×2：6 对 4 剩 1
  clear();foe(18,4,0,0,0);at(0,card(13,0,true,1<<O_SELF));at(1,card(3,1));clash(B,true);eq("亲征 我们",us(),{1,1,0,0,0});
  // 点兵：冲锋砍死两个，下回合多摸 2、多派 2；稳一手砍死不算
  clear();foe(5,5,0,0,0);at(0,card(13,0,true,1<<O_AGAIN));at(1,card(3,1));clash(B,true);eq("点兵 多摸多派",{B.more,limitOf(B)},{2,PL1+2});
  clear();foe(5,2,0,0,0);at(0,card(13,0,true,1<<O_AGAIN));at(1,card(3,1));clash(B,false);eq("点兵 稳一手不算",{B.more},{0});
  // 练兵：砍死的永远 +1，血也 +1：老K 8+1；3×2=6 对 5 剩 ceil(3/6)=1 再 +1
  clear();foe(5,5,0,0,0);{int k=card(13,0,true,1<<O_TRAIN),a=card(3,1);at(0,k);at(1,a);clash(B,true);eq("练兵 我们",us(),{9,2,0,0,0});eq("练兵 永远",{B.up[k],B.up[a]},{1,1});}
  // 换命：3×2=6 对 8 剩 2，倒下再砍半刀 3 → 死，接着传：3×3=9 对 9 一起死。对 10 就差 1 点，断
  clear();foe(5,8,9,0,0);at(0,card(13,0,true,1<<O_AVENGE));at(1,card(3,1));at(2,card(3,2));clash(B,true);eq("换命 我们",us(),{8,0,0,0,0});eq("换命 怪",fo(),{0,0,0,0,0});
  clear();foe(5,10,9,0,0);at(0,card(13,0,true,1<<O_AVENGE));at(1,card(3,1));at(2,card(3,2));clash(B,true);eq("换命 差一点",fo(),{0,1,6,0,0});
  // 回血：冲完场上的人全回满，劲头没传到的也算（第五路带伤的 6 只剩 2）
  clear();foe(9,5,0,0,0);at(0,card(13,0,true,1<<O_HEAL));at(1,card(3,1));at(4,card(6,2));B.pool[4]=2;clash(B,true);eq("回血 我们",us(),{13,3,0,0,6});
  // 连环：2 3 4 连着，三倍再乘劲头：×2×3=6 → 12 对 11 剩 ceil(2/12)=1；×3×3=9 → 27 对 20（先出手，不挨打）剩 3；×4×3 → 48 对 40 剩 4
  clear();foe(5,11,20,40,0);at(0,card(13,0,true,1<<O_RUN));at(1,card(2,1));at(2,card(3,2));at(3,card(4,3));clash(B,true);eq("连环 我们",us(),{8,2,3,4,0});eq("连环 怪",fo(),{0,0,0,0,0});
  // 花团：三路红桃：老K 26 对 5 剩 ceil(13*21/26)=11，同花回 3 → 封顶 13；2×2×2=8 对 7 剩 1 回到 2；3×3×2=18 对 17 剩 1 回到 3
  clear();foe(5,7,17,0,0);at(0,card(13,1,true,1<<O_FLUSH));at(1,card(2,1));at(2,card(3,1));clash(B,true);eq("花团 我们",us(),{13,2,3,0,0});eq("花团 怪",fo(),{0,0,0,0,0});
  // 哀兵：死了 3 个，老K 16；旁边 (2+3)*2=10
  clear();B.dead=3;foe(15,9,0,0,0);at(0,card(13,0,true,1<<O_DEAD));at(1,card(2,1));clash(B,true);eq("哀兵 我们",us(),{1,1,0,0,0});
  // 小卒：6 点和更小的翻倍，7 点不算：4×2×2=16 对 15；5×3×2=30 对 14 剩 ceil(5*16/30)=3；7×4=28 对 27
  clear();foe(5,15,14,27,0);at(0,card(13,0,true,1<<O_SMALL));at(1,card(4,1));at(2,card(5,2));at(3,card(7,2));clash(B,true);eq("小卒 我们",us(),{8,1,3,1,0});
  // 叠了三张的抱团＋两通鼓：5+5+5=15 ×4 ×3 = 180
  clear(2);foe(30,170,0,0,0);at(0,card(13,0,true,1<<O_STACK));at(1,card(5,1));at(1,card(5,2));at(1,card(5,3));clash(B,true);eq("抱团三张两通鼓 我们",us(),{3,1,0,0,0});
  // 一通鼓多翻两倍：老K ×3＝39 对 30 剩 3；隔壁 ×4：2×4=8 对 7 剩 1；再隔壁 ×5：4×5=20 对 19 剩 1
  clear(1);DM=2;foe(30,7,19,0,0);at(0,card(13,0,true));at(1,card(2,1));at(2,card(4,2));clash(B,true);eq("一通鼓（多翻两倍）我们",us(),{3,1,1,0,0});eq("怪",fo(),{0,0,0,0,0});
  // 三通鼓：老K ×7＝91 对 90
  clear(3);DM=2;foe(90,0,0,0,0);at(0,card(13,0,true));clash(B,true);eq("三通鼓 我们",us(),{1,0,0,0,0});
  // 连环：两路连号也算，翻两倍（两路不先出手）：2×2×2=8 对 7；3×3×2=18 对 17；5 不连，5×4=20 对 19
  clear();foe(5,7,17,19,0);at(0,card(13,0,true,1<<O_RUN));at(1,card(2,1));at(2,card(3,2));at(3,card(5,3));clash(B,true);eq("连环 两路 我们",us(),{8,1,1,1,0});eq("连环 两路 怪",fo(),{0,0,0,0,0});
  // 图四：带一通鼓，2 3 4 老K 6 对 33 27 90 36 24。老K 没规矩：4×4=16 砍不动 90，断；6×4=24 对 24 一起倒
  auto pic4=[&](int om){clear(1);DM=2;foe(33,27,90,36,24);at(0,card(2,1));at(1,card(3,3));at(2,card(4,0));at(3,card(13,2,true,om));at(4,card(6,0));clash(B,true);};
  pic4(0);eq("图四 没规矩 我们",us(),{0,0,0,1,0});eq("图四 没规矩 怪",fo(),{31,24,74,0,0});
  // 连环＋小卒：4×(4×3×2)=96 对 90，3×30=90 对 27，2×36=72 对 33，6×(4×2)=48 对 24
  pic4(1<<O_RUN|1<<O_SMALL);eq("图四 连环＋小卒 我们",us(),{2,3,4,1,3});eq("图四 连环＋小卒 怪",fo(),{0,0,0,0,0});
  puts(bad?"有错":"全对");return bad;}
