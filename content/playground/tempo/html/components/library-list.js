// <library-list>: the library on the left, always there on a wide screen, a drawer on a narrow one.
// open() slides it in; its ✕, Escape, a tap beside it or a playlist picked closes it (data-shown on
// the drawer and its backdrop does the moving; closed, it's invisible, so Tab skips it). The open
// playlist is marked (data-open).
import { cover } from './cover.js';

const LIBRARY = [
  ['Late Night Drive', 'Tempo', 'neon'],
  ['Sunday Slow', 'You', 'sunset'],
  ['Deep Focus', 'Tempo', 'forest'],
  ['Swim Season', 'Mira', 'ocean'],
  ['Golden Hour', 'You', 'citrus'],
];

const playlist = ([name, by, art], i) => `
  <li>
    <a href="#" data-close ${i === 0 ? 'data-open' : ''} class="group flex items-center gap-3 rounded-xl p-2 transition hover:bg-ink/5 data-open:bg-ink/5">
      ${cover(art, 'size-12 rounded-md')}
      <span class="min-w-0">
        <span class="block truncate font-medium group-data-open:text-pulse">${name}</span>
        <span class="block truncate text-sm text-faint">Playlist · ${by}</span>
      </span>
    </a>
  </li>`;

class LibraryList extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <div data-part data-close class="pointer-events-none fixed inset-0 z-30 bg-black/40 opacity-0 backdrop-blur-sm transition data-shown:(pointer-events-auto opacity-100) lg:hidden"></div>
      <aside data-part class="fixed inset-y-0 left-0 z-40 flex w-[calc(18rem+env(safe-area-inset-left))] -translate-x-full flex-col gap-2 bg-stage pt-safe-or-2 pr-2 pb-safe-or-2 pl-safe-or-2 transition-all duration-300 ease-out not-data-shown:max-lg:invisible data-shown:translate-x-0 lg:(static translate-x-0 py-2)">
      <div class="flex h-11 shrink-0 items-center justify-between pl-3 lg:hidden">
        <p class="text-lg font-extrabold tracking-tight">Tempo</p>
        <button data-close aria-label="Close menu" class="ctrl-btn"><kb-icon name="close" class="size-5"></kb-icon></button>
      </div>
      <nav class="rounded-2xl bg-deck p-3 text-[15px] font-semibold">
        <a href="#" data-close class="flex items-center gap-4 rounded-lg px-3 py-2.5 pointer-coarse:py-3 text-ink"><kb-icon name="home" class="size-5"></kb-icon> Home</a>
        <a href="#" data-close class="flex items-center gap-4 rounded-lg px-3 py-2.5 pointer-coarse:py-3 text-faint transition hover:text-ink"><kb-icon name="search" class="size-5"></kb-icon> Search</a>
      </nav>
      <div class="min-h-0 flex-1 overflow-y-auto rounded-2xl bg-deck p-3">
        <div class="flex items-center justify-between px-3 py-2">
          <p class="font-semibold text-faint">Your library</p>
          <button aria-label="New playlist" class="ctrl-btn -mr-2"><kb-icon name="plus" class="size-5"></kb-icon></button>
        </div>
        <ul class="mt-1">${LIBRARY.map(playlist).join('')}</ul>
      </div>
      </aside>`;
    this.addEventListener('click', (e) => e.target.closest('[data-close]') && this.show(false));
    document.addEventListener('keydown', (e) => e.key === 'Escape' && this.show(false));
  }

  open() {
    this.show(true);
  }

  show(on) {
    for (const part of this.querySelectorAll('[data-part]')) part.toggleAttribute('data-shown', on);
  }
}

customElements.define('library-list', LibraryList);
