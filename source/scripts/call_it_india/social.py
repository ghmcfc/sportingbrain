"""Daily: today's Call It: India over as a social post, for each platform.
Renders the post image and writes one RSS feed per platform under /social/call-it-india/.
Zapier watches each feed and sends new items to Buffer. Run after midnight UK time."""
import base64, datetime, json, os, sys, zoneinfo
from email.utils import format_datetime
from xml.sax.saxutils import escape
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.abspath(os.path.join(HERE, '..', '..'))
DATA = os.path.join(SRC, 'public', 'data', 'call-it-india'); OUT = os.path.join(SRC, 'public', 'social', 'call-it-india')
SITE = 'https://sportingbrain.com'
CITY = {'Bangalore': 'Bengaluru', 'Chandigarh': 'Mohali', 'Bridgetown': 'Barbados', 'Birmingham': 'Edgbaston'}
CODE = {'Australia': 'AUS', 'England': 'ENG', 'Pakistan': 'PAK', 'South Africa': 'SA', 'New Zealand': 'NZ', 'Sri Lanka': 'SL', 'West Indies': 'WI', 'Bangladesh': 'BAN', 'Afghanistan': 'AFG', 'Zimbabwe': 'ZIM', 'Ireland': 'IRE', 'Netherlands': 'NED'}
LEGEND_TAGS = {'yuvraj': ['#YuvrajSingh', '#SixSixes'], 'asia25': ['#AsiaCup', '#INDvPAK'], 'bang16': ['#HardikPandya', '#INDvBAN'], 'nidahas': ['#DineshKarthik', '#NidahasTrophy'],
  'wc11': ['#MSDhoni', '#WorldCup2011'], 't20wc24': ['#T20WorldCup', '#HardikPandya'], 'wwc25': ['#DeeptiSharma', '#CWC25'], 'mcg22': ['#ViratKohli', '#INDvPAK'],
  'sachin200': ['#SachinTendulkar', '#Sachin200'], 'ct13': ['#ChampionsTrophy', '#IshantSharma'], 't20wc26': ['#JaspritBumrah', '#T20WorldCup'], 'ct25': ['#ChampionsTrophy', '#INDvNZ'],
  'rohit264': ['#RohitSharma', '#Hitman'], 'harman171': ['#HarmanpreetKaur', '#CWC17'], 'kohli16': ['#ViratKohli', '#INDvAUS'], 'shami23': ['#MohammedShami', '#CWC23'],
  't20wc07': ['#T20WorldCup', '#INDvPAK'], 'mcg22b': ['#ViratKohli', '#INDvPAK']}
TIER = {'legend': ('LEGEND SATURDAY', 'Legend Saturday', 'You know this over. Can you call every ball?'),
        'deep': ('DEEP CUT SUNDAY', 'Deep Cut Sunday', 'One for the obsessives. Can you call every ball?'),
        'day': ("TODAY'S OVER", "Today's over", 'Read the situation. Can you call every ball?')}
def ov(lg): return f"{lg // 6}" + (f".{lg % 6}" if lg % 6 else '')
def tags(d, key, platform):
    team = '#WomenInBlue' if d['g'] == 'female' else '#TeamIndia'
    if key in LEGEND_TAGS: spec = LEGEND_TAGS[key]
    else:
        opp = d['bowl'] if d['bat'] == 'India' else d['bat']; spec = []
        if opp in CODE: spec.append('#IND' + ('W' if d['g'] == 'female' else '') + 'v' + CODE[opp] + ('W' if d['g'] == 'female' else ''))
        ind = [c[0] for c in d['crease']] if d['bat'] == 'India' else [d['bowler'][0]]
        for n in ind:
            if ' ' in n and not n.split()[0].isupper(): spec.append('#' + ''.join(ch for ch in n if ch.isalnum())); break
    if platform == 'x': return ' '.join(['#CallItIndia'] + spec[:1])
    base = ['#CallItIndia', team, '#IndianCricket' if platform == 'instagram' else '#cricket']
    return ' '.join((base + spec)[:5])
def texts(d, tier, key, platform, url):
    big, small, ask = TIER[tier]; city = CITY.get(d['city'], d['city']) or d['venue']; yr = d['date'][:4]; st = d['start']
    need = f"{d['bat']} need {d['need'][0]} from {d['need'][1]} balls." if d['need'] else f"{d['bat']} {st[0]}/{st[1]} after {ov(st[2])} overs."
    c, c2 = d['crease']
    bowl = f"{d['bowler'][0]} to bowl {d['ovl']}." if len(d['ovs']) == 1 else f"{d['bowler'][0]} has the ball. Two overs to call."
    t = tags(d, key, platform)
    if platform == 'x':
        return f"{small} 🏏 {city}, {yr}. {need} {bowl}\n{ask}\n{url} {t}"
    return f"{big} 🏏\n{city}, {yr}. {d['event']}.\n{need}\n{c[0]} {c[1]}* on strike, {c2[0]} {c2[1]}*.\n{bowl}\n{ask}\nPlay free: link in bio\nहर गेंद का अंदाज़ा लगाइए।\n{t}"
def page_html(d, tier):
    FD = os.path.join(SRC, 'node_modules', '@fontsource', 'big-shoulders-display', 'files') + '/'
    SS = os.path.join(SRC, 'node_modules', '@fontsource-variable', 'source-serif-4', 'files', 'source-serif-4-latin-opsz-normal.woff2')
    f64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
    big = TIER[tier][0]; city = (CITY.get(d['city'], d['city']) or d['venue'] or '').upper(); yr = d['date'][:4]
    need = f"NEED {d['need'][0]} FROM {d['need'][1]}" if d['need'] else f"{d['bat'].upper()} BATTING FIRST"
    bat = ''.join(f"<div><b>{escape(c[0])}</b> {c[1]}* ({c[2]}){' · on strike' if i == 0 else ''}</div>" for i, c in enumerate(d['crease']))
    over = d['ovl'].replace('the ', '') if len(d['ovs']) == 1 else f"over {d['ovs'][0]}. Two overs to call"
    boxes = ''.join('<i>?</i>' for _ in range(min(len(d['calls']), 8)))
    css = f"""@font-face{{font-family:BS;font-weight:900;src:url(data:font/woff2;base64,{f64(FD + 'big-shoulders-display-latin-900-normal.woff2')})}}
@font-face{{font-family:BS;font-weight:700;src:url(data:font/woff2;base64,{f64(FD + 'big-shoulders-display-latin-700-normal.woff2')})}}
@font-face{{font-family:SS;src:url(data:font/woff2;base64,{f64(SS)})}}
*{{box-sizing:border-box;margin:0}}body{{background:#0F1E36;color:#fff;font-family:BS,sans-serif}}
.w{{position:relative;width:1080px;height:1350px;padding:64px 70px;display:flex;flex-direction:column}}.bar{{position:absolute;top:0;left:0;right:0;height:14px;background:#F2A900}}
.tag{{background:#F2A900;color:#0F1E36;font-weight:900;padding:8px 16px;font-size:34px;letter-spacing:.04em;align-self:flex-start}}
.place{{font-weight:900;font-size:110px;line-height:.95;margin-top:28px}}.ev{{font-weight:700;font-size:40px;color:#A9B6CB;margin-top:10px;text-transform:uppercase}}
.panel{{border-left:8px solid #F2A900;padding:6px 0 6px 28px;margin-top:40px}}.score{{font-weight:900;font-size:130px;color:#F2A900;line-height:1}}.score small{{font-size:42px;color:#C9D2E0;font-weight:700}}
.need{{font-weight:900;font-size:58px;margin-top:6px}}.bat{{font-family:SS,serif;font-size:34px;color:#E3E9F2;margin-top:14px;line-height:1.35}}.bat b{{font-family:BS;font-weight:900;font-size:40px;color:#fff}}
.bowl{{font-weight:900;font-size:46px;margin-top:28px;text-transform:uppercase}}.bowl span{{color:#F2A900}}
.balls{{display:flex;gap:16px;margin-top:34px}}.balls i{{flex:1;aspect-ratio:1;max-width:120px;background:#1F3864;border:3px solid #2E4A7A;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:900;font-size:64px;color:#F2A900}}
.q{{font-weight:900;font-size:56px;margin-top:30px;text-transform:uppercase}}.hi{{font-size:38px;margin-top:8px;color:#C9D2E0;font-family:'Noto Sans Devanagari',sans-serif}}
.foot{{margin-top:auto;display:flex;align-items:center;gap:18px;font-weight:900;font-size:40px}}.foot b{{background:#F2A900;color:#0F1E36;padding:4px 12px}}"""
    return f"""<html><head><meta charset="utf-8"><style>{css}</style></head><body><div class="w"><div class="bar"></div>
<span class="tag">{big} · CALL IT: INDIA</span><div class="place">{escape(city)}, {yr}</div><div class="ev">{escape(d['event'])}</div>
<div class="panel"><div class="score">{d['start'][0]}/{d['start'][1]} <small>{escape(d['bat'].upper())} AFTER {ov(d['start'][2])} OV</small></div><div class="need">{need}</div><div class="bat">{bat}</div></div>
<div class="bowl"><span>{escape(d['bowler'][0])}</span> to bowl {escape(over)}</div><div class="balls">{boxes}</div>
<div class="q">{TIER[tier][2]}</div><div class="hi">हर गेंद का अंदाज़ा लगाइए</div><div class="foot"><b>SB</b> sportingbrain.com/call-it-india</div></div></body></html>"""
def render(html, path):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        br = p.chromium.launch(); pg = br.new_page(viewport={'width': 1080, 'height': 1350}); pg.set_content(html)
        pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(200)
        pg.screenshot(path=path, type='jpeg', quality=88, clip={'x': 0, 'y': 0, 'width': 1080, 'height': 1350}); br.close()
def main(today=None):
    tz = zoneinfo.ZoneInfo('Europe/London'); today = today or datetime.datetime.now(tz).date()
    st = json.load(open(os.path.join(HERE, 'state.json'))); start = datetime.date.fromisoformat(st['start'])
    meta = json.load(open(os.path.join(DATA, 'meta.json'))); days = {d['n']: d for d in st['days']}
    os.makedirs(os.path.join(OUT, 'daily'), exist_ok=True)
    items = []
    for back in range(6, -1, -1):  # the last 7 days, oldest first
        day = today - datetime.timedelta(days=back); n = (day - start).days + 1
        if n < 1: continue
        k = (n - 1) % meta['days'] + 1; s = days.get(k, {}); d = json.load(open(os.path.join(DATA, 'd', f'{k}.json')))
        tier = 'legend' if day.weekday() == 5 else 'deep' if day.weekday() == 6 else 'day'
        img = os.path.join(OUT, 'daily', f'{day}.jpg')
        if not os.path.exists(img): render(page_html(d, tier), img)
        items.append((day, n, d, tier, s.get('key') if k == n else None))
    keep = {f'{i[0]}.jpg' for i in items}
    for f in os.listdir(os.path.join(OUT, 'daily')):
        if f not in keep: os.remove(os.path.join(OUT, 'daily', f))
    for platform in ('x', 'instagram', 'tiktok'):
        out = []
        for day, n, d, tier, key in items:
            if platform == 'tiktok' and tier != 'legend': continue
            url = f"{SITE}/call-it-india.html?utm_source={platform}&utm_medium=social&utm_campaign={'legend-saturday' if tier == 'legend' else 'daily'}"
            pub = datetime.datetime.combine(day, datetime.time(13, 0), tz)  # the time Buffer should post it
            img = f"{SITE}/social/call-it-india/daily/{day}.jpg"
            out.append(f"""<item><title>Call It: India #{n}: {escape(d['bat'])} v {escape(d['bowl'])}, {d['date'][:4]}</title><link>{escape(url)}</link>
<guid isPermaLink="false">call-it-india-{platform}-{day}</guid><pubDate>{format_datetime(pub)}</pubDate>
<description>{escape(texts(d, tier, key, platform, url))}</description><enclosure url="{img}" type="image/jpeg" length="0"/></item>""")
        rss = f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Call It: India posts ({platform})</title><link>{SITE}/call-it-india.html</link>
<description>Today's Call It: India over, written for {platform}. Read by Zapier and sent to Buffer.</description>
{''.join(reversed(out))}</channel></rss>"""
        open(os.path.join(OUT, f'feed-{platform}.xml'), 'w', encoding='utf-8').write(rss)
    print('feeds written for', today, '| items', len(items))
if __name__ == '__main__':
    main(datetime.date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else None)
