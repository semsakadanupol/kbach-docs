import { Icon } from '@kbach/icons/react';

/** Words on the left; on the right, an arch against the evening, drawn with CSS alone. */
export function Hero() {
  return (
    <section className="mx-auto grid max-w-7xl items-end gap-12 px-6 pt-10 pb-24 lg:grid-cols-[1.1fr_1fr]">
      <div>
        <p className="kicker animate-fade-in text-balance">Architecture · Interiors · Since 2009</p>
        <h1 className="mt-6 animate-fade-in-up font-serif text-6xl leading-[0.95] font-light tracking-tight text-balance sm:text-8xl">
          Quiet rooms for <em className="text-clay">loud</em> cities.
        </h1>
        <p className="mt-8 max-w-md animate-fade-in-up text-lg leading-relaxed text-pretty text-ash animate-delay-150">
          We design homes, libraries and workplaces from Porto to Oslo: buildings that take their
          light seriously and their owners at their word.
        </p>
        <div className="mt-10 flex animate-fade-in-up items-center gap-8 animate-delay-300">
          <a href="#work" className="group inline-flex items-center gap-3 font-semibold">
            <span className="grid size-12 place-items-center rounded-full bg-clay text-white transition group-hover:rotate-45">
              <Icon name="arrow-up-right" className="size-5" />
            </span>
            See the work
          </a>
          <Figure n={48} what="buildings" />
          <Figure n={11} what="awards" />
        </div>
      </div>
      <div className="relative h-[28rem] animate-fade-in overflow-hidden rounded-[2rem] bg-linear-to-b from-violet-4 via-rose-3 to-amber-3 shadow-2xl shadow-clay/20 animate-delay-200 lg:h-[34rem] dark:(from-violet-10 via-rose-9 to-amber-8)">
        <div className="absolute top-[12%] left-[18%] size-24 rounded-full bg-amber-1/80 blur-[2px]" />
        <div className="absolute bottom-0 left-1/2 h-[72%] w-[60%] -translate-x-1/2 rounded-t-full bg-stone-1 shadow-2xl" />
        <div className="absolute bottom-0 left-1/2 h-[40%] w-[26%] -translate-x-1/2 rounded-t-full bg-stone-10" />
        <div className="absolute inset-x-0 bottom-0 h-[8%] bg-stone-3 dark:bg-stone-8" />
        <div className="absolute bottom-6 left-6 rounded-2xl bg-bone/85 px-4 py-3 text-sm backdrop-blur">
          <p className="font-serif text-lg">The Reading Room</p>
          <p className="text-ash">Bergen, 2025</p>
        </div>
      </div>
    </section>
  );
}

function Figure({ n, what }: { n: number; what: string }) {
  return (
    <p className="text-sm text-ash">
      <b className="block font-serif text-3xl font-normal text-ink">{n}</b>
      {what}
    </p>
  );
}
