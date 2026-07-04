import { useState } from "react";
import type { Character } from "@demo/shared";
import { formatCount } from "@demo/shared";
import {
  formatHeight,
  formatMass,
  sortCharactersByHeight,
  sortCharactersByName,
  sortCharactersByFilmCount,
} from "../lib/display";

interface CharacterTableProps {
  characters: Character[];
}

type SortKey = "name" | "height" | "films";

const SORT_LABELS: Record<SortKey, string> = {
  name: "Name",
  height: "Height",
  films: "Films",
};

const MAX_PIPS = 7;

function FilmPips({ count }: { count: number }) {
  return (
    <span className="film-pips" title={`${count} film${count !== 1 ? "s" : ""}`}>
      {Array.from({ length: Math.min(count, MAX_PIPS) }, (_, i) => (
        <span key={i} className="pip filled" />
      ))}
      {count > MAX_PIPS && (
        <span className="pip-count">+{count - MAX_PIPS}</span>
      )}
      {count === 0 && <span className="pip-count val-null">0</span>}
    </span>
  );
}

function GenderDot({ gender }: { gender: string }) {
  const cls =
    gender === "male"
      ? "gender-dot male"
      : gender === "female"
        ? "gender-dot female"
        : "gender-dot other";
  return <span className={cls} title={gender} />;
}

export function CharacterTable({ characters }: CharacterTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("name");

  const sorted =
    sortKey === "height"
      ? sortCharactersByHeight(characters)
      : sortKey === "films"
        ? sortCharactersByFilmCount(characters)
        : sortCharactersByName(characters);

  return (
    <section className="characters-section">
      <div className="section-header">
        <h2>Characters</h2>
        <span className="badge">{formatCount(characters.length)}</span>
      </div>

      <div className="table-toolbar">
        <span className="sort-label">Sort by</span>
        {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
          <button
            key={key}
            className={`sort-btn${sortKey === key ? " active" : ""}`}
            onClick={() => setSortKey(key)}
          >
            {SORT_LABELS[key]}
          </button>
        ))}
      </div>

      <div className="table-wrap">
        <table className="char-table">
          <thead>
            <tr>
              <th>Name</th>
              <th className="right">Height</th>
              <th className="right">Mass</th>
              <th>Gender</th>
              <th className="right">Films</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((char) => (
              <tr key={char.id}>
                <td className="char-name">{char.name}</td>
                <td className="right">
                  {char.heightCm !== null ? (
                    formatHeight(char.heightCm)
                  ) : (
                    <span className="val-null">—</span>
                  )}
                </td>
                <td className="right">
                  {char.massKg !== null ? (
                    formatMass(char.massKg)
                  ) : (
                    <span className="val-null">—</span>
                  )}
                </td>
                <td>
                  <span className="char-gender">
                    <GenderDot gender={char.gender} />
                    {char.gender}
                  </span>
                </td>
                <td className="right">
                  <FilmPips count={char.filmCount} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
