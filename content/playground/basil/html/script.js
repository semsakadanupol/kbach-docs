// Basil's script: the first page's search and categories, and the two pages, the list and a recipe,
// one shown at a time.
import './components/recipe-row.js';
import './components/recipe-page.js';
import { CATEGORIES, RECIPES } from './lib/recipes.js';
import { featured } from './components/featured.js';

const $ = (id) => document.getElementById(id);
let category = 'All';

$('categories').innerHTML = CATEGORIES.map(
  (c) =>
    `<button data-category="${c}" class="chip shrink-0 bg-plate text-sm font-bold transition hover:bg-crumb active:scale-95 aria-pressed:(bg-ink text-cream)">${c}</button>`,
).join('');
$('featured').innerHTML = featured(RECIPES[0]);

function show() {
  const query = $('query').value.toLowerCase();
  const shown = RECIPES.filter(
    (r) => (category === 'All' || r.category === category) && r.title.toLowerCase().includes(query),
  );
  for (const chip of $('categories').children)
    chip.setAttribute('aria-pressed', String(chip.dataset.category === category));
  $('featured').hidden = category !== 'All' || query !== '';
  $('list-title').textContent = category === 'All' ? 'Quick and easy' : category;
  $('recipes').innerHTML = shown
    .map((r) => `<recipe-row recipe="${r.id}" class="animate-fade-in-up"></recipe-row>`)
    .join('');
  $('none').hidden = shown.length > 0;
}

/** A recipe's page in place of the list, or the list again. */
function open(id) {
  $('list').hidden = !!id;
  $('recipe').innerHTML = id ? `<recipe-page recipe="${id}"></recipe-page>` : '';
  scrollTo(0, 0);
}

$('query').addEventListener('input', show);
$('categories').addEventListener('click', (e) => {
  const chip = e.target.closest('[data-category]');
  if (!chip) return;
  category = chip.dataset.category;
  show();
});
document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-open]');
  if (link) open(link.dataset.open);
});
show();
