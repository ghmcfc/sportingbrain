"""Call It: India: pick the best over of a match and build the day file the game page loads."""
from names_map import N
NOTW = {'retired hurt', 'retired not out'}
MAJOR = {'Australia', 'England', 'Pakistan', 'South Africa', 'New Zealand', 'Sri Lanka', 'West Indies', 'Bangladesh', 'Afghanistan'}
MAXO = {'ODI': 50, 'T20I': 20, 'IT20': 20}
def fn(n): return N.get(n, n)
def wk_of(b): return [w for w in (b[8] if len(b) > 8 else []) if w[0] not in NOTW]
def legal(b): return not (b[7] & 3)
def cat(b):
    if wk_of(b): return 3
    r = b[5] + b[6]
    return 0 if r == 0 else 1 if r < 4 else 2
def fmt(m): return 'T20I' if m['f'] in ('T20', 'IT20', 'T20I') else m['f']
def candidates(m):
    out = []; maxo = MAXO.get(fmt(m), 50)
    for ii, inn in enumerate(m['inn'][:2]):
        if inn.get('so'): continue
        tgt = inn['tgt'][0] if inn.get('tgt') else None
        mo = inn['tgt'][1] if inn.get('tgt') and inn['tgt'][1] else maxo
        runs = wk = lg = 0; byov = {}; st = {}
        for j, b in enumerate(inn['b']):
            st.setdefault(b[0], (runs, wk, lg)); byov.setdefault(b[0], []).append(b)
            runs += b[5] + b[6]; wk += len(wk_of(b)); lg += legal(b)
        last = max(byov) if byov else None
        for k, bs in byov.items():
            L = sum(legal(b) for b in bs)
            if not (L == 6 or (k == last and ii == 1 and L >= 3)): continue
            cs = [cat(b) for b in bs if legal(b)]; nb = cs.count(2); nw = cs.count(3); d = len(set(cs))
            if nb + nw < 2 or d < 3: continue
            r0, w0, l0 = st[k]; sc = 2 * nb + 3 * nw + d
            if ii == 1 and tgt:
                need = tgt - r0; bl = mo * 6 - l0
                if bl > 0 and need > 0:
                    rr = need / bl * 6
                    if bl <= (60 if maxo == 50 else 30) and 6 <= rr <= 15 and w0 <= 8: sc += 4
                    if bl <= 18 and need <= 40: sc += 3
            if ii == 0 and k >= mo - 5: sc += 1
            out.append(dict(mid=m['id'], inn=ii, ov=k, score=sc))
    return out
def best(m):
    c = candidates(m); return max(c, key=lambda x: x['score']) if c else None
def ordn(k): return f"{k}{'th' if 10 <= k % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(k % 10, 'th')}"
def dismiss(w, P, bowler):
    kind, out, *f = w; F = [fn(P[i]) for i in f]; o = fn(P[out]); b = fn(bowler)
    if kind == 'caught': return f"{o} c & b {b}" if F and F[0] == b else f"{o} c {F[0] if F else '?'} b {b}"
    if kind == 'caught and bowled': return f"{o} c & b {b}"
    if kind == 'bowled': return f"{o} b {b}"
    if kind == 'lbw': return f"{o} lbw b {b}"
    if kind == 'stumped': return f"{o} st {F[0] if F else '?'} b {b}"
    if kind == 'run out': return f"{o} run out" + (f" ({F[0]})" if F else '')
    if kind == 'hit wicket': return f"{o} hit wicket b {b}"
    return f"{o} {kind}"
def result(m):
    o = m['o']; t = m['t']
    if o['w'] >= 0:
        by = o['by'] or {}; s = f"{t[o['w']]} won"
        if 'runs' in by: s += f" by {by['runs']} run{'s' if by['runs'] != 1 else ''}"
        elif 'wickets' in by: s += f" by {by['wickets']} wicket{'s' if by['wickets'] != 1 else ''}"
        if o.get('m'): s += f" ({o['m']})"
        if o.get('r') == 'tie': s += ' (after a tie)'
        return s + '.'
    if o.get('r') == 'tie': return 'The match was tied.'
    return 'No result.'
def build(m, s):
    P = [p[0] for p in m['p']]; inn = m['inn'][s['inn']]
    bat = m['t'][inn['t']]; bowlt = m['t'][1 - inn['t']]
    maxo = MAXO.get(fmt(m), 50)
    if inn.get('tgt') and inn['tgt'][1]: maxo = inn['tgt'][1]
    runs = wk = lg = 0; bstat = {}; bowl = {}; pre = None; balls = []; post = None
    first = s['ovs'][0]; lastov = s['ovs'][-1]
    for b in inn['b']:
        if b[0] == first and pre is None:
            pre = dict(runs=runs, wk=wk, lg=lg, bat={k: v[:] for k, v in bstat.items()}, bowl={k: v[:] for k, v in bowl.items()}, striker=P[b[2]], ns=P[b[4]], bowler=P[b[3]])
        if b[0] in s['ovs']:
            x = b[7]; xt = 'w' if x & 1 else 'n' if x & 2 else 'b' if x & 4 else 'lb' if x & 8 else ''
            W = wk_of(b)
            balls.append(dict(l=f"{b[0]}.{b[1]}", bw=fn(P[b[3]]), bt=fn(P[b[2]]), t=b[5] + b[6], r=b[5], x=xt,
                              w='; '.join(dismiss(w, P, P[b[3]]) for w in W) or None, c=cat(b) if legal(b) else None, s=runs + b[5] + b[6], k=wk + len(W)))
        bs = bstat.setdefault(P[b[2]], [0, 0]); bs[0] += b[5]; bs[1] += 0 if b[7] & 1 else 1
        bw = bowl.setdefault(P[b[3]], [0, 0, 0]); bw[0] += legal(b); bw[1] += b[5] + b[6] - (b[6] if b[7] & 12 else 0)
        bw[2] += sum(1 for w in wk_of(b) if w[0] not in ('run out', 'retired out', 'obstructing the field', 'timed out', 'handled the ball'))
        runs += b[5] + b[6]; wk += len(wk_of(b)); lg += legal(b)
        if b[0] == lastov: post = dict(runs=runs, wk=wk, lg=lg, bat={k: v[:] for k, v in bstat.items()})
    tgt = inn['tgt'][0] if inn.get('tgt') else None
    calls = [b['c'] for b in balls if b['c'] is not None]; tot = sum(b['t'] for b in balls)
    one = len(s['ovs']) == 1
    bands = ['0 to 4', '5 to 8', '9 to 12', '13 or more'] if one else ['0 to 8', '9 to 14', '15 to 20', '21 or more']
    edges = [4, 8, 12] if one else [8, 14, 20]
    sb = pre['bat'].get(pre['striker'], [0, 0]); nb = pre['bat'].get(pre['ns'], [0, 0]); bf = pre['bowl'].get(pre['bowler'], [0, 0, 0])
    d = dict(n=s.get('n'), tier=s['tier'], date=m['d'], fmt=fmt(m), g=m['g'], event=(m.get('e') or {}).get('n') or f"{m['t'][0]} v {m['t'][1]}", stage=(m.get('e') or {}).get('st'),
             venue=m.get('ven'), city=m.get('city'), bat=bat, bowl=bowlt, inn=s['inn'] + 1, maxo=maxo,
             ovl=f"the {ordn(first + 1)} over" if one else f"overs {first + 1} and {lastov + 1}", ovs=[o + 1 for o in s['ovs']],
             start=[pre['runs'], pre['wk'], pre['lg']], tgt=tgt, need=([tgt - pre['runs'], maxo * 6 - pre['lg']] if tgt else None),
             crease=[[fn(pre['striker']), sb[0], sb[1]], [fn(pre['ns']), nb[0], nb[1]]], bowler=[fn(pre['bowler']), bf[0], bf[1], bf[2]],
             balls=balls, calls=calls, bonus=dict(opts=bands, a=sum(1 for e in edges if tot > e), tot=tot),
             end=[post['runs'], post['wk'], post['lg']], result=result(m), headline=s.get('headline'))
    return d
