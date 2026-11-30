# MarketPulse design

A plain, readable work tool for people checking a job market: it should feel like a well-made spreadsheet or a public statistics site, not a product launch page. Light, quiet, one data colour.

## Tokens (`src/styles.scss`, mapped in `tailwind.config.js`)

| Token | Value | Use |
| --- | --- | --- |
| `bg` | `#F1F3EF` | Page (pale sage grey, not cream) |
| `surface` | `#FFFFFF` | Panels |
| `raised` | `#F6F7F4` | Hover rows, tags, skeletons |
| `line` | `#17201C` at 8 to 18% | Borders, grid lines |
| `ink` / `ink-muted` / `ink-faint` | `#17201C` / `#4B5751` / `#6B766F` | Text levels (faint is 4.6:1 on white) |
| `accent` | `#1E7A52` forest green | Bars, lines, primary button, selected chips |
| `mark` | `#C98A12` amber | The median, and nothing else |
| `down` | `#C2412D` | Errors and falls, always with an icon or ▼ |

Type: Public Sans Variable for everything, numbers with tabular figures so columns line up. Sentence case everywhere: no all-caps labels, no eyebrows above titles. Titles are plain sentences in one colour.

Panels: white, 8px radius, 1px border, no shadow. Headline numbers sit in one shared strip divided by hairlines rather than separate cards. No gradients, glows or entrance animations.

## Charts

One colour (`accent`); identity is carried by text labels, never by colour.

- **Bar list**: label, bar on a faint track, value.
- **Histogram**: flat bars with 3px gaps; the middle 50% is full green, the rest a pale green; a solid amber median line with its value.
- **Line**: 2px green line with a faint area, crosshair and tooltip on hover.
- **Range plot**: thin line for the 10th–90th percentile, green bar for the middle 50%, dark tick for the median, one shared scale.
- **Map**: light basemap, green circles sized by ad count.
- Histogram and salary history have a Table toggle; every chart has a text label for screen readers.

## Layout

- Desktop: search bar across the top (skill, location, country), 224px section nav on the left, content up to 1360px.
- Mobile: search bar on two lines, scrolling section tabs, single-column panels, job filters folded behind a Filters button.
- The search is in the URL (`?c=fr&q=.NET&l=Lyon`) and remembered between visits.
