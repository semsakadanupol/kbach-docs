import { useState } from 'react';
import { flushSync } from 'react-dom';
import { PROJECTS, type Kind } from '../data/projects';
import { ProjectCard } from './ProjectCard';

const KINDS: (Kind | 'all')[] = ['all', 'houses', 'culture', 'workplace'];

/**
 * The work, with chips that show one kind of it. The change runs as a view transition, so the cards
 * that stay glide to their new places and the others fade (flushSync: the page must have changed by
 * the time the browser looks at it).
 */
export function Work() {
  const [kind, setKind] = useState<Kind | 'all'>('all');
  const show = (k: Kind | 'all') => {
    if (document.startViewTransition)
      document.startViewTransition(() => flushSync(() => setKind(k)));
    else setKind(k);
  };
  return (
    <section id="work" className="mx-auto max-w-7xl scroll-mt-8 px-safe-offset-6 py-20">
      <div className="flex flex-col justify-between gap-6 md:(flex-row items-end)">
        <div>
          <p className="kicker">Selected work</p>
          <h2 className="mt-3 font-serif text-5xl font-light text-balance">
            Six buildings, six skies
          </h2>
        </div>
        {/* (one row to swipe where it doesn't fit, out to the screen's edges) */}
        <div
          role="group"
          aria-label="Show"
          className="-mx-6 flex gap-2 overflow-x-auto px-6 [scrollbar-width:none] md:(mx-0 shrink-0 px-0)"
        >
          {KINDS.map((k) => (
            <button
              key={k}
              onClick={() => show(k)}
              aria-pressed={k === kind}
              className="chip capitalize"
            >
              {k}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-12 grid auto-rows-[20rem] gap-x-6 gap-y-12 md:grid-cols-3">
        {PROJECTS.filter((p) => kind === 'all' || p.kind === kind).map((p) => (
          <ProjectCard key={p.title} project={p} />
        ))}
      </div>
    </section>
  );
}
