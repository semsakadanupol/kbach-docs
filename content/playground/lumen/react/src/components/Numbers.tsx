const NUMBERS = [
  ['60', 'speakers'],
  ['12', 'workshops'],
  ['1,800', 'people'],
  ['∞', 'pastéis de nata'],
];

/** The conference in four numbers; the last one in volt, outlined. */
export function Numbers() {
  return (
    <section className="border-y border-rule">
      <dl className="mx-auto grid max-w-7xl grid-cols-2 md:grid-cols-4">
        {NUMBERS.map(([n, what]) => (
          <div
            key={what}
            className="group flex flex-col-reverse gap-1 border-rule px-5 py-8 not-last:border-r"
          >
            <dt className="label text-dim">{what}</dt>
            <dd className="m-0 font-display text-6xl group-last:(text-volt text-stroke-1 text-stroke-ink)">
              {n}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
