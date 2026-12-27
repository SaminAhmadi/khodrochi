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

### E-004 — `--green` and `--amber` status tokens failed WCAG 2.2 AA text contrast
- **Date:** 2026-12-27
- **Area:** ui / tokens / accessibility
- **Found by:** Playwright + `@axe-core/playwright` audit on `/ui-kit` (T12)
- **Symptom:** Serious `color-contrast` violations on `/ui-kit` at `360px` and `1440px`: `--green` (`#0E9384`) scored `3.36:1` on `--green-soft` and `3.47:1` on `--paper`; `--amber` (`#C97A06`) scored `2.99:1` on `--amber-soft`, `3.06:1` on `--paper`, and `3.34:1` on `--card` (all below the `4.5:1` AA threshold for normal text).
- **Root cause:** Initial prototype status colors were picked visually for fills/strokes and reused directly as foreground text colors on soft backgrounds without checking AA contrast.
- **Fix:** Deepened `--green` (`#0E9384` → `#0A756A`: `4.94:1` on `--green-soft`, `5.11:1` on `--paper`, `5.58:1` on `--card`) and `--amber` (`#C97A06` → `#9A5C04`: `4.81:1` on `--amber-soft`, `4.92:1` on `--paper`, `5.38:1` on `--card`), preserving hue and saturation across `src/app/globals.css`, `design-reference/README.md`, and `design-reference/palette.html`.
- **Prevention:** Run Playwright + `@axe-core/playwright` against `/ui-kit` and affected routes on every UI task, and check every new text/background token pair against `≥ 4.5:1` before committing.
- **Related:** T12, WCAG 2.2 AA (1.4.3), `src/app/globals.css`, `design-reference/README.md`, `design-reference/palette.html`

### E-003 — Switching chats or starting a new chat mid-stream dropped the user's prompt
- **Date:** 2026-12-15
- **Area:** chat
- **Found by:** code review (`@reviewer`, Claude Opus)
- **Symptom:** Clicking «گفتگوی جدید» or selecting another sidebar session while an assistant reply was pending/streaming discarded the in-flight user message; brand-new chats vanished from the sidebar completely.
- **Root cause:** `useChatShell` kept new/in-flight turns only in transient `liveSession` state and did not call `repo.save` until the stream finished or threw, while `startNewChat`/`selectSession` bumped `runIdRef` and cleared `liveSession`.
- **Fix:** Persist `baseSession` (with the user turn, without the streaming placeholder) to `ChatHistoryRepository` immediately at send start, track in-flight partial text in `activeStreamRef` so mid-stream switches save partial replies with `status: "error"`, and guard `sendMessage` with a synchronous `busyRef` against same-tick double submits (`src/features/chat/hooks/useChatShell.ts`, `src/features/chat/lib/sessionHelpers.ts`).
- **Prevention:** Added deferred-responder B1 regression tests (pre-token switch + mid-stream partial abort) and same-tick double-submit tests in `src/features/chat/components/ChatShell.test.tsx`.
- **Related:** FR-3, FR-4, `docs/features/chat-shell.md`, `src/features/chat/hooks/useChatShell.ts`

### E-002 — Tailwind CSS v4 unlayered base rules and conflicting display classes on `Button`
- **Date:** 2026-12-15
- **Area:** chat / styling
- **Found by:** browser QA (Gemini / Antigravity)
- **Symptom:** (1) On 360 px mobile, both the mobile hamburger and desktop sidebar-collapse button rendered side-by-side in `Topbar`, squeezing «خودروچی» into an ellipsis. (2) Focusing `ChatComposer`'s inner `<input>` drew a sharp rectangular focus outline inside the outer rounded pill ring.
- **Root cause:** (1) Without `tailwind-merge`, passing `className="hidden lg:inline-flex"` onto `Button` (whose base class includes `inline-flex`) lost to `.inline-flex` in CSS order. (2) Unlayered `:where(...):focus-visible` in `src/app/globals.css` had higher cascade priority than Tailwind v4's `@layer utilities` (`focus-visible:outline-none`).
- **Fix:** Wrapped responsive `Button` toggles in dedicated visibility wrappers (`<div className="lg:hidden">` / `<div className="hidden lg:block">`), added `shrink-0` to `size="icon"` buttons, and moved base `body` and `:focus-visible` rules inside `@layer base` in `src/app/globals.css`.
- **Prevention:** Always place global element resets/focus styles inside `@layer base` in Tailwind v4, and avoid overriding a primitive's base `display` utility via `className` when `tailwind-merge` is not used.
- **Related:** FR-1, FR-6, `docs/features/chat-shell.md`, `src/app/globals.css`, `src/features/chat/components/Topbar.tsx`

### E-001 — Vitest fails to resolve `import "server-only"` when package is not installed
- **Date:** 2026-12-15
- **Area:** tooling
- **Found by:** agent (Gemini / Antigravity)
- **Symptom:** `vitest run` failed with `Error: Failed to resolve import "server-only" from "src/server/schemas/intent.schema.ts"` inside `vite:import-analysis`, even with `vi.mock("server-only")` in `vitest.setup.ts`.
- **Root cause:** Next.js 16 resolves `server-only` internally during `next build` and provides its own TypeScript declarations without requiring `server-only` in `node_modules`. Vite's static import analyzer resolves specifiers before runtime `vi.mock()` executes, so an unaliased import fails in Vitest.
- **Fix:** Added a lightweight virtual module plugin (`khodrochi-mock-server-only`) in `vitest.config.mts` that resolves `"server-only"` to a no-op module during tests while preserving Next.js's build-time enforcement.
- **Prevention:** Covered by `src/server/schemas/intent.schema.test.ts`; any future `src/server/*` module importing `"server-only"` works automatically in Vitest.
- **Related:** `docs/features/zod-schemas.md`, `vitest.config.mts`
