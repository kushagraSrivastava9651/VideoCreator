"""One full-resolution still (4K) — for thumbnails or a poster frame.
    still.py <project> <t> [--as thumb] [--scale 2]   → finance/output/<name>/<as>.png"""
import argparse, os, shutil, subprocess, sys

ap = argparse.ArgumentParser()
ap.add_argument("project")
ap.add_argument("t", type=float)
ap.add_argument("--as", dest="as_", default=None)
ap.add_argument("--scale", type=int, default=2)
a = ap.parse_args()
proj = os.path.abspath(a.project)
name = os.path.basename(proj)
WS = os.environ.get("HV_WS") or os.path.dirname(os.path.dirname(proj))
r = subprocess.run(["node", "src/render.mjs", "--stills", f"{a.t:.2f}", "--scale", str(a.scale), "--still-dir", "stills-hi"], cwd=proj, capture_output=True, text=True)
if r.returncode:
    sys.exit(r.stdout[-1500:] + r.stderr[-3000:])
src = [l.strip() for l in r.stdout.splitlines() if l.strip().endswith(".png")][0]
dst = os.path.join(WS, "output", name, f"{a.as_ or f'still-{a.t:.2f}'}.png")
os.makedirs(os.path.dirname(dst), exist_ok=True)
shutil.move(src, dst)
print(dst)
