"""Render stills and tile them into contact sheets you can look at.
    preview.py <project> 1.2,4.0,7.5     specific times (seconds)
    preview.py <project> every:2         one frame every 2 s
    preview.py <project> cuts            every sentence start + 0.4 s and its busiest middle
Prints the sheet paths (6 frames per sheet, time stamped)."""
import json, os, subprocess, sys
from PIL import Image, ImageDraw

proj, spec = os.path.abspath(sys.argv[1]), sys.argv[2]
tl = json.loads(open(os.path.join(proj, "src", "timeline.js")).read().replace("window.TIMELINE = ", "").rstrip().rstrip(";"))
if spec.startswith("every:"):
    step = float(spec.split(":")[1])
    times = [round(0.1 + i * step, 2) for i in range(int(tl["duration"] / step) + 1) if 0.1 + i * step < tl["duration"]]
elif spec == "cuts":
    times = sorted({round(min(tl["duration"] - 0.05, t), 2) for s in tl["segments"] for t in (s["start"] + 0.4, (s["start"] + s["end"]) / 2)})
else:
    times = [float(x) for x in spec.split(",")]
r = subprocess.run(["node", "src/render.mjs", "--stills", ",".join(f"{t:.2f}" for t in times), "--scale", "1"], cwd=proj, capture_output=True, text=True)
if r.returncode:
    sys.exit(r.stdout[-1500:] + r.stderr[-3000:])
files = [l.strip() for l in r.stdout.splitlines() if l.strip().endswith(".png")]
portrait = tl.get("height", 1920) > tl.get("width", 1080)
w, h, per = (300, 533, 6) if portrait else (480, 270, 6)
for k in range(0, len(files), per):
    chunk = files[k:k + per]
    sheet = Image.new("RGB", (w * len(chunk) + 4 * (len(chunk) - 1), h), (60, 60, 60))
    for i, f in enumerate(chunk):
        sheet.paste(Image.open(f).convert("RGB").resize((w, h), Image.LANCZOS), (i * (w + 4), 0))
        if portrait:   # YouTube mobile safe area: title / Subscribe band below y 1480, buttons column x > 900 (y 880–1480)
            x0, d = i * (w + 4), ImageDraw.Draw(sheet)
            yb, yc, xc = int(h * 1480 / 1920), int(h * 880 / 1920), x0 + int(w * 900 / 1080)
            d.line([(x0, yb), (x0 + w, yb)], fill=(255, 70, 70), width=1)
            d.rectangle([xc, yc, x0 + w - 1, yb], outline=(255, 70, 70), width=1)
        ImageDraw.Draw(sheet).text((i * (w + 4) + 6, h - 16), f"{times[k + i]:.2f}s", fill=(255, 220, 0))
    out = os.path.join(proj, "build", f"preview-{times[k]:06.2f}s.jpg")
    sheet.save(out, quality=86)
    print(out)
for f in files:
    os.remove(f)
