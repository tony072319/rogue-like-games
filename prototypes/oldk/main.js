'use strict';
// 主循环：画布大小、手指、换画面、存档。
(function (root) {
const D = root.Draw, C = D.C, UI = root.UI, F = root.Fx;
const cv = document.getElementById('cv'), KEY = 'oldk2.';
// 存档：浏览器不让存就只记在内存里
const mem = {}; let keeps = true; try { localStorage.setItem(KEY + 'try', '1'); localStorage.removeItem(KEY + 'try') } catch (e) { keeps = false }
const Store = root.Store = { get ok() { return keeps }, get(k, d) { try { const v = localStorage.getItem(KEY + k); if (v != null) return JSON.parse(v) } catch (e) {} return k in mem ? mem[k] : d }, set(k, v) { mem[k] = v; try { localStorage.setItem(KEY + k, JSON.stringify(v)) } catch (e) {} }, del(k) { delete mem[k]; try { localStorage.removeItem(KEY + k) } catch (e) {} } };
// 页面换成新版本时，把存档交给下一页：浏览器不让存的时候就靠它
if (root.claude && root.claude.hot && root.claude.hot.snapshot) root.claude.hot.snapshot(() => ({ mem }));
let cur = null, over = null, fade = 0, fadeTo = null, last = 0, hidden = false, ptr = null, sceneI = 0, blown = 0, bare = 1, manual = false, quiet = 0, ready = null;
const Main = root.Main = {
  L: null, bg: null, muted: false, run: null,
  // 换画面：先用网点合上，再打开
  go(scr, ...a) { fadeTo = () => { over = null; cur = scr; quiet = scr.hold || .45; try { bare = scr === root.Screens.fight ? 0 : 1; Main.scene(scr.scene ? scr.scene(...a) : sceneI, scr.blown ? scr.blown(...a) : 0); scr.start && scr.start(...a) } catch (e) { if (scr === root.Screens.title) throw e; console.error(e); Main.run = null; Main.drop(); Main.go(root.Screens.title) } } }, get cur() { return cur }, // 存档坏了进不去：丢掉它回开头，别留个黑屏
  // 眼下搭好的是哪张牌桌（0–3 四场，4 营地，5 龙椅）；画面一律照这个画，别照场次
  get si() { return sceneI }, get blown() { return blown },
  scene(i, b = 0) { sceneI = i; blown = b; const L = Main.L; if (i < 4) { root.Scene.palette(i, { blown }); Main.bg = root.Scene.build(i, bare ? Main.F : L, bare) } else { root.Scene.palette(0, { blown: 0 }); Main.bg = i === 4 ? root.Giants.campBuild(L) : root.Giants.throneBuild(L) } },
  wall() { over = root.Screens.wall; over.start() }, help() { over = root.Screens.help; over.start() }, close() { over = null; UI.press(null) },
  mute() { Main.muted = !Main.muted; root.Snd && root.Snd.mute(Main.muted); Store.set('mute', Main.muted) },
  save(stage) { if (Main.run) { Main.run.stage = stage; Store.set('run', Main.run) } }, drop() { Store.del('run') },
  // 测试用：自己一帧一帧往前走
  step(n = 1, dt = 1 / 60) { manual = true; for (let i = 0; i < n; i++) frame(dt) }, manual(v) { manual = v }, get fading() { return !!fadeTo || fade > 0 },
};
// 刚换的画面先不接点按：上一屏还在连点的人，停手一下才算新的一下，别把“输了”“收拾”顺手点掉
const mash = () => quiet > 0 && (cur === root.Screens.fight && root.Battle.busy || (quiet = Math.max(quiet, .4)) > 0); // 演着的时候点是要快放：只挡头一下，别越点越不灵
function fit() {
  const dpr = Math.max(1, root.devicePixelRatio || 1), w = document.documentElement.clientWidth || innerWidth, h = innerHeight; if (w < 60 || h < 60) return; // 还没露出来的框里：等它露出来
  const L = root.Lay.fit(Math.round(w * dpr), Math.round(h * dpr), dpr);
  cv.style.width = L.W * L.s / dpr + 'px'; cv.style.height = L.H * L.s / dpr + 'px'; // 网页放大缩小时，画布多大没变，摆在页面上的尺寸却变了：每回都重设
  if (Main.L && Main.L.W === L.W && Main.L.H === L.H && Main.L.s === L.s) return; Main.L = L; const d = L.tall ? 0 : Math.max(0, L.ourY + 112 - L.H); Main.F = d ? { ...L, ourY: L.ourY - d, barU: L.barU - d, plateY: L.plateY - d } : L; D.size(cv, L.W, L.H); // F：不打仗的画面用。横屏太矮时，咱们往上站一点，脚下腾出地方写字
  Main.scene(sceneI, blown); if (cur && cur.fit) cur.fit(); if (over && over.fit) over.fit(); if (ready) { const f = ready; ready = null; f() }
}
const xy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * Main.L.W / r.width, (e.clientY - r.top) * Main.L.H / r.height] };
const scr = () => over || cur;
// 手掌、托着手机的拇指先搭在屏幕上：搭了一会儿、没挪过地方、也没拎着牌，后来的手指就顶掉它
let since = 0, from = null, moved = false;
const idle = () => !moved && performance.now() - since > 250 && !(cur === root.Screens.fight && !over && root.Battle.held);
cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.focus({ preventScroll: true }); root.Snd && root.Snd.init(); if (ptr != null && ptr !== e.pointerId && idle()) { UI.press(null); root.Battle.letgo(); ptr = null } if (ptr != null || fadeTo || !Main.L || !over && mash()) return; ptr = e.pointerId; since = performance.now(); from = [e.clientX, e.clientY]; moved = false; try { cv.setPointerCapture(e.pointerId) } catch (x) {} const p = xy(e); scr().down(p[0], p[1], e.pointerType !== 'mouse') });
cv.addEventListener('pointermove', e => { const p = xy(e); if (ptr != null && e.pointerId !== ptr) return; if (ptr != null && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 8) moved = true; if (scr().move) scr().move(p[0], p[1], ptr != null) });
const end = e => { if (e.pointerId !== ptr) return; ptr = null; root.Snd && root.Snd.init(); // 苹果手机要等手指抬起来才肯出声
  if (fadeTo) return; const p = xy(e); scr().up(p[0], p[1]) };
// 手指被系统打断（来电话、切后台）：手里拎着的放回去，别掉在路上
const drop = () => { if (ptr == null) return; ptr = null; const s = scr(); if (!s || fadeTo) return; if (s.move) s.move(-99, -99, true); UI.press(null); if (s.up) s.up(-99, -99) };
cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', e => { if (e.pointerId === ptr) drop() }); cv.addEventListener('contextmenu', e => e.preventDefault());
root.addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'm' || e.key === 'M') return Main.mute(); if (over && (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter')) return Main.close(); const s = scr(); if (s && s.key && !fadeTo) { if ((e.key === ' ' || e.key === 'Enter') && mash()) { e.preventDefault(); return } root.Snd && root.Snd.init(); if (e.key === ' ') e.preventDefault(); s.key(e.key) } });
root.addEventListener('resize', fit); root.addEventListener('orientationchange', () => setTimeout(fit, 150));
document.addEventListener('visibilitychange', () => { hidden = document.hidden; root.Snd && root.Snd.pause(hidden); last = 0; if (hidden) drop() });
function frame(dt) {
  if (quiet > 0 && !fadeTo) quiet -= dt;
  if (fadeTo) { fade += dt * 5; if (fade >= 1) { const f = fadeTo; fadeTo = null; fade = 1; UI.press(null); f() } } else if (fade > 0) fade = Math.max(0, fade - dt * 4);
  UI.begin(dt); if (cur && !over) cur.tick(dt); if (over && over.tick) over.tick(dt); if (cur) cur.draw(); if (over) { UI.wipe(); over.draw() } if (fade > 0) D.dith(0, 0, D.W, D.H, C.blk, Math.min(1, fade * 1.05), 1); D.end(F.flashV);
}
function loop(t) { requestAnimationFrame(loop); if (hidden || manual) return; const dt = last ? Math.min(.05, (t - last) / 1000) : 1 / 60; last = t; frame(dt) }
Main.boot = d => { if (d && d.mem) for (const k in d.mem) if (!(k in mem)) mem[k] = d.mem[k]; Main.muted = !!Store.get('mute', false); root.Snd && root.Snd.mute(Main.muted); ready = () => { cur = root.Screens.title; Main.scene(0); cur.start(); requestAnimationFrame(loop) }; fit(); if (ready) { const w = setInterval(() => { fit(); if (!ready) clearInterval(w) }, 300) } };
})(window);
