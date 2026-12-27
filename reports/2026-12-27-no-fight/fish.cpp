// 放长线，影子只看得出大中小：小 A-4，中 5-8，大 9-K。几种死板打法 vs 会往后想的；再数一数有多少步“两种放法差不多好、又跟只看眼前的不一样”。
#include <bits/stdc++.h>
using namespace std; typedef mt19937 G;
int HAND=5,TURNS=22,MODE=1; // MODE 0 看不见 1 只看大小 2 看得清
struct F{ int r,w,n; };
struct S{ vector<int> hand,deck,disc,sea; vector<F> line; int won=0,lost=0,turn=0,big=0,hauls=0,snaps=0; };
int cls(int r){ return r<=4?0:r<=8?1:2; }
void draw(S&s,G&g){ while((int)s.hand.size()<HAND){ if(s.deck.empty()){ if(s.disc.empty()) return; s.deck.swap(s.disc); shuffle(s.deck.begin(),s.deck.end(),g); } s.hand.push_back(s.deck.back()); s.deck.pop_back(); } }
int hook(vector<F>&l,int r){ int w=r,n=1; while(!l.empty()&&l.back().r<r){ w+=l.back().w; n+=l.back().n; l.pop_back(); } if(!l.empty()&&l.back().r==r){ w+=l.back().w; l.pop_back(); return w; } l.push_back({r,w,n}); return 0; }
int tot(const vector<F>&l){ int t=0; for(auto&f:l) t+=f.w; return t; }
void turn(S&s,int k,G&g){ int r=s.hand[k]; s.hand.erase(s.hand.begin()+k); s.disc.push_back(r); int w=hook(s.line,r); if(w){ s.won+=w; s.hauls++; s.big=max(s.big,w); } if(!s.sea.empty()){ int q=s.sea.back(); s.sea.pop_back(); w=hook(s.line,q); if(w){ s.lost+=w-q; s.snaps++; } } s.turn++; draw(s,g); }
// 估一下这一步之后大海会怎样（按还没出来的牌算）
double danger(const S&s,const vector<F>&l){ if(s.sea.empty()||MODE==0) return 0; int q0=s.sea.back(); if(MODE==2){ auto z=l; int x=hook(z,q0); return x?x-q0:0; } double c=0,sum=0; map<int,int> left; for(int q:s.sea) if(cls(q)==cls(q0)) left[q]++; for(auto&p:left){ auto z=l; int x=hook(z,p.first); sum+=p.second*(x?x-p.first:0); c+=p.second; } return c?sum/c:0; }
int rule(const S&s,int st){ int b=0; double bv=-1e9; for(int k=0;k<(int)s.hand.size();k++){ auto l=s.line; int r=s.hand[k]; int before=tot(l); int w=hook(l,r); double v=0; bool ate=!w&&l.back().w>r;
    if(st==0) v=w-danger(s,l);                                             // 只看眼前：能收多少收多少，躲开看得见的险
    if(st==1) v=w?1000+w:(-r);                                             // 见一样的就收，不然挂最小的
    if(st==2) v=(w>=30?1000+w:0)+(ate?100-r:0)-(w&&w<30?50:0)-r*0.1;      // 一门心思养大鱼，不到三十斤不收
    if(st==3) v=(w>=30?1000+w:0)+(!w&&!ate?100+r:0)-(w&&w<30?50:0)-r*0.1; // 一门心思放长串
    if(st==4){ int same=0; for(int x:s.hand) same+=x==r; v=w-danger(s,l)*1.0+(!w&&same>=2?5:0)+0.12*tot(l)*(s.turn<TURNS-2); }
    if(v>bv){ bv=v; b=k; } } return b; }
double val(const S&s){ return s.won+0.35*tot(s.line)*(s.turn<TURNS); }
struct Pick{ int k; double best,second,eye; };
Pick mc(const S&s,G&g,int roll){ map<int,double> t; int eye=rule(s,0); for(int k=0;k<(int)s.hand.size();k++){ if(t.count(s.hand[k])) continue; double sum=0; G base(1); for(int i=0;i<roll;i++){ S q=s; G h(1000*s.turn+i+s.won); shuffle(q.deck.begin(),q.deck.end(),h); if(MODE==2) shuffle(q.sea.begin(),q.sea.end()-1,h); else if(MODE==0) shuffle(q.sea.begin(),q.sea.end(),h); else if(!q.sea.empty()){ int c=cls(q.sea.back()); shuffle(q.sea.begin(),q.sea.end(),h); for(int j=q.sea.size()-1;j>=0;j--) if(cls(q.sea[j])==c){ swap(q.sea[j],q.sea.back()); break; } } int stop=min(TURNS,q.turn+9); turn(q,k,h); while(q.turn<stop&&!q.hand.empty()) turn(q,rule(q,4),h); sum+=val(q); } t[s.hand[k]]=sum/roll; } Pick p{0,-1e9,-1e9,t[s.hand[eye]]}; int br=0; for(auto&x:t){ if(x.second>p.best){ p.second=p.best; p.best=x.second; br=x.first; } else p.second=max(p.second,x.second); } for(int k=0;k<(int)s.hand.size();k++) if(s.hand[k]==br) p.k=k; return p; }
int main(int c,char**v){ int P=atoi(v[1]),N=atoi(v[2]); if(getenv("MODE")) MODE=atoi(getenv("MODE")); double W=0,L=0,B=0,H=0,X=0,dif=0,st=0,near=0; vector<double> all; const char*nm[]={"只看眼前","见一样就收","一门心思养大鱼","一门心思放长串","有点眼光","往后想几步","闭眼"};
  #pragma omp parallel for schedule(dynamic) reduction(+:W,L,B,H,X,dif,st,near)
  for(int n=0;n<N;n++){ G g(77+n); S s; for(int r=1;r<=13;r++) for(int k=0;k<4;k++){ s.deck.push_back(r); s.sea.push_back(r); } shuffle(s.deck.begin(),s.deck.end(),g); shuffle(s.sea.begin(),s.sea.end(),g); draw(s,g); while(s.turn<TURNS&&!s.hand.empty()){ int k; if(P==6) k=g()%s.hand.size(); else if(P<5) k=rule(s,P); else { Pick p=mc(s,g,80); k=p.k; st++; dif+=p.best-p.eye>4; near+=p.best-p.second<4; } turn(s,k,g); } W+=s.won; L+=s.lost; B+=s.big; H+=s.hauls; X+=s.snaps;
    #pragma omp critical
    all.push_back(s.won); } sort(all.begin(),all.end()); printf("%s：上岸 %.0f 斤（最差一成 %.0f，最好一成 %.0f），被拽走 %.0f 斤，收线 %.1f 回，断 %.1f 回，最大一网 %.0f 斤",nm[P],W/N,all[N/10],all[N*9/10],L/N,H/N,X/N,B/N); if(P==5) printf("；跟只看眼前的选法不一样、还差得多的步数 %.0f%%，头两种差不多好的步数 %.0f%%",100*dif/st,100*near/st); puts(""); }
