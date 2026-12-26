import type { Recipe } from '../lib/recipes';

/** The recipe of the day, big, with its emoji spilling off the edge. */
export function FeaturedCard({ recipe, onOpen }: { recipe: Recipe; onOpen: () => void }) {
  return (
    <div className="px-5">
      <button
        onClick={onOpen}
        className="group relative block h-52 w-full overflow-hidden rounded-[36px] bg-tomato p-6 text-left text-white transition active:scale-[0.98] sm:(h-64 p-9)"
      >
        <span className="absolute -top-10 -right-10 size-56 rounded-full bg-white/15 transition duration-700 group-hover:scale-125 sm:size-80" />
        <span className="absolute -right-4 -bottom-6 text-[120px] leading-none transition duration-500 group-hover:-rotate-12 sm:(right-8 text-[190px])">
          {recipe.emoji}
        </span>
        <span className="relative inline-block rounded-full bg-white/25 px-3 py-1 text-xs font-extrabold">
          Recipe of the day
        </span>
        <span className="relative mt-4 block w-2/3 max-w-sm text-[26px] leading-8 font-extrabold sm:text-4xl">
          {recipe.title}
        </span>
        <span className="relative mt-2 block text-sm font-bold text-white/85">
          {recipe.minutes} min · {recipe.level}
        </span>
      </button>
    </div>
  );
}
