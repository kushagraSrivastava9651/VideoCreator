"""Look at a piece of footage before cutting it: download it once (into the project's clip cache, the same one
`cs clip` reads) and tile frames into a contact sheet with their times printed under each tile.

    clip_sheet.py <project> <file|url> [--every S] [--from S --to S] [--transcode 1080|720] [--out sheet.jpg]

--every   seconds between tiles (default: the length / 30, so the whole clip fits one 6 × 5 sheet)
--from/--to  a closer look at one stretch (one tile per --every, default 1 s) — pick the cut points here
--transcode  for long / 4K Commons files: fetch Wikimedia's smaller transcoded copy instead of the original
Prints the sheet path and the clip length. Burned-in captions, logos and text overlays show up here: avoid those
stretches. The download is reused by `cs clip <name> <same url> …`.
"""
import argparse, hashlib, json, os, re, subprocess, sys, time, urllib.parse

ap = argparse.ArgumentParser()
ap.add_argument("project")
ap.add_argument("source")
ap.add_argument("--every", type=float)
ap.add_argument("--from", dest="start", type=float)
ap.add_argument("--to", dest="end", type=float)
ap.add_argument("--transcode", choices=["1080", "720", "480"])
ap.add_argument("--out")
a = ap.parse_args()
proj = os.path.abspath(a.project)
src = a.source
if a.transcode and "upload.wikimedia.org/wikipedia/commons/" in src and "/transcoded/" not in src:
    m = re.search(r"/commons/([0-9a-f])/([0-9a-f]{2})/([^/?#]+)", src)
    if m:
        src = f"https://upload.wikimedia.org/wikipedia/commons/transcoded/{m.group(1)}/{m.group(2)}/{m.group(3)}/{m.group(3)}.{a.transcode}p.vp9.webm"


def fetch(url):
    raw = os.path.join(proj, "photos", "raw", "clips")
    os.makedirs(raw, exist_ok=True)
    name = re.sub(r"[^A-Za-z0-9._-]+", "_", urllib.parse.unquote(urllib.parse.urlparse(url).path.rsplit("/", 1)[-1]))[-120:]
    local = os.path.join(raw, name)
    ok = lambda p: os.path.exists(p) and subprocess.run(["ffprobe", "-v", "error", p], capture_output=True).returncode == 0
    for k in range(6):
        if ok(local):
            return local
        print(f"download  {url}" + (f"  (retry {k})" if k else ""), flush=True)
        subprocess.run(["curl", "-sSL", "--retry", "3", "-A", "CaseStudyVideoBot/2.0 (video-research; DhanHelp)", "-o", local + ".part", url])
        if ok(local + ".part"):
            os.replace(local + ".part", local)
            return local
        time.sleep(15 * (k + 1))                       # Wikimedia sends an HTML error page when rate-limited
    sys.exit(f"could not download a playable file from {url}")


if src.startswith(("http://", "https://")):
    src = fetch(src)
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src], capture_output=True, text=True).stdout.strip() or 0)
t0, t1 = a.start or 0.0, a.end or dur
every = a.every or (1.0 if a.start is not None else max(0.5, (t1 - t0) / 30))
times = [t0 + i * every for i in range(int((t1 - t0) / every) + 1)][:36]
out = a.out or os.path.join(proj, "build", f"clip-sheet-{hashlib.md5((src + str(t0) + str(every)).encode()).hexdigest()[:6]}.jpg")
os.makedirs(os.path.dirname(out), exist_ok=True)
tmp = out + ".d"
os.makedirs(tmp, exist_ok=True)
from PIL import Image, ImageDraw
tiles = []
for i, t in enumerate(times):
    f = os.path.join(tmp, f"{i:03d}.jpg")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", src, "-frames:v", "1", "-vf", "scale=320:-2", f], check=False)
    if os.path.exists(f):
        tiles.append((t, Image.open(f).convert("RGB")))
if not tiles:
    sys.exit("no frames could be read")
cols = 6
tw, th = tiles[0][1].size
sheet = Image.new("RGB", (cols * tw, ((len(tiles) + cols - 1) // cols) * (th + 22)), "black")
dr = ImageDraw.Draw(sheet)
for i, (t, im) in enumerate(tiles):
    x, y = (i % cols) * tw, (i // cols) * (th + 22)
    sheet.paste(im, (x, y))
    dr.text((x + 6, y + th + 4), f"{t:.1f}s", fill=(255, 210, 60))
sheet.save(out, quality=88)
for f in os.listdir(tmp):
    os.remove(os.path.join(tmp, f))
os.rmdir(tmp)
print(f"sheet     {out}")
print(f"clip      {src}  ({dur:.1f} s)")
