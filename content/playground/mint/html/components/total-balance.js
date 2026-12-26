// <total-balance>: every card's money together, and an eye that hides it from people looking over
// your shoulder.
import { CARDS } from '../lib/data.js';
import { money } from '../lib/money.js';

class TotalBalance extends HTMLElement {
  connectedCallback() {
    const total = money(CARDS.reduce((sum, c) => sum + c.balance, 0));
    this.classList.add('mt-1', 'flex', 'items-center', 'gap-3');
    this.innerHTML = `
      <h1 class="text-[40px] leading-tight font-extrabold tracking-tight tabular-nums sm:text-5xl">${total}</h1>
      <button aria-label="Hide balance" class="grid size-11 shrink-0 place-items-center rounded-full bg-hush transition hover:opacity-80 active:scale-95">
        <kb-icon name="eye" class="size-5"></kb-icon>
      </button>`;
    const amount = this.querySelector('h1');
    const button = this.querySelector('button');
    let hidden = false;
    button.addEventListener('click', () => {
      hidden = !hidden;
      amount.textContent = hidden ? '$ ••••••' : total;
      button.setAttribute('aria-label', hidden ? 'Show balance' : 'Hide balance');
      button.querySelector('kb-icon').setAttribute('name', hidden ? 'eye-off' : 'eye');
    });
  }
}

customElements.define('total-balance', TotalBalance);
