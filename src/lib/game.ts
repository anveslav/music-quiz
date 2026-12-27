import type { BoardSong, Outcome, TeamIndex, Turn } from '../types/index.ts';

export interface GameState {
  teamNames: [string, string];
  currentTeam: TeamIndex;
  /** Every judged song in order. Scores and board marks are derived from this list. */
  turns: Turn[];
  played: string[];
  revealed: string[];
}

export type GameAction =
  | { type: 'rename'; names: [string, string] }
  | { type: 'switchTeam' }
  | { type: 'play'; songKey: string }
  | { type: 'reveal'; songKey: string }
  | { type: 'judge'; songKey: string; outcome: Outcome }
  | { type: 'undo' }
  | { type: 'reset' };

export const DEFAULT_NAMES: [string, string] = ['Team 1', 'Team 2'];

export const newGame = (teamNames: [string, string] = DEFAULT_NAMES): GameState => ({
  teamNames,
  currentTeam: 0,
  turns: [],
  played: [],
  revealed: [],
});

const other = (team: TeamIndex): TeamIndex => (team === 0 ? 1 : 0);
const add = (list: string[], item: string) => (list.includes(item) ? list : [...list, item]);

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'rename':
      return {
        ...state,
        teamNames: [
          action.names[0].trim() || DEFAULT_NAMES[0],
          action.names[1].trim() || DEFAULT_NAMES[1],
        ],
      };
    case 'switchTeam':
      return { ...state, currentTeam: other(state.currentTeam) };
    case 'play':
      return { ...state, played: add(state.played, action.songKey) };
    case 'reveal':
      return { ...state, revealed: add(state.revealed, action.songKey) };
    case 'judge': {
      if (state.turns.some((turn) => turn.songKey === action.songKey)) return state;
      const team = state.currentTeam;
      return {
        ...state,
        turns: [...state.turns, { songKey: action.songKey, team, outcome: action.outcome }],
        // A broken video isn't the team's fault, so a skipped song keeps their turn.
        currentTeam: action.outcome === 'skipped' ? team : other(team),
      };
    }
    case 'undo': {
      const last = state.turns.at(-1);
      if (!last) return state;
      return { ...state, turns: state.turns.slice(0, -1), currentTeam: last.team };
    }
    case 'reset':
      return newGame(state.teamNames);
  }
}

export function getScores(turns: Turn[], songs: Map<string, BoardSong>): [number, number] {
  const scores: [number, number] = [0, 0];
  for (const turn of turns) {
    if (turn.outcome === 'correct') scores[turn.team] += songs.get(turn.songKey)?.points ?? 0;
  }
  return scores;
}
