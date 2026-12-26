// Tabs: each [role="tab"] shows the panel its aria-controls names and hides the others. The
// buttons style themselves from aria-selected (aria-selected: in their classes).
export function tabs(list) {
  const all = [...list.querySelectorAll('[role="tab"]')];
  const select = (tab) => {
    for (const t of all) {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    }
  };
  list.addEventListener('click', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) select(tab);
  });
  list.addEventListener('keydown', (e) => {
    const i = all.indexOf(document.activeElement);
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (i < 0 || !step) return;
    const next = all[(i + step + all.length) % all.length];
    select(next);
    next.focus();
  });
  select(all[0]);
}
