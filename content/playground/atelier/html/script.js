// Atelier Nord's script: the work is drawn from data/projects.js with <project-card>, then the
// menu, the filter, the form and the journal's row come alive.
import './components/project-card.js';
import { PROJECTS } from './data/projects.js';
import { menu } from './lib/menu.js';
import { filter } from './lib/filter.js';
import { contact } from './lib/contact.js';
import { dragRow } from './lib/dragRow.js';

const grid = document.getElementById('work-grid');
grid.innerHTML = PROJECTS.map(
  (p) =>
    `<project-card ${Object.entries(p)
      .map(([k, v]) => `${k}="${v}"`)
      .join(' ')}></project-card>`,
).join('');

menu(document.getElementById('menu'), document.getElementById('menu-panel'));
filter(document.getElementById('work-filter'), grid);
contact(document.getElementById('contact-form'));
dragRow(document.getElementById('journal-row'));
