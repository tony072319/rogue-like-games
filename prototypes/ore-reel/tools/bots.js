// 机器人自动玩，用来调数值。用法：node tools/bots.js [每组局数]
const {Worker,isMainThread,workerData,parentPort}=require('worker_threads'),C=require('../core.js');
const {CU,AU,GEM,TNT,BONE,ROCK,DIA,CHEST}=C;
const P={ // want：各种矿的价值；rel：喜欢的道具
 '全都要':{want:{[CU]:3,[AU]:3,[GEM]:3,[TNT]:3,[BONE]:3},rel:[]},
 '铜':{want:{[CU]:4,[AU]:4},rel:['coil','cross','triple','slim','lever','mirror']},
 '宝石':{want:{[GEM]:4,[AU]:4},rel:['pierce','cross','slim','lamp','sandal','triple']},
 '爆晶':{want:{[TNT]:4,[AU]:3},rel:['crush','fuse','cross','lever','triple']},
 '骨头':{want:{[BONE]:4,[AU]:3},rel:['totem','triple','cross','slim','mirror']},
 '看图选':{auto:1}};
const base={[CU]:3,[AU]:4,[GEM]:3.6,[TNT]:2.6,[BONE]:3};
function dayBot(S,p,push,rr){const w=p.want;let g=0;
 while(S.phase=='dig'&&g++<400){const left=C.cap(S)-S.step,hc=C.homeCost(S);
  if(C.home(S)&&(S.step>=push||left<8)){return}
  if(C.bagUsed(S)>=C.bagMax(S)-(0)||left<=hc+3||(S.step+hc>=push&&S.bag.length)){goTo(S,C.HX,-1);continue}
  let best=null;
  for(let y=0;y<C.H;y++)for(let x=0;x<C.W;x++){const i=C.at(x,y),k=S.ore[i];if(k<0||!S.seen[i])continue;const v=S.seen[i]==2?(k==CHEST?5:2):k==CHEST?7:(w[k]||0);if(!v)continue;if(k==CHEST&&C.bagUsed(S)+2>C.bagMax(S))continue;const q=C.path(S,x,y);if(!q)continue;const back=Math.abs(x-C.HX)+y+1;if(S.step+q.c+back>=C.cap(S)-1)continue;const s=v/(q.c+1.2+back*.12);if(!best||s>best[0])best=[s,q]}
  if(best&&best[0]>.25){const [x,y]=best[1].p[0];C.go(S,x,y)}
  else{ // 附近没矿：往没看过的地方探
   let f=null;for(let y=0;y<C.H;y++)for(let x=0;x<C.W;x++){if(S.dug[C.at(x,y)])continue;let un=0;for(const [a,b] of [[0,2],[0,3],[2,1],[-2,1],[1,2],[-1,2],[3,0],[-3,0]]){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<C.W&&Y<C.H&&S.seen[C.at(X,Y)]!=1)un++}if(un<2)continue;const near=[[0,-1],[1,0],[-1,0],[0,1]].some(([a,b])=>y+b==-1&&a==0||(x+a>=0&&x+a<C.W&&y+b>=0&&y+b<C.H&&S.dug[C.at(x+a,y+b)]));if(!near)continue;const q=C.path(S,x,y),back=Math.abs(x-C.HX)+y+1;if(!q||S.step+q.c+back>C.cap(S)-4)continue;const v=(un+y*.15)/(q.c+3);if(!f||v>f[0])f=[v,q]}
   if(!f){if(C.home(S))return;goTo(S,C.HX,-1);continue}C.go(S,...f[1].p[0])}}}
function goTo(S,x,y){let g=0;while(S.phase=='dig'&&(S.x!=x||S.y!=y)&&g++<80){const q=C.path(S,x,y);C.go(S,...q.p[0])}}
function value(S,g){const o=S.night.g;S.night.g=g;const r=C.preview(S);S.night.g=o;return r.dealt+r.kill*3}
function nightBot(S,smart,rr){let g=0;while(S.phase=='night'&&g++<60){
  while(smart&&S.night.rolls>0){const N=S.night,pv=C.preview(S);if(!pv.left)break;const cur=value(S,N.g),ks=[...new Set(N.g)],cs=[];
   const d=pv.sc.d,ord=[...Array(9).keys()].sort((a,b)=>d[b]-d[a]);for(const n of [0,3,5,7])cs.push(N.g.map((_,i)=>ord.indexOf(i)<n?1:0));for(const k of ks)if(k>=0)cs.push(N.g.map(q=>q==k||q==AU?1:0));
   let best=[cur*1.12+1,null];for(const l of cs){if(l.every(x=>x))continue;let t=0;const T0={...S,r:rr()*1e9|0};for(let i=0;i<10;i++){t+=value(S,C.draw(T0,N.g,l))}t/=10;if(t>best[0])best=[t,l]}
   if(!best[1])break;N.lock=best[1];C.spin(S)}
  C.fire(S)}}
function run(seed,name,o){let s=seed*7919+13;const rr=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff};const S=C.newRun(seed);let p=P[name];
 if(p.auto){const sc=k=>base[k]*(S.rich.includes(k)?1.7:k==S.poor?.5:1),b=[CU,GEM,TNT,BONE].sort((a,c)=>sc(c)-sc(a))[0];p=P[{[CU]:'铜',[GEM]:'宝石',[TNT]:'爆晶',[BONE]:'骨头'}[b]]}
 const like=a=>{const i=a.findIndex(r=>p.rel.includes(r));return i};C.pickStart(S,Math.max(0,like(S.offer)));let lost=0,hp=[];
 for(let g=0;g<20&&S.phase!='end';g++){
  let q=0;while(q++<60&&S.phase=='dig'){dayBot(S,p,o.push[S.day-1],rr);if(S.phase=='home'){while(S.bag.includes(CHEST))C.takeChest(S,S.bag.indexOf(CHEST));C.settle(S,S.bag.map(k=>!(p.want[k])));continue}break}
  if(S.phase=='home'){while(S.bag.includes(CHEST))C.takeChest(S,S.bag.indexOf(CHEST));C.settle(S,S.bag.map(()=>0))}
  C.bell(S);nightBot(S,o.smart,rr);hp.push(S.hp);
  if(S.phase=='shop'){while(S.hp<14&&C.repair(S));for(let k=0;k<3;k++){const i=S.offer.findIndex((r,j)=>p.rel.includes(r)&&!S.sold.includes(r)&&S.coin>=C.RELIC[r].c);if(i>=0)C.buy(S,i);else if(S.coin>=9&&k<2)C.reroll(S)}while(S.coin>=S.rmCost+3&&S.pool.length>11&&S.pool.includes(ROCK)&&name!='爆晶'&&C.remove(S,ROCK));while(S.hp<24&&C.repair(S));C.nextDay(S)}}
 return {win:S.win?1:0,day:S.day,hp,shot:S.stat.shot,pool:S.pool.length,jack:S.stat.jack,steps:S.stat.steps,rel:S.rel}}
if(isMainThread){const N=+process.argv[2]||120,J=[];const mid=[42,44,46];
 for(const n of Object.keys(P))J.push([n+'·会玩',n,{push:mid,smart:1}]);J.push(['看图选·收在 34 步','看图选',{push:[32,34,36],smart:1}]);J.push(['全都要·不动脑','全都要',{push:mid,smart:0}],['看图选·天黑很早','看图选',{push:[22,24,26],smart:1}],['看图选·挖到最晚','看图选',{push:[90,90,90],smart:1}]);
 const t=Date.now(),out={};let left=4;for(let w=0;w<4;w++){const W=new Worker(__filename,{workerData:J.filter((_,i)=>i%4==w).map(j=>[...j,N])});W.on('message',([k,v])=>out[k]=v);W.on('exit',()=>{if(!--left){for(const [k] of J)console.log(out[k]);console.log((Date.now()-t)/1000+'s')}})}
}else for(const [k,n,o,N] of workerData){const R=[];for(let i=1;i<=N;i++)R.push(run(i,n,o));const av=f=>(R.reduce((a,r)=>a+f(r),0)/N);parentPort.postMessage([k,`${k.padEnd(9,'　')} 通关 ${(av(r=>r.win)*100).toFixed(0)}%  死在第1/2/3晚 ${[1,2,3].map(d=>(av(r=>!r.win&&r.day==d)*100).toFixed(0)).join('/')}%  最高一炮 ${av(r=>r.shot).toFixed(0)}  大奖 ${av(r=>r.jack).toFixed(1)}  机器 ${av(r=>r.pool).toFixed(0)} 块  步数 ${av(r=>r.steps).toFixed(0)}`])}
