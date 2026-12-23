// 塔、砖、人、签上的图。先写成矢量，再由 build.js 变成像素。每种颜色写两个：夜里的、被烧红的砖照着的。
const PAL={ink:['#090b1b','#1b0d12'],inks:['#141a36','#3a1c1c'],
 roofd:['#18213f','#5a2a28'],roof:['#263460','#9a4c36'],roofl:['#3f5588','#d27c45'],rim:['#7e9cc8','#ffc777'],wood:['#1c1a35','#7a3028'],woodl:['#38335a','#c06038'],
 stoned:['#1f294c','#6d4436'],stone:['#33436f','#a86d4c'],stonel:['#5a719f','#e6a868'],gold:['#b59a62','#ffd36a'],goldd:['#7a6550','#c98234'],
 b0:['#0d1026','#2a1218'],b1:['#2a3154','#6a3a3c'],b2:['#3d4870','#93544a'],b3:['#5b6a96','#c07c58'],
 iron:['#46546f','#a88a78'],ironl:['#8194b0','#e8c8a0'],irond:['#28324a','#5e4640'],label:['#a03450','#ea4a36'],labell:['#d9a55a','#ffd860'],
 straw:['#b49a68','#ffd37c'],strawd:['#7c6a52','#c98a44'],cloak:['#2c6a68','#5cb07c'],cloakd:['#1c464f','#357656'],scarf:['#c24560','#f2503e'],skin:['#c0a5a4','#ffcf9f'],bask:['#6f5f55','#c8924e'],baskd:['#453d42','#86592f'],
 white:['#f6f3e4','#fffaf0'],yel:['#ffd75a','#ffe07a'],org:['#ff9440','#ffa94e'],red:['#ec4540','#ff5a44'],dred:['#8e2338','#b8303a'],grn:['#63e08c','#8df0a0'],dgrn:['#2f8f63','#4fae70'],ice:['#c4e6ff','#fbe9d0'],blue:['#5b8fe0','#a8a0c0'],pur:['#9a7be0','#d090c0'],
 crow:['#0e1024','#2a141a'],crowl:['#2b3560','#7a4438'],
 s0:['#0c1233','#1c1636'],s1:['#141f4a','#2a2346'],s2:['#1f3366','#3d3558'],s3:['#31508a','#5d4c68'],s4:['#5277a6','#8c6c74'],s5:['#86a3bd','#c49a86'],star:['#dfeaff','#ffe9c8'],moon:['#fbf1cf','#fff3cf'],moond:['#e6d8ac','#f0d8a0'],cld:['#3b568f','#6b5468'],cldl:['#5f7eb0','#a07c78'],
 h1:['#2b4478','#5b4660'],h2:['#1f3260','#4a3450'],h3:['#152449','#3a2640'],wat:['#1b2f5c','#6a3c40'],watl:['#2f4c84','#c87a4c'],watd:['#13224a','#40263a'],
 gnd:['#111b38','#54352c'],gndl:['#24385e','#a0683c'],gndr:['#4a6a94','#e8a458'],leaf:['#1d3d4a','#6a5a34'],leafl:['#33666a','#b89a4c'],trunk:['#1a1c34','#52302a'],
 smk:['#4c5c88','#b0806a'],smkl:['#8294b8','#f0c090'],dust:['#2d3a62','#7c5246']};
const K=Object.keys(PAL),mark=i=>'#'+[(i%8)*32+8,((i>>3)%8)*32+8,(i>>6)*64+32].map(v=>v.toString(16).padStart(2,'0')).join('');
const C=Object.fromEntries(K.map((k,i)=>[k,mark(i)])),N='stroke="none"';
const e=(x,y,rx,ry,f,o='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${o}/>`,p=(d,f,o='')=>`<path d="${d}" fill="${f}" ${o}/>`,l=(d,c,w=1.2,o='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${o}/>`,r=(x,y,w,h,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const SP={};const add=(n,w,h,svg,sw=1.2)=>{SP[n]={w,h,svg,sw}};

// 一层飞檐。锚点＝底边正中（压在砖上的那条线），往上 12 像素是上一层砖站的地方
for(const k of [3,4,5,6]){const w=k*22,W=w+52,c=W/2,h=30,y=22,a=w/2;let s='';
 s+=p(`M${c-a-1} ${y-4}h${w+2}v4h-${w+2}Z`,C.wood,'stroke-width="1"');for(let i=0;i<=k*2;i++)s+=r(c-a+i*(w/(k*2))-1.4,y-4.4,2.8,3.4,C.woodl,N);
 s+=p(`M${c-a-24} ${y-14}Q${c-a-13} ${y-5.5} ${c-a+3} ${y-4}H${c+a-3}Q${c+a+13} ${y-5.5} ${c+a+24} ${y-14}Q${c+a+11} ${y-10} ${c+a-1} ${y-13}H${c-a+1}Q${c-a-11} ${y-10} ${c-a-24} ${y-14}Z`,C.roof,'stroke-width="1.300"');
 for(let x=-a+5;x<=a-5;x+=5.5){const f=x/a;s+=l(`M${c+x} ${y-12}L${c+x+f*4} ${y-5}`,C.roofd,1.5)}
 s+=l(`M${c-a-6} ${y-10.500}l-6 4.500M${c+a+6} ${y-10.500}l6 4.500M${c-a-1} ${y-11.500}l-4 6M${c+a+1} ${y-11.500}l4 6`,C.roofd,1.2);
 s+=l(`M${c-a-22} ${y-13}Q${c-a-11} ${y-9} ${c-a+1} ${y-12}H${c+a-1}Q${c+a+11} ${y-9} ${c+a+22} ${y-13}`,C.rim,1.1);
 for(let x=-a+1;x<=a;x+=5.5)s+=r(c+x-1,y-5.600,2.2,2,C.roofl,N);
 add('eave'+k,W,h,s)}
// 塔顶：攒尖顶加塔刹
{const w=66,W=w+52,c=W/2,h=78,y=70,a=w/2;let s=p(`M${c-a-1} ${y-4}h${w+2}v4h-${w+2}Z`,C.wood,'stroke-width="1"');for(let i=0;i<=6;i++)s+=r(c-a+i*11-1.4,y-4.4,2.8,3.4,C.woodl,N);
 s+=p(`M${c-a-24} ${y-14}Q${c-a-13} ${y-5.500} ${c-a+3} ${y-4}H${c+a-3}Q${c+a+13} ${y-5.500} ${c+a+24} ${y-14}Q${c+a-4} ${y-15} ${c+10} ${y-30}H${c-10}Q${c-a+4} ${y-15} ${c-a-24} ${y-14}Z`,C.roof,'stroke-width="1.300"');
 for(const q of [-30,-23,-16,-9,-3,3,9,16,23,30])s+=l(`M${c+q*.28} ${y-29}Q${c+q*.6} ${y-16} ${c+q} ${y-5}`,C.roofd,1.4);
 s+=l(`M${c-a-22} ${y-14}Q${c-a+3} ${y-15.500} ${c-9.500} ${y-29}M${c+a+22} ${y-14}Q${c+a-3} ${y-15.500} ${c+9.500} ${y-29}`,C.rim,1.2);
 for(let x=-a+1;x<=a;x+=5.5)s+=r(c+x-1,y-5.600,2.2,2,C.roofl,N);
 s+=p(`M${c-9} ${y-29}q9 -5 18 0l-2 -4.500h-14Z`,C.goldd)+p(`M${c-1.500} ${y-33}h3v-22h-3Z`,C.goldd,'stroke-width="1"');[[6.5,-36],[6,-40.5],[5,-45],[4,-49]].forEach(([q,z])=>s+=e(c,y+z,q,1.9,C.gold,'stroke-width="1"'));s+=e(c,y-57,3.6,4,C.gold)+e(c-1,y-58,1.2,1.4,C.white,N)+l(`M${c} ${y-61}v-4`,C.gold,1.4);
 add('roof',W,h,s)}
// 砖：b0 边缘 b1 底色 b2 亮边 b3 高光。游戏里按压得多重整套换色
const brick=(o='',m='')=>r(.7,.7,20.6,14.6,C.b1,`rx="1.600" stroke="${C.b0}" stroke-width="1.400"`)+l('M2.200 3v-1h17.600',C.b3,1.2)+l('M2.200 4v9',C.b2,1.2)+l('M3 13.800h16.800v-10.500',C.b0,.9)+o;
add('brick0',22,16,brick(r(6,5,5,1.4,C.b2,N)+r(12,9,4,1.3,C.b0,N)+r(5,10,2,1.2,C.b0,N)));add('brick1',22,16,brick(r(11,5.5,6,1.3,C.b2,N)+r(5,8,3,1.3,C.b0,N)+r(13,10.5,3,1.1,C.b2,N)));add('brick2',22,16,brick(r(5,9.5,6,1.3,C.b2,N)+r(8,5,2,1.2,C.b0,N)+r(15,7,2.4,1.3,C.b0,N)));
add('hollow',22,16,brick(l('M11 1.500l-2.500 3.500 3.500 2.500 -3 3 1.500 4',C.b0,1.7)+e(10.8,7.8,4.300,3.200,C.b0,N)));
add('boom',22,16,brick(r(4.5,3.2,13,9.8,C.label,`stroke="${C.b0}" stroke-width="1"`)+r(5,3.8,12,1.4,C.labell,N)+r(5,11,12,1.3,C.labell,N)+p('M11 5.200l3 2.800 -3 2.800 -3 -2.800Z',C.labell,N)));
add('iron',22,16,r(.7,.7,20.6,14.6,C.iron,`rx="1" stroke="${C.b0}" stroke-width="1.400"`)+r(2,2,18,1.6,C.ironl,N)+r(2,12.2,18,1.6,C.irond,N)+e(4.5,7.8,1.3,1.3,C.ironl,N)+e(17.5,7.8,1.3,1.3,C.ironl,N)+l('M8 5.500l6 5M8 10.500l6 -5',C.irond,1.3));
// 石台
{let s=p('M12 1h176l4 7h-184Z',C.stone)+p('M4 8h192v5h-192Z',C.stoned)+l('M13 2h174',C.stonel,1.4)+l('M5 9h190',C.stone,1);for(let i=0;i<11;i++)s+=r(22+i*15,3.6,8,2.6,C.stoned,N);add('base',200,14,s)}
add('bell',7,9,p('M1.500 6.500q0 -5 2 -5.500q2 .5 2 5.500l1 1h-6Z',C.gold,'stroke-width=".9"')+r(2.8,7.2,1.4,1.5,C.goldd,N));
add('bigbell',26,30,l('M13 0v5',C.goldd,2)+p('M4 25q1 -3 1.500 -10q.5 -9 7.500 -10q7 1 7.500 10q.5 7 1.500 10Z',C.gold)+p('M3 24h20v3h-20Z',C.goldd)+l('M6 13h14M5.500 18h15',C.goldd,1.3)+l('M8 8q-1.500 3 -2 8',C.white,1.2)+e(13,28.300,2,1.4,C.goldd,N));

// 偷砖的人：大斗笠、红围巾，背着篓。锚点＝脚底正中
const thief=(q)=>{const {t=0,legs='s',arm='d',eye=1,up=0,lean=0,sc=0}=q;let s='';
 const L=legs==='s'?l('M17 33v5M23 33v5',C.ink,3.4):legs==='r1'?l('M17 32l-6 4 -3 -1M23 32l5 5h2',C.ink,3.4):legs==='r2'?l('M18 32l-1 6M22 32l-4 3 -4 0',C.ink,3.4):legs==='r3'?l('M22 32l-5 5 -2 0M18 32l7 3 2 3',C.ink,3.4):l('M16 34l-3 4M24 34l3 4',C.ink,3.4);
 s+=L+p('M8 17h9v15h-8.500Z',C.bask)+l('M8.500 21h8M8.700 25h8M9 29h8M11 17v15M14 17v15',C.baskd,1)+l('M7 17h11',C.straw,2);
 s+=l(sc?'M25 21q-9 1 -15 -3 -4 -2 -8 1':'M25 21q-7 3 -9 8',C.ink,4.6)+l(sc?'M25 21q-9 1 -15 -3 -4 -2 -8 1':'M25 21q-7 3 -9 8',C.scarf,2.8);
 s+=p('M15 19q6 -3 12 0l2.500 15h-16Z',C.cloak)+p('M15 19l-1.500 15h5l1 -13Z',C.cloakd,N)+l('M14 33.500h15',C.cloakd,1.2);
 s+=arm==='u'?p('M26 21l4 -11 4 1.500 -4 12Z',C.cloak)+e(32,9.500,2.2,2.2,C.skin,'stroke-width="1"')+p('M16 21l-5 -10 3.500 -2 5 10Z',C.cloak)+e(12.3,8.800,2.2,2.2,C.skin,'stroke-width="1"'):arm==='f'?p('M25 22l9 1.500 -.5 4 -9 .5Z',C.cloak)+e(34.500,25.300,2.2,2.2,C.skin,'stroke-width="1"'):p('M25 22q4 4 3 9l-4 0q0 -4 -2 -6Z',C.cloak)+e(26,31.500,2,2,C.skin,'stroke-width="1"');
 s+=`<g transform="rotate(${t} 21 16)">`+p('M14.500 14h13v5q-6.500 5 -13 0Z',C.skin)+(eye===1?e(20.500,17.500,1.1,1.5,C.ink,N)+e(25,17.500,1.1,1.5,C.ink,N):eye===2?l('M19 18q1.500 -2 3 0M23.500 18q1.500 -2 3 0',C.ink,1.2):eye===3?e(20.300,17.300,1.900,2.100,C.white,'stroke-width="1"')+e(25,17.300,1.900,2.100,C.white,'stroke-width="1"')+e(20.600,17.300,.7,.8,C.ink,N)+e(25,17.300,.7,.8,C.ink,N):l('M19 16.500l2.500 2.500M21.500 16.500l-2.500 2.500M23.500 16.500l2.500 2.500M26 16.500l-2.500 2.500',C.ink,1.1))+p('M3.500 15.500Q12 9 21 3Q30 9 38.500 15.500Q21 18.500 3.500 15.500Z',C.straw)+l('M21 4.500Q14 10 8 14.500M21 4.500Q18 10 16 15.800M21 4.500Q24 10 26 15.800M21 4.500Q28 10 34 14.500',C.strawd,1)+`</g>`;return s};
add('t_idle',42,40,thief({}));add('t_look',42,40,thief({t:-13,arm:'d',eye:1}));add('t_worry',42,40,thief({t:-17,arm:'u',eye:3,legs:'w'}));add('t_grab',42,40,thief({t:-8,arm:'u',eye:2}));
add('t_r1',42,40,thief({t:6,legs:'r1',arm:'f',eye:3,sc:1}));add('t_r2',42,40,thief({t:6,legs:'r2',arm:'f',eye:3,sc:1}));add('t_r3',42,40,thief({t:6,legs:'r3',arm:'f',eye:3,sc:1}));add('t_win',42,40,thief({t:-6,arm:'u',eye:2,legs:'w'}));
add('t_flat',46,20,l('M8 16h30',C.ink,3)+p('M6 15q17 -12 34 0Z',C.straw)+l('M12 13l5 -4M23 8v6M34 13l-5 -4',C.strawd,1)+l('M36 15l6 -9',C.cloak,3)+e(42.500,5,2.200,2.200,C.skin,'stroke-width="1"'));
// 过桥的更夫，和他那盏灯
add('watch1',16,20,l('M7 14l-2 5M9 14l1 5',C.ink,1.8)+p('M4.500 7h6l1 8h-8Z',C.crowl)+e(7.5,5,2.4,2.4,C.skin,'stroke-width="1"')+p('M3.500 4h8l-4 -3.500Z',C.crow)+l('M9 9l5 -2',C.strawd,1.2)+l('M14 7v3',C.strawd,1)+r(12,9.500,4,5,C.yel,`rx="1.500" stroke="${C.red}" stroke-width="1"`));
add('watch2',16,20,l('M8 14l0 5M8 14l0 5',C.ink,2.2)+p('M4.500 7h6l1 8h-8Z',C.crowl)+e(7.5,5,2.4,2.4,C.skin,'stroke-width="1"')+p('M3.500 4h8l-4 -3.500Z',C.crow)+l('M9 9l5 -2',C.strawd,1.2)+l('M14 7v3',C.strawd,1)+r(12,9.500,4,5,C.yel,`rx="1.500" stroke="${C.red}" stroke-width="1"`));
add('crow0',14,12,p('M2 9q0 -5 5 -5q1 -3 4 -2.500l2 1.500 -2 .8q.5 6 -5 6.200l-4 1.500Z',C.crow,N)+r(10,2.600,1,1,C.yel,N)+l('M3 7.500q3 .5 5 -1',C.crowl,1));add('crow1',18,12,p('M9 7q-3 -7 -8 -6q3 2 4 6q3 4 8 1.500l3.500 -.5 -2 -1.500q-1.500 -1.500 -3 0Z',C.crow,N));add('crow2',18,12,p('M1 5q5 -1 8 .5q3 -1.500 8 -.5q-3 4 -7 3.500q-5 1.500 -9 -3.500Z',C.crow,N));
add('bat1',14,9,p('M7 4l1.500 -2 .5 2q3 -4 5 -1.500q-2.500 .5 -3 4q-1.500 -1 -2.500 .5l-1.500 1.500l-1.500 -1.500q-1 -1.500 -2.500 -.5q-.5 -3.500 -3 -4q2 -2.500 5 1.500l.5 -2Z',C.crow,N));add('bat2',14,9,p('M7 3l1.500 -1.500 .5 2.500q3 1 4 4.500q-2 -2 -4 -1.500l-2 2l-2 -2q-2 -.5 -4 1.500q1 -3.500 4 -4.500l.5 -2.500Z',C.crow,N));

// 砖里的东西
add('g_coin',18,18,e(9,9,7,7,C.gold)+e(9,9,4.800,4.800,C.yel,N)+r(7,7,4,4,C.goldd,'stroke-width="1"'));
add('g_silver',24,18,p('M2 8q1 -3 4 -2.500q6 -5 12 0q3 -.5 4 2.500q-2 8 -10 8t-10 -8Z',C.ironl)+e(12,6.500,5,2.600,C.white,'stroke-width="1"')+l('M6 11q6 3 12 0',C.iron,1.3));
add('g_gold',26,20,p('M2 9q1 -3.500 4.500 -3q6.500 -5.500 13 0q3.500 -.5 4.500 3q-2 9 -11 9t-11 -9Z',C.yel)+e(13,7,5.600,3,C.white,'stroke-width="1"')+l('M6 12.500q7 3.500 14 0',C.org,1.5));
add('g_pearl',20,20,e(10,10,8,8,C.ice)+e(8,7.500,3,2.600,C.white,N)+l('M14.500 13q-2 3 -5 2.500',C.blue,1.3));add('g_bats',16,12,p('M8 5l1.700 -2.300 .6 2.300q3.400 -4.500 5.700 -1.700q-2.800 .6 -3.400 4.500q-1.700 -1.100 -2.900 .6l-1.700 1.700l-1.700 -1.700q-1.200 -1.700 -2.900 -.6q-.6 -3.900 -3.400 -4.500q2.300 -2.800 5.700 1.700l.6 -2.300Z',C.crow,N)+r(6.500,5,1,1,C.red,N)+r(8.500,5,1,1,C.red,N));
add('g_charm',18,24,r(3,2,12,20,C.yel,'rx="1"')+l('M6 6h6M9 6v5M6 11q3 3 6 0M7 16l4 3M11 16l-4 3',C.red,1.6));

// 好东西的图：30×30
const ic=(n,s)=>add('i_'+n,30,30,s,1.4);
ic('vine',l('M7 27Q24 22 14 15T21 3',C.ink,6.5)+l('M7 27Q24 22 14 15T21 3',C.dgrn,4)+p('M17 20q7 -3 9 2q-5 4 -9 -2Z',C.grn)+p('M12 13q-7 -3 -8 2q5 3 8 -2Z',C.grn)+p('M19 7q6 -1 7 3q-5 2 -7 -3Z',C.grn));
ic('swing',l('M4 4h22',C.strawd,3)+l('M9 4L17 22M17 4L25 19',C.straw,1.6)+p('M14 21.500l12 -4.500 1.500 3.500 -12 4.500Z',C.org)+l('M4 24q3 4 8 3',C.ice,1.6)+l('M3 18q0 2 1 3',C.ice,1.6));
ic('yank',p('M9 14h3v-4q0 -2 2 -2t2 2v-1.500q0 -2 2 -2t2 2v1q0 -1.500 2 -1.500t2 2v8q0 7 -7 7h-3q-5 0 -5 -6Z',C.skin)+l('M16 10v4M20 10v4',C.ink,1)+l('M2 12h5M1 17h5M2 22h5',C.yel,2));
ic('full',p('M6 12h18l-2 15h-14Z',C.bask)+l('M7 16h16M7.500 20h15M8 24h14M11 12v15M15 12v15M19 12v15',C.baskd,1.2)+l('M5 12h20',C.straw,3)+p('M8 11v-5h7v5ZM15 11v-7h7v7Z',C.org));
ic('hot',p('M15 2q8 7 8 15q0 10 -8 10t-8 -9q0 -4 3 -7q0 4 2.500 4.500q-1.500 -7 2.500 -13.500Z',C.red)+p('M15 13q4 4 4 8q0 5 -4 5t-4 -4.500q0 -2.500 1.500 -4q.5 2 1.500 2q-.5 -3.500 1 -6.500Z',C.yel,N));
ic('boom',p('M8 11h14v14h-14Z',C.red)+l('M8 15h14M8 21h14',C.yel,1.8)+l('M15 11q0 -5 5 -5',C.strawd,1.8)+p('M22 1l1 3.500 3.500 -1 -2 3 2 2.500 -3.500 -.5 -1.500 3 -.8 -3.500 -3.200 -.7 3 -1.800Z',C.yel));
ic('left',p('M2 15L13 5v6h14v8h-14v6Z',C.grn)+l('M12 15h12',C.dgrn,1.6));
ic('red',p('M2 15q13 -14 26 0q-13 14 -26 0Z',C.white)+e(15,15,6,6,C.red)+e(15,15,2.500,2.500,C.ink,N)+l('M5 7l2.500 3M15 4v3M25 7l-2.500 3',C.red,1.8));
ic('slow',p('M3 24q0 -4 4 -4h14q2 -8 4 -8q3 0 2 4q-1 9 -6 9h-16Z',C.straw)+e(13,15,8,8,C.org)+l('M13 15m-4.500 0a4.500 4.500 0 1 1 4.500 4.500a2.500 2.500 0 1 1 0 -4.500',C.strawd,1.6)+l('M25 12l-1 -5M27 12l2 -4',C.ink,1.4));
ic('brace',l('M6 27L20 5',C.ink,7)+l('M6 27L20 5',C.straw,4.4)+p('M14 3h13v5h-13Z',C.stonel)+l('M3 28h12',C.stone,3));
ic('combo',[0,1,2].map(i=>r(4+i*5,17-i*6,13,8,[C.org,C.yel,C.white][i],'rx="1"')).join('')+l('M2 27h26M23 24l5 3 -5 2.500',C.red,1.8));
ic('find',r(4,7,22,16,C.org,'rx="2"')+p('M15 8l-3 4.500 4.500 3 -4 3 2.500 4',C.ink,'fill-opacity="0"')+l('M15 8l-3 4.500 4.500 3 -4 3 2.500 4',C.ink,2)+p('M20 2l1.300 3.200 3.200 1.300 -3.200 1.300 -1.300 3.200 -1.300 -3.200 -3.200 -1.300 3.200 -1.300Z',C.white));
ic('late',p('M10 7h10l2 4v11l-2 4h-10l-2 -4v-11Z',C.red)+r(11,10,8,13,C.yel,N)+l('M9 11h12M9 22h12',C.gold,1.6)+l('M15 7v-4h7',C.strawd,2)+l('M1 11h5M0 16h6M1 21h5',C.ice,2));
ic('near',l('M2 9Q15 -3 28 9',C.ice,2)+l('M20 4.500Q25 6 28 9',C.yel,4)+p('M8 27l10 -19 6 3 -9 17Z',C.stone)+e(22.500,7,2.600,2.600,C.gold)+l('M5 20l-3 1M7 14l-3 0',C.red,1.8));
ic('one',[0,1,2].map(i=>r(5,4+i*8,13,6.5,C.stone,'rx="1"')+p(`M20 ${5+i*8}l6 2.200 -6 2.200Z`,C.yel)).join(''));
ic('pair',r(8,3,14,9,C.org,'rx="1"')+r(8,16,14,9,C.yel,'rx="1"')+l('M15 12v4',C.dgrn,3)+l('M4 8q-2 7 2 13M26 8q2 7 -2 13',C.grn,1.8));
module.exports={PAL,K,C,SP};
