/**
 * Domain types shared by every team in the monorepo.
 *
 * The demo is built around the public Star Wars API (SWAPI).
 * Data flows:  SWAPI  ->  (etl: fetch + normalize + aggregate)
 *                      ->  swapi-dataset.json
 *                      ->  (api: serve)  ->  (frontend: render)
 */

/** Raw SWAPI "people" resource (only the fields we consume). */
export interface SwapiPerson {
  name: string;
  height: string;
  mass: string;
  gender: string;
  birth_year: string;
  homeworld: string;
  films: string[];
  species: string[];
  starships: string[];
  vehicles: string[];
  url: string;
}

/** Raw SWAPI "planets" resource (only the fields we consume). */
export interface SwapiPlanet {
  name: string;
  population: string;
  terrain: string;
  climate: string;
  diameter: string;
  residents: string[];
  films: string[];
  url: string;
}

/** Normalized character used everywhere downstream of the ETL. */
export interface Character {
  id: string;
  name: string;
  heightCm: number | null;
  massKg: number | null;
  gender: string;
  homeworldId: string | null;
  filmCount: number;
  starshipCount: number;
}

/** Normalized planet used everywhere downstream of the ETL. */
export interface Planet {
  id: string;
  name: string;
  population: number | null;
  terrain: string[];
  climate: string[];
}

/** Aggregate statistics computed by the ETL over the character set. */
export interface CharacterStats {
  totalCharacters: number;
  averageHeightCm: number | null;
  averageMassKg: number | null;
  tallest: { name: string; heightCm: number } | null;
  charactersByGender: Record<string, number>;
  charactersByHomeworld: { planetId: string; planetName: string; count: number }[];
}

/** The document the ETL writes and the API serves. */
export interface SwapiDataset {
  generatedAt: string;
  source: string;
  characters: Character[];
  planets: Planet[];
  stats: CharacterStats;
}
