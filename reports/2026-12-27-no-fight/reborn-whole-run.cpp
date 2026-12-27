// 《投个好胎》空跑第四版
// 1 谁吃了你，你下辈子就是谁。 2 肥着被吃，能带走这辈子的一样本事（胎记）。 3 没人吃就老死，蚂蚁来啃，变蚂蚁，丢两样胎记。
// 4 人把你端上桌，这一局就完：胎记越多越稀罕，桌子越高。农夫什么都要；财主家要三样；采办要五样。 5 一百八十天，过期作废。
#include <bits/stdc++.h>
#include <thread>
#include <atomic>
using namespace std; typedef unsigned long long u64;
struct Rng{ u64 s; Rng(u64 x=1):s(x*0x9E3779B97F4A7C15ULL+0x1234567){} u64 n(){ s^=s<<13; s^=s>>7; s^=s<<17; return s*0x2545F4914F6CDD1DULL; } int r(int k){ return (int)((n()>>33)%k); } double d(){ return (n()>>11)*(1.0/9007199254740992.0);} };
enum Sp{GRASS,ANT,HOPPER,FROG,FISH,MOUSE,RABBIT,CHICKEN,SNAKE,HERON,WEASEL,HAWK,WOLF,SHEEP,DEER,PIG,BEAR,CAT,FARMER,COOK,BUYER,NS};
const char*NM[NS]={"草","蚂蚁","蚂蚱","青蛙","鱼","老鼠","兔子","鸡","蛇","鹭鸶","黄鼠狼","鹰","狼","羊","鹿","猪","熊","猫","农夫","财主厨子","采办"};
const char*TR[NS]={"","","蹦","长舌头","会水","机灵","打洞","香","蜕皮","长腿","臭","翅膀","凶","肥","快腿","贪吃","皮厚","轻手轻脚","","",""};
const int W=9,H=14; int YEAR=180,NC=3,NB=5,LOSE=2;
bool eats[NS][NS];
int CAP[NS]={2,3,3,6,8,6,10,10,12,14,12,16,18,18,20,24,28,12,0,0,0};
int LIFE[NS]={40,30,28,40,44,38,46,50,54,54,50,60,60,60,60,64,70,60,0,0,0};
int SP2[NS]={0,2,2,2,2,2,3,2,1,2,3,4,3,2,3,1,2,3,2,2,2};
int SIGHT[NS]={0,1,1,2,2,2,2,2,3,2,3,4,4,2,2,2,3,3,4,5,6};
int VAL[NS]={1,1,1,2,3,2,3,3,3,4,3,4,4,6,6,8,0,0,0,0,0};
int ZLO[NS]={6,2,5,8,9,10,5,11,6,8,10,0,2,6,2,11,1,11,8,8,2},ZHI[NS]={8,13,12,11,10,13,8,13,9,11,13,8,8,8,6,13,10,13,13,13,13};
int HOME_R[NS]={7,7,7,9,9,12,7,12,7,8,12,0,3,7,3,12,1,12,12,13,13};
void E(int p,initializer_list<int> v){ for(int x:v) eats[p][x]=true; }
void initEats(){ E(HOPPER,{GRASS}); E(FROG,{HOPPER,ANT}); E(FISH,{HOPPER,ANT}); E(MOUSE,{HOPPER}); E(RABBIT,{GRASS}); E(CHICKEN,{HOPPER,ANT}); E(SNAKE,{FROG,MOUSE}); E(HERON,{FISH,FROG}); E(WEASEL,{CHICKEN,MOUSE}); E(HAWK,{RABBIT,MOUSE,SNAKE,CHICKEN,WEASEL}); E(WOLF,{RABBIT,SHEEP,DEER}); E(SHEEP,{GRASS}); E(DEER,{GRASS}); E(PIG,{HOPPER,SNAKE,FROG,ANT}); E(BEAR,{FISH,ANT}); E(CAT,{MOUSE,FISH});
  E(FARMER,{CHICKEN,PIG,SHEEP,FISH,RABBIT}); E(COOK,{CHICKEN,PIG,SHEEP,FISH,RABBIT,DEER,HERON,FROG,SNAKE}); E(BUYER,{CHICKEN,PIG,SHEEP,FISH,RABBIT,DEER,HERON,FROG,SNAKE,BEAR}); }
struct A{ signed char sp,r,c; short sated; bool alive; signed char half; };
struct S{ Rng g; int day; bool water[H][W],cover[H][W]; short grass[H][W]; A a[90]; int n; int sp,r,c,fat,age,half,lives; bool over; int res; int root; int cnt[NS]; int rots; unsigned marks; bool usedEsc; bool take; int resMarks; vector<int>*trail; };
int nm(unsigned m){return __builtin_popcount(m);}
bool has(const S&s,int t){return (s.marks>>t)&1;}
int cap(const S&s){ return CAP[s.sp]; }
int mySpeed(const S&s){ int v=SP2[s.sp]; if(has(s,HOPPER)) v++; if(has(s,DEER)) v++; if(has(s,HAWK)) v++; if(has(s,PIG)) v--; return max(1,min(4,v)); }
bool passable(const S&s,int sp,int r,int c){ if(r<0||c<0||r>=H||c>=W) return false; bool w=s.water[r][c]; if(sp==FISH) return w; if(sp==FROG||sp==HERON||sp==HAWK||sp==BEAR||sp>=FARMER) return true; return !w; }
bool passMe(const S&s,int r,int c){ if(r<0||c<0||r>=H||c>=W) return false; if(s.water[r][c]) return s.sp==FISH||s.sp==FROG||s.sp==HERON||s.sp==HAWK||s.sp==BEAR||has(s,FISH)||has(s,HAWK)||has(s,HERON); if(s.sp==FISH) return has(s,HAWK)||has(s,HERON)||has(s,FROG); return true; }
void addA(S&s,int sp,int r,int c){ if(s.n>=90) return; A&x=s.a[s.n++]; x.sp=sp;x.r=r;x.c=c;x.sated=0;x.alive=true;x.half=0; s.cnt[sp]++; }
void place(S&s,int sp){ for(int t=0;t<60;t++){ int r=ZLO[sp]+s.g.r(ZHI[sp]-ZLO[sp]+1),c=s.g.r(W); if(passable(s,sp,r,c)){ addA(s,sp,r,c); return; } } }
void newGame(S&s,u64 seed){ s.g=Rng(seed); for(int i=0;i<8;i++) s.g.n(); s.day=0; s.n=0; memset(s.cnt,0,sizeof s.cnt); for(int r=0;r<H;r++)for(int c=0;c<W;c++){ s.water[r][c]=(r==9||r==10)&&c>=2&&c<=6; double p=r>=2&&r<=5?0.45:r>=6&&r<=8?0.2:r>=11?0.25:0.1; s.cover[r][c]=!s.water[r][c]&&s.g.d()<p; s.grass[r][c]=0; }
  int base[NS]={0,4,6,4,4,3,4,4,2,2,1,1,2,3,3,1,1,1,1,1,1}; int drop=3; bool no[NS]={0}; while(drop--) no[FROG+s.g.r(CAT-FROG+1)]=true;
  for(int k=ANT;k<=BUYER;k++){ if(no[k]) continue; int m=base[k]; if(m>1) m+=s.g.r(3)-1; for(int i=0;i<m;i++) place(s,k); }
  s.sp=GRASS;s.r=7;s.c=4;s.root=4;s.fat=1;s.age=0;s.half=0;s.lives=1;s.over=false;s.res=0;s.rots=0;s.marks=0;s.usedEsc=false;s.take=true;s.resMarks=0;s.trail=nullptr; }
int dist(int a,int b,int c,int d){return abs(a-c)+abs(b-d);}
const double FATOK=0.6;
bool canTake(const S&s){ return s.sp>=HOPPER&&s.sp<=CAT&&s.fat>=FATOK*CAP[s.sp]&&!has(s,s.sp)&&nm(s.marks)<6; }
void eaten(S&s,int by){ if(canTake(s)&&s.take) s.marks|=1u<<s.sp; if(by>=FARMER){ s.over=true; s.res=by-FARMER+1; s.resMarks=nm(s.marks); if(s.trail) s.trail->push_back(by); return; }
  s.sp=by; s.fat=max(1,min(s.fat/3,CAP[by]/3)); s.age=0;s.half=0;s.lives++;s.usedEsc=false; if(s.trail) s.trail->push_back(by); int r=HOME_R[by],c=0; for(int t=0;t<50;t++){ r=max(0,min(H-1,HOME_R[by]+s.g.r(3)-1)); c=s.g.r(W); if(passable(s,by,r,c)) break; } s.r=r;s.c=c; }
void rot(S&s){ if(s.day>=YEAR-35){ s.over=true; s.res=0; return; } int lose=has(s,CAT)?0:LOSE; while(lose--&&s.marks){ int k=s.g.r(nm(s.marks)); for(int t=0;t<NS;t++) if((s.marks>>t)&1){ if(k--==0){ s.marks&=~(1u<<t); break; } } } s.sp=ANT;s.fat=1;s.age=0;s.half=0;s.lives++;s.rots++;s.usedEsc=false; if(s.water[s.r][s.c]) s.r=8; if(s.trail) s.trail->push_back(ANT); }
bool tough(const S&s){ return s.age>LIFE[s.sp]*0.85; }
bool absent(const S&s,int sp){ if(s.day>=YEAR-35&&(sp==FROG||sp==SNAKE||sp==HOPPER||sp==ANT)) return true; if(s.day>=YEAR-45&&sp==HERON) return true; return false; }
bool activeHuman(const S&s,int sp){ if(sp==FARMER) return s.day>=20&&(s.day%36)<9; if(sp==COOK) return s.day>=50&&(s.day%36)>=14&&(s.day%36)<25; if(sp==BUYER) return s.day>=80&&(s.day%30)<14; return true; }
// 谁愿意吃、吃得着我：胎记改的就是这个
bool filterOk(const S&s,int p){ if(has(s,HAWK)&&(p==SNAKE||p==WEASEL||p==WOLF||p==CAT||p==PIG||p==FARMER||p==FROG||p==CHICKEN)) return false; if(has(s,WEASEL)&&(p==CAT||p==WOLF||p==FARMER||p==COOK||p==HERON)) return false; if(has(s,WOLF)&&p<FARMER&&CAP[p]<=CAP[s.sp]+2) return false; if(has(s,BEAR)&&(p==HAWK||p==SNAKE||p==CAT||p==HERON)) return false; if(has(s,FISH)&&s.water[s.r][s.c]&&!(p==HERON||p==BEAR||p==FISH||p>=FARMER)) return false; return true; }
bool humanTakes(const S&s,int p){ int k=nm(s.marks)+(canTake(s)&&s.take?1:0); if(p==COOK) return k>=NC; if(p==BUYER) return k>=NB; return s.fat>=0.4*CAP[s.sp]; }
bool wants(const S&s,int p){ if(absent(s,p)||!eats[p][s.sp]) return false; if(p>=FARMER){ if(!activeHuman(s,p)||!humanTakes(s,p)) return false; } if(s.sp!=GRASS&&(s.age<4||tough(s))) return false; return filterOk(s,p); }
bool wantsMe(const S&s,const A&x){ return x.alive&&x.sated<=0&&wants(s,x.sp); }
bool sees(const S&s,const A&x){ int d=dist(x.r,x.c,s.r,s.c); int sg=SIGHT[x.sp]+(has(s,CHICKEN)?2:0)-(has(s,MOUSE)?1:0); if(s.cover[s.r][s.c]&&s.sp!=GRASS) sg=x.sp==HAWK?0:min(sg,1); return d<=sg; }
bool tryEscape(S&s,int by,int want){ if(s.usedEsc||by==want) return false; if(has(s,RABBIT)||has(s,SNAKE)){ s.usedEsc=true; for(int t=0;t<30;t++){ int r=max(0,min(H-1,s.r+s.g.r(7)-3)),c=s.g.r(W); if(passMe(s,r,c)&&dist(r,c,s.r,s.c)>=3){ s.r=r;s.c=c; break; } } return true; } return false; }
struct Plan{ int want; double fill; int protect; bool take; };
void stepNpc(S&s,const Plan&p){ for(int i=0;i<s.n&&!s.over;i++){ A&x=s.a[i]; if(!x.alive||absent(s,x.sp)) continue; if(x.sated>0) x.sated--; if(x.sp>=FARMER&&!activeHuman(s,x.sp)){ if(x.r<HOME_R[x.sp]) x.r++; continue; }
    x.half+=SP2[x.sp]; int mv=x.half/2; x.half%=2; bool chase=wantsMe(s,x)&&sees(s,x); int life=s.lives;
    for(int k=0;k<max(1,mv)&&!s.over&&s.lives==life;k++){ if(mv==0&&!(chase&&dist(x.r,x.c,s.r,s.c)==1)) break; int br=x.r,bc=x.c;
      if(chase){ int bd=dist(x.r,x.c,s.r,s.c); int o=s.g.r(4); for(int q=0;q<4;q++){ int dd=(q+o)%4; int nr=x.r+(dd==0)-(dd==1),nc=x.c+(dd==2)-(dd==3); if(!passable(s,x.sp,nr,nc)&&!(nr==s.r&&nc==s.c)) continue; int d=dist(nr,nc,s.r,s.c); if(d<bd){bd=d;br=nr;bc=nc;} } }
      else { int tries=3; while(tries--){ int dd=s.g.r(5); if(dd==4) break; int nr=x.r+(dd==0)-(dd==1),nc=x.c+(dd==2)-(dd==3); if(!passable(s,x.sp,nr,nc)) continue; if(nr<ZLO[x.sp]||nr>ZHI[x.sp]) continue; if(eats[s.sp][x.sp]&&dist(x.r,x.c,s.r,s.c)<=2&&dist(nr,nc,s.r,s.c)<dist(x.r,x.c,s.r,s.c)&&s.g.d()<0.7) continue; br=nr;bc=nc; break; } }
      x.r=br;x.c=bc; if(x.r==s.r&&x.c==s.c&&wantsMe(s,x)){ x.sated=20; if(tryEscape(s,x.sp,p.want)) break; eaten(s,x.sp); break; } }
    if(!s.over&&x.sated==0&&x.sp<FARMER&&s.g.d()<0.02){ for(int j=0;j<s.n;j++){ A&y=s.a[j]; if(y.alive&&eats[x.sp][y.sp]&&!absent(s,y.sp)&&dist(x.r,x.c,y.r,y.c)<=2){ y.alive=false; s.cnt[y.sp]--; x.sated=25; break; } } } } }
bool foodAt(const S&s,int r,int c,int prot,int&npc){ npc=-1; for(int i=0;i<s.n;i++){ const A&x=s.a[i]; if(x.alive&&x.r==r&&x.c==c&&eats[s.sp][x.sp]&&!absent(s,x.sp)&&!(((prot>>x.sp)&1)&&s.cnt[x.sp]<=2)){ npc=i; return true; } }
  if(s.grass[r][c]!=0) return false; bool veg=s.sp==HOPPER||s.sp==RABBIT||s.sp==SHEEP||s.sp==DEER; if(veg&&r>=2&&r<=8&&(s.day<YEAR-35||(r*7+c*3)%3==0)) return true; if((s.sp==MOUSE||s.sp==CHICKEN||s.sp==PIG)&&r>=11) return true; if(s.sp==FISH&&s.water[r][c]) return true; if(s.sp==BEAR&&r<=5&&(r*7+c*3)%4==0) return true; if(s.sp==ANT) return true; if(has(s,PIG)&&(r*5+c*3)%4==0) return true; return false; }
void eatHere(S&s,int prot){ int R=has(s,FROG)?1:0; for(int dr=-R;dr<=R;dr++)for(int dc=-R;dc<=R;dc++){ if(abs(dr)+abs(dc)>R) continue; int r=s.r+dr,c=s.c+dc; if(r<0||c<0||r>=H||c>=W) continue; if(s.fat>=CAP[s.sp]) return; int npc; if(foodAt(s,r,c,prot,npc)){ int v=1; if(npc>=0){ s.a[npc].alive=false; s.cnt[s.a[npc].sp]--; v=VAL[s.a[npc].sp]; } else s.grass[r][c]=25; if(has(s,PIG)) v*=2; if(has(s,SHEEP)) v++; s.fat=min(CAP[s.sp],s.fat+v); return; } } }
void act(S&s,int dir,const Plan&p){ s.take=p.take; int life=s.lives;
  if(s.sp==GRASS){ int nc=s.c+(dir==2)-(dir==3); if(abs(nc-s.root)<=1&&nc>=0&&nc<W) s.c=nc; }
  else { double q=(double)s.fat/CAP[s.sp]; int v=mySpeed(s); if(q>=0.99) v=max(1,v/2); else if(q>=0.7) v=max(1,v*7/10); s.half+=v; int mv=min(2,s.half/2); s.half-=mv*2; for(int k=0;k<mv&&k<1;k++){ int nr=s.r+(dir==0)-(dir==1),nc=s.c+(dir==2)-(dir==3); if(dir<4&&passMe(s,nr,nc)){ s.r=nr;s.c=nc; } } if(mv==2&&dir<4){ int nr=s.r+(dir==0)-(dir==1),nc=s.c+(dir==2)-(dir==3); bool foe=false; for(int i=0;i<s.n;i++) if(s.a[i].r==s.r&&s.a[i].c==s.c&&wantsMe(s,s.a[i])) foe=true; if(!foe&&passMe(s,nr,nc)){ s.r=nr;s.c=nc; } } }
  for(int i=0;i<s.n;i++){ A&x=s.a[i]; if(x.r==s.r&&x.c==s.c&&wantsMe(s,x)){ x.sated=20; if(!tryEscape(s,x.sp,p.want)) eaten(s,x.sp); break; } } if(s.over) return;
  if(s.sp!=GRASS&&s.lives==life) eatHere(s,p.protect); stepNpc(s,p); if(s.over) return; s.day++; s.age++; for(int r=0;r<H;r++)for(int c=0;c<W;c++) if(s.grass[r][c]>0) s.grass[r][c]--;
  if(s.day==30||s.day==60||s.day==95){ for(int k=ANT;k<=CAT;k++) if(s.cnt[k]>=2&&s.cnt[k]<7&&s.g.d()<0.8) place(s,k); }
  if(s.day>=YEAR-35&&(s.sp==HOPPER||s.sp==FROG||s.sp==SNAKE||s.sp==ANT)&&!has(s,BEAR)&&s.day>=YEAR-25){ s.over=true;s.res=0;return; }
  if(s.age>=LIFE[s.sp]) rot(s); if(s.day>=YEAR){ s.over=true; s.res=0; } }
int bfsTo(S&s,const function<bool(int,int)>&goal,int maxd){ static thread_local int q[W*H+5]; static thread_local signed char fd[H][W]; memset(fd,-1,sizeof fd); int h=0,t=0; q[t++]=s.r*W+s.c; fd[s.r][s.c]=4; int de=1,d=0; int o=s.g.r(4); while(h<t){ if(h==de){ d++; de=t; if(d>=maxd) break; } int v=q[h++]; int r=v/W,c=v%W; if((r!=s.r||c!=s.c)&&goal(r,c)) return fd[r][c]; for(int k=0;k<4;k++){ int dd=(k+o)%4; int nr=r+(dd==0)-(dd==1),nc=c+(dd==2)-(dd==3); if(!passMe(s,nr,nc)||fd[nr][nc]!=-1) continue; fd[nr][nc]=(r==s.r&&c==s.c)?dd:fd[r][c]; q[t++]=nr*W+nc; } } return -1; }
int microStep(S&s,const Plan&p){ bool ready=p.want>=0&&(s.fat>=p.fill*CAP[s.sp]||s.age>LIFE[s.sp]*0.6); if(p.want>=FARMER&&!activeHuman(s,p.want)) ready=false;
  if(s.sp==GRASS){ int best=4; double bv=-1e9; for(int dir:{4,2,3}){ int nc=s.c+(dir==2)-(dir==3); if(abs(nc-s.root)>1||nc<0||nc>=W) continue; double v=0; for(int i=0;i<s.n;i++){ const A&x=s.a[i]; if(!x.alive||!eats[x.sp][GRASS]) continue; int d=dist(x.r,x.c,s.r,nc); if(d>5) continue; bool good=p.want==-1||x.sp==p.want; v+=good?3.0/(d+0.5):-3.0/(d+0.5); } v+=s.g.d()*0.01; if(v>bv){bv=v;best=dir;} } return best; }
  static thread_local int di[90]; int dn=0; for(int i=0;i<s.n;i++){ const A&x=s.a[i]; if(!wantsMe(s,x)) continue; if(ready&&(x.sp==p.want||p.want==-1)) continue; if(dist(x.r,x.c,s.r,s.c)<=9) di[dn++]=i; }
  auto danger=[&](int r,int c){ double v=0; for(int z=0;z<dn;z++){ const A&x=s.a[di[z]]; int d=dist(x.r,x.c,r,c); int reach=(SP2[x.sp]+1)/2+1; if(d<=reach+1) v+=(reach+2-d)*(s.cover[r][c]&&d>1?0.4:1.0); } return v; };
  double here=danger(s.r,s.c); int gd=-1; if(ready) gd=bfsTo(s,[&](int r,int c){ for(int i=0;i<s.n;i++){ const A&x=s.a[i]; if(x.alive&&x.sp==p.want&&!absent(s,x.sp)&&dist(x.r,x.c,r,c)<=1) return true; } return false; },30);
  if(p.want==-3&&s.fat>=1) gd=4; if(gd<0&&s.fat<CAP[s.sp]) gd=bfsTo(s,[&](int r,int c){ int k; return foodAt(s,r,c,p.protect,k)&&danger(r,c)<=here+0.5; },20); if(gd<0) gd=4;
  if(here<=0.01&&(gd==4||danger(s.r+(gd==0)-(gd==1),s.c+(gd==2)-(gd==3))<=1.2)) return gd;
  int best=4; double bv=1e9; for(int dd=0;dd<5;dd++){ int nr=s.r+(dd==0)-(dd==1),nc=s.c+(dd==2)-(dd==3); if(dd<4&&!passMe(s,nr,nc)) continue; double v=danger(nr,nc)-(dd==gd?0.35:0)-(s.cover[nr][nc]?0.3:0)+s.g.d()*0.01; if(v<bv){bv=v;best=dd;} } return best; }
double REW[4][8]; void initRew(){ for(int k=0;k<8;k++){ REW[0][k]=0; REW[1][k]=0.10; REW[2][k]=0.35; REW[3][k]=1.0; } }
vector<Plan> options(const S&s){ vector<Plan> v; for(int p=1;p<=BUYER;p++){ if(!eats[p][s.sp]||s.cnt[p]<=0||!filterOk(s,p)) continue; if(absent(s,p)) continue; if(p>=FARMER){ int k=nm(s.marks)+(has(s,s.sp)?0:1); if(p==COOK&&k<NC) continue; if(p==BUYER&&k<NB) continue; v.push_back({p,FATOK,0,true}); } else { v.push_back({p,FATOK,0,true}); if(s.sp>=HOPPER){ v.push_back({p,0.25,0,false}); } } } if(s.sp>=ANT) v.push_back({-3,1.0,0,true}); if(v.empty()) v.push_back({-1,FATOK,0,true}); return v; }
bool humanFood(int sp){ return eats[COOK][sp]; }
Plan heur(S&s,Rng&g){ int k=nm(s.marks); auto v=options(s); double bv=-1e9; Plan b=v[0]; for(auto&o:v){ double sc=g.d()*1.2; if(o.want==BUYER) sc+=5; else if(o.want==COOK) sc+= s.day>YEAR-70?3.0:(k>=4?-0.5:0.2); else if(o.want==FARMER) sc+= s.day>YEAR-40?2.0:-3; else if(o.want==-3) sc-=2.5; else if(o.want>0){ if(o.take&&!has(s,s.sp)) sc+=0.8; if(!has(s,o.want)) sc+=0.8; if(o.want==HAWK||o.want==WOLF||o.want==CAT) sc-=1.2; if(s.day>YEAR-80&&humanFood(o.want)) sc+=1.2; } if(sc>bv){bv=sc;b=o;} } return b; }
enum Pol{RANDOM,GREEDY,NEAR,ALLTAKE,LOOK};
void rollout(S&s,Plan p,Rng&g){ int life=s.lives; while(!s.over){ if(s.lives!=life){ life=s.lives; p=heur(s,g);} act(s,microStep(s,p),p);} }
Plan choose(S&s,int pol,Rng&g,int K,double*val=nullptr){ if(pol==RANDOM){ auto v=options(s); return v[g.r(v.size())]; } if(pol==GREEDY) return {-1,0.95,0,true}; if(pol==NEAR){ auto v=options(s); for(int h:{BUYER,COOK,FARMER}) for(auto&o:v) if(o.want==h) return o; for(auto&o:v) if(o.want>0&&eats[FARMER][o.want]){ o.fill=0.2; return o; } for(auto&o:v) if(o.want>0){ o.fill=0.2; return o;} return v[0]; }
  if(pol==ALLTAKE) return heur(s,g); auto v=options(s); vector<Plan> all; for(auto o:v){ all.push_back(o); } double bv=-1; Plan bp=all[0]; for(auto&o:all){ double t=0; for(int k=0;k<K;k++){ S z=s; z.trail=nullptr; z.g=Rng(g.n()|1); Rng gg(g.n()|1); rollout(z,o,gg); t+=REW[z.res][min(7,z.resMarks)]; } t/=K; if(t>bv){bv=t;bp=o;} } if(val) *val=bv; return bp; }
void play(S&s,int pol,Rng&g,int K){ int life=-1; int mark=-1; Plan p{-1,0.5,0,true}; while(!s.over){ if(s.lives!=life||(pol==LOOK&&s.age==18&&mark!=s.day)){ life=s.lives; mark=s.day; p=choose(s,pol,g,K);} act(s,microStep(s,p),p);} }
#ifndef LIB
int main(int argc,char**argv){ initEats(); initRew(); if(getenv("YEAR")) YEAR=atoi(getenv("YEAR")); if(getenv("NC")) NC=atoi(getenv("NC")); if(getenv("NB")) NB=atoi(getenv("NB")); if(getenv("LOSE")) LOSE=atoi(getenv("LOSE")); int N=argc>1?atoi(argv[1]):400,K=argc>2?atoi(argv[2]):12; struct R{const char*n;int p;}; R ps[]={{"瞎走",RANDOM},{"只管肥",GREEDY},{"赶紧上桌",NEAR},{"凭感觉挑",ALLTAKE},{"会往后想",LOOK}};
  for(auto&q:ps){ atomic<int> next(0); vector<array<double,10>> acc(4); for(auto&x:acc) x.fill(0); vector<map<string,int>> tr(4),mk(4); vector<thread> th; int NN=q.p==LOOK?N/4:N; for(int t=0;t<4;t++) th.emplace_back([&,t]{ int i; while((i=next++)<NN){ S s; newGame(s,810000+i); vector<int> tl; s.trail=&tl; Rng g(99+i); play(s,q.p,g,K); acc[t][s.res]++; acc[t][4]+=s.lives; acc[t][5]+=s.rots; acc[t][6]+=s.day; acc[t][7]+=nm(s.marks); acc[t][8]+=REW[s.res][min(7,s.resMarks)]; if(s.res==3){ string z; for(int k:tl) z+=string(NM[k])+" "; tr[t][z]++; for(int k=0;k<NS;k++) if((s.marks>>k)&1) mk[t][TR[k]]++; } } }); for(auto&x:th) x.join(); array<double,10> a; a.fill(0); map<string,int> m,mm; for(int t=0;t<4;t++){ for(int k=0;k<10;k++) a[k]+=acc[t][k]; for(auto&x:tr[t]) m[x.first]+=x.second; for(auto&x:mk[t]) mm[x.first]+=x.second; }
    printf("%-12s 皇宫%5.1f%% 财主%5.1f%% 农家%5.1f%% 白活%5.1f%%  得分%.3f 平均%.1f辈子 老死%.1f回 胎记%.1f 第%.0f天\n",q.n,100*a[3]/NN,100*a[2]/NN,100*a[1]/NN,100*a[0]/NN,a[8]/NN,a[4]/NN,a[5]/NN,a[7]/NN,a[6]/NN);
    if(q.p==LOOK||q.p==ALLTAKE){ vector<pair<int,string>> v; for(auto&x:m) v.push_back({x.second,x.first}); sort(v.rbegin(),v.rend()); printf("   进宫 %d 局，%zu 种走法。例：%s\n   胎记：",(int)a[3],v.size(),v.empty()?"":v[0].second.c_str()); vector<pair<int,string>> w; for(auto&x:mm) w.push_back({x.second,x.first}); sort(w.rbegin(),w.rend()); for(auto&x:w) printf("%s%d ",x.second.c_str(),x.first); puts(""); } fflush(stdout); } }
#endif
