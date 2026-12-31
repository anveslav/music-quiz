import { useEffect, useRef, type ReactNode } from 'react';

interface DialogProps {
  title: string;
  wide?: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** Native modal dialog: focus trapping and Escape come from the browser. Mount it to open it. */
export function Dialog({ title, wide, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className={`${wide ? 'w-[64rem]' : 'w-[34rem]'} rounded-3xl bg-panel p-9 text-cream`}
    >
      <h2 className="mb-6 font-display text-2xl font-extrabold">{title}</h2>
      {children}
    </dialog>
  );
}
