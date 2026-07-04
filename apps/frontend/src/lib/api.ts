import type { Character, CharacterStats, Planet } from "@demo/shared";

/**
 * Build a full URL from a path, allowing an explicit base override.
 * When base is "" the path is returned as-is (relative URL; works via Vite
 * proxy in dev). The default base reads VITE_API_URL at call time so that
 * this function can be imported and exercised in the Node.js test runner
 * without touching import.meta.env at module-load time.
 */
export function buildUrl(path: string, base?: string): string {
  const resolvedBase = base ?? getBaseUrl();
  if (resolvedBase === "") {
    return path;
  }
  const origin = resolvedBase.endsWith("/")
    ? resolvedBase.slice(0, -1)
    : resolvedBase;
  const pathname = path.startsWith("/") ? path : `/${path}`;
  return `${origin}${pathname}`;
}

/** Read VITE_API_URL at call time so tests can import this module safely. */
function getBaseUrl(): string {
  const val = import.meta.env.VITE_API_URL;
  return typeof val === "string" ? val : "";
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(buildUrl(path));
  if (!res.ok) {
    throw new Error(
      `API request failed: ${res.status} ${res.statusText} (${path})`
    );
  }
  return res.json() as Promise<T>;
}

export function fetchCharacters(): Promise<Character[]> {
  return get<Character[]>("/api/characters");
}

export function fetchPlanets(): Promise<Planet[]> {
  return get<Planet[]>("/api/planets");
}

export function fetchStats(): Promise<CharacterStats> {
  return get<CharacterStats>("/api/stats");
}
