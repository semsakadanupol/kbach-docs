// <activity-list>: recent payments, a group per day; money in is green.
import { ACTIVITY } from '../lib/data.js';
import { money } from '../lib/money.js';

const payment = (p) => `
  <li class="flex items-center gap-3 py-3">
    <span class="grid size-11 shrink-0 place-items-center rounded-2xl bg-hush text-xl">${p.emoji}</span>
    <div class="min-w-0 flex-1">
      <p class="truncate text-[15px] font-bold">${p.name}</p>
      <p class="truncate text-xs font-semibold text-dim">${p.detail}</p>
    </div>
    <p ${p.amount > 0 ? 'data-in' : ''} class="text-[15px] font-extrabold tabular-nums data-in:text-mint">${money(p.amount, true)}</p>
  </li>`;

class ActivityList extends HTMLElement {
  connectedCallback() {
    this.classList.add('block', 'space-y-5');
    this.innerHTML = ACTIVITY.map(
      (day) => `
        <div>
          <h3 class="mb-2 text-xs font-bold tracking-widest text-dim uppercase">${day.title}</h3>
          <ul class="divide-y divide-hush rounded-3xl bg-panel px-4 py-1">${day.data.map(payment).join('')}</ul>
        </div>`,
    ).join('');
  }
}

customElements.define('activity-list', ActivityList);
