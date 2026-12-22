from px import *
import json
from PIL import ImageEnhance
im=Image.open(D+'art/b_beauty.png').convert('RGB')
im=ImageEnhance.Color(im).enhance(1.12);im=ImageEnhance.Contrast(im).enhance(1.12)
pal="2e222f 3e3546 625565 966c6c ab947a 694f62 7f708a 9babb2 c7dcd0 ffffff 6e2727 b33831 ea4f36 f57d4a ae2334 e83b3b fb6b1d f79617 f9c22b 7a3045 9e4539 cd683d e6904e fbb954 4c3e24 676633 165a4c 239063 313638 374e4a 547e64 92a984 0b5e65 0b8a8f 0eaf9b 323353 484a77 4d65b4 4d9be6 8fd3ff 45293f 6b3e75 905ea9 a884f3 eaaded 753c54 a24b6f 831c5d fdcbb0 fbff86 1a1526 231c35 fff3c4".split()
q=quant(im,pal,.03);a=np.asarray(q).copy();i=np.asarray(Image.open(D+'art/b_id.png').convert('RGB')).astype(int);k=i[...,0]*65536+i[...,1]*256+i[...,2]
src=np.asarray(im).astype(float)
e=np.zeros(k.shape,bool)
for ax,s in((0,1),(1,1),(0,-1),(1,-1)):
    n=np.roll(k,s,ax);m=(n!=k)
    lum=src.sum(-1);nl=np.roll(lum,s,ax);e|=m&(lum<=nl)   # line sits on darker side
dark=quant(Image.fromarray((src*.38+np.array([10,4,18])).clip(0,255).astype('uint8')),pal,0)
em=(src.max(-1)>232)
a[e&~em]=np.asarray(dark)[e&~em]
im=Image.fromarray(a);im.save(D+'art/b_scene.png')
# UI
text(im,(378,193),'封','#ae2334',F12,anchor='ma')
INK='#1a1526';G='#f9c22b';W='#fff3c4';R='#e83b3b';P='#a884f3'
panel(im,(5,5,92,47),'#2e222f',INK,'#625565','#231c35',3)
text(im,(12,8),'第 2 晚',W);text(im,(12,22),'目标',"#9babb2",F10);text(im,(86,21),'300',G,anchor='ra')
d=ImageDraw.Draw(im);d.rectangle((12,36,85,41),INK);d.rectangle((13,37,13+38,40),G);d.line((13,37,51,37),'#fff3c4')
panel(im,(388,5,475,47),'#2e222f',INK,'#625565','#231c35',3);text(im,(395,8),'霉运罐',P);text(im,(469,8),'3/6',W,anchor='ra')
for j in range(6):
    x=395+j*13;c='#905ea9' if j<3 else '#3e3546';d.ellipse((x,22,x+9,31),c,INK)
    if j<3: d.line([(x+3,26),(x+3,27)],'#ffffff');d.line([(x+6,26),(x+6,27)],'#ffffff');d.point((x+3,24),'#eaaded')
text(im,(395,33),'鬼差 1 晚后到','#9babb2',F10)
def btn(b,s,c,h,l):
    panel(im,b,c,INK,h,l,3);text(im,((b[0]+b[2])//2,b[1]+3),s,W,F12,sh=l,anchor='ma')
btn((108,242,190,263),'再摸一枚','#b33831','#ea4f36','#6e2727');btn((290,242,372,263),'收手','#0b5e65','#0b8a8f','#313638')
panel(im,(198,233,282,266),'#4c3e24',INK,'#cd683d','#231c35',4);panel(im,(201,236,279,262),'#2e222f',INK,None,None,3)
text(im,(232,232),'160',W,F24,sh='#9e4539',anchor='ma');text(im,(268,241),'×2',R,F12,anchor='ma')
im.save(D+'art/b_480.png');save(im,'style_B.png')
