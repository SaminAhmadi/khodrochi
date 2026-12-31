<div align="center">
  <img src="public/logo.svg" alt="Khodrochi — فرمان گفتگو" width="64" height="64" />

  <h1>Khodrochi — خودروچی</h1>

  <p>
    <strong>Persian-first, chat-based AI assistant to search, explain, and compare used-car listings across Iranian classifieds platforms.</strong>
  </p>

  <p>
    <a href="#-project-status--roadmap">Status: Work in Progress (M2 / M5)</a> ·
    <a href="#-core-principle-deterministic-core-ai-at-the-edges">Architecture</a> ·
    <a href="#-what-works-today-m0m2">Features</a> ·
    <a href="#-getting-started">Getting Started</a> ·
    <a href="docs/PRD.md">PRD</a>
  </p>
</div>

---

> [!IMPORTANT]
> **Active Development — Work in Progress**
>
> Khodrochi is an **ongoing learning & portfolio project** and is actively under construction.
> - **Completed so far:** Foundation (`M0`), responsive Persian RTL Chat Shell (`M1`), and deterministic Multi-Platform Data & Search (`M2`) over a seeded 170-car dataset.
> - **In progress / up next:** Live OpenRouter LLM intent routing & token streaming (`M3`), market price comparison & deal scoring (`M4`), and final user-testing polish (`M5`).
> - When you run the project locally, a **«در حال توسعه» (In Development)** banner at the top of the app indicates this preview state.

---

## Why Khodrochi?

Shopping for a used car in Iran means jumping across fragmented classifieds platforms (**Divar**, **Bama**, **Sheypoor**, **Khodro45**), each with its own filter layout and noisy free-text descriptions. Buyers spend hours trying to:

1. **Repeat the same search** across four separate platforms,
2. **Judge whether an asking price is fair** in a fast-moving market with no unified benchmark,
3. **Decode body-paint (`رنگ‌شدگی`) and mileage claims** buried inside ad descriptions.

**Khodrochi** turns that workflow into a single natural-language Persian conversation (for example, `«اتومات بی‌رنگ زیر ۴ میلیارد تو تهران»`): it extracts structured constraints, searches listings across all four platforms, explains *why* each car matched, visualizes 8-panel body condition, and (in `M4`) scores every deal against the market median.

---

## Core Principle: Deterministic Core, AI at the Edges

A core engineering rule in Khodrochi is that **the LLM never produces or computes numbers**. Prices, spoken-Toman conversions, filter matching, per-platform counts, market averages, and deal scores are 100% deterministic TypeScript in [`src/lib/`](src/lib) — eliminating hallucinated prices or counts.

```mermaid
flowchart LR
  U["User Prompt (Persian)"] --> E["Intent & Filter Extraction (Zod-validated)"]
  E --> F["SearchFilters Contract"]
  D[("CarRepository (170 seeded listings)")] --> S["Deterministic Engine (src/lib/)"]
  F --> S
  S --> R["Filtered Cars + Platform Counts + Relax Hints"]
  R --> UI["RTL Chat UI (RoadTracker, FilterChipBar, CarCarousel)"]
  UI -- "Client-side chip edit (0 network calls)" --> F
```

- **AI at the boundaries (`M3`):** Classifies user intent (`search` | `compare` | `qa` | `off_topic`), extracts schema-validated parameters, and writes plain-language Persian summaries from pre-computed facts.
- **Deterministic core (`src/lib/`):** Normalizes Persian/Arabic/ASCII digits and colloquial Toman amounts, filters listings, scores relevance, computes market medians, and suggests the least restrictive filter to relax when results are empty.

---

## Project Status & Roadmap

| Milestone | Scope | Status |
| :--- | :--- | :--- |
| **M0 — Foundation** | Next.js 16 (App Router), React 19, strict TypeScript, Tailwind CSS 4 design tokens, Yekan Bakh FaNum RTL typography, Zod v4 contracts | ✅ Done |
| **M1 — Chat Shell** | Empty hero + 4 prompt tiles, WAAPI center-to-bottom FLIP composer glide (`< 600 ms`), conic busy ring, `localStorage` chat history behind `ChatHistoryRepository`, accessible `<dialog>` `DeleteAlert` | ✅ Done |
| **M2 — Data & Search** | Seeded 170-car dataset, spoken-Toman & Persian NLP normalizers, 4-station `RoadTracker`, client-side removable/restorable `FilterChipBar`, explainable `CarCard` carousel + 8-panel 2D `BodyPaintMap`, smart empty-state relaxation | ✅ Done |
| **M3 — AI Routing** | OpenRouter LLM integration (`POST /api/chat`), Zod structured output with 1-retry fallback, token-by-token streaming, `qa` & `off_topic` guardrails, 30-prompt Persian intent evaluation script | 🚧 Next up |
| **M4 — Market Compare** | Shared market price track, deterministic 0–100 deal-score rings (`paintPenalty` + `mileagePenalty`), sample-size caution chips, streamed comparison verdict | ⏳ Planned |
| **M5 — Polish & Validation** | End-to-end UX polish, performance & accessibility hardening, 10-person usability testing | ⏳ Planned |
| **Phase 2 — Live Platform** | Real backend & legal data ingestion, user authentication (replacing header placeholder), server-side chat persistence, ad-link analysis | 🔮 Future |

Track detailed session-by-session progress in [`docs/PROGRESS.md`](docs/PROGRESS.md).

---

## What Works Today (M0–M2)

### 1. RTL-Native Persian Chat Shell
- **Centered landing → active thread transition:** Hero greeting fades out while the multiline composer (`Enter` to send, `Shift+Enter` for newline, `500`-char cap) glides smoothly from center to bottom via the Web Animations API, honoring `prefers-reduced-motion`.
- **Resilient local history:** Conversations persist immediately in `localStorage` via `useSyncExternalStore` and `ChatHistoryRepository` (ready to swap for a backend API in Phase 2), with mid-stream abort safety and a native modal `<dialog>` confirmation before deletion.

### 2. Explainable Multi-Platform Search
- **4-Station `RoadTracker`:** Animates search progress across **دیوار** (`divar`), **باما** (`bama`), **شیپور** (`sheypoor`), and **خودرو ۴۵** (`khodro45`) with live counts matching real dataset hits.
- **Zero-network client re-filtering (`FilterChipBar`):** Every extracted constraint becomes a `≥ 44×44 px` removable chip; removing or restoring («بازگردانی فیلترها») re-filters instantaneously in memory without triggering new API/LLM requests.
- **Rich `CarCard` & `BodyPaintMap`:** Horizontally scrollable RTL snap carousel (`ArrowLeft`/`ArrowRight`/`Home`/`End` keyboard support) displaying spoken Toman prices, Shamsi years, mileage, source badges, match-reason pills, and an 8-panel top-down SVG paint map with non-color WCAG 1.4.1 stroke patterns (`original`, `painted`, `replaced`).
- **Smart `EmptyResults` recovery:** Automatically tests single and pair constraint relaxations to recommend the single best filter adjustment (plus cheapest matching budget hint) when a query yields zero listings.

### 3. Persian Digit, Price & Synonym Engine
- Parses Persian (`۰–۹`), Arabic (`٠–٩`), and ASCII digits alongside spoken Persian price phrases (`«۸۰۰ میلیون»`, `«یک و نیم میلیارد»`, `«۹۵۰ تومن»`, Rial conversion, and `1.5B` shorthand).
- Resolves Persian/Finglish brand, city, gearbox, and model synonyms (`تارا اتومات`, `هایما اس ۷`, `207i`, `MVM X22 Pro`, `Dena+`).

### 4. Verified Quality, Accessibility & Performance
- **Unit & Component Suite:** `386+` Vitest + React Testing Library tests across `45` test files, enforcing `≥ 90%` V8 coverage across `src/lib/**`.
- **End-to-End & WCAG 2.2 AA:** Multi-viewport Playwright + `@axe-core/playwright` suite verified at both **`360×780` (mobile-first)** and **`1440×900` (desktop)** with zero horizontal overflow and zero serious/critical accessibility violations.
- **Mobile Lighthouse (Production Build, Slow 4G):** **Performance `94`** · **Accessibility `100`** · **Best Practices `100`** · **SEO `100`** (`LCP 1.7 s`, `CLS 0.001`).

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js `16.5` (App Router, React Server Components) + React `19.3` |
| **Language** | TypeScript `5` (`strict: true`, zero `any`) |
| **Styling & Tokens** | Tailwind CSS `4` + semantic CSS custom properties (`src/app/globals.css`) + **Yekan Bakh FaNum** (`next/font/local`) |
| **Validation** | Zod `4` (runtime boundary validation for dataset, `localStorage`, and LLM schemas) |
| **AI SDK** | `openai` SDK → OpenRouter (server-only route handlers, integrating in `M3`) |
| **Motion & Icons** | Framer Motion `15` (`LazyMotion` + `domAnimation`) + `lucide-react` |
| **Testing & QA** | Vitest `5` (`@vitest/coverage-v8`), Testing Library, Playwright, `@axe-core/playwright` |

---

## Repository Structure

```text
src/
  app/              Next.js App Router layouts, `/` chat route, and `/ui-kit` component showcase
  features/
    chat/           ChatShell, Topbar, ChatSidebar, ChatComposer, MessageList, history store
    search/         RoadTracker, FilterChipBar, CarCarousel, CarCard, BodyPaintMap, EmptyResults
  components/ui/    Shared atomic/molecular primitives (Button, Badge, Chip, Avatar, DeleteAlert…)
  lib/              Pure, deterministic, unit-tested domain logic (price, filters, text, format, schemas)
  server/           Server-only LLM schemas, prompts, and OpenRouter client (`import "server-only"`)
  data/             Seeded `cars.json` (170 listings) + swappable Repository interfaces
design-reference/   Approved interactive HTML prototypes, token palette playground, and visual specs
docs/               PRD, architecture rules, coding conventions, testing & performance budgets, ADRs
scripts/            Deterministic seeded mock car dataset generator (`npm run data:cars`)
tests/e2e/          Playwright + axe-core mobile (360px) & desktop (1440px) end-to-end specs
```

### Documentation Index
- [`docs/PRD.md`](docs/PRD.md) — Product Requirements Document (personas, `FR-xx` specs, deal-score formula, milestones)
- [`design-reference/README.md`](design-reference/README.md) — Visual source of truth, semantic color tokens, radii, and motion curves
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Layer dependency rules and folder conventions
- [`docs/CONVENTIONS.md`](docs/CONVENTIONS.md) — Clean-code, TypeScript, RTL, and localization rules
- [`docs/TESTING.md`](docs/TESTING.md) & [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md) — Test tiers, coverage gates, and Core Web Vitals budgets
- [`docs/decisions/`](docs/decisions/README.md) — Architectural Decision Records (`0010`–`0017`)

---

## Getting Started

### Prerequisites
- **Node.js** `22+`
- **npm** (project lockfile uses npm)

### 1. Install dependencies

```bash
git clone https://github.com/SaminAhmadi/khodrochi.git
cd khodrochi
npm install
```

### 2. Environment variables (optional until M3)

Milestones `M1` and `M2` run **completely offline out of the box** without any API keys. For the upcoming `M3` OpenRouter integration, copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

### 3. Run the development server

```bash
npm run dev
```

- **Main Assistant UI:** [http://localhost:3000](http://localhost:3000)
- **Interactive UI Kit & Component Showcase:** [http://localhost:3000/ui-kit](http://localhost:3000/ui-kit)

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Create production build |
| `npm run start` | Serve production build locally |
| `npm run typecheck` | Run strict TypeScript check (`tsc --noEmit`) |
| `npm run lint` | Run ESLint |
| `npm run test` | Run Vitest unit & component tests once |
| `npm run test:coverage` | Run Vitest with V8 coverage (`≥ 90%` threshold on `src/lib/**`) |
| `npm run test:e2e` | Run Playwright E2E + axe accessibility tests (`360px` & `1440px`) |
| `npm run data:cars` | Regenerate deterministic 170-car dataset (`src/data/cars.json`) |

---

## Author & Context

Built by **Samin Arab Ahmadi** as an open, ongoing AI product engineering & frontend craft portfolio project. There is no commercial affiliation with Divar, Bama, Sheypoor, or Khodro45, and all Phase 1 vehicle listings in [`src/data/cars.json`](src/data/cars.json) are deterministically generated sample data for UX and pipeline validation.
