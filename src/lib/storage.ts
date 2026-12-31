import { DEFAULT_NAMES, newGame, type GameState } from './game.ts';
import { dealSurprises, SURPRISE_INFO, type Surprises } from './surprises.ts';

const STORAGE_KEY = 'musoquiz:game';

const isStringList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

const isMark = (value: unknown): boolean => {
  const mark = value as { songKey?: unknown; team?: unknown } | null;
  return typeof mark?.songKey === 'string' && (mark.team === 0 || mark.team === 1);
};

const isTurn = (value: unknown): boolean => {
  if (!isMark(value)) return false;
  const { outcome, guessed } = value as { outcome?: unknown; guessed?: unknown };
  return outcome === 'blitz'
    ? Number.isInteger(guessed)
    : ['correct', 'incorrect', 'skipped'].includes(outcome as string);
};

const isMarkList = (value: unknown): boolean => Array.isArray(value) && value.every(isMark);

const isSurprises = (value: unknown): value is Surprises =>
  typeof value === 'object' &&
  value !== null &&
  Object.values(value).every((kind) => Object.hasOwn(SURPRISE_INFO, kind));

/** Restores a saved game. If the song list has changed, only the team names survive. */
export function parseSavedGame(
  raw: string | null,
  fingerprint: string,
  songKeys: string[],
  blitzKey?: string,
): GameState {
  const fresh = (names?: [string, string]) => newGame(names, dealSurprises(songKeys, blitzKey));
  if (!raw) return fresh();
  try {
    const { fingerprint: savedFor, game } = JSON.parse(raw);
    const names = game?.teamNames;
    const teamNames: [string, string] =
      isStringList(names) && names.length === 2 ? [names[0], names[1]] : DEFAULT_NAMES;
    const valid =
      savedFor === fingerprint &&
      (game.currentTeam === 0 || game.currentTeam === 1) &&
      Array.isArray(game.turns) &&
      game.turns.every(isTurn) &&
      isStringList(game.played) &&
      isStringList(game.revealed);
    if (!valid) return fresh(teamNames);
    const { currentTeam, turns, played, revealed, surprises, found, hinted } = game;
    const base = { teamNames, currentTeam, turns, played, revealed };
    if (isSurprises(surprises) && isMarkList(found) && isMarkList(hinted)) {
      return { ...base, surprises, found, hinted };
    }
    // Saved before surprises existed: hide them under the songs nobody has opened yet.
    const untouched = songKeys.filter((key) => !played.includes(key));
    return { ...base, surprises: dealSurprises(untouched, blitzKey), found: [], hinted: [] };
  } catch {
    return fresh();
  }
}

export function loadGame(
  fingerprint: string,
  songKeys: string[],
  blitzKey?: string,
): GameState {
  try {
    return parseSavedGame(localStorage.getItem(STORAGE_KEY), fingerprint, songKeys, blitzKey);
  } catch {
    return newGame(undefined, dealSurprises(songKeys, blitzKey));
  }
}

export function saveGame(game: GameState, fingerprint: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ fingerprint, game }));
  } catch (error) {
    console.error('Could not save the game:', error);
  }
}
