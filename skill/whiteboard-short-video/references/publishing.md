# Thumbnail, title and description

What goes around the video. Everything here must say the same thing the narration says —
a thumbnail or title that promises more than the video delivers costs retention and trust.

## Thumbnail

Edit `processing/<name>/src/thumb.config.js`, run `wb thumb <name>`, then look at
`processing/<name>/build/thumbnail.png`. Output: `output/<name>/<name>-thumbnail.jpg` (under
YouTube's 2 MB limit) and a lossless `.png`.

The template is a colour-blocked 1080×1920 poster: a two-word headline in heavy white block
letters on a diagonal split of two colours, an optional round badge, the presenter's face as a
large sticker cut-out on a spotlight, an optional picture beside him, and two stacked banners
for the question.

```js
window.THUMB = {
  headline: ['MUSK', 'AMBANI'],          // top word / bottom word
  badge: 'VS',                           // '' for none
  question: ['STARLINK', 'IN INDIA?'],   // gold banner / white banner
  colors: { top: ['#2F6BFF', '#0B2A9C'], bottom: ['#F0322F', '#B3121A', '#5E0A12'], edge: '#FFD21E' },
  presenter: { gesture: 'shock', mood: 'shock' },
  prop: `…svg…`,                         // optional; '' centres the presenter
};
```

How to fill it in:

- **One message.** The headline is who or what the video is about; the banners are the open
  question. Nothing else. Three competing texts read as none.
- **Short words.** Headline words of 4–8 letters and banner lines of up to ~10 characters stay
  large; longer ones are shrunk to fit and lose impact. Use surnames, brands, numbers.
- **Readable at 200 px wide** — that is roughly how big it is in a phone feed. If you shrink
  the PNG and a line is hard to read, shorten it.
- **Keep the claim honest.** If the narration reports an accusation or a possibility, the
  thumbnail asks ("IN INDIA?", "BLOCKED?") rather than states.
- **Colours.** Two strongly contrasting fields that match the story's two sides (blue vs red
  for a face-off; blue vs green for a good-news story; dark navy vs orange for a warning).
  `edge` is the 3D edge on the letters; yellow works on almost everything.
- **Face.** `shock` suits conflict and surprise; `think` / `think` a puzzle; `cheer` /
  `thrilled` good news; `stop` / `annoyed` a warning.
- **Prop.** One simple picture that names the subject at a glance (a satellite, a coin, a
  phone), as SVG markup drawn around (0, 0) and about 360 px wide, outline `#0A0F24` 7 px.
  Fills `url(#panel)` (blue), `url(#body)` (white-grey) and `url(#gold)` are ready to use.
  Top-level elements get a white sticker outline; give thin lines or glows `class="plain"`
  so they don't. `assets/example/thumb.config.js` has a complete one. If nothing obvious fits,
  leave `prop` empty — the presenter is centred instead.
- No photos or drawn likenesses of real people unless the user supplies images they are
  licensed to use. If they do, that is worth offering: recognisable faces usually out-pull
  illustrations.

## Title, description, tags

Write `output/<name>/title-description.md` in this shape:

```markdown
# <video name> — publishing copy

## Title
**Recommended:** <title>

Alternatives:
- <title 2>
- <title 3>

## Description
<description, ready to paste>

## Tags
<comma-separated tags>

## Pinned comment
<the video's final question, as a one-line prompt>
```

**Title** — 60 characters or fewer so it is not cut off, the two most-searched names or terms
in the first 40, phrased as the question the video answers, ending with `#shorts`. It should
complete the thumbnail, not repeat it word for word. Offer one recommendation and two
alternatives that lead with a different keyword.

**Description**

1. Two sentences that restate the hook with the main keywords — this is what shows in search
   results and before "…more".
2. "What happened:" — three to six bullets, one per beat of the narration, in order, with the
   narration's own attribution ("X accused…", "the government says…"). No facts the narrator
   didn't say.
3. The takeaway or open question in one line.
4. The call to action the narrator makes ("Comment below 👇").
5. Eight to twelve hashtags: the names, the topic, the country or market, `#Shorts` last.

**Tags** — fifteen to twenty lower-case search phrases: each name alone and paired
("starlink india", "musk vs ambani"), the topic in the words people type ("satellite internet
india", "starlink price india"), two or three broad ones ("tech news india"), and `shorts`.

**Pinned comment** — the final question as a yes/no or either/or, so it is easy to answer.

Say in the hand-over that you did not fact-check the narration: the user should confirm dates
and figures before publishing. The music is original and needs no credit line.
