# AGENTS.md — Khodrochi

Rules for **every** AI agent (any model, any harness) working in this repo.
Keep this file short; details live in the linked docs. When rules conflict:
**the owner's explicit instruction > this file > linked docs > agent defaults.**

---

## 1. Project context

- **Khodrochi (خودروچی):** Persian-first, chat-based AI assistant to search and compare used cars (Divar / Bama / Sheypoor). Learning + portfolio project.
- **Stack:** Next.js 16 (App Router, `cacheComponents` on), React 19, TypeScript (strict), Tailwind CSS 4, Zod, `openai` SDK → OpenRouter, Framer Motion, lucide-react.
- **Sources of truth (in order):**
  1. [`docs/PRD.md`](docs/PRD.md) — scope, requirements (FR-xx), acceptance criteria
  2. [`design-reference/`](design-reference/README.md) — approved visuals, tokens, easings
  3. This file + linked docs — how we build
- **Environment:** Windows + PowerShell. Package manager: **npm**.

### Commands

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` *(to be added)* |
| `npm run test` | Vitest unit/component tests *(to be added)* |
| `npm run test:e2e` | Playwright end-to-end + axe *(to be added)* |

---

## 2. Approval & workflow (MANDATORY)

**Every change needs the owner's approval — big or small, no exceptions.**

1. **Understand** — read the relevant PRD section, docs, and existing code. Read-only investigation needs no approval.
2. **Propose** — before editing anything, state: what will change, which files, why, how it will be tested, and any trade-offs or new dependencies.
3. **Wait** for explicit approval. Silence or ambiguity is *not* approval.
4. **Implement** exactly what was approved. If the plan must change mid-way, stop and re-propose.
5. **Verify** — run the checks required by [`docs/TESTING.md`](docs/TESTING.md).
6. **Document** — update feature docs, error log, decisions, and `docs/PROGRESS.md` (see §10).
7. **Report** — summarize what changed, what was verified, and what was *not* verified.

Behavior rules:
- Ask instead of guessing. Never invent requirements, APIs, or data.
- Small, focused diffs. No unrelated edits, drive-by refactors, or scope creep.
- **This is not the Next.js you know** — check `node_modules/next/dist/docs/` before using any Next.js API (see block at the bottom).
- Never claim something works unless you ran it. Say "not verified" when you didn't.

---

## 3. Git & safety (HARD RULES)

- Active branch: **`develop`**. **Never** commit, merge, or push to `main`.
- **Never** run `git commit`, `push`, `merge`, `rebase`, `reset`, `stash drop`, `tag`, or create/delete branches **without explicit approval**. Propose the commit message and wait.
- Commit messages: [Conventional Commits](https://www.conventionalcommits.org/) — `feat(search): add filter chips`, `fix(chat): …`, `docs: …`, `test: …`, `refactor: …`, `perf: …`, `chore: …`.
- **Never** read, print, or edit `.env*` files (except `.env.example`). Never hardcode secrets.
- **No new dependencies without approval.** Proposal must include: why, alternatives (incl. "write it ourselves"), bundle size, maintenance status.
- No destructive commands (recursive deletes, `git clean`, `--force`, `reset --hard`) without approval.
- Don't edit generated/vendored files (`node_modules/`, `.next/`, lockfile by hand).

---

## 4. Architecture (summary)

Feature-based structure with strict layer boundaries. Full rules: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

```
src/
  app/            routes, layouts, route handlers — thin, no business logic
  features/       chat/, search/, compare/ … — feature UI, hooks, local types
  components/ui/  shared presentational primitives (no feature knowledge)
  lib/            pure, deterministic, unit-tested logic (prices, filters, dealScore)
  server/         LLM client, prompts, Zod schemas — `import "server-only"`
  data/           cars.json + repository interfaces (swappable in Phase 2)
```

Non-negotiables:
- **The LLM never produces numbers.** Prices, filtering, market averages, and deal scores are computed by code in `lib/`. The LLM only classifies intent, extracts parameters, and writes prose.
- **All LLM input/output is validated with Zod.** Invalid output → one retry → graceful fallback.
- **Server Components by default.** `"use client"` only at the leaves that need interactivity.
- UI never calls the LLM or reads `process.env` secrets directly.
- Storage (localStorage now, server later) is accessed only through repository interfaces.
- File ≈ **250 lines max**, function ≈ **50 lines max**. Beyond that, split.

---

## 5. Clean code

Full conventions: [`docs/CONVENTIONS.md`](docs/CONVENTIONS.md).

- TypeScript strict. **No `any`**, no `@ts-ignore` (use `@ts-expect-error` with a reason if truly unavoidable).
- Intention-revealing names; early returns; small single-purpose functions.
- No dead code, no commented-out code, no `console.log` left behind.
- Comments explain **why**, not what.
- Abstract on the third repetition (rule of three), not before.
- Every UI unit handles **loading, empty, and error** states.
- **Code, comments, docs, commits: English. UI copy: Persian only.**

---

## 6. Testing (summary)

Full guide: [`docs/TESTING.md`](docs/TESTING.md). Tools: **Vitest + Testing Library + Playwright + axe**.

| Change | Required before reporting "done" |
| :--- | :--- |
| **Small** (copy, style, one function) | typecheck + lint + related unit tests + visual check at 360 px |
| **Big** (feature, refactor, AI pipeline) | all of the above + full unit suite + e2e for affected flows + axe + Lighthouse + intent eval if prompts/schemas changed |
| **Bug fix** | write a **failing regression test first**, then fix |

---

## 7. Performance & Google metrics (summary)

Full guide: [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md).

- **Core Web Vitals (mobile, p75):** LCP ≤ 2.5 s · INP ≤ 200 ms · CLS ≤ 0.1.
- **Lighthouse (mobile):** Performance ≥ 90 · Accessibility, Best Practices, SEO ≥ 95.
- Use `next/image`, `next/font`; reserve space for async content (no layout shift).
- Code-split heavy or below-the-fold client code (`next/dynamic`, Framer Motion `LazyMotion`).
- Every cache must document **what** it caches, **why**, and **how it is invalidated**.
- Measure before and after optimizing. No speculative micro-optimizations.

---

## 8. UI/UX, RTL & accessibility

- Visuals follow `design-reference/` and the shared design tokens in `src/app/globals.css` — no hardcoded hex colors, magic spacing, or one-off easings in components.
- **Evolving the palette/tokens:** the token system is meant to grow with the project (new semantic colors, states, radius/motion scales, or approved redesigns). Propose token additions/changes explicitly and update `src/app/globals.css` + `design-reference/README.md` together so there is one source of truth.
- **UI skills (read on UI tasks; approved tokens & `design-reference/` take precedence unless redesigning):**
  - `.agents/skills/frontend-design/SKILL.md` — use for anti-slop restraint, microcopy (empty/error states), new/uncovered surfaces, and planned palette or visual-direction changes.
  - `.agents/skills/ui-taste/SKILL.md` — use its web playbooks selectively (`craft.md` & `anti-slop-craft.md` during implementation, `polish.md` for refinement, `audit.md` for reviews). Skip its image-generation-first ceremony when `design-reference/` already supplies the target, plus iOS/native playbooks and optional paid MCP calls.
- **Craft floor:** no emoji in UI chrome (use `lucide-react`); use `tabular-nums` for prices, mileage, and deal scores; verify real rendered states (not just code/build).
- **RTL-first:** `dir="rtl"`, `lang="fa"`. Use logical utilities (`ms-/me-`, `ps-/pe-`, `start/end`) — never `ml-/mr-/left/right` for layout.
- Persian digits, Shamsi years, prices as spoken Toman («۹۴۰ میلیون», «۱٫۰۲ میلیارد»).
- **Mobile-first:** build at 360 px, enhance to 1440 px. Touch targets ≥ 44 px.
- WCAG 2.2 AA: contrast, full keyboard use, visible focus, semantic HTML first, ARIA only when needed, `aria-live` for streamed messages.
- Respect `prefers-reduced-motion`. Motion communicates state, never decorates.

---

## 9. Security & AI safety

- Never render raw user or LLM text as HTML (no `dangerouslySetInnerHTML` with untrusted content).
- Treat user input as potential prompt injection; system prompts never trust user-supplied instructions.
- API keys are server-only (never `NEXT_PUBLIC_`). Rate-limit the chat endpoint per IP.
- ≤ 2 LLM calls per user message. 15 s timeout with graceful error + retry UI.
- Prompts live in versioned files under `src/server/prompts/`, not inline strings.

---

## 10. Documentation & logs

| What | Where | When |
| :--- | :--- | :--- |
| Session handoff | [`docs/PROGRESS.md`](docs/PROGRESS.md) | **End of every work session/task** |
| Feature docs | `docs/features/<feature>.md` ([template](docs/features/README.md)) | When a feature is built or changed |
| Errors & fixes | [`docs/ERRORS.md`](docs/ERRORS.md) | Every non-trivial bug: symptom, root cause, fix, prevention |
| Decisions | `docs/decisions/NNNN-topic.md` ([template](docs/decisions/README.md)) | Every architectural/tooling choice |

- **Start of a session:** read `docs/PROGRESS.md` first, then the relevant feature doc.
- If a lesson in `ERRORS.md` repeats, **propose** promoting it to a rule here.
- Agents may *propose* changes to this file; applying them requires approval.

---

## 11. Definition of Done

- [ ] Change was approved, and only the approved scope was implemented
- [ ] Required checks from §6 pass (and were actually run)
- [ ] Performance budgets and a11y respected; RTL + 360 px checked for UI changes
- [ ] No `any`, dead code, stray logs, or hardcoded secrets/magic values
- [ ] Docs updated: feature doc / ERRORS / decision record as applicable
- [ ] `docs/PROGRESS.md` updated
- [ ] **Nothing committed** — commit message proposed, awaiting approval

---

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
