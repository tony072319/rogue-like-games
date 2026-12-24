// 对照用的原版：把空跑程序整个包进来（一个字不改），随机造局面，把每一步前后的状态吐成一行一个 JSON，给 parity.js 比。
// 用法：parity 局面 <个数> <种子> ｜ parity 怪 <场数> <种子>
#define main oldk_main
#include "../../../reports/2026-12-23-oldk-sim/oldk.cpp"
#undef main

static string arr(const auto*a,int n){string o="[";for(int i=0;i<n;i++)o+=(i?",":"")+to_string((int)a[i]);return o+"]";}
static string foe1(const Foe&e){return "["+to_string(e.hp)+","+to_string((int)e.r)+","+to_string((int)e.k)+"]";}
static string per(auto f){string o="[";for(int l=0;l<L;l++)o+=(l?",":"")+f(l);return o+"]";}
static string dump(const F&s){
  string tf="[";for(int i=0;i<s.n;i++)tf+=(i?",":"")+to_string((int)(s.tf>>i&1));tf+="]";
  string o="{\"w\":"+arr(s.wh,s.n)+",\"kc\":"+arr(s.kc,s.n)+",\"tf\":"+tf+",\"deck\":"+arr(s.dp,s.dn)+",\"hand\":"+arr(s.h,s.hn);
  o+=",\"us\":"+per([&](int l){return arr(s.ln[l],s.lc[l]);})+",\"lie\":"+per([&](int l){return arr(s.ly[l],s.lyc[l]);});
  o+=",\"pool\":"+arr(s.pool,L)+",\"max\":"+arr(s.mx,L)+",\"foe\":"+per([&](int l){return foe1(s.ef[l]);});
  o+=",\"q\":"+per([&](int l){string q="[";for(int i=0;i<s.ec[l];i++)q+=(i?",":"")+foe1(s.ep[l][i]);return q+"]";});
  int n[]={s.more,s.dead,s.rnd,s.bites,s.kF,s.kS,s.kW,s.lost,foes(s)};
  return o+",\"n\":"+arr(n,9)+"}";}

// 造一个还没翻牌的局面。阵型、空牌堆、满手牌、躺着的老K、先出手和打两边的怪都故意多造一些
static void gen(F&s,Rng&r){
  memset(&s,0,sizeof s);
  auto coin=[&](int p){return r.n(100)<p;};
  auto clip=[](int v){return max(2,min(13,v));};
  int dense=(int[]){6,25,60}[r.n(3)];for(int k=0;k<NF;k++)if(coin(dense))s.fg|=1u<<k;
  int suit0=r.n(4),suits=coin(45)?1+r.n(2):4,traits=coin(50)?15:60,noKing=coin(12);
  auto rank=[&]{return !noKing&&coin(14)?13:2+r.n(11);};
  auto add=[&](int rk,int wh){int i=s.n++;s.rk[i]=rk;s.wh[i]=wh;s.su[i]=(suit0+r.n(suits))%4;s.tr[i]=coin(traits)?1+r.n(NT-1):0;s.kc[i]=coin(wh==2?60:20)?r.n(4):0;if(s.tr[i]==T_TOUGH&&coin(30))s.tf|=1ULL<<i;return i;};
  int run=coin(45),base=2+r.n(12),dir=coin(50)?1:-1,gap=coin(30)?2:1,ours=coin(5)?0:72;
  for(int l=0;l<L;l++)if(coin(ours)){
    int top=run?clip(base+dir*gap*l):rank(),n=coin(30)?2+r.n(3):1;
    for(int i=0;i<n;i++){int rk=i&&s.has(F_BAI)?clip(top+r.n(3)-1):top;s.ln[l][s.lc[l]++]=add(rk,2);s.mx[l]+=rk+(coin(30)?r.n(5):0);}
    s.pool[l]=coin(50)?s.mx[l]:1+r.n(s.mx[l]);}
  for(int l=0;l<L;l++)if(coin(22))for(int n=coin(80)?1:2+r.n(3);n-->0&&s.n<40;)s.ly[l][s.lyc[l]++]=add(13,5);
  for(int n=coin(20)?HMAX:r.n(HMAX+1);n-->0;)s.h[s.hn++]=add(rank(),1);
  for(int n=r.n(4);n-->0;)add(rank(),3);
  for(int n=r.n(7);n-->0;){add(rank(),4);s.dead++;}
  for(int n=coin(30)?0:coin(35)?1+r.n(3):r.n(26);n-->0&&s.n<MX-2;)s.dp[s.dn++]=add(rank(),0);
  int frun=coin(40),fb=2+r.n(12),fd=coin(50)?1:-1,last=coin(25);
  auto mk=[&](int rk){Foe e;e.r=rk;e.hp=rk;e.k=coin(65)?0:1+r.n(3);e.s=-1;if(coin(5)){e.r=0;e.hp=26;e.k=2;}return e;};
  for(int l=0;l<L;l++){
    s.ef[l].s=-1;if(coin(75)){s.ef[l]=mk(frun?clip(fb+fd*l):2+r.n(12));if(coin(40))s.ef[l].hp=1+r.n(s.ef[l].hp);}
    if(!last)for(int n=r.n(4);n-->0;)s.ep[l][s.ec[l]++]=mk(2+r.n(12));}
  s.rnd=1+r.n(6);s.more=coin(20);}

static void states(int n,uint64_t seed){
  Rng r{seed*0x9E3779B97F4A7C15ULL|1};for(int i=0;i<9;i++)r.r();
  while(n-->0){
    F s;gen(s,r);
    string o="{\"rules\":"+to_string(s.fg)+",\"r\":"+arr(s.rk,s.n)+",\"s\":"+arr(s.su,s.n)+",\"t\":"+arr(s.tr,s.n)+",\"s0\":"+dump(s);
    int b=r.n(3)?-1:r.n(L);if(b>=0&&!s.lc[b])b=-1;
    if(b>=0)back(s,b);step(s);draw(s,DRAW);
    o+=",\"back\":"+to_string(b)+",\"s1\":"+dump(s)+",\"can\":[";
    for(int i=0;i<s.hn;i++)for(int l=0;l<L;l++)o+=(i||l?",":"")+to_string((int)can(s,s.h[i],l));
    o+="],\"put\":[";int k=0;
    for(int want=r.n(4)?r.n(s.hn+1):0,tries=0;want>0&&s.hn>0&&tries<30;tries++){int hi=r.n(s.hn),l=r.n(L),c=s.h[hi];if(!can(s,c,l))continue;o+=(k++?",[":"[")+to_string(c)+","+to_string(l)+"]";put(s,hi,l);want--;}
    o+="],\"s2\":"+dump(s);
    clash(s);
    o+=",\"s3\":"+dump(s)+",\"grown\":[";for(int i=0;i<s.n;i++)o+=(i?",":"")+to_string(s.wh[i]==4?0:grown(s,i));
    puts((o+"]}").c_str());}}

// 每一场怪的点数、种类，俘虏的本事、花色各出现多少次：规则那边用的随机数不一样，只能比分布
static void foesHist(int n,uint64_t seed){
  Rng w{seed*0x9E3779B97F4A7C15ULL|1},r{seed*77773ULL|1};for(int i=0;i<9;i++)w.r(),r.r();
  MODE=1;
  for(int f=0;f<CH;f++){
    long rk[14]={},k[4]={},t[3][NT]={},su[4]={},cnt=0;
    for(int q=0;q<n;q++){
      F s;memset(&s,0,sizeof s);cnt+=foesFor(s,f,w,{});
      for(int l=0;l<L;l++)for(int i=0;i<s.ec[l];i++){const Foe&e=s.ep[l][i];if(!e.r)continue;rk[(int)e.r]++;k[(int)e.k]++;}
      Run R;R.f=f;R.c.push_back({13,0,0});vector<Card>loot;fight(R,w,r,loot);
      for(auto&c:loot){t[c.r<=5?0:c.r<=8?1:2][(int)c.t]++;su[(int)c.s]++;}}
    printf("{\"f\":%d,\"cnt\":%ld,\"r\":%s,\"k\":%s,\"t\":[%s,%s,%s],\"s\":%s}\n",f,cnt,arr(rk,14).c_str(),arr(k,4).c_str(),arr(t[0],NT).c_str(),arr(t[1],NT).c_str(),arr(t[2],NT).c_str(),arr(su,4).c_str());}}

int main(int c,char**v){if(c<4)return 2;string m=v[1];(m=="怪"?foesHist:states)(atoi(v[2]),atoll(v[3]));return 0;}
