"""Monthly: add new India international matches from Cricsheet to Call It: India.
Downloads Cricsheet's ODI and T20I archives, finds India matches newer than the last ones used,
takes each one's best over and puts it into the next free weekday slots from three days ahead.
Cricsheet data: Open Data Commons Attribution License (credited on the page)."""
import io, json, os, sys, zipfile, urllib.request, datetime
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import core, cricsheet
OUT = os.path.join(HERE, '..', '..', 'public', 'data', 'call-it-india')
ZIPS = ['odis_json.zip', 'odis_female_json.zip', 't20s_json.zip', 't20s_female_json.zip']
def uk_today():
    import zoneinfo; return datetime.datetime.now(zoneinfo.ZoneInfo('Europe/London')).date()
def main():
    st = json.load(open(os.path.join(HERE, 'state.json'))); known = set(st['known']); new = {}
    for z in ZIPS:
        req = urllib.request.Request('https://cricsheet.org/downloads/' + z, headers={'User-Agent': 'SportingBrain data desk (sportingbrain.com)'})
        zf = zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(req, timeout=300).read()))
        for n in zf.namelist():
            if not n.endswith('.json'): continue
            mid = os.path.basename(n)[:-5]
            if mid in known or mid in new: continue
            raw = json.loads(zf.read(n)); info = raw.get('info', {})
            if 'India' not in info.get('teams', []) or info.get('team_type') != 'international': continue
            if info.get('match_type') not in ('ODI', 'T20'): continue
            if (info.get('dates') or [''])[0] <= st['last_match_date']: continue
            m = cricsheet.compact(mid, raw)
            if m: new[mid] = m
    print('new India matches:', len(new))
    if not new: return 0
    os.makedirs(os.path.join(HERE, 'matches'), exist_ok=True)
    start = datetime.date.fromisoformat(st['start']); first_free = uk_today() + datetime.timedelta(days=3)
    slots = [d for d in st['days'] if d['tier'] == 'day' and not d.get('fresh') and datetime.date.fromisoformat(d['date']) >= first_free]
    placed = 0
    for m in sorted(new.values(), key=lambda m: m['d']):
        st['known'].append(m['id']); st['last_match_date'] = max(st['last_match_date'], m['d'])
        b = core.best(m)
        if not b or not slots: continue
        json.dump(m, open(os.path.join(HERE, 'matches', m['id'] + '.json'), 'w'), separators=(',', ':'))
        s = slots.pop(0); s.update(mid=m['id'], inn=b['inn'], ovs=[b['ov']], fresh=True, key=None); s.pop('headline', None)
        d = core.build(m, s)
        json.dump(d, open(os.path.join(OUT, 'd', f"{s['n']}.json"), 'w'), separators=(',', ':'), ensure_ascii=False)
        placed += 1; print('day', s['n'], s['date'], '<-', m['d'], m['t'], d['ovl'])
    json.dump(st, open(os.path.join(HERE, 'state.json'), 'w'), indent=0, ensure_ascii=False)
    print('placed', placed); return placed
if __name__ == '__main__': main()
