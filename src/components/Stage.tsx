import { ArrowLeft, Check, Eye, Loader2, Pause, Play, RotateCcw, SkipForward, X } from 'lucide-react';
import type { ReactNode, RefObject } from 'react';
import type { ClipStatus } from '../hooks/useClipPlayer';
import { RecordSparks } from '../festive/RecordSparks';
import type { BoardSong, Outcome, TeamIndex } from '../types';
import { LEVEL_BG, TEAM_TEXT } from './theme';

interface StageProps {
  /** null hides the stage; it stays mounted so the YouTube player survives between songs. */
  song: BoardSong | null;
  /** Festive figure flying out of the record, null when the holiday theme is off. */
  spark: string | null;
  playerContainerRef: RefObject<HTMLDivElement>;
  status: ClipStatus;
  elapsed: number;
  error: string;
  revealed: boolean;
  /** Follows the team name until the answer is revealed. */
  question: string;
  teamName: string;
  team: TeamIndex;
  onPause: () => void;
  onResume: () => void;
  onReplay: () => void;
  onRetry: () => void;
  onReveal: () => void;
  onJudge: (outcome: Outcome) => void;
  onClose: () => void;
}

const formatTime = (seconds: number) => {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
};

export function Stage({ song, spark, playerContainerRef, ...props }: StageProps) {
  const { status, elapsed } = props;

  return (
    <section
      aria-label="Current song"
      className={`absolute inset-0 grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-center gap-12 rounded-3xl bg-panel p-10 ${
        song ? '' : 'invisible'
      }`}
    >
      <div>
        <div className="relative">
          <div className="relative aspect-video overflow-hidden rounded-2xl bg-ink">
            {/* Only the sound matters: YouTube has no audio-only player, so the record covers the video. */}
            <div
              ref={playerContainerRef}
              aria-hidden
              className="pointer-events-none h-full w-full [&>iframe]:h-full [&>iframe]:w-full"
            />
            {song && (
              <div className="absolute inset-0 grid place-items-center bg-ink">
                <div
                  className={`vinyl spin relative grid aspect-square h-[88%] place-items-center rounded-full ${
                    status === 'playing' ? '' : '[animation-play-state:paused]'
                  }`}
                >
                  <div
                    className={`relative grid h-[38%] w-[38%] place-items-center rounded-full text-ink ${LEVEL_BG[song.level]}`}
                  >
                    <span className="absolute top-[14%] font-display text-lg font-extrabold">
                      {song.points}
                    </span>
                    <span className="h-3 w-3 rounded-full bg-ink" />
                  </div>
                </div>
              </div>
            )}
          </div>
          {song && spark && <RecordSparks key={spark} spark={spark} playing={status === 'playing'} />}
        </div>
        {song?.clip && (
          <div className="mt-5 flex items-center gap-4 font-bold tabular-nums">
            <span>{formatTime(elapsed)}</span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-night">
              <div
                className={`h-full origin-left ${LEVEL_BG[song.level]}`}
                style={{ transform: `scaleX(${elapsed / song.clip.duration})` }}
              />
            </div>
            <span className="text-mist">{formatTime(song.clip.duration)}</span>
          </div>
        )}
      </div>
      {song && <StagePanel song={song} {...props} />}
    </section>
  );
}

type StagePanelProps = Omit<StageProps, 'song' | 'spark' | 'playerContainerRef'> & { song: BoardSong };

function StagePanel({ song, status, error, revealed, question, teamName, team, ...on }: StagePanelProps) {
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
      <button className="btn btn-quiet self-end" onClick={on.onClose}>
        <ArrowLeft className="h-5 w-5" /> Back to the board
      </button>

      <div className="my-auto py-6">
        <p className="mb-4 text-lg text-mist">
          {song.categoryIcon} {song.categoryName}, song {song.number}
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

        {status !== 'error' && !revealed && (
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
          </div>
        )}
      </div>

      {revealed ? (
        <div>
          <p className="mb-3 text-lg">
            Did <strong className={TEAM_TEXT[team]}>{teamName}</strong> get it right?
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button className="btn btn-main py-5 text-lg" onClick={() => on.onJudge('correct')}>
              <Check className="h-6 w-6" /> Correct, +{song.points}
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
