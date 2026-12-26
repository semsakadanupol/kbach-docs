// A recipe's picture: its emoji on a plate, in its tone's color, with a soft ring around it. Not an
// element but a function that gives its HTML: the row and the page both put it in theirs.
const TONES = {
  tomato: 'bg-orange-2 dark:bg-orange-11',
  basil: 'bg-green-2 dark:bg-green-11',
  saffron: 'bg-amber-2 dark:bg-amber-11',
  berry: 'bg-pink-2 dark:bg-pink-11',
  ocean: 'bg-sky-2 dark:bg-sky-11',
};
const SIZES = {
  sm: { box: 'size-20 rounded-3xl text-4xl', ring: 'size-14' },
  lg: {
    box: 'h-56 rounded-[36px] text-[96px] sm:(h-80 text-[136px])',
    ring: 'size-44 sm:size-60',
  },
};

export const dish = ({ emoji, tone }, size) => `
  <div class="relative grid shrink-0 place-items-center overflow-hidden ${SIZES[size].box} ${TONES[tone]}">
    <span class="absolute rounded-full bg-white/50 dark:bg-white/8 ${SIZES[size].ring}"></span>
    <span class="relative leading-none transition duration-300 group-hover:(scale-110 -rotate-6)">${emoji}</span>
  </div>`;
