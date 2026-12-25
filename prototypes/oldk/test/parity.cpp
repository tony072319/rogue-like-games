// 对照用：把空跑程序 core.h 整个包进来（parity.js 先照“改了的几处”换掉几行，存成 core_patched.h），
// 从标准输入一行一个局面地读，打一下，把打完的样子一行一行吐出去。格式两边说好：全是整数，见 parity.js 的 pack。
#include "core_patched.h"
#include <iostream>
int main(){ios::sync_with_stdio(false);string line;while(getline(cin,line)){if(line.empty())continue;const char*p=line.c_str();char*e;auto in=[&](){long v=strtol(p,&e,10);p=e;return (int)v;};
  Bt b;memset(&b,0,sizeof b);KF=in();KK=K[KF];int go=in();b.drum=in();b.more=in();b.dead=in();b.rnd=in();b.n=in();
  for(int i=0;i<b.n;i++){RK[i]=in();SU[i]=in();KG[i]=in();OM[i]=in();b.wh[i]=in();b.kc[i]=in();b.up[i]=0;}
  b.dn=in();for(int i=0;i<b.dn;i++)b.dk[i]=in();b.hn=in();for(int i=0;i<b.hn;i++)b.h[i]=in();
  for(int l=0;l<L;l++){b.cn[l]=in();for(int i=0;i<b.cn[l];i++)b.c[l][i]=in();b.pool[l]=in();b.mx[l]=in();b.lyn[l]=in();for(int i=0;i<b.lyn[l];i++)b.ly[l][i]=in();b.foe[l]=in();b.fk[l]=in();b.qn[l]=in();for(int i=0;i<b.qn[l];i++){b.q[l][i]=in();b.qk[l][i]=in();}}
  vector<Duel>tr;TRACE=&tr;clash(b,go);TRACE=nullptr;string o;auto put=[&](long v){o+=to_string(v);o+=' ';};
  put(b.drum);put(b.more);put(b.xp);put(b.dead);put(b.rnd);put(b.lost);for(int i=0;i<b.n;i++){put(RK[i]+b.up[i]);put(b.wh[i]);put(b.kc[i]);}
  put(b.dn);for(int i=0;i<b.dn;i++)put(b.dk[i]);put(b.hn);for(int i=0;i<b.hn;i++)put(b.h[i]);
  for(int l=0;l<L;l++){put(b.cn[l]);for(int i=0;i<b.cn[l];i++)put(b.c[l][i]);put(b.cn[l]?b.pool[l]:0);put(b.cn[l]?b.mx[l]:0);put(b.lyn[l]);for(int i=0;i<b.lyn[l];i++)put(b.ly[l][i]);put(b.foe[l]);put(b.qn[l]);}
  put(tr.size());for(auto&d:tr){put(d.lane);put(d.step);put(d.F);put(d.mult10);put(d.add);put(d.usLeft);put(d.foeLeft);} // 一刀一刀：哪一路、第几步、力气、×几（十倍）、多砍几点、两边剩几点
  cout<<o<<'\n';}}
