// <session-row time="10:00" title="…" speaker="…" track="design">: one line of the programme. The
// track colors its dot and tag; a break has no speaker.
const TRACKS = {
  design: 'bg-rose-5',
  code: 'bg-sky-5',
  workshop: 'bg-volt',
  break: 'bg-stone-5',
};

class SessionRow extends HTMLElement {
  connectedCallback() {
    const attr = (name) => this.getAttribute(name) ?? '';
    this.classList.add('group', 'block', 'border-b', 'border-rule');
    this.innerHTML = `
      <div class="grid grid-cols-[4.5rem_1fr] items-baseline gap-x-6 gap-y-1 py-5 transition duration-300 group-hover:(bg-ink/3 pl-3) sm:grid-cols-[6rem_1fr_auto]">
        <span class="font-mono text-sm text-dim">${attr('time')}</span>
        <div>
          <p class="text-xl font-semibold tracking-tight sm:text-2xl">${attr('title')}</p>
          ${attr('speaker') ? `<p class="mt-1 text-dim">${attr('speaker')}</p>` : ''}
        </div>
        <span class="label col-start-2 flex items-center gap-2 text-dim sm:col-start-3">
          <span class="size-2 rounded-full ${TRACKS[attr('track')] ?? TRACKS.break}"></span>${attr('track')}
        </span>
      </div>`;
  }
}

customElements.define('session-row', SessionRow);
