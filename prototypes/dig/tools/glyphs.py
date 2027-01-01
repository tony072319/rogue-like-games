# 把游戏里用到的字从字体里抠出来，存成点阵（glyphs.js）。改了文字以后跑一遍：
#   python3 tools/glyphs.py <Fusion Pixel 12px 的 ttf>
# 字体是 Fusion Pixel（OFL 1.1，许可证在 FONT-LICENSE.txt）。格式：字 → [占多宽, 第0行 … 第13行]，每行一个数，第 i 位＝第 i 列
import sys, json, pathlib
from PIL import Image, ImageDraw, ImageFont
here = pathlib.Path(__file__).resolve().parent.parent
f = ImageFont.truetype(sys.argv[1], 12)
chars = {chr(c) for c in range(33, 127)}
for n in ('hud.js', 'main.js'):
    p = here / n
    if p.exists(): chars |= {c for c in p.read_text('utf8') if ord(c) > 127 and not c.isspace()}
out, miss = {' ': [4] + [0] * 14}, []
for ch in sorted(chars):
    im = Image.new('1', (16, 20)); d = ImageDraw.Draw(im); d.fontmode = '1'; d.text((0, 0), ch, font=f, fill=1)
    w = round(f.getlength(ch)); rows = [sum(1 << x for x in range(16) if im.getpixel((x, y + 3))) for y in range(14)]
    if not any(rows): miss.append(ch); continue
    out[ch] = [w] + rows
(here / 'glyphs.js').write_text("'use strict';\n// tools/glyphs.py 生成的，别手改。字体：Fusion Pixel 12px（OFL 1.1，见 FONT-LICENSE.txt）\n(function (root) { const G = " + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ";\nif (root.PX) root.PX.font(G); if (typeof module !== 'undefined') module.exports = G })(typeof window !== 'undefined' ? window : globalThis);\n", 'utf8')
print(len(out), '个字', '字体里没有：' + ''.join(miss) if miss else '')
