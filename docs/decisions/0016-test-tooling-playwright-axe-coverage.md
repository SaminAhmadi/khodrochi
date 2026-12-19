# 0016 — Add Playwright, axe, and V8 coverage to the test stack

- **Status:** accepted
- **Date:** 2026-12-19
- **Deciders:** Samin Arab Ahmadi (owner) + Claude Opus / Antigravity (proposed)
- **Plan ref:** D-M2-7

## Context

[TESTING.md](../TESTING.md) classifies M2 as a *big change*, requiring E2E tests with automated accessibility checks, and sets a ≥ 90 % coverage target for `src/lib/`. Neither E2E tooling nor a coverage provider is installed, so M1 E2E/axe/Lighthouse are still reported as "not verified".

## Options considered

1. **Playwright + `@axe-core/playwright`** — first-class multi-viewport (360 / 1440 px) and RTL testing, official axe integration, maintained by Microsoft / Deque.
2. **Cypress + cypress-axe** — heavier, slower parallelism, less natural multi-viewport projects.
3. **Manual browser QA only** — current state; not repeatable, doesn't satisfy TESTING.md.

For coverage: **`@vitest/coverage-v8`** (official Vitest provider, no instrumentation step) vs `@vitest/coverage-istanbul` (slower, more config).

## Decision

Install as dev dependencies: `@playwright/test`, `@axe-core/playwright`, `@vitest/coverage-v8`. Add scripts `test:e2e` and `test:coverage` (90 % threshold scoped to `src/lib/**`).

## Consequences

- Dev-only; zero impact on production bundle.
- Playwright browser binaries are downloaded locally (`npx playwright install chromium`); not committed.
- Unblocks retroactive E2E/axe verification of M1 flows (task T2).

## Related

[TESTING.md](../TESTING.md); AGENTS.md §6; tasks T1–T2 in the [search feature doc](../features/search.md).
