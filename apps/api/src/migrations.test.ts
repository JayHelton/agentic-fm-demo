import assert from "node:assert/strict";
import { test } from "node:test";

import { emptySchema, migrations, runMigrations } from "./migrations.js";

test("runMigrations applies every migration from an empty schema", () => {
  const state = runMigrations();
  assert.equal(state.version, 3);
  assert.ok(state.tables.characters);
  assert.ok(state.tables.planets);
  assert.ok(state.tables.characters.includes("film_count"));
});

test("runMigrations is idempotent when already up to date", () => {
  const once = runMigrations();
  const twice = runMigrations(once);
  assert.deepEqual(once, twice);
});

test("runMigrations only applies newer migrations", () => {
  const partial = runMigrations(emptySchema(), migrations.slice(0, 1));
  assert.equal(partial.version, 1);
  assert.ok(partial.tables.characters);
  assert.equal(partial.tables.planets, undefined);

  const finished = runMigrations(partial);
  assert.equal(finished.version, 3);
  assert.ok(finished.tables.planets);
});
