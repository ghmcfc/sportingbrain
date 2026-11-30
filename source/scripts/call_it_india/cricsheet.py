"""Cricsheet raw match JSON -> the compact form the Call It: India builder reads.
Mirrors the layout used for the first build (people indexed into `p`, one tuple per delivery):
delivery = [over, ball_label, batter, bowler, non_striker, runs_batter, runs_extras, extras_bits, (wickets)]
extras_bits: 1 wide, 2 no-ball, 4 bye, 8 leg-bye, 16 penalty, 32 non-boundary. wickets = [[kind, out, *fielders]]."""
def compact(mid, raw):
    info = raw.get('info', {}); teams = info.get('teams', [])
    if len(teams) != 2: return None
    people, ix = [], {}
    def idx(name):
        if not name: return -1
        if name not in ix: ix[name] = len(people); people.append([name])
        return ix[name]
    for t in teams:
        for n in (info.get('players', {}) or {}).get(t, []): idx(n)
    inns = []
    for inn in raw.get('innings', []):
        b = []
        for ov in inn.get('overs', []):
            o = ov.get('over', 0); legal = 0
            for d in ov.get('deliveries', []):
                e = d.get('extras', {}) or {}; r = d.get('runs', {}) or {}
                x = (1 if 'wides' in e else 0) | (2 if 'noballs' in e else 0) | (4 if 'byes' in e else 0) | (8 if 'legbyes' in e else 0) | (16 if 'penalty' in e else 0) | (32 if r.get('non_boundary') else 0)
                s = legal + 1
                if not (x & 3): legal += 1
                t = [o, s, idx(d.get('batter')), idx(d.get('bowler')), idx(d.get('non_striker')), r.get('batter', 0), r.get('extras', 0), x]
                w = [[k.get('kind'), idx(k.get('player_out'))] + [idx(f.get('name')) for f in (k.get('fielders') or []) if f.get('name')] for k in d.get('wickets', []) or []]
                if w: t.append(w)
                b.append(t)
        tg = inn.get('target')
        inns.append({'t': teams.index(inn.get('team')) if inn.get('team') in teams else 0, 'so': 1 if inn.get('super_over') else 0,
                     'tgt': [tg.get('runs'), tg.get('overs')] if tg else None, 'b': b})
    oc = info.get('outcome', {}) or {}; ev = info.get('event') or {}
    f = info.get('match_type')
    if f == 'T20' and info.get('team_type') == 'international': f = 'T20I'
    return {'id': str(mid), 'd': (info.get('dates') or [None])[0], 'f': f, 'g': info.get('gender', 'male'), 'tt': info.get('team_type'),
            't': teams, 'e': {'n': ev.get('name'), 'st': ev.get('stage')} if ev else None, 'ven': info.get('venue'), 'city': info.get('city'),
            'o': {'w': teams.index(oc['winner']) if oc.get('winner') in teams else -1, 'by': oc.get('by'), 'r': oc.get('result'), 'm': oc.get('method')},
            'p': people, 'inn': inns}
