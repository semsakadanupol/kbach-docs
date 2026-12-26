import { useReducer, useState } from 'react';
import { LABELS, TASKS, boardReducer, type ColumnId, type Label } from '../lib/board';

/** The board's tasks, the label filter, and the card being dragged. */
export function useBoard() {
  const [tasks, dispatch] = useReducer(boardReducer, TASKS);
  const [filter, setFilter] = useState<Label | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const move = (id: string, to: ColumnId, before?: string) =>
    dispatch({ type: 'move', id, to, before });
  return {
    filter,
    dragging,
    labels: LABELS,
    /** a column's cards, with the filter applied */
    tasksIn: (column: ColumnId) =>
      tasks.filter((t) => t.column === column && (!filter || t.labels.includes(filter))),
    countIn: (column: ColumnId) => tasks.filter((t) => t.column === column).length,
    toggleFilter: (label: Label) => setFilter((f) => (f === label ? null : label)),
    move,
    startDrag: setDragging,
    drop: (to: ColumnId, before?: string) => {
      if (dragging) move(dragging, to, before);
      setDragging(null);
    },
    add: (column: ColumnId, title: string) => dispatch({ type: 'add', column, title }),
  };
}

export type Board = ReturnType<typeof useBoard>;
