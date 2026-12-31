import { ArrowLeft } from 'lucide-react';
import type { ReactNode, RefObject } from 'react';
import { RecordSparks } from '../festive/RecordSparks';
import type { BoardSong } from '../types';
import { LEVEL_BG } from './theme';

interface StageProps {
  /** null hides the stage; it stays mounted so the YouTube player survives between songs. */
  song: BoardSong | null;
  /** Points printed on the record. */
  label: number;
  /** Festive figure flying out of the record, null when the holiday theme is off. */
  spark: string | null;
  playerContainerRef: RefObject<HTMLDivElement>;
  playing: boolean;
  elapsed: number;
  /** Length of the progress bar in seconds, null hides it. */
  duration: number | null;
  onClose: () => void;
  /** Right-hand side, below the back button. */
  children: ReactNode;
}

const formatTime = (seconds: number) => {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
};

export function Stage({
  song,
  label,
  spark,
  playerContainerRef,
  playing,
  elapsed,
  duration,
  onClose,
  children,
}: StageProps) {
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
                    playing ? '' : '[animation-play-state:paused]'
                  }`}
                >
                  <div
                    className={`relative grid h-[38%] w-[38%] place-items-center rounded-full text-ink ${LEVEL_BG[song.level]}`}
                  >
                    <span className="absolute top-[14%] font-display text-lg font-extrabold">
                      {label}
                    </span>
                    <span className="h-3 w-3 rounded-full bg-ink" />
                  </div>
                </div>
              </div>
            )}
          </div>
          {song && spark && <RecordSparks key={spark} spark={spark} playing={playing} />}
        </div>
        {song && duration !== null && (
          <div className="mt-5 flex items-center gap-4 font-bold tabular-nums">
            <span>{formatTime(elapsed)}</span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-night">
              <div
                className={`h-full origin-left ${LEVEL_BG[song.level]}`}
                style={{ transform: `scaleX(${elapsed / duration})` }}
              />
            </div>
            <span className="text-mist">{formatTime(duration)}</span>
          </div>
        )}
      </div>
      {song && (
        <div className="flex h-full min-h-0 min-w-0 flex-col">
          <button className="btn btn-quiet mb-4 self-end" onClick={onClose}>
            <ArrowLeft className="h-5 w-5" /> Back to the board
          </button>
          <div className="flex min-h-0 flex-1 flex-col justify-center">{children}</div>
        </div>
      )}
    </section>
  );
}
