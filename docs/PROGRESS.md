# Progress & Handoff

**Read this first at the start of every session.** Update it at the end of every task so any model/harness can continue.

## Current state

- **Branch:** `develop` *(to be created — awaiting approval)*
- **Milestone:** M0 — Foundation ✅ · next: **M1 — Chat shell**
- **Last updated:** 2026-12-13

## In progress

- Setting up AI agent rules (`AGENTS.md` + `docs/`) — draft awaiting owner review.

## Next up

1. Approve and commit agent rules on `develop`.
2. Install test tooling (Vitest, Testing Library, Playwright, axe) + `typecheck`/`test` scripts — needs approved plan.
3. Migrate PRD §12 decisions (D1–D9) into `docs/decisions/`.
4. Start M1 (FR-1 … FR-5).

## Blockers / open questions

- None.

## Session log

| Date | Agent (model / harness) | Summary |
| :--- | :--- | :--- |
| 2026-12-13 | Claude Opus / Antigravity | Drafted AGENTS.md, CLAUDE.md, GEMINI.md, and docs (architecture, conventions, testing, performance, errors, progress, templates). |
| 2026-12-13 | Gemini / Antigravity | Added UI skill references (`frontend-design`, `ui-taste`), token-evolution guidance, and craft-floor rules to AGENTS.md §8; fixed §2 cross-reference (`§9` → `§10`). |
