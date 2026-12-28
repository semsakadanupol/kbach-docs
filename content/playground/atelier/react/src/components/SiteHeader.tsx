import { useEffect, useState } from 'react';
import { Icon } from '@kbach/icons/react';
import { clsx } from '@kbach/react';

const PARTS = ['Work', 'Approach', 'Journal', 'Contact'];

/** Stays at the top as the page scrolls: the studio's name, the page's parts (a line runs under each on hover; in a menu on a small screen), and the way in. */
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);

  return (
    <header className="sticky top-0 z-20 border-b border-seam bg-bone pt-safe">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-safe-offset-6 py-4">
        <a href="#" className="tap flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-full bg-ink font-serif text-lg text-bone italic">
            N
          </span>
          <span className="text-sm leading-tight font-semibold">
            Atelier
            <span className="block font-normal text-ash">Nord</span>
          </span>
        </a>
        <nav className="hidden gap-10 text-sm md:flex">
          {PARTS.map((part) => (
            <a
              key={part}
              href={'#' + part.toLowerCase()}
              className="relative after:(absolute -bottom-1 left-0 h-px w-0 bg-ink transition-all) hover:after:w-full"
            >
              {part}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <a
            href="#contact"
            className="rounded-full border border-ink px-5 py-2 text-sm font-semibold transition hover:(bg-ink text-bone) pointer-coarse:py-3 max-[350px]:hidden"
          >
            Start a project
          </a>
          {/* morph: the menu icon turns into the cross, and back */}
          <button
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="menu-panel"
            aria-label="Menu"
            className="-mr-3 grid size-11 place-items-center rounded-full transition hover:text-clay active:scale-90 md:hidden"
          >
            <Icon name={open ? 'close' : 'align-right'} morph className="size-6" />
          </button>
        </div>
      </div>
      {/* the menu: its row grows from nothing to its full height; inert while it's closed */}
      <div
        id="menu-panel"
        inert={!open}
        className={clsx(
          'absolute inset-x-0 top-full grid transition-[grid-template-rows] duration-300 ease-out md:hidden',
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <nav aria-label="Menu" className="overflow-hidden bg-bone">
          <div className="border-b border-seam px-safe-offset-6 py-2">
            {PARTS.map((part) => (
              <a
                key={part}
                href={'#' + part.toLowerCase()}
                onClick={() => setOpen(false)}
                className="block py-3 font-serif text-3xl font-light hover:text-clay active:text-clay"
              >
                {part}
              </a>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
