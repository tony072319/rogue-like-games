// 《踩雷》第五版：别让火断了。踩响一个，火碰到谁谁接着响；引信烧完之前跑到下一个炮上踩一脚，数字就接着涨；断了，这一晚就完。
// 能跑多远：引信够跑 FUSE 格，每多响一个再多跑 PER 格。踩空了不多给时间。
// 一半露着，一半只看见一团光（知道是什么颜色，不知道在四格里的哪一格）。第几个响就乘几，大礼花值 10。
// 用法：mine5 局数 红 蓝 黄 大礼花 中炮 石头 宽 高 打法 引信几格 每响几格 从第几局起
#include <bits/stdc++.h>
using namespace std; typedef mt19937 G; const int M=160; int W=7,H=8; double FUSE=3,PER=.7;
struct C{int8_t p,t,v,hid,x0,y0;bool live;}; struct F{int8_t at[M];vector<C> c;}; // at: -1 空 -2 石头 其余第几个炮
struct O{int s,n;};
O tap(F&f,int k,int n0=0){ O r{0,n0}; if(k<0||!f.c[k].live) return r; int q[M],h=0,e=0; auto hit=[&](int p){int j=f.at[p]; if(j>=0&&f.c[j].live){f.c[j].live=false;q[e++]=j;}}; hit(f.c[k].p); while(h<e){ C&c=f.c[q[h++]]; r.n++; r.s+=r.n*c.v; int X=c.p%W,Y=c.p/W; f.at[c.p]=-1;
  if(c.t==3){ for(int b=-1;b<=1;b++)for(int a=-1;a<=1;a++) if((a||b)&&X+a>=0&&X+a<W&&Y+b>=0&&Y+b<H) hit((Y+b)*W+X+a); }
  else { int dx=c.t==1,dy=c.t==2; for(int s=-1;s<=1;s+=2) for(int d=1;;d++){ int x=X+s*d*dx,y=Y+s*d*dy; if(x<0||y<0||x>=W||y>=H) break; int j=f.at[y*W+x]; if(j==-2) break; if(j>=0&&f.c[j].live){hit(y*W+x);break;} if(j>=0) break; } } } return r; }
int gone(const F&f){int n=0;for(auto&c:f.c)n+=c.live;return n;}
F lay(const int n[3],int big,int mid,int rock,G&g){ F f; fill(f.at,f.at+M,-1); vector<int> p(W*H); iota(p.begin(),p.end(),0); shuffle(p.begin(),p.end(),g); int j=0; for(int i=0;i<rock;i++) f.at[p[j++]]=-2; for(int k=0;k<3;k++)for(int i=0;i<n[k]&&j<W*H;i++){ C c{(int8_t)p[j],(int8_t)(k+1),1,0,0,0,true}; f.at[p[j++]]=f.c.size(); f.c.push_back(c);} vector<int> o(f.c.size()); iota(o.begin(),o.end(),0); shuffle(o.begin(),o.end(),g); for(int i=0;i<(int)o.size();i++){ C&c=f.c[o[i]]; c.v=i<big?10:i<big+mid?3:1; c.hid=i>=big&&i%2; int X=c.p%W,Y=c.p/W; c.x0=max(0,min(W-2,X-(int)(g()%2))); c.y0=max(0,min(H-2,Y-(int)(g()%2))); } return f; }
// 按看得见的猜一种埋法：藏着的炮在自己那团光的四格里随便放
F guess(const F&f,G&g){ F w=f; for(auto&c:w.c) if(c.live&&c.hid) w.at[c.p]=-1; vector<int> o; for(int i=0;i<(int)w.c.size();i++) if(w.c[i].live&&w.c[i].hid) o.push_back(i); shuffle(o.begin(),o.end(),g); for(int i:o){ C&c=w.c[i]; vector<int> q; for(int b=0;b<2;b++)for(int a=0;a<2;a++){int p=(c.y0+b)*W+c.x0+a; if(w.at[p]==-1) q.push_back(p);} if(q.empty()){c.live=false;continue;} c.p=q[g()%q.size()]; w.at[c.p]=i; } return w; }
struct S{F f;int p;double B;int cnt,s;}; // p<0 还没点火
double far(int a,int b){ return hypot(a%W-b%W,a/W-b/W); }
bool can(const S&s,int c){ return s.p<0||far(s.p,c)<=s.B+1e-9; }
void step(S&s,int c){ double d=s.p<0?0:far(s.p,c); s.p=c; int j=s.f.at[c]; if(j>=0&&s.f.c[j].live){ O o=tap(s.f,j,s.cnt); int n=o.n-s.cnt; s.cnt=o.n; s.s+=o.s; s.B=FUSE+PER*n; } else s.B-=max(d,.5); }
// 眼前怎么挑：全看得见的时候。how 0 挑带得最多的，1 挑最近的；大礼花留到没别的可踩
int greedy(const S&s,int how,G*g=nullptr){ int bi=-1,big=-1; double bv=-1e9; for(int i=0;i<(int)s.f.c.size();i++){ const C&c=s.f.c[i]; if(!c.live||c.hid||!can(s,c.p)) continue; if(c.v>=10){big=c.p;continue;} double v; if(how==0){ S y=s; O o=tap(y.f,i,0); v=o.n-(s.p<0?0:.05*far(s.p,c.p)); } else v=s.p<0?((*g)()%100):-far(s.p,c.p); if(v>bv){bv=v;bi=c.p;} } return bi>=0?bi:big; }
int roll(S s,int how,G&g){ for(int k=0;k<40;k++){ int c=greedy(s,how,&g); if(c<0) break; step(s,c); } return s.s; }
S see(const S&s,G&g){ S y=s; y.f=guess(s.f,g); return y; }
int main(int c,char**v){ int R=atoi(v[1]),n[3]={atoi(v[2]),atoi(v[3]),atoi(v[4])},big=atoi(v[5]),mid=atoi(v[6]),rock=atoi(v[7]); W=atoi(v[8]);H=atoi(v[9]); int m=atoi(v[10]); FUSE=atof(v[11]);PER=atof(v[12]); int from=atoi(v[13]); const char*nm[]={"见一个踩一个（够得着的随便挑）","哪个近踩哪个","哪个带得多踩哪个","想好路线再跑"};
  double s=0,mx=0,left=0,st=0; vector<int> all; for(int r=from;r<from+R;r++){ G g(900+r),q(7+r*5+m); S z{lay(n,big,mid,rock,g),-1,0,0,0}; int taps=0; for(int k=0;k<60;k++){ vector<int> u; for(auto&c:z.f.c) if(c.live&&!c.hid&&can(z,c.p)) u.push_back(c.p); vector<int> h; for(auto&c:z.f.c) if(c.live&&c.hid) for(int b=0;b<2;b++)for(int a=0;a<2;a++){ int p=(c.y0+b)*W+c.x0+a; if(can(z,p)&&z.f.at[p]!=-2&&(z.f.at[p]<0||z.f.c[z.f.at[p]].hid)) h.push_back(p);} int pick=-1;
      if(m==0){ if(!u.empty()) pick=u[q()%u.size()]; else if(!h.empty()) pick=h[q()%h.size()]; }
      else if(m<3){ S w=z; for(auto&c:w.f.c) if(c.hid){ if(c.live) w.f.at[c.p]=-1; c.live=false; } if(m==2){ map<int,double> t; for(int e=0;e<6;e++){ S y=see(z,q); for(int p:u) if(!(z.f.c[z.f.at[p]].v>=10)){ S x=y; int j=x.f.at[p]; if(j>=0) t[p]+=tap(x.f,j,0).n; } } double bv=-1; for(auto&e:t) if(e.second>bv){bv=e.second;pick=e.first;} if(pick<0) pick=greedy(w,0,&q); } else pick=greedy(w,1,&q); bool onlybig=pick>=0&&z.f.at[pick]>=0&&z.f.c[z.f.at[pick]].v>=10; if((pick<0||onlybig)&&!h.empty()&&pick<0) pick=h[q()%h.size()]; }
      else { set<int> cs(u.begin(),u.end()); for(int p:h) cs.insert(p); map<int,double> t; for(int e=0;e<24;e++){ S y=see(z,q); for(int p:cs){ S x=y; step(x,p); t[p]+=max(roll(x,0,q),roll(x,1,q)); } } double bv=-1; for(auto&e:t) if(e.second>bv){bv=e.second;pick=e.first;} }
      if(pick<0) break; int before=z.cnt; step(z,pick); taps++; if(z.cnt==before&&z.B<=0) break; } s+=z.s;mx+=z.cnt;left+=gone(z.f);st+=taps;all.push_back(z.s); }
  sort(all.begin(),all.end()); printf("红%d蓝%d黄%d 石头%d %d×%d 引信%.1f格+%.1f | %-36s 一晚 %6.1f（差的一成 %d，中等 %d，好的一成 %d）| 一口气 %4.1f 响 | 踩 %4.1f 脚 | 没响 %4.1f\n",n[0],n[1],n[2],rock,W,H,FUSE,PER,nm[m],s/R,all[R/10],all[R/2],all[R*9/10],mx/R,st/R,left/R); }
