"""Stand-in for voice-clone/say.py (case-study skill, scripts/say_fallback.py): script lines -> Kushagra's ek33 GPT-SoVITS voice.
Best of N takes per line (picked by a faster-whisper read-back), 0.10 s between lines, 0.15 s between paragraphs.
Usage: say_min.py <script.txt> <out.wav> [--takes 3] [--only 3,7]  (cache in <out>.lines/)"""
import sys, os, re, json, difflib, argparse
import numpy as np, soundfile as sf
ROOT = os.path.expanduser('~/GPT-SoVITS')
sys.path[:0] = [ROOT, ROOT + '/GPT_SoVITS']; os.chdir(ROOT)
ap = argparse.ArgumentParser(); ap.add_argument('script'); ap.add_argument('out'); ap.add_argument('--takes', type=int, default=3)
ap.add_argument('--only', default=''); ap.add_argument('--redo', action='append', default=[]); a = ap.parse_args()
redo = set(a.redo)
from TTS_infer_pack.TTS import TTS, TTS_Config
from faster_whisper import WhisperModel
import inflect
INF = inflect.engine()
W = ROOT + '/logs/ek33/5-wav32k/'
REF = W + 'eurokids-33_01_0002490_0009420.wav'
REF_TXT = "Managing your money does not have to be complicated. S I P's, E M I's, investments, taxes,"
AUX = [W + 'eurokids-33_02_0009809_0017419.wav', W + 'eurokids-33_05_0031610_0040720.wav']
cfg = TTS_Config(ROOT + '/GPT_SoVITS/configs/tts_infer.yaml')
tts = TTS(cfg)
asr = WhisperModel('small.en', device='cpu', compute_type='int8')
def _num(m):
    n = int(m.group().replace(',', ''))
    if n >= 100000:
        l, r = divmod(n, 100000)
        return INF.number_to_words(l) + ' lakh ' + (INF.number_to_words(r) if r else '')
    return INF.number_to_words(n)
norm = lambda s: re.sub(r'[^a-z]', '', re.sub(r'\d[\d,]*', _num, s.lower().replace('centre', 'center').replace('$', '')))
# per video: PRON = synthesis-only respellings (g2p reads "tandoor" as "tander"); MUST = key words a take must contain
PRON = {'tandoor': 'tan door'}
MUST = {"So a highway dhaba doesn't really sell food. It sells a pit stop.": ['stop'], 'Coaching centre or juice shop. Which business should I break down next?': ['juice']}   # synthesis only (g2p reads "tandoor" as T AE N D ER)
say = lambda s: re.sub(r'\b(' + '|'.join(PRON) + r')\b', lambda m: PRON[m.group().lower()], s, flags=re.I)

paras = [[l.strip() for l in p.splitlines() if l.strip()] for p in re.split(r'\n\s*\n', open(a.script).read().strip())]
cache = a.out + '.lines'; os.makedirs(cache, exist_ok=True)
only = {int(x) for x in a.only.split(',') if x}
report, out, n = [], [], 0
for pi, para in enumerate(paras):
    for li, line in enumerate(para):
        n += 1; f = f'{cache}/' + __import__('hashlib').md5(line.encode()).hexdigest()[:10] + '.wav'
        if not os.path.exists(f) or n in only or line in redo:
            best = None
            for k in range(a.takes):
                sr, wav = next(tts.run({'text': say(line), 'text_lang': 'en', 'ref_audio_path': REF, 'aux_ref_audio_paths': AUX,
                    'prompt_text': REF_TXT, 'prompt_lang': 'en', 'top_k': 15, 'top_p': 1, 'temperature': 0.7,
                    'text_split_method': 'cut0', 'batch_size': 1, 'speed_factor': 1.0, 'repetition_penalty': 1.35,
                    'seed': 1000 * n + k + (7 if n in only else 0), 'parallel_infer': False}))
                wav = wav.astype(np.float32) / (32768.0 if wav.dtype == np.int16 else 1.0)
                sf.write('/tmp/_take.wav', wav, sr)
                heard = ' '.join(s.text for s in asr.transcribe('/tmp/_take.wav', language='en', beam_size=5)[0]).strip()
                score = difflib.SequenceMatcher(None, norm(line), norm(heard)).ratio()
                for w in MUST.get(line, []):
                    if not re.search(r'\b' + w + r'\b', heard.lower()): score -= 0.3
                if best is None or score > best[0]: best = (score, wav, sr, heard)
                if score > 0.97: break
            sf.write(f, best[1], best[2]); json.dump({'line': line, 'heard': best[3], 'score': round(best[0], 3)}, open(f + '.json', 'w'))
        meta = json.load(open(f + '.json')); report.append((n, meta['score'], meta['line'], meta['heard']))
        wav, sr = sf.read(f, dtype='float32')
        if wav.ndim > 1: wav = wav.mean(1)
        idx = np.where(np.abs(wav) > 0.01)[0]
        if len(idx): wav = wav[max(0, idx[0] - int(.03 * sr)): idx[-1] + int(.05 * sr)]
        out.append(wav)
        last = li == len(para) - 1
        out.append(np.zeros(int((0.15 if last else 0.10) * sr), np.float32))
        print(f'{n:3d} {meta["score"]:.3f}  {meta["line"]}\n      heard: {meta["heard"]}', flush=True)
audio = np.concatenate(out[:-1]); audio = audio / max(1e-6, np.abs(audio).max()) * 0.89
sf.write(a.out, audio, sr); print('wrote', a.out, round(len(audio) / sr, 2), 's')
