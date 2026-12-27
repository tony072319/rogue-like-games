// 几个场景共用：带网点过渡的色带、自动描边的色块、鱼、牌、猫
(function(root){const P=root.Pen;
const H=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
P.H=H;
// 在原来的颜色上掺一点别的颜色：a 掺多少，u 盖住几成（网点）
const BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
P.tone=(x,y,w,h,c,a,u=1)=>{const k=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));x=Math.round(x);y=Math.round(y);for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){if(i<0||j<0||i>=P.W||j>=P.H||BY[(j&3)*4+(i&3)]>=(typeof u==='function'?u(i,j):u)*16)continue;const v=P.get(i,j),r=v&255,g=v>>8&255,b=v>>16&255;P.px(i,j,(255<<24|Math.round(b+(k[2]-b)*a)<<16|Math.round(g+(k[1]-g)*a)<<8|Math.round(r+(k[0]-r)*a))>>>0)}};
// 名牌：大字名字，底下一行小字
P.title=(s,x,y,c,ol,z=2)=>P.text(s,x,y,c,ol,{z,fat:1});
P.bands=(x,y,w,h,cs,soft=6)=>{const n=cs.length,b=h/n;for(let k=0;k<n;k++)P.rect(x,Math.round(y+k*b),w,Math.ceil(b)+1,cs[k]);for(let k=1;k<n;k++){const Y=Math.round(y+k*b);for(let j=-soft;j<soft;j++){const u=(j+soft)/(soft*2);P.dith(x,Y+j,w,1,j<0?cs[k]:cs[k-1],j<0?u:1-u)}}};
// 色块：inside(i,j) 在不在里头，shade(i,j) 给颜色，外头自动描一圈
P.blob=(x,y,w,h,inside,shade,ol)=>{x=Math.round(x);y=Math.round(y);for(let j=-1;j<=h;j++)for(let i=-1;i<=w;i++){if(inside(i,j)){P.px(x+i,y+j,shade(i,j))}else if(ol&&(inside(i-1,j)||inside(i+1,j)||inside(i,j-1)||inside(i,j+1)))P.px(x+i,y+j,ol)}};
const FC={0:['#1b2147','#2f3d7e','#5a74c4','#b9cdf6'],1:['#5e1226','#c5303c','#f4685a','#ffd2bd'],2:['#0d3a35','#1b7a5c','#4cc083','#d2f5c4'],3:['#6b2a0c','#d9741c','#ffb13c','#fff0b8']};
P.FC=FC;
// 鱼：嘴在 (x,y)，dir=1 头朝左（身子往右伸），-1 反过来；L 长，t 胖瘦；r 点数
P.fish=(x,y,L,s,o={})=>{const c=o.c||FC[s],dir=o.dir||1,T=Math.round(L*(o.t||.62)),bl=Math.round(L*.78),h2=T/2,w=L+2,hh=T+Math.round(L*.34),cy=hh/2|0;
 const prof=i=>{const u=i/bl;return u<0||u>1?-1:h2*Math.pow(Math.sin(Math.PI*Math.pow(u,.62)),.72)};
 const tail=(i,j)=>{const u=(i-bl*.93)/(L-bl*.93);if(u<0||u>1)return false;const a=Math.abs(j-cy);return a<=h2*(.18+u*.86)&&a>=h2*.5*Math.max(0,u-.55)};
 const fin=(i,j)=>{const u=(i-bl*.32)/(bl*.42);if(u<0||u>1)return false;const p=prof(i);return j<cy-p+1&&j>=cy-p-L*.13*Math.sin(Math.PI*Math.min(1,u*1.25))*(1-u*.4)};
 const fin2=(i,j)=>{const u=(i-bl*.5)/(bl*.22);if(u<0||u>1)return false;const p=prof(i);return j>cy+p-1&&j<=cy+p+L*.1*(1-u)};
 const ins=(i,j)=>{if(dir<0)i=w-1-i;return Math.abs(j-cy)<=prof(i)||tail(i,j)||fin(i,j)||fin2(i,j)};
 const X=dir>0?x:x-w+1,Y=y-cy;
 P.blob(X,Y,w,hh,ins,(i,j)=>{if(dir<0)i=w-1-i;const p=prof(i),v=p>0?(j-cy)/p:9;if(Math.abs(j-cy)>p||p<0)return ((i+j)&3)===0?c[0]:c[1];const u=i/bl;if(u<.24&&Math.abs(u-.235)<.8/bl&&Math.abs(v)<.8)return c[0];if(v<-.55)return c[1];if(v<.25)return ((i*3+j*5)%11<2&&u>.3)?c[1]:c[2];return v>.55&&!o.dark?c[3]:(((i+j)&1)&&v<.45?c[2]:c[3])},o.ol||'#120a1c');
 const ex=Math.round(bl*.13),ey=cy-Math.max(1,Math.round(h2*.22)),e=L>=44?3:L>=26?2:1,fx=i=>X+(dir>0?i:w-1-i);
 if(!o.noeye){for(let j=-e;j<=e;j++)for(let i=-e;i<=e;i++)if(i*i+j*j<=e*e+.6)P.px(fx(ex+i),Y+ey+j,'#fffbe8');for(let j=0;j<Math.max(1,e);j++)for(let i=0;i<Math.max(1,e);i++)P.px(fx(ex-(e>1?1:0)+i),Y+ey-(e>1?0:0)+j,'#120a1c');
 if(L>=26){const m=Math.round(L*.07)+1;for(let i=0;i<m;i++)P.px(fx(i),Y+cy+Math.round(h2*.22)+(i>m*.6?1:0),'#120a1c')}}
 return {cx:fx(bl*.52),cy:Y+cy,w,h:hh}};
P.sizeOf=r=>[0,15,17,19,22,25,28,32,36,40,45,50,55,61][r];
const NM=r=>r===1?'A':r===11?'J':r===12?'Q':r===13?'K':String(r); P.NM=NM;
// 鱼身上的号牌
P.badge=(x,y,r,s,z=1)=>{const n=NM(r),w=P.numw(n,z)+4,h=7*z+4;x=Math.round(x-w/2);y=Math.round(y-h/2);P.rect(x+1,y-1,w-2,h+2,'#120a1c');P.rect(x-1,y+1,w+2,h-2,'#120a1c');P.rect(x,y,w,h,'#120a1c');P.rect(x+1,y,w-2,h,'#fff8e4');P.rect(x,y+1,w,h-2,'#fff8e4');P.num(n,x+2,y+2,s===1?'#d83434':s===3?'#d2661a':s===2?'#1f7a3a':'#26234c',z)};
// 手里的牌
P.card=(x,y,r,s,o={})=>{const w=o.w||30,h=o.h||42,c=s===1?'#d83434':s===3?'#d2661a':s===2?'#1f7a3a':'#26234c';x=Math.round(x);y=Math.round(y);if(o.glow){P.rect(x-1,y-2,w+2,h+4,o.glow);P.rect(x-2,y-1,w+4,h+2,o.glow)}P.rect(x+1,y,w-2,h,'#1a0f12');P.rect(x,y+1,w,h-2,'#1a0f12');P.rect(x+1,y+1,w-2,h-2,o.dim?'#c9b8a0':'#fff8e4');P.rect(x+1,y+h-3,w-2,2,o.dim?'#a08c78':'#e2c79a');P.rect(x+w-2,y+2,1,h-4,'#efdcb6');P.num(NM(r),x+3,y+4,c);P.suit(s,x+(P.numw(NM(r))-7)/2+3.5,y+13,c);return {x,y,w,h,c}};
const CAT=['...oo.......oo....','..oaao.....oaao...','..oapao...oapao...','..oaaaoooooaaao...','.oaaadaadaadaaao..','.oaaaaaaaaaaaaao..','.oaaaeeaaaaeeaao..','.oaaaewaaaaewaao..','.oaabbbbpbbbbaao..','.oaabbbobobbbaao..','..oaabbbbbbbaao...','...ooaaaaaaaoo....','....oabbbbbao..oo.','...oaabbbbbaao.oao','...oaabbbbbaao.oao','...oaaabbbaaao.oao','...oaaaaaaaaaooao.','...oabboaobbaoao..','....oo.ooo.oooo...'];
const KIT=['..o.....o..','.oao...oao.','.oaaoooaao.','.oadadadao.','.oaeaaaeao.','.oaabpbaao.','..oabbbao..','..oaaaaaoo.','..oabbbaoao','..oabbbaoao','...ooooooo.'];
P.cat=(x,y,o={})=>P.art(CAT,x,y,{o:'#2a1218',a:'#f28a38',b:'#ffe2b4',d:'#b84e22',e:'#1a0f12',w:'#fff',p:'#ff7f86',...o.map},o);
P.kit=(x,y,m,o={})=>P.art(KIT,x,y,{o:'#2a1218',e:'#1a0f12',p:'#ff7f86',...m},o);
})(window);
