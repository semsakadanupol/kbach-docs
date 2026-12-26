import { FEATURES } from '../lib/content';
import { FeatureCard } from './FeatureCard';

/** The bento grid. Two of its cards are wider, with a picture made of the app's own parts. */
export function Features() {
  const [links, instant, secret, command, offline] = FEATURES;
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20">
      <p className="eyebrow">Features</p>
      <h2 className="mt-3 max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
        Everything you write, <span className="font-display font-normal italic">connected.</span>
      </h2>
      <div className="mt-12 grid gap-4 md:(auto-rows-[minmax(12rem,auto)] grid-cols-3)">
        <FeatureCard feature={links} className="md:(col-span-2 row-span-2)">
          <LinkedText />
        </FeatureCard>
        <FeatureCard feature={instant} />
        <FeatureCard feature={secret} />
        <FeatureCard feature={command} className="md:col-span-2">
          <CommandMenu />
        </FeatureCard>
        <FeatureCard feature={offline} />
      </div>
    </section>
  );
}

function LinkedText() {
  return (
    <>
      <div className="mt-8 flex flex-wrap gap-2 text-sm *:(rounded-full px-3 py-1)">
        <span className="bg-sky-5/15 text-sky-8 dark:text-sky-3">Maya Chen</span>
        <span className="bg-amber-5/15 text-amber-9 dark:text-amber-3">Lisbon trip</span>
        <span className="bg-emerald-5/15 text-emerald-8 dark:text-emerald-3">Q3 goals</span>
        <span className="bg-rose-5/15 text-rose-8 dark:text-rose-3">Press kit</span>
        <span className="bg-violet-5/15 text-violet-8 dark:text-violet-3">Podcast</span>
      </div>
      <p className="mt-5 rounded-2xl border border-edge bg-canvas/60 p-5 text-[15px] leading-relaxed">
        Met <u className="decoration-sky-5 decoration-2 underline-offset-4">Maya</u> about the{' '}
        <u className="decoration-rose-5 decoration-2 underline-offset-4">press kit</u>: she wants it
        before the <u className="decoration-amber-5 decoration-2 underline-offset-4">Lisbon trip</u>
        .
      </p>
    </>
  );
}

function CommandMenu() {
  return (
    <div className="mt-6 max-w-md rounded-2xl border border-edge bg-canvas/60 p-2 text-sm shadow-lg">
      <p className="border-b border-edge px-3 pt-1 pb-3 text-soft">⌘K New note from template…</p>
      <p className="mt-1 flex justify-between rounded-lg bg-glow/10 px-3 py-2 text-glow">
        Meeting notes <span className="text-xs">↵</span>
      </p>
      <p className="px-3 py-2 text-soft">Weekly review</p>
    </div>
  );
}
