// <activity-ring>: today's steps as a ring, filled clockwise from the top. It draws itself as the
// page opens (animate-ring, from kbach.config.js).
import { GOAL, TODAY, fmt } from '../lib/data.js';

const R = 80;
const CIRCLE = 2 * Math.PI * R;

class ActivityRing extends HTMLElement {
  connectedCallback() {
    const length = Math.min(1, TODAY.steps / GOAL.steps) * CIRCLE;
    this.classList.add('relative', 'grid', 'size-52', 'place-items-center');
    this.innerHTML = `
      <svg viewBox="0 0 180 180" class="absolute inset-0 size-full -rotate-90" aria-hidden="true">
        <circle cx="90" cy="90" r="${R}" fill="none" stroke-width="13" class="stroke-white/12" />
        <circle cx="90" cy="90" r="${R}" fill="none" stroke-width="13" stroke-linecap="round" stroke-dasharray="${length} ${CIRCLE}" class="animate-ring stroke-volt" />
      </svg>
      <div class="relative text-center">
        <p class="text-4xl font-extrabold tabular-nums">${fmt(TODAY.steps)}</p>
        <p class="text-xs font-semibold text-white/50">of ${fmt(GOAL.steps)} steps</p>
      </div>`;
  }
}

customElements.define('activity-ring', ActivityRing);
