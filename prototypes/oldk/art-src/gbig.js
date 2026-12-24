// 大个子身上一格一格画的零件。字符和 grids.js 用同一张表，自己加的颜色用希腊字母，免得和别人撞。
const CH = { 'α': 'gbk', 'β': 'gbh' };
const G = {}; const add = (n, s) => { const rows = s.trim().split('\n').map(r => r.trim()); const w = Math.max(...rows.map(r => r.length)); rows.forEach((r, i) => { if (r.length !== w) throw new Error(n + ' 第' + (i + 1) + '行宽 ' + r.length + '，应该 ' + w) }); G['g_' + n] = { w, h: rows.length, rows } };

// ===== 梅花A =====
// 抢来的皇冠：断了一个尖，瘪了一块，掉了一颗宝石
add('crown', `
.k........k..........
kGk......kGk.........
kGgk....kGggk.....kk.
kgGgk..kGgGggk..kkGk.
kggGgkkGggGgggkkGgqk.
kgggGgggggGggggGggqk.
kgghggggghhggggkkgqqk
kgghggggghhgggkaakgqk
kggggggggggggggkkggqk
kqqqgqqqqgqqqqgqqqqqk
.kkkkkkkkkkkkkkkkkkk.`);
// 牌角上的 A：手抹上去的白漆
add('A', `
..99...
..999..
.99.9..
.99.99.
.9..99.
999999.
99...99
99...99
9....99`);
// 攥着擀面杖的拳头（擀面杖竖着时候的样子）
add('fist', `
..kkkkkkk..
.kAAAAZZZk.
kAAZZZZZZzk
kkkkkkkZZzk
kAAAZZzkZzk
kkkkkkkkZzk
kAAAZZzkZzk
kkkkkkkZZzk
.kAAZZZZzk.
..kkkkkkk..`);
// 垂着的拳头
add('fist2', `
..kkkkkkk..
.kAAAZZZzk.
kAAZZZZZZzk
kAZZZZZZZzk
kAZkZZkZZkk
kAZkAZkAZzk
kZZkZZkZZzk
kzZkZzkZzzk
.kkkkkkkkk.`);
add('boot', `
...kkkkkkkk....
...kzZZzzz1k...
..kzZZzzzzzkk..
.kzAAZzzzzzz1k.
kzAAZZzzzzzz11k
kzZZzzzzzzz111k
kvvvvvvvvvvvvak
.kkkkkkkkkkkkk.`);

// ===== 小丑：火光从下面照上来，所以下巴亮、脑门暗。脸朝左偏 =====
add('jhead', `
.....kkkkkkkkkkkkk.....
...kkdddddddddddddkk...
..kddddddddddddddddddk.
.kdddddddddddddddddddk.
.kddddddddddddddddddddk
.kdddddddddddddddddkkdk
.kddddddddddddddddkssSk
.kddddddddddddddddkdsSk
.kdddddddddddddddskdsSk
.ksddddddddddddddsskssk
.kssddddddddddddsssskk.
.kssssssddddddsssssSk..
.ksssssssssssssssssSk..
.kSssssssssssssssssSk..
.kSssssssssssssssssSk..
.kSSsssssssssssssSSSk..
..kSSsssssssssssSSSk...
..kSSSsssssssssSSSSk...
...kkSSSSSSSSSSSSkk....
.....kkSSSSSSSSkk......
.......kkkkkkkk........`);
// 墨镜：近的那片大，远的那片窄
add('jspec', `
..kkk.......kkkk....
.kkkkk.....kkkkkk...
.kkkkkkkkkkkkkkkkkkk
.kkkkk....kkkkkkkk..
.kkkkk....kkkkkkkk..
.knkkk.....knkkkk...
..kmk.......kmmk....`);
// 长寿眉
add('jbrow', `
.............wwwww....
.www.......wwwwwwww...
wwwWW.....wwwWWWWwww..
wW.........W......wWw.
...................ww.
...................W..`);
// 嘴：歪着嘴坏笑（一颗金牙）、咧开大笑、说话两种
add('jm0', `
............kk
..........kk.S
kk.....kkk99kS
..kkkkk9W9GkS.
.....SkkkkkS..
......SSSS....
..............`);
add('jm1', `
............kk
kk.........k9k
k9kkkkkkkkk99k
k99W99WG9W99kS
.k9W99WGGW9kS.
..kkRRRRRkkS..
....kkkkkSS...`);
add('jm2', `
..............
...........kk.
kkkkkkkkkkk.S.
.k9W9WGW9k.S..
..kccRRck.S...
...kkkkk.S....
.....SSS......`);
add('jm3', `
............k.
..........kk..
kkkkkkkkkk..S.
..k9W9GWk..S..
...kkkkk..S...
.....SSS......
..............`);
// 手：细长指头。捏着牌的、伸过来摊开的、攥起来的
add('jhand', `
.kk.kk.kk
kSSkSSkSk
kSskSskSk
kssssssSk
kdsssssSk
.kdsssSk.
..kkkkk..`);
add('jpalm', `
....kkkkkkkk...
...kdsssssssk..
..kdssssssssSk.
..kdsddsssssSkk
.kkdsssdddssSkS
kSkssssssssSkSS
kSSksssssssSkSk
kSSkSSkSSkSSkk.
.kkkSSkSSkSSk..
..kkSSkSSkSSk..
...kSSkSSkSk...
...kSSkSSkSk...
....kkkSSkk....
......kSSk.....
.......kk......`);
add('jpoint', `
..kk.....
.kSSk....
.kSsk....
.kSsk....
.kSskkkk.
.kSskSkSk
kkssSkSkk
kSsssssSk
kdsssssk.
.kdssSSk.
..kkkkk..`);
add('jfist', `
....kkkkkkk..
...kdsssssSk.
..kdssssssSSk
.kdsssssssSSk
kSSkSSkSSkSSk
kSSkSSkSSkSSk
kSSkSSkSSkSk.
.kkkkkkkkkk..`);
// 翘头鞋，尖上挂铃铛
add('jshoe', `
............kkk..
...........krRGk.
..........krkkgqk
.kkkkkkk..krk.kk.
krRrrrrrkkrrk....
krrrrrrrrrrrk....
kcrrrrrrrrrk.....
kRRRRrrRRRk......
.kkkkkkkkk.......`);
add('jbell', `
..kk..
.kGgk.
kGggqk
kggkqk
kqkkqk
.kkkk.`);
// 手里洗的牌：背面、正面
add('jcardb', `
kkkkkkkkk
kwwwwwwWk
kwrRrRrWk
kwRrRrRWk
kwrRrRrWk
kwRrRrRWk
kwrRrRrWk
kwRrRrRWk
kwrRrRrWk
kwRrRrRWk
kWWWWWWek
kkkkkkkkk`);
add('jcardf', `
kkkkkkkkk
kwwwwwwWk
kwwwwwwWk
kwwwkwwWk
kwwkkkwWk
kwkkkkkWk
kwwkkkwWk
kwwkwkwWk
kwkwwwkWk
kwwwwwwWk
kWWWWWWek
kkkkkkkkk`);
// ===== 桌上的零碎 =====
add('seed0', `
...kkkk..
.kkTTTkk.
kTTkkkktk
.kkTTtkk.
...kkkk..`);
add('seed1', `
.....kkk
...kkTTk
..kTTkkk
.kTkkkTk
kTkkkTk.
kkkTtk..
.kkkk...`);
add('seed2', `
..kk..
.kTkk.
.kTkTk
kTkkTk
kTkkTk
kkkktk
.kttk.
..kk..`);
module.exports = { CH, G };
