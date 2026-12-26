// <price-card name="Pro" monthly="12" yearly="10" features="One|Two" cta="Go Pro" featured>:
// one plan. Both prices are in the card; the Monthly / Yearly switch is a checkbox in the
// section (group/pricing), and group-has-checked/pricing: shows the yearly one. No script flips
// them.
class PriceCard extends HTMLElement {
  connectedCallback() {
    const attr = (name) => this.getAttribute(name) ?? '';
    const featured = this.hasAttribute('featured');
    const features = attr('features').split('|').filter(Boolean);
    this.classList.add('block');
    this.innerHTML = `
      <div class="${featured ? 'h-full rounded-[1.75rem] bg-linear-to-b from-violet-5 via-fuchsia-5 to-amber-4 p-px shadow-2xl shadow-violet-6/25 md:(-my-4 h-[calc(100%+2rem)])' : 'h-full rounded-[1.75rem] border border-edge'}">
        <div class="flex h-full flex-col rounded-[calc(1.75rem-1px)] bg-panel p-7 ${featured ? 'md:py-11' : ''}">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-semibold">${attr('name')}</h3>
            ${featured ? '<span class="rounded-full bg-glow/15 px-2.5 py-1 text-xs font-semibold text-glow">Most loved</span>' : ''}
          </div>
          <p class="mt-1 text-sm text-pretty text-soft">${attr('blurb')}</p>
          <p class="mt-6 flex items-baseline gap-1">
            <span class="text-5xl font-semibold tracking-tight group-has-checked/pricing:hidden">$${attr('monthly')}</span>
            <span class="hidden text-5xl font-semibold tracking-tight group-has-checked/pricing:inline">$${attr('yearly')}</span>
            <span class="text-sm text-soft">/ month</span>
          </p>
          <p class="h-5 text-xs text-soft"><span class="hidden group-has-checked/pricing:inline">billed yearly</span></p>
          <ul class="mt-6 mb-8 space-y-3 text-sm">
            ${features.map((f) => `<li class="flex items-center gap-3"><span class="grid size-5 shrink-0 place-items-center rounded-full bg-glow/15 text-glow"><kb-icon name="check" variant="solid" class="size-3"></kb-icon></span>${f}</li>`).join('')}
          </ul>
          <a href="#" class="${featured ? 'btn-primary' : 'btn-ghost ring-1 ring-edge'} mt-auto justify-center">${attr('cta')}</a>
        </div>
      </div>`;
  }
}

customElements.define('price-card', PriceCard);
