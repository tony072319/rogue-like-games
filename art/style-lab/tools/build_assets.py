# 把下载好的 CC0 素材整理成网页用的小图。用法：python build_assets.py <素材目录> <老虎机渲染目录> <字体目录>
import sys,glob,os,json,re
from PIL import Image
import numpy as np
X,M,FT=[p.rstrip('/')+'/' for p in sys.argv[1:4]];HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';A=HERE+'assets/';os.makedirs(A,exist_ok=True)
ALL=sorted(glob.glob(X+'**/*.png',recursive=True))
def one(p):
    m=[q for q in ALL if q.endswith(p)];assert m,p;return m[0]
def op(p): return Image.open(one(p)).convert('RGBA')
hx=lambda c:tuple(int(c[i:i+2],16) for i in(0,2,4))
def ramp(im,cols,lo=0,hi=255):
    a=np.asarray(im).astype(float);l=(a[...,:3]@[.3,.59,.11]-lo)/(hi-lo);k=np.clip((l*len(cols)).astype(int),0,len(cols)-1);o=np.array([hx(c) for c in cols],'uint8')[k];return Image.fromarray(np.dstack([o,a[...,3].astype('uint8')]))
def save(im,n): im.save(A+n+'.png',optimize=True)
# 1 黑底小图标：整套生物改成几种单色阶
c=op('Tilemap/tilemap_packed.png') if glob.glob(X+'**/Tilemap/tilemap_packed.png',recursive=True) else op('tilemap_packed.png')
a=np.asarray(c).copy();halo=(abs(a[...,:3].astype(int)-a[0:1,0:1,:3]).sum(-1)<0)
u,n=np.unique(a[a[...,3]>0][:,:3],axis=0,return_counts=True);h=u[n.argmax()];a[(a[...,:3]==h).all(-1)]=0;c=Image.fromarray(a)   # 去掉深色描边
for k,r in dict(w=['5a6078','b9c2d8','ffffff'],r=['5e1226','c4243a','ff6b5a'],p=['3c1f6e','8a3fe0','d49bff'],t=['12333a','1f6a62','4fc48f']).items(): save(ramp(c,r,30,235),'cre_'+k)
small=['items/life-pot.png','items/gold-key.png','items/gold-cup.png','items/scroll-fire.png','items/scroll-thunder.png','items/shuriken.png','items/heart.png','ninja-adventure/weapons/katana.png','ninja-adventure/weapons/axe.png','ninja-adventure/weapons/hammer.png','gold-&-gem/gem-1.png','gold-&-gem/gem-3.png','weapon/1.png','weapon/3.png','element/1.png','element/3.png','gold-chest-close.png','gold-chest-open.png','gold-&-gem/coin.png','gold-&-gem/gold.png']
S=Image.new('RGBA',(16*len(small),16))
for i,p in enumerate(small):
    t=op(p);t=t.crop((0,0,min(16,t.width),min(16,t.height)));S.alpha_composite(t,(i*16+(16-t.width)//2,(16-t.height)//2))
save(S,'small')
save(op('ninja-adventure/objects/tileset.png'),'tiles')
def pack(ps,w,h,n):
    S=Image.new('RGBA',(w*len(ps),h))
    for i,p in enumerate(ps): S.alpha_composite(op(p).crop((0,0,w,h)),(i*w,0))
    save(S,n)
pack([f'ninja-adventure/characters/{i}.png' for i in(1,2,10,11,12,13,14,15,16,17,18,19,20,21)],64,112,'nin')
pack([f'ninja-adventure/monsters/{i}.png' for i in(1,2,11,12,14,15,17,18,19,20,10,13)],64,64,'mon')
for p,n in(('explosion-2.png','ex2'),('spritesheets/Lightning.png','bolt')): save(op(p),n)
# 2 牌桌
I=json.load(open(X+'../icons.json')) if os.path.exists(X+'../icons.json') else sorted(glob.glob(X+'496*/**/*.png',recursive=True))
def icons(ids,n):
    S=Image.new('RGBA',(34*len(ids),34))
    for i,k in enumerate(ids): S.alpha_composite(Image.open(I[k]).convert('RGBA'),(i*34,0))
    save(S,n)
icons([86,85,72,69,96,101,111,110,133,77,67,115],'sym')
pack([f'hud/facesets/{i}.png' for i in(1,16,14,18,19,4,5,11,24,27)],32,32,'face')
pack(['item/cards/card-back.png','item/cards/card.png'],24,30,'card');pack([f'item/cards/icon-{i}.png' for i in(1,2,3,4,6)]+['item/cards/joker-icon.png'],18,21,'suit')
# 4 战斗
for p,n in(('char/warrior/sprite-sheet-240x104.png','war'),('char/mage/sprite-sheet-151x100.png','mage'),('mimic/sprite-sheet-231x172.png','mimic'),('mushroom/sprite-sheet-192x163.png','shroom'),('various-2d/backgrounds/21.png','bg4'),('rpg-battle-system/fx/6.png','cut'),('rpg-battle-system/fx/1.png','hit'),('rpg-battle-system/fx/11.png','flame'),('rpg-battle-system/HUD/icon.png','bicon')):
    try: save(op(p),n)
    except AssertionError: print('缺',p)
it=[p for p in glob.glob(X+'superpowers-assets-various-2d/**/*.png',recursive=True) if re.search(r'(battle-system/item|/item)/\d+\.png$',p)];key=lambda p:int(re.search(r'(\d+)\.png$',p)[1]);it={key(p):p for p in it if 'western' not in p and 'top-down' not in p}
ids=[32,10,29,1,17,26,37,40,44,46,57,65,74,77];ids=[i for i in ids if i in it];S=Image.new('RGBA',(60*len(ids),62))
for i,k in enumerate(ids): t=Image.open(it[k]).convert('RGBA');t=t.crop((0,0,min(60,t.width),min(62,t.height)));S.alpha_composite(t,(i*60+(60-t.width)//2,(62-t.height)//2))
save(S,'gear');print('gear',ids)
fs=[p for p in glob.glob(X+'**/faceset.png',recursive=True)]
S=Image.new('RGBA',(93*len(fs),94))
for i,p in enumerate(sorted(fs)): S.alpha_composite(Image.open(p).convert('RGBA'),(i*93,0));print(i,p[-40:])
save(S,'bust')
# 5 老虎机：限色 + 抖动
B8=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.5
ims=[Image.open(M+n).convert('RGB') for n in('m0.png','m1.png','l1.png','l2.png')];pal=Image.new('RGB',(960,270));pal.paste(ims[0],(0,0));pal.paste(ims[3],(480,0));q=pal.quantize(40,method=0,kmeans=3)
for im,n in zip(ims,('mac0','mac1','lev1','lev2')):
    a=np.asarray(im).astype(float)+np.tile(B8,(68,120))[:270,:480,None]*9;t=Image.fromarray(a.clip(0,255).astype('uint8')).quantize(palette=q,dither=0).convert('RGB')
    if n[0]=='l': t=t.crop((370,105,425,235))
    save(t.convert('RGBA'),n)
am=['140c04','3a2408','7a4c10','c8861e','ffc848','fff0a8']
T=op('night-town-background-files/layers/night-town-background-town.png');S=Image.new('RGBA',(200,91),(*hx('c8861e'),255))
gt=op('Gothic-Horror-Files/PNG/layers/town.png');S.alpha_composite(ramp(gt,['a86c18','b87820'],0,120).crop((0,55,200,146)),(0,0));S.alpha_composite(ramp(T,['3a2408','4c300a','7a4c10'],0,60).crop((40,0,240,99)),(0,12));save(S,'scr_bg')
save(ramp(op('Gothic-hero-Files/PNG/gothic-hero-attack.png'),am[:2]+am[:3]+am[3:],0,230),'scr_hero');save(ramp(op('without-stroke/hell-beast-idle.png'),['140c04','140c04','3a2408','c8861e','fff0a8'],0,200),'scr_beast')
y=op_=Image.open(A+'sym.png').convert('RGBA');save(Image.blend(y,ramp(y,am,0,255),.55),'sym5')
save(op('items/big-treasure-chest.png'),'bigchest')
# 6 明亮小镇：按四个角的地形自动选地砖，拼出地面
AW=X+'adventure-awaits-asset-pack-10/Tiles/Slice %d.png'
sl=lambda i:Image.open(AW%i).convert('RGBA')
def kind(p): r,g_,b=p[:3];return 'w' if b>r+30 and b>g_ else 'g' if g_>r else 'd'
W={}
for i in [*range(30,39),43,45,48,50,*range(67,80)]:
    t=sl(i);W.setdefault(''.join(kind(t.getpixel(q)) for q in((1,1),(14,1),(1,14),(14,14))),i)
def terr(x,y):
    if ((x-28)/5.2)**2+((y-15.6)/2.9)**2<1: return 'w'
    if ((x-15)/8.6)**2+((y-9.3)/2.6)**2<1 or 8.4<=y<=10 or (abs(x-4.6)<1 and 6<=y<=9) or (abs(x-25.4)<1 and 6<=y<=9): return 'd'
    return 'g'
import random;random.seed(11);G0=Image.new('RGBA',(480,272));miss=set()
for y in range(17):
    for x in range(30):
        k=''.join(terr(*q) for q in((x,y),(x+1,y),(x,y+1),(x+1,y+1)))
        if k=='gggg': i=random.choices([84,18,19,21,22,24],[9,4,4,2,1,1])[0]
        elif k=='dddd': i=random.choices([34,55,56,57,58],[14,2,2,1,1])[0]
        elif k in W: i=W[k]
        else: miss.add(k);i=84
        G0.alpha_composite(sl(i),(x*16,y*16))
print('地砖缺口',miss)
save(G0,'vil');[save(sl(i),n) for i,n in((9,'house_b'),(10,'house_o'),(11,'house_r'),(12,'treeA'),(13,'treeB'))]
fe=Image.new('RGBA',(96,16));[fe.alpha_composite(sl(i),(k*16,0)) for k,i in enumerate((3,6,6,6,6,1))];save(fe,'fence')
aw=np.asarray(op('Adventure Awaits Asset Pack 1.0.png'));PA=np.vstack([np.unique(aw[aw[...,3]>250][:,:3],axis=0),[[250,246,236],[214,220,228]]]).astype(int)
def match(im):                                                 # 别的作者的素材统一到同一套颜色
    a=np.asarray(im).astype(int);d=((a[...,None,:3]-PA)**2*np.array([3,4,2])).sum(-1).argmin(-1);return Image.fromarray(np.dstack([PA[d],a[...,3]]).astype('uint8'))
Z=op('gfx/Overworld.png');save(match(Z.crop((288,360,368,442))),'stall');save(match(Z.crop((352,144,496,192))),'fount');save(match(Z.crop((416,320,480,342))),'veg');save(Z.crop((0,128,32,144)),'flower');save(op('characters/faceset/16.png'),'seller')
# 7 暗色大场景
for p,n in(('assets/environment/bg-moon.png','moon'),('assets/environment/bg-mountains.png','mount'),('assets/environment/bg-graveyard.png','grave'),('gothicvania-cemetery-files/PNG/Environment/tileset.png','gtile'),('sliced-objects/tree-1.png','tree1'),('sliced-objects/tree-3.png','tree3'),('demon-Files/PNG/demon-idle.png','demon'),('Gothic-hero-Files/PNG/gothic-hero-idle.png','ghero'),('Gothic-hero-Files/PNG/gothic-hero-attack.png','gatk')): save(op(p),n)
# 字体只保留用到的字；OFL 规定修改版不能沿用保留名 Fusion Pixel，所以改内部名称
from fontTools import subset
from fontTools.ttLib import TTFont
txt=''.join(sorted(set(''.join(open(p,encoding='utf8').read() for p in glob.glob(HERE+'*.js')+[HERE+'index.html']))|set(map(chr,range(32,127)))))
for n in('fp12','fp10'): subset.main([FT+n+'.ttf','--text='+txt,'--flavor=woff2','--output-file='+A+n+'.woff2'])
for n in('fp12','fp10'):
    f=TTFont(A+n+'.woff2')
    for r in list(f['name'].names):
        if r.nameID in(1,3,4,6,16): r.string='StyleLab'+n[2:]
    f.save(A+n+'.woff2')
