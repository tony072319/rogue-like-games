// 把 SVG 栅格化成 6 倍的编号图：fill＝颜色编号，ink＝墨线
const {chromium}=require('playwright');const {PAL,K,C}=require('./sprites.js');
module.exports=async(list,S=6)=>{const b=await chromium.launch(),pg=await b.newPage();await pg.setContent('<canvas></canvas>');
 const out=[];for(let i=0;i<list.length;i+=12){const part=list.slice(i,i+12);
 const r=await pg.evaluate(async({part,S,K,C})=>{const pal=K.map(k=>[1,3,5].map(i=>parseInt(C[k].slice(i,i+2),16)));const load=s=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>j(new Error('svg '+s.slice(0,200)));i.src='data:image/svg+xml;utf8,'+encodeURIComponent(s)});
  const res=[];for(const it of part){const {w,h,svg,sw=2.2}=it,o={};for(const mode of ['fill','ink']){const css=mode==='fill'?`*{stroke:none!important}.k{display:none}`+`.f{stroke:${C.yel}!important}.f2{stroke:${C.watl}!important}.g{stroke:${C.yel}!important}.gw{stroke:${C.white}!important}.g2{stroke:${C.lyel}!important}`:``;
   const s=`<svg xmlns="http://www.w3.org/2000/svg" width="${w*S}" height="${h*S}" viewBox="0 0 ${w} ${h}" stroke="${C.ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" shape-rendering="crispEdges"><style>${css}</style>${svg}</svg>`;
   const im=await load(s),c=document.createElement('canvas');c.width=w*S;c.height=h*S;const g=c.getContext('2d');g.drawImage(im,0,0);const d=g.getImageData(0,0,w*S,h*S).data,a=new Uint8Array(w*S*h*S);const memo={};
   const ik=pal[0];for(let i=0;i<a.length;i++){if(d[i*4+3]<128)continue;if(mode==='ink'){if(d[i*4]===ik[0]&&d[i*4+1]===ik[1]&&d[i*4+2]===ik[2])a[i]=1;continue}const key=d[i*4]<<16|d[i*4+1]<<8|d[i*4+2];let v=memo[key];if(v==null){let bd=1e9;pal.forEach((p,n)=>{const e=(p[0]-d[i*4])**2+(p[1]-d[i*4+1])**2+(p[2]-d[i*4+2])**2;if(e<bd){bd=e;v=n+1}});memo[key]=v}a[i]=v}
   let t='';for(let i=0;i<a.length;i+=8192)t+=String.fromCharCode.apply(null,a.subarray(i,i+8192));o[mode]=btoa(t)}res.push(o)}return res},{part,S,K,C});out.push(...r)}
 await b.close();return list.map((it,i)=>({name:it.name,w:it.w,h:it.h,S,fill:Buffer.from(out[i].fill,'base64'),ink:Buffer.from(out[i].ink,'base64')}))};
