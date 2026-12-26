// 掉一级会不会把凑好的一手弄散：13 级 × 4 种花色，五张所有排法全试一遍（同点同花色只算一张，跟真扑克一样）
// 编译：g++ -O2 -fopenmp -o never_breaks never_breaks.cpp，直接跑
#include <bits/stdc++.h>
using namespace std; enum { HI, PAIR, TWOP, TRIP, STR, FLU, FULL, QUAD, SF }; static const char* N[]={"散","一对","两对","三条","顺子","同花","葫芦","四条","同花顺"};
struct H{ int t,m; };
static inline H hand(const int*p,const int*s){ int c[15]={0},ms[15]={0},sm[15]={0},b=0; bool same=true; for(int i=0;i<5;i++){ int v=p[i]==1?14:p[i]; if(!(sm[v]>>s[i]&1)){ c[v]++; ms[v]|=1<<i; sm[v]|=1<<s[i]; } b|=1<<v; same&=s[i]==s[0]; } int a=0,d=0; for(int x=14;x>=2;x--){ if(c[x]>(a?c[a]:0)){d=a;a=x;} else if(c[x]>(d?c[d]:0)) d=x; } int ca=c[a],cb=d?c[d]:0; bool st=false; if(__builtin_popcount(b)==5){ for(int lo=2;lo<=10;lo++) st|=((b>>lo)&31)==31; st|=(b&0x403C)==0x403C; }
  if(st&&same) return {SF,31}; if(ca>=4) return {QUAD,ms[a]}; if(ca==3&&cb==2) return {FULL,31}; if(same) return {FLU,31}; if(st) return {STR,31}; if(ca==3) return {TRIP,ms[a]}; if(ca==2&&cb==2) return {TWOP,ms[a]|ms[d]}; if(ca==2) return {PAIR,ms[a]}; return {HI,0}; }
int main(){ long n[9]={0},eq[9]={0},up[9]={0},dn[9]={0},en[9]={0};
  #pragma omp parallel for reduction(+:n[:9],eq[:9],up[:9],dn[:9],en[:9]) schedule(static)
  for(long k=0;k<371293;k++){ int p[5]; long q=k; for(int i=0;i<5;i++){ p[i]=1+q%13; q/=13; } for(int z=0;z<1024;z++){ int s[5]={z&3,z>>2&3,z>>4&3,z>>6&3,z>>8&3}; H h=hand(p,s); if(h.t==HI) continue; bool last=false; for(int i=0;i<5;i++) last|=(h.m>>i&1)&&p[i]==1; if(last){ en[h.t]++; continue; } int r[5]; for(int i=0;i<5;i++) r[i]=p[i]-(h.m>>i&1); H g=hand(r,s); n[h.t]++; (g.t==h.t?eq:g.t>h.t?up:dn)[h.t]++; } }
  puts("一起打一轮以后（这一手里有谁已经是 A、只剩最后一下的，另算）："); long T=0,D=0; for(int t=1;t<9;t++){ T+=n[t]; D+=dn[t]; printf("  %s：%ld 种，不变 %.1f%%，变大 %.1f%%，变小 %ld 种（另算的 %ld 种）\n",N[t],n[t],100.*eq[t]/n[t],100.*up[t]/n[t],dn[t],en[t]); } printf("  一共 %ld 种，变小 %ld 种\n",T,D);
  mt19937 g(7); vector<array<int,2>> d; for(int s=0;s<4;s++) for(int r=1;r<=12;r++) d.push_back({r,s}); long a[9]={0}; double A[9]={0},B[9]={0}; for(int it=0;it<1500000;it++){ int p[5],s[5]; for(int i=0;i<5;i++) swap(d[i],d[i+g()%(48-i)]); for(int i=0;i<5;i++){ p[i]=d[i][0]; s[i]=d[i][1]; } H h=hand(p,s); a[h.t]++; int ok=0,c=0,bg=0; for(int i=0;i<5;i++) if(p[i]>1){ p[i]--; int t=hand(p,s).t; c++; ok+=t>=h.t; bg+=t>h.t; p[i]++; } A[h.t]+=(double)ok/c; B[h.t]+=(double)bg/c; }
  puts("去掉四个老K 的 48 张里随手发五张，再让虫子随便咬一张："); for(int t=0;t<9;t++) if(a[t]) printf("  %s（发到 %.2f%%）：还在 %.0f%%，反倒变大 %.0f%%\n",N[t],100.*a[t]/1500000,100*A[t]/a[t],100*B[t]/a[t]); }
