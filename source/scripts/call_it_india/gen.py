import json, os, sys, datetime, shutil
from lib import IDX, load
from sel import wk_of, legal, cat
from names_map import N
IDXD={r[0]:r for r in IDX}
OUT=sys.argv[1] if len(sys.argv)>1 else "/tmp/ci/out"
def fn(n): return N.get(n,n)
def ordn(k):
    return f"{k}{'th' if 10<=k%100<=20 else {1:'st',2:'nd',3:'rd'}.get(k%10,'th')}"
def dismiss(w,P,bowler):
    kind,out,*f=w; F=[fn(P[i]) for i in f]; o=fn(P[out]); b=fn(bowler)
    if kind=='caught': return f"{o} c {F[0] if F else '?'} b {b}" if not (F and F[0]==b) else f"{o} c & b {b}"
    if kind=='caught and bowled': return f"{o} c & b {b}"
    if kind=='bowled': return f"{o} b {b}"
    if kind=='lbw': return f"{o} lbw b {b}"
    if kind=='stumped': return f"{o} st {F[0] if F else '?'} b {b}"
    if kind=='run out': return f"{o} run out" + (f" ({F[0]})" if F else '')
    if kind=='hit wicket': return f"{o} hit wicket b {b}"
    return f"{o} {kind}"
def result(m):
    o=m['o']; t=m['t']
    if o['w']>=0:
        by=o['by'] or {}
        s=f"{t[o['w']]} won"
        if 'runs' in by: s+=f" by {by['runs']} run{'s' if by['runs']!=1 else ''}"
        elif 'wickets' in by: s+=f" by {by['wickets']} wicket{'s' if by['wickets']!=1 else ''}"
        if o.get('m'): s+=f" ({o['m']})"
        if o.get('r')=='tie': s+=' (after a tie)'
        return s+'.'
    if o.get('r')=='tie': return 'The match was tied.'
    return 'No result.'
def build(s):
    m=load(s['mid']); r=IDXD[s['mid']]; P=[p[0] for p in m['p']]; inn=m['inn'][s['inn']]
    bat=m['t'][inn['t']]; bowlt=m['t'][1-inn['t']]
    maxo={'ODI':50,'T20I':20,'IT20':20}[r[2]]
    if inn.get('tgt') and inn['tgt'][1]: maxo=inn['tgt'][1]
    runs=wk=lg=0; bstat={}; bowl={}
    pre=None; balls=[]; post=None
    first=s['ovs'][0]; lastov=s['ovs'][-1]
    for b in inn['b']:
        if b[0]==first and pre is None:
            pre=dict(runs=runs,wk=wk,lg=lg,bat={k:v[:] for k,v in bstat.items()},bowl={k:v[:] for k,v in bowl.items()},striker=P[b[2]],ns=P[b[4]],bowler=P[b[3]])
        if b[0] in s['ovs']:
            x=b[7]; xt='w' if x&1 else 'n' if x&2 else 'b' if x&4 else 'lb' if x&8 else ''
            W=wk_of(b)
            balls.append(dict(l=f"{b[0]}.{b[1]}", bw=fn(P[b[3]]), bt=fn(P[b[2]]), t=b[5]+b[6], r=b[5], x=xt,
               w='; '.join(dismiss(w,P,P[b[3]]) for w in W) or None, c=cat(b) if legal(b) else None, s=runs+b[5]+b[6], k=wk+len(W)))
        # stats
        bs=bstat.setdefault(P[b[2]],[0,0]); bs[0]+=b[5]; bs[1]+= 0 if b[7]&1 else 1
        bw=bowl.setdefault(P[b[3]],[0,0,0]); bw[0]+=legal(b); bw[1]+= b[5]+b[6]-(b[6] if b[7]&12 else 0)
        bw[2]+=sum(1 for w in wk_of(b) if w[0] not in('run out','retired out','obstructing the field','timed out','handled the ball'))
        runs+=b[5]+b[6]; wk+=len(wk_of(b)); lg+=legal(b)
        if b[0]==lastov: post=dict(runs=runs,wk=wk,lg=lg,bat={k:v[:] for k,v in bstat.items()})
    tgt=inn['tgt'][0] if inn.get('tgt') else None
    calls=[b['c'] for b in balls if b['c'] is not None]
    tot=sum(b['t'] for b in balls)
    bands=['0 to 4','5 to 8','9 to 12','13 or more'] if len(s['ovs'])==1 else ['0 to 8','9 to 14','15 to 20','21 or more']
    edges=[4,8,12] if len(s['ovs'])==1 else [8,14,20]
    ba=sum(1 for e in edges if tot>e)
    sb=pre['bat'].get(pre['striker'],[0,0]); nb=pre['bat'].get(pre['ns'],[0,0]); bf=pre['bowl'].get(pre['bowler'],[0,0,0])
    ovl=f"the {ordn(first+1)} over" if len(s['ovs'])==1 else f"overs {first+1} and {lastov+1}"
    d=dict(n=s.get('n'), tier=s['tier'], date=r[1], fmt=r[2], g=r[3], event=(m.get('e') or {}).get('n') or r[8], stage=(m.get('e') or {}).get('st'),
      venue=m.get('ven'), city=m.get('city'), bat=bat, bowl=bowlt, inn=s['inn']+1, maxo=maxo, ovl=ovl, ovs=[o+1 for o in s['ovs']],
      start=[pre['runs'],pre['wk'],pre['lg']], tgt=tgt,
      need=([tgt-pre['runs'], maxo*6-pre['lg']] if tgt else None),
      crease=[[fn(pre['striker']),sb[0],sb[1]],[fn(pre['ns']),nb[0],nb[1]]],
      bowler=[fn(pre['bowler']),bf[0],bf[1],bf[2]],
      balls=balls, calls=calls, bonus=dict(opts=bands,a=ba,tot=tot),
      end=[post['runs'],post['wk'],post['lg']], result=result(m), headline=None)
    return d,m,P,inn,post
def chk(c,msg):
    if not c: raise SystemExit('LEGEND CHECK FAILED: '+msg)
def legend(key,d,m,P,inn,post):
    B=d['balls']; L=[b for b in B if b['c'] is not None]
    fin=lambda nm: post['bat'].get(nm)
    def total_runs(nm):
        rr=0
        for b in inn['b']:
            if P[b[2]]==nm: rr+=b[5]
        return rr
    def notout(nm):
        return not any(P[w[1]]==nm for b in inn['b'] for w in wk_of(b))
    if key=='yuvraj':
        chk(all(b['t']==6 and b['bt']=='Yuvraj Singh' and b['bw']=='Stuart Broad' for b in B) and len(B)==6,'yuvraj')
        return 'Yuvraj Singh hit Stuart Broad for six sixes in one over.'
    if key=='asia25':
        chk(d['result'].startswith('India won'),'asia'); return f"India beat Pakistan in the 2025 Asia Cup final. {d['result']}"
    if key=='bang16':
        chk(d['need'][0]==11 and d['result']=='India won by 1 run.','bang'); return 'Bangladesh needed 11 from the last over with six wickets in hand. India won by one run.' if d['start'][1]==4 else f"Bangladesh needed 11 from the last over. India won by one run."
    if key=='nidahas':
        chk(B[-1]['t']==6 and B[-1]['bt']=='Dinesh Karthik' and d['result'].startswith('India'),'nidahas')
        return 'Dinesh Karthik hit the last ball of the match for six to win the Nidahas Trophy final.'
    if key=='wc11':
        chk(B[-1]['t']==6 and B[-1]['bt']=='MS Dhoni' and d['result'].startswith('India'),'wc11')
        return 'MS Dhoni finished it with a six. India won the 2011 World Cup.'
    if key=='t20wc24':
        chk(any(b['w'] and b['w'].startswith('David Miller c Suryakumar Yadav') for b in B) and d['result']=='India won by 7 runs.','t20wc24')
        return 'Hardik Pandya bowled the last over with South Africa needing 16. Suryakumar Yadav caught David Miller off the first ball, and India won the T20 World Cup by 7 runs.' if d['need'][0]==16 else 'Suryakumar Yadav caught David Miller, and India won the T20 World Cup by 7 runs.'
    if key=='wwc25':
        chk(any(b['w'] and b['w'].startswith('Laura Wolvaardt') and b['bw']=='Deepti Sharma' for b in B) and d['result']=='India won by 52 runs.','wwc25')
        return 'Deepti Sharma took two wickets in the over, including the South Africa captain Laura Wolvaardt. India won by 52 runs to become world champions for the first time.'
    if key=='mcg22':
        k=total_runs('V Kohli'); chk(notout('V Kohli') and d['result'].startswith('India won'),'mcg22')
        return f"Virat Kohli finished on {k} not out as India won off the last ball of the match."
    if key=='mcg22b':
        chk([b['t'] for b in L][-2:]==[6,6] and all(b['bt']=='Virat Kohli' for b in L[-2:]),'mcg22b')
        return 'Virat Kohli hit Haris Rauf for six off the last two balls of the over. India went on to win off the last ball of the match.'
    if key=='sachin200':
        before=d['crease'][0][1] if d['crease'][0][0]=='Sachin Tendulkar' else d['crease'][1][1]
        chk(before<200 and fin('SR Tendulkar')[0]>=200,'sachin')
        return f"Sachin Tendulkar reached 200 in this over, the first man to score a double hundred in an ODI. He finished on {fin('SR Tendulkar')[0]} not out."
    if key=='ct13':
        ws=[b for b in L if b['c']==3]; chk(len(ws)==2 and d['result']=='India won by 5 runs.','ct13')
        return 'Ishant Sharma took two wickets in two balls, Eoin Morgan and Ravi Bopara. India won the Champions Trophy final by 5 runs.' if L.index(ws[1])-L.index(ws[0])==1 and 'Eoin Morgan' in ws[0]['w'] and 'Ravi Bopara' in ws[1]['w'] else f"Ishant Sharma took two wickets in the over. India won the Champions Trophy final by 5 runs."
    if key=='t20wc26':
        chk(sum(1 for b in L if b['c']==3)>=2 and d['result']=='India won by 96 runs.','t20wc26')
        return 'Jasprit Bumrah took two wickets in the over. India beat New Zealand by 96 runs to win the 2026 T20 World Cup final.'
    if key=='ct25':
        chk(d['result'].startswith('India won'),'ct25'); left=d['maxo']*6-d['end'][2]
        return f"India won the 2025 Champions Trophy final with {left} balls to spare. {d['result']}"
    if key=='rohit264':
        k=total_runs('RG Sharma'); chk(k==264,'rohit'); return 'Rohit Sharma went on to make 264, the highest individual score in men\'s ODIs at the time.'
    if key=='harman171':
        k=total_runs('H Kaur'); chk(k==171 and notout('H Kaur'),'harman'); return f"Harmanpreet Kaur made 171 not out in the World Cup semi-final. {d['result']}"
    if key=='kohli16':
        k=total_runs('V Kohli'); chk(notout('V Kohli') and d['result'].startswith('India'),'kohli16'); return f"Virat Kohli finished on {k} not out. {d['result']}"
    if key=='shami23':
        n=sum(1 for b in inn['b'] if P[b[3]]=='Mohammed Shami' for w in wk_of(b) if w[0]!='run out')
        chk(d['result']=='India won by 70 runs.','shami'); return f"Mohammed Shami removed Kane Williamson and Tom Latham in the same over and finished with {n} wickets. India won the semi-final by 70 runs."
    if key=='t20wc07':
        chk(any(b['w'] and b['w'].startswith('Misbah-ul-Haq c Sreesanth') for b in B) and d['result']=='India won by 5 runs.','t20wc07')
        return f"Pakistan needed {d['need'][0]} from the last over. Misbah-ul-Haq was caught by Sreesanth, and India won the first T20 World Cup by 5 runs."
    raise SystemExit('no legend '+key)
def gen(entries, sub):
    os.makedirs(f'{OUT}/{sub}',exist_ok=True); n=0
    for i,s in enumerate(entries):
        d,m,P,inn,post=build(s)
        if s.get('key'): d['headline']=legend(s['key'],d,m,P,inn,post)
        json.dump(d,open(f"{OUT}/{sub}/{s.get('n') or i+1}.json",'w'),separators=(',',':'),ensure_ascii=False); n+=1
    return n
if __name__=='__main__':
    shutil.rmtree(OUT,ignore_errors=True)
    S=json.load(open('/tmp/ci/sched.json')); Pp=json.load(open('/tmp/ci/prac.json'))
    a=gen(S,'d'); b=gen(Pp,'p')
    json.dump(dict(start='2026-11-30',days=a,practice=b,source='Cricsheet (cricsheet.org), Open Data Commons Attribution License'),open(f'{OUT}/meta.json','w'))
    print(a,b)
