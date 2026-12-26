import { useState } from 'react';
import { Icon, type IconName } from '@kbach/icons/react';
import type { Recipe } from '../lib/recipes';
import { scaled } from '../lib/scale';
import { Dish } from './Dish';
import { IngredientRow } from './IngredientRow';
import { Stepper } from './Stepper';

/**
 * One recipe: its dish, the numbers, the servings stepper (every amount follows), and the steps.
 * The ingredients stand beside the method on a wide screen.
 */
export function RecipePage({ recipe, onBack }: { recipe: Recipe; onBack: () => void }) {
  const [people, setPeople] = useState(recipe.serves);
  const facts: [IconName, string][] = [
    ['clock', `${recipe.minutes} min`],
    ['flame', `${recipe.kcal} kcal`],
    ['star', String(recipe.rating)],
    ['chart-bar', recipe.level],
  ];
  return (
    <main className="mx-auto max-w-5xl animate-fade-in px-5 pt-4 pb-28">
      <div className="relative">
        <Dish emoji={recipe.emoji} tone={recipe.tone} size="lg" />
        <button
          onClick={onBack}
          aria-label="Back"
          className="absolute top-4 left-4 grid size-11 place-items-center rounded-full bg-plate shadow-lg transition hover:-translate-x-0.5 active:scale-90"
        >
          <Icon name="arrow-left" className="size-5" />
        </button>
      </div>
      <div className="mt-6 gap-10 md:(flex items-end justify-between)">
        <div>
          <p className="text-sm font-bold text-basil">{recipe.category}</p>
          <h1 className="mt-1 text-3xl font-extrabold text-balance sm:text-5xl">{recipe.title}</h1>
        </div>
        <ul className="mt-5 grid grid-cols-4 gap-2 md:w-96">
          {facts.map(([icon, text]) => (
            <li
              key={text}
              className="flex flex-col items-center gap-1 rounded-2xl bg-plate py-3 text-xs font-extrabold"
            >
              <Icon name={icon} className="size-5 text-basil" />
              {text}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_1.2fr] md:gap-12">
        <section>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="heading">Ingredients</h2>
              <p className="text-xs font-semibold text-dim">
                for {people} {people === 1 ? 'person' : 'people'}
              </p>
            </div>
            <Stepper value={people} onChange={setPeople} />
          </div>
          <ul className="mt-3 divide-y divide-crumb rounded-3xl bg-plate px-4 py-1">
            {recipe.ingredients.map((ing) => (
              <IngredientRow
                key={ing.name}
                name={ing.name}
                amount={scaled(ing, recipe.serves, people)}
              />
            ))}
          </ul>
        </section>
        <section>
          <h2 className="heading">Method</h2>
          <ol className="mt-4 space-y-5">
            {recipe.steps.map((step, i) => (
              <li key={i} className="flex gap-4">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-tomato text-sm font-extrabold text-white">
                  {i + 1}
                </span>
                <p className="pt-1 leading-relaxed text-pretty">{step}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 px-safe-or-5 pb-safe-or-4">
        <button className="pointer-events-auto mx-auto block w-full max-w-md rounded-full bg-ink py-4 font-extrabold text-cream shadow-xl transition hover:-translate-y-0.5 active:scale-[0.98]">
          Start cooking · {recipe.steps.length} steps
        </button>
      </div>
    </main>
  );
}
