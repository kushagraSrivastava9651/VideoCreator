# Storyboard toolkit (`scenes.js`)

Everything hangs off `window.E`. Start a storyboard with a destructure and end it with `E.finalize();`.
All times are seconds; get them from spoken words, never type numbers.
Coordinates: 1080 × 1920 (Short) or 1920 × 1080 (`--landscape`); `E.W`, `E.H`, `E.PORTRAIT`.

```js
const { W, H, C, T, Wd, seg, scene, actor, floor, moneyTank, coin, flow, caption, word, sfx, music } = E;
const end = E.TL.duration;
// …shots…
E.finalize();
```

## Time from words
| | |
|---|---|
| `T('S3', 'crore', n = 0, edge = 's')` | start of the nth "crore" in sentence S3 (`edge 'e'` = its end). Case, punctuation and apostrophes are ignored; falls back to a prefix match. |
| `Wd('crore', n)` | same, searched across the whole narration |
| `seg('S3')` | `{ start, end, text, words }` |
| `E.talk(t)` | narrator loudness 0..1 at t |

## Shots and camera
| | |
|---|---|
| `scene(t0, t1, { bg, cam:[x,y,z], fadeIn, fadeOut }, () => {...})` | one shot, visible in [t0, t1). `bg` tints the backdrop: `C.bg`, `C.bgWarm`, `C.bgCold`, `C.bgRed`, `C.bgBody`. `cam` hard-cuts the camera at t0 (x, y = centre in layout units, z = zoom). HUD words made inside a scene end with it. |
| `camTo(t0, t1, x, y, z, ease='io')` | glide the camera (push-in / pull-back). Call in time order. |
| `frame(t0, t1, [l, t, r, b])` | glide so that box fills the frame |
| `camCut(t, x, y, z)` | instant reframe |
| `shake(t, amp=12, dur=.35)` | camera hit |
| `trans(t, kind='zoom', { dur, color, amp, sound, gain })` | replaces the hard cut at a scene boundary `t` with a transition (motion blur + soft flash hide the seam; adds a whoosh). Kinds: `soft` (calm 0.6 s dip through the dark — the user's choice on ipo-gmp-sebi: "easy to grasp, not too fast, smooth"), `drift` (soft + gentle slide), `zoom` (punch in), `pull`, `whip` / `whipR` / `whipUp` / `whipDown` (whip-pan), `spin`, `flash` (`color`). The user asked for no "screen breaks" (ipo-gmp-sebi, 25 Nov 2026): call it on every boundary. `soft` / `drift` are SILENT by default — he asked for no screen-change sound; `{ sound: true }` adds one. `fv check` may warn about text flying past the safe area mid-transition; that is expected. |

## Nodes (everything you draw is a node)
`node(x, y, { s, r, o, flip }, g => { …draw in local coords… })` returns a handle; all helpers below return one too.
| method | |
|---|---|
| `.show(t, how='pop', dur)` | `pop` `fade` `rise` `drop` `grow` `cut` `slideL` `slideR`. Without a show, a node is visible from the start of its scene. |
| `.hide(t, how='fade', dur)` | `fade` `shrink` `sink` `cut` |
| `.to(t, {x, y, s, r, o}, dur=.5, ease='io')` / `.set(t, {...})` | animate / jump properties. Eases: `io in out back soft lin` |
| `.pulse(t0, t1, amp=.06, hz=2)` `.beat(t0, t1, amp, bpm)` | breathing scale / heartbeat double-bump |
| `.float(amp, hz)` `.sway(amp, hz)` `.shake(t, amp, dur)` `.spin(t0, t1, dps)` | idle motion |
| `.mod(t => ({dx, dy, ds, dr}))` | custom per-frame offset |

Low-level drawing inside a node: `path(d, o)`, `circle(x, y, r, o)`, `ellipse(x, y, rx, ry, o)`, `rect(x, y, w, h, o)`,
`rrect(x, y, w, h, r, o)` with `o = { fill, stroke, w, o, glow (true | colour), gs, dash, cap }`.
Fills: `grad(c1, c2, angle=90)`, `rgrad(c1, c2, o1, o2)`. Filters: `glow(std)`, `halo(colour, std)`, `blurF(std)`.
`drawOn(pathEl, t, dur)` makes a path draw itself. `dyn(t => …)` runs custom code every frame.

## Text
`E.setFont('Inter')` switches every text (incl. props, captions, the subscribe card) to the clean brand sans Inter
(variable 100–900) — the user's choice for a professional look; default stays the handwritten Kalam.

| | |
|---|---|
| `text(str, x, y, { size=56, color, weight=700, anchor='middle', glow, font, ls })` | node; `.type(t, dur)` types it on |
| `caption(str, x, y, t0, t1?, { color, size=40, weight=400 })` | the small lowercase whisper beside a thing (typed on) |
| `word(str, t0, t1, { y, x, size=110, color, glow, how })` | a big kinetic word in screen space (hook, payoff) |
| `chapter(str, t0, t1)` | small label at the top ("2:14 AM", "INSIDE YOUR BODY"); may span shots |
| `titleCard(str, t0, t1, { sub })` | big words alone on black |

## The character — `actor(x, y, { s, face:'left', pose, expr })`
Feet at (x, y); ≈ 370 units tall at s = 1. Faces right unless `face:'left'`.
| | |
|---|---|
| `.pose(t, name, dur=.3)` | `stand relaxed slump point pointUp wave cheer stretch think holdUp offer drink facepalm hands sit sitHold sitDrink sitSlump` |
| `.expr(t, name)` | `neutral smile happy content tired sleep yawn shock worried sad determined sip surprised dizzy proud smug excited angry aghast` (`aghast` = tiny pupils + inward-raised brows + open mouth, the strongest shock, for thumbnails; eyes have a catch-light and blink by themselves; smile / happy / content / proud / excited add rosy cheeks; `smug` = half-lidded smirk for whoever takes a cut; `excited` = wide sparkling eyes + grin for the big reveal) |
| `cap: { label, color, brim, ink, dot, dotX, edge, size, lift }` (actor option; `lift: 20` raises the cap so the eyes and brows show fully — use it on big close-ups and thumbnails) | a cap on the head saying who the character is — the company or firm (`{ label: "BYJU'S", color: '#813588', brim: '#5E2464' }`, `{ label: 'Deloitte', color: '#111114', edge: '#6a6a76', dot: '#86BC25' }`). The label always reads left to right, even when the character turns. Dark caps need `edge`. |
| `.walk(t0, t1, x1)` | walks to x1 with a gait + footsteps |
| `.turn(t, 'left' / 'right')` | |
| `.hold(t0, t1, () => glass(18, 0, {s:.85}), { hand:'R', dx, dy, rot })` | a prop in the hand, drawn in front of the face (so `drink` reads). Use `holdUp` (chest) or `offer` (held out) or `drink`. |
| `.headAt(t)`, `.mouthAt(t)`, `.local(t, lx, ly)` | world positions (for breath, sweat, arrows) |

`E.face(parent, R, { expr })` draws a face anywhere (the sleeper in `bed()` uses it).

## The money kit (money.js) — origin = centre unless "(floor)"
Every helper takes `{ s }` (scale) and returns a node (`.show/.hide/.to/.pulse/.float` all work). See `assets/catalog.jpg`.
| | |
|---|---|
| `coin(x, y, { s, symbol:'₹', r })` | a gold ₹ coin (≈ 120 across) |
| `note(x, y, { s, value:'500', r })` | a green rupee note (≈ 240 × 120) |
| `coinStack(x, y, { s, n, max })` (floor) | a stack of coins; `.count(t, n, dur)` grows / shrinks it (savings, profit, interest piling up) |
| `moneyTank(x, y, { s, level, label })` | **the "inside the money" device**: a glass vault of gold; `.level(t, v, dur)` fills / drains; turns red under 30 % (start a neutral tank at ≥ 0.32 so it doesn't read as a loss) |
| `wallet(x, y, { s, notes })` | notes peeking out; `.empty(t, dur)` / `.refill(t, dur)` |
| `piggy(x, y, { s })` | a piggy bank (savings) |
| `bank(x, y, { s, name })` (floor) | a bank / lender building with a name on the pediment |
| `card(x, y, { s, label:'CREDIT', r })` | a credit / debit card |
| `house(x, y, { s, lit })` (floor) | home loan, rent, property |
| `shop(x, y, { s, name })` (floor) | a small business / storefront |
| `goldBar(x, y, { s, r })` | gold |
| `billDoc(x, y, { s, title:'BILL', amount, stamp, r })` | a bill / invoice / loan letter / case file; `stamp` = 'UNPAID', 'PAID', 'PENDING' |
| `calendar(x, y, { s, month, mark })` | a month page with day `mark` circled red (EMI date, deadline) |
| `priceTag(x, y, { s, price, r })` | a hanging price tag |
| `bars(x, y, w, h, vals, t0, { colors, labels, at, dur, max })` (bottom-left) | bars that grow one after another (compare amounts) |
| `rupee(x, y, { s, color })` | a big glowing ₹ |
| `flow(d, t0, t1, { shape:'coin' \| 'note' \| 'speck' \| 'dot', … })` | money moving: `coin` / `note` = money in or spent, red `speck` = losses / money out |

## Rooms and props (props.js) — origin on the floor unless noted
`floor(y)` · `bedroom({ x, floorY, sky, time, expr, sleeper })` → `{ bed, clock, window, stand, floorY }` ·
`bed(x, y, { sleeper, expr })` (`.face.set(t, expr)`) · `nightstand` · `alarmClock(x, y, { time })` (`.time(t, '7:00')`, `.ring(t0, t1)`) ·
`windowFrame(x, y, { sky: 'night'|'dawn'|'day' })` (centre; `.sky(t, kind, dur)`) · `lamp` · `table` · `countertop(x, y, { w })` ·
`glass(x, y, { s, level, glow })` (centre; `.fill(t, level, dur)`) · `mug(x, y, { drink:'tea'|'coffee' })` · `bottle` ·
`jar(x, y, { label, sub, price })` · `pill(x, y, { r })` · `phone(x, y, { time, lines })` · `lightPool(x, y, r, { color })`.

## Effects (fx.js)
| | |
|---|---|
| `flow(d, t0, t1, { shape:'dot'/'coin'/'note'/'speck'/'drop', color, rate=10, speed=260, size=8, spread=6, glowColor })` | particles along a path: coins / notes = money moving, red specks = money lost |
| `fog(x, y, w, h, t0, t1, { n, o, fadeIn, fadeOut })` | grey haze: confusion, hidden charges; a long `fadeOut` = "it becomes clear" |
| `sweat(x, y, t0, t1)` · `zzz(x, y, t0, t1)` | stress, sleeping on it |
| `burst(x, y, t, { color, r })` · `ring(x, y, t, { color, r })` | sparkle / pulse ring (with sound) |
| `arrow(d, t, { color, hide })` · `label(str, x, y, t, { to:[x,y], color, t1 })` | drawn arrow · callout with a dot and leader line |
| `cross(x, y, size, t)` · `check(x, y, size, t)` | drawn ✕ / ✓ (with sound) |
| `gauge(x, y, { level, label, pct })` (`.level(t, v, dur)`) | a percentage drop gauge (e.g. "40 % of salary gone"); for money itself use `moneyTank` |
| `counter(x, y, from, to, t0, t1, { fmt })` · `lineChart(x, y, w, h, pts, t0, dur, { color, xLabels, peak })` | counting number · glowing curve with a bright head |
| `spotlight(x, y, r, t0, t1, { color, o })` · `edgeGlow(t0, t1, { color })` | light pool · screen-edge colour wash (red danger, blue relief) |
| `subscribeCard(x, y, t0, tTap, { channel, line, color, avatar })` | the YouTube subscribe end card: channel avatar + name + line, a red **SUBSCRIBE** button; at `tTap` a 👆 hand taps it, it flips to grey SUBSCRIBED and the bell rings (click + bell sfx). Use it on every ending, `tTap` on the spoken channel name / "subscribe". Keep it at x 480, y ≈ 760 (inside the safe area). |

## Sound
`sfx(type, t, { gain, dur })`: `hit boom thud stamp pop click whoosh swish step ding(pitch) tick(pitch) bell tada sparkle zap
drip pour(dur) alarm(dur) swell(dur) riser(dur) glass` (`ding` = a coin landing, `pour` = money streaming, `boom` = the big loss) and `stop` (cuts the music for `dur` s).
`music(t, level)`: `calm` (pad), `tense` (low drone + heartbeat), `hope` (warm pad + bells), `lift` (adds a soft beat),
`end` (resolves). Cues snap to bars (~3.2 s). With no cues: calm → hope → lift. A file in `processing/<name>/music/` replaces the bed.

## Colours `C`
`bg bgWarm bgCold bgRed bgBody` backdrops (`bgBody` = the dark-blue "inside the money" room) · `gold goldD goldL` money / savings · `cash cashD cashL` money in · `debt` red · `cream creamD ink` character · `line lineL furn furnL floor` rooms ·
`text dim` type · `red redD` loss / debt / danger · `amber amberD` warmth / the good habit · `blue blueL blueD teal green` calm / the fix ·
`fog` haze.

## The story kit (story.js) — the "Discipline" pattern (SKILL.md → Story pattern)
| | |
|---|---|
| `shadow(x, y, { s, pose:'stand'\|'reach'\|'wide', eyes:'slit'\|'grin'\|'closed', glow, chest })` (floor) | the money trap as a figure: black silhouette, red rim glow, red slit eyes; ≈ 410 tall at s = 1 (use ≥ the character's s; grow it with `.to(t, { s })` as the trap grows). `.eyes(t, kind)` swaps the face (grin = it's winning). `chest: () => { …draw… }` puts a red drawn badge on its chest (origin at the chest) saying what the trap is: a battery, a % sign, a ₹. Never a real person or company. |
| `led(x, y, str, { s, color, w })` (centre) | the glowing digital readout (the reference's 5:00 alarm clock) for money: 7-segment digits, `- + : , .`; `₹`, `L`, `%`… as text. `.set(t, str, color)` switches it on the spoken word: exact figures only, never in-between. Red = drain / debt, `GREEN` / `C.goldL` once it's fixed. |
| `line(str, t0, t1, { voice:'narrator'\|'shadow', y=470, size })` (HUD) | one quiet sentence-case line: white narrator (52 px) or red shadow voice (64 px, glow). Fades in / out, auto-fits the safe width. The first line repeats the narration's first words and starts at `t0 = -0.4` so it is on screen at frame 1 (no black opening, no sentence the narration doesn't say). The "example" label goes in a line like this, not in a tag. Keep it clear of a grown shadow's head (s 2.2 → head top ≈ y 420: use `{ y: 320 }`), and hide one line ≥ 0.35 s before the next shows so the fades don't overlap. |
| `tag(str, t0, t1, { x=70, y=330 })` (HUD) | the running time tag top-left: `'MONTH 1'`, `'DAY 47'`, `'YEAR 3'`; **only inside a time-jump montage** (MONTH 1 → 4 → 8 → 10, YEAR 1 → 20), cut to the next one on its word. Never a static label on the hook or the bills ("MONTH 1 · DELHI", "MONTH 1 · EXAMPLE" were removed at the user's request). |
| `cone(x, yFloor, t0, t1, { top, w0, w1, color })` | overhead spotlight cone with drifting dust: the low point (character `sitSlump` under it, one white line). |
| `shatter(str, x, y, t0, tHit, { size, color })` (HUD) | the shadow's red words, laid out letter by letter; at `tHit` they burst apart and fade (pair with a hit / `sfx('hit')`). |
| `cracks(x, y, r, t)` | glass cracking out from a point (a mirror, a phone screen, a piggy bank), drawn on at t with a zap. |
| `dawn(t0, t1, { hillX })` | orange dawn sky, low hills, a black hill whose top is at (hillX, 1160). **Only when the narration itself talks about a new start / morning** — never as the default payoff (the payoff shot acts out the payoff words with the video's props; see SKILL.md story pattern 6). |
| `endTitle(title, line1, line2, t0, t1)` (HUD) | closing card on black: white title, red wavy underline drawn on, a white line, a red line. Hold ~2 s, then the subscribe card. |
