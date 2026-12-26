import { carSchema, type Car } from "@/lib/schemas/car.schema";

/**
 * Read-only listing repository contract for search and comparison features (PRD FR-20 / Decision 0010).
 * Phase 1 loads `src/data/cars.json` lazily on the client; Phase 2 can swap in an API-backed
 * implementation without modifying UI components or pure `lib/` filter functions.
 */
export interface CarRepository {
  list(): Promise<readonly Car[]>;
  getById(id: string): Promise<Car | null>;
}

export type CarRepositoryErrorCode = "LOAD_FAILED" | "INVALID_PAYLOAD";

/**
 * Typed domain error raised when loading or validating the car listings dataset fails.
 */
export class CarRepositoryError extends Error {
  readonly code: CarRepositoryErrorCode;

  constructor(
    code: CarRepositoryErrorCode,
    message: string,
    cause?: unknown,
  ) {
    super(message, cause !== undefined ? { cause } : undefined);
    this.name = "CarRepositoryError";
    this.code = code;
  }
}

/**
 * Lazy loader returning the raw listings payload so `cars.json` splits into an on-demand client
 * chunk off the `/` landing route's initial LCP bundle (Decision 0010).
 */
export type RawCarPayloadLoader = () => Promise<unknown>;

const defaultCarPayloadLoader: RawCarPayloadLoader = () =>
  import("../cars.json").then((mod) => mod.default);

async function loadRawPayload(loader: RawCarPayloadLoader): Promise<unknown> {
  try {
    return await loader();
  } catch (error) {
    throw new CarRepositoryError(
      "LOAD_FAILED",
      "Failed to load car listings dataset.",
      error,
    );
  }
}

function parseCarPayload(raw: unknown): readonly Car[] {
  if (!Array.isArray(raw)) {
    throw new CarRepositoryError(
      "INVALID_PAYLOAD",
      "Car listings payload must be an array.",
    );
  }

  // Validate entries individually so isolated malformed records do not drop healthy listings.
  const validCars: Car[] = [];
  for (const item of raw) {
    const parsed = carSchema.safeParse(item);
    if (parsed.success) {
      validCars.push(parsed.data);
    }
  }

  if (raw.length > 0 && validCars.length === 0) {
    throw new CarRepositoryError(
      "INVALID_PAYLOAD",
      "Car listings payload contained no valid records.",
    );
  }

  return Object.freeze(validCars);
}

/**
 * Lazy, Zod-validated, in-memory cached implementation of {@link CarRepository} (Decision 0010).
 *
 * Cache contract (AGENTS.md §7):
 * - **What is cached:**
 *   1. `cachedCars` — the schema-validated, frozen `readonly Car[]` dataset.
 *   2. `inFlightLoad` — the active `Promise<readonly Car[]>` deduplicating concurrent callers.
 * - **Why it is cached:** Avoids re-fetching the lazy JSON chunk and re-parsing 170 `carSchema`
 *   records across filter chip edits (FR-22) and multi-message chat history hydration
 *   (Decision 0011), keeping client-side re-filtering under 5 ms (PRD §8 target: < 100 ms).
 * - **How it is invalidated:**
 *   1. Calling `clearCache()` increments `loadGeneration` and resets both `cachedCars` and
 *      `inFlightLoad` (preventing any stale in-flight load from repopulating `cachedCars` or
 *      clobbering a newer `inFlightLoad` when it later settles).
 *   2. Any `LOAD_FAILED` or `INVALID_PAYLOAD` failure leaves `cachedCars` unpopulated and
 *      auto-evicts `inFlightLoad` so subsequent retry calls re-run `loader`.
 */
export class StaticCarRepository implements CarRepository {
  private readonly loader: RawCarPayloadLoader;

  /**
   * Cached validated, frozen `readonly Car[]` array.
   * Why: avoids repeating 170 Zod parses across filter chip toggles and history hydration (< 5 ms).
   * Invalidation: cleared by `clearCache()`; never populated on `LOAD_FAILED` / `INVALID_PAYLOAD`
   * or by stale loads from an older `loadGeneration`.
   */
  private cachedCars: readonly Car[] | null = null;

  /**
   * In-flight load promise deduplicating concurrent `list()` / `getById()` calls into one loader run.
   * Invalidation: cleared on current-generation settlement, on `clearCache()`, and auto-evicted on failure.
   */
  private inFlightLoad: Promise<readonly Car[]> | null = null;

  /**
   * Monotonic generation counter incremented by `clearCache()` so loads invalidated mid-flight
   * cannot write stale data or clear a newer generation's `inFlightLoad`.
   */
  private loadGeneration = 0;

  constructor(loader: RawCarPayloadLoader = defaultCarPayloadLoader) {
    this.loader = loader;
  }

  list(): Promise<readonly Car[]> {
    if (this.cachedCars !== null) {
      return Promise.resolve(this.cachedCars);
    }

    if (this.inFlightLoad !== null) {
      return this.inFlightLoad;
    }

    const generation = this.loadGeneration;
    const pending = this.loadAndValidate(generation);
    this.inFlightLoad = pending;
    return pending;
  }

  async getById(id: string): Promise<Car | null> {
    const cars = await this.list();
    return cars.find((car) => car.id === id) ?? null;
  }

  clearCache(): void {
    this.loadGeneration += 1;
    this.cachedCars = null;
    this.inFlightLoad = null;
  }

  private async loadAndValidate(generation: number): Promise<readonly Car[]> {
    try {
      const raw = await loadRawPayload(this.loader);
      const cars = parseCarPayload(raw);
      if (this.loadGeneration === generation) {
        this.cachedCars = cars;
      }
      return cars;
    } finally {
      if (this.loadGeneration === generation) {
        this.inFlightLoad = null;
      }
    }
  }
}

export const defaultCarRepository = new StaticCarRepository();
