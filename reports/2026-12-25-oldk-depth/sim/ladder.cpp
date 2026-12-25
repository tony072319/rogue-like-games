#include "core.h"
int main(int c,char**v){ // ladder 打法 养法 局数 种子 [改数…] [all|noking|tb|nb|log]
  initVal();Pol P{atoi(v[1]),atoi(v[2])};int n=atoi(v[3]);uint64_t s0=atoll(v[4]);bool log=false,brief=false;
  for(int i=5;i<c;i++){string a=v[i];if(a=="all")P.all=true;else if(a=="noking")P.noKing=true;else if(a=="tb")P.tb=1;else if(a=="nb")P.tb=2;else if(a=="log")log=true;else if(a.rfind("go=",0)==0)P.go=atoi(a.c_str()+3);else if(a=="brief")brief=true;else setv(a);}
  int w=0,at[5]={0};double left=0;for(int i=0;i<n;i++){Out o=playRun(s0+i,P);w+=o.won;at[o.f]++;left+=o.n;if(log)printf("L %d %d %d %d %d %d %d %s\n",o.f,(int)o.won,o.n,o.had[0],o.had[1],o.had[2],o.had[3],QNAME[(int)o.R.q[3]]);}
  double p=1.0*w/n;auto&R=RS;double T=max(1l,R.turns);
  printf("%d/%d %.1f%% ±%.1f | 停在 %d %d %d %d | 过关剩 %.1f 张\n",w,n,100*p,196*sqrt(p*(1-p)/n),at[0],at[1],at[2],at[3],w?left/w:0);if(brief)return 0;
  if(DRUM)printf("   守 %.0f%%；冲的时候攒了 0 通 %.0f%% 1 通 %.0f%% 2 通 %.0f%% 3 通 %.0f%%\n",100*R.hold/T,100*R.dr[0]/T,100*R.dr[1]/T,100*R.dr[2]/T,100*R.dr[3]/T);printf("   每场 %.1f 回合 | 每回合 派 %.2f 留 %.2f 砍死 %.2f 死 %.2f（咬 %.2f）撤 %.2f（老K 占 %.0f%%）| 没老K在场 %.0f%% | 靠劲头砍死 0:%.0f%% 1:%.0f%% 2:%.0f%% 3:%.0f%% 4+:%.0f%% | 每赢一场老K真死 %.2f 丢令 %.2f | 最大力气 %.0f/%.0f/%.0f/%.0f 最高 %.0f\n",T/max(1l,R.fights+(n-w)),R.place/T,R.held/T,R.kills/T,R.deaths/T,R.bites/T,R.back/T,100.0*R.backK/max(1l,R.back),100*R.noK/T,100*R.wave[0]/T,100*R.wave[1]/T,100*R.wave[2]/T,100*R.wave[3]/T,100*(R.wave[4]+R.wave[5]+R.wave[6]+R.wave[7])/T,1.0*R.kgone/max(1l,R.fights),1.0*R.ordLost/max(1l,R.fights),R.topF[0]/max(1l,R.topN[0]),R.topF[1]/max(1l,R.topN[1]),R.topF[2]/max(1l,R.topN[2]),R.topF[3]/max(1l,R.topN[3]),R.maxF);
}
