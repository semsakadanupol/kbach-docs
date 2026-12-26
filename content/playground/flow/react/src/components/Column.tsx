import { clsx } from '@kbach/react';
import { Icon } from '@kbach/icons/react';
import type { ColumnId } from '../lib/board';
import type { Board } from '../hooks/useBoard';
import { AddCard } from './AddCard';
import { TaskCard } from './TaskCard';

/** A lane of cards. While a card is dragged over it, it lights up; dropped on its empty space, the card goes to the end. */
export function Column({ id, title, board }: { id: ColumnId; title: string; board: Board }) {
  const tasks = board.tasksIn(id);
  return (
    <section
      onDragOver={(e) => {
        e.preventDefault();
        e.currentTarget.dataset.over = '';
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) delete e.currentTarget.dataset.over;
      }}
      onDrop={(e) => {
        delete e.currentTarget.dataset.over;
        board.drop(id);
      }}
      className="flex w-72 shrink-0 flex-col rounded-2xl bg-lane p-2 ring-2 ring-transparent transition data-over:(bg-accent/8 ring-accent/40)"
    >
      <header className="flex items-center gap-2 px-2 pt-1 pb-3">
        <span
          className={clsx(
            'size-2.5 rounded-full',
            id === 'backlog' && 'bg-zinc-4',
            id === 'doing' && 'bg-amber-5',
            id === 'review' && 'bg-violet-5',
            id === 'done' && 'bg-emerald-5',
          )}
        />
        <h2 className="text-sm font-semibold">{title}</h2>
        <span className="rounded-full bg-ink/8 px-2 text-xs font-semibold text-muted">
          {board.countIn(id)}
        </span>
        <button
          aria-label={'More for ' + title}
          className="relative -my-1.5 ml-auto grid size-8 place-items-center rounded-lg text-muted transition after:absolute after:-inset-1.5 hover:(bg-ink/5 text-ink)"
        >
          <Icon name="more-horizontal" className="size-4" />
        </button>
      </header>
      <div className="flex min-h-24 flex-1 flex-col gap-2">
        {tasks.map((t) => (
          <TaskCard key={t.id} task={t} board={board} />
        ))}
        {tasks.length === 0 && (
          <p className="grid flex-1 place-items-center rounded-xl border-2 border-dashed border-hairline p-6 text-center text-xs text-muted">
            Drop a card here
          </p>
        )}
      </div>
      <div className="mt-2">
        <AddCard column={id} onAdd={board.add} />
      </div>
    </section>
  );
}
