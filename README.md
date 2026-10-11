# FinanceVideo

Narration audio in, finished YouTube Short out — for the finance channel.

```
FinanceVideo/
├── brand/                        the channel's name and logo                brand.json, logo.png
├── skill/
│   └── whiteboard-short-video/   how the videos are made: instructions, engine, scripts, examples
├── input/                        narration audio, one file per video        <name>.mp3
├── processing/                   one working folder per video               <name>/src, <name>/build
└── output/                       finished files, ready to upload            <name>/
```

## The logo

The channel logo is not in this repository yet. Put it at `brand/logo.png` and fill in `brand/brand.json`
(see `brand/README.md`). Videos made before that have no logo; rebuilding one (`wb build <name>`) adds it —
the corner badge, the presenter's hoodie and the end card. It is never put on the thumbnail.

## What is where

**`skill/whiteboard-short-video/`** — the method, written for Claude Code.

| Path | What it holds |
|---|---|
| `SKILL.md` | the workflow and the craft: scenes, the presenter, colour, subtitles, music and sound effects, layout rules, channel branding |
| `references/api.md` | every drawing, character, subtitle, branding and sound helper |
| `references/publishing.md` | thumbnail rules and the title / description / tags template |
| `scripts/wb` | the one command: `new`, `check`, `preview`, `build`, `thumb` |
| `assets/engine/` | renderer, character, icons, whiteboard kit, music and sound mixer, thumbnail template |
| `assets/example/` | a single-presenter storyboard, its transcript and thumbnail settings |
| `assets/example-dialogue/` | a two-voice conversation: two characters, camera cuts, end card with a call to action |

`.claude/skills/whiteboard-short-video` links to it, so Claude Code finds the skill when it is opened in
this folder.

**`input/`** — drop the voiceover here. Name the file after the video (`rbi-rate-cut.mp3`); that name is
used for every folder and file that follows.

**`processing/<name>/`** — the working files for one video.

| Path | What it holds |
|---|---|
| `src/scenes.js` | the storyboard — the only file written by hand for the video |
| `src/thumb.config.js` | the thumbnail's text, colours and pose |
| `src/` (everything else) | a copy of the engine and of `brand/`, so the project renders on its own |
| `build/` | transcript, music, effects and mix as separate files, previews, the raw render (scratch — not committed) |
| `music/` | optional: put your own track here and rebuild to use it instead of the generated one |

**`output/<name>/`** — what you upload.

| File | |
|---|---|
| `<name>.mp4` | the Short, 1080×1920, 30 fps |
| `<name>-thumbnail.jpg` / `.png` | the thumbnail |
| `title-description.md` | title options, description, tags, pinned comment |

## Making a new video

Put the audio in `input/` and ask Claude Code, for example:

> Make a whiteboard Short from input/rbi-rate-cut.mp3

A conversation recorded as one file per speaker works the same way — put both files in `input/` and say so.
By hand, from this folder:

```bash
skill/whiteboard-short-video/scripts/wb new input/rbi-rate-cut.mp3     # transcribe, create processing/rbi-rate-cut/
# write processing/rbi-rate-cut/src/scenes.js
skill/whiteboard-short-video/scripts/wb check rbi-rate-cut
skill/whiteboard-short-video/scripts/wb preview rbi-rate-cut every:1.5
skill/whiteboard-short-video/scripts/wb build rbi-rate-cut             # → output/rbi-rate-cut/rbi-rate-cut.mp4
skill/whiteboard-short-video/scripts/wb thumb rbi-rate-cut             # → output/rbi-rate-cut/rbi-rate-cut-thumbnail.jpg
```

Needs `ffmpeg` and `node` (`brew install ffmpeg node`). Everything else installs itself on the first run
into `~/.cache/pencil-explainer`.
