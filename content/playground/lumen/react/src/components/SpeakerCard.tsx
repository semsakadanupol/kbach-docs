import { clsx } from '@kbach/react';
import type { Speaker } from '../data/speakers';

/**
 * A speaker. The portrait is their initials on a color field, in grayscale until the pointer is on
 * the card. A finger can't hover (pointer-coarse:), so there the colors and the talk always show.
 */
export function SpeakerCard({ speaker }: { speaker: Speaker }) {
  const { name, role, company, talk, tone } = speaker;
  return (
    <article className="group">
      <figure
        className={clsx(
          'relative m-0 aspect-[4/5] overflow-hidden rounded-2xl grayscale transition duration-500 group-hover:grayscale-0 pointer-coarse:grayscale-0',
          tone === 'volt' && 'bg-volt text-black',
          tone === 'violet' && 'bg-violet-6 text-violet-1',
          tone === 'rose' && 'bg-rose-5 text-rose-1',
          tone === 'sky' && 'bg-sky-5 text-sky-1',
          tone === 'amber' && 'bg-amber-5 text-amber-12',
          tone === 'emerald' && 'bg-emerald-6 text-emerald-1',
        )}
      >
        <span className="absolute -right-4 -bottom-10 font-display text-[11rem] leading-none opacity-90 transition duration-700 group-hover:-translate-y-4">
          {name
            .split(' ')
            .map((w) => w[0])
            .join('')}
        </span>
        <span className="label absolute top-4 left-4 rounded-full bg-black/80 px-2.5 py-1 text-white">
          {company}
        </span>
        <figcaption className="absolute inset-x-3 bottom-3 translate-y-4 rounded-xl bg-black/85 p-3 text-sm text-white opacity-0 backdrop-blur transition duration-300 group-hover:(translate-y-0 opacity-100) pointer-coarse:(translate-y-0 opacity-100)">
          <span className="label block text-volt">Talk</span>
          {talk}
        </figcaption>
      </figure>
      <h3 className="mt-4 text-xl font-semibold tracking-tight">{name}</h3>
      <p className="text-sm text-dim">{role}</p>
    </article>
  );
}
