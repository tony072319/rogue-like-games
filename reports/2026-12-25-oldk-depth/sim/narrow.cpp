#include "core.h"
// 会往后想的替身，只准用一种固定摆法；和不受限的比
static string RULE="free";
static bool okPlan(const Bt&b0,const Plan&p){ // 新放的老K 要守规矩；已经站着的不管
  Bt b=b0;int nk=0;bool ok=true;
  int weak=-1,strong=-1;for(int l=0;l<L;l++)if(b0.foe[l]){if(weak<0||b0.foe[l]<b0.foe[weak])weak=l;if(strong<0||b0.foe[l]>b0.foe[strong])strong=l;}
  for(int i=0;i<p.n;i++)if(KG[p.c[i]]){int l=p.l[i];nk++;
    if(RULE=="edge")ok&=l==0||l==4;else if(RULE=="mid")ok&=l==2;else if(RULE=="inner")ok&=l>=1&&l<=3;else if(RULE=="weak")ok&=l==weak;else if(RULE=="strong")ok&=l==strong;}
  applyP(b,p);int on=0;for(int l=0;l<L;l++)on+=kingAt(b,l)>=0;
  if(RULE=="one"&&nk)ok&=on<=1;if(RULE=="two"){int av=0;for(int l=0;l<L;l++)av+=kingAt(b0,l)>=0;for(int i=0;i<b0.hn;i++)av+=KG[b0.h[i]];ok&=on>=min(2,av);}
  if(RULE=="all"){int av=0;for(int l=0;l<L;l++)av+=kingAt(b0,l)>=0;for(int i=0;i<b0.hn;i++)av+=KG[b0.h[i]];ok&=on>=min(3,av);}
  if(RULE=="full")ok&=p.n>=min(limitOf(b0),(int)b0.hn);
  if(RULE=="none")ok&=nk==0;
  if(DRUM&&on){if(RULE=="rush")ok&=p.go;if(RULE=="d1")ok&=p.go==(b0.drum>=1);if(RULE=="d2")ok&=p.go==(b0.drum>=2);if(RULE=="d3")ok&=p.go==(b0.drum>=3);if(RULE=="wait4"){int m=0;for(int l=0;l<L;l++)m+=b.cn[l]>0||!b.foe[l];ok&=p.go==(m>=4);}}
  return ok;}
static vector<Plan> listR(const Bt&b,int samp,int cand,Rng&r){vector<pair<double,Plan>>all;for(int k=0;k<samp;k++){Bt q=b;Plan p;wild(q,r,1,p);for(int g=0;g<(DRUM?2:1);g++){p.go=!g;if(!okPlan(b,p))continue;Bt z=q;clash(z,p.go);all.push_back({score(z,FAR)+(DRUM&&foeLeft(z)?DV*z.drum:0),p});}}sort(all.begin(),all.end(),[](auto&a,auto&c){return a.first>c.first;});vector<Plan>pk;double last=1e18;for(auto&x:all)if((int)pk.size()<cand&&fabs(x.first-last)>1e-9){last=x.first;pk.push_back(x.second);}Plan none;none.n=0;none.go=!DRUM;if(okPlan(b,none)||pk.empty())pk.push_back(none);return pk;}
static Plan thinkR(const Bt&b){auto pk=listR(b,RULE=="free"?SAMP:SAMP*2,CAND,DICE);if(pk.size()==1)return pk[0];vector<double>s(pk.size());for(int k=0;k<ROLL;k++){uint64_t z=DICE.r();for(size_t i=0;i<pk.size();i++){Rng r=seeded(z);Bt q=b;hide(q,r);applyP(q,pk[i]);clash(q,pk[i].go);s[i]+=playOut(q,r);}}return pk[max_element(s.begin(),s.end())-s.begin()];}
static long hold,dr[4],pos[L],turns,kon[6],newk,weakK,strongK,leadStep[6],pl[8];
static bool fightR(Bt&b){for(int g=0;g<18&&!b.lost&&foeLeft(b);g++){
    if(b.rnd){int m=RULE=="stay"?-1:thinkBack(b);if(RULE=="hop"){for(int l=0;l<L;l++)if(kingAt(b,l)>=0)m=l;}if(m>=0)backL(b,m);step(b);drawTurn(b);}
    Plan p=thinkR(b);int weak=-1,strong=-1;for(int l=0;l<L;l++)if(b.foe[l]){if(weak<0||b.foe[l]<b.foe[weak])weak=l;if(strong<0||b.foe[l]>b.foe[strong])strong=l;}
    for(int i=0;i<p.n;i++)if(KG[p.c[i]]){newk++;pos[(int)p.l[i]]++;weakK+=p.l[i]==weak;strongK+=p.l[i]==strong;}
    pl[min(7,p.n)]++;applyP(b,p);int on=0;for(int l=0;l<L;l++)on+=kingAt(b,l)>=0;kon[on]++;turns++;hold+=!p.go;if(p.go)dr[min(3,(int)b.drum)]++;clash(b,p.go);}
  return !b.lost&&!foeLeft(b);}
int main(int c,char**v){initVal();RULE=v[1];int n=atoi(v[2]);uint64_t s0=atoll(v[3]);for(int i=4;i<c;i++)setv(v[i]);int w=0,at[5]={0};
  for(int i=0;i<n;i++){uint64_t seed=s0+i;Rng r=seeded(seed);DICE=seeded(seed*7919);Run R=fresh();quirks(R,seed);
    auto pick=[&](int f){auto v=orderOptions(R,dealOrders(R,r));if(!v.empty())R=v[r.n(v.size())];(void)f;};
    for(int j=0;j<START;j++)pick(0);int f=0;for(;f<4;f++){auto fo=makeFoes(f,r);enter(R,f);Bt b;openB(b,R,fo,r,leadKing(R));if(!fightR(b))break;settle(R,b);if(f==3){f=4;break;}capture(R,fo,f,r,0);for(int j=0;j<PICKN;j++)pick(f+1);for(int j=0;j<PAYN;j++){Run q=R;if(!paySome(q,COST[min(3,j)]))break;auto v=orderOptions(q,dealOrders(q,r));if(v.empty())break;if(r.n(2))R=v[r.n(v.size())];}}
    at[f]++;w+=f==4;}
  if(DRUM)printf("[守 %.0f%% 冲0 %.0f%% 冲1 %.0f%% 冲2 %.0f%% 冲3 %.0f%%] ",100.0*hold/turns,100.0*dr[0]/turns,100.0*dr[1]/turns,100.0*dr[2]/turns,100.0*dr[3]/turns);double p=1.0*w/n;printf("%-7s %d/%d %.0f%% ±%.0f | 停在 %d %d %d %d | 新上的老K 站在 %ld %ld %ld %ld %ld，站最弱的面前 %.0f%%，站最强的面前 %.0f%% | 场上老K 0:%.0f%% 1:%.0f%% 2:%.0f%% 3+:%.0f%% | 派 0:%.0f%% 1:%.0f%% 2:%.0f%% 3:%.0f%% 4-5:%.0f%%\n",RULE.c_str(),w,n,100*p,196*sqrt(p*(1-p)/n),at[0],at[1],at[2],at[3],pos[0],pos[1],pos[2],pos[3],pos[4],100.0*weakK/max(1l,newk),100.0*strongK/max(1l,newk),100.0*kon[0]/turns,100.0*kon[1]/turns,100.0*kon[2]/turns,100.0*(kon[3]+kon[4]+kon[5])/turns,100.0*pl[0]/turns,100.0*pl[1]/turns,100.0*pl[2]/turns,100.0*pl[3]/turns,100.0*(pl[4]+pl[5])/turns);return 0;}
