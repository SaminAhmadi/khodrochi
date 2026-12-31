# Feature: Zod Boundary Contracts & Chat History Repository

- **Status:** done
- **PRD:** FR-4, FR-10, FR-11, FR-13, §7.1, §7.2 · **Milestone:** M1–M3 foundation
- **Owner / agents:** Samin Arab Ahmadi + Gemini / Antigravity

## Goal

Establish schema-driven runtime validation and single-source TypeScript types (`z.infer`) across all untrusted boundaries: Phase 1 car listings, natural-language search filters, `POST /api/chat` requests, structured LLM intent outputs, and `localStorage`-persisted chat sessions.

## Design

- **Shared vs server-only boundary split ([ARCHITECTURE.md](../ARCHITECTURE.md)):**
  - `src/lib/schemas/` holds pure, zero-I/O schemas usable by both client features and server pipelines (`car.schema.ts`, `chat.schema.ts`).
  - `src/server/schemas/` holds the server-only LLM structured-output contract (`intent.schema.ts`), guarded with `import "server-only"` (resolved natively by Next.js 16 without an extra npm dependency; stubbed via a virtual Vite plugin in `vitest.config.mts` for unit tests).
- **Discriminated union for AI routing:** `intentSchema` uses `z.discriminatedUnion("intent", [search, compare, qa, off_topic])`. No computed numbers (`dealScore`, `marketAvg`, counts) appear in the LLM schema so deterministic code in `src/lib/` remains the sole source of numerical truth.
- **LLM ergonomics & retry contract:** Optional filter fields use `.nullish()` and normalize `null` → `undefined`; `parseIntentOutput()` returns `{ ok: true; data } | { ok: false; errorSummary }` for M3's 1-retry loop, backed by `createFallbackQaIntent()` for FR-10 fallback.
- **Native Zod v4 JSON Schema:** `getIntentJsonSchema()` uses `z.toJSONSchema(intentSchema, { io: "input", target: "draft-2020-12" })` so OpenRouter structured outputs require zero extra packages.
- **Resilient storage boundary:** `LocalStorageChatHistoryRepository` validates sessions entry-by-entry with `chatSessionSchema.safeParse()`, recovering gracefully from corrupted JSON or malformed legacy items and capping stored history at 30 sessions.

## Files

- `src/lib/schemas/car.schema.ts` (+ `car.schema.test.ts`) — `carSchema`, `carSourceSchema` (`divar` | `bama` | `sheypoor` | `khodro45`), `searchFiltersSchema`, Shamsi year bounds, body panel enums.
- `src/lib/schemas/chat.schema.ts` (+ `chat.schema.test.ts`) — `chatMessageSchema`, `chatSessionSchema`, `chatRequestSchema` (`MAX_USER_MESSAGE_LENGTH = 500`).
- `src/server/schemas/intent.schema.ts` (+ `intent.schema.test.ts`) — server-only `intentSchema`, `parseIntentOutput`, `createFallbackQaIntent`, `getIntentJsonSchema`.
- `src/data/repositories/chatHistory.ts` (+ `chatHistory.test.ts`) — `ChatHistoryRepository` interface and `LocalStorageChatHistoryRepository`.
- `vitest.config.mts` — virtual `"server-only"` resolver for Vitest static import analysis.

## Tests

- **Unit (`npm run test`):** 11 test files, 37 tests passing (including 18 new schema & repository tests covering valid records, LLM `null` normalization, inverted ranges, discriminated union narrowing, JSON Schema generation, fallback clamping, and corrupted `localStorage` recovery).
- **Static & build:** `npm run typecheck`, `npm run lint`, and `npm run build` all pass cleanly.
- **Not yet verified:** Real OpenRouter model adherence against `getIntentJsonSchema()` (planned in M3 eval script).

## Known limitations / follow-ups

- `searchFiltersSchema` validates structured numeric fields directly; spoken Persian price/number strings (e.g. «یک و نیم میلیارد») will be normalized by deterministic `src/lib/price/` utilities in M2.
- Next step: build Batch 2 (M1 Chat Shell with centered empty-screen layout, Option A) wired to `LocalStorageChatHistoryRepository`.

## Changelog

| Date | Change | Agent |
| :--- | :--- | :--- |
| 2026-12-15 | Added shared car/chat Zod schemas, server-only LLM intent schema with Zod v4 JSON Schema export, and Zod-validated `ChatHistoryRepository` with 18 unit tests. | Gemini / Antigravity |
| 2026-12-15 | Added `khodro45` as the 4th platform in `carSourceSchema` and raised `MAX_USER_MESSAGE_LENGTH` from 200 to 500 for multiline chat input. | Gemini / Antigravity |
