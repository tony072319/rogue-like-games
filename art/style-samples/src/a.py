from px import *
from PIL import ImageFilter,ImageChops
W,H=480,270;INK='#17131f'
yy,xx=np.mgrid[0:H,0:W].astype(float)
# swirling incense-smoke backdrop
u=(xx-240)/150;v=(yy-120)/150;r=np.hypot(u,v)+1e-6;t=np.arctan2(v,u)+1.5/(r+.45)
u,v=r*np.cos(t)*2.1,r*np.sin(t)*2.1
for k in range(1,6): u=u+.62/k*np.cos(k*1.35*v+1.1*k);v=v+.62/k*np.cos(k*1.25*u+.6)
n=(np.sin(u*1.25+v*.9)+1)/2;n=(n-n.min())/(n.max()-n.min());n+=np.tile(B4,(68,120))[:H,:W]*.05
P=[hx(c) for c in('1d2b3f','234154','2a5a66','357a78')];im=Image.fromarray(np.array(P)[np.digitize(n,[.34,.62,.86])].astype('uint8'))
d=ImageDraw.Draw(im)
def mid(img,b,s_,c,f=F12,sh=None,ol=None,al='c'):
    d_=ImageDraw.Draw(img);d_.fontmode='1';m=Image.new('1',(300,80));q=ImageDraw.Draw(m);q.fontmode='1';q.text((20,10),s_,1,font=f);x0,y0,x1,y1=m.getbbox();w,h=x1-x0,y1-y0
    x=b[0]+(b[2]-b[0]-w)//2 if al=='c' else (b[2]-w if al=='r' else b[0]);y=b[1]+(b[3]-b[1]-h)//2;text(img,(x-x0+20,y-y0+10),s_,c,f,sh=sh,ol=ol)
def el(s,cx,cy,rx,ry,c,cond=None):
    a=np.asarray(s).copy();h,w=a.shape[:2];y,x=np.mgrid[0:h,0:w];m=((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1
    if cond is not None:m&=cond(x+.5,y+.5)
    a[m]=(*hx(c.lstrip('#')),255);s.paste(Image.fromarray(a),(0,0))
def outline(s,c=INK):
    a=np.asarray(s)[...,3]>0;e=np.zeros_like(a)
    for dy in(-1,0,1):
        for dx in(-1,0,1): e|=np.roll(np.roll(a,dy,0),dx,1)
    o=np.zeros((*a.shape,4),'uint8');o[e]=(*hx(c.lstrip('#')),255);o=Image.fromarray(o);o.alpha_composite(s);return o
N=lambda w=56,h=60:Image.new('RGBA',(w,h))
def coin():
    s=N();c=(28,30)
    el(s,*c,24,24,'a8562a');el(s,28,29,24,23.5,'e8963a');el(s,28,29,24,23.5,'ffcf5c',lambda x,y:x+y<50);el(s,28,29.5,20,19.6,'b8652c');el(s,28,30,19.4,19,'f0a63e');el(s,28,30,19.4,19,'ffc24e',lambda x,y:x+y<56)
    q=ImageDraw.Draw(s);q.rectangle((22,24,33,35),'#a8562a');q.rectangle((23,25,33,35),'#fff0a8');q.rectangle((24,26,32,34),INK)
    for ch,p in zip('借运通宝',((28,12),(28,37),(41,24),(15,24))): text(s,(p[0]+1,p[1]),ch,'#8a3f22',F10,anchor='ma')
    q.line((12,16,17,11),'#fff6cf');q.point([(10,19),(11,18),(19,10)],'#fff6cf');return outline(s)
def toad():
    s=N()
    for x in(12,44): el(s,x,45,9,8,'b8652c');el(s,x,43.5,8.5,7,'e8963a')
    el(s,28,38,21,17,'b8652c');el(s,28,36.5,20.5,16,'f0a63e');el(s,28,41,14,11,'ffe08a');el(s,28,26,18,11,'f0a63e');el(s,26,23,13,6,'ffcf5c')
    for x in(15,41):
        el(s,x,17,7.5,7.5,'e8963a');el(s,x-.5,16,6,6,'ffcf5c');el(s,x,16.5,4.5,4.5,'fffbe0');el(s,x+.5,17,2.6,3.6,'b33831')
    q=ImageDraw.Draw(s);q.line([(13,29),(18,32),(28,33),(38,32),(43,29)],'#8a3f22');q.point([(25,24),(31,24)],'#8a3f22')
    for x,y in((9,37),(12,33),(46,34),(48,38),(20,22),(36,21)): q.rectangle((x,y,x+1,y+1),'#cf7a30')
    el(s,28,38,8,8,'8a3f22');el(s,28,37.5,7,7,'ffcf5c');q.rectangle((26,35,30,39),INK)
    for x in(14,42): el(s,x,52,7,3,'cf7a30')
    return outline(s)
def luck():
    s=N();el(s,28,27,18,19,'5b2f8a');el(s,27,26,17,18,'8a4fd0');el(s,23,20,11,10,'b27df2');q=ImageDraw.Draw(s)
    a=np.asarray(s).copy()
    for x in range(10,46):
        b=int(46+5*np.sin(x*.62)+(x-28)*.12)
        for y in range(28,b):
            if abs(x+.5-28)<18-(y-28)*.06: a[y,x]=(*hx('8a4fd0' if x<37 else '5b2f8a'),255)
    s=Image.fromarray(a);el(s,21,27,4,5.5,'ffffff');el(s,35,27,4,5.5,'ffffff');el(s,22,29,2,3,'17131f');el(s,34,29,2,3,'17131f');q=ImageDraw.Draw(s)
    q.line([(15,18),(24,21)],INK,2);q.line([(41,18),(32,21)],INK,2);q.line([(22,40),(25,37),(31,37),(34,40)],INK,2);q.rectangle((17,13,20,14),'#e6cdff');q.point((15,16),'#e6cdff')
    s=outline(s);q=ImageDraw.Draw(s)
    for x,y in((5,14),(51,17),(50,46),(6,43)): q.rectangle((x,y,x+1,y+1),'#8a4fd0')
    return s
def card(ic,name,col,band,ang=0,back=False):
    c=Image.new('RGBA',(66,92));panel(c,(0,0,65,91),col,INK,'#ffffff' if not back else None,None,4);q=ImageDraw.Draw(c)
    if back:
        panel(c,(3,3,62,88),'#8f2733','#e8963a',None,None,3);panel(c,(6,6,59,85),'#b33831','#6e1f2c',None,None,3)
        for y in range(10,84,8):
            for x in range(10,58,8): q.point([(x,y-1),(x-1,y),(x+1,y),(x,y+1)],'#d8573c')
        el(c,33,46,17,17,'6e1f2c');el(c,33,46,15.5,15.5,'e8963a');el(c,33,46,13.5,13.5,'8f2733');mid(c,(20,33,46,59),'运','#ffcf5c',F12)
    else:
        q.rectangle((3,75,62,88),band);q.line((3,74,62,74),INK);c.alpha_composite(ic,(5,10));mid(c,(3,75,63,88),name,'#fff6dc')
    return c.rotate(ang,0,expand=True) if ang else c
def put(c,x,y,sh=5):
    a=np.asarray(c)[...,3]>0;s=np.zeros((*a.shape,4),'uint8');s[a]=(12,14,26,150);im.paste(Image.fromarray(s[...,:3]),(x+2,y+sh),Image.fromarray(s[...,3]));im.paste(c,(x,y),c)
A,B,L=coin(),toad(),luck()
CR='#f4e3bd'
for ic,n,x,y,bd,an in((A,'铜钱 +40',112,104,'#b8652c',0),(A,'铜钱 +40',175,100,'#b8652c',0),(B,'金蟾 ×2',238,104,'#b8652c',0)): put(card(ic,n,CR,bd,an),x-2*(x==118)-1*(x==177),y)
put(card(L,'霉运!','#d9c6ef','#5b2f8a'),304,92,12)
put(card(None,'','#f4e3bd','',0,True),398,146);put(card(None,'','#f4e3bd','',0,True),395,143)
# left panel
def stat(y,k,v,c,f=F24,h=34):
    panel(im,(8,y,98,y+h),'#241c30',INK,None,None,3);text(im,(14,y+3),k,'#8f9fae',F10);mid(im,(14,y+9,93,y+h-1),v,c,f,al='r')
panel(im,(3,-6,103,276),'#33283f',INK,None,None,4);panel(im,(8,6,98,36),'#b33831',INK,'#ea6a4a','#6e2727',3);mid(im,(8,7,98,34),'第 2 晚',CR,F24,sh='#6e2727')
stat(42,'目标','300','#ffcf5c');stat(80,'手上','80','#6fd0e8');stat(118,'倍率','×2','#ff7a5c')
panel(im,(8,156,98,196),'#241c30',INK,None,None,3);text(im,(14,159),'今晚能带走','#8f9fae',F10);mid(im,(8,171,98,193),'160','#fff6dc',F24,sh='#b33831')
stat(202,'香火钱','$ 14','#ffcf5c',F24)
text(im,(53,248),'鬼差 1 晚后到','#b27df2',F10,anchor='ma')
# relic slots
for j in range(5):
    x=116+j*50;panel(im,(x,8,x+42,54),'#1a2536' if j>2 else ['#d9573c','#4d8f6a','#5b74c4'][j],INK,None if j>2 else '#ffffff',None,3)
    if j>2: text(im,(x+21,24),'空','#3f5870',F12,anchor='ma')
s=N(42,46);q=ImageDraw.Draw(s)   # abacus
q.rectangle((8,10,33,34),'#6e2f22');q.rectangle((10,12,31,32),'#f4e3bd')
for k in range(4):
    q.line((13+k*5,12,13+k*5,32),'#6e2f22')
    for y in[(14,20,26),(17,20,29),(14,23,29),(14,26,29)][k]: q.rectangle((12+k*5,y,14+k*5,y+1),'#b33831')
q.line((10,18,31,18),'#6e2f22');s=outline(s);im.paste(s,(116,8),s)
s=N(42,46);el(s,21,24,13,8,'f4e3bd');el(s,21,20,13,7,'8a4a2c');q=ImageDraw.Draw(s);el(s,21,20,10,4.5,'5a5560')
for k,x in enumerate((16,21,26)): q.line((x,20,x,9-k%2*2),'#d9573c');q.point((x,8-k%2*2),'#ffcf5c')
q.rectangle((14,31,27,34),'#c9a878');s=outline(s);im.paste(s,(166,8),s)
s=N(42,46);q=ImageDraw.Draw(s);q.polygon([(13,8),(29,8),(29,36),(13,36)],'#ffcf5c');q.line((13,8,29,8),'#fff0b8');text(s,(22,11),'敕','#b33831',F12,anchor='ma');q.line([(17,25),(25,27),(17,29),(25,32)],'#b33831');s=outline(s);im.paste(s,(216,8),s)
# jar meter
panel(im,(374,8,474,56),'#33283f',INK,None,None,3);text(im,(381,11),'霉运罐','#b27df2');text(im,(468,11),'3/6','#fff6dc',anchor='ra')
for j in range(6):
    x=381+j*15
    q=ImageDraw.Draw(im);q.ellipse((x,27,x+11,38),INK);q.ellipse((x+1,28,x+10,37),'#8a4fd0' if j<3 else '#241c30')
    if j<3: q=ImageDraw.Draw(im);q.line((x+4,32,x+4,34),'#fff');q.line((x+8,32,x+8,34),'#fff')
text(im,(381,40),'满了会炸','#8f9fae',F10)
mid(im,(395,238,464,254),'袋子剩 7','#dfeee4',F12,ol=INK)
def btn(b,s,sub,c,h,l):
    panel(im,b,c,INK,h,l,3);mid(im,(b[0],b[1]+2,b[2],b[1]+17),s,'#fff6dc',F12,sh=l);mid(im,(b[0],b[1]+17,b[2],b[3]-4),sub,'#e6dcc8',F10)
btn((132,222,240,256),'认栽','今晚归零','#4a5568','#7d8aa0','#2b3344');btn((250,222,358,256),'借运！','保住 160，罐子 +2','#7a3cc4','#b27df2','#4a2378')
im.save(D+'art/a_480.png')
# CRT pass
k=4;b=np.asarray(im.resize((W*k,H*k),0)).astype(float);g=np.asarray(Image.fromarray(b.astype('uint8')).filter(ImageFilter.GaussianBlur(9))).astype(float);b=b*.9+g*.32
hh,ww=b.shape[:2];Y,X=np.mgrid[0:hh,0:ww];nx=X/ww*2-1;ny=Y/hh*2-1;f=1+.018*(nx**2+ny**2)
def smp(o):
    sx=((nx*f+1)/2*ww+o).round().astype(int);sy=((ny*f+1)/2*hh).round().astype(int);ok=(sx>=0)&(sx<ww)&(sy>=0)&(sy<hh);return np.where(ok[...,None],b[sy.clip(0,hh-1),sx.clip(0,ww-1)],0)
o=np.stack([smp(-1.4)[...,0],smp(0)[...,1],smp(1.4)[...,2]],-1);o*=(.90+.10*np.cos(Y*np.pi/2))[...,None]*(1-.20*(nx**2*ny**2+.35*(nx**2+ny**2)))[...,None]*1.1
Image.fromarray(o.clip(0,255).astype('uint8')).save(D+'art/style_A.png')
