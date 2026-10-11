"""Create a video project from narration audio: copy the engine in, clean up the audio,
transcribe it with word timings, and print the timed transcript to storyboard from.

    new_project.py narration.mp3 [more.mp3 …] [--dir DIR] [--model medium] [--language en] [--turns "…"] [--tail 0.9]

--tail is the silence kept after the last word (seconds). The default suits a video that ends on its last line; give
an end card with a call to action time to be read with --tail 2.4.

Several files = several voices (A, B, … in the order given). By default they are simply joined.
If they are the two halves of a conversation, interleave them with --turns: a list of
VOICE:start-end spans in each file's own seconds, in speaking order, e.g.
    --turns "A:0-4.69 B:0-5.72 A:4.69-9.07 B:5.72-end"
(the first run prints each file's sentences with suggested cut points in the pauses).
The voice is never re-synthesised — only level-matched, trimmed of dead air and cut in silences.
"""
import argparse, json, os, re, shutil, subprocess, sys
import numpy as np

SKILL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR, FPS = 48000, 30
LEAD, TAIL, JOIN = 0.30, 0.90, 0.35
TARGET_LUFS = -17.0      # mono voice; lands around -14 LUFS in the final stereo mix


def decode(path, sr):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def lufs(x):
    p = subprocess.run(["ffmpeg", "-hide_banner", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "ebur128", "-f", "null", "-"],
                       input=x.astype(np.float32).tobytes(), capture_output=True)
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", p.stderr.decode())
    return float(m[-1]) if m else -23.0


def trim_silence(x):
    """Drop dead air before the first word and after the last one (speech itself is untouched)."""
    win = int(0.02 * SR)
    lvl = np.sqrt(np.convolve(x ** 2, np.ones(win) / win, mode="same"))
    loud = np.where(lvl > max(0.004, 0.03 * lvl.max()))[0]
    if not len(loud):
        return x, 0.0
    a, b = max(0, loud[0] - int(0.06 * SR)), min(len(x), loud[-1] + int(0.25 * SR))
    return x[a:b], a / SR


def refine(words, x):
    """Speech-to-text word times can drift, especially on the first word after a pause. Snap them
    to the audio itself: find the stretches where someone is actually speaking, pull each
    stretch's first word back to its true onset, and re-home words that were placed in silence."""
    win = int(0.02 * SR)
    lvl = np.sqrt(np.convolve(x ** 2, np.ones(win) / win, mode="same"))[::win]
    on = lvl > max(0.004, 0.06 * np.percentile(lvl, 95))
    isl, i = [], 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j]:
                j += 1
            if isl and i * 0.02 - isl[-1][1] < 0.16:
                isl[-1][1] = j * 0.02
            else:
                isl.append([i * 0.02, j * 0.02])
            i = j
        else:
            i += 1
    isl = [k for k in isl if k[1] - k[0] > 0.08]
    if not isl:
        return words
    home = lambda w: next((n for n, (a, b) in enumerate(isl) if min(w["e"], b) - max(w["s"], a) > 0.3 * max(0.05, w["e"] - w["s"])), None)
    homes = [home(w) for w in words]
    used = set(h for h in homes if h is not None)
    for n, w in enumerate(words):                      # words transcribed into dead air → nearest unused spoken stretch
        if homes[n] is None:
            lo = words[n - 1]["e"] if n else 0
            hi = next((words[m]["s"] for m in range(n + 1, len(words)) if homes[m] is not None), 1e9)
            free = [k for k in range(len(isl)) if k not in used and isl[k][1] > lo - 0.3 and isl[k][0] < hi + 0.3]
            if free:
                k = min(free, key=lambda k: abs(isl[k][0] - w["s"]))
                w["s"], w["e"] = isl[k][0] + 0.02, isl[k][1]
                homes[n] = k
                used.add(k)
    seen = set()
    for n, w in enumerate(words):                      # first word of each spoken stretch starts where the sound starts
        k = homes[n]
        if k is not None and k not in seen:
            seen.add(k)
            if abs(w["s"] - isl[k][0]) < 0.4:
                w["s"] = isl[k][0] + 0.02
        w["e"] = max(w["e"], w["s"] + 0.05)
    return words


def sentences(words, speaker, start_index):
    """Group timed words into sentence-sized beats (ends at . ! ? or after ~12 s)."""
    out, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r"[.!?…।]$", w["w"]) or w["e"] - cur[0]["s"] > 12:
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return [{"id": f"S{start_index + i + 1}", "speaker": speaker, "start": c[0]["s"], "end": c[-1]["e"],
             "text": " ".join(w["w"] for w in c), "words": c} for i, c in enumerate(out)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("audio", nargs="+")
    ap.add_argument("--dir")
    ap.add_argument("--model", default=os.environ.get("PENCIL_WHISPER_MODEL", "medium"))
    ap.add_argument("--language")
    ap.add_argument("--turns")
    ap.add_argument("--tail", type=float, default=TAIL)
    a = ap.parse_args()
    for f in a.audio:
        if not os.path.isfile(f):
            sys.exit(f"audio file not found: {f}")
    stem = re.sub(r"[^A-Za-z0-9_-]+", "-", os.path.splitext(os.path.basename(a.audio[0]))[0]).strip("-") or "video"
    proj = os.path.abspath(a.dir or os.path.join(os.path.dirname(os.path.abspath(a.audio[0])), stem + "-video"))
    src, build = os.path.join(proj, "src"), os.path.join(proj, "build")
    os.makedirs(build, exist_ok=True)
    # engine files are copied in so the project renders on its own; an existing storyboard is kept
    kept = {}
    for name in ("scenes.js", "thumb.config.js"):
        if os.path.exists(os.path.join(src, name)):
            kept[name] = open(os.path.join(src, name)).read()
    shutil.copytree(os.path.join(SKILL, "assets", "engine"), src, dirs_exist_ok=True)
    for name, text in kept.items():
        open(os.path.join(src, name), "w").write(text)
    cfg = os.path.join(src, "thumb.config.js")
    if not os.path.exists(cfg):
        shutil.copy(os.path.join(SKILL, "assets", "templates", "thumb.config.js"), cfg)

    from faster_whisper import WhisperModel
    print(f"transcribing with whisper '{a.model}' (first run downloads the model)…", flush=True)
    model = WhisperModel(a.model, device="cpu", compute_type="int8")

    # each file: trim dead air, level, transcribe with word times (in that file's own seconds)
    files, lang = [], None
    for path in a.audio:
        x, _ = trim_silence(decode(path, SR))
        x = x * 10 ** (np.clip(TARGET_LUFS - lufs(x), -14, 20) / 20)      # level only; no other processing
        x16 = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-f", "f32le", "-ar", "16000", "-"],
                             input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
        segs, info = model.transcribe(np.frombuffer(x16, dtype=np.float32), word_timestamps=True, language=a.language, beam_size=5)
        lang = lang or info.language
        files.append((x, refine([{"w": w.word.strip(), "s": w.start, "e": w.end} for s in segs for w in (s.words or []) if w.word.strip()], x)))

    # speaking order: whole files one after another, or the spans given with --turns
    if a.turns:
        plan = []
        for item in a.turns.replace(",", " ").split():
            m = re.fullmatch(r"([A-Za-z]):([\d.]+)-([\d.]+|end)", item)
            if not m or ord(m.group(1).upper()) - 65 >= len(files):
                sys.exit(f"bad --turns item: {item}")
            i = ord(m.group(1).upper()) - 65
            plan.append((i, float(m.group(2)), len(files[i][0]) / SR if m.group(3) == "end" else float(m.group(3))))
    else:
        plan = [(i, 0.0, len(x) / SR) for i, (x, _) in enumerate(files)]

    pieces, segments, t = [np.zeros(int(LEAD * SR))], [], LEAD
    fade = int(0.008 * SR)
    for n, (i, t0, t1) in enumerate(plan):
        x, words = files[i]
        chunk = x[int(t0 * SR):int(t1 * SR)].copy()
        if len(chunk) > 2 * fade:
            chunk[:fade] *= np.linspace(0, 1, fade)
            chunk[-fade:] *= np.linspace(1, 0, fade)
        mine = [{"w": w["w"], "s": round(w["s"] - t0 + t, 2), "e": round(w["e"] - t0 + t, 2)} for w in words if t0 <= (w["s"] + w["e"]) / 2 < t1]
        segments += sentences(mine, chr(65 + i), len(segments))
        pieces.append(chunk)
        t += len(chunk) / SR
        if not a.turns and n < len(plan) - 1:
            pieces.append(np.zeros(int(JOIN * SR)))
            t += JOIN
    pieces.append(np.zeros(int(a.tail * SR)))
    voice = np.concatenate(pieces)
    if not segments:
        sys.exit("no speech found in the audio — nothing to storyboard")
    frames = int(round(len(voice) / SR * FPS))
    voice = voice[:int(frames / FPS * SR)] if len(voice) > frames / FPS * SR else np.pad(voice, (0, int(frames / FPS * SR) - len(voice)))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-af", "alimiter=limit=0.89:attack=3:release=60:level=disabled", "-c:a", "pcm_s16le", os.path.join(build, "dialogue.wav")],
                   input=voice.astype(np.float32).tobytes(), check=True)

    hop = SR / FPS
    rms = np.array([np.sqrt(np.mean(voice[int(i * hop):int((i + 1) * hop)] ** 2) + 1e-12) for i in range(frames)])
    env = np.clip(rms / np.percentile(rms[rms > 1e-4], 85), 0, 1) ** 0.7
    env[env < 0.12] = 0
    tl = {"fps": FPS, "duration": round(frames / FPS, 3), "frames": frames, "language": lang, "segments": segments,
          "env": [round(float(v), 2) for v in env]}
    with open(os.path.join(src, "timeline.js"), "w") as f:
        f.write("window.TIMELINE = " + json.dumps(tl, ensure_ascii=False) + ";\n")

    lines = [f"PROJECT   {proj}", f"DURATION  {tl['duration']} s  ({frames} frames at {FPS} fps)   LANGUAGE {lang}", ""]
    prev_end = 0
    for s in segments:
        if s["start"] - prev_end > 0.6:
            lines.append(f"      … pause {s['start'] - prev_end:.1f} s …")
        lines.append(f"{s['id']:<4} {s['start']:6.2f} – {s['end']:6.2f}   {s['text']}")
        lines.append("       " + "  ".join(f"{w['w']}@{w['s']}" for w in s["words"]))
        prev_end = s["end"]
    txt = "\n".join(lines)
    open(os.path.join(build, "transcript.txt"), "w").write(txt + "\n")
    print(txt)
    if len(files) > 1 and not a.turns:
        print("\nSeveral files were joined one after another. If they are really one conversation, re-run with --turns")
        print("in speaking order. Each file's sentences, in its own seconds, with a safe cut point in the pause after each:")
        for i, (x, words) in enumerate(files):
            sents = sentences([dict(w) for w in words], chr(65 + i), 0)
            for k, sn in enumerate(sents):
                nxt = sents[k + 1]["start"] if k + 1 < len(sents) else len(x) / SR
                cut = "end" if k + 1 == len(sents) else f"{(sn['end'] + nxt) / 2:.2f}"
                print(f"  {chr(65 + i)}  {sn['start']:6.2f} – {sn['end']:6.2f}  cut {cut:>6}   {sn['text']}")
    print(f"\nnext: write {os.path.join(src, 'scenes.js')}")
    if tl["duration"] > 90:
        print(f"note: {tl['duration']:.0f} s is long for a Short (most platforms favour under 60 s); rendering takes roughly 6× real time.")


if __name__ == "__main__":
    main()
