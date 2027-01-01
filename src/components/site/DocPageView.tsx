'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { clsx } from 'kbach-react';
import { NAV, SECTION_REDIRECTS, hrefFor, type DocPage } from '../../lib/docs';
import { editUrl, issueUrl } from '../../lib/site';
import { RenderBlocks } from '../../markdown/render';
import { Pager } from '../Pager';
import { Sidebar } from '../Sidebar';
import { WebOnly } from '../Support';
import { SiteLink } from '../SiteLink';
import { PageBar, Toc } from '../Toc';
import { BugIcon, ChevronRightIcon, PencilIcon } from '../icons';
import { Footer } from './Footer';
import { BackToTop } from './BackToTop';

/**
 * The docs' three columns: the sidebar, the page, and "On this page". A page
 * with `toc: false` in its front matter uses the third column's room too.
 *
 * --bar is the height of what sticks to the top: the header (3.5rem), and below xl the bar under it
 * (PageBar, 2.75rem). A heading's scroll margin and the setup tabs count from it.
 */

/** A hyphenated word (a class name like bg-blue-6) kept on one line: broken at its hyphen it reads as two. */
function wholeWords(text: string): ReactNode[] {
  return text.split(/(\S+-\S+)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

export function DocsLayout({ current, wide = false, toc, bar, children }: { current: string; wide?: boolean; toc?: ReactNode; bar?: ReactNode; children: ReactNode }) {
  return (
    <div className={clsx('mx-auto max-w-[90rem] [--bar:6.25rem] px-4 xl:[--bar:3.5rem] sm:px-6 lg:grid lg:px-8 lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-10', !wide && 'xl:grid-cols-[15.5rem_minmax(0,1fr)_13.5rem]')}>
      <aside className="hidden lg:block">
        <div className="sticky top-14 -ml-3 h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain py-8 pr-2 [scrollbar-width:thin]">
          <Sidebar current={current} />
        </div>
      </aside>

      {/* (an example's toast goes over the "On this page" column beside it) */}
      <main id="content" className="relative isolate min-w-0 pb-8 has-[[role=status][data-open]]:z-1 xl:pt-10">
        {/* a soft gold light behind the page title, running up behind the see-through bar. Its size
            is a share of the column (not a fixed 30rem), so it fades out before the column's edges
            on a phone too, instead of being cut off there. */}
        <div className="pointer-events-none absolute inset-x-0 -top-14 -z-10 h-[22rem] bg-[radial-gradient(50%_80%_at_50%_0%,rgb(199_162_93/0.13),transparent)]" aria-hidden="true" />
        {bar}
        {children}
      </main>

      {!wide && (
        <aside className="hidden xl:block">
          <div className="sticky top-14 h-[calc(100dvh-3.5rem)] overflow-y-auto py-10 [scrollbar-width:thin]">{toc}</div>
        </aside>
      )}
    </div>
  );
}

/** A docs page: its title, its text from content/<slug>.md, when it changed, and the pages around it. */
export function DocPageView({ page, movedFrom }: { page: DocPage; movedFrom?: string }) {
  const router = useRouter();
  const wide = page.meta.toc === 'false';

  // an old address (REDIRECTS in lib/docs.ts) shows its new page right away, then the URL catches up;
  // an old #section that has a page of its own now (SECTION_REDIRECTS) goes to that page instead
  useEffect(() => {
    const section = SECTION_REDIRECTS[movedFrom ?? page.slug]?.[window.location.hash.slice(1)];
    if (section) router.replace(hrefFor(section));
    else if (movedFrom) router.replace(hrefFor(page.slug) + window.location.search + window.location.hash, { scroll: false });
  }, [movedFrom, page.slug, router]);

  return (
    <>
      <DocsLayout current={page.slug} wide={wide} toc={<Toc page={page} />} bar={<PageBar page={page} />}>
        <article key={page.slug} className={clsx('mx-auto max-xl:pt-8', wide ? 'max-w-none' : 'max-w-3xl')}>
          {/* the header rises in, one line after another (motion.css kbd-rise), and the blocks
              under it by the scroll reveal. No fade on the article itself: it would hide all of it
              from the first paint, and Largest Contentful Paint waits for its end. Nothing moves for readers who ask for less motion. */}
          <div className="motion-safe:animate-[kbd-rise_520ms_cubic-bezier(0.22,1,0.36,1)_0ms_both]">
            <PageHeader section={page.section} nav={page.meta.nav ?? page.title} webOnly={page.webOnly} />
          </div>
          {/* (the margin: a link to #top goes to the very top of the page) */}
          <h1 id="top" className="scroll-mt-[calc(var(--bar)+8rem)] motion-safe:animate-[kbd-rise_520ms_cubic-bezier(0.22,1,0.36,1)_60ms_both] font-display text-[2.1rem] font-semibold leading-[1.15] tracking-tight text-balance text-ink sm:text-[2.75rem]">{page.title}</h1>
          {page.description && <p className="motion-safe:animate-[kbd-rise_520ms_cubic-bezier(0.22,1,0.36,1)_120ms_both] mt-4 max-w-[38rem] text-lg leading-8 text-pretty text-muted">{wholeWords(page.description)}</p>}
          <div className="mt-8 h-px origin-left bg-linear-to-r from-gold/50 via-line to-transparent motion-safe:animate-[kbd-grow_700ms_cubic-bezier(0.22,1,0.36,1)_180ms_both]" />
          <div className="mt-10" data-prose="">
            <RenderBlocks blocks={page.blocks} />
          </div>
          <div data-reveal="">
            <PageMeta page={page} />
          </div>
          <div data-reveal="">
            <Pager slug={page.slug} />
          </div>
          <Footer />
        </article>
      </DocsLayout>
      {/* the home page's button, on every screen. Outside DocsLayout's <main>: main is "isolate",
          so the button's z-30 would stay inside it, and the "On this page" column would cover it. */}
      <BackToTop />
    </>
  );
}

/** Above a page title: its section, then the page, and a mark when none of it works on React Native. */
function PageHeader({ section, nav, webOnly }: { section: string; nav: string; webOnly?: boolean }) {
  const first = NAV.find((s) => s.title === section)?.pages[0];
  return (
    <div data-crumbs="" className="mb-3 flex items-center gap-1.5 text-sm">
      <SiteLink href={first ? '/' + first : '/'} className="relative font-medium text-accent transition-colors after:absolute after:-inset-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:text-ink">
        {section}
      </SiteLink>
      <ChevronRightIcon className="text-xs text-faint" />
      <span className="text-muted">{nav}</span>
      {webOnly && <WebOnly className="ml-1.5" />}
    </div>
  );
}

/** "November 8, 2026". */
function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso));
}

/** Under a page: when it last changed, and where to fix it or report a mistake in it. */
function PageMeta({ page }: { page: DocPage }) {
  const link = 'inline-flex items-center gap-1.5 rounded-md transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:text-accent';
  return (
    <div className="mt-16 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-6 text-[13px] text-muted">
      {page.updated ? (
        <p>
          Last updated{' '}
          <time dateTime={page.updated} className="font-medium text-ink">
            {formatDate(page.updated)}
          </time>
        </p>
      ) : (
        <span />
      )}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <a href={editUrl(page)} target="_blank" rel="noreferrer" className={link}>
          <PencilIcon className="text-[15px]" /> Edit this page on GitHub
        </a>
        <a href={issueUrl(page)} target="_blank" rel="noreferrer" className={link}>
          <BugIcon className="text-[15px]" /> Report an issue
        </a>
      </div>
    </div>
  );
}
