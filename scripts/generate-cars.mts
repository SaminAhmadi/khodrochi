import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { carSchema } from "../src/lib/schemas/car.schema.ts";
import { CARS_GENERATOR_CONFIG } from "./cars.config.ts";
import { generateCarsDataset } from "./generateCars.ts";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = path.resolve(SCRIPT_DIR, "../src/data/cars.json");

async function main(): Promise<void> {
  const generatedCars = generateCarsDataset(CARS_GENERATOR_CONFIG);
  const validatedCars = generatedCars.map((car) => carSchema.parse(car));
  const payload = `${JSON.stringify(validatedCars, null, 2)}\n`;

  await mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, payload, "utf8");
  process.stdout.write(
    `Wrote ${validatedCars.length} schema-validated listings to src/data/cars.json\n`,
  );
}

main().catch((error: unknown) => {
  const detail =
    error instanceof Error ? (error.stack ?? error.message) : String(error);
  process.stderr.write(`Failed to generate src/data/cars.json: ${detail}\n`);
  process.exitCode = 1;
});
