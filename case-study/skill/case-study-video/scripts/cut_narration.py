"""Remove a stretch of the narration (a wrong sign-off, a fluffed line) from a prepared project, keeping everything in
sync: the voice (build/dialogue.wav) and the word timeline (src/timeline.js) are cut together, later words move up.

    cut_narration.py <project> --from S --to S [--tail S]
    cut_narration.py <project> --sentence S121 [--tail 4.5]       the whole sentence, cut in the pauses around it

Each cut edge snaps to the quietest 20 ms within ±0.3 s, with a 30 ms crossfade, so no click and no clipped word.
--tail sets the time kept after the new last word (room for the outro card). Backups of both files are kept once
(dialogue.orig-cut.wav, timeline.orig-cut.js). Afterwards fix any scenes.js reference to the removed sentence(s)
and run cs check; the project's sentence ids stay as they were (S120 is still S120).
"""
import argparse, json, os, shutil, subprocess, sys
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("project")
ap.add_argument("--from", dest="a", type=float)
ap.add_argument("--to", dest="b", type=float)
ap.add_argument("--sentence")
ap.add_argument("--tail", type=float)
o = ap.parse_args()
proj = os.path.abspath(o.project)
wav, tlp = os.path.join(proj, "build", "dialogue.wav"), os.path.join(proj, "src", "timeline.js")
raw = open(tlp).read()
tl = json.loads(raw[raw.index("{"):raw.rindex("}") + 1])
segs = tl["segments"]
if o.sentence:
    k = next((i for i, s in enumerate(segs) if s["id"] == o.sentence), None)
    if k is None:
        sys.exit(f"no sentence {o.sentence}")
    lo_a, hi_a = (segs[k - 1]["end"], segs[k]["start"]) if k else (0.0, segs[k]["start"])
    lo_b, hi_b = (segs[k]["end"], segs[k + 1]["start"]) if k + 1 < len(segs) else (segs[k]["end"], segs[k]["end"] + 0.3)
    a, b = (lo_a + hi_a) / 2, (lo_b + hi_b) / 2
else:
    if o.a is None or o.b is None:
        sys.exit("give --from and --to, or --sentence")
    a, b = o.a, o.b
    lo_a, hi_a, lo_b, hi_b = a - 0.3, a + 0.3, b - 0.3, b + 0.3
SR = 48000
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, dtype=np.float32).copy()


def quiet(t, lo, hi):                                  # the quietest 20 ms between lo and hi (never inside a kept word)
    best, bt = 1e9, t
    for c in np.arange(max(0, lo), min(len(x) / SR - 0.02, hi - 0.02) + 1e-9, 0.01):
        seg = x[int(c * SR):int((c + 0.02) * SR)]
        e = float(np.sqrt((seg ** 2).mean())) if len(seg) else 1e9
        if e < best:
            best, bt = e, c
    return bt


a, b = quiet(a, lo_a, hi_a), min(quiet(b, lo_b, hi_b), len(x) / SR)
cut = b - a
for f, bak in ((wav, "dialogue.orig-cut.wav"), (tlp, "timeline.orig-cut.js")):
    dst = os.path.join(os.path.dirname(f), bak)
    if not os.path.exists(dst):
        shutil.copy(f, dst)
ia, ib, xf = int(a * SR), int(b * SR), int(0.03 * SR)
head, rest = x[:ia].copy(), x[ib:].copy()
if len(head) >= xf and len(rest) >= xf:
    ramp = np.linspace(0, 1, xf, dtype=np.float32)
    head[-xf:] = head[-xf:] * (1 - ramp) + rest[:xf] * ramp
    rest = rest[xf:]
y = np.concatenate([head, rest])

out, removed = [], []
for s in segs:
    ws = []
    for w in s["words"]:
        if w["s"] >= b - 0.01:
            ws.append({**w, "s": round(w["s"] - cut, 3), "e": round(w["e"] - cut, 3)})
        elif w["e"] <= a + 0.01:
            ws.append(w)
    if not ws:
        removed.append(s["id"]); continue
    out.append({**s, "words": ws, "start": ws[0]["s"], "end": ws[-1]["e"]})
last = max(s["end"] for s in out)
dur = (last + o.tail) if o.tail is not None else len(y) / SR
n = int(round(dur * SR))
y = np.concatenate([y, np.zeros(max(0, n - len(y)), np.float32)])[:n]
fps = tl["fps"]
env = tl.get("env") or []
fa, fb = int(a * fps), int(b * fps)
env = (env[:fa] + env[fb:])[:int(round(dur * fps))]
env += [0.0] * (int(round(dur * fps)) - len(env))
tl.update({"segments": out, "duration": round(dur, 3), "frames": int(round(dur * fps)), "env": env})
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", wav], input=y.tobytes(), check=True)
open(tlp, "w").write("window.TIMELINE = " + json.dumps(tl) + ";\n")
print(f"cut       {a:.2f}–{b:.2f} s ({cut:.2f} s) · removed {', '.join(removed) or 'no whole sentence'} · new length {dur:.2f} s")
print("next      fix scenes.js references to the removed sentence(s) (seg / T / S / E), then cs check")
