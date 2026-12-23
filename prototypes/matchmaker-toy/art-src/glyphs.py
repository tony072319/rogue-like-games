# 把要用的字从开源字体里抽成矢量路径。用法：python3 glyphs.py <字体包目录> <字> → JSON
import sys, json, glob, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
def grab(d, chars):
    need=set(chars); out={}
    for f in sorted(glob.glob(os.path.join(d,'files','*-400-normal.woff2'))):
        if not need: break
        t=TTFont(f); cm=t.getBestCmap(); hit=[c for c in need if ord(c) in cm]
        if not hit: continue
        gs=t.getGlyphSet(); upm=t['head'].unitsPerEm
        for c in hit:
            g=cm[ord(c)]; p=SVGPathPen(gs, ntos=lambda v:str(round(v))); gs[g].draw(p); out[c]={'d':p.getCommands(),'a':round(gs[g].width*1000/upm),'u':upm}
            need.discard(c)
    return out,need
if __name__=='__main__':
    o,m=grab(sys.argv[1],sys.argv[2]); json.dump(o,open(sys.argv[3],'w'),ensure_ascii=False); print(len(o),'字','缺:',''.join(m))
