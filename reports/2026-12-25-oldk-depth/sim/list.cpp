#define main narrow_main
#include "narrow.cpp"
#undef main
// 照单子挑规矩：三选一里按单子先后拿，全压在一个老K 身上，拿兵换也只换单子上的；俘虏随便抓（CAREFUL=1 认真抓）。不给单子就是闭眼挑
// ./list step|free 局数 种子 [PRI=横扫,连环,…] [CAREFUL=1] [CONC=1|2] [KEY=VAL]。step＝看一步的程序下场，free＝会往后想的程序下场
static vector<int>PRI;static int CAREFUL=0,CONC=0,SMART=0; // SMART：老手的单子，绕开被脾气废掉的规矩，也挑对颜色的老K
static int badFor(int q){return q==Q_SMALL?1<<O_SMALL:q==Q_SETS?1<<O_RUN|1<<O_FLUSH:q==Q_FACE?1<<O_SWEEP|1<<O_AVENGE|1<<O_JUMP:q==Q_GAP?1<<O_EMPTY|1<<O_JUMP:q==Q_CAP?1<<O_DRUM|1<<O_HOLD:0;}
static bool wrongK(int q,int s){return (q>=W_S&&s!=q-W_S)||((q==Q_BLACK||q==W_RED)&&(s==0||s==2))||((q==Q_RED||q==W_BLACK)&&(s==1||s==3));}
static int goodFor(int q){return q==W_RUN?1<<O_RUN:q==W_FLUSH?1<<O_FLUSH:q==W_STACK?1<<O_STACK:q==W_SMALL?1<<O_SMALL|1<<O_RUN:q==W_BIG?1<<O_TRAIN:0;} // 它怕什么，就先拿对路的
// // 1＝俘虏认真抓；1＝规矩也认真挑，但是全压在一个老K 身上；2＝规矩闭眼挑，全压在一个老K 身上
static bool fightG(Bt&b){for(int g=0;g<18&&!b.lost&&foeLeft(b);g++){if(b.rnd){int m=plainBack(b);if(m>=0)backL(b,m);step(b);drawTurn(b);}Plan p;greedy(b,DICE,SAMP,FAR,p);if(RULE=="steprush")p.go=true;applyP(b,p);clash(b,p.go);}return !b.lost&&!foeLeft(b);}
int main(int c,char**v){initVal();RULE=v[1];int n=atoi(v[2]);uint64_t s0=atoll(v[3]);
  for(int i=4;i<c;i++){string a=v[i];if(a.rfind("PRI=",0)==0){string t=a.substr(4);size_t q=0;while(q<=t.size()){size_t e=t.find(',',q);if(e==string::npos)e=t.size();for(int k=0;k<NO;k++)if(t.substr(q,e-q)==ON[k])PRI.push_back(k);q=e+1;}}else if(a.rfind("CAREFUL=",0)==0)CAREFUL=atoi(a.c_str()+8);else if(a.rfind("CONC=",0)==0)CONC=atoi(a.c_str()+5);else if(a.rfind("SMART=",0)==0)SMART=atoi(a.c_str()+6);else setv(a);}
  int w=0,at[5]={0};double left=0;
  for(int i=0;i<n;i++){uint64_t seed=s0+i;Rng r=seeded(seed);DICE=seeded(seed*7919);Run R=fresh();quirks(R,seed);
    auto best=[&](){int j=-1,mk=-1;if(SMART&&R.q[3]==Q_MARK){int m=0;for(int k=0;k<R.n;k++)if(R.k[k]&&R.led[k]>m){m=R.led[k];mk=k;}} // 认人：老手把规矩放到没被盯上的老K 身上
      for(int k=0;k<R.n;k++)if(R.k[k]&&k!=mk&&__builtin_popcount(R.ord[k])<OMAX&&(j<0||(SMART&&wrongK(R.q[3],R.s[j])&&!wrongK(R.q[3],R.s[k]))||((!SMART||wrongK(R.q[3],R.s[j])==wrongK(R.q[3],R.s[k]))&&(__builtin_popcount(R.ord[k])>__builtin_popcount(R.ord[j])||(R.ord[k]==R.ord[j]&&R.r[k]>R.r[j])))))j=k;return j;};
    auto take=[&](Run&Q,bool must,int f){auto o=dealOrders(Q,r);if(o.empty())return false;
      if(CONC){Run S=R;R=Q;int j=best();R=S;if(j<0)return false;vector<Run>v;for(int x:o){Run z=Q;z.ord[j]|=1<<x;v.push_back(z);}if(!must)v.push_back(R);int c=CONC==2?r.n(o.size()):chooseRun(v,f,2);if(CONC==2&&!must&&r.n(2))return false;if(!must&&c==(int)v.size()-1)return false;Q=v[c];return true;}
      if(PRI.empty()){auto z=orderOptions(Q,o);if(z.empty())return false;Q=z[r.n(z.size())];return true;}
      int b=99,k=-1;for(int x:o){int z=find(PRI.begin(),PRI.end(),x)-PRI.begin();if(SMART&&badFor(R.q[3])>>x&1)z=PRI.size()+1;if(SMART&&goodFor(R.q[3])>>x&1)z=-1;if(z<b){b=z;k=x;}}if(b>=(int)PRI.size()&&!must)return false;Run S=R;R=Q;int j=best();if(j>=0)R.ord[j]|=1<<k;Q=R;R=S;return j>=0;};
    {Run q=R;take(q,true,0);R=q;}int f=0;
    for(;f<4;f++){auto fo=makeFoes(f,r);enter(R,f);Bt b;openB(b,R,fo,r,leadKing(R));if(!(RULE.rfind("step",0)==0?fightG(b):fightR(b)))break;settle(R,b);if(f==3){f=4;left+=R.n;break;}capture(R,fo,f,r,CAREFUL);
      {Run q=R;take(q,true,f+1);R=q;}for(int j=0;j<PAYN;j++){Run q=R;if(!paySome(q,COST[j]))break;if(PRI.empty()&&!CONC){if(!r.n(2)){continue;}}if(take(q,false,f+1))R=q;}}
    at[f]++;w+=f==4;}
  double p=1.0*w/n;printf("%s %d/%d %.0f%% ±%.0f | 停在 %d %d %d %d 过关剩 %.1f 张\n",RULE.c_str(),w,n,100*p,196*sqrt(p*(1-p)/n),at[0],at[1],at[2],at[3],w?left/w:0);}
