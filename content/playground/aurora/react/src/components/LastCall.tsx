import { Icon } from '@kbach/icons/react';

/** One more way in, at the end, with a light drifting inside the card. */
export function LastCall() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-24">
      <div className="relative isolate overflow-hidden rounded-[2.5rem] bg-mauve-12 px-6 py-20 text-center text-white dark:bg-panel">
        <div
          aria-hidden="true"
          className="absolute -top-32 left-1/2 -z-10 h-80 w-[44rem] -translate-x-1/2 animate-drift rounded-full bg-linear-to-r from-violet-6 via-fuchsia-6 to-amber-5 opacity-60 blur-[100px]"
        />
        <h2 className="mx-auto max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
          Your next idea is <span className="font-display font-normal italic">already linked.</span>
        </h2>
        <a
          href="#pricing"
          className="mt-10 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-mauve-12 transition hover:-translate-y-0.5 active:scale-95"
        >
          Start writing free <Icon name="arrow-right" className="size-3.5" />
        </a>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-edge px-safe pb-safe">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-soft sm:flex-row">
        <p className="text-center text-balance">
          © 2027 Aurora Labs. Made for people who think in writing.
        </p>
        <nav className="flex gap-6">
          {['Privacy', 'Changelog', 'Careers'].map((l) => (
            <a key={l} href="#" className="tap transition hover:text-ink">
              {l}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
