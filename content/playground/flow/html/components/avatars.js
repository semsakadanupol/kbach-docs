// avatars(people, size): faces that overlap, each with its name on hover.
const TONES = {
  amber: 'bg-amber-6',
  sky: 'bg-sky-6',
  rose: 'bg-rose-6',
  emerald: 'bg-emerald-6',
  violet: 'bg-violet-6',
};

export const avatars = (people, size) => `
  <div class="flex -space-x-1.5">
    ${people.map((p) => `<span title="${p.name}" class="grid place-items-center rounded-full font-semibold text-white ring-2 ring-sheet transition hover:(z-10 -translate-y-0.5) ${size} ${TONES[p.tone]}">${p.initials}</span>`).join('')}
  </div>`;
