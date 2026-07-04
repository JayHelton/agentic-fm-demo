import {
  computeStats,
  isSwapiPerson,
  isSwapiPlanet,
  normalizePerson,
  normalizePlanet,
  type SwapiDataset,
  type SwapiPerson,
  type SwapiPlanet
} from "@demo/shared";

import { loadResource, type FetchOptions } from "./fetchSwapi.js";

export interface PipelineOptions extends FetchOptions {
  /** Optional cap on characters to keep the demo dataset small. */
  limit?: number;
}

/** Run the full extract -> transform -> aggregate pipeline. */
export async function runPipeline(options: PipelineOptions): Promise<SwapiDataset> {
  const [peopleResult, planetsResult] = await Promise.all([
    loadResource<SwapiPerson>("people", options),
    loadResource<SwapiPlanet>("planets", options)
  ]);

  const rawPeople = options.limit
    ? peopleResult.items.slice(0, options.limit)
    : peopleResult.items;

  const characters = rawPeople
    .filter(isSwapiPerson)
    .map(normalizePerson);

  const planets = planetsResult.items
    .filter(isSwapiPlanet)
    .map(normalizePlanet);

  const stats = computeStats(characters, planets);

  return {
    generatedAt: new Date().toISOString(),
    source: peopleResult.source,
    characters,
    planets,
    stats
  };
}
