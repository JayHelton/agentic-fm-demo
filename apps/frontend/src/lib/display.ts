import { formatCount, formatShare } from "@demo/shared";
import type { Character, CharacterStats } from "@demo/shared";

/** Format a height value in cm for display (e.g. 172 -> "172 cm"). */
export function formatHeight(heightCm: number | null): string {
  if (heightCm === null) return "Unknown";
  return `${heightCm} cm`;
}

/** Format a mass value in kg for display (e.g. 77 -> "77 kg"). */
export function formatMass(massKg: number | null): string {
  if (massKg === null) return "Unknown";
  return `${massKg} kg`;
}

/** Sort characters by height descending; nulls go to the end. */
export function sortCharactersByHeight(characters: Character[]): Character[] {
  return [...characters].sort((a, b) => {
    if (a.heightCm === null && b.heightCm === null) return 0;
    if (a.heightCm === null) return 1;
    if (b.heightCm === null) return -1;
    return b.heightCm - a.heightCm;
  });
}

/** Sort characters alphabetically by name. */
export function sortCharactersByName(characters: Character[]): Character[] {
  return [...characters].sort((a, b) => a.name.localeCompare(b.name));
}

/** Sort characters by film count descending. */
export function sortCharactersByFilmCount(characters: Character[]): Character[] {
  return [...characters].sort((a, b) => b.filmCount - a.filmCount);
}

/** Format average height from stats for display. */
export function formatAverageHeight(stats: CharacterStats): string {
  if (stats.averageHeightCm === null) return "N/A";
  return `${Math.round(stats.averageHeightCm)} cm`;
}

/** Format average mass from stats for display. */
export function formatAverageMass(stats: CharacterStats): string {
  if (stats.averageMassKg === null) return "N/A";
  return `${Math.round(stats.averageMassKg)} kg`;
}

/** Format a gender entry with count and percentage. */
export function formatGenderEntry(
  gender: string,
  count: number,
  total: number
): string {
  const label = gender.charAt(0).toUpperCase() + gender.slice(1);
  return `${label}: ${formatCount(count)} (${formatShare(count, total)})`;
}

/** Returns the top N homeworlds by character count. */
export function topHomeworlds(
  stats: CharacterStats,
  n: number = 5
): { planetName: string; count: number; share: string }[] {
  return stats.charactersByHomeworld
    .slice()
    .sort((a, b) => b.count - a.count)
    .slice(0, n)
    .map((entry) => ({
      planetName: entry.planetName,
      count: entry.count,
      share: formatShare(entry.count, stats.totalCharacters),
    }));
}
