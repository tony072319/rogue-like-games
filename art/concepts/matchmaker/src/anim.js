const {A,T}=require('./load.js'),{G,ID,W,H}=require('./gfx.js');
const sin=Math.sin,cos=Math.cos,PI=Math.PI,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ez=t=>{t=cl(t);return t*t*(3-2*t)},out=t=>1-(1-cl(t))**3,back=t=>{t=cl(t)-1;return 1+2.7*t*t*t+1.7*t*t};
const HX=254,HY=234,SC=.68;const pol=(r,d)=>[HX+r*sin(d*PI/180),HY-r*cos(d*PI/180)];
// 出场：要被挂上的五只；回家路上的对象
const HOOK=[{k:'rabbit',x:176,y:182},{k:'cat',x:106,y:150},{k:'carp',x:140,y:101},{k:'cat',x:206,y:98},{k:'gourd',x:270,y:113}];
const gB=pol(163,24),cB=pol(104,-24),rB=pol(84,43),CC=pol(86,-24);
const MATE={gourd:{k:'gourd',x:gB[0],y:gB[1]+15,by:4},carp:{k:'carp',x:cB[0],y:cB[1]+15,by:2},rabbit:{k:'rabbit',x:rB[0]+4,y:rB[1]+15,by:0}};
const BY=[['mouse',60,206,0],['mouse',398,212,1],['gourd',444,190,1],['carp',64,112,0],['cat',430,108,1],['mouse',408,166,0]];
const TREES=[['pine',22,132],['pine',50,166],['peach',20,212],['pine',464,132],['peach',458,232],['peach',100,90],['pine',352,82],['pine',86,266],['pine',420,262]];
const KP=[[HX,HY],[226,196],[176,170],[126,160],[102,136],[110,104],[140,86],[172,80],[206,84],[238,92],[270,100],[308,132],[350,142],[384,122],pol(200,46)];
const cat=(p,i,t)=>{const a=p[Math.max(0,i-1)],b=p[i],c=p[Math.min(p.length-1,i+1)],d=p[Math.min(p.length-1,i+2)];return[0,1].map(j=>.5*((2*b[j])+(-a[j]+c[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(-a[j]+3*b[j]-3*c[j]+d[j])*t*t*t))};
const PATH=[];{let acc=0,pr=null;for(let i=0;i<KP.length-1;i++)for(let k=0;k<24;k++){const q=cat(KP,i,k/24);if(pr)acc+=Math.hypot(q[0]-pr[0],q[1]-pr[1]);PATH.push([q[0],q[1],acc]);pr=q}}
const LEN=PATH[PATH.length-1][2],at=s=>{s=cl(s,0,LEN);let lo=0,hi=PATH.length-1;while(hi-lo>1){const m=(lo+hi)>>1;PATH[m][2]<=s?lo=m:hi=m}const a=PATH[lo],b=PATH[hi],f=cl((s-a[2])/((b[2]-a[2])||1));return[mix(a[0],b[0],f),mix(a[1],b[1],f)]};
const near=(x,y)=>{let b=0,bd=1e9;for(const q of PATH){const d=Math.hypot(q[0]-x,q[1]-y);if(d<bd){bd=d;b=q[2]}}return b};
const SK=HOOK.map(h=>near(h.x,h.y-14));
// 时间表（秒）
const T0=.8,T1=4.7,TP=4.7,TC=5.55,TS=6.35,TR=6.6;
const tg=TR+.62,tc=tg+.2+.72,tk=tc+.66,tsp=tk+.4,tm=tsp+.2+.5,HT=[tg,tc,tk],TH=tm+.24+.5,TB=TH+.75,END=TB+2.5;
const sfly=t=>LEN*(u=>u<.12?u*u/.12*.5:u)(cl((t-T0)/(T1-T0))*.94+ (t>T0?.06:0)*cl((t-T0)/(T1-T0)));
const TK=SK.map(s=>{let t=T0;while(sfly(t)<s&&t<T1)t+=.01;return t});
// 收线：线头的线长 r、角度 d、甩的速度 v；每只挂着的在线上的位置
const seg=(t,a,b,p,q,f=ez)=>{const u=cl((t-a)/(b-a));return[mix(p[0],q[0],u),mix(p[1],q[1],f(u)),(q[1]-p[1])*6*u*(1-u)/(b-a)]};
const rig=t=>{let e;if(t<tg)e=seg(t,TR,tg,[200,46],[163,24]);else if(t<tg+.2)e=[163,24,0];else if(t<tc)e=seg(t,tg+.2,tc,[163,24],[128,-24]);else if(t<tk)e=[t<tc+.3?128:mix(128,97,((t-tc-.3)/.36)**2),-24,0];else if(t<tsp)e=[56,-24,0];else if(t<tsp+.2)e=seg(t,tsp,tsp+.2,[56,-24],[104,-12]);else if(t<tm)e=seg(t,tsp+.2,tm,[104,-12],[84,30]);else if(t<tm+.24)e=seg(t,tm,tm+.24,[84,30],[80,33]);else e=seg(t,tm+.24,TH,[80,33],[34,12]);
 const[r,d,v]=e;let b;if(t<tg)b=[[4,r],[3,r-24],[2,r-48],[1,r-72],[0,r-96]];else if(t<tc)b=[[3,r],[2,r-24],[1,r-48],[0,r-72]];else if(t<tk)b=[[3,r],[1,t<tc+.3?80:77],[0,56]];else b=[[0,r]];return{r,d,v,b:b.map(([i,q])=>[i,Math.max(14,q)])}};
const hsh=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const BIT={};
function txt(g,s,x,y,z,c,ol,al=0){const b=T[s];if(!b)throw new Error('缺字 '+s);if(al)x-=b.w*z*al;x=Math.round(x);y=Math.round(y);const put=(ox,oy,col)=>{for(let j=0;j<b.h;j++)for(let i=0;i<b.w;i++)if(b.d[j*b.w+i])for(let v=0;v<z;v++)for(let u=0;u<z;u++)g.px(x+i*z+u+ox,y+j*z+v+oy,col,1)};if(ol){const w=z>2?2:1;for(let oy=-w;oy<=w;oy++)for(let ox=-w;ox<=w;ox++)if(ox||oy)put(ox,oy,ol)}put(0,0,c)}
function txtA(g,s,x,y,c){const b=T[s];for(let j=0;j<b.h;j++)for(let i=0;i<b.w;i++)if(b.d[j*b.w+i])g.px(x+i,y+j,c,0)}
const CAP=[[.9,TK[2]+.15,'飞出去：碰到谁，就挂谁'],[TK[3]-.1,TC-.02,'两只猫中间，夹着一条鲤鱼'],[TS+.05,tc-.02,'收线：越收越短，只能左右甩'],[tc+.02,tsp+.25,'鲤鱼成了，两只猫碰上，也成了！'],[tm-.12,TH-.05,'差一点！'],[TB+.05,END-.05,'没撮合成的，赖在你家门口']];
function num(g,n,x,y,z,c,ol){for(const ch of String(n)){const b=T[ch];txt(g,ch,x,y,z,c,ol);x+=(b.w-1)*z}}
function box(g,x,y,w,h,c,ol){for(let j=-1;j<=h;j++)for(let i=-1;i<=w;i++){const e=(i<0||j<0||i>=w||j>=h),co=(i<=0||i>=w-1)&&(j<=0||j>=h-1);if(e&&co)continue;g.px(x+i,y+j,e||co?ol:c,1)}}
const burst=(g,x,y,t,n,r0,r1,c)=>{const k=cl(t);if(k>=1)return;for(let i=0;i<n;i++){const a=i/n*2*PI+.2,ra=mix(r0,r1,out(k)),rb=mix(r0,r1,out(k*k));const w=k<.5?2:1;g.line(x+cos(a)*rb,y+sin(a)*rb*.9,x+cos(a)*ra,y+sin(a)*ra*.9,w,c,1)}};
// 静态光：两盏灯笼、月亮
const BASE=new Float32Array(W*H);const LAN=[[262,222],[322,222]];
let _f=null;const first=()=>{if(!_f){_f=Buffer.alloc(W*H*3);frame(0,_f)}return _f};
function frame(t,buf){const g=new G();const fr=Math.floor(t*25);let shx=0,shy=0;const lit=new Float32Array(W*H);
 const fl=Math.floor(t*5);const q0=1+.03*(hsh(fl)-.5),q1=1+.03*(hsh(fl+9)-.5);
 let amb=0;HT.forEach((h,i)=>{if(t>=h){const k=(t-h)/(.42+.16*i);if(k<1)amb=Math.max(amb,(1-k)*[.5,.78,1.15][i])}});
 for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){const a=1.16-Math.hypot(x-LAN[0][0],(y-LAN[0][1])*1.15)/(126*q0),b=1.16-Math.hypot(x-LAN[1][0],(y-LAN[1][1])*1.15)/(98*q1),m=1.1-Math.hypot(x-392,y-33)/44;lit[i]=Math.max(a,b,m,0)+amb}
 const glow=(x,y,r,v)=>{for(let j=Math.max(0,y-r|0);j<Math.min(H,y+r);j++)for(let i=Math.max(0,x-r|0);i<Math.min(W,x+r);i++){const d=Math.hypot(i-x,j-y)/r;if(d<1){const k=v*(1-d*d);if(k>lit[j*W+i])lit[j*W+i]=k}}};
 g.spr(A.bg,240,270,{});
 const dr=[];const add=(y,f)=>dr.push([y,f]);
 TREES.forEach(([n,x,y],i)=>add(y,()=>g.spr(A[n],x,y,{sx:1+.012*sin(t*1.5+i),rot:.014*sin(t*1.3+i*1.7)})));
 add(256,()=>g.spr(A.tree,190,256,{rot:.008*sin(t*1.1)}));add(259,()=>g.spr(A.booth,292,260,{}));
 add(259.5,()=>{const bx=270,by=244,bw=44,bh=15;for(let j=-1;j<=bh;j++)for(let i=-1;i<=bw;i++){const e=i<0||j<0||i>=bw||j>=bh,co=(i<0||i>=bw)&&(j<0||j>=bh);if(!co)g.px(bx+i,by+j,e?ID.ink:ID.dred,0)}txtA(g,'牵线处',bx+Math.round((bw-T['牵线处'].w)/2),by+1,ID.yel)});LAN.forEach(([x],i)=>add(260,()=>g.spr(A.lan,x,214,{ay:0,rot:.09*sin(t*1.9+i*1.3)})));
 // 走来走去的
 const mon=(k,x,y,seed,o={})=>{const w=t*5.5+seed*2.1,mv=sin(t*.55+seed)*7,dir=cos(t*.55+seed)>0;const s=Math.round(sin(w));add(y,()=>g.spr(A[o.f||`${k}0${s}`],x+(o.st?0:mv),y+(o.st?0:-Math.abs(sin(w))*1.5)+(o.dy||0),{sc:SC,flip:dir,...o}))};
 BY.forEach(([k,x,y,f],i)=>{const near=Math.hypot(x-352,y-120)<0;mon(k,x,y,i+3)});
 // 挂上之前
 HOOK.forEach((h,i)=>{if(t<TK[i])mon(h.k,h.x,h.y,i*1.7,{st:1,dy:-Math.abs(sin(t*5.5+i))*1.5,f:TK[i]-t<.22?`${h.k}_4`:undefined})});
 // 对象：先平常；露出要找它时跳一跳；撞上以后和伴儿一起蹦走
 const hung=k=>t>=TK[k];const hopPair=(k,x,y,u,hold)=>{if(u<0||u>=1.2)return;const f=u<hold?0:(u-hold)/(1.2-hold);const sq=u<hold?.78:1+.12*sin(f*14)*(1-f);const up=-34*4*f*(1-f)*.9;for(const q of [-1,1])add(y+1,()=>g.spr(A[`${k}_1`],x+q*(u<hold?10:12),y+up,{sc:SC*(f>.75?1-(f-.75)*3.4:1),sx:sq,sy:2-sq,flip:q<0,rot:u<hold?-q*.16:q*.1*sin(f*12)}))};
 for(const k in MATE){const m=MATE[k],h=k==='gourd'?tg:k==='carp'?tc:1e9,hot=hung(m.by);if(t<h){if(k==='rabbit'&&t>tm-.12){const f=cl((t-tm+.12)/.5);mon(k,m.x+f*46,m.y+f*8,3,{st:1,dy:-Math.abs(sin(f*PI*2))*13,f:t<tm+.5?'rabbit_4':undefined,flip:0});continue}mon(k,m.x,m.y,m.by,{st:1,dy:hot?-Math.abs(sin(t*9+m.by))*5:-Math.abs(sin(t*5+m.by))*1.5,flip:k==='carp',f:h-t<.13?`${k}_4`:hot?`${k}_1`:undefined})}else hopPair(k,m.x,m.y,t-h,.18)}
 hopPair('cat',CC[0],CC[1]+15,t-tk,.32);
 // 红线和串上的
 let pts=null,beads=[],needle=null;
 if(t<TS&&t>=0){const s=sfly(t);const hov=t>T1?[sin(t*7)*1.5,cos(t*5)*2]:[0,0];const end=at(s);const P=q=>{const u=s>0?q/s:0,a=at(q),k=.42*sin(PI*cl(u))*(s>120?1:s/120);return[mix(a[0],mix(HX,end[0],u),k)+hov[0]*u,mix(a[1],mix(HY,end[1],u),k)+hov[1]*u]};pts=[];for(let i=0;i<=46;i++)pts.push(P(s*i/46));needle=P(s);
   const n=TK.filter(k=>t>=k).length;for(let i=0;i<n;i++){let back0=0;for(let j=i;j<n;j++)back0+=j===i?0:25*out((t-TK[j])/.25);const q=P(Math.max(0,s-15-back0));beads.push({i,x:q[0],y:q[1],a:sin(t*15+i*2)*.34,pop:cl((t-TK[i])/.3)})}
   const need=[needle[0]-pts[44][0],needle[1]-pts[44][1]];needle=[...needle,Math.atan2(need[1],need[0])]}
 else if(t<TH){const st=cl((t-TS)/.16),R=rig(Math.max(TR,t));const wob=t<TR?sin((t-TS)*60)*5*(1-st):0;const pos=r=>{const q=r/R.r,lag=-R.v*.018*q*q*Math.min(1,R.r/90);return pol(r,R.d+lag+wob*q)};
   pts=[];for(let i=0;i<=30;i++)pts.push(pos(R.r*i/30));R.b.forEach(([i,r],j)=>{const q=pos(r);const sh=(t>=tc&&t<tk)?sin(t*70)*1:0;beads.push({i,x:q[0]+sh,y:q[1],a:-R.v*.0032+sin(t*17+i*2)*.2,pop:1,lead:1})});
   needle=[...pos(R.r),(R.d-90)*PI/180];
   if(t<TR+.35)burst(g,...pos(R.r),(t-TS)/.4,10,14,40,ID.white)}
 if(pts){pts.forEach(([x,y],i)=>{if(i%3===0)glow(x,y,20,.42)});const wear=t<TS?cl((t-1.8)/3.2):cl(.75-(t-TS)*.1);
   const seg=(w,c,dy)=>{for(let i=0;i<pts.length-1;i++)g.line(pts[i][0],pts[i][1]+dy,pts[i+1][0],pts[i+1][1]+dy,w,typeof c==='function'?c(i):c,1)};
   const jit=(wear>.45)?(fr%2?.6:-.6):0;seg(4,ID.ink,0);seg(2,i=>wear>.3&&hsh(i*3.7+Math.floor(t*8)*.0)<wear*.55?ID.white:ID.red,jit)}
 if(needle){glow(needle[0],needle[1],34,.95)}
 // 串着的画在线上面
 beads.sort((a,b)=>a.i-b.i).forEach(b=>{const k=HOOK[b.i].k;const s=SC*mix(1.35,1,out(b.pop));glow(b.x,b.y,24,.95);g.spr(A[`${k}_${b.lead&&t>TR?4:t>TS?4:(Math.floor(t*2+b.i)%3?4:2)}`],b.x,b.y+1,{sc:s,ay:.52,rot:b.a,top:1,flip:b.i%2})});
 if(needle&&t<TS){const [x,y,a]=needle;const c=cos(a),s=sin(a);for(const [w,col] of [[5,ID.ink],[2,ID.yel]])g.line(x-c*3,y-s*3,x+c*11,y+s*11,w,col,1);g.disc(x+c*13,y+s*13,1.2,ID.white,1)}
 // 小人
 {let n='man_idle',x=234,y=267,r=0;if(t>=TC-.05&&t<TH){n='man_pull';r=-.2+.05*sin(t*26);x+=-2+sin(t*26)}else if(t>=TH&&t<TB+.1){n='man_glad'}else if(t>=TB+.1)n='man_shock';add(268,()=>g.spr(A[n],x,y+(n==='man_glad'?-Math.abs(sin(t*10))*6:0),{sc:.8,rot:r,sy:1+.015*sin(t*3)}))}
 // 兔子到家
 if(t>=TH){const u=t-TH,f=cl(u/.6);const x=mix(262,338,f),y=mix(214,262,f)-Math.abs(sin(f*PI*1.5))*30*(1-f*.6);const face=t<TB+.15?3:2;const land=t>TB-.1?1:0;const h=land?-Math.max(0,sin((t-TB)*9))*(face===2?1.6:0):0;add(266,()=>g.spr(A[`rabbit_${face}`],x,y+h,{sc:.8,ay:land?1:.6,rot:land?0:f*7,sy:face===2?1+.03*sin(t*18):1}));}
 dr.sort((a,b)=>a[0]-b[0]).forEach(d=>d[1]());
 // 圈出能成的对象
 if(!(t>=TC&&t<TS))for(const k in MATE){const m=MATE[k],h=k==='gourd'?tg:k==='carp'?tc:tm-.12;if(hung(m.by)&&t<h){const r=21+sin(t*10+m.by)*1.5;g.ring(m.x,m.y-15,r+1,4,ID.ink,1,14,t*.35);g.ring(m.x,m.y-15,r,2,ID.yel,1,14,t*.35)}}
 // 挂上那一下
 TK.forEach((k,i)=>{const u=(t-k)/.34;if(u>=0&&u<1){const q=at(SK[i]);burst(g,q[0],q[1],u,8,8,26,ID.white);g.ring(q[0],q[1],6+u*20,2*(1-u)+.6,ID.yel,1)}});
 // 看一眼回家的路
 if(t>TP+.05&&t<TC){const u=(t-TP-.05)/.62;const wp=[[200,46],[163,24],[104,-24],[84,42],[40,14]];for(let i=0;i<52;i++){if(i/52>u)break;const v=i/52*4,j=Math.min(3,Math.floor(v)),f=v-j;const [x,y]=pol(mix(wp[j][0],wp[j+1][0],f),mix(wp[j][1],wp[j+1][1],ez(f)));if(i%2===0){g.disc(x,y,2,ID.ink,1);g.disc(x,y,1.1,ID.white,1)}}
   ['gourd','carp'].forEach((k,i)=>{if(u>(i+1)*.25){const m=MATE[k],z=back((u-(i+1)*.25)/.2);txt(g,['×2','×3'][i],m.x,m.y-46-z*3,1,ID.yel,ID.ink,.5)}})}
 // 撞上：放射线、倍数、铜钱
 const AT=[MATE.gourd,MATE.carp,{x:CC[0],y:CC[1]+15}];HT.forEach((h,i)=>{const u=t-h,m=AT[i];if(u<0||u>1.25||(i===1&&t>tk+.1&&u>.95))return;const x=m.x,y=m.y-15;if(u<.09)g.disc(x,y,26+i*6,ID.white,1);burst(g,x,y,(u-.04)/.42,12+i*4,20,58+i*20,ID.yel);burst(g,x,y,(u-.08)/.46,12+i*4,14,42+i*16,ID.red);
   if(u<.12+i*.05){shx+=(hsh(fr)-.5)*(5+i*3);shy+=(hsh(fr+5)-.5)*(5+i*3)}
   const n=10+i*8;for(let c=0;c<n;c++){const a=hsh(c+i*40)*2*PI,v=46+hsh(c*3+i)*70+i*18,w=u-.06;if(w<0||w>1.1)continue;const X=x+cos(a)*v*w,Y=y+sin(a)*v*w*.7-60*w+150*w*w;const sp=Math.abs(cos(w*13+c));if(c%3===2){g.px(X,Y,ID.red,1);g.px(X+1,Y,ID.red,1);g.px(X,Y+1,ID.pink,1);g.px(X+1,Y+1,ID.red,1);continue}g.spr(A.coin,X,Y,{sc:.72,sx:Math.max(.25,sp),ay:.5,top:1,off:0})}
   const z=u<.12?6-Math.floor(u*22):4+(i===2?1:0);if(u<.95){const zz=(.82+i*.16)*(u<.1?1.7-u*7:u>.75?1-(u-.75)*3:1);g.spr(A[['x2','x3','x4'][i]],x+[42,-44,46][i],y-[26,30,20][i]-u*12,{sc:Math.max(.2,zz),top:1,ay:.5,rot:[1,-1,1][i]*.12,off:1.4,inkT:.45})}});
 // 左上角：星星和喜钱
 const lost=false;const got=[0,20,50,90],gi=HT.filter(h=>t>=h).length;let mon2=gi?mix(got[gi-1],got[gi],out((t-HT[gi-1])/.5)):0;
 box(g,6,6,104,34,ID.dred,ID.ink);for(let i=0;i<5;i++){const br=i===4&&lost;const u=t-TB-.95;if(br){if(u<.8)g.spr(A.star,18+i*20+u*10,24+u*u*70,{top:1,rot:u*6,ay:.6,sc:1,off:0});g.spr(A.star,18+i*20,23,{top:1,off:0,tint:ID.ind,sc:.9,ay:.95})}else g.spr(A.star,18+i*20,23,{top:1,off:0,sc:.9*(lost&&u<.3?1+.2*sin(u*20):1),ay:.95})}
 txt(g,'喜钱',12,25,1,ID.white,0);num(g,Math.round(mon2),40,25,1,ID.yel,0);
 // 差评
 if(t>TB+.3){const u=back((t-TB-.3)/.28);const w=Math.round(146*cl(u,.1,1.04)),h=Math.round(47*cl(u,.1,1.04)),x=Math.round(322-w*.35),y=Math.round(207-h);box(g,x,y,w,h,ID.white,ID.ink);for(let i=0;i<7;i++){for(let k=0;k<7-i;k++)g.px(336+k,207+i,ID.white,1);g.px(335,207+i,ID.ink,1);g.px(336+7-i,207+i,ID.ink,1)}
   if(u>.95&&t>TB+.55){txt(g,'差评我写好了。',x+7,y+3,1,ID.ink,0);for(let i=0;i<5;i++)g.spr(A.star,x+98+i*9,y+17,{top:1,off:0,sc:.55,tint:i?ID.stone:0});if(t>TB+1)txt(g,'下一趟再没有，我就发。',x+7,y+22,1,ID.red,0)}}
 for(const [a,b,c] of CAP)if(t>=a&&t<b){const w=T[c].w+14,u=out((t-a)/.2);box(g,Math.round(240-w/2),Math.round(-20+u*26),w,17,ID.white,ID.ink);txt(g,c,Math.round(240-w/2)+7,Math.round(-18+u*26),1,ID.ink,0)}
 txt(g,'概念动画，还不是游戏',W-6,H-15,1,ID.white,ID.ink,1);
 // 特写：收！
 if(t>=TC&&t<TS+.06){const u=(t-TC)/.16,o=(t-(TS-.1))/.16;const xo=t<TS-.1?mix(-520,0,out(u)):mix(0,560,cl(o)**2);for(let y=62;y<208;y++){const sk=(135-y)*.34;for(let x=0;x<W;x++){const X=x-xo-sk;if(X<-40||X>W+40)continue;const e=y<66||y>203;const st=hsh(Math.floor(y/3)*7.3)*W*1.6;const ln=((X+t*900*(.6+hsh(Math.floor(y/3)))+st)%260)<26+hsh(Math.floor(y/3)*3.1)*40;g.px(x,y,e?ID.ink:ln?(hsh(Math.floor(y/3))>.5?ID.org:ID.dred):ID.red,1)}}
   const sh=sin(t*50)*1.5;g.spr(A.man_pull,150+xo+sh,214,{sc:2.7,top:1,rot:-.13,off:2,inkT:.4});const z=t<TC+.22?2.1-(t-TC)*3:1.44;g.spr(A.shou,340+xo-sh,135,{sc:z,top:1,ay:.5,rot:.07,off:2.4,inkT:.45})}
 // 开头和结尾：网点淡入淡出
 const fd=t>END-.4?(t-(END-.4))/.4:0;const F0=fd?first():null;
 const tmp=Buffer.alloc(W*H*3);g.out((x,y)=>lit[y*W+x],tmp);
 const B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];shx=Math.round(shx);shy=Math.round(shy);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const sx=cl(x+shx,0,W-1),sy=cl(y+shy,0,H-1),i=(y*W+x)*3,j=(sy*W+sx)*3;if(fd&&(B[(y&3)*4+(x&3)]+.5)/16<fd){buf[i]=F0[i];buf[i+1]=F0[i+1];buf[i+2]=F0[i+2];continue}buf[i]=tmp[j];buf[i+1]=tmp[j+1];buf[i+2]=tmp[j+2]}
}
module.exports={frame,END,W,H,TK,HT,TH,TB,TC,TS,TR};
if(require.main===module){const fs=require('fs'),cp=require('child_process');const ts=process.argv.slice(2).map(Number);console.log(JSON.stringify({TK,HT,tm,TH,TB,END,TS}));const fs2=[];for(const t of ts){const b=Buffer.alloc(W*H*3);frame(t,b);const f=`f_${t}.ppm`;fs.writeFileSync(f,Buffer.concat([Buffer.from(`P6 ${W} ${H} 255\n`),b]));fs2.push(f)}cp.execSync(`montage ${fs2.join(' ')} -tile 3x -geometry +4+4 -background '#111' mon.png`)}
