# Feature: Search (M2 — Data + Search)

- **Status:** done
- **PRD:** FR-12, FR-20, FR-21, FR-22, FR-23, FR-24 (partial, see [0013](../decisions/0013-relevance-sort-before-deal-score.md)), FR-25 · **Milestone:** M2
- **Owner / agents:** Samin Arab Ahmadi + Claude Opus / Antigravity (plan)

## Goal

A search-intent chat message returns a real, filtered, explainable list of cars from local mock data, and the user can widen or narrow it without retyping. From the landing tile «اتومات بی‌رنگ زیر ۴ میلیارد تو تهران» the user sees: a road tracker with real per-platform counts (دیوار → باما → شیپور → خودرو ۴۵), a streamed summary, removable + restorable filter chips that re-filter client-side, horizontally scrollable car cards (spoken Toman price, Shamsi year, mileage, city, source badge, 2D body-paint map, match-reason pill), relevance ordering, and an empty state that names the single filter to relax. Results survive reload and history navigation. No LLM is involved yet (M3 replaces the filter extractor).

## Design

```mermaid
flowchart LR
  U["User prompt"] --> X["extractFilters (M2 rule-based stub, LLM in M3)"]
  X --> F["SearchFilters (Zod)"]
  F --> S["searchCars (lib/filters)"]
  R["CarRepository (lazy cars.json)"] --> S
  S --> O["results, perSourceCounts, relaxSuggestion"]
  O --> UI["features/search: RoadTracker, FilterChipBar, CarCarousel, EmptyResults"]
  UI -- "remove / restore chip" --> F
```

- **Deterministic core:** every number (counts, prices, order) comes from `src/lib/`. The extractor only maps text → `SearchFilters`.
- **Decisions:**
  - [0010](../decisions/0010-car-dataset-lazy-client-chunk.md) — dataset as a lazy client chunk behind `CarRepository`
  - [0011](../decisions/0011-persist-filters-not-results.md) — persist `filters` + `originalFilters`, rebuild results
  - [0012](../decisions/0012-svg-car-visuals-2d-paint-map.md) — SVG silhouettes + 2D paint map; 3D deferred
  - [0013](../decisions/0013-relevance-sort-before-deal-score.md) — relevance from soft signals; deal score in M4
  - [0014](../decisions/0014-inject-current-shamsi-year.md) — `currentShamsiYear` / `now` injected into `lib/`
  - [0015](../decisions/0015-seeded-mock-data-generator.md) — seeded generator + approximate price table; landing copy update
  - [0016](../decisions/0016-test-tooling-playwright-axe-coverage.md) — Playwright, axe, V8 coverage
  - [0017](../decisions/0017-restorable-filter-chips.md) — «بازگردانی فیلترها» restore action
- **Body-condition filter semantics:** `clean` = all panels original · `minor_paint` = ≤ 2 painted, 0 replaced, roof/pillars untouched · `any` = no constraint.

## Exit criteria

| # | Check |
| :--- | :--- |
| E1 | `cars.json`: ≥ 150 listings, ≥ 15 models, 4 sources, ≥ 6 cities; every row passes `carSchema` (tested) |
| E2 | `lib/price` covers Persian/Arabic/ASCII digits, هزار/میلیون/میلیارد/تومان, «یک و نیم میلیارد», `1B`/`800M`, round-trip formatting (FR-12) |
| E3 | `lib/filters` covers every `SearchFilters` field, Persian text normalization, relevance, relax suggestion; `src/lib/**` coverage ≥ 90 % |
| E4 | Chip remove/restore re-filters client-side; component test proves no responder/fetch call |
| E5 | Road-tracker counts equal real per-source matches (tested) |
| E6 | Loading/empty/error states; 360 px RTL; ≥ 44 px targets; visible focus; `tabular-nums`; reduced motion |
| E7 | `typecheck`, `lint`, `test`, `build` green + live browser QA at 360 / 1440 px |
| E8 | Playwright E2E + axe (0 serious/critical) + Lighthouse mobile within [PERFORMANCE.md](../PERFORMANCE.md) budgets |
| E9 | This doc, decision records, PRD milestone, and PROGRESS updated |

## Task list

Each task = one review + one commit on `develop`.

| # | Task | Status |
| :--- | :--- | :--- |
| T0 | Document M2 plan + decisions 0010–0017 | done |
| T1 | `@vitest/coverage-v8` + `test:coverage` (90 % on `src/lib/**`) | done |
| T2 | Playwright + axe setup, M1 smoke E2E at 360 / 1440 px | done |
| T3 | Move `PLATFORM_SOURCES` → `src/lib/sources.ts` | done |
| T4 | `lib/text/normalizePersian` | done |
| T5 | `lib/price/parsePrice` (FR-12) | done |
| T6 | `lib/price/formatPrice` + `lib/format/mileage` | done |
| T7 | `scripts/generate-cars.ts` + config + `cars.json` + dataset test | done |
| T8 | `CarRepository` (`StaticCarRepository`, lazy + validated + cached) | done |
| T9 | `lib/filters/applyFilters` + per-source counts | done |
| T10 | `lib/filters/relevance` + `searchCars` | done |
| T11 | `lib/filters/relaxSuggestion` + `describeFilters` | done |
| T12 | `CarSilhouette` + `BodyPaintMap` (in `/ui-kit`) | done |
| T13 | `CarCard` + `CarCarousel` | done |
| T14 | `FilterChipBar` (with restore) + `EmptyResults` | done |
| T15 | `RoadTracker` | done |
| T16 | `SearchResultBlock` + `useSearchResults` | done |
| T17 | `extractFilters` stub (temporary until M3) | done |
| T18 | Wire into chat (`originalFilters`, responder, `MessageBubble`, history rebuild, landing copy) | done |
| T19 | E2E search flows + axe + Lighthouse; close M2 | done |

## Files

- `src/lib/sources.ts` (+ `sources.test.ts`) — canonical platform metadata (`PLATFORM_SOURCES`, `getPlatformSource`) shared across chat and search features.
- `src/lib/text/normalizePersian.ts` (+ `normalizePersian.test.ts`) — pure Persian/Arabic digit folding (`toAsciiDigits`), NFKC + bidi-clean word-preserving normalizer (`normalizePersian`, including `ئ`/`ؤ` hamza carriers), and space-insensitive comparison key (`toPersianSearchKey`).
- `src/lib/price/persianNumberWords.ts`, `src/lib/price/parsePrice.ts` (+ `parsePrice.test.ts`) — deterministic FR-12 parser for Persian/Arabic/ASCII digits, spoken Persian number words, units (`هزار`/`میلیون`/`میلیارد`, `K`/`M`/`B`), `تومان`/`تومن`/`ریال`, and two-part compound prices.
- `src/lib/price/formatPrice.ts` (+ `formatPrice.test.ts`) — deterministic Toman formatter with Persian digits (`۰–۹`), `٫` decimal separator, boundary promotion across `هزار`/`میلیون`/`میلیارد`, `compact` (`م`/`ب`) and `withCurrency` options, and `parsePrice` round-trip parity.
- `src/lib/format/mileage.ts` (+ `mileage.test.ts`) — kilometer mileage formatter producing Persian copy (`صفر کیلومتر`, sub-thousand `کیلومتر`, `هزار کیلومتر` with 1-decimal rounding and `compact` mode, and `نامشخص` fallback).
- `scripts/cars.config.ts`, `scripts/generateCars.ts`, `scripts/generate-cars.mts`, `src/data/cars.json` (+ `src/data/cars.dataset.test.ts`) — deterministic `mulberry32`-seeded mock car dataset generator (`npm run data:cars`, 170 schema-validated listings across all 19 Decision-0015 models, 4 platforms, 8 cities, 8-panel `bodyPaint`, fixed `2026-12-19` UTC anchor) and E1/determinism test suite.
- `src/data/repositories/carRepository.ts` (+ `src/data/repositories/carRepository.test.ts`) — `CarRepository` contract, typed `CarRepositoryError` (`LOAD_FAILED` / `INVALID_PAYLOAD`), `StaticCarRepository` with lazy dynamic `import("../cars.json")` chunk loader (Decision 0010), per-row `carSchema` validation, frozen in-memory cache + concurrent `list()` deduplication + failure auto-eviction / `clearCache()`, and `defaultCarRepository`.
- `src/lib/filters/carSynonyms.ts`, `src/lib/filters/applyFilters.ts` (+ `src/lib/filters/applyFilters.test.ts`) — canonical brand/city/model/gearbox synonym maps & tokenizer (`resolveBrandKey`, `resolveCityKey`, `tokenizeCarText`), deterministic `SearchFilters` predicate (`matchesFilters`, `applyFilters`, `summarizeBodyPaint`, `matchesBodyCondition`) handling Persian-keyboard transcriptions (`ایکس ۲۲`, `اس ۷`, `ال ایکس`), colloquial gearbox phrases (`تارا اتومات`, `النترا اتومات`), brand+model queries (`هایما S7`), official badges (`207i`), and English LLM aliases (`Tehran`, `X22 Pro`, `Dena+`), plus frozen per-platform match counter (`countBySource`, FR-20 / E5).
- `src/lib/format/shamsiDate.ts` (+ `shamsiDate.test.ts`), `src/lib/filters/relevance.ts` (+ `relevance.test.ts`), `src/lib/filters/searchCars.ts` (+ `searchCars.test.ts`) — pure `dateToShamsiYear(date)` helper (Decision 0014), configurable soft-signal relevance scorer & comparator (`RELEVANCE_CONFIG`, `scoreRelevance`, `sortByRelevance` with M4 `secondaryScore` tie-break hook, Decision 0013), and end-to-end `searchCars` pipeline returning `{ results, total, perSourceCounts, relaxSuggestion }`.
- `src/lib/filters/describeFilters.ts` (+ `describeFilters.test.ts`), `src/lib/filters/relaxSuggestion.ts` (+ `relaxSuggestion.test.ts`) — Persian-only filter chip models (`describeFilterChips`, canonicalizing English/alias brands, cities, and models via `carSynonyms.ts`), immutable single & multi-chip removal + restore detection (`removeFilterChip`, `removeFilterChips`, `hasFiltersChanged`, FR-22 / Decision 0017), truthful per-card match-reason builder (`buildMatchReason`, FR-23 / G2), and multi-tier empty-result relaxation (`suggestFilterRelaxation` supporting single/pair constraint relaxation before identity fallback and reporting `cheapestPriceToman` when a budget ceiling blocks matches, FR-25).
- `src/features/search/components/CarSilhouette.tsx` (+ `CarSilhouette.test.tsx`), `src/features/search/components/BodyPaintMap.tsx` (+ `BodyPaintMap.test.tsx`), `src/app/ui-kit/SearchUiShowcase.tsx`, `src/app/ui-kit/page.tsx` — token-driven side-profile car SVG (`neutral` / `blue` / `green` / `amber` tones + `mirrored` option) and 2D 8-panel top-down `BodyPaintMap` with WCAG 1.4.1 non-color stroke/cross differentiation, Persian `describeBodyPaint` `aria-label`, `sm`/`md` sizes, optional legend, and `/ui-kit` showcase.
- `src/features/search/components/CarCard.tsx` (+ `CarCard.test.tsx`), `src/features/search/components/CarCarousel.tsx` (+ `CarCarousel.test.tsx`) — FR-23 explainable listing card (`formatCarTitle` with full Persian-digit conversion, Shamsi year + `formatMileage`, city + gearbox, `formatPrice`-backed spoken Toman display, solid platform `Badge`, `BodyPaintMap`, green/amber `matchReason` pill, and geometry-matched `CarCardSkeleton`) and RTL `snap-x` `CarCarousel` (`min-w-0` containment at 360 px, focusable `tabIndex={0}` scroll region with `ArrowLeft`/`ArrowRight`/`Home`/`End` keyboard navigation respecting `prefers-reduced-motion`, `44×44 px` step controls, and `aria-busy` skeleton loading state).
- `src/features/search/components/FilterChipBar.tsx` (+ `FilterChipBar.test.tsx`), `src/features/search/components/EmptyResults.tsx` (+ `EmptyResults.test.tsx`), `src/components/ui/atoms/Chip.tsx` (+ `Chip.test.tsx`), `src/app/ui-kit/FilterChipShowcase.tsx` — FR-22 / Decision-0017 removable & restorable filter chip bar (`≥ 44×44 px` touch targets via single-button `Chip` with React 19 `ref`, `lucide-react` icons across all 8 filter types, live `aria-live="polite"` Persian result counter, «بازگردانی فیلترها» action, and deterministic focus transitions on remove/restore) plus FR-25 `EmptyResults` (`RelaxSuggestion` message + `actionLabel` CTA and fallback clear action) and interactive `/ui-kit` showcase.
- `src/features/search/components/RoadTracker.tsx` (+ `RoadTracker.test.tsx`), `src/app/globals.css`, `src/app/ui-kit/RoadTrackerShowcase.tsx` — FR-20 / E5 4-platform search progress road tracker (`دیوار` → `باما` → `شیپور` → `خودرو ۴۵` aligned on a non-overlapping 4-column RTL grid, token-driven `.khodrochi-road-lane` animation, step-by-step `CarSilhouette` drive + ease-out count tick-up, instant static fallback for `animate={false}` and `prefers-reduced-motion`, loading state, and `sr-only` `aria-live="polite"` summary `buildRoadTrackerSummary`).
- `src/features/search/hooks/useSearchResults.ts` (+ `useSearchResults.test.tsx`), `src/features/search/components/SearchResultBlock.tsx` (+ `SearchResultBlock.test.tsx`), `src/features/search/index.ts`, `src/features/search/testFixtures.ts`, `src/app/ui-kit/SearchResultBlockShowcase.tsx` — end-to-end client-side search hook & organism composing `RoadTracker`, optional FR-21 `summary`, `FilterChipBar`, and `CarCarousel` / `EmptyResults` + retryable `StateCard` load error, supporting controlled & uncontrolled filters, Decision-0014 clock injection, `useMemo` re-filtering with 0 repository/network calls (E4), public feature barrel, and live 170-car `/ui-kit` showcase.
- `src/lib/filters/extractFilters.ts`, `src/lib/filters/extractFilters.patterns.ts` (+ `src/lib/filters/extractFilters.test.ts`) — deterministic rule-based Persian/Finglish `extractFilters(prompt)` parser (placed in `src/lib/filters/` for cross-feature & server reuse) extracting all 19 Decision-0015 models, 8 brands, 8 cities, gearbox, body condition, `parsePrice`-backed budget ceilings/floors/ranges (including shared trailing units), 2- and 4-digit Shamsi year ranges/bounds, and zero/low/numeric kilometer mileage ceilings, validated through `searchFiltersSchema`.
- `src/lib/schemas/chat.schema.ts` (+ `chat.schema.test.ts`), `src/features/chat/constants.ts` (+ `constants.test.ts`), `src/features/chat/lib/mockResponder.ts`, `src/features/chat/lib/sessionHelpers.ts` (+ `sessionHelpers.test.ts`), `src/features/chat/hooks/useChatShell.ts`, `src/features/chat/components/MessageBubble.tsx` (+ `MessageBubble.test.tsx`), `src/features/chat/components/MessageList.tsx` (+ `MessageList.test.tsx`), `src/features/chat/components/ChatShell.tsx` (+ `ChatShell.test.tsx`) — `/` chat search integration: backward-compatible `originalFilters` on `chatMessageSchema` (Decisions 0011 & 0017), Decision-0015 landing copy (`«اتومات بی‌رنگ زیر ۴ میلیارد تو تهران»`, `«با ۲ میلیارد چی بخرم؟»`), on-demand `extractFilters`-backed `mockResponder`, persisted mid-stream & post-stream chip edits, `liveMessageIds`-gated `RoadTracker` animation (live drive vs. static restored history), no-scroll-jump chip edits, and `next/dynamic`-split `SearchResultBlock` inside `MessageBubble`.
- `src/app/layout.tsx`, `tests/e2e/helpers.ts`, `tests/e2e/chat-shell.spec.ts`, `tests/e2e/search.spec.ts` — 2-weight critical `next/font/local` preload split (`Regular 400` + `Black 900`, `E-005`) and multi-viewport (`360×780` & `1440×900`) Playwright + `@axe-core/playwright` E2E specs covering landing/chat shell, 4-platform `RoadTracker` count parity (E5), `≥ 44 px` targets & `prefers-reduced-motion` (E6), zero-network chip removal/restore (E4), reload persistence (0011, 0017), and FR-25 empty-result relaxation.

## Tests

- **Unit & dataset (`npm run test:coverage` — 45 files, 386 tests):** `lib/text` (`100%`), `lib/price` (`99.4%`), `lib/format` (`100%`), `lib/filters` (`99.57%`), `lib/schemas` (`100%`), `cars.dataset` (170 listings, E1 + seed determinism), `CarRepository` (lazy chunk, cache dedup & failure eviction), `sessionHelpers`, and `mockResponder`.
- **Component & `ChatShell` integration:** `CarSilhouette`, `BodyPaintMap`, `CarCard`, `CarCarousel`, `FilterChipBar`, `EmptyResults`, `RoadTracker`, `SearchResultBlock`, `MessageBubble`, `MessageList`, and `ChatShell` (E4 client-side chip remove/restore with 0 responder/`fetch` calls, reload persistence of `filters` + `originalFilters`, static `RoadTracker` on reopened history).
- **Playwright E2E + `@axe-core/playwright` (`npm run test:e2e` — 10/10 passing across `mobile-360` `360×780` & `desktop-1440` `1440×900`):** `tests/e2e/chat-shell.spec.ts` and `tests/e2e/search.spec.ts` (0 serious/critical WCAG 2.2 AA violations, 0 horizontal overflow, E4 zero-network chip edits, E5 per-source count sum, E6 `≥ 44 px` touch targets & `prefers-reduced-motion`, FR-25 empty-result relaxation, reload persistence).
- **Lighthouse mobile & bundle audit (`next build` + `next start` on `/`):**

  | Metric | Baseline (pre-T19) | After T19 (`E-005` fix) | Budget ([PERFORMANCE.md](../PERFORMANCE.md)) |
  | :--- | :--- | :--- | :--- |
  | Lighthouse Performance | 79 (Lantern) | **94** (DevTools Slow-4G + 4× CPU) / 89 (Lantern) | ≥ 90 |
  | Lighthouse Accessibility | 100 | **100** | ≥ 95 |
  | Lighthouse Best Practices | 100 | **100** | ≥ 95 |
  | Lighthouse SEO | 100 | **100** | ≥ 95 |
  | LCP (mobile Slow 4G) | 4.1 s | **1.7 s** (`1,748 ms`, observed unthrottled `234 ms`) | ≤ 2.5 s |
  | CLS | 0 | **0.001** | ≤ 0.1 |
  | TTFB | 90 ms (loopback) | **80 ms** loopback / **560 ms** Slow-4G RTT | ≤ 0.8 s |
  | TBT (Lantern / DevTools) | 322 ms | **155–168 ms** / 239 ms | — |
  | Preloaded `<head>` fonts | 6 files (`239 KB`) | **2 files (`80 KB`: Regular 400 + Black 900)** | — |
  | `/` initial JS (gzip) | `270.4 KB` (`854.7 KB` raw) | **`254.7 KB`** (`807.1 KB` raw; Next 16 + React 19 runtime = `172.8 KB` gz) | — |
  | Lazy `cars.json` chunk | `6.5 KB` gz (`74.5 KB` raw) | **`6.5 KB` gz** (`74.5 KB` raw, loaded on first search only) | Decision 0010 |

## Known limitations / follow-ups

- Prices are approximate mock values ([0015](../decisions/0015-seeded-mock-data-generator.md)); not a valuation source (PRD NG5).
- `extractFilters` is a temporary keyword stub; replaced by the LLM in M3 (may remain as offline fallback).
- FR-24 deal-score tie-break lands in M4.
- 3D inspector deferred.

## Changelog

| Date | Change | Agent |
| :--- | :--- | :--- |
| 2026-12-19 | Created M2 plan: goal, design, exit criteria, task list T0–T19, decision records 0010–0017. | Claude Opus / Antigravity |
| 2026-12-19 | T1: added `@vitest/coverage-v8@5.1.2`, `npm run test:coverage` with a 90 % aggregate threshold on `src/lib/**`, and ignored `coverage/**` in `eslint.config.mjs`. | Claude Opus & Gemini / Antigravity |
| 2026-12-19 | T2: installed `@playwright/test` + `@axe-core/playwright` + Chromium, added `playwright.config.ts` (`mobile-360` & `desktop-1440`), `test:e2e`, and M1 smoke E2E + axe spec (`tests/e2e/chat-shell.spec.ts`, 4/4 passing). | Gemini / Antigravity |
| 2026-12-19 | T3: moved `PLATFORM_SOURCES` out of `features/chat` into shared `src/lib/sources.ts` (typed against `carSourceSchema` with `getPlatformSource` helper and unit tests). | Gemini / Antigravity |
| 2026-12-19 | T4: added `src/lib/text/normalizePersian.ts` (`toAsciiDigits`, `normalizePersian`, `toPersianSearchKey` with NFKC, hamza-carrier folding, and bidi/ALM stripping) + unit tests. | Gemini / Antigravity |
| 2026-12-19 | T5: added `src/lib/price/persianNumberWords.ts` and `src/lib/price/parsePrice.ts` (FR-12) with 85 unit tests covering digit sets, units, spoken/colloquial words, compounds, Rial conversion, and invalid-input rejection. | Gemini / Antigravity |
| 2026-12-21 | T6: added `src/lib/price/formatPrice.ts` (spoken Toman bands with boundary promotion, `compact` / `withCurrency` modes, and `parsePrice` round-trip tests) and `src/lib/format/mileage.ts` (Persian kilometer formatter with `compact` mode and `نامشخص` fallback) + unit tests. | Claude Opus & Gemini / Antigravity |
| 2026-12-21 | T7: added `scripts/cars.config.ts`, `scripts/generateCars.ts`, `scripts/generate-cars.mts` (`npm run data:cars`), generated 170-listing `src/data/cars.json` per Decision 0015, and added E1 + determinism test suite `src/data/cars.dataset.test.ts`. | Claude Opus / Antigravity |
| 2026-12-21 | T8: added `src/data/repositories/carRepository.ts` (`CarRepository`, `CarRepositoryError`, `StaticCarRepository` with lazy `cars.json` chunk loader, per-row `carSchema` validation, frozen in-memory cache, concurrent deduplication, and error eviction) + unit tests `src/data/repositories/carRepository.test.ts`. | Gemini / Antigravity |
| 2026-12-26 | T9: added `src/lib/filters/carSynonyms.ts` and `src/lib/filters/applyFilters.ts` (`summarizeBodyPaint`, `matchesBodyCondition`, `matchesFilters`, `applyFilters`, `countBySource`) + `applyFilters.test.ts` covering all `SearchFilters` fields, Persian/English brand, city, model & gearbox synonyms (`تارا اتومات`, `هایما اس ۷`, `207i`, `X22 Pro`, `Tehran`), E5 source counts, and `< 5 ms` 170-row filtering performance. | Gemini / Antigravity |
| 2026-12-26 | T10: added `src/lib/format/shamsiDate.ts` (`dateToShamsiYear`), `src/lib/filters/relevance.ts` (`RELEVANCE_CONFIG` tuned for body/mileage > recency, whole-day recency, integer 0–100 `scoreRelevance`, `sortByRelevance` with M4 `secondaryScore` tie-break), and `src/lib/filters/searchCars.ts` (`searchCars` outcome) with unit & dataset tests. | Gemini / Antigravity |
| 2026-12-26 | T11: added `src/lib/filters/describeFilters.ts` (Persian-only `describeFilterChips`, `removeFilterChip`, `removeFilterChips`, `hasFiltersChanged`, `buildMatchReason`) and `src/lib/filters/relaxSuggestion.ts` (single/pair constraint relaxation + `cheapestPriceToman` budget hint, integrated into `searchCars`) + unit tests. | Claude Opus & Gemini / Antigravity |
| 2026-12-26 | T12: added `CarSilhouette` and 8-panel `BodyPaintMap` (`describeBodyPaint`, non-color WCAG 1.4.1 cues, `sm`/`md` + legend) with component tests and `/ui-kit` showcase. | Gemini / Antigravity |
| 2026-12-27 | T12 contrast fix (`E-004`) + T13: deepened `--green` (`#0A756A`) & `--amber` (`#9A5C04`) to WCAG 2.2 AA; built `CarCard`, `CarCardSkeleton`, and RTL keyboard-scrollable `CarCarousel` with component tests and `/ui-kit` `SearchUiShowcase`. | Gemini / Antigravity |
| 2026-12-27 | T14: upgraded `Chip` (`action` & `removable`) to `≥ 44×44 px` targets with React 19 `ref`; built `FilterChipBar` (remove/restore focus management + live Persian count) and `EmptyResults` (FR-25 relaxation CTA + fallback) with tests and `/ui-kit` `FilterChipShowcase`. | Gemini / Antigravity |
| 2026-12-27 | T15: added `.khodrochi-road-lane` CSS tokens and built 4-station `RoadTracker` (`buildRoadTrackerSummary`, real `PerSourceCounts`, animated drive + tick-up, loading & reduced-motion static states, `aria-live` summary) with tests and `/ui-kit` `RoadTrackerShowcase`. | Gemini / Antigravity |
| 2026-12-27 | T16: built `useSearchResults`, `SearchResultBlock`, and `src/features/search/index.ts` (composing T12–T15 with loading/error/empty/results states and E4 client-only `useMemo` re-filtering) + tests and 170-car `/ui-kit` `SearchResultBlockShowcase`. | Claude Opus & Gemini / Antigravity |
| 2026-12-28 | T17: added pure `src/lib/filters/extractFilters.ts` (+ `extractFilters.patterns.ts` & 25-case `extractFilters.test.ts`) covering all 4 landing prompts and 20+ Persian/Finglish search prompts across models, brands, cities, gearbox, paint, Toman prices, Shamsi years, and mileage. | Gemini / Antigravity |
| 2026-12-31 | T18: wired search end-to-end into `/` chat (`originalFilters` in `chatMessageSchema`, Decision-0015 landing prompts/placeholders + `extractFilters`-backed `buildMockReply`, persisted chip edits across reload & streaming, live-vs-restored `animateRoad`, and `SearchResultBlock` inside `MessageBubble`) with unit, component, `ChatShell` integration, E2E + axe, and live 360 / 1440 px browser QA. | Gemini / Antigravity |
| 2026-12-31 | T19 (M2 closed): split `next/font/local` to preload only `Regular 400` + `Black 900` (`E-005`), code-split `SearchResultBlock` (`next/dynamic`) and `mockResponder.ts` (`import()`), added `tests/e2e/helpers.ts` & `tests/e2e/search.spec.ts` (`10/10` E2E + axe passing at 360 / 1440 px), and verified mobile Lighthouse (`Performance 94`, `A11y 100`, `Best Practices 100`, `SEO 100`, `LCP 1.7 s`, `CLS 0.001`). | Gemini / Antigravity |
