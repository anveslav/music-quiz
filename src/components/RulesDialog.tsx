import { LEVELS } from '../lib/catalog';
import { Dialog } from './Dialog';
import { LEVEL_BG } from './theme';

const STEPS = [
  'The team whose turn it is picks a song.',
  'The clip plays. Replay it as often as the host allows.',
  'The team gives one answer, then the host reveals the song.',
  'The host marks it. Points are awarded only for a correct answer.',
  'The turn passes to the other team either way.',
];

export function RulesDialog({ onClose }: { onClose: () => void }) {
  return (
    <Dialog title="How to play" onClose={onClose}>
      <ol className="list-decimal space-y-2 pl-5 marker:font-bold marker:text-mist">
        {STEPS.map((step) => (
          <li key={step} className="pl-1">{step}</li>
        ))}
      </ol>
      <div className="my-6 grid grid-cols-3 gap-2">
        {LEVELS.map(({ level, label, songs, points }) => (
          <div key={level} className={`rounded-xl p-4 text-ink ${LEVEL_BG[level]}`}>
            <div className="font-display text-2xl font-extrabold">{points}</div>
            <div className="text-sm font-medium">{label}, songs {songs}</div>
          </div>
        ))}
      </div>
      <p className="mb-7 text-mist">
        Before the reveal, the other team may guess too, but only for fun: it earns no points.
        A song that will not play can be skipped without losing the turn.
      </p>
      <button className="btn btn-main" onClick={onClose}>Got it</button>
    </Dialog>
  );
}
