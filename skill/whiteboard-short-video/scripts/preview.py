"""Render stills from a project and tile them into contact sheets you can look at.

    preview.py <project> 1.2,4.0,7.5        specific times (seconds)
    preview.py <project> every:2            one frame every 2 s across the whole video
Prints the image paths (5 frames per sheet).
"""
import json, os, re, subprocess, sys
from PIL import Image, ImageDraw

proj, spec = os.path.abspath(sys.argv[1]), sys.argv[2]
tl = json.loads(re.sub(r"^window\.TIMELINE = |;\s*$", "", open(os.path.join(proj, "src", "timeline.js")).read()))
if spec.startswith("every:"):
    step = float(spec.split(":")[1])
    times = [round(0.15 + i * step, 2) for i in range(int(tl["duration"] / step) + 1) if 0.15 + i * step < tl["duration"]]
else:
    times = [float(x) for x in spec.split(",")]
r = subprocess.run(["node", "src/render.mjs", "--stills", ",".join(f"{t:.2f}" for t in times)], cwd=proj, capture_output=True, text=True)
if r.returncode:
    sys.exit(r.stdout[-1500:] + r.stderr[-3000:])
files = [l.strip() for l in r.stdout.splitlines() if l.strip().endswith(".png")]
w, h, per = 360, 640, 5
for k in range(0, len(files), per):
    chunk = files[k:k + per]
    sheet = Image.new("RGB", (w * len(chunk), h), "white")
    for i, f in enumerate(chunk):
        sheet.paste(Image.open(f).convert("RGB").resize((w, h), Image.LANCZOS), (i * w, 0))
        ImageDraw.Draw(sheet).text((i * w + 6, 4), f"{times[k + i]:.2f}s", fill=(210, 0, 0))
    out = os.path.join(proj, "build", f"preview-{times[k]:06.2f}s.jpg")      # named by its first frame, so calls never overwrite each other
    sheet.save(out, quality=84)
    print(out)
for f in files:
    os.remove(f)
