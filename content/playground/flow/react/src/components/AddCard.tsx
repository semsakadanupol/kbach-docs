import { useState } from 'react';
import { Icon } from '@kbach/icons/react';
import type { ColumnId } from '../lib/board';

/** "Add a card", with a plus, that opens into a small form, at the foot of a column. Enter adds, Esc closes. */
export function AddCard({
  column,
  onAdd,
}: {
  column: ColumnId;
  onAdd: (column: ColumnId, title: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const add = () => {
    if (title.trim()) onAdd(column, title.trim());
    setTitle('');
  };
  if (!open)
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted transition hover:(bg-sheet text-ink) pointer-coarse:py-3"
      >
        <Icon name="plus" className="size-4" />
        Add a card
      </button>
    );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        add();
      }}
      className="animate-fade-in-down rounded-xl border border-accent bg-sheet p-2 shadow-lg ring-4 ring-accent/15"
    >
      <textarea
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            add();
          }
          if (e.key === 'Escape') setOpen(false);
        }}
        placeholder="What needs doing?"
        className="block min-h-14 w-full resize-none bg-transparent p-1.5 text-sm outline-none field-sizing-content placeholder:text-muted"
      />
      <div className="mt-1 flex items-center gap-2">
        <button className="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 active:scale-95 pointer-coarse:min-h-11 dark:text-black">
          Add card
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg px-2 py-1.5 text-xs text-muted hover:text-ink pointer-coarse:min-h-11"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
