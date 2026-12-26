import { useEffect, useRef, useState } from 'react';

/** Three numbers that count up the first time they're seen. */
export function Numbers() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-10">
      <dl className="grid gap-px overflow-hidden rounded-3xl border border-edge bg-edge text-center sm:grid-cols-3">
        <Figure label="writers" value={40000} suffix="+" />
        <Figure label="notes linked" value={12} suffix="M" />
        <Figure label="on the App Store" value={4.9} suffix="★" />
      </dl>
    </section>
  );
}

function Figure({ label, value, suffix }: { label: string; value: number; suffix: string }) {
  return (
    <div className="flex flex-col-reverse gap-1 bg-panel px-6 py-10">
      <dt className="text-sm text-soft">{label}</dt>
      <dd className="m-0 text-5xl font-semibold tracking-tight tabular-nums">
        <CountUp to={value} />
        {suffix}
      </dd>
    </div>
  );
}

function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    let frame = 0;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / 1400);
        setN(to * (1 - Math.pow(1 - t, 4)));
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    });
    seen.observe(ref.current!);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to]);
  return (
    <span ref={ref}>
      {Number.isInteger(to) ? Math.round(n).toLocaleString('en') : n.toFixed(1)}
    </span>
  );
}
