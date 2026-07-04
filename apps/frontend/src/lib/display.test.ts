import { describe, it } from "node:test";
import assert from "node:assert/strict";

import type { Character, CharacterStats } from "@demo/shared";
import {
  formatHeight,
  formatMass,
  sortCharactersByHeight,
  sortCharactersByName,
  sortCharactersByFilmCount,
  formatAverageHeight,
  formatAverageMass,
  formatGenderEntry,
  topHomeworlds,
} from "./display";

const makeChar = (overrides: Partial<Character> = {}): Character => ({
  id: "1",
  name: "Test",
  heightCm: 170,
  massKg: 75,
  gender: "male",
  homeworldId: "1",
  filmCount: 3,
  starshipCount: 0,
  ...overrides,
});

const baseStats: CharacterStats = {
  totalCharacters: 10,
  averageHeightCm: 175.4,
  averageMassKg: 82.1,
  tallest: { name: "Yarael Poof", heightCm: 264 },
  charactersByGender: { male: 6, female: 3, "n/a": 1 },
  charactersByHomeworld: [
    { planetId: "1", planetName: "Tatooine", count: 4 },
    { planetId: "2", planetName: "Naboo", count: 3 },
    { planetId: "3", planetName: "Alderaan", count: 2 },
    { planetId: "4", planetName: "Stewjon", count: 1 },
  ],
};

describe("formatHeight", () => {
  it("formats a numeric height", () => {
    assert.equal(formatHeight(172), "172 cm");
  });

  it("returns Unknown for null", () => {
    assert.equal(formatHeight(null), "Unknown");
  });
});

describe("formatMass", () => {
  it("formats a numeric mass", () => {
    assert.equal(formatMass(77), "77 kg");
  });

  it("returns Unknown for null", () => {
    assert.equal(formatMass(null), "Unknown");
  });
});

describe("sortCharactersByHeight", () => {
  it("sorts tallest first", () => {
    const chars = [
      makeChar({ id: "1", heightCm: 150 }),
      makeChar({ id: "2", heightCm: 200 }),
      makeChar({ id: "3", heightCm: 180 }),
    ];
    const sorted = sortCharactersByHeight(chars);
    assert.deepEqual(
      sorted.map((c) => c.heightCm),
      [200, 180, 150]
    );
  });

  it("places null heights at the end", () => {
    const chars = [
      makeChar({ id: "1", heightCm: null }),
      makeChar({ id: "2", heightCm: 180 }),
    ];
    const sorted = sortCharactersByHeight(chars);
    assert.equal(sorted[0].heightCm, 180);
    assert.equal(sorted[1].heightCm, null);
  });

  it("does not mutate the original array", () => {
    const chars = [makeChar({ id: "1", heightCm: 100 }), makeChar({ id: "2", heightCm: 200 })];
    const original = [...chars];
    sortCharactersByHeight(chars);
    assert.deepEqual(chars, original);
  });
});

describe("sortCharactersByName", () => {
  it("sorts alphabetically", () => {
    const chars = [
      makeChar({ id: "1", name: "Yoda" }),
      makeChar({ id: "2", name: "Anakin" }),
      makeChar({ id: "3", name: "Luke" }),
    ];
    const sorted = sortCharactersByName(chars);
    assert.deepEqual(
      sorted.map((c) => c.name),
      ["Anakin", "Luke", "Yoda"]
    );
  });
});

describe("sortCharactersByFilmCount", () => {
  it("sorts most appearances first", () => {
    const chars = [
      makeChar({ id: "1", filmCount: 2 }),
      makeChar({ id: "2", filmCount: 6 }),
      makeChar({ id: "3", filmCount: 4 }),
    ];
    const sorted = sortCharactersByFilmCount(chars);
    assert.deepEqual(
      sorted.map((c) => c.filmCount),
      [6, 4, 2]
    );
  });
});

describe("formatAverageHeight", () => {
  it("rounds and appends cm", () => {
    assert.equal(formatAverageHeight(baseStats), "175 cm");
  });

  it("returns N/A when null", () => {
    assert.equal(formatAverageHeight({ ...baseStats, averageHeightCm: null }), "N/A");
  });
});

describe("formatAverageMass", () => {
  it("rounds and appends kg", () => {
    assert.equal(formatAverageMass(baseStats), "82 kg");
  });

  it("returns N/A when null", () => {
    assert.equal(formatAverageMass({ ...baseStats, averageMassKg: null }), "N/A");
  });
});

describe("formatGenderEntry", () => {
  it("capitalises gender and includes share", () => {
    assert.equal(formatGenderEntry("male", 6, 10), "Male: 6 (60%)");
  });

  it("handles n/a gender label", () => {
    assert.equal(formatGenderEntry("n/a", 1, 10), "N/a: 1 (10%)");
  });
});

describe("topHomeworlds", () => {
  it("returns at most N entries sorted by count descending", () => {
    const top = topHomeworlds(baseStats, 3);
    assert.equal(top.length, 3);
    assert.equal(top[0].planetName, "Tatooine");
    assert.equal(top[1].planetName, "Naboo");
    assert.equal(top[2].planetName, "Alderaan");
  });

  it("includes share percentage", () => {
    const top = topHomeworlds(baseStats, 1);
    assert.equal(top[0].share, "40%");
  });

  it("does not mutate the original stats array", () => {
    const original = [...baseStats.charactersByHomeworld];
    topHomeworlds(baseStats, 2);
    assert.deepEqual(baseStats.charactersByHomeworld, original);
  });
});
