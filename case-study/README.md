# case-study

Narration (or a script) in, a finished DhanHelp documentary out, in the format of the market-crash video
(`output/market-crash-2026/`).
- **Long-form**: 1920×1080, 30 fps, 5–12 minutes.
- **Short**: 1080×1920, 45–60 s.

The format:
- real free-licence footage and photos with slow camera moves, and compositions that rotate (split, mirrored split,
  full-bleed footage, centred type, full-width data)
- fast kinetic type on the spoken words, and counters and charts from verified real data
- a 3D domino chain for list-shaped stories, maps, and a glowing market ticker
- a real screen capture of a DhanHelp calculator with a tapping thumb
- an original documentary music bed, and a DhanHelp outro

Each video also comes with a fact-check, three thumbnails and the publishing copy.

```
case-study/
├── brand/                     channel name, handle, logo, colour tokens        brand.json, logo.png, tokens.css
├── skill/
│   └── case-study-video/      how the videos are made: SKILL.md, engine (cs.js + docu.js), scripts, examples
├── input/                     narration (.mp3) or scripts (.txt)                <name>.mp3  <name>.txt
├── processing/                one working folder per video                      <name>/src, photos, build
└── output/                    finished files, ready to upload                   <name>/
```

## Making a video

Drop the narration in `input/` (e.g. `input/gold-rally.mp3`) and ask Claude Code:
- "make the video for gold-rally", for a long-form video
- "make a Short for gold-rally"
- "make a Short from market-crash-2026, 2:00–2:55", for a Short cut from a long video

The steps (`skill/case-study-video/scripts/cs`):

| Step | Command | |
|---|---|---|
| prepare | `cs new input/<name>.mp3 --name <name> [--landscape] --gap 0.8 --tail 5` | polished voice, tightened pauses, word-timed transcript; `input/<name>.txt` (if there) fixes names and lists dropped words |
| fix the narration (only on request) | `cs cut <name> --sentence S121 --tail 4.5` | removes a line from voice + timeline in a silence |
| fact-check | web search → `output/<name>/fact-check.md` | unconfirmed figures stay off screen |
| footage | `cs find-clip "…"` → `cs clip-sheet <name> <url>` → `cs clip <name> <url> --as id --from --dur --shape` | free-licence video, credits logged |
| photos | `cs find-photo "…"` → `cs photo <name> <url> --as id --no-cutout --color [--blur x,y,w,h]` | free-licence photos, credits logged, QR codes / numbers blurred |
| tool capture | `cs capture <name> https://dhanhelp.in/sip --as sipcap --steps steps.json` | real phone screen recording, taps logged |
| real data | `cs data fred DGS10 --from 2026-01-01` | a ready-to-paste series |
| storyboard | `processing/<name>/src/scenes.js` | written by Claude with the DOCU toolkit |
| check | `cs check <name>`, `cs preview <name> cards` | layout warnings, a contact sheet per card |
| build | `cs build <name>` | music + effects + render → `output/<name>/<name>.mp4` |
| thumbnails | `cs thumbs <name> a b c` | three designs, 16:9 + 9:16, feed check |
| publishing | `output/<name>/title-description.md` | title + thumbnail pairs, chapters, credits, tags |

**Just a script?** Ask "rate / tighten this script": Claude follows `skill/case-study-video/references/script.md`
and stops at the script.

**Script, not audio?** The narration is Kushagra's cloned voice (GPT-SoVITS, MIT-licensed, fine for monetized videos):
`~/gptsovits-env/bin/python voice-clone/say.py case-study/input/<name>.txt --pause 0.2 --para 0.45`. YouTube asks
creators to disclose realistic synthetic voices.

## Rights

Only footage and photos the channel may use: its own, licensed ones, or freely licensed ones (Wikimedia Commons CC0,
public domain, CC BY, CC BY-SA, GODL-India). Every item's author and licence is logged in
`processing/<name>/photos/credits.json` and goes into the description. Real people are never drawn or generated. Data
comes from named sources (NSE / BSE, AMFI, NSDL / CDSL, FRED, IEA), credited on screen.

## Tools

One tool cache (`~/.cache/pencil-explainer`: ffmpeg, Node + headless Chromium, faster-whisper), installed on first
use by `cs setup`.
