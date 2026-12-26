// <spending-donut>: where the money went, a ring of arcs, one per category. Pointing at a category
// lifts its arc and fades the others (data-on and data-off, on the arcs).
import { CATEGORIES } from '../lib/data.js';
import { formatMoney } from '../lib/format.js';
import { TONE_TEXT } from './tones.js';

const R = 70;
const CIRCLE = 2 * Math.PI * R;
const total = CATEGORIES.reduce((sum, c) => sum + c.amount, 0);
const lengthOf = (c) => (c.amount / total) * CIRCLE;

// each arc starts where the ones before it end
const arc = (c, i) => `
  <circle cx="90" cy="90" r="${R}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-dasharray="${Math.max(0, lengthOf(c) - 4)} ${CIRCLE}" stroke-dashoffset="${-CATEGORIES.slice(0, i).reduce((sum, b) => sum + lengthOf(b), 0)}" class="stroke-[16px] transition-all duration-300 data-off:opacity-25 data-on:stroke-[22px] ${TONE_TEXT[c.tone]}" />`;

const row = (c, i) => `
  <li data-row="${i}" class="flex cursor-default items-center gap-3 rounded-lg px-2 py-1.5 text-sm transition hover:bg-raised">
    <span class="size-2.5 rounded-full bg-current ${TONE_TEXT[c.tone]}"></span>
    <span class="flex-1">${c.name}</span>
    <span class="font-mono text-muted tabular-nums">${Math.round((c.amount / total) * 100)}%</span>
  </li>`;

class SpendingDonut extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <p class="text-sm font-medium text-muted">Spending this month</p>
      <div class="relative mx-auto my-6 size-48">
        <svg viewBox="0 0 180 180" class="size-full -rotate-90">${CATEGORIES.map(arc).join('')}</svg>
        <div class="absolute inset-0 grid place-content-center text-center">
          <p data-name class="text-xs text-muted"></p>
          <p data-amount class="font-mono text-xl font-medium tabular-nums"></p>
        </div>
      </div>
      <ul class="mt-auto space-y-1">${CATEGORIES.map(row).join('')}</ul>`;
    const arcs = this.querySelectorAll('circle');
    const lift = (at) => {
      const one = CATEGORIES[at];
      arcs.forEach((a, i) => {
        a.toggleAttribute('data-on', i === at);
        a.toggleAttribute('data-off', !!one && i !== at);
      });
      this.querySelector('[data-name]').textContent = one ? one.name : 'Total';
      this.querySelector('[data-amount]').textContent = formatMoney(one ? one.amount : total, true);
    };
    this.querySelectorAll('[data-row]').forEach((li, i) => {
      li.addEventListener('pointerenter', () => lift(i));
      li.addEventListener('pointerleave', () => lift(-1));
    });
    lift(-1);
  }
}

customElements.define('spending-donut', SpendingDonut);
