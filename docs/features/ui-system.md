# Feature: Atomic UI System (Batch 1 — Atoms & Molecules)

- **Status:** done
- **PRD:** Foundation for FR-1 … FR-6, FR-22, FR-31, FR-32, FR-41 · **Milestone:** M1 prep
- **Owner / agents:** Samin Arab Ahmadi + Gemini / Antigravity

## Goal

Provide a clean, feature-agnostic atomic component library (`atoms/` and `molecules/`) built strictly on Khodrochi's design tokens, Persian RTL conventions, and accessibility standards so M1–M4 feature organisms can be composed without duplicating styling or state primitives.

## Design

- Follows [ARCHITECTURE.md](../ARCHITECTURE.md): `src/components/ui/` has zero feature, server, or data knowledge and imports only pure helpers from `src/lib/`.
- Server Components by default; `"use client"` is isolated strictly to interactive browser-dependent leaves (`ModalSheet`, `DeleteAlert`, and the `/ui-kit` playground).
- All colors, radii, and easings come from `src/app/globals.css` tokens synced with `design-reference/README.md` (zero hardcoded hex values).
- All layout spacing uses RTL logical utilities (`ms-/me-`, `ps-/pe-`, `text-start`); numbers render with `tabular-nums` and Persian digits via `toPersianDigits`.
- Zero new UI dependencies added; Vitest 5 + React Testing Library + `jsdom@26` (Node 22 compatible) configured for colocated unit/component tests.

## Files

- `vitest.config.mts`, `vitest.setup.ts` — Vitest + jsdom + `@testing-library/jest-dom` setup, including a minimal `HTMLDialogElement.prototype.showModal`/`close` shim for `jsdom@26`.
- `src/app/globals.css` — Added `@property --ang` / `@keyframes khodrochi-spin` (`.khodrochi-busy-ring`), `.khodrochi-dialog` native top-layer modal scroll-containment (`overscroll-behavior: contain` on `:modal` & `::backdrop`) and `@starting-style` + `allow-discrete` transitions, exposed easing tokens in `@theme inline`, base `:focus-visible` outline, and `prefers-reduced-motion` safety rules. Removed unused stale `src/ui/globals.css`.
- `src/lib/cn.ts` (+ `cn.test.ts`) — Zero-dependency className joiner.
- `src/lib/format/persian.ts` (+ `persian.test.ts`) — `toPersianDigits` helper.
- `src/components/ui/atoms/` — `Button` (+ test, React 19 `ComponentPropsWithRef`, includes destructive `danger` variant), `Badge` (+ test, includes `divar`/`bama`/`sheypoor`/`khodro45` solid platform tones), `Chip` (+ test), `Card`, `Avatar` (`BrandMark` with the «فرمان گفتگو» Steering-Chat SVG emblem, `AccountPlaceholder`, + `Avatar.test.tsx`), `Skeleton`, `DealScoreRing` (+ test).
- `src/app/icon.svg`, `public/logo.svg` — Next.js 16 native SVG app icon (replacing boilerplate `favicon.ico`) and standalone brand mark export.
- `src/components/ui/molecules/` — `BusyRing`, `SuggestionTile`, `TelemetryBox`, `StateCard`, `ModalSheet` (+ `molecules.test.tsx`), `DeleteAlert` (+ `DeleteAlert.test.tsx`, native `<dialog>` destructive confirmation with `closedby="any"` + Safari pointer-outside fallback and initial focus on safe Cancel).
- `src/app/ui-kit/page.tsx`, `src/app/ui-kit/UiKitPlayground.tsx` — Live Persian RTL visual & interactive showcase for all atoms and molecules.

## Tests

- **Unit & Component (`npm run test`):** 7 test files, 19 tests passing (`cn`, `toPersianDigits`, `Button`, `Badge`, `Chip`, `DealScoreRing`, `BusyRing`, `SuggestionTile`, `StateCard`, `ModalSheet`).
- **Static checks:** `npm run typecheck` (`tsc --noEmit`), `npm run lint`, and `npm run build` all pass cleanly.
- **Browser visual QA (`/ui-kit`):** Verified on `http://localhost:3000/ui-kit` at 1440×900 desktop and 360×780 mobile — `dir="rtl"`, `lang="fa"`, Yekan Bakh FaNum loaded, 0 console errors, 0 horizontal overflow, verified chip removal + restore, BusyRing toggle + disabled send, and ModalSheet open + Escape close.
- **Not yet verified:** Playwright E2E, axe-core automated audit, and Lighthouse (pending Playwright installation & M1 chat shell).

## Known limitations / follow-ups

- `src/app/ui-kit/` is a dev/portfolio showcase route; decide before production deploy whether to keep it public or gate/remove it.
- Next step: compose M1 Chat Shell organisms (`src/features/chat/components/`) using these atoms and molecules.

## Changelog

| Date | Change | Agent |
| :--- | :--- | :--- |
| 2026-12-14 | Configured Vitest 5 + Testing Library; built Batch 1 atoms (7) and molecules (5) with 19 tests and `/ui-kit` preview route. | Gemini / Antigravity |
| 2026-12-15 | Added `khodro45` platform token (`#C2410C`), `Badge` tone, `/ui-kit` badge preview, and React 19 ref forwarding on `Button`. | Gemini / Antigravity |
| 2026-12-15 | Replaced placeholder `خ` in `BrandMark` with the approved «فرمان گفتگو» (Steering-Chat Copilot) inline SVG, added `Avatar.test.tsx`, `src/app/icon.svg`, and `public/logo.svg`, and removed boilerplate `src/app/favicon.ico`. | Gemini / Antigravity |
| 2026-12-19 | Added `Button` `danger` variant, `.khodrochi-dialog` native `<dialog>` CSS transitions & scroll containment, reusable `DeleteAlert` molecule (+ 4 unit tests), jsdom `<dialog>` shim, and `/ui-kit` live preview. | Gemini / Antigravity |
| 2026-12-27 | Deepened `--green` (`#0A756A`) and `--amber` (`#9A5C04`) for WCAG 2.2 AA contrast (`E-004`); upgraded `Chip` (`action` & `removable`) to `≥ 44×44 px` single-button touch targets with React 19 `ref` forwarding. | Gemini / Antigravity |
