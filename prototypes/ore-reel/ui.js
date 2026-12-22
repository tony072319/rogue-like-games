// 画面、操作、声音。规则都在 core.js。
{
const C=Core,$=s=>document.querySelector(s),VW=432,TS=48,TAU=Math.PI*2,KEY='ore-reel-v1',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b=0)=>b+Math.random()*(a-b),pick=a=>a[Math.random()*a.length|0],out3=t=>1-(1-t)**3;
const cv=$('#cv'),cx=cv.getContext('2d');let VH=520,[buf,g]=mk(VW,VH),K=1;
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;return [c,x]}
let S=null,T=0,busy=false,speed=1,rush=1;
let store={mute:false,best:0,runs:0,wins:0};try{Object.assign(store,JSON.parse(localStorage.getItem(KEY+'-meta')||'{}'))}catch(e){}
let snap=null;const keep=()=>{snap=S&&S.phase!='end'&&S.phase!='title'?JSON.stringify(S):null;try{localStorage.setItem(KEY+'-meta',JSON.stringify(store));if(S&&S.phase!='end')localStorage.setItem(KEY,JSON.stringify(S));else localStorage.removeItem(KEY)}catch(e){}};

/* ---------- 素材 ---------- */
const IMG={},names=['ore','relic','hero','bat','rap','tur','boss','hut','grass','ladder','tile','cave','sky','crumb','boom','ring','wood','club'];
const load=n=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{IMG[n]=i;ok()};i.onerror=()=>no(new Error(n));i.src='assets/'+n+'.png'});
const white={};function whiteOf(n){if(!white[n]){const i=IMG[n],[c,x]=mk(i.width,i.height);x.drawImage(i,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);white[n]=c}return white[n]}
function spr(n,w,h,i,x,y,o={}){const m=IMG[n],k=m.width/w|0,sx=i%k*w,sy=(i/k|0)*h;x=Math.round(x);y=Math.round(y);g.save();if(o.a!=null)g.globalAlpha=o.a;const s=o.s||1;if(o.f){g.translate(x+w*s,y);g.scale(-1,1);x=y=0}g.drawImage(o.w?whiteOf(n):m,sx,sy,w,h,x,y,w*s,h*s);g.restore()}
const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const icon=(k,x,y,o)=>spr('ore',34,34,k==C.CHEST?7:k,x-17,y-17,o);
let tc=new Map;
function txt(s,x,y,c='#fff1cf',z=12,o={}){s=String(s);const k=s+c+z+(o.o??1);let v=tc.get(k);if(!v){if(tc.size>500)tc=new Map;const f=z+'px fp12,sans-serif';let [a,b]=mk(8,8);b.font=f;const w=Math.ceil(b.measureText(s).width)+6;[a,b]=mk(w,z+8);b.font=f;b.textBaseline='alphabetic';b.fillStyle='#170d12';const u=z>30?3:z>20?2:1,Y=Math.round(z*.86)+3;if(o.o!==0)for(let i=-u;i<=u;i++)for(let j=-u;j<=u;j++)b.fillText(s,3+i,Y+j);b.fillStyle=c;b.fillText(s,3,Y);v=a;tc.set(k,v)}
 const q=o.k||1,W=v.width*q,H=v.height*q;g.save();if(o.a!=null)g.globalAlpha=clamp(o.a);g.drawImage(v,Math.round(o.l?x:x-W/2),Math.round(y-H/2),Math.round(W),Math.round(H));g.restore()}
const glow={};function light(x,y,r,c,a=1){const k=c+r;if(!glow[k]){const [v,q]=mk(r*2,r*2),e=q.createRadialGradient(r,r,0,r,r,r);e.addColorStop(0,c);e.addColorStop(1,c+'00');q.fillStyle=e;q.fillRect(0,0,r*2,r*2);glow[k]=v}g.save();g.globalCompositeOperation='lighter';g.globalAlpha=a;g.drawImage(glow[k],Math.round(x-r),Math.round(y-r));g.restore()}

/* ---------- 声音 ---------- */
let AC=null,bus=null;const wake=()=>{if(!AC)try{AC=new (window.AudioContext||window.webkitAudioContext);bus=AC.createDynamicsCompressor();bus.connect(AC.destination)}catch(e){}if(AC&&AC.state=='suspended')AC.resume().catch(()=>{})};
function beep(f,d=.08,t='square',v=.05,to=f,w=0){if(!AC||store.mute)return;const o=AC.createOscillator(),a=AC.createGain(),n=AC.currentTime+w;o.type=t;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),n+d);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(a).connect(bus);o.start(n);o.stop(n+d)}
let nb=null;function hiss(d=.1,v=.12,f=900,w=0){if(!AC||store.mute)return;if(!nb){nb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=AC.createBufferSource(),q=AC.createBiquadFilter(),a=AC.createGain(),n=AC.currentTime+w;s.buffer=nb;q.type='lowpass';q.frequency.value=f;a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.0001,n+d);s.connect(q).connect(a).connect(bus);s.start(n,Math.random()*.5);s.stop(n+d)}
const snd={step:()=>hiss(.04,.05,700),dig:h=>{hiss(.09,.2,500+h*500);beep(150-h*20,.06,'triangle',.12,70)},got:k=>[0,4,7].forEach((n,i)=>beep(440*2**((n+k*2)/12),.09,'square',.045,undefined,i*.05)),no:()=>beep(130,.14,'sawtooth',.06,90),tick:()=>beep(900,.02,'square',.018),stop:i=>{beep(200+i*60,.07,'triangle',.16,110);hiss(.04,.1,1800)},jack:()=>[0,4,7,12,16,19].forEach((n,i)=>beep(523*2**(n/12),.13,'square',.055,undefined,i*.06)),shoot:i=>beep(500+i*35,.07,'square',.035,220),hit:()=>hiss(.06,.13,1500),boom:()=>{hiss(.35,.35,700);beep(110,.3,'triangle',.2,35)},coin:()=>{beep(988,.05,'square',.03);beep(1319,.12,'square',.03,undefined,.05)},bell:()=>[0,.32].forEach(w=>{beep(392,.7,'triangle',.16,388,w);beep(784,.4,'sine',.06,780,w)}),bite:()=>{hiss(.2,.3,400);beep(90,.25,'sawtooth',.12,45)},win:()=>[0,4,7,12,7,12,16].forEach((n,i)=>beep(392*2**(n/12),.18,'square',.06,undefined,i*.11)),lose:()=>[7,5,3,0].forEach((n,i)=>beep(196*2**(n/12),.3,'triangle',.14,undefined,i*.2)),ui:()=>beep(620,.04,'square',.03),lock:()=>beep(760,.05,'square',.04,980)};

/* ---------- 时间和特效 ---------- */
let q=[],fx=[],ps=[],shk=0,red=0;
const wait=s=>new Promise(r=>q.push([T+s,r]));
const add=(life,draw,o={})=>fx.push({t:0,life,draw,...o});
const num=(x,y,s,c,z=24,o={})=>{const vx=rnd(-16,16);add(o.d||.75,(t,k)=>txt(s,x+vx*t,y-(o.v||34)*out3(k),c,z,{a:k>.7?(1-k)/.3:1,k:k<.12?1.5-k*4:1}),o)};
const dust=(x,y,n,cs,o={})=>{for(let i=0;i<n;i++){const a=rnd(TAU),v=rnd(o.v||110,20);ps.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(o.up||30),l:rnd(.6,.2),t:0,c:pick(cs),z:pick([2,2,3,4]),w:o.w})}};
const DIRT=[[],['#a2744a','#7d5434','#c79a6a'],['#8a3a17','#b85a1c','#5c2210'],['#6d4f94','#8fa3d8','#4b2f6b']];

/* ---------- 白天 ---------- */
const H0={x:0,y:0,f:false,an:'idle',at:0};let cam=0,fog=[],hov=null,plan=null,camSnap=true;
const px=x=>x*TS+TS/2,py=y=>(y+1)*TS; // 脚底位置
function heroFrame(){const t=T-H0.at;if(H0.an=='walk')return 6+(T*14|0)%6;if(H0.an=='dig')return [22,23,24,25][clamp(t/.05|0,0,3)];if(H0.an=='climb')return 33+(T*10|0)%4;if(H0.an=='cheer')return 26+(T*8|0)%2;return (T*6|0)%6}
function sky(y,night){const m=IMG.sky,h=m.height,w=m.width;let o=y-h+46;g.drawImage(m,-24,Math.round(o));if(o>0)box(0,0,VW,o+1,'#79dcff');
 if(night>0){g.save();g.globalCompositeOperation='multiply';g.globalAlpha=1;const a=[255,255,255],b=[255,150,84],c=[62,52,128],u=night<1?a.map((v,i)=>lerp(v,b[i],night)):b.map((v,i)=>lerp(v,c[i],clamp(night-1)));g.fillStyle=`rgb(${u.map(v=>v|0)})`;g.fillRect(-24,-24,VW+48,y+74);g.restore();
  if(night>1.4)for(let i=0;i<26;i++){const X=(i*97)%VW,Y=(i*53)%Math.max(60,y-90);if(Math.sin(T*2+i)>-.6)box(X,Y,i%5?1:2,i%5?1:2,'#fff6d8')}}}
const tileAt=(x,y)=>x<0||x>=C.W||y>=C.H?false:y<0?true:!!S.dug[C.at(x,y)];
function drawDay(){
 const hx=H0.x,hy=H0.y,goal=clamp(hy-VH*.52,-VH*.42,C.H*TS+20-VH);cam=camSnap?goal:lerp(cam,goal,.12);camSnap=false;const c=Math.round(cam),nt=C.dusk(S.step),day=clamp(S.step/26)*.55+clamp((S.step-26)/18)*.45+clamp((S.step-44)/14);
 box(-12,-12,VW+24,VH+24,'#160e14');
 if(c<0){sky(-c,day);g.drawImage(IMG.hut,px(C.HX)-141,-c-126);if(day>.8)light(px(C.HX)-62,-c-82,40,'#ffb030',.5)}
 const y0=Math.max(0,c/TS|0),y1=Math.min(C.H-1,(c+VH)/TS|0);
 for(let y=y0;y<=y1;y++)for(let x=0;x<C.W;x++){const i=C.at(x,y),X=x*TS,Y=y*TS-c,o=S.ore[i],se=S.seen[i];
  if(S.dug[i]){g.drawImage(IMG.cave,(x%5)*TS,(y%5)*TS,TS,TS,X,Y,TS,TS);if(y&&!S.dug[C.at(x,y-1)])box(X,Y,TS,5,'#170d1299');if(tileAt(x,y-1))g.drawImage(IMG.ladder,0,2,32,48,X+8,Y,32,48);if(o>=0)icon(o,X+24,Y+28+Math.sin(T*4+x)*2)}
  else{const k=(tileAt(x,y-1)?1:0)|(x<C.W-1&&tileAt(x+1,y)?2:0)|(y<C.H-1&&tileAt(x,y+1)?4:0)|(x&&tileAt(x-1,y)?8:0);g.drawImage(IMG.tile,k*TS,(S.hard[i]-1)*TS,TS,TS,X,Y,TS,TS);if(o>=0&&se==1){box(X+9,Y+34,30,5,'#170d1266');icon(o,X+24,Y+24)}}
  const f=se==1?0:se==2?.52:.8;fog[i]=fog[i]==null?f:lerp(fog[i],f,.12);if(fog[i]>.02){g.globalAlpha=fog[i];box(X,Y,TS,TS,'#160e1c');g.globalAlpha=1}
  if(!S.dug[i]&&o>=0&&se==2){const w=.5+.5*Math.sin(T*3+i*1.7),r=o==C.CHEST?'#ffd34a':'#fff';txt('?',X+24,Y+24,r,24,{a:.35+.65*w})}}
 for(let x=-20;x<VW;x+=88)if(c<20)g.drawImage(IMG.grass,x,-c-13);
 if(plan&&plan.p.length){plan.p.forEach(([x,y],i)=>{const X=px(x),Y=y*TS+24-c,l=i==plan.p.length-1;box(X-3,Y-3,6,6,'#fff6d8');if(l){g.strokeStyle='#fff6d8';g.lineWidth=2;g.strokeRect(x*TS+3,y*TS-c+3,TS-6,TS-6);txt(plan.c+' 步',clamp(X,30,VW-30),y*TS-c-14,'#fff6d8',24)}})}
 light(hx,hy-24-c,C.has(S,'lamp')?150:100,'#ffb560',.2);
 const F=heroFrame();spr('hero',107,71,F,hx-(H0.f?59:48),hy-65-c,{f:H0.f});
}
/* ---------- 晚上 ---------- */
let V=[],reel=null,shown=null,total=null,hurt=0;
// 屏幕够高时机器用两倍图标
let Z=2,CELL=78;const size=()=>{Z=VH>=430?2:1;CELL=Z==2?78:56};
const MY=()=>VH-CELL*3-22,GY=()=>MY()-14,MX=()=>VW/2-CELL*1.5-10,cellX=i=>MX()+(i%3+.5)*CELL,cellY=i=>MY()+11+((i/3|0)+.5)*CELL;
const spot=(e,n)=>e.t=='boss'?[205+e.pos*42,GY()]:e.t=='bat'?[165+e.pos*48+(n*17)%46,GY()-26-(n*31)%84]:[166+e.pos*47+(n%3)*16,GY()+[0,8,-7][n%3]];
function stage(){const c={};V=S.night.es.filter(e=>e.hp>0).map(e=>{const n=c[e.pos+e.t]=(c[e.pos+e.t]??-1)+1,[x,y]=spot(e,n);return {...e,n,x,y,tx:x,ty:y,fl:0,ph:rnd(9)}})}
const stageCheck=()=>{if(!V.length)stage()};
function restage(){const c={};for(const v of V){const e=S.night.es.find(o=>o.id==v.id);if(!e||v.dead)continue;v.pos=e.pos;const n=c[v.pos+v.t]=(c[v.pos+v.t]??-1)+1;[v.tx,v.ty]=spot(v,n)}}
const A={bat:[51,57,[0,1,3,4],25,50,44],rap:[80,62,[6,7,8,9,10],38,60,46],tur:[60,38,[6,7,8,9,10],30,36,34],boss:[151,105,[7,8,9,10,11,12,13],72,99,74]},BITE={bat:[5,6],rap:[11,12],tur:[8,9],boss:[14,16]};
function drawMon(v){const [w,h,fr,ox,oy,lh]=A[v.t],mv=Math.abs(v.tx-v.x)>1,f=fr[(T*(mv?10:5)+v.ph|0)%fr.length],flip=v.t=='rap',bob=v.t=='bat'?Math.sin(T*5+v.ph)*4:0,x=v.x-(flip?w-ox:ox),y=v.y-oy+bob-(v.jump||0);
 if(v.t!='bat')box(v.x-16,v.y-2,32,4,'#170d1255');spr(v.t,w,h,v.bt>0?BITE[v.t][v.bt>.16?0:1]:mv||v.t=='bat'?f:(T*4+v.ph|0)%(v.t=='boss'?6:5),x,y,{f:flip,w:v.fl>0});
 const X=v.x+(v.t=='rap'?-8:0),Y=v.y-lh+bob-7,cy=v.y-lh/2+bob;if(v.x<VW-6){if(v.t!='boss'&&v.hp<v.mx){box(X-13,Y-3,26,7,'#170d12');box(X-11,Y-1,22,3,'#5a1a18');box(X-11,Y-1,22*v.hp/v.mx,3,'#ff6a4a')}}}
function cross(v){if(v.x>VW-6)return;const X=v.x+(v.t=='rap'?-8:0),y=v.y-A[v.t][5]/2,z=v.t=='bat'?6:v.t=='boss'?16:8;for(const [c,l] of [['#170d12',6],['#ff4a2e',3]]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(X-z,y-z);g.lineTo(X+z,y+z);g.moveTo(X+z,y-z);g.lineTo(X-z,y+z);g.stroke()}}
function drawNight(){
 const N=S.night,gy=GY();box(-12,-12,VW+24,VH+24,'#160e14');sky(gy,2);if(V.some(v=>v.t=='boss'&&!v.dead))light(330,gy-60,150,'#ff3a1e',.18+.05*Math.sin(T*3));
 g.drawImage(IMG.hut,-70+Math.round(hurt>0?rnd(-3,3):0),gy-126);light(8,gy-82,46,'#ffb030',.55+.06*Math.sin(T*7));
 for(let y=0;gy+y*TS<VH;y++)for(let x=0;x<C.W;x++)g.drawImage(IMG.tile,(y?0:1)*TS,0,TS,TS,x*TS,gy+y*TS,TS,TS);for(let x=-20;x<VW;x+=88)g.drawImage(IMG.grass,x,gy-13);
 box(0,gy+16,VW,VH-gy-16,'#160e1c66');
 const pv=shown&&!busy?shown:null;for(const v of [...V].sort((a,b)=>a.y-b.y||b.x-a.x))if(!v.dead)drawMon(v);if(pv)for(const v of V)if(pv.dead.has(v.id))cross(v);
 const far=V.filter(v=>!v.dead&&v.x>VW-4&&v.t!='boss').length;if(far&&gy>190)txt('后面 +'+far,VW-60,gy-178,'#ffb438',24);
 const B=V.find(v=>v.t=='boss'&&!v.dead);if(B){const X=clamp(B.x-10,60,VW-62),Y=gy-94;box(X-53,Y-5,106,11,'#170d12');box(X-51,Y-3,102,7,'#5a1a18');box(X-51,Y-3,102*B.hp/B.mx,7,'#ff5a3a');txt(B.hp,X,Y-15,'#fff1cf',24)}
 // 机器
 const mx=MX()-14,my=MY(),mw=CELL*3+28,mh=CELL*3+18;box(mx-3,my-3,mw+6,mh+6,'#170d12');for(let y=0;y<mh;y+=54)for(let x=0;x<mw;x+=60)g.drawImage(IMG.wood,2,4,Math.min(60,mw-x),Math.min(54,mh-y),mx+x,my+y,Math.min(60,mw-x),Math.min(54,mh-y));box(mx,my,mw,3,'#ffb35c');box(mx,my+mh-4,mw,4,'#7a3a1e');
 for(let i=0,n=mh/24|0;i<n;i++){const on=(T*6+i|0)%3==0||total&&total.hot;box(mx+5,my+12+i*24,5,5,on?'#ffe07a':'#7a3a1e');box(mx+mw-10,my+12+i*24,5,5,on?'#ffe07a':'#7a3a1e')}
 const lv=reel?clamp((T-reel.t0)/.18)*(1-clamp((T-reel.t0-.2)/.4)):0;g.save();g.translate(mx+mw+28,my+mh/2+10);box(-10,-8,20,62,'#170d12');box(-6,-4,12,54,'#7c4229');g.rotate(.15+lv*1.5);g.drawImage(IMG.club,-18,-76,36,74);g.restore();
 const e=CELL/2-3;
 for(let i=0;i<9;i++){const X=cellX(i),Y=cellY(i),lk=N.lock[i]&&!busy||reel&&reel.lock[i],w=shown&&!reel&&shown.sc.win.some(r=>r.includes(i));
  box(X-e-1,Y-e-1,e*2+2,e*2+2,'#5a2a18');box(X-e,Y-e,e*2,e*2,lk?'#ffb438':w?(Math.sin(T*9)>0?'#ff7a3a':'#ffd34a'):'#fff6e6');box(X-e+4,Y-e+4,e*2-8,e*2-8,'#241017');box(X-e+4,Y-e+8,e*2-8,e*2-12,lk?'#6a3a1c':'#4b2519');
  if(reel&&!reel.lock[i]&&T<reel.stop[i%3]){g.save();g.beginPath();g.rect(X-e+4,Y-e+4,e*2-8,e*2-8);g.clip();const h=CELL-4,o=(T*760+i*31)%h;for(let j=-1;j<2;j++){const k=reel.pool[(Math.floor((T*760+i*31)/h)*7+i*5-j*3+9999)%reel.pool.length];if(k>=0)spr('ore',34,34,k,X-17*Z,Y+j*h+o-17*Z,{s:Z,a:.85})}g.restore()}
  else{const k=N.g?N.g[i]:-1,b=w?Math.abs(Math.sin(T*7+i))*4:0;if(k>=0&&!fired[i]){spr('ore',34,34,k,X-17*Z,Y-17*Z-3-b,{s:Z});if(!reel&&shown){const v=shown.sc.d[i],m=shown.sc.m[i]>1;txt(v,X+e-(v>99?22:v>9?17:12),Y+e-14,w?'#ff9a5c':m?'#ffd34a':'#fff1cf',Z==2?24:12)}}if(lk&&!reel){box(X-e,Y-e,18,18,'#ffb438');txt('锁',X-e+9,Y-e+9,'#3a1c0c',12,{o:0})}}}
 if(total){const k=total.t<.1?1.5-total.t*5:1;txt(total.n,VW/2+40,Math.max(34,GY()-150),total.hot?'#ff8a3a':'#fff1cf',48,{k})}
}
let fired=[];
const measure=()=>{shown={...C.preview(S),...simulate()}}; // 这一炮会打出什么
function simulate(){const c=JSON.parse(JSON.stringify(S)),a=C.live(c.night).map(e=>e.id);const r=C.fire(c),d=new Set;r.ev.forEach(e=>e.hits.forEach(h=>h.kill&&d.add(h.id)));return {dead:new Set(a.filter(i=>d.has(i))),bite:r.bite.reduce((q,b)=>q+b.dm,0)}}

/* ---------- 主循环 ---------- */
function frame(dt){T+=dt;for(let i=q.length;i--;)if(q[i][0]<=T)q.splice(i,1)[0][1]();
 fx=fx.filter(f=>(f.t+=dt)<f.life);ps=ps.filter(p=>{p.vy+=320*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;return (p.t+=dt)<p.l});shk=Math.max(0,shk-dt*26);red=Math.max(0,red-dt*2.5);hurt=Math.max(0,hurt-dt);if(total)total.t+=dt;
 for(const v of V){v.fl=Math.max(0,v.fl-dt);v.bt=Math.max(0,(v.bt||0)-dt);v.x=lerp(v.x,v.tx,clamp(dt*9));v.y=lerp(v.y,v.ty,clamp(dt*9))}
 g.setTransform(1,0,0,1,0,0);if(shk>0&&!calm)g.translate(Math.round(rnd(-shk,shk)),Math.round(rnd(-shk,shk)));
 const night=S&&(S.phase=='night'||nightView);if(!S)return;night&&S.night?drawNight():drawDay();const c=night?0:Math.round(cam);
 g.save();g.translate(0,-c);for(const p of ps)box(p.x,p.y,p.z,p.z,p.c);g.restore();for(const f of fx){g.save();if(!f.ui&&!night)g.translate(0,-c);f.draw(f.t,f.t/f.life);g.restore()}
 g.setTransform(1,0,0,1,0,0);if(red>0){g.globalAlpha=red*.4;box(0,0,VW,VH,'#ff2a10');g.globalAlpha=1}
 cx.imageSmoothingEnabled=false;cx.drawImage(buf,0,0,cv.width,cv.height)}
let nightView=false,last=0;const loop=t=>{const d=Math.min(.05,(t-last)/1000||0)*speed*rush;last=t;frame(d);requestAnimationFrame(loop)};
function fit(){const r=$('#view').getBoundingClientRect(),d=devicePixelRatio||1;if(!r.width||!r.height)return;const u=clamp(r.width/22.5,13,22),n=Math.max(1,Math.round(u*d/12))*12/d;document.documentElement.style.setProperty('--px',(n/u>1.13||n/u<.86?u:n)+'px'); // 像素字体取整数倍才清楚，差太多就用目标字号
 VH=clamp(Math.round(VW*r.height/r.width),340,760);K=clamp(Math.ceil(r.width*d/VW-.05),1,4);cv.width=VW*K;cv.height=VH*K;size();[buf,g]=mk(VW,VH);camSnap=true;if(S&&S.night&&V.length){restage();for(const v of V)v.y=v.ty}} // 画面高度变了，怪物跟着地面走

/* ---------- 界面 ---------- */
const o=(k,c='')=>`<i class="o ${c}" style="--i:${k==C.CHEST?7:k}"></i>`,RK=Object.keys(C.RELIC),ro=(r,c='')=>`<i class="r o ${c}" style="--i:${RK.indexOf(r)};background-image:url(assets/relic.png)"></i>`,CI={rap:0,bat:1,tur:2,boss:3};
const mons=h=>Object.entries(h).filter(e=>e[1]).map(([t,n])=>`<span class="ch"><i class="mon" style="--i:${CI[t]}"></i>×${n}</span>`).join('');
let tipT='';const tip=s=>{if(s!==tipT){tipT=s;$('#tip').textContent=s}$('#tip').className=S&&S.phase=='night'?'up':''};
const gold=n=>`<i class="o s" style="--i:9"></i> ${n}`;
const foes=()=>{const c={};V.forEach(v=>{if(!v.dead&&v.hp>0)(c[v.t]=c[v.t]||[]).push(v)});return ['rap','bat','tur','boss'].filter(t=>c[t]).map(t=>`<span class="ch"><i class="mon" style="--i:${CI[t]}"></i>${t=='boss'?'':'×'+c[t].length}<span class="dim">血${Math.max(...c[t].map(v=>t=='boss'?v.hp:v.mx))}${c[t][0].ar?' 甲'+c[t][0].ar:''}</span></span>`).join('')};
function hud(){if(!S){$('#hud').innerHTML=$('#dock').innerHTML='';return}
 const cap=C.cap(S),d=S.phase!='night'&&!nightView,a=Math.min(26,cap),b=Math.min(44,cap)-a,c=cap-a-b;
 $('#hud').innerHTML=`<div class="row"><span>第<b>${S.day}</b>/3${d?'天':'晚'}</span><span>墙 <b ${S.hp<=10?'class="bad"':''}>${Math.max(0,S.hp)}</b></span><span><b>${gold(S.coin)}</b></span><span class="sp"></span><button id="bp">机器 ${S.pool.length}</button><button id="bm" class="${store.mute?'off':''}" aria-pressed="${!store.mute}" aria-label="声音">♪</button></div>`+
 (d?`<div id="bar" role="img" aria-label="今天用了 ${S.step} 步，最多 ${cap} 步"><i style="width:${a/cap*100}%"></i><i style="width:${b/cap*100}%"></i><i style="width:${c/cap*100}%"></i><span id="cur" style="width:${(1-Math.min(1,S.step/cap))*100}%"></span></div>
 <div class="row"><span class="ch">今晚 ${mons(C.horde(S))}</span><span class="sp"></span>${S.day<3?`<span class="ch dim">明晚 ${mons(Object.fromEntries(Object.keys(C.horde(S,S.day+1,9)).map(t=>[t,1]))).replace(/×1/g,'')}</span>`:''}</div>`
 :`<div class="row" style="margin:9px 0 3px">${foes()}</div>`);
 $('#bp').onclick=()=>panelPool();$('#bm').onclick=()=>{store.mute=!store.mute;keep();hud()};
 $('#rel').innerHTML=S.rel.map(r=>ro(r)).join('');dock()}
function dock(){const D=$('#dock');if(!S||!nightView&&(S.phase=='relic'||S.phase=='end')){D.innerHTML='';return}
 if(S.phase=='night'||nightView){const p=shown,n=S.night;D.innerHTML=`<div class="row"><span>${p&&!busy?`这一炮 <b style="color:var(--sun);font-weight:400">${p.tot}</b> 点，${p.left?`打死 ${p.dead.size} 只`:'<span class="good">全部打光！</span>'}`:'……'}</span><span class="sp"></span>${p&&!busy&&p.bite?`<span class="bad">墙会掉 ${p.bite}</span>`:''}</div><div class="row"><button id="b1" ${busy||!n||n.rolls<1||n.lock.every(x=>x)?'disabled':''}>重转（今晚剩 ${n?n.rolls:0}）</button><button id="b2" class="${busy?'':'hot'}">${busy?'快进':'开火！'}</button></div>`;$('#b1').onclick=respin;$('#b2').onclick=()=>busy?rush=4:shoot();return}
 const M=C.bagMax(S);let s='',u=0;S.bag.forEach((k,i)=>{s+=`<button data-i="${i}" aria-label="扔下${k==C.CHEST?'箱子':C.ORE[k].n}">${o(k)}</button>`;u++;if(k==C.CHEST){s+=`<span class="slot dim">占</span>`;u++}});for(;u<M;u++)s+='<span class="slot"></span>';
 const at=C.home(S),hc=at?0:C.homeCost(S),left=C.cap(S)-S.step;D.innerHTML=`<div class="bag"><span class="dim">背包</span>${s}</div><div class="row">${at?`<button id="b1" class="${S.step>=26?'hot':''}" ${busy||S.day==1&&!S.stat.steps?'disabled':''}>敲钟，天黑</button>`:`<button id="b1" class="${left-hc<8?'hot':'go'}">回家（${hc} 步，还剩 ${left} 步）</button>`}</div>`;
 $('#b1').onclick=()=>{wake();at?ring():(plan=null,walk(C.path(S,C.HX,-1).p))};D.querySelectorAll('.bag button').forEach(b=>b.onclick=()=>{if(busy)return;const r=C.drop(S,+b.dataset.i);if(r){snd.step();keep();hud();tip(r=='swap'?'换好了':'放在这里了，回头还能捡')}else{snd.no();tip(S.y<0?'到地下才能放':'放不下，箱子要占两格')}})}
const sheet=(h,cls='')=>{const e=$('#sheet');e.hidden=false;e.className=cls;e.innerHTML=`<div class="panel ${cls}">${h}</div>`;e.scrollTop=0;return e},close=()=>{$('#sheet').hidden=true;$('#sheet').innerHTML='';cv.focus({preventScroll:true})};
const rcard=(r,x='')=>`<button class="card" data-r="${r}" ${x}>${ro(r)}<span>${C.RELIC[r].n}<br><span class="dim">${C.RELIC[r].d}</span></span>`;
const tally=()=>{const c={};S.pool.forEach(k=>c[k]=(c[k]||0)+1);return Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([k,n])=>[+k,n])};
function panelPool(){if(busy)return;snd.ui();const e=sheet(`<h2>机器里有 ${S.pool.length} 块</h2><p class="dim">每次转，随机抽 9 块。横着三个一样是大奖，这一排 ×3。“挨着”指上下左右。</p><div class="how">${tally().map(([k,n])=>`<div>${o(k)}<span>${C.ORE[k].n} ×${n}<br><span class="dim">${C.ORE[k].d}</span></span></div>`).join('')}</div>${S.rel.length?`<h2>道具</h2><div class="how">${S.rel.map(r=>`<div>${ro(r)}<span>${C.RELIC[r].n}<br><span class="dim">${C.RELIC[r].d}</span></span></div>`).join('')}</div>`:''}<button class="go" id="x">知道了</button>`);e.querySelector('#x').onclick=()=>{close();sync()}}
$('#rel').onclick=()=>S&&panelPool();
function panelTitle(saved){tip('');const e=sheet(`<h2>白天挖到什么，<br>晚上就用什么打</h2><div class="how"><div>${o(1)}<span>点泥土往下挖。走一步，时间才走一步。</span></div><div>${o(7)}<span>挖得越久，今晚的怪越多。没赶回家，背包里的矿全丢。</span></div><div>${o(3)}<span>矿装进机器，就成了转盘上的图案。撑过三晚就赢。</span></div></div>${saved?'<button class="go" id="c">接着上次玩</button>':''}<button class="${saved?'':'go'}" id="n">${saved?'重新开一局':'开挖'}</button><p class="dim" style="text-align:center">${store.runs?`玩过 ${store.runs} 局，赢了 ${store.wins} 局，最狠一炮 ${store.best} 点`:'试玩原型，一局大约十分钟'}</p>`,'title');e.insertAdjacentHTML('afterbegin','<h1>矿老虎</h1>');
 if(saved)e.querySelector('#c').onclick=()=>{wake();snd.ui();S=saved;close();resume()};e.querySelector('#n').onclick=()=>{wake();snd.ui();start()}}
function panelRelic(){const e=sheet(`<h2>先挑一件道具</h2><p class="dim">它决定你这局想挖什么矿。这张图${S.rich.map(k=>C.ORE[k].n).join('、')}特别多。</p>${S.offer.map(r=>rcard(r)+'</button>').join('')}`);e.querySelectorAll('.card').forEach((b,i)=>b.onclick=()=>{snd.got(2);C.pickStart(S,i);keep();close();sync()})}
async function panelHome(){const ch=S.bag.indexOf(C.CHEST);
 if(ch>=0){const e=sheet(`<div class="box"><h2>挖到一只箱子</h2><i class="o big" id="bx" style="--i:7"></i><p id="bt" class="dim">扛了一路，打开看看？</p><button class="go" id="x" style="width:100%">打开</button></div>`),x=e.querySelector('#x');
  x.onclick=async()=>{x.disabled=true;const b=e.querySelector('#bx');b.classList.add('shake');for(let i=0;i<9;i++){beep(180+i*45,.05,'square',.04);await wait(.09)}const r=C.takeChest(S,ch);keep();b.className='o big pop';b.style.cssText=r.relic?`--i:${RK.indexOf(r.relic)};background-image:url(assets/relic.png)`:`--i:${r.ore?r.ore[0]:9}`;r.tier==3?snd.jack():snd.got(r.tier*3);
   const t=e.querySelector('#bt');t.className='t'+r.tier;t.textContent=r.relic?`道具：${C.RELIC[r.relic].n}。${C.RELIC[r.relic].d}`:r.coin?`${r.coin} 个金币`:r.tier==3?'钻石！！25 点伤害，无视护甲':`${C.ORE[r.ore[0]].n} ×${r.ore.length}，已经装进机器`;x.disabled=false;x.textContent='收下';x.onclick=()=>{snd.ui();S.bag.length?panelHome():(S.phase='dig',keep(),close(),sync())}};hud();return}
 const sell=S.bag.map(()=>0);const dr=()=>{const inn=sell.filter(x=>!x).length,m=sell.reduce((a,x,i)=>a+(x?C.ORE[S.bag[i]].p:0),0);const ks=[...new Set(S.bag)];const e=sheet(`<h2>矿放哪？</h2><p class="dim">默认全装进机器，点一下改成卖掉。杂矿太多，好图案就难凑到一起。</p><div class="load">${S.bag.map((k,i)=>`<button class="card ${sell[i]?'off':'on'}" data-i="${i}" aria-label="${C.ORE[k].n}，${sell[i]?'卖掉':'装进机器'}">${o(k)}<em>${sell[i]?`卖 ${gold(C.ORE[k].p)}`:'装'}</em></button>`).join('')}</div><div class="how">${ks.map(k=>`<div>${o(k)}<span>${C.ORE[k].n}<br><span class="dim">${C.ORE[k].d}</span></span></div>`).join('')}</div><div class="pool dim">机器现在：${tally().map(([k,n])=>`<span><i class="o s" style="--i:${k}"></i>×${n}</span>`).join('')}</div><button class="go" id="x">好了（装 ${inn} 块${m?`，卖 ${gold(m)}`:''}）</button>`);
  e.querySelectorAll('.card').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,y=e.scrollTop;sell[i]^=1;snd.lock();dr();$('#sheet').scrollTop=y});e.querySelector('#x').onclick=()=>{C.settle(S,sell);m?snd.coin():snd.stop(2);keep();close();sync();if(!busy)tip(S.step<20?'天还早，可以再下去一趟':'再挖一趟，还是敲钟？')}};dr();$('.panel').style.animation='';hud()}
function panelShop(){nightView=false;const dr=()=>{const nx=C.horde(S,S.day+1,9),e=sheet(`<h2>天亮了。小店</h2><div class="row"><span>${gold(S.coin)}</span><span class="sp"></span><span class="ch">今晚来 ${mons(Object.fromEntries(Object.keys(nx).map(t=>[t,1]))).replace(/×1/g,'')}</span></div><p class="dim">${Object.keys(nx).map(t=>C.MON[t].n+'：'+C.MON[t].say).join('。')}。</p>${S.offer.map((r,i)=>S.sold.includes(r)?`<div class="card dim">${ro(r)}<span>已经买了</span></div>`:rcard(r,S.coin<C.RELIC[r].c?'disabled':'')+`<em>${gold(C.RELIC[r].c)}</em></button>`).join('')}
  <div class="row"><button id="rr" style="flex:1" ${S.coin<2?'disabled':''}>换一批 ${gold(2)}</button><button id="fx" style="flex:1" ${S.coin<3||S.hp>=C.T.hp?'disabled':''}>修墙 +6 ${gold(3)}</button></div>
  <p class="dim">从机器里扔掉一块矿，${gold(S.rmCost)}，越扔越贵</p><div class="pool">${tally().map(([k,n])=>`<button data-k="${k}" ${S.coin<S.rmCost?'disabled':''} aria-label="扔掉一块${C.ORE[k].n}"><i class="o s" style="--i:${k}"></i> ×${n}</button>`).join('')}</div><button class="go" id="x">第 ${S.day+1} 天，开挖</button>`);
  const y=()=>e.scrollTop;const re=()=>{const t=y();keep();hud();dr();$('#sheet').scrollTop=t};e.querySelectorAll('.card[data-r]').forEach(b=>b.onclick=()=>{if(C.buy(S,S.offer.indexOf(b.dataset.r))){snd.got(3);re()}});e.querySelector('#rr').onclick=()=>{C.reroll(S);snd.tick();re()};e.querySelector('#fx').onclick=()=>{C.repair(S);snd.stop(1);re()};e.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{if(C.remove(S,+b.dataset.k)){snd.hit();re()}});e.querySelector('#x').onclick=()=>{snd.ui();C.nextDay(S);keep();close();sync()};if(shopSeen)$('.panel').style.animation='none';shopSeen=true};let shopSeen=false;dr()}
function panelEnd(){const w=S.win;if(!S.done){S.done=1;store.runs++;if(w)store.wins++;store.best=Math.max(store.best,S.stat.shot);keep()}const a=S.stat,e=sheet(`<h1 style="${w?'':'color:var(--red)'}">${w?'守住了！':'墙塌了'}</h1><p style="text-align:center">${w?'三晚都撑过来了。':`倒在第 ${S.day} 晚。`}</p><div class="stat"><span>最狠一炮</span><b>${a.shot} 点</b><span>转出大奖</span><b>${a.jack} 次</b><span>打死怪物</span><b>${a.kill} 只</b><span>走了</span><b>${Math.round(a.steps)} 步</b></div><p class="dim">你的机器</p><div class="pool">${tally().map(([k,n])=>`<span><i class="o s" style="--i:${k}"></i>×${n}</span>`).join('')}${S.rel.map(r=>ro(r)).join('')}</div><button class="go" id="n">再来一局</button><button id="s">同一张地图再来</button>`);e.querySelector('#n').onclick=()=>{snd.ui();start()};e.querySelector('#s').onclick=()=>{snd.ui();start(S.seed)}}
// 按当前阶段把界面摆好
function sync(){rush=1;hud();if(S.phase=='relic')panelRelic();else if(S.phase=='home')panelHome();else if(S.phase=='shop')panelShop();else if(S.phase=='end')panelEnd();else if(S.phase=='dig'){H0.an='idle';if(C.home(S)&&S.step>=C.cap(S)){ring();return}if(S.day==1&&S.stat.steps==0)tip('点旁边的泥土往下挖');else if(C.home(S))tip(S.step==0?'新的一天。之前挖的洞都还在':'')}else if(S.phase=='night'){stageCheck();measure();hud();tip(S.day==1&&S.night.shot==0?'点图案锁住它，再重转其他的':'')}}
function place(){H0.x=px(S.x);H0.y=py(S.y);camSnap=true;fog=[]}
function resume(){place();nightView=false;reel=null;total=null;fired=[];shown=null;busy=false;if(S.phase=='night')stage();sync()}
function start(seed){S=C.newRun(seed??(Math.random()*1e9|0));close();keep();resume()}

/* ---------- 白天操作 ---------- */
let walking=0;
async function walk(p){const me=++walking;if(busy||!p||!p.length)return;busy=true;plan=null;tip('');hud0();const going=p[p.length-1][1]<0; // 回家路上不停
 for(const P of p){const [x,y]=P,d0=C.dusk(S.step);if(me!=walking||S.phase!='dig')break;const sx=H0.x,sy=H0.y,hard=S.dug[C.at(x,y)]||y<0?0:S.hard[C.at(x,y)],dx=x-S.x,dy=y-S.y;if(dx)H0.f=dx<0;
  if(hard){for(let h=0;h<hard;h++){H0.an='dig';H0.at=T;snd.dig(hard);dust(px(x)-dx*20,y*TS+24-dy*20,6,DIRT[hard]);if(!calm)shk=Math.max(shk,1.5);await wait(.13)}const X=x*TS+4,Y=y*TS+2;add(.32,(t,k)=>spr('crumb',40,44,clamp(2+k*7|0,2,8),X,Y,{a:1-k*.3}))}
  else snd.step();
  const ev=C.go(S,x,y);if(!ev)break;keep();H0.an=dy&&!hard?'climb':'walk';const t0=T,D=.1;while(T-t0<D){const k=clamp((T-t0)/D);H0.x=lerp(sx,px(x),k);H0.y=lerp(sy,py(y),k);await wait(0)}H0.x=px(x);H0.y=py(y);H0.an='idle';
  if(ev.got!=null){const k=ev.got,X=px(x),Y=y*TS;snd.got(k==C.CHEST?6:k);add(.7,(t,u)=>icon(k,X,Y-26*out3(u),{a:u>.7?(1-u)/.3:1}));if(k==C.CHEST)tip('箱子！扛回家才能打开');else if(S.stat.ore==1)tip('背包有东西了。回家就能装进机器')}
  if(ev.full!=null&&!going&&(ev.dug||p[p.length-1]==P)){snd.no();tip('背包满了。点背包里一块，跟脚下的换');hud();break}
  if(ev.more>0){beep(330,.1,'triangle',.05,300);num(VW/2+30,40,'今晚 +'+ev.more+' 只',C.dusk(S.step)>1?'#c99cff':C.dusk(S.step)?'#ff9a4a':'#fff1cf',24,{ui:1,v:14,d:1})}
  const d1=C.dusk(S.step);if(d1>d0)tip(d1==1?'傍晚了，怪来得更快了':'入夜了，怪一只接一只地来');if(!S.q&&S.seen.some((v,i)=>v==2&&S.ore[i]>=0&&!S.dug[i])&&S.stat.steps>2){S.q=1;tip('问号是矿，走近了才看得清')}hud0();if(ev.dark){walking++;busy=false;hud();await dark(ev);return}if(ev.got==C.CHEST||S.phase!='dig')break}
 busy=false;sync0()}
const hud0=()=>hud(),sync0=()=>{if(S.phase=='dig'){hud()}else sync()};
async function dark(ev){busy=true;snd.bell();const l=ev.lost;add(1.7,(t,k)=>{g.globalAlpha=clamp(k*3)*.75;box(0,0,VW,VH,'#1a1240');g.globalAlpha=1;txt('天黑了',VW/2,VH*.4,'#ffb438',48);if(l)txt('没赶回家，丢了 '+l.length+' 样东西',VW/2,VH*.4+44,'#ff8a5c',24)},{ui:1});await wait(1.6);await nightfall()}
async function ring(){if(busy||!C.home(S))return;busy=true;plan=null;snd.bell();add(1.1,(t,k)=>{g.globalAlpha=clamp(k*2.2);box(0,0,VW,VH,'#1a1240');g.globalAlpha=1;txt('天黑了',VW/2,VH*.42,'#ffb438',48)},{ui:1});tip('');await wait(1);await nightfall()}

/* ---------- 晚上操作 ---------- */
async function nightfall(){busy=true;C.bell(S);keep();place();shown=null;total=null;fired=[];stage();for(const v of V)v.x+=240;hud();if(S.day==3){num(VW/2,VH*.22,'霸王龙来了',"#ff5a3a",48,{ui:1,d:1.6,v:8});snd.bite();shk=calm?0:6;const b=V.find(v=>v.t=='boss');b.tx=Math.min(b.tx,VW-70);await wait(.45);b.bt=1;await wait(.7)}await wait(.5);await spinAnim(null)}
async function spinAnim(lock){busy=true;shown=null;fired=[];const N=S.night,L=lock||Array(9).fill(0),t0=T;measure();const sc=shown.sc;shown=null;
 // 前两格一样时，第三列多转一会儿
 const near=[[0,1],[3,4],[6,7]].some(([a,b])=>N.g[a]>0&&N.g[a]==N.g[b]&&!L[a+2]),st=(calm?[.1,.2,.3]:[.42,.66,near?1.45:.9]).map(x=>t0+x);reel={t0,stop:st,lock:L.slice(),pool:S.pool.concat(S.pool.length<9?[-1]:[])};hud();
 for(let c=0;c<3;c++){while(T<st[c]){snd.tick();if(c==2&&near)beep(300+(T-st[1])*500,.05,'square',.03);await wait(.06)}snd.stop(c);if(!calm)shk=Math.max(shk,1.5)}
 reel=null;measure();if(sc.win.length){snd.jack();for(const r of sc.win){const X=cellX(r[1]),Y=cellY(r[1]);dust(X,Y,26,['#ffd34a','#ff8a3a','#fff6d8'],{v:220,up:90});num(X,Y-30,'大奖 ×3','#ffe07a',36,{d:1.2})}if(!calm)shk=4;await wait(.35)}busy=false;keep();sync()}
async function respin(){if(busy||S.phase!='night')return;wake();const L=S.night.lock.slice();if(!C.spin(S))return;keep();await spinAnim(L)}
async function bossDie(v){const x=v.x,y=GY();add(2.4,(t,k)=>spr('boss',151,105,t<.7?19:23,x-72,y-99,{w:t<.7&&(t*20|0)%2,a:k>.8?(1-k)*5:1}));for(let i=0;i<7;i++){const X=x+rnd(46,-50),Y=y-rnd(80,14);add(.4,(t,u)=>spr('boom',57,56,clamp(u*9|0,0,8),X-28,Y-28));snd.boom();if(!calm)shk=8;await wait(.11)}}
async function shoot(){if(busy||S.phase!='night')return;wake();busy=true;tip('');const sh=shown,ids=new Map(V.map(v=>[v.id,v])),N=S.night,grid=N.g.slice(),hp0=S.hp;nightView=true;
 const r=C.fire(S);keep();const g1=S.night.g;S.night.g=grid;const lk=S.night.lock;S.night.lock=Array(9).fill(0);shown=sh;hud();total={n:0,t:0,hot:false};const hot=r.sc.tot>=100;
 for(const e of r.ev){fired[e.i]=1;const x0=cellX(e.i),y0=cellY(e.i),k=e.k,big=e.v>=20;snd.shoot(e.i);const tv=e.hits.map(h=>ids.get(h.id)),mx=tv.reduce((a,v)=>a+v.x,0)/tv.length,my=tv.reduce((a,v)=>a+v.y-24,0)/tv.length;
  add(.17,(t,u)=>{const z=u<.35?Z:1;spr('ore',34,34,k,lerp(x0,mx,u)-17*z,lerp(y0,my,u)-Math.sin(u*Math.PI)*46-17*z,{s:z})});
  wait(.17).then(()=>{total.n+=e.v;total.t=0;total.hot=total.n>=60;if(k==C.TNT){snd.boom();if(!calm)shk=5}else snd.hit();
   e.hits.forEach(h=>{const v=ids.get(h.id);if(!v)return;v.hp=Math.max(0,v.hp-h.v);v.fl=.1;v.x+=5;num(v.x+rnd(8,-8),v.y-46,h.v||'挡住',h.v?big?'#ff8a3a':'#fff1cf':'#9fe0ff',big?36:h.v?24:12);if(k==C.TNT){const X=v.x,Y=v.y-26;add(.4,(t,u)=>spr('boom',57,56,clamp(u*9|0,0,8),X-28,Y-28))}
    if(h.kill&&!v.dead){v.dead=true;if(v.t=='boss')bossDie(v);const X=v.x,Y=v.y-22;add(.3,(t,u)=>spr('ring',60,52,clamp(u*5|0,0,4),X-30,Y-26));dust(X,Y,10,['#ffd34a','#ffb438','#fff1cf'],{v:130,up:80});snd.coin()}})});
  await wait(r.ev.length>6?.1:.13)}
 await wait(.42);V=V.filter(v=>!v.dead);S.night.g=null;fired=[];hud();
 if(r.over=='win'){total.hot=true;snd.win();num(VW/2,120,'打退了！',"#8fd11f",48,{ui:1,d:1.5,v:10});num(VW/2,170,'+'+(S.night.earn+C.T.coinDay)+' 金币','#ffd34a',24,{ui:1,d:1.5,v:10});await wait(1.5);total=null;shown=null;busy=false;S.x=C.HX;S.y=-1;place();nightView=false;sync();return}
 restage();await wait(.3);
 if(r.bite.length){let w=hp0;for(const b of r.bite){const v=ids.get(b.id);if(!v)continue;v.x-=34;v.bt=.3;hurt=.25;red=.9;w-=b.dm;snd.bite();if(!calm)shk=Math.min(9,3+b.dm);num(72,GY()-60,'-'+b.dm,'#ff5a3a',36);await wait(r.bite.length>5?.09:.2)}await wait(.25)}
 total=null;if(r.over=='lose'){snd.lose();await wait(.7);busy=false;nightView=true;shown=null;sync();return}
 S.night.g=g1;S.night.lock=Array(9).fill(0);nightView=false;hud();await spinAnim(null)}

/* ---------- 输入 ---------- */
const pos=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*VW,(e.clientY-r.top)/r.height*VH]};
const tile=([x,y])=>[clamp(x/TS|0,0,C.W-1),Math.max(-1,Math.floor((y+cam)/TS))];
const digs=p=>p.p.filter(([x,y])=>y>=0&&!S.dug[C.at(x,y)]).length;
cv.addEventListener('pointerdown',e=>{wake();if(!S||!$('#sheet').hidden)return;const p=pos(e);
 if(S.phase=='night'||nightView){if(busy){rush=4;return}for(let i=0;i<9;i++)if(Math.abs(p[0]-cellX(i))<=CELL/2&&Math.abs(p[1]-cellY(i))<=CELL/2)return lock(i);return}
 if(S.phase!='dig')return;if(busy){walking++;return}const [x,y]=tile(p);if(x==S.x&&y==S.y)return;if(y>=C.H)return;
 const r=C.path(S,x,y);if(!r)return;if(digs(r)<=1||plan&&plan.k==x+','+y&&e.pointerType!='mouse'||e.pointerType=='mouse'){plan=null;walk(r.p)}else{plan={...r,k:x+','+y};snd.ui();tip('要 '+r.c+' 步。再点一次就出发')}});
cv.addEventListener('pointermove',e=>{if(e.pointerType!='mouse'||!S||S.phase!='dig'||busy)return;const [x,y]=tile(pos(e));if(x==S.x&&y==S.y||y>=C.H){plan=null;return}const k=x+','+y;if(!plan||plan.k!=k){const r=C.path(S,x,y);plan=r&&{...r,k}}});
cv.addEventListener('pointerleave',e=>{if(e.pointerType=='mouse'&&!busy)plan=null}); // 手指抬起也会触发，不能清掉
function lock(i){const N=S.night;if(!N||N.g[i]<0)return;N.lock[i]^=1;snd.lock();keep();hud();const n=N.lock.reduce((a,b)=>a+b,0);tip(n&&S.day==1&&!N.shot?'锁住的不动，重转只换其他格':'')}
addEventListener('keydown',e=>{if(!S||!$('#sheet').hidden||e.metaKey||e.ctrlKey)return;const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]}[e.key];wake();
 if(S.phase=='dig'&&d){e.preventDefault();if(busy)return;const x=S.x+d[0],y=S.y+d[1];if(C.canGo(S,x,y))walk([[x,y]]);return}
 if(busy&&(S.phase=='night'||nightView)&&e.key==' '){e.preventDefault();rush=4}else if(S.phase=='night'&&!busy){if(e.key==' '&&e.target.tagName!='BUTTON'){e.preventDefault();shoot()}else if(e.key=='r')respin();else if(+e.key>=1&&+e.key<=9)lock(+e.key-1)}});
new ResizeObserver(()=>fit()).observe($('#view'));

/* ---------- 开始 ---------- */
async function boot(hotS){await Promise.all([...names.map(load),document.fonts.load('12px fp12','矿老虎').catch(()=>{})]);fit();let saved=hotS||null;if(!saved)try{saved=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}if(saved&&(saved.v!=1||saved.phase=='end'))saved=null;
 S=C.newRun(7);S.phase='title';place();requestAnimationFrame(loop);panelTitle(saved&&(saved.stat.steps||saved.rel.length)?saved:null)}
const hot=window.claude&&window.claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>snap?JSON.parse(snap):null);
if(hot&&hot.ready)hot.ready(d=>boot(d&&d.v?d:null));else boot(null);
if(location.hash=='#t')window.__t={get S(){return S},get busy(){return busy},get shown(){return shown},shoot,respin,lock,walk,ring,tile:(x,y)=>{const r=cv.getBoundingClientRect();return [r.left+(x*TS+24)/VW*r.width,r.top+(y*TS+24-cam)/VH*r.height]},cell:i=>{const r=cv.getBoundingClientRect();return [r.left+cellX(i)/VW*r.width,r.top+cellY(i)/VH*r.height]},sync,keep,feet:()=>nightView||S.phase=='night'?V.filter(v=>v.t=='rap'&&!v.dead).reduce((a,v)=>Math.abs(v.y-GY())>Math.abs(a)?v.y-GY():a,.1):0,step:(n,d=1/60)=>{for(let i=0;i<n;i++)frame(d)},fast:v=>speed=v};
}
