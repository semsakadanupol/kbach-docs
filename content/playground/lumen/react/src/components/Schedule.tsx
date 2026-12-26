import { useState } from 'react';
import { DAYS, type Track } from '../data/schedule';
import { SessionRow } from './SessionRow';
import { TrackDot } from './TrackDot';

const TRACKS: Track[] = ['design', 'code', 'workshop'];

/** The programme, a tab per day. The arrow keys move between the tabs. */
export function Schedule() {
  const [open, setOpen] = useState(0);
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    const next = (open + step + DAYS.length) % DAYS.length;
    setOpen(next);
    (e.currentTarget.children[next] as HTMLElement).focus();
  };
  return (
    <section id="schedule" className="bg-card py-24">
      <div className="mx-auto max-w-5xl px-5">
        <h2 className="font-display text-6xl uppercase sm:text-8xl">Schedule</h2>
        <div
          role="tablist"
          aria-label="Day"
          onKeyDown={onKeyDown}
          className="mt-10 flex flex-wrap gap-2"
        >
          {DAYS.map((d, i) => (
            <button
              key={d.day}
              role="tab"
              id={'day-' + i}
              aria-controls="day-panel"
              aria-selected={i === open}
              tabIndex={i === open ? 0 : -1}
              onClick={() => setOpen(i)}
              className="min-h-11 rounded-full border border-rule px-5 py-2 font-mono text-sm transition hover:border-ink aria-selected:(border-ink bg-ink text-paper)"
            >
              {d.day}
            </button>
          ))}
        </div>
        <div
          key={open}
          role="tabpanel"
          id="day-panel"
          aria-labelledby={'day-' + open}
          className="mt-8 animate-fade-in border-t border-rule"
        >
          {DAYS[open].sessions.map((s) => (
            <SessionRow key={s.time} session={s} />
          ))}
        </div>
        <p className="label mt-6 flex flex-wrap gap-5 text-dim">
          {TRACKS.map((t) => (
            <TrackDot key={t} track={t} />
          ))}
        </p>
      </div>
    </section>
  );
}
