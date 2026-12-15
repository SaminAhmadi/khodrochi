# Error Log

Every non-trivial bug, build failure, or surprising behavior — and how it was fixed.
Newest entries on top. If a lesson repeats, propose promoting it to a rule in `AGENTS.md`.

## Template

```md
### E-NNN — Short title
- **Date:** YYYY-MM-DD
- **Area:** chat | search | compare | server/llm | build | tooling | …
- **Found by:** owner | agent (model/harness) | test
- **Symptom:** what was observed (error message, behavior)
- **Root cause:** why it happened (not just where)
- **Fix:** what changed (files, approach)
- **Prevention:** test added / rule / lint / doc update
- **Related:** FR-xx, feature doc, decision record, commit
```

---

<!-- Add entries below this line -->

### E-001 — Vitest fails to resolve `import "server-only"` when package is not installed
- **Date:** 2026-12-15
- **Area:** tooling
- **Found by:** agent (Gemini / Antigravity)
- **Symptom:** `vitest run` failed with `Error: Failed to resolve import "server-only" from "src/server/schemas/intent.schema.ts"` inside `vite:import-analysis`, even with `vi.mock("server-only")` in `vitest.setup.ts`.
- **Root cause:** Next.js 16 resolves `server-only` internally during `next build` and provides its own TypeScript declarations without requiring `server-only` in `node_modules`. Vite's static import analyzer resolves specifiers before runtime `vi.mock()` executes, so an unaliased import fails in Vitest.
- **Fix:** Added a lightweight virtual module plugin (`khodrochi-mock-server-only`) in `vitest.config.mts` that resolves `"server-only"` to a no-op module during tests while preserving Next.js's build-time enforcement.
- **Prevention:** Covered by `src/server/schemas/intent.schema.test.ts`; any future `src/server/*` module importing `"server-only"` works automatically in Vitest.
- **Related:** `docs/features/zod-schemas.md`, `vitest.config.mts`
