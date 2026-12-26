// labelPill(label): a label's colored pill. Every color class is written out here, where Kbach's
// build finds it.
const TONES = {
  design: 'bg-fuchsia-5/12 text-fuchsia-8 dark:text-fuchsia-3',
  build: 'bg-sky-5/12 text-sky-8 dark:text-sky-3',
  bug: 'bg-rose-5/12 text-rose-8 dark:text-rose-3',
  research: 'bg-amber-5/15 text-amber-9 dark:text-amber-3',
  launch: 'bg-emerald-5/12 text-emerald-8 dark:text-emerald-3',
};

export const labelPill = (label, classes = '') => `
  <span class="pill capitalize ${TONES[label]} ${classes}">
    <span class="size-1.5 rounded-full bg-current"></span>${label}
  </span>`;
