// Ledger's script: its components, and the four numbers at the top, drawn from lib/data.js.
import './components/side-bar.js';
import './components/stat-card.js';
import './components/revenue-chart.js';
import './components/spending-donut.js';
import './components/transaction-table.js';
import { STATS } from './lib/data.js';

document.getElementById('stats').innerHTML = STATS.map(
  (s) =>
    `<stat-card stat="${s.label}" class="card group block p-5 transition hover:-translate-y-0.5 hover:shadow-lg"></stat-card>`,
).join('');
document
  .getElementById('menu')
  .addEventListener('click', () => document.querySelector('side-bar').open());
