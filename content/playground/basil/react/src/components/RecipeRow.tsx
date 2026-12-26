import { Icon } from '@kbach/icons/react';
import type { Recipe } from '../lib/recipes';
import { Dish } from './Dish';

/** A recipe in the list: its dish, name and the time it takes. */
export function RecipeRow({ recipe, onOpen }: { recipe: Recipe; onOpen: () => void }) {
  return (
    <button
      onClick={onOpen}
      className="group flex w-full items-center gap-4 rounded-[28px] bg-plate p-3 text-left transition hover:shadow-lg active:scale-[0.98]"
    >
      <Dish emoji={recipe.emoji} tone={recipe.tone} size="sm" />
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-bold text-basil">{recipe.category}</span>
        <span className="mt-0.5 block font-extrabold">{recipe.title}</span>
        <span className="mt-1 flex items-center gap-1 text-xs font-semibold text-dim">
          <Icon name="clock" className="size-3.5" />
          {recipe.minutes} min · {recipe.kcal} kcal
          <Icon name="star" variant="solid" className="ml-1.5 size-3.5 text-amber-6" />
          {recipe.rating}
        </span>
      </span>
      <span className="mr-1 grid size-9 shrink-0 place-items-center rounded-full bg-crumb transition group-hover:(bg-ink text-cream)">
        <Icon name="arrow-right" className="size-[18px]" />
      </span>
    </button>
  );
}
