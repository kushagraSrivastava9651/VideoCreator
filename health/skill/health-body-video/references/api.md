# Storyboard toolkit (`scenes.js`)

Everything hangs off `window.E`. Start a storyboard with a destructure and end it with `E.finalize();`.
All times are seconds; get them from spoken words, never type numbers.
Coordinates: 1080 × 1920 (Short) or 1920 × 1080 (`--landscape`); `E.W`, `E.H`, `E.PORTRAIT`.

```js
const { W, H, C, T, Wd, seg, scene, actor, floor, brain, flow, caption, word, sfx, music } = E;
const end = E.TL.duration;
// …shots…
E.finalize();
```

## Time from words
| | |
|---|---|
| `T('S3', 'water', n = 0, edge = 's')` | start of the nth "water" in sentence S3 (`edge 'e'` = its end). Case, punctuation and apostrophes are ignored; falls back to a prefix match. |
| `Wd('water', n)` | same, searched across the whole narration |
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
| `trans(t, kind='zoom', { dur, color, amp, sound, gain })` | replaces the hard cut at a scene boundary `t` with a transition (motion blur + soft flash hide the seam; adds a whoosh). Kinds: `soft` (calm 0.6 s dip through the dark, silent — the default for long videos), `drift` (soft + a gentle slide), `zoom` (punch in), `pull`, `whip` / `whipR` / `whipUp` / `whipDown` (whip-pan), `spin`, `flash` (`color`). The user asked for these on the cola Short ("no screen breaks"): call it on every boundary, varying the kind — see `processing/cola/src/scenes.js`. Note: `hv check` may warn about text that flies past the safe area mid-transition; that is expected. |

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
| `.expr(t, name)` | `neutral smile happy content tired sleep yawn shock worried sad determined sip surprised dizzy proud smug excited angry` (eyes have a catch-light and blink by themselves; smile / happy / content / proud / excited add rosy cheeks; `excited` = wide sparkling eyes + grin for the big reveal) |
| `.walk(t0, t1, x1)` | walks to x1 with a gait + footsteps |
| `.turn(t, 'left' / 'right')` | |
| `.hold(t0, t1, () => glass(18, 0, {s:.85}), { hand:'R', dx, dy, rot })` | a prop in the hand, drawn in front of the face (so `drink` reads). Use `holdUp` (chest) or `offer` (held out) or `drink`. |
| `.xray(t0, t1, { organs:[…] }) → { brain, heart, lungs, liver, stomach, kidneys:[L,R], intestines, bladder, routes }` | the body fades to a glowing blue outline with organs inside. `routes` holds path strings in the actor's own coordinates (`gut`, `toKidneys`, `toKidneysR`, `toBladder`, `toBladderR`, `toBrain`) — use them with `flow()` inside `E.into(a.parts().organsG, …)` if you want particles in the x-ray body. |
| `.headAt(t)`, `.mouthAt(t)`, `.local(t, lx, ly)` | world positions (for breath, sweat, arrows) |

`E.face(parent, R, { expr })` draws a face anywhere (the sleeper in `bed()` uses it).

## Anatomy (organs.js) — drawn ≈ 200 units across around (0,0)
`brain heart lungs liver stomach intestines bladder` `(x, y, s, { healColor, issueColor })`, `kidney(x, y, s, { side:'L'|'R' })`.
Every organ: `.issue(t0, t1)` red pulsing aura · `.heal(t0, t1)` blue (or `healColor`) aura · `.dry(t0, t1, k=.9)` shrinks + greys.
Micro views:
| | |
|---|---|
| `cell(x, y, r)` | `.shrink(t, k=.6, dur)` shrivels (water leaving), `.plump(t, dur)` refills |
| `vessel(x, y, len, h)` | red cells streaming; `.speed(t, v)`, `.thick(t0, t1)` crowded + slow |
| `neurons(x, y, w, h, { n })` | glowing network; `.fire(t0, t1, rate)` sparks, `.dim(t0, t1)` |

## Rooms and props (props.js) — origin on the floor unless noted
`floor(y)` · `bedroom({ x, floorY, sky, time, expr, sleeper })` → `{ bed, clock, window, stand, floorY }` ·
`bed(x, y, { sleeper, expr })` (`.face.set(t, expr)`) · `nightstand` · `alarmClock(x, y, { time })` (`.time(t, '7:00')`, `.ring(t0, t1)`) ·
`windowFrame(x, y, { sky: 'night'|'dawn'|'day' })` (centre; `.sky(t, kind, dur)`) · `lamp` · `table` · `countertop(x, y, { w })` ·
`glass(x, y, { s, level, glow })` (centre; `.fill(t, level, dur)`) · `mug(x, y, { drink:'tea'|'coffee' })` · `bottle` ·
`jar(x, y, { label, sub, price })` · `pill(x, y, { r })` · `phone(x, y, { time, lines })` · `lightPool(x, y, r, { color })`.

## Effects (fx.js)
| | |
|---|---|
| `flow(d, t0, t1, { shape:'dot'/'drop'/'speck', color, rate=10, speed=260, size=8, spread=6, glowColor })` | particles along a path: water in (blue drops), waste out (`C.wasteL` specks), blood, air |
| `fog(x, y, w, h, t0, t1, { n, o, fadeIn, fadeOut })` | grey haze; a long `fadeOut` = "fog clearing" |
| `breath(x, y, t0, t1, { dir })` · `sweat(x, y, t0, t1)` · `zzz(x, y, t0, t1)` | water leaving the body, sleep |
| `burst(x, y, t, { color, r })` · `ring(x, y, t, { color, r })` | sparkle / pulse ring (with sound) |
| `arrow(d, t, { color, hide })` · `label(str, x, y, t, { to:[x,y], color, t1 })` | drawn arrow · callout with a dot and leader line |
| `cross(x, y, size, t)` · `check(x, y, size, t)` | drawn ✕ / ✓ (with sound) |
| `gauge(x, y, { level, label, pct })` (`.level(t, v, dur)`) | water-drop tank; turns orange under 40 % |
| `counter(x, y, from, to, t0, t1, { fmt })` · `lineChart(x, y, w, h, pts, t0, dur, { color, xLabels, peak })` | counting number · glowing curve with a bright head |
| `spotlight(x, y, r, t0, t1, { color, o })` · `edgeGlow(t0, t1, { color })` | light pool · screen-edge colour wash (red danger, blue relief) |
| `subscribeCard(x, y, t0, tTap, { channel, line, color, avatar })` | the YouTube subscribe end card: channel avatar + name + line, a red **SUBSCRIBE** button; at `tTap` a 👆 hand taps it, it flips to grey SUBSCRIBED and the bell rings (click + bell sfx). Use it on every ending, `tTap` on the spoken channel name / "subscribe". Keep it at x 480, y ≈ 760 (inside the safe area). |

## Sound
`sfx(type, t, { gain, dur })`: `hit boom thud stamp pop click whoosh swish step ding(pitch) tick(pitch) bell tada sparkle zap
heartbeat gulp drip bubbles pour(dur) alarm(dur) swell(dur) riser(dur)` and `stop` (cuts the music for `dur` s).
`music(t, level)`: `calm` (pad), `tense` (low drone + heartbeat), `hope` (warm pad + bells), `lift` (adds a soft beat),
`end` (resolves). Cues snap to bars (~3.2 s). With no cues: calm → hope → lift. A file in `processing/<name>/music/` replaces the bed.

## Colours `C`
`bg bgWarm bgCold bgRed bgBody` backdrops · `cream creamD ink` character · `line lineL furn furnL floor` rooms ·
`text dim` type · `red redD` problem · `amber amberD` warmth / good · `blue blueL blueD teal green` water / fix ·
`fog waste wasteL` haze / waste · `pink pinkD organ organD` tissue.
