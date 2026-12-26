// <send-sheet>: send money. Pick a person, type the amount (the keypad, or a keyboard), send; then
// a check mark, and it closes itself. open() and close() put data-open on it, and the classes with
// data-open: and group-data-open: do the rest: it rises from a phone's bottom edge, and is a dialog
// in the middle of a wide screen. It stays in the page (inert), so it can slide away too.
import { KEYS, typed } from '../lib/amount.js';
import { CONTACTS } from '../lib/data.js';
import { money } from '../lib/money.js';

const TONES = { amber: 'bg-amber-4', sky: 'bg-sky-4', rose: 'bg-rose-4', violet: 'bg-violet-4' };

const contact = (c, i) => `
  <button data-to="${i}" aria-pressed="${i === 0}" class="group/person flex flex-col items-center gap-1.5 text-xs font-bold text-dim aria-pressed:text-ink">
    <span class="grid size-14 place-items-center rounded-full text-sm font-extrabold text-black/70 ring-mint ring-offset-2 ring-offset-panel transition group-aria-pressed/person:ring-[3px] ${TONES[c.tone]}">${c.initials}</span>
    ${c.name}
  </button>`;

const key = (k) => `
  <button data-key="${k}" aria-label="${k === '⌫' ? 'Delete' : k}" class="grid h-14 place-items-center rounded-2xl text-2xl font-bold transition hover:bg-hush/60 active:(scale-90 bg-hush)">
    ${k === '⌫' ? '<kb-icon name="backspace" class="size-7"></kb-icon>' : k}
  </button>`;

const form = () => `
  <div class="flex items-center justify-between">
    <h2 class="heading">Send money</h2>
    <button data-close aria-label="Close" class="grid size-11 place-items-center rounded-full bg-hush text-dim transition hover:text-ink active:scale-95">
      <kb-icon name="close" class="size-5"></kb-icon>
    </button>
  </div>
  <div class="mt-5 flex gap-4">${CONTACTS.map(contact).join('')}</div>
  <p data-amount class="mt-6 text-center text-5xl font-extrabold tracking-tight tabular-nums data-empty:text-dim/40"></p>
  <p class="mt-1 text-center text-xs font-semibold text-dim">from Everyday •••• 4021</p>
  <div class="mt-4 grid grid-cols-3">${KEYS.map(key).join('')}</div>
  <button data-send class="mt-4 w-full rounded-2xl bg-mint py-4 font-extrabold text-white transition hover:opacity-90 active:scale-[0.98] disabled:(bg-hush text-dim) dark:text-black"></button>`;

const done = (value, name) => `
  <div class="flex flex-col items-center gap-3 py-24">
    <span class="grid size-20 animate-zoom-in place-items-center rounded-full bg-mint text-white dark:text-black">
      <kb-icon name="check" animate="draw" variant="solid" class="size-10"></kb-icon>
    </span>
    <p class="text-2xl font-extrabold">${money(value)} sent</p>
    <p class="text-sm font-semibold text-dim">to ${name}, just now</p>
  </div>`;

class SendSheet extends HTMLElement {
  connectedCallback() {
    this.inert = true;
    this.className =
      'group invisible fixed inset-0 z-20 flex items-end justify-center transition-[visibility] duration-300 data-open:visible sm:items-center';
    this.innerHTML = `
      <div data-close class="absolute inset-0 bg-black/50 opacity-0 backdrop-blur-sm transition duration-300 group-data-open:opacity-100"></div>
      <div role="dialog" aria-modal="true" aria-label="Send money" class="relative max-h-dvh w-full translate-y-full overflow-y-auto rounded-t-[32px] bg-panel px-safe-or-5 pt-3 pb-safe-or-5 shadow-2xl transition duration-300 ease-out group-data-open:translate-y-0 sm:max-w-md sm:translate-y-8 sm:rounded-[32px] sm:pt-6 sm:opacity-0 sm:group-data-open:(translate-y-0 opacity-100)">
        <div class="mx-auto mb-4 h-1.5 w-10 rounded-full bg-hush sm:hidden"></div>
        <div data-body></div>
      </div>`;
    this.body = this.querySelector('[data-body]');
    this.reset();
    this.addEventListener('click', (e) => {
      const button = e.target.closest('[data-close], [data-to], [data-key], [data-send]');
      if (!button) return;
      const { to, key } = button.dataset;
      if (to) this.pick(Number(to));
      else if (key) this.type(key);
      else if ('send' in button.dataset) this.send();
      else this.close();
    });
    this.onKey = (e) => {
      if (!this.hasAttribute('data-open')) return;
      if (e.key === 'Escape') this.close();
      else if (/^[\d.]$/.test(e.key)) this.type(e.key);
      else if (e.key === 'Backspace') this.type('⌫');
    };
    addEventListener('keydown', this.onKey);
  }

  disconnectedCallback() {
    removeEventListener('keydown', this.onKey);
  }

  reset() {
    this.amount = '';
    this.to = 0;
    this.body.innerHTML = form();
    this.show();
  }

  open() {
    this.inert = false;
    this.toggleAttribute('data-open', true);
    // the page behind stays where it is
    document.documentElement.style.overflow = 'hidden';
  }

  close() {
    this.inert = true;
    this.toggleAttribute('data-open', false);
    document.documentElement.style.overflow = '';
  }

  pick(i) {
    this.to = i;
    for (const b of this.querySelectorAll('[data-to]'))
      b.setAttribute('aria-pressed', String(Number(b.dataset.to) === i));
    this.show();
  }

  type(key) {
    this.amount = typed(this.amount, key);
    this.show();
  }

  /** The amount, and what the button says about it. */
  show() {
    const amount = this.querySelector('[data-amount]');
    const send = this.querySelector('[data-send]');
    if (!amount) return;
    const value = Number(this.amount) || 0;
    amount.textContent = '$' + (this.amount || '0');
    amount.toggleAttribute('data-empty', !this.amount);
    send.disabled = value === 0;
    send.textContent = value
      ? `Send ${money(value)} to ${CONTACTS[this.to].name}`
      : 'Type an amount';
  }

  send() {
    this.body.innerHTML = done(Number(this.amount), CONTACTS[this.to].name);
    setTimeout(() => this.close(), 1400);
    // (once it has slid away)
    setTimeout(() => this.reset(), 1800);
  }
}

customElements.define('send-sheet', SendSheet);
