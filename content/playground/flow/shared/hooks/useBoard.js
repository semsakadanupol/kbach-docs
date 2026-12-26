import { useReducer, useState } from 'react';
import { LABELS, TASKS, boardReducer } from '../lib/board';

/** The board's tasks, the label filter, and the card being dragged. */
export function useBoard() {
  const [tasks, dispatch] = useReducer(boardReducer, TASKS);
  const [filter, setFilter] = useState(null);
  const [dragging, setDragging] = useState(null);
  const move = (id, to, before) => dispatch({ type: 'move', id, to, before });
  return {
    filter,
    dragging,
    labels: LABELS,
    /** a column's cards, with the filter applied */
    tasksIn: (column) =>
      tasks.filter((t) => t.column === column && (!filter || t.labels.includes(filter))),
    countIn: (column) => tasks.filter((t) => t.column === column).length,
    toggleFilter: (label) => setFilter((f) => (f === label ? null : label)),
    move,
    startDrag: setDragging,
    drop: (to, before) => {
      if (dragging) move(dragging, to, before);
      setDragging(null);
    },
    add: (column, title) => dispatch({ type: 'add', column, title }),
  };
}
