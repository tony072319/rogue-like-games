#include "core.h"
// 梅花A 的八种脾气，手算核对
static Bt B;static int N;
static int card(int r,int s,bool k=false,int om=0){int i=N++;RK[i]=r;SU[i]=s;KG[i]=k;OM[i]=om;B.n=N;B.wh[i]=2;return i;}
static void clear(int d=0){memset(&B,0,sizeof B);N=0;KK=1;KF=0;DRUM=1;DM=1;B.drum=d;}
static void at(int l,int c){B.c[l][B.cn[l]++]=c;B.pool[l]+=RK[c];B.mx[l]+=RK[c];}
static void foe(int a,int b,int c,int d,int e){int f[]={a,b,c,d,e};for(int l=0;l<L;l++)B.foe[l]=f[l];}
static void hold(int n){for(int i=0;i<n;i++){int c=card(2,i%4);B.wh[c]=1;B.h[B.hn++]=c;}}
static int bad=0;static void eq(const char*w,vector<int>got,vector<int>want){bool ok=got==want;bad+=!ok;printf("%s %s：",ok?"✓":"✗",w);for(int x:got)printf("%d ",x);if(!ok){printf("  应该是 ");for(int x:want)printf("%d ",x);}puts("");}
static vector<int> us(){vector<int>v;for(int l=0;l<L;l++)v.push_back(B.pool[l]);return v;}static vector<int> fo(){vector<int>v;for(int l=0;l<L;l++)v.push_back(B.foe[l]);return v;}
int main(){initVal();const int S=0,H=1,C=2,D=3;
  // 嫌黑：♠K 13 点只算 6.5，砍 6 剩 ceil(13×0.5/6.5)=1；♥4 照算 4×2=8 砍 6 剩 1；♣4 只算 2，×3=6 对 6 一起倒
  clear();DM=2;QK=Q_BLACK;foe(6,6,6,0,0);at(0,card(13,S,true));at(1,card(4,H));at(2,card(4,C));clash(B,true);eq("嫌黑 我们",us(),{1,1,0,0,0});eq("嫌黑 怪",fo(),{0,0,0,0,0});
  // 嫌红：♠K 照算剩 7；♥4 只算 2，×2=4 对 6 没砍死，断；♣4 各打各的 4 对 6
  clear();DM=2;QK=Q_RED;foe(6,6,6,0,0);at(0,card(13,S,true));at(1,card(4,H));at(2,card(4,C));clash(B,true);eq("嫌红 我们",us(),{7,0,0,0,0});eq("嫌红 怪",fo(),{0,2,2,0,0});
  // 瞧不起小的：♥4 只算 2，×2=4 对 6 没砍死；♣8 不算小，8 对 6 剩 2；老K 不受影响
  clear();DM=2;QK=Q_SMALL;foe(6,6,6,0,0);at(0,card(13,H,true));at(1,card(4,H));at(2,card(8,C));clash(B,true);eq("瞧不起小的 我们",us(),{7,0,2,0,0});eq("瞧不起小的 怪",fo(),{0,2,0,0,0});
  // 拆牌：2 3 4 连着也不先出手，打平就一起倒
  clear();DM=2;QK=Q_SETS;foe(5,4,9,16,0);at(0,card(13,S,true));at(1,card(2,H));at(2,card(3,C));at(3,card(4,D));clash(B,true);eq("拆牌 我们",us(),{8,0,0,0,0});eq("拆牌 怪",fo(),{0,0,0,0,0});
  // 面对面：横扫不管用，2×2=4 对 10 剩 6
  clear();DM=2;QK=Q_FACE;foe(5,10,0,0,0);at(0,card(13,S,true,1<<O_SWEEP));at(1,card(2,H));clash(B,true);eq("面对面 怪",fo(),{0,6,0,0,0});
  // 不许空：第三路没人挡，喊冲也只能稳，♥3 没有加倍，3 对 5 剩 2；鼓 +1
  clear();DM=2;QK=Q_GAP;foe(5,5,3,0,0);at(0,card(13,S,true));at(1,card(3,H));clash(B,true);eq("不许空 有空路",{B.pool[0],B.foe[1],B.drum},{8,2,1});
  clear();DM=2;QK=Q_GAP;foe(5,5,0,0,0);at(0,card(13,S,true));at(1,card(3,H));clash(B,true);eq("不许空 都有人挡",{B.pool[0],B.foe[1],B.drum},{8,0,0});
  // 耳背：稳一手也不攒鼓
  clear();DM=2;QK=Q_DEAF;foe(5,0,0,0,0);at(0,card(13,S,true));clash(B,false);eq("耳背 鼓",{B.drum},{0});
  // 压得住：最多 ×3。3×2 对 5、3×3 对 8、3×（本来 ×4）对 10 差 1 点
  clear();DM=2;QK=Q_CAP;foe(5,5,8,10,0);at(0,card(13,S,true));at(1,card(3,H));at(2,card(3,C));at(3,card(3,S));clash(B,true);eq("压得住 我们",us(),{8,1,1,0,0});eq("压得住 怪",fo(),{0,0,0,1,0});
  // 认人：被盯上的♠K 照样砍（13 对 5 剩 8），可劲头不从他起；♥K 冲得起来：♣3 ×2=6 对 5 剩 1，中间没怪直接过，♥3 ×3=9 对 5 剩 ceil(3×4/9)=2
  clear();DM=2;QK=Q_MARK;foe(5,5,0,5,5);{int a=card(13,S,true),b=card(13,H,true);at(0,a);at(1,card(3,H));at(3,card(3,C));at(4,b);MARK=a;clash(B,true);eq("认人 我们",us(),{8,2,0,1,8});eq("认人 怪",fo(),{0,0,0,0,0});eq("认人 记冲过几回",{B.led[a],B.led[b]},{0,1});}
  clear();DM=2;QK=Q_MARK;foe(5,0,0,0,0);{int a=card(13,S,true);at(0,a);MARK=a;clash(B,true);eq("认人 只剩被盯上的，喊冲也只能稳",{B.drum},{1});}MARK=-1;
  // 怕红：♥4 算 8，×2=16 对 10 剩 ceil(4×6/16)=2；♠K 照常 13 对 6 剩 7；♣4 ×3=12 对 13 剩 1，断
  clear();DM=2;QK=W_RED;foe(6,10,13,0,0);at(0,card(13,S,true));at(1,card(4,H));at(2,card(4,C));clash(B,true);eq("怕红 我们",us(),{7,2,0,0,0});eq("怕红 怪",fo(),{0,0,1,0,0});
  // 怕黑：♠K 算 26 对 20 剩 ceil(13×6/26)=3；♣4 算 8
  clear();DM=2;QK=W_BLACK;foe(20,16,0,0,0);at(0,card(13,S,true));at(1,card(4,C));clash(B,true);eq("怕黑 我们",us(),{3,0,0,0,0});eq("怕黑 怪",fo(),{0,0,0,0,0});
  // 怕小的：♥4 算 8，×2=16 对 15 剩 ceil(4/16)=1；♣8 不算小，×3=24 对 25 剩 1
  clear();DM=2;QK=W_SMALL;foe(6,15,25,0,0);at(0,card(13,S,true));at(1,card(4,H));at(2,card(8,C));clash(B,true);eq("怕小的 我们",us(),{7,1,0,0,0});eq("怕小的 怪",fo(),{0,0,1,0,0});
  // 怕大的：♥4 照常 ×2=8 对 7 剩 1；♣8 算 16，×3=48 对 40 剩 ceil(8×8/48)=2
  clear();DM=2;QK=W_BIG;foe(6,7,40,0,0);at(0,card(13,S,true));at(1,card(4,H));at(2,card(8,C));clash(B,true);eq("怕大的 我们",us(),{7,1,2,0,0});eq("怕大的 怪",fo(),{0,0,0,0,0});
  // 怕连号：2 3 4 各算双份，先出手：4×2=8、6×3=18、8×4=32
  clear();DM=2;QK=W_RUN;foe(5,8,18,33,0);at(0,card(13,S,true));at(1,card(2,H));at(2,card(3,C));at(3,card(4,D));clash(B,true);eq("怕连号 我们",us(),{8,2,3,4,0});eq("怕连号 怪",fo(),{0,0,0,1,0});
  // 怕同花：♥2 ♥5 ♥3 三路红桃算双份：4×2=8、10×3=30、6×4=24（红桃同花打完再回 3，不过满）
  clear();DM=2;QK=W_FLUSH;foe(5,7,29,23,0);at(0,card(13,S,true));at(1,card(2,H));at(2,card(5,H));at(3,card(3,H));clash(B,true);eq("怕同花 怪",fo(),{0,0,0,0,0});eq("怕同花 我们",us(),{8,2,4,3,0});
  // 怕抱团：两张 2 叠着算 8，×2=16 对 15 剩 ceil(4/16)=1
  clear();DM=2;QK=W_STACK;foe(5,15,0,0,0);at(0,card(13,S,true));at(1,card(2,H));at(1,card(2,C));clash(B,true);eq("怕抱团 我们",us(),{8,1,0,0,0});eq("怕抱团 怪",fo(),{0,0,0,0,0});
  // 怕生人：没带过头的♥K 算 26，带过头的♠K 算 13
  clear();DM=2;QK=W_FRESH;foe(14,0,0,0,25);{int a=card(13,S,true),b=card(13,H,true);LED0[a]=2;LED0[b]=0;at(0,a);at(4,b);clash(B,true);eq("怕生人 我们",us(),{0,0,0,0,1});eq("怕生人 怪",fo(),{1,0,0,0,0});}
  // 怕红桃：♥K 算 26 对 20 剩 ceil(13×6/26)=3；♦4 照常 ×2=8 对 9 剩 1，断
  clear();DM=2;QK=W_H;foe(20,9,0,0,0);at(0,card(13,H,true));at(1,card(4,D));clash(B,true);eq("怕红桃 我们",us(),{3,0,0,0,0});eq("怕红桃 怪",fo(),{0,1,0,0,0});
  // 一局抽一种，四门花色合起来只算一种：六种各占六分之一上下
  {QN=1;QSET=0;for(int k:{W_SMALL,W_BIG,W_RUN,W_FLUSH,W_STACK,W_S,W_H,W_C,W_D})QSET|=1<<k;int n[NQ]={0},su=0;for(int i=0;i<6000;i++){Run R=fresh();quirks(R,i);n[(int)R.q[3]]++;su+=R.q[3]>=W_S;}bool ok=su>850&&su<1150;for(int k:{W_SMALL,W_BIG,W_RUN,W_FLUSH,W_STACK})ok&=n[k]>850&&n[k]<1150;for(int k:{W_S,W_H,W_C,W_D})ok&=n[k]>180&&n[k]<320;printf("%s 六种一样多：",ok?"✓":"✗");for(int k=1;k<NQ;k++)if(n[k])printf("%s%d ",QNAME[k],n[k]);puts("");bad+=!ok;QN=0;}
  QK=0;puts(bad?"有错":"全对");return bad;}
