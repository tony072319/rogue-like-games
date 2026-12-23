// 编号画布：lit 层吃光，top 层不吃光（红线、特效、字）
const {PAL,K}=require('./art.js');const ID=Object.fromEntries(K.map((k,i)=>[k,i+1]));const W=480,H=270;
const h2=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const LUT=[0,1,2].map(L=>[[0,0,0],...K.map(k=>{const a=h2(PAL[k][0]),n=h2(PAL[k][1]);return L===2?a:L===0?n:a.map((v,i)=>Math.max(0,Math.min(255,Math.round(v*.5+n[i]*.5+(i===0?12:i===1?-6:4)))))})]);
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
class G{constructor(){this.a=new Uint8Array(W*H);this.t=new Uint8Array(W*H)}
 px(x,y,c,top){x|=0;y|=0;if(x<0||y<0||x>=W||y>=H)return;(top?this.t:this.a)[y*W+x]=c}
 disc(x,y,r,c,top){for(let j=Math.ceil(y-r);j<=y+r;j++)for(let i=Math.ceil(x-r);i<=x+r;i++)if((i-x)**2+(j-y)**2<=r*r)this.px(i,j,c,top)}
 ring(x,y,r,w,c,top,dash=0,ph=0){for(let j=Math.floor(y-r-1);j<=y+r+1;j++)for(let i=Math.floor(x-r-1);i<=x+r+1;i++){const d=Math.hypot(i-x,(j-y));if(d<=r&&d>r-w){if(dash){const a=(Math.atan2(j-y,i-x)/6.2832+1+ph)*dash;if(a%1>.6)continue}this.px(i,j,c,top)}}}
 line(x0,y0,x1,y1,w,c,top){const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)));for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n,y=y0+(y1-y0)*k/n;if(w<=1)this.px(Math.round(x),Math.round(y),c,top);else for(let j=0;j<w;j++)for(let i=0;i<w;i++)this.px(Math.round(x-(w-1)/2)+i,Math.round(y-(w-1)/2)+j,c,top)}}
 // 逆映射贴图：任意缩放、旋转都从 6 倍图采样，线条不会糊
 spr(s,x,y,o={}){const {sc=1,sx=1,sy=1,rot=0,flip=0,top=0,ax=.5,ay=1,off=1,tint=0,inkT=.36,mono=0}=o;const S=s.S,ca=Math.cos(rot),sa=Math.sin(rot),X=sc*sx*(flip?-1:1),Y=sc*sy;const R=Math.ceil(Math.hypot(s.w,s.h)*sc*Math.max(sx,sy))+2;const q=[-.33,0,.33];
  for(let pass=0;pass<2;pass++){const L=pass?s.ink:s.fill,ox=pass?0:off,oy=pass?0:off*.5;for(let j=Math.floor(y-R);j<=y+R;j++){if(j<0||j>=H)continue;for(let i=Math.floor(x-R);i<=x+R;i++){if(i<0||i>=W)continue;let n=0,bc=0,bn=0;const cnt={};for(const v of q)for(const u of q){const dx=i+u-x-ox,dy=j+v-y-oy;const lx=(dx*ca+dy*sa)/X+s.w*ax,ly=(-dx*sa+dy*ca)/Y+s.h*ay;const m=Math.floor(lx*S),k=Math.floor(ly*S);if(m<0||k<0||m>=s.w*S||k>=s.h*S)continue;const c=L[k*s.w*S+m];if(c){n++;const z=cnt[c]=(cnt[c]||0)+1;if(z>bn){bn=z;bc=c}}}
    if(pass?n>=9*inkT:n>=5)(top?this.t:this.a)[j*W+i]=mono||(pass?(tint===2?ID.white:ID.ink):(tint||bc))}}}}
 out(light,buf,o=0){for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){const t=this.t[i];let c;if(t)c=LUT[2][t];else{const L=light(x,y)*2+B4[(y&3)*4+(x&3)]-.5;c=LUT[L<.5?0:L<1.5?1:2][this.a[i]]}buf[o+i*3]=c[0];buf[o+i*3+1]=c[1];buf[o+i*3+2]=c[2]}}
}
module.exports={G,ID,W,H,LUT};
