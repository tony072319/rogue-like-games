window.scene=()=>{const P=Pen,H=P.H;P.size(180,320);const TOP=52,U=13,CX=88;
 P.bands(0,0,180,TOP,['#171a48','#242866','#3a3f88','#5a5aa4'],3);for(let i=0;i<26;i++)P.px(H(i)*180,H(i+60)*34,'#dfe6ff');P.disc(158,13,7,'#fff6d0');P.disc(155,11,6,'#242866');
 const LAY=['#96613d','#875539','#94614a','#7e4e40','#734647','#683f4c','#724a58','#5c3a56','#4f3455','#443052','#4a3360','#3a2b52','#312648','#2a223f','#241e37','#1f1a30'];
 for(let k=0;k<17;k++){const y=TOP+k*U;P.rect(0,y,180,U,LAY[Math.min(k,LAY.length-1)]);P.tone(0,y,180,1,'#ffffff',.14);P.tone(0,y+U-2,180,2,'#000000',.22);P.tone(0,y+U-3,180,1,'#000000',.22,.5);
  for(let i=0;i<12;i++){const x=H(k*31+i)*180,yy=y+2+H(k*17+i*3)*7,w=2+H(i+k)*6|0;P.tone(x,yy,w,2,i%2?'#ffe8c8':'#000000',i%2?.16:.24);P.tone(x+1,yy+2,Math.max(1,w-2),1,'#000000',.2)}}
 P.rect(0,TOP-3,180,3,'#3f8a3c');P.rect(0,TOP-3,180,1,'#7cc850');for(let x=0;x<180;x+=3)P.px(x+H(x)*2,TOP-4,'#7cc850');
 P.art(['.oo.......oo.','obbo.....obbo','obbbooooobbbo','.obbbbbbbbbo.','obbbooooobbbo','obbo.....obbo','.oo.......oo.'],14,TOP+U*4+3,{o:'#2a1a24',b:'#e8dcc4'});
 P.art(['..ooooo..','..obbbo..','.oobbboo.','obbrrrbbo','obrbbbrbo','obbrrrbbo','obbbbbbbo','.obbbbbo.','..ooooo..'],152,TOP+U*2+2,{o:'#2a1218',b:'#c87a4a',r:'#7a3424'});
 P.art(['...ooooo...','.oobbbbboo.','obbooooobbo','obobbbbbobo','obobooobobo','oboboboobbo','obobbbobbo.','obboooobo..','.obbbbbo...','..ooooo....'],22,TOP+U*7+1,{o:'#241420',b:'#b89a86'});
 const D=8,yk=TOP+D*U;for(let y=TOP-3;y<yk;y++){const w=12+(H(y>>1)*2|0);P.rect(CX-w,y,w*2,1,'#120e1e')}
 for(let y=TOP-12;y<yk-4;y++){P.px(CX-9,y,'#d99a54');P.px(CX-3,y,'#d99a54')}for(let y=TOP-9;y<yk-4;y+=5)P.rect(CX-9,y,7,1,'#f0bc74');
 // 头灯照亮的一圈：越远越暗
 const lx=CX+4,ly=yk-8;P.tone(0,TOP,180,320-TOP,'#0c0a1c',.55,(i,j)=>Math.min(1,Math.max(0,(Math.hypot(i-lx,(j-ly)*.9)-46)/44)));P.tone(0,TOP,180,320-TOP,'#ffd07a',.2,(i,j)=>Math.max(0,1-Math.hypot(i-lx,(j-ly)*.9)/54));
 const G=['.....xxxx.....','...xxhhhhxx...','..xhhwwhhhhx..','.xhhwhhhhhhmx.','xhhwhhhhhhhmmx','xhhhhhhhhhmmmx','.xhhhhhhhmmmx.','..xhhhhhmmmx..','...xhhhmmmx...','....xhhmmx....','.....xhmx.....','......xx......'];
 const gem=(x,y,n,dim)=>{P.art(G,x-7,y-6,{x:'#4a1606',h:dim?'#7a4430':'#ff9f2e',w:dim?'#9a5c3c':'#fff4c4',m:dim?'#5e2e22':'#d2600f'});if(!dim)for(const [a,b] of [[-11,-8],[11,-7],[10,6]]){P.px(x+a,y+b,'#fff');for(const [p,q] of [[1,0],[-1,0],[0,1],[0,-1]])P.px(x+a+p,y+b+q,'#ffd98a')}if(n)P.badge(x,y+11,n,3)};
 const deep=n=>yk+U*n-U/2;gem(62,deep(3),8);gem(126,deep(5)-3,11);gem(52,deep(6),13,1);
 // 离他还有几层
 P.rect(CX-13,yk,26,2,'#120e1e');
 const KG=['..y..yy..y..','..yy.yy.yy..','..yYyyyyYy..','..yyyyyyyy..','.osssssssso.','.oseesseeso.','.osssnnssso.','.obbbbbbbbo.','.oobbbbbboo.','orrrbbbbrrro','orrrrbbrrrro','orrrrrrrrrro','.oorrrrrroo.','..oo....oo..'],KM={o:'#1a0f1c',y:'#f4b430',Y:'#fff0a0',s:'#ffd3a4',e:'#1a0f12',n:'#e8906a'};
 P.art(KG,CX-2,yk-14,{...KM,b:'#f6efe0',r:'#a5243f'});P.disc(CX+4,yk-15,1,'#fffbe0');P.px(CX+4,yk-17,'#fff4b0');P.px(CX+1,yk-16,'#fff4b0');P.px(CX+7,yk-16,'#fff4b0');
 P.line(CX+13,yk-15,CX+13,yk-4,'#c98a4a',1);P.art(['ommmo','ommmo','ommmo','.omo.'],CX+11,yk-5,{o:'#1a0f1c',m:'#dfe6f0'});
 [['#1f7a5a','#8a4a2a',30],['#5a3a9c','#3a2a30',46],['#d2661a','#f0c060',122]].forEach(([r,b,x])=>P.art(KG,x,TOP-17,{...KM,b,r}));
 P.line(CX-20,TOP-4,CX-11,TOP-25,'#6b3a22',2);P.line(CX+20,TOP-4,CX+11,TOP-25,'#6b3a22',2);P.rect(CX-14,TOP-27,29,3,'#a5643a');P.rect(CX-14,TOP-27,29,1,'#e0a860');
 // 还剩几口气
 P.text('还剩三口气',145,TOP+U*5+1,'#fff8e4','#1f1b33',{al:.5,fat:1});for(let i=0;i<3;i++){P.suit(1,131+i*10,TOP+U*6+5,'#1a0f1c');P.suit(1,130+i*10,TOP+U*6+4,'#ff6a5c')}
 // 手里七张
 P.tone(0,246,180,20,'#0a0816',.75,(i,j)=>(j-246)/20);P.rect(0,266,180,54,'#0e0c1a');
 const hand=[[5,3],[6,3],[7,3],[9,3],[3,0],[2,1],[4,2]];hand.forEach(([r,s],i)=>P.card(3+i*25,s===3?268:274,r,s,{w:24,h:46,glow:s===3?'#ffb13c':0}));
 for(let i=0;i<4;i++)P.art(G,3+i*25+5,295,{x:'#4a1606',h:'#ff9f2e',w:'#fff4c4',m:'#d2600f'});
 P.line(3+4*25+12,298,3+4*25+12,307,'#c98a4a',1);P.art(['ommmo','ommmo','ommmo','.omo.'],3+4*25+10,307,{o:'#1a0f1c',m:'#aeb8cc'});P.art(['.xx.xx.','xxxxxxx','xxxxxxx','.xxxxx.','..xxx..','...x...'],3+5*25+9,301,{x:'#ff6a5c'});for(let y=297;y<312;y++){P.px(3+6*25+9,y,'#8a5230');P.px(3+6*25+15,y,'#8a5230')}for(let y=299;y<312;y+=4)P.rect(3+6*25+9,y,7,1,'#c98a4a');
 P.text('够得着那颗 8，气也快没了',90,250,'#ffe07a','#0e0c1a',{al:.5,fat:1});
 P.title('老K下矿',6,4,'#ffc05a','#141338');
};
