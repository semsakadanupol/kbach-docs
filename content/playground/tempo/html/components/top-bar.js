// <top-bar>: the playlist's name, at the top while the songs scroll. On a narrow screen its menu
// button opens the library.
import { PLAYLIST } from '../lib/tracks.js';

class TopBar extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <button data-menu aria-label="Menu" class="ctrl-btn text-ink lg:hidden"><kb-icon name="menu" class="size-5"></kb-icon></button>
      <p class="truncate font-semibold">${PLAYLIST.title}</p>`;
    this.querySelector('[data-menu]').addEventListener('click', () =>
      document.querySelector('library-list').open(),
    );
  }
}

customElements.define('top-bar', TopBar);
