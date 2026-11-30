# DhanHelp brand guide

One look on every surface (videos, thumbnails, channel banner, profile picture, website), so viewers recognise
DhanHelp before they read the name. The visual summary is `output/channel/dhanhelp-brand-sheet.png`.
The single source of colours and fonts is `brand/tokens.css`.

## The idea
**Real case studies behind big money.** It looks like a premium financial newsroom: deep navy, one yellow
highlight, green for growth, red for loss, real photographs, and editorial tape and stamps on top.

## Logo
- The navy rounded square with a green **D**, cut by a rising chart line that becomes a yellow arrow.
- Files:
  - `output/channel/dhanhelp-logo-1024.png` (transparent, any use)
  - `output/channel/dhanhelp-profile-800.png` (YouTube or social avatar: the mark centred for a circle crop)
  - `brand/logo.png` (what the video engine picks up for end cards)
- The vector source is `brand/logo.html`. The original `input/dhanhelplogo.png` is only 48 px, so never upscale it.
- The wordmark is **Dhan** in white plus **Help** in yellow, set in Inter Black, letter-spacing −0.045em.
- Never recolour the mark, put it on a busy photo without its navy square, or stretch it.

## Colour (tokens.css)
| Token | Hex | Use |
|---|---|---|
| navy | #0D1426 | base of every dark surface |
| navy-2 / navy-3 / deep | #18295A / #0F1A3A / #070B16 | the shared spotlight backdrop (centre → edge) |
| paper | #EFEDE7 | light editorial pages (never plain white, which washes into YouTube's light mode) |
| white / muted | #F7F5F0 / #8C93A6 | type on dark |
| **yellow** | **#F2C230** | THE highlight: "Help", the one key word or number per frame |
| tape | #F7D117 | yellow tape labels only |
| green | #22C58E | growth, gains, positive numbers, the logo D |
| red | #E5383B | losses, ₹0, warnings (type on dark) |
| disc red | #C8102E | the disc behind cut-out photos, stamps, crosses |
| crimson | #B0122C | the punch word on paper |

Rules:
- At most one yellow element and one red element compete in a frame.
- Green only ever means growth. Red only ever means loss or a warning.

## Type
- **Inter Black** for headlines and the wordmark; lower-case sentences in videos, capitals allowed in thumbnails.
- **Inter Bold** for labels, pills and UI.
- **Playfair Display Italic** for the one emphasised word ("*big money.*", "*no system*").
- **Alfa Slab One** for giant numbers (₹0).
- **Anton** capitals for tape labels and stamps.

## Signature elements
- Yellow tape for the claim ("₹30,000 SALARY"), a red stamp for the verdict ("LEAKING").
- Real photos in black and white, or colour for the hero object, cut out on the red disc with a white rim. Torn
  newspaper edges.
- The logo's rising green line and yellow arrow (banner, and charts that go up).
- Glassy pills on navy, film grain over everything, a soft vignette.

## Per surface
- **Videos.** The case-study engine already uses these colours (its navy, yellow, tape, red and paper). Navy and paper
  cards alternate; there's one italic punch word per headline. For growth charts use green #22C58E. The
  personal-finance video used #2E9E5B, so future videos should use the token.
- **Thumbnails.**
  - Navy spotlight backdrop (tokens), a hook of 3–5 huge words with one yellow word, a red number for loss, and a hero
    real photo or prop with a white rim.
  - Keep the bottom-right clear for the duration badge.
  - Make 2–3 variants for Test & compare.
  - Templates: `processing/personal-finance/src/thumb-pro.html` and `thumb-hook.html`.
- **Channel banner.** `brand/banner-pro.html`: brand lockup, tagline, three pillars and a dhanhelp.in calculator card,
  on the navy backdrop with the rising line. Everything important sits in the 1546 × 423 centre.
- **Profile picture.** The logo mark on the navy spotlight, from `brand/logo.html`.
- **Website (dhanhelp.in).** The site uses the logo but otherwise a generic white UI: black buttons, blue
  (#2F6FDB) and green chart colours. To match the channel:
  1. Primary buttons: navy #0D1426 (or yellow #F2C230 with navy text for the main call to action) instead of black.
  2. Results and positive numbers in green #22C58E; the chart's "Returns" series in green, "Invested" in muted
     #8C93A6, instead of blue.
  3. Highlight the key result card with yellow #F2C230 (the site already does this on the SIP card; use the token).
  4. Headings in Inter Black with −0.03 to −0.045em tracking; keep the white page (a website can be light), with
     navy hero bands.
  5. The footer or header can carry "Real case studies behind big money." and link the YouTube channel.

## Don't
- Introduce other navies (e.g. #1A237E), other yellows or other greens. Use the tokens.
- Use flat stock vector art, white thumbnail backgrounds, or emoji in designs.
- Use more than one emphasised word per headline, or text over the duration badge.
