import type {
  Character,
  CharacterStats,
  Planet,
  SwapiPerson,
  SwapiPlanet
} from "./types.js";

/**
 * Extract a stable id from a SWAPI resource URL.
 * e.g. "https://swapi.info/api/people/1/" -> "1"
 */
export function idFromUrl(url: string): string | null {
  const match = /\/(\d+)\/?$/.exec(url);
  return match ? match[1] : null;
}

/**
 * Parse a SWAPI numeric string into a number.
 * SWAPI uses "unknown"/"n/a" for missing values and comma grouping
 * for large numbers (e.g. "1,000,000,000,000").
 */
export function parseNumeric(value: string | undefined): number | null {
  if (!value) {
    return null;
  }
  const cleaned = value.replace(/,/g, "").trim().toLowerCase();
  if (cleaned === "" || cleaned === "unknown" || cleaned === "n/a" || cleaned === "none") {
    return null;
  }
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Split a SWAPI comma-separated attribute (e.g. terrain, climate) into a list. */
export function splitList(value: string | undefined): string[] {
  if (!value) {
    return [];
  }
  return value
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.length > 0 && part.toLowerCase() !== "unknown");
}

/** Type guard for a minimally usable SWAPI person. */
export function isSwapiPerson(value: unknown): value is SwapiPerson {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const person = value as Record<string, unknown>;
  return typeof person.name === "string" && typeof person.url === "string";
}

/** Type guard for a minimally usable SWAPI planet. */
export function isSwapiPlanet(value: unknown): value is SwapiPlanet {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const planet = value as Record<string, unknown>;
  return typeof planet.name === "string" && typeof planet.url === "string";
}

/** Normalize a raw SWAPI person into our Character shape. */
export function normalizePerson(person: SwapiPerson): Character {
  return {
    id: idFromUrl(person.url) ?? person.name,
    name: person.name,
    heightCm: parseNumeric(person.height),
    massKg: parseNumeric(person.mass),
    gender: person.gender || "unknown",
    homeworldId: person.homeworld ? idFromUrl(person.homeworld) : null,
    filmCount: Array.isArray(person.films) ? person.films.length : 0,
    starshipCount: Array.isArray(person.starships) ? person.starships.length : 0
  };
}

/** Normalize a raw SWAPI planet into our Planet shape. */
export function normalizePlanet(planet: SwapiPlanet): Planet {
  return {
    id: idFromUrl(planet.url) ?? planet.name,
    name: planet.name,
    population: parseNumeric(planet.population),
    terrain: splitList(planet.terrain),
    climate: splitList(planet.climate)
  };
}

function average(values: number[]): number | null {
  if (values.length === 0) {
    return null;
  }
  const sum = values.reduce((acc, value) => acc + value, 0);
  return Math.round((sum / values.length) * 10) / 10;
}

/** Compute aggregate statistics across a set of normalized characters. */
export function computeStats(
  characters: readonly Character[],
  planets: readonly Planet[] = []
): CharacterStats {
  const planetNames = new Map(planets.map((planet) => [planet.id, planet.name]));

  const heights = characters
    .map((character) => character.heightCm)
    .filter((height): height is number => height !== null);
  const masses = characters
    .map((character) => character.massKg)
    .filter((mass): mass is number => mass !== null);

  const charactersByGender: Record<string, number> = {};
  const homeworldCounts = new Map<string, number>();
  let tallest: CharacterStats["tallest"] = null;

  for (const character of characters) {
    charactersByGender[character.gender] =
      (charactersByGender[character.gender] ?? 0) + 1;

    if (character.homeworldId) {
      homeworldCounts.set(
        character.homeworldId,
        (homeworldCounts.get(character.homeworldId) ?? 0) + 1
      );
    }

    if (
      character.heightCm !== null &&
      (tallest === null || character.heightCm > tallest.heightCm)
    ) {
      tallest = { name: character.name, heightCm: character.heightCm };
    }
  }

  const charactersByHomeworld = [...homeworldCounts.entries()]
    .map(([planetId, count]) => ({
      planetId,
      planetName: planetNames.get(planetId) ?? `planet:${planetId}`,
      count
    }))
    .sort((a, b) => b.count - a.count || a.planetName.localeCompare(b.planetName));

  return {
    totalCharacters: characters.length,
    averageHeightCm: average(heights),
    averageMassKg: average(masses),
    tallest,
    charactersByGender,
    charactersByHomeworld
  };
}
