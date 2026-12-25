# 从几千局“闭眼挑”的记录里估：每条规矩（程序里叫军令）让过关率变多少；哪两条在一起比各算各的多出来多少；全刻一个老K 和分开刻差多少
import sys,numpy as np
ON="抱团 小卒 藏锋 哀兵 横扫 亲征 铁索 猛冲 点兵 飞传 练兵 换命 先手 回血 连环 花团 空城 困兽".split(); NO=len(ON)
rows=[]
for f in sys.argv[1:]:
    for l in open(f):
        l=l.strip()
        if l.startswith('L '): rows.append(list(map(int,l.split()[1:])))
R=np.array(rows); n=len(R); win=R[:,1].astype(float); K=R[:,3:7]
own=np.zeros((n,NO)); same=np.zeros((n,NO,NO)); 
for s in range(4):
    b=((K[:,s][:,None]>>np.arange(NO))&1).astype(float); own=np.maximum(own,b); same=np.maximum(same,b[:,:,None]*b[:,None,:])
reach=R[:,0]; depth=np.array([bin(int(a|b|c|d)).count('1') for a,b,c,d in K])
print(f"{n} 局，过关 {100*win.mean():.1f}%，停在各场 {[int((reach==i).sum()) for i in range(5)]}")
# 只看打到第四场的（拿到的军令一样多），免得“活得久所以军令多”
m=reach>=3; X=own[m]; y=win[m]; print('打到第四场',m.sum(),'局，过关',round(100*y.mean(),1),'%，平均',round(depth[m].mean(),2),'条军令')
A=np.column_stack([np.ones(len(X)),X]); coef,res,_,_=np.linalg.lstsq(A,y,rcond=None); r=y-A@coef; cov=np.linalg.pinv(A.T@A)*r.var(); se=np.sqrt(np.maximum(0,np.diag(cov)))
o=[i for i in np.argsort(-coef[1:]) if X[:,i].sum()]; mean=np.mean([coef[1+i] for i in o]) # 没启用的规矩不算
print('每条规矩（和平均比，百分点）：'+'  '.join(f"{ON[i]} {100*(coef[1+i]-mean):+.0f}±{196*se[1+i]:.0f}" for i in o))
# 两条在一起：全一起、同一个老K
out=[]
for i in range(NO):
    for j in range(i+1,NO):
        z=X[:,i]*X[:,j]; 
        if z.sum()<30: continue
        B=np.column_stack([A,z]); c,_,_,_=np.linalg.lstsq(B,y,rcond=None); rr=y-B@c; s=np.sqrt(np.linalg.pinv(B.T@B)[-1,-1]*rr.var()); out.append((c[-1]/s,c[-1],s,i,j,int(z.sum()),y[z>0].mean()))
out.sort(reverse=True)
print('凑一起多出来最多的：'+'  '.join(f"{ON[i]}+{ON[j]} {100*c:+.0f}±{196*s:.0f}(过{100*w:.0f}%,{k}局)" for t,c,s,i,j,k,w in out[:8]))
print('凑一起反而亏的：'+'  '.join(f"{ON[i]}+{ON[j]} {100*c:+.0f}±{196*s:.0f}(过{100*w:.0f}%,{k}局)" for t,c,s,i,j,k,w in out[-6:]))
out.sort(key=lambda t:-t[6]); print('过关率最高的两条：'+'  '.join(f"{ON[i]}+{ON[j]} {100*w:.0f}%({k}局)" for t,c,s,i,j,k,w in out[:8]))
# 集中刻还是分开刻
mx=np.array([max(bin(int(v)).count('1') for v in k) for k in K])[m]
for v in sorted(set(mx)): 
    q=mx==v; print(f"一个老K 身上最多 {v} 条：{q.sum()} 局，过 {100*y[q].mean():.0f}%",end='；')
print()
