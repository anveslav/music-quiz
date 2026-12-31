/** Shape of src/data/songs.json. */
export interface Song {
  id: number | string;
  title: string;
  artist: string;
  youtubeUrl: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  songs: Song[];
}

export interface Clip {
  videoId: string;
  /** Seconds from the beginning of the video. */
  start: number;
  /** Clip length in seconds. */
  duration: number;
}

export type Level = 'bronze' | 'silver' | 'gold';

/** A song placed on the board. */
export interface BoardSong {
  /** Position-based, so it stays unique even if ids in songs.json repeat. */
  key: string;
  number: number;
  points: number;
  level: Level;
  title: string;
  artist: string;
  categoryName: string;
  categoryIcon: string;
  /** null when the link in songs.json can't be parsed. */
  clip: Clip | null;
}

export interface BoardCategory {
  id: string;
  name: string;
  icon: string;
  songs: BoardSong[];
}

export type TeamIndex = 0 | 1;
export type Outcome = 'correct' | 'incorrect' | 'skipped';

export type SurpriseKind = 'blitz' | 'hint' | 'double' | 'grinch';

export interface Turn {
  songKey: string;
  team: TeamIndex;
  outcome: Outcome | 'blitz';
  /** Songs guessed in a blitz. */
  guessed?: number;
}

/** A song together with the team that did something on it. */
export interface SongMark {
  songKey: string;
  team: TeamIndex;
}

export interface BlitzSong {
  title: string;
  artist: string;
  clip: Clip;
}
