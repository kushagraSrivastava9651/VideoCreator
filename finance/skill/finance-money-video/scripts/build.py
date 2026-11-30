"""Sound mix + full render + checks.   build.py <project> [--scale 2] [--keep-frames]
Writes finance/output/<name>/<name>.mp4 (4K: 2160×3840 for a Short, 3840×2160 long-form)."""
import argparse, json, os, shutil, subprocess, sys
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("project")
ap.add_argument("--scale", type=int, default=2, help="2 = 4K (default, deliver this); 1 = 1080p draft")
ap.add_argument("--keep-frames", action="store_true")
a = ap.parse_args()
proj = os.path.abspath(a.project)
name = os.path.basename(proj)
WS = os.environ.get("HV_WS") or os.path.dirname(os.path.dirname(proj))
out = os.path.join(WS, "output", name, f"{name}.mp4" if a.scale >= 2 else f"{name}-draft-1080p.mp4")
tl = json.loads(open(os.path.join(proj, "src", "timeline.js")).read().replace("window.TIMELINE = ", "").rstrip().rstrip(";"))


def run(cmd):
    print("→", " ".join(cmd), flush=True)
    subprocess.run(cmd, cwd=proj, check=True)


run(["node", "src/render.mjs", "--events"])
run([sys.executable, "src/build_mix.py"])
run(["node", "src/render.mjs", "--audio", "mix.wav", "--out", out, "--scale", str(a.scale)])
if not a.keep_frames:
    shutil.rmtree(os.path.join(proj, "build", "frames"), ignore_errors=True)

probe = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,nb_frames,duration:format=duration,size",
                                   "-of", "json", out], capture_output=True, text=True, check=True).stdout)
v = next(s for s in probe["streams"] if s["codec_type"] == "video")
au = next(s for s in probe["streams"] if s["codec_type"] == "audio")
ok = subprocess.run(["ffmpeg", "-v", "error", "-i", out, "-f", "null", "-"], capture_output=True, text=True)


def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", "48000", "-"], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(float)


voice, final = load(os.path.join(proj, "build", "dialogue.wav")), load(out)
lag = "n/a (draft: silent narration)"
if np.abs(voice).max() > 0.05:
    i0 = int(np.argmax(np.abs(voice) > 0.05))
    seg = voice[i0:i0 + 48000 * 3]
    lo = max(0, i0 - 2400)
    lag = f"{(int(np.argmax(np.correlate(final[lo:i0 + len(seg) + 2400], seg, 'valid'))) + lo - i0) / 48:.2f} ms (should be 0)"
print("\n==== result ====")
print(f"file      {out}")
print(f"video     {v['width']}x{v['height']}, {v['nb_frames']} frames, {float(probe['format']['duration']):.2f} s, {int(probe['format']['size']) / 1e6:.1f} MB")
print(f"audio     {float(au['duration']):.2f} s   narration {len(voice) / 48000:.2f} s")
print(f"decode    {'clean' if ok.returncode == 0 and not ok.stderr.strip() else 'ERRORS: ' + ok.stderr[:300]}")
print(f"voice     offset vs narration: {lag}")
if tl.get("draft"):
    print("WARNING   this was built on DRAFT timing with silent narration — not for upload")
