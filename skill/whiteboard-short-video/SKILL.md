---
name: whiteboard-short-video
description: Turn a narration / voiceover audio file into a finished YouTube Short (vertical 1080×1920, 30 fps) in a premium whiteboard style — white board, thick marker outlines, bright colour accents, one recurring cartoon presenter who points and reacts (or, for a two-voice conversation, two clearly different characters with camera cuts between them), drawings that land on the exact spoken words, word-synced subtitles with highlighted key words, original copyright-safe music and subtle sound effects mixed under the untouched voice — plus the matching high-CTR thumbnail and an SEO title, description and tags. Use this whenever the user gives an audio file and wants a whiteboard / marker / explainer Short, Reel or TikTok, asks for "another video like the Starlink one", wants a thumbnail or title/description for one of these videos, drops a new file (or one file per speaker) into the input/ folder, or sends review notes on one of these videos — even if they give no script or other instructions. For the softer pencil-sketch-on-paper look without subtitles, use pencil-explainer-video instead. Not for editing existing video footage or audio-only jobs.
---

# Whiteboard Short

The user hands over narration audio. They get back, in `output/<name>/`:

- `<name>.mp4` — the Short: whiteboard animation, subtitles, music and effects under the voice
- `<name>-thumbnail.jpg` (+ `.png`) — the thumbnail
- `title-description.md` — title options, description, tags, pinned comment

The audio is the brief. Work through everything in one go without asking for a script, a style
or approval; make sensible choices and say what you chose at the end.

Almost everything mechanical is scripted. Your real job is the part a script cannot do:
**understand what is being said and write a storyboard that shows it.**

## The workspace

```
<workspace>/
├── brand/        the channel's name and logo                     brand.json  logo.png
├── input/        narration audio, one file per video             <name>.mp3
├── processing/   one working folder per video                    <name>/src  <name>/build
└── output/       finished files to upload                        <name>/<name>.mp4 …
```

`wb` below means `<this skill's folder>/scripts/wb`. The workspace is the folder this skill sits in
(`<workspace>/skill/whiteboard-short-video`), whatever directory the command is run from (or set `WB_ROOT`).
`<name>` is the video's short name, e.g. `starlink-musk-vs-ambani` — lower-case words joined by
hyphens, taken from the audio's file name unless you pass `--name`. Pick a name that says what
the video is about; it becomes the folder and file name everywhere.

## The workflow

**1. Prepare** — `wb new <audio> --name <name>`

Copies the audio into `input/`, creates `processing/<name>/`, level-matches the voice,
transcribes it and prints a timed transcript: sentences `S1, S2, …` with every word's start
time. The first run on a machine installs tools into `~/.cache/pencil-explainer` and downloads
a ~1.5 GB speech model (a few minutes); later runs take about a minute.

Two extras, both through `scripts/new_project.py` (same arguments as `wb new` passes on):

- **Two voice files** (a conversation recorded as one file per speaker): give both files and the speaking order,
  `new_project.py asker.mp3 presenter.mp3 --dir processing/<name> --turns "A:0-5.2 B:0-2.7 A:5.5-9.4 …"`.
  Run it once without `--turns` to get each file's sentences with a safe cut point in every pause. Leave about
  0.25 s after one speaker's last word and 0.2 s before the next one's first, so turns follow each other like talk.
- **`--tail 2.4`** keeps 2.4 s after the last word instead of 0.9 s. Use it whenever the video ends on an end card
  with a call to action; a line nobody has time to read is worse than no line.

**2. Understand the narration** — read the transcript like an editor.

- What is the one point? Where is the hook, where does the mood turn, what is the final question?
- Speech-to-text mishears names and brands. Work out what was meant from context; look timings
  up by the *transcribed* spelling, but put the *intended* word on screen (and pass it to
  `subtitles({ fix })`). If you are unsure of a spelling, don't write that word on screen.
- Numbers come back split ("5 ,000"). Look them up by their first piece: `T('S3', '5')`.

**3. Storyboard** — write `processing/<name>/src/scenes.js`.

Read `references/api.md` first (the whole toolkit), look at `assets/catalog.jpg` (every
ready-made icon and the character poses), and read `assets/example/scenes.js` — a complete
41-second, eleven-scene storyboard with its transcript beside it. "What makes a good
whiteboard Short" below is the craft.

**4. Look at it** — `wb check <name>`, then `wb preview <name> every:1.5`

`check` builds the storyboard in a headless browser in two seconds and prints the exact error.
`preview` renders stills into contact sheets (five frames each) in `processing/<name>/build/` —
**open them with the Read tool and actually look.** Also sample each scene at its busiest
moment and right after each camera move. Expect two or three rounds; the usual problems are
listed under "What to look for in previews".

**5. Build** — `wb build <name>`

Generates music and effects, mixes them under the voice, renders every frame (roughly 4–6×
real time) and copies the result to `output/<name>/<name>.mp4`. Confirm the result block says
the decode is clean and the voice offset is 0 ms.

**6. Thumbnail** — edit `processing/<name>/src/thumb.config.js`, then `wb thumb <name>`

Read `references/publishing.md` for what to put in it. Look at the result
(`processing/<name>/build/thumbnail.png`) before moving on.

**7. Title and description** — write `output/<name>/title-description.md` following
`references/publishing.md`.

**8. Hand over** — say where the files are, the video's length, and in a few lines what happens
on screen. Be straightforward about what you could not judge or had to assume: you cannot hear
the mix (levels are set by measurement), any name you guessed, any figure you derived, that you
did not fact-check the narration. The voices are the user's recordings and are never changed: if
an accent, a mispronounced word or a wrong currency is in the audio, say so and say that the fix
is a new recording. Mention that the music is an original generated track (no
licence, no credit needed) and that dropping their own track into `processing/<name>/music/`
and re-running step 5 uses it instead.

## What makes a good whiteboard Short

Think of yourself as the animator of a fast news-explainer. The narration is fixed; you decide
what the eye does while the ear listens.

**Key everything to words, never to seconds.** `T('S3', 'accused')` returns the moment a word is
spoken. A drawing that starts 0.1–0.3 s before its word and finishes on it feels in sync; one
tied to a typed timestamp drifts the moment anything changes. Things that *land* — pops, stamps,
hits, the key number — go exactly on the word.

**Something new every 1.5–3 seconds.** Give each phrase one beat: a thing is drawn, an icon
pops, the presenter does something, or the camera moves. Three seconds with nothing changing
loses the viewer; five things on one word is noise.

**A new scene every 3–6 seconds.** Each `scene()` is a fresh board with one composition. Start
a new one when the sentence or the idea turns; the camera whips across by itself. A 40-second
Short wants roughly eight to twelve scenes. Inside a scene, build the picture piece by piece.

**Let a key line live before the cut.** The whip to the next scene starts 0.4 s before that scene's
start time. A line that lands on the last word of a sentence is on screen for a fifth of a second
when the next sentence follows straight on. Either land it a phrase earlier ("for the FIRST
TIME" → on "for"), or start the next scene a word late (`scene(T('S7', 'some'), …)`), so every key
line gets at least half a second.

**Move the camera like an editor, not a tripod.** A video that sits in one wide shot looks like a
slideshow however good the drawings are. Use three framings and cut between them on meaning:
the wide shot for the board, a medium close-up on whoever delivers a verdict ("You can't",
"Nope", "Not at all"), and a medium close-up on whoever reacts to a number. `cam(x, z)` gives a
framing that keeps the floor at the same height at any zoom; `punch(t, x, z)` moves there,
`cutTo(t, x, z)` cuts there. A scene can open in a close-up (`scene(t0, t1, view, …)` with the
close-up as its view), whip sideways to the other person, then pull back to the board — that
is one scene with three shots. Write the line that must be read during a close-up just above
that person's head, so the punch-in keeps the words and the face together; check the still.

**Show, don't caption.** The subtitles already carry every word. On-board text is for the few
things worth reading twice: key numbers exactly as spoken, and one- to three-word labels.
Everything else is a picture or an action — "blocking Starlink" is a satellite flying into a
wall, not a sentence.

**One presenter, with a job.** In a single-voice video there is exactly one character: `actor('person', { look: LOOK, … })`,
created again in every scene with the same `LOOK` so he never changes. He is on screen in every
scene and *does* things: jumps in shocked for the hook, points at what is being discussed
(`pointAt`), reacts to the turn (`do('stop')`, `feel('annoyed')`, `jolt`), shrugs at a question,
cheers at good news. Lip-sync is automatic. Return to a neutral gesture between beats so he is
never frozen mid-point.

**Two voices are a conversation.** When the narration is two people talking, give each a body:
the one who explains (presenter look, logo on the chest if the channel has one) and the one who
asks. They must never be confused, so each keeps one side of the screen, one height and one
colour for the whole video, and the subtitle pill's border takes the speaker's colour. Questions
get a close-up of the asker with the key word in a speech bubble; answers get the two-shot with
the board above them. `assets/example-dialogue/scenes.js` is a complete conversation storyboard
(cast, two-shot, question close-ups, camera cuts, end card) — start from it rather than from the
single-presenter example. Nothing is drawn in the space between the two bodies. The example also shows the
channel branding (next paragraph) in use.

**Channel branding comes from `brand/`, not from the storyboard.** The channel's name and logo live in the
workspace's `brand/` folder (`brand.json`, `logo.png`); `wb` copies them into the project before every check,
preview and build. A storyboard only places them: `brandBadge()` once (a badge fixed to the top-left of the
screen), `chestLogo(presenter, scale)` on the presenter's hoodie, `logoCard(x, y, size, t)` on the end card,
and `await brandLoaded()` as the storyboard's last line. Never on the thumbnail. All of them do nothing while
there is no logo file, so always put the calls in: a video made before the logo exists picks it up when it is
rebuilt. `BRAND.logo` is `null` in that case — use it to centre whatever would have sat beside the logo. If
`wb` prints `logo: none yet`, say in the hand-over that the video has no logo and that dropping one at
`brand/logo.png` and running `wb build <name>` again adds it.

**Nobody freezes.** Breathing, a slow shift of weight, uneven blinks and listening nods (while
the other voice talks) are automatic. On top of that, say where each person is looking —
`look(t, [x, y])` at the board when something appears, back at the other person for the reply —
and add `nod()` / `shakeHead()` on a clear yes or no. Arm moves overshoot and settle by
themselves; give a gesture at least 0.2 s before the next one.

**Faces carry the joke.** The asker's reactions should be bigger than feels necessary: `wow`
(eyes wide, grinning) for hype, `confused` (squint, one brow up) while something is explained,
`jawdrop` when the number lands, `panic` when money is at risk; the explainer gets `doubt` for
the claim he is about to puncture. Hands on the head (`do('shock')`) cover the face — for a
jaw-drop leave the arms down (`do('rest')`) and let the face do it.

**Other people are labels, not characters.** Real people named in the narration appear as
`portrait()` cards — a neutral silhouette with the name underneath — never as a second
animated character and never as a drawn likeness. Companies and institutions are icons with a
label.

**Never invent facts.** Show what the narrator says, with the narrator's attribution: an
accusation is shown as someone's claim (an arrow from their card, a quote bubble), a denial as
a denial. You may derive visuals when the arithmetic is certain (the "8" on a calendar for
"the next day" after the 7th) and paraphrase into short labels ("PENDING" for "waiting for
approval") — list both in the hand-over. No added claims, statistics, logos or disclaimers.

**Draw the number, don't just write it.** Whenever the narration gives a figure, ask what picture
makes it felt. "50 times oversubscribed" is fifty small figures (`crowd()`), a spotlight hopping
between them to a slot-machine ring, one turning green and forty-nine going grey. "Closed 27 %
below its issue price" is a price line falling away from a dashed issue-price line
(`CHART.plunge`) with a crash, then the number. Stay honest while doing it: a picture derived
from the narrator's figure ("one in 50" from "50 times") is fine and goes in the hand-over; the
shape of a price path nobody described is decoration and must not carry labels or values.

**Colour with intent.** Black marker for everything ordinary. Blue for the protagonist or
neutral structure, red for conflict, blocking, loss and warnings, green for approval, growth
and good news, yellow for highlights and bursts (`highlight()` behind the payoff words). Keep
one colour per actor in the story for the whole video (in the example: Musk and Starlink blue,
Ambani red, India green). If everything is bright, nothing stands out.

**Open on the thumbnail's promise.** Frame one is what stops the scroll, and it is shown before
a word is spoken. Put the video's boldest claim there as an object that is already landing — a
badge slamming down with a shake, confetti, a flash, the character mid-jump with a `wow` face —
never an empty board or a character who is still arriving. It may show a number the narrator
only says two seconds later; that is what a hook is. The first sentence gets the strongest
picture in the video.

**End on a reason, not a sticker.** The last scene holds the takeaway as big highlighted text
(end time `99` so it stays up). If the narrator's sign-off is a bare "follow for more", finish
the thought on screen: the logo, a follow button, and one line that ties following to the
problem the video just showed ("to spot the red flags before your money gets locked"). Prepare
the audio with `--tail 2.4` so that line can be read, and repeat it in the description.

**Subtitles.** Call `subtitles({ keys, split })` once at the top of the storyboard. Mark the
words that matter (names, numbers, the verbs of conflict) in `keys`, using the same colour
logic as the drawings. The automatic chunking is fine for most sentences; where a break reads
badly (a name split from its verb, a lone word), give that sentence a `split`. Print the
return value while drafting if you want to see the chunks.

**Score it.** `music(0, 'light')`, `music(<where the story gets going>, 'full')`,
`music(<final question>, 'drop')`; drop back to `'light'` for a calmer middle. For a "But…"
turn, `sfx('stop', t - 0.25, { dur: 0.75 })` cuts the music for a beat. Under a statement that
must be heard clearly, `sfx('dip', t, { dur, db: -5 })` lowers the music further. Most effects
are automatic (marker scratches, pops, whooshes, footsteps, ticks) — add a `riser` into the
hook and the final question, a `hit` or `stamp` on the two or three biggest moments, a `ding`
on good news, and stop there. Polished, not noisy.

On top of those, place two to four *story* effects where the script has a moment for them:
`record` (record scratch — someone's claim is cut short; pair it with a silent
`sfx('stop', t, { dur, gain: 0 })` so the music drops out with it), `slot` (slot-machine ring,
for luck and lotteries; give it the `dur` of the spin), `crash` (a price or plan collapsing; start
it 0.3 s before the impact), `groan` (a small crowd's "ohh" after bad news). One each is plenty.

### Layout — the numbers that keep it clean

The subtitle pill sits low on the screen and the bottom 15 % belongs to the platform's own
buttons, so every scene uses the same safe composition:

- Draw between **y 250 and 1372**, x 60–1020. Put the floor line with `ground(t0)` (y 1374) and
  the presenter's feet at **y 1370**, x ≈ 190–300, scale 0.8–0.86. That leaves x 420–1020 for
  the subject, plus the full width above his head (his hair tops out near y 820).
- The standard framing is `FULL` = centre (540, 850) at zoom 1.06: `shot(t0, t1, ...FULL)`.
  Open scenes at `{ x: 540, y: 850, z: 1.1 }`.
- In the wide shot, camera moves are gentle pushes: zoom **1.0–1.14**, centre x 540–550 —
  `punch(t, 545, 1.11)`. Wider pans cut a hand off at the edge.
- Close-ups use `cam(x, z)`, which keeps the floor at the same screen height so feet never
  slide under the subtitles: zoom **1.5–1.65**, centred about 50–95 px toward the middle from
  the character's x. A close-up at zoom z shows roughly x ± 540 / z and y from 1374 − 1450 / z
  down. A character is either fully in the frame or fully out of it; half a body at the edge
  reads as a mistake. The logo badge (or anything else fixed to the screen) covers the top-left
  corner of every framing — keep close-up text clear of it.
- The floor line and the grey surface under it come from `ground(t0)` and run the whole width,
  so no framing shows where they end.
- Icons are 200 px at scale 1 (0.75–1.3 reads well). Key numbers: size 100–190. Labels: 46–70.
- Rough text width = characters × size × 0.58. Check anything wider than ~560 px.
- Drawings are transparent marker on the board and do not hide each other — never overlap
  two drawings or a label and a drawing. The presenter, portrait pops and tossed props are solid.
- If one drawing must tint another (a shield around a briefcase), `paint()` the larger one
  *first* in the code so it sits underneath.

### What to look for in previews

- **Anything cut by the frame edge** — most often the presenter's left hand or a label at x < 80
  during a push-in. Pull the camera back toward `FULL`.
- **Overlaps** — a label on a drawing, burst rays through text, a stamp over writing. Move one.
- **Text spilling out of its box or icon.** Shorten, shrink, or give it its own line.
- **Top-heavy scenes** — everything in the upper third, nothing beside the presenter. Shift the
  composition down so its middle sits near y 700–800.
- **Dead air** — two consecutive preview frames that look the same. Add a beat.
- **A key line that barely appears** — sample 0.1 s before each scene change; if the last line
  is still popping in, land it earlier or start the next scene later.
- **Close-ups** — sample each one: text cut by the top of the frame or hidden behind the logo
  badge, the other character's hand poking in at the edge, hands covering the face in a reaction.
- **One wide shot from start to finish** — if every preview frame has the same framing, add the
  cuts described under "Move the camera like an editor".
- **Digits that read as letters** — the handwriting font's "1" looks like "I" next to capitals
  ("1 SHARE" reads "I SHARE"). Spell it out: "ONE SHARE", "DAY ONE".
- **Clutter** — more than about six things at once. Start a new scene sooner.
- **A scene where the presenter only stands there.** Give him a gesture and a face.
- **Subtitles** — a chunk that breaks a name in two, or a key word left uncoloured.

## Files in this skill

- `scripts/wb` — the only command you need (`new`, `check`, `preview`, `build`, `thumb`).
- `scripts/brand.py` — copies `brand/` into a project; `wb` runs it, you never need to.
- `references/api.md` — the storyboard toolkit: drawing, text, characters, the whiteboard kit
  (subtitles, portraits, stamps), staging, icons, charts, sound. Read before writing `scenes.js`.
- `references/publishing.md` — thumbnail rules and the title / description / tags template.
- `assets/catalog.jpg` — every icon and the character poses (shown in the pencil look; the
  shapes are the same, the lines are bolder here).
- `assets/example/` — a finished single-presenter storyboard, its transcript and its thumbnail config.
- `assets/example-dialogue/` — a finished two-voice storyboard (two characters, camera cuts, crowd
  and crash pictures, story sound effects, end card with a call to action) and its transcript.
- `assets/engine/` — renderer, character rig, icons, whiteboard kit, audio mixer and thumbnail
  template that `wb new` copies into each project. Leave these alone; if a story needs a
  picture that does not exist, compose it in `scenes.js` from `stroke()` + `paint()` (the
  satellite in the example shows how).

## If something goes wrong

- `word not found: "…"` — the lookup doesn't match the transcript. Open
  `processing/<name>/build/transcript.txt` and use the word as transcribed.
- `subtitles split for S4 must add up to 15 words` — recount that sentence's `split`.
- Setup fails on a missing tool — `ffmpeg` and `node` must be installed
  (`brew install ffmpeg node` on macOS); say exactly which one is missing.
- The narration is over ~60 s: it still works, but say so — Shorts favour under a minute and
  rendering takes several minutes per minute of video.
- No speech detected — stop and tell the user; there is nothing to storyboard.
- Re-running `wb new` on an existing name is safe: it refreshes the engine and keeps
  `scenes.js` and `thumb.config.js`.
