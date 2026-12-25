'use strict';
// 版面：给一块屏幕（真实像素），算出画布多大、放大几倍、每样东西在哪。竖屏一套，横屏一套。
// 从远到近一条一条排：桌子那头 → 后排的怪 → 前排的怪 → 两排血条 → 我们 → 一句话 → 手牌 → 底栏。
(function (root) {
const cl = (v, a, b) => v < a ? a : v > b ? b : v, R = Math.round;
const BAR = 13; // 一条血条多高，两条挨着
function fit(pw, ph, dpr = 1) {
  // 两种排法各算能放多大：竖的至少 188×340，横的至少 416×236。谁放得大用谁；一样大就看屏幕是高是扁
  const most = (n, w, h) => { while (n > 1 && (pw / n < w || ph / n < h)) n--; return Math.max(1, n) };
  let a = most(R(pw / 232), 188, 340), b = most(R(ph / 288), 416, 236); if (a * 12 / dpr < 16) a = most(a + 1, 188, 300); // 字太小的话，竖的再挤一挤
  if (pw / b < 464 && (b - 1) * 12 / dpr >= 18) b--; // 横的两边太窄：字够大就缩一号，摆得开
  const r = ph / pw, tall = r > 1.02 || r > .7 && a > b || r > .85 && a === b, s = tall ? a : b;
  let W = Math.floor(pw / s), H = Math.floor(ph / s); W -= W % 4;
  const L = { W, H, s, tall, bar: BAR };
  // 五条路连同两排血条：给出后排的脚在哪、前后宽松多少，往下推出别的
  const rows = (backY, g1, g2, bon) => { L.backY = backY; L.foeY = backY + g1; L.barF = L.foeY + 4; L.barU = L.barF + BAR + 1; L.ourY = L.barU + BAR + g2; L.bon = bon; L.bonY = L.ourY + (bon ? 6 : -4); L.by1 = L.ourY + (bon ? 21 : 8); L.plateY = L.ourY + 15 }; // bon＝脚底下留一条，写同花的好处
  if (tall) {
    const sq = cl((340 - H) / 40, 0, 1), ex = cl(H - 340, 0, 170), lw = Math.min(50, Math.floor((W - 8) / 5)); // sq＝挤一挤，ex＝多出来的高度分给各处
    L.lw = lw; L.x0 = R((W - lw * 5) / 2); L.top = 22; L.rosterY = W < 300 ? 23 : 0; L.head = W < 300 ? 38 : 22; L.horizon = R(L.head + 11 - 3 * sq + ex * .3); L.by0 = L.horizon + 3; // head＝顶上那两行有多高；够宽就并成一行
    rows(L.horizon + R(20 - sq + ex * .02), R(41 - 4 * sq + ex * .05), R(45 - 4 * sq + ex * .04), H >= 340);
    L.barH = 26; L.barY = H - 31 - R(ex * .05); L.handY = L.barY - R(7 - 2 * sq + ex * .05); L.sortY = L.handY - 38 - 17; // handY＝手牌底边
    L.talkX = 4; L.talkW = W - 8; L.talkH = 32; L.talkY = L.by1 + R(3 + ex * .06);
    L.goW = W < 206 ? 84 : 96; L.goX = R((W - L.goW) / 2); L.goY = L.barY; L.goH = L.barH;
    L.deckX = 13; L.deckY = L.barY + 25; L.ruleX = 10; L.ruleY = L.sortY - 6; L.deadX = W - 25; L.deadY = L.barY + 25;
    L.handX = 5; L.handW = W - 10; L.sortX = W - 5;
  } else {
    const lw = W < 464 ? 46 : cl(R(H / 6), 50, 58), side = Math.floor((W - lw * 5) / 2), ex = cl(H - 236, 0, 130);
    L.lw = lw; L.x0 = side; L.side = side; L.top = 0; L.horizon = R(22 + ex * .2); L.by0 = L.horizon + 3;
    rows(L.horizon + R(16 + ex * .03), R(39 + ex * .07), R(44 + ex * .06), H >= 260); L.head = 0;
    L.handY = H - 5; L.barY = H - 40; L.barH = 30; L.talkH = 32; L.talkX = L.x0 - 3; L.talkW = lw * 5 + 6; L.talkY = L.by1 + R(1 + ex * .09);
    L.goW = Math.min(96, side - 14); L.goH = 32; L.goX = W - R(side / 2) - R(L.goW / 2); L.goY = H - 44;
    L.deckX = 17; L.deckY = H - 8; L.deadX = L.deckX + (side > 110 ? 64 : 58); L.deadY = H - 8; L.ruleX = 14; L.ruleY = H - 62; // 左下角：牌堆、死人堆、改过的规矩
    L.handX = L.x0 - 14; L.handW = lw * 5 + 28; const by = side >= 182; L.sortX = by ? L.handX - 71 : 8; L.sortY = by ? H - 20 : H - 57; // 够宽，开关就挨着手牌
  }
  L.lx = [0, 1, 2, 3, 4].map(i => R(L.x0 + lw(L) * (i + .5)));
  L.lane = x => { const i = Math.floor((x - L.x0) / L.lw); return i < 0 || i > 4 ? -1 : i };
  return L;
}
const lw = L => L.lw;
root.Lay = { fit };
})(typeof window === 'undefined' ? globalThis : window);
if (typeof module !== 'undefined') module.exports = globalThis.Lay;
