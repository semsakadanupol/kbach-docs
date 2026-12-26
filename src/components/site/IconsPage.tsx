'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { clsx } from '@kbach/react';
import { Icon, ICON_ANIMATIONS, ICON_MOTION_CSS, iconGroups, iconNames, iconSvg, type IconAnimation, type IconName, type IconVariant } from '@kbach/icons/react';
import { BrandIcon, BRAND_ICONS, brandGroups, brandNames, brandSvg, brandTitle, hasBrandArt, isMonochrome, luminance, type BrandName, type BrandVariant } from '@kbach/icons/brands/react';
import { ICON_WORDS } from '../../lib/iconWords';
import { useScrollLock } from '../../lib/scrollLock';
import { ChevronRightIcon } from '../icons';
import { SiteLink } from '../SiteLink';
import { BackToTop } from './BackToTop';
import { Footer } from './Footer';

// The icon browser, /kbach-icons: every icon and brand logo in @kbach/icons, drawn by the package.
// It has the docs pages' three columns: the groups where the sidebar is, the icons, and the picked
// icon where "On this page" is (a sheet from the bottom below xl, where that column has no room).
// Search (names, groups and other words for them, lib/iconWords.ts) and the look
// stay under the header; the picked icon has each look, the animations, and its code for React,
// React Native, HTML and as an SVG file. Where you are is in the address (?set=, ?q=,
// ?group=, ?icon=), so a link shows the same thing.

/** Which of the two the page shows: the icons or the brand logos. */
type Shelf = 'icons' | 'brands';
type Kind = 'react' | 'native' | 'html' | 'svg';
const KINDS: Record<Kind, string> = { react: 'React', native: 'React Native', html: 'HTML', svg: 'SVG' };
const ICON_LOOKS: Record<IconVariant, string> = { outline: 'Outline', solid: 'Solid', duotone: 'Duotone' };
const BRAND_LOOKS: Record<BrandVariant, string> = { mono: 'Mono', brand: 'Brand color', badge: 'Badge' };
const IMPORTS: Record<Shelf, Record<Exclude<Kind, 'svg'>, string>> = {
  icons: {
    react: "import { Icon } from '@kbach/icons/react';",
    native: "import { Icon } from '@kbach/icons/react-native';",
    html: '<script src="https://cdn.jsdelivr.net/npm/@kbach/icons"></script>',
  },
  brands: {
    react: "import { BrandIcon } from '@kbach/icons/brands/react';",
    native: "import { BrandIcon } from '@kbach/icons/brands/react-native';",
    html: '<script src="https://cdn.jsdelivr.net/npm/@kbach/icons/dist/kb-brands.js"></script>',
  },
};

/** The two sets, as the sidebar heads them. */
const SHELVES: Record<Shelf, { label: string; icon: IconName }> = {
  icons: { label: 'Icons', icon: 'grid' },
  brands: { label: 'Brand logos', icon: 'globe' },
};

/** Where a picked icon is drawn big: the dotted card of the docs' previews. */
const STAGE = 'relative grid h-40 place-items-center rounded-xl border border-line bg-card shadow-sm [background-image:radial-gradient(circle,rgb(127_127_127/0.16)_1px,transparent_1px)] [background-size:16px_16px]';

/** The words a search matches for each icon and logo: its name, its group, other words for it. */
const HAYSTACK = new Map<string, string>([
  ...iconGroups.flatMap((g) => g.icons.map((n) => ['i:' + n, [n, g.name, ICON_WORDS[n] ?? ''].join(' ').toLowerCase()] as const)),
  ...brandGroups.flatMap((g) => g.brands.map((n) => ['b:' + n, [n, brandTitle(n), g.name].join(' ').toLowerCase()] as const)),
]);

const groupId = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** A tag's attributes, in JSX or HTML spelling, the defaults left out. */
function attrs(list: [string, string | number | true | undefined, unknown?][], html: boolean): string {
  return list
    .filter(([, v, d]) => v !== undefined && v !== d)
    .map(([k, v]) => (v === true ? ` ${k}` : typeof v === 'number' && !html ? ` ${k}={${v}}` : ` ${k}="${v}"`))
    .join('');
}

/** What the panel can show an icon doing: an animation, or the change from one icon or look to the next. */
type Motion = IconAnimation | 'morph';
const MOTIONS: readonly (Motion | undefined)[] = [undefined, 'morph', ...ICON_ANIMATIONS];

function iconCode(kind: Kind, name: IconName, o: { variant: IconVariant; motion?: Motion }): string {
  if (kind === 'svg') return iconSvg(name, { variant: o.variant }) ?? '';
  const html = kind === 'html';
  const a = attrs([['name', name], ['variant', o.variant, 'outline'], o.motion === 'morph' ? ['morph', true] : ['animate', o.motion]], html);
  if (html) return `<kb-icon${a} class="size-6"></kb-icon>`;
  return `<Icon${a} className="${kind === 'native' ? 'size-6 text-ink' : 'size-6'}" />`;
}

function brandCode(kind: Kind, name: BrandName, variant: BrandVariant): string {
  if (kind === 'svg') return brandSvg(name, variant) ?? '';
  const a = attrs([['name', name], ['variant', variant, 'mono']], kind === 'html');
  if (kind === 'html') return `<kb-brand${a} class="size-6"></kb-brand>`;
  return `<BrandIcon${a} className="${kind === 'native' ? 'size-6 text-ink' : 'size-6'}" />`;
}

/** A logo in a color as dark as the dark theme's page (navy, mostly), which would be lost on it: it gets a light tile there. */
const lostOnDark = (name: BrandName, variant: BrandVariant) =>
  variant === 'brand' && !hasBrandArt(name) && !isMonochrome(BRAND_ICONS[name].hex) && luminance(BRAND_ICONS[name].hex) < 0.11;

/** Copies text, and says so on the button for a moment. */
function useCopy(): [string | null, (text: string, what: string) => void] {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const copy = useCallback((text: string, what: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(what);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(null), 1400);
  }, []);
  return [copied, copy];
}

function download(fileName: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: fileName });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** A choice of a few, looking as the header's Docs / Icons / Playground does. */
function Segmented<T extends string>({ label, value, options, onChange, className }: { label: string; value: T; options: Record<T, ReactNode>; onChange: (v: T) => void; className?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className={clsx('flex shrink-0 items-center rounded-full border border-line bg-panel p-0.5', className)}>
      {(Object.keys(options) as T[]).map((k) => (
        <button
          key={k}
          type="button"
          role="radio"
          aria-checked={value === k}
          onClick={() => onChange(k)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-medium whitespace-nowrap text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-gold active:text-ink aria-checked:bg-card aria-checked:text-ink aria-checked:shadow-xs aria-checked:ring-1 aria-checked:ring-line pointer-coarse:py-2.5"
        >
          {options[k]}
        </button>
      ))}
    </div>
  );
}

function CopyButton({ text, what, copied, onCopy, children, className }: { text: string; what: string; copied: string | null; onCopy: (t: string, w: string) => void; children: ReactNode; className?: string }) {
  const done = copied === what;
  return (
    <button
      type="button"
      onClick={() => onCopy(text, what)}
      className={clsx(
        'inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition active:scale-[0.97] pointer-coarse:h-11',
        done ? 'border-gold/60 bg-gold/10 text-ink' : 'border-line bg-card text-muted hover:border-gold/50 hover:text-ink',
        className,
      )}
    >
      <Icon name={done ? 'check' : 'copy'} morph className={clsx('size-4', done && 'text-gold')} />
      {done ? 'Copied' : children}
    </button>
  );
}

export function IconsPage() {
  const [set, setSet] = useState<Shelf>('icons');
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<string>('');
  const [variant, setVariant] = useState<IconVariant>('outline');
  const [brandVariant, setBrandVariant] = useState<BrandVariant>('brand');
  const [selected, setSelected] = useState<string | null>(null);
  const [copied, copy] = useCopy();
  const search = useRef<HTMLInputElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const sidebar = useRef<HTMLElement>(null);
  const ready = useRef(false);

  // where you were, from the address (after the first render: the page is static HTML)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const s: Shelf = q.get('set') === 'brands' ? 'brands' : 'icons';
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is known only in the browser, after the static HTML hydrates
    setSet(s);
    setQuery(q.get('q') ?? '');
    const g = q.get('group') ?? '';
    if ((s === 'icons' ? iconGroups : brandGroups).some((x) => groupId(x.name) === g)) setGroup(g);
    const v = q.get('look');
    if (s === 'icons' && v && v in ICON_LOOKS) setVariant(v as IconVariant);
    if (s === 'brands' && v && v in BRAND_LOOKS) setBrandVariant(v as BrandVariant);
    const pick = q.get('icon');
    if (pick && (s === 'icons' ? (iconNames as readonly string[]) : (brandNames as readonly string[])).includes(pick)) setSelected(pick);
    ready.current = true;
  }, []);

  // ...and back into it, replacing the entry (no Back step per letter typed)
  useEffect(() => {
    if (!ready.current) return;
    const q = new URLSearchParams();
    if (set === 'brands') q.set('set', 'brands');
    if (query) q.set('q', query);
    if (group) q.set('group', group);
    if (set === 'icons' ? variant !== 'outline' : brandVariant !== 'brand') q.set('look', set === 'icons' ? variant : brandVariant);
    if (selected) q.set('icon', selected);
    const next = window.location.pathname + (q.toString() ? '?' + q.toString() : '') + window.location.hash;
    if (next !== window.location.pathname + window.location.search + window.location.hash) history.replaceState(history.state, '', next);
  }, [set, query, group, variant, brandVariant, selected]);

  // "/" finds an icon here, not a docs page (the site's own search is still Ctrl+K); Esc closes the panel
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName));
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        e.stopPropagation();
        search.current?.focus();
        search.current?.select();
      } else if (e.key === 'Escape' && selected && !typing) setSelected(null);
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [selected]);

  const switchSet = (s: Shelf) => {
    setSet(s);
    setGroup('');
    setSelected(null);
    // another list: from its start, not from wherever the last one was scrolled to
    window.scrollTo({ top: 0, behavior: 'instant' });
    sidebar.current?.scrollTo({ top: 0, behavior: 'instant' });
  };

  const words = useMemo(() => query.toLowerCase().trim().split(/[\s-]+/).filter(Boolean), [query]);
  const matches = useCallback((key: string) => words.every((w) => HAYSTACK.get(key)!.includes(w)), [words]);
  const groups = useMemo(() => {
    const all = set === 'icons' ? iconGroups.map((g) => ({ name: g.name, items: g.icons as readonly string[] })) : brandGroups.map((g) => ({ name: g.name, items: g.brands as readonly string[] }));
    const prefix = set === 'icons' ? 'i:' : 'b:';
    return all.map((g) => ({ ...g, id: groupId(g.name), items: g.items.filter((n) => matches(prefix + n)) }));
  }, [set, matches]);
  const shown = groups.filter((g) => g.items.length && (!group || g.id === group));
  const count = shown.reduce((n, g) => n + g.items.length, 0);
  const other = set === 'icons' ? brandNames.filter((n) => matches('b:' + n)).length : iconNames.filter((n) => matches('i:' + n)).length;

  const looks =
    set === 'icons' ? (
      <Segmented label="Look" value={variant} options={ICON_LOOKS} onChange={setVariant} />
    ) : (
      <Segmented label="Logo look" value={brandVariant} options={BRAND_LOOKS} onChange={setBrandVariant} />
    );

  const all = groups.reduce((n, g) => n + g.items.length, 0);
  const choices = [{ id: '', name: 'All', n: all }, ...groups.map((g) => ({ id: g.id, name: g.name, n: g.items.length }))];
  const tileCode = (name: string) => (set === 'icons' ? iconCode('react', name as IconName, { variant }) : brandCode('react', name as BrandName, brandVariant));
  const pickGroup = (id: string) => {
    setGroup(id);
    // from far down a long list, the group's first icons would be above the screen
    const top = grid.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) grid.current?.scrollIntoView();
  };
  const icon = selected && set === 'icons' && (iconNames as readonly string[]).includes(selected) ? (selected as IconName) : null;
  const brand = selected && set === 'brands' && (brandNames as readonly string[]).includes(selected) ? (selected as BrandName) : null;

  return (
    <>
      {/* the motion CSS in the static HTML, as on the Icons page (with this id the package adds no second copy) */}
      <style id="kb-icon-motion" dangerouslySetInnerHTML={{ __html: ICON_MOTION_CSS }} />
      <div className="mx-auto max-w-[90rem] px-4 sm:px-6 lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-10 lg:px-8 xl:grid-cols-[15.5rem_minmax(0,1fr)_19rem]">
        {/* the groups, drawn as the docs' sidebar */}
        <div className="hidden lg:block">
          <nav ref={sidebar} aria-label="Groups" className="sticky top-14 -ml-3 h-[calc(100dvh-3.5rem)] space-y-5 overflow-y-auto py-8 pr-2 text-sm [scrollbar-width:thin]">
            {(Object.keys(SHELVES) as Shelf[]).map((s) => (
              <div key={s}>
                <button
                  type="button"
                  aria-expanded={set === s}
                  onClick={() => set !== s && switchSet(s)}
                  className="group flex w-full items-center gap-2.5 rounded-md px-2 py-1 text-left text-xs font-semibold tracking-[0.08em] text-ink uppercase transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-gold active:text-accent"
                >
                  <span className="grid size-6 shrink-0 place-items-center rounded-md bg-[#f5ead2] text-[13px] text-bronze shadow-sm ring-1 ring-gold/25 dark:bg-logo dark:text-gold" aria-hidden="true">
                    <Icon name={SHELVES[s].icon} />
                  </span>
                  <span className="flex-1">{SHELVES[s].label}</span>
                  <ChevronRightIcon className={clsx('text-sm text-faint transition-transform duration-200 group-hover:text-accent', set === s && 'rotate-90')} />
                </button>
                {set === s && (
                  <ul className="mt-2 ml-5 space-y-px border-l border-line">
                    {choices.map((g) => (
                      <li key={g.id || 'all'}>
                        <button
                          type="button"
                          aria-pressed={group === g.id}
                          onClick={() => pickGroup(g.id)}
                          disabled={g.n === 0}
                          className="-ml-px flex w-[calc(100%+1px)] items-center justify-between border-l-2 border-transparent py-1.5 pr-3 pl-4 text-left text-muted transition-colors hover:border-faint hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold disabled:opacity-40 aria-pressed:rounded-r-lg aria-pressed:border-gold aria-pressed:bg-gold/12 aria-pressed:font-semibold aria-pressed:text-accent"
                        >
                          {g.name}
                          <span className="font-mono text-[11px] font-normal text-faint tabular-nums">{g.n}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </nav>
        </div>

        <main id="content" className="relative min-w-0 py-8 lg:py-10">
          {/* the docs pages' gold light behind the title */}
          <div className="pointer-events-none absolute inset-x-0 -top-14 h-[19rem] bg-[radial-gradient(50%_80%_at_50%_0%,rgb(199_162_93/0.13),transparent)]" aria-hidden="true" />
          <header className="relative">
            <div className="mb-4 flex flex-wrap items-center gap-2 text-[13px]">
              <SiteLink href="/icons" className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 py-0.5 pr-2.5 pl-1 font-medium text-accent transition-colors hover:border-gold/60 active:border-gold/60">
                <span className="grid size-5 place-items-center rounded-full bg-[#f5ead2] text-[11px] text-bronze dark:bg-logo dark:text-gold">
                  <Icon name="book" />
                </span>
                How to use them
              </SiteLink>
              <ChevronRightIcon className="text-xs text-faint" />
              <span className="text-muted">Kbach icons</span>
            </div>
            <h1 className="font-display text-[2.1rem] leading-tight font-semibold tracking-tight text-balance text-ink sm:text-[2.75rem]">Kbach icons</h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-pretty text-muted">
              {iconNames.length} icons in three looks, with thirteen animations. And {brandNames.length} brand logos.
            </p>
            <div className="mt-8 h-px bg-linear-to-r from-gold/50 via-line to-transparent" />
          </header>

          {/* the set and its looks: above the bar on a phone, where the bar holds only the search and
              the groups (it would cover half the screen); from lg the looks are in the bar and the
              set is in the sidebar */}
          <div className="relative mt-6 flex flex-wrap items-center gap-3 lg:hidden">
            <Segmented label="Show" value={set} onChange={switchSet} options={{ icons: SHELVES.icons.label, brands: SHELVES.brands.label }} />
            {looks}
          </div>

          {/* the tools stay in reach while the grid scrolls */}
          <div className="sticky top-14 z-20 -mx-4 mt-3 bg-page/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:mx-0 lg:mt-5 lg:px-0">
            <div className="flex items-center gap-4">
              <label className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-lg border border-line bg-panel px-3 text-muted transition-colors focus-within:border-gold/60 focus-within:ring-2 focus-within:ring-gold/15 hover:border-gold/40 pointer-coarse:h-11">
                <Icon name="search" className="size-4 shrink-0" />
                <input
                  ref={search}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={set === 'icons' ? 'Try "delete" or "cog"' : 'Try "chat" or "google"'}
                  aria-label={set === 'icons' ? 'Search the icons' : 'Search the brand logos'}
                  className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-faint pointer-coarse:text-base [&::-webkit-search-cancel-button]:hidden"
                />
                {query ? (
                  <button type="button" onClick={() => (setQuery(''), search.current?.focus())} aria-label="Clear the search" className="grid size-7 place-items-center rounded-md hover:bg-raised hover:text-ink pointer-coarse:size-9">
                    <Icon name="close" className="size-4" />
                  </button>
                ) : (
                  <kbd className="hidden rounded-md border border-line bg-card px-1.5 py-0.5 font-mono text-[11px] text-muted pointer-fine:block">/</kbd>
                )}
              </label>
              <div className="hidden items-center gap-4 lg:flex">{looks}</div>
            </div>
            {/* the groups, as a row of chips on a narrow screen (the sidebar has them from lg) */}
            <div className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] lg:hidden">
              {choices.map((g) => (
                <button
                  key={g.id || 'all'}
                  type="button"
                  aria-pressed={group === g.id}
                  onClick={() => pickGroup(g.id)}
                  className="shrink-0 rounded-full border border-line bg-panel px-3 py-1.5 text-[13px] whitespace-nowrap text-muted aria-pressed:border-gold/60 aria-pressed:bg-gold/10 aria-pressed:font-medium aria-pressed:text-accent pointer-coarse:py-2.5"
                >
                  {g.name} <span className="text-faint">{g.n}</span>
                </button>
              ))}
            </div>
          </div>

          <div ref={grid} className="relative scroll-mt-36 pt-3">
            <p className="sr-only" aria-live="polite">
              {query || group ? count + (set === 'icons' ? ' icons' : ' logos') : ''}
            </p>
            {shown.map((g) => (
              <section key={g.id} aria-labelledby={'g-' + g.id} className="mb-10">
                <div className="mb-3 flex items-baseline gap-2.5 border-b border-line pb-2.5">
                  <h2 id={'g-' + g.id} className="text-base font-semibold text-ink">
                    {g.name}
                  </h2>
                  <span className="font-mono text-xs text-faint tabular-nums">{g.items.length}</span>
                </div>
                <ul className="-mx-2 grid grid-cols-[repeat(auto-fill,minmax(6.25rem,1fr))] gap-0.5">
                  {g.items.map((name) => (
                    <li key={name}>
                      <button
                        type="button"
                        onClick={() => setSelected(name)}
                        aria-label={set === 'icons' ? name : brandTitle(name as BrandName)}
                        aria-pressed={selected === name}
                        title={tileCode(name)}
                        className="group flex h-[5.75rem] w-full flex-col items-center justify-center gap-3 rounded-2xl px-1 text-ink transition-colors hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold active:bg-gold/15 aria-pressed:bg-gold/12 aria-pressed:text-accent aria-pressed:ring-1 aria-pressed:ring-gold/50 aria-pressed:ring-inset"
                      >
                        {set === 'icons' ? (
                          <TileIcon name={name as IconName} variant={variant} />
                        ) : (
                          <BrandIcon name={name as BrandName} variant={brandVariant} className={clsx('size-7 text-ink', lostOnDark(name as BrandName, brandVariant) && 'dark:rounded-md dark:bg-gray-1 dark:p-0.5')} />
                        )}
                        <span className="max-w-full truncate px-1 text-[11px] text-muted group-aria-pressed:text-accent">{name}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            {count === 0 && (
              <div className="px-6 py-16 text-center">
                <Icon name="search" variant="duotone" className="mx-auto size-10 text-accent" />
                <p className="mt-4 font-display text-xl font-semibold text-ink">
                  Nothing called &ldquo;{query}&rdquo;{group ? ' in this group' : ''}
                </p>
                <p className="mt-1.5 text-sm text-muted">Try a shorter word, or another word for it.</p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {group && (
                    <button type="button" onClick={() => setGroup('')} className="rounded-full border border-line bg-panel px-3.5 py-1.5 text-sm text-muted transition-colors hover:border-gold/50 hover:text-ink">
                      Search every group
                    </button>
                  )}
                  {other > 0 && (
                    <button type="button" onClick={() => switchSet(set === 'icons' ? 'brands' : 'icons')} className="rounded-full border border-line bg-panel px-3.5 py-1.5 text-sm text-muted transition-colors hover:border-gold/50 hover:text-ink">
                      {other} in {set === 'icons' ? 'brand logos' : 'icons'}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
          {/* inside main, as on every page: its padding is the footer's */}
          <Footer />
        </main>

        {icon ? (
          <Panel onClose={() => setSelected(null)} label={icon}>
            <IconDetail name={icon} variant={variant} setVariant={setVariant} copied={copied} copy={copy} onPick={setSelected} />
          </Panel>
        ) : brand ? (
          <Panel onClose={() => setSelected(null)} label={brandTitle(brand)}>
            <BrandDetail name={brand} variant={brandVariant} setVariant={setBrandVariant} copied={copied} copy={copy} />
          </Panel>
        ) : (
          <div className="hidden xl:block">
            <div className="sticky top-14 py-10 text-[13px] text-muted">
              <p className="mb-3 font-semibold text-ink">Pick {set === 'icons' ? 'an icon' : 'a logo'}</p>
              <div className={clsx(STAGE, 'mb-4')}>
                <Icon name="pointer" variant="duotone" className="size-14 text-accent" />
              </div>
              <p className="leading-6 text-pretty">Its looks{set === 'icons' ? ', animations' : ''} and code for React, React Native and HTML show here. You can save it as an SVG file too.</p>
              <p className="mt-6 mb-2 font-semibold text-ink">Install</p>
              <div className="flex items-center gap-2 rounded-lg border border-line bg-panel py-1 pr-1 pl-3">
                <code className="min-w-0 flex-1 truncate font-mono text-xs text-ink">npm install @kbach/icons</code>
                <CopyButton text="npm install @kbach/icons" what="install" copied={copied} onCopy={copy} className="h-7 px-2 text-xs">
                  Copy
                </CopyButton>
              </div>
            </div>
          </div>
        )}
      </div>
      <BackToTop />
    </>
  );
}

/**
 * A tile's icon: it plays its own motion while its button is hovered. Only then does it ask for
 * one, so the page doesn't start with 251 icons' keyframes.
 */
function TileIcon({ name, variant }: { name: IconName; variant: IconVariant }) {
  const box = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const button = box.current?.closest('button');
    if (!button) return;
    const start = (e: PointerEvent) => setOn(e.pointerType !== 'touch');
    const stop = () => setOn(false);
    button.addEventListener('pointerenter', start);
    button.addEventListener('pointerleave', stop);
    return () => {
      button.removeEventListener('pointerenter', start);
      button.removeEventListener('pointerleave', stop);
    };
  }, []);
  return (
    <span ref={box}>
      <Icon name={name} variant={variant} animate={on ? 'auto' : undefined} className="block size-7" />
    </span>
  );
}

/** The picked icon: the docs' third column on a wide screen, a sheet from the bottom on a smaller one (with a backdrop, and the page held still). */
function Panel({ children, onClose, label }: { children: ReactNode; onClose: () => void; label: string }) {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1279px)');
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  useScrollLock(narrow);
  return (
    <>
      <div aria-hidden="true" onClick={onClose} className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] xl:hidden" />
      <aside
        aria-label={label}
        className="kb-panel fixed inset-x-0 bottom-0 z-40 mx-auto max-h-[85dvh] max-w-xl overflow-y-auto overscroll-contain rounded-t-2xl border-t border-line bg-page px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl animate-[kb-sheet-in_220ms_cubic-bezier(0.22,1,0.36,1)] [scrollbar-width:thin] xl:sticky xl:top-14 xl:z-10 xl:mx-0 xl:h-[calc(100dvh-3.5rem)] xl:max-h-none xl:self-start xl:overscroll-auto xl:rounded-none xl:border-0 xl:bg-transparent xl:px-1 xl:py-10 xl:shadow-none xl:animate-[kbd-fade_250ms_ease-out]"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line xl:hidden" aria-hidden="true" />
        <div className="relative">
          <button type="button" onClick={onClose} aria-label="Close" className="absolute -top-1 right-0 z-10 grid size-8 place-items-center rounded-lg text-muted transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-gold pointer-coarse:size-11">
            <Icon name="close" className="size-4" />
          </button>
          {children}
        </div>
      </aside>
      <style>{'@keyframes kb-sheet-in{from{transform:translateY(100%)}}@media (prefers-reduced-motion:reduce){.kb-panel{animation:none!important}}'}</style>
    </>
  );
}

function CodeBox({ code, kind, set, copied, copy, fileName }: { code: string; kind: Kind; set: Shelf; copied: string | null; copy: (t: string, w: string) => void; fileName: string }) {
  return (
    <div className="mt-3 space-y-2">
      {kind !== 'svg' && (
        <div className="flex items-center gap-2 rounded-lg border border-line bg-panel py-1 pr-1 pl-3">
          <code className="min-w-0 flex-1 truncate font-mono text-xs text-muted">{IMPORTS[set][kind]}</code>
          <CopyButton text={IMPORTS[set][kind]} what="import" copied={copied} onCopy={copy} className="h-7 px-2 text-xs pointer-coarse:h-9">
            Import
          </CopyButton>
        </div>
      )}
      <pre className={clsx('overflow-x-auto rounded-lg border border-line bg-panel p-3 font-mono text-[12.5px] leading-relaxed text-ink', kind === 'svg' ? 'max-h-40 break-all whitespace-pre-wrap' : 'whitespace-pre-wrap')}>
        <code>{code}</code>
      </pre>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={code} what="code" copied={copied} onCopy={copy} className="flex-1">
          {kind === 'svg' ? 'Copy SVG' : 'Copy code'}
        </CopyButton>
        {kind === 'svg' && (
          <button
            type="button"
            onClick={() => download(fileName, code)}
            className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-line bg-card px-3 text-sm font-medium text-muted transition hover:border-gold/50 hover:text-ink active:scale-[0.97] pointer-coarse:h-11"
          >
            <Icon name="download" className="size-4" />
            Download {fileName}
          </button>
        )}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-4">
      <h3 className="mb-2.5 text-[13px] font-semibold text-ink">{title}</h3>
      {children}
    </section>
  );
}

function IconDetail({ name, variant, setVariant, copied, copy, onPick }: { name: IconName; variant: IconVariant; setVariant: (v: IconVariant) => void; copied: string | null; copy: (t: string, w: string) => void; onPick: (n: string) => void }) {
  const [motion, setMotion] = useState<Motion | undefined>(undefined);
  const animate = motion === 'morph' ? undefined : motion;
  const [replay, setReplay] = useState(0);
  const [kind, setKind] = useState<Kind>('react');
  const group = iconGroups.find((g) => (g.icons as readonly string[]).includes(name))!;
  const words = ICON_WORDS[name];
  const code = iconCode(kind, name, { variant, motion });
  // to show a morph there must be something to change into: the next icon of the group, and back.
  // `away` names the icon and look it left, so picking another one ends the trip
  const [away, setAway] = useState<string | null>(null);
  const trip = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => trip.current.forEach(clearTimeout), []);
  const here = name + ' ' + variant;
  const next = group.icons[(group.icons.indexOf(name) + 1) % group.icons.length];
  const pick = (m: Motion | undefined) => {
    setMotion(m);
    setReplay((r) => r + 1);
    trip.current.forEach(clearTimeout);
    setAway(null);
    if (m === 'morph') trip.current = [setTimeout(() => setAway(here), 60), setTimeout(() => setAway(null), 1100)];
  };
  return (
    <>
      <div className="pb-5">
        <div className="flex items-start gap-2 pr-10">
          <h2 className="min-w-0 font-display text-2xl leading-tight font-semibold wrap-break-word text-ink">{name}</h2>
          <button type="button" onClick={() => copy(name, 'name')} aria-label={'Copy the name ' + name} title="Copy the name" className="grid size-7 shrink-0 place-items-center rounded-md text-faint hover:bg-raised hover:text-ink">
            <Icon name={copied === 'name' ? 'check' : 'copy'} morph className="size-3.5" />
          </button>
        </div>
        <p className="mt-0.5 text-sm text-muted">
          {group.name}
          {words ? <span className="text-faint"> · also {words.split(' ').slice(0, 4).join(', ')}</span> : null}
        </p>
        <div className={clsx(STAGE, 'mt-4')}>
          {/* With an animation picked, each icon and look is a new picture that plays it from the start. With morph, the one picture changes into the next. */}
          <Icon key={animate ? [animate, name, variant, replay].join() : 'still'} name={away === here && motion === 'morph' ? next : name} variant={variant} animate={animate} morph={motion === 'morph'} className="size-24 text-ink" />
          {motion && (
            <button type="button" onClick={() => pick(motion)} className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-md bg-panel/90 px-2 py-1 text-xs text-muted ring-1 ring-line hover:text-ink">
              <Icon name="refresh" className="size-3.5" /> Play again
            </button>
          )}
        </div>
      </div>

      <Section title="Look">
        <div role="radiogroup" aria-label="Look" className="grid grid-cols-3 gap-2">
          {(Object.keys(ICON_LOOKS) as IconVariant[]).map((v) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={variant === v}
              onClick={() => setVariant(v)}
              className="flex flex-col items-center gap-2 rounded-2xl border border-line py-3 text-xs text-muted transition-colors hover:border-gold/50 hover:text-ink aria-checked:border-gold/60 aria-checked:bg-gold/12 aria-checked:font-medium aria-checked:text-accent"
            >
              <Icon name={name} variant={v} className="size-7" />
              {ICON_LOOKS[v]}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Animation">
        <div className="flex flex-wrap gap-1.5">
          {MOTIONS.map((a) => (
            <button
              key={a ?? 'default'}
              type="button"
              aria-pressed={motion === a}
              onClick={() => pick(a)}
              className="rounded-full border border-line px-2.5 py-1 text-xs text-muted transition-colors hover:border-gold/50 hover:text-ink aria-pressed:border-gold/60 aria-pressed:bg-gold/12 aria-pressed:text-accent pointer-coarse:py-2"
            >
              {a ?? 'Default'}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Code">
        <Segmented label="Code for" value={kind} options={KINDS} onChange={setKind} className="w-full [&>button]:px-1.5" />
        <CodeBox code={code} kind={kind} set="icons" copied={copied} copy={copy} fileName={name + (variant === 'outline' ? '' : '-' + variant) + '.svg'} />
      </Section>

      <Section title={'More in ' + group.name}>
        <div className="grid grid-cols-6 gap-1.5">
          {group.icons
            .filter((n) => n !== name)
            .slice(0, 12)
            .map((n) => (
              <button key={n} type="button" onClick={() => onPick(n)} aria-label={n} title={n} className="grid aspect-square place-items-center rounded-xl text-muted transition-colors hover:bg-gold/10 hover:text-ink">
                <Icon name={n} variant={variant} className="size-5" />
              </button>
            ))}
        </div>
      </Section>
    </>
  );
}

function BrandDetail({ name, variant, setVariant, copied, copy }: { name: BrandName; variant: BrandVariant; setVariant: (v: BrandVariant) => void; copied: string | null; copy: (t: string, w: string) => void }) {
  const [kind, setKind] = useState<Kind>('react');
  const hex = '#' + BRAND_ICONS[name].hex;
  const group = brandGroups.find((g) => (g.brands as readonly string[]).includes(name))!;
  return (
    <>
      <div className="pb-5">
        <div className="flex items-start gap-2 pr-10">
          <h2 className="min-w-0 font-display text-2xl leading-tight font-semibold wrap-break-word text-ink">{brandTitle(name)}</h2>
          <button type="button" onClick={() => copy(name, 'name')} aria-label={'Copy the name ' + name} title="Copy the name" className="grid size-7 shrink-0 place-items-center rounded-md text-faint hover:bg-raised hover:text-ink">
            <Icon name={copied === 'name' ? 'check' : 'copy'} morph className="size-3.5" />
          </button>
        </div>
        <p className="mt-0.5 text-sm text-muted">
          {group.name} <span className="text-faint">· <span className="font-mono text-[13px] whitespace-nowrap">{name}</span></span>
        </p>
        <div className={clsx(STAGE, 'mt-4')}>
          {/* ids of its own: the same logo is in the grid, and a hidden one's gradients paint nothing */}
          <BrandIcon name={name} variant={variant} id={`panel-${name}`} className={clsx('size-24 text-ink', lostOnDark(name, variant) && 'dark:rounded-2xl dark:bg-gray-1 dark:p-3')} />
        </div>
        <button
          type="button"
          onClick={() => copy(hex, 'hex')}
          className="mt-3 inline-flex items-center gap-2 rounded-lg border border-line bg-card px-2.5 py-1.5 font-mono text-xs text-muted hover:text-ink"
          title="Copy the brand color"
        >
          <span className="size-4 rounded ring-1 ring-black/10 dark:ring-white/15" style={{ background: hex }} />
          {copied === 'hex' ? 'Copied' : hex}
        </button>
      </div>

      <Section title="Look">
        <div role="radiogroup" aria-label="Look" className="grid grid-cols-3 gap-2">
          {(Object.keys(BRAND_LOOKS) as BrandVariant[]).map((v) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={variant === v}
              onClick={() => setVariant(v)}
              className="flex flex-col items-center gap-2 rounded-2xl border border-line py-3 text-xs text-muted transition-colors hover:border-gold/50 hover:text-ink aria-checked:border-gold/60 aria-checked:bg-gold/12 aria-checked:font-medium aria-checked:text-accent"
            >
              <BrandIcon name={name} variant={v} className={clsx('size-7 text-ink', lostOnDark(name, v) && 'dark:rounded-md dark:bg-gray-1 dark:p-0.5')} />
              {BRAND_LOOKS[v]}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Code">
        <Segmented label="Code for" value={kind} options={KINDS} onChange={setKind} className="w-full [&>button]:px-1.5" />
        <CodeBox code={brandCode(kind, name, variant)} kind={kind} set="brands" copied={copied} copy={copy} fileName={name + (variant === 'mono' ? '' : '-' + variant) + '.svg'} />
      </Section>

      <Section title="Use">
        <p className="text-sm text-pretty text-muted">
          The {brandTitle(name)} logo is its owner&rsquo;s trademark. Use it to point to {brandTitle(name)}, as its brand guidelines allow; some don&rsquo;t allow a changed color or a badge. The package&rsquo;s BRANDS.md links each brand&rsquo;s guidelines.
        </p>
      </Section>
    </>
  );
}
