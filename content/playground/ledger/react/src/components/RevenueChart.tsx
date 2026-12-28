import { useLayoutEffect, useRef, useState } from 'react';
import { clsx } from '@kbach/react';
import type { Month } from '../lib/data';
import { areaPath, formatMoney, smoothPath, toPoints } from '../lib/format';

const RANGES = [6, 12] as const;

/**
 * Income and spending by month, as two curves, drawn as wide as the card (W is measured), so the
 * words and lines keep their size on a phone. Moving the pointer over it shows that month's
 * numbers beside a crosshair; 6M / 12M picks how far back it goes.
 */
export function RevenueChart({ months }: { months: Month[] }) {
  const [range, setRange] = useState<(typeof RANGES)[number]>(12);
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(600);
  useLayoutEffect(() => {
    const watch = new ResizeObserver(([entry]) => setW(entry.contentRect.width));
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);
  const narrow = W < 480;
  const H = narrow ? 160 : 260;
  const [hover, setHover] = useState<number | null>(null);
  const shown = months.slice(-range);
  const max = Math.max(...shown.map((m) => m.income)) * 1.15;
  const income = toPoints(
    shown.map((m) => m.income),
    W,
    H,
    max,
  );
  const spend = toPoints(
    shown.map((m) => m.spend),
    W,
    H,
    max,
  );
  const at = hover ?? shown.length - 1;
  const total = shown.reduce((sum, m) => sum + m.income - m.spend, 0);

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const x = e.clientX - e.currentTarget.getBoundingClientRect().left;
    setHover(Math.min(shown.length - 1, Math.max(0, Math.round((x / W) * (shown.length - 1)))));
  };

  return (
    <section className="card flex h-full flex-col p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted">Cash flow</p>
          <p className="mt-1 font-mono text-3xl font-medium tracking-tight tabular-nums">
            {formatMoney(total)}
          </p>
          <div className="mt-3 flex gap-4 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-brand" /> Income
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-violet-5" /> Spending
            </span>
          </div>
        </div>
        <div
          role="group"
          aria-label="Range"
          className="flex rounded-xl bg-raised p-1 text-xs font-semibold"
        >
          {RANGES.map((r) => (
            <button
              key={r}
              aria-pressed={range === r}
              onClick={() => {
                setRange(r);
                setHover(null);
              }}
              className="segment aria-pressed:(bg-surface text-ink shadow-sm)"
            >
              {r}M
            </button>
          ))}
        </div>
      </div>

      <div ref={box} className="relative mt-auto pt-6">
        <svg
          viewBox={`0 0 ${W} ${H + 24}`}
          height={H + 24}
          className="block w-full touch-pan-y overflow-visible"
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
        >
          {/* (a gradient's currentColor is its own color, not the path's: text-brand is on it) */}
          <defs>
            <linearGradient id="income-fill" x1="0" x2="0" y1="0" y2="1" className="text-brand">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* the grid */}
          {[0, 1, 2, 3].map((i) => (
            <line
              key={i}
              x1="0"
              x2={W}
              y1={(H / 3) * i}
              y2={(H / 3) * i}
              className="stroke-line"
              strokeDasharray="4 6"
            />
          ))}
          <g className="text-brand">
            <path d={areaPath(income, H)} fill="url(#income-fill)" />
            <path d={smoothPath(income)} fill="none" stroke="currentColor" strokeWidth="2.5" />
          </g>
          <path
            d={smoothPath(spend)}
            fill="none"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            className="stroke-violet-5"
          />
          {/* the crosshair */}
          <line x1={income[at].x} x2={income[at].x} y1="0" y2={H} className="stroke-ink/20" />
          <circle
            cx={income[at].x}
            cy={income[at].y}
            r="6"
            strokeWidth="3"
            className="fill-surface stroke-brand"
          />
          <circle
            cx={spend[at].x}
            cy={spend[at].y}
            r="5"
            strokeWidth="3"
            className="fill-surface stroke-violet-5"
          />
          {/* every month; on a narrow card, every second one of twelve */}
          {shown.map(
            (m, i) =>
              (!narrow || range === 6 || i % 2 === 1) && (
                <text
                  key={m.month}
                  x={income[i].x}
                  y={H + 20}
                  textAnchor={i === 0 ? 'start' : i === shown.length - 1 ? 'end' : 'middle'}
                  className={clsx(
                    'text-[11px] transition',
                    i === at ? 'fill-ink font-semibold' : 'fill-muted',
                  )}
                >
                  {m.month}
                </text>
              ),
          )}
        </svg>
        {/* the month's numbers, beside the crosshair */}
        <div
          className="pointer-events-none absolute top-0 rounded-xl border border-line bg-surface/90 px-3 py-2 text-xs shadow-lg backdrop-blur transition-[left] duration-150"
          style={{
            left: `${(income[at].x / W) * 100}%`,
            transform: `translateX(${at > shown.length / 2 ? 'calc(-100% - 12px)' : '12px'})`,
          }}
        >
          <p className="font-semibold">{shown[at].month} 2026</p>
          <p className="mt-1 flex justify-between gap-4 text-muted">
            Income <span className="font-mono text-ink">{formatMoney(shown[at].income, true)}</span>
          </p>
          <p className="flex justify-between gap-4 text-muted">
            Spending{' '}
            <span className="font-mono text-ink">{formatMoney(shown[at].spend, true)}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
