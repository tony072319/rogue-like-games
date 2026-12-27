// 铺台阶，规矩写全一点，看四件宝贝是不是真会换一种走法。
// 48 张（四个老K 是人，不算在路里）。站得稳：连着三张以上一级接一级（顺子的一段），或者连着三张同一花色；不稳的，人走过去就塌，永远少一张。
// 两张一样高挨着＝平地，歇口气，白摸一张。每走一格路自己也会累：每 12 格换一段山，宝贝挂得更高。
#include <bits/stdc++.h>
using namespace std; typedef mt19937 G;
struct C{ int r,s; };
int HAND=6,COLS=48,UP=2,DOWN=4,GAP=4,GLUE=3,ARM=0;
struct Map{ int gem[80],top[80]; };
struct S{ vector<C> hand,deck,path; vector<char> safe; int h=1,col=0,gap=4,kings=4,gems=0,hurt=0,back=0,ups=0,downs=0,hsum=0,fl=0,st=0; bool over=false; };
Map mk(G&g){ Map m; for(int i=0;i<80;i++){ m.gem[i]=0; m.top[i]=12; } for(int i=3;i<78;i+=3+g()%3){ int lo=3+min(5,i/12*2); m.gem[i]=lo+g()%(13-lo); } for(int i=8;i<74;i+=9+g()%8){ int w=2+g()%3,t=5+g()%4; for(int k=0;k<w&&i+k<80;k++){ m.top[i+k]=t; if(m.gem[i+k]>t) m.gem[i+k]=t; } } return m; }
void draw1(S&s){ if(!s.deck.empty()){ s.hand.push_back(s.deck.back()); s.deck.pop_back(); } }
bool can(const S&s,const Map&m,int r){ return r-s.h<=UP&&(s.col+1>=80||r<=m.top[s.col+1]); }
void lay(S&s,const Map&m,int k){ C c=s.hand[k]; s.hand.erase(s.hand.begin()+k); if(s.h-c.r>DOWN){ s.hurt++; if(s.hurt%2==0) s.kings--; } s.ups+=c.r>s.h; s.downs+=c.r<s.h-1; bool flat=!s.path.empty()&&s.path.back().r==c.r;
  s.path.push_back(c); s.safe.push_back(0); int n=s.path.size(); int a=1,b=1; for(int i=n-1;i>0;i--){ if(s.path[i].s==s.path[i-1].s) a++; else break; } if(n>=2){ int d=s.path[n-1].r-s.path[n-2].r; if(abs(d)==1){ b=2; for(int i=n-2;i>0&&s.path[i].r-s.path[i-1].r==d;i--) b++; } } if(a>=GLUE) for(int i=n-a;i<n;i++) if(!s.safe[i]){ s.safe[i]=1; s.fl++; } if(b>=3) for(int i=n-b;i<n;i++) if(!s.safe[i]){ s.safe[i]=1; s.st++; }
  if(n>=5){ int i=n-5; if(s.safe[i]){ s.back++; s.deck.insert(s.deck.begin(),s.path[i]); } }
  s.h=c.r; s.hsum+=c.r; s.col++; if(s.col<80&&m.gem[s.col]&&abs(m.gem[s.col]-c.r)<=ARM) s.gems++; draw1(s); if(flat) draw1(s); while((int)s.hand.size()>HAND+3){ s.hand.erase(s.hand.begin()); } if(s.kings<=0||s.col>=COLS||s.hand.empty()) s.over=true; }
void wait_(S&s){ draw1(s); s.gap--; if(s.gap<=0){ s.kings--; s.gap=2; } if(s.kings<=0) s.over=true; if((int)s.hand.size()>HAND+3) s.hand.erase(s.hand.begin()); }
int nextGem(const Map&m,int c){ for(int i=c+1;i<c+9&&i<80;i++) if(m.gem[i]) return i; return -1; }
int greedy(const S&s,const Map&m,double save){ int n=nextGem(m,s.col),b=-1; double bv=-1e9; for(int k=0;k<(int)s.hand.size();k++){ int r=s.hand[k].r; if(!can(s,m,r)) continue; double v=0; if(s.h-r>DOWN) v-=6; if(n>0){ int left=n-s.col-1,t=m.gem[n]; if(left==0) v+=(abs(r-t)<=ARM?10:0); int need=t-r; if(need>0) v-=max(0,need-left*UP)*0.8+need*0.1; else v-=max(0,-need-left*DOWN)*0.8+(-need)*0.05; } if(!s.path.empty()){ int d=r-s.path.back().r; if(d==1||d==-1) v+=save; if(s.hand[k].s==s.path.back().s) v+=save*0.8; if(d==0) v+=1; } if(v>bv){ bv=v; b=k; } } if(b<0||(bv<-3&&s.gap>2&&!s.deck.empty())) return s.deck.empty()&&b>=0?b:-1; return b; }
double val(const S&s){ return s.gems*3+s.col*0.3+max(0,s.kings)*3+(s.deck.size()+s.hand.size())*0.12; }
void step(S&s,const Map&m,int a){ if(a<0) wait_(s); else lay(s,m,a); }
bool stuck(const S&s,const Map&m){ for(auto&c:s.hand) if(can(s,m,c.r)) return false; return s.deck.empty(); }
int think(const S&s,const Map&m,G&g,int roll){ vector<int> A; for(int k=0;k<(int)s.hand.size();k++) if(can(s,m,s.hand[k].r)) A.push_back(k); if(!s.deck.empty()) A.push_back(-1); if(A.empty()) return -1; vector<double> sum(A.size(),0); for(int i=0;i<roll;i++){ G h(g()); auto dk=s.deck; shuffle(dk.begin(),dk.end(),h); double sv=0.4+(h()%100)/80.0; for(int j=0;j<(int)A.size();j++){ S q=s; q.deck=dk; step(q,m,A[j]); int stop=min(COLS,q.col+9),z=0; while(!q.over&&q.col<stop&&z++<26){ if(stuck(q,m)){ q.over=true; q.kings=0; break; } step(q,m,greedy(q,m,sv)); } sum[j]+=val(q); } } return A[max_element(sum.begin(),sum.end())-sum.begin()]; }
int main(int c,char**v){ int P=atoi(v[1]),N=atoi(v[2]); string it=c>3?v[3]:"没带东西"; if(it=="弹簧鞋") UP=3; if(it=="降落伞") DOWN=12; if(it=="胶水") GLUE=2; if(it=="长胳膊") ARM=1; double gm=0,cl=0,kg=0,bk=0,win=0,up=0,dn=0,hh=0,fl=0,st=0;
  #pragma omp parallel for schedule(dynamic) reduction(+:gm,cl,kg,bk,win,up,dn,hh,fl,st)
  for(int n=0;n<N;n++){ G g(5+n); Map m=mk(g); S s; s.gap=GAP; for(int r=1;r<=12;r++) for(int k=0;k<4;k++) s.deck.push_back({r,k}); shuffle(s.deck.begin(),s.deck.end(),g); for(int i=0;i<HAND;i++) draw1(s); int z=0; while(!s.over&&z++<150){ if(stuck(s,m)) break; int a; if(P==0){ vector<int> A; for(int k=0;k<(int)s.hand.size();k++) if(can(s,m,s.hand[k].r)) A.push_back(k); a=A.empty()?-1:A[g()%A.size()]; } else if(P==1) a=greedy(s,m,1.0); else a=think(s,m,g,28); step(s,m,a); } gm+=s.gems; cl+=s.col; kg+=max(0,s.kings); bk+=s.back; win+=s.col>=COLS&&s.kings>0; up+=100.0*s.ups/max(1,s.col); dn+=100.0*s.downs/max(1,s.col); hh+=1.0*s.hsum/max(1,s.col); fl+=s.fl; st+=s.st; }
  printf("%s｜%s：走到 %.0f 格，走完 %.0f%%，宝贝 %.1f 个，剩老K %.1f；平均站在 %.1f 级高，往上走的步子 %.0f%%，往下跳 %.0f%%；靠顺子站稳 %.0f 张，靠同花 %.0f 张，收回 %.0f 张\n",P==0?"闭眼":P==1?"看眼前":"往后想",it.c_str(),cl/N,100*win/N,gm/N,kg/N,hh/N,up/N,dn/N,st/N,fl/N,bk/N); }
