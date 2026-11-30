"""Bring a piece of real footage into a case-study project, ready for the cards.

    clip.py <project> <file-or-url> --as <id> --from <s> --dur <s> [--shape portrait|landscape|wide|square|<W>x<H>]
            [--cx 0.5] [--cy 0.5] [--zoom 1] [--speed 1] [--interp auto|blend|mci|none] [--bw | --color] [--blur x,y,w,h …]
            [--credit "Author"] [--licence "CC BY 4.0"] [--source <page url>]

Cuts <dur> seconds from <from>, crops it to the shape (centred on --cx / --cy, 0–1 across the source; --zoom > 1
crops tighter), plays it --speed times as fast, and writes it as 30 fps frames to
<project>/src/assets/clips/<id>/0001.jpg … — use it in scenes.js as backdrop('clip:<id>') or pic('clip:<id>').
The footage plays from the moment the picture appears and holds its last frame. Where it came from is recorded in
<project>/photos/credits.json (Commons file pages fill in author and licence by themselves), next to the photos.

  --interp  how 24 / 25 fps footage and slow motion (--speed < 1) become 30 fps: auto (default) blends neighbouring
            frames whenever the frames don't divide evenly, so pans glide instead of juddering; mci builds real
            in-between frames with motion estimation (smoothest slow motion, much slower, can warp fast detail);
            none repeats / drops frames as they come
  default   colour, a little muted, with a little extra contrast: real footage beside the B&W photos
  --bw      black and white like the photos
  --blur    hide a private detail for the whole clip: a payment QR code, a phone or account number, a number plate.
            x,y,w,h are fractions (0–1) of the source frame; repeat for more boxes. Only for details that stay put —
            if it moves, pick another stretch
  shapes    portrait 1080×1920 (backdrop on a Short) · landscape 1920×1080 (backdrop on a long-form video) · wide 1080×608 · square 1080×1080 · or any <W>x<H>
            (layout sizes: the frames are written at up to --res × that size, default 2, so a 4K render stays sharp
            when the source has the pixels; never larger than the source's own crop)
  check     the source's real frame rate over the stretch is measured: some uploads say 30 fps but hold a new picture
            only every 0.3–0.5 s (a slideshow that reads as the video lagging). Below 12 real fps it warns, and
            `cs check` warns again for every card that uses the clip — pick another stretch or another upload

Only free licences, exactly as for photos: CC0, public domain, GODL-India, CC BY, CC BY-SA. Never NC / ND, never
news-agency or broadcaster footage without a licence.
"""
import argparse, glob, json, os, re, shutil, subprocess, sys, time, urllib.parse, urllib.request

ap = argparse.ArgumentParser()
ap.add_argument("project")
ap.add_argument("source")
ap.add_argument("--as", dest="id", required=True)
ap.add_argument("--from", dest="start", type=float, default=0.0)
ap.add_argument("--dur", type=float, required=True)
ap.add_argument("--shape", default="portrait")
ap.add_argument("--cx", type=float, default=0.5)
ap.add_argument("--cy", type=float, default=0.5)
ap.add_argument("--zoom", type=float, default=1.0)
ap.add_argument("--speed", type=float, default=1.0)
ap.add_argument("--interp", choices=["auto", "blend", "mci", "none"], default="auto")
ap.add_argument("--bw", action="store_true")
ap.add_argument("--blur", action="append", default=[], metavar="x,y,w,h")
ap.add_argument("--color", action="store_true", help="full colour, no grade")
ap.add_argument("--res", type=float, default=2.0, help="frame pixels per layout pixel (2 = 4K-ready)")
ap.add_argument("--credit", default="")
ap.add_argument("--licence", default="")
ap.add_argument("--source-page", "--source", dest="page", default="")
a = ap.parse_args()

FPS = 30
SHAPES = {"portrait": (1080, 1920), "landscape": (1920, 1080), "wide": (1080, 608), "square": (1080, 1080)}
proj = os.path.abspath(a.project)
if not os.path.isdir(os.path.join(proj, "src")):
    sys.exit(f"no project at {proj}")
cid = "".join(ch if ch.isalnum() or ch in "-_" else "-" for ch in a.id.lower()).strip("-")
if a.shape in SHAPES:
    W, H = SHAPES[a.shape]
else:
    m = re.fullmatch(r"(\d+)x(\d+)", a.shape)
    if not m:
        sys.exit(f"--shape: portrait, landscape, wide, square or <W>x<H>, not {a.shape}")
    W, H = int(m.group(1)), int(m.group(2))

# 1. the source: a local file, or a download kept in <project>/photos/raw/clips/ (fetched once, reused by later cuts)
src = a.source
if src.startswith(("http://", "https://")):
    raw = os.path.join(proj, "photos", "raw", "clips")
    os.makedirs(raw, exist_ok=True)
    name = re.sub(r"[^A-Za-z0-9._-]+", "_", urllib.parse.unquote(urllib.parse.urlparse(src).path.rsplit("/", 1)[-1]))[-120:]
    local = os.path.join(raw, name)
    playable = lambda f: os.path.exists(f) and subprocess.run(["ffprobe", "-v", "error", f], capture_output=True).returncode == 0
    for k in range(6):                                  # Wikimedia answers bursts with an HTML error page: wait and retry
        if playable(local):
            break
        print(f"download  {src}" + (f"  (retry {k})" if k else ""), flush=True)
        subprocess.run(["curl", "-sSL", "--retry", "3", "-A", "CaseStudyVideoBot/2.0 (video-research; DhanHelp)", "-o", local + ".part", src])
        if playable(local + ".part"):
            os.replace(local + ".part", local)
            break
        time.sleep(15 * (k + 1))
    else:
        sys.exit(f"could not download a playable file from {src}")
    src = local
if not os.path.isfile(src):
    sys.exit(f"no such file: {src}")
probe = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,avg_frame_rate,r_frame_rate", "-of", "json", src],
                                  capture_output=True, text=True, check=True).stdout)["streams"][0]
sw, sh = probe["width"], probe["height"]


def rate(v):
    try:
        n, d = (v or "0/1").split("/")
        return float(n) / float(d) if float(d) else 0.0
    except ValueError:
        return 0.0


src_fps = rate(probe.get("avg_frame_rate")) or rate(probe.get("r_frame_rate")) or 30.0
eff = src_fps * a.speed                       # source frames per second of output once the speed is applied
even = any(abs(eff - FPS * k) < 0.05 * FPS * k for k in (1, 2, 3, 4))   # 30, 60, 90, 120: frames divide evenly
interp = a.interp if a.interp != "auto" else ("none" if even else "blend")

# 2. the crop: the largest box of the target shape inside the source, tightened by --zoom, centred on (cx, cy)
cw = min(sw, sh * W / H) / max(1.0, a.zoom)
ch = cw * H / W
cx = min(max(a.cx * sw, cw / 2), sw - cw / 2)
cy = min(max(a.cy * sh, ch / 2), sh - ch / 2)
crop = f"crop={int(cw) // 2 * 2}:{int(ch) // 2 * 2}:{int(cx - cw / 2)}:{int(cy - ch / 2)}"
soft = W / cw
R = max(1.0, min(a.res, cw / W))               # pixel density of the written frames: up to --res, never past the source
PW, PH = int(W * R) // 2 * 2, int(H * R) // 2 * 2
grade = "" if a.color else (",hue=s=0,eq=contrast=1.12:brightness=-0.01" if a.bw else ",eq=contrast=1.06:saturation=0.82")
retime = {"none": f"fps={FPS}", "blend": f"framerate=fps={FPS}:interp_start=0:interp_end=255:scene=100",
          "mci": f"minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1"}[interp]
vf = f"setpts=PTS/{a.speed},{crop},scale={PW}:{PH}:flags=lanczos,{retime}{grade}"
# private details are blurred on the source frame, before the crop (so the boxes are in the source's own fractions)
for k, b in enumerate(a.blur):
    try:
        fx, fy, fw, fh = (float(v) for v in b.split(","))
    except ValueError:
        sys.exit(f"--blur {b}: give x,y,w,h as fractions of the source frame, e.g. 0.62,0.40,0.18,0.25")
    bx, by = int(fx * sw), int(fy * sh)
    bw, bh = int(min(sw - bx, fw * sw)) // 2 * 2, int(min(sh - by, fh * sh)) // 2 * 2
    if bw < 4 or bh < 4:
        sys.exit(f"--blur {b}: the box is empty")
    r = max(2, min(40, min(bw, bh) // 2 - 1))
    vf = f"split[m{k}][b{k}];[b{k}]crop={bw}:{bh}:{bx}:{by},boxblur=luma_radius={r}:luma_power=3:chroma_radius={min(r, 10)}:chroma_power=2[x{k}];[m{k}][x{k}]overlay={bx}:{by}," + vf

out_dir = os.path.join(proj, "src", "assets", "clips", cid)
shutil.rmtree(out_dir, ignore_errors=True)
os.makedirs(out_dir)
cmd = ["ffmpeg", "-v", "error", "-y", "-ss", str(a.start), "-t", str(a.dur), "-i", src, "-an", "-vf", vf + ",format=yuvj420p", "-q:v", "3", os.path.join(out_dir, "%04d.jpg")]
subprocess.run(cmd, check=True)
n = len(glob.glob(os.path.join(out_dir, "*.jpg")))
if not n:
    sys.exit("no frames came out — check --from / --dur against the clip's length")
# the real frame rate over the stretch: distinct non-empty source frames per second (a "30 fps" upload can be a
# slideshow — Ogg/Theora marks a repeated picture with an empty packet), cross-checked on the written frames
pk = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-read_intervals", f"{a.start}%+{a.dur}",
                     "-show_entries", "packet=pts_time,size", "-of", "csv=p=0", src], capture_output=True, text=True).stdout.split()
ts = []
for row in pk:
    try:
        t_, sz = row.split(",")[:2]
        if int(sz) > 0 and a.start - 0.05 <= float(t_) <= a.start + a.dur:
            ts.append(round(float(t_), 3))
    except ValueError:
        pass
ts = sorted(set(ts))
real_fps = (len(ts) - 1) / (ts[-1] - ts[0]) if len(ts) > 2 and ts[-1] > ts[0] else src_fps
import hashlib
uniq = len({hashlib.md5(open(f, "rb").read()).hexdigest() for f in glob.glob(os.path.join(out_dir, "*.jpg"))})
real_fps = min(real_fps, uniq / n * FPS / max(a.speed, 1e-6))
gaps = [q - p for p, q in zip(ts, ts[1:])]
longest = max(gaps) if gaps else 0.0
json.dump({"n": n, "fps": FPS, "w": W, "h": H, "px": [PW, PH], "src_fps": round(src_fps, 3), "real_fps": round(real_fps, 2),
           "longest_gap": round(longest, 2), "speed": a.speed, "interp": interp, "soft": round(soft, 2)},
          open(os.path.join(out_dir, "meta.json"), "w"))

# 3. the registry the page reads (src/clips.js): every clip in the project
reg = {}
for meta in sorted(glob.glob(os.path.join(proj, "src", "assets", "clips", "*", "meta.json"))):
    reg[os.path.basename(os.path.dirname(meta))] = json.load(open(meta))
open(os.path.join(proj, "src", "clips.js"), "w").write("window.CLIPS = " + json.dumps(reg) + ";\n")


# 4. credits, next to the photos'
def commons_meta(page):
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
os.makedirs(os.path.dirname(cpath), exist_ok=True)
credits = json.load(open(cpath)) if os.path.exists(cpath) else {}
credits["clip:" + cid] = {"file": f"assets/clips/{cid}/", "kind": "footage", "from": a.page or a.source, "credit": a.credit,
                          "licence": a.licence, "cut": f"{a.start:g}–{a.start + a.dur:g} s"}
json.dump(credits, open(cpath, "w"), indent=2, ensure_ascii=False)
print(f"clip      clip:{cid}  {n} frames ({n / FPS:.2f} s at {FPS} fps, from {src_fps:.3g} fps × {a.speed:g}, {interp})  {W}×{H} ({PW}×{PH} px) from a {int(cw)}×{int(ch)} crop of {sw}×{sh}"
      + (f"  — upscaled ×{soft:.2f}, may look soft" if soft > 1.35 else ""))
print(f"credit    {a.credit or '?'} · {a.licence or '?'}")
if real_fps * a.speed < 12 or longest > 0.25:
    print(f"WARNING   slideshow footage: only {real_fps:.1f} real frames a second in this stretch (longest hold {longest:.2f} s) although the file says {src_fps:.3g} fps — "
          f"it will stutter like a lagging video. Pick another stretch or another upload of the scene (cs check warns too)")
if a.blur:
    print(f"blurred   {len(a.blur)} area(s) — look at a frame to make sure nothing is readable")
if not (a.credit and a.licence):
    print("note      no credit / licence found: make sure the footage may be used, and credit it in the description")
