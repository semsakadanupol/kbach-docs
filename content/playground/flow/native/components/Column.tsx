import { Pressable, Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import { Icon } from '@kbach/icons/react-native';
import type { ColumnId } from '../lib/board';
import type { Board } from '../hooks/useBoard';
import type { CardDrag } from '../hooks/useCardDrag';
import { AddCard } from './AddCard';
import { TaskCard } from './TaskCard';

/** A lane of cards. While a card is held over it, it lights up. */
export function Column({
  id,
  title,
  board,
  drag,
}: {
  id: ColumnId;
  title: string;
  board: Board;
  drag: CardDrag;
}) {
  const tasks = board.tasksIn(id);
  return (
    <View
      ref={drag.lane(id)}
      collapsable={false}
      className={clsx(
        'w-72 rounded-2xl border-2 p-1.5',
        drag.over?.column === id ? 'border-accent/40 bg-accent/8' : 'border-transparent bg-lane',
      )}
    >
      <View className="flex-row items-center gap-2 px-2 pt-1 pb-3">
        <View
          className={clsx(
            'size-2.5 rounded-full',
            id === 'backlog' && 'bg-zinc-4',
            id === 'doing' && 'bg-amber-5',
            id === 'review' && 'bg-violet-5',
            id === 'done' && 'bg-emerald-5',
          )}
        />
        <Text className="font-sans-semibold text-sm leading-5 text-ink">{title}</Text>
        <View className="rounded-full bg-ink/8 px-2">
          <Text className="font-sans-semibold text-xs leading-4 text-muted">
            {board.countIn(id)}
          </Text>
        </View>
        <Pressable
          aria-label={'More for ' + title}
          className="-my-3 -mr-1.5 ml-auto size-11 items-center justify-center rounded-lg active:bg-ink/5"
        >
          <Icon name="more-horizontal" className="size-4 text-muted" />
        </Pressable>
      </View>
      <View className="min-h-24 gap-2">
        {tasks.map((t) => (
          <TaskCard key={t.id} task={t} board={board} drag={drag} />
        ))}
        {tasks.length === 0 && (
          <View className="flex-1 items-center justify-center rounded-xl border-2 border-dashed border-hairline p-6">
            <Text className="small">Drop a card here</Text>
          </View>
        )}
      </View>
      <View className="mt-2">
        <AddCard column={id} onAdd={board.add} />
      </View>
    </View>
  );
}
