import assert from "node:assert/strict";
import { test } from "node:test";

import {
  computeStats,
  idFromUrl,
  normalizePerson,
  normalizePlanet,
  parseNumeric,
  splitList
} from "./transform.js";
import type { SwapiPerson, SwapiPlanet } from "./types.js";

const luke: SwapiPerson = {
  name: "Luke Skywalker",
  height: "172",
  mass: "77",
  gender: "male",
  birth_year: "19BBY",
  homeworld: "https://swapi.info/api/planets/1",
  films: ["a", "b", "c"],
  species: [],
  starships: ["x", "y"],
  vehicles: [],
  url: "https://swapi.info/api/people/1"
};

const leia: SwapiPerson = {
  ...luke,
  name: "Leia Organa",
  height: "150",
  mass: "49",
  gender: "female",
  films: ["a", "b"],
  starships: [],
  url: "https://swapi.info/api/people/5"
};

const tatooine: SwapiPlanet = {
  name: "Tatooine",
  population: "200,000",
  terrain: "desert, mountains",
  climate: "arid",
  diameter: "10465",
  residents: [],
  films: [],
  url: "https://swapi.info/api/planets/1"
};

test("idFromUrl extracts the trailing numeric id", () => {
  assert.equal(idFromUrl("https://swapi.info/api/people/1/"), "1");
  assert.equal(idFromUrl("https://swapi.info/api/people/42"), "42");
  assert.equal(idFromUrl("not-a-url"), null);
});

test("parseNumeric handles commas and unknowns", () => {
  assert.equal(parseNumeric("172"), 172);
  assert.equal(parseNumeric("1,000,000"), 1_000_000);
  assert.equal(parseNumeric("unknown"), null);
  assert.equal(parseNumeric("n/a"), null);
  assert.equal(parseNumeric(undefined), null);
});

test("splitList drops empty and unknown parts", () => {
  assert.deepEqual(splitList("desert, mountains"), ["desert", "mountains"]);
  assert.deepEqual(splitList("unknown"), []);
  assert.deepEqual(splitList(undefined), []);
});

test("normalizePerson maps SWAPI fields to Character", () => {
  const character = normalizePerson(luke);
  assert.equal(character.id, "1");
  assert.equal(character.heightCm, 172);
  assert.equal(character.massKg, 77);
  assert.equal(character.homeworldId, "1");
  assert.equal(character.filmCount, 3);
  assert.equal(character.starshipCount, 2);
});

test("normalizePlanet parses population and lists", () => {
  const planet = normalizePlanet(tatooine);
  assert.equal(planet.id, "1");
  assert.equal(planet.population, 200_000);
  assert.deepEqual(planet.terrain, ["desert", "mountains"]);
});

test("computeStats aggregates characters", () => {
  const characters = [normalizePerson(luke), normalizePerson(leia)];
  const planets = [normalizePlanet(tatooine)];
  const stats = computeStats(characters, planets);

  assert.equal(stats.totalCharacters, 2);
  assert.equal(stats.averageHeightCm, 161);
  assert.equal(stats.averageMassKg, 63);
  assert.deepEqual(stats.tallest, { name: "Luke Skywalker", heightCm: 172 });
  assert.deepEqual(stats.charactersByGender, { male: 1, female: 1 });
  assert.equal(stats.charactersByHomeworld[0].planetName, "Tatooine");
  assert.equal(stats.charactersByHomeworld[0].count, 2);
});
