'use strict';
const { chromium } = require('playwright'), fs = require('fs');
// 原图和字体放在 art/oldk-newplay/tools，这里直接用那边的
const OLD = '../../oldk-newplay/tools/', MODS = [OLD + 'art-data', OLD + 'pal2', './pal3', ...['draw', 'soldier', 'tiles', 'army', 'bigcard', 'word', 'foe', 'kit', ...(process.env.MODS || '').split(',').filter(Boolean)].map(m => '../js/' + m)];
exports.lab = async f => { const br = await chromium.launch(), p = await br.newPage(); p.on('pageerror', e => console.log('出错', e.message)); p.on('console', m => m.type() === 'error' && console.log('CON', m.text().slice(0, 200)));
  fs.writeFileSync(__dirname + '/sheet_' + process.pid + '.html', '<!doctype html><meta charset="utf-8"><body><canvas id="cv"></canvas>' + `<script>window.FONT_BASE = '${OLD}font/node_modules/@fontsource/'</script>` + MODS.map(m => `<script src="${m}.js"></script>`).join(''));
  await p.goto('file://' + __dirname + '/sheet_' + process.pid + '.html'); if (process.env.WORDS) { await p.evaluate(s => Word.glyphs(s), process.env.WORDS); await p.evaluate(s => Word.load(s), process.env.WORDS) } try { return await f(p) } finally { await br.close(); fs.unlinkSync(__dirname + '/sheet_' + process.pid + '.html') } };
exports.save = (path, url) => fs.writeFileSync(path, Buffer.from(url.split(',')[1], 'base64'));
