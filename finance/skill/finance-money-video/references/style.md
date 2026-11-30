# The look — money in dark 2D

The grammar is the health channel's (dark minimal staging, one glow per shot, cuts on spoken words, handwritten
whispers), taken from the reference "What Happens When You Quit Lust For 30 Days" (Day One Films) — its *grammar*
only, not its character, scenes or story. Our own layer is **inside the money**: every money claim is shown as money
physically moving, piling up or draining.

## The grammar (from the reference)

| | |
|---|---|
| **Palette** | Near-black rooms, thin grey line furniture, a cream-white character. Colour comes only from light — and here, from the money itself. |
| **Glow = meaning** | **Gold** = money / savings / value (coins, the cash tank, gold). **Green** = money coming in (salary, revenue, returns). **Red** = money going out, debt, loss, danger. **Blue** = calm, the fix, the smart move. **Amber** = warmth, the good habit. One glow per shot. |
| **Character** | Soft round-headed cream figure, dot eyes, simple brows. Emotion through eyes + brows + posture (slump when broke, cheer when it works). The character is the viewer or the business — never a real person. |
| **Pacing** | A cut every 2–3 s, always on a spoken word. Wide room → close-up of the money → back. Slow push-ins (`camTo`), a shake only on a hit. |
| **Words on screen** | Few: a chapter label at the top ("MONTH 1", "SALARY DAY", "MARCH 2022"), lowercase whispers beside things (`caption`), one big glowing word or number on the hook and the payoff (`word`). |
| **Data** | A glowing line on bare axes (`lineChart`), bars that grow (`bars`), a counter that runs to the spoken figure (`counter`). |
| **Ending** | The payoff line as big text, the comment question, then the Subscribe end card (`subscribeCard`: tap → SUBSCRIBED + bell). |

## Inside the money — the payoff shot

The health channel cuts *inside the body*; we cut *inside the money*. Every claim about money gets a money shot with a
visible before → after:

| The idea | Show it as |
|---|---|
| income, revenue, salary | green `note` / gold `coin` flow **into** the `moneyTank`, tank level rises, `counter` in green |
| spending, losses, EMI going out | red `speck` (or coins) flowing **out**, tank drains and turns red, `counter` in red |
| savings / compounding | `coinStack.count()` growing, `piggy`, a `lineChart` curving up, gold `burst` |
| debt / a loan | notes streaming in from a `bank`, then the tank draining on each `calendar` EMI date |
| running out of cash | `wallet.empty()`, tank at zero, `edgeGlow` red |
| hidden charges / confusion | `fog` over a `billDoc` or `card`, clearing when the trick is explained |
| comparisons (A vs B) | `bars` side by side, or two tanks / two stacks; the same frame for both |
| a business | `shop` / `bank` / `house` buildings (floor props) with the money flowing between them |
| the bill / the case / the letter | `billDoc` with a `stamp` (UNPAID, PAID, PENDING) |

The moneyTank in a dark-blue room (`C.bgBody`) with a chapter like "BYJU'S CASH · FY22" or "YOUR SALARY · MONTH 1"
is the signature shot — the equivalent of the health channel's x-ray.

## Structure of a finance Short

1. **Hook (0–3 s)** — the situation in frame 1 (a wallet, a bill, a shop) and a big red / gold number on the first
   spoken word + hit + music drop-out.
2. **The situation** — the everyday moment (salary day, the EMI date, the shop counter) in a dark room, one light.
3. **Inside the money** — what is really happening to the money, before → after.
4. **The fix / the smart move** — blue / gold, the character relaxed, the tank refilling, the stack growing.
5. **Payoff + CTA** — the line to remember as big text; the comment question; the Subscribe end card. Investing topics add the
   disclaimer line on screen.

## Who's who — caps, nothing else

Keep the frame clean: no photos, no icons, no logo files. When a character stands for a company or a firm, it wears a
**cap with the name in its brand colour** (`actor(…, { cap: { label: "BYJU'S", color: '#813588' } })`); the auditor
wears a Deloitte cap, a lender a bank's cap. The same cap every time that company appears. Everything else is drawn
in the money kit and named in words (captions, big words).

## Rules of thumb

- One idea per shot, one glow per shot, ≤ 5 things on screen.
- Every money claim gets a money shot; every money shot has a visible change.
- Real people are named in words only, never drawn or caricatured. Real company names in words, no logos.
- Numbers on screen are only the spoken ones (or their verified exact form) — a counter never stops on an unspoken
  figure.
- Red is for loss / debt only; don't paint savings red.
- Show, don't caption: no subtitles of the whole narration.

## The story pattern (from *Discipline*, Day One Films — the user's reference, 26 Nov 2026)

What makes that short work, and how it maps to money (grammar only; full rules in SKILL.md → Story pattern):

| In the reference | In a finance video |
|---|---|
| Opens on black: "Every day started the same." | **not used** (he rejected it): open on the home set with the first spoken words as the line |
| Bed + red 5:00 alarm clock, revisited all the way through | the home set with a red `led()` money readout (balance, EMI date, ₹ kept) that changes each visit |
| "DAY 1 … DAY 47 … DAY 365" top-left | `tag('MONTH 1')` … `'YEAR 3'`, **only during a time-jump montage**, never a static label on the hook or the bills |
| The black red-eyed figure whispering "skip the gym.", "tomorrow." | `shadow()` = the EMI / commission / impulse buy, red lines "just one more EMI…", "you deserve it." |
| Phone glow on the face on the couch | blue `spotlight` at the head while the shadow grins behind |
| Huddled under a spotlight cone: "He believed it." | `cone()` + `sitSlump` + one white line: the low point (tank empty, readout ₹0) |
| "But lazy isn't who you are." + a red headband from then on | the turn: "But…" + a lasting visual marker (cap / headband in the brand colour) |
| Punching the bag; the red words break into letters; the mirror cracks | the smart move hits back: `shatter()` the shadow's words, `cracks()`, the tank refills, bars shrink |
| The shadow towers on the stairs: "you can't." → flash → sunrise hill | the shadow grows 2–3× → warm flash → the payoff line acted out with the video's own props (a callback to the hook); `dawn()` only if the words are about a new start |
| Back to the 5:00 bed: he gets up, the shadow is small | back to the home set: readout green, shadow small, character walks out |
| "DISCIPLINE" + red wavy underline / "Day one, or one day." / "You decide." | `endTitle('SAVINGS', '…', '…')`, then our subscribe card |

Colour discipline from it: near-black everywhere; **red is only the villain** (its glow, its eyes, its words, the
readout while it's winning); white for the narrator; one warm light for the win.
