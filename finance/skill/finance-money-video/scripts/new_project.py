"""Set up a finance video project: copy the engine in, lay in the narration untouched, transcribe it
with word timings, correct the words against the script, and print the timed transcript.

    new_project.py <name> [--audio input/<name>.mp3] [--script input/<name>.txt] [--landscape] [--draft]

<name>      project name → finance/processing/<name>/ ; output goes to finance/output/<name>/
--audio     defaults to finance/input/<name>.(mp3|wav|m4a|aac|flac|ogg)
--script    defaults to finance/input/<name>.txt (used to fix spellings / punctuation from speech-to-text)
--draft     no audio yet: time the script at --wpm with silent narration, so the storyboard can be
            written and previewed now. Run `fv new <name>` again when the audio arrives; scenes.js is kept
            and every T()/Wd() lookup re-times itself to the real voice.
The voice is never re-synthesised, sped up, trimmed, EQ'd or levelled — only converted to 48 kHz mono
with a short silent tail added after the last word.
"""
import argparse, difflib, glob, json, os, re, shutil, subprocess, sys
import numpy as np

SKILL = os.environ.get("HV_SKILL") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WS = os.environ.get("HV_WS") or os.path.dirname(os.path.dirname(SKILL))
SR, FPS = 48000, 30


def decode(path, sr=SR):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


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


def sentences(words):
    """Group timed words into sentences (ends at . ! ? … or after ~12 s)."""
    out, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r"[.!?…]['\"”’]?$", w["w"]) or w["e"] - cur[0]["s"] > 12:
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return [{"id": f"S{i + 1}", "start": c[0]["s"], "end": c[-1]["e"], "text": " ".join(w["w"] for w in c), "words": c}
            for i, c in enumerate(out)]


norm = lambda s: re.sub(r"[^a-z0-9%]", "", s.lower().replace("’", "'").replace("'", ""))


def script_tokens(text):
    text = text.replace("—", " — ").replace("–", " – ")
    return [t for t in text.split() if norm(t) or t in ("—", "–", "…")]


def align_to_script(words, script):
    """Speech-to-text gets names and punctuation wrong. Take the script's spelling + punctuation for every
    word that lines up; report script words that were not heard."""
    toks = [t for t in script_tokens(script) if norm(t)]
    a, b = [norm(w["w"]) for w in words], [norm(t) for t in toks]
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    fixed, missing = 0, []
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "equal" or (op == "replace" and i2 - i1 == j2 - j1):
            for k in range(i2 - i1):
                if words[i1 + k]["w"] != toks[j1 + k]:
                    fixed += op == "replace"
                words[i1 + k]["w"] = toks[j1 + k]
        elif op in ("delete", "replace"):
            pass
        if op in ("insert", "replace") and (j2 - j1) != (i2 - i1):
            missing.append(" ".join(toks[j1:j2]))
    return words, fixed, missing


def draft_words(script, wpm):
    """Estimated timings for a script with no audio yet (roughly natural pacing at the given wpm)."""
    toks = [t for t in script_tokens(script) if norm(t)]
    raw = [0.12 + 0.05 * len(norm(t)) for t in toks]
    scale = (len(toks) * 60 / wpm) / sum(raw)
    words, t = [], 0.25
    para_ends = set(np.cumsum([sum(1 for x in script_tokens(p) if norm(x)) for p in re.split(r"\n\s*\n", script.strip())]) - 1)
    for i, (tok, d) in enumerate(zip(toks, raw)):
        d *= scale
        words.append({"w": tok, "s": round(t, 2), "e": round(t + d, 2)})
        t += d + 0.04
        if i in para_ends:
            t += 0.45
        elif re.search(r"[.!?]$", tok):
            t += 0.3
        elif re.search(r"(…|\.\.\.)$", tok):
            t += 0.45
        elif re.search(r"[,;:—]$", tok):
            t += 0.12
    return words


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("name")
    ap.add_argument("--audio")
    ap.add_argument("--script")
    ap.add_argument("--landscape", action="store_true", help="16:9 long-form (1920×1080 layout) instead of a 9:16 Short")
    ap.add_argument("--draft", action="store_true")
    ap.add_argument("--wpm", type=float, default=165)
    ap.add_argument("--tail", type=float, default=0.8, help="silence added after the last word (s)")
    ap.add_argument("--model", default=os.environ.get("HV_WHISPER_MODEL", "medium"))
    ap.add_argument("--language", default="en")
    a = ap.parse_args()
    name = re.sub(r"[^A-Za-z0-9_-]+", "-", a.name).strip("-")
    inp = os.path.join(WS, "input")
    audio = a.audio or next((f for f in sorted(glob.glob(os.path.join(inp, name + ".*"))) if f.lower().endswith((".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg"))), None)
    spath = a.script or os.path.join(inp, name + ".txt")
    script = open(spath, encoding="utf-8").read() if os.path.isfile(spath) else None
    if not audio and not a.draft:
        sys.exit(f"no narration found: put the audio at {inp}/{name}.mp3 (or pass --audio).\n"
                 f"To storyboard before the audio exists, use --draft (needs {inp}/{name}.txt).")
    if a.draft and not script:
        sys.exit(f"--draft needs the script at {spath}")

    proj = os.path.join(WS, "processing", name)
    src, build = os.path.join(proj, "src"), os.path.join(proj, "build")
    os.makedirs(build, exist_ok=True)
    os.makedirs(os.path.join(WS, "output", name), exist_ok=True)
    keep = os.path.join(src, "scenes.js")
    saved = open(keep).read() if os.path.exists(keep) else None
    shutil.copytree(os.path.join(SKILL, "assets", "engine"), src, dirs_exist_ok=True)
    if saved is not None:
        open(keep, "w").write(saved)
    elif not os.path.exists(keep):
        shutil.copy(os.path.join(SKILL, "assets", "templates", "scenes.js"), keep)
    if script:
        open(os.path.join(proj, "script.txt"), "w", encoding="utf-8").write(script)

    W, H = (1920, 1080) if a.landscape else (1080, 1920)
    notes = []
    if a.draft and not audio:
        words = draft_words(script, a.wpm)
        dur = words[-1]["e"] + a.tail
        voice = np.zeros(int(dur * SR))
        notes.append(f"DRAFT timing at {a.wpm:.0f} wpm with silent narration — rerun `fv new {name}` once input/{name}.mp3 exists")
        lang = "en"
    else:
        x = decode(audio)
        from faster_whisper import WhisperModel
        print(f"transcribing {os.path.basename(audio)} with whisper '{a.model}'…", flush=True)
        model = WhisperModel(a.model, device="cpu", compute_type="int8")
        x16 = subprocess.run(["ffmpeg", "-v", "error", "-i", audio, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout
        segs, info = model.transcribe(np.frombuffer(x16, dtype=np.float32), word_timestamps=True, language=a.language, beam_size=5)
        # (no initial_prompt: priming whisper with the script made it skip 25 s of speech; the script
        #  alignment below fixes spellings instead)
        lang = info.language
        words = refine([{"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)} for s in segs for w in (s.words or []) if w.word.strip()], x)
        if not words:
            sys.exit("no speech found in the audio — nothing to storyboard")
        if script:
            words, fixed, missing = align_to_script(words, script)
            notes.append(f"script alignment: {fixed} misheard word(s) corrected from {os.path.relpath(spath, WS)}")
            for m in missing:
                notes.append(f"  not heard in the audio (check the read): \"{m}\"")
        voice = np.concatenate([x, np.zeros(int(a.tail * SR))])
        dur = len(voice) / SR
        pace = len(words) / max(1e-3, (words[-1]["e"] - words[0]["s"]) / 60)
        notes.append(f"pace {pace:.0f} wpm (left exactly as recorded)")
    frames = int(round(dur * FPS))
    n = int(round(frames / FPS * SR))
    voice = voice[:n] if len(voice) >= n else np.pad(voice, (0, n - len(voice)))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s24le", os.path.join(build, "dialogue.wav")],
                   input=voice.astype(np.float32).tobytes(), check=True)

    hop = SR / FPS
    rms = np.array([np.sqrt(np.mean(voice[int(i * hop):int((i + 1) * hop)] ** 2) + 1e-12) for i in range(frames)])
    loud = rms[rms > 1e-4]
    env = np.clip(rms / np.percentile(loud, 85), 0, 1) ** 0.7 if len(loud) else np.zeros(frames)
    env[env < 0.12] = 0
    segments = sentences(words)
    tl = {"fps": FPS, "width": W, "height": H, "duration": round(frames / FPS, 3), "frames": frames, "language": lang,
          "draft": bool(a.draft and not audio), "segments": segments, "env": [round(float(v), 2) for v in env]}
    with open(os.path.join(src, "timeline.js"), "w") as f:
        f.write("window.TIMELINE = " + json.dumps(tl, ensure_ascii=False) + ";\n")

    lines = [f"PROJECT   {proj}", f"FORMAT    {W}x{H} layout (rendered 2x = {2 * W}x{2 * H})   {tl['duration']} s, {frames} frames at {FPS} fps", *notes, ""]
    prev = 0
    for s in segments:
        if s["start"] - prev > 0.6:
            lines.append(f"      … pause {s['start'] - prev:.1f} s …")
        lines.append(f"{s['id']:<4} {s['start']:6.2f} – {s['end']:6.2f}   {s['text']}")
        lines.append("       " + "  ".join(f"{w['w']}@{w['s']}" for w in s["words"]))
        prev = s["end"]
    txt = "\n".join(lines)
    open(os.path.join(build, "transcript.txt"), "w").write(txt + "\n")
    print(txt)
    print(f"\nnext: write {keep}")
    if not a.landscape and tl["duration"] > 60:
        print(f"note: {tl['duration']:.0f} s — YouTube Shorts allow up to 3 min, but this format works best under 60 s.")


if __name__ == "__main__":
    main()
