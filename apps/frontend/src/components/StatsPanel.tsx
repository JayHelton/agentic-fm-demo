import type { CharacterStats } from "@demo/shared";
import { formatCount, formatShare } from "@demo/shared";
import {
  formatAverageHeight,
  formatAverageMass,
  topHomeworlds,
} from "../lib/display";

interface StatsPanelProps {
  stats: CharacterStats;
}

const GENDER_COLORS: Record<string, string> = {
  male: "male",
  female: "female",
};

function genderColorClass(gender: string): string {
  return GENDER_COLORS[gender] ?? "other";
}

export function StatsPanel({ stats }: StatsPanelProps) {
  const homeworlds = topHomeworlds(stats, 6);
  const maxHwCount = homeworlds[0]?.count ?? 1;

  const sortedGenders = Object.entries(stats.charactersByGender).sort(
    ([, a], [, b]) => b - a
  );

  return (
    <section className="stats-section">
      <div className="section-header">
        <h2>Overview</h2>
        <span className="badge">{formatCount(stats.totalCharacters)} characters</span>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Characters</div>
          <div className="stat-value">{formatCount(stats.totalCharacters)}</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Avg Height</div>
          <div className="stat-value">{formatAverageHeight(stats)}</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Avg Mass</div>
          <div className="stat-value">{formatAverageMass(stats)}</div>
        </div>

        {stats.tallest && (
          <div className="stat-card">
            <div className="stat-label">Tallest</div>
            <div className="stat-value gold">{stats.tallest.heightCm} cm</div>
            <div className="stat-sub">{stats.tallest.name}</div>
          </div>
        )}
      </div>

      <div className="detail-panels">
        <div className="detail-panel">
          <h3>Characters by Gender</h3>
          <ul className="gender-list">
            {sortedGenders.map(([gender, count]) => (
              <li key={gender}>
                <span className={`gender-dot ${genderColorClass(gender)}`} />
                <span className="gender-name">{gender}</span>
                <span className="gender-count">{formatCount(count)}</span>
                <span className="gender-share">
                  {formatShare(count, stats.totalCharacters)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="detail-panel">
          <h3>Top Homeworlds</h3>
          <ul className="homeworld-list">
            {homeworlds.map((hw) => (
              <li key={hw.planetName}>
                <span className="hw-name">{hw.planetName}</span>
                <span className="hw-bar-wrap">
                  <span
                    className="hw-bar"
                    style={{ width: `${(hw.count / maxHwCount) * 100}%` }}
                  />
                </span>
                <span className="hw-count">{hw.count}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
