#include "core.h"
// 指定一个局面。不给摆法：所有摆法全试一遍，冲和稳各报最好的三个；给了摆法：交给会往后想的程序把这一场打完，看剩几张
// ./board 第几场 "前排五个" "后排五个" "手里八张" [老K 身上的规矩…] ["+HK1 D42 …" 或 "-…"（＋冲、－稳；花色 点数 第几路）] [n=局数 seed=种子]
static Bt B;static double WIN,ALIVE,KNG;struct R_{double v;int kills,deaths,lie,left,sum;Plan p;};
static string show(const Plan&p){vector<string>s(L,"·");for(int i=0;i<p.n;i++){string x=SN[SU[p.c[i]]];x+=KG[p.c[i]]?"K":to_string(RK[p.c[i]]);int l=p.l[i];s[l]=s[l]=="·"?x:s[l]+"+"+x;}string o;for(auto&x:s)o+=x+" ";return o+(p.go?"冲":"稳");}
static double val(const Bt&b0,const Plan&p,int n,uint64_t s0){double w=0,a=0,v=0,kg=0;for(int k=0;k<n;k++){Rng r=seeded(s0+k);Bt q=b0;hide(q,r);for(int i=q.dn-1;i>0;i--)swap(q.dk[i],q.dk[r.n(i+1)]);applyP(q,p);clash(q,p.go);double x=playOut(q,r);v+=x;if(x>-399){w++;a+=q.n-q.dead;for(int i=0;i<q.n;i++)kg+=KG[i]&&q.wh[i]!=4;}}WIN=100*w/n;ALIVE=a/n;KNG=kg/n;return v/n;}
static void put1(Plan&p,const char*t){p.n=0;string s=t;size_t q=0;while(q<s.size()){int su=s[q]=='S'?0:s[q]=='H'?1:s[q]=='C'?2:3,rr=s[q+1]=='K'?13:s[q+1]-'0',l=s[q+2]-'1';for(int i=0;i<B.n;i++)if(KG[i]==(rr==13)&&SU[i]==su&&RK[i]==rr)p.c[p.n]=i;p.l[p.n++]=l;q+=4;}}
static void topOf(const Bt&b0,int cap,int show_n,int N,const char*tag){vector<pair<double,Plan>>o;function<void(int,Bt&,Plan&)>go=[&](int from,Bt&q,Plan&pp){for(int g=0;g<2;g++){pp.go=!g;if(pp.go&&!goes(b0,pp))continue;Bt z=q;clash(z,pp.go);o.push_back({score(z,FAR)+DV*z.drum,pp});}if(pp.n==cap)return;for(int k=from;k<b0.hn;k++){int c=b0.h[k];for(int l=0;l<L;l++){if(!canPut(q,c,l))continue;Bt z=q;for(int j=0;j<z.hn;j++)if(z.h[j]==c){put(z,j,l);break;}Plan n=pp;n.c[n.n]=c;n.l[n.n++]=l;go(k+1,z,n);}}};Plan p;p.n=0;Bt b=b0;go(0,b,p);
  sort(o.begin(),o.end(),[](auto&a,auto&c){return a.first>c.first;});for(int m=0;m<2;m++){vector<pair<double,Plan>>t;double last=1e18;for(auto&x:o)if(x.second.go==!m){if(fabs(x.first-last)<1e-9)continue;last=x.first;t.push_back({val(b0,x.second,150,77),x.second});if(t.size()>=60)break;}sort(t.begin(),t.end(),[](auto&a,auto&c){return a.first>c.first;});
    for(int i=0;i<show_n&&i<(int)t.size();i++){Bt z=b0;applyP(z,t[i].second);int al=0;for(int l=0;l<L;l++)al+=z.cn[l];int k0=z.kills;clash(z,t[i].second.go);int a2=0,lie=0;for(int l=0;l<L;l++){a2+=z.cn[l];lie+=z.lyn[l];}double v=val(b0,t[i].second,N,5);printf("%s %s 砍 %d 倒 %d%s ｜往后：赢 %.0f 剩 %.1f 张 老K %.2f 个（分 %.1f）\n",tag,show(t[i].second).c_str(),z.kills-k0,al-a2,lie?"(老K)":"",WIN,ALIVE,KNG,v);}}}

static int NX[4][2];static void seeNext(const Bt&b,const Plan&p,int){int r=min(3,(int)b.rnd);NX[r][goes(b,p)]++;}
int main(int c,char**v){initVal();int f=atoi(v[1])-1;int set=0,NN=100;uint64_t SEED=1;vector<string>PL;for(int i=5;i<c;i++){string t=v[i];if(t[0]=='+'||t[0]=='-'){PL.push_back(t);continue;}if(t.rfind("n=",0)==0){NN=atoi(t.c_str()+2);continue;}if(t.rfind("seed=",0)==0){SEED=atoi(t.c_str()+5);continue;}if(t.find('=')!=string::npos){setv(t);continue;}for(int j=0;j<NO;j++)if(t==ON[j])set|=1<<j;}
  Run R=fresh();enter(R,f);memset(&B,0,sizeof B);B.n=R.n;Rng r=seeded(9);
  vector<int>used(R.n,0);{string t=v[4];size_t q=0;while(q<t.size()){int su=t[q]=='S'?0:t[q]=='H'?1:t[q]=='C'?2:3,rr=t[q+1]=='K'?13:t[q+1]-'0';for(int i=0;i<R.n;i++)if(R.s[i]==su&&R.r[i]==rr){B.h[B.hn++]=i;B.wh[i]=1;used[i]=1;}q+=3;}}
  vector<int>d;for(int i=0;i<R.n;i++)if(!used[i])d.push_back(i);for(int i=(int)d.size()-1;i>0;i--)swap(d[i],d[r.n(i+1)]);for(int i:d)B.dk[B.dn++]=i;
  int a[L],b[L];sscanf(v[2],"%d %d %d %d %d",a,a+1,a+2,a+3,a+4);sscanf(v[3],"%d %d %d %d %d",b,b+1,b+2,b+3,b+4);auto fo=makeFoes(f,r);for(int l=0;l<L;l++){B.q[l][0]=a[l];B.q[l][1]=b[l];B.qn[l]=2;}for(int i=10;i<NF[f];i++){int l=i%5;B.q[l][B.qn[l]++]=fo[i].f;}step(B);
  for(int i=0;i<B.hn;i++)if(KG[B.h[i]])OM[B.h[i]]=set;

  // 后面交给会往后想的程序打：n 局
  if(PL.empty()){topOf(B,PL0,3,800,"  ");return 0;}
  int n=NN;uint64_t s0=SEED;SAMP=200;ROLL=6;WATCH=seeNext;Pol P{4,1};for(size_t k=0;k<PL.size();k++){memset(NX,0,sizeof NX);Plan p;const char*t=PL[k].c_str()+1;put1(p,t);p.go=PL[k][0]=='+';double w=0,a=0,kg=0,a2=0,tn=0;for(int j=0;j<n;j++){Rng r=seeded(s0+j);DICE=seeded((s0+j)*7919+1);Bt q=B;hide(q,r);for(int i=q.dn-1;i>0;i--)swap(q.dk[i],q.dk[r.n(i+1)]);applyP(q,p);clash(q,p.go);
      // 接着打：fightOn 从 rnd>0 开始
      bool ok=!q.lost&&(!foeLeft(q)||fightOn(q,P));w+=ok;if(ok){int al=q.n-q.dead;a+=al;a2+=al*al;for(int i=0;i<q.n;i++)kg+=KG[i]&&q.wh[i]!=4;tn+=q.rnd;}}
    double m=a/max(1.0,w),sd=sqrt(max(0.0,a2/max(1.0,w)-m*m)/max(1.0,w));Bt z=B;applyP(z,p);int k0=z.kills;clash(z,p.go);int al=0;for(int l=0;l<L;l++)al+=z.cn[l];printf("  %s 当场砍 %d 倒 %d ｜往后：%d 局赢 %.0f%%，剩 %.1f±%.1f 张，老K %.2f 个，打 %.1f 回合\n",show(p).c_str(),z.kills-k0,p.n-al,n,100*w/n,m,1.96*sd,kg/max(1.0,w),tn/max(1.0,w));printf("      第二回合：冲 %d 稳 %d ｜第三回合：冲 %d 稳 %d\n",NX[1][1],NX[1][0],NX[2][1],NX[2][0]);fflush(stdout);}}
