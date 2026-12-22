# 纸面规则验证（用完即弃）：运气带。每个动作吃掉最前面的球；我 3 次动作后怪物打 2 下，同一条带
import random,itertools,statistics as st,multiprocessing as mp,sys
BAG=[*range(1,11)]*2
class G:
    def __init__(s,seed,see): s.r=random.Random(seed);s.b=[];s.see=see;s.hp=50;s.fl=0;s.loot=0;s.w=0;s.ch=0;s.fill()
    def fill(s):
        while len(s.b)<14: k=BAG[:];s.r.shuffle(k);s.b+=k
    def pop(s): s.fill();return s.b.pop(0)
def play(seed,pol,see,blind=False):
    g=G(seed,see);rr=random.Random(seed+9)
    while g.hp>0 and g.fl<30:
        g.fl+=1;m=20+g.fl*4;hits=2;g.ch=min(3,g.ch+1);turn=0
        while m>0 and g.hp>0 and turn<40:
            turn+=1;seq=pol(g,m,hits,rr,blind)
            for a in seq:
                if m<=0: break
                if a=='B': g.fill();v=g.b.pop(g.see+g.r.randrange(3));m-=3*v+g.w if v>=4 else 0;g.hp-=0 if v>=4 else 4;continue
                v=g.pop()
                if a=='A': m-=v+g.w
                elif a=='C': g.ch-=1;g.loot+=v>=9;g.w+=(v>=9)*3+(5<=v<9)
            if m>0:
                for _ in range(hits): g.hp-=max(0,g.pop()+g.fl//3-2)
        if g.hp>0: g.hp=min(50,g.hp+8)
    return g.fl,g.loot
def naive(g,m,h,rr,b): return ['C','A','A'] if g.ch else 'AAA'
def rnd(g,m,h,rr,b): return [rr.choice('AAK'+('C' if g.ch and i==0 else '')) for i in range(rr.randint(1,3))]
def smart(g,m,h,rr,blind):
    vis=g.b[:g.see];f=lambda i:vis[i] if i<len(vis) else 5.5;best=None
    for n in range(4):
        for s in itertools.product('AKC'+('B' if blind else ''),repeat=n):
            if s.count('C')>g.ch: continue
            i=0;d=0;sc=0;w=g.w
            for a in s:
                if a=='B': d+=.7*21+w;sc-=.3*4*1.3;continue
                v=f(i);i+=1
                if a=='A': d+=v+w
                elif a=='C': q=(v>=9)*3+(5<=v<9);w+=q;sc+=q*7-(4 if q==0 else 0)
            dead=d>=m;sc+=min(d,m)+(12 if dead else 0)
            if not dead: sc-=sum(max(0,f(i+j)+g.fl//3-2) for j in range(h))*1.3;sc+=.35*f(i+h)
            if best is None or sc>best[0]: best=(sc,s)
    return best[1]
def job(a):
    n,p,see,bl,N=a;R=[play(s,p,see,bl) for s in range(N)];f=sorted(x[0] for x in R);return n,st.mean(f),f[N//10],f[N//2],f[N*9//10],st.mean(x[1] for x in R),f
if __name__=='__main__':
    N=400;J=[('乱点',rnd,5,0,N),('不看带子，见箱就开、有怪就打',naive,5,0,N),('会算，看见 0 颗',smart,0,0,N),('会算，看见 3 颗',smart,3,0,N),('会算，看见 5 颗',smart,5,0,N),('会算，看见 8 颗',smart,8,0,N),('会算，看见 5 颗，加盲赌×3',smart,5,1,N)]
    with mp.Pool(4) as p: R=p.map(job,J)
    for r in R: print(f'{r[0]}\t平均 {r[1]:.1f} 层\t最差一成≤{r[2]}\t中位 {r[3]}\t最好一成≥{r[4]}\t开出好货 {r[5]:.1f}')
    a,b=R[1][6],R[4][6]
    sm=[play(s,smart,5)[0] for s in range(200)];nv=[play(s,naive,5)[0] for s in range(200)];print('同一局运气，会算的走得更远',sum(x>y for x,y in zip(sm,nv))/2,'% 打平',sum(x==y for x,y in zip(sm,nv))/2,'%')
