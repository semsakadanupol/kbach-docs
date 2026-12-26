import { SPEAKERS } from './data/speakers';
import { TICKETS } from './data/tickets';
import { Ticker } from './components/Ticker';
import { SiteHeader } from './components/SiteHeader';
import { Hero } from './components/Hero';
import { Numbers } from './components/Numbers';
import { SpeakerCard } from './components/SpeakerCard';
import { Schedule } from './components/Schedule';
import { TicketCard } from './components/TicketCard';
import { Venue } from './components/Venue';

// Lumen '27: a conference. Each part is a component in components/; the speakers, the programme and
// the tickets are in data/. paper, ink, dim, rule, card and volt come from kbach.config.js (paper
// and ink swap places in dark mode); label and btn-volt are its compose names. px-safe keeps the
// page beside a phone's notch (index.html's viewport-fit=cover).
export default function App() {
  return (
    <>
      <Ticker />
      <SiteHeader />
      <main className="px-safe">
        <Hero />
        <Numbers />
        <section id="speakers" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24">
          <div className="flex items-end justify-between gap-6">
            <h2 className="font-display text-6xl uppercase sm:text-8xl">Speakers</h2>
            <p className="label hidden text-dim sm:block pointer-coarse:hidden">
              Hover a face for the talk
            </p>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-6 stagger-75 *:animate-fade-in-up">
            {SPEAKERS.map((s) => (
              <SpeakerCard key={s.name} speaker={s} />
            ))}
          </div>
        </section>
        <Schedule />
        <section id="tickets" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24">
          <h2 className="font-display text-6xl uppercase sm:text-8xl">Tickets</h2>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {TICKETS.map((t) => (
              <TicketCard key={t.name} ticket={t} />
            ))}
          </div>
        </section>
        <Venue />
      </main>
      <footer className="overflow-hidden border-t border-rule px-safe pt-12">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-4 px-5 text-sm text-dim">
          <p>Lumen is made by a small team in Lisbon.</p>
          <p className="font-mono">hello@lumen.example</p>
        </div>
        <p
          aria-hidden="true"
          className="mt-8 translate-y-[18%] text-center font-display text-[22vw] leading-none text-transparent uppercase text-stroke-1 text-stroke-rule"
        >
          Lumen
        </p>
      </footer>
    </>
  );
}
