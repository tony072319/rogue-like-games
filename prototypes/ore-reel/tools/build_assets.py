# 把 CC0 素材切成原型用的小图，并裁剪字体。用法：python tools/build_assets.py <素材目录> <字体目录>
import sys,glob,os
import numpy as np
from PIL import Image
X,FT=[p.rstrip('/')+'/' for p in sys.argv[1:3]];H=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';A=H+'assets/'
P=X+'superpowers-assets-background-elements/prehistoric-platformer/';V=X+'superpowers-assets-various-2d/2d misc/prehistoric-platformer/';C=X+'superpowers-assets-characters/characters/prehistoric-platformer/'
op=lambda p:Image.open(p).convert('RGBA')
def save(m,n): m.save(A+n+'.png',optimize=True)
IC=lambda n:op(glob.glob(X+'496*/**/'+n+'.png',recursive=True)[0])
def tint(m,lo,hi):  # 换成一条从暗到亮的色带
    a=np.asarray(m).astype(float);l=(a[...,:3]@[.3,.59,.11])/255;stops=np.array([[34,20,24],lo,hi,[255,244,214]],float);t=np.clip((l-.08)/.84,0,1)*3;i=np.clip(t.astype(int),0,2);f=(t-i)[...,None];o=stops[i]*(1-f)+stops[i+1]*f;o[l<.09]=a[...,:3][l<.09];return Image.fromarray(np.dstack([o,a[...,3]]).clip(0,255).astype('uint8'))
def strip(ms,n,w=34,h=34):
    S=Image.new('RGBA',(w*len(ms),h));[S.alpha_composite(m.crop((0,0,min(w,m.width),min(h,m.height))),(i*w,0)) for i,m in enumerate(ms)];save(S,n)
cu=lambda m:tint(m,(176,74,30),(255,150,72))
strip([IC('I_Rock01'),cu(IC('I_BronzeBar')),IC('I_GoldBar'),IC('I_Sapphire'),IC('I_Crystal02'),IC('I_Bone'),IC('I_Diamond'),IC('I_Chest01'),IC('I_Chest02'),IC('I_GoldCoin')],'ore')
strip([cu(IC('I_BronzeCoin')),IC('Ac_Medal03'),IC('W_Spear009'),IC('W_Mace003'),IC('W_Mace012'),IC('S_Fire03'),IC('W_Mace001'),IC('E_Wood04'),IC('I_Torch02'),IC('I_Clover'),IC('I_Feather01'),IC('I_GoldCoin'),tint(IC('W_Fist004'),(200,120,20),(255,214,80)),IC('A_Shoes03'),IC('I_Mirror')],'relic')
save(op(C+'characters/playable/egg-shell.png'),'hero')
save(op(C+'monsters/bat-1.png'),'bat');save(op(C+'monsters/mini-tyrannosaurus-1.png'),'rap');save(op(C+'monsters/turtle-2.png'),'tur');save(op(C+'monsters/tyrannosaurus-1.png'),'boss')
def chip(n,w,h,i,box):
    m=op(A+n+'.png');k=m.width//w;m=m.crop((i%k*w,i//k*h,i%k*w+w,i//k*h+h)).crop(box);o=Image.new('RGBA',(64,48));o.alpha_composite(m,((64-m.width)//2,48-m.height));return o
K=[chip('rap',80,62,0,(8,14,72,62)),chip('bat',51,57,0,(0,8,51,56)),chip('tur',60,38,0,(0,0,60,38)),chip('boss',151,105,0,(20,28,84,76))];S=Image.new('RGBA',(256,48));[S.alpha_composite(m,(i*64,0)) for i,m in enumerate(K)];save(S,'chip')
T=op(P+'tileset-1.png');save(T.crop((0,0,208,128)),'hut');save(T.crop((835,322,928,344)),'grass');save(T.crop((736,40,768,92)),'ladder')
# 地块：按四面是否露出，拼成 16 种 48x48
def nine(ox,oy,dark):
    q=lambda tx,ty,cx,cy:T.crop((ox+tx*32+cx*16,oy+ty*32+cy*16,ox+tx*32+cx*16+16,oy+ty*32+cy*16+16))
    out=Image.new('RGBA',(768,48));fl=lambda m:m.transpose(Image.FLIP_LEFT_RIGHT)
    for k in range(16):
        U,R,D,L=k&1,k&2,k&4,k&8
        for cx in range(3):
            for cy in range(3):
                side=(L and cx==0) or (R and cx==2);ty=0 if U and cy==0 else 2 if D and cy==2 else 1
                m=q(0,ty,0,1 if ty==2 else 0 if ty==0 else cy%2) if side else q(1,ty,cx%2,1 if ty==2 else 0 if ty==0 else cy%2)
                if side and cx==2:m=fl(m)
                out.paste(m,(k*48+cx*16,cy*16))
    a=np.asarray(out).astype(float);a[...,:3]*=np.array(dark);return Image.fromarray(a.clip(0,255).astype('uint8'))
S=Image.new('RGBA',(768,144));[S.paste(nine(x,y,d),(0,i*48)) for i,(x,y,d) in enumerate([(160,288,(.86,.78,.72)),(320,432,(.62,.6,.66)),(160,432,(.72,.72,.86))])];save(S,'tile')
r=np.asarray(op(P+'rock-1.png')).astype(float);r[...,:3]*=[.52,.46,.56];save(Image.fromarray(r.astype('uint8')),'cave')
b=op(P+'background-1.png');save(b.crop((150,40,630,330)).convert('RGB').convert('RGBA'),'sky')
save(op(V+'objects/fragile-block.png'),'crumb')
for n,o in(('2','boom'),('4','ring')): save(op(V+f'fx/effects/{n}.png'),o)
save(op(V+'hud/inventory-middle.png'),'wood');save(op(V+'items/1.png'),'club')
from fontTools import subset
from fontTools.ttLib import TTFont
txt=''.join(sorted(set(''.join(open(H+f,encoding='utf8').read() for f in('index.html','core.js','ui.js') if os.path.exists(H+f)))|set(map(chr,range(32,127)))))
o=A+'fp12.woff2';subset.main([FT+'fp12.ttf','--text='+txt,'--flavor=woff2','--output-file='+o]);f=TTFont(o)
for r in f['name'].names:
    if r.nameID in(1,3,4,6,16): r.string='OreReel12'   # OFL：修改版不能沿用保留名
miss=[c for c in txt if ord(c)>126 and ord(c) not in f.getBestCmap()];f.save(o);print('缺字',miss)
for p in sorted(os.listdir(A)): print(p,os.path.getsize(A+p),end='; ')
