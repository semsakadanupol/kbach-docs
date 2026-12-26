import { Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import { Icon } from '@kbach/icons/react-native';
import type { Task } from '../lib/board';
import { Avatars } from './Avatars';
import { LabelPill } from './LabelPill';

/** How a card looks, in its lane or in the air: labels, title, steps, and who and when. */
export function Card({ task, className }: { task: Task; className: string }) {
  const [done, total] = task.steps ?? [0, 0];
  const finished = task.column === 'done';
  return (
    <View className={clsx('rounded-xl border bg-sheet p-3.5', finished && 'opacity-70', className)}>
      {task.labels.length > 0 && (
        <View className="mb-2.5 flex-row flex-wrap gap-1.5">
          {task.labels.map((l) => (
            <LabelPill key={l} label={l} />
          ))}
        </View>
      )}
      <Text
        selectable={false}
        className={clsx(
          'font-sans-medium text-sm leading-[19px] text-ink',
          finished && 'line-through',
        )}
      >
        {task.title}
      </Text>
      {total > 0 && (
        <View className="mt-3 flex-row items-center gap-2">
          <View className="h-1.5 flex-1 overflow-hidden rounded-full bg-lane">
            <View
              style={{ width: `${(done / total) * 100}%` }}
              className={clsx('h-full rounded-full', done === total ? 'bg-emerald-5' : 'bg-accent')}
            />
          </View>
          <Text className="font-sans text-[11px] leading-[14px] text-muted">
            {done}/{total}
          </Text>
        </View>
      )}
      <View className="mt-3 min-h-6 flex-row items-center gap-3">
        {task.due && (
          <View className="flex-row items-center gap-1">
            <Icon
              name="clock"
              className={clsx(
                'size-3.5',
                task.late ? 'text-rose-6 dark:text-rose-4' : 'text-muted',
              )}
            />
            <Text
              className={clsx(
                'text-xs leading-4',
                task.late
                  ? 'font-sans-semibold text-rose-6 dark:text-rose-4'
                  : 'font-sans text-muted',
              )}
            >
              {task.due}
            </Text>
          </View>
        )}
        {task.comments && (
          <View className="flex-row items-center gap-1">
            <Icon name="message" title="Comments" className="size-3.5 text-muted" />
            <Text className="small">{task.comments}</Text>
          </View>
        )}
        <View className="ml-auto">
          <Avatars people={task.people} />
        </View>
      </View>
    </View>
  );
}
