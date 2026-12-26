'use client';

import { useEffect, useState } from 'react';
import { clsx } from '@kbach/react';
import { GITHUB } from '../../lib/site';
import { useModKey, useTouch } from '../../lib/browser';
import { Logo } from '../Logo';
import { SiteLink } from '../SiteLink';
import { ThemeButton } from '../ThemeSwitch';
import { GitHubIcon, MenuIcon, SearchIcon } from '../icons';
import { iconButton } from './iconButton';
import { PLACES, type Place } from './places';


/** The logo always goes home. */
export function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <SiteLink href="/" onClick={onClick} aria-label="Kbach home" className="flex shrink-0 pointer-coarse:h-11 items-center gap-2 rounded-lg active:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold">
      <Logo source={64} shown={28} className="size-7 rounded-md ring-1 ring-gold/30" />
      <span className="font-display text-xl leading-none font-semibold tracking-tight text-ink">Kbach</span>
    </SiteLink>
  );
}

export function GitHubLink() {
  return (
    <a href={GITHUB} target="_blank" rel="noreferrer" aria-label="Kbach on GitHub" title="GitHub" className={iconButton}>
      <GitHubIcon />
    </a>
  );
}

/**
 * The same bar on every page: the brand, Docs, Icons and Playground, then search, the theme and
 * GitHub. Only a phone's differs: under sm (640px) the links and the theme are in the menu, whose
 * button is on the bar only then (in the docs the menu also has the page list; from sm to lg a
 * button above the page's title opens it, DocPageView.tsx).
 *
 * The bar is see-through until the page scrolls: no background, border or blur. On the home page
 * the hero's light runs up behind it.
 */
export function Header({ onMenu, onSearch, at }: { onMenu: () => void; onSearch: () => void; at: Place }) {
  const mod = useModKey();
  const touch = useTouch();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const clear = !scrolled;

  return (
    <header
      className={clsx(
        'sticky top-0 z-30 border-b transition-[background-color,border-color,backdrop-filter] duration-300',
        clear ? 'border-transparent bg-transparent' : 'border-line bg-page/85 backdrop-blur-md',
      )}
    >
      <div className="mx-auto flex h-14 max-w-[90rem] items-center gap-2 px-4 sm:px-6 lg:px-8">
        <button type="button" onClick={onMenu} aria-label="Open navigation" className={clsx(iconButton, '-ml-2 sm:hidden')}>
          <MenuIcon />
        </button>
        <Brand />
        <nav aria-label="Site" className="ml-3 hidden items-center sm:flex lg:ml-5">
          {PLACES.map((p) => (
            <SiteLink
              key={p.id}
              href={p.href}
              aria-current={at === p.id ? 'page' : undefined}
              className={clsx(
                'flex h-9 items-center rounded-lg px-2.5 text-sm font-medium whitespace-nowrap underline decoration-2 underline-offset-[7px] transition-colors focus-visible:outline-2 focus-visible:outline-gold pointer-coarse:h-11 lg:px-3',
                at === p.id ? 'text-ink decoration-gold' : 'text-muted decoration-transparent hover:text-ink active:text-ink',
              )}
            >
              {p.label}
            </SiteLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center">
          {/* an icon, and from lg a small box with its keys */}
          <button
            type="button"
            onClick={onSearch}
            aria-label="Search the docs"
            aria-keyshortcuts={mod === '⌘' ? 'Meta+K' : 'Control+K'}
            title={touch ? 'Search the docs' : 'Search the docs (' + mod + ' K)'}
            className="flex size-9 shrink-0 items-center justify-center gap-2 rounded-lg text-lg text-muted transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-gold active:bg-raised active:text-ink pointer-coarse:size-11 lg:mr-2 lg:h-8 lg:w-52 lg:justify-start lg:border lg:border-line lg:px-2.5 lg:text-[15px] lg:hover:border-gold/50 lg:hover:bg-transparent lg:pointer-coarse:w-52"
          >
            <SearchIcon className="shrink-0" />
            <span className="hidden flex-1 text-left text-[13px] lg:inline">Search</span>
            {/* the keys are drawn by CSS (content: attr()), not text: the button's name ("Search the docs")
                must contain every word it shows. aria-keyshortcuts names the keys instead. */}
            <kbd aria-hidden="true" data-keys={mod + ' K'} className="hidden font-mono text-[11px] text-faint after:content-[attr(data-keys)] lg:pointer-fine:inline" />
          </button>
          <div className="hidden sm:block">
            <ThemeButton />
          </div>
          <GitHubLink />
        </div>
      </div>
      {/* a thin gold line, like the gilt edge of the logo (once the page scrolls) */}
      <div className={clsx('h-px bg-linear-to-r from-transparent via-gold/50 to-transparent transition-opacity duration-300', clear && 'opacity-0')} />
    </header>
  );
}
