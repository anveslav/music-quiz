import { ArrowLeftRight, Snowflake } from 'lucide-react';
import type { ReactNode } from 'react';
import type { TeamIndex } from '../types';
import { TEAM_BG, TEAM_TEXT } from './theme';

interface ScoreBoardProps {
  names: [string, string];
  scores: [number, number];
  /** Unused hints. */
  hints: [number, number];
  currentTeam: TeamIndex;
  onSwitchTeam: () => void;
  festive: boolean;
  onToggleFestive: () => void;
  /** Host controls, shown under the logo. */
  children: ReactNode;
}

export function ScoreBoard({
  names,
  scores,
  hints,
  currentTeam,
  onSwitchTeam,
  festive,
  onToggleFestive,
  children,
}: ScoreBoardProps) {
  const plate = (team: TeamIndex) => {
    const active = team === currentTeam;
    return (
      <div
        className={`snow-cap flex min-w-0 items-center justify-between gap-5 rounded-2xl px-6 py-4 transition-colors duration-300 ${
          team === 1 ? 'flex-row-reverse text-right' : ''
        } ${active ? `${TEAM_BG[team]} text-ink` : 'bg-panel'}`}
      >
        <div className="min-w-0">
          <div
            className={`truncate text-xl font-bold ${active ? '' : TEAM_TEXT[team]}`}
            title={names[team]}
          >
            {names[team]}
          </div>
          <div className={active ? 'font-medium' : 'text-mist'}>
            {active ? 'Your turn' : 'Waiting'}
            {hints[team] > 0 && `, 💡 ${hints[team]} ${hints[team] === 1 ? 'hint' : 'hints'}`}
          </div>
        </div>
        <div className="font-display text-5xl font-extrabold tabular-nums">{scores[team]}</div>
      </div>
    );
  };

  return (
    <header className="grid grid-cols-[1fr_auto_1fr] gap-4">
      {plate(0)}
      <div className="flex flex-col items-center justify-center gap-2 px-2">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-2xl font-extrabold">MusoQuiz</h1>
          <button
            className="rounded-full bg-raised p-2 transition-colors hover:bg-edge"
            onClick={onSwitchTeam}
            title="Pass the turn to the other team"
            aria-label="Pass the turn to the other team"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
          <button
            className={`rounded-full p-2 transition-colors ${
              festive ? 'bg-cream text-ink hover:bg-white' : 'bg-raised hover:bg-edge'
            }`}
            onClick={onToggleFestive}
            title={festive ? 'Turn off the holiday theme' : 'Turn on the holiday theme'}
            aria-label="Holiday theme"
            aria-pressed={festive}
          >
            <Snowflake className="h-4 w-4" />
          </button>
        </div>
        <div className="flex">{children}</div>
      </div>
      {plate(1)}
    </header>
  );
}
