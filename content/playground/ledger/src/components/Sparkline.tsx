import { smoothPath, toPoints } from '../lib/format';

/** A small line of the last weeks, in the current color, with a dot at the end. */
export function Sparkline({ values, className }: { values: number[]; className?: string }) {
  const points = toPoints(values, 100, 32, Math.max(...values), Math.min(...values));
  const last = points[points.length - 1];
  return (
    <svg viewBox="-2 -4 104 40" className={className} aria-hidden="true">
      <path
        d={smoothPath(points)}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx={last.x} cy={last.y} r="3" fill="currentColor" />
    </svg>
  );
}
