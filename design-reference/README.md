# Khodrochi — UI Design Reference

Approved UI direction (Dec 2026). Use this folder as the visual source of truth when building the Next.js app.

## Files

| File | What it is |
| :--- | :--- |
| `chat-prototype-v2.html` | Approved interactive prototype (v2) with Yekan Bakh FaNum, vector icons, and an embedded **Colorfigures 3D car inspection model** («کارشناسی سه‌بعدی»: 360° orbit, hinged hood, paint-coat overlay, laser paint scan, running engine, X-ray mechanical internals). |
| `palette.html` | Interactive design-token & color-swatch playground synced with `src/app/globals.css` (live color testing, real-time WCAG 2.2 contrast ratios, live component preview, typography & radius/motion scale, copyable `:root` CSS). |
| `chat-prototype.html` | Original interactive prototype (v1 baseline, updated to shared Yekan Bakh FaNum). |
| `empty-chat-mockup.jpg` | Static mockup of the empty chat / landing screen. |

## Core flow

1. **Empty chat room**: greeting + centered input (typewriter placeholder) + suggestion tiles.
2. **On send**: hero fades out, the input glides from center to bottom (FLIP animation), chat opens.
3. **AI picks an intent** (in the real app: LLM returns `{ intent }`, validated with Zod):
   - `search`: road tracker (car drives past Divar / Bama / Sheypoor / Khodro45 stations), streamed text, removable filter chips, car cards.
   - `compare`: one shared price track with a market-average marker + deal-score rings + streamed verdict + caution chip.
   - `qa`: streamed answer + follow-up chip.
   - `off_topic`: friendly guardrail card with U-turn steering wheel + suggestions.

## Design tokens

Synced 1:1 with `src/app/globals.css` (`:root` + `@theme inline`) and previewable live in `palette.html`.

| Group | Token | Value | Use |
| :--- | :--- | :--- | :--- |
| **Core** | `--ink` | `#0F1B2D` | Primary text, user bubbles, dark CTA |
| | `--muted` | `#5E6A7D` | Secondary text, metadata |
| | `--paper` / `--paper-subtle` | `#F3F5F8` / `#EAEEF5` | App canvas / road tracker & recessed surfaces |
| | `--card` | `#FFFFFF` | Cards, composer, modal sheets |
| | `--line` / `--line-strong` | `#E2E6ED` / `#C4CEDF` | Hairline borders / hover borders |
| **Brand** | `--blue` / `--blue-soft` | `#2348E8` / `#E9EEFF` | Brand mark, AI avatar, focus rings, active CTAs |
| **Status** | `--green` / `--green-soft` | `#0A756A` / `#E3F5F2` | Original paint (*بی‌رنگ*), good deal, verified (WCAG 2.2 AA ≥ 4.5:1) |
| | `--amber` / `--amber-soft` / `--amber-line` | `#9A5C04` / `#FDF1DC` / `#F3D9A6` | Painted panels (*رنگ‌شدگی*), caution chips (WCAG 2.2 AA ≥ 4.5:1) |
| | `--danger` / `--danger-soft` | `#C8322B` / `#FDECEB` | API/network errors, retry states |
| **Sources** | `--divar` / `--bama` / `--sheypoor` / `--khodro45` | `#C4302B` / `#2348E8` / `#7A3FE0` / `#C2410C` | Classifieds source badges & road stations |
| **3D Studio** | `--sketch-paper` / `--sketch-ink` | `#F7F5EE` / `#1D2430` | Warm Colorfigures turntable canvas / hand-inked strokes |
| | `--sketch-border` / `--sketch-shadow` / `--sketch-callout` | `#D8D3C5` / `#41538F` / `#FFF8E3` | Warm card border / flat blue shadow / callout pills |

- **Font:** **Yekan Bakh FaNum** — single source of truth in `public/fonts/yekanbakh/Yekan Bakh FaNum/webfonts/woff2/` (loaded via `next/font/local` in `src/app/layout.tsx` and via `public/fonts/yekanbakh/yekanbakh.css` in static `design-reference/` prototypes).
- **Direction:** RTL-first (`dir="rtl"`), Persian digits, `tabular-nums` for prices/mileage/scores, prices in spoken Toman (`۹۴۰ میلیون`, `۱٫۰۲ میلیارد`).
- **Radii:** `--radius-sm` `12px` (buttons/chips) · `--radius-md` `18px` (cards) · `--radius-lg` `22px` (composer/modals).
- **Easing:** `--ease-glide` `cubic-bezier(.2,.85,.25,1)` for glides, `--ease-spring` `cubic-bezier(.34,1.56,.64,1)` for spring pops.
- **Motion rule:** respect `prefers-reduced-motion`. Animation should show progress or a state change, not decorate.
- **Brand mark («فرمان گفتگو» — Steering-Chat Copilot):** `48×48` geometric vector mark combining a 3-spoke steering wheel with Khodrochi's signature single sharp chat-bubble corner (`rounded-es-[6px]` DNA), rendered in `currentColor` inside the `--blue` (`#2348E8`) rounded squircle (`BrandMark` in `src/components/ui/atoms/Avatar.tsx`, app icon in `src/app/icon.svg`, standalone asset in `public/logo.svg`).

## Signature components

- **Road tracker:** search progress per platform with live counts.
- **Body paint map & 3D Karshenasi inspector:** small top-down car SVG on each card + expandable Colorfigures hand-inked isometric 3D car model (360° orbit, color-coded paint inspection, hinged hood, and X-ray mechanical view).
- **Match reason pill:** why a car matched (e.g. "۶۰ میلیون زیر بودجه‌ت").
- **Market price track:** cross-platform ads plotted against the market average.
- **Busy ring:** conic-gradient border on the input while the AI works.

## Notes for implementation

- Phase 1 data: `cars.json` with a `source` field (`divar` | `bama` | `sheypoor` | `khodro45`) to simulate multiple platforms. No scraping.
- Removing a filter chip re-filters on the client. No extra LLM call.
- Never render raw user or LLM text as HTML.
- Planned animation library: Framer Motion.
