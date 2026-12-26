// The contact form: the browser checks each field (required, type="email", minlength), and the
// classes show it (user-invalid: only once the reader has left the field). Sending swaps the form
// for a thank-you.
export function contact(form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    // (novalidate: the page shows the problems itself; the first field with one gets the focus)
    if (!form.checkValidity()) return form.querySelector(':invalid')?.focus();
    const name = new FormData(form).get('name');
    form.querySelector('[data-sent] b').textContent = String(name).split(' ')[0];
    form.toggleAttribute('data-done', true);
  });
}
