// <stat-card stat="Income">: one number, how it moved since last month, and its last twelve weeks
// as a small line.
import { STATS } from '../lib/data.js';
import { formatCount, formatMoney, smoothPath, toPoints } from '../lib/format.js';

const sparkline = (values, tone) => {
  const points = toPoints(values, 100, 32, Math.max(...values), Math.min(...values));
  const last = points[points.length - 1];
  return `
    <svg viewBox="-2 -4 104 40" aria-hidden="true" class="h-9 w-24 shrink-0 transition sm:w-14 2xl:w-24 group-hover:scale-110 ${tone}">
      <path d="${smoothPath(points)}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      <circle cx="${last.x}" cy="${last.y}" r="3" fill="currentColor" />
    </svg>`;
};

class StatCard extends HTMLElement {
  connectedCallback() {
    const stat = STATS.find((s) => s.label === this.getAttribute('stat'));
    const up = stat.change >= 0;
    // spending going down is good news
    const good = stat.label === 'Spending' ? !up : up;
    this.innerHTML = `
      <div class="flex items-center justify-between">
        <p class="text-sm font-medium text-muted">${stat.label}</p>
        <span class="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold ${good ? 'bg-gain/12 text-gain' : 'bg-loss/12 text-loss'}">
          <kb-icon name="${up ? 'trending-up' : 'trending-down'}" class="size-3.5"></kb-icon>
          ${Math.abs(stat.change)}%
        </span>
      </div>
      <div class="mt-4 flex items-end justify-between gap-3">
        <p class="font-mono text-2xl font-medium tracking-tight tabular-nums xl:text-xl 2xl:text-2xl">${stat.kind === 'money' ? formatMoney(stat.value) : formatCount(stat.value)}</p>
        ${sparkline(stat.series, good ? 'text-gain' : 'text-loss')}
      </div>`;
  }
}

customElements.define('stat-card', StatCard);
