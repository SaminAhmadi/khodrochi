# 0010 — Car dataset ships as a lazy client chunk

- **Status:** accepted
- **Date:** 2026-12-19
- **Deciders:** Samin Arab Ahmadi (owner) + Claude Opus / Antigravity (proposed)
- **Plan ref:** D-M2-1

## Context

FR-22 requires that removing a filter chip re-filters results **client-side** without a new LLM call (< 100 ms, PRD §8). Widening a search (removing a chip) can surface cars that were not in the original result set, so the client needs access to the full Phase 1 dataset (~170 listings). Shipping it eagerly would add weight to the landing route and hurt LCP (AGENTS.md §7).

## Options considered

1. **Eager static import in the client bundle** — simplest; but adds ~30–40 KB raw to the landing JS for users who never search.
2. **Lazy client chunk via dynamic `import()` behind `CarRepository`** — loaded on the first search only (~8 KB gzipped); instant re-filtering afterwards; swappable later.
3. **Server route returns results per filter set** — keeps data server-side, but every chip removal becomes a network round-trip, violating the "client-side" intent of FR-22 and adding latency.

## Decision

Option 2. `StaticCarRepository` dynamically imports `src/data/cars.json` on first use, validates it once with `carSchema`, and caches the parsed array in memory.

## Consequences

- Landing route stays lean; first search pays a small one-time chunk fetch (UI shows a loading state).
- All filtering is pure `lib/` code running on the client.
- **Phase 2:** replace `StaticCarRepository` with an API-backed repository; UI is untouched because it depends only on the `CarRepository` interface.

## Related

PRD FR-22, §8 Performance; [ARCHITECTURE.md](../ARCHITECTURE.md) repository pattern; [search feature doc](../features/search.md).
