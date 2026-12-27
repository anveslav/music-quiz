import { useState } from 'react';
import { Dialog } from './Dialog';

interface TeamsDialogProps {
  names: [string, string];
  onSave: (names: [string, string]) => void;
  onClose: () => void;
}

export function TeamsDialog({ names, onSave, onClose }: TeamsDialogProps) {
  const [first, setFirst] = useState(names[0]);
  const [second, setSecond] = useState(names[1]);
  const fields = [
    { label: 'First team', value: first, onChange: setFirst, color: 'border-team1' },
    { label: 'Second team', value: second, onChange: setSecond, color: 'border-team2' },
  ];

  return (
    <Dialog title="Team names" onClose={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSave([first, second]);
          onClose();
        }}
      >
        {fields.map(({ label, value, onChange, color }) => (
          <label key={label} className="mb-5 block">
            <span className="mb-2 block text-mist">{label}</span>
            <input
              value={value}
              maxLength={24}
              onChange={(event) => onChange(event.target.value)}
              onFocus={(event) => event.target.select()}
              className={`w-full rounded-xl border-2 bg-night px-4 py-3 text-lg font-bold ${color}`}
            />
          </label>
        ))}
        <div className="mt-8 flex gap-3">
          <button type="submit" className="btn btn-main">Save names</button>
          <button type="button" className="btn btn-quiet" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Dialog>
  );
}
