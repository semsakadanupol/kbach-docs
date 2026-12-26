import { useRef, useState } from 'react';
import type { PayCard } from '../lib/data';
import { PaymentCard } from './PaymentCard';

/** The cards in a row that snaps card by card. The dots follow it, and go to a card. */
export function CardCarousel({ cards }: { cards: PayCard[] }) {
  const row = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollLeft, scrollWidth, clientWidth } = e.currentTarget;
    setPage(Math.round((scrollLeft / Math.max(1, scrollWidth - clientWidth)) * (cards.length - 1)));
  };
  const go = (i: number) => {
    const el = row.current;
    if (!el) return;
    const left = ((el.scrollWidth - el.clientWidth) * i) / (cards.length - 1);
    el.scrollTo({ left, behavior: 'smooth' });
  };
  return (
    <section aria-label="Cards">
      <div
        ref={row}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-6 [scrollbar-width:none]"
      >
        {cards.map((c) => (
          <PaymentCard key={c.id} card={c} />
        ))}
      </div>
      <div className="-mt-3 flex justify-center">
        {cards.map((c, i) => (
          <button
            key={c.id}
            onClick={() => go(i)}
            aria-label={'Show ' + c.label}
            aria-current={i === page || undefined}
            className="group grid h-6 place-items-center px-1 pointer-coarse:(h-11 min-w-11)"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-dim/40 transition-all duration-300 group-aria-[current=true]:(w-6 bg-ink)" />
          </button>
        ))}
      </div>
    </section>
  );
}
