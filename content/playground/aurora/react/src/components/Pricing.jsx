import { useState } from 'react';
import { PLANS } from '../lib/content';
import { PriceCard } from './PriceCard';

/** The plans, with a Monthly / Yearly switch: a real checkbox, drawn by peer-checked:. */
export function Pricing() {
  const [yearly, setYearly] = useState(false);
  return (
    <section id="pricing" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24 text-center">
      <p className="eyebrow">Pricing</p>
      <h2 className="mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
        Simple, <span className="font-display font-normal italic">like a notebook.</span>
      </h2>
      <label className="mt-8 inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium text-soft">
        Monthly
        <input
          type="checkbox"
          checked={yearly}
          onChange={(e) => setYearly(e.target.checked)}
          className="peer sr-only"
        />
        <span className="relative h-7 w-12 rounded-full bg-ink/15 transition peer-checked:bg-glow peer-focus-visible:(outline-2 outline-offset-2 outline-glow) after:(absolute top-1 left-1 size-5 rounded-full bg-white shadow transition) peer-checked:after:translate-x-5" />
        Yearly
        <span className="rounded-full bg-emerald-5/15 px-2 py-0.5 text-xs font-semibold text-emerald-8 dark:text-emerald-4">
          2 months free
        </span>
      </label>
      <div className="mt-14 grid items-stretch gap-5 text-left md:grid-cols-3">
        {PLANS.map((p) => (
          <PriceCard key={p.name} plan={p} yearly={yearly} />
        ))}
      </div>
    </section>
  );
}
