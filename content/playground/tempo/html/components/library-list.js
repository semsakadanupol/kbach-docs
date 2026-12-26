// <library-list>: the library on the left. The open playlist is marked (data-open).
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
    <a href="#" ${i === 0 ? 'data-open' : ''} class="group flex items-center gap-3 rounded-xl p-2 transition hover:bg-ink/5 data-open:bg-ink/5">
      ${cover(art, 'size-12')}
      <span class="min-w-0">
        <span class="block truncate font-medium group-data-open:text-pulse">${name}</span>
        <span class="block truncate text-sm text-faint">Playlist · ${by}</span>
      </span>
    </a>
  </li>`;

class LibraryList extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <nav class="rounded-2xl bg-deck p-3 text-[15px] font-semibold">
        <a href="#" class="flex items-center gap-4 rounded-lg px-3 py-2.5 text-ink"><kb-icon name="home" class="size-5"></kb-icon> Home</a>
        <a href="#" class="flex items-center gap-4 rounded-lg px-3 py-2.5 text-faint transition hover:text-ink"><kb-icon name="search" class="size-5"></kb-icon> Search</a>
      </nav>
      <div class="min-h-0 flex-1 overflow-y-auto rounded-2xl bg-deck p-3">
        <div class="flex items-center justify-between px-3 py-2">
          <p class="font-semibold text-faint">Your library</p>
          <button aria-label="New playlist" class="ctrl-btn size-8"><kb-icon name="plus" class="size-5"></kb-icon></button>
        </div>
        <ul class="mt-1">${LIBRARY.map(playlist).join('')}</ul>
      </div>`;
  }
}

customElements.define('library-list', LibraryList);
