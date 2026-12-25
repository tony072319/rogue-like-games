# 从录下来的整局里找“开局亮出来的三条一样、挑的也一样”，后来走成两样的
import re,glob,sys,itertools
def runs(files):
    o=[]
    for f in files:
        for b in re.split(r'(?=══ 第)',open(f).read()):
            m=re.match(r'══ 第 (\d+) 局',b)
            if not m or not re.search('★过关|✗',b): continue
            a=re.search(r'开局 亮出 (.*?) → 拿 (\S+) 给 (\S+)',b)
            deaths=[int(x) for x in re.findall(r'回合，忍了 \d+ 回，死 (\d+)',b)]
            duel=re.findall(r'派 (\S+)（(\d+)%）→ 翻开 (\d+)，(\S+)',b)
            fin=re.search(r'最后 (.*)',b)[1]
            o.append(dict(id=int(m[1]),tri=tuple(sorted(a[1].split())),pick=a[2],to=a[3],win='★' in b,deaths=deaths,duel=duel,fin=fin,b=b,tables=re.findall(r'两扇门(.*)',b)))
    return o
if __name__=='__main__':
    R=runs(sys.argv[1:]); print(len(R),'局，过关',sum(r['win'] for r in R))
    for a,b in itertools.combinations(R,2):
        if a['tri']==b['tri']:
            same=a['pick']==b['pick']
            print('同三条',''.join(x+' ' for x in a['tri']),'| 挑的一样' if same else '| 挑的不一样',a['pick'],b['pick'],'|',a['id'],'赢' if a['win'] else '输',a['deaths'],a['fin'][:120],'|',b['id'],'赢' if b['win'] else '输',b['deaths'],b['fin'][:120])
    fins=[re.sub(r'\(\d+\)','',r['fin'].split('|')[0]) for r in R]; print('收场时老K 和规矩一模一样的有',len(fins)-len(set(fins)),'局')
