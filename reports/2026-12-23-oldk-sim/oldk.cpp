// 《老K别死》规则空跑：看“会往后想的人”是不是真比“只顾眼前的人”强，再找有没有一招通吃。规则全文见 ../2026-12-23-core-oldk.md
// 最后定下来的开关：QS=1（不能喊人）、TRI=0（三条不先出手）、JG=0 QH=0（J、Q 没有特别本事）。关掉的几条都试过，没什么用，所以砍了。
#include <cstdio>
#include <array>
#include <cstdlib>
#include <cstring>
#include <cmath>
#include <cstdint>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;
struct Rng{uint64_t s;uint32_t r(){s^=s<<13;s^=s>>7;s^=s<<17;return uint32_t((s*0x2545F4914F6CDD1DULL)>>33);}int n(int k){return r()%k;}double u(){return (r()&0xffffff)/16777216.0;}};
const int L=5,MX=64,HMAX=10,CH=4,TF=12;
// 可以从外面改的数
int HAND=8,DRAW=2,BITE=5,STACK=1,TRI=0,STR=1,FLU=1,EFS=1,JG=0,QH=0,PROMO=3,LOW=2,TOP=6,NOK=0,LOOT=1,AID=3,CROWN=1,N0=12,N1=1,TRICK=1,TRAIT=1,COST=12,FEV=2,FIX=0,PICK=6,FPICK=6,CAND=10,ROLL=10,SAMP=220,LM=14,PK=0,PLAY=24,NEED=2,BM=1,LIE=1,WAKE=1,QR=0,QS=1,QB=0,SP=3,HE=3,CL=2,DI=1;
double M0=6,MG=.6,PR=.2,BS=1;
// 俘虏身上的本事（小个子才有）
enum{T0,T_FAST,T_SKIN,T_TWO,T_FACE,T_BOOM,T_TOUGH,NT};const char*TN[]={"","快手","硬皮","双刀","花脸","爆竹","命硬"};
// 旗：改规则
enum{F_DUAN,F_BAI,F_SE,F_AI,F_GAN,F_DU,F_QIN,F_BO,F_TI,F_REN,F_TIE,F_LIANG,F_BAN,NF};
const char*FN[]={"断桥","拜把","红黑","哀兵","敢死","独苗","亲征","伯乐","替身","人海","铁桶","军粮","绊马"};
struct Card{signed char r,s,t;};
struct Foe{short hp;signed char r,k,s=-1;}; // s：他活着时在你手下是什么花色（只有最后一仗有） // r=0 不算点数；k：1 先出手 2 打两边 3 只挨牌型的打（Boss）
struct F{signed char rk[MX],su[MX],tr[MX],wh[MX];int n; // wh：0 牌堆 1 手里 2 场上 3 歇着 4 死
  signed char dp[MX];int dn;signed char h[16];int hn;
  signed char ln[L][4];int lc[L],pool[L],mx[L];uint64_t tf;signed char kc[MX];
  int ec[L];Foe ep[L][8];Foe ef[L];signed char ly[L][4];int lyc[L],kF,kS,kW,woke;
  int rnd,bites,dead,more;bool lost;unsigned fg;
  bool has(int k)const{return fg>>k&1;}
  bool any(int l,int t)const{for(int i=0;i<lc[l];i++)if(tr[(int)ln[l][i]]==t)return true;return false;}
  int top(int l)const{return rk[(int)ln[l][0]];}};
static double val(int r,int t=0){static double v[20];if(v[2]==0)for(int i=2;i<20;i++)v[i]=pow(i,1.6)/5.0;static const double tv[]={0,4,3,3,2,2,4};return v[min(r,12)]+(r==12?6:r==11?2.5:0)+tv[t];}
static double kv(int k){static const double t[]={-400,0,45,75,97,113,125,134,141,147,152};return t[min(k,10)];}
static int kings(const F&s){int k=0;for(int i=0;i<s.n;i++)k+=s.wh[i]!=4&&s.rk[i]==13;return k;}
static void die(F&s,int c){s.wh[c]=4;s.dead++;}
static bool runUp(int a,int b,int c,int g){auto up=[&](int d){return d>=1&&d<=g;};return (up(b-a)&&up(c-b))||(up(a-b)&&up(b-c));}
static bool hasSuit(const F&s,int l,int u){for(int i=0;i<s.lc[l];i++){int c=s.ln[l][i],q=s.su[c];if(q==u||s.tr[c]==T_FACE||(s.has(F_SE)&&(q%2)==(u%2)))return true;}return false;}
static void step(F&s){for(int l=0;l<L;l++)if(s.ef[l].hp<=0&&s.ec[l]>0){s.ef[l]=s.ep[l][0];for(int i=1;i<s.ec[l];i++)s.ep[l][i-1]=s.ep[l][i];s.ec[l]--;}}
static void draw(F&s,int k){k+=(s.has(F_LIANG)?1:0)+s.more;s.more=0;while(k-->0&&s.dn>0&&s.hn<HMAX){int c=s.dp[--s.dn];s.wh[c]=1;s.h[s.hn++]=c;}}
static bool kin(const F&s,int a,int b){return s.su[a]==s.su[b]||s.tr[a]==T_FACE||s.tr[b]==T_FACE||(s.has(F_SE)&&s.su[a]%2==s.su[b]%2);} // 兄弟：同花色
static bool foes(const F&s);
// 老K倒下不会马上死，躺一回合。下一回合有同花色的兄弟站在那条路上、砍完还站着，就把他拖回来；不然就真死了。仗打赢了，躺着的也抬回来
static void clash(F&s){signed char pd[L][4];int pn[L];for(int l=0;l<L;l++){pn[l]=s.lyc[l];for(int i=0;i<pn[l];i++)pd[l][i]=s.ly[l][i];s.lyc[l]=0;}bool fs[L]={},es[L]={};int fl[L]={};bool pat[L]={};
  for(int i=0;i+2<L;i++){if(STR&&s.lc[i]&&s.lc[i+1]&&s.lc[i+2]&&runUp(s.top(i),s.top(i+1),s.top(i+2),s.has(F_DUAN)?2:1))for(int k=0;k<3;k++)fs[i+k]=pat[i+k]=true;
    if(EFS&&s.ef[i].hp>0&&s.ef[i+1].hp>0&&s.ef[i+2].hp>0&&s.ef[i].r&&s.ef[i+1].r&&s.ef[i+2].r&&runUp(s.ef[i].r,s.ef[i+1].r,s.ef[i+2].r,1))for(int k=0;k<3;k++)es[i+k]=true;
    if(FLU)for(int u=0;u<4;u++)if(hasSuit(s,i,u)&&hasSuit(s,i+1,u)&&hasSuit(s,i+2,u)){for(int k=0;k<3;k++)fl[i+k]|=1<<u,pat[i+k]=true;if(u==3)s.more=DI;}}
  bool solo[L];for(int l=0;l<L;l++){if(s.lc[l]>1)pat[l]=true;if((TRI&&s.lc[l]>=3)||(s.lc[l]&&s.any(l,T_FAST))||(s.has(F_QIN)&&s.lc[l]==1&&s.top(l)==13))fs[l]=true;if(s.ef[l].hp>0&&s.ef[l].k==1)es[l]=true;solo[l]=s.has(F_DU)&&s.lc[l]&&(l==0||!s.lc[l-1])&&(l==L-1||!s.lc[l+1]);}
  int dc[24],dl[24],nd=0;bool held[L]={};auto fall=[&](int l){for(int i=0;i<s.lc[l];i++){dc[nd]=s.ln[l][i];dl[nd++]=l;}s.lc[l]=0;s.pool[l]=0;};
  for(int l=0;l<L;l++){if(s.ef[l].hp<=0||!s.lc[l])continue;int P=s.pool[l],E=s.ef[l].hp;bool weak=s.ef[l].k==3&&!pat[l];
    int more=(solo[l]?4:0)+(fl[l]&1?SP:0);for(int i=0;i<s.lc[l];i++)if(s.tr[(int)s.ln[l][i]]==T_TWO)more+=s.rk[(int)s.ln[l][i]];
    int cut=(fl[l]&4?CL:0)+(s.has(F_TIE)&&s.lc[l]>1?3:0)+(s.any(l,T_SKIN)?3:0);auto at=[&](int p){return weak?1:p+more;};auto hit=[&](int e){P-=max(1,e-cut);};
    if(fs[l]&&!es[l]){E-=at(P);if(E>0)hit(E);}else if(!fs[l]&&es[l]){hit(E);if(P>0)E-=at(P);}else{int p=at(P),e=E;hit(e);E-=p;}
    if(P<=0)for(int i=0;i<s.lc[l];i++){int c=s.ln[l][i];if(s.tr[c]==T_BOOM)E-=8;if(s.has(F_GAN)&&s.rk[c]<=5)E-=s.rk[c];}
    int dmg=s.pool[l]-P;if(JG&&s.top(l)==13&&dmg>0)for(int d=-1;d<=1&&dmg>0;d+=2){int j=l+d;if(j<0||j>=L||!s.lc[j]||s.top(j)!=11||s.pool[j]<=0)continue;int a=min(dmg,s.pool[j]);s.pool[j]-=a;dmg-=a;P+=a;if(s.pool[j]<=0){held[j]=true;fall(j);}}
    held[l]=true;if(E<=0)for(int i=0;i<s.lc[l];i++)s.kc[(int)s.ln[l][i]]++;
    if(E<=0&&WAKE&&s.ef[l].s>=0){bool k=false;for(int i=0;i<s.lc[l];i++){int c=s.ln[l][i];k|=s.su[c]==s.ef[l].s||s.tr[c]==T_FACE||(s.has(F_SE)&&s.su[c]%2==s.ef[l].s%2);} // 最后一仗：同花色的兄弟砍倒他，他就醒过来归队
      if(k&&s.n<MX-1&&s.hn<HMAX){s.woke++;int x=s.n++;s.rk[x]=s.ef[l].r;s.su[x]=s.ef[l].s;s.tr[x]=0;s.kc[x]=0;s.wh[x]=1;s.h[s.hn++]=x;}}s.ef[l].hp=max(0,E);if(P<=0)fall(l);else s.pool[l]=P;}
  if(TRICK)for(int l=0;l<L;l++)if(s.ef[l].hp>0&&s.ef[l].k==2)for(int d=-1;d<=1;d+=2){int j=l+d;if(j<0||j>=L||!s.lc[j])continue;s.pool[j]-=2;if(s.pool[j]<=0)fall(j);}
  if(QH)for(int l=0;l<L;l++)if(s.lc[l]&&s.top(l)==12)for(int d=-1;d<=1;d+=2){int j=l+d;if(j>=0&&j<L&&s.lc[j])s.pool[j]=min(s.mx[j],s.pool[j]+3);}
  for(int l=0;l<L;l++)if((fl[l]&2)&&s.lc[l])s.pool[l]=min((int)s.mx[l],s.pool[l]+HE); // 红桃三路：打完包扎
  for(int i=0;i<nd;i++)if(dc[i]>=0&&s.tr[dc[i]]==T_TOUGH&&!(s.tf>>dc[i]&1)){s.tf|=1ULL<<dc[i];s.wh[dc[i]]=3;dc[i]=-1;}
  if(s.has(F_TI))for(int i=0;i<nd;i++)if(dc[i]>=0&&s.rk[dc[i]]==13&&s.hn>0){int b=0;for(int k=1;k<s.hn;k++)if(s.rk[(int)s.h[k]]<s.rk[(int)s.h[b]])b=k;if(s.rk[(int)s.h[b]]==13)continue;die(s,s.h[b]);s.h[b]=s.h[--s.hn];s.wh[dc[i]]=3;dc[i]=-1;}
  for(int i=0;i<nd;i++)if(dc[i]>=0){int c=dc[i],l=dl[i];if(LIE&&s.rk[c]==13&&s.lyc[l]<4){s.wh[c]=5;s.ly[l][s.lyc[l]++]=c;s.kF++;}else die(s,c);}
  for(int l=0;l<L;l++){if(held[l]||s.ef[l].hp<=0)continue;int bt=BITE+(s.has(F_BAN)?3:0),k=(s.ef[l].hp+bt-1)/bt;s.ef[l].hp=0;while(k-->0){if(s.dn>0){die(s,s.dp[--s.dn]);s.bites++;}else if(s.hn>0){int b=0;for(int i=1;i<s.hn;i++)if(s.rk[(int)s.h[i]]>s.rk[(int)s.h[b]])b=i;die(s,s.h[b]);s.h[b]=s.h[--s.hn];s.bites++;}else{int b=-1;for(int i=0;i<s.n;i++)if(s.wh[i]==3&&(b<0||s.rk[i]>s.rk[b]))b=i;if(b>=0)die(s,b),s.bites++;}}}
  bool won=!foes(s);for(int l=0;l<L;l++)for(int i=0;i<pn[l];i++){int x=pd[l][i];bool ok=false;for(int q=0;q<s.lc[l];q++)ok|=kin(s,s.ln[l][q],x);if(ok){s.wh[x]=3;s.kS++;}else if(won){s.wh[x]=3;s.kW++;}else die(s,x);}
  if(won)for(int l=0;l<L;l++){for(int i=0;i<s.lyc[l];i++)s.wh[(int)s.ly[l][i]]=3,s.kW++;s.lyc[l]=0;}
  if(!kings(s))s.lost=true;s.rnd++;}
static bool foes(const F&s){for(int l=0;l<L;l++)if(s.ef[l].hp>0||s.ec[l]>0)return true;return false;}
static void put(F&s,int hi,int l){int c=s.h[hi];s.h[hi]=s.h[--s.hn];s.wh[c]=2;int v=s.rk[c]+(s.has(F_AI)?min(4,s.dead):0)+(s.has(F_REN)?s.dn/10:0);if(!s.lc[l])s.pool[l]=s.mx[l]=0;s.ln[l][s.lc[l]++]=c;s.pool[l]+=v;s.mx[l]+=v;}
static void back(F&s,int l){for(int i=0;i<s.lc[l];i++)s.wh[(int)s.ln[l][i]]=3;s.lc[l]=0;s.pool[l]=0;}
static bool can(const F&s,int c,int l){if(!s.lc[l])return true;return STACK&&s.lc[l]<4&&abs(s.top(l)-s.rk[c])<=(s.has(F_BAI)?1:0);}
struct Mv{signed char c,l;};struct Plan{Mv m[HMAX];int n;double v;};
static Plan rndPlan(F&s,Rng&r,int style){Plan p;p.n=0;p.v=0;if(s.hn<=0)return p;
  if(QR!=1)for(int l=0;l<L;l++)if(s.lyc[l]&&!s.lc[l]&&(QR==2||r.n(4))){int b=-1;for(int i=0;i<s.hn;i++)if(kin(s,s.h[i],s.ly[l][0])){if(b<0)b=i;else if(QR==2?s.rk[(int)s.h[i]]>s.rk[(int)s.h[b]]:r.n(2))b=i;}if(b<0)continue;int c=s.h[b];p.m[p.n++]={(signed char)c,(signed char)l};put(s,b,l);}
  if(s.hn<=0)return p;int want=style==0?r.n(s.hn+1):1+r.n(min(s.hn,8)),tries=0;want=min(HMAX,want+p.n);while(p.n<want&&s.hn>0&&tries++<40){int hi=r.n(s.hn),c=s.h[hi];if(s.rk[c]==13&&NOK)continue;int l;if(style&&r.n(10)<7){int c2[L],k=0;for(int i=0;i<L;i++)if(s.ef[i].hp>0&&can(s,c,i)&&(!s.lc[i]||s.pool[i]<=s.ef[i].hp))c2[k++]=i;if(!k)continue;
      if(r.n(3)){int b=c2[0],bd=99;for(int i=0;i<k;i++){int d=s.rk[c]+s.pool[c2[i]]*(s.lc[c2[i]]>0)-s.ef[c2[i]].hp;int a=d>0?d:20-d;if(a<bd)bd=a,b=c2[i];}l=b;}else l=c2[r.n(k)];}else l=r.n(L);
    if(!can(s,c,l))continue;if(QR==1&&s.lyc[l]&&kin(s,c,s.ly[l][0]))continue;p.m[p.n++]={(signed char)c,(signed char)l};put(s,hi,l);}return p;}
static void doPlan(F&s,const Plan&p){for(int i=0;i<p.n;i++)for(int k=0;k<s.hn;k++)if(s.h[k]==p.m[i].c){put(s,k,p.m[i].l);break;}}
// 这张牌打完这场变成几点：连砍 NEED 只升一点，再多一只再多一点，最高到 Q
static int grown(const F&s,int i){int r=s.rk[i];if(r>=12)return r;int g=max(0,s.kc[i]-NEED+1);if(g&&s.has(F_BO))g++;return min(12,r+g);}
static double army(const F&s){double v=0;int k=0,lie=0;for(int i=0;i<s.n;i++)if(s.wh[i]!=4){if(s.rk[i]==13){k++;lie+=s.wh[i]==5;}else v+=val(grown(s,i),s.tr[i])+(s.kc[i]&&s.kc[i]<NEED&&s.wh[i]==2?.4:0);}return v+kv(k)-(lie?.5*(kv(k)-kv(k-lie)):0);}
static double foe(const F&s){double v=0;for(int l=0;l<L;l++){v+=max(0,(int)s.ef[l].hp);for(int i=0;i<s.ec[l];i++)v+=s.ep[l][i].hp;}return v;}
static double eval1(const F&s,double wf,double wh){if(s.lost)return -1e5;double v=army(s)-wf*foe(s);for(int i=0;i<s.hn;i++)v+=wh*s.rk[(int)s.h[i]];for(int l=0;l<L;l++)if(s.lc[l])v+=wh*.7*s.pool[l];return v;}
static Plan greedy(const F&s,Rng&r,int M,double wf,double wh,vector<pair<double,Plan>>*all=nullptr){Plan best;best.n=0;double bv=-1e18;for(int k=0;k<M;k++){F z=s;Plan p=rndPlan(z,r,1);clash(z);double v=eval1(z,wf,wh);if(all)all->push_back({v,p});if(v>bv)bv=v,best=p;}best.v=bv;return best;}
static int unseenMean(const F&s){int t=0,k=0;for(int l=0;l<L;l++)for(int i=0;i<s.ec[l];i++)t+=s.ep[l][i].hp,k++;return k?t/k:0;}
static void smartBack(F&s,int margin){int m=unseenMean(s);for(int q=0;q<BM;q++){int b=-1;double bv=0;for(int l=0;l<L;l++)if(s.lc[l]){int next=s.ef[l].hp>0?s.ef[l].hp:s.ec[l]?m:0;if(next&&s.pool[l]+margin<=next){double v=0;for(int i=0;i<s.lc[l];i++){int c=s.ln[l][i];v+=s.rk[c]==13?30:val(s.rk[c],s.tr[c]);}if(v>bv)bv=v,b=l;}}if(b<0)return;back(s,b);}}
// 没翻开的怪和没抽到的牌都重新洗：程序只知道名单，不知道顺序
static void hideShuffle(F&s,Rng&r){Foe a[40];int k=0;for(int l=0;l<L;l++)for(int i=0;i<s.ec[l];i++)a[k++]=s.ep[l][i];for(int i=k-1;i>0;i--)swap(a[i],a[r.n(i+1)]);k=0;for(int l=0;l<L;l++)for(int i=0;i<s.ec[l];i++)s.ep[l][i]=a[k++];for(int i=s.dn-1;i>0;i--)swap(s.dp[i],s.dp[r.n(i+1)]);}
// 喊：老K躺着、那条路没人去：从牌堆里随便冲出来一张，替你站上去
static int shout(F&s,int l,Rng&r){if(s.dn<=0||s.hn>=HMAX)return -1;int i=r.n(s.dn),c=s.dp[i];for(int k=i;k+1<s.dn;k++)s.dp[k]=s.dp[k+1];s.dn--;s.h[s.hn++]=c;put(s,s.hn-1,l);return c;}
static void liteShout(F&s,Rng&r){if(QS!=1&&LIE)for(int l=0;l<L;l++)if(s.lyc[l]&&!s.lc[l])shout(s,l,r);}
static void lite(F&s,Rng&r){int g=0;while(!s.lost&&foes(s)&&g++<16){if(s.rnd>0){smartBack(s,0);step(s);draw(s,DRAW);}Plan p=greedy(s,r,LM,.35,.12);doPlan(s,p);liteShout(s,r);clash(s);}}
static double tail(F z,Rng&r){lite(z,r);if(z.lost)return -400;return army(z);}
static Plan think(const F&s,Rng&r){vector<pair<double,Plan>>v;greedy(s,r,SAMP,.35,.12,&v);sort(v.begin(),v.end(),[](auto&a,auto&b){return a.first>b.first;});vector<Plan>c;double last=1e18;for(auto&x:v){if(fabs(x.first-last)<1e-9)continue;last=x.first;c.push_back(x.second);if((int)c.size()>=CAND)break;}{Plan e;e.n=0;e.v=0;c.push_back(e);}vector<double>sc(c.size(),0);for(int k=0;k<ROLL;k++){uint64_t sd=(((uint64_t)r.r()<<31)^r.r())|1;for(size_t i=0;i<c.size();i++){Rng z{sd};F t=s;hideShuffle(t,z);doPlan(t,c[i]);liteShout(t,z);clash(t);sc[i]+=tail(t,z);}}int b=0;for(size_t i=1;i<c.size();i++)if(sc[i]>sc[b])b=i;c[b].v=sc[b]/ROLL;return c[b];}
static void thinkBack(F&s,Rng&r){if(QB==1)return;int ls[L],k=0;for(int l=0;l<L;l++)if(s.lc[l]&&(s.ef[l].hp>0||s.ec[l]>0))ls[k++]=l;if(!k)return;double bv=-1e18;int bm=0;uint64_t b0=r.r();for(int m=0;m<(1<<k);m++){if(__builtin_popcount(m)>BM)continue;double t=0;for(int q=0;q<8;q++){Rng z{(b0*131+q*7919+17)|1};z.r();F y=s;hideShuffle(y,z);for(int i=0;i<k;i++)if(m>>i&1)back(y,ls[i]);step(y);draw(y,DRAW);Plan p=greedy(y,z,24,.35,.12);doPlan(y,p);clash(y);t+=tail(y,z);}if(t>bv)bv=t,bm=m;}for(int i=0;i<k;i++)if(bm>>i&1)back(s,ls[i]);}
static void thinkShout(F&s,Rng&r,long*st){if(QS==1||!LIE)return;for(int l=0;l<L;l++){if(!s.lyc[l]||s.lc[l]||s.dn<=0)continue;double t[2]={};uint64_t b0=r.r();for(int k=0;k<2&&QS!=2;k++)for(int q=0;q<16;q++){Rng z{(b0*131+q*104729ULL)|1};z.r();z.r();F y=s;hideShuffle(y,z);if(k)shout(y,l,z);clash(y);t[k]+=tail(y,z);}int a=0,x=s.ly[l][0];for(int i=0;i<s.dn;i++)a+=kin(s,s.dp[i],x);st[0]++;if(QS!=2&&t[1]<=t[0])continue;st[1]++;st[2]+=100*a/s.dn;int kb=s.dn;(void)kb;int c=shout(s,l,r);st[3]+=c>=0&&kin(s,c,x);}}
struct Run{vector<Card>c,dead;unsigned fg=0;int f=0;};
struct Stat{int fights=0;double lost=0,up=0,rounds=0,bites=0,kd=0,kn=0,endN=0,endK=0;int ends=0;double sz[16]={},ks[16]={};int cn[16]={};long rds=0,less=0,chump=0,risk=0,stay=0,stayDie=0,kRisk=0,kStay=0,kStayDie=0,cap=0,capNot=0,capTrait=0,buy=0,shop=0;double paid=0;long k1=0,k2=0,k3=0,runl=0,flul=0,doom=0,doomBack=0,doomDie=0,two=0,chase=0,chStay=0,chWin=0,chDie=0,many=0,kfall=0,kres=0,kwon=0,woke=0,lastn=0,sq[4]={},opp=0,oppH=0;
  void lookK(const F&s){for(int l=0;l<L;l++)for(int q=0;q<s.lyc[l];q++){bool h=false;for(int i=0;i<s.hn;i++)h|=kin(s,s.h[i],s.ly[l][q]);opp++;oppH+=h;}}}ST;
// 第 f 场（0..11）的怪，每四场一个 Boss
static int foesFor(F&s,int f,Rng&w,const vector<Card>&dead){int c=f/CH,i=f%CH,n=N0+c*N1+(i>=1)+(i>=2);double mean=M0+f*MG;memset(s.ec,0,sizeof s.ec);vector<Foe>e;if(f==TF-1){vector<Card>d=dead;sort(d.begin(),d.end(),[](Card a,Card b){return a.r>b.r;});for(int k=0;k<(int)d.size()&&k<5;k++)e.push_back({(short)(d[k].r+4),d[k].r,0,d[k].s});}
  while((int)e.size()<n){int r=max(2,min(13,(int)lround(mean+(w.u()+w.u()-1)*4.5)));bool pr=w.u()<c*PR;if(pr)r=max(2,r*8/10);Foe x{(short)(pr?2*r:r),(signed char)r,0};if(TRICK&&!pr&&w.n(100)<8+c*7)x.k=1+w.n(2);e.push_back(x);}
  if(i==CH-1){static const int hp[]={26,40,56};e.push_back({(short)lround(hp[c]*BS),0,(signed char)(c==0?2:c==1?3:1)});}
  for(int k=(int)e.size()-1;k>0;k--)swap(e[k],e[w.n(k+1)]);int m=min((int)e.size(),L*8);for(int k=0;k<m;k++){int l=k%L;s.ep[l][s.ec[l]++]=e[k];}return m;}
static void open(F&s,const Run&R,Rng&w){memset(&s,0,sizeof s);s.fg=R.fg;s.n=min((int)R.c.size(),MX-1);for(int i=0;i<s.n;i++)s.rk[i]=R.c[i].r,s.su[i]=R.c[i].s,s.tr[i]=R.c[i].t,s.dp[i]=i;for(int i=s.n-1;i>0;i--)swap(s.dp[i],s.dp[w.n(i+1)]);s.dn=s.n;foesFor(s,R.f,w,R.dead);}
int MODE=3;bool SAY=false;const char*SU="SHCD";
static void after(Run&R,const F&s,Rng&r,bool stat){vector<Card>nc;for(int i=0;i<s.n;i++){Card c{s.rk[i],s.su[i],s.tr[i]};if(s.wh[i]==4){R.dead.push_back(c);if(stat){ST.lost++;ST.kd+=c.r==13;}continue;}int g=grown(s,i);if(stat)ST.up+=g-c.r;c.r=g;nc.push_back(c);}R.c=nc;}
static void crown(Run&R,bool stat){if(CROWN&&R.f%CH==CH-1)for(auto&c:R.c)if(c.r==12){c.r=13;if(stat)ST.kn++;break;}}
static double worth(const Run&R){double v=0;int k=0;for(auto&c:R.c){if(c.r==13)k++;else v+=val(c.r,c.t);}return v+kv(k);}
// 拿一副牌往后打几场（用简单的打法），看大概值多少：选俘虏、换旗时用
static double ahead(Run R,int nf,Rng&w){for(int q=0;q<nf&&R.f<TF;q++){F s;open(s,R,w);draw(s,HAND);step(s);lite(s,w);if(s.lost)return -300+20*q;after(R,s,w,false);crown(R,false);R.f++;}return worth(R);}
static bool fight(Run&R,Rng&w,Rng&r,vector<Card>&loot){F s;open(s,R,w);loot.clear();for(int l=0;l<L;l++)for(int i=0;i<s.ec[l];i++)if(s.ep[l][i].r){int rk=min(12,(int)s.ep[l][i].r);int t=0;if(TRAIT&&w.n(100)<(rk<=5?75:rk<=8?35:5))t=1+w.n(NT-1);loot.push_back({(signed char)rk,(signed char)w.n(4),(signed char)t});}
  draw(s,HAND);step(s);int g=0;while(!s.lost&&foes(s)&&g++<24){bool st[L]={},sk[L]={};int ch[L]={-1,-1,-1,-1,-1};if(s.rnd>0){F pre=s;if(MODE==1){int l=r.n(L);if(s.lc[l]&&r.n(2))back(s,l);}else if(MODE==3)thinkBack(s,r);else smartBack(s,0);
      int u[40],k=0,nd=0;for(int l=0;l<L;l++)for(int i=0;i<pre.ec[l];i++)u[k++]=pre.ep[l][i].hp;for(int l=0;l<L;l++)if(pre.lc[l]&&pre.ef[l].hp<=0&&pre.ec[l]>0){int b=0;for(int i=0;i<k;i++)b+=u[i]>=pre.pool[l];double q=(double)b/k;bool K=pre.top(l)==13;if(q>=.9){ST.doom++;nd++;if(!s.lc[l])ST.doomBack++;}int c0=pre.ln[l][0];if(pre.kc[c0]==1&&pre.rk[c0]<12&&pre.pool[l]<pre.mx[l]&&q<1){ST.chase++;if(s.lc[l])ST.chStay++,ch[l]=c0;}if(q>.1&&q<.9){ST.risk++;ST.kRisk+=K;if(s.lc[l]){ST.stay++;ST.kStay+=K;st[l]=true;sk[l]=K;}}}if(nd>1)ST.many++;step(s);draw(s,DRAW);}
    signed char keep[L];for(int l=0;l<L;l++)keep[l]=st[l]?s.ln[l][0]:-1;
    Plan p;if(MODE==1){F z=s;p=rndPlan(z,r,0);}else if(MODE==2)p=greedy(s,r,SAMP,1.0,0);else if(MODE==4)p=greedy(s,r,SAMP,.35,.12);else p=think(s,r);
    if(SAY){printf("  回合%d 怪:",s.rnd+1);for(int l=0;l<L;l++)printf("%d%s(+%d) ",s.ef[l].hp,s.ef[l].k==1?"先":s.ef[l].k==2?"炮":s.ef[l].k==3?"硬":"",s.ec[l]);printf("| 手:");for(int i=0;i<s.hn;i++)printf("%c%d%s ",SU[(int)s.su[(int)s.h[i]]],s.rk[(int)s.h[i]],TN[(int)s.tr[(int)s.h[i]]]);}
    {F b=s;doPlan(b,p);int ch=0;for(int l=0;l<L;l++){if(b.ef[l].hp>0&&b.lc[l]==1&&b.pool[l]<b.ef[l].hp&&b.top(l)<=6)ch++;if(b.lc[l]&&b.top(l)==13){if(b.lc[l]==1)ST.k1++;else if(b.lc[l]==2)ST.k2++;else ST.k3++;}}ST.rds++;ST.chump+=ch>0;for(int i=0;i+2<L;i++)if(b.lc[i]&&b.lc[i+1]&&b.lc[i+2]&&runUp(b.top(i),b.top(i+1),b.top(i+2),b.has(F_DUAN)?2:1)){ST.runl++;break;}for(int i=0;i+2<L;i++){bool y=false;for(int u=0;u<4;u++)y|=hasSuit(b,i,u)&&hasSuit(b,i+1,u)&&hasSuit(b,i+2,u);if(y){ST.flul++;break;}}
      if(MODE==3){Rng q{99991};Plan gp=greedy(s,q,SAMP,1.0,0);F a=s;doPlan(a,gp);clash(a);clash(b);if(eval1(a,1.0,0)>eval1(b,1.0,0)+2)ST.less++;}}
    ST.lookK(s);doPlan(s,p);if(SAY){printf("| 摆:");for(int l=0;l<L;l++){printf("[");for(int i=0;i<s.lc[l];i++)printf("%c%d ",SU[(int)s.su[(int)s.ln[l][i]]],s.rk[(int)s.ln[l][i]]);printf("=%d]",s.lc[l]?s.pool[l]:0);}}if(MODE==3)thinkShout(s,r,ST.sq);else if(MODE!=1)liteShout(s,r);clash(s);if(SAY)printf(" 死到现在%d%s\n",s.dead,s.lost?" 输":"");
    for(int l=0;l<L;l++)if(keep[l]>=0&&s.wh[(int)keep[l]]==4){ST.stayDie++;ST.kStayDie+=sk[l];}for(int l=0;l<L;l++)if(ch[l]>=0){ST.chWin+=s.kc[ch[l]]>1&&s.wh[ch[l]]!=4;ST.chDie+=s.wh[ch[l]]==4;}}
  ST.fights++;ST.rounds+=s.rnd;ST.bites+=s.bites;ST.kfall+=s.kF;ST.kres+=s.kS;ST.kwon+=s.kW;if(R.f==TF-1)ST.woke+=s.woke,ST.lastn++;after(R,s,r,true);return !s.lost&&!foes(s);}
static int choose(int n,Rng&r,const Run&R,int nf,auto make){uint64_t b0=r.r();vector<double>v(n,0);for(int q=0;q<PLAY;q++)for(int i=0;i<n;i++){Rng z{(b0*977+q*7919+3)|1};z.r();Run T=make(i);v[i]+=ahead(T,nf,z);}int b=0;for(int i=1;i<n;i++)if(v[i]>v[b])b=i;return b;}
static bool pay(Run&T,int cost,int how){auto&c=T.c;vector<int>o;for(int i=0;i<(int)c.size();i++)if(c[i].r!=13)o.push_back(i);sort(o.begin(),o.end(),[&](int a,int b){return val(c[a].r,c[a].t)<val(c[b].r,c[b].t);});vector<int>use;int sum=0;if(how==0){for(int i:o){if(sum>=cost)break;use.push_back(i);sum+=c[i].r;}}else{for(int k=(int)o.size()-1;k>=0&&sum<cost;k--){if(c[o[k]].r<=(cost+1)/2+1)use.push_back(o[k]),sum+=c[o[k]].r;}}if(sum<cost)return false;vector<Card>nc;for(int i=0;i<(int)c.size();i++){if(find(use.begin(),use.end(),i)!=use.end())T.dead.push_back(c[i]);else nc.push_back(c[i]);}c=nc;return true;}
static int runOne(uint64_t seed){Rng w{seed*0x9E3779B97F4A7C15ULL|1},r{seed*0xD1342543DE82EF95ULL|1};for(int i=0;i<9;i++)w.r(),r.r();Run R;R.fg=FIX;for(int s=0;s<4;s++){R.c.push_back({13,(signed char)s,0});for(int k=LOW;k<=TOP;k++)R.c.push_back({(signed char)k,(signed char)s,0});}vector<Card>loot;
  auto take=[&](vector<Card>o){int b=0;if(MODE!=1&&PICK==6)b=choose(o.size(),r,R,2,[&](int i){Run T=R;T.c.push_back(o[i]);return T;});else if(MODE!=1){double bv=-1e9;for(int i=0;i<(int)o.size();i++){Card c=o[i];double v=c.r;int same=0,su=0,adj=0;for(auto&x:R.c){same+=x.r==c.r;su+=x.s==c.s;adj+=abs(x.r-c.r)==1;}if(PICK==1)v=same*3+c.r*.3;if(PICK==2)v=su*2+c.r*.5;if(PICK==3)v=adj*1.5+c.r*.4-same;if(PICK==4)v=-c.r;if(PICK==5)v=(c.t>0)*20+c.r;if(v>bv)bv=v,b=i;}}int big=0;for(int i=1;i<(int)o.size();i++)if(o[i].r>o[big].r)big=i;ST.cap++;ST.capNot+=o[b].r<o[big].r;ST.capTrait+=o[b].t>0;if((int)R.c.size()<MX-2)R.c.push_back(o[b]);if(SAY)printf("    抓：%c%d%s（三个里最大%d）\n",SU[(int)o[b].s],o[b].r,TN[(int)o[b].t],o[big].r);};
  auto camp=[&](){vector<int>o;for(int k=0;k<NF;k++)if(!(R.fg>>k&1))o.push_back(k);for(int i=(int)o.size()-1;i>0;i--)swap(o[i],o[w.n(i+1)]);ST.shop++;if(FPICK==0||MODE==1){Run T=R;T.fg|=1u<<o[0];if(pay(T,COST,0)){ST.buy++;ST.paid+=R.c.size()-T.c.size();R=T;}return;}if(FPICK==9)return;auto mk=[&](int i){Run T=R;if(i==0)return T;int k=(i-1)/2,h=(i-1)%2;if(pay(T,COST,h))T.fg|=1u<<o[k];return T;};int b=choose(7,r,R,3,mk);Run T=mk(b);if(T.fg!=R.fg){ST.buy++;ST.paid+=R.c.size()-T.c.size();if(SAY)printf("    换旗：%s，交了%zu张\n",FN[o[(b-1)/2]],R.c.size()-T.c.size());R=T;}};
  for(R.f=0;R.f<TF;R.f++){int f=R.f,k=0;for(auto&c:R.c)k+=c.r==13;ST.sz[f]+=R.c.size();ST.ks[f]+=k;ST.cn[f]++;if(SAY){printf("第%d场 牌%zu张：",f+1,R.c.size());vector<Card>q=R.c;sort(q.begin(),q.end(),[](Card a,Card b){return a.r>b.r;});for(auto&c:q)printf("%d%s ",c.r,TN[(int)c.t]);puts("");}
    if(!fight(R,w,r,loot))return f;crown(R,true);if(f==TF-1)break;for(int q=0;q<LOOT+(f%CH==CH-1?AID:0);q++)if(loot.size()>=3){vector<Card>o;for(int j=0;j<3;j++)o.push_back(loot[w.n(loot.size())]);take(o);}if(FEV&&f%FEV==FEV-1)camp();}
  int k=0;for(auto&c:R.c)k+=c.r==13;ST.endN+=R.c.size();ST.endK+=k;ST.ends++;return TF;}
// 找例子：第一章每场开局，眼前最好的摆法和长远更好的摆法差多少（用后面随机打 K 次的平均死牌数、老K死的机会比）
struct Res{double dead=0,kd=0,up=0,lose=0,v=0;};
static Res rollout(const F&s,const Plan&p,int K,uint64_t sd,int lm){Res x;int k0=kings(s);int old=LM;LM=lm;for(int q=0;q<K;q++){Rng z{(sd*0x9E3779B97F4A7C15ULL+q*7919ULL)|1};for(int i=0;i<5;i++)z.r();F t=s;hideShuffle(t,z);doPlan(t,p);clash(t);lite(t,z);x.dead+=t.dead-s.dead;x.kd+=kings(t)<k0;x.lose+=t.lost;for(int i=0;i<t.n;i++)if(t.wh[i]!=4)x.up+=grown(t,i)-t.rk[i];x.v+=t.lost?-400:army(t);}LM=old;x.dead/=K;x.kd/=K;x.up/=K;x.lose/=K;x.v/=K;return x;}
static void show(const F&s,const Plan&p,const char*nm,Res a){F t=s;doPlan(t,p);printf("  %s：",nm);for(int l=0;l<L;l++){printf("[");for(int i=0;i<t.lc[l];i++)printf("%c%d%s",SU[(int)t.su[(int)t.ln[l][i]]],t.rk[(int)t.ln[l][i]],i+1<t.lc[l]?" ":"");printf("]对%d ",t.ef[l].hp);}clash(t);printf(" 马上死%d 剩怪",t.dead-s.dead);for(int l=0;l<L;l++)printf("%d ",t.ef[l].hp);printf("| 这场死%.2f张 死老K%.0f%% 升%.2f 总值%.1f\n",a.dead,100*a.kd,a.up,a.v);}
static void examine(uint64_t seed,int f){Rng w{seed*0x9E3779B97F4A7C15ULL|1},r{seed*77773ULL|1};for(int i=0;i<9;i++)w.r(),r.r();Run R;R.f=f;for(int s=0;s<4;s++){R.c.push_back({13,(signed char)s,0});for(int k=LOW;k<=TOP;k++)R.c.push_back({(signed char)k,(signed char)s,0});}F s;open(s,R,w);draw(s,HAND);step(s);
  vector<pair<double,Plan>>v;greedy(s,r,1500,1.0,0,&v);sort(v.begin(),v.end(),[](auto&a,auto&b){return a.first>b.first;});Plan g=v[0].second;Rng r2{seed*991|1};int c0=CAND,r0=ROLL,s0=SAMP;CAND=16;ROLL=40;SAMP=900;Plan t=think(s,r2);CAND=c0;ROLL=r0;SAMP=s0;Res a=rollout(s,g,400,seed,24),b=rollout(s,t,400,seed,24);if(b.v-a.v<7)return;a=rollout(s,g,3000,seed+5555,40);b=rollout(s,t,3000,seed+5555,40);if(b.v-a.v<6)return;
  printf("种子%llu 第%d场 差%.1f 手:",(unsigned long long)seed,f+1,b.v-a.v);for(int i=0;i<s.hn;i++)printf("%c%d ",SU[(int)s.su[(int)s.h[i]]],s.rk[(int)s.h[i]]);printf("| 怪:");for(int l=0;l<L;l++)printf("%d%s ",s.ef[l].hp,s.ef[l].k==1?"先":s.ef[l].k==2?"炮":"");printf("| 后面还有:");for(int l=0;l<L;l++)for(int i=0;i<s.ec[l];i++)printf("%d%s ",s.ep[l][i].hp,s.ep[l][i].k==1?"先":s.ep[l][i].k==2?"炮":"");puts("");show(s,g,"眼前最好",a);show(s,t,"往后想的",b);fflush(stdout);}
// 自摆一个局面，几种摆法各接着打 K 次比一比。花色 0黑 1红 2梅 3方
static int idx(const F&s,int r,int u){for(int i=0;i<s.n;i++)if(s.rk[i]==r&&s.su[i]==u)return i;return -1;}
static void pose(int K){F s;memset(&s,0,sizeof s);for(int u=0;u<4;u++){int i=s.n++;s.rk[i]=13;s.su[i]=u;for(int k=2;k<=6;k++){i=s.n++;s.rk[i]=k;s.su[i]=u;}}
  auto H=[&](int r,int u){int i=idx(s,r,u);s.wh[i]=1;s.h[s.hn++]=i;return i;};int h4=H(4,1),m4=H(4,2),b5=H(5,0),b3=H(3,0),f6=H(6,3),f2=H(2,3);
  int hk=idx(s,13,1);s.wh[hk]=5;s.ly[2][s.lyc[2]++]=hk;int bk=idx(s,13,0);s.wh[bk]=2;s.ln[0][0]=bk;s.lc[0]=1;s.pool[0]=8;s.mx[0]=13;
  for(int i=0;i<s.n;i++)if(!s.wh[i])s.dp[s.dn++]=i;s.rnd=2;int e[5]={0,10,8,6,0};for(int l=0;l<L;l++){s.ef[l].hp=e[l];s.ef[l].r=e[l];s.ef[l].s=-1;}int b[5]={7,5,9,4,6};for(int l=0;l<L;l++){s.ec[l]=1;s.ep[l][0].hp=b[l];s.ep[l][0].r=b[l];s.ep[l][0].s=-1;}
  auto P=[&](vector<array<int,2>>m){Plan p;p.n=0;p.v=0;for(auto&x:m)p.m[p.n++]={(signed char)x[0],(signed char)x[1]};return p;};
  auto go=[&](const char*nm,const Plan&p){F t=s;doPlan(t,p);clash(t);Res a=rollout(s,p,K,777,40);printf("%-24s 当场：死%d张 老K%s | 打完：平均死%.2f张 丢老K%.0f%% 输%.1f%% 总值%.1f\n",nm,t.dead-s.dead,t.wh[hk]==3?"拖回来了":t.wh[hk]==4?"没了":"还躺着",a.dead,100*a.kd,100*a.lose,a.v);};
  go("红4一个人去",P({{h4,2}}));go("红4+梅4叠着去",P({{h4,2},{m4,2}}));
  go("5-44-3 顺子",P({{b5,1},{h4,2},{m4,2},{b3,3}}));go("3-44-5 顺子",P({{b3,1},{h4,2},{m4,2},{b5,3}}));go("不救：6-5-44 顺子",P({{f6,1},{b5,2},{m4,3},{h4,3}}));go("44-5-6 顺子",P({{h4,2},{m4,2},{b5,3},{f6,4}}));go("44-5-6 +黑3挡10",P({{h4,2},{m4,2},{b5,3},{f6,4},{b3,1}}));go("44-5-6 +方2挡10",P({{h4,2},{m4,2},{b5,3},{f6,4},{f2,1}}));
  go("不救：44对8 6对6",P({{f6,3},{m4,2},{f2,1}}));go("不救：谁也不出",P({}));go("不救：只6对6",P({{f6,3}}));
  Rng r{4242};int c0=CAND,r0=ROLL,s0=SAMP;CAND=24;ROLL=200;SAMP=3000;Plan t=think(s,r);QR=1;Plan n=think(s,r);QR=0;CAND=c0;ROLL=r0;SAMP=s0;
  auto w=[&](const Plan&p){string o;for(int i=0;i<p.n;i++){char q[40];snprintf(q,40,"%c%d>%d ",SU[(int)s.su[(int)p.m[i].c]],s.rk[(int)p.m[i].c],p.m[i].l+1);o+=q;}return o;};go(("想得最好的 "+w(t)).c_str(),t);go(("不许救时最好的 "+w(n)).c_str(),n);}
int main(int c,char**v){if(string(v[1])=="局面"){pose(atoi(v[2]));return 0;}string m=v[1];int n=atoi(v[2]);uint64_t s0=atoll(v[3]);SAY=c>4;auto E=[](const char*k,auto&x){if(getenv(k))x=atof(getenv(k));};
#define X(a) E(#a,a);
  X(HAND)X(DRAW)X(BITE)X(STACK)X(TRI)X(STR)X(FLU)X(EFS)X(JG)X(QH)X(PROMO)X(LOW)X(TOP)X(NOK)X(LOOT)X(AID)X(CROWN)X(N0)X(N1)X(TRICK)X(TRAIT)X(COST)X(FEV)X(FIX)X(PICK)X(FPICK)X(CAND)X(ROLL)X(SAMP)X(LM)X(PK)X(PLAY)X(NEED)X(BM)X(LIE)X(WAKE)X(QR)X(QS)X(QB)X(SP)X(HE)X(CL)X(DI)X(M0)X(MG)X(PR)X(BS)
  if(m=="例子"){int f=getenv("AT")?atoi(getenv("AT")):0;for(int i=0;i<n;i++)examine(s0+i,f);return 0;}
  MODE=m=="瞎摆"?1:m=="只顾杀"?2:m=="看一步"?4:3;int win=0,c1=0,c2=0;double sum=0;for(int i=0;i<n;i++){int g=runOne(s0+i);win+=g>=TF;c1+=g>=CH;c2+=g>=2*CH;sum+=g;}
  printf("%s 通关 %d/%d（%.0f%%） 过第一章%.0f%% 过第二章%.0f%% 平均打赢%.1f场 | 每场%.1f回合 死%.1f张 其中被咬%.1f 升%.1f张\n",m.c_str(),win,n,100.*win/n,100.*c1/n,100.*c2/n,sum/n,ST.rounds/ST.fights,ST.lost/ST.fights,ST.bites/ST.fights,ST.up/ST.fights);
  if(getenv("INFO")){printf("   老K每场死%.2f 新养成%.2f | 通关时剩%.1f张 其中老K%.1f | 开打时牌数/老K：",ST.kd/ST.fights,ST.kn/ST.fights,ST.endN/max(1,ST.ends),ST.endK/max(1,ST.ends));for(int f=0;f<TF;f++)if(ST.cn[f]&&(f%2==0||f==TF-1))printf("%d:%.0f/%.1f ",f+1,ST.sz[f]/ST.cn[f],ST.ks[f]/ST.cn[f]);
    printf("\n   没选眼前最好的%.0f%% 派小兵垫%.0f%% 有顺子%.0f%% 有同花%.0f%% | 留不留要赌%ld次 留了%.0f%% 留下的死了%.0f%%；老K：%ld次 留%.0f%% 死%.0f%% | 老K单独/两张/三张叠：%ld/%ld/%ld | 抓俘虏没拿最大的%.0f%%，拿了有本事的%.0f%% | 换旗%.0f%%的机会，每面交%.1f张\n   必死的伤兵%ld个（其中救回%.0f%%），一回合两个以上要救的%ld次；带伤想再砍一只的机会%ld次，留下%.0f%%，当场砍成%.0f%%，当场死%.0f%%\n   老K倒下%ld次：兄弟拖回来%.0f%% 打赢了抬回来%.0f%% | 躺着时手上有兄弟%.0f%% | 能喊%ld次 喊了%ld次 亮出来的机会平均%.0f%% 喊中兄弟%.0f%% | 打到最后一仗%ld次，每次叫醒%.1f个\n",100.*ST.less/ST.rds,100.*ST.chump/ST.rds,100.*ST.runl/ST.rds,100.*ST.flul/ST.rds,ST.risk,100.*ST.stay/max(1L,ST.risk),100.*ST.stayDie/max(1L,ST.stay),ST.kRisk,100.*ST.kStay/max(1L,ST.kRisk),100.*ST.kStayDie/max(1L,ST.kStay),ST.k1,ST.k2,ST.k3,100.*ST.capNot/max(1L,ST.cap),100.*ST.capTrait/max(1L,ST.cap),100.*ST.buy/max(1L,ST.shop),ST.paid/max(1L,ST.buy),ST.doom,100.*ST.doomBack/max(1L,ST.doom),ST.many,ST.chase,100.*ST.chStay/max(1L,ST.chase),100.*ST.chWin/max(1L,ST.chStay),100.*ST.chDie/max(1L,ST.chStay),ST.kfall,100.*ST.kres/max(1L,ST.kfall),100.*ST.kwon/max(1L,ST.kfall),100.*ST.oppH/max(1L,ST.opp),ST.sq[0],ST.sq[1],(double)ST.sq[2]/max(1L,ST.sq[1]),100.*ST.sq[3]/max(1L,ST.sq[1]),ST.lastn,(double)ST.woke/max(1L,ST.lastn));}}
