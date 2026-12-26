import { STEPS } from '../data/studio';

/** How the studio works, in three steps with big numerals. */
export function Approach() {
  return (
    <section id="approach" className="border-y border-seam bg-ink py-24 text-bone">
      <div className="mx-auto max-w-7xl px-6">
        <p className="kicker">Approach</p>
        <ol className="mt-10 grid gap-12 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="border-t border-bone/20 pt-6">
              <span className="font-serif text-7xl font-light text-clay italic">0{i + 1}</span>
              <h3 className="mt-4 text-xl font-semibold text-balance">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-pretty text-bone/60">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
