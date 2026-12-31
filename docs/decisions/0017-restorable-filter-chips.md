# 0017 — Removed filter chips can be restored

- **Status:** accepted
- **Date:** 2026-12-19
- **Deciders:** Samin Arab Ahmadi (owner) + Claude Opus / Antigravity (proposed)
- **Plan ref:** D-M2-8

## Context

FR-22 lets users remove filter chips to widen results. Without an undo, a user who removes the wrong chip must retype the whole request — the exact friction the chat UI exists to avoid (US-3).

## Decision

When at least one chip has been removed, `FilterChipBar` shows a small text button «بازگردانی فیلترها» that resets the message's `filters` to its `originalFilters`. Both are persisted per [0011](0011-persist-filters-not-results.md).

## Consequences

- Adds optional `originalFilters` to `chatMessageSchema` (backward compatible).
- Restore is client-side and makes no LLM call, same as removal.
- The button follows the craft floor: ≥ 44 px target, visible focus, focus moves to the first chip after restore.

## Related

PRD FR-22, US-3; [0011](0011-persist-filters-not-results.md).
