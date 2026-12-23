const {C,e,p,l,N}=require('./art.js');
let s=77;const R=()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff;
const cloud=(x,y,k=1,f=1)=>`<g transform="translate(${x} ${y}) scale(${k*f} ${k})">${p('M0 14Q-9 14 -8 7Q-7 1 0 2Q1 -7 11 -7Q19 -7 21 0Q28 -5 34 0Q40 5 36 10Q44 8 46 14Q30 18 0 14Z',C.cld,'stroke-width="1.300"')}<path d="M3 8q1 -6 7 -5q5 1 3 5q-2 3 -5 1M24 7q0 -5 5 -4q4 1 2 4q-2 2 -4 1" fill="none" stroke-width="1.200"/></g>`;
const tuft=(x,y)=>`<path d="M${x-3} ${y}q-1 -3 -2 -4M${x} ${y}v-5M${x+3} ${y}q1 -3 2 -4" fill="none" stroke-width="1.100" stroke="${C.ink}"/>`;
const tuft2=(x,y)=>p(`M${x-4} ${y}l-2 -4l3 2l1 -5l2 5l3 -3l-1 5Z`,C.gnd2,N);
const flower=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="2.300" fill="${c}" ${N}/><circle cx="${x}" cy="${y}" r=".9" fill="${C.white}" ${N}/>`;
const peak=(x,y,w,h,f)=>p(`M${x-w} ${y+h}Q${x-w*.35} ${y+h*.45} ${x-w*.12} ${y+2}Q${x} ${y-3} ${x+w*.14} ${y+3}Q${x+w*.4} ${y+h*.5} ${x+w} ${y+h}Z`,f,'stroke-width="1.300"')+`<path d="M${x-w*.05} ${y+7}q-${w*.12} ${h*.25} -${w*.28} ${h*.45}M${x+w*.08} ${y+9}q${w*.04} ${h*.2} -${w*.02} ${h*.42}M${x+w*.2} ${y+h*.33}q${w*.12} ${h*.15} ${w*.2} ${h*.4}" fill="none" stroke-width=".9"/>`;
const BG=()=>{let o=`<rect width="480" height="270" fill="${C.sky}" ${N}/>`;
 o+=`<circle cx="392" cy="33" r="25" fill="${C.moon}" stroke-width="1.300"/>`;
 o+=cloud(300,20,1.05)+cloud(66,16,1.2)+cloud(180,8,.8)+cloud(424,44,.9);
 o+=peak(70,30,74,46,C.mt1)+peak(330,34,70,42,C.mt1)+peak(200,24,86,52,C.mt1)+peak(440,40,60,36,C.mt2)+peak(130,42,66,34,C.mt2)+peak(268,44,60,32,C.mt2)+peak(10,44,60,32,C.mt2);
 o+=cloud(8,52,.9)+cloud(226,56,.75)+cloud(372,56,.85);
 o+=p('M-4 74Q40 60 96 68Q150 76 208 66Q262 58 318 68Q380 78 484 64V274H-4Z',C.gnd,'stroke-width="1.700"');
 // 路
 o+=p('M222 262Q214 228 190 206Q166 184 186 158Q206 134 176 112Q158 96 170 70L188 69Q178 94 198 110Q230 136 208 162Q190 184 214 204Q242 226 260 262Z',C.path,N);
 for(let i=0;i<54;i++){const x=12+R()*456,y=84+R()*170;(i%3?o+=tuft2(x,y):o+=tuft(x,y))}
 for(let i=0;i<22;i++)o+=flower(12+R()*456,86+R()*165,[C.peach,C.yel,C.red,C.lil][i%4]);
 // 池塘：一圈圈浪
 o+=`<g>${e(372,150,56,24,C.wat,'stroke-width="1.700"')}`;for(const [x,y] of [[340,146],[356,140],[372,147],[388,140],[404,147],[348,157],[380,157],[364,164],[396,160]])o+=`<path d="M${x-8} ${y+3}a8 6 0 0 1 16 0M${x-4.500} ${y+3}a4.500 3.500 0 0 1 9 0" fill="none" stroke="${C.watl}" class="f2" stroke-width="1.200"/>`;o+='</g>';
 for(const [x,y,k] of [[318,163,1],[426,140,.8],[60,140,1],[250,96,.8],[132,226,.9]])o+=p(`M${x-9*k} ${y}q0 -${9*k} ${8*k} -${9*k}q${10*k} 0 ${11*k} ${9*k}Z`,C.stone,'stroke-width="1.500"')+l(`M${x-2*k} ${y-6*k}q${3*k} 1 ${4*k} ${4*k}`,1);
 return o};
// 会摆的东西单独做，前后遮挡靠 y 排序
const lobes=(pts,f)=>pts.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`).join('')+pts.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r-1.600}" fill="${f}" ${N}/><path d="M${x-r*.5} ${y+r*.1}a${r*.5} ${r*.5} 0 0 1 ${r*.9} -${r*.2}" fill="none" stroke-width="1.100"/>`).join('');
const PINE=()=>`${p('M22 62Q26 46 23 30h7Q30 48 34 62Z',C.trunk)}${lobes([[13,36,9],[41,36,9],[27,40,9]],C.leaf2)}${lobes([[17,24,9],[36,24,9],[27,28,8]],C.leaf)}${lobes([[27,12,10]],C.leaf2)}`;
const PEACH=()=>`${p('M24 60Q22 46 16 38l4 -2Q26 42 27 34h5Q31 44 38 38l3 3Q33 48 34 60Z',C.trunk)}${lobes([[14,30,10],[42,30,10],[28,34,9],[19,17,10],[37,17,10],[28,11,9],[28,23,10]],C.peach)}${[[12,28],[20,14],[36,15],[43,31],[28,24],[27,8],[33,33],[21,33]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.500" fill="${C.red}" ${N}/>`).join('')}`;
// 家：歪脖子姻缘树＋小摊
const TREE=()=>`${p('M30 108Q38 84 28 66Q18 52 6 50l3 -6Q24 46 32 56Q34 40 26 28l6 -3Q42 40 42 54Q50 42 66 40l2 6Q50 52 48 68Q48 90 60 108Z',C.trunk)}${l('M36 100q4 -14 1 -26M46 102q-3 -14 -3 -24',1.200)}${lobes([[8,42,13],[66,38,13],[24,46,10],[50,46,10],[16,24,14],[56,22,14],[36,14,14],[36,32,13]],C.leaf)}${[[10,48],[22,38],[34,42],[48,40],[62,46],[42,26],[24,24],[56,30]].map(([x,y],i)=>p(`M${x-1.500} ${y}h3l${i%2?2:-1} ${12+i%3*3}l-2.500 -2l-2 2.500Z`,C.red,'stroke-width="1"')).join('')}`;
const BOOTH=()=>`${p('M6 30h58v26h-58Z',C.trunk)}${p('M6 40h58v16h-58Z',C.red)}${l('M20 40v16M35 40v16M50 40v16',1.200)}${p('M0 16L10 2h50l10 14v8q-5 5 -8.750 0q-5 5 -8.750 0q-5 5 -8.750 0q-5 5 -8.750 0q-5 5 -8.750 0q-5 5 -8.750 0q-5 5 -8.750 0q-5 5 -8.750 0Z',C.white)}${p('M8.750 16L16 2h7l-5.500 14v8q-5 5 -8.750 0ZM26.250 16L30 2h7l-2 14v8q-5 5 -8.750 0ZM43.750 16L44 2h7l1.500 14v8q-5 5 -8.750 0ZM61.250 16L58 2h2l10 14v8q-5 5 -8.750 0Z',C.red,'stroke-width="1.200"')}`;
const LAN=()=>`${l('M9 0v4',1.500)}${p('M5 3h8v3h-8Z',C.yel,'stroke-width="1.200"')}${e(9,13,8.500,8,C.red,'stroke-width="1.500"')}${l('M9 5.500v15M4.500 7q-3 6 0 12M13.500 7q3 6 0 12',1)}${p('M5 20h8v2.500h-8Z',C.yel,'stroke-width="1.200"')}${p('M8 22h2v7h-2Z',C.yel,N)}`;
const COIN=()=>`<circle cx="7" cy="7" r="6" fill="${C.yel}" stroke-width="1.600"/><rect x="5" y="5" width="4" height="4" fill="${C.white}" stroke-width="1.200"/>`;
const STAR=()=>p('M8 .8l2.200 4.900l5.200 .6l-3.900 3.600l1.100 5.200L8 12.500l-4.600 2.600l1.100 -5.200L.6 6.300l5.200 -.6Z',C.yel,'stroke-width="1.300"');
const HAND=()=>`${p('M0 6L12 0L12 4L22 6L12 8L12 12Z',C.yel,'stroke-width="1.300"')}`;
module.exports={BG,PINE,PEACH,TREE,BOOTH,LAN,COIN,STAR,HAND};
