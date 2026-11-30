# FinanceVideo

Self-contained workspaces, each with its own input, output and Claude Code skill, plus the voice clone they share.

```
FinanceVideo/
├── 2char-format/     scripts → narration audio (no video)                  uses voice-clone
├── case-study/       DhanHelp documentaries: long-form 16:9 + Shorts 9:16  skill: case-study-video
├── health/           health channel: dark 2D + inside-the-body animation    skill: health-body-video
├── collapse/         business collapses, Domino Chain format (long + Shorts) skill: business-collapse-video
├── finance/          money explainers in the dark 2D style (inside the money) skill: finance-money-video
├── voice-clone/      Kushagra's cloned voice: tools, recordings, model   skill: script-to-voice
└── .claude/skills/   links to the skills, so Claude Code finds them when opened here
```

| Workspace | Input | Ask for | Read |
|---|---|---|---|
| Voice (audio only) | a script, or `2char-format/input/<name>.txt` | "generate the audio for this script" | `2char-format/README.md` |
| Documentary video / Short (market-crash format) | `case-study/input/` | "make the video for <name>" / "make a Short for <name>" | `case-study/README.md` |
| Business collapse video / Short (Domino Chain: 5 mistakes that killed X) | `collapse/input/` | "make the collapse video for <name>" / "make a collapse Short for <name>" | `collapse/README.md` |
| Finance video / Short (dark 2D, inside the money) | `finance/input/` (audio + script) | "make the finance video for <name>" | `finance/README.md` |
| Health video / Short (dark 2D, inside the body) | `health/input/` (audio + script) | "make the health video for <name>" | `health/README.md` |
| Voice clone (retrain, new recordings) | recordings of Kushagra | "make the clone closer with this recording" | `voice-clone/README.md` |

The case-study videos use one tool cache (`~/.cache/pencil-explainer`: ffmpeg, Node + headless Chromium, faster-whisper),
installed on first use. The voice uses GPT-SoVITS in `~/GPT-SoVITS` (`voice-clone/setup.sh`).
# VideoCreator
