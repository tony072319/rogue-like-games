// 《天塌了》一栋楼空跑：几点住几楼，一梯四户。电梯走一层、开一次门，天就往下压一下。
// 天压在最高那层有人的楼上：那层的人一起顶，每压一下掉一点；掉光了就压扁，永远没了。
// 没人的楼层两下塌一层；连塌几层，落下来先砸掉 3×层数 点。电梯坐五个人，到一楼看凑成什么牌型，凑得越大，大伙儿喊一嗓子，天往上让几下。
#include <bits/stdc++.h>
using namespace std; typedef mt19937 G;
static double PRESS=1;
#pragma omp threadprivate(PRESS)
 double SCL=1; int NT=60; int CAP=5,EMPTY=2,HIT=3,SHOUT=1,PEOPLE=24,DARK=0; 
struct W{ unsigned char m[14]={0}; unsigned char q[14]={0}; double e[14]={0}; int L=13,saved=0,ks=0,lost=0,kl=0,t=0; double slack=0; int fall=0,wait=0; bool dead=false; int hands[9]={0}; int loot=0; };
int pc(int x){ return __builtin_popcount(x&15); } int bx(int x){ return x>>4&1; }
static double LAM=0;
#pragma omp threadprivate(LAM)

void crush(W&w,int f){ w.lost+=pc(w.m[f]); if(f==13) w.kl+=pc(w.m[f]); w.m[f]=0; w.e[f]=0; }
void tick(W&w,int pos){ w.t++; if(w.slack>0){ w.slack--; return; } int f=w.L; if(f<1) return; if(pc(w.m[f])){ w.fall=0; w.e[f]-=PRESS; if(w.e[f]<=0){ crush(w,f); w.L--; w.wait=0; w.fall=1; } } else { if(++w.wait>=EMPTY){ w.wait=0; w.L--; w.fall++; if(w.L>=1&&pc(w.m[w.L])){ w.e[w.L]-=HIT*(w.fall-1); if(w.e[w.L]<=0) crush(w,w.L); w.fall=0; } } } if(pos>w.L&&pos>0) w.dead=true; }
struct Tr{ int n; char f[5]; unsigned char s[5]; };
int rankHand(vector<pair<int,int>>&c){ int cnt[15]={0},su[4]={0}; for(auto&x:c){ cnt[x.first]++; su[x.second]++; } int p=0,t=0,q=0; for(int i=1;i<=13;i++){ p+=cnt[i]==2; t+=cnt[i]==3; q+=cnt[i]==4; } bool fl=false,st=false; if(c.size()==5){ for(int i=0;i<4;i++) fl|=su[i]==5; for(int i=1;i<=9;i++){ bool ok=true; for(int j=0;j<5;j++) ok&=cnt[i+j]==1; st|=ok; } st|=cnt[1]&&cnt[10]&&cnt[11]&&cnt[12]&&cnt[13]; } if(fl&&st) return 8; if(q) return 7; if(t&&p) return 6; if(fl) return 5; if(st) return 4; if(t) return 3; if(p==2) return 2; if(p) return 1; return 0; }
const double UP[9]={0,1,3,4,9,10,8,12,30};
// 跑一趟：先上到最高那站，再一路往下接
void go(W&w,const Tr&t){ int pos=0; vector<pair<int,int>> car; for(int i=0;i<t.n&&!w.dead;i++){ int f=t.f[i]; if(f>w.L) continue; while(pos<f&&!w.dead){ pos++; tick(w,pos); } while(pos>f&&!w.dead){ pos--; tick(w,pos); } if(w.dead) break; tick(w,pos); if(w.dead) break; int take=t.s[i]&w.m[f]; double per=pc(w.m[f])?w.e[f]/pc(w.m[f]):0; int nb=0; for(auto&q:car) nb+=q.first==0; if(take>>4&1&&(int)car.size()<CAP){ car.push_back({0,4}); w.m[f]&=~16; } for(int s=0;s<4;s++) if(take>>s&1&&(int)car.size()<CAP){ car.push_back({f,s}); w.m[f]&=~(1<<s); w.e[f]-=per; } } while(pos>0&&!w.dead){ pos--; tick(w,pos); } if(w.dead){ for(auto&c:car) if(c.first){ w.lost++; w.kl+=c.first==13; } w.L=0; for(int f=1;f<=13;f++) if(w.m[f]) crush(w,f); return; } tick(w,0); { vector<pair<int,int>> cc; for(auto&c:car) if(c.first) cc.push_back(c); else w.loot++; car=cc; } for(auto&c:car){ w.saved++; w.ks+=c.first==13; } int h=rankHand(car); w.hands[h]++; if(SHOUT) w.slack+=UP[h]*SCL; }
double val(const W&w){ return w.saved+4.0*w.ks+LAM*w.loot; }
vector<Tr> gen0(const W&w){ vector<Tr> o; vector<int> fl; for(int f=min(13,w.L);f>=1;f--) if(pc(w.m[f])) fl.push_back(f); auto low=[&](int m,int k){ int r=0; for(int s=0;s<4&&k>0;s++) if(m>>s&1){ r|=1<<s; k--; } return r; }; int n=fl.size();
  for(int i=0;i<n;i++) for(int a=1;a<=pc(w.m[fl[i]]);a++){ Tr t; t.n=1; t.f[0]=fl[i]; t.s[0]=low(w.m[fl[i]],a); o.push_back(t); for(int j=i+1;j<n;j++) for(int b=1;b<=pc(w.m[fl[j]])&&a+b<=CAP;b++){ Tr u=t; u.n=2; u.f[1]=fl[j]; u.s[1]=low(w.m[fl[j]],b); o.push_back(u); for(int k=j+1;k<n;k++){ int c=min(CAP-a-b,pc(w.m[fl[k]])); if(c<=0) break; Tr v=u; v.n=3; v.f[2]=fl[k]; v.s[2]=low(w.m[fl[k]],c); o.push_back(v); int r=CAP-a-b-c; if(r>0&&k+1<n){ Tr x=v; x.n=4; x.f[3]=fl[k+1]; x.s[3]=low(w.m[fl[k+1]],r); o.push_back(x);} } } }
  for(int i=13;i>=5;i--){ bool ok=true; for(int j=0;j<5;j++) ok&=i-j<=w.L&&pc(w.m[i-j]); if(ok){ Tr t; t.n=5; for(int j=0;j<5;j++){ t.f[j]=i-j; t.s[j]=low(w.m[i-j],1); } o.push_back(t); } }
  for(int s=0;s<4;s++){ vector<int> g; for(int f:fl) if(w.m[f]>>s&1) g.push_back(f); for(int i=0;i+5<=(int)g.size();i++){ Tr t; t.n=5; for(int j=0;j<5;j++){ t.f[j]=g[i+j]; t.s[j]=1<<s; } o.push_back(t); } } return o; }
int seats(const Tr&t){ int n=0; for(int i=0;i<t.n;i++) n+=pc(t.s[i])+bx(t.s[i]); return n; }
vector<Tr> gen(const W&w){ auto o=gen0(w); if(LAM<=0) return o; vector<Tr> z=o; for(int f=1;f<=min(13,w.L);f++) if(bx(w.m[f])){ Tr a; a.n=1; a.f[0]=f; a.s[0]=16; z.push_back(a); for(auto t:o){ if(seats(t)>=CAP){ int k=t.n-1; while(k>=0&&pc(t.s[k])<=1) k--; if(k<0) continue; t.s[k]&=t.s[k]-1; } bool on=false; for(int i=0;i<t.n;i++) if(t.f[i]==f){ t.s[i]|=16; on=true; } if(!on){ if(t.n>=5) continue; int i=t.n; while(i>0&&t.f[i-1]<f){ t.f[i]=t.f[i-1]; t.s[i]=t.s[i-1]; i--; } t.f[i]=f; t.s[i]=16; t.n++; } z.push_back(t); } } return z; }
double hold(const W&w){ double v=0,T=w.slack; for(int f=min(13,w.L);f>=1;f--){ if(pc(w.m[f])) T+=w.e[f]/PRESS; else T+=EMPTY; if(bx(w.m[f])){ double need=2*f+3; v+=LAM*0.5*min(1.0,T/(need*2.2)); } if(pc(w.m[f])){ double need=2*f+3; v+=pc(w.m[f])*(f==13?5.0:1.0)*0.7*min(1.0,T/(need*2.2)); } } return v; }
int pick(const W&w,const vector<Tr>&o,int P,G&g){ if(P==0) return g()%o.size(); int b=0; double bv=-1e18; for(int i=0;i<(int)o.size();i++){ W q=w; go(q,o[i]); double v; int dt=q.t-w.t; int n=q.saved-w.saved; if(q.dead) v=-1e9; else if(P==1){ v=0; for(int k=0;k<o[i].n;k++) v+=o[i].f[k]*pc(o[i].s[k]); } else if(P==2) v=-o[i].f[0]*1.0+n*20; else if(P==3) v=n/(double)dt; else if(P==4){ int h=0; for(int k=0;k<9;k++) if(q.hands[k]>w.hands[k]) h=k; v=h*100+n*5-dt*0.1; } else v=(val(q)-val(w))+hold(q)-hold(w); if(v>bv){ bv=v; b=i; } } return b; }
W playout(W w,int P,G&g){ for(int k=0;k<20&&!w.dead;k++){ auto o=gen(w); if(o.empty()) break; go(w,o[pick(w,o,P,g)]); } return w; }
vector<int> cand(const W&w,const vector<Tr>&o,int per,int extra){ vector<pair<double,int>> r; for(int i=0;i<(int)o.size();i++){ W q=w; go(q,o[i]); if(!q.dead) r.push_back({val(q)-val(w)+hold(q)-hold(w)-0.02*(q.t-w.t),i}); } sort(r.rbegin(),r.rend()); vector<int> z; int used[14]={0}; for(auto&x:r) if(used[(int)o[x.second].f[0]]++<per) z.push_back(x.second); for(int k=0;k<min<int>(extra,r.size());k++) if(find(z.begin(),z.end(),r[k].second)==z.end()) z.push_back(r[k].second); return z; }
double deep(const W&w,int d,G&g){ if(w.dead) return -1e9; double v=val(playout(w,5,g)); if(d==0) return v; auto o=gen(w); if(o.empty()) return val(w); for(int i:cand(w,o,1,2)){ W q=w; go(q,o[i]); v=max(v,deep(q,d-1,g)); } return v; }
int think(const W&w,const vector<Tr>&o,G&g,int top){ int b=0; double bv=-1e18; for(int i:cand(w,o,2,6)){ W q=w; go(q,o[i]); double v=deep(q,1,g); if(v>bv){ bv=v; b=i; } } return b; }
int main(int c,char**v){ int N=atoi(v[1]),P=atoi(v[2]); double lam=atof(v[6]),jack=atof(v[7]); double LT=0; double p0=atof(v[3]),dp=atof(v[4]); SCL=atof(v[5]); const char*nm[]={"闭眼乱开","先救最高的","先救最近的","哪趟快接哪趟","只管凑大牌型","看眼前这趟划算","往后想两三趟"}; double A[9]={0},K[9]={0}; int win=0,first=0,later=0; double B=0;
  #pragma omp parallel for schedule(dynamic) reduction(+:win,first,later,B,LT)
  for(int n=0;n<N;n++){ G g(500+n); vector<int> al; for(int i=0;i<52;i++) al.push_back(i); double a_[9]={0},k_[9]={0}; int b=0,loot=0; LAM=lam; for(;b<8;b++){ double pr=p0+dp*b; 
      PRESS=pr;
      W w; vector<int> ks,ot; for(int i:al) (i/4==12?ks:ot).push_back(i); if(ks.empty()) break; shuffle(ot.begin(),ot.end(),g); vector<int> in(ks); for(int i=0;i<20&&i<(int)ot.size();i++) in.push_back(ot[i]); for(int i:in) w.m[i/4+1]|=1<<(i%4); for(int f=1;f<=13;f++) w.e[f]=f*pc(w.m[f]); for(int i=0;i<3;i++) w.m[2+g()%10]|=16; w.slack=jack*loot; unsigned char m0[14]; memcpy(m0,w.m,14); set<int> safe; int at=9;
      for(int k=0;k<20&&!w.dead;k++){ auto o=gen(w); if(o.empty()) break; int i=P<6?pick(w,o,P,g):think(w,o,g,14); unsigned char m1[14]; memcpy(m1,w.m,14); W q=w; go(q,o[i]); if(!q.dead) for(int j=0;j<o[i].n;j++){ int f=o[i].f[j]; for(int s=0;s<4;s++) if(o[i].s[j]>>s&1){ /* 接着的才算 */ if(q.saved>w.saved) safe.insert((f-1)*4+s); } } if(q.ks>w.ks&&at==9) at=k; w=q; }
      // 接的时候已经压扁的不算：按救下的人数截掉
      vector<int> sv(safe.begin(),safe.end()); while((int)sv.size()>w.saved) sv.erase(sv.begin()+g()%sv.size()); vector<int> al2; set<int> inn(in.begin(),in.end()); for(int i:al) if(!inn.count(i)) al2.push_back(i); for(int i:sv) al2.push_back(i); al=al2; int kk=0; for(int i:al) kk+=i/4==12; loot+=w.loot; a_[b]=al.size(); k_[b]=kk; if(at==0) first++; else later++; if(!kk){ b++; break; } }
    bool ok=false; for(int i:al) ok|=i/4==12; win+=ok&&b==8; B+=b; LT+=loot;
    #pragma omp critical
    for(int i=0;i<8;i++){ A[i]+=a_[i]; K[i]+=k_[i]; } }
  printf("%s：八栋走完 %d%%，走到第 %.1f 栋｜剩人",nm[P],100*win/N,B/N); for(int i=0;i<8;i++) printf(" %.0f",A[i]/N); printf("｜老K"); for(int i=0;i<8;i++) printf(" %.1f",K[i]/N); printf("｜箱子 %.1f 口\n",LT/N); }
