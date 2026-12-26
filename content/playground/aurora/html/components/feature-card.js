// <feature-card icon="link" title="Links itself">What it does.</feature-card>: one card of the
// bento grid. icon is one of Kbach's icons (a <kb-icon>, from @kbach/icons' script in index.html).
// Its icon draws itself the first time it scrolls into view. A child with slot="art" becomes
// its picture; the rest is its text. A soft light follows the pointer across it (--x and --y,
// set on pointermove, read by a radial gradient).
class FeatureCard extends HTMLElement {
  connectedCallback() {
    const art = this.querySelector('[slot="art"]');
    art?.remove();
    const text = this.innerHTML.trim();
    this.classList.add(
      'group',
      'relative',
      'block',
      'overflow-hidden',
      'rounded-3xl',
      'glass',
      'p-7',
      'transition',
      'duration-300',
      'hover:-translate-y-1',
    );
    this.innerHTML = `
      <div aria-hidden="true" class="pointer-events-none absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100 bg-[radial-gradient(420px_circle_at_var(--x)_var(--y),rgb(139_92_246/0.16),transparent_45%)]"></div>
      <div class="relative flex h-full flex-col">
        <span class="grid size-11 place-items-center rounded-2xl bg-linear-to-br from-violet-5/20 to-fuchsia-5/10 text-glow ring-1 ring-glow/20">
          <kb-icon name="${this.getAttribute('icon') ?? ''}" animate="draw" trigger="in-view" class="size-5"></kb-icon>
        </span>
        <div data-art class="empty:hidden"></div>
        <h3 class="mt-auto pt-6 text-lg font-semibold tracking-tight">${this.getAttribute('title') ?? ''}</h3>
        <p class="mt-1.5 max-w-md text-[15px] leading-relaxed text-pretty text-soft">${text}</p>
      </div>`;
    if (art) this.querySelector('[data-art]').append(...art.childNodes);
    this.addEventListener('pointermove', (e) => {
      const box = this.getBoundingClientRect();
      this.style.setProperty('--x', e.clientX - box.left + 'px');
      this.style.setProperty('--y', e.clientY - box.top + 'px');
    });
  }
}

customElements.define('feature-card', FeatureCard);
