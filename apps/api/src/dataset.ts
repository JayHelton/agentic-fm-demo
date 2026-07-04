import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { runPipeline } from "@demo/etl";
import type { SwapiDataset } from "@demo/shared";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

function datasetPath(): string {
  return process.env.DATA_FILE ?? join(REPO_ROOT, "data", "swapi-dataset.json");
}

/**
 * Load the dataset the API serves.
 *
 * Prefers the file produced by the ETL. When that file is missing
 * (fresh checkout, CI, first boot) it transparently runs the ETL
 * pipeline in fixtures mode so the API always has something to serve.
 */
export async function loadDataset(): Promise<SwapiDataset> {
  const path = datasetPath();
  try {
    const raw = await readFile(path, "utf-8");
    return JSON.parse(raw) as SwapiDataset;
  } catch {
    console.warn(
      `[api] no dataset at ${path}; generating in-memory from ETL fixtures.`
    );
    return runPipeline({ baseUrl: "https://swapi.info/api", useFixtures: true });
  }
}
