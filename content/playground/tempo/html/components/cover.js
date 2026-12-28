// cover(art, classes): an album cover with no picture: gradients and a few shapes, one design per
// art. A function that gives its HTML: every component with a cover puts it in its own, with its size
// and how round it is.
const BACK = {
  sunset: 'bg-linear-to-b from-amber-4 via-orange-5 to-rose-7',
  ocean: 'bg-linear-to-br from-cyan-3 via-sky-6 to-indigo-9',
  forest: 'bg-linear-to-t from-emerald-11 via-emerald-7 to-lime-4',
  neon: 'bg-linear-to-br from-fuchsia-6 via-violet-8 to-indigo-11',
  dusk: 'bg-linear-to-b from-indigo-9 via-purple-7 to-pink-5',
  citrus: 'bg-linear-to-tr from-yellow-3 via-lime-4 to-emerald-5',
};
// the sun, or the moon
const SUN = {
  sunset: 'top-[18%] left-1/2 size-[44%] -translate-x-1/2 bg-amber-1/90',
  ocean: 'top-[55%] -left-[20%] h-[60%] w-[140%] rounded-[50%] bg-white/25',
  forest: 'top-[14%] right-[16%] size-[22%] bg-lime-1/80',
  neon: 'top-[22%] left-[22%] size-[56%] border-[3px] border-fuchsia-2/80 shadow-[0_0_24px_rgb(232_121_249/0.8)]',
  dusk: 'top-[16%] right-[18%] size-[30%] bg-pink-1/80 shadow-[0_0_30px_rgb(251_207_232/0.6)]',
  citrus: '-right-[15%] -bottom-[15%] size-[75%] border-[10px] border-yellow-1/60 bg-yellow-2/50',
};
const HORIZON = {
  sunset: 'h-[38%] bg-rose-11/80',
  ocean: 'h-[28%] bg-indigo-11/60',
  forest:
    'h-[45%] bg-emerald-12/70 [clip-path:polygon(0_40%,20%_10%,38%_45%,60%_0,80%_35%,100%_15%,100%_100%,0_100%)]',
  neon: 'h-[30%] bg-[linear-gradient(to_right,rgb(232_121_249/0.5)_1px,transparent_1px),linear-gradient(to_bottom,rgb(232_121_249/0.5)_1px,transparent_1px)] bg-size-[14%_25%]',
  dusk: 'h-[22%] bg-indigo-12/70',
  citrus: 'hidden',
};

export const cover = (art, classes) => `
  <div class="relative isolate shrink-0 overflow-hidden ${BACK[art]} ${classes}">
    <span class="absolute rounded-full ${SUN[art]}"></span>
    <span class="absolute inset-x-0 bottom-0 ${HORIZON[art]}"></span>
    <span class="absolute inset-0 bg-linear-to-t from-black/20 to-transparent mix-blend-multiply"></span>
  </div>`;
