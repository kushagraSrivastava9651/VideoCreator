# Scripts for the case-study format

Use this when the user hands over a draft, asks to rate or tighten one ("better hook", "make it concise", "final case
study format script"), or gives a topic and asks for a script. **Deliver the script and stop.** A "yes" to "shall I
make the voice and video too?" bundled into the same reply doesn't count. Start `say.py` or `cs new` only when the user
plainly asks for the audio or the video.

## Length

| Format | Spoken words | Runtime |
|---|---|---|
| Short | 140–175 (read at ≈ 180 a minute) | 45–60 s |
| Long-form | about 170 a minute (≈ 1,700 for 10 min) | 5–12 min |

## The hook: stakes and tension, not a maths label

Viewers scroll past lines that sound like a textbook. Every script, Short or long-form, opens on a hidden trap, a
surprising paradox, or real money on the line — with a concrete rupee number.
- Weak (textbook): "Two lakh sixty-five thousand rupees. That's what it takes to open one small kulhad chai shop."
  Titles like "Momo Stall Maths".
- Strong (tension): "Most roadside chai stalls look packed all day — so why do so many quietly shut within months?
  Here's the exact ₹2.65 lakh maths behind it."
- Anchor the small operator to a **household Indian brand or a real benchmark** in the hook and the title: Amul,
  Chai Sutta Bar, Jio, a listed chain's margin. "How a ₹20 kulhad stall beats a franchise chain on margin."
- **Truth first:** a failure rate, a "half of them shut", or a brand comparison is said only when it is sourced
  (the brand's filings, a named survey). Otherwise build the tension from the video's own verified maths ("packed all
  day — yet ₹38,000 of bills come due before he earns a rupee") and soften ("many", "most new owners don't know…").

## Shape

**Short — three acts only:**
1. **Hook, 0–4 s:** the counter-intuitive line plus a concrete rupee number; the payoff on screen by 1.5 s. It
   points at the reason ("because of one narrow strait") rather than asking "But why?".
2. **The waterfall, ≈ 4–42 s:** the cost / revenue cascade, fast — one concrete example with real-sized numbers, an
   illustrative person if it helps ("Meet Neha", never a real face). Short lines the edit can cut every 2.5 s.
3. **The aha, the last ≈ 10 s:** the single insight — the break-even seat, cup or plate, the hidden cost — and the
   video ends on its last word (a hard cut to black, no sign-off card). Add the disclaimer line inside it when it
   touches investing ("returns are never guaranteed"). A comment question ("Coaching centre or juice shop next?")
   goes on screen and in the pinned comment, not as a spoken tail after the aha.

**Long-form:** a cold open (the trap or paradox, the money at stake, a tease of the payoff: "in the next ten minutes:
…"), one chapter per idea, a recap, perspective (history, comparisons, the household brand), the practical takeaway
with the disclaimer, the CTA (a DhanHelp tool that exists: `/sip`, `/emi`, `/fd`, `/budget`, `/tax`, `/compare`,
`/amortisation` on dhanhelp.in) and the sign-off ("Follow DhanHelp for …"; never another channel's name — an old
draft said "3 Minute Paisa").

**No spoken signposts.** Don't say "Step one… Step two… Step eleven" or "Domino two:": it slows the momentum and tells
the viewer how far away the end is. The numbers live on screen (chapter badges, the progress bar, the domino's
number). Join chapters with **narrative bridges** — cause and effect, each one raising the next question:
- "Getting the shop is the easy part. Keeping it legal is where rookie owners get fined."
- "Now comes the surprising part. The product that pulls customers in might earn the least."
- "Forget the profit for a moment. There's one number that decides whether this shop survives."

**Show every money step.** Any figure that depends on an assumption says the assumption out loud (snack sales grow
with chai customers; no money taken out). Ramp-up months, break-even and payback use one rule throughout, and the
script states which payback it means (the setup spend vs. every rupee put in, deposit included).

## Voice-ready text (`input/<name>.txt`)

The cloned voice reads exactly what is written, so:
- Numbers in words: "thirty-one lakh", "twelve percent", "twenty twenty-six", "seven and a half percent".
- Acronyms spaced, so they're read letter by letter: "E M I", "R B I", "M O U", "U P I", "S I P" (but "Nifty",
  "Sensex" and "DhanHelp" stay whole). The site is "DhanHelp dot in".
- No section labels, emoji, brackets or markdown in the voice file. Keep `[ON-SCREEN]` notes in a separate
  `output/<name>/script.md` beside it; that copy is the storyboard brief.
- One idea per sentence, **12–15 words at most**. Pauses are cut to 0.15 s in the edit, so paragraph breaks no longer
  make long silences — the rhythm comes from short sentences, not gaps.
- Lean each line on its **contrast word** ("nothing", "parked", "illegal", "survives") and put it near the end of
  the sentence; the edit lifts it with `stress()` and lands it on screen.
- Names the transcriber or voice may stumble on (Zhipu, Eoptolink) are spelled the standard way in the `.txt`; add
  a `pronounce.json` entry in voice-clone/ if the voice gets one wrong.

## Facts

Check every figure, date and name while writing, with several web searches in one turn. Follow the same rules as the
video's fact-check: a figure that can't be confirmed gets softened or dropped ("more than six hundred percent", not a
precise number with one source). Show the maths for any money claim ("₹10 lakh at 12 % for 10 years = ₹31.06 lakh, so
'over thirty-one lakh' holds").

## The reply

- The script itself, in a code block or quote.
- **What changed and why**, as a short list (hook, structure, numbers, voice-ready fixes).
- **Lines that are yours, not theirs**, so the user can cut them.
- **Fact-check:** what was corrected and what is still unconfirmed.
- Where it is saved: `input/<name>.txt`, plus `output/<name>/script.md` if there are on-screen notes.
- Then ask, as its own question, whether to make the voice.
