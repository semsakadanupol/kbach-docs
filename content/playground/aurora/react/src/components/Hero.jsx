import { Icon } from '@kbach/icons/react';

/** The first thing you see: what it is, two ways in, and who already switched. */
export function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-5 pt-32 pb-14 text-center sm:pt-40">
      <a
        href="#pricing"
        className="glass tap inline-flex animate-fade-in-down items-center gap-2 rounded-full py-1 pr-3.5 pl-1 text-xs font-medium text-soft shadow-sm transition hover:text-ink"
      >
        <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-semibold text-canvas">
          New
        </span>
        <span>
          Aurora 2.0 writes with you<span className="hidden sm:inline">, offline too</span>
        </span>
        <Icon name="arrow-right" className="size-3.5" />
      </a>
      <h1 className="mx-auto mt-7 max-w-4xl animate-fade-in-up text-5xl font-semibold tracking-[-0.045em] text-balance sm:text-7xl lg:text-8xl">
        Notes that{' '}
        <span className="bg-linear-to-r from-violet-6 via-fuchsia-5 to-amber-5 pr-3 font-display font-normal tracking-normal italic text-gradient">
          write back.
        </span>
      </h1>
      <p className="mx-auto mt-6 max-w-xl animate-fade-in-up text-lg leading-relaxed text-pretty text-soft animate-delay-150">
        Aurora reads what you write, links it to everything else you know, and offers the next
        sentence when you stall. Press Tab to keep it.
      </p>
      <div className="mt-9 flex animate-fade-in-up flex-wrap items-center justify-center gap-3 animate-delay-300">
        <a href="#pricing" className="btn-primary">
          Start writing free <Icon name="arrow-right" className="size-3.5" />
        </a>
        <a href="#product" className="btn-ghost">
          <span className="grid size-6 place-items-center rounded-full bg-ink/10">
            <Icon name="play" variant="solid" className="size-3" />
          </span>
          Watch the 90-second tour
        </a>
      </div>
      <div className="mt-9 flex animate-fade-in items-center justify-center gap-3 text-sm text-soft animate-delay-500">
        <div className="flex -space-x-2 *:size-7 *:rounded-full *:ring-2 *:ring-canvas">
          <span className="bg-linear-to-br from-amber-3 to-rose-5" />
          <span className="bg-linear-to-br from-sky-3 to-indigo-6" />
          <span className="bg-linear-to-br from-emerald-3 to-teal-6" />
          <span className="bg-linear-to-br from-fuchsia-3 to-violet-6" />
        </div>
        <span>
          <b className="font-semibold text-ink">40,000+</b> writers switched this year
        </span>
      </div>
    </section>
  );
}
