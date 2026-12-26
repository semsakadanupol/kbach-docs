import { CATEGORIES } from '../lib/recipes';

/** The categories, in a row that scrolls sideways on a phone; the picked one is filled. */
export function CategoryChips({
  value,
  onChange,
}: {
  value: string;
  onChange: (c: string) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Category"
      className="flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]"
    >
      {CATEGORIES.map((c) => (
        <button
          key={c}
          onClick={() => onChange(c)}
          aria-pressed={c === value}
          className="chip shrink-0 bg-plate text-sm font-bold transition hover:bg-crumb active:scale-95 aria-pressed:(bg-ink text-cream)"
        >
          {c}
        </button>
      ))}
    </div>
  );
}
