# Khodrochi — UI Design Reference

Approved UI direction (Dec 2026). Use this folder as the visual source of truth when building the Next.js app.

## Files

| File | What it is |
| :--- | :--- |
| `chat-prototype-v2.html` | Modernized interactive prototype with Yekan Bakh FaNum, vector icons, and an embedded **Colorfigures 3D car inspection model** («کارشناسی سه‌بعدی»: 360° orbit, hinged hood, paint-coat overlay, laser paint scan, running engine, X-ray mechanical internals). |
| `chat-prototype.html` | Original interactive prototype (v1 baseline, updated to shared Yekan Bakh FaNum). |
| `empty-chat-mockup.jpg` | Static mockup of the empty chat / landing screen. |

## Core flow

1. **Empty chat room**: greeting + centered input (typewriter placeholder) + suggestion tiles.
2. **On send**: hero fades out, the input glides from center to bottom (FLIP animation), chat opens.
3. **AI picks an intent** (in the real app: LLM returns `{ intent }`, validated with Zod):
   - `search`: road tracker (car drives past Divar / Bama / Sheypoor stations), streamed text, removable filter chips, car cards.
   - `compare`: one shared price track with a market-average marker + deal-score rings + streamed verdict + caution chip.
   - `qa`: streamed answer + follow-up chip.
   - `off_topic`: friendly guardrail card with U-turn steering wheel + suggestions.

## Design tokens

| Token | Value | Use |
| :--- | :--- | :--- |
| `--ink` | `#0F1B2D` | Text, user bubbles, send button |
| `--muted` | `#5E6A7D` | Secondary text |
| `--paper` | `#F3F5F8` | Page background |
| `--line` | `#E2E6ED` | Borders |
| `--blue` | `#2348E8` | Primary / brand / AI avatar |
| `--green` / soft | `#0E9384` / `#E3F5F2` | Clean body, good deal |
| `--amber` / soft | `#C97A06` / `#FDF1DC` | Painted panels, warnings |
| `--divar` | `#C4302B` | Divar source tag |
| `--bama` | `#2348E8` | Bama source tag |
| `--sheypoor` | `#7A3FE0` | Sheypoor source tag |

- **Font:** **Yekan Bakh FaNum** — single source of truth in `public/fonts/yekanbakh/Yekan Bakh FaNum/webfonts/woff2/` (loaded via `next/font/local` in `src/app/layout.tsx` and via `public/fonts/yekanbakh/yekanbakh.css` in static `design-reference/` prototypes).
- **Direction:** RTL-first (`dir="rtl"`), Persian digits, `tabular-nums` for prices/mileage/scores, prices in spoken Toman (`۹۴۰ میلیون`, `۱٫۰۲ میلیارد`).
- **Easing:** `cubic-bezier(.2,.85,.25,1)` for glides, `cubic-bezier(.34,1.56,.64,1)` for spring pops.
- **Motion rule:** respect `prefers-reduced-motion`. Animation should show progress or a state change, not decorate.

## Signature components

- **Road tracker:** search progress per platform with live counts.
- **Body paint map & 3D Karshenasi inspector:** small top-down car SVG on each card + expandable Colorfigures hand-inked isometric 3D car model (360° orbit, color-coded paint inspection, hinged hood, and X-ray mechanical view).
- **Match reason pill:** why a car matched (e.g. "۶۰ میلیون زیر بودجه‌ت").
- **Market price track:** cross-platform ads plotted against the market average.
- **Busy ring:** conic-gradient border on the input while the AI works.

## Notes for implementation

- Phase 1 data: `cars.json` with a `source` field (`divar` | `bama` | `sheypoor`) to simulate multiple platforms. No scraping.
- Removing a filter chip re-filters on the client. No extra LLM call.
- Never render raw user or LLM text as HTML.
- Planned animation library: Framer Motion.
