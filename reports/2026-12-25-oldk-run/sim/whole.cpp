#include "core.h"
// 从半路接着走：局面=记录里“手下”那一行  从=打第几场之前（从 0 数）  桌=小怪:人 桌=大个:王 桌=小怪:金连环/点兵 …（每张桌子各走一遍）
// 一整局怎么走：开局三选一 →（打一场 → 抓俘虏 → 三选一 → 抢好东西 → 挑下一扇门）×3 → 梅花A
// ./whole 局数 种子 [门=…] [抢=…] [规矩=…] [LOG=1] [KEY=VAL]
//   门：没有｜随便｜细挑｜平常,软桌,…（照单子）   抢：没有｜随便｜最大｜过半｜从小到大｜细挑   规矩：细挑｜瞎挑｜横扫,连环,…（照单子）
static vector<int>PRI,TAB;static int DOOR=0,GRAB=0,RULEM=0,SHOW=2,KUPT=3,CAPT=2,LOG=0,GLO=4,GHI=2,GN=100,TWIN=1;
enum{G_NO,G_RND,G_BIG,G_HALF,G_UP,G_CARE};
static string cn(int r,int s,bool k=false){char z[24];if(k)snprintf(z,24,"%sK%s",SN[s],r>13?("("+to_string(r)+")").c_str():"");else snprintf(z,24,"%s%d",SN[s],r);return z;}
static string ords(int m,int g=0){string t;for(int k=0;k<NO;k++)if(m>>k&1)t+=string(t.empty()?"":"、")+(g>>k&1?"金":"")+ON[k];return t.empty()?"没有":t;}
static string armyS(const Run&R){string t;for(int i=0;i<R.n;i++)if(R.k[i])t+=cn(R.r[i],R.s[i],true)+"["+ords(R.ord[i],R.gold[i])+"] ";t+="| ";vector<pair<int,int>>c;for(int i=0;i<R.n;i++)if(!R.k[i])c.push_back({R.r[i],R.s[i]});sort(c.begin(),c.end());for(auto&x:c)t+=cn(x.first,x.second)+" ";return t+"共"+to_string(R.n);}
static int KINDS=3,UMAX=3,WID=7,ROLLG=1;static const int KD[3]={T_EVEN,T_MANY,T_BIG};static const char*KN[NT]={"平常","","小怪一大堆","大个子",""};
enum{Z_NO,Z_MEN,Z_KING,Z_GOLD};static const char*ZN[]={"没有","多抓人","老K长点","金边"};static int DN=300,FIRSTZ=3;static vector<int>ZL;
static int CAPM=1,DLIST=0,PICKG=0,KIND2=1,FK=2,FZ=1; // 照单子挑门时：0 看怪 1 看守着的规矩
static int bestK(const Run&R){int j=-1;for(int k=0;k<R.n;k++)if(R.k[k]&&room(R,k)>0&&(j<0||__builtin_popcount(R.ord[k])>__builtin_popcount(R.ord[j])||(R.ord[k]==R.ord[j]&&R.r[k]>R.r[j])))j=k;return j;}
static int mostK(const Run&R){int j=-1;for(int k=0;k<R.n;k++)if(R.k[k]&&(j<0||__builtin_popcount(R.ord[k])>__builtin_popcount(R.ord[j])||(__builtin_popcount(R.ord[k])==__builtin_popcount(R.ord[j])&&R.r[k]>R.r[j])))j=k;return j;}
static int GALL=1; // 金边规矩：1＝四个老K 都算数 0＝只给一个老K（不占位子）
static void goldTo(Run&R,int j,int k){for(int i=0;i<R.n;i++)if(R.k[i]&&(GALL||i==j)){R.ord[i]|=1<<k;R.gold[i]|=1<<k;}}
static vector<Run> optR(const Run&R,const vector<int>&o){vector<Run>v;for(int k:o)for(int j=0;j<R.n;j++)if(R.k[j]&&room(R,j)>0){Run q=R;q.ord[j]|=1<<k;v.push_back(q);}return v;}
static void rote(Run&R,const vector<int>&o){if(o.empty())return;int b=o[0],bv=999;for(int k:o){int z=find(PRI.begin(),PRI.end(),k)-PRI.begin();if(z<bv){bv=z;b=k;}}int j=bestK(R);if(j>=0)R.ord[j]|=1<<b;}
static void drop(Run&R,int i){for(int j=i;j+1<R.n;j++){R.r[j]=R.r[j+1];R.s[j]=R.s[j+1];R.k[j]=R.k[j+1];R.ord[j]=R.ord[j+1];R.led[j]=R.led[j+1];R.gold[j]=R.gold[j+1];}R.n--;}
static void capN(Run&R,const vector<Foe>&fo,int f,int extra,Rng&r,int care){int c0=CAPS[f];CAPS[f]+=extra;if(care)capture(R,fo,f,r,1);else{vector<Foe>q=fo;q.erase(remove_if(q.begin(),q.end(),[](Foe&x){return x.k>=8;}),q.end());int n=CAPS[f]+(CAPS[f]&&R.n<12);for(int t=0;t<n&&!q.empty();t++){for(int i=(int)q.size()-1;i>0;i--)swap(q[i],q[r.n(i+1)]);int m=min<size_t>(3,q.size()),b=0;for(int i=1;i<m;i++)if(q[i].pts>q[b].pts)b=i;if(R.n<MX){R.r[R.n]=min(12,(int)q[b].pts);R.k[R.n]=0;R.ord[R.n]=0;R.led[R.n]=0;R.gold[R.n]=0;R.s[R.n++]=q[b].su;}q.erase(q.begin()+b);}}CAPS[f]=c0;}
static void doorPrize(Run&R,int f,Rng&r){int t=R.tb[f];if(t==T_BIG)for(int i=0;i<R.n;i++)if(R.k[i])R.r[i]+=KUPT;if(t==T_HARD){auto o=dealOrders(R,r);if(!o.empty()){int b=o[0],bv=999;for(int k:o){int z=find(PRI.begin(),PRI.end(),k)-PRI.begin();if(z<bv){bv=z;b=k;}}int j=mostK(R);if(j>=0){R.ord[j]|=1<<b;R.gold[j]|=1<<b;}}}}
// 往后试几局，看几种手下哪种更好（同一批骰子）
static void rollV(const vector<Run>&o,int f,int fights,int n,vector<double>&s){double k0[4];memcpy(k0,K,sizeof K);if(KROLL[0])memcpy(K,KROLL,sizeof K);s.assign(o.size(),0);for(int k=0;k<n;k++){uint64_t z=DICE.r();for(size_t i=0;i<o.size();i++)s[i]+=future(o[i],f,fights,z);}for(auto&x:s)x/=n;memcpy(K,k0,sizeof K);}
static int TWO=1,WHICH=1;/* 两条金边挑哪条：0 随便 1 最有把握的 2 照单子 3 往后想 */static long nW[2]={0};static long nOffer=0,nTry=0,nWin=0,nLost=0;
static bool guard(const Run&R,Rng&r,int&lo,int&hi,int&g){int M=0;for(int i=0;i<R.n;i++)if(!R.k[i])M=max(M,(int)R.r[i]);if(!M)return false;M=min(M,12);hi=min(14,M+(int)r.n(UMAX+1));lo=max(2,hi-WID+1);g=lo+r.n(hi-lo+1);return true;}
static void grab(Run&R,int f,Rng&r){ // 打完第 f 场，好东西有人守着
  if(!GRAB||R.pz[f]!=Z_GOLD||R.tr[f]<0)return;int k=R.tr[f],M=0,cnt=0;for(int i=0;i<R.n;i++)if(R.ord[i]>>k&1)return;for(int i=0;i<R.n;i++)if(!R.k[i]){M=max(M,(int)R.r[i]);cnt++;}if(!cnt)return;int lo,hi,g;if(!guard(R,r,lo,hi,g))return;nOffer++;bool tried=false;
  if(TWO&&R.tr2[f]>=0&&!(owned(R)>>R.tr2[f]&1)){int k2=R.tr2[f],l2,h2,g2;guard(R,r,l2,h2,g2);auto Pm=[&](int l,int h){return max(0.0,min(1.0,1.0*(min(h,M)-l+1)/(h-l+1)));};double p1=Pm(lo,hi),p2=Pm(l2,h2);int t=0;auto Z=[&](int q){return int(find(PRI.begin(),PRI.end(),q)-PRI.begin());};
    if(WHICH==0)t=r.n(2);else if(WHICH==1)t=p2>p1||(p2==p1&&r.n(2));else if(WHICH==2)t=Z(k2)<Z(k);else{int b=-1;for(int i=0;i<R.n;i++)if(!R.k[i]&&(b<0||R.r[i]>R.r[b]))b=i;vector<Run>v;Run q=R;goldTo(q,0,k);v.push_back(q);q=R;goldTo(q,0,k2);v.push_back(q);q=R;drop(q,b);v.push_back(q);vector<double>s;rollV(v,f+1,4,GN,s);t=p2*s[1]+(1-p2)*s[2]>p1*s[0]+(1-p1)*s[2];}
    if(LOG)printf("     桌上两条：金%s 守着的是 %d～%d；金%s 守着的是 %d～%d → 抢 金%s\n",ON[k],lo,hi,ON[k2],l2,h2,ON[t?k2:k]);nW[t?p2<p1:p1<p2]++;if(t){k=k2;lo=l2;hi=h2;g=g2;}}
  int jk=mostK(R);if(GRAB==G_CARE&&!GALL){vector<Run>v;for(int j=0;j<R.n;j++)if(R.k[j]){Run q=R;q.ord[j]|=1<<k;q.gold[j]|=1<<k;v.push_back(q);}vector<double>s;rollV(v,f+1,4,max(16,GN/3),s);int c=max_element(s.begin(),s.end())-s.begin(),t=0;for(int j=0;j<R.n;j++)if(R.k[j]&&t++==c)jk=j;}
  if(LOG)printf("     好东西 金%s，守着的是 %d～%d\n",ON[k],lo,hi);
  for(int t=0;t<9;t++){vector<int>c;for(int i=0;i<R.n;i++)if(!R.k[i]&&R.r[i]>=lo)c.push_back(i);if(c.empty()||cnt<=4)break;auto P=[&](int i){return min(1.0,1.0*(min(hi,(int)R.r[i])-lo+1)/(hi-lo+1));};int pick=-1;
    for(size_t a=c.size();a>1;a--)swap(c[a-1],c[r.n(a)]);
    if(GRAB==G_RND){if(r.n(2))pick=c[0];}
    else if(GRAB==G_BIG){pick=*max_element(c.begin(),c.end(),[&](int a,int b){return R.r[a]<R.r[b];});}
    else if(GRAB==G_UP){pick=*min_element(c.begin(),c.end(),[&](int a,int b){return R.r[a]<R.r[b];});}
    else if(GRAB==G_HALF){int bv=99;for(int i:c)if(P(i)>=.5&&R.r[i]<bv){bv=R.r[i];pick=i;}}
    else{vector<Run>v{R};{Run q=R;goldTo(q,jk,k);v.push_back(q);}if(c.size()>8)c.resize(8);for(int i:c){Run q=R;drop(q,i);v.push_back(q);}vector<double>s;rollV(v,f+1,4,GN,s);
      double m=0;for(size_t i=0;i<c.size();i++)m+=s[i+2];m/=c.size();double best=s[0];for(size_t i=0;i<c.size();i++){double d=.5*s[i+2]+.5*(m-(VAL[min(31,(int)R.r[c[i]])]-VAL[min(31,(int)R.r[c[0]])]));d=min(d,s[0]);double q=P(c[i])*s[1]+(1-P(c[i]))*d;if(q>best+1e-9){best=q;pick=c[i];}}}
    if(pick<0)break;if(!tried){nTry++;tried=true;}int rk=R.r[pick];if(LOG)printf("       派 %s（%.0f%%）→ 翻开 %d，%s\n",cn(rk,R.s[pick]).c_str(),100*P(pick),g,rk>=g?"到手":"没了");
    if(rk>=g){nWin++;goldTo(R,jk,k);break;}nLost++;drop(R,pick);if(pick<jk)jk--;cnt--;lo=rk+1;if(lo>hi)break;if(TWIN==0)break;}
}
// 桌上许了哪条金边规矩，打完的三选一就不再亮它
static vector<int> dealAfter(const Run&R,int f,Rng&r){Run q=R;if(f>=0&&q.pz[f]==Z_GOLD&&q.tr[f]>=0)for(int i=0;i<q.n;i++)if(q.k[i]){q.ord[i]|=1<<q.tr[f];if(q.tr2[f]>=0)q.ord[i]|=1<<q.tr2[f];break;}return dealOrders(q,r);}
static vector<string>LAST;static string BLOW;
static void see(const Bt&b,const Plan&p,int){Bt q=b;applyP(q,p);bool boss=false;for(int l=0;l<L;l++)boss|=q.foe[l]&&q.fk[l]>=8;string t="鼓"+to_string(q.drum)+" 手里剩"+to_string(q.hn)+" 死"+to_string(q.dead)+"：";for(int l=0;l<L;l++){t+=" ["+string(q.foe[l]?(q.fk[l]>=8?"A":"")+to_string(q.foe[l]):"空")+" ← ";for(int i=0;i<q.cn[l];i++)t+=cn(RK[q.c[l][i]]+q.up[q.c[l][i]],SU[q.c[l][i]],KG[q.c[l][i]])+(i+1<q.cn[l]?"+":"");if(!q.cn[l])t+="没人";else if(q.pool[l]!=q.mx[l])t+="(剩"+to_string(q.pool[l])+")";t+="]";}
  t+=goes(b,p)?" 冲":" 稳";vector<Duel>tr;TRACE=&tr;Bt z=q;clash(z,p.go);TRACE=nullptr;for(auto&d:tr){char s[120];snprintf(s,120," | 第%d路 %d%s×%.4g=%d对%d%s",d.lane+1,d.us,d.add?("+"+to_string(d.add)).c_str():"",d.mult10/10.0,d.F,d.foe,d.foeLeft?("剩"+to_string(d.foeLeft)).c_str():"死");t+=s;}bool still=false;for(int l=0;l<L;l++)still|=z.foe[l]&&z.fk[l]>=8;if(boss&&!still)BLOW=t;LAST.push_back(t);}
static string AT;static int F0=1,LVL=4;struct Opt{int tb,pz,tr,tr2;string name;};static vector<Opt>OP;
static int onum(const string&x){for(int k=0;k<NO;k++)if(x==ON[k])return k;return -1;}
static Run parseRun(const string&t){Run R;memset(&R,0,sizeof R);bool men=false;size_t i=0;while(i<t.size()){if(t[i]==' '){i++;continue;}if(t[i]=='|'){men=true;i++;continue;}int su=-1;for(int s=0;s<4;s++){string q=SN[s];if(t.compare(i,q.size(),q)==0){su=s;i+=q.size();break;}}if(su<0)break;int n=R.n++;R.s[n]=su;if(!men){R.k[n]=1;R.r[n]=13;i++;if(t[i]=='('){R.r[n]=atoi(t.c_str()+i+1);i=t.find(')',i)+1;}if(t[i]=='['){size_t e=t.find(']',i);string in=t.substr(i+1,e-i-1);i=e+1;if(in!="没有"){size_t q=0;string sep="、";while(q<=in.size()){size_t z=in.find(sep,q);if(z==string::npos)z=in.size();string w=in.substr(q,z-q);bool g=w.rfind("金",0)==0;if(g)w=w.substr(strlen("金"));int k=onum(w);if(k>=0){R.ord[n]|=1<<k;if(g)R.gold[n]|=1<<k;}q=z+sep.size();}}}}else{R.r[n]=atoi(t.c_str()+i);while(i<t.size()&&isdigit(t[i]))i++;}}return R;}
int main(int c,char**v){initVal();int n=atoi(v[1]);uint64_t s0=atoll(v[2]);PAYN=0;
  auto names=[&](const string&t,const char**N,int m,vector<int>&o){size_t q=0;while(q<=t.size()){size_t e=t.find(',',q);if(e==string::npos)e=t.size();for(int k=0;k<m;k++)if(t.substr(q,e-q)==N[k])o.push_back(k);q=e+1;}};
  names("横扫,连环,花团,藏锋,换命,空城,亲征,飞传",ON,NO,PRI);
  for(int i=3;i<c;i++){string a=v[i],x=a.substr(a.find('=')+1);auto is=[&](const char*k){return a.rfind(string(k)+"=",0)==0;};auto num=[&](const char*k,int&y){if(!is(k))return false;y=atoi(x.c_str());return true;};
    if(is("局面")){AT=x;}else if(is("从")){F0=atoi(x.c_str());}else if(is("打法")){LVL=atoi(x.c_str());}else if(is("桌")){Opt o{T_MANY,Z_MEN,-1,-1,x};size_t p=x.find(":");string k=x.substr(0,p),z=x.substr(p+1);o.tb=k=="小怪"?T_MANY:k=="大个"?T_BIG:T_EVEN;if(z=="人")o.pz=Z_MEN;else if(z=="王")o.pz=Z_KING;else{o.pz=Z_GOLD;z=z.substr(strlen("金"));size_t q=z.find("/");o.tr=onum(z.substr(0,q));if(q!=string::npos)o.tr2=onum(z.substr(q+1));}OP.push_back(o);}
    else if(is("门")){if(x=="没有")DOOR=0;else if(x=="随便")DOOR=2;else if(x=="细挑")DOOR=3;else if(x=="硬定")DOOR=4;else if(x.rfind("奖",0)==0){DOOR=1;DLIST=1;ZL.clear();for(size_t q=0;(q=x.find_first_of("人王金",q))!=string::npos;)break;for(auto&p:vector<pair<string,int>>{{"人",Z_MEN},{"王",Z_KING},{"金",Z_GOLD}})(void)p;string y=x.substr(3);for(size_t q=0;q+3<=y.size();q+=3){string h=y.substr(q,3);ZL.push_back(h=="人"?Z_MEN:h=="王"?Z_KING:Z_GOLD);}}else{DOOR=1;TAB.clear();names(x,TN,NT,TAB);}}
    else if(is("抢"))GRAB=x=="没有"?0:x=="随便"?1:x=="最大"?2:x=="过半"?3:x=="从小到大"?4:5;
    else if(is("规矩")){if(x=="细挑")RULEM=1;else if(x=="瞎挑")RULEM=2;else{RULEM=0;PRI.clear();names(x,ON,NO,PRI);}}
    else if(num("SHOW",SHOW)||num("KUPT",KUPT)||num("CAPT",CAPT)||num("LOG",LOG)||num("GLO",GLO)||num("GHI",GHI)||num("GN",GN)||num("TWO",TWO)||num("WHICH",WHICH)||num("FK",FK)||num("FZ",FZ)||num("KIND2",KIND2)||num("GALL",GALL)||num("PICKG",PICKG)||num("DN",DN)||num("FIRSTZ",FIRSTZ)||num("UMAX",UMAX)||num("WID",WID)||num("CAPM",CAPM)||num("ROLLG",ROLLG)||num("TWIN",TWIN));
    else if(is("TC")||is("TP")||is("TPR")){double*t=a[1]=='C'?TC:is("TPR")?TPR:TP;size_t q=0;for(int k=0;k<NT&&q<=x.size();k++){size_t e=x.find(',',q);if(e==string::npos)e=x.size();t[k]=atof(x.substr(q,e-q).c_str());q=e+1;}}else setv(a);}
  AFTER=[](Run&R,int f,Rng&r){Rng z=seeded(r.r());auto fo=makeFoes(f,z,R.tb[f]);capN(R,fo,f,R.pz[f]==Z_MEN?CAPT:0,z,0);if(R.pz[f]==Z_KING)for(int i=0;i<R.n;i++)if(R.k[i])R.r[i]+=KUPT;rote(R,dealAfter(R,f,z));
    if(GRAB&&ROLLG&&R.pz[f]==Z_GOLD&&R.tr[f]>=0){int k=R.tr[f];bool own=false;for(int i=0;i<R.n;i++)own|=R.ord[i]>>k&1;int lo,hi,g;if(!own&&guard(R,z,lo,hi,g)){if(TWO&&R.tr2[f]>=0&&!(owned(R)>>R.tr2[f]&1)){int l2,h2,g2;guard(R,z,l2,h2,g2);int zz=find(PRI.begin(),PRI.end(),(int)R.tr2[f])-PRI.begin(),z1=find(PRI.begin(),PRI.end(),k)-PRI.begin();if(-h2*1.0-zz*.35>-hi*1.0-z1*.35){k=R.tr2[f];lo=l2;hi=h2;g=g2;}}int b=-1;for(int i=0;i<R.n;i++)if(!R.k[i]&&(b<0||R.r[i]>R.r[b]))b=i;if(b>=0){if(R.r[b]>=g){goldTo(R,mostK(R),k);}else drop(R,b);}}}};
  if(LOG)WATCH=see;Pol P{LVL,1};if(OP.empty())OP.push_back({0,0,-1,-1,""});for(auto&O:OP){int w=0,at[5]={0};double left=0;long sat[NT]={0},got[NT]={0},zs[4]={0};
  auto pickRule=[&](Run&R,int f,Rng&r,const char*w){auto o=dealAfter(R,f-1,r);if(o.empty())return;Run B=R;if(RULEM==0)rote(R,o);else{auto v=optR(R,o);if(v.empty())return;R=RULEM==2?v[r.n(v.size())]:v[chooseRun(v,f,2)];}if(LOG){string t;for(int x:o)t+=string(ON[x])+" ";for(int i=0;i<R.n;i++)if(R.ord[i]!=B.ord[i])printf("  %s 亮出 %s→ 拿 %s 给 %s\n",w,t.c_str(),ords(R.ord[i]&~B.ord[i]).c_str(),cn(R.r[i],R.s[i],true).c_str());}};
  for(int i=0;i<n;i++){uint64_t seed=s0+i;Rng r=seeded(seed);DICE=seeded(seed*7919+155);Run R=AT.empty()?fresh():parseRun(AT);int f=AT.empty()?0:F0;if(AT.empty()){if(LOG)printf("══ 第 %llu 局\n",(unsigned long long)seed);pickRule(R,0,r,"开局");}else if(i==0&&&O==&OP[0])printf("局面 %s\n",armyS(R).c_str());
    for(;f<4;f++){
      R.tb[f]=T_EVEN;R.tr[f]=-1;R.tr2[f]=-1;R.pz[f]=Z_NO;if(f<3){auto pool=dealOrders(R,r);int gk=pool.empty()?-1:pool[0],gk2=TWO&&pool.size()>1?pool[1]:-1;if(PICKG){int bv=999;for(int k:pool){int z=find(PRI.begin(),PRI.end(),k)-PRI.begin();if(z<bv){bv=z;gk=k;}}}int a[3]={0,1,2},z[3]={Z_MEN,Z_KING,Z_GOLD};if(KIND2){a[0]=1;a[1]=2;a[2]=0;if(r.n(2))swap(a[0],a[1]);}else for(int k=2;k>0;k--)swap(a[k],a[r.n(k+1)]);for(int k=2;k>0;k--)swap(z[k],z[r.n(k+1)]);
        if(f==0){R.pz[f]=FIRSTZ;R.tr[f]=gk;R.tr2[f]=gk2;if(LOG)printf("   头一场守着的好东西 金%s 金%s\n",gk>=0?ON[gk]:"没有",gk2>=0?ON[gk2]:"没有");}
        else if(!AT.empty()&&f==F0){R.tb[f]=O.tb;R.pz[f]=O.pz;R.tr[f]=O.tr;R.tr2[f]=O.tr2;}
        else if(DOOR==4){R.tb[f]=FK;R.pz[f]=FZ;if(FZ==Z_GOLD){R.tr[f]=gk;R.tr2[f]=gk2;}}
        else if(DOOR){vector<Run>vv;for(int k=0;k<SHOW;k++){Run q=R;q.tb[f]=KD[a[k]];q.pz[f]=z[k];if(z[k]==Z_GOLD){q.tr[f]=gk;q.tr2[f]=gk2;}vv.push_back(q);}int t=0;
          if(DOOR==2)t=r.n(vv.size());else if(DOOR==3){vector<double>s;rollV(vv,f,4,DN,s);t=max_element(s.begin(),s.end())-s.begin();}else{int b=999;for(size_t k=0;k<vv.size();k++){int q=DLIST?find(ZL.begin(),ZL.end(),(int)vv[k].pz[f])-ZL.begin():find(TAB.begin(),TAB.end(),(int)vv[k].tb[f])-TAB.begin();if(q<b){b=q;t=k;}}}
          if(LOG){printf("   两扇门");for(size_t k=0;k<vv.size();k++)printf(" %s〔%s，赢了%s%s〕",(int)k==t?"→":"",KN[(int)vv[k].tb[f]],ZN[(int)vv[k].pz[f]],vv[k].pz[f]==Z_GOLD&&gk>=0?(string(ON[gk])+(gk2>=0?string("/")+ON[gk2]:"")).c_str():"");puts("");}R=vv[t];zs[(int)R.pz[f]]++;}
        sat[(int)R.tb[f]]++;}
      auto fo=makeFoes(f,r,R.tb[f]);enter(R,f);Bt b;int ld=leadKing(R);openB(b,R,fo,r,ld);if(LOG){printf(" 第%d场 打头阵 %s 怪",f+1,cn(R.r[ld],R.s[ld],true).c_str());for(auto&x:fo)printf(" %s%d",x.k>=8?"A":x.k==1?"快":x.k==2?"弓":"",x.f);puts("");LAST.clear();BLOW="";}
      Run B=R;long t0=RS.turns,h0=RS.hold;bool ok=fightOn(b,P);
      if(LOG){string dead;for(int j=0;j<B.n;j++)if(b.wh[j]==4)dead+=cn(B.r[j],B.s[j],B.k[j])+(B.k[j]&&B.ord[j]?"带着"+ords(B.ord[j],B.gold[j]):"")+" ";printf("   %s，%ld 回合，忍了 %ld 回，死 %d：%s\n",ok?"赢":"输",RS.turns-t0,RS.hold-h0,b.dead,dead.c_str());if(f==3||!ok)for(auto&x:LAST)printf("     %s\n",x.c_str());}
      if(!ok)break;settle(R,b);if(f==3){f=4;left+=R.n;break;}
      Run A=R;capN(R,fo,f,R.pz[f]==Z_MEN?CAPT:0,r,CAPM);if(R.pz[f]==Z_KING)for(int j=0;j<R.n;j++)if(R.k[j])R.r[j]+=KUPT;if(LOG){string cap;for(int j=A.n;j<R.n;j++)cap+=cn(R.r[j],R.s[j])+" ";printf("   抓了 %s\n",cap.c_str());}
      pickRule(R,f+1,r,"  三选一");
      grab(R,f,r);
      for(int j=0;j<PAYN;j++){Run q=R;if(!paySome(q,COST[j]))break;auto o=dealOrders(q,r);if(RULEM==1){auto vv=optR(q,o);if(vv.empty())break;vv.push_back(R);int k=chooseRun(vv,f+1,2);if(k==(int)vv.size()-1)break;R=vv[k];}else{int bv=99;for(int k:o)bv=min(bv,int(find(PRI.begin(),PRI.end(),k)-PRI.begin()));if(bv<(int)PRI.size()&&bestK(q)>=0){rote(q,o);R=q;}}}
      if(LOG)printf("   手下 %s\n",armyS(R).c_str());}
    at[f]++;w+=f==4;if(f==4)for(int k=1;k<3;k++)got[(int)R.tb[k]]++;if(LOG){printf("%s 最后 %s\n",f==4?"★过关":"✗ 输在第",armyS(R).c_str());fflush(stdout);}}
  double p=1.0*w/n;if(!O.name.empty())printf("%s ",O.name.c_str());printf("过 %d/%d %.1f%% ±%.0f | 停在 %d %d %d %d 过关剩 %.1f 张 |",w,n,100*p,196*sqrt(p*(1-p)/n),at[0],at[1],at[2],at[3],w?left/w:0);if(DOOR){printf(" 走过");for(int k=0;k<NT;k++)if(sat[k])printf(" %s%ld(过%.0f%%)",TN[k],sat[k],100.0*got[k]/sat[k]);}if(DOOR)printf(" 奖品 人%ld 王%ld 金%ld",zs[1],zs[2],zs[3]);if(GRAB)printf(" 抢 %ld 回里动手 %ld，到手 %ld，搭进去 %ld 个兵",nOffer,nTry,nWin,nLost);puts("");}}