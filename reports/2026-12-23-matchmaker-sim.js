// 《乱点鸳鸯谱》规则试算（程序替身，不是真人）。数字只用来比较规则好坏，不能证明好玩。
// 用法：node 2026-12-23-matchmaker-sim.js trips    一趟挂几只最赚
//       node 2026-12-23-matchmaker-sim.js hands    看路 / 乱晃 / 不动，差多少
//       node 2026-12-23-matchmaker-sim.js nights   一整晚一整晚地撑，能撑多久
//       第三个参数是局数，第四个是从第几局开始（方便几个进程同时跑）
let seed=1;const rnd=()=>(seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff;
// 地图 480×360，22 只妖怪，5 种；飞 300、收线 85、甩 220（像素/秒）；磨线到 11 就断
const P={W:480,H:360,N:22,K:5,FLY:300,REEL:85,TAN:220,ACC:1000,HIT:17,GAP:22,BACK:25,WEAR:11,HAND:0,LOOK:1};
const HX=P.W/2,HY=P.H-8,RM=Math.hypot(HX,HY)*.8,DT=1/30,LEFT=12;
const pol=(x,y)=>({r:Math.hypot(x-HX,y-HY),a:Math.atan2(x-HX,HY-y)});
const cp=F=>F.map(o=>({...o}));
function field(){const m=[];let g=0;while(m.length<P.N&&g++<6000){const x=24+rnd()*(P.W-48),y=22+rnd()*(P.H-70),v=rnd()*6.28;if(Math.hypot(x-HX,y-HY)<56)continue;if(m.every(o=>Math.hypot(o.x-x,o.y-y)>28))m.push({x,y,t:Math.floor(rnd()*P.K),vx:Math.cos(v)*11,vy:Math.sin(v)*7})}return m}
function walk(F){for(const q of F){if(q.dead)continue;if(q.st>0){q.st-=DT;continue}q.x+=q.vx*DT;q.y+=q.vy*DT;if(q.x<20||q.x>P.W-20)q.vx*=-1;if(q.y<18||q.y>P.H-44)q.vy*=-1}}
// 收线：整串谁撞到同类都成对；成对后线合拢，两边同类接着成；每成一对线弹回一截（最多 6 次）；线头撞错掉一档倍数
function reel(F,bag,x,y,human){let {r,a}=pol(x,y),v=0,ch=0,mul=1,money=0,t=0,best=0,run=0,lag=0,aim=null,back=0;const rw={t:0,d:1};bag=bag.slice();
  const pay=()=>{ch++;mul++;money+=10*mul;run++;best=Math.max(best,run);if(back<6){r=Math.min(RM,r+P.BACK);back++}};
  while(r>26&&t<12&&bag.length){t+=DT;r-=P.REEL*DT;walk(F);const n=bag.length,pos=i=>r-(n-1-i)*Math.min(P.GAP,r/(n+1));
    lag-=DT;if(lag<=0){lag=human?.16:.05;let b=null,bs=-1e9;for(let i=0;i<n;i++){const ri=pos(i);let fold=0,l=i-1,h=i+1;while(l>=0&&h<n&&bag[l]===bag[h]){fold++;l--;h++}
        for(const q of F){if(q.dead||q.t!==bag[i])continue;const c=pol(q.x,q.y),dt=(ri-c.r)/P.REEL;if(dt<-.1)continue;if(Math.abs(c.a-a)*(ri+c.r)/2>P.TAN*Math.max(0,dt)+P.HIT)continue;const val=fold*120+c.r-Math.abs(c.a-a)*20;if(val>bs){bs=val;b={q,i}}}}aim=b}
    let want=0;if(aim&&!aim.q.dead){const c=pol(aim.q.x,aim.q.y);want=Math.max(-1,Math.min(1,(c.a-a)*r/18))*P.TAN}if(human)want+=(rnd()-.5)*60;
    if(human&&P.HAND===1){if(!(rw.t>t)){rw.t=t+.25+rnd()*.5;rw.d=rnd()<.5?-1:1}want=rw.d*P.TAN}if(human&&P.HAND===2)want=0;
    v+=Math.max(-P.ACC*DT,Math.min(P.ACC*DT,want-v));a=Math.max(-1.4,Math.min(1.4,a+v*DT/Math.max(30,r)));
    out:for(let i=n-1;i>=0;i--){const ri=pos(i),X=HX+Math.sin(a)*ri,Y=HY-Math.cos(a)*ri;for(const q of F){if(q.dead)continue;const d=Math.hypot(q.x-X,q.y-Y);if(q.t===bag[i]?d<P.HIT:(i===n-1&&d<12)){if(q.t===bag[i]){q.dead=1;bag.splice(i,1);run=0;pay();let l=i-1;while(l>=0&&l+1<bag.length&&bag[l]===bag[l+1]){bag.splice(l,2);pay();l--}aim=null;lag=human?.1:0;break out}else if(!(q.st>0)){const k=34/(d||1);q.x+=(q.x-X)*k;q.y+=(q.y-Y)*k;q.st=.8;v*=.5;mul=Math.max(1,mul-1)}}}}}
  return{money,ch,bag,t:t+ch*.1,best}}
// 飞出去：碰到谁挂谁；碰到和线头那只同类的，当场成一对，只算 1 倍
function fly(F,targets,human,guest){let x=HX,y=HY-10,bag=guest.slice(),money=0,t=0,wear=0;const w=()=>{wear+=bag.length*DT*(.5+Math.hypot(x-HX,y-HY)/300)};
  for(const i of targets){const o=F[i];if(o.dead)continue;if(human){let z=.08+rnd()*.14;while(z>0){z-=DT;t+=DT;walk(F);w()}}
    for(let g=0;g<300&&!o.dead;g++){const d=Math.hypot(o.x-x,o.y-y)||1,s=Math.min(d,P.FLY*(1-.05*Math.min(5,bag.length))*DT);x+=(o.x-x)/d*s;y+=(o.y-y)/d*s;t+=DT;walk(F);w();
      for(const q of F)if(!q.dead&&Math.hypot(q.x-x,q.y-y)<(q===o?11:7)){q.dead=1;if(bag.length&&bag[bag.length-1]===q.t){bag.pop();money+=10}else bag.push(q.t)}
      if(wear>P.WEAR)return{snap:1,t}}}
  return{x,y,bag,money,t}}
function trip(F,plan,human,guest=[]){const G=cp(F),f=fly(G,plan,human,guest);if(f.snap)return{money:0,snap:1,bag:[],ch:0,t:f.t+1,best:0};const r=reel(G,f.bag,f.x,f.y,human);return{money:f.money+r.money,bag:r.bag,ch:r.ch,t:f.t+r.t+.6,snap:0,best:r.best}}
// 想几种挂法，挑预计最好的一种
function sketch(F,D){const idx=F.map((_,i)=>i),q=[];let x=HX,y=HY-10;const go=i=>{q.push(i);x=F[i].x;y=F[i].y},near=f=>{const c=idx.filter(i=>!q.includes(i)&&f(F[i])).map(i=>[Math.hypot(F[i].x-x,F[i].y-y)*(.5+rnd()*1.5),i]).sort((p,r)=>p[0]-r[0]);return c.length?c[0][1]:-1},last=()=>q.length?F[q[q.length-1]].t:-1;
  if(D%2&&D>1&&rnd()<.5){const h=(D-1)/2;for(let k=0;k<=h;k++){const l=last(),i=near(o=>o.t!==l);if(i<0)return q;go(i)}for(let k=h-1;k>=0;k--){const t=F[q[k]].t,i=near(o=>o.t===t);if(i<0)return q;go(i)}return q}
  while(q.length<D){const l=last(),i=near(o=>o.t!==l);if(i<0)break;go(i)}return q}
function plan(F,D,guest,tries){let b=null;const need=Math.max(1,D-guest.length);for(let k=0;k<(P.LOOK?tries:1);k++){const q=sketch(F,need),o=trip(F,q,false,guest),v=o.money-LEFT*o.bag.length-(o.snap?20:0);if(!b||v>b.v)b={v,q}}return b.q}

const [,,mode='trips',nArg,offArg]=process.argv;const OFF=+offArg||0;
function trips(Ds,N){for(const D of Ds){let m=0,mx=0,ch=0,ok=0,sn=0,tt=0,bs=0;for(let r=0;r<N;r++){seed=(r+OFF)*7919+17;const F=field(),q=plan(F,D,[],70);seed=(r+OFF)*31+D*7+5;const o=trip(F,q,true);m+=o.money;mx=Math.max(mx,o.money);ch+=o.ch;ok+=!o.bag.length&&!o.snap;sn+=o.snap;tt+=o.t;bs=Math.max(bs,o.best)}
  console.log(`  挂 ${D} 只：平均 ${(m/N).toFixed(0)}，最高 ${mx}，成 ${(ch/N).toFixed(1)} 对，一撞最多连 ${bs} 对，一只不剩 ${(ok/N*100).toFixed(0)}%，断线 ${(sn/N*100).toFixed(0)}%，${(tt/N).toFixed(1)} 秒`)}}
if(mode==='trips')trips([1,2,3,4,5,6,7],+nArg||60);
if(mode==='hands')for(const [name,h,l] of [['先看路，认真甩',0,1],['先看路，乱晃',1,1],['先看路，手不动',2,1],['随便挂，认真甩',0,0]]){P.HAND=h;P.LOOK=l;console.log(name);trips([4],+nArg||60)}
if(mode==='nights'){const QUOTA=n=>Math.round(120*Math.pow(1.45,n)),N=+nArg||12;console.log('每晚 6 趟，要凑的喜钱：',[0,1,2,3,4,5,6].map(QUOTA).join(' → '));
  for(const D of [1,2,3,4,5,6,0]){let sum=0,mx=0;const why={钱不够:0,星没了:0};for(let r=0;r<N;r++){seed=(r+OFF)*9973+7;let star=5,n=0,end=null;
      while(!end&&n<12){let money=0,guest=[];for(let t=0;t<6&&!end;t++){const s0=seed,F=field();let q;
          if(D)q=plan(F,D,guest,40);else{let bb=null;const need=(QUOTA(n)-money)/(6-t),sv=star<=2?170:star<=3?120:85,keep=seed;for(const d of [1,2,3,4,5,6]){if(d<guest.length)continue;const c=plan(F,d,guest,10);let v=0;for(let e=0;e<4;e++){seed=(keep*7+e*101+d*13)&0x7fffffff;const o=trip(F,c,true,guest),[lf,tw]=twice(o.bag,guest);v+=(o.money>need*1.3?need*1.3+(o.money-need*1.3)*.35:o.money)-tw*sv-lf.length*sv*.3-(o.snap?sv:0)}if(!bb||v>bb.v)bb={v,c}}seed=keep;q=bb?bb.c:plan(F,guest.length+1,guest,10)}
          seed=(s0*31+t*7+5)&0x7fffffff;const o=trip(F,q,true,guest);if(o.snap){star--;guest=[]}else{money+=o.money;const [lf,tw]=twice(o.bag,guest);star-=tw;guest=lf}if(star<=0)end='星没了'}
        if(!end&&money<QUOTA(n))end='钱不够';if(!end)n++}sum+=n;mx=Math.max(mx,n);if(end)why[end]++}
    console.log(`  ${D?`每趟都挂 ${D} 只`:'看图决定挂几只'}：平均撑 ${(sum/N).toFixed(1)} 晚，最多 ${mx} 晚，${JSON.stringify(why)}`)}}
// 上一趟赖在门口的客人，第二次还没成就走人、扣一颗星；新来的留到下一趟
function twice(bag,guest){const lf=bag.slice();let tw=0;for(const g of guest){const i=lf.indexOf(g);if(i>=0){lf.splice(i,1);tw++}}return[lf,tw]}
