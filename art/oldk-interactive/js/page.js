'use strict';
// 页面：看到哪段放哪段。点一下停，再点接着放；不想看动画的人先停在最好看的一帧。
(() => {
  const D = window.Draw, still = matchMedia('(prefers-reduced-motion: reduce)'), VW = 240, VH = 424;
  const BEST = { loop: 8.45, stack: 8.65, push: 5.4, snap: 5.7, spin: 9.2, slam: 8.45, foes: 3.8, more: 3.3 }; // 停着的时候给看哪一帧（秒）
  const S = [...document.querySelectorAll('canvas[data-clip]')].map(cv => { const k = cv.dataset.clip, b = cv.parentElement; return { k, cv, b, hint: b.querySelector('i'), clip: window.Clips && Clips[k], t: 0, on: !still.matches, vis: 0, drawn: -1 } }).filter(s => s.clip);
  // 画布放多大：一格像素正好占整数个屏幕点，边才齐
  const fit = () => { const dpr = window.devicePixelRatio || 1, wide = innerWidth >= 860, room = Math.min(wide ? 480 : Math.min(420, innerWidth - 24), Math.max(260, (innerHeight - (wide ? 116 : 90)) * VW / VH)), k = Math.floor(room * dpr / VW), w = k >= 3 || (k >= 2 && VW * k / dpr > room * .8) ? VW * k / dpr : room; for (const s of S) s.cv.style.width = w + 'px' };
  const draw = s => { D.size(s.cv, VW, VH); s.clip.draw(s.t % s.clip.len); s.drawn = s.t };
  const setOn = (s, v) => { s.on = v; s.hint.hidden = v };
  fit(); addEventListener('resize', fit);
  for (const s of S) { if (!s.on) { s.t = BEST[s.k] || 0; s.hint.hidden = false } s.b.addEventListener('click', () => setOn(s, !s.on)) }
  // 露出来多少
  const io = new IntersectionObserver(es => { for (const e of es) { const s = S.find(q => q.cv === e.target); s.vis = e.intersectionRatio; if (e.isIntersecting && s.drawn < 0) draw(s) } }, { threshold: [0, .15, .35, .55, .75, .95], rootMargin: '60px 0px' }); S.forEach(s => io.observe(s.cv));
  // 每秒 30 张；同时露出好几段时，最多放露得最多的两段
  let last = 0, acc = 0, slow = 0; const tick = now => { requestAnimationFrame(tick); const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; acc += dt; if (acc < 1 / 31) return; const step = acc; acc = 0; const live = S.filter(s => s.on && s.vis > .3).sort((a, b) => b.vis - a.vis).slice(0, slow > 20 ? 1 : 2), a = performance.now(); for (const s of live) { s.t += Math.min(step, .07); draw(s) } slow = performance.now() - a > 34 ? Math.min(60, slow + 1) : Math.max(0, slow - .1) }; requestAnimationFrame(tick);
  // 闲下来在看不见的画布上先把每段走一遍（怪潮、炸开的图第一次都要现算），真放到那儿就不卡
  const idle = window.requestIdleCallback || (f => setTimeout(f, 60)), off = document.createElement('canvas'), warm = still.matches ? [] : S.flatMap(s => Array.from({ length: Math.ceil(s.clip.len / .3) }, (_, i) => [s, i * .3])); const go = () => { const w = warm.shift(); if (!w) return; const [s, t] = w; D.size(off, VW, VH); if (!Kit.warm(() => s.clip.draw(t), 7)) warm.unshift(w); else if (!t && s.drawn < 0) draw(s); idle(go) }; setTimeout(go, 700);
  // 上面那排字：看到哪段亮哪个
  const links = [...document.querySelectorAll('.pick a')], secs = links.map(a => document.querySelector(a.getAttribute('href'))); const mark = () => { const y = innerHeight * .42; let c = -1; secs.forEach((e, i) => { const r = e.getBoundingClientRect(); if (r.top <= y && r.bottom > y) c = i }); links.forEach((a, i) => i === c ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')) }; addEventListener('scroll', mark, { passive: true }); mark();
  window.PAGE = { S, draw };
})();
