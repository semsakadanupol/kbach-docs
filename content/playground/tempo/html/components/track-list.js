// <track-list>: the songs. A song's number turns into a play button on hover; the one playing shows
// the equalizer instead, in the accent color (data-current and data-playing on its row do that). A
// click on the number or a double click on the row starts it. A finger can't hover or double-click
// (pointer-coarse:), so there the play button's ::after covers the whole row, and the heart is
// always shown, with a hit area past its edges.
import { player, setAttr } from '../lib/player.js';
import { clock, count } from '../lib/time.js';
import { TRACKS } from '../lib/tracks.js';
import { cover } from './cover.js';
import { equalizer } from './equalizer.js';

const row = (t, i) => `
  <li data-row class="group group/player relative grid grid-cols-[2rem_1fr_4.5rem] items-center gap-4 rounded-xl px-3 py-2 transition hover:bg-ink/5 data-current:bg-ink/5 sm:grid-cols-[2rem_1.4fr_1fr_4.5rem]">
    <button data-play class="grid h-8 place-items-center text-faint pointer-coarse:after:absolute pointer-coarse:after:inset-0">
      <span class="tabular-nums group-hover:hidden group-data-current:text-pulse group-data-playing:hidden">${i + 1}</span>
      <span class="hidden group-hover:hidden! group-data-playing:block">${equalizer('h-3.5 text-pulse')}</span>
      <kb-icon name="play" variant="solid" class="hidden size-4 text-ink group-hover:block"></kb-icon>
    </button>
    <div class="flex min-w-0 items-center gap-3">
      ${cover(t.art, 'size-10 rounded-md')}
      <div class="min-w-0">
        <p class="truncate font-medium group-data-current:text-pulse">${t.title}</p>
        <p class="truncate text-sm text-faint">${t.artist}</p>
      </div>
    </div>
    <p class="truncate text-sm text-faint tabular-nums max-sm:hidden">${count(t.plays)}</p>
    <div class="flex items-center justify-end gap-3">
      <button data-like aria-pressed="${t.id % 3 === 0}" class="relative z-10 text-faint opacity-0 transition group-hover:opacity-100 after:absolute after:-inset-[13px] hover:scale-110 aria-pressed:(text-pulse opacity-100) active:scale-75 pointer-coarse:opacity-100"></button>
      <span class="w-10 text-right text-sm text-faint tabular-nums">${clock(t.length)}</span>
    </div>
  </li>`;

/** The heart: filled, with a pop, once it's liked. */
const heart = (button, liked) => {
  button.setAttribute('aria-pressed', String(liked));
  button.setAttribute('aria-label', liked ? 'Unlike' : 'Like');
  button.innerHTML = `<kb-icon name="heart" variant="${liked ? 'solid' : 'outline'}" ${liked ? 'animate="pop"' : ''} class="size-[18px]"></kb-icon>`;
};

class TrackList extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <div class="grid grid-cols-[2rem_1fr_4.5rem] gap-4 border-b border-hairline px-3 pb-2 text-xs font-semibold tracking-wider text-faint uppercase sm:grid-cols-[2rem_1.4fr_1fr_4.5rem]">
        <span class="text-center">#</span>
        <span>Title</span>
        <span class="max-sm:hidden">Plays</span>
        <span class="flex justify-end pr-1"><kb-icon name="clock" title="Length" class="size-4"></kb-icon></span>
      </div>
      <ol class="mt-2 space-y-0.5 stagger-50 *:animate-fade-in-up">${TRACKS.map(row).join('')}</ol>`;
    const rows = [...this.querySelectorAll('[data-row]')];
    rows.forEach((li, i) => {
      const like = li.querySelector('[data-like]');
      heart(like, like.getAttribute('aria-pressed') === 'true');
      like.addEventListener('click', () =>
        heart(like, like.getAttribute('aria-pressed') !== 'true'),
      );
      li.querySelector('[data-play]').addEventListener('click', () => player.select(i));
      li.addEventListener('dblclick', () => player.select(i));
    });
    player.watch(() =>
      rows.forEach((li, i) => {
        const current = i === player.index;
        const playing = current && player.playing;
        const button = li.querySelector('[data-play]');
        li.toggleAttribute('data-current', current);
        li.toggleAttribute('data-playing', playing);
        setAttr(button, 'aria-label', playing ? 'Pause' : 'Play ' + TRACKS[i].title);
        setAttr(button.lastElementChild, 'name', playing ? 'pause' : 'play');
      }),
    );
  }
}

customElements.define('track-list', TrackList);
