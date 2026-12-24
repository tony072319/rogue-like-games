'use strict';
// 版面：给一块屏幕（真实像素），算出画布多大、放大几倍、每样东西在哪。竖屏一套，横屏一套。
(function (root) {
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
function fit(pw, ph) {
  const tall = ph > pw * 1.02; let s;
  if (tall) { s = Math.max(1, Math.round(pw / 232)); while (s > 1 && (pw / s < 188 || ph / s < 340)) s-- }
  else { s = Math.max(1, Math.round(ph / 288)); while (s > 1 && (pw / s < 416 || ph / s < 236)) s-- }
  let W = Math.floor(pw / s), H = Math.floor(ph / s); W -= W % 4;
  const L = { W, H, s, tall }, line = (o, a) => Object.assign(L, a);
  if (tall) {
    const lw = Math.min(50, Math.floor((W - 6) / 5)), ex = cl(H - 344, 0, 150); // 多出来的高度分给各处
    L.lw = lw; L.x0 = Math.round((W - lw * 5) / 2);
    L.top = 22; L.rosterY = 24;
    L.horizon = 52 + Math.round(ex * .16); L.backY = L.horizon + 18 + Math.round(ex * .04); L.foeY = L.backY + 46 + Math.round(ex * .1); L.ourY = L.foeY + 50 + Math.round(ex * .1);
    L.plateY = L.ourY + 15; L.talkY = L.plateY + 17 + Math.round(ex * .04); L.talkH = 34; L.talkX = 4; L.talkW = W - 8;
    L.barY = H - 30 - Math.round(ex * .06); L.barH = 26; L.handY = L.barY - 8 - Math.round(ex * .06); // handY＝手牌底边
    L.goW = 92; L.goX = Math.round((W - L.goW) / 2); L.goY = L.barY; L.goH = L.barH;
    L.deckX = 22; L.deckY = L.barY + 25; L.deadX = W - 22; L.deadY = L.barY + 25;
    L.sortX = L.goX + L.goW + 6; L.sortY = L.barY + 7; L.handX = 6; L.handW = W - 12; L.sumX = 4; L.sumW = W - 8; L.sumY = L.handY - 38 - 32;
  } else {
    const lw = 50, side = Math.floor((W - lw * 5) / 2), ex = cl(H - 236, 0, 110);
    L.lw = lw; L.x0 = side; L.side = side;
    L.top = 18; L.rosterY = 4;
    L.horizon = 26 + Math.round(ex * .16); L.backY = L.horizon + 15; L.foeY = L.backY + 42 + Math.round(ex * .1); L.ourY = L.foeY + 46 + Math.round(ex * .14);
    L.plateY = L.ourY + 14; L.talkY = L.plateY + 16; L.talkH = 34; L.talkX = L.x0 - 20; L.talkW = lw * 5 + 40;
    L.handY = H - 5; L.barY = H - 40; L.barH = 30;
    L.goW = Math.min(92, side - 14); L.goH = 32; L.goX = W - Math.round(side / 2) - Math.round(L.goW / 2); L.goY = H - 46;
    L.deckX = Math.round(side / 2); L.deckY = H - 12; L.deadX = W - Math.round(side / 2); L.deadY = H - 62;
    L.handX = L.x0 - 14; L.handW = lw * 5 + 28; L.sortX = L.x0 - 44; L.sortY = H - 26; L.sumW = side - 10; L.sumX = W - side + 5; L.sumY = Math.min(76, H - 170);
  }
  L.lx = [0, 1, 2, 3, 4].map(i => Math.round(L.x0 + L.lw * (i + .5)));
  L.lane = x => { const i = Math.floor((x - L.x0) / L.lw); return i < 0 || i > 4 ? -1 : i };
  return L;
}
root.Lay = { fit };
})(typeof window === 'undefined' ? globalThis : window);
if (typeof module !== 'undefined') module.exports = globalThis.Lay;
