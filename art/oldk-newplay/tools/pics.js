'use strict';
// 把九张效果图重画一遍，存到 ../img。node pics.js [只画哪几张]
const { lab, save } = require('./lab'), all = ['p1', 'p2', 'p2b', 'p3b', 'p3', 'p4', 'p5', 'p6', 'p7'], want = process.argv.slice(2);
Promise.all((want.length ? [want] : [all.slice(0, 3), all.slice(3, 6), all.slice(6)]).map(L => lab(async p => { for (const k of L) { save(__dirname + '/../img/' + k + '.png', await p.evaluate(k => { Pics[k](); Draw.end(); const c = document.getElementById('cv'), o = document.createElement('canvas'), z = 4; o.width = c.width * z; o.height = c.height * z; const x = o.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, o.width, o.height); return o.toDataURL() }, k)); console.log(k) } })));
