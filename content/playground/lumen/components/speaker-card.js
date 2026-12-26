// <speaker-card name="…" role="…" company="…" talk="…" tone="violet">: a speaker. The portrait is
// their initials on a color field, in grayscale until the pointer is on the card. A finger can't
// hover (pointer-coarse:), so there the colors and the talk are always shown.
const TONES = {
  volt: 'bg-volt text-black',
  violet: 'bg-violet-6 text-violet-1',
  rose: 'bg-rose-5 text-rose-1',
  sky: 'bg-sky-5 text-sky-1',
  amber: 'bg-amber-5 text-amber-12',
  emerald: 'bg-emerald-6 text-emerald-1',
};

class SpeakerCard extends HTMLElement {
  connectedCallback() {
    const attr = (name) => this.getAttribute(name) ?? '';
    const initials = attr('name')
      .split(' ')
      .map((w) => w[0])
      .join('');
    this.classList.add('group', 'block');
    this.innerHTML = `
      <figure class="relative m-0 aspect-[4/5] overflow-hidden rounded-2xl ${TONES[attr('tone')] ?? TONES.volt} grayscale transition duration-500 group-hover:grayscale-0 pointer-coarse:grayscale-0">
        <span class="absolute -right-4 -bottom-10 font-display text-[11rem] leading-none opacity-90 transition duration-700 group-hover:-translate-y-4">${initials}</span>
        <span class="label absolute top-4 left-4 rounded-full bg-black/80 px-2.5 py-1 text-white">${attr('company')}</span>
        <figcaption class="absolute inset-x-3 bottom-3 translate-y-4 rounded-xl bg-black/85 p-3 text-sm text-white opacity-0 backdrop-blur transition duration-300 group-hover:(translate-y-0 opacity-100) pointer-coarse:(translate-y-0 opacity-100)">
          <span class="label text-volt">Talk</span><br />${attr('talk')}
        </figcaption>
      </figure>
      <h3 class="mt-4 text-xl font-semibold tracking-tight">${attr('name')}</h3>
      <p class="text-sm text-dim">${attr('role')}</p>`;
  }
}

customElements.define('speaker-card', SpeakerCard);
