// 越打越小，是不是也越打越弱？随手发五张，凑成的一手撒手让它自己一直打，打到有谁只剩最后一下为止，比头一轮和末一轮。
// 一轮断几节，按说明里“牌型怎么算、怎么打”那几个数算，当虫子够多、下下都打得着。老K 坐后头、A 只剩最后一下，都不算在里头。
// 编译：g++ -O2 -o rolls_up rolls_up.cpp；跑：./rolls_up（约一秒）
#include <bits/stdc++.h>
using namespace std; static float POW[9]={1,2,3,4,5,6,7,8,9};
static int val(int p){return p==1?14:p;}
static pair<int,int> hand(const array<array<int,2>,5>&f){ int c[15]={0},ms[15]={0},sm[15]={0},b14=0; bool fl=true; for(int i=0;i<5;i++){ int v=val(f[i][1]); if(!(sm[v]>>f[i][0]&1)){ c[v]++; ms[v]|=1<<i; sm[v]|=1<<f[i][0]; } b14|=1<<v; fl&=f[i][0]==f[0][0]; }
 int a=0,b=0; for(int x=14;x>=2;x--){ if(c[x]>(a?c[a]:0)){b=a;a=x;} else if(c[x]>(b?c[b]:0)) b=x; } int ca=c[a],cb=b?c[b]:0; bool st=false; if(ca==1){ for(int lo=2;lo<=10&&!st;lo++) st=((b14>>lo)&31)==31; if(!st) st=(b14&0x403C)==0x403C; if(__builtin_popcount(b14)<5) st=false; }
 if(st&&fl) return {8,31}; if(ca>=4) return {7,ms[a]}; if(ca==3&&cb==2) return {6,31}; if(fl) return {5,31}; if(st) return {4,31}; if(ca==3) return {3,ms[a]}; if(ca==2&&cb==2) return {2,ms[a]|ms[b]}; if(ca==2) return {1,ms[a]}; return {0,0}; }
// 一轮能断几节：一样大的每张 POW 节；顺子每路最前头三只各 2 节；同花每张 6 节；同花顺每路四只各 5 节（怪够多的时候）
static double rnd(int t,int m){ int n=__builtin_popcount(m); return t==4?5*3*2:t==8?5*4*5:n*POW[t]; }
int main(){ mt19937 g(7); vector<array<int,2>> d; for(int s=0;s<4;s++) for(int p=2;p<=12;p++) d.push_back({s,p}); long n=0,up=0; double a=0,z=0; long len=0; map<int,array<double,3>> by; const int N=2000000;
 for(int t=0;t<N;t++){ for(int i=0;i<5;i++) swap(d[i],d[i+g()%(d.size()-i)]); array<array<int,2>,5> f; for(int i=0;i<5;i++) f[i]=d[i]; auto h=hand(f); if(!h.first) continue; auto h0=h; int k=0; double r0=rnd(h.first,h.second),r=r0; while(true){ bool stuck=false; for(int i=0;i<5;i++) if((h.second>>i&1)&&f[i][1]==1) stuck=true; if(stuck) break; r=rnd(h.first,h.second); for(int i=0;i<5;i++) if(h.second>>i&1) f[i][1]--; k++; auto q=hand(f); if(q.first<h.first){ puts("变小了！"); return 1; } h=q; }
  if(!k) continue; n++; up+=h.first>h0.first; a+=r0; z+=r; len+=k; auto&b=by[h0.first]; b[0]++; b[1]+=h.first>h0.first; b[2]+=k; }
 printf("起手就凑成一手的 %ld 回，平均打 %.1f 轮；%.0f%% 打着打着成了更大的一手；头一轮断 %.1f 节，末一轮断 %.1f 节\n",n,1.*len/n,100.*up/n,a/n,z/n);
 const char*N2[]={"散","一对","两对","三条","顺子","同花","葫芦","四条","同花顺"}; for(auto&x:by) printf("  起手%s：%.0f%% 会变大，平均打 %.1f 轮\n",N2[x.first],100*x.second[1]/x.second[0],x.second[2]/x.second[0]); }
