// Atelier Nord's script: the work is drawn from data/projects.js with <project-card>, then the
// filter and the form come alive.
import './components/project-card.js';
import { PROJECTS } from './data/projects.js';
import { filter } from './lib/filter.js';
import { contact } from './lib/contact.js';

const grid = document.getElementById('work-grid');
grid.innerHTML = PROJECTS.map(
  (p) =>
    `<project-card ${Object.entries(p)
      .map(([k, v]) => `${k}="${v}"`)
      .join(' ')}></project-card>`,
).join('');

filter(document.getElementById('work-filter'), grid);
contact(document.getElementById('contact-form'));
