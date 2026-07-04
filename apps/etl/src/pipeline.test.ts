import assert from "node:assert/strict";
import { test } from "node:test";

import { runPipeline } from "./pipeline.js";

test("runPipeline builds a dataset from bundled fixtures", async () => {
  const dataset = await runPipeline({
    baseUrl: "http://unused.local",
    useFixtures: true
  });

  assert.equal(dataset.source, "fixtures");
  assert.ok(dataset.characters.length >= 5);
  assert.ok(dataset.planets.length >= 3);

  const luke = dataset.characters.find((character) => character.name === "Luke Skywalker");
  assert.ok(luke);
  assert.equal(luke?.heightCm, 172);

  assert.equal(dataset.stats.totalCharacters, dataset.characters.length);
  assert.ok(dataset.stats.tallest);
  assert.ok(dataset.stats.charactersByHomeworld.length > 0);
});

test("runPipeline respects the limit option", async () => {
  const dataset = await runPipeline({
    baseUrl: "http://unused.local",
    useFixtures: true,
    limit: 2
  });

  assert.equal(dataset.characters.length, 2);
  assert.equal(dataset.stats.totalCharacters, 2);
});

test("runPipeline falls back to fixtures when live fetch fails", async () => {
  const failingFetch = (async () => {
    throw new Error("network down");
  }) as unknown as typeof fetch;

  const dataset = await runPipeline({
    baseUrl: "https://swapi.example",
    useFixtures: false,
    fetchImpl: failingFetch
  });

  assert.equal(dataset.source, "fixtures (fallback)");
  assert.ok(dataset.characters.length > 0);
});
