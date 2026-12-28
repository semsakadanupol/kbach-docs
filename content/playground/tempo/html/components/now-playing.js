// <now-playing>: the bar at the bottom: the song, the controls, and where in the song it is. A click
// anywhere on the bar seeks there; its knob shows on hover. On a phone it sits above the home bar
// and beside the notch (the safe-or classes: the safe area, or the usual padding if that's more).
// A phone has no room for the seek bar: there a tap on the song opens the whole player
// (player-sheet.js).
import { player, setAttr } from '../lib/player.js';
import { clock } from '../lib/time.js';
import { cover } from './cover.js';
import { equalizer } from './equalizer.js';

const control = (action, label, icon) => `
  <button data-do="${action}" aria-label="${label}" class="ctrl-btn">
    <kb-icon name="${icon}" variant="solid" class="size-5"></kb-icon>
  </button>`;

class NowPlaying extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <footer class="group/player grid grid-cols-[1fr_auto] items-center gap-4 border-t border-hairline bg-deck/90 pt-3 pr-safe-or-4 pb-safe-or-3 pl-safe-or-4 backdrop-blur-xl md:grid-cols-[1fr_1.4fr_1fr]">
        <div class="relative flex min-w-0 items-center gap-3">
          <button data-open aria-label="Open the player" class="absolute inset-0 z-10 rounded-lg md:hidden"></button>
          <div data-cover></div>
          <div class="min-w-0">
            <p data-title class="truncate font-semibold"></p>
            <p class="flex items-center gap-2 text-sm text-faint">${equalizer('h-2.5 text-pulse')}<span data-artist class="truncate"></span></p>
          </div>
          <button aria-label="Like" class="ctrl-btn max-md:hidden"><kb-icon name="heart" class="size-[18px]"></kb-icon></button>
        </div>
        <div class="flex flex-col items-center gap-1.5">
          <div class="flex items-center gap-3">
            ${control('previous', 'Previous', 'skip-back')}
            <button data-do="toggle" class="grid size-10 place-items-center rounded-full bg-ink text-stage transition hover:scale-105 active:scale-90 pointer-coarse:size-11">
              <kb-icon name="play" variant="solid" class="size-5"></kb-icon>
            </button>
            ${control('next', 'Next', 'skip-forward')}
          </div>
          <div class="flex w-full items-center gap-2 text-[11px] text-faint tabular-nums max-md:hidden">
            <span data-position class="w-9 text-right"></span>
            <div data-seek class="group relative h-4 flex-1 cursor-pointer pointer-coarse:after:(absolute inset-x-0 -inset-y-3)">
              <div class="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-ink/15">
                <div data-fill class="h-full rounded-full bg-ink transition-[width] duration-1000 ease-linear group-hover:bg-pulse"></div>
              </div>
              <div data-knob class="absolute top-1/2 size-3 -translate-1/2 rounded-full bg-ink opacity-0 shadow transition group-hover:opacity-100"></div>
            </div>
            <span data-length class="w-9"></span>
          </div>
        </div>
        <div class="flex items-center justify-end gap-2 text-faint max-md:hidden">
          <kb-icon name="volume" class="size-[18px]"></kb-icon>
          <div class="h-1 w-24 rounded-full bg-ink/15"><div class="h-full w-2/3 rounded-full bg-ink/60"></div></div>
        </div>
      </footer>`;
    const $ = (name) => this.querySelector(`[data-${name}]`);
    const toggle = this.querySelector('[data-do="toggle"]');
    this.addEventListener('click', (e) => {
      const button = e.target.closest('[data-do]');
      if (button) player[button.dataset.do]();
    });
    $('seek').addEventListener('click', (e) => {
      const box = $('seek').getBoundingClientRect();
      player.seek(((e.clientX - box.left) / box.width) * player.track.length);
    });
    $('open').addEventListener('click', () => document.querySelector('player-sheet').open());
    let shown;
    player.watch(() => {
      const { track, position, playing } = player;
      // the song's own parts, only when the song changes: the new cover zooms in
      if (shown !== track) {
        shown = track;
        $('cover').innerHTML = cover(track.art, 'size-14 animate-zoom-in rounded-md shadow-lg');
        $('title').textContent = track.title;
        $('artist').textContent = track.artist;
        $('length').textContent = clock(track.length);
      }
      const progress = `${(position / track.length) * 100}%`;
      $('position').textContent = clock(position);
      $('fill').style.width = progress;
      $('knob').style.left = progress;
      this.firstElementChild.toggleAttribute('data-playing', playing);
      setAttr(toggle, 'aria-label', playing ? 'Pause' : 'Play');
      setAttr(toggle.firstElementChild, 'name', playing ? 'pause' : 'play');
    });
  }
}

customElements.define('now-playing', NowPlaying);
