// <card-carousel>: the cards in a row that snaps card by card, each drawn with a gradient, two soft
// circles, a chip and its masked number. The dots follow the row, and go to a card.
import { CARDS } from '../lib/data.js';
import { money } from '../lib/money.js';

const TONES = {
  mint: 'bg-linear-to-br from-emerald-5 to-teal-7 shadow-emerald-6/25',
  night: 'bg-linear-to-br from-zinc-9 to-zinc-12 shadow-black/25',
  coral: 'bg-linear-to-br from-orange-5 to-rose-6 shadow-orange-5/25',
};

const card = (c) => `
  <article class="relative flex h-52 w-[88%] max-w-sm shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[28px] p-6 text-white shadow-xl ${TONES[c.tone]}">
    <div class="absolute -top-16 -right-10 size-48 rounded-full bg-white/15"></div>
    <div class="absolute -bottom-20 -left-6 size-40 rounded-full bg-black/10"></div>
    <div class="relative flex items-start justify-between">
      <div>
        <p class="text-xs font-bold text-white/80">${c.label}</p>
        <p class="mt-1 text-2xl font-extrabold tabular-nums">${money(c.balance)}</p>
      </div>
      <p class="text-lg font-black italic">mint</p>
    </div>
    <div class="relative flex items-end justify-between">
      <span class="relative h-8 w-11 rounded-md bg-amber-3/90">
        <span class="absolute inset-x-0 top-3.5 h-px bg-amber-7/50"></span>
        <span class="absolute inset-y-0 left-5 w-px bg-amber-7/50"></span>
      </span>
      <p class="font-bold tracking-[3px]">•••• ${c.last4}</p>
    </div>
  </article>`;

const dot = (c) => `
  <button aria-label="Show ${c.label}" class="group grid h-6 place-items-center px-1 pointer-coarse:(h-11 min-w-11)">
    <span class="h-1.5 w-1.5 rounded-full bg-dim/40 transition-all duration-300 group-aria-[current=true]:(w-6 bg-ink)"></span>
  </button>`;

class CardCarousel extends HTMLElement {
  connectedCallback() {
    this.classList.add('block');
    this.innerHTML = `
      <div data-row class="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-6 [scrollbar-width:none]">${CARDS.map(card).join('')}</div>
      <div data-dots class="-mt-3 flex justify-center">${CARDS.map(dot).join('')}</div>`;
    const row = this.querySelector('[data-row]');
    const dots = [...this.querySelectorAll('[data-dots] button')];
    const room = () => row.scrollWidth - row.clientWidth;
    const follow = () => {
      const page = Math.round((row.scrollLeft / Math.max(1, room())) * (dots.length - 1));
      dots.forEach((d, i) => d.setAttribute('aria-current', String(i === page)));
    };
    row.addEventListener('scroll', follow, { passive: true });
    dots.forEach((d, i) =>
      d.addEventListener('click', () =>
        row.scrollTo({ left: (room() * i) / (dots.length - 1), behavior: 'smooth' }),
      ),
    );
    follow();
  }
}

customElements.define('card-carousel', CardCarousel);
