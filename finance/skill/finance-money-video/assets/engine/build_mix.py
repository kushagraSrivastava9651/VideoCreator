"""Voice + background music + sound effects → build/mix.wav

The narration (build/dialogue.wav) is laid in exactly as recorded: no trimming, no EQ, no level change.
Music and effects are set relative to the voice's own loudness and ducked under it.

Music: if a file is present in <project>/music/ (e.g. a YouTube Audio Library track) it is used.
Otherwise an original dark ambient bed is synthesised here from sine waves and noise, so there is
no third-party recording or licence involved. Moods follow the storyboard's music(t, level) cues:
'calm' | 'tense' | 'hope' | 'lift' | 'end'.
"""
import glob, json, os, re, subprocess, sys, zlib
import numpy as np
from scipy.signal import butter, lfilter, sosfilt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
MUSIC_BELOW_VOICE = 17.0   # LU the music bed sits under the voice (before ducking)
DUCK_DB = -8.0             # extra dip while the narrator speaks
MASTER_LUFS = -14.0        # whole mix (YouTube's playback level) — one gain for everything, voice tone untouched
CEILING_DB = -1.0          # and its peak stays below this, so the safety limiter (which distorts) is not needed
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
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
CHORDS = {  # (bass root, chord) per bar
    "calm":  [(45, [57, 60, 64]), (41, [53, 57, 60]), (48, [55, 60, 64]), (43, [55, 59, 62])],   # Am F C G
    "tense": [(45, [57, 60, 64]), (45, [57, 60, 63]), (41, [53, 57, 60]), (40, [56, 59, 64])],   # Am Am(b5 colour) F E
    "hope":  [(48, [55, 60, 64]), (43, [55, 59, 62]), (45, [57, 60, 64]), (41, [57, 60, 65])],   # C G Am F
}
CHORDS["lift"] = CHORDS["hope"]
CHORDS["end"] = [(48, [55, 60, 64])] * 4


def warm_pad(notes, dur, bright=1.0):
    """Slow-attack detuned pad, low-passed so it never fights the voice."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for m in notes:
        for det, ch in ((-0.08, 0), (0.09, 1), (0.0, 0), (0.02, 1)):
            f = mtof(m + det)
            ph = 2 * np.pi * f * t + m
            out[:, ch] += np.sin(ph) + 0.28 * bright * np.sin(2 * ph) + 0.12 * bright * np.sin(3 * ph)
    e = np.minimum(1, t / 0.9) * np.minimum(1, (dur - t) / 0.9)
    out *= e[:, None] / (len(notes) * 2)
    return lp(out.T, 1400 + 900 * bright).T


def bell(m, dur=1.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = mtof(m)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.6) + 0.35 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 6) + 0.12 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 11)
    return fade(x, 0.004, 0.1)


def soft_pluck(m, dur=2.0):
    """A warm, round note (felt-piano-like): soft attack, harmonic partials only, low-passed — easy on the ear."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = mtof(m)
    x = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) * np.exp(-t * 3) + 0.08 * np.sin(6 * np.pi * f * t) * np.exp(-t * 5))
    x *= np.minimum(1, t / 0.012) * np.exp(-t * 2.2)
    return fade(lp(x, 2200), 0.004, 0.2)


def sub_bass(m, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * mtof(m) * t) + 0.25 * np.sin(4 * np.pi * mtof(m) * t)
    return x * np.minimum(1, t / 0.05) * np.exp(-t * 0.8)


def soft_kick():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    return fade(np.sin(2 * np.pi * np.cumsum(42 + 70 * np.exp(-t * 30)) / SR) * np.exp(-t * 9), 0.002, 0.04)


def heartbeat():
    """lub-dub: two soft low thumps."""
    out = np.zeros(int(0.6 * SR))
    for off, g, f in ((0.0, 1.0, 52), (0.2, 0.7, 60)):
        n = int(0.22 * SR)
        t = np.arange(n) / SR
        x = np.sin(2 * np.pi * np.cumsum(f + 30 * np.exp(-t * 40)) / SR) * np.exp(-t * 18)
        a = int(off * SR)
        out[a:a + n] += lp(x, 220) * g
    return out


def soft_hat():
    n = int(0.06 * SR)
    return hp(noise(n), 8000) * env_exp(n, 0.015)


def plan(dur, cues, bar):
    nb = int(np.ceil(dur / bar))
    if not cues:
        cues = [{"t": 0, "level": "calm"}, {"t": 0.3 * dur, "level": "hope"}, {"t": 0.65 * dur, "level": "lift"}]
    marks = sorted((int(round(c["t"] / bar)), c["level"]) for c in cues)
    levels, cur = [], marks[0][1] if marks else "calm"
    for b in range(nb):
        for mb, lv in marks:
            if mb == b:
                cur = lv
        levels.append(cur)
    return levels


def synth_music(dur, cues, stops, seed):
    r = np.random.default_rng(seed)
    bpm = int(r.choice([68, 72, 76]))
    BEAT, BAR = 60 / bpm, 240 / bpm
    tr = int(r.integers(-2, 3))
    levels = plan(dur, cues, BAR)
    print(f"music: original ambient bed, {bpm} bpm, key shift {tr:+d}, bars: {' '.join(l[0] for l in levels)}  (c=calm t=tense h=hope l=lift e=end)")
    T = Track(dur + 4)
    air = lp(noise(T.n), 600)
    T.buf += np.stack([air, np.roll(air, 977)], 1) * 0.008
    for b, lv in enumerate(levels):
        t0 = b * BAR
        root, chord = CHORDS[lv][b % 4]
        root, chord = root + tr, [m + tr for m in chord]
        bright = {"calm": 0.45, "tense": 0.35, "hope": 0.6, "lift": 0.65, "end": 0.5}[lv]
        i0 = int(t0 * SR)
        seg = warm_pad(chord, BAR + 0.9, bright)[:T.n - i0]
        T.buf[i0:i0 + len(seg)] += seg * (0.5 if lv != "tense" else 0.45)
        if lv == "tense":                                   # a slow, low pulse instead of heartbeat thumps
            T.add(sub_bass(root - 12, BAR), t0, 0.24)
            T.add(soft_pluck(root + 12, 2.4), t0, 0.07, pan=-0.2)
            T.add(soft_pluck(chord[1], 2.0), t0 + 2.5 * BEAT, 0.05, pan=0.2)
        if lv in ("hope", "lift"):
            arp = [0, 1, 2, 1, 2, 1, 0, 2]
            step = BEAT / 2 if lv == "lift" else BEAT
            for i in range(8 if lv == "lift" else 4):
                T.add(soft_pluck(chord[arp[i]], 1.6), t0 + i * step, 0.06 if lv == "lift" else 0.07, pan=(-0.3 if i % 2 else 0.3))
            T.add(sub_bass(root - 12, BAR), t0, 0.2)
        if lv == "lift":
            for beat in (0, 2):
                T.add(soft_kick(), t0 + beat * BEAT, 0.28)
        if lv == "calm":
            T.add(soft_pluck(chord[2], 2.6), t0 + BEAT, 0.06)
        if lv == "end":
            T.add(soft_pluck(chord[2], 3.0), t0, 0.07)
    mix = T.buf
    mix = peaking(mix, 2400, -3.5, 0.8)                      # leave room for the voice
    mix = hp(mix.T, 30).T
    mix = lp(mix.T, 6000).T * 0.9                          # nothing sharp up top
    n = int(round(dur * SR))
    mix = mix[:n]
    g = np.ones(n)
    for t, ln in stops:                                      # music drops out for a beat (a hard "Stop!")
        a, b_ = int(t * SR), min(n, int((t + ln) * SR))
        f = int(0.05 * SR)
        g[a:a + f] *= np.linspace(1, 0, f)[:max(0, min(f, n - a))]
        g[a + f:b_] = 0
        rr = min(int(0.6 * SR), n - b_)
        if rr > 0:
            g[b_:b_ + rr] *= np.linspace(0, 1, int(0.6 * SR))[:rr] ** 2
    g[:int(0.15 * SR)] *= np.linspace(0, 1, int(0.15 * SR))
    g[-int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR)) ** 1.5
    return mix * g[:, None]


def load_music(path, dur):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
    n = int(round(dur * SR))
    x = np.tile(x, (int(np.ceil(n / len(x))), 1))[:n]
    x[:int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))[:, None]
    x[-int(1.2 * SR):] *= (np.linspace(1, 0, int(1.2 * SR)) ** 1.5)[:, None]
    return peaking(x, 2400, -3.5, 0.8)


# ---------------------------------------------------------------- sound effects (all synthesised)
PENT = [0, 2, 4, 7, 9, 12, 14, 16]


def fx_pop():
    x = sweep(380, 980, 0.07, 0.6)
    return fade(x * env_exp(len(x), 0.03), 0.002, 0.02)


def fx_tick(p):
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    f = 587.3 * 2 ** (PENT[int(p) % 8] / 12)
    return fade((np.sin(2 * np.pi * f * t) + 0.12 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 60)) * np.exp(-t * 26), 0.002, 0.02)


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


def fx_air(dur=0.6):
    """Shot-change sound: a soft airy swell (low-passed noise + a low 'whum'), rising and falling smoothly."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    a = lp(noise(n), 1000)
    b = bp(noise(n), 220, 800)
    a /= np.abs(a).max() + 1e-9
    b /= np.abs(b).max() + 1e-9
    whum = np.sin(2 * np.pi * np.cumsum(85 - 30 * t / dur) / SR)
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    return fade((0.55 * a + 0.45 * b + 0.3 * whum) * env, 0.01, 0.05)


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


def fx_gulp():
    """A swallow: a short low bubble that drops in pitch."""
    x = sweep(260, 110, 0.16, 0.8) * env_exp(int(0.16 * SR), 0.06)
    n = len(x)
    x += 0.25 * lp(noise(n), 900) * env_exp(n, 0.03)
    return fade(x, 0.003, 0.03)


def fx_drip():
    x = sweep(700, 1700, 0.09, 0.5)
    return fade(x * env_exp(len(x), 0.035), 0.001, 0.02)


def fx_bubbles(dur=0.8):
    out = np.zeros(int(dur * SR) + int(0.1 * SR))
    for k in range(int(dur * 9)):
        a = int(rng.uniform(0, dur) * SR)
        b = sweep(rng.uniform(500, 900), rng.uniform(1100, 1800), 0.05, 0.6) * env_exp(int(0.05 * SR), 0.02)
        out[a:a + len(b)] += b * rng.uniform(0.3, 0.8)
    return out


def fx_pour(dur=1.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = bp(noise(n), 600, 3200) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 7 * t + 3 * np.sin(2 * np.pi * 1.3 * t))))
    x *= np.minimum(1, t / 0.08) * np.minimum(1, (dur - t) / 0.2)
    return x + 0.4 * fx_bubbles(dur)[:n]


def fx_sparkle():
    out = np.zeros(int(1.2 * SR))
    for i, m in enumerate((88, 91, 95, 100)):
        b = bell(m, 0.9)
        a = int(i * 0.05 * SR)
        out[a:a + len(b)] += b * 0.6
    return out


def fx_glass():
    """Glass breaking: a sharp crack, then bright shards tinkling down over ~0.6 s."""
    out = np.zeros(int(0.9 * SR))
    n = int(0.05 * SR)
    out[:n] += bp(noise(n), 2500, 9000) * env_exp(n, 0.012) * 1.2
    for k in range(14):
        a = int(rng.uniform(0.01, 0.6) * SR)
        f = rng.uniform(2600, 6200)
        m = int(rng.uniform(0.04, 0.12) * SR)
        t = np.arange(m) / SR
        b = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.51 * t)) * np.exp(-t * rng.uniform(35, 60))
        b += 0.3 * bp(noise(m), 3000, 8000) * np.exp(-t * 80)
        out[a:a + m] += b * rng.uniform(0.25, 0.6) * (1 - a / len(out))
    return fade(out, 0.001, 0.05)


def fx_zap():
    """Neuron spark: a short bright FM chirp."""
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    f = 1800 + 1400 * np.sin(2 * np.pi * 60 * t)
    return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30), 0.001, 0.02)


def fx_alarm(dur=1.0):
    out = np.zeros(int(dur * SR) + int(0.1 * SR))
    k = 0
    while k * 0.25 < dur:
        n = int(0.09 * SR)
        t = np.arange(n) / SR
        b = np.sign(np.sin(2 * np.pi * 2000 * t)) * 0.4 + np.sin(2 * np.pi * 2000 * t) * 0.6
        a = int(k * 0.25 * SR)
        out[a:a + n] += fade(lp(b, 6000), 0.002, 0.01)
        k += 1 if (k % 4) != 3 else 2
    return out


def fx_boom():
    n = int(1.4 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * np.cumsum(38 + 50 * np.exp(-t * 8)) / SR) * np.exp(-t * 2.8) + 0.3 * lp(noise(n), 400) * np.exp(-t * 7)
    return fade(x, 0.002, 0.2)


def fx_swell(dur=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * mtof(m) * t + m) for m in (57, 64, 69, 76)) / 4
    return fade(lp(x, 2500) * (t / dur) ** 2, 0.01, 0.04)


def build_sfx(ev, dur):
    T = Track(dur)
    made = {"pop": fx_pop(), "step": fx_step(), "thud": fx_thud(), "stamp": fx_stamp(), "hit": fx_hit(),
            "tada": fx_tada(), "click": fx_click(), "bell": fx_bell(), "whoosh": lp(fx_whoosh(), 3500),
            "swish": lp(fx_whoosh(0.26, 500, 2200), 3000), "air": fx_air(), "stop": fx_stopdown(), "heartbeat": heartbeat(), "gulp": fx_gulp(),
            "drip": fx_drip(), "bubbles": fx_bubbles(), "sparkle": fx_sparkle(), "zap": fx_zap(), "boom": fx_boom(), "glass": fx_glass()}
    level = {"air": 0.07, "pop": 0.12, "tick": 0.08, "ding": 0.1, "whoosh": 0.13, "swish": 0.08, "step": 0.06, "thud": 0.2, "stamp": 0.3,
             "hit": 0.22, "tada": 0.1, "click": 0.18, "bell": 0.12, "riser": 0.09, "stop": 0.0, "heartbeat": 0.5, "gulp": 0.28,
             "drip": 0.12, "bubbles": 0.1, "pour": 0.1, "sparkle": 0.07, "zap": 0.05, "alarm": 0.08, "boom": 0.3, "swell": 0.08, "glass": 0.16}
    for i, e in enumerate(ev["sfx"]):
        ty, g = e["type"], e.get("gain", 1.0)
        if ty not in level:
            print(f"warning: unknown sound effect '{ty}' at {e['t']} s — skipped")
            continue
        if ty == "tick":
            x = fx_tick(e.get("pitch", 0))
        elif ty == "ding":
            x = fx_ding(e.get("pitch", 0))
        elif ty == "riser":
            x = fx_riser(e.get("dur", 1.0))
        elif ty == "pour":
            x = fx_pour(e.get("dur", 1.2))
        elif ty == "alarm":
            x = fx_alarm(e.get("dur", 1.0))
        elif ty == "air":
            x = fx_air(max(0.3, e.get("dur", 0.6)))
        elif ty == "swell":
            x = fx_swell(e.get("dur", 1.0))
        else:
            x = made[ty]
        T.add(x, e["t"], level[ty] * g, pan=0.2 * np.sin(i * 1.7))
    out = peaking(T.buf, 3200, -3.0, 0.9)
    return lp(out.T, 8500).T


# ---------------------------------------------------------------- mix
def main():
    ev = json.load(open(os.path.join(ROOT, "build", "events.json")))
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(ROOT, "build", "dialogue.wav"), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    voice = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    n = len(voice)
    dur = n / SR
    stops = [(e["t"], e.get("dur", 1.0)) for e in ev["sfx"] if e["type"] == "stop"]
    seed = zlib.crc32(raw[:400000])
    v_lufs = lufs(np.stack([voice, voice], 1)) if np.abs(voice).max() > 1e-4 else -16.0
    if not np.isfinite(v_lufs) or v_lufs < -60:
        v_lufs = -16.0

    files = sorted(f for f in glob.glob(os.path.join(ROOT, "music", "*")) if f.lower().endswith((".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg")))
    if files:
        print("music: using", os.path.relpath(files[0], ROOT))
        music = load_music(files[0], dur)
    else:
        music = synth_music(dur, ev.get("music", []), stops, seed)
    music = music[:n] * 10 ** ((v_lufs - MUSIC_BELOW_VOICE - lufs(music)) / 20)
    sfx_gain = 10 ** ((v_lufs + 16) / 20)             # effects follow the narration's level

    lvl = np.convolve(np.abs(voice), np.ones(int(0.03 * SR)) / int(0.03 * SR), mode="same")
    env = np.zeros(n)
    a_att, a_rel, cur = np.exp(-1 / (0.04 * SR)), np.exp(-1 / (0.45 * SR)), 0.0
    step = 48
    for i in range(0, n, step):
        v = lvl[i]
        coef = (a_att if v > cur else a_rel) ** step
        cur = coef * cur + (1 - coef) * v
        env[i:i + step] = cur
    ref = max(1e-4, np.percentile(lvl[lvl > 1e-4], 70)) if (lvl > 1e-4).any() else 0.03
    duck = 10 ** (DUCK_DB * np.clip(env / ref, 0, 1) / 20)
    music *= duck[:, None]
    sfx = build_sfx(ev, dur)[:n] * sfx_gain * (duck[:, None] ** 0.4)
    mix = np.stack([voice, voice], 1) + music + sfx
    gain = 10 ** ((MASTER_LUFS - lufs(mix)) / 20)
    pk = np.abs(mix).max() * gain
    if pk > 10 ** (CEILING_DB / 20):
        gain *= 10 ** (CEILING_DB / 20) / pk
    mix *= gain; music = music * gain; sfx = sfx * gain
    print(f"master: one gain of {20 * np.log10(gain):+.1f} dB on the whole mix (voice tone untouched)")
    peak = np.abs(mix).max()
    over = np.abs(mix) > 0.95
    mix[over] = np.sign(mix[over]) * (0.95 + 0.04 * np.tanh((np.abs(mix[over]) - 0.95) / 0.04))

    def save(name, x):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s16le",
                        os.path.join(ROOT, "build", name)], input=x.astype(np.float32).tobytes(), check=True)
    save("mix.wav", mix)
    save("music.wav", music)
    save("sfx.wav", sfx)
    speaking = env > ref * 0.5
    rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
    print(f"voice {v_lufs:.1f} LUFS (untouched) | music {lufs(music):.1f} | mix {lufs(mix):.1f} LUFS, peak {20 * np.log10(peak + 1e-12):.1f} dBFS")
    if speaking.any():
        print(f"while speaking: voice {rms(voice[speaking]):.1f} dB vs background {rms((music + sfx)[speaking].mean(1)):.1f} dB")
    print(f"samples touched by the safety limiter: {over.sum()} ({100 * over.mean():.3f}%)")


if __name__ == "__main__":
    sys.exit(main())
