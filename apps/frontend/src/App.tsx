import { useEffect, useState } from "react";
import type { Character, CharacterStats } from "@demo/shared";
import { fetchCharacters, fetchStats } from "./lib/api";
import { StatsPanel } from "./components/StatsPanel";
import { CharacterTable } from "./components/CharacterTable";

type LoadState =
  | { phase: "loading" }
  | { phase: "error"; message: string }
  | { phase: "ready"; characters: Character[]; stats: CharacterStats };

export function App() {
  const [state, setState] = useState<LoadState>({ phase: "loading" });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [characters, stats] = await Promise.all([
          fetchCharacters(),
          fetchStats(),
        ]);
        if (!cancelled) {
          setState({ phase: "ready", characters, stats });
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error ? err.message : "An unknown error occurred.";
          setState({ phase: "error", message });
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <span className="logo-icon" role="img" aria-label="Star Wars">
          ✦
        </span>
        <h1>SWAPI Dashboard</h1>
        <span className="subtitle">Star Wars Universe · Data Explorer</span>
      </header>

      <main className="app-main">
        {state.phase === "loading" && (
          <div className="state-overlay">
            <div className="spinner" role="status" aria-label="Loading" />
            <p>Loading Star Wars data…</p>
          </div>
        )}

        {state.phase === "error" && (
          <div className="state-overlay">
            <div className="error-box">
              <div className="error-title">Failed to load data</div>
              <div className="error-detail">{state.message}</div>
            </div>
          </div>
        )}

        {state.phase === "ready" && (
          <>
            <StatsPanel stats={state.stats} />
            <CharacterTable characters={state.characters} />
          </>
        )}
      </main>
    </div>
  );
}
