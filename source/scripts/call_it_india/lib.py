import json
IDX=json.load(open('/tmp/india_idx.json'))
def load(mid): return json.load(open(f'/tmp/bh/m/{mid}.json'))
def find(date, opp=None):
    return [r for r in IDX if r[1]==date and (opp is None or opp in (r[4],r[5]))]
def cat(b):
    if len(b)>8 and any(w[0] not in('retired hurt','retired not out') for w in b[8]): return 'W'
    r=b[5]+b[6]
    return str(r) if r else '.'
def overs(m, inn_i):
    inn=m['inn'][inn_i]; P=[p[0] for p in m['p']]; out={}
    for b in inn['b']: out.setdefault(b[0],[]).append(b)
    return inn,P,out
def show(mid, inn_i, ovs):
    m=load(mid); inn,P,o=overs(m,inn_i)
    tot=0;wk=0
    for b in inn['b']:
        if b[0] in ovs:
            x=b[7]; t=('wd' if x&1 else 'nb' if x&2 else 'b' if x&4 else 'lb' if x&8 else '')
            print(f"{b[0]}.{b[1]} {P[b[3]]} to {P[b[2]]}: {b[5]}+{b[6]}{t} {b[8] if len(b)>8 else ''} -> {tot+b[5]+b[6]}")
        tot+=b[5]+b[6]
        if len(b)>8: wk+=sum(1 for w in b[8] if w[0] not in('retired hurt','retired not out'))
