// 5 3D 机器 + 像素滤镜 ─ 拉杆，转轮决定屏幕里的战斗
class S5 extends Scene{
 constructor(){super(480,270);this.N=[4,6,8,5,10,7];this.V=[9,6,8,20,3,7];this.r=[0,1,2].map(i=>({s:Array.from({length:18},()=>ri(6)),p:ri(18),go:0,b:1}));this.X=[[102,62],[175,61],[247,62]];this.lv=0;this.bh=100;this.hh=60;this.debt=666;this.sd=666;this.luck=.45;this.mode='idle';this.ma=0;this.idle=2;this.left=5;this.note='拉一下拉杆';this.hot=0;this.bhit=0;this.hhit=0;
  [this.st,this.sx]=mk(64,18*46)}
 tap(){if(this.busy)return;this.busy=1;this.la=0;this.hot=0;this.note='转……';this.left=this.left>1?this.left-1:5;const p=rnd(),n=p<.35?3:p<.8?2:1,y=ri(6);const out=n==3?[y,y,y]:n==2?[y,y,(y+1+ri(5))%6]:[y,(y+1)%6,(y+3)%6];
  this.after(.22,()=>this.r.forEach((r,i)=>{r.go=1;this.after(.8+i*.45+(i==2&&n>1?.8:0),()=>{r.p=Math.floor(r.p);r.s[((r.p%18)+18)%18]=out[i];r.go=0;r.b=0;this.shk=1.5;if(i==1&&n>1)this.note='听牌！';if(i==2)this.pay(n,y)})}))}
 pay(n,y){const v=this.V[y]*(n==3?5:n==2?2:0);this.hot=n>1?n:0;this.luck=clamp(this.luck+(n==3?-.35:n==2?.05:.18));
  if(!v){this.note='没对上，挨打';this.after(.5,()=>{this.mode='bite';this.ma=0});this.after(.9,()=>{this.hhit=.25;this.hh=Math.max(8,this.hh-12);this.shk=3})}
  else{this.note=n==3?'三连！伤害 ×5':'一对，伤害 ×2';this.fl=n==3?.5:0;this.shk=n==3?6:2;this.after(.5,()=>{this.mode='atk';this.ma=0});this.after(.85,()=>{this.bh-=v;this.bhit=.25;this.dm=[v,1];this.shk=n==3?5:2});this.after(1.1,()=>{this.debt=Math.max(0,this.debt-v*3);this.coins(205,214,n==3?46:12,{vy:n==3?250:150,vx:n==3?170:80,fl:252,r:4,l:2.2});if(this.bh<=0)this.after(.8,()=>{this.bh=100;this.hh=60;if(this.debt<=0)this.debt=666})})}
  this.after(2.1,()=>{this.busy=0;this.idle=2.4;this.note='再拉一次？'})}
 update(dt){this.idle-=dt;if(!this.busy&&this.idle<0)this.tap();if(this.la!=null){this.la+=dt;if(this.la>.7)this.la=null}for(const r of this.r){if(r.go)r.p-=dt*17;r.b=Math.min(1,r.b+dt*3.5)}this.ma+=dt;if(this.mode!='idle'&&this.ma>.7)this.mode='idle';this.bhit=Math.max(0,this.bhit-dt);this.hhit=Math.max(0,this.hhit-dt);if(this.dm&&(this.dm[1]-=dt)<0)this.dm=null;this.sd+=(this.debt-this.sd)*Math.min(1,dt*6);if(rnd()<dt*3)this.bub=[...(this.bub||[]).slice(-6),{x:rnd(8),t:0}];for(const b of this.bub||[])b.t+=dt}
 reel(i){const [X,W]=this.X[i],r=this.r[i],H=69,Y=143,k=g;g=this.sx;for(let j=-1;j<3;j++){const q=((Math.floor(r.p)+j)%18+18)%18,y=(j+1)*46;R(0,y,64,46,'#d8bc7c');R(0,y,64,1,'#8a6a34');R(0,y+45,64,1,'#f0dca0');if(r.go){g.globalAlpha=.4;S('sym5',34,34,this.N[r.s[q]],14,y-4);S('sym5',34,34,this.N[r.s[q]],14,y+14);g.globalAlpha=1}else S('sym5',34,34,this.N[r.s[q]],14,y+6)}g=k;
  const fr=r.p-Math.floor(r.p)-(r.b<1?Math.sin(r.b*Math.PI*2)*.12*(1-r.b):0),Rr=41;for(let y=0;y<H;y++){const a=Math.asin((y-H/2+.5)/Rr),sy=69+a*Rr*1.08+fr*46;g.drawImage(this.st,0,clamp(sy|0,0,183),64,1,X,Y+y,W,1);const d=1-Math.cos(a);if(d>.02){g.globalAlpha=clamp(Math.round(d*1.5*7)/7,0,.86);R(X,Y+y,W,1,'#120c04');g.globalAlpha=1}}
  if(this.hot&&!r.go&&(i<this.hot)&&(this.t*8|0)%2){g.globalAlpha=.35;R(X,Y+12,W,45,'#ffd35c');g.globalAlpha=1}}
 draw(){const t=this.t,am=['#140c04','#3a2408','#7a4c10','#c8861e','#ffc848','#fff0a8'];D((t*(this.busy?8:2.5)|0)%2?'mac0':'mac1',0,0);
  if(this.la!=null){const q=this.la;D(q<.1||q>.55?'lev1':q<.45?'lev2':'lev1',370,105)}
  for(let i=0;i<3;i++)this.reel(i);
  // 屏幕
  g.save();g.beginPath();g.rect(107,19,200,91);g.clip();D('scr_bg',107,19);R(107,98,200,12,am[1]);for(let i=0;i<20;i++)R(107+i*10+(i*7)%5,98,4,1,am[2]);
  const at=this.mode=='atk',bt=this.mode=='bite',hx=at?Math.sin(clamp(this.ma/.7)*Math.PI)*58:0;S('scr_hero',96,48,at?Math.min(5,this.ma*9|0):0,104+hx+(this.hhit>0?rnd(-2,2):0),52,{w:this.hhit>.12?am[5]:0});S('scr_beast',55,67,t*7%6|0,238-(bt?Math.sin(clamp(this.ma/.7)*Math.PI)*62:0)+(this.bhit>0?rnd(-3,3):0),33,{w:this.bhit>.12?am[5]:0});
  const B=(x,v,n,r)=>{T(n,r?x+70:x,22,am[0],{s:10,a:r?'r':'l'});R(x,35,70,6,am[0]);R(r?x+1+68*(1-v):x+1,36,68*v,4,am[1]);R(r?x+1+68*(1-v):x+1,36,68*v,1,am[5])};B(113,this.hh/60,'赌徒 '+this.hh,0);B(231,clamp(this.bh/100),'庄家 '+Math.max(0,this.bh),1);
  if(this.dm)T('-'+this.dm[0],262,44-(1-this.dm[1])*16,am[0],{a:'c',s:24,o:am[5]});
  g.fillStyle='rgba(20,12,4,.22)';for(let y=19;y<110;y+=2)g.fillRect(107,y,200,1);g.globalAlpha=.12;R(107,19+(t*38%120)-14,200,14,'#fff0a8');g.globalAlpha=1;R(107,19,200,2,'rgba(12,10,6,.6)');R(107,108,200,2,'rgba(12,10,6,.6)');g.restore();G(206,64,150,'#ffa030',.16+.02*Math.sin(t*23));
  // 欠账屏
  R(337,21,84,88,'#0a0805');T('欠庄家',379,26,'#a85c14',{a:'c'});T('$'+Math.round(this.sd),379,42,'#ff9a30',{a:'c',s:24});for(let i=0;i<10;i++)R(344+i*7,72,5,5,i<10*(1-this.sd/666)?'#ffc848':'#2e1a08');T('还剩 '+this.left+' 把',379,84,'#ffc848',{a:'c'});g.fillStyle='rgba(0,0,0,.35)';for(let y=21;y<109;y+=2)g.fillRect(337,y,84,1);G(379,58,60,'#ff8a20',.14);
  // 运气管
  const h=Math.round(98*this.luck),y0=158-h;R(18,56,20,102,'#0a120c');R(18,y0,20,h,'#2f8a3a');R(20,y0,5,h,'#8aff7a');R(18,y0+Math.round(Math.sin(t*3)),20,2,'#d0ffb0');for(const b of this.bub||[]){const y=156-b.t*26;if(y>y0+3)R(24+b.x,y,2,2,'#d0ffb0')}G(28,158-h/2,52,'#58e040',.2+this.luck*.25);T('运气',28,172,'#9aff8a',{a:'c',s:10,o:'#0a120c'});
  G(204,232,34,'#ff5a30',this.busy?.15:.35+.2*Math.sin(t*5));P(130,248,150,20,'#1c1608',{b:'#0a0805',e:'#b08a3c',t:2});T(this.note,205,251,this.hot==3?'#fff0a8':'#ffc848',{a:'c'});
  this.effects();this.parts();this.flash('#ffdf90')}
 post(x,w,h,k){scan(x,w,h,k,.1)}
}
// 6 明亮可爱的小世界 ─ 小镇抽奖摊
class S6 extends Scene{
 constructor(){super(480,270);this.gold=86;this.say='三枚金币抽一次，试试手气？';this.st=0;this.idle=4;this.ob=[['house_b',47,14,96],['treeB',2,28,80],['treeA',104,2,60],['treeB',150,-14,38],['house_o',330,-22,58],['house_r',379,16,97],['treeA',428,30,86],['treeB',284,-10,42],['fence',10,178,194],['fence',10,226,242],['treeB',444,-20,32]].map(([n,x,y,b])=>({n,x,y,b}));
  this.np=Array.from({length:8},(_,i)=>({c:[0,2,4,5,7,9,11,12][i],x:rnd(40,440),y:rnd(134,158),d:0,w:rnd(3),k:0,tx:0,ty:0}));this.np.forEach(n=>this.go(n));[this.cl,this.cx]=mk(220,90);const k=g;g=this.cx;for(const [x,y,r] of [[50,50,34],[90,38,36],[130,48,38],[170,54,28]]){for(let j=-r;j<r;j++){const w=Math.round(Math.sqrt(r*r-j*j)/2)*2;R(x-w,y+j*.8,w*2,1,'#1a2a5a')}}g=k;this.bf=Array.from({length:5},()=>({x:rnd(480),y:rnd(200,40),p:rnd(9),c:pick(['#fff','#ffe07a','#ff9ac0'])}));this.fw=[[20,120],[92,118],[176,42],[250,206],[300,196],[196,214],[150,190],[446,118],[330,86],[118,232],[160,250],[230,246]]}
 go(n){n.tx=rnd(24,456);n.ty=rnd(134,160);if(n.tx>96&&n.tx<176)n.ty=rnd(162,170);n.w=rnd(.6,4)}
 tap(){if(this.st)return;this.st=1;this.a=0;this.idle=9;this.gold-=3;this.say='摇啊摇……会是什么呢？';this.np.forEach((n,i)=>{n.tx=196+i*15+(i>3?16:0);n.ty=168+(i%2)*9;n.w=0;n.rush=1});
  this.after(1.5,()=>{const p=rnd();this.w=p<.35?{i:5,n:'钻石',g:3,s:'头奖！！全镇都听见了！'}:p<.7?{i:4,n:'四叶草',g:2,s:'四叶草！接下来手气会更好。'}:{i:0,n:'西瓜',g:1,s:'是个大西瓜，分大家吃吧。'};this.st=2;this.a=0;this.fl=.15*this.w.g;this.shk=this.w.g;this.say=this.w.s;const c=['#ffe07a','#ff7a8a','#7ad0ff','#8ae07a','#fff'];this.burst(240,150,30*this.w.g,c,{v:150,up:110,g:190,l:1.8,big:.7});if(this.w.g>2){this.coins(240,150,30,{vy:230,vx:120,fl:176});this.after(.8,()=>this.gold+=50)}});
  this.after(5,()=>{this.st=0;this.w=null;this.idle=5;this.say='再来一次？这回准有好东西。';this.np.forEach(n=>{n.rush=0;this.go(n)})})}
 update(dt){this.a=(this.a||0)+dt;this.idle-=dt;if(!this.st&&this.idle<0)this.tap();for(const n of this.np){if(n.w>0){n.w-=dt;continue}const dx=n.tx-n.x,dy=n.ty-n.y,d=Math.hypot(dx,dy);if(d<2){n.mv=0;if(n.rush)n.d=1;else if(rnd()<dt)this.go(n);continue}const v=n.rush?78:22;n.x+=dx/d*v*dt;n.y+=dy/d*v*dt;n.mv=1;n.k+=dt*(n.rush?12:7);n.d=Math.abs(dx)>Math.abs(dy)?(dx<0?2:3):(dy<0?1:0)}}
 draw(){const t=this.t;D('vil',0,0);
  for(let i=0;i<16;i++){const x=388+(i*37)%88,y=218+(i*23)%46,q=(t*.7+i*.37)%2;if(((x-448)/66)**2+((y-250)/34)**2<1&&q<1)R(x+q*4,y,q<.5?5:3,1,'#bfe8ff')}
  this.fw.forEach(([x,y],i)=>g.drawImage(IMG.flower,(i%2)*16,0,16,16,x,y,16,16));
  const L=[...this.ob.map(o=>[o.b,()=>D(o.n,o.x,o.y)]),[166,()=>g.drawImage(IMG.fount,(t*6|0)%3*48,0,48,48,112,120,48,48)],[146,()=>{D('stall',200,64)}],[134,()=>S('nin',16,16,8*4+0+(this.st==1?(t*8|0)%2*56:0),232,101+(this.st==2?-Math.abs(Math.sin(t*9))*4:0))],[158,()=>{const o=this.st==2;S('bigchest',16,16,o?1:0,232+(this.st==1?Math.round(Math.sin(t*50)*1.4):0),142-(this.st==1?Math.abs(Math.sin(t*14))*3:0))}]];
  for(let i=0;i<4;i++)L.push([212+(i>1?0:0),()=>g.drawImage(IMG.veg,i*16,0,16,22,20+i*20,198,16,22)]);
  for(const n of this.np)L.push([n.y+7,()=>{R(n.x-5,n.y+5,10,3,'rgba(26,42,60,.3)');const ch=this.st==2&&n.rush&&!n.mv?-Math.abs(Math.sin(t*9+n.c))*6:0;S('nin',16,16,n.c*4+n.d+(n.mv?(n.k|0)%4:0)*56,n.x-8,n.y-9+ch)}]);
  L.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]());
  P(212,56,56,20,'#e0503c',{b:'#4a1c28',e:'#ffd98a',t:2,hi:'#ff8a6a'});T('抽奖摊',240,60,'#fff6dc',{a:'c'});
  if(this.w){const k=ease.back(clamp(this.a*2.6)),y=132-46*k+Math.sin(t*3)*2;g.save();g.translate(240,Math.round(y));for(let i=0;i<12;i++){const a=t*.5+i*TAU/12;g.globalAlpha=.55*k;g.fillStyle=i%2?'#fff3a8':'#ffd35c';g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*62*k,Math.sin(a)*62*k);g.lineTo(Math.cos(a+.24)*62*k,Math.sin(a+.24)*62*k);g.fill()}g.restore();G(240,y,44,'#fff3a8',.8*k);S('sym',34,34,this.w.i,223,y-17);if(this.a>.35)T(this.w.n,240,y+22,'#fff',{a:'c',o:'#4a1c28',s:24})}
  this.effects();this.parts();
  g.save();g.globalAlpha=.11;g.drawImage(this.cl,Math.round(t*9%760)-240,30);g.drawImage(this.cl,Math.round((t*7+420)%760)-240,150);g.restore();
  for(const b of this.bf){const x=(b.x+Math.sin(t*.6+b.p)*40+t*6)%490,y=b.y+Math.sin(t*1.7+b.p)*14,w=(t*9+b.p|0)%2;R(x-(w?2:1),y,w?2:1,2,b.c);R(x+1,y,w?2:1,2,b.c)}
  const W=(x,y,w,h)=>P(x,y,w,h,'#b8743c',{b:'#4a2418',e:'#e8a860',t:2,hi:'#d8945a',lo:'#96582c'});W(6,6,116,22);S('small',16,16,18,10,9);T(this.gold,30,11,'#fff6dc');T('第 12 天',116,11,'#ffe0a8',{a:'r'});
  W(396,6,78,22);for(let i=0;i<4;i++)S('small',16,16,6,400+i*17,9);
  P(74,222,332,42,'#fff3d8',{b:'#4a2418',e:'#d08a48',t:3});P(79,227,32,32,'#7ac0e8',{b:'#4a2418',t:1});g.save();g.beginPath();g.rect(80,228,30,30);g.clip();D('seller',95-(IMG.seller.width>>1),111+228-IMG.seller.height-81+0);g.restore();T('摊主',118,227,'#c4583a',{s:10});T(this.say,118,241,'#4a2418');if((t*2|0)%2)R(394,254,4,3,'#c4583a');this.flash('#fff6d0')}
}
// 7 暗色大场景 ─ 墓园里和恶魔赌牌
class S7 extends Scene{
 constructor(){super(384,216);this.cs=[0,1,2].map(i=>({x:134+i*36,f:0,a:0}));this.idle=3;this.hp=.7;this.soul=340;this.msg='';this.em=0;this.hm='idle';this.ha=0;[this.fg,this.fx2]=mk(384,64);const k=g;g=this.fx2;for(let y=0;y<64;y++)for(let x=0;x<384;x+=2){const u=x/384*TAU,v=Math.sin(u*2+y*.09)+Math.sin(u*5-y*.13+2)*.7+Math.sin(u*9+y*.21)*.4,e=v*.5+1.1-Math.abs(y-34)/20;const q=e>1.1?.34:e>.6?.2:e>.25?.1:0;if(q)R(x,y,2,1,`rgba(150,120,190,${q})`)}g=k}
 tap(){if(this.busy)return;this.busy=1;this.idle=9;const c=pick(this.cs),i=this.cs.indexOf(c),r=pick([{s:5,n:'小丑',d:'金币翻三倍',g:1,k:1},{s:4,n:'王冠',d:'得到一件宝物',g:1},{s:1,n:'红心',d:'生命回满',g:1},{s:0,n:'黑桃',d:'恶魔拿走一半生命',g:0}]);this.pk=i;this.hm='atk';this.ha=0;
  this.after(.5,()=>{this.fl=.55;this.shk=5;this.add(.5,(t,k)=>S('bolt',64,128,Math.min(9,k*10|0),c.x-32,-4));c.r=r;c.go=1;this.lit=.5;this.burst(c.x,104,40,r.g?['#fff','#ffd98a','#ff9a5a']:['#7af0ff','#2fb0d8','#fff'],{v:130,g:60,up:20})});
  this.after(1,()=>{this.res=r;if(r.g){if(r.k){this.coins(c.x,96,40,{vy:180,vx:100,fl:184});this.soul*=3}if(r.s==1)this.hp=1;if(r.s==4)this.soul+=100}else{this.hp=Math.max(.15,this.hp/2);this.shk=6;this.ouch=.5}});
  this.after(4.4,()=>{this.res=null;c.go=0;this.pk=null;if(this.soul>9000)this.soul=340});this.after(5,()=>{c.r=null;this.busy=0;this.idle=3.4})}
 update(dt){this.idle-=dt;if(!this.busy&&this.idle<0)this.tap();this.ha+=dt;if(this.hm=='atk'&&this.ha>.62)this.hm='idle';this.lit=Math.max(0,(this.lit||0)-dt);this.ouch=Math.max(0,(this.ouch||0)-dt);for(const c of this.cs)c.a=clamp(c.a+(c.go?dt*3:-dt*3));if((this.em-=dt)<0){this.em=.09;this.ps.push({x:rnd(384),y:rnd(190,150),vx:rnd(8,-4),vy:-rnd(26,10),g:-4,l:rnd(4,2),t:0,c:pick(['#ff9a5a','#ffd98a','#d8486a']),z:1})}}
 draw(){const t=this.t,cam=Math.sin(t*.18)*14,w=(n,p,y)=>{const x=((cam*p)%384+384)%384;D(n,x-384,y);D(n,x,y)};D('moon',0,-6);w('mount',.4,-6);const fog=(p,y,a)=>{const x=((t*p)%384+384)%384;g.globalAlpha=a;D2(this.fg,x-384,y);D2(this.fg,x,y);g.globalAlpha=1},D2=(c,x,y)=>g.drawImage(c,Math.round(x),y);fog(5,96,.8);w('grave',1,-10);
  if(this.lit>.3){g.globalAlpha=.35;R(-9,-9,410,240,'#e0d0ff');g.globalAlpha=1}
  D('tree1',-46+cam*1.2,68);fog(-9,132,.9);
  for(let i=-1;i<7;i++)g.drawImage(IMG.gtile,64,52,64,44,Math.round(i*64+cam*1.5+20),172,64,44);
  G(300,96,92,'#2fd0e8',.16+.05*Math.sin(t*3));S('demon',160,144,t*7%6|0,220,36+Math.sin(t*1.6)*4,{w:this.lit>.4?'#0a0612':0});
  const sk=t*9%8|0;for(const [x,y] of [[34,28],[196,18]]){G(x+48,y+58,46,'#ff5a20',.3)}
  const hx=44;if(this.ouch>0&&(t*20|0)%2)0;else if(this.hm=='atk')S('gatk',96,48,Math.min(5,this.ha*9.6|0),hx-26,139);else S('ghero',38,48,t*6%4|0,hx,139);
  this.cs.forEach((c,i)=>{const y=88+Math.sin(t*2+i*1.3)*4-(c.a>0?10*ease.out(c.a):0),p=ease.inout(c.a),q=Math.cos(p*Math.PI),W=Math.max(1,Math.round(Math.abs(q)*24)),dim=this.pk!=null&&this.pk!=i;const col=c.r&&p>.5?(c.r.g?'#ffc05a':'#3ad8f0'):'#e0486a';G(c.x,y+15,40,col,dim?.12:.45+.12*Math.sin(t*4+i));g.globalAlpha=dim?.5:1;g.drawImage(IMG.card,q>0?0:24,0,24,30,Math.round(c.x-W/2),Math.round(y),W,30);if(q<-.6&&c.r)S('suit',18,21,c.r.s,c.x-(c.r.s==5?9:6),y+(c.r.s==5?4:8));g.globalAlpha=1});
  this.effects();this.parts();fog(16,158,1);
  g.save();g.globalAlpha=1;g.drawImage(white('tree3','#0d0716'),Math.round(-142+cam*1.6),36);g.drawImage(white('tree3','#0d0716'),Math.round(326+cam*2.6),62);g.restore();
  // 四角压暗
  if(!this.vg){const [v,x]=mk(384,216);for(let y=0;y<216;y+=2)for(let X=0;X<384;X+=2){const d=Math.hypot((X-192)/215,(y-104)/135),a=Math.round(clamp((d-.62)*1.3,0,.8)*6)/6;if(a>0){x.fillStyle=`rgba(10,4,18,${a})`;x.fillRect(X,y,2,2)}}this.vg=v}g.drawImage(this.vg,0,0);
  R(10,10,86,7,'#0d0716');R(11,11,84,5,'#3a1024');R(11,11,84*this.hp,5,'#d8304a');R(11,11,84*this.hp,1,'#ff8a8a');S('small',16,16,18,6,17);T(this.soul,25,19,'#ffd98a',{o:'#0d0716'});
  if(this.res){const r=this.res,c=r.g?'#ffd98a':'#7af0ff';T(r.n,192,26,c,{a:'c',s:24,o:'#0d0716'});T(r.d,192,54,'#f4e4ff',{a:'c',o:'#0d0716'})}else if(!this.busy)T('挑一张牌，恶魔让你先手',192,196,'#d8c0e8',{a:'c',o:'#0d0716'});this.flash('#f0e0ff')}
}
