import { Check, Eye, Lightbulb, Loader2, Pause, Play, RotateCcw, SkipForward, X } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ClipStatus } from '../hooks/useClipPlayer';
import { GRINCH_STEAL, maskAnswer, SURPRISE_INFO } from '../lib/surprises';
import type { BoardSong, Outcome, SurpriseKind, TeamIndex } from '../types';
import { TEAM_TEXT } from './theme';

interface SongPanelProps {
  song: BoardSong;
  surprise: SurpriseKind | undefined;
  /** Points for a correct answer. */
  value: number;
  status: ClipStatus;
  error: string;
  revealed: boolean;
  /** Follows the team name until the answer is revealed. */
  question: string;
  teamName: string;
  team: TeamIndex;
  /** A hint is open on this song. */
  hinted: boolean;
  /** Hints the team can spend on this song. */
  hints: number;
  onUseHint: () => void;
  onPause: () => void;
  onResume: () => void;
  onReplay: () => void;
  onRetry: () => void;
  onReveal: () => void;
  onJudge: (outcome: Outcome) => void;
}

export function SongPanel({
  song,
  surprise,
  value,
  status,
  error,
  revealed,
  question,
  teamName,
  team,
  hinted,
  hints,
  ...on
}: SongPanelProps) {
  const badge = surprise === 'double' || surprise === 'grinch' ? SURPRISE_INFO[surprise] : null;
  let playback: ReactNode;
  if (status === 'loading') {
    playback = (
      <button className="btn btn-quiet" disabled>
        <Loader2 className="spin h-5 w-5" /> Loading
      </button>
    );
  } else if (status === 'playing') {
    playback = (
      <button className="btn btn-quiet" onClick={on.onPause}>
        <Pause className="h-5 w-5" /> Pause
      </button>
    );
  } else if (status === 'paused') {
    playback = (
      <button className="btn btn-quiet" onClick={on.onResume}>
        <Play className="h-5 w-5" /> Play
      </button>
    );
  }

  return (
    <div className="flex h-full min-w-0 flex-col">
      <div className="my-auto py-6">
        <p className="mb-4 text-lg text-mist">
          {song.categoryIcon} {song.categoryName}, song {song.number}
          {badge && (
            <strong className="ml-3 inline-block rounded-full bg-cream px-3 py-0.5 text-base text-ink">
              {badge.icon} {badge.name}
            </strong>
          )}
        </p>

        {status === 'error' && (
          <div role="alert" className="mb-8">
            <h2 className="mb-3 font-display text-3xl font-extrabold">This song won't play</h2>
            <p className="mb-6 text-lg">{error}</p>
            <div className="flex flex-wrap gap-3">
              <button className="btn btn-main" onClick={() => on.onJudge('skipped')}>
                <SkipForward className="h-5 w-5" /> Skip, keep the turn
              </button>
              {song.clip && (
                <button className="btn btn-quiet" onClick={on.onRetry}>
                  <RotateCcw className="h-5 w-5" /> Try again
                </button>
              )}
            </div>
          </div>
        )}

        {status !== 'error' && !revealed && hinted && (
          <h2 className="mb-8 break-words font-display text-4xl font-extrabold leading-tight">
            {maskAnswer(song.artist)}
          </h2>
        )}

        {status !== 'error' && !revealed && !hinted && (
          <h2 className="mb-8 font-display text-4xl font-extrabold leading-tight">
            <span className={`break-words ${TEAM_TEXT[team]}`}>{teamName}</span>, {question}
          </h2>
        )}

        {revealed && (
          <div className="mb-8">
            <h2 className="line-clamp-3 break-words font-display text-4xl font-extrabold leading-tight">
              {song.artist}
            </h2>
            <p className="mt-3 text-2xl text-mist">{song.title}</p>
          </div>
        )}

        {status !== 'error' && (
          <div className="flex flex-wrap gap-3">
            {playback}
            <button className="btn btn-quiet" onClick={on.onReplay} disabled={status === 'loading'}>
              <RotateCcw className="h-5 w-5" /> Replay
            </button>
            {hints > 0 && !hinted && !revealed && (
              <button className="btn btn-quiet" onClick={on.onUseHint}>
                <Lightbulb className="h-5 w-5" /> Use a hint ({hints})
              </button>
            )}
          </div>
        )}
      </div>

      {revealed ? (
        <div>
          <p className="mb-3 text-lg">
            Did <strong className={TEAM_TEXT[team]}>{teamName}</strong> get it right?{surprise === 'grinch' && ` Correct also steals ${GRINCH_STEAL}.`}
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button className="btn btn-main py-5 text-lg" onClick={() => on.onJudge('correct')}>
              <Check className="h-6 w-6" /> Correct, +{value}
            </button>
            <button className="btn btn-quiet py-5 text-lg" onClick={() => on.onJudge('incorrect')}>
              <X className="h-6 w-6" /> Incorrect
            </button>
          </div>
        </div>
      ) : (
        status !== 'error' && (
          <button className="btn btn-main py-5 text-lg" onClick={on.onReveal}>
            <Eye className="h-6 w-6" /> Reveal the answer
          </button>
        )
      )}
    </div>
  );
}
