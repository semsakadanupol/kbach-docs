// <transaction-table>: the latest payments, with a filter by status and a search by name.
import { TRANSACTIONS } from '../lib/data.js';
import { formatMoney } from '../lib/format.js';
import { TONE_SOFT } from './tones.js';

const FILTERS = ['all', 'paid', 'pending', 'failed'];
const STATUS = {
  paid: 'bg-gain/12 text-gain',
  pending: 'bg-amber-5/15 text-amber-9 dark:text-amber-3',
  failed: 'bg-loss/12 text-loss',
};

const initials = (name) =>
  name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('');

// (a phone has no room for the status column: what isn't paid says so under the name. A failed
// payment never came in: its amount is crossed out)
const row = (t) => `
  <tr class="animate-fade-in transition hover:bg-raised/60 *:px-5 *:py-3.5 sm:*:px-6">
    <td>
      <div class="flex items-center gap-3">
        <span class="grid size-9 shrink-0 place-items-center rounded-xl text-xs font-bold ${TONE_SOFT[t.tone]}">${initials(t.name)}</span>
        <div class="min-w-0">
          <p class="truncate font-medium">${t.name}</p>
          <p class="truncate text-xs text-muted">${t.detail}${t.status === 'paid' ? '' : `<span class="md:hidden"> · <span class="capitalize">${t.status}</span></span>`}</p>
        </div>
      </div>
    </td>
    <td class="text-muted max-sm:hidden">${t.date}</td>
    <td class="max-md:hidden">
      <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${STATUS[t.status]}">
        <span class="size-1.5 rounded-full bg-current"></span>${t.status}
      </span>
    </td>
    <td data-money="${t.status === 'failed' ? 'none' : t.amount > 0 ? 'in' : 'out'}" class="text-right font-mono font-medium tabular-nums data-[money=in]:text-gain data-[money=none]:(text-muted line-through)">${t.amount > 0 ? '+' : ''}${formatMoney(t.amount)}</td>
  </tr>`;

class TransactionTable extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3 p-5 sm:px-6">
        <h2 class="text-lg font-semibold tracking-tight">Transactions</h2>
        <div class="flex flex-wrap items-center gap-2">
          <div role="tablist" aria-label="Status" class="flex rounded-xl bg-raised p-1 text-xs font-semibold">
            ${FILTERS.map((f) => `<button role="tab" data-filter="${f}" class="segment capitalize aria-selected:(bg-surface text-ink shadow-sm)">${f}</button>`).join('')}
          </div>
          <input placeholder="Find a name" class="h-9 w-40 rounded-xl border border-line bg-surface px-3 text-sm outline-none transition placeholder:text-muted focus:(border-brand ring-4 ring-brand/15) pointer-coarse:h-11" />
        </div>
      </div>
      <table class="w-full table-fixed text-sm">
        <thead class="border-y border-line bg-raised/60 text-left text-xs text-muted">
          <tr class="*:px-5 *:py-2.5 *:font-medium sm:*:px-6">
            <th>Name</th>
            <th class="w-[18%] max-sm:hidden">Date</th>
            <th class="w-[20%] max-md:hidden">Status</th>
            <th class="w-36 text-right sm:w-40">Amount</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-line"></tbody>
      </table>
      <p data-none hidden class="p-10 text-center text-sm text-muted">Nothing matches.</p>`;
    this.filter = 'all';
    this.querySelector('input').addEventListener('input', () => this.show());
    this.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-filter]');
      if (!tab) return;
      this.filter = tab.dataset.filter;
      this.show();
    });
    this.show();
  }

  show() {
    const query = this.querySelector('input').value.toLowerCase();
    const shown = TRANSACTIONS.filter(
      (t) =>
        (this.filter === 'all' || t.status === this.filter) && t.name.toLowerCase().includes(query),
    );
    for (const tab of this.querySelectorAll('[data-filter]'))
      tab.setAttribute('aria-selected', String(tab.dataset.filter === this.filter));
    this.querySelector('tbody').innerHTML = shown.map(row).join('');
    this.querySelector('[data-none]').hidden = shown.length > 0;
  }
}

customElements.define('transaction-table', TransactionTable);
