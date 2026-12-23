// 《手撕地牢》规则粗跑：不是游戏，只是让程序按规则打架，看不同打法差多少。用法见 run.sh
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cmath>
#include <string>
#include <algorithm>
using namespace std;
enum{NO,BIG,DBL,FIRE,SCARE,EAT,BOOM,RICH,REB,WEAK,NW,NAME=NW};
long bossTear=0,bossKill=0;
static const char*NM[]={"-","巨大","双倍","着火","胆小","贪吃","爆炸","值钱","反骨","废物","【名字】"};
struct Rng{unsigned long long s;unsigned r(){s^=s<<13;s^=s>>7;s^=s<<17;return unsigned(s>>11);}int n(int k){return r()%k;}double u(){return (r()&0xFFFFFF)/16777216.0;}};
const int N=7,MM=12;static const int D[4][2]={{1,0},{-1,0},{0,1},{0,-1}};
struct Mon{int x,y,hp,mhp,dmg;signed char st[9],kn[9];int n;int wind,ax,ay,dir,kind,burn,flee,torn;bool on,boss;int act()const{return n?st[n-1]:NO;}};
struct St{int px,py,hp,mhp,base;signed char wL[NW],mL[NW],wT[NW],mT[NW],h[4];int nh,coin,eatk,turn,fl;bool moved;int acts;Mon m[MM];int nm;bool dead,saved;int shy,hits,bonus;
 int W(int k)const{return wL[k]+wT[k];}int M(int k)const{return mL[k]+mT[k];}};
int KEEP=0,FATN=4;int NHP=2,NAT=2,HANDB=0;int HAND=3,GEN=1,PAYB=2;
int at(const St&s,int x,int y){for(int i=0;i<s.nm;i++)if(s.m[i].on&&s.m[i].x==x&&s.m[i].y==y)return i;return -1;}
bool in(int x,int y){return x>=0&&y>=0&&x<N&&y<N;}
int alive(const St&s){int c=0;for(int i=0;i<s.nm;i++)c+=s.m[i].on;return c;}
void sweep(St&s,Rng&r);
void hurtMe(St&s,int d,Rng&r,int by=-1){if(d<=0||s.dead)return;if(s.M(REB)&&by>=0&&s.m[by].on)s.m[by].hp-=d*(1+s.M(REB));if(s.M(RICH)){while(d>0&&s.coin>=2+s.fl){s.coin-=2+s.fl;d--;}}bool tp=false;if(s.M(SCARE)&&d>0){d=(d+1)/2;tp=true;}s.hp-=d;
 if(s.hp<=0){if(s.M(BOOM)&&!s.saved){s.saved=true;s.mT[BOOM]=0;s.hp=1;for(int k=0;k<s.nm;k++)if(s.m[k].on&&abs(s.m[k].x-s.px)<=1&&abs(s.m[k].y-s.py)<=1)s.m[k].hp-=6+4*s.fl;return;}s.dead=true;return;}
 if(tp){int bx=s.px,by2=s.py,b=-1;for(int x=0;x<N;x++)for(int y=0;y<N;y++){if(at(s,x,y)>=0)continue;int d2=99;for(int k=0;k<s.nm;k++)if(s.m[k].on)d2=min(d2,abs(s.m[k].x-x)+abs(s.m[k].y-y));if(d2>b){b=d2;bx=x;by2=y;}}s.px=bx;s.py=by2;}}
void topOff(Mon&m){if(m.act()==BIG){m.hp=(m.hp+1)/2;m.mhp=(m.mhp+1)/2;}}
void topOn(St&s,int i,bool split){Mon&m=s.m[i];if(m.act()==BIG){m.hp*=2;m.mhp*=2;}if(m.act()==SCARE)m.wind=0;if(m.act()==DBL&&split&&!m.boss){int j=-1;for(int k=0;k<s.nm;k++)if(!s.m[k].on){j=k;break;}if(j<0&&s.nm<MM)j=s.nm++;if(j<0)return;int o=-1;for(int k=0;k<4;k++){int x=m.x+D[k][0],y=m.y+D[k][1];if(in(x,y)&&at(s,x,y)<0&&!(x==s.px&&y==s.py)){o=k;break;}}if(o<0){s.m[j].on=false;return;}Mon c=m;c.n--;c.x+=D[o][0];c.y+=D[o][1];c.wind=0;if(c.n)c.kn[c.n-1]=1;s.m[j]=c;if(c.act()==BIG){s.m[j].hp*=2;s.m[j].mhp*=2;}}}
void push(St&s,int i,int w){Mon&m=s.m[i];if(m.n>=9)return;topOff(m);m.st[m.n]=w;m.kn[m.n]=1;m.n++;topOn(s,i,true);}
int pop(St&s,int i){Mon&m=s.m[i];topOff(m);int w=m.st[--m.n];if(m.n){m.kn[m.n-1]=1;topOn(s,i,true);}return w;}
int LayDie[10];bool REC=false;
void die(St&s,int i,Rng&r){Mon&m=s.m[i];if(!m.on)return;m.on=false;int nn=m.n;int c=(1+s.fl)*(PAYB==2?(1<<min(nn,8)):1+nn);if(m.act()==RICH)c*=3;if(m.act()==WEAK)c=1;if(m.boss){c+=10*(1+s.fl);if(REC)bossKill++;}s.coin+=c;s.eatk++;if(KEEP==2&&!m.boss&&nn>=FATN)s.bonus++;if(s.M(EAT))s.hp=min(s.mhp,s.hp+s.M(EAT));if(REC)LayDie[min(9,nn)]++;
 if(m.act()==BOOM){int d=max(3+2*s.fl,m.mhp/2);for(int k=0;k<s.nm;k++)if(s.m[k].on&&abs(s.m[k].x-m.x)<=1&&abs(s.m[k].y-m.y)<=1)s.m[k].hp-=d;if(abs(s.px-m.x)<=1&&abs(s.py-m.y)<=1)hurtMe(s,2,r);sweep(s,r);}}
void sweep(St&s,Rng&r){for(int k=0;k<s.nm;k++)if(s.m[k].on&&s.m[k].hp<=0)die(s,k,r);}
int wdmg(const St&s){int d=s.base+s.W(EAT)*min(5,s.eatk)*(1+s.fl)/2;if(s.W(BIG)>1)d=d*(1+s.W(BIG))/2;if(s.wT[WEAK])d=1;return max(1,d);}
int mdmg(const Mon&m){int d=m.dmg;int a=m.act();if(a==BIG)d*=2;if(a==WEAK)d=1;return d;}
void hit(St&s,int i,Rng&r){s.shy=0;Mon&t=s.m[i];int dx=t.x-s.px,dy=t.y-s.py,d=wdmg(s),tx=t.x,ty=t.y;s.coin+=s.W(RICH)*(1+s.fl);
 if(s.W(BOOM)&&(s.wT[BOOM]||s.hits==0)){int L=s.W(BOOM);if(s.wT[BOOM])s.wT[BOOM]--;for(int k=0;k<s.nm;k++)if(s.m[k].on&&abs(s.m[k].x-tx)<=1&&abs(s.m[k].y-ty)<=1)s.m[k].hp-=d*(1+L);s.hits++;sweep(s,r);return;}s.hits++;
 for(int q=0;q<1+s.W(DBL);q++){for(int o=-1;o<=1;o++){if(o&&!s.W(BIG))continue;int x=tx+(dx?0:o),y=ty+(dx?o:0);int k=at(s,x,y);if(k<0)continue;Mon&m=s.m[k];m.hp-=d;if(s.W(FIRE))m.burn=max(m.burn,3*s.W(FIRE));if(s.W(REB)&&m.hp>0)for(int z=0;z<4;z++){int e=at(s,m.x+D[z][0],m.y+D[z][1]);if(e>=0)s.m[e].hp-=mdmg(m)*(1+s.W(REB))*(1+s.fl);}
   if(s.W(SCARE)&&m.hp>0&&!m.boss){for(int z=0;z<1+s.W(SCARE);z++){int nx=m.x+dx,ny=m.y+dy;if(in(nx,ny)&&at(s,nx,ny)<0){m.x=nx;m.y=ny;}else{m.hp-=s.W(SCARE)*(1+s.fl);int e=at(s,nx,ny);if(e>=0)s.m[e].hp-=s.W(SCARE)*(1+s.fl);break;}}m.wind=0;}}sweep(s,r);}}
bool zone(const Mon&m,int x,int y){if(m.kind==1){for(int k=1;k<N;k++)if(m.x+D[m.dir][0]*k==x&&m.y+D[m.dir][1]*k==y)return true;return false;}int R=m.act()==BIG?1:0;return abs(x-m.ax)<=R&&abs(y-m.ay)<=R;}
bool zoneMe(const St&s,const Mon&m,int x,int y){if(zone(m,x,y))return true;if(!s.M(BIG))return false;for(int k=0;k<4;k++)if(zone(m,x+D[k][0],y+D[k][1]))return true;return false;}
void strike(St&s,int i,Rng&r){Mon&m=s.m[i];m.wind=0;int d=mdmg(m);if(m.kind==1){int x=m.x,y=m.y;for(int k=0;k<N;k++){x+=D[m.dir][0];y+=D[m.dir][1];if(!in(x,y))return;if(x==s.px&&y==s.py){hurtMe(s,d,r,i);return;}int e=at(s,x,y);if(e>=0){s.m[e].hp-=d*(1+s.fl);return;}}return;}
 for(int k=0;k<s.nm;k++)if(k!=i&&s.m[k].on&&zone(m,s.m[k].x,s.m[k].y))s.m[k].hp-=d*(1+s.fl);if(zoneMe(s,m,s.px,s.py))hurtMe(s,d,r,i);}
void step(St&s,int i,int sg,int gx,int gy,Rng&r){Mon&m=s.m[i];int b=-1;double bd=1e9;int o=r.n(4);for(int q=0;q<4;q++){int k=(q+o)&3;int x=m.x+D[k][0],y=m.y+D[k][1];if(!in(x,y)||at(s,x,y)>=0||(x==s.px&&y==s.py))continue;double d=sg*(m.kind==1&&sg>0?min(abs(x-gx),abs(y-gy))*2+(abs(x-gx)+abs(y-gy)<3?1:0):abs(x-gx)+abs(y-gy));if(d<bd){bd=d;b=k;}}if(b>=0){m.x+=D[b][0];m.y+=D[b][1];}}
void mons(St&s,Rng&r){for(int i=0;i<s.nm;i++){Mon&m=s.m[i];if(!m.on||s.dead)continue;int a=m.act();int dist=abs(m.x-s.px)+abs(m.y-s.py);
   if(a==SCARE&&!m.boss){m.wind=0;step(s,i,-1,s.px,s.py,r);if(++m.flee>7)m.on=false;continue;}
   if(a==EAT){int v=-1;for(int k=0;k<s.nm;k++)if(k!=i&&s.m[k].on&&!s.m[k].boss&&s.m[k].hp<=m.hp&&abs(s.m[k].x-m.x)+abs(s.m[k].y-m.y)==1)v=k;if(v>=0){Mon&e=s.m[v];e.on=false;m.hp+=e.hp;m.mhp+=e.mhp;int w=m.st[m.n-1];m.n--;for(int z=0;z<e.n&&m.n<7;z++){m.st[m.n]=e.st[z];m.kn[m.n]=e.kn[z];m.n++;}m.st[m.n]=w;m.kn[m.n]=1;m.n++;continue;}}
   if(a==REB){int v=-1,vd=99;for(int k=0;k<s.nm;k++)if(k!=i&&s.m[k].on){int d=abs(s.m[k].x-m.x)+abs(s.m[k].y-m.y);if(d<vd)vd=d,v=k;}if(v>=0){m.wind=0;if(vd==1){s.m[v].hp-=mdmg(m)*2*(1+s.fl);}else step(s,i,1,s.m[v].x,s.m[v].y,r);continue;}}
   if(s.shy>0){m.wind=0;continue;}
   if(m.wind)strike(s,i,r);else if(m.kind==1&&(m.x==s.px||m.y==s.py)){m.wind=1;m.dir=m.x==s.px?(s.py>m.y?2:3):(s.px>m.x?0:1);}else if(m.kind==0&&dist==1){m.wind=1;m.ax=s.px;m.ay=s.py;}else step(s,i,1,s.px,s.py,r);}
 for(int i=0;i<s.nm;i++){Mon&m=s.m[i];if(!m.on)continue;if(m.burn>0){int b=min(m.burn,1+(m.burn-1)/3);m.burn--;m.hp-=b*(1+s.fl);}if(m.act()==FIRE){m.hp-=1+s.fl;for(int k=0;k<s.nm;k++)if(k!=i&&s.m[k].on&&abs(s.m[k].x-m.x)+abs(s.m[k].y-m.y)==1)s.m[k].hp-=2+2*s.fl;if(abs(s.px-m.x)+abs(s.py-m.y)==1)hurtMe(s,1,r);}
  if(s.M(FIRE)&&abs(s.px-m.x)+abs(s.py-m.y)==1)m.hp-=s.M(FIRE)*(1+s.fl);}
 sweep(s,r);s.turn++;if(s.shy>0)s.shy--;s.moved=false;s.acts=1+min(2,s.M(DBL));
 if(s.turn%6==0&&alive(s)){int b=-1;for(int i=0;i<s.nm;i++)if(s.m[i].on&&(HANDB||!s.m[i].boss)&&(b<0||s.m[i].hp>s.m[b].hp))b=i;if(b>=0)push(s,b,1+r.n(NW-1));}}
struct Act{int t,a,b;};// 0收手 1走 2砍 3撕 4拍刀 5拍自己 6拍怪
int allow=0x7f,habit=0;
int acts(const St&s,Act*A){int n=0;A[n++]={0,0,0};for(int k=0;k<4;k++){int x=s.px+D[k][0],y=s.py+D[k][1];if(!in(x,y))continue;int i=at(s,x,y);if(i<0){if(!s.moved)A[n++]={1,k,0};}else if(s.acts>0){bool can=(allow>>3&1)&&s.m[i].n&&s.nh<HAND&&!(habit==1&&s.m[i].torn);if(!(habit==2&&can))A[n++]={2,i,0};if(can)A[n++]={3,i,0};if(allow>>6&1)for(int h=0;h<s.nh;h++)A[n++]={6,h,i};}}
 if(s.acts>0)for(int h=0;h<s.nh;h++){if(allow>>4&1)A[n++]={4,h,0};if(allow>>5&1)A[n++]={5,h,0};}return n;}
void rmh(St&s,int h){for(int k=h;k+1<s.nh;k++)s.h[k]=s.h[k+1];s.nh--;}
void doAct(St&s,Act a,Rng&r){if(a.t==0){mons(s,r);return;}if(a.t==1){s.px+=D[a.a][0];s.py+=D[a.a][1];s.moved=true;}else{s.acts--;if(a.t==2)hit(s,a.a,r);else if(a.t==3){s.m[a.a].torn++;int w=pop(s,a.a);if(w==NAME){s.m[a.a].on=false;s.coin+=10*(1+s.fl);s.mhp+=NHP;s.hp=min(s.mhp,s.hp+NHP+2);s.base+=NAT*(1+s.fl);if(REC)bossTear++;}else s.h[s.nh++]=w;}
  else{int w=s.h[a.a];rmh(s,a.a);if(a.t==4)s.wT[w]++;else if(a.t==5){s.mT[w]++;if(w==BIG){s.mhp+=2;s.hp+=2;}if(w==DBL)s.acts++;if(w==WEAK)s.shy=2;}else push(s,a.b,w);}}
 if(s.dead)return;if(s.moved&&s.acts<=0)mons(s,r);}
bool cleared(const St&s){return alive(s)==0;}
int threat(const St&s,int x,int y){int d=0;for(int i=0;i<s.nm;i++)if(s.m[i].on&&s.m[i].wind&&zoneMe(s,s.m[i],x,y))d+=mdmg(s.m[i]);return d;}
Act quick(const St&s,Rng&r){Act A[80];int n=acts(s,A);int here=threat(s,s.px,s.py);double b=-1e9;Act best=A[0];for(int i=0;i<n;i++){double v=r.u()*1.2;const Act&a=A[i];
  if(a.t==0)v+=here&&!s.moved?-6:0.2;else if(a.t==1){int x=s.px+D[a.a][0],y=s.py+D[a.a][1];int d=99;for(int k=0;k<s.nm;k++)if(s.m[k].on)d=min(d,abs(s.m[k].x-x)+abs(s.m[k].y-y));bool adj=false;for(int k=0;k<4;k++)if(at(s,s.px+D[k][0],s.py+D[k][1])>=0)adj=true;v+=1.6*(here-threat(s,x,y))+(s.acts>0&&adj?-1.2:1.0-.35*d);}
  else if(a.t==2){v+=2.6;if(s.m[a.a].hp<=wdmg(s)*(1+s.W(DBL)))v+=1.6;}else if(a.t==3)v+=(s.m[a.a].act()==NAME?6:0)+2.0+(s.m[a.a].act()==BIG?.8:0)-(s.nh>=2?.6:0);else if(a.t==4)v+=1.3+(s.h[a.a]==WEAK?-3:0);else if(a.t==5)v+=1.2;else{int w=s.h[a.a];v+=1.0;if(w==SCARE||w==REB||w==WEAK)v+=1.3;if((w==FIRE||w==EAT||w==BOOM)&&alive(s)>2)v+=.9;}
  if(v>b){b=v;best=a;}}return best;}
static double VW[NW]={0,1.8,2.6,1.7,1.4,1.8,1.6,1.4,1.4,-1},VM[NW]={0,1.8,2.4,1.5,1.3,1.8,1.5,1.2,1.3,.3};
double value(const St&s){if(s.dead)return 0;int hp=min(s.hp,s.mhp-2*s.mT[BIG]);double v=6+1.6*min(hp,6)+.8*max(0,hp-6)+1.8*log2(1+s.coin/(double)(1+s.fl))+1.2*s.base;double bh=0;for(int k=0;k<s.nh;k++)bh=max(bh,max(VW[s.h[k]],VM[s.h[k]]));v+=1.4*bh+.25*s.nh;if(KEEP==2)v+=2.2*min(2,s.bonus)*(s.nh>1?1:.5);double left=0;for(int i=0;i<s.nm;i++)if(s.m[i].on)left+=.5+.05*s.m[i].hp/(1+s.fl);return max(0.1,v-left);}
void hide(St&s,Rng&r){for(int i=0;i<s.nm;i++)for(int k=0;k<s.m[i].n;k++)if(!s.m[i].kn[k])s.m[i].st[k]=1+r.n(NW-1);}
int ROLL=10,DEP=8;
Act think(const St&s,Rng&r){Act A[80];int n=acts(s,A);if(n==1)return A[0];double v[80]={0};for(int k=0;k<ROLL;k++){unsigned long long sd=r.r()|1;for(int i=0;i<n;i++){Rng q{sd*2654435761ULL+1};St z=s;hide(z,q);int t0=z.turn;doAct(z,A[i],q);int g=0;while(z.turn<t0+DEP&&!z.dead&&!cleared(z)&&g++<60)doAct(z,quick(z,q),q);v[i]+=value(z);}}int b=0;for(int i=1;i<n;i++)if(v[i]>v[b])b=i;return A[b];}
int BLY=5;double HPG=5;int DMG=2,MORE=2;
void room(St&s,int fl,int rm,Rng&r){s.fl=fl;s.nm=0;s.turn=0;s.px=3;s.py=6;s.hits=0;s.eatk=0;s.nh=0;s.moved=false;s.shy=s.mL[WEAK]?2:0;if(rm==0)s.saved=false;s.mhp-=2*s.mT[BIG];s.hp=min(s.hp,s.mhp);memset(s.wT,0,sizeof s.wT);memset(s.mT,0,sizeof s.mT);s.acts=1+min(2,s.M(DBL));bool boss=rm==3;int c=(boss?3:3+(r.n(2)&&rm>0)+(rm>1))+MORE;for(int i=0;i<c;i++){Mon&m=s.m[s.nm++];memset(&m,0,sizeof m);m.on=true;do{m.x=r.n(N);m.y=r.n(4);bool bad=false;for(int k=0;k<s.nm-1;k++)if(s.m[k].x==m.x&&s.m[k].y==m.y)bad=true;if(!bad)break;}while(true);
  m.boss=boss&&i==0;m.kind=!m.boss&&r.n(3)==0;double g=pow(HPG,fl)*(1+.12*rm);m.hp=m.mhp=int((3+r.n(3))*g*(m.boss?4.5:1)*(m.kind?.7:1)+.5);m.dmg=1+(rm>0||fl>0)*(DMG>0)*(r.n(2))+fl*(DMG>1?1:0)+(fl>=1&&r.n(2))+(m.boss?1:0);int ly=m.boss?BLY:1+r.n(2)+(r.n(4)==0?2:0);for(int k=0;k<ly;k++){m.st[k]=1+r.n(NW-1);m.kn[k]=0;}m.n=ly;m.kn[ly-1]=1;if(m.boss){m.st[0]=NAME;m.kn[0]=1;}int j=s.nm-1;if(m.act()==DBL)m.st[ly-1]=BIG;topOn(s,j,false);}}
long use[NW][3],weld[NW][2],cnt[7],tearAt[9],fat,help;int runs;
int cap(const signed char*L){int c=0;for(int k=1;k<NW;k++)c+=L[k]>0;return c;}
bool wear(St&s,int w,bool self){signed char*L=self?s.mL:s.wL;int mx=self?2:3;if(!L[w]&&cap(L)>=mx){int b=-1;for(int k=1;k<NW;k++)if(L[k]&&(b<0||L[k]<L[b]))b=k;if(self&&b==BIG)s.mhp-=1+L[b],s.hp=min(s.hp,s.mhp);L[b]=0;}L[w]++;if(self&&w==BIG){int g=L[w]==1?2:1;s.mhp+=g;s.hp+=g;}return true;}
int weldmode=0;
void doWeld(St&s,int fl,int rm,Rng&r,bool say){if(!s.nh)return;double bv=-1;int bw=0,bs=0;int nf=fl,nr=rm+1;if(nr>3)nf=min(2,fl+1),nr=fl==2?3:0;for(int h=-1;h<s.nh;h++)for(int o=0;o<2;o++){if(h<0&&o)continue;if(h>=0&&((weldmode==1&&o)||(weldmode==2&&!o)))continue;double v=0;Rng q0{r.s};for(int k=0;k<60;k++){Rng q{(q0.r()*7919ULL)|1};St z=s;if(h>=0)wear(z,z.h[h],o);room(z,nf,nr,q);int g=0;while(!z.dead&&!cleared(z)&&g++<220)doAct(z,quick(z,q),q);v+=z.dead?0:10+z.hp+log2(1+z.coin);}if(v>bv){bv=v;bw=h;bs=o;}}r.r();if(bw>=0){int w=s.h[bw];weld[w][bs]++;wear(s,w,bs);rmh(s,bw);if(say)printf("    焊：%s → %s\n",NM[w],bs?"自己":"刀");}}
long firstHit=0,firstN=0,topHit=0;int topKill=0;long TH[5000];int TK[5000],nTH=0;
int game(int mode,unsigned long long seed,bool say){topHit=0;topKill=0;Rng w{seed*0x9E3779B97F4A7C15ULL|1},r{seed*0xD1342543DE82EF95ULL|1};for(int i=0;i<9;i++)w.r(),r.r();St s;memset(&s,0,sizeof s);s.hp=s.mhp=6;s.base=2;int up=0,cl=0;
 for(int fl=0;fl<3;fl++)for(int rm=0;rm<4;rm++){room(s,fl,rm,w);int g=0;while(!s.dead&&!cleared(s)&&s.turn<60&&g++<400){Act a=mode==0?quick(s,r):think(s,r);cnt[a.t]++;if(a.t==4)use[s.h[a.a]][0]++;if(a.t==5)use[s.h[a.a]][1]++;if(a.t==6){use[s.h[a.a]][2]++;}if(a.t==3)tearAt[min(8,s.m[a.a].n)]++;
    if(say&&a.t>=2){printf("  层%d房%d 回合%d 血%d 钱%d ",fl+1,rm+1,s.turn,s.hp,s.coin);if(a.t==2)printf("砍 怪血%d 顶上%s 共%d层\n",s.m[a.a].hp,NM[s.m[a.a].act()],s.m[a.a].n);else if(a.t==3)printf("撕下%s，还剩%d层\n",NM[s.m[a.a].act()],s.m[a.a].n-1);else if(a.t==6)printf("把%s拍到怪身上（它原来%d层，血%d）\n",NM[s.h[a.a]],s.m[a.b].n,s.m[a.b].hp);else printf("把%s拍到%s\n",NM[s.h[a.a]],a.t==4?"刀上":"自己身上");}
    {long b=0;int al=alive(s);for(int i=0;i<s.nm;i++)if(s.m[i].on)b+=max(0,s.m[i].hp);REC=true;doAct(s,a,r);REC=false;long e=0;for(int i=0;i<s.nm;i++)if(s.m[i].on)e+=max(0,s.m[i].hp);if(a.t==2){if(fl==0&&rm==0){firstHit+=b-e;firstN++;}if(fl==2){topHit=max(topHit,b-e);topKill=max(topKill,al-alive(s));}}}}
   if(s.dead||!cleared(s))return cl;cl++;s.mhp-=2*s.mT[BIG];s.mT[BIG]=0;s.hp=min(s.mhp,s.hp+1);doWeld(s,fl,rm,r,say);if(KEEP==2)for(int q=0;q<min(2,s.bonus);q++)doWeld(s,fl,rm,r,say);if(KEEP==1)for(int q=0;q<2;q++)if(s.nh&&s.coin>=(10+10*q)*(1+fl)){s.coin-=(10+10*q)*(1+fl);doWeld(s,fl,rm,r,say);}s.nh=0;s.bonus=0;while(1){int cost=8<<up;int hc=4*(1+fl);if(s.hp<=3&&s.coin>=hc){s.coin-=hc;s.hp=min(s.mhp,s.hp+2);continue;}if(s.coin>=cost){s.coin-=cost;s.base+=1;up++;continue;}if(s.hp<s.mhp&&s.coin>=hc){s.coin-=hc;s.hp=min(s.mhp,s.hp+2);continue;}break;}
   if(say){printf("过了层%d房%d 血%d/%d 攻%d 钱%d 刀[",fl+1,rm+1,s.hp,s.mhp,s.base,s.coin);for(int k=1;k<NW;k++)if(s.wL[k])printf("%s%d ",NM[k],s.wL[k]);printf("] 自己[");for(int k=1;k<NW;k++)if(s.mL[k])printf("%s%d ",NM[k],s.mL[k]);puts("]");}}
 return cl;}
int main(int c,char**v){string m=v[1];int n=atoi(v[2]);unsigned long long s0=c>3?atoll(v[3]):1;bool say=c>4;int mode=1;if(m=="直觉")mode=0;if(m=="只砍")allow=0x07;if(m=="攥着不用")allow=0x0f;if(m=="不拍怪")allow=0x3f;if(m=="只拍怪")allow=0x4f;if(m=="每只只撕一张")habit=1;if(m=="撕光才砍")habit=2;if(m=="只焊刀")weldmode=1;if(m=="只焊自己")weldmode=2;
 if(getenv("KEEP"))KEEP=atoi(getenv("KEEP"));if(getenv("FATN"))FATN=atoi(getenv("FATN"));if(getenv("BLY"))BLY=atoi(getenv("BLY"));if(getenv("NHP"))NHP=atoi(getenv("NHP"));if(getenv("NAT"))NAT=atoi(getenv("NAT"));if(getenv("HANDB"))HANDB=atoi(getenv("HANDB"));if(getenv("ROLL"))ROLL=atoi(getenv("ROLL"));if(getenv("HPG"))HPG=atof(getenv("HPG"));if(getenv("DMG"))DMG=atoi(getenv("DMG"));if(getenv("MORE"))MORE=atoi(getenv("MORE"));if(getenv("PAYB"))PAYB=atoi(getenv("PAYB"));
 int win=0;double sum=0;for(int i=0;i<n;i++){int g=game(mode,s0+i,say);win+=g>=12;sum+=g;if(g>=8&&nTH<5000){TH[nTH]=topHit;TK[nTH++]=topKill;}}
 printf("%s 通关 %d/%d 平均过 %.1f 间\n",m.c_str(),win,n,sum/n);if(m=="全会"){printf("动作 收手%ld 走%ld 砍%ld 撕%ld 拍刀%ld 拍自己%ld 拍怪%ld\n",cnt[0],cnt[1],cnt[2],cnt[3],cnt[4],cnt[5],cnt[6]);for(int k=1;k<NW;k++){double t=use[k][0]+use[k][1]+use[k][2]+weld[k][0]+weld[k][1]+1e-9;printf("%s 临时拍刀%2.0f%% 临时拍自己%2.0f%% 拍怪%2.0f%% 焊刀%2.0f%% 焊自己%2.0f%% (%d次)\n",NM[k],100*use[k][0]/t,100*use[k][1]/t,100*use[k][2]/t,100*weld[k][0]/t,100*weld[k][1]/t,(int)t);}printf("怪死时身上几层:");for(int k=0;k<10;k++)printf(" %d:%d",k,LayDie[k]);printf("\n撕的时候怪有几层:");for(int k=1;k<9;k++)printf(" %d:%ld",k,tearAt[k]);if(nTH){sort(TH,TH+nTH);sort(TK,TK+nTH);printf("第一间平均一刀 %.1f 点；第三层每局最狠的一刀：中位 %ld 点，最高 %ld 点；一下最多倒几只：中位 %d，最高 %d\n",firstHit/(double)max(1L,firstN),TH[nTH/2],TH[nTH-1],TK[nTH/2],TK[nTH-1]);}printf("\nBoss：撕到名字赢的 %ld，砍死的 %ld\n",bossTear,bossKill);}}
