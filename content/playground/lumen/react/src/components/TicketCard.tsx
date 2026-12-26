import type { Ticket } from '../data/tickets';

/** A ticket: a stub with a torn edge (two circles the color of the page). data-best: is the volt one. */
export function TicketCard({ ticket }: { ticket: Ticket }) {
  return (
    <article
      data-best={ticket.best}
      className="group relative flex flex-col rounded-3xl border border-rule bg-card p-8 transition hover:-rotate-1 data-best:(border-volt bg-volt text-black shadow-2xl shadow-volt/30) data-best:hover:rotate-1 lg:data-best:-translate-y-4"
    >
      <p className="label flex justify-between text-dim group-data-best:text-black">
        {ticket.name} {ticket.best && <span>Best value</span>}
      </p>
      <p className="mt-3 font-display text-7xl">{ticket.price}</p>
      <p className="mt-2 text-pretty text-dim group-data-best:text-black/70">{ticket.text}</p>
      <div className="relative my-8 border-t-2 border-dashed border-rule group-data-best:border-black/30">
        <span className="absolute -top-3 -left-11 size-6 rounded-full bg-paper" />
        <span className="absolute -top-3 -right-11 size-6 rounded-full bg-paper" />
      </div>
      <a
        href="#"
        className="mt-auto rounded-full border border-ink py-3 text-center font-semibold transition hover:(bg-ink text-paper) group-data-best:(border-black bg-black text-volt)"
      >
        Choose
      </a>
    </article>
  );
}
