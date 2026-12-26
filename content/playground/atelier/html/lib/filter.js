// The work filter: a chip shows only the projects of its kind. The change runs as a view
// transition, so the cards that stay glide to their new places and the others fade (each card has
// its own view-transition-name).
export function filter(bar, grid) {
  const chips = [...bar.querySelectorAll('[data-kind]')];
  bar.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-kind]');
    if (!chip) return;
    const kind = chip.dataset.kind;
    const apply = () => {
      for (const c of chips) c.setAttribute('aria-pressed', String(c === chip));
      for (const card of grid.children)
        card.hidden = kind !== 'all' && card.getAttribute('kind') !== kind;
    };
    if (document.startViewTransition) document.startViewTransition(apply);
    else apply();
  });
}
