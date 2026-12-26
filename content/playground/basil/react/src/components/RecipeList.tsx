import { useState } from 'react';
import { Icon } from '@kbach/icons/react';
import type { Recipe } from '../lib/recipes';
import { CategoryChips } from './CategoryChips';
import { FeaturedCard } from './FeaturedCard';
import { RecipeRow } from './RecipeRow';

/** The first page: the search, the categories, the recipe of the day, and the recipes. */
export function RecipeList({
  recipes,
  onOpen,
}: {
  recipes: Recipe[];
  onOpen: (recipe: Recipe) => void;
}) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const shown = recipes.filter(
    (r) =>
      (category === 'All' || r.category === category) &&
      r.title.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <main className="mx-auto max-w-5xl animate-fade-in space-y-6 py-8">
      <header className="gap-8 px-5 md:(flex items-end justify-between)">
        <div>
          <p className="text-sm font-bold text-dim">Good evening, Lea 👋</p>
          <h1 className="mt-1 max-w-md text-[32px] leading-tight font-extrabold text-balance sm:text-5xl">
            What are we cooking tonight?
          </h1>
        </div>
        <label className="mt-5 flex items-center gap-3 rounded-2xl bg-plate px-4 text-dim ring-basil/40 transition focus-within:ring-4 md:w-80">
          <Icon name="search" className="size-5" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 1,200 recipes"
            className="h-12 min-w-0 flex-1 bg-transparent font-semibold text-ink outline-none placeholder:text-dim"
          />
        </label>
      </header>
      <CategoryChips value={category} onChange={setCategory} />
      {category === 'All' && !query && (
        <FeaturedCard recipe={recipes[0]} onOpen={() => onOpen(recipes[0])} />
      )}
      <section className="px-5">
        <h2 className="heading">{category === 'All' ? 'Quick and easy' : category}</h2>
        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {shown.map((r) => (
            <li key={r.id} className="animate-fade-in-up">
              <RecipeRow recipe={r} onOpen={() => onOpen(r)} />
            </li>
          ))}
        </ul>
        {shown.length === 0 && (
          <p className="py-10 text-center font-semibold text-dim">No recipe by that name yet.</p>
        )}
      </section>
    </main>
  );
}
