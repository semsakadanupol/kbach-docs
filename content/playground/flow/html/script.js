// Flow's script: its components, the people in the header, and a column for each name in
// lib/board.js.
import './components/label-filter.js';
import './components/board-column.js';
import './components/task-card.js';
import { avatars } from './components/avatars.js';
import { COLUMNS, PEOPLE } from './lib/board.js';

document.getElementById('people').innerHTML = avatars(PEOPLE, 'size-8 text-xs');
document.getElementById('board').innerHTML = COLUMNS.map(
  (c) => `<board-column column="${c.id}" name="${c.title}"></board-column>`,
).join('');
