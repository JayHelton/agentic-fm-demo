# `.memories/.local/`

Local MemU runtime state and caches: the in-memory/SQLite index, embeddings
cache, and any local database files.

**Machine-local and gitignored.** Safe to delete; it is rebuilt from
`.memories/approved/` on the next `memory_cli.py init`. Never commit anything
here except this README, and never treat it as the source of truth.
