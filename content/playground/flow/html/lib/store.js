// The board's state, around the reducer in board.js: the cards, the label filter and the card being
// dragged. A component calls board.watch(fn), and fn runs now and after every change.
import { TASKS, boardReducer } from './board.js';

const watchers = new Set();
const changed = () => watchers.forEach((fn) => fn());

export const board = {
  tasks: TASKS,
  filter: null,
  dragging: null,
  watch(fn) {
    watchers.add(fn);
    fn();
  },
  task: (id) => board.tasks.find((t) => t.id === id),
  countIn: (column) => board.tasks.filter((t) => t.column === column).length,
  /** a column's cards, with the filter applied */
  tasksIn: (column) =>
    board.tasks.filter(
      (t) => t.column === column && (!board.filter || t.labels.includes(board.filter)),
    ),
  toggleFilter(label) {
    board.filter = board.filter === label ? null : label;
    changed();
  },
  add(column, title) {
    board.tasks = boardReducer(board.tasks, { type: 'add', column, title });
    changed();
  },
  startDrag(id) {
    board.dragging = id;
    changed();
  },
  drop(to, before) {
    if (board.dragging)
      board.tasks = boardReducer(board.tasks, { type: 'move', id: board.dragging, to, before });
    board.startDrag(null);
  },
};

/** data-over on an element while a card is held over it; onDrop when it's let go there. */
export function dropTarget(el, onDrop) {
  el.addEventListener('dragover', (e) => {
    e.preventDefault();
    el.dataset.over = '';
  });
  el.addEventListener('dragleave', (e) => {
    if (!el.contains(e.relatedTarget)) delete el.dataset.over;
  });
  el.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();
    delete el.dataset.over;
    onDrop();
  });
}
