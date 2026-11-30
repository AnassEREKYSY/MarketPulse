# MarketPulse design

Deep-space dark, futuristic but calm: near-black backdrop with two soft nebula glows and a fading grid, glass panels, a cyan → violet signal for data and actions, numbers in a monospaced face.

## Tokens (`src/styles.scss`, mapped in `tailwind.config.js`)

| Token | Value | Use |
| --- | --- | --- |
| `bg` | `#05070D` | Page (with ambient glows + grid in `body::before/::after`) |
| `surface` | `#0C101C` at 70% + backdrop blur | Glass panels |
| `raised` | `#161C2E` | Hover rows, tooltips, skeletons |
| `line` | `#AAC3FF` at 6 to 14% | Borders, grid lines |
| `ink` / `ink-muted` / `ink-faint` | `#ECF2FF` / `#98A4C2` / `#687494` | Text levels |
| `accent` | `#22D3EE` cyan | Data marks, focus, primary actions |
| `accent-2` | `#A78BFA` violet | Second stop of every gradient (bars, lines, buttons) |
| `up` / `down` | `#34E6A0` / `#FF6B81` | Change, live state and errors only, always with ▲ ▼ or an icon |

Type: Inter Variable for text; JetBrains Mono Variable (`.num`) for every number. Section titles are small uppercase labels; page titles are a white → cyan gradient with a cyan "eyebrow" above.

Panels: 16px radius, hairline border, a cyan → violet edge light on top (`.panel::before`), rise-in animation. All motion is off under `prefers-reduced-motion`.

## Charts

One series = one gradient (violet → cyan) with a soft glow (`.bar-on`, `.bar-h`). Identity is carried by text labels, never by colour.

- **Bar list**: label, thin rounded track, gradient bar that grows in, value; a glowing tip on hover.
- **Histogram**: gradient bars with 3px gaps that grow in left to right; the middle 50% is lit, the rest is a dim cyan; dashed grid; a glowing median line with a pill label.
- **Line**: gradient stroke with a wide faint halo, gradient area, pulsing dot on the latest value, glass tooltip.
- **Range plot**: faint 10th–90th line, gradient bar for the middle 50%, glowing white tick for the median, one shared scale.
- **Ring**: 0–100 gauge in stat cards (remote share).
- Histogram and salary history have a Table toggle; every chart has a text label for screen readers.

## Layout

- Desktop: search bar across the top (skill, location, country), 224px section nav on the left, content up to 1360px.
- Mobile: search bar on two lines, scrolling section tabs, single-column panels, job filters folded behind a Filters button.
- The search is in the URL (`?c=fr&q=.NET&l=Lyon`) and remembered between visits.
