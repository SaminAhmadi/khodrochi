# Decision Records

One file per decision: `NNNN-short-topic.md` (e.g. `0010-testing-stack.md`).
Records are immutable once accepted — to change a decision, write a new record that **supersedes** the old one.

## Index

| # | Title | Status | Date |
| :--- | :--- | :--- | :--- |
| — | D1–D9 currently live in [PRD §12](../PRD.md) — pending migration | — | 2026-12-13 |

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
