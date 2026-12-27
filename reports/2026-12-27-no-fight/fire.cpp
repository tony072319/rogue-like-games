// 《火别灭》粗跑：点数=热气；火还能烧 F 下就照 F 步；一拍少 1；出了光一拍掉 1 点；烧一张顶它的点数，方块翻倍
#include <bits/stdc++.h>
using namespace std;
typedef mt19937 R;
enum IT{STICK,LOG,TRUNK,BOX,STRANGER,FRIEND};
struct C{int r,s;float w;int tool;char st;}; // st 0在火边 1在外头 2没了
struct I{int t;float d;bool seen,taken;C who;};
struct P{int m[3];int n;int it;float pos;int dir;bool carry;};
struct S{vector<C> c;vector<I> g;vector<P> p;float F;int stash;int t,T;double gust;int lost,burned;bool everOut;int bn=0;}; int MAXB=1;
int OFF=0; int NIGHTS=7; float CAP=14; int SUPPLY=0; double GUST=0.01; int BASET=36;
int burnv(const C&c){return c.s==3?2*c.r:c.r;} // s:0黑桃1红桃2梅花3方块
int kings(const S&s){int k=0;for(auto&c:s.c)if(c.st!=2&&c.r==13)k++;return k;}
int alive(const S&s){int k=0;for(auto&c:s.c)if(c.st!=2)k++;return k;}
int FAST=1; float wone(int r){ if(!FAST) return 1; return r<=4?2.f:r<=8?1.5f:1.f; }
float wsp(const S&s,const P&p){ float m=9; for(int i=0;i<p.n;i++) m=min(m,wone(s.c[p.m[i]].r)); return m>8?1:m; }
float spd0(const S&s,const P&p,int t){ if(t<0) return 1; bool same=true; bool sled=false; for(int i=0;i<p.n;i++){ if(s.c[p.m[i]].r!=s.c[p.m[0]].r) same=false; if(s.c[p.m[i]].tool==2) sled=true; }
  if(t==STICK||t==STRANGER||t==FRIEND) return 1; if(sled) return 1; if(t==LOG||t==BOX) return (p.n>=2&&same)?1:0.5; if(t==TRUNK) return (p.n>=3&&same)?1:(p.n>=2&&same)?0.5:0; return 1; }
float spd(const S&s,const P&p,int t){ return spd0(s,p,t)*wsp(s,p); }
int fuelOf(int t){return t==STICK?5:t==LOG?11:t==TRUNK?22:0;}
void feed(S&s,float to){ while(s.stash>0&&s.F<to&&s.F<CAP){ s.F+=1; s.stash--; } }
void burn(S&s,int i){ if(s.bn>=MAXB) return; s.bn++; s.F=min(CAP+4,s.F+burnv(s.c[i])); s.c[i].st=2; s.burned++; }
void coldtick(S&s,const P&p,int i,bool light){ C&c=s.c[p.m[i]]; if(light){c.w=min((float)c.r,c.w+1);return;} if(c.tool==1) return; for(int j=0;j<p.n;j++) if(j!=i&&s.c[p.m[j]].s==1) return; c.w-= c.s==2?0.5f:1.0f; }
void tick(S&s,R&r){
  s.t++; s.F=max(0.f,s.F-1); if((r()%10000)<s.gust*10000) s.F=floor(s.F*0.6f);
  for(auto&g:s.g) if(!g.taken&&g.d<=s.F) g.seen=true;
  for(size_t q=0;q<s.p.size();){ P&p=s.p[q]; bool done=false;
    if(p.dir>0){ p.pos+=wsp(s,p); if(p.pos>=s.g[p.it].d){ p.pos=s.g[p.it].d; p.dir=-1; p.carry=true; } }
    else p.pos=max(0.f,p.pos-(p.carry?spd(s,p,s.g[p.it].t):wsp(s,p)));
    bool light=p.pos<=s.F&&s.F>0; for(int i=0;i<p.n;i++) coldtick(s,p,i,light);
    if(p.pos>0){ for(int i=0;i<p.n;){ C&c=s.c[p.m[i]]; if(c.w<=0){ I x; x.t=FRIEND;x.d=max(1.f,ceil(p.pos));x.seen=true;x.taken=false;x.who=c;x.who.w=0; c.st=2; s.g.push_back(x); p.m[i]=p.m[--p.n]; } else i++; } 
      if(p.n==0||(p.carry&&spd(s,p,s.g[p.it].t)==0)){ if(p.carry||p.dir>0){ s.g[p.it].taken=false; if(p.carry) s.g[p.it].d=max(1.f,ceil(p.pos)); } p.carry=false; if(p.n==0) done=true; else p.dir=-1; } }
    else { for(int i=0;i<p.n;i++) s.c[p.m[i]].st=0; if(p.carry){ I&g=s.g[p.it]; int f=fuelOf(g.t); if(f) s.stash+=f; else if(g.t==BOX){ int x=r()%100; if(x<40) s.stash+=12; else if(x<65) s.stash+=1; else if(x<78){ for(auto&c:s.c) if(c.st==0&&c.tool==0&&c.r>=8){c.tool=1;break;} } else if(x<90){ for(auto&c:s.c) if(c.st==0&&c.tool==0&&c.r<8){c.tool=2;break;} } else {C n{(int)(2+r()%10),(int)(r()%4),1,0,0}; s.c.push_back(n);} } else if(g.t==STRANGER){ C n{(int)(2+r()%12),(int)(r()%4),1,0,0}; if(n.r>=13)n.r=12; s.c.push_back(n);} else if(g.t==FRIEND){ C n=g.who; n.w=1;n.st=0; s.c.push_back(n);} g.taken=true; g.t=STICK; g.d=99; } done=true; }
    if(done){ s.p[q]=s.p.back(); s.p.pop_back(); } else q++; }
  for(auto&c:s.c) if(c.st==0){ if(s.F>0) c.w=min((float)c.r,c.w+1); else { c.w-= c.s==2?0.25f:0.5f; if(c.w<0) c.w=0; } }
}
// 回得来吗：从 pos 出发，往外 out 步再往回，火现在 F0
float coldNeed(const S&s,const P&p,float pos,float d,int dir,float back,float F0){ float n=0; float x=pos; float F=F0; int guard=0; if(dir>0) while(x<d&&guard++<99){ x+=wsp(s,p); F-=1; if(x>d)x=d; if(!(x<=F&&F>0)) n+=1; } while(x>0&&guard++<199){ x-=back; F-=1; if(x>0&&!(x<=F&&F>0)) n+=1; } return n; }
float slack(const S&s,const P&p,float need){ float m=99; for(int i=0;i<p.n;i++){ const C&c=s.c[p.m[i]]; float k=c.s==2?0.5f:1.0f; if(c.tool==1) k=0; for(int j=0;j<p.n;j++) if(j!=i&&s.c[p.m[j]].s==1) k=0; m=min(m,c.w-need*k); } return m; }
struct H{ int feedAt; int burnAt; int who; float margin; bool go; }; // who:0不烧 1最小 2最大(非K) 3够用里最小的
void send(S&s,const P&p){ s.p.push_back(p); for(int i=0;i<p.n;i++) s.c[p.m[i]].st=1; s.g[p.it].taken=true; }
void parties(const S&s,int it,vector<P>&out,bool all){ int n=s.c.size(); vector<int> h; for(int i=0;i<n;i++) if(s.c[i].st==0&&s.c[i].w>=1.5) h.push_back(i); int t=s.g[it].t; auto mk=[&](int a,int b,int c){P p; p.m[0]=a;p.m[1]=b;p.m[2]=c;p.n=c>=0?3:b>=0?2:1;p.it=it;p.pos=0;p.dir=1;p.carry=false;return p;};
  for(int a:h) if(t!=TRUNK||s.c[a].tool==2) out.push_back(mk(a,-1,-1)); if(t==LOG||t==BOX||t==TRUNK) for(size_t i=0;i<h.size();i++) for(size_t j=i+1;j<h.size();j++) if(s.c[h[i]].r==s.c[h[j]].r){ out.push_back(mk(h[i],h[j],-1)); if(t==TRUNK) for(size_t k=j+1;k<h.size();k++) if(s.c[h[k]].r==s.c[h[i]].r) out.push_back(mk(h[i],h[j],h[k])); }
  if(all) for(int a:h) if(s.c[a].s==1) for(int b:h) if(b!=a&&s.c[b].r>=5&&t!=TRUNK) out.push_back(mk(b,a,-1)); }
float worth(int t){return t==STICK?5:t==LOG?11:t==TRUNK?22:t==BOX?8.5:t==STRANGER?9:14;}
void homework(S&s,const H&h){ // 每拍的老办法
  feed(s,h.feedAt);
  // 外头的人：回不来就扔东西跑
  for(auto&p:s.p){ float tot=s.F+s.stash; if(p.dir>0){ float n=coldNeed(s,p,p.pos,s.g[p.it].d,1,1.0f*spd(s,p,s.g[p.it].t)>0?spd(s,p,s.g[p.it].t):1,min(tot,CAP)); if(slack(s,p,n)<0.5f){ p.dir=-1; p.carry=false; s.g[p.it].taken=false; } } else if(p.carry){ float v=spd(s,p,s.g[p.it].t); if(v<wsp(s,p)){ float n=coldNeed(s,p,p.pos,0,-1,v,min(tot,CAP)); if(slack(s,p,n)<0.5f){ p.carry=false; s.g[p.it].taken=false; s.g[p.it].d=max(1.f,ceil(p.pos)); } } } }
  if(h.who&&s.F+s.stash<=h.burnAt){ int b=-1; float far=0; for(auto&p:s.p) far=max(far,p.pos); for(int i=0;i<(int)s.c.size();i++){ C&c=s.c[i]; if(c.st!=0||c.r==13) continue; if(b<0){b=i;continue;} int v=burnv(c),u=burnv(s.c[b]); if(h.who==1&&c.r<s.c[b].r) b=i; if(h.who==2&&v>u) b=i; if(h.who==3){ bool ok=v+s.F>=far+1,ob=u+s.F>=far+1; if((ok&&!ob)||(ok==ob&&(ok?c.r<s.c[b].r:v>u))) b=i; } } if(b<0) for(int i=0;i<(int)s.c.size();i++) if(s.c[i].st==0&&s.c[i].r==13&&kings(s)>1&&s.F<=0){b=i;break;} if(b>=0) burn(s,b); }
  if(h.go){ static vector<P> ps; for(int k=0;k<6;k++){ float bv=0; P bp; bool f=false; float tot=min(CAP,s.F+s.stash); for(int it=0;it<(int)s.g.size();it++){ I&g=s.g[it]; if(g.taken||!g.seen) continue; ps.clear(); parties(s,it,ps,false); for(auto&p:ps){ float v=spd(s,p,g.t); if(v<=0) continue; float tm=g.d/wsp(s,p)+g.d/v; if(s.t+tm>s.T+2&&fuelOf(g.t)) continue; float n=coldNeed(s,p,0,g.d,1,v,tot); if(slack(s,p,n)<h.margin) continue; float val=worth(g.t)/tm/p.n; if(val>bv){bv=val;bp=p;f=true;} } } if(!f) break; send(s,bp); } }
}
double value(const S&s){ if(kings(s)==0) return -50; double v=0; for(auto&c:s.c) if(c.st!=2) v+=6+0.5*c.r+(c.r==13?10:0)+(c.s==1?1:c.s==2?1:0)+(c.tool?4:0); v+=0.28*min(s.stash,5*alive(s)); return v; }
void dawn(S&s){ for(auto&p:s.p) for(int i=0;i<p.n;i++) s.c[p.m[i]].st=0; s.p.clear(); if(s.F<=0) for(auto&c:s.c) if(c.st==0&&c.w<=0) c.st=2; vector<C> k; for(auto&c:s.c) if(c.st==0) k.push_back(c); s.c=k; }
bool dead(const S&s){ return kings(s)==0; }
double finish(S s,const H&h,R&r){ while(s.t<s.T&&!dead(s)){ homework(s,h); tick(s,r); } // 冻在火边的
  dawn(s); return value(s); }
int BANBURN=0; long nbBig=0,nbMid=0,nights=0,quiet=0,nbPair=0; long nb=0,nbOut=0,nbSmall=0,nbKing=0,nbTot=0; int RS=6;
H base{99,2,3,1.0f,true};
void smart(S&s,R&r){ // 每拍：一堆候选里各试几遍往后跑
  feed(s,99); vector<function<void(S&)>> A; vector<int> tag; auto add=[&](function<void(S&)> f,int t){A.push_back(f);tag.push_back(t);}; add([](S&){},0);
  if(!BANBURN&&s.bn<MAXB) for(int i=0;i<(int)s.c.size();i++) if(s.c[i].st==0&&(s.F<=6||!s.p.empty()&&s.F<=9)) if(s.c[i].r<13||kings(s)>1) add([i](S&x){burn(x,i);},100+i);
  vector<P> ps; for(int it=0;it<(int)s.g.size();it++){ if(s.g[it].taken||!s.g[it].seen) continue; ps.clear(); parties(s,it,ps,true); shuffle(ps.begin(),ps.end(),r); int c=0; for(auto&p:ps){ if(spd(s,p,s.g[it].t)<=0) continue; float n=coldNeed(s,p,0,s.g[it].d,1,spd(s,p,s.g[it].t),CAP+6); if(slack(s,p,n)<0) continue; if(c++>=5) break; P q=p; add([q](S&x){send(x,q);},1); } }
  for(int q=0;q<(int)s.p.size();q++){ if(s.p[q].dir>0) add([q](S&x){x.p[q].dir=-1;x.g[x.p[q].it].taken=false;},2); else if(s.p[q].carry&&spd(s,s.p[q],s.g[s.p[q].it].t)<wsp(s,s.p[q])) add([q](S&x){auto&p=x.p[q];p.carry=false;x.g[p.it].taken=false;x.g[p.it].d=max(1.f,ceil(p.pos));},3); }
  static H hs[2]={{99,2,3,1.0f,true},{99,0,3,1.5f,true}}; if(BANBURN){hs[0].who=0;hs[1].who=0;} else {hs[0].who=3;hs[1].who=3;}
  for(int round=0;round<3;round++){ // 一拍里最多连着定三件事
    vector<double> v(A.size(),0); unsigned sd=r(); for(size_t a=0;a<A.size();a++){ S x=s; A[a](x); for(int k=0;k<RS;k++){ R rr(sd+k*7919); S y=x; tick(y,rr); v[a]+=finish(y,hs[k&1],rr);} }
    size_t b=0; for(size_t a=1;a<A.size();a++) if(v[a]>v[b]+0.15*RS) b=a; if(b==0) break; if(tag[b]>=100){ int i=tag[b]-100; nb++; if(!s.p.empty()) nbOut++; int mn=99; for(auto&c:s.c) if(c.st==0) mn=min(mn,burnv(c)); if(burnv(s.c[i])==mn) nbSmall++; if(s.c[i].r==13) nbKing++; int mx=0; for(auto&c:s.c) if(c.st==0&&c.r<13) mx=max(mx,burnv(c)); if(s.c[i].r<13){ if(burnv(s.c[i])==mx) nbBig++; else if(burnv(s.c[i])!=mn) nbMid++; } int tw=0; for(auto&c:s.c) if(c.st!=2&&c.r==s.c[i].r) tw++; if(tw>=2&&s.c[i].r<13) nbPair++; }
    A[b](s); // 只留还说得通的
    vector<function<void(S&)>> A2; vector<int> t2; A2.push_back([](S&){}); t2.push_back(0); ps.clear(); for(int it=0;it<(int)s.g.size();it++){ if(s.g[it].taken||!s.g[it].seen) continue; vector<P> q2; parties(s,it,q2,true); shuffle(q2.begin(),q2.end(),r); int c=0; for(auto&p:q2){ if(spd(s,p,s.g[it].t)<=0) continue; float n=coldNeed(s,p,0,s.g[it].d,1,spd(s,p,s.g[it].t),CAP+6); if(slack(s,p,n)<0) continue; if(c++>=4) break; P q=p; A2.push_back([q](S&x){send(x,q);}); t2.push_back(1);} } A=A2; tag=t2; }
}
void deal(S&s,R&r,int night,int road){ s.g.clear(); s.p.clear(); s.bn=0; s.t=0; s.T=BASET+4*night; s.F=8; s.gust=GUST*(1+0.5*night)*(road==2?1.6:1); auto add=[&](int t,int n,int lo,int hi){ while(n-->0){ I g; g.t=t; g.d=lo+r()%(hi-lo+1); g.seen=false;g.taken=false; s.g.push_back(g);} }; int more=SUPPLY-(night>=4?1:0);
  if(road==0){ add(STICK,4+more,3,9); add(LOG,2,4,10); add(TRUNK,1,6,11); add(BOX,1,6,12); add(STRANGER,(r()%2),7,12);} if(road==1){ add(STICK,3+more,3,8); add(LOG,1,4,9); add(BOX,4,5,12); add(STRANGER,1,7,13);} if(road==2){ add(STICK,3+more,3,8); add(LOG,1,5,10); add(TRUNK,(r()%2),7,12); add(BOX,1,6,12); add(STRANGER,3,5,12);} for(auto&g:s.g) if(g.d<=s.F) g.seen=true; }
struct Res{bool ok;int n,k,night,burned;};
Res run(unsigned seed,int pol){ R r(seed); S s; s.stash=4;s.bn=0;s.burned=0;s.lost=0; for(int i=0;i<4;i++) s.c.push_back({13,i,13,0,0}); for(int i=0;i<8;i++){ int q=2+r()%9; s.c.push_back({q,(int)(r()%4),(float)q,0,0}); }
  for(int n=0;n<NIGHTS;n++){ int a=r()%3,b=r()%3; int road=a; if(pol==9) road = (n<4)?max(a,b):min(a,b); deal(s,r,n,road); for(auto&c:s.c){c.w=c.r;c.st=0;}
    while(s.t<s.T&&!dead(s)){ switch(pol){ case 0:{ feed(s,99); if(s.F<=0&&r()%2){ vector<int> h; for(int i=0;i<(int)s.c.size();i++) if(s.c[i].st==0) h.push_back(i); if(h.size()) burn(s,h[r()%h.size()]); } if(r()%2){ vector<P> all; for(int it=0;it<(int)s.g.size();it++) if(!s.g[it].taken&&s.g[it].seen){ vector<P> q; parties(s,it,q,false); for(auto&p:q) if(spd(s,p,s.g[it].t)>0) all.push_back(p);} if(all.size()) send(s,all[r()%all.size()]); } break; }
        case 1: homework(s,H{99,0,0,1.0f,true}); break; case 2: homework(s,H{99,1,1,1.0f,true}); break; case 3: homework(s,H{99,1,2,1.0f,true}); break; case 4: homework(s,H{99,1,1,1.0f,false}); break; case 5: homework(s,H{99,2,3,1.0f,true}); break; case 6: homework(s,H{99,4,3,4.0f,true}); break; default: smart(s,r); } tick(s,r); }
    int b0=s.burned; nights++; if(s.bn==0) quiet++; dawn(s); if(dead(s)) return {false,0,0,n,b0}; s.stash=min(s.stash,5*(int)s.c.size()/2); if(s.c.size()>16) s.c.resize(16);
  } return {true,(int)s.c.size(),kings(s),NIGHTS,s.burned}; }
int main(int argc,char**argv){ int N=atoi(argv[1]),NP=atoi(argv[2]); if(argc>3) BASET=atoi(argv[3]); if(argc>4) SUPPLY=atoi(argv[4]); if(argc>5) GUST=atof(argv[5]); if(argc>6) RS=atoi(argv[6]); if(argc>7) MAXB=atoi(argv[7]); if(argc>8) FAST=atoi(argv[8]); if(argc>9) OFF=atoi(argv[9]);
  const char*nm[]={"乱来","从不烧自己人","快灭了烧最小的","快灭了烧最大的","谁也不出门光靠烧","快灭了烧刚好够用的","胆小：多留热气多留火"};
  for(int p=0;p<7;p++){ int ok=0; double n=0,k=0,d=0,b=0; for(int i=0;i<N;i++){ Res x=run(100+i,p); ok+=x.ok;n+=x.n;k+=x.k;d+=x.night;b+=x.burned; } printf("%-30s 熬过七夜 %5.1f%% 剩 %.1f 张(老K %.2f) 走到第 %.1f 夜 一局烧 %.1f 张\n",nm[p],100.0*ok/N,n/N,k/N,d/N,b/N); fflush(stdout);} 
  for(int ban=0;ban<2;ban++){ BANBURN=ban; nb=nbOut=nbSmall=nbKing=nbBig=nbMid=nights=quiet=nbPair=0; int ok=0; double n=0,k=0,d=0,b=0; for(int i=0;i<NP;i++){ Res x=run(100+OFF+i,9); ok+=x.ok;n+=x.n;k+=x.k;d+=x.night;b+=x.burned; } printf("%-30s 熬过七夜 %5.1f%% 剩 %.1f 张(老K %.2f) 走到第 %.1f 夜 一局烧 %.1f 张 | 烧的时候外头有人 %.0f%% 烧的是最不经烧那张 %.0f%% 烧老K %.0f%%\n",ban?"往后想，但不许烧自己人":"往后想",100.0*ok/NP,n/NP,k/NP,d/NP,b/NP,100.0*nbOut/max(1L,nb),100.0*nbSmall/max(1L,nb),100.0*nbKing/max(1L,nb)); printf("   整晚没烧 %.0f%% | 烧最经烧的 %.0f%% 不上不下的 %.0f%% 最不经烧的 %.0f%% 老K %.0f%% | 拆了对子 %.0f%%\n",100.0*quiet/max(1L,nights),100.0*nbBig/max(1L,nb),100.0*nbMid/max(1L,nb),100.0*nbSmall/max(1L,nb),100.0*nbKing/max(1L,nb),100.0*nbPair/max(1L,nb)); fflush(stdout);} }
