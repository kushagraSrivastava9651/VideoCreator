# Thumbnail, title, description, fact-check

Everything here must say what the video says. A thumbnail or title that promises more than the narration costs
retention and trust, and on legal and financial stories it can be defamatory.

## Thumbnail

**The poster-hook thumbnail comes first** (variant `d` in `assets/example-short-poster-hook/thumb.html`): the same
composition as the video's frame one — white grid page, black-over-red claim ("THIS DHABA FEEDS / BUS DRIVERS
FREE"), the real place faded into the page with its cut-out props, a red arrow from the actor to the object, a
stamp, and the green money tag ("STILL KEEPS ₹1,85,000 / MONTH"). Run it first (`cs thumbs <name> d a b c`) so it
becomes `<name>-thumbnail.jpg`. Inside the money tag the number is ~20 % larger and heavier than its words
(`STILL KEEPS <span style="font-size:1.22em;-webkit-text-stroke:.03em #fff">₹1,85,000</span> / MONTH`), and every
coloured arrow over a photo gets a white outline (draw a wider white `arr()` under it). Its title says what the thumbnail doesn't (the money if the poster shows the
paradox). The other variants: the white explainer poster ("THE REAL MATHS OF …") and one or two dark hooks.

Design the thumbnails; don't settle for a frame. A frame's small kicker and long headline disappear at feed size.
Write `src/thumb.html` (template: `assets/templates/thumb.html`, copied by the first `cs thumbs <name>`; the
market-crash set is in `assets/example-longform/thumb.html`). Make three variants (`?v=a|b|c`) for YouTube's Test &
compare. Each renders in both formats (`&f=h` 1280×720, `&f=v` 1080×1920). Then run `cs thumbs <name> a b c`.
The first variant becomes `<name>-thumbnail.jpg`, in the video's own format: wide for long-form, 9:16 for a Short.

A high-CTR thumbnail has:
- **One hook in 3–6 huge words**, one of them yellow: a hidden cost or loss ("₹28 LAKH CRORE GONE. WHY?"), a question
  ("WHY NIFTY KEEPS FALLING"), or a contrast ("THEY SOLD. WE BOUGHT."). It is a pain point or a question, never a
  topic label.
- **One picture or prop that proves it:**
  - a glowing red crash line through the real key levels, over a real building or place
  - the video's own device, e.g. the 3D dominoes with the icons lit
  - two contrast cards (red vs green) with a stamp
  - a phone or app screen with the painful line circled in red
  - a real colour cut-out with a white rim
- **The channel look:** navy radial spotlight, film grain, yellow tape, red stamps, all from `brand/tokens.css`.
  Never a flat white background, which washes into the light-mode feed.
- **Only figures and claims the video makes.** Each variant gets a title that adds to it rather than repeating it.
  List the pairs in `title-description.md`.
- **Readable at feed size:** open `feed-check.png` (320 px on dark for wide, 168 px on white for Shorts). If a word
  disappears, cut words or make them bigger.
- **Nothing important in the bottom-right corner** of the wide version, where the duration badge sits.
- **No small print.** Drop sub-headers, kickers ("RELIANCE JIO • CASE STUDY") and name tags: they can't be read at feed
  size and take room from the hook.
- **Faces:** a sharp cut-out with eyes open and looking at the camera, or a strong, readable expression. Not a
  mid-laugh squint or a blurry face. Only a real photo of the real person.
- **No generic stock vectors** (money jars, sprouting coins). The thumbnail looks like the video.
- **Blur** any QR code, phone or account number in a screenshot or photo (`cs photo … --blur`).
- Watch for a CSS number turning into px. `lineHeight: 1.1` becomes `1.1px` through `add()`, so pass `'1.1'`.

## Title, description, tags

Write `output/<name>/title-description.md`:

```markdown
# <name>: publishing copy

## Title + thumbnail pairs (use YouTube's Test & compare with all three)
**Recommended:** <title> → thumbnail **a**: "<hook>"
Alternatives:
- <title 2> → thumbnail **b**
- <title 3> → thumbnail **c**

## Description
<ready to paste>

## Tags
<comma-separated>

## Pinned comment
<one easy question>
```

**Title.**
- Long-form: about 60–70 characters. The search phrase people type goes first ("Why Is the Indian Stock Market
  Falling?"), then the angle ("5 Reasons Behind the 2026 Crash"). No `#shorts`.
- Short: 60 characters or fewer, ending with `#shorts`.
- Offer one recommendation and two alternatives that lead with a different keyword.
- **Stakes, not a textbook label.** A trap, a paradox or the money on the line — never "Momo Stall Maths" or
  "Chai Business Explained". Good: "Opening a Chai Shop in India: Investment, Costs & Monthly Profit", "Can a Small
  Chai Shop Make ₹37,000 Every Month?".
- **Anchor to a household brand or a real benchmark** when the video models a small business: "How a ₹20 Kulhad
  Stall Beats a Franchise Chain on Margin". Only comparisons the video verifies (filings, a named report); the brand
  is named in words, never with its logo on the thumbnail.

**Description**
1. Two sentences restating the hook with the main names, numbers and keywords.
2. **Chapters (long-form):** `0:00 …` lines at each section start. Take the times from the transcript; the first must
   be 0:00, and there must be at least three, each 10 s or longer.
3. "What happened:" — three to six bullets, in order, with the narration's own attribution. No facts the narrator
   didn't say.
4. The call to action the narrator makes, plus the DhanHelp tool link if the video shows one (https://dhanhelp.in).
5. "This video is for information and education only and is not financial advice." For investment advice, add
   "SIPs / investments do not guarantee returns or protect against losses."
6. **Footage and photos:** one line per item used, from `processing/<name>/photos/credits.json`: "What it shows:
   Author, licence, via Wikimedia Commons". CC BY and CC BY-SA require this; do it for every item. Drop any item the
   final video no longer uses.
7. **Data:** a line naming the data sources shown, e.g. "US 10-year yield: Federal Reserve H.15 via FRED".
8. **Hashtags, last line of the description:** five focused ones — the topic word, two category tags, one long-tail,
   the channel (`#dhaba #businessideas #smallbusiness #highwaydhaba #dhanhelp`). Never more than 15 (YouTube then
   ignores them all). Short titles end `#<topic> #shorts` when it fits in 60 characters ("… a Month #dhaba #shorts").

**Tags** — 18–20 lower-case search phrases, ranked, ≤ 450 of YouTube's 500 characters (multi-word tags count their
quotes; state the count in the file): the exact phrase first ("dhaba business"), then the questions people type
("how much does a dhaba earn", "dhaba income per month", "how to start a dhaba"), two Hinglish searches ("dhaba
business kaise kare", "dhaba ki kamai"), the video's own hook as a search ("why dhabas feed bus drivers free"), then
broad category tags ("food business ideas india", "business case study") and `dhanhelp`. No tag the video doesn't
deliver, no brand it doesn't discuss.

**Description opening** — the first line is the search question in viewers' words plus the hook ("How much does a
highway dhaba really earn — and why does it feed bus drivers for free?"); it shows in search results.

**Pinned comment** — one easy question (pick one: oil, rupee, FPIs, Fed or AI?).

## Fact-check — `output/<name>/fact-check.md`

Every money story gets one (model: `assets/example-longform/fact-check.md`):
- **Needs review:** a table of time, narration, what the sources say, and what is on screen. List every spoken claim
  that could not be confirmed or that sources contradict. Also list wrong names, such as another channel's name in
  the sign-off. Those figures stay off the screen.
- **Confirmed:** one line per checked fact, with the number shown.
- **Graphics notes:** anything illustrative, such as a candle path between real open and close, a schematic route, or
  an assumed return. Also any derived figure, with its arithmetic.
- **Sources:** the outlets used.

In the hand-over, say plainly which spoken claims are unverified. The narration itself is never edited unless the
user asks, as they did for the 3Minutepaisa sign-off.
