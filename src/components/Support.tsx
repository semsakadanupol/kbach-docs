import { clsx } from '@kbach/react';
import { hrefFor } from '../lib/docs';
import { asset } from '../lib/versions';
import { SiteLink } from './SiteLink';

// Where classes work: which browsers, and whether React Native. The data is worked out from the CSS
// each class makes, by scripts/browser-support.mjs.

/** Classes that need the same browsers: the first version of each that has them, '' for one that has had them for years, or null. */
export interface Newer {
  classes: string[];
  chrome: string | null;
  edge: string | null;
  safari: string | null;
  firefox: string | null;
  /** false: Safari on a Mac has it, an iPhone doesn't */
  iphone?: false;
}

/** One table's classes. Those not in `newer` have worked in every browser for long. */
export interface TableSupport {
  count: number;
  /** how many of them do something on React Native */
  native: 'all' | 'some' | 'none';
  newer: Newer[];
}

/** A line of the Browser support page. */
export interface ListedSupport extends Newer {
  page: string;
  title: string;
  section: string;
}

const BADGE = clsx('inline-block shrink-0 rounded-full border border-line bg-panel px-2 text-[11px] leading-[1.125rem] font-medium whitespace-nowrap text-muted');

export const WebOnly = ({ className }: { className?: string }) => (
  <span title="Does nothing on React Native" className={clsx(BADGE, className)}>
    Web only
  </span>
);

/** A browser's logo, from @kbach/icons (scripts/brand-marks.mjs); gray for one that doesn't have it. */
function Logo({ of, missing }: { of: string; missing?: boolean }) {
  return <img src={asset('/brand/color/') + of + '.svg'} alt="" width={14} height={14} loading="lazy" className={clsx('inline-block size-3.5 shrink-0', missing && 'opacity-60 grayscale')} />;
}

/** The logos of all of them, then "Every browser". (Edge has no logo in @kbach/icons.) */
const EveryBrowser = ({ children }: { children: string }) => (
  <span className="inline-flex items-center gap-1.5">
    <span className="inline-flex gap-1">
      <Logo of="chrome" />
      <Logo of="safari" />
      <Logo of="firefox" />
    </span>
    {children}
  </span>
);

/** "Chrome, Edge 115+  Safari 26+  No Firefox". */
export function Versions({ of }: { of: Newer }) {
  const same = of.chrome === of.edge;
  const items: { name: string; version: string | null; logo?: string }[] = [
    { name: same ? 'Chrome, Edge' : 'Chrome', version: of.chrome, logo: 'chrome' },
    ...(same ? [] : [{ name: 'Edge', version: of.edge }]),
    { name: of.iphone === false ? 'Safari on Mac' : 'Safari', version: of.safari, logo: 'safari' },
    { name: 'Firefox', version: of.firefox, logo: 'firefox' },
  ];
  return (
    <span className="inline-flex flex-wrap gap-x-3 gap-y-0.5">
      {items.map(({ name, version, logo }) => (
        <span key={name} className={clsx('inline-flex items-center gap-1.5 whitespace-nowrap', version !== null ? 'text-muted' : 'text-amber-9 dark:text-amber-4')}>
          {logo && <Logo of={logo} missing={version === null} />}
          {version !== null ? (
            <span>
              {name}
              {version && <span className="font-medium text-ink tabular-nums"> {version}+</span>}
            </span>
          ) : (
            'Not ' + name.replace(', ', ' or ')
          )}
        </span>
      ))}
      {of.iphone === false && <span className="whitespace-nowrap text-amber-9 dark:text-amber-4">Not iPhone</span>}
    </span>
  );
}

/** The first names, and how many more there are. */
function Names({ classes }: { classes: string[] }) {
  const shown = classes.length > 4 ? classes.slice(0, 3) : classes;
  return (
    <span className="min-w-0 wrap-anywhere">
      {shown.map((c, i) => (
        <span key={c}>
          {i > 0 && ', '}
          <code className="font-mono text-[12.5px] text-accent">{c}</code>
        </span>
      ))}
      {classes.length > shown.length && <span className="text-faint"> and {classes.length - shown.length} more</span>}
    </span>
  );
}

/** Above a class table: where its classes work. */
export function WorksIn({ support }: { support: TableSupport }) {
  const { newer, native, count } = support;
  const same = newer.length === 1 && newer[0].classes.length === count;
  const rest = count - newer.reduce((n, g) => n + g.classes.length, 0);
  return (
    <div data-works-in="" className="border-b border-line bg-panel/60 px-4 py-2 text-[13px] leading-5 text-muted">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {native === 'none' ? <WebOnly /> : <span className={BADGE}>{native === 'all' ? 'Web and React Native' : 'React Native: where not marked'}</span>}
        {same ? <Versions of={newer[0]} /> : newer.length && !rest ? <span>Not the same in every browser:</span> : <EveryBrowser>{newer.length ? 'Every browser, except:' : 'Every browser'}</EveryBrowser>}
      </p>
      {!same && newer.length > 0 && (
        <ul className="mt-1.5 space-y-1.5">
          {newer.map((g) => (
            <li key={g.classes[0]} className="flex flex-wrap gap-x-3 gap-y-0.5">
              <Names classes={g.classes} />
              <Versions of={g} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** "::support stuck: snapped:": the same, for variants, which have no table of classes. */
export function VariantSupport({ support }: { support: TableSupport }) {
  return (
    <div className="my-6 overflow-hidden rounded-xl border border-line [&>div]:border-b-0">
      <WorksIn support={support} />
    </div>
  );
}

/** "::support missing" and "::support new": the Browser support page's lists. */
export function SupportList({ list }: { list: ListedSupport[] }) {
  return (
    <ul data-support-list="" className="my-6 divide-y divide-line rounded-xl border border-line bg-card">
      {list.map((g) => {
        const has = [g.chrome, g.edge, g.safari, g.firefox].filter((v) => v !== null).length;
        return (
          <li key={g.page + g.classes[0]} className="grid gap-x-6 gap-y-1.5 px-4 py-3 text-[13px] leading-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
            <div className="min-w-0">
              <Names classes={g.classes} />
              <SiteLink href={hrefFor(g.page) + (g.section ? '#' + g.section : '')} className="mt-0.5 block w-fit text-muted underline decoration-gold/40 underline-offset-4 transition-colors hover:text-ink active:text-ink pointer-coarse:py-1">
                {g.title}
              </SiteLink>
            </div>
            <div>
              <p className="font-medium text-ink">{has} of 4 browsers</p>
              <Versions of={g} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
