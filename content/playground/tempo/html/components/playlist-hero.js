// <playlist-hero>: the playlist's head: its cover, its name in big letters, the big play button.
import { player, setAttr } from '../lib/player.js';
import { count } from '../lib/time.js';
import { PLAYLIST, TRACKS } from '../lib/tracks.js';
import { cover } from './cover.js';

class PlaylistHero extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <!-- the cover's colors, fading into the page behind it -->
      <div class="absolute inset-x-0 top-0 -z-10 h-[150%] bg-linear-to-b from-fuchsia-6/50 via-violet-8/20 to-transparent dark:from-fuchsia-8/60"></div>
      <div class="flex flex-col gap-6 sm:flex-row sm:items-end">
        ${cover(PLAYLIST.art, 'size-44 rounded-xl shadow-2xl shadow-black/40 transition duration-500 hover:(scale-105 -rotate-2) sm:size-56')}
        <div class="min-w-0">
          <p class="text-sm font-semibold">Playlist</p>
          <h1 class="mt-2 text-5xl leading-none font-extrabold tracking-tight text-balance sm:text-7xl xl:text-8xl">${PLAYLIST.title}</h1>
          <p class="mt-4 max-w-xl text-sm text-pretty text-ink/70">${PLAYLIST.blurb}</p>
          <p class="mt-2 text-sm">
            <b class="font-semibold">${PLAYLIST.owner}</b>
            <span class="text-ink/70">· ${count(PLAYLIST.likes)} saves · ${TRACKS.length} songs</span>
          </p>
        </div>
      </div>
      <div class="mt-8 flex items-center gap-5">
        <button data-toggle class="grid size-14 place-items-center rounded-full bg-pulse text-white shadow-xl shadow-pulse/40 transition hover:scale-105 active:scale-95">
          <kb-icon name="play" variant="solid" class="size-6"></kb-icon>
        </button>
        <button aria-label="Shuffle" class="ctrl-btn"><kb-icon name="shuffle" class="size-5"></kb-icon></button>
        <button aria-label="More" class="ctrl-btn"><kb-icon name="more-horizontal" class="size-5"></kb-icon></button>
      </div>`;
    const button = this.querySelector('[data-toggle]');
    button.addEventListener('click', () => player.toggle());
    player.watch(() => {
      setAttr(button, 'aria-label', player.playing ? 'Pause' : 'Play');
      setAttr(button.firstElementChild, 'name', player.playing ? 'pause' : 'play');
    });
  }
}

customElements.define('playlist-hero', PlaylistHero);
