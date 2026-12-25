'use strict';
// 展示页：上头放动画，下头摆图和规则
{
const $ = id => document.getElementById(id), base = $('cv'), show = $('show'), hint = $('hint'), T = Clip.TK, L = Clip.LEN;
// ---- 图和字 ----
const ONE = [
  ['p1', '还摸不摸', '你摸四张，它们也跟着出，一把比一把多。图上这一把，再摸，六成能凑成同花，三成会喂出一个大块头。摸得越多，打赢了亮出来让你挑的也越多。'],
  ['p2', '只能留两张', '两张摆上桌当兵，两张甩出去砸怪。图上这四张，留顺子要死三个兵，怪一只也漏不过去；留同花兵不死，牌堆却要被啃掉四五张。'],
  ['p2b', '换个位子', '每种怪认准一路下来，开打前就看得见。不换，方块K 正对着大块头，保不住。拿梅花K 跟它换一下，场上一个都不死。'],
  ['p3b', '一排一招', '三排兵自己打。哪一排凑成了牌型，哪一排就有一招。砍够了数按钮就亮，点一下就放。'],
  ['p3', '一口收光', '三个 9 带两个老K 是葫芦，招就叫宝葫芦，把怪往里吸。大块头得先打残，才收得动。收够了，打赢还多亮一样。'],
];
const TWO = [
  ['p4', '牌型大小', '大小照德州来，顺子、同花都要五张才算。名字用大家打牌叫惯的，四张一样叫炸弹，免得跟麻将的四条撞名。'],
  ['p5', '怪长什么样', '牌上是几，就来几十只。三张一样就碰，变成一个大块头。最后一波是一条龙。'],
  ['p6', '打赢挑一样', '摸了几把就亮几样，挑一样，管一整局。运气好，正好翻出你缺的那样。'],
  ['p7', '下一桌去哪', '三波一桌，打完挑下一桌。好打的赏得少，难打的赏得多。'],
];
const RULES = [
  ['牌就是兵', '一副扑克去掉大小王，52 张全是你的兵。死一张，这一局就少一张。四个老K 全死，这一局就输了。'],
  ['摸四张，留两张', '两张摆上桌当兵，两张甩出去砸怪。桌上摆满了就换，换下来的回牌堆，甩出去的打完这一波也回来。'],
  ['它们也出牌', '每波开头它们先摆几张，没个准，有时两三张，有时七八张。你摸头一把，它们再出两张，第二把三张，第三把四张，一把比一把多。牌上是几就来几十只，东南西北中发白都来五十只。'],
  ['凑够三张就碰', '三张一样的并成一个大块头，皮厚，打人疼，甩牌也砸不动。看见它们有两张一样的，就得掂量掂量。'],
  ['甩牌砸怪', '点数管得上，就砸掉一张，那几十只全不来了。砸哪张你说了算。东南西北中发白得用 J、Q、A 砸。'],
  ['还摸不摸，你说了算', '摸了几把，打赢就亮几样，挑一样。贪一把，可能凑成同花，也可能把它们喂出一个大块头。它们开头摆得多还是少，每波都不一样，所以该摸几把也没有死数。'],
  ['认准一路', '每种怪只走一路，开打前就标在上头。同一排里随便换位子，牌型不变。谁去挡哪一路，你来排。'],
  ['三排兵，三个招', '前排站三个，中排、后排各站五个，自己打。哪排凑成牌型，哪排就有一招，砍够数按钮就亮。打完一波，攒的清零。'],
  ['四种花色，四种打法', '黑桃用长枪，一扎一串。红桃砍人回血。梅花最扛打。方块射箭，专打天上飞的。点数越大越能打。'],
  ['老K 站哪儿', '老K 不能甩，上了桌就不能换下来。站前排，那一排的招三倍疼；站中排，两倍；站后排不加。'],
  ['漏过去的怪', '没拦住的怪会啃牌堆，二十只啃掉一张。老K 窝在牌堆里，也可能被啃掉。'],
  ['一局怎么走', '三波一桌，一局四桌，十来分钟。每桌开头先白给你五张摆上。活下来的回满血接着打，换桌就把牌收回来重洗。'],
];
const fig = ([k, h, p]) => `<figure><button class="shot" data-k="${k}" aria-label="放大：${h}"><img src="img/${k}.png" alt="${h}" width="1088" height="2352" loading="lazy"></button><figcaption><h3>${h}</h3><p>${p}</p></figcaption></figure>`;
$('one').innerHTML = ONE.map(fig).join(''); $('two').innerHTML = TWO.map(fig).join(''); $('rules').innerHTML = RULES.map(([b, p]) => `<li><b>${b}</b>${p}</li>`).join('');
const zoom = $('zoom'); document.addEventListener('click', e => { const s = e.target.closest('.shot'); if (s) { const m = s.querySelector('img'); $('zoomed').src = m.src; $('zoomed').alt = m.alt; zoom.showModal() } else if (zoom.open) zoom.close() });

// ---- 动画 ----
const PARTS = [['摸牌', T.press - .3], ['留两张', T.k0 - .1], ['甩两张', T.a0 - .1], ['换位子', T.b1 + .2], ['割怪', T.go], ['放大招', T.gourd - .5], ['挑一样', T.pick]].map(([n, t]) => [n, Clip.at(t)]);
$('parts').innerHTML = PARTS.map(([n], i) => `<button id="part${i}">${n}</button>`).join('');
const tabs = [...$('parts').children]; let t = 0, last = 0, on = !matchMedia('(prefers-reduced-motion: reduce)').matches, seen = true, cur = -1, warm = 0;
const g = show.getContext('2d', { alpha: false });
const paint = () => { Clip.draw(t); g.imageSmoothingEnabled = false; g.drawImage(base, 0, 0, show.width, show.height); let i = -1; PARTS.forEach((p, j) => { if (t >= p[1] - .01) i = j }); if (i !== cur) { cur = i; tabs.forEach((b, j) => b.setAttribute('aria-current', j === i)) } };
const fit = () => { const wide = innerWidth >= 860, w = Math.min(document.documentElement.clientWidth - 44, (innerHeight - (wide ? 70 : 60)) * 272 / 588, 460), W = Math.max(230, w), k = Math.min(4, Math.max(1, Math.ceil(W * (devicePixelRatio || 1) / 272))); show.style.width = W + 'px'; show.style.height = W * 588 / 272 + 'px'; if (show.width !== 272 * k) { show.width = 272 * k; show.height = 588 * k } if (warm >= L) paint() };
const play = v => { on = v; hint.hidden = v };
$('stage').addEventListener('click', () => play(!on)); tabs.forEach((b, i) => b.addEventListener('click', () => { t = PARTS[i][1]; play(true); paint(); if (innerWidth < 860) show.scrollIntoView({ block: 'center' }) }));
addEventListener('resize', fit); new IntersectionObserver(e => { seen = e[0].isIntersecting }).observe(show);
// 先把要用的图都过一遍，放的时候才不卡
const step = now => { requestAnimationFrame(step); if (warm < L) { const t0 = performance.now(); while (warm < L && performance.now() - t0 < 14) { Clip.draw(warm); warm += .2 } if (warm >= L) { if (!on) t = Clip.at(T.gourd + 1.1); paint(); play(on) } last = now; return } const dt = Math.min(.05, (now - last) / 1000); last = now; if (!on || !seen || document.hidden) return; t = (t + dt) % L; paint() };
fit(); Clip.draw(0); g.imageSmoothingEnabled = false; g.drawImage(base, 0, 0, show.width, show.height); requestAnimationFrame(step);
}
