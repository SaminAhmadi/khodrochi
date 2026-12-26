# Progress & Handoff

**Read this first at the start of every session.** Update it at the end of every task so any model/harness can continue.

## Current state

- **Branch:** `develop`
- **Milestone:** M1 — Chat shell ✅ · current: **M2 — Data + search** (in progress, T0–T11 done)
- **Last updated:** 2026-12-26

## In progress

- **M2 — Data + search.** Plan, exit criteria and task list T0–T19 live in [`docs/features/search.md`](features/search.md); decisions in [`docs/decisions/0010–0017`](decisions/README.md). T0–T10 committed (`a6a3fdd` … `9a0b1e8`); T11 (`describeFilters` + `relaxSuggestion`) verified and awaiting commit approval.

## Next up

1. Commit T11 on `develop`.
2. **T12** — `CarSilhouette` + `BodyPaintMap` in `/ui-kit` (start of Phase 4 UI, see [search.md task list](features/search.md#task-list)).
3. Continue T13 → T19 in order, one review + commit each.
4. Migrate PRD §12 decisions (D1–D9) into `docs/decisions/0001–0009` (numbers reserved).

## Blockers / open questions

- None.

## Session log

| Date | Agent (model / harness) | Summary |
| :--- | :--- | :--- |
| 2026-12-13 | Claude Opus / Antigravity | Drafted AGENTS.md, CLAUDE.md, GEMINI.md, and docs (architecture, conventions, testing, performance, errors, progress, templates). |
| 2026-12-13 | Gemini / Antigravity | Added UI skill references (`frontend-design`, `ui-taste`), token-evolution guidance, and craft-floor rules to AGENTS.md §8; fixed §2 cross-reference (`§9` → `§10`). |
| 2026-12-13 | Gemini / Antigravity | Installed `colorfigures` skill; wired single-source Yekan Bakh FaNum fonts (`public/fonts/yekanbakh/yekanbakh.css` + `next/font/local` in `src/app/layout.tsx`/`globals.css` + v1/v2 prototypes); created `design-reference/chat-prototype-v2.html` with interactive 3D car inspection model; verified build (`tsc`, `lint`, `build`) and browser QA at 1440px & 360px. |
| 2026-12-14 | Gemini / Antigravity | Formalized complete semantic palette & radius/motion tokens across `src/app/globals.css`, `design-reference/README.md`, and `design-reference/chat-prototype-v2.html`; created interactive `design-reference/palette.html` swatch & live WCAG contrast playground. |
| 2026-12-14 | Gemini / Antigravity | Installed Vitest 5 + React Testing Library (`jsdom@26`, `@types/node@22`), added `typecheck`/`test` scripts, built Atomic UI Batch 1 (`src/components/ui/atoms/` & `molecules/`), `/ui-kit` preview route, and `docs/features/ui-system.md`; verified 19 tests, typecheck, lint, build, and browser QA at 1440px & 360px. |
| 2026-12-15 | Gemini / Antigravity | Built Zod v4 boundary contracts (`src/lib/schemas/car.schema.ts`, `chat.schema.ts`), server-only `intentSchema` with JSON Schema export (`src/server/schemas/intent.schema.ts`), and Zod-validated `LocalStorageChatHistoryRepository`; verified 37 tests, typecheck, lint, and build. |
| 2026-12-15 | Gemini / Antigravity | Built Batch 2 / M1 Chat Shell (`src/features/chat/*`, `src/app/page.tsx`) with centered empty landing screen, `useSyncExternalStore` history sync, FLIP glide, mock streaming, and inline error retry; verified 42 tests, typecheck, lint, build, and live browser QA at 360 px & 1440 px (fixed mobile topbar button overlap & Tailwind v4 `@layer base` focus ring). |
| 2026-12-15 | Gemini / Antigravity | Resolved all Batch 2 review findings (B1 + S1–S10 + N1–N9): immediate user-turn save + aborted partial `status: "error"`, `busyRef` guard, extracted `src/lib/motion.ts` / `historyStore` / `sessionHelpers` / `SessionListItem` / `useDialogFocusTrap`, wired `AnimatePresence` hero exit, fixed screen-reader live region & smart streaming autoscroll, restored post-busy/post-delete focus, and expanded test suite to 72 tests (19 files). Verified test, typecheck, lint, and build. |
| 2026-12-15 | Gemini / Antigravity | Upgraded `ChatComposer` to auto-growing multiline `<textarea>` (`500` chars, `Enter` submit / `Shift+Enter` newline, `160 px` max height with scroll), unified `Topbar` hamburger (`Menu`) on mobile & desktop, and added **خودرو ۴۵** (`khodro45`, `#C2410C`) across CSS tokens, `design-reference/palette.html` & `README.md`, Zod schemas, `Badge`, `/ui-kit`, chat UI, and PRD/feature docs. Verified 77 tests (19 files), typecheck, lint, and build. |
| 2026-12-15 | Gemini / Antigravity | Designed and implemented the approved **فرمان گفتگو** (Steering-Chat Copilot) SVG brand mark across `BrandMark` (`Avatar.tsx` + `Avatar.test.tsx`), `src/app/icon.svg` (removing boilerplate `favicon.ico`), and `public/logo.svg`; verified `typecheck`, `lint`, 81 tests (20 files), `next build`, and live browser QA at `360px` & `1440px`. |
| 2026-12-19 | Gemini / Antigravity | Built reusable native-`<dialog>` `DeleteAlert` confirmation component (`Button` `danger` variant, `.khodrochi-dialog` CSS transitions + scroll containment, Safari backdrop-dismiss fallback), wired into `ChatSidebar` with mobile drawer `paused` focus-trap guard and `/ui-kit` preview; verified `typecheck`, `lint`, 88 tests (21 files), `next build`, and live browser QA at `1440px` & `360px`. |
| 2026-12-19 | Claude Opus / Antigravity | Planned M2 — Data + search: `docs/features/search.md` (goal, exit criteria E1–E9, tasks T0–T19), decision records 0010–0017 (lazy dataset, persist filters, SVG visuals, relevance sort, injected year, seeded mock-data generator + price table, Playwright/axe/coverage, restorable chips); fixed stale PROGRESS entry (`DeleteAlert` already committed in `e7cc756`). |
| 2026-12-19 | Claude Opus & Gemini / Antigravity | T1: Installed `@vitest/coverage-v8@5.1.2`, configured `npm run test:coverage` with 90% aggregate threshold on `src/lib/**`, ignored `coverage/**` in `eslint.config.mjs`, and updated `docs/TESTING.md` & `docs/features/search.md`; verified `test:coverage` (21 files, 88 tests), `typecheck`, and `lint` (0 errors, 0 warnings). |
| 2026-12-19 | Gemini / Antigravity | T2: Installed `@playwright/test` & `@axe-core/playwright` (+ local Chromium), configured `playwright.config.ts` (`mobile-360` & `desktop-1440`, reusing local Next.js 16 dev server on port 3000), ignored `playwright-report/**` & `test-results/**`, wrote `tests/e2e/chat-shell.spec.ts` (RTL, overflow, WCAG 2.2 AA axe, streaming, reload persistence, `DeleteAlert`), and updated docs; verified `test:e2e` (4/4), `typecheck`, `lint`, and `test` (88/88). |
| 2026-12-19 | Gemini / Antigravity | T3: Moved `PLATFORM_SOURCES` from `features/chat` into shared `src/lib/sources.ts` (typed against `CarSource` with `getPlatformSource` helper + unit tests) and updated `HeroGreeting` & docs; verified `typecheck`, `lint`, and `test:coverage`. |
| 2026-12-19 | Gemini / Antigravity | T4: Added `src/lib/text/normalizePersian.ts` (`toAsciiDigits`, `normalizePersian`, `toPersianSearchKey` covering NFKC, `ئ`/`ؤ` hamza carriers, and ALM/bidi marks) with 28 unit tests and updated docs; verified `typecheck`, `lint`, and `test:coverage`. |
| 2026-12-19 | Gemini / Antigravity | T5: Added `src/lib/price/persianNumberWords.ts` and `src/lib/price/parsePrice.ts` (FR-12: Persian/Arabic/ASCII digits, spoken/colloquial number words, units `هزار`/`میلیون`/`میلیارد`/`K`/`M`/`B`, `تومان`/`تومن`/`ریال`, two-part compounds) with 85 unit tests and updated docs; verified `typecheck`, `lint`, and `test:coverage`. |
| 2026-12-21 | Claude Opus & Gemini / Antigravity | T6: Added `src/lib/price/formatPrice.ts` (spoken Toman bands `هزار`/`میلیون`/`میلیارد`, boundary promotions, `compact` & `withCurrency` modes, `parsePrice` round-trip tests) and `src/lib/format/mileage.ts` (Persian kilometer formatter with `صفر`, sub-1000, 1-decimal `هزار`, `compact` mode, and `نامشخص` fallback) with unit tests and updated docs; verified `typecheck`, `lint`, and `test:coverage`. |
| 2026-12-21 | Claude Opus / Antigravity | T7: Built deterministic seeded mock car dataset generator (`scripts/cars.config.ts`, `scripts/generateCars.ts`, `scripts/generate-cars.mts` via `npm run data:cars`), generated 170 schema-validated listings in `src/data/cars.json` covering all 19 Decision-0015 models, 4 sources, 8 cities, and 8-panel `bodyPaint`, added `src/data/cars.dataset.test.ts`, and updated docs; verified `data:cars`, `typecheck`, `lint`, and `test:coverage`. |
| 2026-12-21 | Gemini / Antigravity | T8: Implemented `src/data/repositories/carRepository.ts` (`CarRepository`, `CarRepositoryError`, `StaticCarRepository` with lazy `cars.json` dynamic import, per-row `carSchema` validation, frozen in-memory cache, concurrent `list()` deduplication, and error retry eviction) with unit tests in `src/data/repositories/carRepository.test.ts` and updated docs; verified `test:coverage`, `typecheck`, and `lint`. |
| 2026-12-26 | Gemini / Antigravity | T9: Implemented `src/lib/filters/carSynonyms.ts` and `src/lib/filters/applyFilters.ts` (`summarizeBodyPaint`, `matchesBodyCondition`, `matchesFilters`, `applyFilters`, `countBySource`) handling Persian/English brand, city, model & gearbox synonyms (`تارا اتومات`, `هایما اس ۷`, `207i`, `MVM X22 Pro`, `Tehran`) with unit & 170-car `< 5 ms` benchmark tests in `src/lib/filters/applyFilters.test.ts` and updated docs; verified `typecheck`, `lint`, and `test:coverage`. |
| 2026-12-26 | Gemini / Antigravity | T10: Implemented `src/lib/format/shamsiDate.ts` (`dateToShamsiYear`), `src/lib/filters/relevance.ts` (`RELEVANCE_CONFIG` balanced for body/mileage > recency, whole-day recency, integer 0–100 `scoreRelevance`, `sortByRelevance` with working M4 `secondaryScore` tie-breaks), and `src/lib/filters/searchCars.ts` (`searchCars` outcome) with unit & dataset tests and updated docs; verified `typecheck`, `lint`, and `test:coverage`. |
| 2026-12-26 | Claude Opus & Gemini / Antigravity | T11: Completed Phase 3 search logic with `src/lib/filters/describeFilters.ts` (Persian-only `describeFilterChips`, `removeFilterChip`, `removeFilterChips`, `hasFiltersChanged`, `buildMatchReason`) and `src/lib/filters/relaxSuggestion.ts` (single/pair constraint relaxation + `cheapestPriceToman` budget guidance, wired into `searchCars`) + unit tests and updated docs; verified `typecheck`, `lint`, and `test:coverage`. |
