'use strict';
// 不开浏览器就把画布存成 PNG，z 是放大几倍
const zlib = require('zlib'), fs = require('fs');
const T = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c });
const crc = b => { let c = -1; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0 };
const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + d.length)), 8 + d.length); return b };
module.exports = (file, B, z = 3) => {
  const W = B.W * z, H = B.H * z, raw = Buffer.alloc((W * 3 + 1) * H), q = B.buf; let p = 0;
  for (let y = 0; y < H; y++) { raw[p++] = 0; const s = (y / z | 0) * B.S; for (let x = 0; x < W; x++) { const i = (s + (x / z | 0)) * 4; raw[p++] = q[i]; raw[p++] = q[i + 1]; raw[p++] = q[i + 2] } }
  const h = Buffer.alloc(13); h.writeUInt32BE(W, 0); h.writeUInt32BE(H, 4); h[8] = 8; h[9] = 2;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', zlib.deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]));
};
