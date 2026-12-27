// 直接拿颜色在小画布上点像素。一格 180×320，最后放大。
(function(root){
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
let W,H,B; const h2=h=>{h=h.slice(1); if(h.length===3) h=[...h].map(c=>c+c).join(''); return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))}, CA={}; const col=c=>typeof c==='number'?c:(CA[c]??=(([r,g,b])=>(255<<24|b<<16|g<<8|r)>>>0)(h2(c)));
const P={ size(w,h){W=P.W=w;H=P.H=h;B=new Uint32Array(w*h)},
 px(x,y,c){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H||c==null)return;B[y*W+x]=col(c)},
 get(x,y){return B[y*W+x]},
 rect(x,y,w,h,c){x=Math.round(x);y=Math.round(y);c=col(c);for(let j=Math.max(0,y);j<Math.min(H,y+h);j++)for(let i=Math.max(0,x);i<Math.min(W,x+w);i++)B[j*W+i]=c},
 dith(x,y,w,h,c,u){c=col(c);for(let j=Math.max(0,y|0);j<Math.min(H,y+h);j++)for(let i=Math.max(0,x|0);i<Math.min(W,x+w);i++)if(BAY[(j&3)*4+(i&3)]<(typeof u==='function'?u(i,j):u)*16)B[j*W+i]=c},
 grad(x,y,w,h,cs){for(let j=0;j<h;j++){const u=j/(h-1)*(cs.length-1),k=Math.min(cs.length-2,u|0),f=u-k;P.rect(x,y+j,w,1,cs[k]);P.dith(x,y+j,w,1,cs[k+1],f)}},
 line(x0,y0,x1,y1,c,w=1){const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let k=0;k<=n;k++)P.rect(Math.round(x0+(x1-x0)*k/n-(w-1)/2),Math.round(y0+(y1-y0)*k/n-(w-1)/2),w,w,c)},
 disc(x,y,r,c,sq=1){for(let j=-Math.floor(r*sq);j<=r*sq;j++){const w=Math.floor(Math.sqrt(Math.max(0,r*r-(j/sq)**2)));P.rect(Math.round(x)-w,Math.round(y)+j,w*2+1,1,c)}},
 // 字符画：rows 一行一个字符串，map 字符→颜色
 art(rows,x,y,map,o={}){const z=o.z||1,w=Math.max(...rows.map(r=>r.length));rows.forEach((r,j)=>[...r].forEach((ch,i)=>{const c=map[ch];if(c==null)return;const X=o.flip?w-1-i:i;P.rect(x+X*z,y+j*z,z,z,o.mono||c)}))},
 // 旧零件里的小图
 spr(n,x,y,o={}){const m=root.Draw.mas(n),S=m.s,z=o.z||1,K=root.ART.K,PAL=root.ART.PAL,w=Math.round(m.w*z),h=Math.round(m.h*z);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=Math.floor((i+.5)/z*S),b=Math.floor((j+.5)/z*S),v=m.d[b*m.w*S+a];if(v)P.px(Math.round(x)+(o.flip?w-1-i:i),Math.round(y)+j,o.mono||(o.map&&o.map[K[v-1]])||PAL[K[v-1]][1])}},
 // 字：12 号像素字，描一圈边
 text(s,x,y,c,ol,o={}){const z=o.z||1,cv=document.createElement('canvas'),g=cv.getContext('2d',{willReadFrequently:true}),F='12px "Fusion Pixel 12px Proportional SC"';g.font=F;const w=Math.ceil(g.measureText(s).width)+2;cv.width=w;cv.height=16;g.font=F;g.textBaseline='alphabetic';g.fillText(s,1,12);const d=g.getImageData(0,0,w,16).data,on=(i,j)=>i>=0&&j>=0&&i<w&&j<16&&d[(j*w+i)*4+3]>110;x=Math.round(x-(o.al||0)*(w-2)*z)-z;y=Math.round(y);if(ol)for(let j=-1;j<17;j++)for(let i=-1;i<=w;i++)if(!on(i,j)&&(on(i-1,j)||on(i+1,j)||on(i,j-1)||on(i,j+1)||(o.fat&&(on(i-1,j-1)||on(i+1,j-1)||on(i-1,j+1)||on(i+1,j+1)))))P.rect(x+i*z,y+j*z,z,z,ol);for(let j=0;j<16;j++)for(let i=0;i<w;i++)if(on(i,j))P.rect(x+i*z,y+j*z,z,z,c);return (w-2)*z},
 tw(s,z=1){const g=document.createElement('canvas').getContext('2d');g.font='12px "Fusion Pixel 12px Proportional SC"';return Math.ceil(g.measureText(s).width)*z},
 // 几个小图案
 suit(s,x,y,c,z=1){P.art(SUIT[s],x,y,{x:c},{z})},
 num(s,x,y,c,z=1){let X=x;for(const ch of String(s)){const r=NUM[ch];P.art(r,X,y,{x:c},{z});X+=(r[0].length+1)*z}return X-x-z},
 numw(s,z=1){return [...String(s)].reduce((a,ch)=>a+(NUM[ch][0].length+1)*z,0)-z},
 out(z){const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),im=g.createImageData(W,H);new Uint32Array(im.data.buffer).set(B);g.putImageData(im,0,0);const o=document.createElement('canvas');o.width=W*z;o.height=H*z;const q=o.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(cv,0,0,W*z,H*z);return o.toDataURL('image/png')},
 async font(t){const l=document.createElement('link');l.rel='stylesheet';l.href=root.FONT_BASE+'fusion-pixel-12px-proportional-sc/index.css';await new Promise(r=>{l.onload=r;l.onerror=r;document.head.appendChild(l)});await document.fonts.load('12px "Fusion Pixel 12px Proportional SC"',t)} };
const SUIT=[['...x...','..xxx..','.xxxxx.','xxxxxxx','xx.x.xx','...x...','..xxx..'],['.xx.xx.','xxxxxxx','xxxxxxx','xxxxxxx','.xxxxx.','..xxx..','...x...'],['..xxx..','..xxx..','xx.x.xx','xxxxxxx','xx.x.xx','...x...','..xxx..'],['...x...','..xxx..','.xxxxx.','xxxxxxx','.xxxxx.','..xxx..','...x...']];
const NUM={A:['.xxx.','xx.xx','xx.xx','xxxxx','xx.xx','xx.xx','xx.xx'],2:['xxxx.','...xx','...xx','.xxx.','xx...','xx...','xxxxx'],3:['xxxx.','...xx','...xx','.xxx.','...xx','...xx','xxxx.'],4:['xx.xx','xx.xx','xx.xx','xxxxx','...xx','...xx','...xx'],5:['xxxxx','xx...','xx...','xxxx.','...xx','...xx','xxxx.'],6:['.xxx.','xx...','xx...','xxxx.','xx.xx','xx.xx','.xxx.'],7:['xxxxx','...xx','...xx','..xx.','..xx.','.xx..','.xx..'],8:['.xxx.','xx.xx','xx.xx','.xxx.','xx.xx','xx.xx','.xxx.'],9:['.xxx.','xx.xx','xx.xx','.xxxx','...xx','...xx','.xxx.'],0:['.xxx.','xx.xx','xx.xx','xx.xx','xx.xx','xx.xx','.xxx.'],1:['.xx','xxx','.xx','.xx','.xx','.xx','xxxx'.slice(0,3)],J:['..xxx','...xx','...xx','...xx','...xx','xx.xx','.xxx.'],Q:['.xxx.','xx.xx','xx.xx','xx.xx','xx.xx','xxxx.','.xxxx'],K:['xx.xx','xx.xx','xxxx.','xxx..','xxxx.','xx.xx','xx.xx'],'+':['.....','..x..','..x..','xxxxx','..x..','..x..','.....'],'?':['.xxx.','xx.xx','...xx','..xx.','..xx.','.....','..xx.']};
root.Pen=P;
})(window);
