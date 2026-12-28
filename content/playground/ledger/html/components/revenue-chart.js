// <revenue-chart>: income and spending by month, as two curves, drawn as wide as the card, so the
// words and lines keep their size on a phone. Moving the pointer over it shows that month's numbers
// beside a crosshair; 6M / 12M picks how far back it goes.
import { MONTHS } from '../lib/data.js';
import { areaPath, formatMoney, smoothPath, toPoints } from '../lib/format.js';

const RANGES = [6, 12];

class RevenueChart extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p class="text-sm font-medium text-muted">Cash flow</p>
          <p data-total class="mt-1 font-mono text-3xl font-medium tracking-tight tabular-nums"></p>
          <div class="mt-3 flex gap-4 text-xs text-muted">
            <span class="flex items-center gap-1.5"><span class="size-2 rounded-full bg-brand"></span> Income</span>
            <span class="flex items-center gap-1.5"><span class="size-2 rounded-full bg-violet-5"></span> Spending</span>
          </div>
        </div>
        <div role="group" aria-label="Range" class="flex rounded-xl bg-raised p-1 text-xs font-semibold">
          ${RANGES.map((r) => `<button data-range="${r}" class="segment aria-pressed:(bg-surface text-ink shadow-sm)">${r}M</button>`).join('')}
        </div>
      </div>
      <div data-box class="relative mt-auto pt-6">
        <svg class="block w-full touch-pan-y overflow-visible"></svg>
        <div data-tip class="pointer-events-none absolute top-0 rounded-xl border border-line bg-surface/90 px-3 py-2 text-xs shadow-lg backdrop-blur transition-[left] duration-150">
          <p data-month class="font-semibold"></p>
          <p class="mt-1 flex justify-between gap-4 text-muted">Income <span data-income class="font-mono text-ink"></span></p>
          <p class="flex justify-between gap-4 text-muted">Spending <span data-spend class="font-mono text-ink"></span></p>
        </div>
      </div>`;
    this.svg = this.querySelector('svg');
    this.addEventListener('click', (e) => {
      const button = e.target.closest('[data-range]');
      if (button) this.draw(Number(button.dataset.range));
    });
    this.svg.addEventListener('pointermove', (e) => {
      const box = this.svg.getBoundingClientRect();
      const at = Math.round(((e.clientX - box.left) / box.width) * (this.shown.length - 1));
      this.point(Math.min(this.shown.length - 1, Math.max(0, at)));
    });
    this.svg.addEventListener('pointerleave', () => this.point(this.shown.length - 1));
    this.range = 12;
    new ResizeObserver(([entry]) => {
      this.width = entry.contentRect.width;
      this.draw(this.range);
    }).observe(this.querySelector('[data-box]'));
  }

  /** The curves of the last months. */
  draw(range) {
    const W = this.width;
    const narrow = W < 480;
    const H = narrow ? 160 : 260;
    this.range = range;
    this.svg.setAttribute('viewBox', `0 0 ${W} ${H + 24}`);
    this.svg.setAttribute('height', H + 24);
    const shown = MONTHS.slice(-range);
    const max = Math.max(...shown.map((m) => m.income)) * 1.15;
    const points = (of) =>
      toPoints(
        shown.map((m) => m[of]),
        W,
        H,
        max,
      );
    this.shown = shown;
    this.income = points('income');
    this.spend = points('spend');
    for (const b of this.querySelectorAll('[data-range]'))
      b.setAttribute('aria-pressed', String(Number(b.dataset.range) === range));
    this.querySelector('[data-total]').textContent = formatMoney(
      shown.reduce((sum, m) => sum + m.income - m.spend, 0),
    );
    const anchor = (i) => (i === 0 ? 'start' : i === shown.length - 1 ? 'end' : 'middle');
    // (a gradient's currentColor is its own color, not the path's: text-brand is on it)
    this.svg.innerHTML = `
      <defs>
        <linearGradient id="income-fill" x1="0" x2="0" y1="0" y2="1" class="text-brand">
          <stop offset="0%" stop-color="currentColor" stop-opacity="0.28" />
          <stop offset="100%" stop-color="currentColor" stop-opacity="0" />
        </linearGradient>
      </defs>
      ${[0, 1, 2, 3].map((i) => `<line x1="0" x2="${W}" y1="${(H / 3) * i}" y2="${(H / 3) * i}" stroke-dasharray="4 6" class="stroke-line" />`).join('')}
      <g class="text-brand">
        <path d="${areaPath(this.income, H)}" fill="url(#income-fill)" />
        <path d="${smoothPath(this.income)}" fill="none" stroke="currentColor" stroke-width="2.5" />
      </g>
      <path d="${smoothPath(this.spend)}" fill="none" stroke-width="2.5" stroke-dasharray="6 6" class="stroke-violet-5" />
      <line data-cross y1="0" y2="${H}" class="stroke-ink/20" />
      <circle data-dot="income" r="6" stroke-width="3" class="fill-surface stroke-brand" />
      <circle data-dot="spend" r="5" stroke-width="3" class="fill-surface stroke-violet-5" />
      ${shown.map((m, i) => `<text data-label ${!narrow || range === 6 || i % 2 === 1 ? '' : 'visibility="hidden"'} x="${this.income[i].x}" y="${H + 20}" text-anchor="${anchor(i)}" class="fill-muted text-[11px] transition data-on:(fill-ink font-semibold)">${m.month}</text>`).join('')}`;
    this.point(shown.length - 1);
  }

  /** The crosshair on one month, with its numbers beside it. */
  point(at) {
    const { shown, income, svg } = this;
    const month = shown[at];
    const cross = svg.querySelector('[data-cross]');
    cross.setAttribute('x1', income[at].x);
    cross.setAttribute('x2', income[at].x);
    for (const dot of svg.querySelectorAll('[data-dot]')) {
      const p = this[dot.dataset.dot][at];
      dot.setAttribute('cx', p.x);
      dot.setAttribute('cy', p.y);
    }
    svg
      .querySelectorAll('[data-label]')
      .forEach((label, i) => label.toggleAttribute('data-on', i === at));
    const tip = this.querySelector('[data-tip]');
    tip.style.left = `${(income[at].x / this.width) * 100}%`;
    tip.style.transform = `translateX(${at > shown.length / 2 ? 'calc(-100% - 12px)' : '12px'})`;
    this.querySelector('[data-month]').textContent = `${month.month} 2026`;
    this.querySelector('[data-income]').textContent = formatMoney(month.income, true);
    this.querySelector('[data-spend]').textContent = formatMoney(month.spend, true);
  }
}

customElements.define('revenue-chart', RevenueChart);
