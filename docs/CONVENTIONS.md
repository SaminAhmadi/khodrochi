# Coding Conventions

Summary in [AGENTS.md §5](../AGENTS.md). Fundamentals first: readable, simple, correct code beats clever code.

## TypeScript

- `strict` is on. **No `any`.** Use `unknown` + narrowing, generics, or Zod parsing at boundaries.
- No non-null assertions (`!`) unless the invariant is commented.
- Prefer `type` for unions/props, discriminated unions for states (`{ status: "loading" } | { status: "error"; error: … }`).
- Exhaustive `switch` with a `never` check for unions like `intent`.
- Validate all external data (LLM output, request bodies, `localStorage`, JSON) with Zod.

## Functions & modules

- Single responsibility. Early returns over nested `if`s.
- Pure functions in `lib/`; side effects pushed to the edges.
- No magic numbers/strings — named constants or config.
- Named exports (default exports only where Next.js requires them: pages, layouts).

## React

- Server Components by default; `"use client"` only where needed.
- Derive state instead of syncing it; avoid unnecessary `useEffect`.
- Stable `key`s (ids, never array index for dynamic lists).
- Every async UI: **loading, empty, error** states.
- Composition over prop drilling; context only for truly global state.
- Follow the `vercel-react-best-practices` skill when available.

## Styling (Tailwind 4)

- Tokens from `design-reference/README.md` (`--ink`, `--blue`, …) — no raw hex in components.
- RTL logical utilities only: `ms-/me-`, `ps-/pe-`, `start-/end-`, `text-start`.
- Mobile-first: base styles = 360 px; add `sm:`/`md:`/`lg:` upward.
- Easings from tokens: glide `cubic-bezier(.2,.85,.25,1)`, spring `cubic-bezier(.34,1.56,.64,1)`.

## Localization

- UI copy: **Persian only**. Code/comments/docs/commits: **English**.
- Use shared helpers in `lib/price` for Persian digits, Toman formatting, Shamsi years — never format ad hoc.

## Errors & logging

- Never swallow errors silently. Handle, or rethrow with context.
- User-facing errors: friendly Persian message + retry. Technical details only in server logs.
- No `console.log` in committed code (use a tiny server logger if needed).

## Comments

- Explain **why** (constraints, trade-offs, links to PRD FR-xx or decision records), not **what**.
- `TODO(owner): …` only with a reason; prefer tracking in `docs/PROGRESS.md`.
