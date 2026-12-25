#include "core.h"
// 同一个局面，老K 身上的军令不一样，最好的放法是不是也不一样？用别人的放法亏多少（按“这场打完剩的家底”算，也看这场打不打得赢）
struct Sn{Bt b;Run R;int f;};static vector<Sn> SV;static Run CUR;static int CF;static Rng PICK{7};static int EVERY=6;
static void grab(const Bt&b,const Plan&,int){bool k=false;for(int i=0;i<b.n;i++)k|=KG[i]&&(b.wh[i]==1||b.wh[i]==2);if(k&&b.hn>=4&&PICK.n(EVERY)==0)SV.push_back({b,CUR,KF});}
static pair<double,double> value(const Bt&b,const Plan&p,int n,uint64_t s0){double v=0,w=0;for(int k=0;k<n;k++){Rng r=seeded(s0+k);Bt q=b;hide(q,r);applyP(q,p);clash(q,p.go);double x=playOut(q,r);v+=x;w+=x>-399;}return {v/n,w/n};}
int main(int c,char**v){initVal();int want=atoi(v[1]);uint64_t s0=atoll(v[2]);vector<vector<int>>sets;for(int i=3;i<c;i++){string a=v[i];if(a.rfind("set=",0)==0){vector<int>o;string t=a.substr(4);size_t q=0;while(q<=t.size()){size_t e=t.find('+',q);if(e==string::npos)e=t.size();for(int j=0;j<NO;j++)if(t.substr(q,e-q)==ON[j])o.push_back(j);q=e+1;}sets.push_back(o);}else setv(a);}
  int S=sets.size();PICK=seeded(s0);WATCH=grab;Pol P{3,0};
  for(uint64_t i=0;(int)SV.size()<want;i++){ // 自己走一遍一局，好在抓局面时知道手里的牌
    Rng r=seeded(s0+i);DICE=seeded((s0+i)*7919);Run R=fresh();giveOrder(R,0,r,0);
    for(int f=0;f<4&&(int)SV.size()<want;f++){auto fo=makeFoes(f,r);enter(R,f);CUR=R;Bt b;openB(b,R,fo,r,leadKing(R));if(!fightOn(b,P))break;settle(R,b);if(f<3){capture(R,fo,f,r,0);for(int j=0;j<PICKN;j++)giveOrder(R,f+1,r,0);}}}
  WATCH=nullptr;vector<vector<double>>loss(S,vector<double>(S)),lw=loss;vector<vector<int>>same(S,vector<int>(S));double selfNoise=0,selfW=0;int selfSame=0;
  for(size_t t=0;t<SV.size();t++){Sn&x=SV[t];enter(x.R,x.f);int king=-1;for(int i=0;i<x.b.n;i++)if(KG[i]&&(x.b.wh[i]==2||(x.b.wh[i]==1&&king<0)))king=i;
    auto dress=[&](int j){for(int i=0;i<x.b.n;i++)OM[i]=0;for(int o:sets[j])OM[king]|=1<<o;};
    auto sig=[&](const Plan&p){Bt q=x.b;applyP(q,p);string s;for(int l=0;l<L;l++){vector<int>a;for(int i=0;i<q.cn[l];i++)a.push_back(q.c[l][i]);sort(a.begin(),a.end());for(int z:a)s+=to_string(z)+",";s+="|";}return s;};
    vector<Plan>pl;for(int j=0;j<S;j++){dress(j);DICE=seeded(t*131+j);pl.push_back(think(x.b));}
    dress(0);DICE=seeded(t*131+99);Plan again=think(x.b);
    for(int i=0;i<S;i++){dress(i);auto me=value(x.b,pl[i],60,t*1000+7);for(int j=0;j<S;j++){auto o=j==i?me:value(x.b,pl[j],60,t*1000+7);loss[i][j]+=me.first-o.first;lw[i][j]+=me.second-o.second;same[i][j]+=sig(pl[i])==sig(pl[j]);}if(i==0){auto o=value(x.b,again,60,t*1000+7);selfNoise+=me.first-o.first;selfW+=me.second-o.second;selfSame+=sig(pl[0])==sig(again);}}
  }
  double n=SV.size();printf("%d 个局面。每行：身上是这套军令时，照着别的军令的好放法去放，这场打赢的机会少几个百分点（括号里：和自己的好放法一模一样的占几成）\n",(int)n);
  for(int i=0;i<S;i++){string a;for(int o:sets[i])a+=string(a.empty()?"":"+")+ON[o];printf("%-16s",a.c_str());for(int j=0;j<S;j++)printf(" %5.1f(%2.0f%%)",100*lw[i][j]/n,100*same[i][j]/n);puts("");}
  printf("同一套军令想两遍：差 %.1f，一样的占 %.0f%%\n",100*selfW/n,100*selfSame/n);}
