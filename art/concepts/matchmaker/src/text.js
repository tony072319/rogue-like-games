// 像素字：用 Fusion Pixel 12px（SIL OFL 1.1）画成点阵
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const D=process.env.FUSION_PIXEL_DIR; // 解开的 @fontsource/fusion-pixel-12px-proportional-sc@5.3.1
module.exports=async strs=>{const b=await chromium.launch(),pg=await b.newPage();const css=fs.readFileSync(D+'/index.css','utf8').replace(/url\(\.\/files\/([^)]+\.woff2)\)[^;]*;/g,(m,f)=>`url(data:font/woff2;base64,${fs.readFileSync(path.join(D,'files',f)).toString('base64')}) format('woff2');`);
 await pg.setContent(`<style>${css}</style><canvas></canvas>`);const fam=/font-family:\s*'([^']+)'/.exec(css)[1];
 const r=await pg.evaluate(async({strs,fam})=>{const out=[];await document.fonts.load(`12px "${fam}"`,strs.join(''));await document.fonts.ready;for(const s of strs){const c=document.createElement('canvas');const g0=c.getContext('2d');g0.font=`12px "${fam}"`;const w=Math.ceil(g0.measureText(s).width)+1;c.width=w;c.height=14;const g=c.getContext('2d');g.font=`12px "${fam}"`;g.textBaseline='alphabetic';g.fillStyle='#000';g.fillText(s,0,11);const d=g.getImageData(0,0,w,14).data;let t='';for(let i=0;i<w*14;i++)t+=d[i*4+3]>110?'1':'0';out.push({w,h:14,t})}return out},{strs,fam});await b.close();
 return Object.fromEntries(strs.map((s,i)=>[s,{w:r[i].w,h:14,d:Uint8Array.from(r[i].t,Number)}]))};
