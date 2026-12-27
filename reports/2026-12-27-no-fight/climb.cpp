// 铺路：牌上几点就有几级高，一张张竖在老K 脚前。一步最多迈上两级；往下跳超过四级摔一下。
// 踩过的牌塌掉，永远少一张；挨着的三张以上一级接一级（顺着上或顺着下）站得稳，走过去还能收回来。
// 半空挂着宝贝（某一格、某个高度），站到那么高才够得着；有的格子头顶低，太高的牌竖不进去。
// 每铺一张补一张；也可以不铺、先摸一张，后头就多塌一格（离得太近，最后头那个老K 掉下去）。
#include <bits/stdc++.h>
using namespace std; typedef mt19937 G;
int HAND=6,COLS=60,UP=2,DOWN=4,GAP=4;
struct Map{ int gem[90],top[90]; };
struct S{ vector<int> hand,deck; int h=1,col=0,gap,kings=4,gems=0,hurt=0,back=0,burn=0; vector<int> run; bool over=false; };
Map mk(G&g){ Map m; for(int i=0;i<90;i++){ m.gem[i]=0; m.top[i]=13; } for(int i=3;i<88;i+=3+g()%3) m.gem[i]=3+g()%11; for(int i=8;i<84;i+=9+g()%8){ int w=2+g()%3,t=5+g()%4; for(int k=0;k<w;k++){ m.top[i+k]=t; if(m.gem[i+k]>t) m.gem[i+k]=t; } } return m; }
void draw1(S&s){ if(!s.deck.empty()){ s.hand.push_back(s.deck.back()); s.deck.pop_back(); } }
void settle(S&s){ if(s.run.size()>=3){ s.back+=s.run.size(); for(int r:s.run) s.deck.insert(s.deck.begin(),r); } else s.burn+=s.run.size(); }
bool can(const S&s,const Map&m,int r){ return r-s.h<=UP&&r<=m.top[s.col+1]; }
void lay(S&s,const Map&m,int k){ int r=s.hand[k]; s.hand.erase(s.hand.begin()+k); if(s.h-r>DOWN){ s.hurt++; if(s.hurt%2==0) s.kings--; }
  if(!s.run.empty()){ int d=r-s.run.back(); bool ok=(d==1||d==-1)&&(s.run.size()<2||d==s.run[1]-s.run[0]); if(!ok){ settle(s); s.run.clear(); } } s.run.push_back(r); s.h=r; s.col++; if(m.gem[s.col]==r) s.gems++; draw1(s); if(s.kings<=0||s.col>=COLS) s.over=true; if(s.hand.empty()) s.over=true; }
void wait(S&s){ draw1(s); s.gap--; if(s.gap<=0){ s.kings--; s.gap=2; } if(s.kings<=0) s.over=true; if((int)s.hand.size()>HAND+3) s.hand.erase(s.hand.begin()); }
int nextGem(const Map&m,int c){ for(int i=c+1;i<c+9;i++) if(m.gem[i]) return i; return -1; }
int style(const S&s,const Map&m,int st){ int b=-1; double bv=-1e9; for(int k=0;k<(int)s.hand.size();k++){ int r=s.hand[k]; if(!can(s,m,r)) continue; double v=0; if(s.h-r>DOWN) v-=30; if(st==0){ if(!s.run.empty()){ int d=r-s.run.back(); if((d==1||d==-1)&&(s.run.size()<2||d==s.run[1]-s.run[0])) v+=10; } v-=abs(r-6)*0.2; } if(st==1) v-=r; if(st==2) v+=r; if(v>bv){ bv=v; b=k; } } if(b<0||(bv<-20&&s.gap>2&&!s.deck.empty())) return s.deck.empty()&&b>=0?b:-1; return b; }
int greedy(const S&s,const Map&m,int mode){ int n=nextGem(m,s.col),b=-1; double bv=-1e9; for(int k=0;k<(int)s.hand.size();k++){ int r=s.hand[k]; if(!can(s,m,r)) continue; double v=0; if(s.h-r>DOWN) v-=6; if(n>0){ int left=n-s.col-1,t=m.gem[n]; if(left==0) v+=(r==t?10:0); int need=t-r; if(need>0) v-=max(0,need-left*UP)*0.8+need*0.1; else v-=max(0,-need-left*DOWN)*0.8+(-need)*0.05; } if(!s.run.empty()&&mode>=1){ int d=r-s.run.back(); if((d==1||d==-1)&&(s.run.size()<2||d==s.run[1]-s.run[0])) v+=1.2; } if(v>bv){ bv=v; b=k; } } if(b<0||(bv<-3&&s.gap>2&&!s.deck.empty())) return s.deck.empty()&&b>=0?b:-1; return b; }
double val(const S&s){ return s.gems*3+s.col*0.3+max(0,s.kings)*3+(s.deck.size()+s.hand.size())*0.12; }
void step(S&s,const Map&m,int a){ if(a<0) wait(s); else lay(s,m,a); }
bool stuck(const S&s,const Map&m){ for(int r:s.hand) if(can(s,m,r)) return false; return s.deck.empty(); }
int mc(const S&s,const Map&m,G&g,int roll){ vector<int> A; set<int> t; for(int k=0;k<(int)s.hand.size();k++) if(can(s,m,s.hand[k])&&t.insert(s.hand[k]).second) A.push_back(k); if(!s.deck.empty()) A.push_back(-1); if(A.empty()) return -2; int b=A[0]; double bv=-1e9; for(int a:A){ double sum=0; for(int i=0;i<roll;i++){ S q=s; G h(g()); shuffle(q.deck.begin(),q.deck.end(),h); step(q,m,a); int stop=min(COLS,q.col+10),z=0; while(!q.over&&q.col<stop&&z++<30){ if(stuck(q,m)){ q.over=true; q.kings=0; break; } step(q,m,greedy(q,m,1)); } sum+=val(q); } if(sum>bv){ bv=sum; b=a; } } return b; }
int main(int c,char**v){ int P=atoi(v[1]),N=atoi(v[2]); if(getenv("UP")) UP=atoi(getenv("UP")); if(getenv("HAND")) HAND=atoi(getenv("HAND")); if(getenv("COLS")) COLS=atoi(getenv("COLS")); double gm=0,cl=0,kg=0,bk=0,win=0,st=0; vector<int> all;
  #pragma omp parallel for schedule(dynamic) reduction(+:gm,cl,kg,bk,win,st)
  for(int n=0;n<N;n++){ G g(5+n); Map m=mk(g); S s; s.gap=GAP; for(int r=1;r<=12;r++) for(int k=0;k<4;k++) s.deck.push_back(r); shuffle(s.deck.begin(),s.deck.end(),g); for(int i=0;i<HAND;i++) draw1(s); int z=0; while(!s.over&&z++<200){ if(stuck(s,m)){ s.over=true; st++; break; } int a; if(P==0){ vector<int> A; for(int k=0;k<(int)s.hand.size();k++) if(can(s,m,s.hand[k])) A.push_back(k); a=A.empty()?-1:A[g()%A.size()]; } else if(P<=2) a=greedy(s,m,P-1); else if(P>=10) a=style(s,m,P-10); else a=mc(s,m,g,P==3?40:120); step(s,m,a); } gm+=s.gems; cl+=s.col; kg+=max(0,s.kings); bk+=s.back; win+=s.col>=COLS;
    #pragma omp critical
    all.push_back(s.gems); } sort(all.begin(),all.end()); const char*nm=P==0?"闭眼铺":P==1?"只奔宝贝":P==2?"奔宝贝也顺手凑顺子":P==3?"往后想几步":P==10?"一门心思凑顺子":P==11?"贴着地走":"一个劲往高处走"; printf("%s（一步%d级 手%d）：走到 %.0f 格，走完 %.0f%%，宝贝 %.1f 个（最差一成 %d，最好一成 %d），剩老K %.1f 个，收回来 %.0f 张，牌用光卡住 %.0f%%\n",nm,UP,HAND,cl/N,100*win/N,gm/N,all[N/10],all[N*9/10],kg/N,bk/N,100*st/N); }
