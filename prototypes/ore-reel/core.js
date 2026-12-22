// 《矿老虎》规则内核：只有规则，没有画面。状态 S 是纯 JSON，随时能存、能接着玩。
const Core=(()=>{
const W=9,H=26,HX=4,CHEST=9;
// 图案
const ORE=[
 {k:'rock',n:'石头',p:0,d:'1 点伤害'},
 {k:'cu',n:'铜',p:1,d:'2 点伤害，每挨着一块铜再加 2'},
 {k:'au',n:'金',p:3,d:'自己 1 点，挨着的图案伤害翻倍（挨两块就是 ×3）'},
 {k:'gem',n:'宝石',p:3,d:'11 点伤害，打一只'},
 {k:'tnt',n:'爆晶',p:2,d:'炸最前面 3 只，每只 2 点，每挨着一块石头再加 2'},
 {k:'bone',n:'骨头',p:1,d:'盘面上有几根骨头，就打几点'},
 {k:'dia',n:'钻石',p:8,d:'25 点伤害，无视护甲'}];
const [ROCK,CU,AU,GEM,TNT,BONE,DIA]=[0,1,2,3,4,5,6];
// 道具
const RELIC={
 coil:{n:'铜线圈',d:'铜挨着铜，每块多加 1 点',c:6},
 cross:{n:'斜角齿轮',d:'斜着也算挨着',c:7},
 pierce:{n:'穿甲钻头',d:'宝石无视护甲，多余伤害打到下一只',c:6},
 crush:{n:'碎石机',d:'石头 1 点变 4 点',c:6},
 totem:{n:'骨头图腾',d:'每根骨头多打 2 点',c:6},
 fuse:{n:'连锁引信',d:'爆晶炸到所有怪物',c:7},
 lever:{n:'备用拉杆',d:'每晚多重转 2 次',c:6},
 bag:{n:'大背包',d:'背包多 2 格',c:5},
 lamp:{n:'矿灯',d:'看得更远，天黑晚 12 步',c:5},
 triple:{n:'大奖转盘',d:'竖着、斜着三连也算大奖',c:8},
 slim:{n:'轻装',d:'机器里不超过 12 块时，伤害 ×1.5',c:7},
 greed:{n:'贪心铃',d:'每晚多来 4 只怪，打死一只多给 1 金币',c:4},
 midas:{n:'点金手',d:'每晚天黑时，把 2 块石头变成金',c:7},
 sandal:{n:'草鞋',d:'走挖好的路，两步只算一步',c:5},
 mirror:{n:'镜子',d:'正中间那格，永远照抄左边那格',c:7}};
// 怪物
const T_BOSS=+(typeof process!='undefined'&&process.env.BOSS||440);
const MON={
 rap:{n:'小恐龙',hp:7,ar:0,dm:2,per:3,say:'普通'},
 bat:{n:'蝙蝠',hp:3,ar:0,dm:1,per:5,say:'一大群，血很少。重炮会浪费'},
 tur:{n:'铁甲龟',hp:13,ar:3,dm:3,per:2,say:'每一下都减 3 点。小伤害打不动'},
 boss:{n:'霸王龙',hp:T_BOSS,ar:0,dm:12,per:1,say:'血很厚，咬一口 12 点'}};
const T=Object.assign({cap:[58,64,70],bag:5,hp:30,rolls:4,start:6,seg:[[26,8],[44,3],[999,1.5]],base:[7,12,14],grow:[1.2,2.2,3.4],coinDay:3},typeof process!='undefined'&&process.env.T?JSON.parse(process.env.T):{});

function rnd(S){S.r=(S.r+0x6D2B79F5)|0;let t=Math.imul(S.r^S.r>>>15,1|S.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const ri=(S,n)=>rnd(S)*n|0,has=(S,r)=>S.rel.includes(r),at=(x,y)=>y*W+x;
function shuffle(S,a){for(let i=a.length-1;i>0;i--){const j=ri(S,i+1);[a[i],a[j]]=[a[j],a[i]]}return a}

function newRun(seed){
 const S={v:1,seed,r:seed|0,day:1,phase:'relic',x:HX,y:-1,step:0,half:0,bag:[],pool:Array(T.start).fill(ROCK),coin:0,hp:T.hp,rel:[],ore:[],hard:[],dug:[],seen:[],offer:null,night:null,stat:{shot:0,jack:0,kill:0,steps:0,ore:0,chest:0},rich:[],rmCost:2,log:[]};
 genMap(S);
 const two=shuffle(S,['bat','tur']);S.plan=['rap',two[0],two[1]];
 S.offer=offer(S,3);return S}

function genMap(S){
 const n=W*H;S.ore=Array(n).fill(-1);S.hard=Array(n).fill(1);S.dug=Array(n).fill(0);S.seen=Array(n).fill(0);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const j=(x*5+(S.seed&255))%3;S.hard[at(x,y)]=y<7+j?1:y<15+j?2:3}
 // 每局两种富矿、一种贫矿
 const ks=shuffle(S,[CU,AU,GEM,TNT,BONE]);S.rich=ks.slice(0,2);S.poor=ks[4];
 const def={[CU]:[0,19,3,5,5],[AU]:[4,25,1,2,6],[GEM]:[4,25,1,2,7],[TNT]:[2,23,2,3,5],[BONE]:[1,23,3,4,5]};
 for(const k of [GEM,AU,TNT,BONE,CU]){const [a,b,lo,hi,c]=def[k],m=S.rich.includes(k)?1.5:k==S.poor?.5:1;
  for(let v=Math.round(c*m);v--;){let x=ri(S,W),y=a+ri(S,b-a+1),s=lo+ri(S,hi-lo+1);
   for(let g=0;s>0&&g<14;g++){if(x>=0&&x<W&&y>=0&&y<H&&!(x==HX&&y<2)&&S.ore[at(x,y)]<0){S.ore[at(x,y)]=k;s--}const d=ri(S,4);x+=[1,-1,0,0][d];y+=[0,0,1,-1][d];x=Math.max(0,Math.min(W-1,x));y=Math.max(a>0?a-1:0,Math.min(H-1,y))}}}
 for(const [a,b] of [[3,6],[8,13],[16,23]]){for(let g=0;g<40;g++){const x=ri(S,W),y=a+ri(S,b-a+1);if(S.ore[at(x,y)]<0&&x!=HX){S.ore[at(x,y)]=CHEST;break}}}
 look(S)}
// 1 = 看得清；2 = 只看到闪光
function look(S){const R=has(S,'lamp')?3:2,mark=(px,py)=>{for(let y=py-R-2;y<=py+R+2;y++)for(let x=px-R-2;x<=px+R+2;x++){if(x<0||y<0||x>=W||y>=H)continue;const d=Math.abs(x-px)+Math.abs(y-py),i=at(x,y);if(d<=R)S.seen[i]=1;else if(d<=R+2&&!S.seen[i])S.seen[i]=2}};mark(S.x,S.y);if(S.y==-1)for(let x=0;x<W;x++)S.seen[at(x,0)]=1}

const cap=S=>T.cap[S.day-1]+(has(S,'lamp')?12:0),bagMax=S=>T.bag+(has(S,'bag')?2:0),bagUsed=S=>S.bag.reduce((a,k)=>a+(k==CHEST?2:1),0);
// 越晚怪来得越快：白天每 8 步 1 只，黄昏每 3 步 1 只，入夜每 1.5 步 1 只
const more=n=>{let a=0,p=0;for(const [e,q] of T.seg){if(n>p)a+=(Math.min(n,e)-p)/q;p=e}return Math.floor(a+1e-6)},dusk=n=>T.seg.findIndex(([e])=>n<e);
const count=(S,extra=0)=>T.base[S.day-1]+more(S.step+extra)+(has(S,'greed')?4:0);
// 把“威胁”换成怪物清单
function horde(S,day=S.day,n=count(S)){const t=S.plan[day-1],o={};
 if(t=='bat'){o.bat=Math.round(n*1.7)}
 else if(t=='tur'){o.tur=Math.max(2,Math.round(n*.42));o.rap=Math.round(n*.25)}
 else o.rap=n;
 if(day==3)o.boss=1;return o}
const home=S=>S.x==HX&&S.y==-1;
function costTo(S,x,y){if(x<0||x>=W||y<-1||y>=H)return 99;if(y==-1||S.dug[at(x,y)])return has(S,'sandal')?.5:1;return S.hard[at(x,y)]}
function canGo(S,x,y){if(x<0||x>=W||y<-1||y>=H)return false;return Math.abs(x-S.x)+Math.abs(y-S.y)==1}
// 走一格或挖一格。返回发生了什么，给画面用
function go(S,x,y){
 if(S.phase!='dig'||!canGo(S,x,y))return null;
 const ev={x,y,dug:false,cost:0},b=count(S);let c=costTo(S,x,y);
 if(c==.5){S.half^=1;c=S.half?0:1}
 if(y>=0&&!S.dug[at(x,y)]){S.dug[at(x,y)]=1;ev.dug=true;ev.hard=S.hard[at(x,y)]}
 S.x=x;S.y=y;S.step+=c;S.stat.steps+=c;ev.cost=c;look(S);
 if(y>=0&&S.ore[at(x,y)]>=0){const k=S.ore[at(x,y)];if(bagUsed(S)+(k==CHEST?2:1)<=bagMax(S)){S.bag.push(k);S.ore[at(x,y)]=-1;ev.got=k;S.stat.ore++}else ev.full=k}
 ev.more=count(S)-b;
 if(S.step>=cap(S)&&!(home(S)&&S.bag.length)){ev.dark=true;if(S.bag.length){ev.lost=S.bag;S.bag=[]}S.x=HX;S.y=-1}
 else if(home(S)&&S.bag.length)S.phase='home';
 return ev}
// 扔下一块；脚下有矿就换上来
function drop(S,i){if(S.phase!='dig'||S.y<0)return false;const c=at(S.x,S.y),k=S.ore[c],b=S.bag[i],z=q=>q==CHEST?2:1;if(k>=0&&bagUsed(S)-z(b)+z(k)>bagMax(S))return false;S.bag.splice(i,1);S.ore[c]=b;if(k>=0)S.bag.push(k);return k>=0?'swap':true}
// 最短路（按步数算）。一样近时：背包有空就顺路捡矿，满了就走挖好的路
function path(S,tx,ty,from){const D=new Float64Array(W*(H+1)).fill(1e9),P=new Int32Array(W*(H+1)).fill(-1),id=(x,y)=>(y+1)*W+x,[sx,sy]=from||[S.x,S.y],room=bagUsed(S)<bagMax(S),Q=[[0,sx,sy]];D[id(sx,sy)]=0;
 while(Q.length){let b=0;for(let i=1;i<Q.length;i++)if(Q[i][0]<Q[b][0])b=i;const [d,x,y]=Q.splice(b,1)[0];if(d>D[id(x,y)])continue;if(x==tx&&y==ty)break;
  for(const [a,c] of [[0,1],[0,-1],[1,0],[-1,0]]){const X=x+a,Y=y+c,w=costTo(S,X,Y);if(w>50)continue;const u=Y>=0&&!S.dug[at(X,Y)],e=d+w+.001*(!u?0:room?(S.ore[at(X,Y)]>=0&&!(X==tx&&Y==ty)?-1:0):1);if(e<D[id(X,Y)]-1e-9){D[id(X,Y)]=e;P[id(X,Y)]=id(x,y);Q.push([e,X,Y])}}}
 if(D[id(tx,ty)]>1e8)return null;const r=[];let c=id(tx,ty);while(c!=id(sx,sy)){r.unshift([c%W,(c/W|0)-1]);c=P[c]}return {c:Math.round(D[id(tx,ty)]),p:r}}
const homeCost=S=>home(S)?0:path(S,HX,-1).c;

// 开箱：回家才知道是什么
function openChest(S){const r=rnd(S);S.stat.chest++;
 if(r<.12)return {tier:3,ore:[DIA]};
 if(r<.42){const a=offer(S,1);if(a.length)return {tier:2,relic:a[0]}}
 if(r<.6)return {tier:2,ore:[AU,AU]};
 if(r<.8){const k=S.rich[ri(S,2)];return {tier:1,ore:[k,k,k]}}
 return {tier:1,coin:7}}
function takeChest(S,i){const g=openChest(S);S.bag.splice(i,1);if(g.relic)addRelic(S,g.relic);if(g.coin)S.coin+=g.coin;if(g.ore)g.ore.forEach(k=>S.pool.push(k));return g}
function settle(S,sell){S.bag.forEach((k,i)=>{if(k==CHEST)return;if(sell[i])S.coin+=ORE[k].p;else S.pool.push(k)});S.bag=S.bag.filter(k=>k==CHEST);if(!S.bag.length)S.phase='dig'}
function addRelic(S,r){S.rel.push(r);look(S)}
function offer(S,n){return shuffle(S,Object.keys(RELIC).filter(r=>!has(S,r))).slice(0,n)}

function bell(S){ // 天黑
 if(has(S,'midas')){let m=2;S.pool=S.pool.map(k=>k==ROCK&&m-->0?AU:k)}
 const o=horde(S),es=[];let id=0;
 for(const t of ['bat','rap','tur','boss']){const n=o[t]||0;for(let i=0;i<n;i++){const m=MON[t],h=Math.round(m.hp*(t=='boss'?1:T.grow[S.day-1]));es.push({id:id++,t,hp:h,mx:h,ar:m.ar,dm:m.dm,pos:(t=='boss'?5:t=='tur'?4:3)+Math.floor(i/m.per)})}}
 S.night={es,rolls:T.rolls+(has(S,'lever')?2:0),shot:0,g:null,lock:Array(9).fill(0),total:es.length,earn:0};S.phase='night';spin(S,true);return o}
function draw(S,g,lock){const p=S.pool.slice();if(lock)g.forEach((k,i)=>{if(lock[i]&&k>=0&&!(has(S,'mirror')&&i==4)){const j=p.indexOf(k);if(j>=0)p.splice(j,1)}});
 shuffle(S,p);const out=[];let j=0;const free=lock?lock.filter(l=>!l).length:9;while(p.length<free)p.push(-1);const d=shuffle(S,p.slice(0,free));for(let i=0;i<9;i++)out.push(lock&&lock[i]?g[i]:d[j++]);if(has(S,'mirror'))out[4]=out[3];return out}
function spin(S,first){const N=S.night;if(!first){if(N.rolls<1)return false;N.rolls--}N.g=draw(S,N.g||[],first?null:N.lock);if(first)N.lock=Array(9).fill(0);return true}
const ROWS=[[0,1,2],[3,4,5],[6,7,8]],MORE=[[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const NB4=[...Array(9)].map((_,i)=>[i%3?i-1:-1,i%3<2?i+1:-1,i-3,i+3].filter(j=>j>=0&&j<9)),NB8=[...Array(9)].map((_,i)=>[...Array(9).keys()].filter(j=>j!=i&&Math.abs(j%3-i%3)<2&&Math.abs((j/3|0)-(i/3|0))<2));
function score(S,g=S.night.g){const nb=has(S,'cross')?NB8:NB4,bones=g.filter(k=>k==BONE).length,d=g.map((k,i)=>{const c=t=>nb[i].filter(j=>g[j]==t).length;
  switch(k){case ROCK:return has(S,'crush')?4:1;case CU:return 2+c(CU)*(has(S,'coil')?3:2);case AU:return 1;case GEM:return 11;case TNT:return 2+c(ROCK)*2;case BONE:return bones+(has(S,'totem')?2:0);case DIA:return 25;default:return 0}});
 const m=g.map((k,i)=>1+nb[i].filter(j=>g[j]==AU).length),win=[];
 for(const r of has(S,'triple')?ROWS.concat(MORE):ROWS)if(g[r[0]]>=0&&g[r[0]]==g[r[1]]&&g[r[1]]==g[r[2]])win.push(r);
 const j=Array(9).fill(1);win.forEach(r=>r.forEach(i=>j[i]+=2));const s=has(S,'slim')&&S.pool.length<=12?1.5:1;
 const f=d.map((v,i)=>Math.floor(v*m[i]*j[i]*s));return {d:f,win,m,tot:f.reduce((a,b)=>a+b,0)}}
const live=N=>N.es.filter(e=>e.hp>0).sort((a,b)=>a.pos-b.pos||a.id-b.id);
// 开火：九格依次打最前面的怪
function volley(S,es){const sc=score(S),ev=[];let dealt=0;
 sc.d.forEach((v,i)=>{const k=S.night.g[i];if(v<=0)return;const L=es.filter(e=>e.hp>0).sort((a,b)=>a.pos-b.pos||a.id-b.id);if(!L.length)return;const hits=[];
  const hit=(e,x,ig)=>{const q=Math.max(0,x-(ig?0:e.ar)),u=Math.min(q,e.hp);e.hp-=u;dealt+=u;hits.push({id:e.id,v:q,kill:e.hp<=0});return q-u};
  if(k==TNT)L.slice(0,has(S,'fuse')?99:3).forEach(e=>hit(e,v,false));
  else{const P=k==GEM&&has(S,'pierce');let rest=hit(L[0],v,k==DIA||P);if(P)for(let j=1;j<L.length&&rest>0;j++)rest=hit(L[j],rest,true)}
  ev.push({i,k,v,hits})});return {ev,sc,dealt}}
function preview(S){const es=S.night.es.map(e=>({...e}));const r=volley(S,es);return {tot:r.sc.tot,dealt:r.dealt,kill:es.filter((e,i)=>e.hp<=0&&S.night.es[i].hp>0).length,left:es.filter(e=>e.hp>0).length,sc:r.sc}}
function fire(S){const N=S.night,b=live(N).length,r=volley(S,N.es);N.shot++;S.stat.shot=Math.max(S.stat.shot,r.sc.tot);S.stat.jack+=r.sc.win.length;const a=live(N),k=b-a.length;S.stat.kill+=k;const pay=k*(has(S,'greed')?2:1);S.coin+=pay;N.earn+=pay;
 const out={...r,pay,kills:k,bite:[],over:null};
 if(!a.length){out.over='win';return finish(S,out)}
 for(const e of a)if(e.pos>0)e.pos--;else{S.hp-=e.dm;out.bite.push({id:e.id,dm:e.dm})}
 if(S.hp<=0){S.hp=0;S.phase='end';S.win=false;out.over='lose';return out}
 N.g=null;spin(S,true);return out}
function finish(S,out){S.coin+=T.coinDay;if(S.day>=3){S.phase='end';S.win=true}else{S.phase='shop';S.offer=offer(S,3);S.sold=[]}return out}
// 小店
function buy(S,i){const r=S.offer[i];if(!r||S.sold.includes(r)||S.coin<RELIC[r].c)return false;S.coin-=RELIC[r].c;S.sold.push(r);addRelic(S,r);return true}
function pickStart(S,i){addRelic(S,S.offer[i]);S.offer=null;S.phase='dig';look(S)}
function remove(S,k){const j=S.pool.indexOf(k);if(j<0||S.coin<S.rmCost||S.pool.length<4)return false;S.coin-=S.rmCost;S.rmCost++;S.pool.splice(j,1);return true}
function repair(S){if(S.coin<3||S.hp>=T.hp)return false;S.coin-=3;S.hp=Math.min(T.hp,S.hp+6);return true}
function reroll(S){if(S.coin<2)return false;S.coin-=2;S.offer=offer(S,3);S.sold=[];return true}
function nextDay(S){S.day++;S.step=0;S.phase=S.bag.length?'home':'dig';S.night=null;S.offer=null;S.x=HX;S.y=-1;look(S)}
return {W,H,HX,CHEST,dusk,more,ORE,RELIC,MON,T,ROCK,CU,AU,GEM,TNT,BONE,DIA,at,has,newRun,go,canGo,costTo,path,homeCost,home,cap,bagMax,bagUsed,count,horde,drop,takeChest,settle,bell,spin,draw,score,preview,fire,live,buy,pickStart,remove,repair,reroll,nextDay,offer,rnd}})();
if(typeof module!='undefined')module.exports=Core;
