# Toolkit — everything you call from `src/scenes.js`

Two layers, both loaded on every page:
- **`window.CS`** (`cs.js`) — the card engine: cards, type, pictures, footage, props, sound, layout checks.
- **`window.DOCU`** (`docu.js`) — the documentary layer built on it: background-checked cards, fast kinetic type, the
  slow pan on every still, full-bleed footage, counters, real-data charts, the 3D chain device, panels, ticker, phone
  screen capture. **Write new videos with DOCU** (see the section at the end); drop to CS for anything it doesn't cover.

All times are seconds on the narration clock; positions are pixels on the page — 1920 × 1080 for a long-form video
(`src/format.js` = landscape), 1080 × 1920 for a Short — with y growing downward. These are layout pixels: `cs build`
draws the page at 2× into a 4K file (3840 × 2160 / 2160 × 3840; `--scale 1` for a 1080p draft). `assets/example-longform/scenes.js`
uses almost every call; `assets/example-short-layouts/scenes.js` shows the same helpers placed for a Short.

```js
const { storyboard, card, kicker, headline, line, big, stat, quote, tape, stamp, tag, photo, pic, backdrop, cross, ring, underline,
  icon, phone, bars, clock, doc, paper, dates, logo, cta, punch, captions, thumbnail,
  T, W, seg, cast, sfx, music, stress, flash, shake } = window.CS;

storyboard(async () => {
  music(0, 'intro'); music(seg('S2').start, 'light'); music(seg('S5').start, 'drop');

  card(0, { bg: 'paper' });                                // the hook: everything at t 0 is on frame one
  kicker('30 December 2014', { t: 0 });
  headline('amit shah\n*discharged.*', { t: 0, stagger: 0 });
  photo('assets/photos/shah.png', { t: 0, tag: 'Amit Shah' });

  card(seg('S2').start - 0.15, { bg: 'navy' });             // a cut, on the next sentence
  kicker('Nagpur · 1 December 2014');
  headline('the judge\nhearing his case\n*died.*', { sync: 'S2' });
  photo('assets/photos/loya.png', { t: T('S2', 'judge'), tag: 'Judge B.H. Loya' });
  thumbnail(1.2);
});
```

Only import what you use. `storyboard()` loads the fonts, builds the cards, waits for every picture, runs the
layout checks and reports to `cs check`.

## Timing

| Call | Returns |
|---|---|
| `T('S3', 'lakh')` | start of the word "lakh" in sentence S3 (exact match first, then prefix) |
| `T('S3', 'she', 1)` | the second "she" in S3 |
| `T('S3', 'lakh', 0, 'e')` | when that word ends |
| `W('time', n)` | the same, across the whole narration |
| `seg('S3').start`, `.end`, `.text`, `.words` | a sentence |
| `cast({ S2: 'B' })` | which voice speaks a sentence (two-voice videos) |

Start a card about 0.1–0.15 s before its sentence (`seg('S3').start - 0.15`), so the cut lands with the first word.

## Cards

`card(t0, { bg, in, at, top, kb, watermark, quiet })` — a new poster from `t0` until the next card cuts in.
Everything created after it goes on it. Cards must be in time order; the first is `card(0)`.

| Option | Meaning |
|---|---|
| `bg` | `'paper'` (off-white, default) · `'navy'` · `'ink'` (near black) · `'red'` · `'cobalt'` |
| `in` | how it arrives — see the table below. Default `'cut'`. |
| `at` | `[x, y]`: where an `'iris'` opens from (default the centre) |
| `top` | where the flow of text starts (default y 236) |
| `kb` | slow push-in speed per second (default 0.011). It eases in, never stops dead, and on a long card it is slowed so the total stays ≤ 6 %. 0 = still |

| `in` | Looks like | Use it for |
|---|---|---|
| `'cut'` | hard cut; the new card lands with a 2 % forward kick and keeps pushing in | most cards |
| `'flash'` | the same cut through a short flash | a turn of the story — at most 2 in a Short, about one per 75 s long-form (`cs check` warns) |
| `'zoom'` | the old card rushes in and blurs, the new one lands out of the blur (with a riser) | into a big reveal or number |
| `'whip'` | both cards fly left together with motion blur | "meanwhile", "on the other side", a comparison |
| `'iris'` | a circle opens from `at` | from a detail out to the whole picture |
| `'leak'` | soft crossfade under a warm light leak | calm, history, the conclusion |
| `'push'` / `'slide'` | pushes the old card left / slides up over it | the end card |
| `'fade'` | crossfade | into the long-form outro |

Special transitions (`zoom whip iris leak push slide`) never twice in a row. Whatever arrives with the cut (an item
whose `t` is within 0.2 s after the card start) is already most of the way in on the cut's first frame, so a card
never opens on an empty screen; pass `exact: true` to an item to keep its own timing.
| `watermark` | `false` hides the `@handle` on this card |
| `quiet` | no cut sound |

Theme colours per background (`CS.THEME[bg]`): `fg` (headline ink), `acc` (italic punch: crimson on paper, yellow
on navy / ink), `kick` (kicker, stamps, crosses: red), `muted`, `disc` (the photo disc), `tag`. Wherever an option
takes `color`, pass one of these names or a hex value.

**Flow.** Text blocks without a `y` stack under each other from the card's `top`: kicker → headline → line → …
Pass `y` to place a block exactly (it then leaves the flow alone), `x` to move it off the left margin (72), `w` to
limit its width, `align: 'center'` to centre it.

## Text

| Call | What it makes |
|---|---|
| `kicker(str, { t, color, size })` | red dash + small capitals: the date, place or role (slides in whole, so a paused frame never shows a clipped word) |
| `headline(markup, { t, sync, at, stagger, size, font, color, accent, align, gap })` | the poster headline (below) |
| `line(str, { t, font, size, color, upper, align, wrap })` | one line of supporting text — `font`: `'mono'` (typewriter capitals, default) · `'serif'` (italic) · `'sans'` · `'hand'` (handwriting) |
| `big(str, { t, size, color })` | one giant slab word in capitals that slams in (`NEVER`, `REMOVE`) — with a hit |
| `stat(from, to, { t, dur, fmt, size, color, font })` | a number that runs to its value: `stat(0, 22.92, { fmt: (v) => '₹' + v.toFixed(2) + ' cr' })` |
| `quote(str, { t, size, mark })` | a pull quote in italic serif with coloured quote marks |
| `tape(str, { t, x, y, cx, rot, size, color, ink })` | black capitals on yellow tape, slapped on (rot −3° default) — with a thud |
| `stamp(str, { t, x, y, cx, rot, size, color })` | a rubber stamp (rot −8°) — with the stamp sound and a jolt; may overlap things |
| `tag(str, { t, x, y, right, bottom })` | the black name strip; default spot right 190 / bottom 470 (inside the Shorts safe area) |

**Headline markup.** `\n` starts a line. `*words*` are the italic serif punch in the accent colour. `[words]` get a
yellow highlighter swipe. Write lower case, as in the reference: `'5 judges.\none *voice.*'`.

**When the words land.**
- `sync: 'S4'` (or `['S4', 'S5']`): each word lands on its spoken time in that sentence; words not in the sentence
  land just after the previous one; the first word comes in with the card. This is the usual way.
- `t` + `stagger` (default 0.06): words one after another from `t`. `stagger: 0` = all at once (the hook).
- `at: [t1, t2, …]`: a time per word. Every space-separated token is a word, including separators such as `·` and
  `→`: `'50 · 30 · 20.'` takes five times, not three.

Every text call returns a part with `.out(t, { to: 'fade' | 'up' | 'down' | 'left' | 'wipe' })`, `.pulse(t, amt)`,
`.el` and `.box` (`[left, top, right, bottom]`). A headline's `.out()` / `.pulse()` act on all its words.

## Pictures

`photo(src, { t, cx, bottom, h, disc, discR, discY, tag, kb, anim })` — a cut-out photograph standing on the bottom
edge (`bottom`, default 1920), `h` tall (default 1080), centred on `cx`, rising in; behind it a solid disc (`disc:
false` for none, or a colour) of radius `discR` (330) centred at `discY` (about 62 % up the picture). `tag` adds the
name strip. Slow push-in by default. Returns `{ disc, pic, tag, img, out(t) }`.

`backdrop(src, { t, pos, fade, dim, kb, tag })` — a real photograph filling the whole card behind everything on it
(always drawn first, whatever order you call it in). The top fades into the card's colour so the kicker and headline
read; `fade` (0–1, default 0.62) is how far down that colour reaches, `dim` (0.25) how much of it stays over the rest
of the photo. `pos` is the crop (`'50% 60%'`). Fades in, then a slow push. Best with a portrait-friendly subject — a
tower, a statue, a street, a plant on a hillside; a wide panorama crops to its middle, so use it as `pic()` instead.

`pic(src, { t, x, y, w, h, frame, rot, outline, pos, tag })` — a rectangular picture: `frame: 'torn'` (default:
torn out of a newspaper with a red edge) or `'plain'` (white border, shadow). `pos` is the object-position for the
crop (`'50% 30%'`). Drops in with a paper rustle.

**Real footage.** `backdrop('clip:<id>', { seek, rate, … })` and `pic('clip:<id>', { seek, rate, … })` play a clip
prepared by `cs clip` instead of a still: it starts the moment the picture appears (`seek` seconds into the clip,
default 0), plays `rate` times as fast (default 1) and holds its last frame. Every frame is exact to the narration,
so a card can be rendered on its own like any other. Cut clips a little longer than the card they sit on: `cs check`
warns when a clip runs out and would freeze. With `rate` ≠ 1 neighbouring frames are blended, so slow motion glides
(for heavy slow motion, bake it in with `cs clip … --speed 0.5 --interp mci` instead).

`cs clip <name> <file|url> --as <id> --from <s> --dur <s> --shape portrait|wide|square|<W>x<H> [--cx --cy --zoom]
[--speed] [--interp auto|blend|mci|none] [--bw] [--blur x,y,w,h] --source <file page>` — 24 / 25 fps sources and `--speed` are
retimed to 30 fps by blending frames (`auto`), so pans don't judder; `mci` builds in-between frames (slow motion). It
downloads once into `photos/raw/clips/`, cuts, crops (centred on `--cx` /
`--cy`, 0–1 across the source; `--zoom` > 1 crops tighter, e.g. past a broadcaster's watermark), writes 30 fps
frames to `assets/clips/<id>/` (at up to `--res` 2× the layout size, for the 4K render, never past the source's own
pixels) and the credit to `photos/credits.json`. It measures the source's real frame rate over the stretch and prints
`WARNING slideshow footage` when an upload that claims 30 fps holds each picture for several frames — replace it. `portrait` (1080×1920) is for `backdrop()`;
a 16:9 1080p source is upscaled ×1.78 there, so prefer a 4K original or use it as a `pic()` (`wide`, or e.g.
`1080x800`). Colour, slightly muted, by default; `--bw` matches the photos. Find footage with a Commons search
for `<subject> filetype:video` (NASA, government and many news-conference uploads are public domain or CC BY).

`cs photo` prepares the files; the path to use is always `assets/photos/<id>.png`. Both `cs photo` and `cs clip` take
`--blur x,y,w,h` (fractions of the source, repeatable) to hide a QR code, a phone or account number, or a number plate. `cs find-photo` finds them:
`--wiki "<article>"` (that article's free pictures), a search query (Commons + Openverse), `--sheet <file.jpg>` (a
numbered contact sheet to look at), `--source commons|openverse|all`, `--min <px>`.

## Marks

| Call | What it makes |
|---|---|
| `cross({ t, x, y, w, h, color, width })` | a big red X drawn over that box, two strokes |
| `ring({ t, x, y, w, h, color, width })` | a hand-drawn ring around something |
| `underline({ t, x, y, w, color })` | a quick marker stroke under a word |
| `icon(name, { t, cx, cy, size, color, stroke, disc })` | any Lucide icon (lucide.dev/icons), big, in the card's ink; `disc: true` puts it on the red disc |

## Props

| Call | What it makes |
|---|---|
| `phone({ t, cx, cy, w, src, icon, label, hangup })` | a smartphone on a call — a photo (`src`) or icon on the screen, `label` ('VIDEO CALL · 00:01'), a red hang-up button. Put a `cross()` over it for "never do this" |
| `bars({ t, x, y, w, h, n })` | prison bars dropping over the picture under them |
| `clock({ t, cx, cy, r, time: [h, m], spin, arc: [fromMin, toMin], arcColor })` | a wall clock: the minute hand sweeps `spin` turns per second; `arc` lights a slice (a deadline) |
| `doc({ t, cx, cy, w, h, rot, title, lines, stamp })` | a sheet of paper (memo, FIR, order) with a typewritten title, scribbled lines and an optional stamp |
| `paper({ t, cx, cy, w, masthead, date, title, size, rot })` | a newspaper clipping: generic masthead (never a real paper's name), dateline, headline, columns |
| `dates([[date, label], …], { t, y, at, hi, color })` | a timeline across the card; `hi` is the index to highlight, `at` the time each date lands |
| `logo({ t, cx, cy, size })` | the channel logo from `brand/` (nothing while there is none) |
| `cta({ t, line, button, buttonColor })` | the end card's block: channel name (from `brand.json`, `highlight` part in the accent), a line, a yellow button |

## Camera and screen

| Call | What it does |
|---|---|
| `punch(t, z = 1.06, dur = 0.35)` | the current card kicks in by `z` and settles — on the key word |
| `carry(from, to, { dur = 0.5 })` | a match cut: `to` (on the new card) starts exactly where and as big as `from` sat on the old card, then glides to its own place — the same number or word carried across the cut. Pass what `num()`, `counter()`, `pic()`, `headline()`, `chip()`… returned; best on a plain cut. Also `DOCU.carry`. |
| `shake(t, amp = 12, dur = 0.3)` | the frame jolts |
| `flash(t, { o, dur, color })` | the screen flashes (`in: 'flash'` cards already do) |
| `thumbnail(t)` | the frame `cs thumb` uses (default: the first card at 0.9 s); the real thumbnails are designed in `src/thumb.html` and rendered by `cs thumbs` |
| `captions({ keys, maxWords })` | word captions just above the Subscribe / description zone (ending y 1470) — off unless the user asks; `keys` are words to colour |

## Charts

Only figures the narrator says; one series, one axis, value labels in ink, the highlighted bar in the accent colour.

| Call | What it makes |
|---|---|
| `barchart([{ label, value, text, color }, …], { t, at, x, y, w, h, hi, max, color })` | bars growing from a common baseline (negative values grow down — a diverging comparison); `text` is the value label, `hi` the highlighted bar (default the last), `at` when each bar grows |
| `linechart([{ v, text, label, at }, …], { t, x, y, w, h, ref: { v, label }, min, max })` | a line drawn point to point (evenly spaced: a sequence of narrated values, not a time scale), each point a dot with its value; `ref` a dashed reference line (an issue price) |

## Sound

`music(t, level)` — energy of the documentary bed from `t`: `'intro'` (pad and clock only), `'light'` (pulse
starts), `'full'` (kick, motif, hats), `'drop'` (a sub boom, then full; a build bar is added before it). The tempo
and the grid's start are fitted to the edit (`cs build` prints "beat grid: … N of M edit accents within 40 ms of a
beat"): cuts, punches, stamps and hits land on beats where possible and every drop on a bar line. A riser swells into
each drop by itself.

`hush(t, dur = 0.6)` — the music drops out for a moment and swells back: the beat of silence before a key number.

`sfx(type, t, { gain, dur, pitch })` — `pop tick ding whoosh swish thud stamp hit tada click bell riser stop dip
record crash groan slot boom paper shutter type`. `riser` and `type` take `dur`; `stop` silences the music for
`dur` (with `gain: 0` it makes no sound itself — use it under `record`); `dip` lowers the music by `db` for `dur`.

`stress(t0, t1, db = 3)` — the voice louder (or softer, negative) between two times, ±6 dB at most.

Every effect has four takes (fresh noise, slightly different pitch, small level changes), never the same take twice
running, so repeated cuts don't sound like one sample on repeat.

Automatic, don't add again: swish on each cut (whoosh on slide / push / whip / leak, riser + whoosh on zoom), thud under `tape()`, stamp + jolt with
`stamp()`, hit with `big()`, paper rustle with `pic()` / `doc()` / `paper()`, two swishes for `cross()`, one for
`ring()`, a pop with `icon()`, ticks with `clock()`, a thud as `bars()` land. Pass `quiet: true` to any of them to
silence it.

## Layout checks (`cs check`)

Printed as `warning:` lines — fix them all before building:

- the first card does not start at 0
- a card shorter than 1.1 s
- **static screen**: more than 2.5 s with nothing new on a card (Short and long-form) — a word, a row lighting, a
  `punch()`, a cut. Animation inside a `tick` is invisible to it, so add `punch(t, 1.02)` on those beats
- **the first 5 s**: a light (`paper`) card, or a dark card with only colour and type, before 5 s — open on footage or
  a dark card with a photo, footage, chart or graphic
- text, or a picture / prop (`pic`, `doc`, `phone`, `clock`, `icon`, `logo`, with 30 px slack for torn edges),
  outside the YouTube Shorts safe area `CS.SAFE`: above y 200, below y 1480 (channel name, Subscribe button,
  description), off the sides (x 72 – 1008), or right of x 900 below y 880 (like / comment / share column)
- a cut-out `photo()` whose head (its top third) drops below y 1480
- two text blocks overlapping (stamps are allowed to)
- **empty opening**: 0.25 s after a cut (after the transition, for fade / leak / iris) the frame still shows almost
  nothing — checked on rendered frames by `scripts/cut_check.py`, so hand-built `box()` graphics count too
- more flash cuts than the biggest turns need, or two flashes close together; a special transition twice in a row
- footage that runs out before its card ends (it would freeze), or footage upscaled more than ×1.35
- too many words on screen at a card's end (Short 20, long-form 30; small print under 32 / 30 px, tags and `source()`
  lines don't count), or more words than the card is long enough to read (about 4 words a second plus half a second)
- the same kind of shot (type only, photo, footage, data, number, chain, capture) for over 15 s on a Short / 30 s
  long-form — break the run with something of another kind
- **repeated text**: the same word (4+ letters, simple plurals folded) or number (2+ digits, "₹55,000" = "55000") in
  two text blocks on screen at once — kicker, headline, line, tape, stamp, tag, panel, hand-built boxes; checked each
  time something lands and at the card's end. The `progress()` chapter labels count as one more block wherever the
  bar shows. `source()` lines and anything drawn in SVG (charts, clock, dominoes, icons) are skipped

They do not judge taste or rhythm, or where the subject of a backdrop falls — that is what the previews are for
(`cs preview` shades the reserved zones red; `--no-guides` turns that off; `cs preview <name> cuts` shows a strip of
frames across every cut).


---

# DOCU — the documentary layer (`docu.js`)

```js
const CS = window.CS, D = window.DOCU;
const { kicker, line, tape, stamp, big, backdrop, cross, ring, icon, doc, barchart, logo, punch, carry, hush, thumbnail, T, seg, sfx, music, stress, shake } = CS;
const { K, headline, box, pic, bleed, rack, chip, arrow, num, counter, source, dominoes, tchart, series, scale, panel, check, ticker, phoneCapture, progress, blackout, NEVER, PAST } = D;
const { RED, GREEN, YEL, WHITE, MUTED } = D.COLORS;
D.storyboard(async () => { … });          // like CS.storyboard, and waits for every image the helpers add
```

## Cards and type

| Call | What it does |
|---|---|
| `K(t, bg, o)` | `card()` that throws if `bg` repeats the previous card's, and marks the cut (so `cs preview <name> cards` finds every card end). Mirrored split in landscape: `K(t, 'ink', { colX: 1060, colW: 780 })` puts the text column on the right; `{ full: true }` for centred / full-width cards. `{ poster: true }` marks the poster hook (a white page allowed in the first 5 s, as long as it carries a picture). |
| `headline(markup, o)` | `CS.headline` with fast word entrances (0.2 s, punch word 0.3 s). **A second synced headline on the same card needs `t: S('S7') - 0.1`**, or its first word is pinned to the card start. |
| `num(str, { x, y, size, color, glow, sound })` | a big figure in Inter Black, popping in with a hit (glow: a CSS colour for a halo) |
| `counter([[t, value], …], { fmt, x, y, size, color, glow })` | a figure that runs through the given values — **only real values** (a total that really grew, monthly figures in order: `[[c, 31961], [T('S110','SIP'), 32297], [T('S110','32'), 32490]]`). One smooth run through every step (never overshoots a value; a repeated value holds still), settling on the last. |
| `source(text, t, { x, y, w })` | the small source line every data card carries (bottom of the safe area) |
| `chip(x, y, icon, text, { t, size, color, icolor, tail, tailColor, border })` | a pill: Lucide icon + text + optional `tail` (`'↑'`, `'↓'`) |
| `arrow(x1, y1, x2, y2, { t, color, width })` | an arrow that draws itself |
| `check(x, y, ok, text, t, { size })` | a ✓ / ✕ advice row |
| `box(x, y, w, h, html, { t, anim, free })` | any custom HTML / SVG block (counts as a hand-built graphic for the variety check), timed; give it `a.it.tick = (t) => …` to animate it. `free: true` skips the safe-area check (backgrounds, overlays). **Inside a tick never read the reused `c` variable — copy it first: `const c0 = c;`** |

## Pictures and footage

| Call | What it does |
|---|---|
| `pic(src, o)` | `CS.pic` (framed photo or `'clip:id'` footage); stills get a slow zoom + pan, alternating direction — their only camera move, at the same speed on short and long cards, still moving at the cut. `amp` = pan size in px (default 50). |
| `rack(a, t, { blur = 7, dim = 0.25, dur = 0.45, back })` | pull focus off a picture (`pic`, `bleed`, `panel`) at `t`: it softens and darkens so the number landing over it owns the frame; `back` pulls focus back |
| `bleed(src, { t, pos, fade, dim, dir, tag })` | full-frame photo or footage behind the card with a legibility gradient on the text side (landscape: from the left; Short: from the top). Bright photos: `fade ≥ 0.75, dim ≥ 0.3`. Centred type over footage: `dir: 'none', dim: 0.75`. Stills pan. |
| `phoneCapture({ id, t, cx, cy, w })` | a phone playing a `cs capture` recording from `t` (the card start), a fingertip gliding to each recorded tap with a ripple, and a number pad that slides up while digits are typed |
| `ticker([[key, value, up], …], { t, y, speed })` | the glowing red market strip along the foot of the card — verified, dated items only (`['USD/INR', '95.14 · 30 MAR · RECORD', false]`) |

## Data (real values; label anything illustrative on screen)

| Call | What it draws |
|---|---|
| `tchart({ t, x, y, w, h, xmin, xmax, ymin, ymax, yticks, xticks: [[x, 'Jan'], …], fmtY, pts, refs, upColor, downColor, areaColor, padL, lsize })` | dated key points joined point to point; each segment draws on its point's `at` (spoken word); where segments run straight into each other the line keeps its speed through the point, and it only eases where it starts or stops. `pts: [{ x, y, label, sub, at, pos: 'above' \| 'below', dx, dy, draw }]`; `at: PAST` = already drawn, `NEVER` = hidden (reuse one chart object across cards). `refs: [{ y, label, color, at }]` dashed lines (targets). |
| `series({ t, x, y, w, h, xmin, xmax, ymin, ymax, yticks, fmtY, xticks, pts: [[x, v], …], color, title, t0, t1, refs, end, base })` | a dense real series (from `cs data fred`) revealed left → right between `t0` and `t1` with a moving head; `end: { x, y, label, at }` the closing label; `base: 0` fills to zero (outflows). Stack two to compare (US yield vs FPI outflow). |
| `scale({ t, x, y, w, max, min, ticks: [{ v, label, sub, at }], marks: [{ v, label, color, at }] })` | a horizontal scale with zones (correction −10 %, bear market −20 %) and a marker that fills to it |
| `panel(x, y, w, h, { t, img, imgH, pos, title, value, vcolor, vsize, vAt, sub, sAt, border, glow })` | split-screen card (photo on top pans), value and line appear on their words |
| `CS.barchart(…)`, `CS.linechart(…)` | still available (negative bars for outflows / falls) |

## The chain device — `dominoes(o)`

N isometric 3D dominoes (3–6) with real shadows, each engraved with a Lucide icon and its number; a domino tips with
gravity, leans on the next one, and lies flat when the chain finishes; a fallen domino turns red and its icon lights
up yellow. A legend under the row names them.

```js
const CHAIN = { labels: ['WAR & OIL', 'THE RUPEE', 'FOREIGN SELLING', 'THE FED', 'THE AI TRADE'], icons: ['droplet', 'indian-rupee', 'globe', 'landmark', 'cpu'] };
dominoes({ ...CHAIN, t: c + 0.05, y: 230,
  falls:  [-1, -1, T('S55', '3') - 0.4, null, null],   // −1 already down · time it tips · null stays up
  reveal: [-1, -1, T('S55', 'domino'), null, null],     // when label + icon show (default: when it falls; NEVER = '?')
  hi: 2, hiFallen: 2 });                                // the one in focus (yellow)
```
Options: `cx` (centre x), `y` (top), `scale` (landscape 1.05, Short 0.95), `gap`, `yaw`, `ly` (legend y), `lsize`,
`legend: false`. Use it as the **chapter card** for a list-shaped story (reasons, mistakes, steps) — the teaser
(all '?'), one card per chapter (the next one tips), the recap (all fall on their words), and the comment prompt
(all standing, numbered).

## The poster hook — `posterPage`, `posterClaim`, `moneyTag`, `scene`, `prop`, `note`

Frame one = the main thumbnail come alive (SKILL.md, "The format"). Model: `assets/example-short-poster-hook/scenes.js`.

```js
K(0, 'paper', { full: true, poster: true });
const { posterPage, posterClaim, moneyTag, scene, prop, note, POSTER } = D;
posterPage(0);                                                          // white page + faint grid
scene(P('nh53'), { t: 0, y: 640, h: 830, pos: '60% 50%' });             // the real place, faded into the page, pushing in
const bus = prop(P('bus'), { t: 0, x: 470, y: 1095, w: 430, h: 337 });  // cut-out props on its ground
const plate = prop(P('thali'), { t: 0, x: 66, y: 1140, w: 250, h: 298 });
posterClaim('THIS DHABA FEEDS', 'BUS DRIVERS FREE', { t: 0 });          // black over red, centred
moneyTag('STILL KEEPS ₹1,85,000 / MONTH', { t: 0 });                    // green
note('this one', { t: 0.4, x: 80, y: 680, size: 84 });                  // handwriting
arrow(230, 790, 420, 990, { t: 0.55, color: '#FFFFFF', width: 20 });    // white outline under …
arrow(230, 790, 420, 990, { t: 0.55, color: POSTER.INK, width: 10 });   // … the dark arrow
ring({ t: T('S1', 'keeps'), x: 96, y: 528, w: 888, h: 130, color: POSTER.GREEN, width: 9 });
arrow(bus.x + 50, bus.y + 85, plate.x + 264, plate.y + 110, { t: T('S1', 'drivers'), color: '#E5383B', width: 11 });
stamp('₹0', { t: T('S1', 'free') - 0.05, cx: 165, y: 990, size: 104, rot: -10 });
line('(illustration · NH 53 file photo, KSRTC bus)', { t: 0, x: 72, y: 1446, font: 'sans', size: 24, color: '#6B6B6B' });
```

| Call | What it does |
|---|---|
| `posterPage(t)` | the white page with a faint 28 px grid, full frame, behind everything on the card |
| `posterClaim(l1, l2, { t, y, size1, size2, x, w, align })` | the claim: line 1 black, line 2 red, Anton, centred in the safe width (Short y 210, 116 / 130 px; landscape y 40, 84 / 104 px) |
| `moneyTag(text, { t, y, size, rot, color, align })` | the green money tag (Short y 548, 62 px; landscape y 250) |
| `scene(src, { t, x, y, w, h, pos, framed, tag, push })` | the real place: on the poster page it fades into the white (radial mask, free of the safe-area check); `framed: true` = a rounded photo with a border for a dark callback card, `tag` = its red file-photo / illustration tag. Pushes in over 9 s (`push`, default 0.07). Counts as a photo. |
| `prop(src, { t, x, y, w, h, enter, from, rim })` | a cut-out on the scene: `enter: 'none'` (there from `t`), `'pop'`, or `'drive'` (slides in from `from` px to the right over 0.75 s, with a whoosh). `rim: true` = thin white rim. Returns `{ a, x, y, w, h, cx, cy }` for arrows and stamps. |
| `note(text, { t, x, y, size, color })` | a handwritten note: dark ink on the poster page, white with a shadow on a dark card |
| `POSTER` | `{ INK, RED, GREEN }` — the poster's ink, red and green |

## How a Short ends — `blackout(t)`

```js
D.blackout(E('S14') + 0.15);   // the last spoken word + a breath: a hard cut to pure black, then the video ends
```
A Short has no end card. `blackout(t)` cuts to pure black (bg `black`, no watermark, no cut sound) and stops the music
with it; prepare the voice with `cs new … --tail 0.4` so only a few black frames follow. The layout and cut checks skip
this card, and `cs build` doesn't count a black stretch that runs to the end. Long-form keeps its outro card.

## Chapter progress bar — `progress(chapters, o)`

A subtle bar of 2–5 named chapters (long-form up to 7) that shows how far along the story is. It sits above the
cards, so it holds still through every cut, zoom and whip, and takes the colours of the card under it: the current
chapter fills in the card's accent (yellow on dark, crimson on paper) from its start to the next chapter's start,
finished chapters stay full, later ones wait as a faint track. The current label pulses once when its chapter begins.

```js
const out = E('S23') + 0.85;                                   // the outro card's start
progress([['Revenue', S('S3') - 0.1], ['Costs', S('S6') - 0.1], ['Profit', S('S15') - 0.1]], { end: out });
```
- `chapters`: `[[label, t], …]` or `[{ label, t }, …]`, in time order; `t` = the chapter's first spoken word (the
  same time as the card that opens it). Labels: one short word each (REVENUE, COSTS, PROFIT); long ones are shrunk
  to fit and `cs check` warns.
- `o.end` — when it leaves (default: the end of the narration; pass the outro card's start, or a Short's `blackout()` time). `o.t` — when it
  arrives (default: the first chapter). Keep the hook before the first chapter, so frame one stays a clean poster.
- `o.hide: [[t0, t1], …]` — stretches it stays off (a full-frame chart, a capture whose top it would cover).
- Place: Short — y 134, x 72–900, under the watermark and above the kicker, clear of YouTube's search / menu icons.
  Long-form — top right (y 38, 980 wide), balancing the watermark; `pos: 'bottom'` puts it at y 1030 (hidden under
  YouTube's controls while they show). `x`, `y`, `w`, `size` override.
- `even: false` — segment widths follow the chapters' lengths (default: equal widths, read as a list).
- `sound: true` — a soft click as each chapter starts (default silent).

