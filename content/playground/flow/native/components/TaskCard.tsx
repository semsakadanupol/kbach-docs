import { View } from 'react-native';
import { clsx } from '@kbach/react-native';
import { COLUMNS, type ColumnId, type Task } from '../lib/board';
import type { Board } from '../hooks/useBoard';
import type { CardDrag } from '../hooks/useCardDrag';
import { Appear } from './Appear';
import { Card } from './Card';

/**
 * A card in its lane. Hold it to carry it (hooks/useCardDrag.ts): it fades where it was, and a card
 * it's held over makes room above itself. A screen reader moves it with its actions instead.
 */
export function TaskCard({ task, board, drag }: { task: Task; board: Board; drag: CardDrag }) {
  const others = COLUMNS.filter((c) => c.id !== task.column);
  const held = drag.held?.task.id === task.id;
  const over = drag.over?.before === task.id && !held;
  return (
    <Appear from={0}>
      <View
        {...drag.card(task)}
        accessible
        aria-label={task.title}
        accessibilityHint="Hold to move it"
        accessibilityActions={others.map((c) => ({ name: c.id, label: 'Move to ' + c.title }))}
        onAccessibilityAction={(e: { nativeEvent: { actionName: string } }) =>
          board.move(task.id, e.nativeEvent.actionName as ColumnId)
        }
        className={clsx(over && 'mt-14', held && 'rotate-2 opacity-40')}
      >
        <Card
          task={task}
          className={clsx('shadow-xs', over ? 'border-accent' : 'border-hairline')}
        />
      </View>
    </Appear>
  );
}
