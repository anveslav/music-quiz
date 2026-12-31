import { Check, Headphones, SkipForward, X, Zap } from 'lucide-react';
import type { BoardCategory, BoardSong, Turn } from '../types';
import { BLITZ_POINTS } from '../lib/surprises';
import { LEVEL_BG, TEAM_BG, TEAM_TEXT } from './theme';

interface SongBoardProps {
  catalog: BoardCategory[];
  turnsByKey: Map<string, Turn>;
  played: string[];
  teamNames: [string, string];
  disabled: boolean;
  onPick: (song: BoardSong) => void;
}

const OUTCOME = {
  correct: { icon: Check, label: 'correct' },
  incorrect: { icon: X, label: 'incorrect' },
  skipped: { icon: SkipForward, label: 'skipped' },
  blitz: { icon: Zap, label: 'blitz' },
};

function JudgedTile({ song, turn, teamName }: { song: BoardSong; turn: Turn; teamName: string }) {
  const { icon: Icon, label } = OUTCOME[turn.outcome];
  const badge =
    turn.outcome === 'correct' || turn.outcome === 'blitz'
      ? `${TEAM_BG[turn.team]} text-ink`
      : `bg-night ${turn.outcome === 'incorrect' ? TEAM_TEXT[turn.team] : 'text-mist'}`;
  const guessed = turn.guessed ?? 0;
  // The blitz replaces the song, so its title stays secret.
  const [heading, detail] =
    turn.outcome === 'blitz'
      ? [`Blitz +${guessed * BLITZ_POINTS}`, `${guessed} guessed`]
      : [song.artist, song.title];
  return (
    <div
      className="flex min-h-0 items-center gap-2 overflow-hidden rounded-xl bg-panel px-2.5"
      title={`${heading} – ${detail} (${teamName}: ${label})`}
    >
      <span className={`shrink-0 rounded-full p-1 ${badge}`}>
        <Icon className="h-3.5 w-3.5" aria-label={`${teamName}: ${label}`} />
      </span>
      <span className="min-w-0 text-sm leading-tight">
        <span className="block truncate font-bold">{heading}</span>
        <span className="block truncate text-mist">{detail}</span>
      </span>
    </div>
  );
}

export function SongBoard({ catalog, turnsByKey, played, teamNames, disabled, onPick }: SongBoardProps) {
  return (
    <div
      className="grid h-full gap-3"
      style={{ gridTemplateColumns: `repeat(${catalog.length}, minmax(0, 1fr))` }}
    >
      {catalog.map((category) => (
        <section key={category.id} className="flex min-h-0 flex-col gap-1.5" aria-label={category.name}>
          <h2 className="flex h-11 shrink-0 items-center justify-center gap-2 text-lg font-bold leading-tight">
            <span aria-hidden>{category.icon}</span>
            <span className="truncate" title={category.name}>{category.name}</span>
          </h2>
          <div className="grid min-h-0 flex-1 grid-rows-9 gap-1.5">
            {category.songs.map((song) => {
              const turn = turnsByKey.get(song.key);
              if (turn) {
                return <JudgedTile key={song.key} song={song} turn={turn} teamName={teamNames[turn.team]} />;
              }
              const heard = played.includes(song.key);
              return (
                <button
                  key={song.key}
                  disabled={disabled}
                  onClick={() => onPick(song)}
                  aria-label={`${category.name}, song ${song.number}, ${song.points} points${heard ? ', already played' : ''}`}
                  className={`flex min-h-0 items-center justify-between rounded-xl px-4 text-ink transition duration-150 enabled:hover:brightness-110 enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 ${LEVEL_BG[song.level]}`}
                >
                  <span className="font-display text-2xl font-extrabold">{song.number}</span>
                  <span className="flex items-center gap-2 font-bold tabular-nums">
                    {heard && <Headphones className="h-4 w-4" />}
                    {song.points}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
