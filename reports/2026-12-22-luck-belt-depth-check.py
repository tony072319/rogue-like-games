# 验证：往前多算一回合，《走运》会不会明显更强？（上次的电脑只算当前回合，所以“看3颗=看8颗”不可靠）
import itertools,statistics as st,multiprocessing as mp,importlib.util as iu,pathlib
_s=iu.spec_from_file_location('luck_belt_sim',pathlib.Path(__file__).with_name('2026-12-22-luck-belt-sim.py'));sim=iu.module_from_spec(_s);_s.loader.exec_module(sim)
play=sim.play
def turn(vis,i,m,hp,ch,w,fl,h):
    f=lambda k:vis[k] if k<len(vis) else 5.5
    for n in range(4):
        for s in itertools.product('AKC',repeat=n):
            if s.count('C')>ch: continue
            j=i;M=m;W=w;sc=0;c=ch
            for a in s:
                if M<=0: break
                v=f(j);j+=1
                if a=='A': M-=v+W
                elif a=='C': c-=1;q=(v>=9)*3+(5<=v<9);W+=q;sc+=q*7-(4 if q==0 else 0)
            d=0
            if M>0:
                for k in range(h): d+=max(0,f(j)+fl//3-2);j+=1
            yield s,j,M,hp-d,c,W,sc+(m-max(0,M))+(12 if M<=0 else 0)-1.3*d
def deep(dep):
    def pol(g,m,h,rr,b):
        vis=g.b[:g.see]
        def best(i,m,hp,ch,w,dep):
            B=(-1e9,'A')
            for s,j,M,H,c,W,sc in turn(vis,i,m,hp,ch,w,g.fl,h):
                if H<=0: sc-=200
                if M>0 and dep>1 and H>0: sc+=.95*best(j,M,H,c,W,dep-1)[0]
                else: sc+=.35*(vis[j] if j<len(vis) else 5.5)
                if sc>B[0]: B=(sc,s)
            return B
        return best(0,m,g.hp,g.ch,g.w,dep)[1]
    return pol
def job(a):
    d,see,N=a;R=sorted(play(s,deep(d),see)[0] for s in range(N));return d,see,st.mean(R),R[N//10],R[9*N//10]
if __name__=='__main__':
    with mp.Pool(4) as p:
        for r in p.imap(job,[(1,3,120),(1,8,120),(2,3,120),(2,5,120),(2,8,120)]): print('往前算%d回合 看见%d颗 平均%.1f层 最差一成%d 最好一成%d'%r,flush=True)
