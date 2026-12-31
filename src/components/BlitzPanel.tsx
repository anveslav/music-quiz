import { Check, SkipForward, X } from 'lucide-react';
import type { BlitzRound } from '../hooks/useBlitz';
import { BLITZ_POINTS, BLITZ_SECONDS } from '../lib/surprises';
import type { TeamIndex } from '../types';
import { TEAM_TEXT } from './theme';

interface BlitzPanelProps {
  round: BlitzRound;
  elapsed: number;
  loading: boolean;
  teamName: string;
  team: TeamIndex;
  onAnswer: (guessed: boolean) => void;
  onFinish: () => void;
  onToggle: (index: number) => void;
  onSave: (guessed: number) => void;
}

export function BlitzPanel({ round, elapsed, loading, teamName, team, ...on }: BlitzPanelProps) {
  const { answers, done } = round;
  const guessed = answers.filter((a) => a.guessed).length;
  const previous = answers.at(-1);

  if (done) {
    return (
      <div className="flex h-full min-h-0 min-w-0 flex-col">
        <h2 className="font-display text-4xl font-extrabold">Time's up!</h2>
        <p className="mb-4 mt-2 text-mist">
          {answers.length > 0
            ? 'Click a song to correct its mark before saving.'
            : 'No songs could be played. Check the connection and the songs in blitz.json.'}
        </p>
        <ul className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-2">
          {answers.map(({ song, guessed: ok }, index) => (
            <li key={index}>
              <button
                aria-pressed={ok}
                onClick={() => on.onToggle(index)}
                className="flex w-full items-center gap-3 rounded-xl bg-raised px-3 py-2 text-left transition-colors hover:bg-edge"
              >
                <span className={`rounded-full p-1 ${ok ? 'bg-cream text-ink' : 'bg-night text-mist'}`}>
                  {ok ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                </span>
                <span className="min-w-0 truncate">
                  <strong>{song.artist}</strong> <span className="text-mist">{song.title}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {answers.length > 0 && (
          <button className="btn btn-main mt-5 py-5 text-lg" onClick={() => on.onSave(guessed)}>
            {guessed} guessed, save +{guessed * BLITZ_POINTS}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col">
      <p className="text-lg">
        ⚡ Blitz for <strong className={`break-words ${TEAM_TEXT[team]}`}>{teamName}</strong>
      </p>
      <div className="my-3 flex items-end gap-5">
        <div role="timer" className="font-display text-8xl font-extrabold leading-none tabular-nums">
          {Math.ceil(BLITZ_SECONDS - elapsed)}
        </div>
        <div className="pb-1 text-lg">
          <div className="font-bold">{guessed} guessed</div>
          <div className="text-mist">{loading ? 'Loading, clock stopped' : `Song ${answers.length + 1}`}</div>
        </div>
      </div>
      <p className="mb-6 h-14 text-mist">
        {previous && (
          <span className="line-clamp-2">
            Last one: <strong className="text-cream">{previous.song.artist}</strong>, {previous.song.title}
          </span>
        )}
      </p>
      <div className="grid grid-cols-2 gap-3">
        <button className="btn btn-main py-6 text-lg" onClick={() => on.onAnswer(true)}>
          <Check className="h-6 w-6" /> Got it
        </button>
        <button className="btn btn-quiet py-6 text-lg" onClick={() => on.onAnswer(false)}>
          <SkipForward className="h-6 w-6" /> Pass
        </button>
      </div>
      <button className="mt-5 self-start text-mist underline hover:text-cream" onClick={on.onFinish}>
        End the blitz now
      </button>
    </div>
  );
}
