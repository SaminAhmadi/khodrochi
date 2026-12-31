# Decision Records

One file per decision: `NNNN-short-topic.md` (e.g. `0010-testing-stack.md`).
Records are immutable once accepted — to change a decision, write a new record that **supersedes** the old one.

## Index

| # | Title | Status | Date |
| :--- | :--- | :--- | :--- |
| 0001–0009 | *Reserved* for D1–D9, which currently live in [PRD §12](../PRD.md) — pending migration | — | 2026-12-13 |
| [0010](0010-car-dataset-lazy-client-chunk.md) | Car dataset ships as a lazy client chunk | accepted | 2026-12-19 |
| [0011](0011-persist-filters-not-results.md) | Persist search filters, not result lists | accepted | 2026-12-19 |
| [0012](0012-svg-car-visuals-2d-paint-map.md) | SVG car silhouettes and a 2D top-down paint map | accepted | 2026-12-19 |
| [0013](0013-relevance-sort-before-deal-score.md) | Relevance sort from soft signals; deal score deferred to M4 | accepted | 2026-12-19 |
| [0014](0014-inject-current-shamsi-year.md) | Inject "current Shamsi year" and "now" into pure logic | accepted | 2026-12-19 |
| [0015](0015-seeded-mock-data-generator.md) | Seeded generator script for mock car data | accepted | 2026-12-19 |
| [0016](0016-test-tooling-playwright-axe-coverage.md) | Add Playwright, axe, and V8 coverage to the test stack | accepted | 2026-12-19 |
| [0017](0017-restorable-filter-chips.md) | Removed filter chips can be restored | accepted | 2026-12-19 |

## Template

```md
# NNNN — Title

- **Status:** proposed | accepted | superseded by NNNN | deprecated
- **Date:** YYYY-MM-DD
- **Deciders:** owner (+ agent that proposed)

## Context
What problem or force makes this decision necessary?

## Options considered
1. Option A — pros / cons
2. Option B — pros / cons

## Decision
What we chose, in one or two sentences.

## Consequences
What becomes easier/harder. What to revisit and when.

## Related
PRD FR-xx, feature docs, other decisions.
```
