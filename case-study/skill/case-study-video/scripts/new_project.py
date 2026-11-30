"""(case-study-video) Create a video project from narration audio: copy the engine in, clean up the audio,
transcribe it with word timings, and print the timed transcript to storyboard from.

    new_project.py narration.mp3 [more.mp3 …] [--dir DIR] [--model medium] [--language en] [--turns "…"] [--tail 2.2]
                   [--voice polish|raw] [--pace 1 | --wpm 170] [--gap 0]

--tail is the time kept after the last word (seconds). The default 2.2 leaves room for the DhanHelp end card.

The voice is prepared for a phone speaker before it is transcribed, so every word time already matches it:
  --voice polish   (default) clean-up EQ (rumble cut, less boxiness, presence and air), de-essing and gentle
                   compression, so the words sit forward and even over the music
  --pace 1         tempo, pitch unchanged (default: as recorded; keep it within 0.95 – 1.12)
  --wpm 170        instead of --pace: speed the voice up (×1.00–1.12, pitch unchanged) until the script reads at about
                   this many words a minute, measured after the pauses are tightened (needs the script; one voice file)
  --gap 0          any pause longer than this is tightened to it (default 0: keep every natural pause)
  --voice raw      none of the three: the recording exactly as it is, only trimmed and level-matched

Several files = several voices (A, B, … in the order given). By default they are simply joined.
If they are the two halves of a conversation, interleave them with --turns: a list of
VOICE:start-end spans in each file's own seconds, in speaking order, e.g.
    --turns "A:0-4.69 B:0-5.72 A:4.69-9.07 B:5.72-end"
(the first run prints each file's sentences with suggested cut points in the pauses).
The voice is never re-synthesised: every word is the speaker's own — filtered, retimed as a whole and cut in silences.
"""
import argparse, json, os, re, shutil, subprocess, sys
import numpy as np

SKILL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR, FPS = 48000, 30
LEAD, TAIL, JOIN = 0.30, 0.90, 0.35
TARGET_LUFS = -17.0      # mono voice; lands around -14 LUFS in the final stereo mix
# voice polish: subtle on purpose — it should sound like a better microphone, not like an effect
POLISH = ",".join([
    "highpass=f=75",                         # rumble, desk thumps, plosive boom
    "lowshelf=f=160:g=1",                    # a little warmth
    "equalizer=f=330:t=q:w=1.1:g=-2.5",      # less boxy / muddy
    "equalizer=f=3300:t=q:w=0.9:g=2.5",      # presence: consonants cut through the music on a phone
    "highshelf=f=9500:g=2",                  # air
    "deesser=i=0.4",                         # tame the s-sounds the presence lift brings up
    "acompressor=threshold=0.089:ratio=2.6:attack=6:release=140:knee=4",   # −21 dB, evens out the read
])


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


def polish(x, pace, mode):
    """The polish chain (and the tempo) through ffmpeg; mode 'raw' returns the recording as it is."""
    if mode == "raw":
        return x
    chain = POLISH + (f",atempo={pace:.4f}" if abs(pace - 1) > 1e-3 else "")
    out = subprocess.run(["ffmpeg", "-v", "error", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", chain, "-f", "f64le", "-"],
                         input=x.astype(np.float64).tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.float64).copy()


def tempo(x, f):
    """Speed the voice up by f with pitch unchanged (ffmpeg atempo)."""
    if abs(f - 1) < 1e-3:
        return x
    out = subprocess.run(["ffmpeg", "-v", "error", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"atempo={f:.4f}", "-f", "f64le", "-"],
                         input=x.astype(np.float64).tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.float64).copy()


def tighten(x, gap):
    """Shorten every pause longer than `gap` seconds to `gap`: the cut is made in the middle of the silence, half the
    kept pause stays on each side (so breaths and word tails are untouched), and the join is a 15 ms crossfade.
    Returns the audio, how many pauses were shortened and the seconds saved."""
    if gap <= 0:
        return x, 0, 0.0
    win = int(0.02 * SR)
    lvl = np.sqrt(np.convolve(x ** 2, np.ones(win) / win, mode="same"))[::win]
    quiet = lvl < max(0.004, 0.05 * np.percentile(lvl, 95))
    cuts, i = [], 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]:
                j += 1
            if i > 0 and j < len(quiet) and (j - i) * 0.02 > gap:
                cuts.append((i * win + int(gap / 2 * SR), j * win - int(gap / 2 * SR)))
            i = j
        else:
            i += 1
    if not cuts:
        return x, 0, 0.0
    xf = int(0.015 * SR)
    ramp = np.linspace(0, 1, xf)
    out, prev = [], 0
    for a, b in cuts:
        out.append(x[prev:a])
        prev = b
    out.append(x[prev:])
    y = out[0]
    for piece in out[1:]:
        k = min(xf, len(y), len(piece))
        y = np.concatenate([y[:len(y) - k], y[len(y) - k:] * ramp[::-1][-k:] + piece[:k] * ramp[:k], piece[k:]])
    return y, len(cuts), (len(x) - len(y)) / SR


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


# ── the script, when there is one: it spells the names, and shows what the transcriber dropped ──────────────────
NUMWORDS = set("""zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen
seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand lakh lakhs crore crores
million millions billion billions trillion percent per cent point and a an the""".split())


def script_words(text):
    """The spoken words of a script: [ON-SCREEN …] notes, [HOOK]-style labels and markdown dropped."""
    text = re.sub(r"\[[^\]]*\]", " ", text)
    text = "\n".join(l for l in text.splitlines() if not re.match(r"\s*(#|>|\||[-*•]\s*\w+\s*:)", l))
    text = re.sub(r"\b[B-HJ-Z] (?:[A-Z] ){0,4}[A-Z]\b", lambda m: m.group(0).replace(" ", ""), text)   # 'U B S' (spaced for the voice) = UBS
    return re.findall(r"[A-Za-z0-9][A-Za-z0-9'’.,%-]*", text)


def hotwords(words):
    """Names, brands and acronyms from the script (never whole lines: priming with full sentences hides mistakes)."""
    out, seen, start = [], set(), True
    for w in words:
        core = w.strip(".,%'’-")
        if core and (core.isupper() and len(core) > 1 or (core[0].isupper() and not start) or re.search(r"[a-z][A-Z]", core)):
            if core.lower() not in seen and core.lower() not in NUMWORDS:
                seen.add(core.lower()); out.append(core)
        start = w.endswith((".", "?", "!"))
    return " ".join(out[:60])


def norm_tokens(words):
    """Lower case, digits and punctuation out, number words dropped: '8,000' and 'eight thousand' both vanish."""
    out = []
    for i, w in enumerate(words):
        for part in re.split(r"[-–]", w):
            k = re.sub(r"[^a-z']", "", part.lower().replace("’", "'"))
            if k and k not in NUMWORDS:
                out.append((k, i))
    return out


def compare_script(script, segments, names=""):
    """Spoken stretches of the script the transcript lacks (≥ 3 words), and names heard differently."""
    import difflib
    sw = norm_tokens(script)
    tw_raw = [(w, s) for s in segments for w in s["words"]]
    tw = norm_tokens([w["w"] for w, _ in tw_raw])
    a, b = [k for k, _ in sw], [k for k, _ in tw]
    raw = lambda lo, hi: " ".join(script[sw[lo][1]:sw[hi - 1][1] + 1])
    where = lambda j: tw_raw[tw[min(j, len(tw) - 1)][1]] if tw else None
    missing, heard = [], []
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == "delete" and i2 - i1 >= 3 or op == "replace" and i2 - i1 >= 3 and j2 - j1 <= 1:
            w = where(j1)
            missing.append(f"  near {w[1]['id']} {w[0]['s']:.2f} s:  \"{raw(i1, i2)}\"" if w else f"  \"{raw(i1, i2)}\"")
        elif op == "replace" and i2 - i1 <= 3 and j2 - j1 <= 3:
            said = " ".join(script[sw[i1][1]:sw[i2 - 1][1] + 1]).strip(".,")
            got = " ".join(tw_raw[tw[j][1]][0]["w"] for j in range(j1, j2)).strip(".,")
            if re.sub(r"[^a-z]", "", said.lower()) != re.sub(r"[^a-z]", "", got.lower()) and {re.sub(r"[^a-z]", "", x.lower()) for x in said.split()} & {re.sub(r"[^a-z]", "", x.lower()) for x in names.split()}:
                w = where(j1)
                heard.append(f"  {w[1]['id']} {w[0]['s']:.2f} s:  heard \"{got}\" — the script says \"{said}\"")
    return missing, heard


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("audio", nargs="+")
    ap.add_argument("--dir")
    ap.add_argument("--model", default=os.environ.get("PENCIL_WHISPER_MODEL", "medium"))
    ap.add_argument("--language")
    ap.add_argument("--turns")
    ap.add_argument("--tail", type=float, default=2.2)          # room for the end card
    ap.add_argument("--voice", choices=["polish", "raw"], default="polish")
    ap.add_argument("--pace", type=float, default=1.0)
    ap.add_argument("--wpm", type=float, help="target words a minute (speeds the voice up ×1.00–1.12 to reach it)")
    ap.add_argument("--gap", type=float, default=0)
    ap.add_argument("--script", help="the narration's script (input/<name>.txt): spells names right, lists dropped words")
    a = ap.parse_args()
    if not 0.9 <= a.pace <= 1.15:
        sys.exit(f"--pace {a.pace}: keep it between 0.9 and 1.15 — further than that the voice stops sounding natural")
    for f in a.audio:
        if not os.path.isfile(f):
            sys.exit(f"audio file not found: {f}")
    stem = re.sub(r"[^A-Za-z0-9_-]+", "-", os.path.splitext(os.path.basename(a.audio[0]))[0]).strip("-") or "video"
    proj = os.path.abspath(a.dir or os.path.join(os.path.dirname(os.path.abspath(a.audio[0])), stem + "-video"))
    src, build = os.path.join(proj, "src"), os.path.join(proj, "build")
    os.makedirs(build, exist_ok=True)
    # engine files are copied in so the project renders on its own; an existing storyboard is kept
    kept = {}
    for name in ("scenes.js",):
        if os.path.exists(os.path.join(src, name)):
            kept[name] = open(os.path.join(src, name)).read()
    shutil.copytree(os.path.join(SKILL, "assets", "engine"), src, dirs_exist_ok=True)
    for name, text in kept.items():
        open(os.path.join(src, name), "w").write(text)
    os.makedirs(os.path.join(src, "assets", "photos"), exist_ok=True)   # cut-outs from `cs photo` (kept across re-runs)

    script = script_words(open(a.script, encoding="utf-8").read()) if a.script else []
    hints = hotwords(script) or None
    from faster_whisper import WhisperModel
    print(f"transcribing with whisper '{a.model}' (first run downloads the model)…", flush=True)
    model = WhisperModel(a.model, device="cpu", compute_type="int8")

    # each file: trim dead air, polish and pace, tighten long pauses, level, then transcribe with word times (in that
    # file's own seconds, after all of this — so --turns times refer to the prepared audio the first run prints)
    files, lang = [], None
    for path in a.audio:
        x, _ = trim_silence(decode(path, SR))
        before = len(x) / SR
        x = polish(x, a.pace, a.voice)
        x, n_cut, saved = tighten(x, 0 if a.voice == "raw" else a.gap)
        pace = a.pace
        if a.wpm and script and len(a.audio) == 1 and a.voice != "raw":
            now = len(script) / (len(x) / SR / 60)
            f = float(np.clip(a.wpm / now, 1.0, 1.12))
            x = tempo(x, f)
            pace = a.pace * f
            print(f"pace  {len(script)} script words: {now:.0f} wpm → ×{f:.3f} → {now * f:.0f} wpm (target {a.wpm:g}"
                  + ("; capped at ×1.12 — tighten the script instead" if f >= 1.1199 and now * f < a.wpm - 3 else "") + ")", flush=True)
        elif a.wpm:
            print("pace  --wpm needs one voice file and its script (input/<name>.txt); left as recorded", flush=True)
        x = x * 10 ** (np.clip(TARGET_LUFS - lufs(x), -14, 20) / 20)
        what = "as recorded (raw)" if a.voice == "raw" else f"polished (EQ, de-ess, compression), pace ×{pace:.3g}, {n_cut} long pauses tightened"
        print(f"voice {os.path.basename(path)}: {what} — {before:.1f} s → {len(x) / SR:.1f} s", flush=True)
        x16 = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-f", "f32le", "-ar", "16000", "-"],
                             input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
        segs, info = model.transcribe(np.frombuffer(x16, dtype=np.float32), word_timestamps=True, language=a.language, beam_size=5, hotwords=hints)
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

    lines = [f"PROJECT   {proj}", f"DURATION  {tl['duration']} s  ({frames} frames at {FPS} fps)   LANGUAGE {lang}"]
    if segments:
        span = segments[-1]["end"] - segments[0]["start"]
        nw = len(script) if script else sum(len(s["words"]) for s in segments)
        rate = nw / (span / 60)
        goal = (175, 185) if span <= 90 else (165, 175)
        verdict = ("on pace" if rate <= goal[1] + 10 else "fast — if it sounds rushed, re-run with a looser --gap (0.2–0.25)") if rate >= goal[0] - 3 \
            else f"slow — re-run with --wpm {sum(goal) // 2} (or tighten the script)"
        lines.append(f"PACE      {nw} {'script words' if script else 'words'} in {span:.0f} s = {rate:.0f} wpm (target {goal[0]}–{goal[1]}): {verdict}")
    lines.append("")
    prev_end = 0
    for s in segments:
        if s["start"] - prev_end > 0.6:
            lines.append(f"      … pause {s['start'] - prev_end:.1f} s …")
        lines.append(f"{s['id']:<4} {s['start']:6.2f} – {s['end']:6.2f}   {s['text']}")
        lines.append("       " + "  ".join(f"{w['w']}@{w['s']}" for w in s["words"]))
        prev_end = s["end"]
    if script:
        missing, heard = compare_script(script, segments, hints or "")
        lines += ["", f"SCRIPT    {os.path.basename(a.script)} (names given to the transcriber: {len((hints or '').split())})"]
        if missing:
            lines += ["  In the script but not in the transcript — listen there: if the words are spoken, time them by hand",
                      "  (look up their neighbours); if the narrator skipped them, keep them off screen too:"] + missing[:30]
        if heard:
            lines += ["  Names heard differently — spell them as the script does on screen:"] + heard[:30]
        if not missing and not heard:
            lines.append("  the transcript follows the script")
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
        print(f"note: {tl['duration']:.0f} s — a long-form video (cs new … --landscape). For a Short, cut a 45–60 s stretch: cs new <audio> --name <x>-short --clip START-END")


if __name__ == "__main__":
    main()
