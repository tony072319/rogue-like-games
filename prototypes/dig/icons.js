'use strict';
// 图标：换家伙、捡宝贝、按键提示用的小图。大的 22 见方，小的 11 见方，锚点都在正中。
// 字符画只画里头（大的 20 见方，小的 9 见方），最外一圈黑边由 sp 自己描。光一律从左上来，左上亮、右下暗。
(function (root) {
const PX = root.PX || require('./px.js'), { C, sprite, make } = PX;
const CH = { k: 'ink', 5: 'ga', 6: 'gb', 7: 'gc', 8: 'uh', a: 'oa', b: 'ob', c: 'oc', d: 'od', 1: 'la', 2: 'lb', 3: 'lc', 4: 'ld', R: 'ra', S: 'rb', T: 'rc', C: 'ca', D: 'cb', E: 'cc', F: 'fa1', G: 'fa2', H: 'fa3', J: 'fa4', i: 'i0', j: 'i1', l: 'i2', L: 'i3', t: 'w0', u: 'w1', v: 'w2', V: 'w3', p: 'k0', P: 'k1', r: 'k2', O: 'k3', q: 'q0', w: 'q1', x: 'q2', y: 'q3', z: 'za', Z: 'zb', Y: 'zc', M: 'b0', N: 'b1', Q: 'b2', e: 'by', h: 'bo', s: 's0', I: 's1', U: 's2', B: 'ba', A: 'bb', f: 'fa', g: 'fb', W: 'ug', X: 'uf' };
// 描一圈：上下左右挨着画的空格都填 ink
const rim = s => make(s.w + 2, s.h + 2, p => { const at = (x, y) => x >= 0 && y >= 0 && x < s.w && y < s.h ? s.d[y * s.w + x] : 0; for (let y = -1; y <= s.h; y++) for (let x = -1; x <= s.w; x++) p(x + 1, y + 1, at(x, y) || (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ? C.ink : 0)) });
const sp = s => rim(sprite(s.trim().split('\n').map(r => r.trim()), CH));

const S = {
  // ==================== 换更好的家伙 ====================
  // 钻头：铜箍、钢锥子，螺纹一圈一圈往尖上收
  drill: sp(`
...666...abb........
.777666.adbb........
.777765adcb5........
667775adcb657.......
56675adcb7556.......
5565accb77676.......
.55accb8765865......
..abcb577687657.....
.abba5776587656.....
abba57666877586.....
aaaC766558765765....
aaC6555576758765....
...55CC6665577686...
......655C5766586...
........CC6665877...
.........655C57765..
.............666586.
...............C576.
................666.
...................8`),
  // 喷气背包：两个小罐子，中间一块表，底下喷火
  speed: sp(`
..ccb..........ccb..
.cddcb........cddcb.
cddccbb......cddccbb
baaaaaa......baaaaaa
6877655.cccb.6877655
6877655cd88cb6877655
6877655d8S88b6877655
6877655c88S8b6877655
6877655bc88ca6877655
6877655.bbaa.6877655
.67655........67655.
..bca..........bca..
.cdcba........cdcba.
.HJJJH........HJJJH.
GHJ8JHG......GHJ8JHG
GHJ8JHG......GHJ8JHG
.GHJJG........GHJJG.
.FGHHG........GHJG..
..GHG..........GHF..
...G...........G....`),
  // 绳子拖着两块矿
  carry: sp(`
..............ddd4..
.............d4..42.
.............44...4.
.............44..42.
............dd4442..
...........4222.....
...llll...dd4.......
.lllLLlll422.rrr....
lllLLlllldd4rrOOrP..
jjllllll422rrOOrrPPp
jjjjlllidd4PrrrrPPpp
jjjjjjli422PPrrPPppp
dd2dd2ddd4d2dd2dd2dd
d24d244d242d24d24d24
jjjjjj42d42iPPPppppp
jjjjj42i.42iPPPppppp
.jjjj2iii.2PPPPpppp.
..jjjiiii..PPPpppp..
...jjiii....PPppp...
....jii......Ppp....`),
  // 光炮：炮口射出一道青光
  gun: sp(`
................z..z
.............z..Z.Z.
..............ZZYZZ.
..............ZYYYZZ
.............zYYYYZ.
............zYYYYZ..
.......cc..zYYYZz.z.
......acddzYYYz.....
.......addcYYz......
.....66.addccz......
....67776adccb......
..ab777766accba.....
.66db7766kkkkba.....
.677dbkkkdcccka.....
.7777bkddcaaccbk....
cc7666kdcaddabbk....
ccb665kccaddabbk....
..b665kccbaabbak....
......kkcbbbbak.....
........kkkkkk......`),
  // 炮沿着铜轨跑，两头有箭头
  turn: sp(`
........zYYz........
.......zZYYZz.......
.......cddccb.......
......cdddcbba......
.......aaaaaa.......
.......677655.......
...d...677655...c...
..dd...677655...cc..
.ddc..cddccbba..ccb.
dddc..67766555..ccbb
.ddc.bccbkkcccb.ccb.
..dc.cdcakkcdcb.cb..
...c.ccbakkccba.b...
.....kbaakkbbak.....
....ddccccccccbb....
..ddccbbbbbbbbbbbb..
.dcbbaaaaaaaaaaabbb.
dcbaaEDDDDDDCCCCaabb
cbaEEDDDDDCCCCCCCCab
ba.................a`),
  // 虚线瞄准线、准星
  sight: sp(`
............TS......
............TS......
.........TT.TS.SS...
........TT..TS..SS..
........T........S..
....................
......TTTT..8Z..SSSS
......SSSS..Zz..RRRR
....................
.........YZ......R..
.........Zz.SR..RR..
............SR.RR...
......YZ....SR......
......Zz....SR......
....................
...YZ...............
...Zz...............
....................
YZ..................
Zz..................`),
  // 加厚的玻璃罩子，中间一面小盾
  hull: sp(`
.......ddddcc.......
.....ddccccccbb.....
...ddccaaaaaaccbb...
..ddcaaEEEEEEaabbb..
..dcaEE88EEDDDDabb..
.dcaEE8EEDDDDDDDabb.
.dcaE8EEDDDDDDDCabb.
dcaEE8E77777776DCaba
dcaEEEE78777665DCaba
dcaEEED78776665CCaba
dcaEEDD78776665CCaba
dcaEDDD78776665CCaba
dcaEDDDC777665CCCaba
dcaEDDDD77665CCCCaba
dcaEDDDDC765CCCCCaba
dcaEDDDDDC5CCCCCCaba
dddddddddddccccccccb
cdccccccccccbbcccbba
bbabbbbbbbbbbbbbbaba
aaaaaaaaaaaaaaaaaaaa`),
  // 怪眼睛和快走完的钟
  meter: sp(`
.....ddddc..........
...ddccccccc........
..dcbbbSkbbcb.......
.dcbdddSkddbcb......
.dcddddSkdddcb......
dcbdddkSkdddbcb.....
dcbddddkkdddbcb.....
dcbdddddkdddbcb.....
dcbddddddWWWbcb.....
ccbdddddWWQ.Q.Q.....
.cbbdddWWQNQNQNQ....
.ccbbWWWQNMMMMMMNQ..
..ccbbbQNMMeeeeMMNQ.
...ccbQNMMeeekeeMMN.
.....cQNMeeekkkehMMN
......NMMheekkkhhMMN
......QNMMheekhhMMN.
.......NNMMhhhhMMN..
........NNMMMMMNN...
..........NNNNN.....`),
  // 扳手和一颗钴
  fix: sp(`
............7777....
...........7776.....
..........7776......
..........777.....6.
..........7766...66.
..........776666666.
..........7666666655
.........7766666655.
........7766555555..
.......77665..55....
......77665.........
.....77665....rr....
....77665...rrrPPP..
...77665...rOOrPPPP.
..77665...rOOrPPPPpp
.77665....rOrrPPPpp.
77665.....rrPPPPppp.
7k665......rPPPppp..
7665........PPppp...
.65...........pp....`),
  // ==================== 捡来的宝贝 ====================
  // 升降台：井里一块板、两条绳子
  lift: sp(`
IUs..4........4..UIs
UIsc.3........3.cUIs
IIsc.4...d....4.cIIs
ssc..3..ddc...3..css
UIsc.4.ddccb..4.cUUI
IIsc.3dddccbb.3.cIIs
IIsc.4..dcb...4.cIIs
sssc.3..dcb...3.csss
UUIc.4..dcb...4.cUIs
IIsc.3..dcb...3.cIIs
IIsc.4..dcb...4.cIIs
sssc.3..bba...3..css
UIc..4........4..cUI
IIc.bccb....bccb.cIs
IIc44444444444444cIs
ssc33333333333332css
UIc22222222222221cUI
IIsc1..........1cIIs
IIsc............cIIs
sssc............csss`),
  // 传送圈
  tele: sp(`
.......xxxxxx.......
.....xxyyyyxxww.....
...xxyywwwwwqxxww...
..xxywwzzzzztqqxww..
..xywwZZZZzzztqqww..
.xywwZZZZZZzzztqqww.
.xywZZCCCYYZzzttqww.
xywZZCCCCCCYzzttCqwq
xywZCCttttCYzzttCqwq
xywCCttzzYYYzzttCqwq
xywCttzzYYYzzttCCqwq
xxwCttzzYCttttCCZqwq
xxqCttzzYCCCCCCZZqwq
.wxqttzzZYYCCCZZqwq.
.wxqqtzzzZZZZZZqqwq.
..wxqqtzzzZZZZqqwq..
..wwwqqtzzzzzqqwqq..
...wwwwqqqqqqwwqq...
.....wwwwwwwwqq.....
.......qqqqqq.......`),
  // 炸药：一捆三根
  bomb: sp(`
..............H.....
...............J..H.
...........443.JJH..
..........4..3J88JJG
.........3....HJJH..
........cddc..H..J..
.......cdkddb....G..
.cddc..bccccb.cddc..
cdddcb.STTSSR.cdddcb
bccccb.STTSSR.bccccb
STTSSRkSTTSSRkSTTSSR
STTSSRkSTTSSRkSTTSSR
BBBBBBkBBBBBBkBBBBBB
AAABBBkAAABBBkAAABBB
BBBBBBkBBBBBBkBBBBBB
STTSSRkSTTSSRkSTTSSR
STTSSRkSTTSSRkSTTSSR
STTSSRkSTTSSRkSTTSSR
SSSSRRkSTTSSRkSSSSRR
.RRRR..SSSSRR..RRRR.`),
  // 小地鼠：一身铜，鼻子是钻头，也围着红围巾
  mole: sp(`
.....S..............
.....5..............
....bcccbb..........
..bcdddcccbb........
.bcdddcccccbb.......
.cdddccccccccb......
bcddccccc88kcb......
bcdccccc8kkkkca.....
cdccccccckkkkca677..
cccccccccckkccb67875
bccccccccccccbb677..
bbcccccccccbbba66...
.TTSSSSSSSSSSR......
TSSRSSSSSSSRR.......
SR.56777666567......
S..5677766657876....
...5677666556676....
....566655.5.5.5....
...bccb..bccb.......
...aaaa..aaaa.......`),
  // 光泡包着家
  shield: sp(`
.......ZZZZZZ.......
.....ZZYYEEEEEE.....
...ZZYYDDDDDDEEEE...
..ZZYDDDDDDDCCCDEE..
..ZYDDDDDDDCCCCCDE..
.ZYDDDDccccbCCCCCDE.
.ZYDDdccEEDbbCCCCDE.
ZYDDdcE8EEDDDbbCCCDD
ZYDDcE8EEDDDDCbCCCDD
ZEDdcEEEDDDDDCCbCCED
ZEDdEEEDDDDDCCCbCCED
ZEDdEEDDDDDDCCCbCCED
ZEDcccccccccbbbbbCED
.EEbbbbbbbbbbaaaaED.
.EECCCCCCCCCCCCCCED.
..EDCCCCCCCCCCCCED..
..EEDCCCCCCCCCCEDD..
...EEDDCCCCCCEEDD...
.....EEDDEEEEDD.....
.......DDDDDD.......`),
  // 古旧的箱子，缝里透光
  box: sp(`
....................
....................
....bb44444444bb....
..44bcb333333bcb33..
.443bcb333333bcb332.
.433bcb333333bcb332.
43222bb222222bb22221
4333bcb333333bcb3322
4333bcb333333bcb3322
bccccccbcddcbcccccba
wxyyyyyxckkbxyyyyyxw
wxyyyyyxbkkaxyyyyyxw
baaaaaaaabbaaaaaaaaa
4333bcb333333bcb3322
4333bcb333333bcb3322
32222bb222222bb22221
4333bcb333333bcb3322
4333bcb333333bcb3321
bccccccbbbbbbbbbbbba
aaa..............aaa`),
  // 石头巨人掌心里的小太阳
  relic: sp(`
........UII.........
....UI..UIs.UI......
....UIs.UIs.UIs.....
....UIs.UIs.UIs.UI..
....UIs.UIs.UIs.UIs.
....UIskUIskUIs.UIs.
....UIskIIskIIskUIs.
....UII.ccccccIsIIs.
UI..UIcHHJJJJHHcIIs.
UII.UcHJJ8888JJHcIs.
UIIsIcHJ888888JHcIs.
.UIIIcHJ888888JHcIs.
..UIIcHJ888888JHcIs.
...IIcHJJ8888JJHcss.
....IIcHHJJJJHHcss..
....UIIsccccccssss..
.....UIIIssssssss...
......UIIIssssss....
......UIIssssss.....
......sssssssss.....`),
  // ==================== 圆按钮上的大图 ====================
  // 抓：厚手套从上面攥住一块铁，拇指在左、三根手指从右边扣过来
  grab: sp(`
......EDDDDDCC......
.....EEEDDDDDCC.....
.....d44444444433...
...ddd4444444444433.
..ddd444444444444433
.ddd4444444444444433
.dd44............433
dd44.llllllj.dd44443
d443.lLLLllj.d444433
d443.lLLlljjj..33332
d44.llllljjjii......
d443.lllljjji.dd443.
d444..ljjjjii.d4433.
.dd443.jjjiii..332..
.3d4444.jjiiii......
..3d443.jjiii.dd43..
...3332.jjiiii.332..
.......jjjiiiii.....
......jjjiiiii......
........jiii........`),
  // 放：还是那只手，手指张开，铁往下掉
  release: sp(`
......EDDDDDCC......
.....EEEDDDDDCC.....
....dd44444443dd43..
..ddd444444443444dd3
.ddd4444444443334444
dd443344444443...333
d4433.344444334d4...
d433.....344..34d443
443........4d4.34d43
.33........44d4..443
............4443..33
.............33.....
....lllll...........
...lLLLllll....ddc..
..lLLllllllj...dcb..
..jlllllljii...dcb..
..jjjlljjiii.ddcccbb
..jjjjjjiiii..dccbb.
...jjjjjiii....dcb..
.....jjjii......b...`),
  // 换家伙：锤子斜搁在铁砧上，蹦一颗火星
  build: sp(`
............TSSR....
...........TSSR.....
..........43SR......
.....88..4332.......
....88754332....G...
...88577732...G.H.G.
...8577776.....HJH..
....7777666..GHJ8JHG
.....7766665...HJH..
......766655..G.H.G.
.......6655.....G...
........55..........
...77777..777777776.
87766666666666666665
.5566666666666666655
....55555555555555..
.......665555.......
.....66655555.......
...776666666665555..
...555555555555555..`),
  // 下来：一截梯子，旁边一个往下的粗箭头
  climb: sp(`
....................
75....75............
76666675............
75555575....dddcb...
75....75....dcccb...
75....75....dcccb...
75....75....dcccb...
75....75....dcccb...
76666675....dcccb...
75555575....dcccb...
75....75....dcccb...
75....75.dddccccbbba
75....75..dcccccbba.
75....75...dcccbba..
76666675....dcbba...
75555575.....cba....
75....75......a.....
75....75............
55....55............
....................`),
  // ==================== 小的 ====================
  iron: sp(`
...lll...
..lLLjj..
..lLjjj..
.kljjiik.
llljiklll
lLljiklLj
lljjikljj
jjjiikjji
.iii..ii.`),
  water: sp(`
....v....
...vVu...
..vVuuu..
..vuuut..
.vkuutkv.
vVukkkvVu
vuuutvuuu
uuuttuuut
.ttt..tt.`),
  cobalt: sp(`
....r....
...rOP...
...rPP.r.
.r.rPpkrP
rOkrPpkrp
rPkrPpkPp
rPpPPpPPp
.PppPppp.
.........`),
  eye: sp(`
.Q.....Q.
.NQQNQQN.
QNMMMMMNN
NMMeeeMMN
NMeeekeMN
NMheekhMN
NMMhhhMMN
.NMMMMMN.
..N.N.N..`),
  hand: sp(`
...EDDC..
..EDDDCC.
..344332.
.34433332
344333332
343k3k332
.43k3k32.
.43jj332.
..jjii2..`),
  drop: sp(`
...EDDC..
..344332.
.34433332
343...332
43.....32
3...d...2
..ddcbb..
...dcb...
....b....`),
  bell: sp(`
....c....
...cdb...
..cddcb..
..cdccb..
.ccdccbb.
.cddccbb.
.cdccbba.
ccdccbbba
...kab...`),
  heart: sp(`
...ccb...
.ccEEDbb.
.cE8DDCb.
cE8DDDCCb
cEDDDCCCb
cDDDCCCCb
ccccbbbba
.bbbaaaa.`),
  lock: sp(`
..67765..
..7...6..
..7...6..
..7...5..
.ccccccb.
.cddccbb.
.cdkkcba.
.cckkbba.
.bbbbaaa.`),
  tick: sp(`
.......xw
......xww
.....xwwq
xw..xwwq.
xwwxwwq..
.wwwwq...
..wwq....
...q.....`),
  up: sp(`
....d....
...ddc...
..ddccb..
.ddcccbb.
dccccccbb
...dcb...
...dcb...
...dcb...
...bba...`),
  down: sp(`
...ddc...
...dcb...
...dcb...
...dcb...
ddccccccb
.dcccbbb.
..dccbb..
...cbb...
....b....`),
  snd: sp(`
...c.....
..cd...Z.
bccd.Z..Z
bcdd..Z.Z
bccd..Z.Z
bccc..Z.Z
abbc.Z..Z
..ab...Z.
...a.....`),
  mute: sp(`
...c.....
..cd.....
bccdT...S
bcdd.S.R.
bccd..S..
bccc.S.R.
abbcS...R
..ab.....
...a.....`),
  pause: sp(`
ddc...ddc
dcb...dcb
dcb...dcb
dcb...dcb
dcb...dcb
dcb...dcb
dcb...dcb
dcb...dcb
bba...bba`),
  x: sp(`
.T.....T.
TSS...TSR
.SSS.SSR.
..SSSSR..
...SSR...
..TSSSR..
.TSR.SSR.
TSR...SSR
.R.....R.`),
};
// 画在 (x,y) 正中。界面不吃光，所以默认自己亮着
const draw = (B, name, x, y, o) => B.spr(S[name], x, y, { top: 1, ...o });
const API = { S, draw };
if (typeof module !== 'undefined') module.exports = API; root.ICON = API;
})(typeof window !== 'undefined' ? window : globalThis);
