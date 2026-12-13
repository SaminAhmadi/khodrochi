# Performance, Caching & Google Metrics

Summary in [AGENTS.md §7](../AGENTS.md). Rule zero: **measure, then optimize.**

## Budgets

| Metric (mobile, p75) | Target | Source |
| :--- | :--- | :--- |
| LCP | ≤ 2.5 s | Core Web Vitals / PRD §8 |
| INP | ≤ 200 ms | Core Web Vitals |
| CLS | ≤ 0.1 | Core Web Vitals |
| TTFB | ≤ 0.8 s | Web Vitals guidance |
| First streamed token | < 2 s p50 | PRD FR-5 |
| Client re-filter | < 100 ms | PRD §8 |
| Lighthouse Performance | ≥ 90 | — |
| Lighthouse A11y / Best Practices / SEO | ≥ 95 | — |
| Initial route JS (gzip) | ≤ 170 KB *(tune after M1)* | — |

## Loading & rendering

- Server Components by default — ship less JS.
- `next/font` for Vazirmatn (subset, `display: swap`), `next/image` with explicit `width`/`height` or `fill` + sized container.
- Reserve space for anything async (skeletons with fixed dimensions) → no CLS.
- The LCP element (hero/greeting) must render without waiting for client JS.

## Code splitting

Split when a piece is heavy **and** not needed for first paint:
- `next/dynamic` for below-the-fold or interaction-triggered UI (compare view, history drawer).
- Framer Motion via `LazyMotion` + `m` components with `domAnimation`.
- Import icons individually (`lucide-react` named imports), never whole libraries.
- Check bundle impact for any new dependency before proposing it.

## Responsiveness (INP)

- Keep event handlers short; defer non-urgent work (`startTransition`, `useDeferredValue`).
- Avoid layout thrashing in animations — animate `transform`/`opacity` only.
- Long lists (history, many cards): virtualize only if measured as a problem.

## Caching

This project uses **Cache Components** (`cacheComponents: true` in `next.config.ts`).
Read `node_modules/next/dist/docs/` (e.g. `use cache`, `cacheLife`, `cacheTag`) **before** writing caching code — APIs differ from older Next.js.

| Layer | Use for | Don't use for |
| :--- | :--- | :--- |
| `"use cache"` + `cacheLife` / `cacheTag` | Derived, shareable data (e.g. market averages from `cars.json`) | Per-user or chat data |
| In-memory module cache (server) | Parsed static dataset | Anything that must survive restarts |
| `localStorage` (via repository) | Chat history (Phase 1) | Secrets, large blobs |
| HTTP cache headers | Static assets (handled by Next) | Streaming chat responses |
| LLM responses | **Not cached** in Phase 1 | — |

Every cache must document in code or the feature doc: **what** is cached, **why**, **lifetime**, **how it is invalidated**.

## SEO basics

- Metadata API for title/description/OG; `lang="fa"`, `dir="rtl"` on `<html>`.
- Semantic HTML (`main`, `header`, `nav`, headings in order).
- `robots`/`sitemap` when deployed.

## How to measure

- Lighthouse (mobile preset) on a production build (`npm run build && npm run start`).
- Chrome DevTools Performance panel for INP/LCP breakdown (see `debug-optimize-lcp` skill).
- Record before/after numbers in the feature doc for every performance change.
