# Channel branding (case studies)

| File | What to put there |
|---|---|
| `brand.json` | `name` — the channel name on the end card; `highlight` — the part of it shown in the accent colour; `handle` — the `@handle` watermark on every card; `cta` — your usual end-card line |
| `logo.png` | optional: the logo for the end card (`logo()`), square, 512 px or larger (`.jpg`, `.webp`, `.svg` also work) |

```json
{ "name": "DhanHelp", "highlight": "Help", "handle": "@dhanhelp", "cta": "Follow for real case studies" }
```

The watermark and end card pick up changes on the next `cs build <name>`. The logo never goes on the thumbnail.
