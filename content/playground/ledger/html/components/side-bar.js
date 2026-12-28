// <side-bar>: the menu on the left, always there on a wide screen, a drawer on a narrow one.
// open() slides it in; its ✕, Escape, a tap beside it or a link picked closes it. While it's open
// the page behind doesn't scroll. data-open on the drawer and its backdrop does the moving
// (data-open: in their classes).
const NAV = [
  ['Overview', 'home'],
  ['Analytics', 'chart-bar'],
  ['Cards', 'credit-card'],
  ['Clients', 'users', 3],
  ['Settings', 'settings'],
];

const link = ([label, icon, count], i) => `
  <a href="#" data-close ${i === 0 ? 'aria-current="page"' : ''} class="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition hover:(bg-raised text-ink) aria-[current=page]:(bg-raised text-ink) pointer-coarse:py-3">
    <kb-icon name="${icon}" class="size-[18px] group-aria-[current=page]:text-brand"></kb-icon>
    ${label}
    ${count ? `<span class="ml-auto rounded-full bg-brand/15 px-2 text-xs font-semibold text-brand">${count}</span>` : ''}
  </a>`;

class SideBar extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <div data-part data-close class="pointer-events-none fixed inset-0 z-30 bg-black/40 opacity-0 backdrop-blur-sm transition data-open:(pointer-events-auto opacity-100) lg:hidden"></div>
      <aside data-part class="fixed inset-y-0 left-0 z-40 flex w-[calc(16rem+env(safe-area-inset-left))] -translate-x-full flex-col overflow-y-auto overscroll-contain border-r border-line bg-surface pt-safe-or-4 pr-4 pb-safe-or-4 pl-safe-or-4 transition-transform duration-300 ease-out data-open:translate-x-0 lg:(sticky top-0 h-screen translate-x-0)">
        <div class="flex items-center gap-2.5 px-2 py-1.5">
          <span class="grid size-8 place-items-center rounded-xl bg-brand font-mono text-sm font-bold text-white dark:text-black">L</span>
          <span class="text-[17px] font-semibold tracking-tight">Ledger</span>
          <button data-close aria-label="Close menu" class="icon-btn -mr-2 ml-auto lg:hidden">
            <kb-icon name="close" class="size-5"></kb-icon>
          </button>
        </div>
        <nav class="mt-8 space-y-1">${NAV.map(link).join('')}</nav>
        <div class="relative mt-auto overflow-hidden rounded-2xl bg-ink p-5 text-canvas dark:(bg-brand/10 text-ink ring-1 ring-brand/25 ring-inset)">
          <div class="absolute -top-10 -right-10 size-32 rounded-full bg-brand/40 blur-2xl dark:bg-brand/25"></div>
          <p class="relative text-sm font-semibold">Ledger Pro</p>
          <p class="relative mt-1 text-xs leading-relaxed opacity-70">Forecasts, tax reports and unlimited cards.</p>
          <button class="relative mt-4 w-full rounded-xl bg-brand py-2 text-center text-sm font-semibold text-white transition hover:opacity-90 active:scale-95 pointer-coarse:py-3 dark:text-black">Upgrade</button>
        </div>
      </aside>`;
    this.addEventListener('click', (e) => e.target.closest('[data-close]') && this.show(false));
    document.addEventListener('keydown', (e) => e.key === 'Escape' && this.show(false));
  }

  open() {
    this.show(true);
  }

  show(on) {
    for (const part of this.querySelectorAll('[data-part]')) part.toggleAttribute('data-open', on);
    document.documentElement.style.overflow = on ? 'hidden' : '';
  }
}

customElements.define('side-bar', SideBar);
