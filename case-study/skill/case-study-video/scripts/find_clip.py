"""Find freely licensed real FOOTAGE on Wikimedia Commons for a documentary card.

    find_clip.py "oil tanker" "Mumbai street" …          one or more searches (each adds filetype:video)
    options: --n 12  --min-width 1280  --max-dur 900

Prints, per hit: title | size | duration | licence | the file URL to pass to `cs clip-sheet` / `cs clip` | the page
to credit. Only CC0, public domain, CC BY, CC BY-SA, GODL-India are listed (never NC / ND). Good sources: U.S.
government (CENTCOM, DoD, NASA, Coast Guard, Federal Reserve), news-conference uploads, city B-roll by Commons users.
For long or 4K files ask for a smaller copy: append .1080p.vp9.webm / .720p.vp9.webm via `cs clip-sheet --transcode 1080`.
Wikimedia answers bursts with HTTP 429: the script waits and retries.
"""
import argparse, json, re, sys, time, urllib.error, urllib.parse, urllib.request

UA = {"User-Agent": "CaseStudyVideoBot/2.0 (video-research; DhanHelp)"}
FREE = re.compile(r"^(cc0|public domain|pd|cc[ -]by(?:[ -]sa)?(?: \d(?:\.\d)?)?(?: [a-z]{2})?|godl-india|gfdl)", re.I)


def get(url):
    for k in range(8):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30))
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503) or k == 7:
                raise
            time.sleep(min(60, 8 * (k + 1)))


ap = argparse.ArgumentParser()
ap.add_argument("query", nargs="+")
ap.add_argument("--n", type=int, default=12)
ap.add_argument("--min-width", type=int, default=0)
ap.add_argument("--max-dur", type=float, default=1e9)
a = ap.parse_args()
for q in a.query:
    u = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search",
        "gsrsearch": q + " filetype:video", "gsrnamespace": 6, "gsrlimit": a.n, "prop": "imageinfo", "iiprop": "url|size|extmetadata"})
    d = get(u)
    print(f"== {q}")
    for p in sorted((d.get("query", {}).get("pages", {}) or {}).values(), key=lambda p: p.get("index", 0)):
        ii = p["imageinfo"][0]
        m = ii.get("extmetadata", {})
        lic = re.sub(r"<[^>]+>", "", m.get("LicenseShortName", {}).get("value", "")).strip()
        dur = float(ii.get("duration") or 0)
        if not FREE.match(lic) or (ii.get("width") or 0) < a.min_width or dur > a.max_dur:
            continue
        date = re.sub(r"<[^>]+>", "", m.get("DateTimeOriginal", {}).get("value", "")).strip()[:30]
        print(f"  {p['title'][5:]}\n     {ii.get('width')}x{ii.get('height')} · {dur:.0f} s · {lic}{' · ' + date if date else ''}\n     file {ii['url'].split('?')[0]}\n     page {ii['descriptionurl']}")
    time.sleep(2)
