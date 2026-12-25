#include "core.h"
// 抓一批真实回合：眼前最划算的摆法 vs 往后想的最好摆法，打到这场结束，差多少（胜算、活下来的牌数）
struct Sn{Bt b;Run R;int f;};static vector<Sn> SV;static Run CUR;static Rng PICK{7};static int EVERY=4;
static void grab(const Bt&b,const Plan&,int){if(b.hn&&PICK.n(EVERY)==0)SV.push_back({b,CUR,KF});}
struct Val{double win,alive;};
static Val value(const Bt&b,const Plan&p,int n,uint64_t s0){Val v{0,0};for(int k=0;k<n;k++){Rng r=seeded(s0+k);Bt q=b;hide(q,r);applyP(q,p);clash(q,p.go);double x=playOut(q,r);if(x>-399){v.win++;v.alive+=q.n-q.dead;}}v.win/=n;v.alive/=n;return v;}
int main(int c,char**v){initVal();int want=atoi(v[1]);uint64_t s0=atoll(v[2]);int N=160,build=1;for(int i=3;i<c;i++){string a=v[i];if(a.rfind("N=",0)==0)N=atoi(a.c_str()+2);else if(a=="nobuild")build=0;else setv(a);}
  PICK=seeded(s0);WATCH=grab;Pol P{4,0};SAMP=200;ROLL=6;
  for(uint64_t i=0;(int)SV.size()<want;i++){Rng r=seeded(s0+i);DICE=seeded((s0+i)*7919);Run R=fresh();quirks(R,s0+i);if(TEMPER)tempers(R,r);for(int j=0;j<START;j++)giveOrder(R,0,r,build&&0);
    for(int f=0;f<4&&(int)SV.size()<want;f++){auto fo=makeFoes(f,r);enter(R,f);CUR=R;Bt b;openB(b,R,fo,r,leadKing(R));if(!fightOn(b,P))break;settle(R,b);if(f<3){capture(R,fo,f,r,0);for(int j=0;j<PICKN;j++)giveOrder(R,f+1,r,0);}}}
  WATCH=nullptr;SAMP=300;ROLL=120;CAND=14;double dw=0,da=0;int big=0,same=0,b10=0,cardd=0;double nplace=0,full=0;int gd=0;
  for(size_t t=0;t<SV.size();t++){Sn&x=SV[t];enter(x.R,x.f);Plan g;DICE=seeded(t*131+5);greedy(x.b,DICE,SAMP,FAR,g);DICE=seeded(t*131+9);Plan T=think(x.b);
    Val a=value(x.b,g,N,t*1000+7),z=value(x.b,T,N,t*1000+7);double d=z.win-a.win,e=z.alive-a.alive;dw+=d;da+=e;big+=d>=.05||e>=1.5;b10+=d>=.10;cardd+=e>=1.5;auto sig=[&](const Plan&p){Bt q=x.b;applyP(q,p);string s;for(int l=0;l<L;l++){vector<int>w;for(int i=0;i<q.cn[l];i++)w.push_back(q.c[l][i]);sort(w.begin(),w.end());for(int k:w)s+=to_string(k)+",";s+="|";}if(DRUM)s+=p.go?"冲":"守";return s;};same+=sig(g)==sig(T);
    int can=min(limitOf(x.b),(int)x.b.hn);nplace+=T.n;gd+=g.go!=T.go;full+=T.n>=can;}
  double n=SV.size();printf("%d 个回合：一样 %.0f%% | 往后想的比眼前最划算的：胜算平均多 %.1f，活下来的牌多 %.2f 张 | 差得明显（胜算差 5 以上，或多活一张半）的回合 %.0f%%，胜算差 10 以上的 %.0f%% | 往后想时派 %.2f 个，派满的 %.0f%% | 守还是冲，两边想的不一样 %.0f%%\n",(int)n,100*same/n,100*dw/n,da/n,100*big/n,100*b10/n,nplace/n,100*full/n,100*gd/n);}
