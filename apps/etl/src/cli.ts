import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { runPipeline } from "./pipeline.js";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

function parseArgs(argv: string[]): {
  useFixtures: boolean;
  baseUrl: string;
  outFile: string;
  limit?: number;
} {
  const args = new Set(argv);
  const getValue = (flag: string): string | undefined => {
    const index = argv.indexOf(flag);
    return index >= 0 ? argv[index + 1] : undefined;
  };

  const limitRaw = getValue("--limit") ?? process.env.ETL_LIMIT;
  const limit = limitRaw ? Number(limitRaw) : undefined;

  return {
    useFixtures: args.has("--fixtures") || process.env.SWAPI_FIXTURES === "1",
    baseUrl: getValue("--base-url") ?? process.env.SWAPI_BASE_URL ?? "https://swapi.info/api",
    outFile:
      getValue("--out") ??
      process.env.ETL_OUT_FILE ??
      join(REPO_ROOT, "data", "swapi-dataset.json"),
    limit: limit && Number.isFinite(limit) ? limit : undefined
  };
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));

  console.log(
    `[etl] extracting SWAPI data (fixtures=${options.useFixtures}, base=${options.baseUrl})`
  );

  const dataset = await runPipeline({
    baseUrl: options.baseUrl,
    useFixtures: options.useFixtures,
    limit: options.limit
  });

  await mkdir(dirname(options.outFile), { recursive: true });
  await writeFile(options.outFile, `${JSON.stringify(dataset, null, 2)}\n`, "utf-8");

  console.log(
    `[etl] wrote ${dataset.characters.length} characters and ` +
      `${dataset.planets.length} planets (source=${dataset.source})`
  );
  console.log(`[etl] output: ${options.outFile}`);
}

main().catch((error) => {
  console.error("[etl] pipeline failed:", error);
  process.exitCode = 1;
});
