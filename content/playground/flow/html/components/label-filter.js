// <label-filter>: a pill per label; the picked one has a ring and the others fade. On a finger the
// pills grow their hit area up and down only, so neighbors don't take each other's taps.
import { LABELS } from '../lib/board.js';
import { board } from '../lib/store.js';
import { labelPill } from './label-pill.js';

class LabelFilter extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <span class="mr-1 text-xs font-medium text-muted">Filter</span>
      ${LABELS.map((l) => `<button data-label="${l}" class="relative rounded-full ring-2 ring-transparent transition after:absolute after:inset-x-0 after:-inset-y-2.5 hover:scale-105 aria-pressed:ring-accent data-off:opacity-40">${labelPill(l, 'px-2.5 py-1')}</button>`).join('')}
      <span data-clear hidden class="animate-fade-in"><button class="tool-btn h-7 text-xs">Clear</button></span>`;
    this.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      if (button) board.toggleFilter(button.dataset.label ?? board.filter);
    });
    board.watch(() => {
      for (const b of this.querySelectorAll('[data-label]')) {
        const on = b.dataset.label === board.filter;
        b.setAttribute('aria-pressed', String(on));
        b.toggleAttribute('data-off', !!board.filter && !on);
      }
      this.querySelector('[data-clear]').hidden = !board.filter;
    });
  }
}

customElements.define('label-filter', LabelFilter);
