import type { Ingredient } from './recipes';

/** An ingredient's amount for `people` instead of `serves`, as a cook would write it (½, 1¼, 300 g). */
export function scaled(ingredient: Ingredient, serves: number, people: number): string {
  const n = (ingredient.amount * people) / serves;
  const whole = Math.floor(n);
  const part = n - whole;
  const fraction =
    part < 0.125 ? '' : part < 0.375 ? '¼' : part < 0.625 ? '½' : part < 0.875 ? '¾' : '';
  const shown =
    n >= 20
      ? String(Math.round(n / 5) * 5)
      : (part >= 0.875 ? whole + 1 : whole || '') + fraction || '0';
  return ingredient.unit ? `${shown} ${ingredient.unit}` : shown;
}
