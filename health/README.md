# health

Health-channel videos: narration in, a finished 4K Short (9:16) or long video (16:9) out, in a dark minimal 2D style
with "inside the body" x-ray and organ shots. Skill: `skill/health-body-video` (linked in `.claude/skills/`).

```
health/
├── brand/brand.json          channel name, tagline, CTA, disclaimer, colours (fill in the name/handle)
├── skill/health-body-video/  SKILL.md, engine, scripts/hv, references, example storyboard, catalog.jpg
├── input/                    <name>.mp3 (your narration, used untouched) + <name>.txt (the script)
├── processing/<name>/        working folder: src/scenes.js storyboard, build/ scratch
└── output/<name>/            <name>.mp4 (4K), thumb.png, fact-check.md, title-description.md
```

## Making a video
1. Drop `input/<name>.mp3` (or .m4a/.wav) and `input/<name>.txt`.
2. Ask Claude Code: **"make the health video for <name>"** (or "…a long video for <name>").

Steps (`skill/health-body-video/scripts/hv`):

| Step | Command |
|---|---|
| prepare | `hv new <name> [--landscape]` — transcribes, fixes words from the script, prints timed sentences |
| storyboard early (no audio yet) | `hv new <name> --draft` — estimated timings; rerun `hv new <name>` when the audio arrives |
| check / look | `hv check <name>` · `hv preview <name> every:1.5` |
| build | `hv build <name>` → `output/<name>/<name>.mp4` (2160×3840) |
| thumbnail frame | `hv still <name> <seconds> --as thumb` |

Reference for the look: Day One Films, "What Happens When You Quit Lust For 30 Days" — style only (see
`skill/health-body-video/references/style.md`).
