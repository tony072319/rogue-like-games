'use strict';
// 画图用的公共部分
const { chromium } = require('playwright'), fs = require('fs'), J = f => fs.readFileSync(__dirname + '/' + f + '.js', 'utf8');
const SRC = ['../js/pics', 'ranks', 'mons', 'pics2', 'pics3', '../js/art2', '../js/clip', '../js/pages2'].map(J).join(''), WORDS = '葫芦收同花宝哥俩好五朵金一对还摸不？开打！赢了只能留两张碰三炸弹顺子听挑一样红中归你捞个回来马枪再弹一下以后都冲来回就它了把换个位子老K别死两条散牌神龙连杀胡杠火海剑雨麻将来啦发财白板幺鸡东南西北风牌型大小四左右开弓斧路朕玩停手挑下桌去哪清色锅端十幺摆尾打赢';
// 开一张空白画布，把字先备好
exports.lab = async f => { const br = await chromium.launch(), p = await br.newPage(); p.on('pageerror', e => console.log('出错', e.message)); await p.goto('file://' + __dirname + '/sheet.html'); await p.evaluate(s => Word.glyphs(s), SRC + '新打法先看图老K别死'); await p.evaluate(s => Word.load(s), WORDS); try { await f(p) } finally { await br.close() } };
exports.save = (path, url) => fs.writeFileSync(path, Buffer.from(url.split(',')[1], 'base64'));
