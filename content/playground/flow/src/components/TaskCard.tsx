import { clsx } from '@kbach/react';
import { Icon } from '@kbach/icons/react';
import type { Task } from '../lib/board';
import type { Board } from '../hooks/useBoard';
import { AvatarStack } from './AvatarStack';
import { LabelPill } from './LabelPill';

/**
 * A card. Drag it (the browser's own drag and drop): it fades where it was, and a card it's held
 * over makes room above itself (data-over).
 */
export function TaskCard({ task, board }: { task: Task; board: Board }) {
  const dragged = board.dragging === task.id;
  const [done, total] = task.steps ?? [0, 0];
  return (
    <article
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move';
        board.startDrag(task.id);
      }}
      onDragEnd={() => board.startDrag(null)}
      onDragOver={(e) => {
        e.preventDefault();
        e.currentTarget.dataset.over = '';
      }}
      onDragLeave={(e) => delete e.currentTarget.dataset.over}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        delete e.currentTarget.dataset.over;
        board.drop(task.column, task.id);
      }}
      className={clsx(
        'group cursor-grab animate-fade-in rounded-xl border border-hairline bg-sheet p-3.5 shadow-[0_1px_2px_rgb(0_0_0/0.05)] transition duration-200',
        'hover:(-translate-y-0.5 border-accent/40 shadow-md) active:cursor-grabbing',
        'data-over:(mt-14 border-accent)',
        dragged && 'rotate-2 opacity-40',
        task.column === 'done' && 'opacity-70',
      )}
    >
      {task.labels.length > 0 && (
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {task.labels.map((l) => (
            <LabelPill key={l} label={l} />
          ))}
        </div>
      )}
      <p
        className={clsx(
          'text-sm leading-snug font-medium',
          task.column === 'done' && 'line-through decoration-muted',
        )}
      >
        {task.title}
      </p>
      {total > 0 && (
        <div className="mt-3 flex items-center gap-2 text-[11px] text-muted">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-lane">
            <div
              className={clsx(
                'h-full rounded-full transition-all duration-500',
                done === total ? 'bg-emerald-5' : 'bg-accent',
              )}
              style={{ width: `${(done / total) * 100}%` }}
            />
          </div>
          {done}/{total}
        </div>
      )}
      <div className="mt-3 flex items-center gap-3 text-xs text-muted">
        {task.due && (
          <span
            className={clsx(
              'flex items-center gap-1',
              task.late && 'font-semibold text-rose-6 dark:text-rose-4',
            )}
          >
            <Icon name="clock" className="size-3.5" />
            {task.due}
          </span>
        )}
        {task.comments && (
          <span className="flex items-center gap-1">
            <Icon name="message" title="Comments" className="size-3.5" />
            {task.comments}
          </span>
        )}
        <span className="ml-auto">
          <AvatarStack people={task.people} />
        </span>
      </div>
    </article>
  );
}
