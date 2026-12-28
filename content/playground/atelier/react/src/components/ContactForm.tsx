import { useState } from 'react';
import { Icon } from '@kbach/icons/react';

/**
 * The contact form: the browser checks each field (required, type, minLength), and the classes show
 * it (user-invalid: only once the reader has left the field). Sending swaps it for a thank-you.
 */
export function ContactForm() {
  const [name, setName] = useState('');
  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    // (noValidate: the page shows the problems itself; the first field with one gets the focus)
    if (!form.checkValidity()) return form.querySelector<HTMLElement>(':invalid')?.focus();
    setName(String(new FormData(form).get('name')).split(' ')[0]);
  };
  return (
    <section id="contact" className="mx-auto max-w-7xl scroll-mt-8 px-safe-offset-6 pb-24">
      <form
        noValidate
        onSubmit={send}
        className="group/form grid gap-12 rounded-[2rem] bg-white p-8 shadow-xl shadow-ink/5 sm:p-14 lg:grid-cols-[1fr_1.2fr] dark:bg-seam/40"
      >
        <div>
          <p className="kicker">Contact</p>
          <h2 className="mt-3 font-serif text-5xl font-light text-balance">
            Tell us about the&nbsp;place.
          </h2>
          <p className="mt-4 max-w-sm text-pretty text-ash">
            A site, a sketch, a feeling about light. We answer every letter within a week.
          </p>
        </div>
        {name ? (
          <p className="animate-fade-in-up self-center font-serif text-4xl font-light">
            Thank you, <b className="font-normal text-clay italic">{name}</b>. We'll write back
            within a week.
          </p>
        ) : (
          <div className="space-y-6">
            <Field label="Your name" problem="Tell us what to call you.">
              <input
                name="name"
                required
                minLength={2}
                placeholder="Ana Lopes"
                className="field peer"
              />
            </Field>
            <Field label="Email" problem="That doesn't look like an email address.">
              <input
                name="email"
                type="email"
                required
                placeholder="ana@example.com"
                className="field peer"
              />
            </Field>
            <Field label="The project">
              <textarea
                name="about"
                rows={3}
                placeholder="A house by the sea, about 200 m²…"
                className="field resize-none field-sizing-content"
              />
            </Field>
            <button className="inline-flex items-center gap-3 rounded-full bg-ink px-7 py-3.5 font-semibold text-bone transition hover:bg-clay active:scale-95 group-has-user-invalid/form:(pointer-events-none opacity-40)">
              Send <Icon name="arrow-right" className="size-4" />
            </button>
          </div>
        )}
      </form>
    </section>
  );
}

/** A label, its input (children, a peer), and what to say when it's wrong. */
function Field({
  label,
  problem,
  children,
}: {
  label: string;
  problem?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      {children}
      {problem && (
        <span className="mt-1 hidden text-sm text-rose-7 peer-user-invalid:block dark:text-rose-4">
          {problem}
        </span>
      )}
    </label>
  );
}
