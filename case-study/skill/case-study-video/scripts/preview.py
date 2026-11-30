"""Render stills from a project and tile them into contact sheets you can look at.

    preview.py <project> 1.2,4.0,7.5        specific times (seconds)
    preview.py <project> every:2            one frame every 2 s across the whole video
    preview.py <project> cuts:3.4,6.9       a strip of frames across each cut (0.1 s before it to 0.5 s after)
    … --no-guides                           without the YouTube Shorts safe-area overlay
Prints the image paths (5 frames per sheet). The zones YouTube covers (status bar, Subscribe button and description,
like / comment column — SAFE in cs.js) are shaded red on the sheets, so anything important showing through them is
easy to spot. The overlay is only on the previews, never in the video.
"""
import json, os, re, subprocess, sys
from PIL import Image, ImageDraw

guides = "--no-guides" not in sys.argv
args = [a for a in sys.argv[1:] if a != "--no-guides"]
proj, spec = os.path.abspath(args[0]), args[1]
# the safe area — keep in step with SAFE in assets/engine/cs.js: the Shorts interface on the 1080 × 1920 page, or the
# title-safe frame of a 1920 × 1080 landscape video (src/format.js says landscape)
fmt = os.path.join(proj, "src", "format.js")
LAND = os.path.exists(fmt) and "landscape" in open(fmt).read()
PW, PH = (1920, 1080) if LAND else (1080, 1920)
SAFE = dict(top=60, bottom=1000, rail_x=PW, rail_y=PH) if LAND else dict(top=200, bottom=1480, rail_x=900, rail_y=880)


def shade(frame):
    """Shade the zones YouTube's interface covers, on a full-size frame."""
    over = Image.new("RGBA", frame.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(over)
    zones = [(0, 0, PW, SAFE["top"]), (0, SAFE["bottom"], PW, PH)]
    if not LAND:
        zones.append((SAFE["rail_x"], SAFE["rail_y"], PW, SAFE["bottom"]))
    for z in zones:
        d.rectangle(z, fill=(220, 0, 0, 56))
    d.line([(0, SAFE["top"]), (PW, SAFE["top"])], fill=(220, 0, 0, 200), width=4)
    d.line([(0, SAFE["bottom"]), (PW, SAFE["bottom"])], fill=(220, 0, 0, 200), width=4)
    if not LAND:
        d.line([(SAFE["rail_x"], SAFE["rail_y"]), (SAFE["rail_x"], SAFE["bottom"]), ], fill=(220, 0, 0, 200), width=4)
        d.line([(SAFE["rail_x"], SAFE["rail_y"]), (PW, SAFE["rail_y"])], fill=(220, 0, 0, 200), width=4)
    return Image.alpha_composite(frame.convert("RGBA"), over).convert("RGB")


tl = json.loads(re.sub(r"^window\.TIMELINE = |;\s*$", "", open(os.path.join(proj, "src", "timeline.js")).read()))
OFFS = [-0.1, 0.0, 0.067, 0.133, 0.2, 0.333, 0.5]          # each cut: the frame before, the cut, then the landing
if spec.startswith("cuts:"):
    cuts = [float(x) for x in spec[5:].split(",") if x]
    times = [round(c + d, 3) for c in cuts for d in OFFS]
    r = subprocess.run(["node", "src/render.mjs", "--stills", ",".join(f"{t:.3f}" for t in times)], cwd=proj, capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stdout[-1500:] + r.stderr[-3000:])
    files = [l.strip() for l in r.stdout.splitlines() if l.strip().endswith(".png")]
    w, h = (320, 180) if LAND else (180, 320)
    rows = 6                                                # cuts per sheet, one row each
    for k in range(0, len(cuts), rows):
        chunk = cuts[k:k + rows]
        sheet = Image.new("RGB", (70 + w * len(OFFS), h * len(chunk)), "white")
        d = ImageDraw.Draw(sheet)
        for ri, c in enumerate(chunk):
            d.text((6, ri * h + 6), f"cut\n{c:.2f}s", fill=(210, 0, 0))
            for ci, off in enumerate(OFFS):
                f = files[(k + ri) * len(OFFS) + ci]
                sheet.paste(Image.open(f).convert("RGB").resize((w, h), Image.LANCZOS), (70 + ci * w, ri * h))
                d.text((70 + ci * w + 4, ri * h + 4), f"{off:+.2f}", fill=(210, 0, 0))
        out = os.path.join(proj, "build", f"cuts-{chunk[0]:06.2f}s.jpg")
        sheet.save(out, quality=84)
        print(out)
    for f in files:
        os.remove(f)
    sys.exit(0)
if spec.startswith("every:"):
    step = float(spec.split(":")[1])
    times = [round(0.15 + i * step, 2) for i in range(int(tl["duration"] / step) + 1) if 0.15 + i * step < tl["duration"]]
else:
    times = [float(x) for x in spec.split(",")]
r = subprocess.run(["node", "src/render.mjs", "--stills", ",".join(f"{t:.2f}" for t in times)], cwd=proj, capture_output=True, text=True)
if r.returncode:
    sys.exit(r.stdout[-1500:] + r.stderr[-3000:])
files = [l.strip() for l in r.stdout.splitlines() if l.strip().endswith(".png")]
w, h, per = (640, 360, 4) if LAND else (360, 640, 5)
for k in range(0, len(files), per):
    chunk = files[k:k + per]
    sheet = Image.new("RGB", (w * len(chunk), h), "white")
    for i, f in enumerate(chunk):
        im = Image.open(f).convert("RGB")
        sheet.paste((shade(im) if guides else im).resize((w, h), Image.LANCZOS), (i * w, 0))
        ImageDraw.Draw(sheet).text((i * w + 6, 4), f"{times[k + i]:.2f}s", fill=(210, 0, 0))
    out = os.path.join(proj, "build", f"preview-{times[k]:06.2f}s.jpg")      # named by its first frame, so calls never overwrite each other
    sheet.save(out, quality=84)
    print(out)
for f in files:
    os.remove(f)
