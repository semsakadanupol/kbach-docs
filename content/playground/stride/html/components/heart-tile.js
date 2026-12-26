// <heart-tile>: the heart rate now, and the last hour as thin bars.
import { HEART, TODAY } from '../lib/data.js';

class HeartTile extends HTMLElement {
  connectedCallback() {
    const max = Math.max(...HEART);
    const min = Math.min(...HEART);
    this.classList.add('tile', 'flex', 'items-center', 'gap-4');
    this.innerHTML = `
      <span class="grid size-12 place-items-center rounded-2xl bg-rose-5/15 text-rose-5">
        <kb-icon name="heart" variant="solid" animate="beat" class="size-6"></kb-icon>
      </span>
      <div class="flex-1">
        <p class="caption">Heart rate</p>
        <p class="mt-0.5 text-2xl font-extrabold tabular-nums">${TODAY.heart} <span class="text-sm font-semibold text-dim">bpm</span></p>
      </div>
      <div class="flex h-12 items-end gap-1 sm:gap-2" aria-hidden="true">
        ${HEART.map((v) => `<span style="height: ${8 + ((v - min) / (max - min)) * 40}px" class="w-1.5 rounded-full bg-rose-5"></span>`).join('')}
      </div>`;
  }
}

customElements.define('heart-tile', HeartTile);
