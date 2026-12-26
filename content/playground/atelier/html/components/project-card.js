// <project-card title="…" place="…" year="2026" shape="arch" sky="dusk" size="tall">: one project,
// its "photo" a building made of nothing but boxes, gradients and clip paths. shape picks the
// building, sky the light behind it, size how much of the grid it takes.
const SKIES = {
  dawn: 'bg-linear-to-b from-rose-2 via-amber-2 to-orange-3 dark:(from-rose-9 via-amber-9 to-orange-8)',
  day: 'bg-linear-to-b from-sky-3 to-sky-1 dark:(from-sky-9 to-sky-11)',
  dusk: 'bg-linear-to-b from-violet-4 via-rose-3 to-amber-3 dark:(from-violet-10 via-rose-9 to-amber-8)',
  night: 'bg-linear-to-b from-indigo-11 to-violet-9',
};
const SIZES = {
  wide: 'md:col-span-2',
  tall: 'md:row-span-2',
  square: '',
};
// windows: two stripes crossing, repeated
const WINDOWS =
  'bg-[linear-gradient(to_right,transparent_62%,rgb(0_0_0/0.18)_62%),linear-gradient(to_bottom,transparent_70%,rgb(0_0_0/0.18)_70%)] bg-size-[18px_22px]';
const SHAPES = {
  tower: `
    <div class="absolute bottom-0 left-[28%] h-[82%] w-[40%] bg-stone-1 shadow-2xl ${WINDOWS}"></div>
    <div class="absolute bottom-0 left-[58%] h-[55%] w-[22%] bg-stone-3 ${WINDOWS}"></div>`,
  arch: `
    <div class="absolute bottom-0 left-1/2 h-[78%] w-[52%] -translate-x-1/2 rounded-t-full bg-stone-1 shadow-2xl"></div>
    <div class="absolute bottom-0 left-1/2 h-[46%] w-[22%] -translate-x-1/2 rounded-t-full bg-stone-9"></div>`,
  stair: `
    <div class="absolute inset-x-[12%] bottom-0 h-[70%] bg-orange-1 shadow-2xl [clip-path:polygon(0_100%,0_75%,25%_75%,25%_50%,50%_50%,50%_25%,75%_25%,75%_0,100%_0,100%_100%)]"></div>`,
  dome: `
    <div class="absolute bottom-[18%] left-1/2 aspect-[2/1] w-[62%] -translate-x-1/2 rounded-t-full bg-stone-1 shadow-2xl"></div>
    <div class="absolute inset-x-[14%] bottom-0 h-[18%] bg-stone-3"></div>`,
  slab: `
    <div class="absolute bottom-[38%] left-[16%] h-[20%] w-[60%] bg-stone-1 shadow-2xl"></div>
    <div class="absolute bottom-[18%] left-[30%] h-[20%] w-[56%] bg-stone-2 shadow-xl"></div>
    <div class="absolute bottom-0 left-[22%] h-[18%] w-[10%] bg-stone-3"></div>
    <div class="absolute bottom-[42%] left-[22%] h-[12%] w-[26%] bg-sky-9/60"></div>`,
};

class ProjectCard extends HTMLElement {
  connectedCallback() {
    const attr = (name) => this.getAttribute(name) ?? '';
    // (no display class: a grid item is a block anyway, and [hidden] must still hide it)
    this.className = `group ${SIZES[attr('size')] ?? ''}`;
    this.style.viewTransitionName = 'project-' + attr('title').toLowerCase().replace(/\W+/g, '-');
    this.innerHTML = `
      <a href="#" class="flex h-full flex-col">
        <div class="relative min-h-64 flex-1 overflow-hidden rounded-[1.25rem] ${SKIES[attr('sky')] ?? SKIES.day}">
          <div class="absolute top-[14%] right-[16%] size-14 rounded-full bg-white/70 blur-[1px] dark:bg-amber-2/60"></div>
          <div class="absolute inset-0 transition duration-700 ease-out group-hover:scale-105">${SHAPES[attr('shape')] ?? ''}</div>
          <div class="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-black/25 to-transparent"></div>
          <span class="absolute top-4 left-4 rounded-full bg-bone/85 px-3 py-1 text-xs font-semibold text-ink backdrop-blur">${attr('kind')}</span>
          <span class="absolute right-4 bottom-4 grid size-10 translate-y-2 place-items-center rounded-full bg-bone text-ink opacity-0 transition duration-300 group-hover:(translate-y-0 opacity-100)"><kb-icon name="arrow-up-right" class="size-5"></kb-icon></span>
        </div>
        <div class="mt-4 flex items-baseline justify-between gap-4">
          <h3 class="font-serif text-2xl text-balance">${attr('title')}</h3>
          <p class="shrink-0 text-sm text-ash">${attr('place')}, ${attr('year')}</p>
        </div>
      </a>`;
  }
}

customElements.define('project-card', ProjectCard);
