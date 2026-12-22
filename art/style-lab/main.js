{
const LIST=[
 [S1,'黑底小图标','黑底、小图标、单色发光。最省美术，靠信息和节奏撑住。','地牢俯视图，点一下开箱子',['cre_w','cre_r','cre_p','cre_t','small']],
 [S2,'牌桌和图标','满桌图标、大数字、赌场配色。最接近小丑牌那一类。','老虎机，点一下转一把',['sym','face','card','suit']],
 [S3,'俯视小人，满屏特效','人物很小，怪很多，爽感靠爆炸和掉落。','割草战斗，点一下抽大奖',['tiles','mon','nin','card','small','ex2','bolt']],
 [S4,'横版小人，加道具栏','上面看人打架，下面理道具、掷骰子。','横版战斗，点一下掷骰子出招',['bg4','war','mage','mimic','shroom','cut','hit','flame','bicon','bust','gear','small']],
 [S5,'3D 机器，加像素滤镜','机器用 3D 建模，压成低像素。气氛最强，像真的在赌。','复古老虎机，点一下拉拉杆',['mac0','mac1','lev1','lev2','sym5','scr_bg','scr_hero','scr_beast']],
 [S6,'明亮的小世界','颜色鲜艳、热闹可爱。要画的地图和人物很多。','小镇抽奖摊，点一下开宝箱',['vil','house_b','house_o','house_r','treeA','treeB','fence','stall','fount','veg','flower','nin','bigchest','sym','small','seller']],
 [S7,'暗色大场景','大背景、大怪物、浓气氛。最好看，也最费工。','月下墓园，点一下翻一张牌',['moon','mount','grave','gtile','tree1','tree3','demon','ghero','gatk','bolt','card','suit','small']]];
const nav=document.getElementById('nav'),list=document.getElementById('list'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches,V=window.VIEWS=[];
LIST.forEach(([,n,d,a],i)=>{const k=i+1,s=document.createElement('section');s.id='s'+k;s.innerHTML=`<div class="h"><h2><b>${k}</b>${n}</h2><p>${d}</p></div><canvas tabindex="0" role="button" aria-label="${k}，${a}"></canvas>`;list.append(s);nav.insertAdjacentHTML('beforeend',`<a href="#s${k}" aria-label="${k}，${n}">${k}</a>`)});
const cv=[...list.querySelectorAll('canvas')];
const see=new IntersectionObserver(es=>es.forEach(e=>{const i=cv.indexOf(e.target);e.target._on=e.isIntersecting;if(V[i])V[i].on=e.isIntersecting}),{threshold:.15});cv.forEach(c=>see.observe(c));
const cur=()=>{let b=0,m=1e9;cv.forEach((c,i)=>{const r=c.getBoundingClientRect(),d=Math.abs((r.top+r.bottom)/2-innerHeight/2);if(d<m){m=d;b=i}});[...nav.children].forEach((a,i)=>a.classList.toggle('on',i==b))};addEventListener('scroll',cur,{passive:true});cur();
const size=new ResizeObserver(()=>V.forEach(v=>{if(v){v.fit();v.draw()}}));size.observe(list);
Promise.all([document.fonts.load('12px fp12','赌A'),document.fonts.load('10px fp10','赌A')]).catch(()=>{}).then(()=>{
 LIST.forEach(([C,n,,,im],i)=>load(im).then(()=>{V[i]=new View(cv[i],new C,calm);V[i].on=!!cv[i]._on}).catch(e=>{console.error(n,e);cv[i].insertAdjacentHTML('afterend','<p>这一格没有加载出来，刷新一下试试。</p>')}))});
let last=0;requestAnimationFrame(function f(t){const dt=Math.min(.05,(t-last)/1000);last=t;for(const v of V)if(v)v.frame(dt);requestAnimationFrame(f)});
}
