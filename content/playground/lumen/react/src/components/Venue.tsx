import { Icon } from '@kbach/icons/react';

/** The venue: a map drawn with lines, and a pin that pulses. */
export function Venue() {
  return (
    <section id="venue" className="mx-auto max-w-7xl scroll-mt-20 px-5 pb-24">
      <div className="grid overflow-hidden rounded-3xl border border-rule bg-card md:grid-cols-2">
        <div className="p-8 sm:p-12">
          <p className="label text-dim">Venue</p>
          <h2 className="mt-3 font-display text-5xl text-balance uppercase">LX Factory, Lisbon</h2>
          <p className="mt-4 max-w-sm text-pretty text-dim">
            An old printing works under the bridge, ten minutes from the center by tram 15.
          </p>
          <a href="#" className="btn-volt mt-8">
            Plan your trip <Icon name="arrow-up-right" className="size-4" />
          </a>
        </div>
        <div className="relative min-h-72 bg-[linear-gradient(to_right,rgb(127_127_127/0.15)_1px,transparent_1px),linear-gradient(to_bottom,rgb(127_127_127/0.15)_1px,transparent_1px)] bg-size-[32px_32px]">
          <div className="absolute inset-x-0 top-[62%] h-10 -rotate-6 bg-sky-5/25" />
          <div className="absolute top-0 bottom-0 left-[30%] w-3 rotate-12 bg-ink/10" />
          <div className="absolute top-[40%] left-[48%]">
            <span className="absolute -inset-3 animate-ping rounded-full bg-volt/60" />
            <span className="relative grid size-8 place-items-center rounded-full border-2 border-black bg-volt text-sm text-black">
              ✺
            </span>
          </div>
          <p className="label absolute bottom-4 left-4 text-dim">38.70° N, 9.18° W</p>
        </div>
      </div>
    </section>
  );
}
