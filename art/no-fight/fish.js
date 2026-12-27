window.scene=()=>{const P=Pen,H=P.H;P.size(180,320);
 // 天
 P.bands(0,0,180,74,['#ffe7a8','#ffcf86','#ffac72','#f58468','#d4607a'],4);
 P.disc(136,60,17,'#fff3c4');P.disc(136,60,14,'#fffdea');
 const hill=(b,a,f,p,c)=>{for(let x=0;x<180;x++){const y=b-Math.round(a*(Math.sin(x*f+p)+.5*Math.sin(x*f*2.3+p*2)));P.rect(x,y,1,75-y,c)}};hill(64,6,.045,1.2,'#b4587c');hill(69,4,.07,3.4,'#8a4274');
 for(const [x,y,w] of [[14,12,34],[70,20,26],[126,9,40]]){P.rect(x,y,w,3,'#fff1c9');P.rect(x+5,y-3,w*.5|0,3,'#fff8df');P.rect(x+3,y+3,w-9,2,'#ffc890')}
 // 水
 P.bands(0,74,180,246,['#48c3c0','#2ea1b8','#2183a8','#1a6694','#174f7e','#153c69','#122c54','#0f2042','#0c1732'],8);
 for(let k=0;k<5;k++){const x0=14+k*40;for(let j=0;j<120;j++){const w=5+j*.07;P.dith(x0+j*.42,78+j,w,1,j<60?'#6fd9cf':'#3aa6bd',.34*(1-j/120))}}
 for(let i=0;i<46;i++){const x=H(i)*180,y=74+H(i+50)*9;P.rect(x,y,3+H(i+9)*9,1,H(i+3)>.45?'#d6fbee':'#8fe6da')}
 for(let j=0;j<7;j++)P.rect(125+H(j)*6,75+j*2,22-j*2-H(j+5)*4,1,'#fff3c4');
 // 小鱼群的影子
 for(let i=0;i<13;i++){const x=16+H(i+70)*36,y=130+H(i+90)*30;P.rect(x,y,4,1,'#155a80');P.rect(x+1,y-1,2,3,'#155a80');P.px(x+5,y-1,'#155a80');P.px(x+5,y+1,'#155a80')}
 // 水草
 for(let k=0;k<11;k++){const x0=k<6?2+k*5:150+(k-6)*6,h=30+H(k+20)*34;for(let j=0;j<h;j++){const x=x0+Math.sin(j*.17+k)*2.4;P.rect(x,268-j,2,1,j%7<2?'#1d6a66':'#124a52')}}
 // 码头、猫
 for(const x of [10,44,72]){P.rect(x,58,5,34,'#5a2f22');P.rect(x,58,2,34,'#8a5230');P.dith(x,76,5,16,'#1a6694',.45)}
 P.rect(0,52,84,3,'#e0a060');P.rect(0,55,84,4,'#a5643a');P.rect(0,59,84,1,'#4a231c');for(let x=9;x<84;x+=13)P.rect(x,52,1,7,'#6b3a26');
 P.kit(2,41,{a:'#8d93a8',b:'#e8ecf4',d:'#5d6380'});P.kit(15,41,{a:'#f7efe2',b:'#fff',d:'#e0a35c'});P.kit(28,41,{a:'#3c3448',b:'#8d86a0',d:'#2a2236'});
 P.cat(50,33);
 // 斗笠
 P.art(['.......oo.......','.....ooyyoo.....','...ooyyYYyyoo...','.ooyyyYYyyyyyoo.','oyyyyyyyyyyyyyyo','.oooooooooooooo.'],50,28,{o:'#3a1c14',y:'#e8b04c',Y:'#ffe08a'});
 // 竿、线
 P.line(64,50,104,22,'#3a1c14',2);P.line(65,49,104,21,'#c98a4a',1);const LX=104;P.rect(LX,22,1,214,'#eafcff');
 P.rect(LX-2,73,5,3,'#f4685a');P.rect(LX-2,71,5,2,'#fff8e4');
 // 线上的鱼：10（吃成 32 斤）、6、3
 const f1=P.fish(LX+1,126,64,1,{dir:1,t:.72});P.badge(f1.cx-1,f1.cy,10,1,2);
 const f2=P.fish(LX-1,164,37,2,{dir:-1,t:.62});P.badge(f2.cx,f2.cy,6,2);
 const f3=P.fish(LX+1,186,24,3,{dir:1,t:.62});P.badge(f3.cx+1,f3.cy,3,3);
 P.text('32 斤',140,86,'#ffe07a','#0f2042',{al:.5,fat:1});
 for(const [x,y] of [[96,128],[92,121],[121,196],[60,150],[150,150],[155,143]]){P.disc(x,y,1.6,'#bff4f2');P.px(x,y,'#2a7fa6')}
 // 底下的大影子
 P.fish(101,234,84,0,{dir:-1,t:.6,c:['#070d20','#0a132b','#0c1732','#0e1c3a'],ol:'#1c3a66',noeye:1,dark:1});
 P.disc(90,228,3,'#ffe07a');P.disc(91,228,1,'#1a0f12');P.num('?',46,226,'#6d9ad0',2);
 P.text('来抢的，',142,204,'#fff8e4','#0a132b',{al:.5,fat:1});P.text('还是来送的？',142,219,'#fff8e4','#0a132b',{al:.5,fat:1});
 // 手里的牌
 P.dith(0,262,180,58,'#0a1024',.5);const hand=[[2,1],[4,3],[7,2],[10,0],[11,1]];hand.forEach(([r,s],i)=>{const up=r===10?8:0,x=6+i*34,y=272-up,c=P.card(x,y,r,s,{w:32,h:46,glow:r===10?'#ffd75a':0});const L=Math.min(22,Math.round(P.sizeOf(r)*.42)+3);P.fish(x+15-L/2,y+32,L,s,{dir:1,t:.6,ol:'#3a2422'})});

 P.title('放长线',6,2,'#fff8e4','#8a3a4a');
};
