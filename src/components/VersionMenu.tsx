'use client';

import { useEffect, useRef, useState } from 'react';
import { clsx } from '@kbach/react';
import { KBACH_VERSION } from '../lib/docs';
import { leave } from '../lib/leave';
import { BASE, IS_OLD, loadVersions, pageIn, type Version } from '../lib/versions';
import { CheckIcon, ChevronDownIcon } from './icons';

/**
 * Which release's docs these are, and the others. A link goes to the same page in that version
 * (its first page if it has none). `wide`: a row across the phone menu, not the header's button.
 */
export function VersionMenu({ slug, wide = false }: { slug: string; wide?: boolean }) {
  const [open, setOpen] = useState(false);
  const [versions, setVersions] = useState<Version[] | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation(); // (the phone menu it's in stays open)
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [open]);

  const toggle = () => {
    setOpen((o) => !o);
    // (asked for when it's opened, so a page doesn't wait for it; offline, it lists this one)
    if (!versions) loadVersions().then(setVersions, () => setVersions([{ id: KBACH_VERSION, base: BASE, pages: [slug] }]));
  };

  return (
    <div ref={root} className={clsx('relative', wide && 'w-full')}>
      <button
        ref={button}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-label={'Version ' + KBACH_VERSION + ': choose another'}
        className={clsx(
          'flex items-center gap-1.5 rounded-lg transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-gold active:bg-raised active:text-ink',
          wide ? 'h-11 w-full px-2 text-sm text-ink' : 'h-8 px-2 font-mono text-xs text-muted pointer-coarse:h-11',
        )}
      >
        {wide && <span className="text-muted">Version</span>}
        <span className={clsx(wide && 'flex-1 text-left font-mono text-[13px]')}>{(wide ? '' : 'v') + KBACH_VERSION}</span>
        <ChevronDownIcon className={clsx('text-xs text-faint transition-transform duration-200', open && 'rotate-180')} />
      </button>
      {open && (
        <div
          ref={leave}
          data-leave="menu"
          className={clsx(
            'motion-safe:animate-[kbd-fade-up_160ms_cubic-bezier(0.22,1,0.36,1)] absolute top-full left-0 z-30 mt-1.5 max-h-80 overflow-y-auto rounded-xl border border-line bg-card p-1 text-sm shadow-xl',
            wide ? 'w-full' : 'w-60',
          )}
        >
          {versions ? (
            <ul aria-label="Versions">
              {versions.map((v, i) => (
                <li key={v.base}>
                  {/* another build of the site: a full page load, not a SiteLink */}
                  <a
                    href={pageIn(v, slug)}
                    aria-current={v.base === BASE ? 'true' : undefined}
                    className="flex min-h-9 items-center gap-2 rounded-lg px-2.5 text-ink transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold active:bg-raised pointer-coarse:min-h-11"
                  >
                    <span className="font-mono text-[13px]">{v.id}</span>
                    {i === 0 && <span className="rounded-full bg-gold/12 px-2 text-[11px] leading-5 font-medium text-accent">Latest</span>}
                    {v.base === BASE && <CheckIcon className="ml-auto text-accent" />}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-2.5 py-2 text-muted">Loading…</p>
          )}
          {versions?.length === 1 && <p className="border-t border-line px-2.5 pt-2 pb-1.5 text-xs leading-5 text-muted">The only version so far. Older ones will be listed here.</p>}
        </div>
      )}
    </div>
  );
}

/** Above the header of an old release's docs: what they are, and the way to the newest. */
export function OldVersionNotice({ slug }: { slug: string }) {
  const [latest, setLatest] = useState<Version | null>(null);
  useEffect(() => {
    if (IS_OLD) loadVersions().then((all) => setLatest(all[0]), () => {});
  }, []);
  if (!IS_OLD) return null;
  return (
    <p className="border-b border-amber-6/40 bg-amber-6/10 px-4 py-2.5 text-center text-sm text-pretty text-ink">
      These are the docs for Kbach {KBACH_VERSION}, an old version.{' '}
      <a href={latest ? pageIn(latest, slug) : '/introduction'} className="font-semibold text-accent underline underline-offset-[3px]">
        Go to the latest docs
      </a>
    </p>
  );
}
