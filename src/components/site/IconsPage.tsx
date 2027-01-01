'use client';

import { memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { clsx } from 'kbach-react';
import { Icon, ICON_ANIMATIONS, ICON_MOTION_CSS, iconGroups, iconNames, iconSvg, type IconAnimation, type IconName, type IconVariant } from 'kbach-icons/react';
import { BrandIcon, BRAND_ICONS, brandGroups, brandNames, brandSvg, brandTitle, hasBrandArt, isMonochrome, luminance, type BrandName, type BrandVariant } from 'kbach-icons/brands/react';
import { ICON_WORDS } from '../../lib/iconWords';
import { withBeta } from '../../lib/docs';
import { leave } from '../../lib/leave';
import { useScrollLock } from '../../lib/scrollLock';
import { SideGroup, sideRow } from '../SideNav';
import { useSwipeToClose } from './MobileNav';
import { ArrowLeftIcon, ArrowRightIcon, ChevronDownIcon, ChevronRightIcon, CloseIcon, DownloadIcon, ListIcon, ReloadIcon, SearchIcon } from '../icons';
import { SiteLink } from '../SiteLink';
import { BackToTop } from './BackToTop';
import { Footer } from './Footer';

// The icon browser, /kbach-icons: every icon and brand logo in kbach-icons, drawn by the package.
// The groups are where the docs' sidebar is, and the icons fill the rest. A picked icon opens in a
// popup over the page, laid out to fit without scrolling; its header stays put where it can't.
// Search (names, groups and other words for them, lib/iconWords.ts) and the look
// stay under the header; the picked icon has a stage with each look, the animations, its code for
// React, React Native, HTML and as an SVG file, and its sizes. The page's own buttons use icons.tsx,
// as on every page, so they play when pointed at. Where you are is in the address (?set=, ?q=,
// ?group=, ?icon=), so a link shows the same thing.

/** Which of the two the page shows: the icons or the brand logos. */
type Shelf = 'icons' | 'brands';
type Kind = 'react' | 'native' | 'html' | 'svg';
const KINDS: Record<Kind, string> = { react: 'React', native: 'React Native', html: 'HTML', svg: 'SVG' };
const ICON_LOOKS: Record<IconVariant, string> = { outline: 'Outline', solid: 'Solid', duotone: 'Duotone' };
const BRAND_LOOKS: Record<BrandVariant, string> = { mono: 'Mono', brand: 'Brand color', badge: 'Badge' };
const IMPORTS: Record<Shelf, Record<Exclude<Kind, 'svg'>, string>> = {
  icons: {
    react: "import { Icon } from 'kbach-icons/react';",
    native: "import { Icon } from 'kbach-icons/react-native';",
    html: withBeta('<script src="https://cdn.jsdelivr.net/npm/kbach-icons"></script>'),
  },
  brands: {
    react: "import { BrandIcon } from 'kbach-icons/brands/react';",
    native: "import { BrandIcon } from 'kbach-icons/brands/react-native';",
    html: withBeta('<script src="https://cdn.jsdelivr.net/npm/kbach-icons/dist/kb-brands.js"></script>'),
  },
};

/** The two sets, as the sidebar heads them. */
const SHELVES: Record<Shelf, string> = { icons: 'Icons', brands: 'Brand logos' };

/** The sizes an icon is mostly used at: its class, and how many pixels that is. */
const SIZES = { 'size-4': 16, 'size-5': 20, 'size-6': 24, 'size-8': 32, 'size-12': 48 } as const;
type Size = keyof typeof SIZES;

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

function iconCode(kind: Kind, name: IconName, o: { variant: IconVariant; motion?: Motion; size?: Size }): string {
  const size = o.size ?? 'size-6';
  if (kind === 'svg') return iconSvg(name, { variant: o.variant, size: SIZES[size] }) ?? '';
  const html = kind === 'html';
  const a = attrs([['name', name], ['variant', o.variant, 'outline'], o.motion === 'morph' ? ['morph', true] : ['animate', o.motion]], html);
  if (html) return `<kb-icon${a} class="${size}"></kb-icon>`;
  return `<Icon${a} className="${size}${kind === 'native' ? ' text-ink' : ''}" />`;
}

function brandCode(kind: Kind, name: BrandName, variant: BrandVariant, size: Size = 'size-6'): string {
  if (kind === 'svg') return brandSvg(name, variant, { size: SIZES[size] }) ?? '';
  const a = attrs([['name', name], ['variant', variant, 'mono']], kind === 'html');
  if (kind === 'html') return `<kb-brand${a} class="${size}"></kb-brand>`;
  return `<BrandIcon${a} className="${size}${kind === 'native' ? ' text-ink' : ''}" />`;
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

/**
 * Icons or brand logos: two tabs on the line under the title, each with how many it holds. The gold
 * mark belongs to the line: on load it's drawn with it while only the words rise, and it slides
 * along it to the other tab.
 */
function SetTabs({ value, onChange }: { value: Shelf; onChange: (s: Shelf) => void }) {
  const [first] = useState(value);
  const [moved, setMoved] = useState(false);
  if (!moved && value !== first) setMoved(true);
  const mark = useRef<HTMLSpanElement>(null);
  const last = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const tab = mark.current!.parentElement!;
    const from = last.current;
    last.current = tab;
    if (!from || from === tab || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    mark.current!.animate([{ transform: `translateX(${from.offsetLeft - tab.offsetLeft}px) scaleX(${from.offsetWidth / tab.offsetWidth})` }, { transform: 'none' }], {
      duration: 320,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    });
  }, [value]);

  return (
    <div role="radiogroup" aria-label="Show" className="flex gap-6 sm:gap-8">
      {(Object.keys(SHELVES) as Shelf[]).map((s) => (
        <button
          key={s}
          type="button"
          role="radio"
          aria-checked={value === s}
          onClick={() => value !== s && onChange(s)}
          className="group relative -mb-px flex h-12 items-center border-b-2 border-transparent text-base font-semibold whitespace-nowrap text-muted transition-colors hover:border-faint hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold active:text-ink aria-checked:border-transparent aria-checked:text-ink"
        >
          <span className="flex items-center gap-2 motion-safe:animate-[kbd-rise_520ms_cubic-bezier(0.22,1,0.36,1)_240ms_both]">
            {SHELVES[s]}
            <span aria-hidden="true" className="rounded-full bg-raised px-2 py-0.5 font-mono text-xs font-medium text-muted tabular-nums group-aria-checked:bg-gold/15 group-aria-checked:text-accent">
              {(s === 'icons' ? iconNames : brandNames).length}
            </span>
          </span>
          {value === s && (
            <span
              ref={mark}
              data-tab-mark=""
              aria-hidden="true"
              className={clsx('absolute inset-x-0 -bottom-0.5 h-0.5 origin-left bg-gold', !moved && 'motion-safe:animate-[kbd-grow_520ms_cubic-bezier(0.22,1,0.36,1)_240ms_both]')}
            />
          )}
        </button>
      ))}
    </div>
  );
}

/** How the grid is drawn. Each look is a small drawing of itself and its name, at every width: a drawing alone has to be guessed. */
function LookPicker<T extends string>({ label, value, options, draw, onChange }: { label: string; value: T; options: Record<T, string>; draw: (look: T) => ReactNode; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex shrink-0 items-center gap-0.5 rounded-lg border border-line bg-panel p-0.5 max-sm:w-full">
      {(Object.keys(options) as T[]).map((k) => (
        <button
          key={k}
          type="button"
          role="radio"
          aria-checked={value === k}
          onClick={() => onChange(k)}
          className="flex h-[2.125rem] flex-auto items-center justify-center gap-2 rounded-md px-2 text-[13px] font-medium whitespace-nowrap text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-gold active:text-ink aria-checked:bg-gold/15 aria-checked:font-semibold aria-checked:text-accent sm:px-3 pointer-coarse:h-11"
        >
          {draw(k)}
          {options[k]}
        </button>
      ))}
    </div>
  );
}

function CopyButton({ text, what, copied, onCopy, children, className, primary }: { text: string; what: string; copied: string | null; onCopy: (t: string, w: string) => void; children: ReactNode; className?: string; primary?: boolean }) {
  const done = copied === what;
  return (
    <button
      type="button"
      onClick={() => onCopy(text, what)}
      className={clsx(
        'inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition active:scale-[0.97] pointer-coarse:h-11',
        primary ? 'border-transparent bg-accent text-accent-ink hover:opacity-90' : done ? 'border-gold/60 bg-gold/10 text-ink' : 'border-line bg-card text-muted hover:border-gold/50 hover:text-ink',
        className,
      )}
    >
      <Icon name={done ? 'check' : 'copy'} morph className={clsx('size-4', done && !primary && 'text-gold')} />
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
  const [browsing, setBrowsing] = useState(false);
  const closeGroups = useCallback(() => setBrowsing(false), []);
  // whether tiles rise in as they reach the screen: not once a search has begun, since each letter
  // typed puts some back in the grid
  const [rising, setRising] = useState(true);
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

  // "/" finds an icon here, not a docs page (the site's own search is still Ctrl+K)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName));
      if (e.key === '/' && !selected && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        e.stopPropagation();
        search.current?.focus();
        search.current?.select();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [selected]);

  const switchSet = (s: Shelf) => {
    setSet(s);
    setRising(!query);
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

  // drawn twice (below lg, and in the bar), so each copy of Kbach's logo needs a gradient of its own
  const looks = (place: string) =>
    set === 'icons' ? (
      <LookPicker label="Look" value={variant} options={ICON_LOOKS} draw={(v) => <Icon name="star" variant={v} className="size-4 shrink-0" />} onChange={setVariant} />
    ) : (
      <LookPicker label="Logo look" value={brandVariant} options={BRAND_LOOKS} draw={(v) => <BrandIcon id={`look-${place}-${v}`} name="kbach" variant={v} className="size-4 shrink-0" />} onChange={setBrandVariant} />
    );

  const all = groups.reduce((n, g) => n + g.items.length, 0);
  const choices = [{ id: '', name: 'All', n: all }, ...groups.map((g) => ({ id: g.id, name: g.name, n: g.items.length }))];
  const pickGroup = (id: string) => {
    setGroup(id);
    // from far down a long list, the group's first icons would be above the screen
    const top = grid.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) grid.current?.scrollIntoView();
  };
  const icon = selected && set === 'icons' && (iconNames as readonly string[]).includes(selected) ? (selected as IconName) : null;
  const brand = selected && set === 'brands' && (brandNames as readonly string[]).includes(selected) ? (selected as BrandName) : null;
  // the popup's arrows: through what the grid shows, or the whole set when that's one icon
  const step = (by: 1 | -1) => {
    const seen = shown.flatMap((g) => g.items);
    const list: readonly string[] = seen.length > 1 ? seen : set === 'icons' ? iconNames : brandNames;
    setSelected((name) => list[(list.indexOf(name ?? '') + by + list.length) % list.length] ?? name);
  };

  return (
    <>
      {/* the motion CSS in the static HTML, as on the Icons page (with this id the package adds no second copy) */}
      <style id="kb-icon-motion" dangerouslySetInnerHTML={{ __html: ICON_MOTION_CSS }} />
      <div className="mx-auto max-w-[90rem] px-4 sm:px-6 lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-10 lg:px-8">
        {/* the groups, drawn as the docs' sidebar */}
        <div className="hidden lg:block">
          <nav ref={sidebar} aria-label="Groups" className="sticky top-14 -ml-3 h-[calc(100dvh-3.5rem)] space-y-1 overflow-y-auto overscroll-contain py-8 pr-2 text-sm [scrollbar-width:thin]">
            <GroupList set={set} group={group} choices={choices} onSet={switchSet} onPick={pickGroup} />
          </nav>
        </div>

        <main id="content" className="relative min-w-0 py-8 lg:py-10">
          {/* the docs pages' gold light behind the title */}
          <div className="pointer-events-none absolute inset-x-0 -top-14 h-[19rem] bg-[radial-gradient(50%_80%_at_50%_0%,rgb(199_162_93/0.13),transparent)]" aria-hidden="true" />
          <header className="relative">
            <div className="motion-safe:animate-[kbd-rise_520ms_cubic-bezier(0.22,1,0.36,1)_0ms_both] mb-3 flex items-center gap-1.5 text-sm">
              <SiteLink href="/icons" className="relative font-medium text-accent transition-colors after:absolute after:-inset-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:text-ink">
                Icons docs
              </SiteLink>
              <ChevronRightIcon className="text-xs text-faint" />
              <span className="text-muted">Kbach icons</span>
            </div>
            <h1 className="motion-safe:animate-[kbd-rise_520ms_cubic-bezier(0.22,1,0.36,1)_60ms_both] font-display text-[2.1rem] leading-[1.15] font-semibold tracking-tight text-balance text-ink sm:text-[2.75rem]">Kbach icons</h1>
            <p className="motion-safe:animate-[kbd-rise_520ms_cubic-bezier(0.22,1,0.36,1)_120ms_both] mt-4 max-w-2xl text-lg leading-8 text-pretty text-muted">
              {iconNames.length} icons in three looks, with thirteen animations. And {brandNames.length} brand logos.
            </p>
            <div className="motion-safe:animate-[kbd-rise_520ms_cubic-bezier(0.22,1,0.36,1)_180ms_both] mt-5">
            <SiteLink href="/icons#set-it-up" className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-panel px-4 text-sm font-medium text-ink transition hover:border-gold/50 focus-visible:outline-2 focus-visible:outline-gold active:scale-[0.98] pointer-coarse:h-11">
              Set up and use the icons
              <ArrowRightIcon className="size-4 text-accent" />
            </SiteLink>
            </div>
            <div className="mt-6">
              <SetTabs value={set} onChange={switchSet} />
            </div>
            <div className="h-px origin-left motion-safe:animate-[kbd-grow_700ms_cubic-bezier(0.22,1,0.36,1)_240ms_both] bg-linear-to-r from-gold/50 via-line to-transparent" />
          </header>

          {/* below lg the looks are above the bar, which has room there only for the groups and the search */}
          <div className="motion-safe:animate-[kbd-rise_520ms_cubic-bezier(0.22,1,0.36,1)_240ms_both] relative mt-5 flex lg:hidden">{looks('top')}</div>

          {/* the tools stay in reach while the grid scrolls */}
          <div className="motion-safe:animate-[kbd-fade_520ms_ease-out_300ms_both] sticky top-14 z-20 -mx-4 mt-3 bg-page/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:mx-0 lg:mt-5 lg:px-0">
            <div className="flex items-center gap-2 lg:gap-4">
              {/* the sidebar's groups, where there's no room for the sidebar */}
              <button
                type="button"
                aria-haspopup="dialog"
                aria-expanded={browsing}
                onClick={() => setBrowsing(true)}
                className="flex h-10 max-w-[45%] shrink-0 items-center gap-2 rounded-lg border border-line bg-panel px-3 text-sm font-medium text-ink transition-colors hover:border-gold/50 focus-visible:outline-2 focus-visible:outline-gold active:border-gold/50 pointer-coarse:h-11 lg:hidden"
              >
                <ListIcon className="size-4 shrink-0 text-muted" />
                <span className="truncate">
                  <span className="sr-only">Groups: </span>
                  {choices.find((g) => g.id === group)?.name}
                </span>
                <ChevronDownIcon className="size-3.5 shrink-0 text-faint" />
              </button>
              <label className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-lg border border-line bg-panel px-3 text-muted transition-colors focus-within:border-gold/60 focus-within:ring-2 focus-within:ring-gold/15 hover:border-gold/40 pointer-coarse:h-11">
                <SearchIcon className="size-4 shrink-0" />
                <input
                  ref={search}
                  type="search"
                  value={query}
                  onChange={(e) => (setRising(false), setQuery(e.target.value))}
                  placeholder={set === 'icons' ? 'Try "delete" or "cog"' : 'Try "chat" or "google"'}
                  aria-label={set === 'icons' ? 'Search the icons' : 'Search the brand logos'}
                  className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-faint pointer-coarse:text-base [&::-webkit-search-cancel-button]:hidden"
                />
                {query ? (
                  <button type="button" onClick={() => (setQuery(''), search.current?.focus())} aria-label="Clear the search" className="grid size-7 place-items-center rounded-md hover:bg-raised hover:text-ink pointer-coarse:size-9">
                    <CloseIcon className="size-4" />
                  </button>
                ) : (
                  <kbd className="hidden rounded-md border border-line bg-card px-1.5 py-0.5 font-mono text-[11px] text-muted pointer-fine:block">/</kbd>
                )}
              </label>
              <div className="hidden lg:flex">{looks('bar')}</div>
            </div>
          </div>

          <div ref={grid} className="relative scroll-mt-32 pt-3">
            <p className="sr-only" aria-live="polite">
              {query || group ? count + (set === 'icons' ? ' icons' : ' logos') : ''}
            </p>
            {shown.map((g) => (
              <section key={set + g.id} aria-labelledby={'g-' + g.id} className="mb-10">
                <div data-reveal={rising ? '' : undefined} className="mb-3 flex items-baseline gap-2.5 border-b border-line pb-2.5">
                  <h2 id={'g-' + g.id} className="text-base font-semibold text-ink">
                    {g.name}
                  </h2>
                  <span className="font-mono text-xs text-faint tabular-nums">{g.items.length}</span>
                </div>
                <ul className="-mx-2 grid grid-cols-[repeat(auto-fill,minmax(6.25rem,1fr))] gap-0.5">
                  {g.items.map((name) => (
                    <li key={name} data-reveal={rising ? 'tile' : undefined}>
                      <Tile set={set} name={name} look={set === 'icons' ? variant : brandVariant} picked={selected === name} onPick={setSelected} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            {count === 0 && (
              <div className="px-6 py-16 text-center">
                <Icon name="search" variant="duotone" animate="auto" repeat={false} className="mx-auto size-10 text-accent" />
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

        <Drawer open={browsing} onClose={closeGroups}>
          <GroupList
            set={set}
            group={group}
            choices={choices}
            onSet={switchSet}
            onPick={(id) => {
              closeGroups();
              // two frames later, once the drawer is moving: drawing hundreds of icons first would hold it still
              requestAnimationFrame(() => requestAnimationFrame(() => pickGroup(id)));
            }}
          />
        </Drawer>
        {icon && (
          <Popup onClose={() => setSelected(null)} onStep={step} label={icon} name={icon} title={icon} note={iconNote(icon)} copied={copied} copy={copy}>
            <IconDetail name={icon} look={variant} copied={copied} copy={copy} />
          </Popup>
        )}
        {brand && (
          <Popup onClose={() => setSelected(null)} onStep={step} label={brandTitle(brand)} name={brand} title={brandTitle(brand)} note={brandNote(brand)} copied={copied} copy={copy}>
            <BrandDetail name={brand} look={brandVariant} copied={copied} copy={copy} />
          </Popup>
        )}
      </div>
      <BackToTop />
    </>
  );
}

/** One icon or logo in the grid. Memoized: a copy, a pick or a typed letter would otherwise draw all of them again. */
const Tile = memo(function Tile({ set, name, look, picked, onPick }: { set: Shelf; name: string; look: IconVariant | BrandVariant; picked: boolean; onPick: (name: string) => void }) {
  const icon = set === 'icons';
  return (
    <button
      type="button"
      onClick={() => onPick(name)}
      aria-label={icon ? name : brandTitle(name as BrandName)}
      aria-pressed={picked}
      title={icon ? iconCode('react', name as IconName, { variant: look as IconVariant }) : brandCode('react', name as BrandName, look as BrandVariant)}
      className="group flex h-[5.75rem] w-full flex-col items-center justify-center gap-3 rounded-2xl px-1 text-ink transition-colors hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold active:bg-gold/15 aria-pressed:bg-gold/12 aria-pressed:text-accent aria-pressed:ring-1 aria-pressed:ring-gold/50 aria-pressed:ring-inset"
    >
      {icon ? (
        <TileIcon name={name as IconName} variant={look as IconVariant} />
      ) : (
        <BrandIcon name={name as BrandName} variant={look as BrandVariant} className={clsx('size-7 text-ink', lostOnDark(name as BrandName, look as BrandVariant) && 'dark:rounded-md dark:bg-gray-1 dark:p-0.5')} />
      )}
      <span className="max-w-full truncate px-1 text-[11px] text-muted group-aria-pressed:text-accent">{name}</span>
    </button>
  );
});

/**
 * A tile's icon: it plays its own motion while its button is hovered. Only then does it ask for
 * one, so the page doesn't start with every icon's keyframes.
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

type Choice = { id: string; name: string; n: number };

/** The two sets and the open one's groups: the sidebar, and the drawer that takes its place below lg. */
function GroupList({ set, group, choices, onSet, onPick }: { set: Shelf; group: string; choices: Choice[]; onSet: (s: Shelf) => void; onPick: (id: string) => void }) {
  const listId = useId();
  return (Object.entries(SHELVES) as [Shelf, string][]).map(([s, label]) => (
    <SideGroup key={s} id={listId + s} title={label} open={set === s} current={set === s} onToggle={() => set !== s && onSet(s)}>
      {set === s &&
        choices.map((g) => (
          <li key={g.id || 'all'}>
            <button type="button" aria-pressed={group === g.id} onClick={() => onPick(g.id)} disabled={g.n === 0} className={clsx(sideRow(group === g.id), 'disabled:pointer-events-none disabled:opacity-40')}>
              {g.name}
              <span className="font-mono text-[11px] font-normal text-faint tabular-nums">{g.n}</span>
            </button>
          </li>
        ))}
    </SideGroup>
  ));
}

/**
 * The groups below lg: the docs' phone menu again (from the left, and a finger can drag it back
 * out), as a native <dialog>, which keeps the focus in it and gives it back to the button.
 */
function Drawer({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const swipe = useSwipeToClose(panel, onClose);
  useEffect(() => {
    const el = dialog.current!;
    if (open) {
      if (!el.open) el.showModal();
      panel.current!.focus();
      el.getBoundingClientRect(); // laid out off the screen first, so it slides in from there
      el.dataset.shown = '';
      return;
    }
    if (!el.open) return;
    // it slides out while the dialog is still open, then closes (CSS's allow-discrete would do both,
    // but only Chromium runs it on the way out). Only the panel's own slide counts: the icon just tapped
    // may still be playing
    let stay = false;
    delete el.dataset.shown;
    void Promise.allSettled(panel.current!.getAnimations().map((a) => a.finished)).then(() => stay || el.close());
    return () => {
      stay = true;
    };
  }, [open]);
  useEffect(() => {
    // a turned tablet gets the sidebar back
    const wide = window.matchMedia('(min-width: 1024px)');
    wide.addEventListener('change', onClose);
    return () => wide.removeEventListener('change', onClose);
  }, [onClose]);
  useScrollLock(open);
  return (
    <dialog
      ref={dialog}
      aria-label="Groups"
      onClose={onClose} // (closed by the browser itself: a second Esc can)
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => {
        // the site's search opens under a dialog, so this one makes way
        if (e.key === 'k' && (e.ctrlKey || e.metaKey)) onClose();
      }}
      className="kb-drawer fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden border-0 bg-transparent p-0 text-ink"
    >
      <div data-backdrop="" onClick={onClose} style={swipe.backdropStyle} className="absolute inset-0 bg-scrim/50 backdrop-blur-sm" />
      <div ref={panel} tabIndex={-1} {...swipe.handlers} style={swipe.panelStyle} data-panel="" className="absolute inset-y-0 left-0 flex w-[min(20rem,85vw)] touch-pan-y flex-col border-r border-line bg-page shadow-2xl outline-none">
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-line pr-2 pl-4">
          <h2 className="font-display text-xl font-semibold text-ink">Groups</h2>
          <button type="button" onClick={onClose} aria-label="Close the groups" className={clsx(HEAD_BUTTON)}>
            <CloseIcon className="size-4.5" />
          </button>
        </div>
        <nav aria-label="Groups" className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain px-3 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-sm">
          {children}
        </nav>
      </div>
      <style>
        {'.kb-drawer::backdrop{background:none}.kb-drawer [data-panel]{transform:translateX(-100%);transition:transform 300ms ease-out}.kb-drawer [data-backdrop]{opacity:0;transition:opacity 200ms}.kb-drawer[data-shown] [data-panel]{transform:none}.kb-drawer[data-shown] [data-backdrop]{opacity:1}@media (prefers-reduced-motion:reduce){.kb-drawer,.kb-drawer *{transition:none!important}}'}
      </style>
    </dialog>
  );
}

/** The popup's line under an icon's name: its group, and other words for it. */
function iconNote(name: IconName): string {
  const group = iconGroups.find((g) => (g.icons as readonly string[]).includes(name))!;
  const words = ICON_WORDS[name];
  return group.name + (words ? ' · also ' + words.split(' ').slice(0, 4).join(', ') : '');
}

const brandNote = (name: BrandName) => brandGroups.find((g) => (g.brands as readonly string[]).includes(name))!.name + ' · ' + name;

const HEAD_BUTTON = clsx('grid size-9 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-gold active:bg-raised pointer-coarse:size-11');

/**
 * The picked icon, in a popup over the page. A native <dialog>: the browser keeps the focus in it
 * and gives it back to the tile after. The header doesn't scroll; what's under it does, only when
 * the screen is too small for it. The left and right keys go through the icons.
 */
function Popup({ children, onClose, onStep, label, name, title, note, copied, copy }: { children: ReactNode; onClose: () => void; onStep: (by: 1 | -1) => void; label: string; name: string; title: string; note: string; copied: string | null; copy: (t: string, w: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const outer = useCallback((el: HTMLDialogElement | null) => {
    dialog.current = el;
    return leave(el);
  }, []);
  // a layout effect: its cleanup closes the dialog while it's still in the page, which gives the focus back
  useLayoutEffect(() => {
    const el = dialog.current;
    el?.showModal();
    el?.focus(); // the popup, not its first button, which would open with a ring around it
    return () => el?.close();
  }, []);
  useScrollLock(true);
  return (
    <dialog
      ref={outer}
      data-leave="pop"
      tabIndex={-1}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // the dialog itself is only hit outside its content: on the backdrop
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') onStep(-1);
        else if (e.key === 'ArrowRight') onStep(1);
        else if (e.key === '/') e.stopPropagation();
        // the site's search opens under a dialog, so this one makes way
        else if (e.key === 'k' && (e.ctrlKey || e.metaKey)) onClose();
      }}
      className="kb-popup fixed inset-0 m-auto h-fit max-h-[calc(100dvh-1.5rem)] w-[calc(100vw-1.5rem)] max-w-4xl overflow-hidden rounded-2xl border border-line bg-page p-0 text-ink shadow-2xl outline-none"
    >
      <div className="flex max-h-[calc(100dvh-1.625rem)] flex-col">
        <header className="flex shrink-0 items-center border-b border-line py-1.5 pr-2 pl-4 sm:gap-1 sm:py-2.5 sm:pr-2.5 sm:pl-6">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h2 className="min-w-0 font-display text-lg leading-tight font-semibold wrap-break-word text-ink sm:text-2xl">{title}</h2>
              <button type="button" onClick={() => copy(name, 'name')} aria-label={'Copy the name ' + name} title="Copy the name" className="grid size-7 shrink-0 place-items-center rounded-md text-faint hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-gold">
                <Icon name={copied === 'name' ? 'check' : 'copy'} morph className="size-3.5" />
              </button>
            </div>
            <p className="truncate text-[13px] text-muted">{note}</p>
          </div>
          <button type="button" onClick={() => onStep(-1)} aria-label="Previous" title="Previous (left arrow key)" className={HEAD_BUTTON}>
            <ArrowLeftIcon className="size-4.5" />
          </button>
          <button type="button" onClick={() => onStep(1)} aria-label="Next" title="Next (right arrow key)" className={HEAD_BUTTON}>
            <ArrowRightIcon className="size-4.5" />
          </button>
          <button type="button" onClick={onClose} aria-label="Close" title="Close (Esc)" className={HEAD_BUTTON}>
            <CloseIcon className="size-4.5" />
          </button>
        </header>
        <div data-popup-body="" className="grid min-h-0 overflow-y-auto overscroll-contain p-4 [scrollbar-width:thin] max-sm:gap-[clamp(0.5rem,3.5dvh_-_0.75rem,1.25rem)] sm:grid-cols-2 sm:gap-5 sm:p-5 md:gap-7 md:p-6">{children}</div>
      </div>
      <style>
        {'.kb-popup{animation:kb-popup-in 220ms cubic-bezier(0.22,1,0.36,1)}.kb-popup::backdrop{background:rgb(0 0 0/.45);backdrop-filter:blur(3px);animation:kbd-fade 200ms ease-out}@keyframes kb-popup-in{from{opacity:0;transform:translateY(12px) scale(.97)}}@keyframes kb-stage-in{from{transform:scale(.8);opacity:0}}@media (prefers-reduced-motion:reduce){.kb-popup,.kb-popup::backdrop{animation:none}}'}
      </style>
    </dialog>
  );
}

/** One of the popup's two columns; on a phone they follow each other, further apart the taller it is. */
function Column({ children }: { children: ReactNode }) {
  return <div className="flex min-w-0 flex-col max-sm:gap-[clamp(0.5rem,3.5dvh_-_0.75rem,1.25rem)] sm:gap-5">{children}</div>;
}

/**
 * The picture on the stage: 3 times the size picked (2 on a phone). At their real size, 16, 20 and
 * 24 pixels look alike on a card this big; the real sizes are in the Size row.
 */
const STAGE_SIZE = clsx('size-[calc(var(--px)*2)] sm:size-[calc(var(--px)*3)]');
const stagePx = (size: Size) => ({ '--px': SIZES[size] + 'px' }) as CSSProperties;

/** The dotted card a picked icon is drawn big on, with its looks along the bottom (on a phone, down its side). As tall as the biggest size needs, so it never jumps. */
function Stage({ children, looks, size }: { children: ReactNode; looks?: ReactNode; size: Size }) {
  return (
    <div className="flex overflow-hidden rounded-2xl border border-line bg-card shadow-sm sm:flex-1 sm:flex-col">
      <div className="relative grid min-w-0 flex-1 place-items-center [background-image:radial-gradient(circle,rgb(127_127_127/0.16)_1px,transparent_1px)] [background-size:16px_16px] sm:min-h-52">
        <p className="absolute top-2 left-2.5 font-mono text-[11px] text-muted">
          {SIZES[size]}px, shown <span className="sm:hidden">2×</span>
          <span className="hidden sm:inline">3×</span>
        </p>
        {children}
      </div>
      {looks}
    </div>
  );
}

/** The looks, along the bottom of the stage, or down its side on a phone. */
function Looks<T extends string>({ value, options, onChange, draw }: { value: T; options: Record<T, string>; onChange: (v: T) => void; draw: (v: T) => ReactNode }) {
  return (
    <div role="radiogroup" aria-label="Look" className="grid w-32 shrink-0 divide-y divide-line border-l border-line sm:w-auto sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:border-t sm:border-l-0">
      {(Object.keys(options) as T[]).map((v) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className="flex h-11 items-center gap-2 px-3 text-xs whitespace-nowrap text-muted transition-colors hover:bg-gold/8 hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold active:bg-gold/12 aria-checked:bg-gold/12 aria-checked:font-medium aria-checked:text-accent sm:h-auto sm:flex-col sm:justify-center sm:gap-1.5 sm:px-0 sm:py-2.5"
        >
          {draw(v)}
          {options[v]}
        </button>
      ))}
    </div>
  );
}

/** The sizes, each drawn at its own. The one picked is in the code. */
function Sizes({ value, onChange, draw }: { value: Size; onChange: (v: Size) => void; draw: (px: number) => ReactNode }) {
  return (
    <div role="radiogroup" aria-label="Size" className="flex flex-1 items-stretch justify-between">
      {(Object.keys(SIZES) as Size[]).map((v) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          title={v}
          onClick={() => onChange(v)}
          className="flex min-w-10 flex-1 flex-col items-center justify-end gap-2 rounded-xl px-1 py-2 font-mono text-xs text-muted sm:flex-none sm:pb-1.5 sm:text-[11px] transition-colors hover:bg-gold/8 hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold active:bg-gold/12 aria-checked:bg-gold/12 aria-checked:text-accent"
        >
          {/* a phone has room for the numbers only */}
          <span className="hidden sm:block">{draw(SIZES[v])}</span>
          <span>
            {SIZES[v]}
            <span className="sr-only"> pixels</span>
          </span>
        </button>
      ))}
    </div>
  );
}

/** The code in one card: what it's for, the import line, the code, and the buttons that take it. */
function CodeCard({ kind, setKind, code, set, copied, copy, fileName }: { kind: Kind; setKind: (k: Kind) => void; code: string; set: Shelf; copied: string | null; copy: (t: string, w: string) => void; fileName: string }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-line bg-panel sm:h-56">
      <div role="radiogroup" aria-label="Code for" className="flex shrink-0 border-b border-line px-1.5">
        {(Object.keys(KINDS) as Kind[]).map((k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={kind === k}
            onClick={() => setKind(k)}
            className="-mb-px flex-auto border-b-2 border-transparent px-1.5 py-2 text-center text-[12.5px] font-medium whitespace-nowrap text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold active:text-ink aria-checked:border-gold aria-checked:text-ink pointer-coarse:py-2.5"
          >
            {KINDS[k]}
          </button>
        ))}
      </div>
      {kind !== 'svg' && (
        <div className="flex shrink-0 items-start gap-1 border-b border-line/70 py-1.5 pr-1.5 pl-3">
          <code className={clsx('min-w-0 flex-1 py-1 font-mono text-[11px] leading-4 text-muted sm:text-[11.5px] sm:leading-5', kind === 'html' ? 'break-all' : 'wrap-break-word')}>{IMPORTS[set][kind]}</code>
          <button
            type="button"
            onClick={() => copy(IMPORTS[set][kind], 'import')}
            aria-label="Copy the import line"
            title="Copy the import line"
            className="grid size-7 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-gold active:bg-raised pointer-coarse:size-10"
          >
            <Icon name={copied === 'import' ? 'check' : 'copy'} morph className={clsx('size-3.5', copied === 'import' && 'text-gold')} />
          </button>
        </div>
      )}
      {/* on a phone the buttons are beside the code, not under it */}
      <div className="flex items-center sm:min-h-0 sm:flex-1 sm:flex-col sm:items-stretch">
        <pre className={clsx('m-0 min-w-0 flex-1 overflow-auto py-2 pl-3 font-mono text-[11.5px] leading-normal whitespace-pre-wrap text-ink [scrollbar-width:thin] sm:min-h-0 sm:py-3 sm:pr-3 sm:text-[12.5px] sm:leading-relaxed', kind === 'svg' && 'max-h-28 break-all sm:max-h-none')}>
          <code>{code}</code>
        </pre>
        <div className="flex shrink-0 flex-col gap-2 p-2 sm:flex-row sm:pt-1">
          <CopyButton primary text={code} what="code" copied={copied} onCopy={copy} className="min-w-[5.25rem] max-sm:px-2 sm:flex-1">
            <span>
              Copy<span className="max-sm:sr-only">{kind === 'svg' ? ' SVG' : ' code'}</span>
            </span>
          </CopyButton>
          {kind === 'svg' && (
            <button
              type="button"
              onClick={() => download(fileName, code)}
              aria-label={'Download ' + fileName}
              title={'Download ' + fileName}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-card px-3 text-sm font-medium text-muted transition hover:border-gold/50 hover:text-ink active:scale-[0.97] pointer-coarse:h-11 sm:flex-1"
            >
              <DownloadIcon className="size-4" />
              <span className="max-sm:sr-only">Download</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** `phone`: where a phone has the heading. Beside a one-line row, or nowhere for the code, whose tabs say it. */
function Section({ title, phone = 'above', children }: { title: string; phone?: 'above' | 'beside' | 'none'; children: ReactNode }) {
  return (
    <section className={clsx(phone === 'beside' && 'max-sm:flex max-sm:items-center max-sm:gap-3')}>
      <h3 className={clsx('text-[13px] font-semibold text-ink sm:mb-2', phone === 'above' && 'max-sm:mb-1', phone === 'none' && 'max-sm:sr-only')}>{title}</h3>
      {children}
    </section>
  );
}

/** One animation, as the icon itself: it plays while it's pointed at or holds the focus, and a click puts it on the stage. */
function MotionTile({ motion, name, next, variant, picked, onPick }: { motion?: Motion; name: IconName; next: IconName; variant: IconVariant; picked: boolean; onPick: () => void }) {
  const [on, setOn] = useState(false);
  const morph = motion === 'morph';
  return (
    <button
      type="button"
      aria-pressed={picked}
      onClick={() => {
        // on the stage now: the same thing twice, out of step, would only distract
        setOn(false);
        onPick();
      }}
      onPointerEnter={(e) => setOn(e.pointerType !== 'touch')}
      onPointerLeave={() => setOn(false)}
      onFocus={(e) => setOn(e.currentTarget.matches(':focus-visible'))}
      onBlur={() => setOn(false)}
      className="flex min-w-0 flex-col items-center gap-1 rounded-xl border border-transparent py-[clamp(0.1875rem,2dvh_-_0.625rem,0.5rem)] text-[11px] sm:gap-1.5 sm:py-2 text-muted transition-colors hover:bg-gold/8 hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold active:bg-gold/12 aria-pressed:bg-gold/12 aria-pressed:font-medium aria-pressed:border-gold/40 aria-pressed:text-accent"
    >
      {/* (a new icon or look is a new picture here: only pointing at the tile morphs it) */}
      <Icon key={name + variant} name={morph && on ? next : name} variant={variant} animate={on && !morph ? motion : undefined} morph={morph} className="size-5 sm:size-6" />
      {motion ?? 'Default'}
    </button>
  );
}

/** `look`: the grid's, to start from. The popup's own is apart: drawing the whole grid again with each change would lag. */
function IconDetail({ name, look, copied, copy }: { name: IconName; look: IconVariant; copied: string | null; copy: (t: string, w: string) => void }) {
  const [variant, setVariant] = useState(look);
  const [motion, setMotion] = useState<Motion | undefined>(undefined);
  const [replay, setReplay] = useState(0);
  const [kind, setKind] = useState<Kind>('react');
  const [size, setSize] = useState<Size>('size-6');
  const group = iconGroups.find((g) => (g.icons as readonly string[]).includes(name))!;
  const here = name + ' ' + variant;
  // With no animation picked, an icon plays its own motion once as it opens, then stands still.
  // `hello` names the icon and look that does, so another look of it just shows.
  const [opened, setOpened] = useState(name);
  const [hello, setHello] = useState<string | null>(here);
  if (opened !== name) {
    setOpened(name);
    setHello(here);
  }
  const once = !motion && hello === here;
  const animate = motion === 'morph' ? undefined : (motion ?? (once ? 'auto' : undefined));
  // to show a morph there must be something to change into: the next icon of the group, and back.
  // `away` names the icon and look it left, so picking another one ends the trip
  const [away, setAway] = useState<string | null>(null);
  const trip = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => trip.current.forEach(clearTimeout), []);
  const next = group.icons[(group.icons.indexOf(name) + 1) % group.icons.length] as IconName;
  const play = (m: Motion | undefined, greet: boolean) => {
    setMotion(m);
    setHello(greet ? here : null);
    setReplay((r) => r + 1);
    trip.current.forEach(clearTimeout);
    setAway(null);
    if (m === 'morph') trip.current = [setTimeout(() => setAway(here), 60), setTimeout(() => setAway(null), 1100)];
  };
  return (
    <>
      <Column>
        <Stage size={size} looks={<Looks value={variant} options={ICON_LOOKS} onChange={setVariant} draw={(v) => <Icon name={name} variant={v} className="size-6" />} />}>
          {/* With an animation picked, each icon and look is a new picture that plays it from the start. With morph, the one picture changes into the next. */}
          <Icon
            key={animate ? [animate, once, name, variant, replay].join() : 'still'}
            name={away === here && motion === 'morph' ? next : name}
            variant={variant}
            animate={animate}
            repeat={once ? false : undefined}
            morph={motion === 'morph'}
            style={stagePx(size)}
            className={clsx(STAGE_SIZE, 'text-ink motion-safe:transition-[width,height] motion-safe:duration-200')}
            data-stage=""
          />
          <button
            type="button"
            onClick={() => play(motion, true)}
            aria-label="Play again"
            title="Play again"
            className="absolute right-2 bottom-2 grid size-8 place-items-center rounded-lg text-muted transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-gold active:bg-raised pointer-coarse:size-11"
          >
            <ReloadIcon data-icon-still="" className="size-4" />
          </button>
        </Stage>
        <Section title="Size" phone="beside">
          <Sizes value={size} onChange={setSize} draw={(px) => <Icon name={name} variant={variant} width={px} height={px} />} />
        </Section>
      </Column>
      <Column>
        <Section title="Animation">
          <div className="-mx-1 grid grid-cols-5 gap-0.5">
            {MOTIONS.map((m) => (
              <MotionTile key={m ?? 'default'} motion={m} name={name} next={next} variant={variant} picked={motion === m} onPick={() => play(m, false)} />
            ))}
          </div>
        </Section>

        <Section title="Code" phone="none">
          <CodeCard kind={kind} setKind={setKind} code={iconCode(kind, name, { variant, motion, size })} set="icons" copied={copied} copy={copy} fileName={name + (variant === 'outline' ? '' : '-' + variant) + '.svg'} />
        </Section>
      </Column>
    </>
  );
}

function BrandDetail({ name, look, copied, copy }: { name: BrandName; look: BrandVariant; copied: string | null; copy: (t: string, w: string) => void }) {
  const [kind, setKind] = useState<Kind>('react');
  const [size, setSize] = useState<Size>('size-6');
  const [variant, setVariant] = useState(look);
  const hex = '#' + BRAND_ICONS[name].hex;
  return (
    <>
      <Column>
        <Stage size={size}
          looks={
            <Looks
              value={variant}
              options={BRAND_LOOKS}
              onChange={setVariant}
              draw={(v) => <BrandIcon name={name} variant={v} className={clsx('size-6 text-ink', lostOnDark(name, v) && 'dark:rounded-md dark:bg-gray-1 dark:p-0.5')} />}
            />
          }
        >
          {/* ids of its own: the same logo is in the grid, and a hidden one's gradients paint nothing */}
          <BrandIcon
            key={name + variant}
            name={name}
            variant={variant}
            id={`panel-${name}`}
            style={stagePx(size)}
            className={clsx(STAGE_SIZE, 'text-ink motion-safe:animate-[kb-stage-in_260ms_cubic-bezier(0.22,1,0.36,1)] motion-safe:transition-[width,height] motion-safe:duration-200', lostOnDark(name, variant) && 'dark:rounded-lg dark:bg-gray-1 dark:p-0.5')}
          />
          <button
            type="button"
            onClick={() => copy(hex, 'hex')}
            className="inline-flex h-8 items-center gap-2 rounded-lg border border-line bg-card px-2 font-mono text-xs text-muted transition-colors hover:border-gold/50 hover:text-ink absolute bottom-2 left-2 pointer-coarse:h-11 max-sm:min-w-8 max-sm:justify-center max-sm:pointer-coarse:min-w-11"
            title="Copy the brand color"
          >
            {/* a phone has room for the color only: a check says it's copied */}
            {copied === 'hex' && <Icon name="check" className="size-4 text-gold sm:hidden" />}
            <span className={clsx('size-4 rounded ring-1 ring-black/10 dark:ring-white/15', copied === 'hex' && 'max-sm:hidden')} style={{ background: hex }} />
            <span className="max-sm:sr-only">{copied === 'hex' ? 'Copied' : hex}</span>
          </button>
        </Stage>
      </Column>
      <Column>
        <Section title="Size" phone="beside">
          <Sizes value={size} onChange={setSize} draw={(px) => <BrandIcon name={name} variant={variant} width={px} height={px} className={clsx('text-ink', lostOnDark(name, variant) && 'dark:rounded dark:bg-gray-1 dark:p-px')} />} />
        </Section>
        <Section title="Code" phone="none">
          <CodeCard kind={kind} setKind={setKind} code={brandCode(kind, name, variant, size)} set="brands" copied={copied} copy={copy} fileName={name + (variant === 'mono' ? '' : '-' + variant) + '.svg'} />
        </Section>

        <Section title="Use">
          <p className="text-sm text-pretty text-muted">
            The {brandTitle(name)} logo is its owner&rsquo;s trademark, so follow its brand guidelines: some don&rsquo;t allow a changed color or a badge. The package&rsquo;s BRANDS.md links them.
          </p>
        </Section>
      </Column>
    </>
  );
}
