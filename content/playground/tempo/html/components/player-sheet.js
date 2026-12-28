// <player-sheet>: the whole player: a big cover, the seek bar and the controls. A phone's: open()
// slides it up over the page, and its arrow or Escape puts it away (inert while it's away).
import { player, setAttr } from '../lib/player.js';
import { clock } from '../lib/time.js';
import { PLAYLIST } from '../lib/tracks.js';
import { cover } from './cover.js';

const skip = (action, label, icon) => `
  <button data-do="${action}" aria-label="${label}" class="grid size-14 place-items-center rounded-full transition active:(scale-90 bg-ink/10)">
    <kb-icon name="${icon}" variant="solid" class="size-7"></kb-icon>
  </button>`;

class PlayerSheet extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <section data-sheet inert role="dialog" aria-label="Player" class="fixed inset-0 z-50 translate-y-full overflow-y-auto overscroll-contain bg-stage p-safe transition-transform duration-300 ease-out data-shown:translate-y-0 md:hidden">
        <div class="mx-auto max-w-lg px-6 pt-2 pb-6">
          <div class="flex items-center justify-between">
            <button data-close aria-label="Close the player" class="-ml-3 grid size-11 place-items-center rounded-full active:bg-ink/10">
              <kb-icon name="chevron-down" class="size-6"></kb-icon>
            </button>
            <p class="text-sm font-semibold">${PLAYLIST.title}</p>
            <span class="-mr-3 grid size-11 place-items-center"><kb-icon name="more-horizontal" title="More" class="size-5"></kb-icon></span>
          </div>
          <!-- as big as the screen allows, with room for everything under it -->
          <div data-cover class="mt-6 flex justify-center"></div>
          <p data-title class="mt-8 truncate text-2xl font-extrabold"></p>
          <p data-artist class="mt-1 truncate text-faint"></p>
          <div data-seek class="relative mt-4 h-11 cursor-pointer touch-none">
            <div class="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-ink/15"><div data-fill class="h-full rounded-full bg-pulse"></div></div>
            <div data-knob class="absolute top-1/2 size-4 -translate-1/2 rounded-full bg-pulse"></div>
          </div>
          <p class="flex justify-between text-xs text-faint tabular-nums"><span data-position></span><span data-left></span></p>
          <div class="mt-4 flex items-center justify-center gap-6">
            ${skip('previous', 'Previous', 'skip-back')}
            <button data-do="toggle" class="grid size-[72px] place-items-center rounded-full bg-ink text-stage transition active:scale-95">
              <kb-icon name="play" variant="solid" class="size-8"></kb-icon>
            </button>
            ${skip('next', 'Next', 'skip-forward')}
          </div>
        </div>
      </section>`;
    const $ = (name) => this.querySelector(`[data-${name}]`);
    const toggle = this.querySelector('[data-do="toggle"]');
    this.addEventListener('click', (e) => {
      const button = e.target.closest('[data-do]');
      if (button) player[button.dataset.do]();
      if (e.target.closest('[data-close]')) this.show(false);
    });
    document.addEventListener('keydown', (e) => e.key === 'Escape' && this.show(false));
    // a tap on the bar goes there, and a finger can drag it
    const bar = $('seek');
    const seek = (e) => {
      const box = bar.getBoundingClientRect();
      player.seek(Math.round(((e.clientX - box.left) / box.width) * player.track.length));
    };
    bar.addEventListener('pointerdown', (e) => {
      bar.setPointerCapture(e.pointerId);
      seek(e);
    });
    bar.addEventListener('pointermove', (e) => bar.hasPointerCapture(e.pointerId) && seek(e));
    let shown;
    player.watch(() => {
      const { track, position, playing } = player;
      if (shown !== track) {
        shown = track;
        $('cover').innerHTML = cover(
          track.art,
          'size-[clamp(160px,min(100vw-64px,45dvh),420px)] rounded-3xl shadow-2xl',
        );
        $('title').textContent = track.title;
        $('artist').textContent = `${track.artist} · ${track.album}`;
      }
      const progress = position / track.length;
      $('position').textContent = clock(position);
      $('left').textContent = '-' + clock(track.length - position);
      $('fill').style.width = `${progress * 100}%`;
      // (the knob stays inside the bar: 8px is half of it)
      $('knob').style.left = `calc(8px + (100% - 16px) * ${progress})`;
      setAttr(toggle, 'aria-label', playing ? 'Pause' : 'Play');
      setAttr(toggle.firstElementChild, 'name', playing ? 'pause' : 'play');
    });
  }

  open() {
    this.show(true);
  }

  show(on) {
    const sheet = this.querySelector('[data-sheet]');
    sheet.toggleAttribute('data-shown', on);
    sheet.inert = !on;
    if (on) this.querySelector('[data-close]').focus({ preventScroll: true });
  }
}

customElements.define('player-sheet', PlayerSheet);
