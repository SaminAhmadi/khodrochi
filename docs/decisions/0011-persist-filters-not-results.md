# 0011 — Persist search filters, not result lists

- **Status:** accepted
- **Date:** 2026-12-19
- **Deciders:** Samin Arab Ahmadi (owner) + Claude Opus / Antigravity (proposed)
- **Plan ref:** D-M2-2, D-M2-8

## Context

Search answers must survive reload and reopening a chat from history (FR-4). Chat history lives in `localStorage` (Decision D2), which is small and shared across sessions (history is capped at 30 sessions).

## Options considered

1. **Store full result lists on each message** — no recomputation; but bloats storage and freezes stale data if the dataset changes.
2. **Store only the filters and rebuild results deterministically** — tiny payload; results always reflect the current dataset and logic.

## Decision

Option 2. Assistant search messages store `filters` (the current, possibly chip-edited set) and `originalFilters` (the set first extracted, used by the «بازگردانی فیلترها» restore action). Results, counts, and suggestions are recomputed with `lib/filters` on render.

## Consequences

- Requires `searchCars` to be pure and deterministic (see [0014](0014-inject-current-shamsi-year.md)).
- Adds an optional `originalFilters` field to `chatMessageSchema`; old saved messages without it stay valid.
- If the dataset changes, reopened chats show updated results — acceptable for mock data; revisit in Phase 2 if "snapshot" semantics are needed.

## Related

PRD FR-4, FR-22; Decision D2 (PRD §12); [0010](0010-car-dataset-lazy-client-chunk.md).
