// 《宰客》规则空跑（一次性的检查程序，不是游戏代码）。
// 一圈 17 格，妖怪从 0 号进门，绕回 0 号就是到家；每回合 4 颗骰子由你分给妖怪和自己。
// 默认数字就是报告里那一版。可以用环境变量改：
//   OFF=1,3   不许盖这几种店（1面摊 2酒楼 3滑梯 4踢馆 5回头巷 6赌坊 7饭堂 8客栈 9镖局 10收费站）
//   FAT=0     关掉“养肥了再宰，宰死它的那家店白升星”；FAT=1 不管多肥只升一星；FAT=2 肥几圈升几星
//   ONLY=3    图纸永远只来这一种店；KEEP=3 三张图纸里永远有一张是它；SAME=0 关掉“同行是冤家”
//   PRESET=1  从第二章起白送“滑梯、踢馆、回头巷”三家满级店，别的一律不许盖
//   NOHOLD=1  不许把骰子留到下回合；NOFARM=1  没有菜地；LAMP=0 或 1  旧规则（同一家店能反复宰，三家店能转圈）
//   CHAIN=1   打印每一章一颗骰子收得最多的那一串；INFO=1  打印每章末盖了几家、剩多少钱
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cmath>
#include <cstdint>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;
struct Rng{uint64_t s;uint32_t r(){s^=s<<13;s^=s>>7;s^=s<<17;return uint32_t((s*0x2545F4914F6CDD1DULL)>>33);}int n(int k){return r()%k;}double u(){return (r()&0xffffff)/16777216.0;}};
const int N=17;enum{NO,NOOD,WINE,SLIDE,KICK,BACK,GAMB,FEED,INN,ESC,TOLL,NT};
const char*NM[]={"空","面摊","酒楼","滑梯","踢馆","回头巷","赌坊","饭堂","客栈","镖局","收费站"};
const int COL[NT]={0,1,1,2,3,2,2,1,1,3,3},PUSH[NT]={0,0,0,3,-2,-1,0,0,0,0,0};
double COST[NT]={0,4,8,5,5,4,6,3,7,6,6},BASE[NT]={0,2,7,2,2,1,4.5,0,5,3,3};
int LAMP=3,CAP=9,TURNS=10,DICE=4,ONLY=0,KEEP=0,SAME=1,FAT=2;double HPM=.9;unsigned MASK=~0u;double CM[3]={1,2.5,6.5},THR[3]={10,20,40},HS[3]={14,37,110};double PM=4.5,COIN0=36;int NOHOLD=0,NOFARM=0,PRESET=0,MAXL=5;
struct Gh{signed char pos,grow,slept,sleep,kind,moved;float hp,mx;};// kind 0普通 1快脚 2石墩 3散伙 4税官 5旋风轿 6阎王
struct Tab{float pay[N][7];signed char to[N][7];float setm[N];double pot;};
struct S{signed char t[N],lv[N],cut[N],lamp[N];unsigned farm,red;int me,hearts,stage,turn,ng,nb,nd,hold,nq,iq;double coin;Gh g[12];signed char bag[18],draw[18],shelf[3];float q[8];signed char qk[8];Tab T;};
static inline int ch(const S&s){return s.stage/3;}
static double rent(const S&s,int p,int k,int others,double gam){int t=s.t[p];double b=t==GAMB?gam+1:BASE[t];if(t==ESC)b+=4*others;double v=b*s.lv[p]*min(k,CAP);if(s.red>>p&1)v*=2;return v*s.T.setm[p];}
static void lampReset(S&s){for(int p=1;p<N;p++)s.lamp[p]=!s.t[p]?0:LAMP==3?(s.cut[p]?0:1):max(1,(LAMP==2?2:s.lv[p])-s.cut[p]);}
static void retab(S&s){for(int p=0;p<N;p++)s.T.setm[p]=1;for(int b=0;b<4;b++)for(int c=1;c<4;c++){int k=0;for(int i=1;i<=4;i++)k+=s.t[b*4+i]&&COL[(int)s.t[b*4+i]]==c;if(k>=3)for(int i=1;i<=4;i++)if(s.t[b*4+i]&&COL[(int)s.t[b*4+i]]==c)s.T.setm[b*4+i]=2;}
 double tot=0;int cnt=0;for(int p0=0;p0<N;p0++)for(int d=1;d<=6;d++){signed char L[N];for(int p=1;p<N;p++)L[p]=!s.t[p]?0:LAMP==3?(s.cut[p]?0:1):max(1,(LAMP==2?2:s.lv[p])-s.cut[p]);int p=p0,k=0,st=d;double v=0;bool home=false;while(true){for(int i=1;i<=st;i++){p++;if(p>=N){home=true;break;}if(i<st&&s.t[p]==TOLL&&L[p]>0){L[p]--;v+=rent(s,p,++k,0,3.5);}}if(home)break;bool go=false;while(true){int t=s.t[p];if(!t||L[p]<=0)break;L[p]--;v+=rent(s,p,++k,0,3.5);if(t==INN||!PUSH[t])break;if(PUSH[t]>0){st=PUSH[t];go=true;break;}int q=max(1,p+PUSH[t]);if(q==p)break;p=q;}if(!go)break;}
  s.T.pay[p0][d]=v;s.T.to[p0][d]=home?0:p;if(p0+d<N){tot+=v;cnt++;}}s.T.pot=tot/cnt;}
static bool same(const Gh&a,const Gh&b){return a.pos==b.pos&&a.sleep==b.sleep&&a.kind!=3&&b.kind!=3;}
static int groups(const S&s,unsigned*m){int k=0;unsigned done=0;for(int i=0;i<s.ng;i++){if(done>>i&1||s.g[i].hp<=0)continue;unsigned x=1u<<i;for(int j=i+1;j<s.ng;j++)if(s.g[j].hp>0&&!(done>>j&1)&&same(s.g[i],s.g[j]))x|=1u<<j;done|=x;m[k++]=x;}return k;}
int maxK=0;long fatStars=0,fatKills=0;bool REC=false;double inc[NT];struct Hit{int p,t,lv;double q;};vector<Hit>cur;struct Best{double v=0;int d=0,from=0,al=0;vector<Hit>h;}bestChain[3];
static void hitHome(S&s,Gh&g){s.hearts-=(int)ceil(g.hp/THR[ch(s)]-1e-6);g.hp=0;}
static bool openAt(S&s,int p,unsigned m,int&k,Rng&r){if(!s.t[p]||s.lamp[p]<=0)return false;s.lamp[p]--;k++;int al=0;bool tax=false,starUp=false;for(int i=0;i<s.ng;i++)if(m>>i&1&&s.g[i].hp>0)al++;double v=rent(s,p,k,al-1,1+r.n(6));for(int i=0;i<s.ng;i++)if(m>>i&1&&s.g[i].hp>0){Gh&g=s.g[i];double b=g.hp,q=min(v,(double)g.hp);s.coin+=q;if(REC){inc[(int)s.t[p]]+=q;cur.push_back({p,(int)s.t[p],(int)s.lv[p],q});}g.hp-=q;if(g.hp<.5)g.hp=0;if(FAT&&g.hp<=0&&g.grow>0&&s.lv[p]<MAXL){int a=min(MAXL-s.lv[p],FAT==1?1:(int)g.grow);s.lv[p]+=a;if(REC)fatStars+=a,fatKills++;starUp=true;}if(s.t[p]==FEED&&g.hp>0&&g.grow<3){g.hp*=1.5;g.grow++;}
  if(g.kind==4&&s.cut[p]<2)s.cut[p]++,tax=true;if(g.kind==6&&g.hp>0&&s.ng<12){int a=(int)((g.mx-b)/(g.mx/3)),c=(int)((g.mx-g.hp)/(g.mx/3));if(c>a){Gh z{(signed char)p,0,0,0,0,1,(float)(HS[ch(s)]*.8*HPM),0};z.mx=z.hp;s.g[s.ng++]=z;}}}(void)tax;if(starUp)retab(s);if(REC)maxK=max(maxK,k);return true;}
static void goGhost0(S&s,unsigned m,int d,Rng&r){int al=0,f=-1;bool stone=false,fast=false;for(int i=0;i<s.ng;i++)if(m>>i&1&&s.g[i].hp>0){al++;if(f<0)f=i;stone|=s.g[i].kind==2;fast|=s.g[i].kind==1;}if(f<0)return;int p=s.g[f].pos,k=0;auto alive=[&]{for(int i=0;i<s.ng;i++)if(m>>i&1&&s.g[i].hp>0)return true;return false;};
 if(LAMP!=1)lampReset(s);int st=d>0?d+(al-1)+(fast?2:0):0;if(d<0)p=max(1,p+d);bool home=false,inn=false;while(true){for(int i=1;i<=st;i++){p++;if(p>=N){home=true;break;}if(i<st&&s.t[p]==TOLL){openAt(s,p,m,k,r);if(!alive())return;}}if(home)break;bool go=false;while(true){int t=s.t[p];if(!openAt(s,p,m,k,r))break;if(!alive())return;if(t==INN){inn=true;break;}int u=stone?0:PUSH[t];if(!u)break;if(u>0){st=u;go=true;break;}int q=max(1,p+u);if(q==p)break;p=q;}if(!go)break;}
 for(int i=0;i<s.ng;i++)if(m>>i&1&&s.g[i].hp>0){Gh&g=s.g[i];if(home){hitHome(s,g);continue;}g.pos=p;g.moved=1;if(inn&&!g.slept){g.slept=1;g.sleep=1;}if(!s.t[p]&&(s.farm>>p&1)&&g.grow<3){g.hp*=1.5;g.grow++;}}}
static void goGhost(S&s,unsigned m,int d,Rng&r){if(!REC){goGhost0(s,m,d,r);return;}cur.clear();double c0=s.coin;int from=0,al=0;for(int i=0;i<s.ng;i++)if(m>>i&1&&s.g[i].hp>0)from=s.g[i].pos,al++;goGhost0(s,m,d,r);Best&b=bestChain[ch(s)];if(s.coin-c0>b.v){b.v=s.coin-c0;b.d=d;b.from=from;b.al=al;b.h=cur;}}
static int walkMe(S&s,int d){if(d<0){s.me=s.me?max(1,s.me+d):0;return s.me;}s.me+=d;if(s.me>=N){s.me-=N;s.coin+=5*CM[ch(s)];}return s.me;}
// 同行是冤家：一条街（四格）上不许有两家一样的店
static bool rival(const S&s,int p,int t){if(!SAME)return false;int b=(p-1)/4;for(int i=1;i<=4;i++)if(s.t[b*4+i]==t)return true;return false;}
static int newCard(int slot,Rng&r){return ONLY?ONLY:(KEEP&&slot==0)?KEEP:1+r.n(NT-1);}
static double upc(const S&s,int p){return COST[(int)s.t[p]]*(s.lv[p]+1)*CM[ch(s)];}
// 动作：a=0无 1..3盖第几张图纸 4升星 5催租
static bool doAct(S&s,int a,Rng&r){int p=s.me;if(!p||!a)return false;if(a<=3){int t=s.shelf[a-1];if(s.t[p]||!(MASK>>t&1)||rival(s,p,t)||s.coin<COST[t]*CM[ch(s)])return false;s.coin-=COST[t]*CM[ch(s)];s.t[p]=t;s.lv[p]=1;s.lamp[p]=1;s.shelf[a-1]=newCard(a-1,r);retab(s);return true;}if(a==4){if(!s.t[p]||s.lv[p]>=MAXL||(PRESET&&s.stage>=3)||s.coin<upc(s,p))return false;s.coin-=upc(s,p);s.lv[p]++;s.lamp[p]++;retab(s);return true;}unsigned m=0;for(int i=0;i<s.ng;i++)if(s.g[i].hp>0&&s.g[i].pos==p)m|=1u<<i;if(!m||!s.t[p])return false;if(LAMP==3)s.lamp[p]=!s.cut[p];int k=0;return openAt(s,p,m,k,r);}
static void compact(S&s){int j=0;for(int i=0;i<s.ng;i++)if(s.g[i].hp>0)s.g[j++]=s.g[i];s.ng=j;}
static void beginStage(S&s,Rng&w){int c=ch(s),i=s.stage%3;for(int k=0;k<3;k++)s.shelf[k]=newCard(k,w);s.turn=0;s.ng=0;s.iq=0;s.me=0;s.hold=0;memset(s.cut,0,sizeof s.cut);s.nq=0;auto add=[&](double hp,int k){s.q[s.nq]=hp*HPM;s.qk[s.nq++]=k;};if(i==2){add(c==0?60:c==1?200:600,4+c);add(HS[c]*.9,0);add(HS[c]*.9,0);}else{int n=4+i+(c>0);for(int k=0;k<n;k++){double hp=HS[c]*(.85+.35*w.u());int kd=0;if(s.stage>0&&w.n(10)<3){kd=1+w.n(3);hp*=kd==1?.7:kd==2?1.5:1;}add(hp,kd);}}retab(s);}
static bool over(const S&s){return s.iq>=s.nq&&s.ng==0;}
struct Roll{int n;signed char d[6];};
static int face(int t,Rng&r){return t==0?1+r.n(6):t==1?1+r.n(3):t==2?4+r.n(3):-(1+r.n(3));}
static Roll top(S&s,Rng&r){for(int i=0;i<s.ng;i++)s.g[i].moved=0;if(s.iq<s.nq){Gh g{0,0,0,0,s.qk[s.iq],0,s.q[s.iq],s.q[s.iq]};s.iq++;s.g[s.ng++]=g;}for(int i=0;i<s.ng;i++)if(s.g[i].sleep){s.g[i].sleep=0;s.g[i].moved=1;}lampReset(s);Roll q;q.n=0;for(int k=0;k<DICE;k++){if(!s.nd){for(int i=0;i<s.nb;i++)s.draw[i]=s.bag[i];s.nd=s.nb;}int j=r.n(s.nd);int t=s.draw[j];s.draw[j]=s.draw[--s.nd];q.d[q.n++]=face(t,r);}if(s.hold){q.d[q.n++]=s.hold;s.hold=0;}
 for(int i=0;i<s.ng;i++)if(s.g[i].kind==5&&!s.g[i].moved&&q.n){int b=0;for(int k=1;k<q.n;k++)if(q.d[k]>q.d[b])b=k;int d=q.d[b];q.d[b]=q.d[--q.n];goGhost(s,1u<<i,d,r);}return q;}
struct Step{signed char d,to,a;};// to: -1自己 -2留着 其余=妖怪的下标
struct Seq{Step s[6];int n;};
static void endTurn(S&s,Rng&r){unsigned m[12];int g=groups(s,m);for(int i=0;i<g;i++){bool mv=false;for(int j=0;j<s.ng;j++)if(m[i]>>j&1)mv|=s.g[j].moved;if(!mv)goGhost(s,m[i],4,r);}compact(s);s.turn++;if(s.turn>=TURNS){for(int i=0;i<s.ng;i++)hitHome(s,s.g[i]);compact(s);s.iq=s.nq;}}
static void one(S&s,const Step&x,Rng&r){if(x.to==-2){s.hold=x.d;return;}if(x.to==-1){walkMe(s,x.d);doAct(s,x.a,r);return;}if(s.g[(int)x.to].hp<=0)return;unsigned m=0;for(int j=0;j<s.ng;j++)if(s.g[j].hp>0&&(j==x.to||same(s.g[j],s.g[(int)x.to])))m|=1u<<j;goGhost(s,m,x.d,r);}
int STY=0;// 1=从不留妖怪长肉 2=从不把骰子留给自己以外… 备用
static Seq randomSeq(S&s,const Roll&q,Rng&r,bool smart){Seq e;e.n=0;signed char d[6];int n=q.n;memcpy(d,q.d,6);bool held=false;while(n>0){unsigned m[12];int g=groups(s,m);int un[12],nu=0,an[12],na=0;for(int i=0;i<g;i++){bool mv=false;int f=-1;for(int j=0;j<s.ng;j++)if(m[i]>>j&1){mv|=s.g[j].moved;f=j;}if(!mv)un[nu++]=f;an[na++]=f;}Step x;int k=r.n(n);x.d=d[k];x.a=0;if(n<=nu)x.to=un[r.n(nu)];else{int z=r.n(10);if(z<(nu?4:1)&&nu)x.to=un[r.n(nu)];else if(z==9&&na)x.to=an[r.n(na)];else if(z==8&&!held&&!NOHOLD){x.to=-2;held=true;}else x.to=-1;}
  if(x.to==-1){int p=s.me+x.d;if(x.d<0)p=max(1,p);p%=N;bool on=false;for(int j=0;j<s.ng;j++)on|=s.g[j].hp>0&&s.g[j].pos==p;if(p==0)x.a=0;else if(!s.t[p])x.a=r.n(smart?8:4)?1+r.n(3):0;else x.a=on&&r.n(2)?5:r.n(6)?4:0;}
  d[k]=d[--n];e.s[e.n++]=x;one(s,x,r);}return e;}
static double nextVal(const S&s){double v=0;double hv=HS[ch(s)]*.9;for(int i=0;i<s.ng;i++){const Gh&g=s.g[i];double e=0;for(int d=1;d<=6;d++){double q=min((double)s.T.pay[(int)g.pos][d],(double)g.hp);e+=q;if(g.pos+d>=N)e-=hv*ceil(g.hp/THR[ch(s)])*.7;}v+=e/6+.25*(N-g.pos)/N*HS[ch(s)]*.3;}return v;}
static double W(const S&a,const S&b,double pv,double nv){double hv=HS[ch(a)]*.9;return (b.coin-a.coin)-hv*(a.hearts-b.hearts)+pv*(b.T.pot-a.T.pot)*CM[ch(a)]+nv*nextVal(b);}
static Seq pick(const S&s,const Roll&q,Rng&r,int M,double pv,double nv,vector<pair<double,Seq>>*all=nullptr){Seq best;best.n=0;double bv=-1e18;for(int k=0;k<M;k++){S z=s;Seq e=randomSeq(z,q,r,true);endTurn(z,r);double v=W(s,z,pv,nv);if(all)all->push_back({v,e});if(v>bv)bv=v,best=e;}return best;}
static void play(S&s,const Seq&e,Rng&r){for(int i=0;i<e.n;i++)one(s,e.s[i],r);endTurn(s,r);}
int LM=14;static void heal(S&s){double hc=6*CM[min(2,ch(s))];while(s.hearts<=6&&s.coin>=hc*1.0){s.coin-=hc;s.hearts++;}}
static void lite(S&s,Rng&r){while(s.hearts>0&&!over(s)){Roll q=top(s,r);Seq e=pick(s,q,r,LM,5,.6);play(s,e,r);}}
static void addDie(S&s,Rng&r){if(s.nb<16&&r.n(3))s.bag[s.nb++]=1+r.n(3);}
static double finish(S&z,Rng&r,int more){double v=0;for(int k=0;;k++){int t0=z.turn;lite(z,r);(void)t0;if(z.hearts<=0)return v;v+=10+min(z.hearts,10);z.coin+=2*CM[ch(z)]*(TURNS-z.turn>0?TURNS-z.turn:0);if(k==more||z.stage+1>=9)break;z.stage++;heal(z);beginStage(z,r);}int c=ch(z);return v+3*log(1+z.coin/HS[c])+5*log(1+z.T.pot/HS[c]);}
int CAND=9,ROLL=9,MORE=1,SAMP=260;long same0=0,all0=0,milk=0,canKill=0;
static double instant(const S&s,const Seq&e,Rng r,int&kills){S z=s;play(z,e,r);kills=0;return z.coin-s.coin;}
static Seq think(const S&s,const Roll&q,Rng&r){vector<pair<double,Seq>>v;pick(s,q,r,SAMP,8,1,&v);sort(v.begin(),v.end(),[](auto&a,auto&b){return a.first>b.first;});vector<Seq>c;vector<double>key;for(auto&x:v){bool dup=false;for(double k:key)if(fabs(k-x.first)<1e-6)dup=true;if(dup)continue;key.push_back(x.first);c.push_back(x.second);if((int)c.size()>=CAND)break;}
 Seq g=pick(s,q,r,SAMP,3,0);c.push_back(g);vector<double>sc(c.size(),0);for(int k=0;k<ROLL;k++){uint64_t sd=(((uint64_t)r.r()<<31)^r.r())|1;for(size_t i=0;i<c.size();i++){Rng z{sd};S t=s;play(t,c[i],z);sc[i]+=finish(t,z,MORE);}}int b=0;for(size_t i=1;i<c.size();i++)if(sc[i]>sc[b])b=i;
 // 能马上多收钱却没收的比例
 double bi=0,ga=0;int x;Rng z{12345};bi=instant(s,c[b],z,x);ga=instant(s,g,z,x);all0++;if(ga>bi+1)milk++;return c[b];}
// 报告里那个局面：同一把骰子 1、6、4、6，两种分法，各往后打到第一章结束（后面来什么妖怪每遍都随机）
static void demo(int n,uint64_t s0,bool strong){Seq pl[2]={{{{6,-1,2},{6,0,0},{4,0,0},{1,-2,0}},4},{{{1,0,0},{6,-1,0},{6,0,0},{4,-1,2}},4}};const char*nm[2]={"当场宰","养肥再宰"};
 for(int k=0;k<2;k++){int ok=0;double c1=0,hp=0;int star=0,at=0;for(int i=0;i<n;i++){Rng r{((s0+i)*0x9E3779B97F4A7C15ULL)|1};for(int j=0;j<9;j++)r.r();S s;memset(&s,0,sizeof s);s.hearts=9;s.nb=6;s.bag[4]=1;s.bag[5]=2;s.stage=1;s.t[4]=TOLL;s.t[8]=NOOD;s.t[9]=SLIDE;s.t[12]=INN;s.lv[4]=s.lv[8]=s.lv[9]=s.lv[12]=1;s.farm=1u<<1|1u<<2|1u<<10|1u<<14;s.red=1u<<4|1u<<16;beginStage(s,r);s.coin=22;s.shelf[0]=FEED;s.shelf[1]=BACK;s.shelf[2]=TOLL;Gh g{0,0,0,0,0,0,14,14};s.g[s.ng++]=g;s.iq=1;lampReset(s);
   play(s,pl[k],r);c1=s.coin;hp=s.ng?s.g[0].hp:0;at=s.ng?s.g[0].pos:0;
   while(true){if(strong)while(s.hearts>0&&!over(s)){Roll q=top(s,r);Rng z{r.r()*2ULL+1};Seq e=think(s,q,z);play(s,e,r);}else lite(s,r);if(s.hearts<=0)break;if(s.stage==2){ok++;for(int p=1;p<N;p++)star+=s.lv[p];break;}s.coin+=2*max(0,TURNS-s.turn);s.stage++;heal(s);beginStage(s,r);}}
  printf("%s：这回合完了剩%.0f块，妖怪%.0f血在%d号；往后打%d遍，过第一章 %d 次（%.1f%%），过关时全街平均 %.1f 颗星\n",nm[k],c1,hp,at,n,ok,100.0*ok/n,star/(double)max(1,ok));}}
int built[NT],bl[NT],lead[NT];double shopsAt[3],cntAt[3],coinAt[3];
unsigned MASK0=~0u;static int run(int mode,uint64_t seed,bool say){MASK=MASK0;Rng w{seed*0x9E3779B97F4A7C15ULL|1},r{seed*0xD1342543DE82EF95ULL|1};for(int i=0;i<9;i++)w.r(),r.r();S s;memset(&s,0,sizeof s);s.hearts=10;s.coin=COIN0;s.nb=6;s.bag[4]=1;s.bag[5]=2;while(__builtin_popcount(s.farm)<4)s.farm|=1u<<(1+w.n(16));while(__builtin_popcount(s.red)<2){int p=1+w.n(16);if(!(s.farm>>p&1))s.red|=1u<<p;}if(NOFARM)s.farm=0;
 int p0;do p0=1+w.n(16);while(s.farm>>p0&1);s.t[p0]=NOOD;s.lv[p0]=1;memset(inc,0,sizeof inc);
 for(s.stage=0;s.stage<9;s.stage++){if(PRESET&&s.stage==3){memset(s.t,0,sizeof s.t);memset(s.lv,0,sizeof s.lv);s.t[5]=SLIDE;s.t[8]=KICK;s.t[6]=BACK;s.lv[5]=s.lv[8]=s.lv[6]=3;MASK=0;MAXL=3;s.hearts=10;}beginStage(s,w);while(s.hearts>0&&!over(s)){Roll q=top(s,w);Seq e;if(mode==1){S z=s;e=randomSeq(z,q,r,false);}else if(mode==2)e=pick(s,q,r,SAMP,3,0);else if(mode==4)e=pick(s,q,r,SAMP,8,1);else e=think(s,q,r);REC=true;play(s,e,w);REC=false;}
  if(say){printf("第%d关 心%d 钱%.0f 一颗骰子平均收%.0f：",s.stage+1,s.hearts,s.coin,s.T.pot);for(int p=1;p<N;p++)if(s.t[p])printf("%d%s%d ",p,NM[(int)s.t[p]],s.lv[p]);puts("");}
  if(s.stage%3==2){int k=0;for(int p=1;p<N;p++)k+=s.t[p]>0;shopsAt[s.stage/3]+=k;cntAt[s.stage/3]++;coinAt[s.stage/3]+=s.coin;}if(s.hearts<=0)break;s.coin+=2*CM[ch(s)]*max(0,TURNS-s.turn);addDie(s,w);if(s.stage<8){heal(s);}}
 for(int p=1;p<N;p++)if(s.t[p])built[(int)s.t[p]]++,bl[(int)s.t[p]]+=s.lv[p];if(s.stage>=9){int b=1;for(int k=1;k<NT;k++)if(inc[k]>inc[b])b=k;lead[b]++;}return s.stage;}
int main(int c,char**v){string m=v[1];int n=atoi(v[2]);uint64_t s0=atoll(v[3]);bool say=c>4;auto E=[](const char*k,auto&x){if(getenv(k))x=atof(getenv(k));};E("LAMP",LAMP);E("ONLY",ONLY);E("KEEP",KEEP);E("SAME",SAME);E("FAT",FAT);E("PM",PM);E("NOHOLD",NOHOLD);E("NOFARM",NOFARM);E("COIN0",COIN0);E("CM1",CM[1]);E("CM2",CM[2]);E("PRESET",PRESET);E("H1",HS[1]);E("H2",HS[2]);E("T1",THR[1]);E("T2",THR[2]);E("MAXL",MAXL);for(int i=1;i<NT;i++)COST[i]*=PM;E("CAP",CAP);E("HPM",HPM);E("ROLL",ROLL);E("CAND",CAND);E("LM",LM);E("MORE",MORE);E("DICE",DICE);E("SAMP",SAMP);if(getenv("OFF")){string o=getenv("OFF");size_t i=0;while(i<o.size()){size_t j=o.find(',',i);if(j==string::npos)j=o.size();MASK&=~(1u<<atoi(o.substr(i,j-i).c_str()));i=j+1;}}
 if(m=="例子"||m=="例子强"){demo(n,s0,m=="例子强");return 0;}
 MASK0=MASK;int mode=m=="瞎分"?1:m=="只顾眼前"?2:m=="看一步"?4:3;int win=0,ge3=0,ge6=0;double sum=0;for(int i=0;i<n;i++){int g=run(mode,s0+i,say);win+=g>=9;ge3+=g>=3;ge6+=g>=6;sum+=g;}printf("%s 通关 %d/%d（%.0f%%） 过第一章%.0f%% 过第二章%.0f%% 平均过 %.1f 关 最长一串%d家",m.c_str(),win,n,100.0*win/n,100.0*ge3/n,100.0*ge6/n,sum/n,maxK);if(mode==3)printf("；%.0f%% 的回合故意少收眼前的钱",100.0*milk/max(1L,all0));printf("；平均每局宰掉%.1f只养肥的、白升%.1f星",fatKills/(double)n,fatStars/(double)n);puts("");if(getenv("INFO")){for(int i=0;i<3;i++)printf("  第%d章末平均开店%.1f家 剩钱%.0f；",i+1,shopsAt[i]/max(1.,cntAt[i]),coinAt[i]/max(1.,cntAt[i]));puts("");}if(mode==3){printf("  赢的局里挣最多的：");for(int k=1;k<NT;k++)if(lead[k])printf("%s%d ",NM[k],lead[k]);printf("| 平均开店：");for(int k=1;k<NT;k++)printf("%s%.1f(%.1f星) ",NM[k],built[k]/(double)n,bl[k]/(double)max(1,built[k]));puts("");}if(getenv("CHAIN"))for(int c=0;c<3;c++){Best&b=bestChain[c];printf("  第%d章最爽的一颗：%d只妖怪从%d号走%d步，一共收%.0f：",c+1,b.al,b.from,b.d,b.v);for(auto&h:b.h)printf("%d号%s%d星收%.0f → ",h.p,NM[h.t],h.lv,h.q);puts("完");}}
