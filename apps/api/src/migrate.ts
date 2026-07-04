import { runMigrations } from "./migrations.js";

const state = runMigrations();

console.log(`[api] migrated to schema version ${state.version}`);
for (const [table, columns] of Object.entries(state.tables)) {
  console.log(`  - ${table} (${columns.join(", ")})`);
}
