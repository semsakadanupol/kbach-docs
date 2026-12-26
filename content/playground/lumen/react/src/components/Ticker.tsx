const NEWS = [
  'May 14–16, 2027',
  'Lisbon, Portugal',
  '60 speakers',
  '3 stages',
  'Early bird ends March 1',
];

/** The news running past at the top: the row is there twice, and moves by one of them. */
export function Ticker() {
  return (
    <div className="overflow-hidden bg-volt py-2 text-black">
      <div className="label flex w-max animate-ticker gap-10 pr-10 font-semibold *:whitespace-nowrap">
        {[...NEWS, ...NEWS].map((n, i) => (
          <span key={i} className="flex gap-10">
            {n} <span aria-hidden="true">✺</span>
          </span>
        ))}
      </div>
    </div>
  );
}
