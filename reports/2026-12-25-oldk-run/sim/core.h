// 《老K别死》深度机制空跑：老K 带头冲（劲头往两边传）＋军令＋每回合派人有上限
#pragma once
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cmath>
#include <cstdint>
#include <string>
#include <vector>
#include <map>
#include <set>
#include <algorithm>
#include <functional>
using namespace std;
struct Rng{uint64_t s;uint32_t r(){s^=s<<13;s^=s>>7;s^=s<<17;return uint32_t((s*0x2545F4914F6CDD1DULL)>>33);}int n(int k){return r()%k;}double u(){return (r()&0xffffff)/16777216.0;}};
static inline Rng seeded(uint64_t a){uint64_t z=a*0x9E3779B97F4A7C15ULL+0x1234567;z=(z^(z>>30))*0xBF58476D1CE4E5B9ULL;z=(z^(z>>27))*0x94D049BB133111EBULL;z^=z>>31;Rng r{z|1};r.r();r.r();return r;}
const int L=5,MX=60,HM=24,QM=5;
// ── 能从外面改的数 ──
// 开局手牌、手里最多、是不是补满、不补满时摸几张、头回合派几个、以后派几个、一路叠几张、每几点咬一张、黑桃红桃梅花方块同花
static int HAND=8,HMAX=10,REFILL=1,DRAW=2,PL0=5,PL1=3,STACK=4,BITE=5,SP=3,HE=3,CL=2,DI=1;
static int WAVE=1,KILLSTART=1,PASSGROW=0,OMAX=3,PICKN=1,START=1,LEAD=1,FLEE=1,NEED=2,KUP=1,KINGR=13,PAYN=2,RESCUE=1; // 劲头、老K 要砍死才传、没怪的路算不算一倍、一个老K 最多几条、每场挑几条、开局几条、挂帅、梅花A 倒全跑、砍倒几个升点、老K 每砍死几个长一点（0 不长）、老K 几点、能花牌多挑几次
static int DRUM=1,DMAX=3,HOLDK=1,DM=2;static double DV=5; // 守还是冲：守一回合擂一通鼓；最多几通；守的时候老K 打不打；估值里一通鼓值多少
static int PEEK=1,WILL=0,BAN=1<<12|1<<17,TEMPER=0,LEADPICK=0; // 开局四个老K 各带一条随机的；每场挑谁打头阵
static int SAMP=300,CAND=10,ROLL=10,LM=16,PLAY=20,NORD=18;
static int NF[4]={12,13,14,11},CAPS[4]={1,3,3,0},BOSS=30;static double MEAN[4]={6,6.6,7.2,7.8},K[4]={1,1.6,2.2,3},COST[4]={8,12,16,20};
static double WX=1,X_SELF=1.5,X_SMALL=2,X_RUN=3,X_FLUSH=2,X_WOUND=2,A_HAND=1,A_DEAD=1,X_EMPTY=.5;static int DEADCAP=8,SMALLR=6,WOUND=3;static double X_SWEEP=1,X_AVG=.5,EMAX=99;static int HEALN=99,HANDCAP=3,AGAINP=1,JUMPG=1,HOLDG=0,RUNN=1,FLN=0,CHAINK=1,JUMPH=1,HEALALL=1,AGAINM=1,X_EFLAT=1; // 横扫传几成、换命那刀几成、空城最多翻几倍、回血几点、藏锋最多加几点、点兵是多派一个还是多摸一张、飞传和铁索倍数涨不涨
enum{O_STACK,O_SMALL,O_HAND,O_DEAD,O_SWEEP,O_SELF,O_HOLD,O_DRUM,O_AGAIN,O_JUMP,O_TRAIN,O_AVENGE,O_FIRST,O_HEAL,O_RUN,O_FLUSH,O_EMPTY,O_WOUND,NO};
static const char*ON[]={"抱团","小卒","藏锋","哀兵","横扫","亲征","铁索","猛冲","点兵","飞传","练兵","换命","先手","回血","连环","花团","空城","困兽"};
static const char*SN[]={"♠","♥","♣","♦"};
// ── 一局、一场 ──
struct Run{int n;short r[MX];signed char s[MX],k[MX];int ord[MX];signed char q[4];short led[MX];int gold[MX];signed char tb[4],tr[4],pz[4],tr2[4];};
static inline int room(const Run&R,int i); // q：每一场的怪是什么脾气；led：这一局带头冲过几回
// ── 脾气 ── 最后一场（QN=2 时第三场也有）的怪带一个，开局就亮给人看
enum{Q_NONE,Q_BLACK,Q_RED,Q_SMALL,Q_SETS,Q_FACE,Q_GAP,Q_DEAF,Q_CAP,Q_MARK,W_RED,W_BLACK,W_SMALL,W_BIG,W_RUN,W_FLUSH,W_STACK,W_FRESH,W_S,W_H,W_C,W_D,NQ}; // W 开头的：这一场怕什么，怕的点数算 QMUL 份
static const char*QNAME[]={"没脾气","嫌黑","嫌红","瞧不起小的","拆牌","面对面","不许空","耳背","压得住","认人","怕红","怕黑","怕小的","怕大的","怕连号","怕同花","怕抱团","怕生人","怕黑桃","怕红桃","怕梅花","怕方块"};
static int MARK=-1; // 认人：被它盯上的老K（这一局冲得最多的）
static int QN=0,QK=0,KNOW=1,FIXQ=0,QSET=(1<<NQ)-2,QBOSS=0;static double QHALF=.5,QMUL=2;static short LED0[MX]; // 有几场带脾气；这一场的；挑规矩时知不知道；固定用哪个；能抽到哪些；点数减半是不是只对梅花A 算
static void quirks(Run&R,uint64_t seed){for(int i=0;i<4;i++)R.q[i]=0;if(!QN&&!FIXQ)return;Rng z=seeded(seed*131+77);auto one=[&](int ban){if(FIXQ)return FIXQ;vector<int>ks;bool su=false;for(int k=1;k<NQ;k++)if(QSET>>k&1&&k!=ban){if(k>=W_S){if(!su)ks.push_back(W_S);su=true;}else ks.push_back(k);}int k=ks[z.n(ks.size())];return k==W_S?W_S+z.n(4):k;}; // 四门花色合起来只算一种
  R.q[3]=one(0);if(QN>1)R.q[2]=one(R.q[3]);}
static short RK[MX];static signed char SU[MX],KG[MX];static int OM[MX],KF;static double KK;
struct Bt{signed char led[MX],wh[MX],kc[MX],dk[MX],dn,h[HM],hn,c[L][4],cn[L],ly[L][4],lyn[L],qn[L],qk[L][QM],fk[L];short up[MX],pool[L],mx[L],foe[L],q[L][QM];int n,dead,rnd,more,kills,drum,xp;bool lost;}; // wh：0 牌堆 1 手里 2 场上 3 歇着 4 死 5 躺着
struct Duel{int lane,us,foe,F,mult10,add,usLeft,foeLeft;bool king,wave;int step;}; // 给人看的记录
static vector<Duel>*TRACE=nullptr;static bool REAL=false;static double TOP=0;static int WK=0;
struct Real{long turns=0,noK=0,noKav=0,wave[8]={0},kills=0,deaths=0,fights=0,kgone=0,ordLost=0,place=0,held=0,back=0,backK=0,bites=0,rnds=0,hold=0,dr[4]={0};double topF[4]={0},maxF=0;long topN[4]={0},topTurn[8]={0};};static Real RS;
static inline int room(const Run&R,int i){return OMAX-__builtin_popcount(R.ord[i]&~R.gold[i]);} // 还能再带几条
static inline bool runUp(int a,int b,int c){int x=b-a,y=c-b;return (x==1&&y==1)||(x==-1&&y==-1);}
static inline bool foeLeft(const Bt&b){for(int l=0;l<L;l++)if(b.foe[l]||b.qn[l])return true;return false;}
static inline void die(Bt&b,int c){b.wh[c]=4;b.dead++;}
static void step(Bt&b){for(int l=0;l<L;l++)if(!b.foe[l]&&b.qn[l]){b.foe[l]=b.q[l][0];b.fk[l]=b.qk[l][0];b.qn[l]--;for(int i=0;i<b.qn[l];i++){b.q[l][i]=b.q[l][i+1];b.qk[l][i]=b.qk[l][i+1];}}}
static void drawN(Bt&b,int k){for(;k>0&&b.dn&&b.hn<HMAX;k--){int c=b.dk[--b.dn];b.wh[c]=1;b.h[b.hn++]=c;}}
static void drawTurn(Bt&b){int k=REFILL?max(0,HAND-b.hn):DRAW;k+=b.more;b.more=0;drawN(b,k);}
static inline int dropH(Bt&b,int k){int c=b.h[k];b.h[k]=b.h[--b.hn];return c;}
static inline int kingAt(const Bt&b,int l){for(int i=0;i<b.cn[l];i++)if(KG[b.c[l][i]])return b.c[l][i];return -1;}
static inline bool canPut(const Bt&b,int c,int l){if(!b.cn[l])return true;if(b.cn[l]>=STACK||KG[c])return false;return !KG[b.c[l][0]]&&RK[b.c[l][0]]==RK[c];}
static inline void put(Bt&b,int k,int l){int c=dropH(b,k);if(!b.cn[l])b.pool[l]=b.mx[l]=0;b.c[l][b.cn[l]++]=c;b.wh[c]=2;int v=RK[c]+b.up[c];b.pool[l]+=v;b.mx[l]+=v;}
static inline void backL(Bt&b,int l){for(int i=0;i<b.cn[l];i++)b.wh[b.c[l][i]]=3;b.cn[l]=0;b.pool[l]=b.mx[l]=0;}
static bool bite1(Bt&b){if(b.dn){die(b,b.dk[--b.dn]);return true;}if(b.hn){int m=0;for(int i=1;i<b.hn;i++)if(RK[b.h[i]]>RK[b.h[m]])m=i;die(b,dropH(b,m));return true;}int m=-1;for(int i=0;i<b.n;i++)if(b.wh[i]==3&&(m<0||RK[i]>RK[m]))m=i;if(m>=0)die(b,m);return m>=0;}
static void clash(Bt&b,bool go=true){
  if(!DRUM)go=true;
  b.xp=0;
  int run=0,flush[4]={0},ms[L],fr=0,add0[L]={0};
  for(int l=0;l<L;l++){ms[l]=0;for(int i=0;i<b.cn[l];i++)ms[l]|=1<<SU[b.c[l][i]];}
  for(int i=0;i+2<L;i++){
    if(b.cn[i]&&b.cn[i+1]&&b.cn[i+2]){
      if(runUp(RK[b.c[i][0]],RK[b.c[i+1][0]],RK[b.c[i+2][0]]))run|=7<<i;
      int m=ms[i]&ms[i+1]&ms[i+2];for(int s=0;s<4;s++)if(m>>s&1)flush[s]|=7<<i;}
    if(b.foe[i]&&b.foe[i+1]&&b.foe[i+2]&&b.fk[i]<8&&b.fk[i+1]<8&&b.fk[i+2]<8&&runUp(lround(b.foe[i]/KK),lround(b.foe[i+1]/KK),lround(b.foe[i+2]/KK)))fr|=7<<i;}
  int rl[L],fl2[L];for(int l=0;l<L;l++)rl[l]=fl2[l]=1;
  if(RUNN)for(int d=-1;d<=1;d+=2)for(int i=0;i<L;){int j=i;while(j+1<L&&b.cn[j]&&b.cn[j+1]&&RK[b.c[j+1][0]]-RK[b.c[j][0]]==d)j++;for(int k=i;k<=j;k++)rl[k]=max(rl[k],j-i+1);i=j>i?j:i+1;}
  if(FLN)for(int s=0;s<4;s++)for(int i=0;i<L;){if(!(ms[i]>>s&1)){i++;continue;}int j=i;while(j+1<L&&ms[j+1]>>s&1)j++;for(int k=i;k<=j;k++)fl2[k]=max(fl2[k],j-i+1);i=j+1;}
  if(QK==Q_SETS){run=0;for(int s=0;s<4;s++)flush[s]=0;for(int l=0;l<L;l++)rl[l]=fl2[l]=1;}
  int anyf=flush[0]|flush[1]|flush[2]|flush[3];for(int l=0;l<L;l++)if(flush[0]>>l&1)add0[l]=SP;b.more=flush[3]?DI:0;
  int pd[L][4],pn[L];for(int l=0;l<L;l++){pn[l]=b.lyn[l];b.lyn[l]=0;for(int i=0;i<pn[l];i++)pd[l][i]=b.ly[l][i];}
  int fc[40],fl[40],nf=0,held=0,open=0;bool slain=false;for(int l=0;l<L;l++)if(b.foe[l]&&!b.cn[l])open++;
  double Mv[L];int Av[L];for(int l=0;l<L;l++){Mv[l]=1;Av[l]=0;}
  auto fall=[&](int l){for(int i=0;i<b.cn[l];i++){fc[nf]=b.c[l][i];fl[nf++]=l;}b.cn[l]=0;b.pool[l]=0;};
  auto hurt=[&](int l,double F,double d){double r=F-d;if(r<=1e-9){b.pool[l]=0;return;}b.pool[l]=max(1,min((int)b.pool[l],(int)ceil(b.pool[l]*r/F-1e-9)));};
  auto slay=[&](int l,int cv){b.kills++;if(b.fk[l]>=8)slain=true;b.foe[l]=0;if(cv>>O_AGAIN&1){if(AGAINP)b.xp++;if(!AGAINP||AGAINM)b.more++;}};
  auto duel=[&](int l,int cv,double w,bool king,int st)->double{ // 打一路，返回多出来的力气；-1 没砍死
    if(QK==Q_CAP)w=min(w,3.0);held|=1<<l;int n=b.cn[l];double M=w;
    if(cv>>O_STACK&1&&n>1)M*=n;if(cv>>O_SMALL&1&&!king&&RK[b.c[l][0]]<=SMALLR)M*=X_SMALL;if(cv>>O_RUN&1){if(RUNN)M*=rl[l];else if(run>>l&1)M*=X_RUN;}if(cv>>O_FLUSH&1){if(FLN)M*=max(1,fl2[l]-FLN+1);else if(anyf>>l&1)M*=X_FLUSH;}
    if(cv>>O_SELF&1&&king)M*=X_SELF;if(cv>>O_EMPTY&1)M*=X_EFLAT?(open?1+X_EMPTY:1):min(EMAX,1+open*X_EMPTY);if(cv>>O_WOUND&1&&b.pool[l]<=WOUND)M*=X_WOUND;
    int A=add0[l];if(cv>>O_HAND&1)A+=min(HANDCAP,int(b.hn*A_HAND));if(cv>>O_DEAD&1)A+=min(DEADCAP,int(b.dead*A_DEAD));Mv[l]=M;Av[l]=A;
    int p0=b.pool[l];double pq=p0;if(QK&&QK<=Q_SMALL&&(!QBOSS||b.fk[l]>=8)){int bad=0;for(int i=0;i<n;i++){int x=b.c[l][i];bad+=QK==Q_BLACK?(SU[x]==0||SU[x]==2):QK==Q_RED?(SU[x]==1||SU[x]==3):(!KG[x]&&RK[x]<=6);}pq=p0*(1-(1-QHALF)*bad/n);}else if(QK>=W_RED&&(!QBOSS||b.fk[l]>=8)){int g=0;for(int i=0;i<n;i++){int x=b.c[l][i];g+=QK>=W_S?SU[x]==QK-W_S:QK==W_RED?(SU[x]==1||SU[x]==3):QK==W_BLACK?(SU[x]==0||SU[x]==2):QK==W_SMALL?(!KG[x]&&RK[x]<=6):QK==W_BIG?(!KG[x]&&RK[x]>=7):QK==W_RUN?(run>>l&1):QK==W_FLUSH?(anyf>>l&1):QK==W_STACK?n>1:(KG[x]&&!LED0[x]);}pq=p0*(1+(QMUL-1)*g/n);}double F=(pq+A)*M,E=b.foe[l],F0=F,E0=E;bool us=(run>>l&1)||(cv>>O_FIRST&1),en=(b.fk[l]&7)==1||(fr>>l&1);
    double cut=(flush[2]>>l&1)?CL*KK:0;auto hit=[&](double e){return max(1.0,e-cut);};
    if(us&&!en){E-=F;if(E>1e-9)F-=hit(E);}else if(en&&!us){F-=hit(E);if(F>1e-9)E-=F;}else{E-=F;F-=hit(E0);}
    if(F<=1e-9&&(cv>>O_AVENGE&1))E-=F0*X_AVG;
    bool ok=E<=1e-9;if(REAL){TOP=max(TOP,F0);if(ok&&w>1)WK++;}
    if(ok){for(int i=0;i<n;i++){b.kc[b.c[l][i]]++;if(cv>>O_TRAIN&1)b.up[b.c[l][i]]++;}slay(l,cv);}else b.foe[l]=max(1,(int)ceil(E-1e-9));
    int tr=(ok&&(cv>>O_TRAIN&1))?n:0;
    if(F<=1e-9){b.pool[l]=0;fall(l);}else{hurt(l,F0,F0-F);if(tr){b.pool[l]+=tr;b.mx[l]+=tr;}if(cv>>O_HEAL&1)b.pool[l]=min((int)b.mx[l],b.pool[l]+HEALN);}
    if(TRACE)TRACE->push_back({l,p0,(int)E0,(int)lround(F0),(int)lround(M*10),A,(int)b.pool[l],(int)b.foe[l],king,w>1,st});
    return ok?max(0.0,F0-E0):-1;};
  bool done[L]={0};struct Wv{int at,dir,s,cv;double carry;bool on;};Wv w[12];int nw=0,ks[L];for(int l=0;l<L;l++)ks[l]=kingAt(b,l);
  bool anyK=false;for(int l=0;l<L;l++)anyK|=ks[l]>=0&&ks[l]!=MARK;if(!anyK)go=false;if(QK==Q_GAP&&open)go=false;const int QMASK=QK==Q_FACE?~(1<<O_SWEEP|1<<O_AVENGE|1<<O_JUMP):~0;int D0=DRUM&&go?b.drum*DM:0;
  if(WAVE&&go){
    for(int l=0;l<L;l++)if(ks[l]>=0){if(ks[l]==MARK){if(b.foe[l])duel(l,0,1,true,8);done[l]=true;continue;}b.led[ks[l]]++;int cv=OM[ks[l]]&QMASK;double c=0;bool ok=!KILLSTART;if(b.foe[l]){c=duel(l,cv,1+D0*WX,true,0);ok=c>=0;}done[l]=true;
      if(ok||(!CHAINK&&cv>>O_HOLD&1&&b.fk[l]>=0&&(held>>l&1))){int s0=(ok||HOLDG?1:0)+(cv>>O_DRUM&1)+D0;if(!(cv>>O_SWEEP&1)||c<0)c=0;c*=X_SWEEP;w[nw++]={l,-1,s0,cv,c,true};w[nw++]={l,1,s0,cv,c,true};}}
    for(int t=1;t<L;t++){
      int cv[L]={0};double m[L]={0},ca[L]={0};bool hit[L]={0};
      for(int i=0;i<nw;i++)if(w[i].on){int l=w[i].at+=w[i].dir;if(l<0||l>=L){w[i].on=false;continue;}if(done[l]){if(ks[l]>=0||held>>l&1)w[i].on=false;continue;}hit[l]=true;cv[l]|=w[i].cv;m[l]+=w[i].s;ca[l]+=w[i].carry;}
      for(int l=0;l<L;l++)if(hit[l]){done[l]=true;bool grow=PASSGROW,go=true;double c=0;
        if(b.foe[l]&&ca[l]>0){double e=b.foe[l]-ca[l];if(TRACE)TRACE->push_back({l,0,(int)b.foe[l],(int)lround(ca[l]),0,0,(int)b.pool[l],max(0,(int)ceil(e-1e-9)),false,true,t});if(e<=1e-9){slay(l,cv[l]);held|=1<<l;c=-e;grow=true;if(REAL)WK++;}else b.foe[l]=max(1,(int)ceil(e-1e-9));}
        if(b.foe[l]){if(b.cn[l]){c=duel(l,cv[l],1+m[l]*WX,false,t);grow=c>=0;go=grow||(cv[l]>>O_HOLD&1);if(go&&(HOLDG||CHAINK))grow=true;if(c<0)c=0;}else{go=cv[l]>>O_JUMP&1;grow=go&&JUMPG;if(go&&JUMPH)held|=1<<l;}}
        for(int i=0;i<nw;i++)if(w[i].on&&w[i].at==l){if(!go)w[i].on=false;else{if(grow)w[i].s++;w[i].carry=(w[i].cv>>O_SWEEP&1)?c*X_SWEEP:0;}}
      }
    }
  }
  for(int l=0;l<L;l++)if(!done[l]&&b.foe[l]&&b.cn[l])duel(l,0,1,false,8);
  if(HEALALL&&WAVE&&go){bool h=false;for(int l=0;l<L;l++)h|=ks[l]>=0&&OM[ks[l]]>>O_HEAL&1&&b.cn[l];if(h)for(int l=0;l<L;l++)if(b.cn[l])b.pool[l]=b.mx[l];}
  if(DRUM)b.drum=go||QK==Q_DEAF?0:min(DMAX,b.drum+1);
  if(slain&&FLEE)for(int l=0;l<L;l++)b.foe[l]=b.qn[l]=0;
  for(int l=0;l<L;l++)if(b.foe[l]&&(b.fk[l]&7)==2)for(int j=l-1;j<=l+1;j+=2)if(j>=0&&j<L&&b.cn[j]){double F=(b.pool[j]+Av[j])*Mv[j];hurt(j,F,2*KK);if(!b.pool[j])fall(j);}
  for(int l=0;l<L;l++)if(flush[1]>>l&1&&b.cn[l])b.pool[l]=min((int)b.mx[l],b.pool[l]+HE);
  for(int i=0;i<nf;i++){int c=fc[i],l=fl[i];if(KG[c]){b.wh[c]=5;b.ly[l][b.lyn[l]++]=c;}else die(b,c);}
  for(int l=0;l<L;l++)if(b.foe[l]&&!(held>>l&1)){int t=(int)ceil(b.foe[l]/(BITE*KK)-1e-9);while(t>0&&bite1(b)){t--;if(REAL)RS.bites++;}
    if(b.fk[l]<8)b.foe[l]=0;else if(t){int m=-1;for(int j=0;j<L;j++)if(b.cn[j]&&(m<0||b.pool[j]>b.pool[m]))m=j;if(m>=0){for(int i=0;i<b.cn[m];i++)die(b,b.c[m][i]);b.cn[m]=0;b.pool[m]=0;}}}
  bool won=!foeLeft(b);
  for(int l=0;l<L;l++)for(int i=0;i<pn[l];i++){int x=pd[l][i];bool by=false;if(RESCUE)for(int q=0;q<b.cn[l];q++)by|=SU[b.c[l][q]]==SU[x];if(by&&b.hn<HM){b.wh[x]=1;b.h[b.hn++]=x;}else if(won||by)b.wh[x]=3;else die(b,x);}
  if(won)for(int l=0;l<L;l++){for(int i=0;i<b.lyn[l];i++)b.wh[b.ly[l][i]]=3;b.lyn[l]=0;}
  bool kg=false;for(int i=0;i<b.n;i++)kg|=KG[i]&&b.wh[i]!=4;if(!kg)b.lost=true;b.rnd++;
}
// ── 估值 ──
static double VAL[32];static const double KV[]={-400,0,45,75,97,112};static double OV=14,KP=2; // 一条军令、老K 每长一点值多少
static int ups(const Bt&b,int i){if(KG[i])return b.up[i]+(KUP?b.kc[i]/KUP:0);int r=RK[i];if(r>=12)return 0;return min(12-r,b.up[i]+max(0,b.kc[i]-NEED+1));}
static double army(const Bt&b){double v=0;int k=0,lie=0;for(int i=0;i<b.n;i++){int w=b.wh[i];if(w==4)continue;if(KG[i]){k++;if(w==5)lie++;v+=(OV*__builtin_popcount(OM[i])+KP*(RK[i]-KINGR+ups(b,i)))*(w==5?.5:1);}else v+=VAL[min(31,RK[i]+ups(b,i))]+(b.kc[i]&&b.kc[i]<NEED&&w==2?.4:0);}return v+KV[min(k,5)]-(lie?.5*(KV[min(k,5)]-KV[max(0,k-lie)]):0);}
struct Care{double foe,own;};static Care FAR{.5,.2},KILLC{1,0};
static double score(const Bt&b,const Care&c){if(b.lost)return -1e5;double v=army(b),e=0;for(int l=0;l<L;l++){if(b.foe[l])e+=b.foe[l];for(int i=0;i<b.qn[l];i++)e+=b.q[l][i];if(b.cn[l])v+=c.own*.7*b.pool[l];}for(int i=0;i<b.hn;i++)v+=c.own*RK[b.h[i]];return v-c.foe*e/KK;}
// ── 随手摆 ──
struct Plan{int n;signed char c[12],l[12];bool go=true;};
static int limitOf(const Bt&b){return b.rnd?PL1+b.xp:PL0;}
static void wild(Bt&b,Rng&r,int care,Plan&p){
  p.n=0;p.go=true;int cap=limitOf(b);if(!b.hn||!cap)return;auto go=[&](int k,int l){p.c[p.n]=b.h[k];p.l[p.n++]=l;put(b,k,l);};
  if(care)for(int l=0;l<L&&p.n<cap;l++)if(b.lyn[l]&&!b.cn[l]&&r.n(4)){int m=-1;for(int i=0;i<b.hn;i++)if(SU[b.h[i]]==SU[b.ly[l][0]]&&(m<0||r.n(2)))m=i;if(m>=0)go(m,l);}
  if(!b.hn)return;int want=care?min(cap,p.n+1+r.n(cap)):r.n(cap+1);if(care&&r.n(3))want=cap;
  if(care&&p.n<want){bool on=false;for(int l=0;l<L;l++)on|=kingAt(b,l)>=0;if(!on||r.n(3)==0){int m=-1,q=0;for(int i=0;i<b.hn;i++)if(KG[b.h[i]]&&r.n(++q)==0)m=i;if(m>=0&&r.n(5)){int cs[L],z=0;int v=RK[b.h[m]]*((OM[b.h[m]]>>O_SELF&1)?2:1);for(int j=0;j<L;j++)if(b.foe[j]&&!b.cn[j]&&b.foe[j]<=v)cs[z++]=j;if(z)go(m,cs[r.n(z)]);}}}
  if(care&&p.n<want&&b.hn&&r.n(3)==0){int c0=b.h[r.n(b.hn)],l=r.n(L);if(!KG[c0])for(int i=b.hn-1;i>=0&&p.n<want;i--)if(RK[b.h[i]]==RK[c0]&&canPut(b,b.h[i],l))go(i,l);}
  for(int t=0;p.n<want&&b.hn&&t<40;t++){int k=r.n(b.hn),c=b.h[k],l;
    if(care&&r.n(10)<6){int cs[L],m=0;for(int j=0;j<L;j++)if(b.foe[j]&&canPut(b,c,j)&&(!b.cn[j]||b.pool[j]<=b.foe[j]))cs[m++]=j;l=m?cs[r.n(m)]:r.n(L);}else l=r.n(L);
    if(canPut(b,c,l))go(k,l);}
}
static void applyP(Bt&b,const Plan&p){for(int i=0;i<p.n;i++)for(int k=0;k<b.hn;k++)if(b.h[k]==p.c[i]){if(canPut(b,p.c[i],p.l[i]))put(b,k,p.l[i]);break;}}
static bool goes(const Bt&b,const Plan&p){if(!p.go)return false;for(int l=0;l<L;l++)if(kingAt(b,l)>=0)return true;for(int i=0;i<p.n;i++)if(KG[p.c[i]])return true;return false;} // 场上没老K，喊冲也只是稳
static double greedy(const Bt&b,Rng&r,int M,const Care&c,Plan&best,vector<pair<double,Plan>>*all=nullptr){double bv=-1e18;best.n=0;best.go=true;for(int k=0;k<M;k++){Bt q=b;Plan p;wild(q,r,1,p);int m=DRUM?2:1;for(int g=0;g<m;g++){Bt z=q;p.go=!g;clash(z,p.go);double v=score(z,c)+(DRUM&&foeLeft(z)?DV*z.drum:0);if(all)all->push_back({v,p});if(v>bv){bv=v;best=p;}}}return bv;}
// 只看平均：下一个平均来多大，明摆着活不过的里头撤最值钱的一路
static int plainBack(const Bt&b){double t=0;int k=0;for(int l=0;l<L;l++)for(int i=0;i<b.qn[l];i++)if(b.qk[l][i]<8){t+=b.q[l][i];k++;}double mean=k?t/k:0;int best=-1;double bv=0;
  for(int l=0;l<L;l++){if(!b.cn[l])continue;double nx=b.foe[l]?b.foe[l]:!b.qn[l]?0:(PEEK||b.qk[l][0]>=8)?b.q[l][0]:mean;if(!nx||b.pool[l]>nx)continue;double v=0;for(int i=0;i<b.cn[l];i++){int c=b.c[l][i];v+=KG[c]?30+OV*__builtin_popcount(OM[c]):VAL[min(31,(int)RK[c])];}if(v>bv){bv=v;best=l;}}return best;}
static void hide(Bt&b,Rng&r){int po[40],k=0;for(int l=0;l<L;l++)for(int i=PEEK;i<b.qn[l];i++)if(b.qk[l][i]<8)po[k++]=l*8+i;for(int i=k-1;i>0;i--){int j=r.n(i+1);swap(b.q[po[i]>>3][po[i]&7],b.q[po[j]>>3][po[j]&7]);swap(b.qk[po[i]>>3][po[i]&7],b.qk[po[j]>>3][po[j]&7]);}for(int i=b.dn-1;i>0;i--)swap(b.dk[i],b.dk[r.n(i+1)]);}
static double playOut(Bt&b,Rng&r){Plan p;for(int g=0;g<18&&!b.lost&&foeLeft(b);g++){if(b.rnd){int m=plainBack(b);if(m>=0)backL(b,m);step(b);drawTurn(b);}greedy(b,r,LM,FAR,p);applyP(b,p);clash(b,p.go);}return b.lost||foeLeft(b)?-400:army(b);}
static Rng DICE{1};
static vector<Plan> shortlist(const Bt&b,int samp,int cand,Rng&r){vector<pair<double,Plan>>all;Plan t;greedy(b,r,samp,FAR,t,&all);sort(all.begin(),all.end(),[](auto&a,auto&c){return a.first>c.first;});vector<Plan>pk;double last=1e18;for(auto&x:all)if((int)pk.size()<cand&&fabs(x.first-last)>1e-9){last=x.first;pk.push_back(x.second);}if(DRUM){bool h=false,g=false;for(auto&x:pk){h|=!x.go;g|=x.go;}for(auto&x:all)if((!h&&!x.second.go)||(!g&&x.second.go)){pk.push_back(x.second);(x.second.go?g:h)=true;}}Plan none;none.n=0;none.go=true;pk.push_back(none);if(DRUM){none.go=false;pk.push_back(none);}return pk;}
static Plan think(const Bt&b){auto pk=shortlist(b,SAMP,CAND,DICE);vector<double>s(pk.size());for(int k=0;k<ROLL;k++){uint64_t z=DICE.r();for(size_t i=0;i<pk.size();i++){Rng r=seeded(z);Bt q=b;hide(q,r);applyP(q,pk[i]);clash(q,pk[i].go);s[i]+=playOut(q,r);}}return pk[max_element(s.begin(),s.end())-s.begin()];}
static int thinkBack(const Bt&b){vector<int>o{-1};for(int l=0;l<L;l++)if(b.cn[l]&&(b.foe[l]||b.qn[l]))o.push_back(l);if(o.size()<2)return -1;vector<double>s(o.size());for(int k=0;k<8;k++){uint64_t z=DICE.r();for(size_t i=0;i<o.size();i++){Rng r=seeded(z);Bt q=b;hide(q,r);if(o[i]>=0)backL(q,o[i]);step(q);drawTurn(q);Plan p;greedy(q,r,24,FAR,p);applyP(q,p);clash(q,p.go);s[i]+=playOut(q,r);}}return o[max_element(s.begin(),s.end())-s.begin()];}
// ── 怪、开场 ──
struct Foe{short f;signed char k,pts,su;};
// ── 挑下一桌 ── 几种桌子：来的怪多几成、大几成；赢了多给什么
enum{T_EVEN,T_SOFT,T_MANY,T_BIG,T_HARD,NT};static const char*TN[]={"平常","软桌","人海","大个子","硬桌"};
static double TC[NT]={1,1,1.5,.65,1},TP[NT]={1,.93,.80,1.33,1.05},TPR[NT]={1,.93,.80,1.33,1.05};static bool ROLLING=false;
static vector<Foe> makeFoes(int f,Rng&r,int tb=0){vector<Foe>v;int nf=min(L*QM,(int)lround(NF[f]*TC[tb]));for(int i=0;i<nf;i++){int p=max(2,min(13,(int)lround(MEAN[f]+(r.u()+r.u()-1)*4.5)));v.push_back({(short)max(1l,lround(p*K[f]*(ROLLING?TPR:TP)[tb])),(signed char)(r.n(100)<8?1+r.n(2):0),(signed char)p,(signed char)r.n(4)});}for(int i=(int)v.size()-1;i>0;i--)swap(v[i],v[r.n(i+1)]);if(f==3)v.insert(v.begin()+min<size_t>(7,v.size()),Foe{(short)lround(BOSS*K[f]),10,13,2});return v;}
static void enter(const Run&R,int f){KF=f;KK=K[f];QK=R.q[f];for(int i=0;i<R.n;i++)LED0[i]=R.led[i];MARK=-1;if(QK==Q_MARK){int m=0;for(int i=0;i<R.n;i++)if(R.k[i]&&R.led[i]>m){m=R.led[i];MARK=i;}}for(int i=0;i<R.n;i++){RK[i]=R.r[i];SU[i]=R.s[i];KG[i]=R.k[i];OM[i]=R.ord[i];}}
static double kingWorth(const Run&R,int i){return OV*__builtin_popcount(R.ord[i])+KP*(R.r[i]-KINGR);}
static double leadWorth(const Run&R,int i){double v=kingWorth(R,i);if(i==MARK)v-=1000;if((QK==Q_BLACK&&(R.s[i]==0||R.s[i]==2))||(QK==Q_RED&&(R.s[i]==1||R.s[i]==3))||(QK==W_RED&&(R.s[i]==0||R.s[i]==2))||(QK==W_BLACK&&(R.s[i]==1||R.s[i]==3))||(QK==W_FRESH&&R.led[i])||(QK>=W_S&&R.s[i]!=QK-W_S))v-=20;return v;} // 打头阵的：规矩多的先上；被盯上的不派，颜色犯冲的往后排
static int leadKing(const Run&R){int b=-1;for(int i=0;i<R.n;i++)if(R.k[i]&&(b<0||leadWorth(R,i)>leadWorth(R,b)))b=i;return b;}
static void openB(Bt&b,const Run&R,const vector<Foe>&fo,Rng&r,int lead){memset(&b,0,sizeof b);b.n=R.n;int ids[MX];for(int i=0;i<R.n;i++)ids[i]=i;for(int i=R.n-1;i>0;i--)swap(ids[i],ids[r.n(i+1)]);for(int i=0;i<R.n;i++)if(!(LEAD&&ids[i]==lead))b.dk[b.dn++]=ids[i];if(LEAD&&lead>=0){b.wh[lead]=1;b.h[b.hn++]=lead;}drawN(b,HAND-b.hn);for(size_t i=0;i<fo.size();i++){int l=i%L;b.q[l][b.qn[l]]=fo[i].f;b.qk[l][b.qn[l]++]=fo[i].k;}step(b);}
struct Pol{int fight,build;bool all=false,noKing=false;int tb=0,go=0;}; // 1 瞎摆 2 只顾杀 3 看一步 4 往后想；养法 0 瞎选 1 细选；tb 撤牌也往后想
typedef void(*Watch)(const Bt&,const Plan&,int);static Watch WATCH=nullptr;
static bool fightOn(Bt&b,const Pol&P){
  for(int g=0;g<18&&!b.lost&&foeLeft(b);g++){
    if(b.rnd){int m;if(P.fight==1){m=DICE.n(L);if(!b.cn[m]||DICE.n(2))m=-1;}else if(P.fight==4||P.tb==1)m=thinkBack(b);else if(P.tb==2)m=-1;else m=plainBack(b);if(m>=0){RS.back++;RS.backK+=kingAt(b,m)>=0;backL(b,m);}step(b);drawTurn(b);}
    Plan p;if(P.fight==1){Bt q=b;wild(q,DICE,0,p);p.go=!DRUM||DICE.n(2);}else if(P.fight==4)p=think(b);else greedy(b,DICE,SAMP,P.fight==2?KILLC:FAR,p);
    if(P.noKing){int j=0;for(int i=0;i<p.n;i++)if(!KG[p.c[i]]){p.c[j]=p.c[i];p.l[j++]=p.l[i];}p.n=j;}
    if(WATCH)WATCH(b,p,P.fight);
    RS.place+=p.n;applyP(b,p);if(P.all)for(int t=0,left=limitOf(b)-p.n;left>0&&b.hn&&t<60;t++){int k=DICE.n(b.hn),l=DICE.n(L);if(canPut(b,b.h[k],l)){put(b,k,l);left--;}}
    RS.held+=b.hn;bool st=false,av=false;for(int i=0;i<b.n;i++)if(KG[i]){st|=b.wh[i]==2;av|=b.wh[i]==1||b.wh[i]==2;}RS.turns++;RS.noK+=!st;RS.noKav+=!av;
    int k0=b.kills,d0=b.dead;TOP=0;WK=0;if(P.go==1)p.go=true;else if(P.go==2)p.go=b.drum>=1;else if(P.go==3)p.go=b.drum>=2;else if(P.go==4)p.go=DICE.n(2);{bool g=false;for(int l=0;l<L;l++)g|=kingAt(b,l)>=0;g&=p.go;RS.hold+=!g;RS.dr[min(3,b.drum)]+=g;}REAL=true;clash(b,p.go);REAL=false;RS.wave[min(7,WK)]++;RS.kills+=b.kills-k0;RS.deaths+=b.dead-d0;RS.topF[KF]+=TOP;RS.topN[KF]++;RS.maxF=max(RS.maxF,TOP);}
  RS.rnds+=b.rnd;return !b.lost&&!foeLeft(b);
}
static void settle(Run&R,const Bt&b,bool real=false){Run q=R;q.n=0;int will=0;if(real)RS.fights++;for(int i=0;i<R.n;i++){if(b.wh[i]==4){if(WILL&&R.k[i]&&R.ord[i])will|=1<<(8*sizeof(int)-1-__builtin_clz(R.ord[i]));if(real&&R.k[i]){RS.kgone++;RS.ordLost+=__builtin_popcount(R.ord[i]);}continue;}q.r[q.n]=R.r[i]+ups(b,i);q.k[q.n]=R.k[i];q.ord[q.n]=R.ord[i];q.led[q.n]=R.led[i]+b.led[i];q.gold[q.n]=R.gold[i];q.s[q.n++]=R.s[i];}for(int k=0;k<NO;k++)if(will>>k&1){int j=-1;for(int i=0;i<q.n;i++)if(q.k[i]&&__builtin_popcount(q.ord[i])<OMAX&&(j<0||__builtin_popcount(q.ord[i])>__builtin_popcount(q.ord[j])))j=i;if(j>=0)q.ord[j]|=1<<k;}R=q;}
static double runVal(const Run&R){double v=0;int k=0;for(int i=0;i<R.n;i++){if(R.k[i]){k++;v+=kingWorth(R,i);}else v+=VAL[min(31,(int)R.r[i])];}return v+KV[min(k,5)];}
static function<void(Run&,int,Rng&)>AFTER; // 试打时每打完一场顺手把该拿的拿了
static double future(Run R,int f,int fights,uint64_t z){struct G{bool o;G():o(ROLLING){ROLLING=true;}~G(){ROLLING=o;}}g_;if(!KNOW)for(int i=0;i<4;i++)R.q[i]=0;Rng r=seeded(z);for(int q=0;q<fights&&f<4;q++,f++){auto fo=makeFoes(f,r,R.tb[f]);enter(R,f);Bt b;openB(b,R,fo,r,leadKing(R));double v=playOut(b,r);if(v<=-400)return -300+20*q;settle(R,b);if(AFTER&&f<3)AFTER(R,f,r);}return runVal(R);}
static int PLM=0,PF=2; // 挑规矩时替身想多细（0＝和平时一样）、往后看几场
static double KROLL[4]={0,0,0,0};static int HALV=0; // 试打时怪用几倍（替身笨，怪太壮就全输，分不出好坏）；HALV：先粗试一轮，留下一半再细试
static int chooseRun(const vector<Run>&o,int f,int fights){if(o.size()<2)return 0;int lm0=LM;double k0[4];memcpy(k0,K,sizeof K);if(KROLL[0])memcpy(K,KROLL,sizeof K);if(PLM)LM=PLM;if(PF!=2)fights=PF;vector<double>s(o.size());int res;
  if(!HALV){for(int k=0;k<PLAY;k++){uint64_t z=DICE.r();for(size_t i=0;i<o.size();i++)s[i]+=future(o[i],f,fights,z);}res=max_element(s.begin(),s.end())-s.begin();}
  else{vector<int>a(o.size());for(size_t i=0;i<a.size();i++)a[i]=i;for(int per=max(8,PLAY/3);a.size()>1;per*=2){for(int k=0;k<per;k++){uint64_t z=DICE.r();for(int i:a)s[i]+=future(o[i],f,fights,z);}sort(a.begin(),a.end(),[&](int x,int y){return s[x]>s[y];});a.resize(a.size()==2?1:(a.size()+1)/2);}res=a[0];}
  LM=lm0;memcpy(K,k0,sizeof K);return res;}
static Run fresh(){Run R;memset(&R,0,sizeof R);for(int s=0;s<4;s++){R.r[R.n]=KINGR;R.k[R.n]=1;R.s[R.n++]=s;for(int r=2;r<=6;r++){R.r[R.n]=r;R.s[R.n++]=s;}}return R;}
static int owned(const Run&R){int m=0;for(int i=0;i<R.n;i++)m|=R.ord[i];return m;}
static vector<int> dealOrders(const Run&R,Rng&r,int ban=0){int have=owned(R)|ban|BAN;vector<int>o;for(int t=0;t<199&&o.size()<3;t++){int k=r.n(NORD);if(have>>k&1)continue;have|=1<<k;o.push_back(k);}return o;}
static vector<Run> orderOptions(const Run&R,const vector<int>&o){vector<Run>v;for(int k:o)for(int j=0;j<R.n;j++)if(R.k[j]&&__builtin_popcount(R.ord[j])<OMAX){Run q=R;q.ord[j]|=1<<k;v.push_back(q);}return v;}
static int pickLead(const Run&R,int f,const vector<Foe>&fo,Rng r0,int build){int b=leadKing(R);if(!LEADPICK)return b;vector<int>ks;for(int i=0;i<R.n;i++)if(R.k[i])ks.push_back(i);if(ks.empty())return -1;if(!build)return ks[DICE.n(ks.size())];
  vector<double>s(ks.size());for(int k=0;k<PLAY;k++){uint64_t z=DICE.r();for(size_t i=0;i<ks.size();i++){Rng r=seeded(z);Bt q;openB(q,R,fo,r,ks[i]);hide(q,r);s[i]+=playOut(q,r);}}(void)f;(void)r0;return ks[max_element(s.begin(),s.end())-s.begin()];}
static void tempers(Run&R,Rng&r){int used=owned(R)|BAN;for(int i=0;i<R.n;i++)if(R.k[i]){int k;do k=r.n(NORD);while(used>>k&1);used|=1<<k;R.ord[i]|=1<<k;}}
static void giveOrder(Run&R,int f,Rng&r,int build){auto v=orderOptions(R,dealOrders(R,r));if(v.empty())return;R=build?v[chooseRun(v,f,2)]:v[DICE.n(v.size())];}
static bool paySome(Run&R,double cost){vector<pair<double,int>>c;for(int i=0;i<R.n;i++)if(!R.k[i])c.push_back({VAL[min(31,(int)R.r[i])],i});sort(c.begin(),c.end());set<int>use;double s=0;for(auto&x:c)if(s<cost){use.insert(x.second);s+=R.r[x.second];}if(s<cost)return false;Run q=R;q.n=0;for(int i=0;i<R.n;i++)if(!use.count(i)){q.r[q.n]=R.r[i];q.k[q.n]=R.k[i];q.ord[q.n]=R.ord[i];q.led[q.n]=R.led[i];q.gold[q.n]=R.gold[i];q.s[q.n++]=R.s[i];}R=q;return true;}
static void capture(Run&R,vector<Foe>fo,int f,Rng&r,int build){fo.erase(remove_if(fo.begin(),fo.end(),[](Foe&x){return x.k>=8;}),fo.end());int n=CAPS[f]+(CAPS[f]&&R.n<12);for(int t=0;t<n&&!fo.empty();t++){for(int i=(int)fo.size()-1;i>0;i--)swap(fo[i],fo[r.n(i+1)]);int m=min<size_t>(3,fo.size());vector<Run>v;for(int i=0;i<m;i++){Run q=R;if(q.n<MX){q.r[q.n]=min(12,(int)fo[i].pts);q.k[q.n]=0;q.ord[q.n]=0;q.led[q.n]=0;q.gold[q.n]=0;q.s[q.n++]=fo[i].su;}v.push_back(q);}int c=build?chooseRun(v,f+1,2):DICE.n(m);R=v[c];fo.erase(fo.begin()+c);}}
struct Out{int f;bool won;int n;Run R;int had[4];};
static int FORCE[8],NFORCE=0,SPREAD=0;
typedef void(*Between)(const Run&,int,const vector<int>&);static Between BETWEEN=nullptr;
static Out playRun(uint64_t seed,const Pol&P){Rng r=seeded(seed);DICE=seeded(seed*7919+P.fight*31+P.build);Run R=fresh();quirks(R,seed);int given=0;Out o;memset(&o,0,sizeof o);
  auto note=[&](){for(int i=0;i<R.n;i++)if(R.k[i])o.had[(int)R.s[i]]|=R.ord[i];};
  auto force=[&](){if(given>=NFORCE)return;int ks[8],n=0;for(int i=0;i<R.n;i++)if(R.k[i])ks[n++]=i;if(!n)return;int j=-1;for(int i=0;i<n;i++){int c=__builtin_popcount(R.ord[ks[i]]);if(c>=OMAX)continue;if(j<0||(SPREAD?c<__builtin_popcount(R.ord[j]):c>__builtin_popcount(R.ord[j])))j=ks[i];}if(j>=0)R.ord[j]|=1<<FORCE[given++];};
  if(NFORCE){for(int i=0;i<START;i++)force();}else{if(TEMPER)tempers(R,r);for(int i=0;i<START;i++)giveOrder(R,0,r,P.build);}note();
  for(int f=0;f<4;f++){auto fo=makeFoes(f,r);enter(R,f);Bt b;openB(b,R,fo,r,pickLead(R,f,fo,r,P.build));o.f=f;o.R=R;if(!fightOn(b,P))return o;settle(R,b,true);if(f==3){o.f=4;o.won=true;o.n=R.n;o.R=R;return o;}
    capture(R,fo,f,r,P.build);if(NFORCE){for(int i=0;i<PICKN;i++)force();}else{for(int i=0;i<PICKN;i++)giveOrder(R,f+1,r,P.build);
      for(int i=0;i<PAYN;i++){Run q=R;if(!paySome(q,COST[min(3,i)]))break;auto v=orderOptions(q,dealOrders(q,r));if(v.empty())break;if(!P.build){if(DICE.n(2))R=v[DICE.n(v.size())];continue;}v.push_back(R);int c=chooseRun(v,f+1,2);if(c==(int)v.size()-1)break;R=v[c];}}note();}
  return o;}
static void initVal(){for(int r=0;r<32;r++)VAL[r]=pow(min(r,14),1.6)/5+(r>=12?6:r==11?2.5:0);}
static void setv(const string&a){auto p=a.find('=');if(p==string::npos){fprintf(stderr,"? %s\n",a.c_str());exit(1);}string k=a.substr(0,p),v=a.substr(p+1);double d=atof(v.c_str());auto arr=[&](auto*t){int i=0;size_t q=0;while(q<=v.size()&&i<4){size_t e=v.find(',',q);if(e==string::npos)e=v.size();t[i++]=atof(v.substr(q,e-q).c_str());q=e+1;}};
#define V(x) if(k==#x){x=d;return;}
  V(DRUM)V(DM)V(DMAX)V(HOLDK)V(DV)V(PEEK)V(WILL)V(TEMPER)V(LEADPICK)V(HAND)V(HMAX)V(REFILL)V(DRAW)V(PL0)V(PL1)V(STACK)V(BITE)V(SP)V(HE)V(CL)V(DI)V(WAVE)V(KILLSTART)V(PASSGROW)V(OMAX)V(PICKN)V(START)V(LEAD)V(FLEE)V(NEED)V(KUP)V(KINGR)V(PAYN)V(RESCUE)V(SAMP)V(CAND)V(ROLL)V(LM)V(PLAY)V(NORD)V(BOSS)V(WX)V(X_SELF)V(X_SMALL)V(X_RUN)V(X_FLUSH)V(X_WOUND)V(A_HAND)V(A_DEAD)V(X_EMPTY)V(DEADCAP)V(SMALLR)V(WOUND)V(X_SWEEP)V(X_AVG)V(EMAX)V(HEALN)V(HANDCAP)V(AGAINP)V(JUMPG)V(HOLDG)V(RUNN)V(FLN)V(CHAINK)V(JUMPH)V(HEALALL)V(AGAINM)V(X_EFLAT)V(PLM)V(PF)V(OV)V(KP)V(SPREAD)V(QN)V(KNOW)V(QHALF)V(QMUL)V(QBOSS)V(HALV)
  if(k=="FOE"){FAR.foe=d;return;}if(k=="OWN"){FAR.own=d;return;}
  if(k=="NF"){arr(NF);return;}if(k=="CAPS"){arr(CAPS);return;}if(k=="MEAN"){arr(MEAN);return;}if(k=="K"){arr(K);return;}if(k=="KROLL"){arr(KROLL);return;}if(k=="COST"){arr(COST);return;}
  if(k=="FIXQ"){for(int i=0;i<NQ;i++)if(v==QNAME[i])FIXQ=i;if(!FIXQ)FIXQ=atoi(v.c_str());return;}
  if(k=="QSET"){QSET=0;size_t q=0;while(q<=v.size()){size_t e=v.find(',',q);if(e==string::npos)e=v.size();for(int i=0;i<NQ;i++)if(v.substr(q,e-q)==QNAME[i])QSET|=1<<i;q=e+1;}return;}
  if(k=="BAN"||k=="ONLY"){int m=0;size_t q=0;while(q<=v.size()){size_t e=v.find(',',q);if(e==string::npos)e=v.size();string t=v.substr(q,e-q);for(int i=0;i<NO;i++)if(t==ON[i])m|=1<<i;q=e+1;}BAN=k=="BAN"?m:(((1<<NO)-1)&~m);return;}
  if(k=="FORCE"){size_t q=0;NFORCE=0;while(q<=v.size()&&NFORCE<8){size_t e=v.find(',',q);if(e==string::npos)e=v.size();string t=v.substr(q,e-q);int id=-1;for(int i=0;i<NO;i++)if(t==ON[i])id=i;FORCE[NFORCE++]=id<0?atoi(t.c_str()):id;q=e+1;}return;}
  fprintf(stderr,"不认识 %s\n",k.c_str());exit(1);}
