// <week-chart>: the week as bars, against the goal line. A click on a bar reads its day; Steps /
// Calories switches what they measure. The bars stay in the page and only change their height, so
// they grow and shrink to it (transition-all).
import { DAY_NAMES, GOAL, WEEK, fmt, scaleOf } from '../lib/data.js';

const METRICS = ['steps', 'calories'];

class WeekChart extends HTMLElement {
  connectedCallback() {
    this.classList.add('tile', 'block');
    this.innerHTML = `
      <div class="flex items-start justify-between gap-3">
        <div>
          <p data-day class="caption"></p>
          <p class="mt-1 text-3xl font-extrabold tabular-nums">
            <span data-value></span>
            <span data-unit class="text-base font-semibold text-dim"></span>
          </p>
        </div>
        <div role="group" aria-label="Measure" class="flex rounded-full bg-track p-1">
          ${METRICS.map((m) => `<button data-metric="${m}" class="h-9 rounded-full px-4 text-xs font-bold text-dim capitalize transition hover:text-ink aria-pressed:(bg-ink text-screen) pointer-coarse:h-11">${m}</button>`).join('')}
        </div>
      </div>
      <div class="relative -mx-1 mt-6 flex h-36 items-end">
        <div data-line class="absolute inset-x-1 border-t border-dashed border-dim/50 transition-all duration-500"></div>
        ${WEEK.map((_, i) => `<button data-bar="${i}" class="group flex h-full flex-1 items-end justify-center px-1"><span class="relative w-full max-w-9 rounded-full bg-track transition-all duration-500 group-hover:opacity-80 group-data-goal:bg-ink group-aria-pressed:bg-volt"></span></button>`).join('')}
      </div>
      <div class="-mx-1 mt-2 flex text-center text-xs font-bold text-dim" aria-hidden="true">
        ${WEEK.map((d) => `<span data-name class="flex-1 data-on:text-ink">${d.day}</span>`).join('')}
      </div>`;
    this.metric = 'steps';
    this.picked = WEEK.length - 1;
    this.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      if (!button) return;
      if (button.dataset.metric) this.metric = button.dataset.metric;
      else this.picked = Number(button.dataset.bar);
      this.show();
    });
    this.show();
  }

  show() {
    const { metric, picked } = this;
    const max = scaleOf(metric);
    const share = (n) => `${(n / max) * 100}%`;
    this.querySelector('[data-day]').textContent = DAY_NAMES[picked];
    this.querySelector('[data-value]').textContent = fmt(WEEK[picked][metric]);
    this.querySelector('[data-unit]').textContent = metric === 'steps' ? 'steps' : 'kcal';
    this.querySelector('[data-line]').style.bottom = share(GOAL[metric]);
    for (const b of this.querySelectorAll('[data-metric]'))
      b.setAttribute('aria-pressed', String(b.dataset.metric === metric));
    this.querySelectorAll('[data-bar]').forEach((b, i) => {
      const value = WEEK[i][metric];
      b.firstElementChild.style.height = share(value);
      b.setAttribute('aria-pressed', String(i === picked));
      b.setAttribute('aria-label', `${DAY_NAMES[i]}: ${fmt(value)}`);
      b.toggleAttribute('data-goal', value >= GOAL[metric]);
    });
    this.querySelectorAll('[data-name]').forEach((n, i) =>
      n.toggleAttribute('data-on', i === picked),
    );
  }
}

customElements.define('week-chart', WeekChart);
