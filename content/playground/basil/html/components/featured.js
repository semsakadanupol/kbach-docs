// The recipe of the day, big, with its emoji spilling off the edge.
export const featured = (r) => `
  <button data-open="${r.id}" class="group relative block h-52 w-full overflow-hidden rounded-[36px] bg-tomato p-6 text-left text-white transition active:scale-[0.98] sm:(h-64 p-9)">
    <span class="absolute -top-10 -right-10 size-56 rounded-full bg-white/15 transition duration-700 group-hover:scale-125 sm:size-80"></span>
    <span class="absolute -right-4 -bottom-6 text-[120px] leading-none transition duration-500 group-hover:-rotate-12 sm:(right-8 text-[190px])">${r.emoji}</span>
    <span class="relative inline-block rounded-full bg-white/25 px-3 py-1 text-xs font-extrabold">Recipe of the day</span>
    <span class="relative mt-4 block w-2/3 max-w-sm text-[26px] leading-8 font-extrabold sm:text-4xl">${r.title}</span>
    <span class="relative mt-2 block text-sm font-bold text-white/85">${r.minutes} min · ${r.level}</span>
  </button>`;
