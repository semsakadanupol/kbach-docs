import { clsx } from '@kbach/react';
import { Icon } from '@kbach/icons/react';
import type { Feature } from '../lib/content';

/**
 * One card of the bento grid, with a picture above its text (children). Its icon draws itself the
 * first time it scrolls into view, and a soft light follows the pointer across it (--x and --y, read
 * by a radial gradient).
 */
export function FeatureCard({
  feature,
  className,
  children,
}: {
  feature: Feature;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <article
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--x', `${e.clientX - box.left}px`);
        e.currentTarget.style.setProperty('--y', `${e.clientY - box.top}px`);
      }}
      className={clsx(
        'group glass relative overflow-hidden rounded-3xl p-7 transition duration-300 hover:-translate-y-1',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(420px_circle_at_var(--x)_var(--y),rgb(139_92_246/0.16),transparent_45%)] opacity-0 transition duration-500 group-hover:opacity-100"
      />
      <div className="relative flex h-full flex-col">
        <span className="grid size-11 place-items-center rounded-2xl bg-linear-to-br from-violet-5/20 to-fuchsia-5/10 text-glow ring-1 ring-glow/20">
          <Icon name={feature.icon} animate="draw" trigger="in-view" className="size-5" />
        </span>
        {children}
        <h3 className="mt-auto pt-6 text-lg font-semibold tracking-tight">{feature.title}</h3>
        <p className="mt-1.5 max-w-md text-[15px] leading-relaxed text-pretty text-soft">
          {feature.text}
        </p>
      </div>
    </article>
  );
}
