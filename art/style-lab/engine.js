// 小引擎：低分辨率画布 → 整数倍放大，保证像素整齐
const IMG={},TAU=Math.PI*2,rnd=(a=1,b=0)=>b+Math.random()*(a-b),ri=n=>Math.random()*n|0,pick=a=>a[ri(a.length)],clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const ease={out:t=>1-(1-t)**3,inout:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,back:t=>1+2.7*(t-1)**3+1.7*(t-1)**2};
let g=null; // 当前正在画的画布
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:false});x.imageSmoothingEnabled=false;return [c,x]}
const load=ns=>Promise.all(ns.map(n=>IMG[n]||new Promise((ok,no)=>{const i=new Image;i.onload=()=>{IMG[n]=i;ok()};i.onerror=()=>no(new Error(n));i.src='assets/'+n+'.png'})));
const whites={};
function white(n,c='#fff'){const k=n+c;if(!whites[k]){const i=IMG[n],[v,x]=mk(i.width,i.height);x.drawImage(i,0,0);x.globalCompositeOperation='source-in';x.fillStyle=c;x.fillRect(0,0,v.width,v.height);whites[k]=v}return whites[k]}
// 画一帧：S('图名',帧宽,帧高,第几帧,x,y,{f:左右翻转,s:倍数,a:透明度,w:闪白})
function S(n,w,h,i,x,y,o={}){const m=IMG[n],cols=m.width/w|0,sx=i%cols*w,sy=(i/cols|0)*h,src=o.w?white(n,o.w===true?'#fff':o.w):m,s=o.s||1;x=Math.round(x);y=Math.round(y);
 g.save();if(o.a!=null)g.globalAlpha*=clamp(o.a);if(o.f){g.translate(x+w*s,y);g.scale(-1,1);g.drawImage(src,sx,sy,w,h,0,0,w*s,h*s)}else g.drawImage(src,sx,sy,w,h,x,y,w*s,h*s);g.restore()}
const D=(n,x,y,sx,sy,w,h,dw,dh)=>g.drawImage(IMG[n],sx??0,sy??0,w??IMG[n].width,h??IMG[n].height,Math.round(x),Math.round(y),dw??w??IMG[n].width,dh??h??IMG[n].height);
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
let tc=new Map;
function T(s,x,y,c='#fff',o={}){s=String(s);const z=o.s||12,k=s+c+z+(o.o||'');let v=tc.get(k);if(!v){if(tc.size>900)tc=new Map;const f=`${z}px ${z%10?'fp12':'fp10'}, monospace`;let [a,b]=mk(8,8);b.font=f;const w=Math.ceil(b.measureText(s).width)+4;[a,b]=mk(w,z+6);b.font=f;b.fillStyle='#fff';b.textBaseline='alphabetic';b.fillText(s,2,Math.round(z*.86)+2);
  const d=b.getImageData(0,0,w,z+6),p=d.data,q=new Uint8Array(w*(z+6));for(let i=0;i<q.length;i++)q[i]=p[i*4+3]>120?1:0;const hex=h=>{h=h.slice(1);if(h.length<6)h=[...h].map(e=>e+e).join('');return [0,2,4].map(i=>parseInt(h.substr(i,2),16))},C=hex(c),O=o.o&&hex(o.o),H=z+6;
  for(let y=0;y<H;y++)for(let x=0;x<w;x++){const i=y*w+x;let e=q[i]?C:null;if(!e&&O){for(let j=-1;j<2&&!e;j++)for(let m=-1;m<2;m++){const X=x+m,Y=y+j;if(X>=0&&Y>=0&&X<w&&Y<H&&q[Y*w+X]){e=O;break}}}p[i*4]=e?e[0]:0;p[i*4+1]=e?e[1]:0;p[i*4+2]=e?e[2]:0;p[i*4+3]=e?255:0}
  b.putImageData(d,0,0);v=a;tc.set(k,v)}const W=v.width-4;x=Math.round(x-(o.a=='c'?W/2:o.a=='r'?W:0))-2;y=Math.round(y)-2;if(o.al!=null){g.save();g.globalAlpha*=clamp(o.al)}if(o.sh){T(s,x+3,y+3,o.sh,{s:z})}if(o.k){g.drawImage(v,x-W*(o.k-1)/2|0,y-z*(o.k-1)/2|0,v.width*o.k|0,v.height*o.k|0)}else g.drawImage(v,x,y);if(o.al!=null)g.restore();return W}
// 切角面板
function P(x,y,w,h,f,o={}){x|=0;y|=0;w|=0;h|=0;const b=o.b||'#0c0a12',r=(X,Y,A,B,c)=>{R(X+2,Y,A-4,B,c);R(X,Y+2,A,B-4,c);R(X+1,Y+1,A-2,B-2,c)};r(x,y,w,h,b);r(x+1,y+1,w-2,h-2,o.e||f);r(x+(o.t||2),y+(o.t||2),w-2*(o.t||2),h-2*(o.t||2),f);if(o.hi)R(x+4,y+(o.t||2),w-8,1,o.hi);if(o.lo)R(x+3,y+h-(o.t||2)-(o.lh||2),w-6,o.lh||2,o.lo)}
const gl={};
function G(x,y,r,c,a=1,m='lighter'){const k=c+(r|0);if(!gl[k]){const [v,q]=mk((r|0)*2,(r|0)*2),e=q.createRadialGradient(r|0,r|0,0,r|0,r|0,r|0);e.addColorStop(0,c);e.addColorStop(.45,c+'66');e.addColorStop(1,c+'00');q.fillStyle=e;q.fillRect(0,0,v.width,v.height);gl[k]=v}g.save();g.globalCompositeOperation=m;g.globalAlpha=clamp(a);g.drawImage(gl[k],Math.round(x-r),Math.round(y-r));g.restore()}
// 每个场景共用的底座：粒子、延时、震屏、灯光
class Scene{
 constructor(w,h){this.VW=w;this.VH=h;this.t=0;this.ps=[];this.fx=[];this.q=[];this.shk=0;this.fl=0;[this.lc,this.lg]=mk(w,h)}
 after(s,f){this.q.push([this.t+s,f])}
 add(life,draw){this.fx.push({t:0,life,draw})}
 num(x,y,s,c='#fff',o={}){const vx=rnd(-14,14);this.add(o.d||.8,(t,k)=>T(s,x+vx*t,y-(o.v||34)*ease.out(k)+16*k*k,c,{a:'c',o:'#0c0a12',al:k>.7?(1-k)/.3:1,s:o.s||12}))}
 burst(x,y,n,cs,o={}){for(let i=0;i<n;i++){const a=rnd(TAU),v=rnd(o.v||90,(o.v||90)*.2);this.ps.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(o.up||0),g:o.g??160,l:rnd(o.l||.7,.2),t:0,c:pick(cs),z:rnd()<(o.big||.3)?2:1,fr:o.fr})}}
 step(dt){this.t+=dt;for(let i=this.q.length;i--;)if(this.q[i][0]<=this.t){const f=this.q.splice(i,1)[0][1];f()}
  this.ps=this.ps.filter(p=>{p.t+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.fl&&p.y>p.fl&&p.vy>0){p.y=p.fl;p.vy*=-.45;p.vx*=.6}return p.t<p.l});this.fx=this.fx.filter(f=>(f.t+=dt)<f.life);this.shk=Math.max(0,this.shk-dt*18);this.fl=Math.max(0,this.fl-dt*4);this.update(dt)}
 parts(){for(const p of this.ps)if(p.coin){const w=Math.abs(Math.sin(p.t*9+p.ph))*p.r|0;R(p.x-w-1,p.y-p.r-1,w*2+3,p.r*2+2,'#5a2c08');R(p.x-w,p.y-p.r,w*2+1,p.r*2,'#f0a828');R(p.x-w,p.y-p.r,Math.max(1,w),p.r*2-1,'#ffe07a')}else{g.globalAlpha=p.t>p.l*.7?.6:1;R(p.x,p.y,p.z,p.z,p.c)}g.globalAlpha=1}
 coins(x,y,n,o={}){for(let i=0;i<n;i++)this.ps.push({coin:1,x:x+rnd(-6,6),y,vx:rnd(-(o.vx||90),o.vx||90),vy:-rnd(o.vy||190,60),g:o.g||420,l:rnd(o.l||1.6,.8),t:0,r:o.r||3,ph:rnd(6),fl:o.fl})}
 effects(){for(const f of this.fx)f.draw(f.t,f.t/f.life)}
 // 灯光：先整体压暗，再在光源处提亮
 dark(c,ls){const k=g;g=this.lg;g.globalCompositeOperation='source-over';R(0,0,this.VW,this.VH,c);for(const [x,y,r,l,a] of ls)G(x,y,r,l,a);g=k;g.save();g.globalCompositeOperation='multiply';g.drawImage(this.lc,0,0);g.restore()}
 flash(c='#fff'){if(this.fl>0){g.globalAlpha=clamp(this.fl);R(0,0,this.VW,this.VH,c);g.globalAlpha=1}}
}
// 把场景接到页面上的画布；只播放看得见的
class View{
 constructor(el,sc,calm){this.el=el;this.sc=sc;this.x=el.getContext('2d');[this.c,this.g]=mk(sc.VW,sc.VH);this.on=false;this.calm=calm;this.left=calm?0:1e9;this.fit();const tap=()=>{this.left=Math.max(this.left,6);sc.tap()};el.addEventListener('click',tap);el.addEventListener('keydown',e=>{if(e.key==' '||e.key=='Enter'){e.preventDefault();tap()}});for(let i=0;i<40;i++)sc.step(1/30);this.draw()}
 fit(){const w=this.el.clientWidth||this.sc.VW,k=Math.max(1,Math.min(5,Math.ceil(w*(devicePixelRatio||1)/this.sc.VW-.05)));if(k!=this.k){this.k=k;this.el.width=this.sc.VW*k;this.el.height=this.sc.VH*k;this.x.imageSmoothingEnabled=false}}
 draw(){g=this.g;const s=this.sc;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';if(s.shk>0)g.translate(Math.round(rnd(-s.shk,s.shk)),Math.round(rnd(-s.shk,s.shk)));s.draw();g.setTransform(1,0,0,1,0,0);this.x.drawImage(this.c,0,0,this.el.width,this.el.height);if(s.post)s.post(this.x,this.el.width,this.el.height,this.k)}
 frame(dt){if(!this.on||this.left<=0)return;this.left-=dt;this.sc.step(dt);this.draw()}
}
function scan(x,w,h,k,a){x.fillStyle=`rgba(0,0,0,${a})`;for(let y=0;y<h;y+=k)x.fillRect(0,y+k-Math.max(1,k/3|0),w,Math.max(1,k/3|0))}
