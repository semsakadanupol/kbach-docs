import { Icon } from '@kbach/icons/react';
import { JOURNAL } from '../data/studio';
import { dragRow } from '../lib/dragRow';

/** The journal: a row that snaps card by card, for a finger or a mouse. data-accent: is the one in clay. */
export function Journal() {
  return (
    <section id="journal" className="px-safe py-24">
      <div className="mx-auto flex max-w-7xl items-end justify-between px-6">
        <h2 className="font-serif text-5xl font-light text-balance">From the journal</h2>
        <p className="hidden items-center gap-2 text-sm text-ash sm:flex">
          Scroll sideways <Icon name="arrow-right" className="size-4" />
        </p>
      </div>
      <div
        ref={dragRow}
        className="mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-px-6 px-6 pb-6 [scrollbar-width:none] pointer-fine:(cursor-grab select-none)"
      >
        {JOURNAL.map((post) => (
          <article
            key={post.title}
            data-accent={post.accent}
            className="group w-80 shrink-0 snap-start rounded-3xl border border-seam p-7 transition hover:border-ink data-accent:(border-clay bg-clay text-white)"
          >
            <p className="kicker group-data-accent:text-white/80">{post.kicker}</p>
            <h3 className="mt-4 font-serif text-2xl leading-snug text-balance">{post.title}</h3>
            <p className="mt-6 text-sm text-ash group-data-accent:text-white/80">{post.date}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
