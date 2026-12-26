// Stride's script: its components, and the day's numbers and workouts drawn from lib/data.js.
import './components/activity-ring.js';
import './components/week-chart.js';
import './components/heart-tile.js';
import './components/workout-card.js';
import './components/tab-bar.js';
import { TODAY, WORKOUTS } from './lib/data.js';

document.getElementById('stats').innerHTML = [
  [TODAY.calories, 'kcal'],
  [TODAY.km, 'km'],
  [TODAY.minutes, 'active min'],
]
  .map(
    ([value, unit]) => `
    <div>
      <dt class="mt-0.5 text-[11px] font-medium text-white/50">${unit}</dt>
      <dd class="m-0 text-lg font-bold tabular-nums">${value}</dd>
    </div>`,
  )
  .join('');

document.getElementById('workouts').innerHTML = WORKOUTS.map(
  (w) =>
    `<workout-card ${Object.entries(w)
      .map(([k, v]) => `data-${k}="${v}"`)
      .join(' ')}></workout-card>`,
).join('');
