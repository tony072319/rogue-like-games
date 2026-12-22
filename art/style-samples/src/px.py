import numpy as np
from PIL import Image,ImageDraw,ImageFont
import os
D=os.path.dirname(os.path.abspath(__file__))+'/build/'
F12=ImageFont.truetype(D+'fonts/fp12.ttf',12);F10=ImageFont.truetype(D+'fonts/fp10.ttf',10);F24=ImageFont.truetype(D+'fonts/fp12.ttf',24);F36=ImageFont.truetype(D+'fonts/fp12.ttf',36)
hx=lambda c:tuple(int(c[i:i+2],16) for i in(0,2,4))
def lab(a):
    a=np.asarray(a,float)/255;a=np.where(a>.04045,((a+.055)/1.055)**2.4,a/12.92)
    m=np.array([[.4122,.5363,.0514],[.2119,.6807,.1074],[.0883,.2817,.6300]]);l=np.cbrt(a@m.T)
    return l@np.array([[.2105,.7936,-.0041],[1.9780,-2.4286,.4506],[.0259,.7828,-.8087]]).T
B4=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47
def quant(im,pal,dith=.035):
    a=lab(np.asarray(im.convert('RGB')));h,w=a.shape[:2];a=a.copy()
    a[...,0]+=np.tile(B4,(h//4+1,w//4+1))[:h,:w]*dith
    P=np.array([hx(c) for c in pal]);L=lab(P);d=((a[:,:,None]-L[None,None])**2*np.array([1,1.6,1.6])).sum(-1)
    return Image.fromarray(P[d.argmin(-1)].astype('uint8'))
def text(im,xy,s,c,f=F12,sh=None,ol=None,anchor='la'):
    d=ImageDraw.Draw(im);d.fontmode='1';x,y=xy
    if ol:
        for dx in(-1,0,1):
            for dy in(-1,0,1): d.text((x+dx,y+dy),s,ol,font=f,anchor=anchor)
        d.text((x,y+2),s,ol,font=f,anchor=anchor)
    if sh: d.text((x+1,y+1),s,sh,font=f,anchor=anchor)
    d.text(xy,s,c,font=f,anchor=anchor)
def panel(im,b,fill,edge,hi=None,lo=None,cut=2):
    d=ImageDraw.Draw(im);x0,y0,x1,y1=b
    pts=lambda k:[(x0+cut+k,y0+k),(x1-cut-k,y0+k),(x1-k,y0+cut+k),(x1-k,y1-cut-k),(x1-cut-k,y1-k),(x0+cut+k,y1-k),(x0+k,y1-cut-k),(x0+k,y0+cut+k)]
    d.polygon(pts(0),fill=edge);d.polygon(pts(1),fill=fill)
    if hi: d.line([(x0+cut+1,y0+1),(x1-cut-1,y0+1)],hi)
    if lo: d.rectangle([x0+cut,y1-3,x1-cut,y1-1],lo);d.line([(x0+1,y1-4),(x0+1,y1-3)],lo)
def save(im,n,k=4): im.resize((im.width*k,im.height*k),0).save(D+'art/'+n)
