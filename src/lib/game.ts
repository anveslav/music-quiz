import type { BoardSong, Outcome, SongMark, TeamIndex, Turn } from '../types/index.ts';
import { BLITZ_POINTS, GRINCH_STEAL, type Surprises } from './surprises.ts';

export interface GameState {
  teamNames: [string, string];
  currentTeam: TeamIndex;
  /** Every judged song in order. Scores and board marks are derived from this list. */
  turns: Turn[];
  played: string[];
  revealed: string[];
  /** Hidden surprises by song key. */
  surprises: Surprises;
  /** Surprises already opened, and by whom. */
  found: SongMark[];
  /** Songs on which a team spent a hint. */
  hinted: SongMark[];
}

export type GameAction =
  | { type: 'rename'; names: [string, string] }
  | { type: 'switchTeam' }
  | { type: 'play'; songKey: string }
  | { type: 'reveal'; songKey: string }
  | { type: 'judge'; songKey: string; outcome: Outcome }
  | { type: 'blitz'; songKey: string; guessed: number }
  | { type: 'useHint'; songKey: string }
  | { type: 'undo' }
  | { type: 'reset'; surprises: Surprises };

export const DEFAULT_NAMES: [string, string] = ['Team 1', 'Team 2'];

export const newGame = (
  teamNames: [string, string] = DEFAULT_NAMES,
  surprises: Surprises = {},
): GameState => ({
  teamNames,
  currentTeam: 0,
  turns: [],
  played: [],
  revealed: [],
  surprises,
  found: [],
  hinted: [],
});

const other = (team: TeamIndex): TeamIndex => (team === 0 ? 1 : 0);
const add = (list: string[], item: string) => (list.includes(item) ? list : [...list, item]);

export const hasMark = (marks: SongMark[], songKey: string) =>
  marks.some((mark) => mark.songKey === songKey);

/** Hints each team still has. */
export function getHints({ found, hinted, surprises }: GameState): [number, number] {
  const hints: [number, number] = [0, 0];
  for (const { songKey, team } of found) if (surprises[songKey] === 'hint') hints[team] += 1;
  for (const { team } of hinted) hints[team] -= 1;
  return hints;
}

/** Hints that can be spent on this song: the one found under it is for later songs only. */
export function getUsableHints(state: GameState, songKey: string): [number, number] {
  return getHints({ ...state, found: state.found.filter((mark) => mark.songKey !== songKey) }).map(
    (hints) => Math.max(hints, 0),
  ) as [number, number];
}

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
      return {
        ...state,
        played: add(state.played, action.songKey),
        found:
          state.surprises[action.songKey] && !hasMark(state.found, action.songKey)
            ? [...state.found, { songKey: action.songKey, team: state.currentTeam }]
            : state.found,
      };
    case 'reveal':
      return { ...state, revealed: add(state.revealed, action.songKey) };
    case 'judge': {
      if (hasMark(state.turns, action.songKey)) return state;
      const team = state.currentTeam;
      return {
        ...state,
        turns: [...state.turns, { songKey: action.songKey, team, outcome: action.outcome }],
        // A broken video isn't the team's fault, so a skipped song keeps their turn.
        currentTeam: action.outcome === 'skipped' ? team : other(team),
      };
    }
    case 'blitz': {
      if (hasMark(state.turns, action.songKey)) return state;
      const team = state.currentTeam;
      const turn: Turn = { songKey: action.songKey, team, outcome: 'blitz', guessed: action.guessed };
      return { ...state, turns: [...state.turns, turn], currentTeam: other(team) };
    }
    case 'useHint': {
      const { songKey } = action;
      const team = state.currentTeam;
      if (hasMark(state.hinted, songKey) || getUsableHints(state, songKey)[team] === 0) return state;
      return { ...state, hinted: [...state.hinted, { songKey, team }] };
    }
    case 'undo': {
      const last = state.turns.at(-1);
      if (!last) return state;
      return { ...state, turns: state.turns.slice(0, -1), currentTeam: last.team };
    }
    case 'reset':
      return newGame(state.teamNames, action.surprises);
  }
}

/** Points for a correct answer, not counting what the Grinch steals. */
export const songValue = (song: BoardSong, surprises: Surprises): number =>
  surprises[song.key] === 'double' ? song.points * 2 : song.points;

export function getScores(
  turns: Turn[],
  songs: Map<string, BoardSong>,
  surprises: Surprises,
): [number, number] {
  const scores: [number, number] = [0, 0];
  for (const { songKey, team, outcome, guessed = 0 } of turns) {
    const song = songs.get(songKey);
    if (outcome === 'blitz') scores[team] += guessed * BLITZ_POINTS;
    if (outcome !== 'correct' || !song) continue;
    scores[team] += songValue(song, surprises);
    if (surprises[songKey] === 'grinch') {
      // Nobody can be robbed below zero.
      const stolen = Math.min(GRINCH_STEAL, scores[other(team)]);
      scores[team] += stolen;
      scores[other(team)] -= stolen;
    }
  }
  return scores;
}
