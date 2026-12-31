# 0013 — Relevance sort from soft signals; deal score deferred to M4

- **Status:** accepted
- **Date:** 2026-12-19
- **Deciders:** Samin Arab Ahmadi (owner) + Claude Opus / Antigravity (proposed)
- **Plan ref:** D-M2-4

## Context

FR-24 asks for results "sorted by relevance, then deal score". After hard filters are applied every remaining car matches equally, so "relevance" needs a definition. The deal score (PRD §7.2) is scoped to M4.

## Options considered

1. **Pull deal score into M2** — complete FR-24 now, but expands M2 scope and duplicates M4 tuning work.
2. **Relevance from soft signals now; deal score as a tie-break in M4** — keeps milestones clean.

## Decision

Option 2. `lib/filters/relevance.ts` scores each matched car from deterministic soft signals:

- cleaner body (fewer painted/replaced panels),
- lower mileage relative to expected for its age (20,000 km/year),
- more recent `postedAt`,
- price closer to (but within) the budget ceiling when a max price is set.

Weights live in a typed config object. M4 adds deal score as a secondary key in the same comparator.

## Consequences

- FR-24 is partially met in M2 (relevance only); fully met in M4.
- Ordering is unit-tested with hand-checked cases so M4 changes are visible in diffs.

## Related

PRD FR-24, §7.2; Decision D6 (PRD §12); [0014](0014-inject-current-shamsi-year.md).
