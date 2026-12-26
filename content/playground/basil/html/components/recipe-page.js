// <recipe-page recipe="poke">: one recipe: its dish, the numbers, the servings stepper (every amount
// follows), and the steps. An ingredient ticks itself off: a real checkbox, only hidden, drawn with
// peer-checked: and has-checked:.
import { RECIPES } from '../lib/recipes.js';
import { scaled } from '../lib/scale.js';
import { dish } from './dish.js';

const MAX = 12;

const fact = ([icon, text]) => `
  <li class="flex flex-col items-center gap-1 rounded-2xl bg-plate py-3 text-xs font-extrabold">
    <kb-icon name="${icon}" class="size-5 text-basil"></kb-icon>${text}
  </li>`;

const ingredient = (ing) => `
  <li>
    <label class="group flex min-h-12 cursor-pointer items-center gap-3 py-2 font-semibold has-checked:(text-dim line-through)">
      <input type="checkbox" class="peer sr-only" />
      <span class="grid size-6 shrink-0 place-items-center rounded-lg border-2 border-crumb text-transparent transition group-hover:border-basil peer-checked:(border-basil bg-basil text-white) peer-focus-visible:(ring-4 ring-basil/30) dark:peer-checked:text-black">
        <kb-icon name="check" variant="solid" class="size-3.5"></kb-icon>
      </span>
      <span class="flex-1">${ing.name}</span>
      <span data-amount class="font-extrabold tabular-nums"></span>
    </label>
  </li>`;

const step = (text, i) => `
  <li class="flex gap-4">
    <span class="grid size-8 shrink-0 place-items-center rounded-full bg-tomato text-sm font-extrabold text-white">${i + 1}</span>
    <p class="pt-1 leading-relaxed text-pretty">${text}</p>
  </li>`;

class RecipePage extends HTMLElement {
  connectedCallback() {
    const r = RECIPES.find((x) => x.id === this.getAttribute('recipe'));
    const facts = [
      ['clock', `${r.minutes} min`],
      ['flame', `${r.kcal} kcal`],
      ['star', r.rating],
      ['chart-bar', r.level],
    ];
    this.innerHTML = `
      <main class="mx-auto max-w-5xl animate-fade-in px-5 pt-4 pb-28">
        <div class="relative">
          ${dish(r, 'lg')}
          <button data-open="" aria-label="Back" class="absolute top-4 left-4 grid size-11 place-items-center rounded-full bg-plate shadow-lg transition hover:-translate-x-0.5 active:scale-90">
            <kb-icon name="arrow-left" class="size-5"></kb-icon>
          </button>
        </div>
        <div class="mt-6 gap-10 md:(flex items-end justify-between)">
          <div>
            <p class="text-sm font-bold text-basil">${r.category}</p>
            <h1 class="mt-1 text-3xl font-extrabold text-balance sm:text-5xl">${r.title}</h1>
          </div>
          <ul class="mt-5 grid grid-cols-4 gap-2 md:w-96">${facts.map(fact).join('')}</ul>
        </div>
        <div class="mt-8 grid gap-8 md:grid-cols-[1fr_1.2fr] md:gap-12">
          <section>
            <div class="flex items-center justify-between">
              <div>
                <h2 class="heading">Ingredients</h2>
                <p data-for class="text-xs font-semibold text-dim"></p>
              </div>
              <div class="flex items-center rounded-full bg-crumb p-1">
                <button data-step="-1" aria-label="Fewer" class="grid size-11 place-items-center rounded-full bg-plate transition active:scale-90 disabled:opacity-30">
                  <kb-icon name="minus" variant="solid" class="size-[18px]"></kb-icon>
                </button>
                <span data-people aria-live="polite" class="w-10 text-center font-extrabold tabular-nums"></span>
                <button data-step="1" aria-label="More" class="grid size-11 place-items-center rounded-full bg-ink text-cream transition active:scale-90 disabled:opacity-30">
                  <kb-icon name="plus" variant="solid" class="size-[18px]"></kb-icon>
                </button>
              </div>
            </div>
            <ul class="mt-3 divide-y divide-crumb rounded-3xl bg-plate px-4 py-1">${r.ingredients.map(ingredient).join('')}</ul>
          </section>
          <section>
            <h2 class="heading">Method</h2>
            <ol class="mt-4 space-y-5">${r.steps.map(step).join('')}</ol>
          </section>
        </div>
        <div class="pointer-events-none fixed inset-x-0 bottom-0 px-safe-or-5 pb-safe-or-4">
          <button class="pointer-events-auto mx-auto block w-full max-w-md rounded-full bg-ink py-4 font-extrabold text-cream shadow-xl transition hover:-translate-y-0.5 active:scale-[0.98]">
            Start cooking · ${r.steps.length} steps
          </button>
        </div>
      </main>`;

    let people = r.serves;
    const [fewer, more] = this.querySelectorAll('[data-step]');
    const amounts = this.querySelectorAll('[data-amount]');
    const serve = (n) => {
      people = n;
      this.querySelector('[data-people]').textContent = n;
      this.querySelector('[data-for]').textContent = `for ${n} ${n === 1 ? 'person' : 'people'}`;
      fewer.disabled = n <= 1;
      more.disabled = n >= MAX;
      r.ingredients.forEach((ing, i) => (amounts[i].textContent = scaled(ing, r.serves, n)));
    };
    fewer.addEventListener('click', () => serve(people - 1));
    more.addEventListener('click', () => serve(people + 1));
    serve(people);
  }
}

customElements.define('recipe-page', RecipePage);
