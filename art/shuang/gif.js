'use strict';
// 在 art/shuang 里跑：node gif.js chain chain.gif 3        画哪段、存成什么、放大几倍
//                     node gif.js chain look.png 2 0,20,40   只看这几帧，横着拼成一张
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const at = f => fs.readFileSync(__dirname + '/' + f, 'utf8'), { lab } = require('../oldk-interactive/tools/lab');
const [n, out, z, pick] = [process.argv[2], path.resolve(process.argv[3]), +(process.argv[4] || 3), process.argv[5]], src = at(n + '.js'), kit = fs.existsSync(__dirname + '/kit2.js') ? at('kit2.js') : '';
lab(async p => {
  await p.addScriptTag({ content: at('../no-fight/pen.js') }); await p.evaluate(t => Pen.font(t), [...new Set((src + kit).match(/[^\x00-\x7f]/g) || [])].join(''));
  await p.addScriptTag({ content: at('../no-fight/kit.js') }); if (kit) await p.addScriptTag({ content: kit }); await p.addScriptTag({ content: src });
  const { N, fps } = await p.evaluate(() => { scene.init && scene.init(); return { N: scene.n, fps: scene.fps || 20 } }), dir = fs.mkdtempSync(os.tmpdir() + '/gif-');
  const want = pick ? pick.split(',').map(Number) : null; let k = 0;
  for (let i = 0; i < N; i++) { const u = await p.evaluate(([i, need]) => { scene.draw(i); return need ? Pen.out(1) : '' }, [i, !want || want.includes(i)]); if (u) fs.writeFileSync(`${dir}/${String(k++).padStart(4, '0')}.png`, Buffer.from(u.split(',')[1], 'base64')) }
  const big = `scale=iw*${z}:ih*${z}:flags=neighbor`, r = want
    ? spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${dir}/%04d.png`, '-vf', `${big},tile=${want.length}x1:padding=6:color=white`, '-frames:v', '1', out])
    : spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', `${dir}/%04d.png`, '-vf', `${big},split[a][b];[a]palettegen=max_colors=200:stats_mode=full[q];[b][q]paletteuse=dither=none:diff_mode=rectangle`, out]);
  if (r.status) console.log(String(r.stderr)); fs.rmSync(dir, { recursive: true }); console.log(out, (fs.statSync(out).size / 1024 | 0) + ' KB', k + ' 帧', fps + ' 帧一秒');
});
