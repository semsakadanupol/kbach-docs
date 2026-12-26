// <board-column column="doing" name="In progress">: a lane of cards. While a card is dragged over
// it, it lights up; dropped on its empty space, the card goes to the end. "Add a card" at its foot
// opens into a small form: Enter adds, Esc closes.
import { board, dropTarget } from '../lib/store.js';

const DOTS = {
  backlog: 'bg-zinc-4',
  doing: 'bg-amber-5',
  review: 'bg-violet-5',
  done: 'bg-emerald-5',
};

class BoardColumn extends HTMLElement {
  connectedCallback() {
    const column = this.getAttribute('column');
    const name = this.getAttribute('name');
    this.className =
      'flex w-72 shrink-0 flex-col rounded-2xl bg-lane p-2 ring-2 ring-transparent transition data-over:(bg-accent/8 ring-accent/40)';
    this.innerHTML = `
      <header class="flex items-center gap-2 px-2 pt-1 pb-3">
        <span class="size-2.5 rounded-full ${DOTS[column]}"></span>
        <h2 class="text-sm font-semibold">${name}</h2>
        <span data-count class="rounded-full bg-ink/8 px-2 text-xs font-semibold text-muted"></span>
        <button aria-label="More for ${name}" class="relative -my-1.5 ml-auto grid size-8 place-items-center rounded-lg text-muted transition after:absolute after:-inset-1.5 hover:(bg-ink/5 text-ink)">
          <kb-icon name="more-horizontal" class="size-4"></kb-icon>
        </button>
      </header>
      <div data-cards class="flex min-h-24 flex-1 flex-col gap-2 empty:hidden"></div>
      <p data-none class="min-h-24 flex-1 place-items-center rounded-xl border-2 border-dashed border-hairline p-6 text-center text-xs text-muted not-[[hidden]]:grid">Drop a card here</p>
      <div class="mt-2">
        <button data-add class="w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted transition hover:(bg-sheet text-ink) not-[[hidden]]:flex pointer-coarse:py-3">
          <kb-icon name="plus" class="size-4"></kb-icon> Add a card
        </button>
        <form hidden class="animate-fade-in-down rounded-xl border border-accent bg-sheet p-2 shadow-lg ring-4 ring-accent/15">
          <textarea placeholder="What needs doing?" class="block min-h-14 w-full resize-none bg-transparent p-1.5 text-sm outline-none field-sizing-content placeholder:text-muted"></textarea>
          <div class="mt-1 flex items-center gap-2">
            <button class="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 active:scale-95 pointer-coarse:min-h-11 dark:text-black">Add card</button>
            <button type="button" data-cancel class="rounded-lg px-2 py-1.5 text-xs text-muted hover:text-ink pointer-coarse:min-h-11">Cancel</button>
          </div>
        </form>
      </div>`;
    dropTarget(this, () => board.drop(column));
    this.form(column);

    const cards = this.querySelector('[data-cards]');
    board.watch(() => {
      const tasks = board.tasksIn(column);
      this.querySelector('[data-count]').textContent = board.countIn(column);
      this.querySelector('[data-none]').hidden = tasks.length > 0;
      // only what changed is put in or taken out, so the other cards stay as they are
      const here = new Map([...cards.children].map((c) => [c.getAttribute('task'), c]));
      tasks.forEach((t, i) => {
        const card = here.get(t.id) ?? document.createElement('task-card');
        here.delete(t.id);
        card.setAttribute('task', t.id);
        if (cards.children[i] !== card) cards.insertBefore(card, cards.children[i] ?? null);
      });
      here.forEach((card) => card.remove());
    });
  }

  form(column) {
    const open = this.querySelector('[data-add]');
    const form = this.querySelector('form');
    const text = form.querySelector('textarea');
    const show = (on) => {
      form.hidden = !on;
      open.hidden = on;
      if (on) text.focus();
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (text.value.trim()) board.add(column, text.value.trim());
      text.value = '';
    });
    text.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        form.requestSubmit();
      }
      if (e.key === 'Escape') show(false);
    });
    open.addEventListener('click', () => show(true));
    form.querySelector('[data-cancel]').addEventListener('click', () => show(false));
  }
}

customElements.define('board-column', BoardColumn);
