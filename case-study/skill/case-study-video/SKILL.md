---
name: case-study-video
description: Turn a narration audio file (or a script) into a finished DhanHelp documentary in the channel's current format, the format of "2026 market crash — five dominoes". It makes either a long-form YouTube video (16:9, 30 fps, 5–12 min) or a YouTube Short (9:16, 45–60 s), rendered in 4K (3840×2160 / 2160×3840). The format uses real free-licence footage and photos with slow camera moves; rotating compositions (split, mirrored split, full-bleed footage, centred type, full-width data); fast kinetic type landing on the spoken words; counters and charts from verified real data; a 3D domino chain for list-shaped stories; maps; a glowing market ticker; a real screen capture of a DhanHelp calculator with a tapping thumb; an original documentary music bed and effects under the untouched voice; and a DhanHelp outro on long-form (a Short ends on a hard cut to black). It opens on its main thumbnail come alive (the poster hook: the claim, the money, the real place with arrows and notes landing on the words), on stakes, never a textbook label, with tight 0.15 s voice pauses and a visual change every 2.5 s. It also produces a fact-check, three designed thumbnails and the title / chapters / description / credits. Use it whenever the user drops audio or a script into case-study/input/; asks for a finance, market, money or case-study video or Short; asks for something "like the market crash video"; wants a Short cut from a long video; wants thumbnails or publishing copy for one; sends review notes on one; or wants a script for one written, rated or tightened. For a company's collapse / downfall / rise-and-fall story use business-collapse-video (collapse/ workspace). For audio only use script-to-voice. For the two-character whiteboard explainer use whiteboard-short-video.
---

# Case-study video — the DhanHelp documentary format

Input: `case-study/input/<name>.mp3` (narration) or `<name>.txt` (a script: make the voice first, below).
**His own recording always wins:** before making any voice, look for a matching audio file in `case-study/input/` and
`~/Downloads` (`find ~/Downloads -mmin -600 -iname '*.mp3' -o -iname '*.m4a' -o -iname '*.wav'`). If one exists, use it
exactly as recorded (step 1, `--voice raw`) and never generate a voice over it.
Output, in `case-study/output/<name>/`: `<name>.mp4` **in 4K** (2160×3840 Short, 3840×2160 long-form),
`<name>-thumbnail.jpg` + `thumbnails/`, `title-description.md`, `fact-check.md`.

**4K is the default** (user's standing request, 15 Nov 2026). The storyboard is laid out on the 1080 / 1920 page
below (all coordinates in this file and `references/api.md` are layout pixels); `cs build` draws that page at 2×, so
type, numbers, charts and the map stay razor-sharp at 4K. Feed it pixels to match: `cs photo` keeps up to 4000 px and
fetches Commons files at 3840 px, `cs clip` writes footage frames at up to 2× (`--res`) when the source has them —
prefer 4K / 2.7K footage for full-bleed `bleed()` shots, take 1080p only when nothing better exists (it is shown at its
own sharpness, upscaled). A 1-minute Short renders in about 5 minutes. `cs build <name> --scale 1` makes a quick 1080p
draft; never hand that over as the final.

Work through it in one go and report what you chose; ask only when truly blocked. The reference video is
`assets/example-longform/` (the market-crash documentary): its `scenes.js` uses almost every tool, and its
`fact-check.md` and `title-description.md` are the models for the paperwork.

| Format | When | Page | Length | Cards |
|---|---|---|---|---|
| **Long-form** | narration over ~2 min, or the user says video / documentary / YouTube video | 1920×1080 layout → 3840×2160 file (`cs new … --landscape`) | 5–12 min at 165–175 wpm | a new card every 3–6 s (mean ≈ 4.5 s) |
| **Short** | narration ≤ 90 s, or the user says Short / Reel / vertical | 1080×1920 layout → 2160×3840 file | 45–60 s at 175–185 wpm, three acts (below) | 10–16 cards, 2–5 s each; a cut or state change every ≤ 2.5 s |

A Short cut from a long-form video: `cs new input/<long>.mp3 --name <x>-short --clip START-END` (pick a self-contained
45–60 s stretch with a hook and a payoff), then storyboard it in the Short layout.

**Script work only** (rate it, tighten it, write the hook, "make it case-study format"): follow
`references/script.md`, deliver the script and stop. Make the voice or video only when the user asks for it.

**Script, not audio (and no recording anywhere)?** Ask first whether he'll record it; only if he says to, make the
narration in Kushagra's cloned voice (GPT-SoVITS, the only engine cleared for monetized videos; never F5-TTS):
`~/gptsovits-env/bin/python voice-clone/say.py case-study/input/<name>.txt --pause 0.1 --para 0.15`. If
`voice-clone/` is missing, `scripts/say_fallback.py` drives the same ek33 model directly (usage in its header). Don't
rewrite the script. (`cs new --gap 0.15` then caps every pause at 0.15 s whatever
the voice produced.)

## Workflow

`cs` = `case-study/skill/case-study-video/scripts/cs` (run `cs` alone for the command list).

1. **Prepare.** **His own recording:** `cs new input/<file>.mp3 --name <name> --voice raw --tail 0.4 --language en
   --script input/<name>.txt` — as recorded: no `--gap`, no `--wpm`, no EQ, even when PACE says slow (note the pace in
   the hand-over instead). Cut a stretch only when he asks (`cs cut`). **A generated voice:**
   `cs new input/<file>.mp3 --name <name> [--landscape] --gap 0.15 --wpm 170 --tail 5 --language en`
   (a Short: `--wpm 180 --tail 0.4`, it ends on a cut to black, not an end card). **Speed:** the narration must read
   like a sharp analyst, not a slow reader — 165–175 words a minute long-form, 175–185 on a Short, counted over the
   whole narration after the pauses are cut. `--wpm` measures the voice against its script and speeds it up
   ×1.00–1.12 (pitch unchanged) to reach the target; the transcript's `PACE` line reports the result. Past ×1.12 the
   cloned voice stops sounding natural — if it's still slow there, the script has too many words for the runtime:
   tighten it rather than speeding up further. The voice is polished, every pause is tightened to
   0.15 s — a sharp analyst's pace, not an automated narration with half-second gaps between "diesel… 40,000…
   tolls… 6,000" — and the speech is transcribed with word times (sentences `S1…`,
   printed and in `build/transcript.txt`). If `input/<name>.txt` exists it is used as the script by itself: its names
   steer the transcriber, and the transcript ends with a **SCRIPT** section listing script words the transcript lacks
   (listen there: time spoken ones by hand, keep skipped ones off screen) and names heard differently (spell them as
   the script does on screen). A script's `[ON-SCREEN]` notes are the storyboard brief; follow them unless they break
   the truth rules.
   **Scan the transcript for anything that must not air**: another channel's name in the sign-off, a wrong brand, a
   fluffed line. Tell the user. Cut it only if they ask, with `cs cut <name> --sentence S121 --tail 4.5`.
2. **Fact-check before you storyboard.** List every figure, date, name and causal claim. Check each with web search
   (several searches in one turn) and write `output/<name>/fact-check.md` as you go (publishing.md has the layout).
   - Confirmed figures go on screen with a `source()` line.
   - A spoken figure you cannot confirm, or that sources contradict, never appears on screen. The graphic says the
     idea without the number ("market value, gone by mid-afternoon").
   - A slightly different verified figure (7.57 % vs a spoken 7.5 %) may be shown. Note it in the fact-check.
3. **Structure.** Open on stakes, never on a label (see "Stakes, not textbook" below).
   - **Long-form:**
     - Cold open: frame one is a finished poster over real footage (or the poster hook), with the trap or paradox and the money on the
       line, then fast cuts that state the scale and tease the payoff ("every domino — and one number most investors
       are ignoring").
     - The body: one chapter per idea, joined by spoken **narrative bridges** (cause → effect: "Getting the shop is
       the easy part. Keeping it legal is where rookie owners get fined."). Step / chapter numbers are on-screen
       badges only (the `progress()` bar, a small "STEP 3" kicker, the domino number) — never "Step one…" out loud:
       announcing it slows the momentum and tells the viewer how far away the end is.
     - A recap, perspective (history, comparisons, the household brand), the practical takeaway with a disclaimer,
       the CTA (a capture of the DhanHelp tool), and the outro card.
     - List-shaped stories (reasons, mistakes, steps) use the **chain device** `dominoes()` as chapter cards: a teaser
       with every label '?', one card per chapter where the next domino tips, a recap where all fall on their words,
       and the comment prompt with all standing and numbered.
   - **Short — three acts only:**
     1. **Hook, 0–4 s:** the counter-intuitive line plus a concrete rupee number, on screen by 1.5 s. Build it as the **poster hook** ("The format" below): frame one = the main thumbnail.
     2. **Waterfall, ≈ 4–42 s:** the cost / revenue cascade, a cut or state change every ≤ 2.5 s.
     3. **The aha, the last ≈ 10 s:** the single insight (the break-even seat, cup, plate…), then
        `D.blackout(E('S<last>') + 0.15)` — a hard cut to black on the last word. No logo end card, no music tail.
        A comment question ("A or B next?") goes on screen during the aha and in the pinned comment, not after it.
4. **Pictures, footage, data.** Footage first: every still that can be real moving footage should be.
   - **Footage:** `cs find-clip "<query>" …`, then `cs clip-sheet <name> <file-url> [--transcode 1080]`. Look at the
     sheet. Avoid burned-in captions, logos, "UNCLASSIFIED" bars and cuts. Then `cs clip <name> <url> --as <id>
     --from S --dur S --shape landscape|portrait|<W>x<H> --source <page>`. **Read its output:** a `WARNING slideshow
     footage` line means the file claims 30 fps but holds each picture for 0.3–0.5 s (the tiffin Short's "video lag
     at last part" was exactly this — an Old Delhi .ogv with 40 real frames in 13.6 s). Never use such a stretch: cut
     another one, or find another upload of the scene (the same author often has a smooth .webm). For a 4K render pick
     the largest version (the original, not `--transcode`). Good sources: U.S. government (CENTCOM, DoD,
     Coast Guard, NASA, Federal Reserve), city B-roll by Commons users (CC0 / CC BY).
   - **Photos:** `cs find-photo "<query>" --sheet /tmp/x.jpg` (and `--wiki "Article"`), then `cs photo <name>
     <url> --as <id> --no-cutout --color --source <page>`. If Commons rate-limits, credits can come back empty;
     fill them in `photos/credits.json` from the search output.
   - **Screen capture** of a DhanHelp tool (the CTA): write a steps file (`assets/example-longform/capture-steps.json`),
     then `cs capture <name> https://dhanhelp.in/sip --as sipcap --steps steps.json`. The calculator's numbers are its
     own. Label the assumption on screen ("12 % a year assumed — returns are not guaranteed").
   - **Real data series:** `cs data fred DGS10 --from 2026-01-01 --every 4 --name UST10` prints a JS array for
     `series()`. Credit it on screen ("Federal Reserve H.15 via FRED").
   - **Real photos, not icons, for things.** Cash, a house, a loan, an investment, a phone bill: a real photo (round or
     rounded thumbnail when small), and one photo keeps one meaning for the whole video (₹500 notes = cash / cost, coins
     with a plant = investment). Lucide icons only as small glyphs inside chips and on the dominoes. No emoji, no icons
     on glossy discs: they read as generic or AI-made. Search fresh for every video; don't reuse earlier projects' photos.
     For the things the voice counts (cups, coins, berths), get one clean cut-out to repeat (see "Draw what the voice
     names as the real thing" below).
   - **Blur private details** before they reach a card: payment QR codes, phone / account / card numbers, number
     plates, bystanders' faces. `cs photo … --blur x,y,w,h` / `cs clip … --blur x,y,w,h` (fractions of the source,
     repeatable). Look at the result.
   - Only CC0, public domain, GODL-India, CC BY, CC BY-SA. Never NC / ND, never news-agency or broadcaster material.
     Real people only from real photos. A stand-in gets an honest tag: "(file photo)", "(file footage)".
5. **Storyboard** `processing/<name>/src/scenes.js` with **DOCU** (`references/api.md`, last section). Copy the
   skeleton of `assets/example-longform/scenes.js` (long-form) or `assets/example-short-layouts/scenes.js` (Short) and
   follow the format rules below.
6. **Check and look.**
   - Run `cs check <name>` until it prints no warnings.
   - Run `cs preview <name> cards`: a contact sheet at the end of every card. Open every sheet.
   - Run `cs preview <name> cuts`: a strip of frames across every cut (0.1 s before → 0.5 s after). Every new card
     must land on something — a picture, a number, the first word — never a blank background or a fade from nothing.
   - Render full-size stills of maps, charts, captures and anything animated mid-card:
     `node src/render.mjs --stills 105.6,231` from the project folder. The stills land in `build/stills/`.
   - Fix overlaps, empty space, unreadable text on bright photos, and labels covered by the chain.
7. **Build.** `cs build <name>` (4K). Confirm "video 2160x3840" (or 3840x2160), "decode clean", "voice offset 0 ms",
   "black 0". Spot-check frames of the mp4 around footage cards, and play the footage cards: they must move every
   frame, never step like a slideshow.
8. **Thumbnails.** `cs thumbs <name>` copies the template; write 3–4 variants, then `cs thumbs <name> d a b c` and open
   `feed-check.png` (`references/publishing.md`). The **first** variant is the poster-hook thumbnail — the same
   composition as the video's frame one (white page, black-over-red claim, green money tag, the real place with its
   cut-out props, arrow, stamp) — so the feed and the first frame match. Then the white explainer poster ("THE REAL
   MATHS OF …") and one or two dark hook variants for Test & compare. Model: `assets/example-short-poster-hook/thumb.html`.
9. **Publishing copy.** `output/<name>/title-description.md`: title + thumbnail pairs, description with chapters,
   footage / photo / data credits, tags, pinned comment.
10. **Hand over** in a few lines:
    - the file and its length, and the structure in brief
    - which spoken claims are unverified and kept off screen (for a wrong spoken figure, offer to re-voice just that
      line in the cloned voice; never do it unasked)
    - narration issues found
    - what is illustrative
    - footage and photo licences

## The format

**The poster hook — every video opens on its main thumbnail come alive** (dhaba-business-v2, Nov 2026; the default
for business breakdowns and any story with one striking paradox). Frame one *is* the first thumbnail variant, so a
viewer who clicked sees the promise kept at once; then everything lands on the spoken words. One clear hierarchy,
top to bottom (Short, 1080 × 1920 layout):

| Zone | What | Helper |
|---|---|---|
| page | white with a faint grid (`K(0, 'paper', { full: true, poster: true })`) | `posterPage(0)` |
| y 210–530 | **the claim**, two Anton lines, black over red, centred: the paradox in ≤ 6 words ("THIS DHABA FEEDS / BUS DRIVERS FREE") | `posterClaim(l1, l2)` |
| y 548 | **the money**, a green tag: the payoff number ("STILL KEEPS ₹1,85,000 / MONTH") — on screen from frame one | `moneyTag(text)` |
| y 640–1470 | **the proof**: the real place (a real photo of the shop / dhaba / stall, faded into the page) with **real cut-out props** placed where the story happens (the bus pulled up, the plate on the table) | `scene(src)`, `prop(src, { enter })` |
| on the words | **the notes**: handwritten labels with arrows ("this one" → the shop), a ring round the money on "keeps", a red arrow from the actor to the object on the verb, a stamp on the payoff word | `note()`, `arrow()`, `ring()`, `stamp()` |
| y 1446 | the honesty tag of the composite: "(illustration · <place> file photo, <prop>)" | `line(…, { font: 'sans', size: 24 })` |

Rules:
- Claim, money, scene and props are there at frame one (the payoff by 1.5 s); notes, ring, arrows and the stamp land
  on their words — a state change at least every 2.5 s (`punch()` the beats the checker can't see).
- Never the same word twice on screen: if the claim says FREE, the stamp says ₹0.
- Props are real cut-outs (`cs photo … --as bus` from a footage frame or photo, cut out by default, `--color`), placed
  on the scene's ground at believable scale; blur number plates and faces (`--blur`). A composite is always labelled
  "(illustration …)"; it is never presented as a real photo of the event.
- Labels sit on their prop (a plate's label under the plate); arrows get a white outline on busy photos (draw a wide
  white `arrow()` under the dark one).
- **Callback:** when the narration returns to the paradox ("the driver stops here because he eats free"), bring the
  same scene back framed on a dark card (`scene(src, { framed: true, tag })` + the same props, arrow and a new stamp).
- The same annotation language (hand notes, arrows, rings, stamps on real objects) carries through the body: e.g. a
  green "brings →" arrow from 2 free plates to 25 paying ones.
- Long-form: the same zones side by side — claim and money top-left, the scene right (`posterClaim` / `moneyTag`
  default to landscape positions).
- Model: `assets/example-short-poster-hook/scenes.js` (card 1) and its `thumb.html` (variant `d`).


**Compositions.** Rotate them. Never the same type three cards running, and never the same background twice
running (`K()` enforces the background rule: navy / ink / paper / cobalt).

| Type | Long-form (1920×1080) | Short (1080×1920) |
|---|---|---|
| Split | text column x 96 w 860 from y 150; picture right (`pic()` default 820×600 centred 1400, 560) | stacked: kicker y 236, headline ≤ y 600, picture y 620–1300 |
| Mirrored split | `K(t, bg, { colX: 1060, colW: 780 })`; picture left x 100, y 200, 900×600 | picture first (y 300–900), text under it |
| Full-bleed | `bleed(photo or clip)` with the text over the gradient side (left) | `bleed()`, text top (gradient from the top) |
| Centred type | `K(t, bg, { full: true })`, `headline(…, { align: 'center' })`, optionally over dimmed footage (`dir: 'none', dim: 0.75`) | same |
| Full-width data | chart x 96, y 300, w 1728, h 620; headline one line above | chart x 72, y 620, w 828, h ≈ 700 |
| Split panels | two `panel()`s 780 wide at x 140 and x 1000 | two panels 400 wide at x 72 and x 500 |

Short safe area (`cs check` enforces it): nothing above y 200 or below y 1480; below y 880 stay left of x 900 (the
like / comment column). Long-form: keep text between y 60 and y 1000.

**Stakes, not textbook.** Viewers scroll past openings and titles that sound like a lesson ("Momo stall maths",
"Step one. The spot.", "Two lakh sixty-five thousand rupees. That's what it takes to open one…").
- Frame every video around a hidden trap, a paradox or real money on the line: "Most roadside chai stalls look packed
  all day — so why do so many shut within months? Here's the ₹2.65 lakh maths behind it."
- Anchor the small operator to a household Indian brand or a real benchmark in the title and the first 5 s, the way
  Amul, Chai Sutta Bar and Jio anchored earlier videos: "How a ₹20 kulhad stall beats a franchise chain on margin".
- The truth rules still hold: the trap, the failure rate and the brand comparison are verified and sourced on screen
  (a brand's figure from its filings or a named report). If it can't be confirmed, use a paradox the video's own
  maths proves ("packed all day, yet ₹38,000 of bills must be paid before he earns a rupee"). Brand names in text
  only — no brand logos, nothing that implies endorsement.

**Clarity — one idea, one hero.** Viewers watch on a phone and read one thing per beat. Past videos were sent back
as "too cluttered", "not clear" and "too fast to understand"; these rules are the fix.
- Each card: a kicker, a headline of at most 2–3 lines, and **one hero**: a real photo or footage, one big number, or
  one simple graphic (two bars, a scale, a chain, a phone). Never a headline + panel + photo + tape + chips stack.
- The same zones on every card, so the eye knows where to look. Short: headline y 236–600, hero about y 620–1400,
  source line at the foot. Long-form: text column left (or right when mirrored), hero on the other side.
- Short sizes: numbers 100 px or more, labels 40 px or more, the hero filling its zone (no empty lower half). A single
  strong hero on plain background is fine; empty space beats a second hero.
- Money maths is written out as big receipt rows (`₹5,00,000 × 10 % = ₹50,000`), never hidden in small type.
- **Draw what the voice names as the real thing, never as squares.** When the narration counts or names physical
  things, the graphic is built from those things, so picture and voice match one to one:
  - countable things are real photo cut-outs repeated to the spoken count: "300 cups" = 300 paper-cup photos filling
    a tray; "100 more" = 100 more of them, lit green
  - a layout is drawn with the object's real shape: a sleeper bus is a two-deck seat map with long berths and pillows,
    a driver's cab and wheels, not a 6 × 6 grid of squares
  - money is real coins or notes: a ₹15 price is 15 real ₹1 coins. Each cost takes its coins and swaps them for a
    photo of what it pays for (milk, tea, gas); the coins left over are the margin
  - time is a clock whose hands sweep the spoken hours; a calendar is a calendar page
  - abstract shapes (bars, dots, squares) only for quantities with no physical form: percentages, rates, indices

  Make the cut-out once (`cs photo … --as cup`, cut-out on by default) and repeat it in a `box()`. Several hundred
  `<img>` tags render fine. Label it "(illustration)" when the count or layout is schematic. Working examples:
  `processing/chai-business/src/scenes.js` (`tray()` cup grid, the 15-coin cost split, the 14-hour clock) and
  `processing/bus-business/src/scenes.js` (`berths()` seat map).
- **Chapter progress bar** for stories with clear stages — a money breakdown (REVENUE → COSTS → PROFIT), a
  process, a long-form video's chapters: `progress([['Revenue', t], ['Costs', t], ['Profit', t]], { end: outroStart })`
  (`references/api.md`). It starts after the hook and leaves before the outro (a Short: at the `blackout()`); one short word per chapter, 2–5 on a
  Short, up to 7 long-form, and the labels match the narration's own stages. Skip it on a single-idea Short, and
  don't stack it with the `dominoes()` chain, which already shows where the story is.
- A list stays on **one card**: each item lands as it is spoken and the earlier ones dim (`.out()` or a muted colour),
  so the viewer can read them all.
- **Say it once per screen — no repeated text.** A word or number appears in one place on a frame, never two: every
  block (kicker, headline, tape, stamp, label, panel value, maths line) adds something new or isn't there. Past
  repeats sent back: headline "₹300 each" + tape "× ₹300 each"; kicker "same bills" + headline "the bills stay the
  same"; kicker "left for the owner" + "left."; comment panels "salon?" under the headline "coaching centre or salon?".
  - The kicker gives context the headline doesn't (place, the maths, the role): "100 a night × 30 nights" over
    "3,000 plates a month", not "every month" over "a month".
  - A tape, stamp or label carries the next fact or a reaction ("₹30 each" under "100 plates an evening"; "wasted"
    on the drain), never the headline again.
  - When the headline names things, the pictures stay unlabelled (or numbered "option 1 / 2"); when the pictures
    carry labels, the headline says something else ("made fresh every morning" over photos labelled pani / potatoes).
  - The maths line skips the figure the headline already shows ("100 plates × ₹20" under "costs him ₹2,000").
  - Chapter-bar labels (`progress()`) are words no card's text uses ("Margin · Scale · Fixed · Risk · Lesson", not
    "Bills" over "now, the bills" or "Plates" over "100 plates a day"). The bar is on every card, so pick its words
    last, after the cards are written.
  - A kicker that names the subject owns that word for the card: "so, in a momo business" over "the food is
    *cheap*", not over "the momo is cheap".
  - Price chips under pictures carry only the price ("₹2" · "₹5" · "₹2.50" under flour / filling / chutney photos);
    the item names live in the headline, never in both.
  - A headline that changes mid-card replaces the first (`.out()`), it doesn't restate it.

  `cs check` warns `"x" is on screen twice` whenever a word (4+ letters) or number shows in two text blocks at once,
  checked each time something lands and at the card's end (`source()` lines, charts and props aside). The chapter
  bar's labels count as a block on every card where the bar shows. Working examples:
  `processing/pani-puri/src/scenes.js`, `processing/momo-stall/src/scenes.js`.
- Fixed colour meanings: each person or option keeps its colour all video (Rhea green, Arjun red); compared options get
  identical frames side by side, with a persistent label ("OPTION 1 · SELL").
- `cs check` counts the words on screen at each card's end and warns when a card carries too many (Short 20,
  long-form 30) or shows them too briefly to read.

**Rhythm and motion.**
- **Edit at the voice's speed.** A faster voice means faster cards, not the same cards squeezed: Shorts cut every
  2–3 s, long-form every 3–6 s (mean ≈ 4.5 s), and a big statistic still gets its 1.5–2 s to sit. Keep `music()` at
  `light` / `full` through the body — the bed's tempo is fitted to the edit, so a tighter edit lifts it too.
- **The 2.5-second rule:** the screen changes state every 2–2.5 s, Short and long-form alike: the next line lands,
  the active row lights while the previous one dims, the spoken number zooms or pulses, a counter steps, or the card
  cuts to full-bleed footage with bold kinetic numbers. Never one box sitting for 8–10 s while four bullets are read.
  That means building up the **same** card, not cutting to a new page; a new card comes with a new idea. `cs check`
  warns `static screen` past 2.5 s; animations inside a tick don't count, so add `punch(t, 1.02)` on those beats.
- **The first 5 s are never a slide:** no paper / light card and no plain colour + type before 5 s — real footage
  or rich, high-contrast dark visuals (navy / ink / cobalt with a photo, footage or chart). `cs check` warns.
  The one exception is the poster hook (`K(0, 'paper', { full: true, poster: true })`): a white page, but carrying
  the real place and props, with something landing every ≤ 2.5 s.
- Slow down for big statistics: let the number sit for 1.5–2 s (the edit's only pause; the voice doesn't stop).
- Every still moves: `pic()` / `bleed()` / `panel()` pan by themselves. Footage plays.
- No empty openings: the picture or chart arrives with the card, and a counter starts running from the card start
  toward its spoken value. The engine pulls anything timed at the cut most of the way in on its first frame; `cs
  check` looks at the rendered frame 0.25 s after every cut and warns when it is still (almost) empty.
- Mostly hard cuts (the card lands with a small forward kick and keeps pushing in). Vary the special ones by meaning,
  never the same one twice in a row: `'zoom'` into a big reveal, `'whip'` for "meanwhile" / comparisons, `'iris'` from
  a detail to the whole, `'leak'` for calm or history, `'flash'` only for the 1–2 biggest turns of a Short (about one
  per 75 s long-form), `'fade'` into the long-form outro (a Short ends on `blackout()`).
- Match cuts: when the same number or word continues onto the next card, `carry(old, new)` so it glides across the
  cut instead of vanishing and reappearing.
- `rack(picture, t)` pulls focus off a photo or footage as a big number lands over it.
- Each picture has one camera move (the pan); footage plays. Footage must cover its whole card — it freezes
  otherwise, and `cs check` warns.

**Type.**
- Kicker (red, small capitals) for the date, place or role.
- Headline in lower case, Inter Black, with one italic serif punch word (`*word*`: crimson on paper, yellow on dark).
  Its words land on their spoken times (`sync: 'S4'` or `at: [...]`).
- A second synced headline on the same card needs `t:`.

**Numbers and data — the truth rules.**
- Only figures the narration says or that you verified; each data card gets a `source()` line.
- `counter()` only runs through real values (a cumulative total, monthly figures in order). A gauge or needle that
  moves hides its number until it lands on the spoken figure: a paused frame must never read a number the narrator
  didn't say (a credit-score card once showed 426 while the voice said 650).
- Counts match the voice: "7 rules" means 7 on screen; the thumbnail's example figures are the video's own.
- `tchart()` joins real key points. Say so in the source line ("lines join the key points").
- `series()` plots real series.
- Anything illustrative (a candle path between the real open and close, a schematic route, an assumed return) is
  labelled illustrative on screen and in the fact-check.
- The ticker carries verified, dated items only.
- Colours: green only for gains / growth, red for losses / warnings, yellow for the one key figure.
- Investment takeaways carry "not investment advice; SIPs don't guarantee returns or protect against losses".

**Branding.**
- The @dhanhelp watermark is automatic.
- Small DhanHelp logo top-right on a dark hook card. The poster hook carries no logo (its claim fills that corner);
  the watermark carries the brand.
- Long-form outro card: logo, the "Dhan**Help**" wordmark, "Smart Personal Finance, Made Simple.", dhanhelp.in, a
  subscribe tape. Keep it brief, and never over the last spoken line.
- A Short has **no end card**: it ends on `D.blackout()`, a hard cut to black on the last spoken word (the watermark
  and the hook-card logo carry the brand).
- Navy / ink / cobalt (indigo) / paper backgrounds from `brand/tokens.css`.

**Sound.** The music bed is original and generated, nothing to license. `music()` levels follow the story:
`intro` on the hook, `light` as it starts, `full` as it builds, `drop` on the big turns (2–4 per long-form), back to
`intro` for the calm conclusion. The beat grid is fitted to the edit, so cuts and punches land on beats and drops on
bar lines; a riser swells into each drop by itself. `hush(t, 0.5)` drops the music out for a beat just before a
key number. `stress(t0, t1, 2–3)` lifts the voice on the key statistics and on the contrast words the script leans on
("nothing", "parked", "illegal", "survives"). Cuts, tapes, stamps,
chips, charts, counters and dominoes make their own sounds. The mix keeps the voice about 15 dB above the background.

## Pitfalls already hit

- Inside a `tick`, don't read the reused `c` variable; copy it first (`const c0 = c;`), or animations jump to the
  last card's time.
- A synced second headline without `t:` shows its first word at the card start.
- Undrawn chart segments with round caps show as dots; `tchart` hides them, so keep that if you edit it.
- Tags of `bleed()` sit bottom-right; keep `source()` lines short (they size to their text) and tickers clear of tags.
- The last domino lying flat covers its legend if the row sits too low: keep the row's `y` near 230 (long-form).
- Bright photos (petrol stations, white buildings) need `fade ≥ 0.75, dim ≥ 0.3` behind white type.
- Wikimedia rate-limits bursts (HTTP 429, or an HTML page saved as the "video"); the scripts wait and retry. For 4K
  or long files make the contact sheet from the transcoded copy (`clip-sheet --transcode 1080`), but cut the clip
  itself (`cs clip`) from the original file so the 4K render keeps its detail.
- **Slideshow footage.** Some Commons uploads (often Theora `.ogv` from phones) say 30 fps but repeat each picture
  for 0.3–0.5 s; the empty packets hide it from `ffprobe`'s frame rate, and the render looks like the video is lagging.
  `cs clip` measures the real rate (non-empty packets, and unique frames written) and prints `WARNING slideshow
  footage`; `cs check` repeats it for every card using the clip. Replace the clip — don't ship it.
- Corporate / government footage often has burned-in text; pick stretches without it from the clip sheet.
- 24 / 25 fps footage and slow motion are blended to 30 fps by `cs clip` (`--interp`); blending ghosts fast motion a
  little on a single still — judge it playing, and use `--interp mci` for heavy slow motion.
- A hand-built `box()` whose parts fade in from their own `tick` is invisible to the engine's timing — only the
  rendered cut check sees an empty opening on it.
- A small "(file photo)" tag or kicker is small print; `cs check` doesn't count it toward the words on a card, so
  don't move real content into tiny type to dodge the word warning.
- `clips.js` is rebuilt from every `assets/clips/*/meta.json`, so a clip without `meta.json` disappears. `cs clip`
  and `cs capture` write it.

## Files

| Path | What it holds |
|---|---|
| `scripts/cs` | the one command: `new`, `cut`, `find-photo`, `photo`, `find-clip`, `clip-sheet`, `clip`, `capture`, `data`, `check`, `preview`, `build`, `thumbs`, `setup` |
| `scripts/cut_check.py` | part of `cs check`: renders the frame after every cut and warns on empty openings |
| `assets/engine/cs.js` | the card engine (cards, type, pictures, footage, props, charts, sound cues, layout checks) |
| `assets/engine/docu.js` | the documentary layer: `window.DOCU`, incl. the chapter progress bar `progress()` (see `references/api.md`) |
| `assets/engine/` (rest) | page, renderer, music + effects mixer, fonts, Lucide icons; copied into every project on each check / build |
| `assets/example-longform/` | the market-crash documentary: `scenes.js`, transcript, credits, `thumb.html`, capture steps, fact-check, publishing copy |
| `assets/example-short-layouts/scenes.js` | every DOCU helper placed in the Short's safe area |
| `assets/example-short-poster-hook/` | the poster-hook format (dhaba-business-v2): `scenes.js` (card 1 = the hook, card 9 = its framed callback, the `stage()` pattern, the old-transcript word map for a re-recorded voice) and `thumb.html` (variant `d` = the hook as the thumbnail) |
| `scripts/say_fallback.py` | stand-in for `voice-clone/say.py`: script → Kushagra's ek33 GPT-SoVITS voice, best of N takes by read-back |
| `assets/templates/thumb.html` | the thumbnail template (3D dominoes, crash line, contrast cards, tape, stamps) |
| `references/api.md` | every CS and DOCU call |
| `references/publishing.md` | thumbnails, titles, chapters, description, credits, fact-check file |
| `references/script.md` | writing, rating and tightening scripts for this format; making them voice-ready |

**Troubleshooting:**
- `word not found` → look the word up in `build/transcript.txt` (numbers split: `7`, `.5`).
- `image did not load` → run `cs photo` first.
- `same background twice` → change the card's `bg`.
- `static screen` → land the next line, dim the previous row, `punch()` the spoken number, or cut to footage.
- `light "paper" card in the first 5 s` / `plain colour and type in the first 5 s` → open on footage or a dark card with a picture.
- `empty opening` → time the card's picture / number / first word at the card start (`t: c`), or start the card later.
- `N words on screen` → keep the headline and one hero; let earlier lines leave with `.out(t)`, or split the card.
- `too fast to read` → hold the card longer (start the next one later), or cut words.
- `"x" is on screen twice` → say it once: change the kicker / tape / label to a new fact, drop the label under a
  named picture, or `.out(t)` the first block before the second lands.
- `runs out … and freezes` → re-cut the clip longer (`cs clip … --dur`), or lower `rate`.
- `slideshow footage` → the source holds each picture for several frames: cut another stretch or use another upload.
- `no capture "x"` → run `cs capture` first.
- A missing tool → run `cs setup`, and say which tool is missing.
