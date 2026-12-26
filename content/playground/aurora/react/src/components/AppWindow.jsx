import { Icon } from '@kbach/icons/react';
import { LINES } from '../lib/content';
import { useTypewriter } from '../hooks/useTypewriter';

const NOTES = [
  { title: 'Today', notes: ['🚀 Launch plan', '☕ Coffee with Maya', '📐 Pricing ideas'] },
  { title: 'This week', notes: ['🌱 Q3 goals', '🎙️ Podcast notes', '📚 Reading list'] },
];
const LINKED = [
  ['Maya Chen', 'person'],
  ['Press kit', 'doc'],
  ['Q3 goals', 'note'],
];

/**
 * The app, in a window tilted back in 3D: it stands up when the pointer is on it. Its glow, drawn
 * wider by the tilt, reaches past a narrow screen's sides: overflow-x-clip cuts it at the edge.
 */
export function AppWindow() {
  return (
    <div className="overflow-x-clip">
      <section
        id="product"
        className="mx-auto max-w-6xl scroll-mt-24 px-5 pb-28 perspective-[2200px]"
      >
        <div className="relative animate-fade-in-up transition duration-700 ease-out transform-3d animate-delay-500 md:rotate-x-[18deg] md:hover:rotate-x-0">
          <div
            aria-hidden="true"
            className="absolute -inset-x-8 top-12 -bottom-12 -z-10 rounded-[3rem] bg-linear-to-r from-violet-5/50 via-fuchsia-5/40 to-amber-4/40 blur-3xl"
          />
          <div className="glass overflow-hidden rounded-2xl shadow-2xl shadow-violet-10/20">
            <div className="flex items-center gap-2 border-b border-edge px-4 py-3">
              <span className="size-3 rounded-full bg-rose-5" />
              <span className="size-3 rounded-full bg-amber-5" />
              <span className="size-3 rounded-full bg-emerald-5" />
              <span className="mx-auto rounded-md bg-ink/5 px-3 py-0.5 text-xs text-soft">
                Launch plan · Aurora
              </span>
            </div>
            <div className="grid text-left md:grid-cols-[13rem_1fr] lg:grid-cols-[13rem_1fr_16rem]">
              <NoteList />
              <Note />
              <LinkedNotes />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function NoteList() {
  return (
    <aside className="hidden border-r border-edge p-3 text-sm md:block">
      <div className="flex items-center gap-2 rounded-lg bg-ink/5 px-3 py-2 text-xs text-soft">
        <Icon name="search" className="size-3.5" /> Search notes…{' '}
        <span className="ml-auto">⌘K</span>
      </div>
      {NOTES.map((group, g) => (
        <div key={group.title}>
          <p className="mt-4 px-3 text-[11px] font-semibold tracking-wider text-soft uppercase">
            {group.title}
          </p>
          <ul className="mt-1 space-y-0.5">
            {group.notes.map((n, i) => (
              <li
                key={n}
                aria-current={g + i === 0 || undefined}
                className="truncate rounded-lg px-3 py-2 text-soft aria-[current=true]:(bg-glow/10 font-medium text-glow)"
              >
                {n}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </aside>
  );
}

/** The note, with Aurora's sentence typing itself. */
function Note() {
  const typed = useTypewriter(LINES);
  return (
    <article className="min-h-[22rem] p-6 sm:p-10">
      <p className="text-xs text-soft">Edited just now · 4 links</p>
      <h2 className="mt-2 font-display text-4xl">Launch plan</h2>
      <p className="mt-4 max-w-prose leading-relaxed text-pretty text-soft">
        The beta is stable and the waitlist passed{' '}
        <span className="rounded bg-sky-5/15 px-1 text-sky-7 dark:text-sky-4">12,400</span>. Theo
        needs the final copy by Friday, <span className="text-ink">{typed}</span>
        <span className="ml-0.5 inline-block h-5 w-0.5 translate-y-1 animate-caret bg-glow" />
      </p>
      <div className="mt-6 inline-flex flex-wrap items-center gap-3 rounded-xl border border-glow/30 bg-glow/5 px-4 py-2.5 text-sm">
        <span className="font-semibold text-glow">✦ Aurora</span>
        <span className="text-soft">finished your sentence</span>
        <kbd className="rounded-md border border-edge bg-panel px-1.5 py-0.5 font-sans text-xs text-ink shadow-xs">
          Tab
        </kbd>
      </div>
    </article>
  );
}

function LinkedNotes() {
  return (
    <aside className="hidden border-l border-edge p-5 lg:block">
      <p className="text-[11px] font-semibold tracking-wider text-soft uppercase">Linked notes</p>
      <svg viewBox="0 0 200 140" className="mt-3 w-full text-glow" aria-hidden="true">
        <path
          d="M100 70 40 30M100 70l70-35M100 70l-60 45M100 70l65 50M40 30l-20 50"
          strokeWidth="1.2"
          className="stroke-current opacity-30"
        />
        <g className="fill-current">
          <circle cx="100" cy="70" r="9" />
          <circle cx="40" cy="30" r="5" className="opacity-70" />
          <circle cx="170" cy="35" r="6" className="opacity-70" />
          <circle cx="40" cy="115" r="4" className="opacity-50" />
          <circle cx="165" cy="120" r="5" className="opacity-60" />
          <circle cx="20" cy="80" r="3" className="opacity-40" />
        </g>
      </svg>
      <ul className="mt-3 space-y-2 text-sm">
        {LINKED.map(([name, what]) => (
          <li key={name} className="flex justify-between">
            {name} <span className="text-soft">{what}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
