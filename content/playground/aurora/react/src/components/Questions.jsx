import { QUESTIONS } from '../lib/content';

/** Questions: <details> opens and closes itself; group-open: turns its plus into a cross. */
export function Questions() {
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-5 py-20">
      <h2 className="text-center text-4xl font-semibold tracking-tight">Questions</h2>
      <div className="mt-10 divide-y divide-edge border-y border-edge">
        {QUESTIONS.map(({ q, a }, i) => (
          <details key={q} open={i === 0} className="group py-3">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium">
              <span className="text-pretty">{q}</span>
              <span className="shrink-0 text-2xl text-soft transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 leading-relaxed text-pretty text-soft">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
