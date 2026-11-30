"""Look at the frame just after every cut and warn when the new card shows nothing but its background.

    cut_check.py <project> [--at 0.25]

Run by `cs check` after the storyboard builds. It renders one still per cut (`--at` s after the cut, default 0.25 s
≈ 7 frames) and measures how much is drawn on it: a plain card with only the watermark scores about 0.002, a card with
a headline, number or picture 0.03 and up. Below 0.008 the viewer is looking at an empty screen.
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image

args = [a for a in sys.argv[1:] if not a.startswith("--")]
proj = os.path.abspath(args[0])
at = float(sys.argv[sys.argv.index("--at") + 1]) if "--at" in sys.argv else 0.25
ev = json.load(open(os.path.join(proj, "build", "events.json")))
cuts = [c for c in ev.get("cuts", []) if c["t"] + at + 0.4 < ev["duration"]]
if not cuts:
    sys.exit(0)
# soft transitions (fade, leak, iris) are judged once they have finished
probe = lambda c: max(at, c.get("dur", 0) + 0.05) if c.get("in") in ("fade", "leak", "iris") else at
times = [round(c["t"] + probe(c), 3) for c in cuts]
r = subprocess.run(["node", "src/render.mjs", "--stills", ",".join(f"{t:.3f}" for t in times)], cwd=proj, capture_output=True, text=True)
if r.returncode:
    sys.exit("cut check: could not render stills\n" + r.stdout[-800:] + r.stderr[-1500:])
files = [l.strip() for l in r.stdout.splitlines() if l.strip().endswith(".png")]
for c, f in zip(cuts, files):
    when = probe(c)
    im = Image.open(f).convert("L")
    a = np.asarray(im.resize((im.width // 10, im.height // 10), Image.BOX), dtype=float)
    edges = np.maximum(np.abs(np.diff(a, axis=1))[:-1, :], np.abs(np.diff(a, axis=0))[:, :-1])
    drawn = float((edges > 10).mean())
    if drawn < 0.008:
        print(f"warning: empty opening: {when:.2f} s after the cut at {c['t']:.2f} s the card still shows almost nothing (its background, maybe one small word) — "
              f"put its picture, number or first word on the cut (t: c), or cut later")
    os.remove(f)
