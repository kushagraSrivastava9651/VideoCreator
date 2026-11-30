---
name: finance-money-video
description: Turn a finance / money narration (audio + script dropped in finance/input/) into a finished 4K YouTube Short or long video for DhanHelp in the dark, minimal 2D animation style of the health channel — a soft cream character in near-black rooms lit by one glow, shots of 2.5–4 s joined by soft fades, quiet sentence-case lines, glowing line charts — but built around money instead of the body. Its signature "inside the money" shots show what really happens to the money: gold coins and green notes flowing into a cash tank, red losses draining it, a wallet emptying, coin stacks growing with savings, notes streaming in from a bank as a loan, EMI dates circled on a calendar, bills stamped UNPAID, bars and charts that grow to the spoken numbers. Money kit: coin, note, coinStack, moneyTank, wallet, piggy, bank, card, house, shop, goldBar, billDoc, calendar, priceTag, bars, rupee, coin / note flows. Story kit (the "Discipline" pattern): the money trap as a red-eyed shadow figure, a red digital money readout, a running MONTH / DAY tag, quiet sentence-case lines, a spotlight cone for the low point, red words that shatter, a payoff shot that acts out the closing line, an end title card. Original music bed and money sound effects under the untouched voice; a fact-check; a thumbnail frame; title / description / tags. Use it whenever the user drops audio or a script into finance/input/; asks for a money / salary / savings / EMI / loan / SIP / budget / tax / business / company-collapse explainer "in the dark 2D style", "like the health video but for finance", or "make the finance video for <name>"; wants a storyboard, thumbnail frame or title/description for one; or sends review notes on one. Not for health topics (health-body-video), the photo-documentary format (case-study-video) or the Domino Chain collapse format (business-collapse-video).
---

# Finance money video — dark 2D, inside the money

Narration in, finished video out, in the channel's format: **dark minimal rooms + inside-the-money shots**. The look
is the health channel's grammar (`references/style.md`); the payoff layer is money physically moving — in, out,
piling up, draining — the reason a viewer keeps watching a money Short.

Paths: the workspace is `finance/` (next to this skill: `finance/skill/finance-money-video/`).
`FV` = `finance/skill/finance-money-video/scripts/fv`. Inputs `finance/input/`, work `finance/processing/<name>/`,
deliverables `finance/output/<name>/`. Brand: `finance/brand/brand.json` (DhanHelp, @dhanhelp, the disclaimer).

## Ground rules (from how the user works)

- **The audio is the user's.** Use the file in `finance/input/` — no voice generation, no pause cutting, no EQ. The
  one change he asked for is pace: the finished Short should land near **~180 wpm** (on gta6-money he chose 1.1×,
  162 → 181 wpm, after trying 1.2× = 193). So speed up a slow recording (pitch kept, a separate file — see "Speed");
  leave one that is already ≥ 175 wpm as recorded. `input/` is never modified. Look in `finance/input/` *and* `~/Downloads` first. If there is only a script,
  ask before making any voice; never generate one on your own (GPT-SoVITS / his own clone only; never F5-TTS).
- **Script-only requests stay script-only.** Deliver the script and stop; ask about voice or video separately.
  Save a finished script **only** as `input/<name>.txt` (spoken lines only, no notes) — no copy in `processing/`
  (user, direct-regular 29 Nov 2026). Keep the maths notes in `output/<name>/fact-check.md` instead.
- **No face of the user** in an audio-only video or its thumbnails — the cream character is the presenter.
- **Real people are never drawn** — named in words only. A company is shown by the cap its character wears (the name in its brand colour); no photos, icons or logo files.
- **Deliver 4K** (2160×3840 Shorts, 3840×2160 long-form). `--scale 1` is a draft only.
- **Money claims must be true.** Fact-check every figure before it goes on screen (`references/script.md`).

## Workflow

**1. Prepare** — `FV new <name>` (finds `input/<name>.mp3|m4a|wav` + `input/<name>.txt`; `--audio`, `--script` take
other paths). `--landscape` for 16:9 long-form. It transcribes with word timings, corrects words against the script,
and prints sentences `S1, S2…` with every word's time (`processing/<name>/build/transcript.txt`). No audio yet:
`FV new <name> --draft` times the script at ~165 wpm; rerun `FV new <name>` when the audio lands.

**2. Fact-check** — web-search every figure, rate, rule, date and name; write `output/<name>/fact-check.md`.
Unconfirmed numbers stay off screen.

**3. Storyboard** — write `processing/<name>/src/scenes.js`. Read `references/style.md` (the look and the money
metaphors), `references/api.md` (the toolkit + money kit), and `assets/example-byjus/scenes.js` (a complete 22-shot
finance Short — copy its shape). Look at `assets/catalog.jpg` for every money prop.
For the current look and helpers (`ROLE`, `hero`, `sub`, `lbl`, `pill`, `growBarX`, `twoFriends`), start from
`processing/direct-regular/src/scenes.js` (see "Visual hierarchy standard" below).

**4. Check and look** — `FV check <name>` (≈3 s, prints the exact error), then `FV preview <name> every:1.5` (or
`1.2,4.8,…`) and **open the sheets with Read and look**. Two or three rounds is normal.

**Speed.** `FV new` prints `pace N wpm`. Below ~170 wpm use 1.1× (or the factor that brings it to ~180); at ≥ 175 wpm
keep it as recorded (carry-gta6-stream was 198 wpm: 1.1× would have been 218, too fast). Make a pitch-kept copy (`ffmpeg -i input/<name>.mp3 -af atempo=1.1 processing/<name>/voice-1.1x.wav`), rerun
`FV new <name> --audio processing/<name>/voice-1.1x.wav --tail 1.8`, and re-check the sentence numbers: the
transcriber may group sentences differently at a new speed. The file in `input/` is never changed.

**4b. Layout audit (every frame)** — `node processing/<name>/src/audit.mjs --step 0.2` (≈ 30 s; copied into each
project by `fv new`; for older projects copy `assets/engine/audit.mjs` into `src/`). It measures every visible text each
0.2 s and lists COVER (text over another object), OVERLAP (two texts), SPILL (text outside its box), OFF-CENTRE (a lone label off its box's centre line) and
EDGE. Fix every real hit; expected noise: shatter() letters, coins in flight, icon + label cards, labels under a tank /
gauge, light cones behind a headline, a stamp on its own document. COVER (text over an object that isn't its box, e.g. a
headline over the phone) is checked too; still look at the sheets (user, emi-traps 29 Nov 2026: "text in each
frame must not overlap and in correct position, check all").

**5. Build** — `FV build <name>` → `output/<name>/<name>.mp4` at 4K, upload quality (lossless-grade frames, x264
CRF 14 tuned for animation with anti-banding AQ, ≈ 15 Mbps on this style — so YouTube's 4K re-encode keeps the dark
gradients and thin lines clean). Confirm `video 2160x3840`, `decode clean`, `voice offset 0.00 ms`.

**6. Thumbnails + copy** — design three 9:16 covers, don't settle for a video frame: `FV thumbs <name>` copies
`assets/templates/thumbs.js` to `processing/<name>/src/thumbs.js` the first time; write three covers there (a = 0–1 s,
b = 1–2 s, c = 2–3 s), run `FV thumbs <name>` again → `output/<name>/thumbnails/{a,b,c}.png`, `feed-check.png`, and
`thumb.png` (= a). `FV thumbs` rewrites `build/events.json` / the timeline for the 3-cover storyboard: don't run it
while `FV build` is rendering, and run `FV check <name>` afterwards to restore the video timeline. Each cover: 3–6 huge words (100–210 px) with the key number glowing, the capped character + one
money device (the bill, the draining tank, falling dominoes), one glow, only numbers the video says, never the same
word or number twice. Open `feed-check.png`: every hook must read at feed size. Model: `assets/example-byjus/thumbs.js`.
Write `output/<name>/title-description.md`: 3 title + cover pairs (≤ 60 chars, curiosity + the number, no false
promise), description (the key facts + sources), hashtags (#shorts #money #personalfinance …), 15–25 YouTube tags,
and "Educational content, not financial advice."

**7. Hand over** — path, length, resolution, a two-line summary of what's on screen, anything from the fact-check the
user should know, and what you could not judge (the mix is set by measurement).

## The format in one screen (details in references/style.md)

- **Dark rooms, one light** — gold = money, green = money in, red = money out / debt, blue = the fix, amber = the habit.
- **A story with a money villain** (the "Discipline" pattern below): the cream character against the red-eyed
  `shadow()`, a running MONTH / DAY tag, the home set with its red `led()` readout, quiet sentence-case lines.
- **Shots hold 2.5–4 s with constant small motion**, joined by soft fades, each change on a spoken word. Room for
  context → the money close-up → inside the money for the "why". Slow push-ins (`camTo`), a shake only on a hit.
- **Inside the money is the payoff.** Every money claim gets a money shot with a visible before → after: the
  `moneyTank` filling and draining (in a `C.bgBody` room with a chapter like "YOUR SALARY · MONTH 1"), coin / note
  `flow`s, `coinStack.count()`, `wallet.empty()`, `bars`, `lineChart`, `counter`.
- **Keep it clean — caps say who's who**: no photos, icons or logo files. A character that stands for a company or
  firm wears a cap with the name in its brand colour (BYJU'S purple, a Deloitte cap); everything else is the money kit
  and words.
- **Words on screen are few**: a chapter label at the top, lowercase whispers (`caption`), one big glowing word or
  number on the hook / payoff (`word`). Never the same word twice on one screen.
- **Hook in the first second**: frame 1 shows the situation; the first spoken number lands as a big word + hit +
  music drop-out (`sfx('stop')`).
- **Ending + subscribers (user's standing request, 22 Nov 2026)**: the payoff line as big text, then the comment
  question, then the **Subscribe end card** — `E.subscribeCard(480, 760, t0, tTap, { channel: 'DhanHelp', line: 'money explained simply' })`:
  a red SUBSCRIBE button that a 👆 hand taps on the channel name, flipping to SUBSCRIBED with the bell ringing, the
  character pointing at it. Scripts end with **"Subscribe to DhanHelp for money explained simply."** (YouTube's button
  says Subscribe, not Follow). Plus ONE small mid-video nudge: a red "🔔 SUBSCRIBE" pill at (860, 250) under the rail for
  ~2–3 s at the curiosity gap (the "but why?" turn, ≈ 55–65 % in), never during the hook. **Never over red warning shots** (ipo-gmp-sebi, 25 Nov 2026: the pill
  over NO PROTECTION / NO GUARANTEE "competed with the red warning text" and was removed) — if the curiosity gap is a
  red shot, skip the pill; the end card carries the CTA. Model:
  `processing/iphone-cost/src/scenes.js` (the nudge block and shot S).

## Story pattern — "Discipline" (user's reference, 26 Nov 2026; default spine for every finance video)

The user pointed at Day One Films' *Discipline* (youtube.com/shorts/TLBR9uUSXXc, 2.2 M views) and asked for its
design pattern in finance videos. Take its **grammar**, never its characters, scenes or story. The numbers layer
(ledger rows, bars to scale, the money tank, a hero number on its word) stays; the story pattern is the spine it
hangs on. Kit: `assets/engine/story.js` (signatures in `references/api.md`).

1. **Open straight on the home set, showing what the audio says** (user, e-rickshaw, 26 Nov 2026: the reference's
   black opening line "Every day started the same." was not in his audio and "not looks good"). Frame 1 is the
   situation the first spoken words name, and the first quiet line *is* those words ("An e-rickshaw in Delhi",
   `line(str, -0.4, t)` so it is already on screen at frame 1); the first spoken number lands on its word. Never put
   a sentence on screen that the narration doesn't say. **Pick the home set from the words** (minimum-due v2, 26 Nov
   2026: "make it clean, engaging, sync and relate audio and visual"): if the narration says "the app says…", the home
   set *is* the app on a phone, and every spoken step happens on that screen (the total on "one lakh", the MINIMUM
   DUE button on "minimum", "+ ₹4,000" as a new line item, "Pay total" tapped on "full bill", "₹10,000" typed on
   "ten thousand"). A spoken label becomes the visual's own label: "isn't a discount… it's a loan at 45%" = the
   MINIMUM DUE button relabelled LOAN @ 45%. One idea per shot, ≤ 3 things; numbers that move get the bar or row
   that shows the sum. Model: `processing/minimum-due/src/scenes.js` (the `app()` helper). The **home set** is the
   place the story keeps coming back to: the nightstand with a glowing red
   **`led()` money readout** (the reference's 5:00 alarm clock → "₹22,000", the EMI date, the balance), the cab, the
   shop counter, the phone on salary day.
2. **The money trap is a character: `shadow()`**, a black silhouette with a red rim glow and red slit eyes, standing
   behind the cream character. It is the EMI, the commission, the impulse buy, inflation, never a real person or
   company. Its words are **red sentence-case lines** (`line(…, { voice: 'shadow' })`: "just one more EMI…", "you
   deserve it."); `.eyes(t, 'grin')` when it wins. It grows (`.to(t, { s })`) as the trap grows, from the
   character's size to 2–3× at the climax, and is small again in the final return to the home set.
3. **A running time tag top-left** (`tag('MONTH 1')` → `'MONTH 6'` → `'YEAR 3'`, or `'DAY 1'`, `'SALARY DAY'`) that
   jumps as the story moves through time; the same home set repeated with the tag and the readout changed is the
   reference's montage device ("DAY 1 … DAY 47 … DAY 365"). **Only when time actually jumps** (the MONTH 1 → 4 → 8 → 10
   montage, DAY 1 → MONTH 10): no static label tags like "MONTH 1 · DELHI" or "MONTH 1 · EXAMPLE" on the hook or the
   bills (user, e-rickshaw 26 Nov 2026: "not looks good, remove"). The "example" note lives in a quiet line instead.
4. **Narration on screen is one quiet line at a time**: white sentence case at y 470, 52 px, fading in and out
   (`line()`), never typed on, and never the whole script. Big text is only for the spoken numbers (hero / `led`).
5. **One light per scene, and it tells the mood**: the phone's blue glow on the face (`spotlight` near the head),
   a warm lamp, the red rim of the shadow, an **overhead `cone()` with drifting dust for the low point** (the
   character sitting alone under it, one white line: "He believed it."), and a warm amber light for the relief
   (`C.bgWarm` + an amber `spotlight`).
6. **The arc**: routine → giving in (shadow appears) → rock bottom (cone) → the turn ("But…", plus a visual marker
   that stays on the character from here, e.g. a cap or a headband in the brand colour) → hitting back (the shadow's red
   words `shatter()` letter by letter, glass `cracks()`, the tank refills) → the shadow looms huge → a warm
   `trans(t, 'flash', { color: '#FFD9A8' })` → **the payoff line acted out with the video's own props**, then back to the
   home set, now changed (readout green, shadow small).
   Money explainers that aren't a personal journey use the same beats with the business or the viewer as the character.
   **The payoff shot shows what the payoff words say — never a generic sunrise** (user, emergency-fund 28 Nov 2026:
   the `dawn()` mountain at the end "not make like that, match the visual as per audio"). Each clause of the payoff
   line gets its own beat on its word, built from props the viewer has already seen, ideally a callback to the hook:
   "won't make you rich" = the full EMERGENCY tank beside a gold pile, ✕ on "rich"; "stops you from becoming poor" =
   the salary stops again (the hook) but the tank pays the rent (coins → house) and the credit-card shadow's words
   shatter. "Max loan today. Margin call tomorrow." = the max-loan column, then the phone ringing again.
   `dawn()` is only for narration that literally talks about a new start or a morning. Model:
   `processing/emergency-fund/src/scenes.js` (shot H).
7. **Pacing**: shots hold 2.5–4 s with something always moving (zzz, a clock or readout ticking, dust, the glow
   breathing), joined by soft fades (silent `soft` / `drift`); fast cuts only inside the hit-back beat.
8. **Ending**: `endTitle('SAVINGS', 'Day one, or one day.', 'You decide.', t0)` shape, with the white title, a red wavy
   underline, one white line and one red line written for the topic, held ~2 s, **then** the subscribe card (rule above).
   **When the comment question has a short answer (a number, A or B), make the card answerable** (user, emergency-fund
   28 Nov 2026: "make comment one better"): the question as two big lines (white, then red), the possible answers as
   glowing bubbles taken from the video's own numbers (0 · 1 · 3 · 6+), each popping on the question's words, then a
   white speech bubble "Comment the number" on "Comment" with a finger tapping it. Model: `processing/emergency-fund/src/scenes.js` (shot I).
9. **Money goes where the words say** (user, same day: "during money flow rent food emi move money there as well"):
   when the narration lists where money goes (rent, food, EMI, bills), each item gets its own coin `flow()` from the
   money source to that item on its spoken word, and the item glows as it is paid; never one flow to the first item only.

Text stays in Inter (`E.setFont('Inter')`, the user's brand choice on ipo-gmp-sebi). The reference uses a rounded
handwritten face; Kalam is available if he asks for that look. Test bed: `processing/_story-test/src/scenes.js`
(every story helper in 15 s).

## Layout essentials (9:16 at 1080×1920 layout units; rendered at 2×)

- **YouTube mobile safe area (user's standing rule, 22 Nov 2026).** On a phone, YouTube lays its own overlays over the
  bottom of a Short: the title, channel name, **Subscribe** button, description and sound (the bottom ≈ 23 %), and the
  like / dislike / comment / share / remix column on the right. So:
  - **y 1480–1920 stays empty**: no text, numbers, faces or money there; only the floor / backdrop continues.
  - **x > 900 between y 880 and 1480** stays free of text and key objects (the buttons column).
  - Everything that matters sits in **y 120–1480, x 60–900** (x up to 1020 above y 880).
  `fv check` scans the text on screen every 0.2 s and prints `WARNING safe area` for any word in those zones;
  `fv preview` draws the zones as thin red guides on the sheets. Fix every warning before the build.
- The hierarchy that works inside that area (from gta6-money, rated well): a progress rail at y 150, ONE hero number /
  word at y 430 (130–200 px) landing on its spoken word, a one-line sub-line at y 545, the stage y 650–1450, an
  optional running meter at y ≈ 1400–1450. Sub-lines and labels pop in whole (no typed-on text: a paused frame must
  never show half a word), and a counter that names a spoken amount shows the exact figure, never in-between values.
- Rooms: floor line at y ≈ 1250–1420. Character `s` 1.5–1.9; put it in one third and the money in the other two.
- `moneyTank` `s` 1.1–1.6 with its counter underneath; `wallet` `s` 2–2.5 for a close-up; buildings (`bank`, `shop`,
  `house`) `s` 0.5–1 on the floor line.
- Big words: 110–230 px. Labels / whispers: 50–64 px (never under 48 except small print). **Secondary text is bold**
  (weight 700–800) and never the faint `C.dim` grey on its own line — use a lifted grey (#C4C4D0): thin dim sub-labels
  were "easy to miss on smaller phones" (ipo-gmp-sebi review).
  **Current standard (ipo-gmp-sebi, "make visual better, less cluttered, text clean and professional"):** call
  `E.setFont('Inter')` (the DhanHelp brand sans, OFL, in assets/) at the top of scenes.js and thumbs.js. Headline:
  Inter Black (900), no glow, letter-spacing 0, auto-fit to ≤ 930 px. ONE sub-line: Inter SemiBold 46 px, #D2D2DC,
  sentence case, no plate. Labels: Inter 700–800, 38–44 px. ≤ 3 things per shot — no decorative fog, bursts, chapter
  labels or a progress rail; one headline + one sub-line + the stage. Model: processing/ipo-gmp-sebi/src/scenes.js.
- **Text sits on the centre line of its box** (user, emi-traps 29 Nov 2026: "keep text in between of boxes, check all
  frames"): `text()` is drawn with `dominant-baseline: middle`, so a label inside a pill / button / card goes at the box's
  centre y (offset ≈ 0–0.03 × size), never a baseline offset like `+16` / `+0.4 × size` (that pushed every label low).
  Two-line boxes: space the lines evenly about the centre. Keep a clear gap between the HUD row, the headline and the stage.
- **No snaps**: reveals ≥ 0.26 s (`pop`), drops/rises ≈ 0.34 s, headlines fade out (not `cut`), bars grow over
  0.6 s; actor.js cross-fades expressions (0.22 s) and blends poses ≥ 0.4 s. Chapter: 50 px. Chart labels ≥ 34 px.
- No empty half: when a shot is only a word, give it a money beat (coins flowing from the capped character to the
  thing being paid for, a coin stack growing).

### Visual hierarchy standard (user, sip-late + direct-regular 29 Nov 2026: "clean not cluttered, clear hierarchy,
### sync with voice, simple for someone with no prior knowledge, minimal text, smooth transitions")

Use these helpers in every new `scenes.js` (copy them from the model, `processing/direct-regular/src/scenes.js`):

- **Two sizes of headline, decided by content**: `ROLE = (str) => /[₹%0-9]/.test(str) ? 170 : 130`. A number is always
  bigger than a statement, so the eye goes to the money first. Headlines go at y 410, auto-fit to ≤ 930 px, Inter 900, one
  colour that carries the meaning: green = gain, red = loss, gold = the key number, blue = the fix, white = a plain statement.
- **One headline at a time**: `hero()` hides 0.22 s before its end time (`word(str, t0, t1 - 0.22, …)`; the fade-out
  takes 0.18 s), so the old headline has fully gone before the next one pops (0.08 s still showed a ghost, gold-jewellery). Two headlines must never be visible together, not even in a cross-fade.
- **Show the key difference; don't only say it.** When the claim is a gap ("₹10 lakh gone", "almost half"), draw the
  gap itself: a red band over the missing slice of the tank, a dashed "half" line across the bars, one bundle vs 38
  bundles at the same scale. The headline says the number; the stage shows its size.
- **Prop numbers are second level**: 56–80 px, on the prop (above a tank, at the **end** of a bar, anchored so no
  guide line or dashed marker crosses them), and they pop on their spoken word. Labels are third level: 44–48 px, 800.
- **A diagram replaces a sub-line**: if a small explanatory line is needed ("old units", "same stocks"), first try a
  tiny diagram (Regular → Direct as two pills and an arrow on "switching"), a checkbox list ticked on each word, or an
  icon. Keep at most one sub-line per shot (46 px, #D2D2DC) and only when it adds a fact the picture can't show
  (e.g. "assumed 12% vs 11% a year").
- **Labels that change in place** (year 1 → 4 → … → 20, a counter) swap with a hard `pop`, each hidden ~0.14 s before
  the next appears. A cross-fade between two labels in the same spot reads as a smudge.
- **The shot's main prop is on screen at the shot start** (the bill drops in with the shot, the bars start to grow
  as the headline lands), so the soft fade never opens on an empty stage. Then each beat changes the prop on its word.
- **`moneyTank` levels**: start at ≥ 0.32 unless the money really is low. The tank turns red under 30 %, and a red
  tank on a "same SIP, both investing" frame reads as a loss.
- **The two-tank home set**: two friends + two tanks (`twoFriends()`) is the hook for any A-vs-B money comparison; the
  payoff returns to the same set with the one difference revealed (DIRECT / REGULAR pills on the tanks).

## What to look for in previews

- Two neighbouring frames that look the same → cut sooner or add a beat (a flow, a counter, a push-in).
- A transition that lands on an empty stage (bars not grown yet) reads as a jarring blur: start the shot's main
  object growing at the shot start; prefer `flash` / `zoom` over vertical whips into charts.
- A money shot with no change → add a `.level()`, `.count()`, `.empty()` or a `flow()`.
- A flow or counter crossing text; a counter showing a number before its word (`.show(t)` it on the word).
- Anything below the red guide line (y 1480) or inside the right-hand guide box; more than ~5 things visible at once.
- Half-typed words or a counter mid-count on a frame where its number is spoken.
- Preview **every 1.0 s** for the final pass (not 1.5): headline hand-offs, label swaps and empty openings only show up
  at that density.
- A stage that sits low with an empty band between the headline (y 410) and the props: lift or enlarge the props.

## Files

- `scripts/fv` — the only command (`new`, `check`, `preview`, `build`, `still`, `thumbs`).
- `references/style.md` — the visual grammar + the money metaphors.
- `references/api.md` — every helper with signatures, including the money kit.
- `references/script.md` — finance script shape, retention, fact-check and disclaimer rules.
- `assets/engine/` — renderer (`engine.js`), character (`actor.js`), rooms and props (`props.js`), effects (`fx.js`,
  incl. coin / note flows), **money kit (`money.js`)**, **story kit (`story.js`)**, caps on the character (`actor(…, { cap })`), audio mixer, fonts. Copied into each project by `fv new`.
- `assets/example-byjus/` — the Byju's collapse script, its finished money storyboard (BYJU'S and Deloitte caps) and its three covers (`thumbs.js`).
- `assets/catalog.jpg` — every money prop. `assets/templates/scenes.js` — the starting storyboard; `thumbs.js` — the covers.
- Tools are shared in `~/.cache/pencil-explainer` (ffmpeg, Node + Chromium, faster-whisper).

## If something goes wrong

- `word not found: "…"` → `build/transcript.txt` (punctuation and apostrophes are ignored, a leading dot is kept:
  "1.2 billion" read as "$ 1 .2" is T for "1" then ".2").
- `unknown pose / expression` → the error lists the valid names.
- Music: drop a licensed track in `processing/<name>/music/` to use it instead of the generated bed.
