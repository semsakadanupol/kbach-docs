import { View } from 'react-native';
import { clsx } from '@kbach/react-native';
import { COLUMNS } from '../lib/board';

import { Appear } from './Appear';
import { Card } from './Card';

/**
 * A card in its lane. Hold it to carry it (hooks/useCardDrag.ts): it fades where it was, and a card
 * it's held over makes room above itself. A screen reader moves it with its actions instead.
 */
export function TaskCard({ task, board, drag }) {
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
        onAccessibilityAction={(e) => board.move(task.id, e.nativeEvent.actionName)}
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
