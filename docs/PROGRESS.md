# Progress & Handoff

**Read this first at the start of every session.** Update it at the end of every task so any model/harness can continue.

## Current state

- **Branch:** `develop`
- **Milestone:** M0 — Foundation ✅ · next: **M1 — Chat shell**
- **Last updated:** 2026-12-15

## In progress

- Zod boundary contracts (`src/lib/schemas/car.schema.ts`, `chat.schema.ts`), server-only LLM `intentSchema` (`src/server/schemas/intent.schema.ts`), and Zod-validated `ChatHistoryRepository` (`src/data/repositories/chatHistory.ts`) — verified (37 tests, typecheck, lint, build) and ready for owner review/commit on `develop`.

## Next up

1. Approve and commit Zod contracts & `ChatHistoryRepository` on `develop`.
2. Build Batch 2 (M1 — Chat Shell organisms with centered empty-screen layout, Option A) wired to `LocalStorageChatHistoryRepository`.
3. Install Playwright + `@axe-core/playwright` (`test:e2e`) when M1 flows are ready for E2E verification.
4. Migrate PRD §12 decisions (D1–D9) into `docs/decisions/`.

## Blockers / open questions

- None.

## Session log

| Date | Agent (model / harness) | Summary |
| :--- | :--- | :--- |
| 2026-12-13 | Claude Opus / Antigravity | Drafted AGENTS.md, CLAUDE.md, GEMINI.md, and docs (architecture, conventions, testing, performance, errors, progress, templates). |
| 2026-12-13 | Gemini / Antigravity | Added UI skill references (`frontend-design`, `ui-taste`), token-evolution guidance, and craft-floor rules to AGENTS.md §8; fixed §2 cross-reference (`§9` → `§10`). |
| 2026-12-13 | Gemini / Antigravity | Installed `colorfigures` skill; wired single-source Yekan Bakh FaNum fonts (`public/fonts/yekanbakh/yekanbakh.css` + `next/font/local` in `src/app/layout.tsx`/`globals.css` + v1/v2 prototypes); created `design-reference/chat-prototype-v2.html` with interactive 3D car inspection model; verified build (`tsc`, `lint`, `build`) and browser QA at 1440px & 360px. |
| 2026-12-14 | Gemini / Antigravity | Formalized complete semantic palette & radius/motion tokens across `src/app/globals.css`, `design-reference/README.md`, and `design-reference/chat-prototype-v2.html`; created interactive `design-reference/palette.html` swatch & live WCAG contrast playground. |
| 2026-12-14 | Gemini / Antigravity | Installed Vitest 5 + React Testing Library (`jsdom@26`, `@types/node@22`), added `typecheck`/`test` scripts, built Atomic UI Batch 1 (`src/components/ui/atoms/` & `molecules/`), `/ui-kit` preview route, and `docs/features/ui-system.md`; verified 19 tests, typecheck, lint, build, and browser QA at 1440px & 360px. |
| 2026-12-15 | Gemini / Antigravity | Built Zod v4 boundary contracts (`src/lib/schemas/car.schema.ts`, `chat.schema.ts`), server-only `intentSchema` with JSON Schema export (`src/server/schemas/intent.schema.ts`), and Zod-validated `LocalStorageChatHistoryRepository`; verified 37 tests, typecheck, lint, and build. |
