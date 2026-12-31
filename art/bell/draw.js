'use strict';
// Run inside art/bell:
//   node draw.js turn turn.png 4            one picture, 4 times bigger
//   node draw.js turn turn.gif 3          an animation
//   node draw.js turn look.png 2 0,20,40   only these frames, side by side
//   ZH=1 node draw.js turn turn-zh.gif 3   the same with Chinese words (zh.js)
// The pen, the dice and the buttons are shared with art/no-fight, art/shuang and art/burglars.
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const at = f => fs.readFileSync(__dirname + '/' + f, 'utf8'), { lab, save } = require('../oldk-interactive/tools/lab');
const [n, out, z, pick] = [process.argv[2], path.resolve(process.argv[3]), +(process.argv[4] || 4), process.argv[5]];
const src = ['../no-fight/pen.js', '../no-fight/kit.js', '../shuang/kit2.js', '../burglars/things.js', 'crew.js', 'cat.js', 'house.js', 'loot.js', 'crew2.js', 'loot2.js', 'sixes.js', ...(process.env.ZH ? ['zh.js'] : []), n + '.js'].filter(f => fs.existsSync(__dirname + '/' + f)).map(at);
lab(async p => {
  await p.addScriptTag({ content: src[0] }); await p.evaluate(t => Pen.font(t), [...new Set(src.join('').match(/[^\x00-\x1f]/g))].join(''));
  for (const s of src.slice(1)) await p.addScriptTag({ content: s });
  // every text that leaves the picture, or the box it was given ({ max: right edge }), is reported
  await p.evaluate(() => { const old = Pen.text; window.OVER = new Set(); Pen.text = (t, x, y, c, ol, o = {}) => { const z = o.z || 1, w = Pen.tw(t, z), l = Math.round(x - (o.al || 0) * w), r = l + w; if (l < 1 || r > (o.max || 179)) OVER.add(`"${t}" ${l}..${r} (limit ${o.max || 179})`); return old(t, x, y, c, ol, o) } });
  const tell = async () => { for (const t of await p.evaluate(() => [...OVER])) console.log('TEXT TOO WIDE', t); for (const t of await p.evaluate(() => [...(window.LEFT || [])])) console.log('NOT IN CHINESE YET', t) };
  const info = await p.evaluate(() => typeof scene === 'function' ? null : (scene.init && scene.init(), { N: scene.n, fps: scene.fps || 20 }));
  if (!info) { save(out, await p.evaluate(z => { scene(); return Pen.out(z) }, z)); await tell(); return console.log(out) }
  const dir = fs.mkdtempSync(os.tmpdir() + '/gif-'), want = pick ? pick.split(',').map(Number) : null; let k = 0;
  for (let i = 0; i < info.N; i++) { if (want && !want.includes(i)) continue; const u = await p.evaluate(i => { scene.draw(i); return Pen.out(1) }, i); fs.writeFileSync(`${dir}/${String(k++).padStart(4, '0')}.png`, Buffer.from(u.split(',')[1], 'base64')) }
  await tell();
  const big = `scale=iw*${z}:ih*${z}:flags=neighbor`, r = want
    ? spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${dir}/%04d.png`, '-vf', `${big},tile=${want.length}x1:padding=6:color=white`, '-frames:v', '1', out])
    : spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(info.fps), '-i', `${dir}/%04d.png`, '-vf', `${big},split[a][b];[a]palettegen=max_colors=220:stats_mode=full[q];[b][q]paletteuse=dither=none:diff_mode=rectangle`, out]);
  if (r.status) console.log(String(r.stderr)); fs.rmSync(dir, { recursive: true }); console.log(out, (fs.statSync(out).size / 1024 | 0) + ' KB', k + ' frames');
});
