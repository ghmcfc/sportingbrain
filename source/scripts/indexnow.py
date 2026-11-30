"""Tell Bing (and other IndexNow search engines) which pages changed.
Usage: python3 source/scripts/indexnow.py <git range>, e.g. HEAD~1..HEAD"""
import json, subprocess, sys, urllib.request
KEY = "577fc36dc1b7b07bb80d6f6afc3d8376"
HOST = "sportingbrain.com"
rng = sys.argv[1] if len(sys.argv) > 1 else "HEAD~1..HEAD"
try:
    files = subprocess.run(["git", "diff", "--name-only", rng], capture_output=True, text=True, check=True).stdout.split()
except Exception as e:
    print("No diff available:", e); sys.exit(0)
urls = []
for f in files:
    if not f.endswith(".html") or f.startswith(("source/", "email/")) or f in ("offline.html", "embed.html", "settings.html") or "-test" in f:
        continue
    urls.append("https://%s/%s" % (HOST, "" if f == "index.html" else f))
urls = sorted(set(urls))[:10000]
if not urls:
    print("No public pages changed."); sys.exit(0)
body = json.dumps({"host": HOST, "key": KEY, "keyLocation": "https://%s/%s.txt" % (HOST, KEY), "urlList": urls}).encode()
req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, headers={"Content-Type": "application/json; charset=utf-8"})
try:
    with urllib.request.urlopen(req, timeout=30) as r:
        print("IndexNow:", r.status, "for", len(urls), "pages")
except Exception as e:
    print("IndexNow ping failed (site is unaffected):", e)
