// 小人身上的东西，一格一个像素。锚点写在 soldier.js 里。
const CH = { k: 'ink', K: 'ink2', s: 's1', S: 's2', d: 's0', w: 'p2', W: 'p1', e: 'p0', E: 'pe', n: 'm0', m: 'm1', M: 'm2', N: 'm3', q: 'g0', g: 'g1', G: 'g2', c: 'c0', r: 'c1', R: 'c2',
  b: 'cb', B: 'cg', o: 'di', O: 'dl', u: 'sp', U: 'sl', h: 'he', H: 'hl', a: 'w0', v: 'w1', V: 'w2', x: 'w3', X: 'w4', z: 'z0', Z: 'z1', A: 'z2', f: 'l0', F: 'l1', y: 'l2', Y: 'l3', 1: 'r0', 2: 'r1', 3: 'r2', 4: 'r3', t: 't1', T: 't2', 9: 'rn', i: 'ice', 0: 'wht' };
const G = {}; const add = (n, s) => { const rows = s.trim().split('\n').map(r => r.trim()); const w = Math.max(...rows.map(r => r.length)); rows.forEach((r, i) => { if (r.length !== w) throw new Error(n + ' 第' + (i + 1) + '行宽 ' + r.length + '，应该 ' + w) }); G[n] = { w, h: rows.length, rows } };

// ===== 头 =====
add('head', `
..kkkkkkk..
.kSssssssk.
kSssssssssk
kssssssssdk
kssssssssdk
kssssssssdk
kHssssssHdk
.kdsssssdk.
..kkkkkkk..`);
add('head_foe', `
..kkkkkkk..
.kzzzzzzzk.
krRRrrrrrrk
kcrrrrrrrck
kAZZZZZZZzk
kAZZZZZZZzk
kZZZZZZZZzk
.kzZZZZZzk.
..kkkkkkk..`);
add('head_back', `
..kkkkkkk..
.kzzzzzzzk.
krRRrrrrrrk
kcrrrrrrrck
kzzzcRczzzk
kzzzrkrzzzk
kzzkrkrkzzk
.kzzkzkzzk.
..kkkkkkk..`);
// 表情：叠在头上
add('f_idle', `
...........
...........
...........
...........
...k...k...
...k...k...
...........
.....K.....
...........`);
add('f_blink', `
...........
...........
...........
...........
...........
..kkk.kkk..
...........
.....K.....
...........`);
add('f_fierce', `
...........
...........
...........
..kk...kk..
...kk.kk...
...k...k...
....kkk....
....kRk....
...........`);
add('f_scared', `
...........
...........
...........
..000.000..
..0k0.0k0..
..000.000..
...........
....kKk....
...........`);
add('f_hurt', `
...........
...........
...........
..k.....k..
...k...k...
..k.....k..
....kkk....
...k...k...
...........`);
add('f_dead', `
...........
...........
...........
..k.k.k.k..
...k...k...
..k.k.k.k..
...........
....kkk....
...........`);
add('f_happy', `
...........
...........
...........
...........
...k...k...
..k.k.k.k..
....k.k....
.....k.....
...........`);
add('f_foe', `
...........
...........
...........
...........
.yy.....yy.
..yy...yy..
...........
...kkkkk...
...........`);
add('f_foemad', `
...........
...........
...........
...........
.Yy.....yY.
..Yy...yY..
...kkkkk...
...k0k0k...
...........`);
add('f_foehurt', `
...........
...........
...........
...........
..yyy.yyy..
...........
....kkk....
...k...k...
...........`);
add('f_foedead', `
...........
...........
...........
..k.k.k.k..
...k...k...
..k.k.k.k..
...........
....kkk....
...........`);

add('mask', `
...........
...........
...........
.hhwwwwwuu.
.hhhwwwuuu.
.hhwwwwwuu.
.wwwwhwwww.
..bwwwwwo..
...........`);

// ===== 帽子：形状就是花色 =====
add('hat0', `
......k......
.....kNk.....
....kNMmk....
...kNMMmmk...
..kNMMmmmmk..
.kUUUUUUUuuk.
kmMMMmmmmmmnk
.kkkkkkkkkkk.`);
add('hat1', `
...kkk.kkk...
..kHHhkHHhk..
.kHHhhhhhhhk.
.kHhhhhhhhhk.
.kwwwwwwwwek.
kwwwwhhhwwwek
kwwwwwhwwweek
.kkkkkkkkkkk.`);
add('hat2', `
.....kkk.....
....kBBbk....
.kkkkBbbkkkk.
kBBbkbbkBBbbk
kBbbbbbbbbbbk
kbbbbbbbbbbbk
kqggGggggggqk
.kkkkkkkkkkk.`);
add('hat3', `
......k......
.....kOk.....
....kOOok....
...kOOoOok...
..kOOoOoOok..
.kOoOoOoOook.
kOOoOoOoOoook
kkkkkkkkkkkkk`);
// 十点以上的
add('hatJ', `
.....kk..kHk.
...kkhhkkHhHk
..khhhhhhkhHk
.khhhhhhhhkk.
khhhhhhhhhhk.
kggGggggggqk.
.kkkkkkkkkk..`);
add('hatQ', `
..k...k...k..
.kGk.kGk.kGk.
.kgGkgHgkGgk.
.kggggggggqk.
.kkkkkkkkkkk.`);
add('hairQ', `
..kkkkkkkkk..
.kVVVVVVVVvk.
kVVVVVVVVVVvk
kVVk.....kVvk
kVk.......kvk
kVk.......kvk
kVk.......kvk
kVVk.....kVvk
kVVk.....kVvk
kVVVk...kVVvk
.kkk.....kkk.`);
add('crown', `
.k.....k.....k.
kGk...kGk...kGk
kgGk.kGgqk.kGqk
kggGkGgggqkGgqk
kgggggggggggqqk
kgjggjgGgjggjqk
kqqqqqqqqqqqqqk
.kkkkkkkkkkkkk.`.replace(/j/g, 'h'));

// ===== 老K 的脸：每张都不一样 =====
add('king0', `
..kkkkkkkkk..
.kSsssssssdk.
kSssssssssssk
kssssssssssdk
kssssssssssdk
kssssssssssdk
knsssnnnsssnk
knnsnnnnnsnnk
knmnnnnnnnmnk
.knmnnnnnmnk.
.knnmnnnmnnk.
..knnnmnnnk..
...kknnnkk...
.....kkk.....`);
add('king1', `
..kkkkkkkkk..
.kSsssssssdk.
kGSsssssssdgk
kGgsssssssggk
kgGsssssssgqk
kGgsssssssggk
kgGHHsssHHgqk
kGgHssssshggk
.kgGssssdgqk.
.kkgdsssdgkk.
...kkkkkkk...
.............
.............
.............`);
add('king2', `
..kkkkkkkkk..
.kSsssssssdk.
kSssssssssssk
kssssssssssdk
kssssssssssdk
kVssssssssssk
kVVsVVVVVsVvk
kxVVxVVVxVVvk
kVxVVxVxVVvvk
kVVxVVxVVvVvk
kVxVVVVVVVvvk
.kVVxVVxVvvk.
..kvkVVkvvk..
...k.kk.kk...`);
add('king3', `
..kkkkkkkkk..
.kSsssssssdk.
kSssssssssssk
kssssssssssdk
kssskkkkssssk
ksssskkksssdk
kMssssksssmmk
kMMssMMMssmmk
.kMsssssssmk.
..kdssMssdk..
...kkkMkkk...
....kmMk.....
.....kk......
.............`);
add('kf_idle', `
.............
.............
.............
.............
....k...k....
....k...k....
.............`);
add('kf_blink', `
.............
.............
.............
.............
.............
...kkk.kkk...
.............`);
add('kf_fierce', `
.............
.............
.............
...kk...kk...
....kk.kk....
....k...k....
.............`);
add('kf_scared', `
.............
.............
...kk...kk...
...000.000...
...0k0.0k0...
...000.000...
.............`);
add('kf_hurt', `
.............
.............
.............
...k.....k...
....k...k....
...k.....k...
.............`);
add('kf_dead', `
.............
.............
.............
...k.k.k.k...
....k...k....
...k.k.k.k...
.............`);
add('kf_happy', `
.............
.............
.............
.............
....k...k....
...k.k.k.k...
.............`);
add('patch', `
kkkkk
.kkkk
..kkk
...k.`);
// 披风：身子后面露出两边
add('cape', `
....kkkkkkkkkkkkkkkkkkk....
..kkwwWwwwWwwwWwwwWwwwWkk..
.kwwKwwwKwwwKwwwKwwwKwwWWk.
.kwwwwWwwwwWwwwwWwwwwWwwWk.
kRrrrrrrrrrrrrrrrrrrrrrrcck
kRrrrrrrrrrrrrrrrrrrrrrrcck
kRrrrrrrrrrrrrrrrrrrrrrrcck
kRrrrrrrrrrrrrrrrrrrrrrrcck
kRrrrrrrrrrrrrrrrrrrrrrrcck
kRrrrrrrrrrrrrrrrrrrrrrrcck
kRrrrrrrrrrrrrrrrrrrrrrrcck
kRRrrrrrrrrrrrrrrrrrrrrrcck
kRRrrrrrrrrrrrrrrrrrrrrrcck
kRRrrrrrrrrrrrrrrrrrrrrrcck
kRrrrrrrrrrrrrrrrrrrrrrrcck
kRrrcrrrrrrrrrrrrrrrcrrrcck
kRrrcrrrrrrrrrrrrrrrcrrrcck
kRrrcrrrrrrrrrrrrrrrcrrrcck
krrccrrrrrrrrrrrrrrrccrrcck
krrccrrrrrrrrrrrrrrrccrrcck
kccccccccccccccccccccccccck
kwwWWwwWWwwWWwwWWwwWWwwWWek
.kkkkkkkkkkkkkkkkkkkkkkkkk.`);

// ===== 兵器 =====
add('spear', `
...k...
..kNk..
..kNk..
.kNNmk.
.kNNmk.
.kNMmk.
..kmk..
.khhhk.
khHhhhk
.kkVkk.
..kVk..
..kVk..
..kVk..
..kVk..
..kVk..
..kVk..
..kVk..
..kVk..
..kVk..
..kVk..
..kVk..
..kVk..
..kVk..
..kVk..
..kVk..
...k...`);
add('sword', `
...k...
..kNk..
..kNmk.
..kNmk.
..kNmk.
..kNmk.
..kNmk.
..kNmk.
..kNmk.
..kNmk.
.kkkkkk
kgGgggk
.kkVkk.
..kVk..
..kgk..
...k...`);
add('mace', `
..kkk..
.kXxVk.
kkxVVkk
kXxVxVk
kxVkVVk
.kkVkk.
..kVk..
..kVk..
..kVk..
..kVk..
..kVk..
..kVk..
..kVk..
...k...`);
add('shield', `
..kkkkk..
.kMMMMmk.
kMbBBbbmk
kMBBBBbmk
kMbBBbbmk
kMbbBbbmk
kmbBBBbnk
.kmmnnnk.
..kkkkk..`);
add('dagger', `
....kk.
...kNk.
..kNMk.
..kNmk.
.kNMk..
.kNmk..
.kNmk..
.kNmk..
kkkkkk.
kgGgqk.
.kkVkk.
..kVk..
...k...`);
add('bag', `
.kkkkkkk.
kOOooooqk
kOkkkkkok
kooogoook
koooooqqk
.kkkkkkk.`);
add('bigsword', `
....k....
...kNk...
..kNNmk..
..kNNmk..
..kNNmk..
..kNNmk..
..kNNmk..
..kNNmk..
..kNNmk..
..kNNmk..
..kNNmk..
..kNNmk..
..kNNmk..
..kNNmk..
kkkkkkkkk
kGggGgggk
kkkkVkkkk
...kVk...
...kVk...
..kgGgk..
...kkk...`);
add('axe', `
......k....
.kkk.kVk...
kNNmkkVkkk.
kNNmmmVmmMk
kNNmmmVmmMk
kNMmmmVmmMk
kNmkkkVkkk.
.kk..kVk...
.....kVk...
.....kVk...
.....kVk...
.....kVk...
.....kVk...
.....kVk...
.....kVk...
.....kVk...
.....kVk...
.....kVk...
.....kVk...
......k....`);
add('scepter', `
..kkkkk..
.kBBkBBk.
kBbbBbbbk
kBbbbbbbk
.kbbbbbk.
..kkgkk..
.kGgggqk.
..kkgkk..
...kgk...
...kGk...
...kgk...
...kgk...
...kgk...
...kGk...
...kgk...
...kgk...
...kgk...
..kGgqk..
...kkk...`);
// 叛军的家伙：牙签、叉子、火柴、绣花针
add('pick', `
..k..
.kXk.
.kXk.
.kXk.
.kxk.
.kxk.
.kxk.
.kxk.
.kxk.
.kxk.
.kxk.
.kxk.
.kxk.
.kxk.
.kxk.
.kxk.
.kVk.
.kVk.
.kVk.
..k..`);
add('fork', `
k.k.k.k
kNkNkNk
kMkMkMk
kMkMkMk
kMMMMmk
.kMMmk.
..kMk..
..kmk..
..kmk..
..kmk..
..kmk..
..kmk..
..kmk..
..kmk..
..kmk..
..kmk..
..knk..
..kmk..
..kmk..
...k...`);
add('match', `
..kkk..
.kccrk.
.kcrRk.
.kccrk.
..kvk..
..kXk..
..kXk..
..kxk..
..kXk..
..kXk..
..kxk..
..kXk..
..kXk..
..kXk..
..kxk..
..kXk..
..kXk..
..kXk..
...k...`);
add('needle', `
..k..
..N..
.kNk.
.kNk.
.kMk.
.kMk.
.kMk.
.kMk.
.kMk.
.kMk.
.kMk.
.kMk.
.kMk.
.kmk.
.kmk.
.kmk.
kkkkk
khHhk
khhhk
.kkk.`);
add('cracker', `
......yk...
.....Yy....
....kk.....
...kKk.....
.kkkkkkkk..
khHHhhhcck.
khhhhhhcck.
kgGggggqqk.
khhhhhhcck.
khHhhhhcck.
.kkkkkkkk..`);
// 手和靴子
add('hand', `
.kkk.
kSssk
kssdk
.kkk.`);
add('hand_foe', `
.kkk.
kAZZk
kZZzk
.kkk.`);
add('boot', `
kkkkk.
kVVvkk
kVvvvk
kkkkkk`);
add('boot_foe', `
kkkkk.
kzzzkk
kzz11k
kkkkkk`);
add('boot_king', `
kkkkk.
kGggkk
kggqqk
kkkkkk`);

// ===== 小图标 =====
add('pip0', `
...u...
..uuu..
.uuuuu.
uuuuuuu
uuuuuuu
.u.u.u.
..uuu..`);
add('pip1', `
.hh.hh.
hhhhhhh
hhhhhhh
hhhhhhh
.hhhhh.
..hhh..
...h...`);
add('pip2', `
..bbb..
..bbb..
bb.b.bb
bbbbbbb
bb.b.bb
...b...
..bbb..`);
add('pip3', `
...o...
..ooo..
.ooooo.
ooooooo
.ooooo.
..ooo..
...o...`);
add('sip0', `
..u..
.uuu.
uuuuu
uuuuu
..u..`);
add('sip1', `
.h.h.
hhhhh
hhhhh
.hhh.
..h..`);
add('sip2', `
.bbb.
.bbb.
bbbbb
bbbbb
..b..`);
add('sip3', `
..o..
.ooo.
ooooo
.ooo.
..o..`);
add('skull', `
..00000..
.0000000.
000000000
0kk000kk0
0kk0k0kk0
0000k0000
.0000000.
..0k0k0..
..00000..`);
add('drop', `
..i..
..i..
.iii.
iiiii
i0iii
.iii.`);
add('flame', `
...f...
...f...
..fFf..
..fFf..
.fFyFf.
.fFyFf.
fFyYyFf
fFyYyFf
.fFyFf.
..fff..`);
// 大数字：一笔两个像素粗，牌面和力气牌都用它（n0..n9 A J Q K x - >）
const NUM = {
  0: '.000. 00.00 00.00 00.00 00.00 00.00 00.00 00.00 .000.', 1: '..00. .000. ..00. ..00. ..00. ..00. ..00. ..00. .0000',
  2: '.000. 00.00 ...00 ...00 ..00. .00.. 00... 00... 00000', 3: '0000. ...00 ...00 ..00. ..000 ...00 ...00 00.00 .000.',
  4: '...00 ..000 .0000 00.00 00.00 00000 ...00 ...00 ...00', 5: '00000 00... 00... 0000. ...00 ...00 ...00 00.00 .000.',
  6: '..00. .00.. 00... 0000. 00.00 00.00 00.00 00.00 .000.', 7: '00000 ...00 ...00 ..00. ..00. .00.. .00.. .00.. .00..',
  8: '.000. 00.00 00.00 .000. 00.00 00.00 00.00 00.00 .000.', 9: '.000. 00.00 00.00 00.00 .0000 ...00 ...00 ..00. .00..',
  A: '..0.. .000. .000. 00.00 00.00 00000 00.00 00.00 00.00', J: '..000 ...00 ...00 ...00 ...00 ...00 00.00 00.00 .000.',
  Q: '.000. 00.00 00.00 00.00 00.00 00.00 00.00 .000. ...00', K: '00.00 00.00 0000. 000.. 000.. 0000. 0000. 00.00 00.00',
};
for (const k in NUM) add('n' + k, NUM[k].split(' ').join('\n'));
add('nT', `
00..000.
00.00.00
00.00.00
00.00.00
00.00.00
00.00.00
00.00.00
00.00.00
00..000.`);
add('n-', `
.....
.....
.....
.....
00000
00000
.....
.....
.....`);
add('n+', `
.....
.....
..00.
..00.
00000
00000
..00.
..00.
.....`);
add('n%', `
00..0
00.00
...0.
..00.
..0..
.00..
.0...
00.00
0..00`);

// ===== 收拾战场用的小物件 =====
add('bucket', `
...kkkkkkkkk...
..kmMMMMMMMmk..
.kkkkkkkkkkkkk.
.kMMMMMMMMMMMk.
.kmMNMMMMMMmmk.
.knnnnnnnnnnnk.
..kMNMMMMMMmk..
..kmMNMMMMmmk..
..knnnnnnnnnk..
...kmMMMMMmk...
...kkkkkkkkk...`);
// ===== 十三条规矩的小画，13×13 =====
add('rule0', `
.............
.kk.......kk.
kXXk.....kXXk
kxxk.....kxxk
kXXkk...kkXXk
kxxxVk.kVxxxk
kXXXXk.kXXXXk
kkkkk...kkkkk
kvvk..k..kvvk
kvvk.kVk.kvvk
kvvk..k..kvvk
kkkk..k..kkkk
.............`);
add('rule1', `
.............
..kk.....kk..
.kSSk...kSSk.
.kSSk...kSSk.
kkkkkk.kkkkkk
kRRRRkkkUUUUk
kRkkSSkSSkkUk
kRrkkSSSkkuUk
kRRRkSSSkUUUk
kRRRRkkkUUUUk
kRRRRk.kUUUUk
kkkkkk.kkkkkk
.............`);
add('rule2', `
....kkkkk....
..kkRRkuukk..
.kRRRRkuuuuk.
.kRHRRkuUuuk.
kRHHRRkUUUuuk
kRHHHRkUUUUuk
kRRHRRkuUuuuk
kRRRRRkuUuuuk
kRRRRRkuuuuuk
.kRRRRkuuuuk.
.krrRRkuuuuk.
..kkrrkuukk..
....kkkkk....`);
add('rule3', `
.............
...kkkkkk....
..kSSSSSSk...
.kwwwwwwwwkk.
kwwwwwwwwwwwk
.kWWWWWWkkwwk
.kkkSSkkkkwk.
.kSSSSSSk.kk.
.kHSSSSHk....
.kSSkkSSk....
..kSSSSk.....
...kkkk......
.............`);
add('rule4', `
.......yF....
......Fk.y...
.....k...F...
...kkkk......
..kmmmmk.....
.kmNmmmmkk...
.kNmmmmmmk...
kmNmmmmmmmk..
kmmmmmmmmmk..
kmmmmmmmmnk..
.kmmmmmmnk...
.kkmmmnnk....
...kkkkk.....`);
add('rule5', `
.............
..kkk...kkk..
.kBBBk.kBBBk.
.kBGBBkBBBBk.
..kBBBkBBBk..
...kkBkBkk...
....kkBkk....
.....kBk.....
.....kbk.....
..kkkkbkkkk..
.kvVVVbVVVvk.
.kvvvvvvvvvk.
..kkkkkkkkk..`);
add('rule6', `
.............
......k......
.k...kGk...k.
kGk..kGk..kGk
kGgk.kGk.kgGk
kGggkGGGkggGk
kGgggGGGgggGk
kGgrgggggbgGk
kggggggggggqk
kqqqqqqqqqqqk
.kkkkkkkkkkk.
.............
.............`);
add('rule7', `
.......kk....
.....kkVVk...
....kVVVVVk..
...kaVkVVVVk.
..kaVVVVVVVk.
..kaVVVVkVVk.
.kaaVVkk.kVk.
.kaaVVVk..kk.
kaaVVVVk.....
kaVVVVVk.....
kaVVVVVVk....
kkkkkkkkk....
.............`);
add('rule8', `
.k..k...k..k.
.k..k...k..k.
.k..kkkkk..k.
.k.kXXXXXk.k.
.k.kXkXkXk.k.
.k.kXXXXXk.k.
.kkkkXkXkkkk.
.kRkRRRRRkRk.
.kXk.kRRk.kXk
..k..kRRk..k.
....kXkkXk...
....kXk.kXk..
.....k...k...`);
add('rule9', `
.............
...k...k.....
..kSk.kSk.k..
..kSkkkSkkSk.
.kUUkkRRRkSk.
.kUUkRRRRkBBk
kkUkkkRRkkBBk
kSkUUkkkkSkBk
kSkkkkSkkSkkk
kOOkkkSkkUUk.
kOOOkRRRkUUUk
kOOOkRRRkUUUk
kkkkkkkkkkkkk`);
add('rule10', `
..kkkkkkkkk..
.knMMMMMMMnk.
kmkkkkkkkkkmk
kMMNMMMMMMmmk
kqgGggggggqqk
kMMNMMMMMMmmk
kMMNMMMMMMmmk
kMMNMMMMMMmmk
kqgGggggggqqk
kMMNMMMMMMmmk
.kMNMMMMMmmk.
.kkmMMMMmmkk.
...kkkkkkk...`);
add('rule11', `
.............
....kkkkk....
..kkwwwwwkk..
.kwwwwwwwwwk.
kwwwWwwwWwwwk
kwwwwwwwwwwwk
kkkkkkkkkkkkk
kRRwRRRwRRRrk
.kRRRRRRRRrk.
.kRRwRRwRRrk.
..kRRRRRrrk..
...kkkkkkk...
....kkkkk....`);
add('rule12', `
.............
.kk.......kk.
kXXk.....kXXk
kxxk.....kxxk
kxxkXX.XXkxxk
kxxXxxXxxXxxk
kxxkXX.XXkxxk
kvvk.....kvvk
kvvk.....kvvk
kvvk.....kvvk
.kk.......kk.
kkkkkkkkkkkkk
.............`);
// ===== 牌角上的大数字：7×11，两格粗。只当形状用，颜色现画现给 =====
add('N2', `
.00000.
0000000
00...00
.....00
....000
...000.
..000..
.000...
000....
0000000
0000000`);
add('N3', `
.00000.
0000000
00...00
.....00
..0000.
..0000.
.....00
.....00
00...00
0000000
.00000.`);
add('N4', `
....000
...0000
..00.00
.00..00
00...00
00...00
0000000
0000000
.....00
.....00
.....00`);
add('N5', `
0000000
0000000
00.....
00.....
000000.
0000000
.....00
.....00
00...00
0000000
.00000.`);
add('N6', `
.00000.
0000000
00...00
00.....
000000.
0000000
00...00
00...00
00...00
0000000
.00000.`);
add('N7', `
0000000
0000000
.....00
....00.
....00.
...00..
...00..
..00...
..00...
..00...
..00...`);
add('N8', `
.00000.
0000000
00...00
00...00
.00000.
.00000.
00...00
00...00
00...00
0000000
.00000.`);
add('N9', `
.00000.
0000000
00...00
00...00
00...00
0000000
.000000
.....00
00...00
0000000
.00000.`);
add('N10', `
.00..000.
000.00000
.00.00.00
.00.00.00
.00.00.00
.00.00.00
.00.00.00
.00.00.00
.00.00.00
.00.00000
.00..000.`);
add('NJ', `
..00000
..00000
....00.
....00.
....00.
....00.
....00.
00..00.
00..00.
000000.
.0000..`);
add('NQ', `
.00000.
0000000
00...00
00...00
00...00
00...00
00...00
00.0.00
00.0000
000000.
.000.00`);
add('NK', `
00...00
00..000
00.000.
00000..
0000...
0000...
00000..
00.000.
00..000
00...00
00...00`);
// ===== 怪胸口的记号：抹了黑的牌，再打个大红叉；先出手的画一道闪电，带炮仗的画个炸弹 =====
add('mk0', `
RR.....RR
RRR...RRR
.RRR.RRR.
..RRRRR..
...rrr...
..rrrrr..
.rrr.rrr.
rrr...rrr
rr.....rr`);
add('mk1', `
....yy.
...yy..
..yy...
.yyyyy.
yyyyy..
...yy..
..yy...
.yy....
.y.....`);
add('mk2', `
......y.y
.....F.Y.
....F...y
..kkRk...
.kRRRRk..
kRwRRRRk.
kRRRRRRk.
kRRRRRRk.
.kRRRRk..
..kkkk...`);
// 血条里用的：先出手的闪电、箭头；血条之间炸过来的火星
add('bolt', `
...yy
..yy.
.yy..
yyyy.
.yyyy
..yy.
.yy..
yy...
y....`);
add('tri', `
0..
00.
000
00.
0..`);
add('boom', `
..F....
F.FF..F
.FYYF..
FFYwYFF
..FYYF.
.F.FF.F
....F..`);
module.exports = { CH, G };
