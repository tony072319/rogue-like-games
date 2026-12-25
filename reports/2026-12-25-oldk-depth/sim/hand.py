# 照着写给人看的规则另写一遍，核对四张图（不看那边的程序）。带的规矩只写了例子用到的几条
from math import ceil
from fractions import Fraction as Fr
def turn(foes, lanes, go, drum=0, rules=(), hand_left=0, k=1.0, dead=0, show=True):
    """lanes: 每路一串 (花色,点数,是不是老K)；返回 每路剩几点、怪剩几点"""
    L=5; pts=[sum(c[1] for c in x) for x in lanes]; king=[any(c[2] for c in x) for x in lanes]
    runs=set(); fl={s:set() for s in 'SHCD'}
    for i in range(3):
        if all(lanes[i+j] for j in range(3)):
            r=[lanes[i+j][0][1] for j in range(3)]
            if r[1]-r[0]==r[2]-r[1] and abs(r[1]-r[0])==1: runs|={i,i+1,i+2}
            for s in 'SHCD':
                if all(any(c[0]==s for c in lanes[i+j]) for j in range(3)): fl[s]|={i,i+1,i+2}
    runlen=[1]*L # 每一路在几路连号里（连环用，两路也算）
    for d in (1,-1):
        for i in range(L):
            j=i
            while j+1<L and lanes[j] and lanes[j+1] and lanes[j+1][0][1]-lanes[j][0][1]==d: j+=1
            for x in range(i,j+1): runlen[x]=max(runlen[x],j-i+1)
    mine=pts[:]; foe=list(foes); log=[]; done=[False]*L; over=[0]*L; order=[]
    def fight(l,mult,rs):
        m=Fr(mult)
        if '抱团' in rs and len(lanes[l])>1: m*=len(lanes[l])
        if '小卒' in rs and not king[l] and lanes[l][0][1]<=6: m*=2
        if '亲征' in rs and king[l]: m*=Fr(3,2)
        if '连环' in rs: m*=runlen[l]
        if '花团' in rs and any(l in v for v in fl.values()): m*=2
        add=(3 if l in fl['S'] else 0)+(min(3,hand_left) if '藏锋' in rs else 0)+(min(8,dead) if '哀兵' in rs else 0)
        F=(pts[l]+add)*m; e=foe[l]; hit=max(Fr(1),e-(2*Fr(k).limit_denominator(100) if l in fl['C'] else 0)) if e else 0
        if l in runs:
            left_e=e-F
            back=max(Fr(1),left_e-(2*Fr(k).limit_denominator(100) if l in fl['C'] else 0)) if left_e>0 else 0
            f=F-back; e2=left_e
        else: f=F-hit; e2=e-F
        foe[l]=max(0,ceil(e2)); mine[l]=0 if f<=0 else max(1,min(pts[l],ceil(Fr(pts[l])*f/F)))
        log.append(f"第{l+1}路 {pts[l]}{'+'+str(add) if add else ''}×{m}={F} 对 {e} → {'砍死' if e2<=0 else '没砍死，怪剩 '+str(foe[l])}，自己剩 {mine[l]}"); done[l]=True
        return F-e if e2<=0 else None
    if go and any(king):
        waves=[]
        for l in range(L):
            if king[l]:
                done[l]=True
                if not foes[l]: continue
                o=fight(l,1+2*drum,rules)
                if o is not None: waves+= [[l,d,1+2*drum+(1 if '猛冲' in rules else 0),o if '横扫' in rules else 0] for d in (-1,1)]
        for _ in range(4):
            hit={}
            for w in waves:
                if w is None or w[2] is None: continue
                w[0]+=w[1]
                if not 0<=w[0]<L: w[2]=None; continue
                if done[w[0]]: w[2]=None; continue
                hit.setdefault(w[0],[]).append(w)
            for l,ws in hit.items():
                done[l]=True; carry=sum(w[3] for w in ws); e0=foe[l]; lvl=sum(w[2] for w in ws); ok=False; o=0
                if not e0:
                    for w in ws: w[3]=0
                    continue
                if carry:
                    foe[l]=max(0,ceil(e0-carry)); log.append(f"第{l+1}路 多出来的 {carry} 先砍 {e0} → 剩 {foe[l]}")
                    if foe[l]==0: ok=True; o=carry-e0
                if foe[l]:
                    if not lanes[l]:
                        for w in ws: w[2]=None
                        continue
                    r=fight(l,1+lvl,rules); ok=r is not None; o=r or 0
                for w in ws:
                    if ok: w[2]+=1; w[3]=o if '横扫' in rules else 0
                    else: w[2]=None
    for l in range(L):
        if not done[l] and foe[l] and lanes[l]: fight(l,1,())
    for l in fl['H']:
        if mine[l]: mine[l]=min(pts[l],mine[l]+3)
    kills=sum(1 for a,b in zip(foes,foe) if a and not b); falls=sum(len(lanes[l]) for l in range(L) if lanes[l] and not mine[l])
    if show: print('；'.join(log)); print('  → 砍死',kills,'倒',falls,'剩',mine,'怪剩',foe)
    return kills,falls,mine,foe
def P(s): # "H3 S2 S4 CK D2"，一路用 +，空路用 .
    return [[(c[0],13 if c[1:]=='K' else int(c[1:]),c[1:]=='K') for c in x.split('+')] if x!='.' else [] for x in s.split()]
if __name__=='__main__':
    print('图一，现在：'); turn([3,5,6,9,2],P('H3 S2 S4 CK D2'),False)
    print('图一，冲：'); turn([3,5,6,9,2],P('H3 S2 S4 CK D2'),True)
    print('图一，冲，可是 4 和 2 换了位子：'); turn([3,5,6,9,2],P('H3 S4 S2 CK D2'),True)
    from itertools import permutations
    for go in (False,True): # 同样五个人，一路一个，120 种站法全算一遍
        cnt={}
        for p in permutations(P('H3 S2 S4 CK D2')):
            k,f,_,_=turn([3,5,6,9,2],list(p),go,show=False); cnt[(-k,f)]=cnt.get((-k,f),0)+1
        print('图一，'+('冲' if go else '现在')+'，120 种站法：'+'，'.join(f'砍 {-k} 倒 {f} 有 {n} 种' for (k,f),n in sorted(cnt.items())))
    print('图二，冲：'); turn([5,6,5,8,6],P('HK D4 D5 C6 S2'),True,k=1.6)
    print('图二，稳：'); turn([5,6,5,8,6],P('. H3+C3 D4 S5 C6'),False,k=1.6)
    L={'横扫':'H4 D3 . S6+H6 CK','藏锋':'C2 H4 S3 H2 CK','抱团':'H4 D3 H2+C2 CK .'}
    for r in L:
        for w in L: print(f'图三，老K 带「{r}」，'+('自己的摆法：' if r==w else f'照抄「{w}」的摆法：')); turn([13,6,16,10,8],P(L[w]),True,rules=(r,),hand_left=8-sum(map(len,P(L[w]))),k=1.6)
    print('图四，带一通鼓，老K 没规矩：'); turn([33,27,90,36,24],P('H2 D3 S4 CK S6'),True,drum=1,k=3.0)
    print('图四，带一通鼓，连环＋小卒：'); turn([33,27,90,36,24],P('H2 D3 S4 CK S6'),True,drum=1,rules=('连环','小卒'),k=3.0)
