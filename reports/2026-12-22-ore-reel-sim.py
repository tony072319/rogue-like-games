# 纸面验证三：两条规则能不能打破“只挖宝石”
#  A 矿脉会挖空：每层每种矿数量有限   B 怪物提前预告：蜂群（单个图案伤害封顶）/ 铁甲（每个图案先扣一截）/ 普通
import random,statistics as st,multiprocessing as mp,collections
R0={'全都要':{0,1,2,3,4,5},'铜流':{1,2},'宝石流':{3,2},'炸药流':{4,0,2},'骨头流':{5,2}}
def world(seed):
    r=random.Random(seed);W=[];S=[]
    for d in range(5):
        base=[6-d,1.2+d*.5,.2+d*.55,1.5,1.5+d*.3];w=[max(.05,b*r.choice([.25,.6,1,1.6,2.6])) for b in base];s=sum(w);W.append([0]+[x/s for x in w]);S.append([0]+[max(1,round(26*x/s)) for x in w])
    return W,S,[r.choice(['普通','蜂群','铁甲']) for _ in range(80)]
NB=[[j for j in(i-1 if i%3 else -1,i+1 if i%3<2 else -1,i-3,i+3) if 0<=j<9] for i in range(9)]
def spin(pool,r,t,need):
    g=r.sample(pool,9) if len(pool)>=9 else pool+[0]*(9-len(pool));r.shuffle(g);v=[0.]*9;m=[1.]*9;b=g.count(5)
    for i,k in enumerate(g):
        if k==0:v[i]=1
        elif k==1:v[i]=2+2*sum(g[j]==1 for j in NB[i])
        elif k==2:
            v[i]=1
            for j in NB[i]:m[j]*=1.7
        elif k==3:v[i]=11
        elif k==4:v[i]=5*sum(g[j] in(0,5) for j in NB[i])
        elif k==5:v[i]=b*1.1
    x=[a*c for a,c in zip(v,m)]
    if t=='蜂群':x=[min(a,need*.22) for a in x]
    elif t=='铁甲':x=[max(0,a-need*.09) for a in x]
    return sum(x)
def dig(pool,W,S,want,r,A):
    pool=pool[:];S=[s[:] for s in S] if A else S
    val=lambda d:min(8,(46-8*d)//4)*sum(W[d][k] for k in want if k and(not A or S[d][k]>0));b=max(range(5),key=val)
    for _ in range((46-8*b)//4):
        k=r.choices(range(6),W[b])[0]
        if A:
            if S[b][k]<=0: continue
            if k in want:S[b][k]-=1
        if k in want:pool.append(k)
    if 0 not in want:
        for _ in range(2):
            if 0 in pool and len(pool)>9:pool.remove(0)
    return pool,S
def play(w,luck,pol,A,B,n0,g):
    W,S,F=w;r=random.Random(luck);pool=[0]*5;need=n0;n=0
    while n<60:
        t=F[n] if B else '普通'
        if pol=='每天看情况':
            q=random.Random(luck*97+n);sc={}
            for p in R0:
                e=0
                for _ in range(3):
                    a,_s=dig(pool,W,S,R0[p],q,A);e+=min(1.6,sum(spin(a,q,t,need) for _ in range(2))/2/need)
                    if n+1<60:e+=.7*min(1.6,sum(spin(a,q,F[n+1] if B else '普通',need) for _ in range(2))/2/need)
                sc[p]=e
            want=R0[max(sc,key=sc.get)]
        else:want=R0[pol]
        pool,S=dig(pool,W,S,want,r,A)
        if sum(spin(pool,r,t,need) for _ in range(5))<need*5:break
        n+=1;need=need*g+1.5
    return n
def job(a):
    s,A,B,n0,g=a;w=world(s);e={p:st.mean(play(w,1000+i,p,A,B,n0,g) for i in range(6)) for p in R0};o=sorted(e.values(),reverse=True);b=max(e,key=e.get)
    return (A,B,n0,g),b if o[0]-o[1]>.5 else '差不多',o[0],st.mean(play(w,1000+i,'每天看情况',A,B,n0,g) for i in range(3))
if __name__=='__main__':
    N=100;C=[(A,B,n0,g) for A,B in((0,0),(1,0),(0,1),(1,1)) for n0,g in((8,1.09),(10,1.14))]
    with mp.Pool(4) as p:R=p.map(job,[(s,*c) for c in C for s in range(N)],chunksize=5)
    for c in C:
        r=[x for x in R if x[0]==c];print(f"矿会挖空{'✓' if c[0] else '✗'} 怪物预告{'✓' if c[1] else '✗'} 难度{c[2:]}",{k:f'{v*100//N}%' for k,v in collections.Counter(x[1] for x in r).most_common()},'| 该图最佳固定路线 %.1f 晚 vs 每天看情况 %.1f 晚'%(st.mean(x[2] for x in r),st.mean(x[3] for x in r)))
