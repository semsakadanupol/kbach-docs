// <workout-card data-title="Swim" data-detail="…" data-emoji="🏊" data-tone="sky">: a workout to
// start, in its own color. It lifts under the pointer and sinks while pressed.
const TONES = {
  volt: 'bg-volt',
  orange: 'bg-orange-4',
  sky: 'bg-sky-4',
  violet: 'bg-violet-4',
};

class WorkoutCard extends HTMLElement {
  connectedCallback() {
    const { title, detail, emoji, tone } = this.dataset;
    this.classList.add('contents');
    this.innerHTML = `
      <button class="group relative flex h-44 w-40 shrink-0 snap-start flex-col justify-between overflow-hidden rounded-3xl p-4 text-left text-black transition hover:-translate-y-1 active:scale-95 md:w-auto ${TONES[tone]}">
        <span class="absolute -top-8 -right-8 size-28 rounded-full bg-white/25 transition duration-500 group-hover:scale-125"></span>
        <span class="relative text-4xl">${emoji}</span>
        <span class="relative">
          <span class="block font-extrabold">${title}</span>
          <span class="mt-0.5 block text-xs font-semibold opacity-70">${detail}</span>
        </span>
      </button>`;
  }
}

customElements.define('workout-card', WorkoutCard);
