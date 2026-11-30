---
name: health-body-video
description: Turn a health narration (audio + script dropped in health/input/) into a finished 4K YouTube Short or long video for the health channel, in a dark, minimal 2D animation style — a soft cream character in near-black rooms lit by one glow, hard cuts every ~2.5 s, small handwritten whispers, glowing line charts — plus the channel's signature "inside the body" shots: the character turns x-ray to show organs, and organs, cells, blood and nerves are shown big, glowing red where the problem is and blue where the fix works (water flowing in, fog clearing, waste flushing out). Original music bed and body sound effects (heartbeat, gulp, drips, sparks) go under the untouched voice. Use it whenever the user drops audio or a script into health/input/, asks for a health / body / habit / nutrition / sleep / hydration video or Short, says "make the health video for <name>", wants a storyboard, thumbnail frame or title/description for one, or sends review notes on one. Not for the DhanHelp finance videos (that is case-study-video).
---

# Health body video

Narration in, finished video out, in the channel's format: **dark minimal rooms + inside-the-body x-ray**.
The look is built from the reference video (`references/style.md`) and extended with anatomy that shows
*what happens inside the body* — the reason a viewer keeps watching a health Short.

Paths: the workspace is `health/` (next to this skill: `health/skill/health-body-video/`).
`HV` = `health/skill/health-body-video/scripts/hv`. Inputs `health/input/`, work `health/processing/<name>/`,
deliverables `health/output/<name>/`.

## Ground rules (from how the user works)

- **The audio is the user's.** Use the file in `health/input/` exactly as recorded — no voice generation,
  no speed-up, no pause cutting, no EQ. Before anything, look in `health/input/` *and* `~/Downloads`
  (`find ~/Downloads -mmin -120 -name '*.mp3' -o -name '*.m4a' -o -name '*.wav'`) for the narration. If there is
  only a script, ask before making any voice; never generate one on your own. Voices must be commercially
  licensed (GPT-SoVITS / the user's own clone only; never F5-TTS).
- **Script-only requests stay script-only.** "Rate / tighten / check this script" → deliver the script and stop;
  ask about voice or video as separate questions.
- **No face of the user** in an audio-only video or its thumbnails — the character is the presenter.
- **Deliver 4K** (2160×3840 Shorts, 3840×2160 long-form). `--scale 1` is a draft only, never hand it over.
- **Health claims must be true.** Fact-check every claim before it goes on screen (`references/script.md`).

## Workflow

**1. Prepare** — `HV new <name>` (finds `input/<name>.mp3|m4a|wav` + `input/<name>.txt`)
- Adds `--landscape` for a 16:9 long video; default is a 9:16 Short.
- Transcribes with word timings (faster-whisper), then corrects words + punctuation against the script and lists
  any script line the read skipped. Prints sentences `S1, S2…` with every word's start time; also in
  `processing/<name>/build/transcript.txt`.
- No audio yet but the user wants the storyboard started? `HV new <name> --draft` times the script at ~165 wpm with
  silent narration. When the audio lands, run `HV new <name>` again: `scenes.js` is kept and every `T()`/`Wd()`
  lookup re-times itself to the real read.

**2. Fact-check** — web-search each health claim; write `output/<name>/fact-check.md` (claim → verdict → source).
Soften or drop anything unsupported (on screen *and* tell the user if the narration itself overstates).

**3. Storyboard** — write `processing/<name>/src/scenes.js`.
Read `references/style.md` (the look), `references/api.md` (the toolkit), and
`assets/example-morning-water/scenes.js` (a complete 18-shot Short — copy its shape). Look at
`assets/catalog.jpg` for every pose, expression, organ and prop.

**4. Check and look** — `HV check <name>` (≈3 s; prints the exact error), then
`HV preview <name> every:1.5` (or `cuts`, or `1.2,4.8,…`) and **open the sheets with Read and look**.
Two or three rounds is normal. What to look for is below.

**5. Build** — `HV build <name>` → `output/<name>/<name>.mp4` at 4K (≈3.5× real time: a 45 s Short ≈ 2.5 min).
Confirm the result block: `video 2160x3840`, `decode clean`, `voice offset 0.00 ms`.

**6. Thumbnail + copy** — pick the strongest x-ray / organ frame: `HV still <name> <t> --as thumb` (4K PNG).
Write `output/<name>/title-description.md`: 3 title options (≤ 60 chars, curiosity + benefit, no false promise),
description (2–3 lines, the key facts, sources from the fact-check), hashtags (#shorts #health …), YouTube tags
(15–25 comma-separated search phrases, under 500 characters: the habit, the body parts, the symptom, "health tips",
"little habits big changes"), and the line
"Educational content, not medical advice. Talk to a doctor about your own health."

**7. Hand over** — path, length, resolution, a two-line summary of what's on screen, anything from the fact-check
the user should know, and what you could not judge (you can't hear the mix — levels are set by measurement).

## The format in one screen (details in references/style.md)

- **Dark rooms, one light.** Near-black background, thin grey furniture outlines, the cream character, and one
  glow per shot: amber = warmth / habit / good, blue = water / relief / the fix, red = danger / the problem.
- **Hard cuts every 2–3 s**, each cut on a spoken word. Wide for context → close-up for emotion → inside the body
  for the "why". Slow push-ins inside a shot (`camTo`), a shake only on a hit.
- **Inside the body is the payoff.** Every claim about the body gets a body shot: the character turns x-ray
  (`a.xray`), or one organ fills the frame (`brain`, `stomach`, `kidney`…). Show the *problem* first (red aura,
  shrivelled cell, grey fog, brown waste), then the *fix* (blue water flowing in, aura turns blue, fog clears,
  waste flows out). This before → after is the story of every health Short.
- **Words on screen are few**: a small chapter label at the top ("2:14 AM", "INSIDE YOUR BODY"), lowercase
  handwritten whispers beside things (`caption`), and one big glowing word on the hook / payoff (`word`).
  Never the same word twice on one screen.
- **Hook in the first second**: frame 1 already shows the situation; the first spoken word lands a big
  red word + hit + music drop-out (`sfx('stop')`).
- **Ending + subscribers (user's standing request, 22 Nov 2026)**: the payoff line as big text, then the **Subscribe end
  card** — `E.subscribeCard(480, 760, t0, tTap, { channel: '<channel name>', line: 'little habits, big changes', avatar: '♥', avatarFrom: '#7BE38A', avatarTo: '#2F8F7A', color: C.teal })`:
  a red SUBSCRIBE button a 👆 hand taps, flipping to SUBSCRIBED with the bell ringing. Scripts end with
  **"Subscribe for more daily health tips."** (YouTube's button says Subscribe, not Follow). Plus ONE small mid-video
  nudge: a red "🔔 SUBSCRIBE" pill near the top for ~2–3 s at the curiosity gap (≈ 55–65 % in), never during the hook.

## Layout essentials (9:16 at 1080×1920 layout units; rendered at 2×)

- **YouTube mobile safe area (user's standing rule, 22 Nov 2026).** On a phone YouTube lays its title, channel name,
  **Subscribe** button and description over the bottom of a Short, and the like / comment / share column on the right:
  - **y 1480–1920 stays empty**: no text, organs, faces or props there; only floor / backdrop continues.
  - **x > 900 between y 880 and 1480** stays free of text and key objects.
  - Everything that matters sits in **y 120–1480, x 60–900** (x up to 1020 above y 880).
  `hv check` scans on-screen text every 0.2 s and prints `WARNING safe area`; `hv preview` draws the zones as red
  guides. Fix every warning before the build.
- Hierarchy that works in that area (finance Shorts, rated well): ONE hero word / number at y ≈ 430 landing on its
  spoken word, a one-line whisper under it (y ≈ 545), the stage y 650–1450. Text pops in whole (no half-typed words
  on a paused frame); a number shows its exact spoken figure, never in-between counter values.
- Pace: the finished Short should sound near ~180 wpm; `hv new` prints `pace`. Leave a recording ≥ ~170 wpm as is;
  speed up a slower one only with a pitch-kept copy (`ffmpeg -af atempo=…` into `processing/<name>/`, then
  `hv new <name> --audio …`); `input/` is never changed.
- Rooms: floor line at y ≈ 1250–1420. Character `s` 1.5–1.9 (≈ 560–700 px tall). Put them left or right third
  and the subject in the other two thirds.
- X-ray body shots: `s` 2.0–2.4 so the organs read; pair with one thing beside it (a `gauge`, a label).
- Macro organs: `s` 2.2–3.5 centred around y 860–950, with flows entering from the frame edge.
- Big words: 110–190 px. Labels / whispers: 44–64 px. Chapter: 50 px.

## What to look for in previews

- Two neighbouring frames that look the same → dead air; cut sooner or add a beat (a flow, a label, a push-in).
- An organ shot with no "before → after" change → add `.issue()` then `.heal()`, `fog()`, or a `flow()`.
- Text over a face / organ, or anything below the red guide line (y 1480) or inside the right-hand guide box.
- More than ~5 things visible at once → split the shot.
- HUD text from one shot still visible in the next (only chapters may span shots).
- Held glass not in front of the face when drinking (pose `drink`, glass at `dx: 18`).

## Files

- `scripts/hv` — the only command (`new`, `check`, `preview`, `build`, `still`).
- `references/style.md` — the visual grammar (reference-video breakdown + inside-the-body rules).
- `references/api.md` — every helper with signatures.
- `references/script.md` — health script shape, retention, fact-check and YouTube medical-policy rules.
- `assets/engine/` — renderer (`engine.js`), character (`actor.js`), anatomy (`organs.js`), rooms and props
  (`props.js`), effects (`fx.js`), audio mixer (`build_mix.py`), fonts. Copied into each project by `hv new`.
- `assets/example-morning-water/` — the morning-water script and its finished storyboard.
- `assets/templates/scenes.js` — the empty starting storyboard.
- Tools are shared with pencil-explainer in `~/.cache/pencil-explainer` (ffmpeg, Node + Chromium, faster-whisper).

## If something goes wrong

- `word not found: "…"` → open `build/transcript.txt`; use the word as transcribed (punctuation is ignored,
  apostrophes too: `don't` → `T('S7','dont')`).
- `unknown pose / expression` → the error lists the valid names.
- Music: drop a licensed track (e.g. YouTube Audio Library) in `processing/<name>/music/` to use it instead of
  the generated bed.
