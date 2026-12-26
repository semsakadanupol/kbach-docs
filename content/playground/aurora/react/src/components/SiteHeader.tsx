import { useEffect, useState } from 'react';
import { Icon } from '@kbach/icons/react';

const LINKS = [
  ['Product', '#product'],
  ['Features', '#features'],
  ['Pricing', '#pricing'],
  ['FAQ', '#faq'],
];

/**
 * The bar at the top. It turns to frosted glass once the page scrolls (data-scrolled:), and on a
 * phone its links fold into a menu. Fixed to the top, it keeps clear of a notch itself.
 */
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 8);
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);
  return (
    <header
      data-scrolled={scrolled || open || undefined}
      className="fixed inset-x-0 top-0 z-40 border-b border-transparent px-safe pt-safe transition duration-300 data-scrolled:(border-edge bg-canvas/70 backdrop-blur-xl)"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <a
          href="#"
          className="tap flex items-center gap-2.5 text-[15px] font-semibold tracking-tight text-ink"
        >
          <span className="relative size-7 rounded-full bg-conic from-violet-5 via-fuchsia-4 to-violet-5 shadow-lg shadow-violet-6/30">
            <span className="absolute inset-1.5 rounded-full bg-canvas/85" />
          </span>
          Aurora
        </a>
        <nav className="hidden items-center gap-1 text-sm text-soft md:flex">
          {LINKS.map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="rounded-full px-3.5 py-1.5 transition hover:(bg-ink/5 text-ink)"
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a
            href="#"
            className="tap hidden rounded-full px-3.5 py-1.5 text-sm font-medium text-soft transition hover:text-ink sm:block"
          >
            Sign in
          </a>
          <a href="#pricing" className="btn-primary px-4 py-2">
            Get Aurora
          </a>
          <button
            onClick={() => setOpen((o) => !o)}
            aria-label="Menu"
            aria-expanded={open}
            className="grid size-9 place-items-center rounded-full text-ink transition hover:bg-ink/5 pointer-coarse:size-11 md:hidden"
          >
            <Icon name={open ? 'close' : 'menu'} className="size-5" />
          </button>
        </div>
      </div>
      {open && (
        <nav className="glass mx-4 mb-3 flex animate-fade-in-down flex-col rounded-2xl p-2 text-base font-medium shadow-xl md:hidden">
          {LINKS.map(([label, href]) => (
            <a
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="rounded-xl px-4 py-3 transition hover:bg-ink/5"
            >
              {label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
