import { clsx } from '@kbach/react';
import type { PayCard } from '../lib/data';
import { money } from '../lib/money';

/** A card, drawn: a gradient, two soft circles for depth, a chip, and the masked number. */
export function PaymentCard({ card }: { card: PayCard }) {
  return (
    <article
      className={clsx(
        'relative flex h-52 w-[88%] max-w-sm shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[28px] p-6 text-white shadow-xl',
        card.tone === 'mint' && 'bg-linear-to-br from-emerald-5 to-teal-7 shadow-emerald-6/25',
        card.tone === 'night' && 'bg-linear-to-br from-zinc-9 to-zinc-12 shadow-black/25',
        card.tone === 'coral' && 'bg-linear-to-br from-orange-5 to-rose-6 shadow-orange-5/25',
      )}
    >
      <div className="absolute -top-16 -right-10 size-48 rounded-full bg-white/15" />
      <div className="absolute -bottom-20 -left-6 size-40 rounded-full bg-black/10" />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs font-bold text-white/80">{card.label}</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums">{money(card.balance)}</p>
        </div>
        <p className="text-lg font-black italic">mint</p>
      </div>
      <div className="relative flex items-end justify-between">
        <span className="relative h-8 w-11 rounded-md bg-amber-3/90">
          <span className="absolute inset-x-0 top-3.5 h-px bg-amber-7/50" />
          <span className="absolute inset-y-0 left-5 w-px bg-amber-7/50" />
        </span>
        <p className="font-bold tracking-[3px]">•••• {card.last4}</p>
      </div>
    </article>
  );
}
