import type { BoardCategory, Category, Level } from '../types/index.ts';
import { parseClip } from './youtube.ts';

export const SONGS_PER_CATEGORY = 9;

export const LEVELS: { level: Level; label: string; songs: string; points: number }[] = [
  { level: 'bronze', label: 'Bronze', songs: '1–3', points: 100 },
  { level: 'silver', label: 'Silver', songs: '4–6', points: 200 },
  { level: 'gold', label: 'Gold', songs: '7–9', points: 300 },
];

export function buildCatalog(categories: Category[]): BoardCategory[] {
  return categories.map((category, column) => ({
    id: category.id,
    name: category.name,
    icon: category.icon,
    songs: category.songs.slice(0, SONGS_PER_CATEGORY).map((song, index) => {
      const { level, points } = LEVELS[Math.floor(index / 3)];
      return {
        key: `${column}-${index}`,
        number: index + 1,
        points,
        level,
        title: song.title,
        artist: song.artist,
        categoryName: category.name,
        categoryIcon: category.icon,
        clip: parseClip(song.youtubeUrl),
      };
    }),
  }));
}

/** Changes whenever the songs change, so an old saved game is never applied to a new song list. */
export function catalogFingerprint(catalog: BoardCategory[]): string {
  const text = JSON.stringify(
    catalog.map((c) => [c.name, c.songs.map((s) => [s.artist, s.title])]),
  );
  let hash = 5381;
  for (let i = 0; i < text.length; i++) hash = ((hash * 33) ^ text.charCodeAt(i)) >>> 0;
  return hash.toString(36);
}
