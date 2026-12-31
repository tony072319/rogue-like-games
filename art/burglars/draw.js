'use strict';
// Run inside art/burglars:
//   node draw.js house house.png 4            one picture, 4 times bigger
//   node draw.js steal steal.gif 3            an animation
//   node draw.js steal look.png 2 0,20,40     only these frames, side by side
// Fonts and the browser helper are borrowed from art/oldk-interactive and art/oldk-newplay.
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const at = f => fs.readFileSync(__dirname + '/' + f, 'utf8'), { lab, save } = require('../oldk-interactive/tools/lab');
const [n, out, z, pick] = [process.argv[2], path.resolve(process.argv[3]), +(process.argv[4] || 4), process.argv[5]];
const FILES = ['../no-fight/pen.js', '../no-fight/kit.js', '../shuang/kit2.js', 'crew.js', 'things.js', 'loot.js', n + '.js'].filter(f => fs.existsSync(__dirname + '/' + f)), src = FILES.map(at);
lab(async p => {
  await p.addScriptTag({ content: src[0] }); await p.evaluate(t => Pen.font(t), [...new Set(src.join('').match(/[^\x00-\x1f]/g))].join(''));
  for (const s of src.slice(1)) await p.addScriptTag({ content: s });
  const info = await p.evaluate(() => typeof scene === 'function' ? null : (scene.init && scene.init(), { N: scene.n, fps: scene.fps || 20 }));
  if (!info) { save(out, await p.evaluate(z => { scene(); return Pen.out(z) }, z)); return console.log(out) }
  const dir = fs.mkdtempSync(os.tmpdir() + '/gif-'), want = pick ? pick.split(',').map(Number) : null; let k = 0;
  for (let i = 0; i < info.N; i++) { if (want && !want.includes(i)) continue; const u = await p.evaluate(i => { scene.draw(i); return Pen.out(1) }, i); fs.writeFileSync(`${dir}/${String(k++).padStart(4, '0')}.png`, Buffer.from(u.split(',')[1], 'base64')) }
  const big = `scale=iw*${z}:ih*${z}:flags=neighbor`, r = want
    ? spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${dir}/%04d.png`, '-vf', `${big},tile=${want.length}x1:padding=6:color=white`, '-frames:v', '1', out])
    : spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(info.fps), '-i', `${dir}/%04d.png`, '-vf', `${big},split[a][b];[a]palettegen=max_colors=220:stats_mode=full[q];[b][q]paletteuse=dither=none:diff_mode=rectangle`, out]);
  if (r.status) console.log(String(r.stderr)); fs.rmSync(dir, { recursive: true }); console.log(out, (fs.statSync(out).size / 1024 | 0) + ' KB', k + ' frames');
});
