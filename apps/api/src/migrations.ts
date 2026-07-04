/**
 * A deliberately tiny, fake "migration" runner.
 *
 * There is no real database in this demo; migrations mutate an in-memory
 * schema object. It exists so the monorepo has a realistic `test:migrations`
 * task kind that the org-memory task scripts can target.
 */

export interface SchemaState {
  version: number;
  tables: Record<string, string[]>;
}

export interface Migration {
  id: number;
  name: string;
  up: (state: SchemaState) => SchemaState;
}

export const migrations: Migration[] = [
  {
    id: 1,
    name: "create_characters",
    up: (state) => ({
      ...state,
      tables: {
        ...state.tables,
        characters: ["id", "name", "height_cm", "mass_kg", "gender", "homeworld_id"]
      }
    })
  },
  {
    id: 2,
    name: "create_planets",
    up: (state) => ({
      ...state,
      tables: {
        ...state.tables,
        planets: ["id", "name", "population", "terrain", "climate"]
      }
    })
  },
  {
    id: 3,
    name: "add_character_film_count",
    up: (state) => ({
      ...state,
      tables: {
        ...state.tables,
        characters: [...(state.tables.characters ?? []), "film_count"]
      }
    })
  }
];

export function emptySchema(): SchemaState {
  return { version: 0, tables: {} };
}

/** Apply every migration with an id greater than the current version. */
export function runMigrations(
  from: SchemaState = emptySchema(),
  all: Migration[] = migrations
): SchemaState {
  const ordered = [...all].sort((a, b) => a.id - b.id);
  let state = from;

  for (const migration of ordered) {
    if (migration.id <= state.version) {
      continue;
    }
    state = migration.up(state);
    state = { ...state, version: migration.id };
  }

  return state;
}
