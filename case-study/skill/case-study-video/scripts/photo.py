"""Bring a photograph into a case-study project, ready for the cards.

    photo.py <project> <file-or-url> --as <id> [--cutout | --no-cutout] [--color] [--halftone]
             [--blur x,y,w,h …] [--credit "Author"] [--licence "CC BY-SA 4.0"] [--source <page url>]

Writes <project>/src/assets/photos/<id>.png — use it in scenes.js as 'assets/photos/<id>.png' — and records where it
came from in <project>/photos/credits.json, so the description can credit it.

  default      black and white with a little extra contrast, the subject cut out of its background (Apple Vision)
               and cropped to it: the look of a person standing on the red disc
  --no-cutout  keep the whole rectangle (for pic(): a building, a crowd, a document, a courtroom)
  --color      keep the colour
  --halftone   newspaper dot screen (for torn-paper pictures)
  --blur       hide a private detail before anything else: a payment QR code, a phone or account number, a number
               plate, a bystander's face. x,y,w,h are fractions (0–1) of the original picture; repeat for more boxes

Downloads go to <project>/photos/raw/ and are only ever opened as images.
"""
import argparse, io, json, os, shutil, subprocess, sys, tempfile, time, urllib.error, urllib.request

from PIL import Image, ImageEnhance, ImageFilter, ImageOps

HOME = os.environ.get("PENCIL_HOME", os.path.join(os.path.expanduser("~"), ".cache", "pencil-explainer"))
CUTOUT = os.path.join(HOME, "bin", "cs-cutout")

ap = argparse.ArgumentParser()
ap.add_argument("project")
ap.add_argument("source")
ap.add_argument("--as", dest="id", required=True)
ap.add_argument("--cutout", dest="cutout", action="store_true", default=True)
ap.add_argument("--no-cutout", dest="cutout", action="store_false")
ap.add_argument("--color", action="store_true")
ap.add_argument("--halftone", action="store_true")
ap.add_argument("--blur", action="append", default=[], metavar="x,y,w,h")
ap.add_argument("--credit", default="")
ap.add_argument("--licence", default="")
ap.add_argument("--source-page", "--source", dest="page", default="")
a = ap.parse_args()

proj = os.path.abspath(a.project)
if not os.path.isdir(os.path.join(proj, "src")):
    sys.exit(f"no project at {proj}")
pid = "".join(ch if ch.isalnum() or ch in "-_" else "-" for ch in a.id.lower()).strip("-")
raw_dir, out_dir = os.path.join(proj, "photos", "raw"), os.path.join(proj, "src", "assets", "photos")
os.makedirs(raw_dir, exist_ok=True)
os.makedirs(out_dir, exist_ok=True)

# 1. get the picture (a Commons file page is fetched through Special:FilePath at 3840 px — a standard thumbnail width,
#    enough for a 4K frame — and becomes the source page)
import re as _re
_m = _re.match(r"https?://commons\.wikimedia\.org/wiki/(File:[^?#]+)", a.source)
url = a.source
if _m:
    a.page = a.page or a.source
    url = "https://commons.wikimedia.org/wiki/Special:FilePath/" + _m.group(1)[5:] + "?width=3840"
if a.source.startswith(("http://", "https://")):
    req = urllib.request.Request(url, headers={"User-Agent": "CaseStudyVideoBot/2.0 (video-research; DhanHelp)"})
    for k in range(5):
        try:
            data = urllib.request.urlopen(req, timeout=60).read()
            break
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503) or k == 4:
                raise
            time.sleep(min(30, float(e.headers.get("Retry-After") or 0) or 3 * (k + 1)))
    try:
        im = Image.open(io.BytesIO(data))
        im.verify()
    except Exception:
        sys.exit(f"{a.source} is not an image")
    ext = (Image.open(io.BytesIO(data)).format or "jpg").lower().replace("jpeg", "jpg")
    raw = os.path.join(raw_dir, f"{pid}.{ext}")
    open(raw, "wb").write(data)
else:
    if not os.path.isfile(a.source):
        sys.exit(f"file not found: {a.source}")
    raw = os.path.join(raw_dir, pid + os.path.splitext(a.source)[1].lower())
    if os.path.abspath(a.source) != raw:
        shutil.copy(a.source, raw)

im = ImageOps.exif_transpose(Image.open(raw)).convert("RGB")
im.thumbnail((4000, 4000), Image.LANCZOS)   # a 4K render (cs build --scale 2) shows a full-bleed backdrop 3840 px wide

# 1b. private details (QR codes, phone / account numbers, number plates, bystanders) are blurred beyond reading
for b in a.blur:
    try:
        fx, fy, fw, fh = (float(v) for v in b.split(","))
    except ValueError:
        sys.exit(f"--blur {b}: give x,y,w,h as fractions of the picture, e.g. 0.62,0.40,0.18,0.25")
    box = (int(fx * im.width), int(fy * im.height), int(min(1, fx + fw) * im.width), int(min(1, fy + fh) * im.height))
    if box[2] - box[0] < 2 or box[3] - box[1] < 2:
        sys.exit(f"--blur {b}: the box is empty")
    region = im.crop(box)
    small = region.resize((max(1, region.width // 24), max(1, region.height // 24)), Image.BILINEAR)
    region = small.resize(region.size, Image.BILINEAR).filter(ImageFilter.GaussianBlur(max(6, min(region.size) / 10)))
    im.paste(region, box)

# 2. black and white, with the punch of a press photo
if not a.color:
    g = ImageOps.grayscale(im)
    g = ImageOps.autocontrast(g, cutoff=1)
    g = ImageEnhance.Contrast(g).enhance(1.12)
    g = g.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
    im = Image.merge("RGB", (g, g, g))
if a.halftone:
    g = ImageOps.grayscale(im)
    cell = max(4, im.width // 170)
    small = g.resize((im.width // cell, im.height // cell), Image.BILINEAR)
    dots = Image.new("L", im.size, 245)
    from PIL import ImageDraw
    d = ImageDraw.Draw(dots)
    for y in range(small.height):
        for x in range(small.width):
            r = (1 - small.getpixel((x, y)) / 255) ** 0.8 * cell * 0.72
            if r > 0.4:
                cx, cy = x * cell + cell / 2, y * cell + cell / 2
                d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=18)
    im = Image.merge("RGB", (dots, dots, dots))
out = im.convert("RGBA")

# 3. cut the subject out
note = "rectangle kept"
if a.cutout:
    if os.path.exists(CUTOUT):
        with tempfile.TemporaryDirectory() as td:
            src, dst = os.path.join(td, "in.png"), os.path.join(td, "out.png")
            im.save(src)
            r = subprocess.run([CUTOUT, src, dst], capture_output=True, text=True)
            if r.returncode == 0 and os.path.exists(dst):
                mask = Image.open(dst).convert("RGBA").split()[3].resize(out.size)
                out.putalpha(mask)
                box = mask.point(lambda v: 255 if v > 24 else 0).getbbox()
                if box:
                    pad = int(0.02 * max(out.size))
                    out = out.crop((max(0, box[0] - pad), max(0, box[1] - pad), min(out.width, box[2] + pad), box[3]))
                note = "subject cut out (Apple Vision)"
            else:
                note = "no subject found — rectangle kept: " + (r.stdout + r.stderr).strip()[:120]
    else:
        note = "cut-out helper not installed (run: cs setup) — rectangle kept"

dest = os.path.join(out_dir, pid + ".png")
out.save(dest, optimize=True)

# 4. remember where it came from — for a Wikimedia Commons file, author and licence are read from the file's page
def commons_meta(page):
    import re, urllib.parse
    m = re.search(r"commons\.wikimedia\.org/wiki/(File:[^?#]+)", page or "")
    if not m:
        return {}
    title = urllib.parse.unquote(m.group(1)).replace("_", " ")
    q = urllib.parse.urlencode({"action": "query", "format": "json", "titles": title, "prop": "imageinfo", "iiprop": "extmetadata"})
    req = urllib.request.Request("https://commons.wikimedia.org/w/api.php?" + q, headers={"User-Agent": "CaseStudyVideoBot/2.0 (video-research; DhanHelp)"})
    try:
        pg = next(iter(json.load(urllib.request.urlopen(req, timeout=30))["query"]["pages"].values()))
        md = pg["imageinfo"][0]["extmetadata"]
    except Exception:
        return {}
    clean = lambda v: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", v or "")).strip()
    return {"credit": clean(md.get("Artist", {}).get("value"))[:120], "licence": clean(md.get("LicenseShortName", {}).get("value"))}


meta = commons_meta(a.page or a.source) if not (a.credit and a.licence) else {}
a.credit = a.credit or meta.get("credit", "")
a.licence = a.licence or meta.get("licence", "")

cpath = os.path.join(proj, "photos", "credits.json")
credits = json.load(open(cpath)) if os.path.exists(cpath) else {}
credits[pid] = {"file": f"assets/photos/{pid}.png", "from": a.page or a.source, "credit": a.credit, "licence": a.licence}
json.dump(credits, open(cpath, "w"), indent=2, ensure_ascii=False)
print(f"photo     assets/photos/{pid}.png  {out.width}×{out.height}  — {note}" + (f", {len(a.blur)} area(s) blurred" if a.blur else ""))
if not (a.credit or a.licence):
    print("note      no --credit / --licence given: make sure the picture may be used, and credit it in the description")
