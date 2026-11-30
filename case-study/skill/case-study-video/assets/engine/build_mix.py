"""Voice + background music + sound effects → build/mix.wav

The voice track (build/dialogue.wav, already polished and paced by new_project.py) is laid in with one change:
the storyboard's stress cues (stress(), and every subtitle key word) lift or soften words by a few dB, so the read
rises and falls with the meaning. Music is ducked under it and effects are placed from build/events.json (written
by `node src/render.mjs --events`).

Music: if a file is present in <project>/music/ (e.g. a track the user downloaded from the
YouTube Audio Library) it is used. Otherwise an original backing track is synthesised here
from scratch, so there is no third-party recording or licence involved.
"""
import glob, json, os, re, subprocess, sys, zlib
import numpy as np
from scipy.signal import butter, lfilter, sosfilt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
MUSIC_LUFS = -23.0      # bed level before ducking (voice sits around -17)
DUCK_DB = -8.0          # extra dip while someone is speaking
rng = np.random.default_rng(11)


# ---------------------------------------------------------------- helpers
def env_exp(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, btype="low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, btype="high", fs=SR, output="sos"), x)


def noise(n):
    return rng.standard_normal(n)


def sweep(f0, f1, dur, curve=1.0):
    n = int(dur * SR)
    u = np.linspace(0, 1, n) ** curve
    return np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * u) / SR)


def fade(x, a=0.004, r=0.01):
    na, nr = min(len(x) // 2, int(a * SR)), min(len(x) // 2, int(r * SR))
    x = x.copy()
    x[:na] *= np.linspace(0, 1, na)
    x[-nr:] *= np.linspace(1, 0, nr)
    return x


def peaking(x, f0, gain_db, q=1.0):
    """RBJ peaking EQ."""
    a = 10 ** (gain_db / 40)
    w = 2 * np.pi * f0 / SR
    al = np.sin(w) / (2 * q)
    b = [1 + al * a, -2 * np.cos(w), 1 - al * a]
    den = [1 + al / a, -2 * np.cos(w), 1 - al / a]
    return lfilter(np.array(b) / den[0], np.array(den) / den[0], x, axis=0)


class Track:
    def __init__(self, dur):
        self.n = int(round(dur * SR))
        self.buf = np.zeros((self.n, 2))

    def add(self, x, t, gain=1.0, pan=0.0):
        i = int(round(t * SR))
        if i >= self.n or i + len(x) <= 0:
            return
        x = x[max(0, -i):self.n - i]
        i = max(0, i)
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        self.buf[i:i + len(x), 0] += x * gain * l * 1.414
        self.buf[i:i + len(x), 1] += x * gain * r * 1.414


def lufs(x):
    p = subprocess.run(
        ["ffmpeg", "-hide_banner", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "ebur128", "-f", "null", "-"],
        input=x.astype(np.float32).tobytes(), capture_output=True)
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", p.stderr.decode())
    return float(m[-1])


# ---------------------------------------------------------------- music (original, synthesised)
PROGS = [  # (bass root, triad) per bar, all in C major / A minor before transposing
    [(45, [57, 60, 64]), (41, [53, 57, 60]), (38, [50, 53, 57]), (40, [52, 55, 59])],   # Am F Dm Em
]
ARP = [0, 1, 2, 1, 0, 2, 1, 2]
LEAD = [  # (beat within a 4-bar phrase, midi note, beats long)
    (0, 76, 1.5), (1.5, 79, 0.5), (2, 81, 2), (4, 79, 1.5), (5.5, 76, 0.5), (6, 77, 2),
    (8, 76, 1), (9, 79, 1), (10, 84, 2), (12, 83, 1.5), (13.5, 79, 0.5), (14, 74, 2),
]
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)


def plan_music(dur, cues, seed, tempos=(112, 116, 120, 124, 128), bpm=None):
    """Tempo, key and per-bar energy. Energy follows the storyboard's music(t, level) cues
    ('intro' | 'light' | 'full' | 'drop'); with no cues a sensible arc is used. The tempo comes from
    choose_grid() (the edit's accents on beats, drops on bar lines); without it, the first drop picks it."""
    r = np.random.default_rng(seed)
    drop = next((c["t"] for c in cues if c["level"] == "drop"), None)
    tempos = list(tempos)
    if bpm is None:
        bpm = min(tempos, key=lambda b: abs(drop / (240 / b) - round(drop / (240 / b)))) if drop else int(r.choice(tempos[:4]))
    bar = 240 / bpm
    n = int(np.ceil(dur / bar))
    if not cues:
        cues = [{"t": 0, "level": "intro"}, {"t": 2 * bar, "level": "light"}, {"t": 0.38 * dur, "level": "full"},
                {"t": max(0.72 * dur, dur - 5 * bar), "level": "drop"}]
    marks = sorted((int(round(c["t"] / bar)), c["level"]) for c in cues)
    levels, cur = [], "intro"
    for b in range(n):
        for mb, lv in marks:
            if mb == b:
                cur = lv
        levels.append(cur)
    for b in range(1, n):
        if levels[b] == "drop" and levels[b - 1] not in ("drop", "build", "intro"):
            levels[b - 1] = "build"
    return bpm, levels, int(r.integers(-3, 3)), PROGS[int(r.integers(len(PROGS)))]


def pluck(m, dur=0.5, bright=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = mtof(m)
    x = np.zeros(n)
    for k in range(1, 11):
        if f * k > 9000:
            break
        x += np.sin(2 * np.pi * f * k * t + k) / k * np.exp(-t * (5 + 3.2 * k / bright))
    return fade(x, 0.002, 0.02)


def pad(notes, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for m in notes:
        for det, ch in ((-0.06, 0), (0.07, 1), (0.0, 0), (0.0, 1)):
            f = mtof(m + det)
            out[:, ch] += np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.15 * np.sin(6 * np.pi * f * t)
    e = np.minimum(1, t / 0.5) * np.minimum(1, (dur - t) / 0.4)
    return out * e[:, None] / (len(notes) * 2)


def bass_note(m, dur=0.22):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = mtof(m)
    x = np.sin(2 * np.pi * f * t) + 0.8 * np.sin(4 * np.pi * f * t) * np.exp(-t * 6) + 0.5 * np.sin(6 * np.pi * f * t) * np.exp(-t * 9) + 0.3 * np.sin(8 * np.pi * f * t) * np.exp(-t * 12)
    return fade(x * np.exp(-t * 5), 0.004, 0.03)


def kick():
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(46 + 120 * np.exp(-t * 34)) / SR
    return fade(np.sin(ph) * np.exp(-t * 10) + 0.25 * lp(noise(n), 3000) * np.exp(-t * 220), 0.001, 0.03)


def clap():
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    e = sum(np.exp(-np.maximum(0, t - d) * 60) * (t >= d) for d in (0, 0.011, 0.023)) / 3
    return bp(noise(n), 1100, 3600) * e


def hat(open_=False):
    n = int((0.16 if open_ else 0.05) * SR)
    return hp(noise(n), 7500) * env_exp(n, 0.05 if open_ else 0.012)


def crash():
    n = int(1.6 * SR)
    return hp(noise(n), 4500) * env_exp(n, 0.45)


def lead_note(m, dur):
    n = int((dur + 0.25) * SR)
    t = np.arange(n) / SR
    f = mtof(m) * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.25))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.3 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    e = np.minimum(1, t / 0.02) * np.where(t < dur, 1, np.exp(-(t - dur) * 16))
    return x * e


def synth_music(dur, cues, stops, seed, bpm=None):
    """Original backing track arranged to the edit. Nothing here is sampled from an existing
    recording — every sound is generated from sine waves and noise."""
    bpm, levels, tr, prog = plan_music(dur, cues, seed, bpm=bpm)
    BEAT, BAR = 60 / bpm, 240 / bpm
    print(f"music: {bpm} bpm, key shift {tr:+d}, bars: {' '.join(l[0] for l in levels)}  (i=intro l=light f=full b=build d=drop)")
    drums, tonal = Track(dur + 2), Track(dur + 2)
    k, c, hc, ho = kick(), clap(), hat(), hat(True)
    kicks, since = [], 0
    for b, lv in enumerate(levels):
        t0 = b * BAR
        since = since + 1 if b and levels[b - 1] == lv else 0     # bars spent in this section so far
        root, triad = prog[b % 4]
        root, triad = root + tr, [m + tr for m in triad]
        big = lv in ("full", "drop")
        i0 = int(t0 * SR)
        seg = pad(triad, BAR)[:tonal.n - i0]
        tonal.buf[i0:i0 + len(seg)] += seg * (0.4 if big else 0.32)
        for i in range(8):                                        # arpeggio
            if lv == "intro" and since == 0 and i % 2:
                continue
            note = triad[ARP[i]] + (24 if big and i in (2, 5) else 12)
            tonal.add(pluck(note, 0.5, 1.9 if big else 1.5), t0 + i * BEAT / 2, 0.66 if big else 0.54, pan=(-0.35 if i % 2 else 0.35))
        if lv != "intro":                                         # bass: off-beat eighths
            for i in range(8):
                if i % 2 or big:
                    tonal.add(bass_note(root - (12 if root > 44 else 0) + (12 if i == 7 else 0)), t0 + i * BEAT / 2, 0.3 if i % 2 else 0.18)
        for beat in range(4):                                     # drums
            tb = t0 + beat * BEAT
            if big or (lv == "light" and (beat in (0, 2) or since >= 4)) or (lv == "build" and beat < 2):
                drums.add(k, tb, 0.5)
                kicks.append(tb)
            if (big or (lv == "light" and since >= 2)) and beat in (1, 3):
                drums.add(c, tb, 0.5)
            if lv != "intro" or since >= 1:
                drums.add(ho if big else hc, tb + BEAT / 2, 0.3)
            if big:
                drums.add(hc, tb + BEAT / 4, 0.15, pan=0.3)
                drums.add(hc, tb + 3 * BEAT / 4, 0.15, pan=-0.3)
        if lv == "build":                                         # roll into the drop
            for i in range(16):
                drums.add(c, t0 + i * BEAT / 4, 0.12 + 0.02 * i)
        if lv == "drop" and since == 0:
            drums.add(crash(), t0, 0.3)
        if big:                                                   # lead line
            ph = since % 4
            for (bt, m, ln) in LEAD:
                if ph * 4 <= bt < ph * 4 + 4:
                    tonal.add(lead_note(m + tr, ln * BEAT), t0 + (bt - ph * 4) * BEAT, 0.3 if lv == "drop" else 0.26)
    # side-chain pump: tonal parts breathe with the kick
    pump = np.ones(tonal.n)
    for tk in kicks:
        i = int(tk * SR)
        seg = np.arange(min(int(0.3 * SR), tonal.n - i)) / SR
        pump[i:i + len(seg)] = np.minimum(pump[i:i + len(seg)], 1 - 0.5 * np.exp(-seg * 11))
    mix = tonal.buf * pump[:, None] + drums.buf
    mix = peaking(mix, 2200, -3.0, 0.8)          # leave room for the voice
    mix = hp(mix.T, 32).T
    mix = np.tanh(mix * 1.1) / 1.1
    n = int(round(dur * SR))
    mix = mix[:n]
    g = np.ones(n)
    for t, ln in stops:                          # music drops out for a beat (comic pause, dramatic question…)
        a, b_ = int(t * SR), min(n, int((t + ln) * SR))
        f = int(0.12 * SR)
        g[a:a + f] *= np.linspace(1, 0, f)[:max(0, min(f, n - a))]
        g[a + f:b_] = 0
        r = min(int(0.5 * SR), n - b_)
        if r > 0:
            g[b_:b_ + r] *= np.linspace(0, 1, int(0.5 * SR))[:r] ** 2
    g[:int(0.6 * SR)] *= np.linspace(0, 1, int(0.6 * SR)) ** 0.7     # smooth fade-in
    g[-int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR)) ** 1.5
    return mix * g[:, None]


DOCU_PROG = [(45, [57, 60, 64]), (41, [53, 57, 60]), (45, [57, 60, 64]), (40, [52, 56, 59])]   # Am F Am E — dark, unresolved


def fx_clock(p=0):
    n = int(0.035 * SR)
    return bp(noise(n), 2400 + 500 * p, 5200) * env_exp(n, 0.006)


def sub_boom():
    n = int(1.8 * SR)
    t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(38 + 50 * np.exp(-t * 9)) / SR
    return fade(np.sin(ph) * np.exp(-t * 2.2) + 0.2 * lp(noise(n), 400) * np.exp(-t * 7), 0.002, 0.2)


def synth_docu(dur, cues, stops, seed, bpm=None):
    """An original, tense documentary bed for the case-study cards: a low minor pad, a ticking clock, a pulsing
    bass that tightens as the story builds, a sparse high motif and a sub boom on the drop. Generated from sine waves
    and noise only — no samples, nothing to license."""
    bpm, levels, tr, _ = plan_music(dur, cues, seed, tempos=(88, 92, 96, 100), bpm=bpm)
    BEAT, BAR = 60 / bpm, 240 / bpm
    print(f"music: documentary bed, {bpm} bpm, key shift {tr:+d}, bars: {' '.join(l[0] for l in levels)}  (i=intro l=light f=full b=build d=drop)")
    drums, tonal = Track(dur + 2), Track(dur + 2)
    k = kick()
    since = 0
    for b, lv in enumerate(levels):
        t0 = b * BAR
        since = since + 1 if b and levels[b - 1] == lv else 0
        root, triad = DOCU_PROG[b % 4]
        root, triad = root + tr, [m + tr for m in triad]
        big = lv in ("full", "drop")
        i0 = int(t0 * SR)
        seg = pad([m - 12 for m in triad] + [root], BAR)[:tonal.n - i0]
        tonal.buf[i0:i0 + len(seg)] += lp(seg.T, 900 if lv == "intro" else 1600).T * (0.5 if big else 0.42)
        for i in range(8 if lv != "intro" else 4):                 # the clock
            drums.add(fx_clock(i % 2), t0 + i * BEAT / (2 if lv != "intro" else 1), 0.18 if i % 2 else 0.26, pan=0.2 if i % 2 else -0.2)
        if lv != "intro":                                          # pulsing bass, eighths (sixteenths when it builds)
            steps = 16 if lv in ("build", "drop") else 8
            for i in range(steps):
                tonal.add(lp(bass_note(root - 12, 0.18), 700), t0 + i * BAR / steps, 0.34 if i % (steps // 4) == 0 else 0.2)
        if lv in ("light", "full", "drop", "build"):
            drums.add(k, t0, 0.42)
            if big:
                drums.add(k, t0 + 2 * BEAT, 0.34)
        if big:                                                    # sparse motif, an octave above the chord
            for bt, ix in ((0, 2), (1.5, 1), (3, 0)):
                tonal.add(pluck(triad[ix] + 12, 0.9, 0.8), t0 + bt * BEAT, 0.3, pan=0.3 if ix % 2 else -0.3)
            for i in range(16):
                drums.add(hat(), t0 + i * BEAT / 4, 0.08 if i % 2 else 0.13)
        if lv == "build":
            for i in range(8):
                drums.add(fx_clock(3), t0 + 2 * BEAT + i * BEAT / 4, 0.14 + 0.03 * i)
        if lv == "drop" and since == 0:
            drums.add(sub_boom(), t0, 0.7)
            drums.add(crash(), t0, 0.16)
    mix = tonal.buf + drums.buf
    mix = peaking(mix, 2200, -3.5, 0.8)
    mix = hp(mix.T, 30).T
    mix = np.tanh(mix * 1.1) / 1.1
    n = int(round(dur * SR))
    mix = mix[:n]
    g = np.ones(n)
    for t, ln in stops:
        a, b_ = int(t * SR), min(n, int((t + ln) * SR))
        f = int(0.12 * SR)
        g[a:a + f] *= np.linspace(1, 0, f)[:max(0, min(f, n - a))]
        g[a + f:b_] = 0
        r = min(int(0.5 * SR), n - b_)
        if r > 0:
            g[b_:b_ + r] *= np.linspace(0, 1, int(0.5 * SR))[:r] ** 2
    g[:int(0.6 * SR)] *= np.linspace(0, 1, int(0.6 * SR)) ** 0.7
    g[-int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR)) ** 1.5
    return mix * g[:, None]


def choose_grid(accents, cues, tempos):
    """The tempo and phase of the beat grid that put the most of the edit's accents (cuts, punches, stamps, hits:
    build/events.json → accents) on a beat, and every drop on a bar line. Returns (bpm, phase s, hits, total)."""
    pts = [(a["t"], a.get("w", 1.0), False) for a in accents] + [(c["t"], 3.0, True) for c in cues if c["level"] == "drop"]
    if not pts:
        return None, 0.0, 0, 0
    T = np.array([p[0] for p in pts])[None, :]
    Wt = np.array([p[1] for p in pts])[None, :]
    on_bar = np.array([p[2] for p in pts])[None, :]
    best = (-1.0, None, 0.0)
    for bpm in tempos:
        beat, bar = 60 / bpm, 240 / bpm
        ph = np.arange(0, bar, 0.004)[:, None]
        per = np.where(on_bar, bar, beat)
        d = np.abs(((T - ph + per / 2) % per) - per / 2)
        sc = (Wt * np.exp(-(d / 0.035) ** 2)).sum(1)
        k = int(np.argmax(sc))
        if sc[k] > best[0]:
            best = (float(sc[k]), bpm, float(ph[k, 0]))
    _, bpm, ph = best
    beat = 60 / bpm
    d = np.abs(((T[0] - ph + beat / 2) % beat) - beat / 2)
    return bpm, ph, int((d < 0.04).sum()), len(pts)


def load_music(path, dur, stop=None):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
    n = int(round(dur * SR))
    x = np.tile(x, (int(np.ceil(n / len(x))), 1))[:n]
    x[:int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))[:, None]
    x[-int(1.2 * SR):] *= (np.linspace(1, 0, int(1.2 * SR)) ** 1.5)[:, None]
    return peaking(x, 2200, -3.5, 0.8)


# ---------------------------------------------------------------- sound effects (all synthesised)
PENT = [0, 2, 4, 7, 9, 12, 14, 16]


def fx_pop():
    x = sweep(380, 980, 0.07, 0.6)
    return fade(x * env_exp(len(x), 0.03), 0.002, 0.02)


def fx_tick(p):
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    f = 587.3 * 2 ** (PENT[int(p) % 8] / 12)
    return fade((np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 60)) * np.exp(-t * 26), 0.002, 0.02)


def fx_ding(p):
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    f = 880 * 2 ** (PENT[int(p) % 8] / 12)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 6) + 0.45 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 11) + 0.2 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 22)
    return fade(x, 0.002, 0.05)


def fx_whoosh(dur=0.36, lo=350, hi=2600):
    n = int(dur * SR)
    x = noise(n)
    out = np.zeros(n)
    edges = np.linspace(0, n, 9).astype(int)
    for j in range(8):                      # band slides up then back down
        u = (j + 0.5) / 8
        fc = lo + (hi - lo) * np.sin(np.pi * u)
        seg = bp(x, fc * 0.7, fc * 1.4)
        w = np.zeros(n)
        a, b = edges[j], edges[j + 1]
        w[a:b] = 1
        out += seg * np.convolve(w, np.hanning(int(0.03 * SR)) / (0.015 * SR), mode="same")
    return out * np.hanning(n)


def fx_step():
    n = int(0.07 * SR)
    t = np.arange(n) / SR
    return fade(np.sin(2 * np.pi * 120 * t) * np.exp(-t * 60) + 0.5 * lp(noise(n), 500) * np.exp(-t * 90), 0.001, 0.01)


def fx_thud():
    n = int(0.28 * SR)
    t = np.arange(n) / SR
    return fade(np.sin(2 * np.pi * np.cumsum(60 + 70 * np.exp(-t * 40)) / SR) * np.exp(-t * 16) + 0.4 * lp(noise(n), 350) * np.exp(-t * 50), 0.001, 0.03)


def fx_stamp():
    x, m = fx_thud(), int(0.08 * SR)
    x[:m] += 0.6 * bp(noise(m), 500, 2400) * env_exp(m, 0.018)
    return x


def fx_hit():
    n = int(0.7 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 55 * t) * np.exp(-t * 6) + 0.6 * np.sin(2 * np.pi * 110 * t) * np.exp(-t * 9) + 0.35 * bp(noise(n), 200, 1800) * np.exp(-t * 30)
    return fade(x, 0.002, 0.06)


def fx_tada():
    out = np.zeros(int(1.3 * SR))
    for i, m in enumerate((72, 76, 79, 84)):
        n = int(0.9 * SR)
        t = np.arange(n) / SR
        f = mtof(m)
        note = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t) * np.exp(-t * 8)) * np.exp(-t * 5)
        a = int(i * 0.06 * SR)
        out[a:a + n] += fade(note, 0.003, 0.05) * (0.7 if i < 3 else 1.0)
    sh = hp(noise(int(0.6 * SR)), 6000) * env_exp(int(0.6 * SR), 0.16) * 0.25
    out[int(0.18 * SR):int(0.18 * SR) + len(sh)] += sh
    return out


def fx_click():
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 2100 * t) + 0.5 * noise(n)) * np.exp(-t * 260)


def fx_bell():
    out = np.zeros(int(1.3 * SR))
    for i, f in enumerate((1568, 2093)):
        n = int(1.0 * SR)
        t = np.arange(n) / SR
        note = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 10)) * np.exp(-t * 5.5)
        a = int(i * 0.13 * SR)
        out[a:a + n] += fade(note, 0.002, 0.05)
    return out


def fx_riser(dur):
    n = int(dur * SR)
    x = noise(n)
    out = np.zeros(n)
    edges = np.linspace(0, n, 13).astype(int)
    for j in range(12):
        fc = 400 * (16 ** ((j + 0.5) / 12))
        w = np.zeros(n)
        w[edges[j]:edges[j + 1]] = 1
        out += bp(x, fc * 0.75, min(fc * 1.35, 20000)) * np.convolve(w, np.hanning(int(0.05 * SR)) / (0.025 * SR), mode="same")
    u = np.linspace(0, 1, n)
    return fade(out * u ** 2, 0.01, 0.03)


def fx_stopdown():
    x = sweep(420, 55, 0.3, 0.7)
    return fade(x * np.linspace(1, 0.2, len(x)), 0.003, 0.05)


def fx_record():
    """Record scratch: a noisy tone dragged forward, back and forward again under a needle."""
    m = int(0.5 * SR)
    t = np.arange(m) / SR
    src = bp(noise(m), 350, 4200) * 0.8 + 0.35 * np.sin(2 * np.pi * 420 * t) + 0.25 * np.sin(2 * np.pi * 1130 * t)
    n = int(0.34 * SR)
    u = np.arange(n) / n
    speed = np.where(u < 0.3, 3.2 * np.sin(np.pi * u / 0.3), np.where(u < 0.6, -2.6 * np.sin(np.pi * (u - 0.3) / 0.3), 3.0 * np.sin(np.pi * (u - 0.6) / 0.4)))
    pos = np.clip(0.12 * SR + np.cumsum(speed), 0, m - 1)
    x = np.interp(pos, np.arange(m), src) * np.clip(np.abs(speed) / 1.2, 0, 1)
    return fade(lp(x, 6000), 0.004, 0.03)


def fx_slot(dur=0.9):
    """Slot-machine ring: two bell notes trilling fast, then a bright double ding as it stops."""
    n = int((dur + 0.7) * SR)
    out = np.zeros(n)
    step = 0.062
    for i in range(int(dur / step)):
        f = 1318.5 if i % 2 == 0 else 1760.0
        k = int(0.11 * SR)
        tt = np.arange(k) / SR
        note = (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * 2.76 * f * tt)) * np.exp(-tt * 34)
        a = int(i * step * SR)
        out[a:a + k] += fade(note, 0.001, 0.01) * (0.55 + 0.45 * i * step / dur)
    for j, f in enumerate((2093.0, 2637.0)):
        k = int(0.55 * SR)
        tt = np.arange(k) / SR
        a = int((dur + 0.02 + j * 0.11) * SR)
        out[a:a + k] += fade((np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * 2.76 * f * tt) * np.exp(-tt * 12)) * np.exp(-tt * 7), 0.002, 0.05)[:n - a]
    return out


def fx_crash():
    """A price falling off a cliff: a tone sliding down fast, then a heavy boom with a burst of debris noise."""
    fall = sweep(1500, 140, 0.34, 0.55)
    fall = fade(fall * np.linspace(0.5, 1, len(fall)), 0.004, 0.02) * 0.55
    n = int(1.1 * SR)
    t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * np.cumsum(38 + 85 * np.exp(-t * 14)) / SR) * np.exp(-t * 4.2)
    debris = lp(noise(n), 2400) * np.exp(-t * 9) * 0.55 + bp(noise(n), 2500, 7000) * np.exp(-t * 26) * 0.3
    out = np.zeros(len(fall) + n)
    out[:len(fall)] += fall
    out[len(fall):] += fade(boom + debris, 0.002, 0.08)
    return out


def fx_groan():
    """A small crowd going "ohhh…": a dozen voices on a falling pitch through an open-vowel filter, with some breath."""
    n = int(1.25 * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for _ in range(14):
        f0 = rng.uniform(105, 235)
        f = f0 * (1 - rng.uniform(0.14, 0.26) * (t / t[-1]) ** 0.8) * (1 + 0.012 * np.sin(2 * np.pi * rng.uniform(4, 6.5) * t + rng.uniform(0, 6)))
        phase = np.cumsum(f) / SR
        saw = 2 * (phase % 1) - 1
        a0 = int(rng.uniform(0, 0.09) * SR)
        v = np.zeros(n)
        v[a0:] = saw[:n - a0]
        out += v * rng.uniform(0.6, 1.0)
    out = bp(out, 380, 760) + 0.55 * bp(out, 800, 1200) + 0.12 * bp(out, 2300, 3000)
    out += 0.5 * bp(noise(n), 500, 1800) * np.std(out)
    env = np.minimum(1, t / 0.16) * np.exp(-np.maximum(0, t - 0.45) * 3.4)
    return fade(out / (np.abs(out).max() + 1e-9) * env, 0.01, 0.1)


def fx_scratch(dur):
    """Pencil on paper: band-limited hiss broken into short strokes."""
    n = int(dur * SR) + int(0.04 * SR)
    x = bp(noise(n), 1800, 6500)
    t = np.arange(n) / SR
    rate = 13 + 5 * np.sin(2 * np.pi * 0.9 * t + rng.uniform(0, 6))
    stroke = 0.45 + 0.55 * np.abs(np.sin(np.pi * np.cumsum(rate) / SR))
    wob = 0.75 + 0.25 * lp(noise(n), 6) / 0.02
    return fade(x * stroke * np.clip(wob, 0.4, 1.3), 0.02, 0.04)


def fx_boom():
    return sub_boom()


def fx_paper():
    n = int(0.32 * SR)
    t = np.arange(n) / SR
    e = np.sin(np.pi * np.minimum(1, t / 0.32)) ** 1.5
    return bp(noise(n), 1800, 7000) * e * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t))


def fx_shutter():
    out = np.zeros(int(0.16 * SR))
    for d in (0, 0.07):
        n = int(0.03 * SR)
        i = int(d * SR)
        out[i:i + n] += bp(noise(n), 1500, 6000) * env_exp(n, 0.006)
    return out


def fx_type(dur=0.6):
    out = np.zeros(int((dur + 0.05) * SR))
    t, r = 0.0, np.random.default_rng(5)
    while t < dur:
        n = int(0.025 * SR)
        i = int(t * SR)
        out[i:i + n] += bp(noise(n), 1800 + 1500 * r.random(), 6500) * env_exp(n, 0.004) * (0.7 + 0.3 * r.random())
        t += 0.055 + 0.05 * r.random()
    return out


def repitch(x, ratio):
    """Play a sound `ratio` times as fast (higher and shorter above 1)."""
    return np.interp(np.arange(0, len(x) - 1, ratio), np.arange(len(x)), x)


def build_sfx(ev, dur):
    T = Track(dur)
    makers = {"pop": fx_pop, "step": fx_step, "thud": fx_thud, "stamp": fx_stamp, "hit": fx_hit,
              "tada": fx_tada, "click": fx_click, "bell": fx_bell, "whoosh": fx_whoosh,
              "swish": lambda: fx_whoosh(0.2, 1500, 5000), "jump": lambda: fx_whoosh(0.16, 900, 3200), "stop": fx_stopdown,
              "record": fx_record, "crash": fx_crash, "groan": fx_groan,
              "boom": fx_boom, "paper": fx_paper, "shutter": fx_shutter}
    # four takes of every effect (fresh noise, slightly different pitch), never the same take twice running, with a
    # little level variation: fifteen cuts no longer sound like one sample on repeat
    PITCH = (1.0, 0.94, 1.06, 0.97)
    takes, last, vr = {}, {}, np.random.default_rng(23)

    def take(ty):
        k = (last.get(ty, -1) + 1 + int(vr.integers(3))) % 4
        last[ty] = k
        if (ty, k) not in takes:
            x = makers[ty]()
            takes[(ty, k)] = repitch(x, PITCH[k]) if PITCH[k] != 1.0 else x
        return takes[(ty, k)]
    made = makers
    level = {"pop": 0.15, "tick": 0.12, "ding": 0.11, "whoosh": 0.15, "swish": 0.09, "jump": 0.045, "step": 0.07,
             "thud": 0.22, "stamp": 0.34, "hit": 0.2, "tada": 0.12, "click": 0.2, "bell": 0.13, "riser": 0.1, "stop": 0.1,
             "record": 0.2, "slot": 0.075, "crash": 0.26, "groan": 0.12,
             "boom": 0.4, "paper": 0.16, "shutter": 0.16, "type": 0.12}
    for i, e in enumerate(ev["sfx"]):
        ty, g = e["type"], e.get("gain", 1.0)
        if ty == "dip":
            continue
        if ty == "tick":
            x = fx_tick(e.get("pitch", 0))
        elif ty == "ding":
            x = fx_ding(e.get("pitch", 0))
        elif ty == "riser":
            x = fx_riser(e["dur"])
        elif ty == "slot":
            x = fx_slot(e.get("dur", 0.9))
        elif ty == "type":
            x = fx_type(e.get("dur", 0.6))
        elif ty not in made:
            raise SystemExit(f"unknown sound effect \"{ty}\" at {e['t']} s — have: dip, tick, ding, riser, slot, type, " + ", ".join(sorted(made)))
        else:
            x = take(ty)
            g *= 10 ** (vr.uniform(-1.5, 1.5) / 20)
        T.add(x, e["t"], level[ty] * g, pan=0.25 * np.sin(i * 1.7))
    for a, b in ev["draw"]:
        if b - a > 0.08:
            T.add(fx_scratch(b - a), a, 0.026, pan=0.1)
    return T.buf


# ---------------------------------------------------------------- voice emphasis
def stress_voice(voice, cues):
    """Level-only emphasis: each cue's span is raised (or lowered) by its dB, with 40 ms ramps so nothing clicks.
    Where cues overlap the larger one wins. Returns the voice and a one-line summary."""
    if not cues:
        return voice, "flat (no stress cues)"
    n = len(voice)
    g = np.zeros(n)
    for c in cues:
        a, b = max(0, int(c["t0"] * SR)), min(n, int(c["t1"] * SR))
        if b > a:
            g[a:b] = np.where(np.abs(c["db"]) > np.abs(g[a:b]), c["db"], g[a:b])
    r = int(0.04 * SR)
    g = np.convolve(g, np.ones(r) / r, mode="same")
    up = sum(1 for c in cues if c["db"] > 0)
    return voice * 10 ** (g / 20), f"{up} lifted, {len(cues) - up} softened (up to {max(abs(c['db']) for c in cues):.1f} dB)"


# ---------------------------------------------------------------- mix
def main():
    ev = json.load(open(os.path.join(ROOT, "build", "events.json")))
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(ROOT, "build", "dialogue.wav"), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    voice = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    voice, said = stress_voice(voice, ev.get("voice", []))
    print("voice stress:", said)
    n = len(voice)
    dur = n / SR
    stops = [(e["t"], e.get("dur", 1.0)) for e in ev["sfx"] if e["type"] == "stop"]
    # a riser swells into every music drop (unless the storyboard already put one there)
    for c in ev.get("music", []):
        if c["level"] == "drop" and c["t"] > 1.5 and not any(e["type"] == "riser" and c["t"] - 2.5 < e["t"] < c["t"] + 0.3 for e in ev["sfx"]):
            ev["sfx"].append({"type": "riser", "t": round(c["t"] - 1.2, 3), "dur": 1.2, "gain": 0.8})
    seed = zlib.crc32(raw[:400000])                   # same narration → same track; different narration → different tempo/key

    files = sorted(f for f in glob.glob(os.path.join(ROOT, "music", "*")) if f.lower().endswith((".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg")))
    if files:
        print("music: using", os.path.relpath(files[0], ROOT))
        music = load_music(files[0], dur)
    else:
        print("music: original synthesised track (no file in music/)")
        docu = ev.get("style") == "docu"
        cues = ev.get("music", [])
        bpm, ph, hits, total = choose_grid(ev.get("accents", []), cues, range(88, 101) if docu else range(112, 129, 2))
        # the synth's grid starts at 0: render `lead` s more and trim it, so its beats fall on ph + k × beat
        lead = (240 / bpm - ph) % (240 / bpm) if bpm else 0.0
        if bpm:
            print(f"beat grid: {bpm} bpm, offset {ph:.3f} s — {hits} of {total} edit accents within 40 ms of a beat")
        music = (synth_docu if docu else synth_music)(dur + lead, [{**c, "t": c["t"] + lead} for c in cues],
                                                     [(t + lead, ln) for t, ln in stops], seed, bpm)
        music = music[int(round(lead * SR)):]
        if len(music) < n:
            music = np.concatenate([music, np.zeros((n - len(music), 2))])
        music[:int(0.6 * SR)] *= (np.linspace(0, 1, int(0.6 * SR)) ** 0.7)[:, None]
    music = music[:n] * 10 ** ((MUSIC_LUFS - lufs(music)) / 20)

    # duck the music under speech: follow the voice level (fast down, slow back up)
    lvl = np.abs(voice)
    win = int(0.03 * SR)
    lvl = np.convolve(lvl, np.ones(win) / win, mode="same")
    env = np.zeros(n)
    a_att, a_rel, cur = np.exp(-1 / (0.04 * SR)), np.exp(-1 / (0.45 * SR)), 0.0
    step = 48
    for i in range(0, n, step):                       # 1 ms control rate
        v = lvl[i]
        coef = (a_att if v > cur else a_rel) ** step
        cur = coef * cur + (1 - coef) * v
        env[i:i + step] = cur
    duck = 10 ** (DUCK_DB * np.clip(env / 0.03, 0, 1) / 20)
    music *= duck[:, None]
    # sfx('dip', t, { dur, db }) → the bed drops further under an important statement
    for e in ev["sfx"]:
        if e["type"] != "dip":
            continue
        a, b, r = int(e["t"] * SR), min(n, int((e["t"] + e.get("dur", 1.0)) * SR)), int(0.25 * SR)
        k = np.ones(n)
        k[a:b] = 10 ** (e.get("db", -5.0) / 20)
        k = np.convolve(k, np.ones(r) / r, mode="same")
        music *= k[:, None]

    sfx = build_sfx(ev, dur)[:n] * (duck[:, None] ** 0.45)      # effects dip slightly under speech as well
    mix = np.stack([voice, voice], 1) + music + sfx
    over = np.abs(mix) > 0.9                          # safety limiter above the voice's own peak level
    mix[over] = np.sign(mix[over]) * (0.9 + 0.08 * np.tanh((np.abs(mix[over]) - 0.9) / 0.08))

    def save(name, x):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s16le",
                        os.path.join(ROOT, "build", name)], input=x.astype(np.float32).tobytes(), check=True)
    save("mix.wav", mix)
    save("music.wav", music)
    save("sfx.wav", sfx)

    speaking = env > 0.02
    bg = music + sfx
    rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
    print(f"duration {dur:.3f}s  samples {n}")
    print(f"voice {lufs(np.stack([voice, voice], 1)):.1f} LUFS | music {lufs(music):.1f} | sfx {lufs(sfx):.1f} | mix {lufs(mix):.1f} LUFS, peak {20 * np.log10(np.abs(mix).max()):.1f} dBFS")
    print(f"while speaking: voice {rms(voice[speaking]):.1f} dB vs background {rms(bg[speaking].mean(1)):.1f} dB  → {rms(voice[speaking]) - rms(bg[speaking].mean(1)):.1f} dB clear")
    print(f"samples touched by limiter: {over.sum()} ({100 * over.mean():.3f}%)")
    print(f"voice ↔ mix alignment: lag {np.argmax(np.correlate(mix[:SR * 5, 0], voice[:SR * 5], 'full')[SR * 5 - 200:SR * 5 + 200]) - 199} samples")


if __name__ == "__main__":
    sys.exit(main())
