import { Icon } from '@kbach/icons/react';

/**
 * An ingredient to tick off while shopping or cooking. The box is a real checkbox, only hidden: it
 * keeps its own state, and peer-checked: and has-checked: draw it.
 */
export function IngredientRow({ name, amount }: { name: string; amount: string }) {
  return (
    <li>
      <label className="group flex min-h-12 cursor-pointer items-center gap-3 py-2 font-semibold has-checked:(text-dim line-through)">
        <input type="checkbox" className="peer sr-only" />
        <span className="grid size-6 shrink-0 place-items-center rounded-lg border-2 border-crumb text-transparent transition group-hover:border-basil peer-checked:(border-basil bg-basil text-white) peer-focus-visible:(ring-4 ring-basil/30) dark:peer-checked:text-black">
          <Icon name="check" variant="solid" className="size-3.5" />
        </span>
        <span className="flex-1">{name}</span>
        <span className="font-extrabold tabular-nums">{amount}</span>
      </label>
    </li>
  );
}
