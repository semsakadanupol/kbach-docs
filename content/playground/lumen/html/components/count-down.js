// <count-down to="2027-05-14T09:00:00+01:00">: days, hours, minutes and seconds until then, each
// in its own tile. A number that changes drops in (animate-tick, from kbach.config.js).
const UNITS = [
  ['days', 86400],
  ['hours', 3600],
  ['min', 60],
  ['sec', 1],
];

class CountDown extends HTMLElement {
  connectedCallback() {
    const end = new Date(this.getAttribute('to')).getTime();
    this.classList.add('flex', 'gap-2', 'sm:gap-3');
    this.innerHTML = UNITS.map(
      ([unit]) => `
        <div class="flex w-16 flex-col items-center rounded-2xl border border-rule bg-card py-3 sm:w-20">
          <span data-unit="${unit}" class="font-display text-3xl tabular-nums sm:text-4xl">00</span>
          <span class="label mt-1 text-dim">${unit}</span>
        </div>`,
    ).join('');
    const render = () => {
      let left = Math.max(0, Math.floor((end - Date.now()) / 1000));
      for (const [unit, size] of UNITS) {
        const el = this.querySelector(`[data-unit="${unit}"]`);
        const value = String(Math.floor(left / size)).padStart(2, '0');
        left %= size;
        if (el.textContent === value) continue;
        el.textContent = value;
        el.classList.remove('animate-tick');
        void el.offsetWidth;
        el.classList.add('animate-tick');
      }
    };
    render();
    this.timer = setInterval(render, 1000);
  }

  disconnectedCallback() {
    clearInterval(this.timer);
  }
}

customElements.define('count-down', CountDown);
