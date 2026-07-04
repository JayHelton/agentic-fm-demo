import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";

import { runPipeline } from "@demo/etl";
import type { Character, CharacterStats, SwapiDataset } from "@demo/shared";

import { createApp } from "./app.js";

let baseUrl = "";
let server: ReturnType<ReturnType<typeof createApp>["listen"]>;
let dataset: SwapiDataset;

before(async () => {
  dataset = await runPipeline({ baseUrl: "http://unused.local", useFixtures: true });
  const app = createApp(dataset);
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => resolve());
  });
  const { port } = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

test("GET /api/health reports ok", async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  const body = (await response.json()) as { status: string };
  assert.equal(body.status, "ok");
});

test("GET /api/characters returns the full list", async () => {
  const response = await fetch(`${baseUrl}/api/characters`);
  assert.equal(response.status, 200);
  const body = (await response.json()) as Character[];
  assert.equal(body.length, dataset.characters.length);
});

test("GET /api/characters/:id returns one character", async () => {
  const response = await fetch(`${baseUrl}/api/characters/1`);
  assert.equal(response.status, 200);
  const body = (await response.json()) as Character;
  assert.equal(body.name, "Luke Skywalker");
});

test("GET /api/characters/:id 404s for unknown ids", async () => {
  const response = await fetch(`${baseUrl}/api/characters/does-not-exist`);
  assert.equal(response.status, 404);
});

test("GET /api/stats returns aggregates", async () => {
  const response = await fetch(`${baseUrl}/api/stats`);
  assert.equal(response.status, 200);
  const body = (await response.json()) as CharacterStats;
  assert.equal(body.totalCharacters, dataset.characters.length);
});
