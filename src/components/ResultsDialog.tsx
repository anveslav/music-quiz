import type { TeamIndex, Turn } from '../types';
import { Dialog } from './Dialog';
import { TEAM_BG } from './theme';

interface ResultsDialogProps {
  names: [string, string];
  scores: [number, number];
  turns: Turn[];
  onNewGame: () => void;
  onClose: () => void;
}

const TEAMS: TeamIndex[] = [0, 1];

export function ResultsDialog({ names, scores, turns, onNewGame, onClose }: ResultsDialogProps) {
  const tie = scores[0] === scores[1];
  const winner: TeamIndex = scores[0] > scores[1] ? 0 : 1;
  const best = Math.max(...scores, 1);

  return (
    <Dialog title={tie ? "It's a tie!" : `${names[winner]} wins!`} onClose={onClose}>
      <div className="mb-8 flex h-72 items-end gap-3">
        {TEAMS.map((team) => {
          const answered = turns.filter((t) => t.team === team && (t.outcome === 'correct' || t.outcome === 'incorrect'));
          const correct = answered.filter((t) => t.outcome === 'correct').length;
          return (
            <div
              key={team}
              className={`flex min-w-0 flex-1 flex-col justify-between rounded-2xl p-5 text-ink ${TEAM_BG[team]}`}
              style={{ height: `${50 + (scores[team] / best) * 50}%` }}
            >
              <div>
                <div className="truncate font-bold" title={names[team]}>{names[team]}</div>
                <div className="font-display text-4xl font-extrabold tabular-nums">{scores[team]}</div>
              </div>
              <div className="text-sm font-medium">{correct} of {answered.length} correct</div>
            </div>
          );
        })}
      </div>
      <div className="flex gap-3">
        <button className="btn btn-main" onClick={onNewGame}>New game</button>
        <button className="btn btn-quiet" onClick={onClose}>Back to the board</button>
      </div>
    </Dialog>
  );
}
