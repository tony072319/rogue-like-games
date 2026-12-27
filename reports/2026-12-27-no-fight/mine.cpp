// 老K 下矿：手一共七个位子，钻石也占位子。黑桃挖、梅花接梯子、红桃续气，出一张花一口气。
// 上来那一刻手里的钻石按点数算；连着三颗以上的那一串翻倍，连着五颗（同花顺）翻四倍。
#include <bits/stdc++.h>
using namespace std; typedef mt19937 G;
struct C{ int r,s; };
int HAND=7,BR=6,CAP=8,LIGHT=6; double DENS=0.34;
struct Site{ int g[160]; };
struct S{ vector<C> deck,hand; int d=0,L=0,b; bool dead=false,out=false; int turns=0; vector<char> got=vector<char>(160,0); };
int worth(const S&s){ bool h[15]={0}; int sum=0; for(auto&c:s.hand) if(c.s==3){ h[c.r]=1; sum+=c.r; } int best=0,bl=0; for(int i=1;i<=13;){ if(!h[i]){ i++; continue; } int j=i,t=0; while(j<=13&&h[j]) t+=j++; if(j-i>bl){ bl=j-i; best=t; } i=j; } return sum+(bl>=5?best*5:bl>=4?best*3:bl>=3?best*2:0); }
int run_(const S&s){ bool h[15]={0}; for(auto&c:s.hand) if(c.s==3) h[c.r]=1; int l=0,m=0; for(int i=1;i<=13;i++){ l=h[i]?l+1:0; m=max(m,l);} return m; }
int gems(const S&s){ int n=0; for(auto&c:s.hand) n+=c.s==3; return n; }
void draw(S&s){ while((int)s.hand.size()<HAND&&!s.deck.empty()){ s.hand.push_back(s.deck.back()); s.deck.pop_back(); } }
Site mk(G&g){ Site t; for(int d=0;d<160;d++){ t.g[d]=0; if(d>=2&&(g()%1000)/1000.0<DENS){ int lo=1+d/9,hi=min(13,5+d/4); lo=min(lo,9); t.g[d]=lo+(int)(g()%(unsigned)(hi-lo+1)); } } return t; }
int up(const S&s){ return (s.d+9)/10; }
bool canUp(const S&s){ return s.L>=s.d&&s.b>up(s)&&s.d>0; }
// a>=0 出第 a 张（方片＝扔掉一颗，不花气）；-1 上去；-2 出两张小的换两张
void act(S&s,const Site&T,int a){ if(a==-1){ s.out=true; return; } if(a==-2){ vector<int> ix; for(int i=0;i<(int)s.hand.size();i++) if(s.hand[i].s!=3) ix.push_back(i); sort(ix.begin(),ix.end(),[&](int x,int y){return s.hand[x].r<s.hand[y].r;}); ix.resize(min<int>(2,ix.size())); sort(ix.rbegin(),ix.rend()); for(int i:ix) s.hand.erase(s.hand.begin()+i); s.b--; s.turns++; if(s.b<=0) s.dead=true; else draw(s); return; }
  C c=s.hand[a]; s.hand.erase(s.hand.begin()+a); if(c.s==3){ draw(s); return; } s.b--; s.turns++; if(c.s==1) s.b=min(CAP,s.b+c.r); if(c.s==2) s.L+=c.r; if(c.s==0){ s.d=min(150,s.d+c.r); int g=T.g[s.d]; if(g&&!s.got[s.d]){ bool dup=false; for(auto&q:s.hand) dup|=q.s==3&&q.r==g; s.got[s.d]=1; if(!dup&&(int)s.hand.size()<HAND) s.hand.push_back({g,3}); } } if(s.b<=0) s.dead=true; else draw(s); }
vector<int> acts(const S&s){ vector<int> o; if(canUp(s)) o.push_back(-1); int n=0; for(int i=0;i<(int)s.hand.size();i++){ o.push_back(i); n+=s.hand[i].s!=3; } if(n>=2) o.push_back(-2); return o; }
int eye(const S&s,const Site&T,int mar,int goal){ auto o=acts(s); int b=o[0]; double bv=-1e18; for(int a:o){ double v; if(a==-1) v=(s.b-up(s)<=mar||worth(s)>=goal)?1e6:-1e5; else if(a==-2) v=-3; else { S q=s; q.deck.clear(); act(q,T,a); if(q.dead) v=-1e8; else { v=(worth(q)-worth(s))*2+(q.d-s.d)*0.3-max(0,q.d-q.L)*0.55+min(q.L-q.d,12)*0.15+min(0,q.b-up(q)-2)*6.0; if(s.hand[a].s==3) v-=2; } } if(v>bv){ bv=v; b=a; } } return b; }
int think(const S&s,const Site&T,G&g,int roll){ auto o=acts(s); vector<double> sum(o.size(),0); for(int r=0;r<roll;r++){ unsigned sd=g(); G h(sd); Site U=mk(h); for(int d=0;d<=s.d+LIGHT&&d<160;d++) U.g[d]=T.g[d]; auto dk=s.deck; shuffle(dk.begin(),dk.end(),h); int mar=1+h()%3,goal=20+h()%70; for(int i=0;i<(int)o.size();i++){ S q=s; q.deck=dk; act(q,U,o[i]); for(int t=0;t<45&&!q.dead&&!q.out;t++){ if(q.hand.empty()){ q.dead=true; break; } act(q,U,eye(q,U,mar,goal)); } sum[i]+=q.out?worth(q):0; } } return o[max_element(sum.begin(),sum.end())-sum.begin()]; }
int main(int c,char**v){ int P=atoi(v[1]),N=atoi(v[2]); if(c>3) DENS=atof(v[3]); if(c>4) LIGHT=atoi(v[4]); const char*nm[]={"闭眼","见好就收","捞够 30 就走","捞够 60 才走","往后想几步"}; double W=0,D=0,Tn=0,Gm=0; int O=0,FL=0,T3=0,T4=0; vector<double> all;
  #pragma omp parallel for schedule(dynamic) reduction(+:W,D,Tn,Gm,O,FL,T3,T4)
  for(int n=0;n<N;n++){ G g(900+n); Site T=mk(g); S s; for(int q=0;q<3;q++) for(int r=1;r<=13;r++) s.deck.push_back({r,q}); shuffle(s.deck.begin(),s.deck.end(),g); s.b=BR; draw(s); int md=0; for(int t=0;t<80&&!s.dead&&!s.out;t++){ if(s.hand.empty()){ s.dead=true; break; } auto o=acts(s); int a=P==0?o[g()%o.size()]:P==1?eye(s,T,3,1):P==2?eye(s,T,2,30):P==3?eye(s,T,2,60):think(s,T,g,24); act(s,T,a); md=max(md,s.d); } double w=s.out?worth(s):0; W+=w; D+=md; Tn+=s.turns; Gm+=s.out?gems(s):0; O+=s.out; if(s.out){ int m=run_(s); T3+=m>=3; T4+=m>=4; FL+=m>=5; }
    #pragma omp critical
    all.push_back(w); } sort(all.begin(),all.end()); printf("%s：带上来 %.0f（中间 %.0f，最好一成 %.0f），上得来 %d%%，最深 %.0f 层，出手 %.0f 次，钻石 %.1f 颗，连三颗 %.0f%% 连四颗 %.0f%% 连五颗 %.1f%%\n",nm[P],W/N,all[N/2],all[N*9/10],100*O/N,D/N,Tn/N,Gm/N,100.0*T3/N,100.0*T4/N,100.0*FL/N); }
