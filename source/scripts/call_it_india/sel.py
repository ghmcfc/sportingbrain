import json, random
from lib import IDX, load
NOTW={'retired hurt','retired not out'}
MAJOR={'Australia','England','Pakistan','South Africa','New Zealand','Sri Lanka','West Indies','Bangladesh','Afghanistan'}
def wk_of(b): return [w for w in (b[8] if len(b)>8 else []) if w[0] not in NOTW]
def legal(b): return not (b[7]&3)
def cat(b):
    if wk_of(b): return 3
    r=b[5]+b[6]
    return 0 if r==0 else 1 if r<4 else 2
def candidates(r):
    m=load(r[0]); out=[]
    maxo={'ODI':50,'T20I':20,'IT20':20}.get(r[2],50)
    for ii,inn in enumerate(m['inn']):
        if inn.get('so') or ii>1: continue
        tgt=inn['tgt'][0] if inn.get('tgt') else None
        mo=(inn['tgt'][1] if inn.get('tgt') and inn['tgt'][1] else maxo)
        runs=wk=lg=0; byov={}
        st={}
        for j,b in enumerate(inn['b']):
            if b[0] not in st: st[b[0]]=(runs,wk,lg,j)
            byov.setdefault(b[0],[]).append(b)
            runs+=b[5]+b[6]; wk+=len(wk_of(b)); lg+=legal(b)
        last=max(byov) if byov else None
        for k,bs in byov.items():
            L=sum(legal(b) for b in bs)
            if not (L==6 or (k==last and ii==1 and L>=3)): continue
            cs=[cat(b) for b in bs if legal(b)]
            nb=cs.count(2); nw=cs.count(3); d=len(set(cs))
            if nb+nw<2 or d<3: continue
            r0,w0,l0,j0=st[k]
            sc=2*nb+3*nw+d
            if ii==1 and tgt:
                need=tgt-r0; bl=mo*6-l0
                if bl>0 and need>0:
                    rr=need/bl*6
                    if bl<=(60 if maxo==50 else 30) and 6<=rr<=15 and w0<=8: sc+=4
                    if bl<=18 and need<=40: sc+=3
            if ii==0 and k>=mo-5: sc+=1
            out.append(dict(mid=r[0],inn=ii,ov=k,score=sc))
    return out
if __name__=='__main__':
    allc=[]
    for r in IDX:
        c=candidates(r)
        if c: allc.append(max(c,key=lambda x:x['score']))
    print(len(allc))
    json.dump(allc,open('/tmp/ci/best.json','w'))
