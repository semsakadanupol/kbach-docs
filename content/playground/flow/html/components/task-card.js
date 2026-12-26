// <task-card task="t4">: a card. Drag it (the browser's own drag and drop): it fades where it was,
// and a card it's held over makes room above itself (data-over).
import { board, dropTarget } from '../lib/store.js';
import { avatars } from './avatars.js';
import { labelPill } from './label-pill.js';

const progress = ([done, total]) => `
  <div class="mt-3 flex items-center gap-2 text-[11px] text-muted">
    <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-lane">
      <div style="width: ${(done / total) * 100}%" class="h-full rounded-full ${done === total ? 'bg-emerald-5' : 'bg-accent'}"></div>
    </div>
    ${done}/${total}
  </div>`;

class TaskCard extends HTMLElement {
  connectedCallback() {
    if (this.firstElementChild) return;
    const id = this.getAttribute('task');
    const task = board.task(id);
    this.draggable = true;
    this.toggleAttribute('data-done', task.column === 'done');
    this.className =
      'group block cursor-grab animate-fade-in rounded-xl border border-hairline bg-sheet p-3.5 shadow-[0_1px_2px_rgb(0_0_0/0.05)] transition duration-200 hover:(-translate-y-0.5 border-accent/40 shadow-md) active:cursor-grabbing data-over:(mt-14 border-accent) data-done:opacity-70 data-dragged:(rotate-2 opacity-40)';
    this.innerHTML = `
      ${task.labels.length ? `<div class="mb-2.5 flex flex-wrap gap-1.5">${task.labels.map((l) => labelPill(l)).join('')}</div>` : ''}
      <p data-title class="text-sm leading-snug font-medium group-data-done:(line-through decoration-muted)"></p>
      ${task.steps ? progress(task.steps) : ''}
      <div class="mt-3 flex items-center gap-3 text-xs text-muted">
        ${task.due ? `<span ${task.late ? 'data-late' : ''} class="flex items-center gap-1 data-late:(font-semibold text-rose-6) dark:data-late:text-rose-4"><kb-icon name="clock" class="size-3.5"></kb-icon>${task.due}</span>` : ''}
        ${task.comments ? `<span class="flex items-center gap-1"><kb-icon name="message" title="Comments" class="size-3.5"></kb-icon>${task.comments}</span>` : ''}
        <span class="ml-auto">${avatars(task.people, 'size-6 text-[10px]')}</span>
      </div>`;
    // (as text, not HTML: a new card's title is what someone typed)
    this.querySelector('[data-title]').textContent = task.title;
    this.addEventListener('dragstart', (e) => {
      e.dataTransfer.effectAllowed = 'move';
      this.toggleAttribute('data-dragged', true);
      board.startDrag(id);
    });
    this.addEventListener('dragend', () => {
      this.toggleAttribute('data-dragged', false);
      board.startDrag(null);
    });
    dropTarget(this, () => board.drop(board.task(id).column, id));
  }
}

customElements.define('task-card', TaskCard);
