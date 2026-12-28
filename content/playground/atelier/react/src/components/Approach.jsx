import { STEPS } from '../data/studio';

/** How the studio works, in three steps with big numerals. The status bar is dark too while it's under it. */
export function Approach() {
  return (
    <section id="approach" className="relative border-y border-seam bg-ink px-safe py-24 text-bone">
      <div className="pointer-events-none absolute inset-0 z-20">
        <div className="pointer-events-auto sticky top-0 bg-ink pt-safe" />
      </div>
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="font-serif text-5xl font-light text-balance">Slowly, and on purpose</h2>
        <ol className="mt-12 grid gap-12 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="border-t border-bone/20 pt-6">
              <span className="font-serif text-7xl font-light text-ember italic">0{i + 1}</span>
              <h3 className="mt-4 text-xl font-semibold text-balance">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-bone/60">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
