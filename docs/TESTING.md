# Testing

Summary in [AGENTS.md §6](../AGENTS.md).

## Tools

| Tool | Use |
| :--- | :--- |
| **Vitest** | Unit tests (`lib/`, `server/` logic, schemas) |
| **Testing Library** (`@testing-library/react`) | Component behavior (as a user sees it) |
| **Playwright** | End-to-end flows, mobile (360 px) + desktop viewports |
| **@axe-core/playwright** | Automated accessibility checks in e2e |
| **Lighthouse** (Chrome DevTools / CLI) | Core Web Vitals & budgets |
| **Intent eval script** (`tests/eval/`) | LLM intent/filter accuracy on the Persian test set (PRD FR-11: ≥ 90%) |

> **Installed:** Vitest + Testing Library, `@vitest/coverage-v8`, `@playwright/test`, `@axe-core/playwright` ([0016](decisions/0016-test-tooling-playwright-axe-coverage.md)).
> **Pending:** intent eval script (M3).

## Test tiers

### Small change
Copy, styling, a single function, a small component tweak.
1. `npm run typecheck`
2. `npm run lint`
3. Related unit/component tests (`npx vitest related <files>` or by path)
4. UI changes: visual check at **360 px** and desktop, RTL correct

### Big change
New feature, refactor, AI pipeline, routing, data model.
1. Everything in *Small*
2. Full unit suite: `npm run test`
3. E2E for affected flows: `npm run test:e2e` (includes axe)
4. Lighthouse (mobile) against budgets in [PERFORMANCE.md](PERFORMANCE.md)
5. If prompts/schemas/models changed: run the intent eval and record the score in the feature doc
6. `npm run build` succeeds

### Bug fix
1. Write a test that **reproduces** the bug and fails.
2. Fix. Test passes.
3. Log it in [ERRORS.md](ERRORS.md).

## What to test

- **Always unit-test:** price normalization, number/digit formatting, filtering, market average, deal score (with hand-checked example cars), Zod schemas (valid + invalid), intent fallback logic.
- **Component tests:** interactive behavior (chip removal re-filters, input disabled while busy, error + retry).
- **E2E (critical paths):** empty state → send → results; remove chip; compare flow; off-topic guardrail; chat history persists across reload.
  - Run `npm run test:e2e` (Chromium across `mobile-360` 360×780 and `desktop-1440` 1440×900 with `@axe-core/playwright` WCAG 2.2 AA scans).
  - Locally, Playwright reuses an active Next.js 16 dev server on `http://localhost:3000` (Next.js 16 locks `.next/dev` per workspace); if none is running (or in CI), it starts one automatically. HTML reports go to `/playwright-report` (gitignored).
- **Don't test:** framework internals, third-party libraries, implementation details (private state, CSS classes).

## Rules

- LLM calls are **mocked** in unit/component/e2e tests. Only the eval script hits a real model.
- Tests are deterministic: no real time, randomness, or network without control.
- Test names describe behavior: `it("removes the gearbox filter and re-filters without calling the LLM")`.
- A failing test is never deleted or skipped to get green — fix the code or discuss with the owner.
- Coverage target for `lib/`: **≥ 90%**. Elsewhere, cover behavior, not lines.
  - Run `npm run test:coverage` (text summary in the terminal, HTML report in `/coverage`, gitignored).
  - The 90 % threshold (statements, branches, functions, lines) is enforced on `src/lib/**` as an aggregate in `vitest.config.mts`; the run fails if it drops below.
  - Test files and the `/ui-kit` showcase route are excluded from the report.
