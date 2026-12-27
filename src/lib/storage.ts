import { DEFAULT_NAMES, newGame, type GameState } from './game.ts';

const STORAGE_KEY = 'musoquiz:game';

const isStringList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

const isTurn = (value: unknown): boolean => {
  const turn = value as { songKey?: unknown; team?: unknown; outcome?: unknown } | null;
  return (
    typeof turn?.songKey === 'string' &&
    (turn.team === 0 || turn.team === 1) &&
    ['correct', 'incorrect', 'skipped'].includes(turn.outcome as string)
  );
};

/** Restores a saved game. If the song list has changed, only the team names survive. */
export function parseSavedGame(raw: string | null, fingerprint: string): GameState {
  if (!raw) return newGame();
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
    if (!valid) return newGame(teamNames);
    const { currentTeam, turns, played, revealed } = game;
    return { teamNames, currentTeam, turns, played, revealed };
  } catch {
    return newGame();
  }
}

export function loadGame(fingerprint: string): GameState {
  try {
    return parseSavedGame(localStorage.getItem(STORAGE_KEY), fingerprint);
  } catch {
    return newGame();
  }
}

export function saveGame(game: GameState, fingerprint: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ fingerprint, game }));
  } catch (error) {
    console.error('Could not save the game:', error);
  }
}
