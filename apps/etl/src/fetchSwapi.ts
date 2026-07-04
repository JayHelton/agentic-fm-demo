import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const FIXTURES_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "fixtures");

export interface FetchOptions {
  baseUrl: string;
  useFixtures: boolean;
  /** Injectable fetch implementation, mainly for tests. */
  fetchImpl?: typeof fetch;
}

async function loadFixture<T>(resource: string): Promise<T[]> {
  const raw = await readFile(join(FIXTURES_DIR, `${resource}.json`), "utf-8");
  return JSON.parse(raw) as T[];
}

/**
 * Fetch every item of a SWAPI resource.
 *
 * Handles both response shapes seen in the wild:
 *  - swapi.info returns a bare array
 *  - swapi.dev returns { results: [...], next: url | null }
 */
async function fetchAll<T>(
  resource: string,
  options: FetchOptions
): Promise<T[]> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const items: T[] = [];
  let url: string | null = `${options.baseUrl.replace(/\/$/, "")}/${resource}`;

  while (url) {
    const response = await fetchImpl(url);
    if (!response.ok) {
      throw new Error(`SWAPI request failed (${response.status}) for ${url}`);
    }
    const body = (await response.json()) as unknown;

    if (Array.isArray(body)) {
      items.push(...(body as T[]));
      url = null;
    } else {
      const page = body as { results?: T[]; next?: string | null };
      items.push(...(page.results ?? []));
      url = page.next ?? null;
    }
  }

  return items;
}

/**
 * Load a SWAPI resource, falling back to bundled fixtures when offline
 * or when fixtures are explicitly requested. This keeps the pipeline
 * deterministic and runnable in CI without network access.
 */
export async function loadResource<T>(
  resource: "people" | "planets",
  options: FetchOptions
): Promise<{ items: T[]; source: string }> {
  if (options.useFixtures) {
    return { items: await loadFixture<T>(resource), source: "fixtures" };
  }

  try {
    const items = await fetchAll<T>(resource, options);
    return { items, source: options.baseUrl };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    console.warn(
      `[etl] live SWAPI fetch for "${resource}" failed (${reason}); using bundled fixtures.`
    );
    return { items: await loadFixture<T>(resource), source: "fixtures (fallback)" };
  }
}
