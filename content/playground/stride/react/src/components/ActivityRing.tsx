const R = 80;
const CIRCLE = 2 * Math.PI * R;

/** Progress as a ring, filled clockwise from the top. It draws itself as the page opens. */
export function ActivityRing({
  progress,
  children,
}: {
  progress: number;
  children?: React.ReactNode;
}) {
  const length = Math.min(1, progress) * CIRCLE;
  return (
    <div className="relative grid size-52 place-items-center">
      <svg
        viewBox="0 0 180 180"
        className="absolute inset-0 size-full -rotate-90"
        aria-hidden="true"
      >
        <circle cx="90" cy="90" r={R} fill="none" strokeWidth="13" className="stroke-white/12" />
        <circle
          cx="90"
          cy="90"
          r={R}
          fill="none"
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={`${length} ${CIRCLE}`}
          className="animate-ring stroke-volt"
        />
      </svg>
      <div className="relative text-center">{children}</div>
    </div>
  );
}
