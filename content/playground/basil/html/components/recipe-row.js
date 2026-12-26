// <recipe-row recipe="poke">: a recipe in the list: its dish, name and the time it takes. A click
// opens it (data-open, script.js).
import { RECIPES } from '../lib/recipes.js';
import { dish } from './dish.js';

class RecipeRow extends HTMLElement {
  connectedCallback() {
    const r = RECIPES.find((x) => x.id === this.getAttribute('recipe'));
    this.classList.add('block');
    this.innerHTML = `
      <button data-open="${r.id}" class="group flex w-full items-center gap-4 rounded-[28px] bg-plate p-3 text-left transition hover:shadow-lg active:scale-[0.98]">
        ${dish(r, 'sm')}
        <span class="min-w-0 flex-1">
          <span class="block text-xs font-bold text-basil">${r.category}</span>
          <span class="mt-0.5 block font-extrabold">${r.title}</span>
          <span class="mt-1 flex items-center gap-1 text-xs font-semibold text-dim">
            <kb-icon name="clock" class="size-3.5"></kb-icon>
            ${r.minutes} min · ${r.kcal} kcal
            <kb-icon name="star" variant="solid" class="ml-1.5 size-3.5 text-amber-6"></kb-icon>
            ${r.rating}
          </span>
        </span>
        <span class="mr-1 grid size-9 shrink-0 place-items-center rounded-full bg-crumb transition group-hover:(bg-ink text-cream)">
          <kb-icon name="arrow-right" class="size-[18px]"></kb-icon>
        </span>
      </button>`;
  }
}

customElements.define('recipe-row', RecipeRow);
