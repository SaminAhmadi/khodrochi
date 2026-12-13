# Architecture

How code is organized and how layers may depend on each other. Summary in [AGENTS.md §4](../AGENTS.md).

## Folder structure

```
src/
  app/                    Next.js routes only
    (chat)/page.tsx       thin: compose feature components
    api/chat/route.ts     thin: validate → call server/ → stream response
    layout.tsx
  features/
    chat/                 chat shell, input, message list, history
      components/
      hooks/
      types.ts
    search/               road tracker, filter chips, car cards
    compare/              price track, deal-score rings, verdict
    guardrail/            off-topic card
  components/ui/          Button, Chip, Card, Ring… (no feature knowledge)
  lib/                    pure functions, no I/O, no React
    price/                Persian number/price normalization + formatting
    filters/              apply filters to cars
    dealScore/            dealScore.ts + dealScore.config.ts
  server/                 server-only code (`import "server-only"`)
    llm/                  OpenRouter client, retry/timeout
    prompts/              versioned prompt files
    schemas/              Zod schemas for LLM I/O
    intent/               classify + extract pipeline
  data/
    cars.json
    repositories/         CarRepository, ChatHistoryRepository (interfaces + impls)
  styles/                 tokens (if not in globals.css)
tests/
  e2e/                    Playwright specs
  eval/                   intent-classification test set + runner
```

Unit/component tests are **colocated**: `foo.ts` → `foo.test.ts`.

## Dependency rules

```mermaid
flowchart TD
  app --> features
  app --> server
  features --> components_ui["components/ui"]
  features --> lib
  features --> data_repos["data/repositories (client impls)"]
  server --> lib
  server --> data
  components_ui --> lib
```

| Layer | May import | Must NOT import |
| :--- | :--- | :--- |
| `app/` | everything | — |
| `features/x` | `components/ui`, `lib`, client repositories, own files | other features' internals, `server/` |
| `components/ui` | `lib` | `features`, `server`, `data` |
| `lib/` | other `lib` | React, Next.js, `server`, `features`, I/O |
| `server/` | `lib`, `data` | `features`, `components`, client-only code |

- Cross-feature sharing: move the shared piece to `components/ui` or `lib`; don't import across features.
- Each feature exposes a small public surface via `features/x/index.ts`.

## Core principles

1. **Deterministic core, AI at the edges.** The LLM returns structured intent + params (Zod-validated). Code does filtering, pricing, scoring. Computed facts are passed to the LLM only for prose.
2. **Server Components by default.** Add `"use client"` only to components that need state, effects, or browser APIs — and keep them small.
3. **Repository pattern for storage.** `ChatHistoryRepository` hides `localStorage`; Phase 2 swaps it for an API without touching UI.
4. **Config over constants.** Tunable values (deal-score weights, timeouts, limits) live in typed config objects.
5. **Types flow from schemas.** Derive TS types from Zod (`z.infer`) — one definition, no drift.

## Naming

| Thing | Convention | Example |
| :--- | :--- | :--- |
| Components | PascalCase file + export | `CarCard.tsx` |
| Hooks | `useX.ts` | `useChatStream.ts` |
| Utilities | camelCase | `normalizePrice.ts` |
| Tests | `*.test.ts(x)` / `*.spec.ts` (e2e) | `normalizePrice.test.ts` |
| Zod schemas | `xSchema` | `intentSchema` |
| Config | `x.config.ts` | `dealScore.config.ts` |

## Size limits

- File ≈ 250 lines, function ≈ 50 lines, component props ≤ ~7.
- Exceeding a limit is a signal to split — or a documented exception in the PR/plan.
