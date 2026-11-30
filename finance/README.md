# finance

DhanHelp money videos in the **dark 2D style** of the health channel — a cream character in near-black rooms lit by
one glow, hard cuts every ~2.5 s, handwritten whispers — built around money instead of the body. The signature shot
is **inside the money**: coins and notes flowing into a cash tank, losses draining it red, wallets emptying, coin
stacks growing, loans streaming in from a bank, EMI dates circled on a calendar.
Skill: `skill/finance-money-video` (linked in `.claude/skills/`).

```
finance/
├── brand/brand.json             DhanHelp, @dhanhelp, tagline, CTA, the financial disclaimer, colours
├── skill/finance-money-video/   SKILL.md, scripts/fv, engine (+ money.js), references, example-byjus, catalog.jpg
├── input/                       <name>.mp3 (your narration, used untouched) + <name>.txt (the script)
├── processing/<name>/           working folder: src/scenes.js storyboard, build/ scratch
└── output/<name>/               <name>.mp4 (4K), thumb.png, fact-check.md, title-description.md
```

## Making a video
1. Drop `input/<name>.mp3` (or .m4a/.wav) and `input/<name>.txt`.
2. Ask Claude Code: **"make the finance video for <name>"** (or "…a long video for <name>").

| Step | Command |
|---|---|
| prepare | `fv new <name> [--landscape]` — transcribes, fixes words from the script, prints timed sentences |
| storyboard early (no audio yet) | `fv new <name> --draft` |
| check / look | `fv check <name>` · `fv preview <name> every:1.5` |
| build | `fv build <name>` → `output/<name>/<name>.mp4` (2160×3840) |
| thumbnail frame | `fv still <name> <seconds> --as thumb` |

The money props are on `skill/finance-money-video/assets/catalog.jpg`.
