'use strict';
// 版面：给一块屏幕（真实像素），算出画布多大、放大几倍、每样东西在哪。竖屏一套，横屏一套。
(function (root) {
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
function fit(pw, ph, dpr = 1) {
  // 两种排法各算能放多大：竖的至少 188×340，横的至少 416×236。谁放得大用谁；一样大就看屏幕是高是扁
  const most = (n, w, h) => { while (n > 1 && (pw / n < w || ph / n < h)) n--; return Math.max(1, n) };
  let a = most(Math.round(pw / 232), 188, 340), b = most(Math.round(ph / 288), 416, 236); if (a * 12 / dpr < 16) a = most(a + 1, 188, 300); // 字太小的话，竖的再挤一挤
  if (pw / b < 464 && (b - 1) * 12 / dpr >= 18) b--; // 横的两边太窄：字够大就缩一号，摆得开
  const r = ph / pw, tall = r > 1.02 || r > .7 && a > b || r > .85 && a === b, s = tall ? a : b;
  let W = Math.floor(pw / s), H = Math.floor(ph / s); W -= W % 4;
  const L = { W, H, s, tall }, line = (o, a) => Object.assign(L, a);
  if (tall) {
    const lw = Math.min(50, Math.floor((W - 6) / 5)), ex = cl(H - 344, 0, 150); // 多出来的高度分给各处
    L.lw = lw; L.x0 = Math.round((W - lw * 5) / 2);
    L.top = 22; L.rosterY = 24;
    L.horizon = 52 + Math.round(ex * .16); L.backY = L.horizon + 18 + Math.round(ex * .04); const sq = H < 340 ? 4 : 0; L.foeY = L.backY + 46 - sq + Math.round(ex * .1); L.ourY = L.foeY + 50 - sq + Math.round(ex * .1); // 太矮就把两排人靠近一点
    L.plateY = L.ourY + 15; L.talkY = L.plateY + 17 + Math.round(ex * .04); L.talkH = 34; L.talkX = 4; L.talkW = W - 8;
    L.barY = H - 30 - Math.round(ex * .06); L.barH = 26; L.handY = L.barY - 8 - Math.round(ex * .06); // handY＝手牌底边
    L.goW = W < 206 ? 78 : 92; L.goX = Math.round((W - L.goW) / 2); L.goY = L.barY; L.goH = L.barH; // 太窄时按钮收一收，“理”别压着骷髅
    L.deckX = 22; L.deckY = L.barY + 25; L.ruleX = L.deckX + 24; L.ruleY = L.deckY; L.deadX = W - (W < 230 ? 17 : 22); L.deadY = L.barY + 25;
    L.sortX = L.goX + L.goW + 6; L.sortY = L.barY + 7; L.handX = 6; L.handW = W - 12; L.sumX = 4; L.sumW = W - 8; L.sumY = L.handY - 38 - 37; // 底下留够 5 格：选中的牌翘起来，别顶住字
  } else {
    const lw = W < 464 ? 46 : cl(Math.round(H / 6), 50, 60), side = Math.floor((W - lw * 5) / 2), ex = cl(H - 236, 0, 130);
    L.lw = lw; L.x0 = side; L.side = side;
    L.top = 18; L.rosterY = 4;
    L.horizon = 26 + Math.round(ex * .18); L.backY = L.horizon + 15; L.foeY = L.backY + 42 + Math.round(ex * .2); L.ourY = L.foeY + 46 + Math.round(ex * .22);
    L.plateY = L.ourY + 14; L.talkY = L.plateY + 16 + Math.round(ex * .06); L.talkH = 34; L.talkX = L.x0 - 20; L.talkW = lw * 5 + 21;
    L.handY = H - 5; L.barY = H - 40; L.barH = 30;
    L.goW = Math.min(92, side - 14); L.goH = 32; L.goX = W - Math.round(side / 2) - Math.round(L.goW / 2); L.goY = H - 46;
    L.deckX = cl(Math.round(side * .22), 20, 34); L.deckY = H - 12; L.deadX = L.deckX + 28; L.deadY = H - 12; L.ruleX = L.deckX + 24; L.ruleY = H - 36; // 左下角：牌堆、死人堆、改过的规矩
    L.handX = L.x0 - 14; L.handW = lw * 5 + 28; L.sortX = L.x0 - 36; L.sortY = H - 26; L.sumW = side - 10; L.sumX = W - side + 5; L.sumY = L.goY - 6; // sumY＝那块牌子的底边，贴在大按钮上头
  }
  L.lx = [0, 1, 2, 3, 4].map(i => Math.round(L.x0 + L.lw * (i + .5)));
  L.lane = x => { const i = Math.floor((x - L.x0) / L.lw); return i < 0 || i > 4 ? -1 : i };
  return L;
}
root.Lay = { fit };
})(typeof window === 'undefined' ? globalThis : window);
if (typeof module !== 'undefined') module.exports = globalThis.Lay;
