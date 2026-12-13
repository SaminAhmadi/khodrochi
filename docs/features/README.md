# Feature Docs

One file per feature: `docs/features/<feature>.md` (e.g. `chat-shell.md`, `search-results.md`).
Created when work on the feature starts; updated whenever it changes.

## Template

```md
# Feature: Name

- **Status:** planned | in progress | done
- **PRD:** FR-xx, FR-yy · **Milestone:** Mx
- **Owner / agents:** owner + model/harness that implemented

## Goal
What the user gets, in one paragraph.

## Design
Approach, data flow, key components, why this approach (link decision records).

## Files
- `src/...` — purpose

## Tests
- Unit: …
- Component: …
- E2E: …
- Eval / Lighthouse results (if applicable): …

## Known limitations / follow-ups
- …

## Changelog
| Date | Change | Agent |
| :--- | :--- | :--- |
```
