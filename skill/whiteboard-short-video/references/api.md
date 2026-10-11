# Storyboard toolkit

Everything you call from `src/scenes.js`. All times are seconds on the narration clock; all
coordinates are pixels inside the current scene (x 0–1080, y 0–1920, y grows downward).

Contents: [Skeleton](#skeleton) · [Timing](#timing) · [Scenes and camera](#scenes-and-camera) ·
[Drawing](#drawing) · [Text](#text) · [Characters](#characters) · [Whiteboard kit](#whiteboard-kit) ·
[Staging helpers](#staging-helpers) · [Icons](#icons) · [Charts](#charts) · [Sound and music](#sound-and-music) ·
[Recipes](#recipes) · [Gotchas](#gotchas)

The engine is shared with the pencil-explainer skill, restyled as a whiteboard: white board,
near-black marker lines 35 % thicker than the numbers you pass, solid colour fills, a marker
that follows whatever is being drawn. Where this file says "pencil", read "marker".

## Skeleton

```js
const { stroke, text, paint, grad, highlight, hatch, group, T, W, seg, sfx, shake, music, C, ease, lerp, clamp01 } = window.E;
const { circ, rr, loop, arrowD, rays, starD } = window.ART;
const { actor } = window.ACT;
const { storyboard, scene, shot, frame, pop, popText, pulse, fadeOut, dashD, counter, token, toss, squash, confetti } = window.FX;
const { ICON, CHART } = window;
const { LOOK, FULL, cam, punch, cutTo, now, ground, subtitles, portrait, stamp, flagIN, slide, crowd, BRAND, brandBadge, logoCard, chestLogo, brandLoaded } = window.WB;

storyboard(() => {
  subtitles({ keys: { blue: ['musk', 'starlink'], red: ['ambani', 'blocking'], green: ['india'], yellow: ['prices'] } });
  music(0, 'light'); music(seg('S3').start, 'full'); music(seg('S10').start, 'drop');

  // hook: the presenter is already mid-jump on frame one
  scene(0, seg('S1').end + 0.15, { x: 360, y: 1010, z: 1.42 }, () => {
    const me = actor('person', { x: 300, y: 1370, s: 0.86, look: LOOK });
    me.feel(-0.5, 'shock').do(-0.5, 'shock').jump(-0.12, 52);
    // …cards, burst, the question…
    shot(0.05, 0.6, ...FULL);
  });

  scene(seg('S2').start, seg('S2').end + 0.2, { x: 540, y: 850, z: 1.1 }, () => {
    const t0 = seg('S2').start;
    ground(t0);
    const me = actor('person', { x: 200, y: 1370, s: 0.8, look: LOOK });
    // …drawings, pops, gestures keyed to words…
  });

  scene(seg('S10').start, 99, { x: 540, y: 850, z: 1.12 }, () => {
    // …last scene: end time 99 keeps it on screen to the end…
  });
});
```

`storyboard()` loads the handwriting font, builds the scenes, and reports any error to
`wb check`. Only import the names you use.

## Timing

| Call | Returns |
|---|---|
| `T('S3', 'lakh')` | start time of the word "lakh" in sentence S3 |
| `T('S3', 'she', 1)` | the *second* "she" in S3 (third argument = which occurrence, from 0) |
| `T('S3', 'lakh', 0, 'e')` | the time that word *ends* |
| `W('time')`, `W('time', 2)` | same, searched across the whole narration |
| `seg('S3').start`, `.end`, `.text` | a sentence's span |
| `cast({ S2: 'B', S4: 'B' })` | mark sentences spoken by a second voice (default is `'A'`) |

Matching ignores case and punctuation and prefers an exact word over a prefix. Split numbers
("11 .6", "5 ,000") are looked up by their first piece. A failed lookup throws with the word
named — check `build/transcript.txt`.

Offsets are how you shape sync: `T(…) - 0.2` starts a drawing slightly early so it *finishes*
on the word; `T(…)` exactly is right for things that land.

## Scenes and camera

`scene(t0, t1, { x, y, z }, fn)` — a fresh area of paper shown from `t0` to `t1`. `{x, y, z}` is
the opening camera framing (centre point and zoom). The camera whips in ~0.4 s before `t0` with a
whoosh — so end the previous scene 0.1–0.2 s after its last word and let the whip cover the pause. Everything created inside `fn` belongs to that scene. Use `99` as `t1` for the last scene.

`shot(t0, t1, x, y, zoom)` — glide to a centre point and zoom between `t0` and `t1`.
Zoom 1 shows the full 1080-wide scene; at zoom `z` the window is `1080/z` wide and `1920/z` tall.

`frame(t0, t1, [left, top, right, bottom], { pad, maxZoom })` — glide so that box fills the
screen. Handy, but it does not know about the subtitle band: with subtitles on, prefer `shot()` inside the
limits in SKILL.md (zoom 1.0–1.14, centre y 850–900), or `shot(t0, t1, ...FULL)` for the whole scene.
The picture is centred 62 px above mid-screen to make room for the subtitles.

`shake(t, amount = 10, dur = 0.3)` — a camera jolt for impacts.

Camera calls must be made in time order (within a scene, top to bottom).

**Framings that respect the subtitles** (`window.WB`):

| Call | What it does |
|---|---|
| `cam(x, z)` | → `[x, y, z]` for `shot()`: a framing centred on x at zoom z with the floor held at the same screen height, so feet never slide under the subtitle pill. `cam(540, 1.06)` is the wide shot; `cam(840, 1.62)` a medium close-up of someone standing at x ≈ 885 |
| `punch(t, x, z, dur = 0.22)` | glide to `cam(x, z)`, arriving at `t + dur` — a push-in, a pull-back, or (with a short `dur`) a whip from one person to the other |
| `cutTo(t, x, z)` | hard cut to `cam(x, z)` at `t` |

To open a scene in a close-up, pass the same framing as the scene's view:
`const [x, y, z] = cam(330, 1.55); scene(t0, t1, { x, y, z }, …)`. A framing at zoom z shows about
x ± 540 / z across and everything from y ≈ 1374 − 1450 / z down to the floor.

**Backdrop.** The board is never flat white: a soft colour wash and a faint dot grid sit behind every
scene, the grid drifting slowly and sliding with the camera (which is what makes camera moves readable
on an empty board). Nothing to call — it is part of the page. Fills are opaque, so the grid never shows
through a character or a drawing.

## Drawing

Three layers, back to front: **colour** (brushed fills) → **pencil** (lines, text) → **characters
and props** (solid). Order of calls only matters within a layer.

`stroke(d, { t, dur, w, color, o, sk, noPencil })` — a pencil line that draws itself.
`d` is SVG path data (absolute `M` to start each sub-path; several sub-paths draw one after another).
`w` width (default 4), `sk: true` adds a faint second pass for a sketchy outline,
`noPencil: true` draws without the on-screen pencil following it (use for secondary or simultaneous
lines — the pencil can only be in one place).

`paint(d, { t, dur, fill, o, angle, rule })` — a colour fill brushed in with broad strokes,
*under* the pencil lines. Give it the same closed shape as the outline, starting just as the
outline finishes. `fill` is a colour or `grad(light, dark)` (top-to-bottom; third argument = angle).

`hatch(d, { t, dur, gap, o, angle })` — pencil shading inside a closed shape.

`group({ transform }, () => { … })` — group drawings (e.g. to rotate a sheet of paper, or so
`pop` / `pulse` / `fadeOut` can act on them together). Returns the group.

Path helpers (`window.ART`): `circ(cx, cy, r)`, `rr(x, y, w, h, radius)`,
`loop(cx, cy, rx, ry)` (hand-drawn ring for circling something), `arrowD(x1, y1, bendX, bendY, x2, y2)`
(curved arrow with head), `rays(cx, cy, r1, r2, n, startDeg, spanDeg)` (burst lines),
`starD(cx, cy, outer, inner, points)` (spiky burst shape).

Palette `C`: `blue blueL blueXL blueD · purple purpleL purpleD · green greenL greenD ·
orange orangeL orangeXL orangeD · yellow yellowL amber · red redD`. Pencil grey is the default.
For coloured *text* use the `…D` shades (they stay readable through the pencil grain).

## Text

`text(str, x, y, { t, dur, size, weight, anchor, color, rot, noPencil })` — handwritten text,
revealed left to right as if written. `anchor`: `'start'` (default), `'middle'`, `'end'`.
`weight` 700 (default, bold marker) or 400 (lighter, for secondary labels). `y` is the baseline.
Rough width: `0.55 × size` per character for bold. The font covers Latin and Devanagari, and
has ₹ $ € £.

`highlight(textGroup, { t, dur, fill })` — highlighter swipe behind a `text()`; yellow by default.

`popText(str, x, y, { size, anchor, color, rot }, t, sound = 'pop')` — text that lands with a
bounce instead of being written. Good for exclamations and fast beats.

`counter(x, y, { from, to, t, dur, size, color, fmt })` — a number that counts up on screen;
`fmt: (v) => '₹' + v.toFixed(1) + ' L'`.

## Characters

```js
const me = actor('person', { x: 30, y: 1400, s: 0.9, look: 'teal' });   // full body; x, y = feet
const boss = actor('desk', { x: 820, y: 880, s: 1.2, look: 'grey', voice: 'B' });  // bust + arms; x, y = head centre
```

`look`: a preset name (person: `purple blue teal orange green`; desk: `blue grey green purple`)
or an object — person `{ top: [light, dark], hood, pants, shoe, skin, hair, hairStyle: 'short' | 'long' }`,
desk `{ suit: [light, dark], sleeve, tie, skin, hair, hairStyle, glasses: bool, mustache: bool }`.
`voice`: which narration voice moves this character's mouth (`'A'` default, `null` = silent extra).
A `desk` actor's body ends 270 × scale below the head centre — draw the desk/counter top there.
Create actors inside the scene they appear in, with the same look each time.

Every method takes a start time and returns the actor, so calls chain:

| Method | What it does |
|---|---|
| `.walk(t0, t1, x)` | walk to x (person only); footsteps are automatic |
| `.do(t, gesture)` | `rest hips cheer present explain shrug thumbs pump stop think shock wave` |
| `.pointAt(t, [x, y])` | point a finger at a scene position (picks the nearer arm) |
| `.feel(t, mood)` | face: `neutral happy thrilled smug think shock worried sad annoyed`, and the big ones: `wow` (eyes wide, open grin), `jawdrop` (mouth hanging, small pupils), `panic`, `confused` (squint, one brow up, head tilted), `doubt` (narrowed eyes, raised brow) |
| `.look(t, [x, y])` | eyes turn toward a spot on the sheet — the other character, the thing just drawn; `look(t, null)` = straight ahead |
| `.nod(t, times = 2)` / `.shakeHead(t, times = 2)` | a deliberate yes / no |
| `.jump(t, height = 50)` | hop (celebration, surprise) |
| `.jolt(t)` | quick startled bump |
| `.pose(t, { aR1, aR2, aL1, aL2, hR, hL }, dur)` | manual arm angles: `a?1` upper arm in degrees from hanging down (90 = out sideways, 180 = up), `a?2` extra elbow bend; `h?` hand: `open point thumb fist` |
| `.reach(t, 'R', [x, y])` | hand to a point in the actor's *own* coordinates (head centre 0,0) |
| `.at(t, { x, y, s })` | jump-cut to a new position/size |
| `.show(t)` / `.hide(t)` | appear / disappear with a quick pop |
| `.handAt('R', t)` | → `[x, y]` of a hand at time t (to attach your own things) |
| `.prop('R')` | group pinned to a hand — pass as the parent to `token()` to hold something |

Gestures last until the next one; return to `.do(t, 'rest')` or `'hips'` between them so the
character isn't frozen mid-point.

Alive by default — don't animate these by hand: breathing, a slow sway of weight, loose arms, blinks at
uneven intervals, a talking bob while the actor's own voice speaks, and listening nods while another
voice speaks (the actor needs the right `voice` for the last two). Arm poses arrive with a small
overshoot and settle, the forearm trailing the upper arm; a pose shorter than 0.12 s snaps without it.
`do('shock')` and `do('think')` put hands on the head — they hide the face, so pair a big expression
like `jawdrop` with `do('rest')` instead.

## Whiteboard kit

`window.WB` — the pieces every whiteboard Short reuses.

| Name | What it is |
|---|---|
| `LOOK` | the presenter's look. Pass `look: LOOK` to every `actor('person', …)` so he is the same in every scene |
| `FULL` | `[540, 850, 1.06]` — whole scene in view, feet clear of the subtitles: `shot(t0, t1, ...FULL)` |
| `now(t)` | options for something that must be fully drawn the instant it appears: `paint(d, { ...now(t), fill })` |
| `ground(t0)` | the floor for a scene starting at `t0`: a line at y 1374 across the whole sheet and a soft grey surface below it |
| `cam`, `punch`, `cutTo` | subtitle-safe camera framings — see Scenes and camera |
| `crowd(cx, cy, cols, rows, t, { gap, rowGap, size, color, step })` | a grid of small figures centred on (cx, cy), landing in a ripple from `t`. Returns `[{ x, y, g }, …]` row by row; fade, recolour or highlight any `g` on its own. 54 × 56 px each at size 1; `gap` 78 and `rowGap` 68 pack fifty into 760 × 330 |
| `subtitles({ keys, split, fix })` | word-synced subtitles; call once, first thing in `storyboard()` |
| `portrait(x, y, s, t, { name, color, bg, size, quiet })` | labelled card with a neutral silhouette, for a real person; pops at `t`. 240 × 300 at scale 1 plus the name underneath |
| `stamp(str, x, y, rot, t, color, boxWidth, size)` | rubber stamp slamming down at `t` (sound included); add `shake(t, 14)` |
| `flagIN(x, y, s, t, { quiet })` | flag of India on a pole; ~190 × 210 at scale 1 |
| `slide(g, (t) => dx)` | move a drawing over time (return `dx` or `[dx, dy]`); wrap the thing in its own `group({}, () => …)` first |
| `BRAND` | the channel's branding from the workspace's `brand/` folder: `{ name, highlight, color, logo }`. `logo` is `null` until a logo file is there |
| `brandBadge()` | badge with the logo and channel name, fixed to the top-left of the screen for the whole video. Call once, before the first scene |
| `chestLogo(actor, s)` | the logo as a patch on that actor's hoodie (`s` = the actor's scale). Call right after creating the actor; don't `jolt()` him |
| `logoCard(cx, cy, size, t)` | the logo on the board, slamming in at `t` — for the end card, beside a follow button |
| `brandLoaded()` | `await brandLoaded()` as the last line of `storyboard(async () => { … })`, so no frame is taken before the logo has loaded |

**Branding.** The three drawing calls return `null` and draw nothing while `BRAND.logo` is `null` (the badge still
shows the channel name if `brand.json` has one), so a storyboard never needs to check before calling them — only
to lay out around a missing logo: `const BTN = BRAND.logo ? 660 : 540;`. The logo is an image above the marker
layers, never redrawn, and never goes on the thumbnail.

**Subtitles.** `keys` maps an accent colour (`blue red green yellow`, or any hex) to lower-case
words as transcribed; those words light up in that colour when spoken. `split` overrides the
automatic chunking for a sentence with a list of words-per-chunk that must add up to the
sentence's word count: `split: { S3: [3, 2, 2, 2, 2, 2, 2] }`. `fix` corrects spellings the
transcript got wrong: `fix: { mitriya: 'Meet Riya' }`. Chunks are at most 3 words / ~16
characters by default (`maxWords`, `maxChars`); trailing commas and full stops are dropped,
question marks kept. The call returns the chunk texts, which is useful to print while drafting.
The last chunk stays up until the end of the video.

## Staging helpers

`pop(group, cx, cy, t, dur = 0.22, from = 0.3)` — scale-in with overshoot around a centre.
`from > 1` makes it slam down (a rubber stamp). Build the group's contents with `t: t - 0.02, dur: 0.01, noPencil: true`
so they are fully there when it lands, or use `mode: 'pop'` on icons.

`pulse(group, cx, cy, t, amount = 0.12)` — a brief swell to draw the eye; `t` may be an array.
`fadeOut(group, t, dur)` — remove something (impact lines, a label that is no longer true).
`squash(group, baseX, baseY, t)` — wobble something that was just hit or landed in.
`confetti(x, y, t, n = 26)` — paper burst + fanfare. Once, at the payoff.
`dashD(x1, y1, x2, y2)` — dashed-line path data for `stroke()`.

`token(kind, opts, parent)` — a small solid prop: `cash coin doc box ball stamp`
(`coin` takes `{ sym }`, `box`/`ball` take `{ color }`).

`toss(tokenGroup, actor, [x, y], tHold, tThrow, tLand, { side, arc, scale: [inHand, landed], spin, vanish })`
— the prop pops into the actor's hand at `tHold`, flies at `tThrow`, lands at `tLand`
(`vanish: true` if it drops *into* something). Pair with `actor.do(tHold - 0.2, 'present')`
and `squash()` on the target.

## Icons

`ICON.<name>(x, y, scale, t, { mode, dur, … })` — centred on (x, y), 200 px at scale 1.
`mode: 'draw'` (default — pencil sketches it over `dur`, colour brushes in) or `'pop'` (lands
finished, with a pop sound; add `quiet: true` to silence). Returns the group.

`coin note bag wallet card bank · doc calendar clock hourglass mail book · phone laptop house
globe briefcase lock · shield heart star trophy target magnifier · gear rocket warning check
cross up down graph · user bubble cloud play button bulb bell` — see `assets/catalog.jpg`.

Options: `coin/note/bag { sym: '$' }` · `doc { title }` · `calendar { label, color }` ·
`card { color: [light, dark] }` · `user { color }` · `bubble/cloud { label, size }` ·
`button { label, color: [light, dark], size }` · `graph { color }`.

Also hand-drawn props in `ART`: `plant(x, y, s, t, dur, { sprout })` (pot at rim centre; returns
`{ top }`, the sapling group — `sprout` delays the plant until something lands in the pot) and
`cashStack(x, y, s, t, dur, n)` (top-left corner; a stack of banded notes).

Need something that isn't here? Compose it: an outline `stroke()` and a matching `paint()`,
inside a `group({ transform: 'translate(x y) scale(s)' }, …)`. Simple geometric shapes read
best in this style.

## Charts

`CHART.bars(x, y, w, h, values, { t, step, labels, hi, colors, gap, labelSize })` — baseline
starts at (x, y), bars shoot up one by one. `hi: 'last'` (or an index) colours that bar green;
`colors: [[light, dark], …]` sets each bar. Returns `{ tops: [[cx, topY], …], done }` — use
`tops` to place value labels or `pointAt`.

`CHART.line(x, y, w, h, values, { t, dur, color })` — axes plus a trend line drawn by the pencil.
Returns `{ pts, done }`.

`CHART.pie(cx, cy, r, fractions, { t, step, colors })` — wedges brushed in turn. Returns `{ mids }`.

`CHART.plunge(x, y, w, h, { t, dur, ref, color, noPencil })` — a price falling away from a reference
level: a dashed line from (x, y) running w wide with the label `ref` ("ISSUE PRICE") above it, and a
red line that starts on it and has dropped h by the right-hand end, the gap shaded. Returns
`{ end: [x, y], done }`; put the figure next to `end`. Only the end point carries meaning — the path is
stylised, so never label points along it.

## Sound and music

`music(t, level)` — energy of the backing track from `t`: `'intro'` (no drums), `'light'`,
`'full'`, `'drop'` (the payoff; a build-up bar is added before it automatically).

`sfx(type, t, { gain, pitch, dur })` — `pop tick ding whoosh swish thud stamp hit tada click bell
riser stop dip`, plus the story effects `record` (record scratch, 0.34 s), `slot` (slot-machine ring for
`dur` seconds, then a double ding), `crash` (a 0.34 s falling tone, then a boom — start it 0.3 s before
the impact) and `groan` (a small crowd's falling "ohh", 1.2 s). `tick`/`ding` take `pitch` 0–7 (a rising scale); `riser` and `stop` take `dur`
(`stop` silences the music for that long — a comic or dramatic pause). `dip` makes no sound: it
lowers the music by `db` (default −5) for `dur` seconds, for a statement that must be heard clearly.
`sfx('stop', t, { dur, gain: 0 })` cuts the music without the stop sound — use it under a `record`
scratch. An unknown effect name fails the build with the list of valid ones.

The music is generated for each video (a minor-key loop, tempo chosen so the drop lands on a bar),
fades in over the first 0.6 s and out over the last 1.2 s, sits about 14 dB under the voice and
ducks further whenever someone speaks. A file in `processing/<name>/music/` replaces it.

Already automatic, don't add again: marker scratching while lines are drawn, footsteps and
jumps, whooshes on scene changes, pops from `popText` / icon `mode: 'pop'` / `toss`, ticks from
charts and counters, the fanfare in `confetti`.

## Recipes

```js
// key number, written on its word, highlighted as the unit lands, then a pulse
const big = group({}, () => highlight(
  text('₹11.6 LAKH', 990, 860, { t: T('S3', '11'), dur: 0.7, size: 86, anchor: 'end', color: C.greenD }),
  { t: T('S3', 'lakh') + 0.2 }));
pulse(big, 760, 830, T('S3', 'lakh') + 0.25);

// circle something that was mentioned again
stroke(loop(552, 1118, 196, 156), { t: T('S4', 'cash') - 0.3, dur: 0.6, w: 6, color: C.orange });

// icon with a caption, drawn by the pencil
ICON.house(700, 600, 1.3, T('S2', 'home') - 0.3, { dur: 0.6 });
text('your home', 700, 790, { t: T('S2', 'home') + 0.3, dur: 0.4, size: 46, weight: 400, anchor: 'middle' });

// a stamp slamming down
const ok = group({}, () => group({ transform: 'translate(300 600) rotate(-10)' }, () => {
  stroke(rr(-128, -42, 256, 84, 10), { t: t0 - 0.02, dur: 0.01, w: 6, color: C.greenD, noPencil: true });
  text('APPROVED', 0, 17, { t: t0 - 0.02, dur: 0.01, size: 45, anchor: 'middle', color: C.greenD, noPencil: true });
}));
pop(ok, 300, 600, t0, 0.16, 2.1); sfx('stamp', t0); shake(t0, 14);

// two-way comparison, value labels on top, reaction
const ch = CHART.bars(400, 1500, 560, 560, [11.6, 4.1], { t: tA, step: 0.35, gap: 0.4,
  colors: [[C.greenL, C.green], [C.orangeL, C.orange]], labels: ['start now', 'wait 5 yrs'] });
popText('₹4.1 LAKH', ch.tops[1][0], ch.tops[1][1] - 30, { size: 72, anchor: 'middle', color: C.orangeD }, tB, 'hit');
me.do(tB, 'shock').feel(tB, 'shock');
```

## Gotchas

- **White (or light) text needs its background first.** Paint the coloured shape, then start the
  text a moment later — otherwise it is invisible on the paper.
- **The pencil follows `stroke()` and `text()`** unless `noPencil: true`. Two things drawn at
  the same moment → give one of them `noPencil`.
- **`pop`, `pulse`, `squash` each own a group's transform.** Don't apply two of them to the same
  group; nest a group if you need both (pass several times to one `pulse` instead of calling it twice).
- **Drawings don't hide what is behind them** — only characters and tokens are solid. Leave room.
- **Characters are created per scene.** An actor made in scene 1 is not in scene 2; make it again
  with the same `look`.
- **Rough text width** = characters × size × 0.55. A 12-character label at size 90 is ~600 px.
- **Keep clear of the edges and the subtitles**: x 60–1020, y 250–1372.
- **A fade and a pop on the same group fight over its opacity.** Wrap first: `fadeOut(group({}, () => popText(…)), t)`.
- **The font's "1" reads as "I" beside capitals.** Write "ONE SHARE", "DAY ONE"; digits inside a number ("15,000") are fine.
- **Anything fixed to the screen** (the `brandBadge()`, the subtitle pill) covers the same corner in
  every framing, close-ups included. Keep text out from under it.
- **`starD()` and `rays()` are random** — call once and reuse the path for both `paint()` and `stroke()`.
- **A drawing does not cover the one under it, but a fill does**: fills are painted in call order under
  all lines. To tint something, `paint()` the tint first; to hide a line behind a shape, it can't be done —
  stop the line at the shape's edge instead.
