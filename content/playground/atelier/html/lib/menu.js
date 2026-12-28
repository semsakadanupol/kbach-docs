// The menu on a small screen: the button opens and closes it, and so do Escape and a link picked.
// While it's closed its links are inert, so the Tab key and a screen reader skip them.
export function menu(button, panel) {
  const show = (open) => {
    button.setAttribute('aria-expanded', String(open));
    button.querySelector('kb-icon').setAttribute('name', open ? 'close' : 'align-right');
    panel.toggleAttribute('data-open', open);
    panel.inert = !open;
  };
  button.addEventListener('click', () => show(panel.inert));
  panel.addEventListener('click', (e) => e.target.closest('a') && show(false));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || panel.inert) return;
    show(false);
    button.focus();
  });
}
