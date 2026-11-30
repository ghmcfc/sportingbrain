import json, random, datetime, os, sys
from lib import IDX, load
from sel import wk_of, legal, cat, MAJOR
IDXD={r[0]:r for r in IDX}
START=datetime.date(2026,11,30)  # day 1
DAYS=366
LEGENDS=[ # mid, innings, overs(1-based list), headline key
 ('287873',0,[19],'yuvraj'),
 ('1496938',1,[20],'asia25'),
 ('951353',1,[20],'bang16'),
 ('1133823',1,[20],'nidahas'),
 ('433606',1,[48,49],'wc11'),
 ('1415755',1,[20],'t20wc24'),
 ('1490443',1,[42],'wwc25'),
 ('1298150',1,[20],'mcg22'),
 ('441828',0,[50],'sachin200'),
 ('566948',1,[18],'ct13'),
 ('1512773',1,[16],'t20wc26'),
 ('1466428',1,[49],'ct25'),
 ('792295',0,[47],'rohit264'),
 ('1085974',0,[37],'harman171'),
 ('951363',1,[18],'kohli16'),
 ('1384437',1,[33],'shami23'),
 ('287879',1,[20],'t20wc07'),
 ('1298150',1,[19],'mcg22b'),
]
best=json.load(open('/tmp/ci/best.json'))
legmids={l[0] for l in LEGENDS}
best=[b for b in best if b['mid'] not in legmids]
EV=('World Cup','Champions Trophy','Asia Cup','World T20','World Twenty20','T20 World Cup')
def r_(b): return IDXD[b['mid']]
def opp(r): return r[5] if r[4]=='India' else r[4]
big=[b for b in best if (any(e in (r_(b)[8] or '') for e in EV) and opp(r_(b)) in MAJOR) or opp(r_(b))=='Pakistan']
bigs={b['mid'] for b in big}
rest=[b for b in best if b['mid'] not in bigs]
deep=[b for b in rest if r_(b)[1]<'2012' or (r_(b)[3]=='female' and r_(b)[1]<'2017')]
deeps={b['mid'] for b in deep}
day=[b for b in rest if b['mid'] not in deeps]
rnd=random.Random(20261130)
def order(pool):
    pool=sorted(pool,key=lambda b:-b['score'])
    top=[b for b in pool if opp(r_(b)) in MAJOR]; low=[b for b in pool if opp(r_(b)) not in MAJOR]
    top=top[:max(len(top),0)]; rnd.shuffle(top); rnd.shuffle(low)
    return top+low
big=order(big); deep=order(deep); day=order(day)
print('pools big',len(big),'deep',len(deep),'day',len(day), file=sys.stderr)
sched=[]; it={'big':0,'deep':0,'day':0}; li=0
for n in range(1,DAYS+1):
    d=START+datetime.timedelta(days=n-1); wd=d.weekday()
    if wd==5:
        if li<len(LEGENDS): l=LEGENDS[li]; li+=1; sched.append(dict(n=n,date=str(d),tier='legend',mid=l[0],inn=l[1],ovs=[o-1 for o in l[2]],key=l[3])); continue
        b=big[it['big']%len(big)]; it['big']+=1; t='legend'
    elif wd==6: b=deep[it['deep']%len(deep)]; it['deep']+=1; t='deep'
    else: b=day[it['day']%len(day)]; it['day']+=1; t='day'
    sched.append(dict(n=n,date=str(d),tier=t,mid=b['mid'],inn=b['inn'],ovs=[b['ov']],key=None))
json.dump(sched,open('/tmp/ci/sched.json','w'))
# extra practice pool: next unused overs
prac=[dict(tier='day',mid=b['mid'],inn=b['inn'],ovs=[b['ov']],key=None) for b in (day[it['day']:]+big[it['big']:]+deep[it['deep']:])][:300]
json.dump(prac,open('/tmp/ci/prac.json','w'))
# names
names=set()
for s in sched+prac:
    m=load(s['mid']); P=m['p']; inn=m['inn'][s['inn']]
    for b in inn['b']:
        if b[0] in s['ovs']:
            for i in (b[2],b[3],b[4]): names.add(P[i][0])
            for w in wk_of(b):
                for i in w[1:]: names.add(P[i][0])
        elif b[0]==s['ovs'][0]-1 or True: pass
    # batters at crease & bowler figures: add all batters/bowlers of innings up to over (approx: all in innings)
    for b in inn['b']:
        if b[0]<=s['ovs'][-1]: names.add(P[b[2]][0]); names.add(P[b[4]][0]); names.add(P[b[3]][0])
print(len(names), file=sys.stderr)
json.dump(sorted(names),open('/tmp/ci/names.json','w'))
