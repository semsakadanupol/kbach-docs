// <tab-bar>: the tabs, floating above a phone's home bar; the open one is a pill with its name
// (aria-[current=page]: styles it).
const TABS = [
  ['Today', 'home'],
  ['Workouts', 'zap'],
  ['Progress', 'chart-line'],
  ['You', 'user'],
];

class TabBar extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <nav aria-label="App" class="pointer-events-none fixed inset-x-0 bottom-0 z-10 px-safe-or-5 pb-safe-or-4">
        <div class="pointer-events-auto mx-auto flex max-w-md justify-between rounded-full bg-night p-2 shadow-2xl ring-1 ring-white/10">
          ${TABS.map(
            ([label, icon]) => `
            <button aria-label="${label}" class="group flex h-12 min-w-12 items-center justify-center gap-2 rounded-full text-sm font-extrabold text-white/60 transition hover:text-white aria-[current=page]:(bg-volt px-5 text-night)">
              <kb-icon name="${icon}" class="size-5"></kb-icon>
              <span class="hidden group-aria-[current=page]:inline">${label}</span>
            </button>`,
          ).join('')}
        </div>
      </nav>`;
    const all = [...this.querySelectorAll('button')];
    const open = (tab) => {
      for (const t of all) t.toggleAttribute('aria-current', false);
      tab.setAttribute('aria-current', 'page');
    };
    all.forEach((t) => t.addEventListener('click', () => open(t)));
    open(all[0]);
  }
}

customElements.define('tab-bar', TabBar);
