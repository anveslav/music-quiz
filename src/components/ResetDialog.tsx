import { Dialog } from './Dialog';

interface ResetDialogProps {
  onReset: () => void;
  onClose: () => void;
}

export function ResetDialog({ onReset, onClose }: ResetDialogProps) {
  return (
    <Dialog title="Start a new game?" onClose={onClose}>
      <p className="mb-8 text-mist">
        The score and all played songs will be cleared. Team names stay. This can't be undone.
      </p>
      <div className="flex gap-3">
        <button className="btn btn-quiet" onClick={onClose}>Keep playing</button>
        <button className="btn btn-main" onClick={onReset}>Clear and start over</button>
      </div>
    </Dialog>
  );
}
