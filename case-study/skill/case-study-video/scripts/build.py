"""Sound mix + full render + checks for a project.

    build.py <project> [--name my-video.mp4] [--scale 2] [--keep-frames]

--scale 2 (default) renders 4K: 2160 × 3840 for a Short, 3840 × 2160 long-form. --scale 1 renders 1080p (quicker,
for a draft). CS_SCALE in the environment sets the default.
"""
import argparse, json, os, shutil, subprocess, sys
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("project")
ap.add_argument("--name", default=None)
ap.add_argument("--keep-frames", action="store_true")
ap.add_argument("--scale", type=float, default=float(os.environ.get("CS_SCALE", 2)))
a = ap.parse_args()
proj = os.path.abspath(a.project)
name = a.name or os.path.basename(proj) + ".mp4"


def run(cmd):
    print("→", " ".join(cmd), flush=True)
    subprocess.run(cmd, cwd=proj, check=True)


run(["node", "src/render.mjs", "--events"])
run([sys.executable, "src/build_mix.py"])
run(["node", "src/render.mjs", "--audio", "mix.wav", "--name", name, "--scale", f"{a.scale:g}"])
if not a.keep_frames:
    shutil.rmtree(os.path.join(proj, "build", "frames"), ignore_errors=True)

out = os.path.join(proj, "build", name)
probe = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,nb_frames,duration:format=duration,size",
                                   "-of", "json", out], capture_output=True, text=True, check=True).stdout)
v = next(s for s in probe["streams"] if s["codec_type"] == "video")
au = next(s for s in probe["streams"] if s["codec_type"] == "audio")
ok = subprocess.run(["ffmpeg", "-v", "error", "-i", out, "-f", "null", "-"], capture_output=True, text=True)


def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", "48000", "-"], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(float)


voice, final = load(os.path.join(proj, "build", "dialogue.wav")), load(out)
i0 = int(np.argmax(np.abs(voice) > 0.05))
seg = voice[i0:i0 + 48000 * 3]
lo = max(0, i0 - 2400)
lag = (int(np.argmax(np.correlate(final[lo:i0 + len(seg) + 2400], seg, "valid"))) + lo - i0) / 48
print("\n==== result ====")
print(f"file      {out}")
print(f"video     {v['width']}x{v['height']}, {v['nb_frames']} frames, {float(probe['format']['duration']):.2f} s, {int(probe['format']['size']) / 1e6:.1f} MB")
print(f"audio     {float(au['duration']):.2f} s   narration source {len(voice) / 48000:.2f} s")
print(f"decode    {'clean' if ok.returncode == 0 and not ok.stderr.strip() else 'ERRORS: ' + ok.stderr[:300]}")
print(f"voice     offset vs prepared narration: {lag:.2f} ms (should be 0)")
