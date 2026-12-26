// Lumen '27's script: its components, and the speakers and programme drawn from data/.
import './components/count-down.js';
import './components/speaker-card.js';
import './components/session-row.js';
import { SPEAKERS } from './data/speakers.js';
import { DAYS } from './data/schedule.js';
import { tabs } from './lib/tabs.js';

const attrs = (o) =>
  Object.entries(o)
    .map(([k, v]) => `${k}="${v}"`)
    .join(' ');

document.getElementById('speakers-grid').innerHTML = SPEAKERS.map(
  (s) => `<speaker-card ${attrs(s)}></speaker-card>`,
).join('');

document.getElementById('day-tabs').innerHTML = DAYS.map(
  (d, i) => `
    <button role="tab" id="day-${i}" aria-controls="day-panel-${i}" class="min-h-11 rounded-full border border-rule px-5 py-2 font-mono text-sm transition hover:border-ink aria-selected:(border-ink bg-ink text-paper)">
      ${d.day}
    </button>`,
).join('');
document.getElementById('day-panels').innerHTML = DAYS.map(
  (d, i) => `
    <div role="tabpanel" id="day-panel-${i}" aria-labelledby="day-${i}" class="animate-fade-in border-t border-rule">
      ${d.sessions.map((s) => `<session-row ${attrs(s)}></session-row>`).join('')}
    </div>`,
).join('');
tabs(document.getElementById('day-tabs'));
