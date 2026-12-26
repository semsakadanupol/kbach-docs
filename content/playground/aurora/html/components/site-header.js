// <site-header>: the bar at the top. It turns to frosted glass once the page scrolls, and on a
// phone its links fold into a menu. Fixed to the top, it keeps clear of a notch itself (pt-safe,
// px-safe). A custom element with no shadow root, so the page's Kbach classes reach everything
// inside it.
const LINKS = [
  ['Product', '#product'],
  ['Features', '#features'],
  ['Pricing', '#pricing'],
  ['FAQ', '#faq'],
];

class SiteHeader extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <header data-bar class="fixed inset-x-0 top-0 z-40 border-b border-transparent px-safe pt-safe transition duration-300 data-scrolled:(border-edge bg-canvas/70 backdrop-blur-xl)">
        <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <a href="#" class="tap flex items-center gap-2.5 text-[15px] font-semibold tracking-tight text-ink">
            <span class="relative size-7 rounded-full bg-conic from-violet-5 via-fuchsia-4 to-violet-5 shadow-lg shadow-violet-6/30">
              <span class="absolute inset-1.5 rounded-full bg-canvas/85"></span>
            </span>
            Aurora
          </a>
          <nav class="hidden items-center gap-1 text-sm text-soft md:flex">
            ${LINKS.map(([label, href]) => `<a href="${href}" class="rounded-full px-3.5 py-1.5 transition hover:(bg-ink/5 text-ink)">${label}</a>`).join('')}
          </nav>
          <div class="flex items-center gap-2">
            <a href="#" class="tap hidden rounded-full px-3.5 py-1.5 text-sm font-medium text-soft transition hover:text-ink sm:block">Sign in</a>
            <a href="#pricing" class="btn-primary px-4 py-2">Get Aurora</a>
            <button data-menu aria-label="Menu" aria-expanded="false" class="grid size-9 place-items-center rounded-full text-ink transition hover:bg-ink/5 pointer-coarse:size-11 md:hidden">
              <kb-icon name="menu" class="size-5"></kb-icon>
            </button>
          </div>
        </div>
        <nav data-links hidden class="glass mx-4 mb-3 flex-col rounded-2xl p-2 text-base font-medium shadow-xl not-[[hidden]]:flex md:hidden">
          ${LINKS.map(([label, href]) => `<a href="${href}" class="rounded-xl px-4 py-3 transition hover:bg-ink/5">${label}</a>`).join('')}
        </nav>
      </header>`;

    const bar = this.querySelector('[data-bar]');
    const menu = this.querySelector('[data-menu]');
    const links = this.querySelector('[data-links]');
    const onScroll = () => bar.toggleAttribute('data-scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    const open = (on) => {
      links.hidden = !on;
      menu.setAttribute('aria-expanded', String(on));
      menu.querySelector('kb-icon').setAttribute('name', on ? 'close' : 'menu');
      bar.toggleAttribute('data-scrolled', on || window.scrollY > 8);
    };
    menu.addEventListener('click', () => open(links.hidden));
    links.addEventListener('click', (e) => e.target.closest('a') && open(false));
  }
}

customElements.define('site-header', SiteHeader);
