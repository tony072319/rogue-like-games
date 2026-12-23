const {frame,END,W,H}=require('./anim.js'),fs=require('fs');const [,,a,n]=process.argv.map(Number);const N=Math.round(END*25);const b=Buffer.alloc(W*H*3);
for(let i=a;i<N;i+=n){frame(i/25,b);fs.writeFileSync(`out/f${String(i).padStart(4,'0')}.ppm`,Buffer.concat([Buffer.from(`P6 ${W} ${H} 255\n`),b]))}
