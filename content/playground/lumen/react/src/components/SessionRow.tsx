import type { Session } from '../data/schedule';
import { TrackDot } from './TrackDot';

/** One line of the programme; a break has no speaker. */
export function SessionRow({ session }: { session: Session }) {
  return (
    <article className="grid grid-cols-[4.5rem_1fr] items-baseline gap-x-6 gap-y-1 border-b border-rule py-5 transition-all duration-300 hover:(bg-ink/3 pl-3) sm:grid-cols-[6rem_1fr_auto]">
      <span className="font-mono text-sm text-dim">{session.time}</span>
      <div>
        <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">{session.title}</h3>
        {session.speaker && <p className="mt-1 text-dim">{session.speaker}</p>}
      </div>
      <span className="label col-start-2 text-dim sm:col-start-3">
        <TrackDot track={session.track} />
      </span>
    </article>
  );
}
