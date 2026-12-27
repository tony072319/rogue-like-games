window.scene=()=>{const P=Pen,H=P.H;P.size(180,320);const U=14,BASE=268,CW=22,X0=4;
 // 天亮前的高空
 P.bands(0,0,180,270,['#1e2a6b','#2c4590','#3f6cb4','#5e9bd0','#8cc6e2','#bfe4ea','#ffe9c4','#ffd09a','#ffb486'],8);
 for(let i=0;i<40;i++){const x=H(i)*180,y=H(i+99)*70;P.px(x,y,'#cfe0ff');if(H(i+7)>.86){P.px(x+1,y,'#8fb0ea');P.px(x-1,y,'#8fb0ea');P.px(x,y+1,'#8fb0ea');P.px(x,y-1,'#8fb0ea')}}
 P.disc(26,196,15,'#fff3c4');P.disc(26,196,12,'#fffdea');
 // 远山
 const peak=(cx,top,w,c1,c2)=>{for(let y=top;y<270;y++){const hw=(y-top)*w;for(let x=Math.max(0,cx-hw|0);x<Math.min(180,cx+hw);x++){const lit=x<cx-(y-top)*.12+Math.sin(y*.8)*2;P.px(x,y,y-top<16+Math.sin(x*.9)*5?(lit?'#ffffff':'#c4d8f2'):lit?c1:c2)}}};
 peak(142,126,.62,'#7fa6d6','#5e86c0');peak(74,166,.7,'#9dc0e4','#7ba4d2');
 const cloud=(x,y,s,c1,c2)=>{for(const [a,b,r] of [[0,0,9],[11,-5,12],[25,-1,10],[36,3,7],[-9,4,6]])P.disc(x+a*s,y+b*s,r*s,c1);P.rect(x-14*s,y+5*s,56*s,5*s,c1);P.rect(x-12*s,y+9*s,52*s,2,c2)};
 cloud(120,60,.55,'#e8f3ff','#a9c8ea');cloud(30,96,.4,'#d9eaff','#93b6e2');
 // 一根牌柱子：几点就有几级高，一颗点一级
 const pillar=(k,r,s,o={})=>{const x=X0+k*CW+(o.dx||0),h=r*U,y=BASE-h+(o.dy||0),c=s===1?'#d83434':s===3?'#d2661a':s===2?'#1f7a3a':'#26234c';const E=o.lit?'#ffd75a':'#2a1a2e';P.rect(x,y,CW-1,h+20,E);P.rect(x+1,y+1,CW-3,h+20,'#fff6df');P.rect(x+CW-5,y+1,3,h+20,'#e8cfa4');P.rect(x+1,y+1,CW-3,2,'#ffffff');for(let q=1;q<r;q++)P.rect(x+1,y+q*U,CW-3,1,'#ecd9b2');for(let q=0;q<r;q++){if(q===0)continue;P.suit(s,x+6,y+q*U+4,c)}
  const n=P.NM(r);P.num(n,x+(CW-1-P.numw(n))/2,y+4,c);return {x,y,w:CW-1}};
 const KG=['..y..yy..y..','..yy.yy.yy..','..yYyyyyYy..','..yyyyyyyy..','.osssssssso.','.oseesseeso.','.osssnnssso.','.obbbbbbbbo.','.oobbbbbboo.','orrrbbbbrrro','orrrrbbrrrro','orrrrrrrrrro','.oorrrrrroo.','..oo....oo..'];
 const king=(x,y,rob,bd,o={})=>P.art(KG,x-6,y-14,{o:'#1a0f1c',y:'#f4b430',Y:'#fff0a0',s:'#ffd3a4',e:'#1a0f12',n:'#e8906a',b:bd,r:rob},o);
 // 身后塌掉的
 const chunk=(x,y,w,h,a,s)=>{const c=s===1?'#d83434':s===2?'#1f7a3a':'#26234c';for(let j=-h/2;j<h/2;j++)for(let i=-w/2;i<w/2;i++){const X=x+i*Math.cos(a)-j*Math.sin(a),Y=y+i*Math.sin(a)+j*Math.cos(a),e=i<-w/2+1||i>w/2-2||j<-h/2+1||j>h/2-2;P.px(X,Y,e?'#2a1a2e':'#fff6df');P.px(X+.5,Y,e?'#2a1a2e':'#fff6df')}P.suit(s,x-3,y-3,c)};
 chunk(10,212,17,15,.5,2);chunk(7,240,17,14,-.7,2);chunk(12,190,9,7,.9,2);
 for(let i=0;i<14;i++)P.rect(3+H(i+30)*30,186+H(i+44)*70,1+H(i)*2|0||1,1+H(i+5)*2|0||1,'#fff6df');
 const A=pillar(.9,5,1,{lit:1}),B=pillar(1.9,6,0,{lit:1}),C=pillar(2.9,7,2,{lit:1}),D=pillar(3.9,8,3,{lit:1});
 king(A.x+10,A.y,'#8e1f3a','#f6efe0');king(B.x+10,B.y,'#1f7a5a','#8a4a2a');king(C.x+10,C.y,'#5a3a9c','#3a2a30');king(D.x+10,D.y,'#d2661a','#f0c060');
 // 下一格：竖 9 接着上
 {const x=X0+4.9*CW,y=BASE-9*U;for(let j=0;j<9*U;j++)if(j%6<3){P.px(x,y+j,'#fff');P.px(x+CW-2,y+j,'#fff')}for(let i=0;i<CW-1;i++)if(i%6<3)P.px(x+i,y,'#fff');P.dith(x+1,y+1,CW-3,9*U,'#fff6df',.25);P.num('9',x+8,y+4,'#fff');}
 {const x=X0+5.9*CW,y=BASE-10*U;for(let j=0;j<10*U;j++)if(j%6<3){P.px(x,y+j,'#e8f3ff');P.px(x+CW-2,y+j,'#e8f3ff')}for(let i=0;i<CW-1;i++)if(i%6<3)P.px(x+i,y,'#e8f3ff');P.num('10',x+6,y+4,'#e8f3ff')}
 {const x=X0+6.9*CW,y=BASE-11*U;for(let j=6;j<11*U;j++)if(j%6<3){P.px(x,y+j,'#ffe07a');P.px(x+CW-2,y+j,'#ffe07a')}P.num('J',x+8,y+16,'#ffe07a')}
 // 宝箱挂在 11 级高
 {const x=X0+6.9*CW+10,y=BASE-11*U;cloud(x-7,y+5,.42,'#ffffff','#b9d6f2');P.art(['..oooooooooo..','.oawwwwwwwwao.','oawwwwwwwwwwao','oaaaaaaaaaaaao','oooooyyyoooooo','oddddyoyddddoo','oddddyyyddddoo','oddddddddddddo','.oooooooooooo.'],x-7,y-9,{o:'#2a1218',a:'#a5552a',w:'#e08a3c',y:'#ffe07a',d:'#c06a30'});for(const [a,b] of [[-11,-13],[10,-15],[13,-5],[-13,-4]]){P.px(x+a,y+b,'#fff');P.px(x+a+1,y+b,'#ffe07a');P.px(x+a-1,y+b,'#ffe07a');P.px(x+a,y+b+1,'#ffe07a');P.px(x+a,y+b-1,'#ffe07a')}
  P.text('就差一张 J！',x-24,y-32,'#ffe07a','#1e2a6b',{al:.5,fat:1})}
 cloud(4,266,.9,'#ffffff','#cfe0f4');cloud(72,272,1,'#ffffff','#cfe0f4');cloud(140,268,.9,'#ffffff','#cfe0f4');
 P.text('塌了',15,166,'#fff8e4','#7a3a4a',{al:.5,fat:1});
 P.rect(0,276,180,44,'#26346e');P.dith(0,270,180,8,'#26346e',.5);
 [[3,1],[9,0],[10,1],[12,2],[2,0]].forEach(([r,s],i)=>P.card(6+i*34,276-(r===9?9:0),r,s,{w:32,h:46,glow:r===9?'#ffd75a':0}));

 P.title('老K别死',8,6,'#ffe07a','#141c4a');
};
