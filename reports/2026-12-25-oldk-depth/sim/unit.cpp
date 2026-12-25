#include "core.h"
// 手摆几个局面，对照手算
static Bt B;static int N;
static int card(int r,int s,bool k=false,int om=0){int i=N++;RK[i]=r;SU[i]=s;KG[i]=k;OM[i]=om;B.n=N;B.wh[i]=2;return i;}
static void clear(){memset(&B,0,sizeof B);N=0;KK=1;KF=0;}
static void at(int l,int c){B.c[l][B.cn[l]++]=c;B.pool[l]+=RK[c];B.mx[l]+=RK[c];}
static void foe(int a,int b,int c,int d,int e){int f[]={a,b,c,d,e};for(int l=0;l<L;l++)B.foe[l]=f[l];}
static void hold(int n){for(int i=0;i<n;i++){int c=card(2,i%4);B.wh[c]=1;B.h[B.hn++]=c;}}
static int bad=0;static void eq(const char*w,vector<int>got,vector<int>want){bool ok=got==want;bad+=!ok;printf("%s %s：",ok?"✓":"✗",w);for(int x:got)printf("%d ",x);if(!ok){printf("  应该是 ");for(int x:want)printf("%d ",x);}puts("");}
static vector<int> us(){vector<int>v;for(int l=0;l<L;l++)v.push_back(B.pool[l]);return v;}static vector<int> fo(){vector<int>v;for(int l=0;l<L;l++)v.push_back(B.foe[l]);return v;}
int main(){initVal();DRUM=0;
  // 老K 站最左，13 对 9 剩 4；2 点×2=4 对 3 剩 1；3×3=9 对 8 剩 1；2×4=8 对 7 剩 1；4×5=20 对 19 剩 1
  clear();foe(9,3,8,7,19);at(0,card(13,0,true));at(1,card(2,1));at(2,card(3,2));at(3,card(2,3));at(4,card(4,1));clash(B);eq("一路连到底 我们",us(),{4,1,1,1,1});eq("怪",fo(),{0,0,0,0,0});
  // 站中间：3 2 K 2 3
  clear();foe(8,5,12,5,8);at(2,card(13,0,true));at(1,card(3,1));at(3,card(3,2));at(0,card(4,3));at(4,card(5,1));clash(B);eq("站中间 我们",us(),{2,1,1,1,3});eq("怪",fo(),{0,0,0,0,0});
  // 老K 没砍死：13 对 20，劲头不传；3 对 5 输
  clear();foe(5,20,5,1,1);at(1,card(13,0,true));at(0,card(3,1));at(2,card(3,2));clash(B);eq("老K 没砍死 我们",us(),{0,0,0,0,0});eq("怪剩",fo(),{2,7,2,0,0});
  // 断在第三路：第三路 2×3=6 对 9 没砍死，第四路回到 ×1
  clear();foe(5,3,9,4,4);at(0,card(13,0,true));at(1,card(2,1));at(2,card(2,2));at(3,card(3,3));clash(B);eq("断在第三路 我们",us(),{8,1,0,0,0});eq("怪剩",fo(),{0,0,3,1,0});
  // 两个老K 夹中间：中间 ×3
  clear();foe(0,5,14,5,0);at(1,card(13,0,true));at(3,card(13,1,true));at(2,card(5,2));clash(B);eq("两个老K 夹中间 我们",us(),{0,8,1,8,0});eq("怪",fo(),{0,0,0,0,0});
  // 抱团：两张 5 叠着，×2（劲头）×2（两张）＝40 对 30，剩 ceil(10*10/40)=3
  clear();foe(5,30,0,0,0);at(0,card(13,0,true,1<<O_STACK));at(1,card(5,1));at(1,card(5,2));clash(B);eq("抱团 我们",us(),{8,3,0,0,0});
  // 藏锋：手里 4 张，最多只加 3 点。老K (13+3)=16 对 15 剩 ceil(13*1/16)=1；旁边 (2+3)*2=10 对 9 剩 ceil(2*1/10)=1
  clear();foe(15,9,0,0,0);at(0,card(13,0,true,1<<O_HAND));at(1,card(2,1));hold(4);clash(B);eq("藏锋 我们",us(),{1,1,0,0,0});
  // 横扫：老K 13 对 5 多 8，旁边怪 10 先挨 8 剩 2，再挨 2×2=4 死；兵 2×2=4 对 2 剩 1
  clear();foe(5,10,0,0,0);at(0,card(13,0,true,1<<O_SWEEP));at(1,card(2,1));clash(B);eq("横扫 我们",us(),{8,1,0,0,0});eq("怪",fo(),{0,0,0,0,0});
  // 铁索：第二路没砍死也往外传，倍数照涨：第三路 ×3，4×3=12 对 7 剩 ceil(4*5/12)=2。老K 自己没砍死就传不起来
  clear();foe(5,20,7,0,0);at(0,card(13,0,true,1<<O_HOLD));at(1,card(2,1));at(2,card(4,2));clash(B);eq("铁索 我们",us(),{8,0,2,0,0});eq("怪剩",fo(),{0,16,0,0,0});
  clear();foe(20,5,0,0,0);at(0,card(13,0,true,1<<O_HOLD));at(1,card(3,1));clash(B);eq("铁索 老K 没砍死",fo(),{7,2,0,0,0});
  // 飞传：第二路有怪没人，也飞过去，倍数照涨：第三路 ×3。那一路的怪这回合冲不过来：还站在原地，没咬牌
  clear();foe(5,5,7,0,0);at(0,card(13,0,true,1<<O_JUMP));at(2,card(4,2));hold(3);clash(B);eq("飞传 我们",us(),{8,0,2,0,0});eq("飞传 怪和被咬",{B.foe[1],B.dead},{5,0});
  // 没怪的路直接过去，不加倍
  clear();foe(5,0,7,0,0);at(0,card(13,0,true));at(2,card(4,2));clash(B);eq("没怪的路过去 我们",us(),{8,0,1,0,0});
  // 空城：有两路没人挡，也只多半倍：老K 13×1.5=19.5 对 18 剩 ceil(13*1.5/19.5)=1；3×2×1.5=9 对 8 剩 1
  clear();foe(18,8,0,4,4);at(0,card(13,0,true,1<<O_EMPTY));at(1,card(3,2));clash(B);eq("空城 我们",us(),{1,1,0,0,0});
  puts(bad?"有错":"全对");return bad;}
