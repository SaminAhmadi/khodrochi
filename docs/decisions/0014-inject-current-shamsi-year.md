# 0014 — Inject "current Shamsi year" and "now" into pure logic

- **Status:** accepted
- **Date:** 2026-12-19
- **Deciders:** Samin Arab Ahmadi (owner) + Claude Opus / Antigravity (proposed)
- **Plan ref:** D-M2-5

## Context

Relevance (expected mileage by age, listing recency) and later the deal score depend on the current date. Reading the clock inside `lib/` makes tests non-deterministic (TESTING.md: "no real time without control") and makes rebuilt results ([0011](0011-persist-filters-not-results.md)) drift silently.

## Decision

Functions in `src/lib/` never call `new Date()` / `Date.now()`. They receive `currentShamsiYear` (and `now` where recency matters) as parameters. Only the calling layer (feature hook) reads the clock, once per render pass.

## Consequences

- Tests pin dates explicitly; behaviour is reproducible.
- A small helper converting a `Date` to a Shamsi year lives in `lib/` and is itself pure (takes the date as input).

## Related

[TESTING.md](../TESTING.md) rules; [0013](0013-relevance-sort-before-deal-score.md); PRD §7.2.
