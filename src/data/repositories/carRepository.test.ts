import { describe, expect, it, vi } from "vitest";
import type { Car } from "@/lib/schemas/car.schema";
import {
  CarRepositoryError,
  defaultCarRepository,
  StaticCarRepository,
} from "./carRepository";

function makeCar(overrides: Partial<Car> = {}): Car {
  return {
    id: "car-test-1",
    source: "divar",
    brand: "ایران‌خودرو",
    model: "پژو ۲۰۷",
    trim: "پانوراما",
    year: 1402,
    mileageKm: 24_000,
    priceToman: 1_150_000_000,
    city: "تهران",
    gearbox: "automatic",
    bodyPaint: {
      hood: "original",
      roof: "original",
      trunk: "original",
      fl: "original",
      fr: "original",
      rl: "original",
      rr: "original",
      pillars: "original",
    },
    url: "https://divar.ir/v/car-test-1",
    postedAt: "2026-12-10T12:00:00.000Z",
    ...overrides,
  };
}

describe("StaticCarRepository — default lazy dataset", () => {
  it("loads all 170 cars from cars.json as a frozen array and resolves getById", async () => {
    defaultCarRepository.clearCache();

    const cars = await defaultCarRepository.list();
    expect(cars).toHaveLength(170);
    expect(Object.isFrozen(cars)).toBe(true);

    const first = await defaultCarRepository.getById("car-001");
    expect(first?.id).toBe("car-001");
    expect(first?.model).toBe("تیبا ۲");

    const missing = await defaultCarRepository.getById("car-does-not-exist");
    expect(missing).toBeNull();
  });
});

interface Deferred<T> {
  readonly promise: Promise<T>;
  resolve: (value: T) => void;
}

function createDeferred<T>(): Deferred<T> {
  let resolve: (value: T) => void = () => undefined;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

describe("StaticCarRepository — caching & deduplication", () => {
  it("deduplicates concurrent list() calls and reuses the exact frozen array sequentially", async () => {
    const sample = [makeCar({ id: "c-1" }), makeCar({ id: "c-2" })];
    const deferred = createDeferred<unknown>();
    const loader = vi.fn(() => deferred.promise);

    const repo = new StaticCarRepository(loader);
    const concurrentPromise = Promise.all([repo.list(), repo.list()]);
    expect(loader).toHaveBeenCalledTimes(1);

    deferred.resolve(sample);
    const [first, second] = await concurrentPromise;
    const third = await repo.list();

    expect(loader).toHaveBeenCalledTimes(1);
    expect(Object.isFrozen(first)).toBe(true);
    expect(second).toBe(first);
    expect(third).toBe(first);
    expect(first.map((c) => c.id)).toEqual(["c-1", "c-2"]);
  });
});

describe("StaticCarRepository — cache invalidation", () => {
  it("re-invokes the loader after clearCache() invalidates the settled dataset", async () => {
    let batch = 1;
    const loader = vi.fn(async () => [makeCar({ id: `batch-${batch++}` })]);
    const repo = new StaticCarRepository(loader);

    const first = await repo.list();
    expect(first[0]?.id).toBe("batch-1");
    expect(loader).toHaveBeenCalledTimes(1);

    repo.clearCache();

    const second = await repo.list();
    expect(second[0]?.id).toBe("batch-2");
    expect(second).not.toBe(first);
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it("ignores stale in-flight resolution when clearCache() runs mid-flight", async () => {
    const staleDeferred = createDeferred<unknown>();
    const freshDeferred = createDeferred<unknown>();
    const queue = [staleDeferred.promise, freshDeferred.promise];
    let callIndex = 0;
    const loader = vi.fn(() => queue[callIndex++]);

    const repo = new StaticCarRepository(loader);
    const staleCall = repo.list();
    repo.clearCache();
    const freshCall = repo.list();

    // Settle the invalidated load first while freshCall is still in flight.
    staleDeferred.resolve([makeCar({ id: "stale-car" })]);
    const staleResult = await staleCall;
    expect(staleResult.map((c) => c.id)).toEqual(["stale-car"]);

    // Must join freshCall rather than reading stale cachedCars or starting a 3rd load.
    const joinedCall = repo.list();
    expect(loader).toHaveBeenCalledTimes(2);

    freshDeferred.resolve([makeCar({ id: "fresh-car" })]);
    const [freshResult, joinedResult] = await Promise.all([
      freshCall,
      joinedCall,
    ]);
    expect(freshResult.map((c) => c.id)).toEqual(["fresh-car"]);
    expect(joinedResult).toBe(freshResult);
    expect((await repo.list()).map((c) => c.id)).toEqual(["fresh-car"]);
  });
});

describe("StaticCarRepository — payload validation", () => {
  it("skips isolated malformed records while returning valid listings", async () => {
    const validOne = makeCar({ id: "good-1" });
    const validTwo = makeCar({ id: "good-2", source: "bama" });
    const malformed = { id: "", priceToman: -10, broken: true };

    const repo = new StaticCarRepository(async () => [
      validOne,
      malformed,
      validTwo,
    ]);

    const cars = await repo.list();
    expect(Object.isFrozen(cars)).toBe(true);
    expect(cars.map((car) => car.id)).toEqual(["good-1", "good-2"]);
  });

  it("resolves an empty input array [] cleanly to a frozen empty array", async () => {
    const repo = new StaticCarRepository(async () => []);
    const cars = await repo.list();

    expect(cars).toEqual([]);
    expect(Object.isFrozen(cars)).toBe(true);
  });
});

describe("StaticCarRepository — error handling & retry eviction", () => {
  it("throws INVALID_PAYLOAD on non-array payloads and evicts for subsequent retry", async () => {
    let shouldFail = true;
    const loader = vi.fn(async () =>
      shouldFail ? { items: [] } : [makeCar({ id: "recovered-array" })],
    );
    const repo = new StaticCarRepository(loader);

    await expect(repo.list()).rejects.toMatchObject({
      name: "CarRepositoryError",
      code: "INVALID_PAYLOAD",
      message: "Car listings payload must be an array.",
    });

    shouldFail = false;
    const recovered = await repo.list();
    expect(recovered.map((c) => c.id)).toEqual(["recovered-array"]);
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it("throws INVALID_PAYLOAD when a non-empty array contains zero valid records", async () => {
    const repo = new StaticCarRepository(async () => [
      { id: "" },
      { nope: 42 },
    ]);

    let caught: unknown;
    try {
      await repo.list();
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(CarRepositoryError);
    expect((caught as CarRepositoryError).code).toBe("INVALID_PAYLOAD");
    expect((caught as CarRepositoryError).cause).toBeUndefined();
  });

  it("throws LOAD_FAILED preserving cause when loader rejects and succeeds on retry", async () => {
    const chunkError = new Error("ChunkLoadError: Loading chunk cars failed");
    let attempts = 0;
    const loader = vi.fn(async () => {
      attempts += 1;
      if (attempts === 1) {
        throw chunkError;
      }
      return [makeCar({ id: "car-after-retry" })];
    });

    const repo = new StaticCarRepository(loader);

    let caught: unknown;
    try {
      await repo.list();
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(CarRepositoryError);
    expect((caught as CarRepositoryError).code).toBe("LOAD_FAILED");
    expect((caught as CarRepositoryError).cause).toBe(chunkError);

    const cars = await repo.list();
    expect(cars.map((c) => c.id)).toEqual(["car-after-retry"]);
    expect(loader).toHaveBeenCalledTimes(2);
  });
});
