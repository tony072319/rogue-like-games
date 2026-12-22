from px import *
from PIL import ImageChops
import math,sys
T=float(sys.argv[1]) if len(sys.argv)>1 else None;OUT=sys.argv[2] if T is not None else None
tt=0 if T is None else T;S=math.sin(2*math.pi*tt)
XF=lambda x,y:(x,y)
def rot(cx,cy,deg):
    a=math.radians(deg);return lambda x,y:(cx+(x-cx)*math.cos(a)-(y-cy)*math.sin(a),cy+(x-cx)*math.sin(a)+(y-cy)*math.cos(a))
W,H=480,270;K=4
BK='#160a0f';RED='#c8321c';AMB='#f7a93f';CRM='#fff0b8';GRN='#2f8a63';PUR='#8a4fd0'
yy,xx=np.mgrid[0:H,0:W].astype(float)
g=1-np.hypot((xx-240)/300,(yy-112)/205)+(0 if T is None else .022*math.sin(4*math.pi*tt)+.012*math.sin(10*math.pi*tt+1));g+=np.tile(B4,(68,120))[:H,:W]*.085
P=[hx(c) for c in('160a0f','3a1016','72201d','b23f22','e2742c','f7a93f','ffd06e','ffe9a6','fff6d2')]
im=Image.fromarray(np.array(P)[np.digitize(g,[.02,.13,.25,.38,.51,.64,.77,.89])].astype('uint8'))
def cr(p,n=14,closed=True):
    p=np.array(p,float);m=len(p);o=[]
    for i in range(m if closed else m-1):
        a,b,c,d=(p[(i+j)%m] if closed else p[min(max(i+j,0),m-1)] for j in(-1,0,1,2))
        for t in np.linspace(0,1,n,endpoint=False): o.append(tuple(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    if not closed:o.append(tuple(p[-1]))
    return o
def M(): return Image.new('L',(W*K,H*K))
def poly(m,p,v=255,sm=True): ImageDraw.Draw(m).polygon([(x*K,y*K) for x,y in(XF(*q) for q in(cr(p) if sm else p))],v)
def line(m,p,w,v=255,sm=True):
    q=[(x*K,y*K) for x,y in(XF(*q_) for q_ in(cr(p,closed=False) if sm else p))];ImageDraw.Draw(m).line(q,v,int(w*K),joint='curve')
    for x,y in(q[0],q[-1]): ImageDraw.Draw(m).ellipse((x-w*K/2,y-w*K/2,x+w*K/2,y+w*K/2),v)
def circ(m,x,y,r,v=255,ry=None): ry=ry or r;x,y=XF(x,y);ImageDraw.Draw(m).ellipse(((x-r)*K,(y-ry)*K,(x+r)*K,(y+ry)*K),v)
def low(m,t=.5): return Image.fromarray(((np.asarray(m,float).reshape(H,K,W,K).mean((1,3))/255>t)*255).astype('uint8'))
def paint(m,c,t=.5): im.paste(Image.new('RGB',(W,H),c),(0,0),low(m,t))
AND=ImageChops.multiply
def erode(m,k):
    from PIL import ImageFilter
    return m.filter(ImageFilter.MinFilter(int(k*K)//2*2+1))
def scales(x0,y0,x1,y1,r,w):
    m=M();y=y1;row=0
    while y>y0-r*2:
        x=x0+(r if row%2 else 0)
        while x<x1+r:
            circ(m,x,y,r,0);circ(m,x,y,r-.2,255);circ(m,x,y,r-w,0);circ(m,x,y,r*.32,255);x+=2*r
        y-=r;row+=1
    return m
def leather(body,cols,inset=2.2):
    paint(body,BK);ins=erode(body,inset)
    for m,c in cols: paint(AND(m,ins),c)
def flip(p,cx): return [(2*cx-x,y) for x,y in p]
def spiral(m,x,y,r,turn=1.6,s=1,w=1.6,a0=0):
    line(m,[(x+s*r*(1-i/14*.92)*math.cos(a0+i/14*turn*2*math.pi),y+r*(1-i/14*.92)*math.sin(a0+i/14*turn*2*math.pi)) for i in range(15)],w)
# --- left: pawnbroker, facing right
rob=M();poly(rob,[(78,104),(98,98),(116,104),(126,128),(134,168),(146,214),(148,232),(52,232),(54,205),(60,160),(66,124)])
hem=M();ImageDraw.Draw(hem).rectangle((0,206*K,W*K,W*K),255);top=ImageChops.invert(hem)
sc=scales(40,120,160,206,8,2);wave=M()
for r_ in range(9): spiral(wave,58+r_*11,219,5.2,1.3,1,1.7,math.pi)
line(wave,[(50,209),(150,209)],1.6,sm=False);line(wave,[(50,228),(150,228)],1.6,sm=False)
leather(rob,[(AND(sc,top),RED),(AND(wave,hem),AMB)])
sash=M();poly(sash,[(62,150),(100,156),(132,148),(134,158),(100,167),(60,161)]);paint(sash,BK);s2=erode(sash,1.6);paint(s2,GRN)
for i in range(5): m=M();circ(m,72+i*13,158,2);paint(m,CRM)
hd=M();poly(hd,[(84,66),(100,60),(114,64),(119,72),(118,77),(130,84),(121,88),(122,92),(118,95),(121,99),(114,106),(104,110),(92,106),(84,96),(80,82)]);paint(hd,BK)
f=M();poly(f,[(90,72),(103,68),(112,71),(114,78),(122,84),(115,87),(115,92),(108,102),(98,102),(90,92)]);paint(f,CRM)
m=M();poly(m,[(99,79),(107,76),(114,80),(107,83)]);paint(m,BK);m=M();line(m,[(95,75),(104,70),(113,75)],1.8);paint(m,BK);m=M();circ(m,108,79.5,1.5);paint(m,RED)
m=M();line(m,[(104,95),(111,95),(117,91)],1.4);paint(m,BK);m=M();circ(m,97,91,3.4);paint(m,RED)
br=M();poly(br,[(101,103),(113,101),(120,112),(121,128),(117,142),(112,128),(105,114)]);paint(br,BK);m=M()
for i in range(3): line(m,[(107+i*3,106),(112+i*2,120),(116+i*.6,133)],1)
paint(m,CRM,.45)
hat=M();poly(hat,[(78,70),(79,52),(86,40),(100,36),(110,42),(112,54),(120,62),(119,69),(98,67)]);m=M();spiral(m,95,53,8,1.5,1,1.8);line(m,[(84,65),(115,64)],1.6,sm=False);leather(hat,[(m,AMB)],1.4)
for p in([(80,54),(64,46),(46,50),(40,58),(54,60),(68,58),(80,62)],): w=M();poly(w,p);m=M();line(m,[(50,55),(62,51),(76,57)],1.8);circ(m,48,55,2);leather(w,[(m,RED)],1)
m=M();circ(m,111,55,3.4);paint(m,BK);m=M();circ(m,111,55,2.2);paint(m,RED)
# arm to bag
XF=rot(108,122,(0 if T is None else -11*max(0,math.sin(2*math.pi*tt))**1.5))
arm=M();poly(arm,[(100,112),(120,116),(142,136),(160,142),(176,140),(184,152),(180,168),(160,166),(134,160),(108,140)]);sp=M();spiral(sp,166,154,8,1.4,1,1.9);spiral(sp,140,146,6.5,1.4,-1,1.8);spiral(sp,117,128,6,1.4,1,1.8);leather(arm,[(sp,AMB)],1.6)
m=M();circ(m,108,122,5);paint(m,BK);m=M();circ(m,108,122,3);paint(m,CRM);m=M();circ(m,108,122,1.4);paint(m,BK)
hnd=M();poly(hnd,[(180,144),(192,146),(200,150),(207,158),(203,161),(196,157),(200,166),(195,167),(188,158),(184,162)]);paint(hnd,BK)
XF=lambda x,y:(x,y)
# --- right: ghost officer, facing left
cx=0
rob=M();poly(rob,[(372,112),(388,106),(402,112),(410,140),(414,180),(424,232),(344,232),(352,190),(358,150),(362,128)])
st=M()
for i in range(12): line(st,[(388+(i-5.5)*2.2,112),(384+(i-5.5)*7.6,206)],1.5,sm=False)
w2=M()
for r_ in range(8): spiral(w2,352+r_*10,219,5,1.3,1,1.7,math.pi)
line(w2,[(340,209),(430,209)],1.6,sm=False);line(w2,[(340,228),(430,228)],1.6,sm=False)
leather(rob,[(AND(st,top),CRM),(AND(w2,hem),PUR)])
sash=M();poly(sash,[(356,150),(386,156),(412,148),(414,158),(386,166),(355,160)]);paint(sash,BK);paint(erode(sash,1.6),RED)
hd=M();poly(hd,[(402,74),(388,68),(374,72),(369,80),(371,84),(360,91),(369,95),(367,101),(374,112),(386,116),(398,110),(404,96)]);paint(hd,BK)
f=M();poly(f,[(398,80),(386,75),(376,78),(374,85),(367,91),(374,94),(375,102),(384,109),(394,104),(399,94)]);paint(f,CRM)
m=M();circ(m,380,87,4.6);paint(m,BK);m=M();circ(m,379.4,87,2);paint(m,RED);m=M();line(m,[(374,80),(381,79),(388,83)],2);paint(m,BK)
XF=rot(375,102,0 if T is None else 6*math.sin(2*math.pi*tt+1))
tg=M();poly(tg,[(371,101),(379,102),(379,122),(376,142),(370,148),(365,140),(369,122)]);paint(tg,BK);paint(erode(tg,1.2),RED)
XF=lambda x,y:(x,y)
hat=M();poly(hat,[(369,74),(376,8),(396,8),(405,74),(387,70)],sm=False);paint(hat,BK);paint(erode(hat,1.6),CRM)
for i,ch in enumerate('一见发财'): text(im,(387,11+i*14),ch,BK,F12,anchor='ma')
XF=rot(385,130,0 if T is None else 5*S)
arm=M();poly(arm,[(394,118),(376,120),(356,132),(340,130),(328,134),(326,150),(334,164),(350,162),(372,154),(392,142)]);sp=M();spiral(sp,341,147,8,1.4,-1,1.9);spiral(sp,364,142,6.5,1.4,1,1.8);leather(arm,[(sp,PUR)],1.6)
m=M();circ(m,385,130,5);paint(m,BK);m=M();circ(m,385,130,3);paint(m,CRM);m=M();circ(m,385,130,1.4);paint(m,BK)
hnd=M();poly(hnd,[(330,137),(318,138),(310,143),(312,147),(320,145),(314,151),(319,153),(328,148)]);paint(hnd,BK)
for i in range(9):
    m=M();x=314-i*.6+(0 if T is None else i*.55*math.cos(2*math.pi*tt));y=152+i*7;circ(m,x,y,2.4 if i%2 else 3.2,ry=4);circ(m,x,y,.9 if i%2 else 1.6,0,2.2);paint(m,BK,.4)
XF=lambda x,y:(x,y)
# rods
for a,b in((rot(108,122,(0 if T is None else -11*max(0,math.sin(2*math.pi*tt))**1.5))(190,152),(168,236)),(rot(385,130,0 if T is None else 5*S)(320,142),(350,236)),((98,232),(98,250)),((386,232),(386,250))): m=M();line(m,[a,b],1.1,sm=False);paint(m,'#3a1016',.4)
# table
tb=M();d=ImageDraw.Draw(tb);d.rectangle((172*K,205*K,322*K,213*K),255);poly(tb,[(168,205),(176,199),(176,213)],sm=False);poly(tb,[(326,205),(318,199),(318,213)],sm=False)
poly(tb,[(182,212),(194,212),(196,230),(190,240),(182,240)],sm=False);poly(tb,[(312,212),(300,212),(298,230),(304,240),(312,240)],sm=False);paint(tb,BK)
m=M()
for i in range(10): d=ImageDraw.Draw(m);d.rectangle(((182+i*13.2)*K,207.5*K,(189+i*13.2)*K,210.5*K),255)
paint(m,AMB)
# bag
bag=M();poly(bag,[(196,205),(188,190),(193,174),(206,166),(203,160),(200,154),(210,157),(220,157),(230,154),(227,160),(224,166),(237,174),(242,190),(234,205)]);paint(bag,BK);paint(erode(bag,1.6),RED)
m=M();line(m,[(205,166),(215,168),(225,166)],3);paint(m,AMB);m=M();circ(m,215,187,11);paint(m,BK);m=M();circ(m,215,187,9.4);paint(m,AMB);m=M();d=ImageDraw.Draw(m);d.rectangle((211.5*K,183.5*K,218.5*K,190.5*K),255);paint(m,BK)
# jar with smoke
jar=M();poly(jar,[(268,205),(256,196),(254,182),(262,170),(272,166),(272,161),(296,161),(296,166),(306,170),(314,182),(312,196),(300,205)]);paint(jar,BK)
m=M();poly(m,[(275,173),(293,173),(293,199),(275,199)],sm=False);paint(m,CRM);text(im,(285,179),'封',RED,F12,anchor='ma')
sm=M();spiral(sm,262,184,3.2,1.2,1,1.4);spiral(sm,306,184,3.2,1.2,-1,1.4);paint(sm,PUR)
def ghost(x,y,r):
    m=M();poly(m,[(x-r,y+r*.9),(x-r,y-r*.2),(x-r*.6,y-r*.9),(x,y-r*1.1),(x+r*.6,y-r*.9),(x+r,y-r*.2),(x+r,y+r*.9),(x+r*.5,y+r*.5),(x,y+r),(x-r*.5,y+r*.5)]);paint(m,BK);paint(erode(m,1),PUR)
    m=M();circ(m,x-r*.36,y-r*.1,r*.17,ry=r*.28);circ(m,x+r*.36,y-r*.1,r*.17,ry=r*.28);paint(m,CRM,.35)
bo=lambda p,a:0 if T is None else a*math.sin(2*math.pi*(tt+p))
ghost(284,152+bo(0,2.5),9);ghost(272+bo(.5,3),134+bo(.3,4),7);ghost(292+bo(.1,4),121+bo(.6,4),5.5)
# paper-cut medallions = what was drawn
def med(x,y,r,c):
    m=M()
    for i in range(12): a=i*math.pi/6;circ(m,x+r*math.cos(a),y+r*math.sin(a),r*.26)
    circ(m,x,y,r*1.02);paint(m,BK);m=M();circ(m,x,y,r*.92);paint(m,c)
for x,l in((178,'+40'),(218,'+40')):
    med(x,62,17,AMB);m=M();circ(m,x,62,12.2);circ(m,x,62,10.4,0);d=ImageDraw.Draw(m);d.rectangle(((x-4)*K,58*K,(x+4)*K,66*K),255)
    for a in range(8): circ(m,x+7.8*math.cos(a*math.pi/4+.39),62+7.8*math.sin(a*math.pi/4+.39),1.2)
    paint(m,BK,.45);text(im,(x+1,84),l,BK,F12,anchor='ma')
med(258,62,17,AMB);m=M();poly(m,[(246,70),(247,61),(250,57),(250,52),(255,51),(258,55),(261,51),(266,52),(266,57),(269,61),(270,70),(264,73),(258,71),(252,73)]);paint(m,BK)
m=M();circ(m,252.8,55,1.5);circ(m,263.2,55,1.5);line(m,[(251,62),(258,65),(265,62)],1.2);paint(m,CRM,.4);text(im,(259,84),'×2',RED,F12,anchor='ma')
XF=rot(300,60,0 if T is None else 5*math.sin(4*math.pi*tt))
med(300,60,20,PUR);m=M();poly(m,[(289,72),(289,58),(293,50),(300,48),(307,50),(311,58),(311,72),(306,68),(300,72),(294,68)]);paint(m,BK);m=M();circ(m,296,59,2,ry=3);circ(m,304,59,2,ry=3);line(m,[(296,66),(300,64),(304,66)],1.3);paint(m,CRM,.4);XF=lambda x,y:(x,y);text(im,(301,84),'霉运',BK,F12,anchor='ma')
# frame: valance + stage
d=ImageDraw.Draw(im);d.rectangle((0,240,W,H),BK);d.line((0,240,W,240),'#72201d')
fr=M()
for x in range(-10,W+20,34):
    if 360<x+17<412: continue
    circ(fr,x+8,-4,16);
D2=ImageDraw.Draw(fr);D2.rectangle((0,0,W*K,6*K),255);D2.rectangle((0,0,10*K,H*K),255);D2.rectangle((470*K,0,W*K,H*K),255)
paint(fr,BK);m=M()
for k,x in enumerate(range(-10,W+20,34)):
    if 360<x+17<412: continue
    spiral(m,x+8,1,6.5,1.4,1 if k%2 else -1,1.6)
paint(m,RED)
def btn(b,s,sub,c):
    panel(im,b,c,'#ffd06e',None,None,3);text(im,((b[0]+b[2])//2,b[1]+1),s,CRM,F12,anchor='ma')
text(im,(18,243),'第 2 晚',CRM);text(im,(18,255),'目标 300',AMB,F10)
text(im,(98,240),'160',CRM,F24,anchor='la')
btn((170,246,236,264),'认栽','',RED);btn((246,246,312,264),'借运！','','#5b2f8a')
text(im,(462,243),'霉运罐 3/6','#c9a4f2',F12,anchor='ra');text(im,(462,255),'鬼差 1 晚后到','#b98a5a',F10,anchor='ra')
if T is None: im.save(D+'art/c_480.png');save(im,'style_C.png')
else: im.resize((960,540),0).save(OUT)
