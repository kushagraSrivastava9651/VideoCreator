"""Find real, freely licensed photographs on the internet for a case-study card.

    find_photo.py "Bombay Stock Exchange"              Wikimedia Commons + Openverse (Flickr and other CC sources)
    find_photo.py --wiki "Harshad Mehta"               the free pictures used on that Wikipedia article (the most
                                                       reliable "fact" images: editors chose them for that subject)
    find_photo.py "ACC cement plant" --sheet /tmp/a.jpg   also save a numbered contact sheet of the hits to look at
    options: --n 8  --source commons|openverse|all  --min 600 (smallest acceptable long edge, px)

Prints, for each hit: a number, the title, size, licence, author, the image URL to pass to `cs photo`, and the page
to credit. Only free licences (CC0, public domain, CC BY, CC BY-SA, GODL-India) are listed; non-commercial (NC) and
no-derivatives (ND) licences are skipped, because a monetised Short is commercial and the cut-out is a derivative.
"""
import argparse, io, json, re, sys, time, urllib.error, urllib.parse, urllib.request

UA = {"User-Agent": "CaseStudyVideoBot/2.0 (video-research; DhanHelp)", "Api-User-Agent": "CaseStudyVideoBot/2.0 (video-research; DhanHelp)",
      "Accept": "application/json"}
ap = argparse.ArgumentParser()
ap.add_argument("query", nargs="?")
ap.add_argument("--wiki", help="English Wikipedia article title")
ap.add_argument("--n", type=int, default=8)
ap.add_argument("--source", default="all", choices=["commons", "openverse", "all"])
ap.add_argument("--min", type=int, default=600)
ap.add_argument("--sheet")
a = ap.parse_args()
if not a.query and not a.wiki:
    sys.exit("give a search query or --wiki <article>")


def get(url, tries=5):
    """GET JSON politely: Wikimedia answers bursts with 429 — wait as long as it asks and try again."""
    for k in range(tries):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30))
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503) or k == tries - 1:
                raise
            time.sleep(min(30, float(e.headers.get("Retry-After") or 0) or 2 * (k + 1)))


strip = lambda s: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", s or "")).strip()
FREE = ("cc0", "cc by", "cc-by", "public domain", "pd-", "pdm", "godl", "attribution", "no restrictions")


def free(lic):
    l = lic.lower()
    return any(f in l for f in FREE) and "nc" not in l.replace("-", " ").split() and "-nc" not in l and "-nd" not in l and " nd" not in l


def commons_info(titles):
    out = []
    for i in range(0, len(titles), 40):
        q = urllib.parse.urlencode({"action": "query", "format": "json", "titles": "|".join(titles[i:i + 40]), "prop": "imageinfo",
                                    "iiprop": "url|size|extmetadata|mime", "iiurlwidth": 1600})
        pages = (get("https://commons.wikimedia.org/w/api.php?" + q).get("query") or {}).get("pages", {})
        by = {p["title"]: p for p in pages.values()}
        for t in titles[i:i + 40]:
            p = by.get(t)
            if p and p.get("imageinfo"):
                out.append(p)
    return out


def from_commons_pages(pages, origin):
    hits = []
    for p in pages:
        ii = p["imageinfo"][0]
        if not ii.get("mime", "image/jpeg").startswith(("image/jpeg", "image/png", "image/webp", "image/tiff")):
            continue
        md = ii.get("extmetadata", {})
        hits.append({"title": p["title"][5:], "w": ii.get("width", 0), "h": ii.get("height", 0),
                     "licence": strip(md.get("LicenseShortName", {}).get("value", "")),
                     "author": strip(md.get("Artist", {}).get("value", ""))[:90],
                     "about": strip(md.get("ImageDescription", {}).get("value", ""))[:160],
                     "url": ii.get("thumburl") or ii.get("url"), "page": ii.get("descriptionurl"), "from": origin})
    return hits


hits = []
if a.wiki:
    q = urllib.parse.urlencode({"action": "query", "format": "json", "titles": a.wiki, "prop": "images|pageimages", "imlimit": 60, "redirects": 1, "piprop": "name"})
    pages = list((get("https://en.wikipedia.org/w/api.php?" + q).get("query") or {}).get("pages", {}).values())
    if not pages or "missing" in pages[0]:
        sys.exit(f"no Wikipedia article called \"{a.wiki}\"")
    lead = pages[0].get("pageimage")
    files = [i["title"].replace("Image:", "File:") for i in pages[0].get("images", []) if re.search(r"\.(jpe?g|png|webp|tiff?)$", i["title"], re.I)]
    if lead:
        files.sort(key=lambda f: f[5:].replace(" ", "_") != lead)
    hits += from_commons_pages(commons_info(files), "wikipedia:" + pages[0]["title"])   # files not on Commons (local fair use) drop out here
if a.query and a.source in ("commons", "all"):
    q = urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search", "gsrsearch": f"{a.query} filetype:bitmap", "gsrnamespace": 6,
                                "gsrlimit": 30, "prop": "imageinfo", "iiprop": "url|size|extmetadata|mime", "iiurlwidth": 1600})
    pages = sorted((get("https://commons.wikimedia.org/w/api.php?" + q).get("query") or {}).get("pages", {}).values(), key=lambda p: p.get("index", 0))
    hits += from_commons_pages([p for p in pages if p.get("imageinfo")], "commons")
if a.query and a.source in ("openverse", "all"):
    try:
        q = urllib.parse.urlencode({"q": a.query, "license_type": "commercial,modification", "page_size": 20, "mature": "false"})
        for r in get("https://api.openverse.org/v1/images/?" + q).get("results", []):
            lic = f"CC {r.get('license', '').upper()} {r.get('license_version') or ''}".strip().replace("CC PDM", "Public domain").replace("CC CC0", "CC0")
            hits.append({"title": (r.get("title") or "untitled")[:80], "w": r.get("width") or 0, "h": r.get("height") or 0, "licence": lic,
                         "author": (r.get("creator") or "")[:90], "about": (r.get("source") or ""), "url": r.get("url"),
                         "page": r.get("foreign_landing_url"), "from": "openverse"})
    except Exception as e:
        print(f"(openverse unavailable: {e})")

seen, shown = set(), []
for h in hits:
    if not free(h["licence"]) or h["url"] in seen or max(h["w"], h["h"]) and max(h["w"], h["h"]) < a.min:
        continue
    seen.add(h["url"])
    shown.append(h)
    if len(shown) >= a.n:
        break
for i, h in enumerate(shown, 1):
    print(f"{i}. {h['title']}  ({h['w']}×{h['h']})  [{h['from']}]")
    print(f"   licence  {h['licence']}")
    print(f"   author   {h['author']}")
    if h["about"]:
        print(f"   about    {h['about']}")
    print(f"   image    {h['url']}")
    print(f"   page     {h['page']}")
if not shown:
    print(f"nothing freely licensed found for \"{a.query or a.wiki}\" — try other words (the place, the building, the product, the "
          "event, the person's full name), --wiki <article>, an official source the user can vouch for, or ask the user")

if a.sheet and shown:
    from PIL import Image, ImageDraw
    tiles = []
    for i, h in enumerate(shown, 1):
        try:
            url = h["url"]
            if "upload.wikimedia.org" in url and "/thumb/" in url:
                url = re.sub(r"/\d+px-", "/400px-", url)
            data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read()
            im = Image.open(io.BytesIO(data)).convert("RGB")
            im.thumbnail((360, 360))
        except Exception:
            im = Image.new("RGB", (360, 240), "#ddd")
        tile = Image.new("RGB", (370, 400), "white")
        tile.paste(im, ((370 - im.width) // 2, 30))
        ImageDraw.Draw(tile).text((8, 6), f"{i}  {h['w']}x{h['h']}  {h['licence'][:22]}", fill=(200, 0, 0))
        tiles.append(tile)
    cols = 4
    sheet = Image.new("RGB", (370 * cols, 400 * ((len(tiles) + cols - 1) // cols)), "white")
    for i, t in enumerate(tiles):
        sheet.paste(t, ((i % cols) * 370, (i // cols) * 400))
    sheet.save(a.sheet, quality=85)
    print(f"sheet    {a.sheet}  (open it and look before choosing)")
