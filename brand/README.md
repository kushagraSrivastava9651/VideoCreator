# Channel branding

Everything a video needs to know about the channel is in this folder. Nothing here is required:
until it is filled in, videos are simply made without a logo.

| File | What to put there |
|---|---|
| `logo.png` | the channel logo: square, 512 × 512 px or larger (`.jpg`, `.jpeg`, `.webp` and `.svg` also work) |
| `brand.json` | `name` — the channel name shown beside the logo in the corner badge; `highlight` — the part of the name to colour (optional); `color` — that colour |

Example `brand.json`:

```json
{ "name": "MoneyWise", "highlight": "Wise", "color": "#059669" }
```

## Where the logo appears

- a badge in the top-left corner for the whole video (logo + name)
- a patch on the presenter's hoodie
- the end card, beside the Follow button

It is never put on the thumbnail.

## Adding or changing the logo later

Put the file here, then rebuild whichever videos should carry it:

```bash
skill/whiteboard-short-video/scripts/wb build <name>
```

`wb` copies this folder into the video's project before every check, preview and build and prints what it
found (`brand  name: …  logo: …`), so no storyboard has to be edited.
