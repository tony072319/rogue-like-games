#!/usr/bin/env python3
# 把所有文件拼成一个网页，离线也能打开：python3 tools/build.py 输出.html
import re, sys, pathlib
D = pathlib.Path(__file__).resolve().parent.parent
html = (D / 'index.html').read_text('utf8')
html = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + (D / m[1]).read_text('utf8').replace('</script', '<\\/script') + '</script>', html)
out = pathlib.Path(sys.argv[1]); out.write_text(html, 'utf8'); print(out, round(len(html.encode()) / 1024), 'KB')
