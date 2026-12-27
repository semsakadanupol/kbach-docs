import { useEffect, useMemo, useRef, useState } from 'react';
import { useBrowserValue } from '../lib/browser';
import { NAV } from '../lib/docs';
import { SideGroup, sideRow } from './SideNav';
import { SiteLink } from './SiteLink';
import { usePages } from './site/SiteData';

const STORAGE_KEY = 'kbach-docs-open';

/** The groups the reader opened, as stored (a JSON list). */
function saved(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? '[]';
  } catch {
    return '[]';
  }
}

function parse(json: string): Set<string> {
  try {
    return new Set(JSON.parse(json) as string[]);
  } catch {
    return new Set();
  }
}

/**
 * The docs navigation. Only the group being read is open, so every group's name fits on one
 * screen; the ones the reader opens stay open, also on the next visit. The current page scrolls
 * into view when it changes (e.g. after "Next").
 */
export function Sidebar({ current, onPick }: { current: string; onPick?: () => void }) {
  const currentSection = NAV.find((s) => s.pages.includes(current))?.title;
  const stored = useBrowserValue(saved, '[]');
  const [clicked, setClicked] = useState<Set<string> | null>(null);
  const opened = useMemo(() => clicked ?? parse(stored), [clicked, stored]);
  // the current group can be closed too, until another page is opened
  const [closedOn, setClosedOn] = useState<string | null>(null);
  const pages = usePages();
  const nav = useRef<HTMLElement>(null);

  const isOpen = (title: string) => opened.has(title) || (title === currentSection && closedOn !== current);

  const toggle = (title: string) => {
    const next = new Set(opened);
    if (isOpen(title)) next.delete(title);
    else next.add(title);
    if (title === currentSection) setClosedOn(isOpen(title) ? current : null);
    setClicked(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
    } catch {
      // storage blocked: it still works for this visit
    }
  };

  // Keep the active link visible inside the sidebar's own scroll area
  // (only that area: scrollIntoView would also move the page itself).
  useEffect(() => {
    const link = nav.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!link?.getClientRects().length) return;
    let box = link.parentElement;
    while (box && !/(auto|scroll)/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
    if (!box) return;
    const linkRect = link.getBoundingClientRect();
    const boxRect = box.getBoundingClientRect();
    const margin = 24;
    if (linkRect.top < boxRect.top + margin) box.scrollTop -= boxRect.top + margin - linkRect.top;
    else if (linkRect.bottom > boxRect.bottom - margin) box.scrollTop += linkRect.bottom - (boxRect.bottom - margin);
  }, [current]);

  return (
    <nav ref={nav} aria-label="Documentation" className="space-y-1">
      {NAV.map((section) => (
        <SideGroup
          key={section.title}
          id={'nav-' + section.title.toLowerCase().replace(/\s+/g, '-')}
          title={section.title}
          open={isOpen(section.title)}
          current={section.title === currentSection}
          onToggle={() => toggle(section.title)}
        >
          {section.pages.map((slug) => {
            const page = pages.find((p) => p.slug === slug);
            if (!page) return null;
            const active = slug === current;
            return (
              <li key={slug}>
                <SiteLink href={'/' + slug} aria-current={active ? 'page' : undefined} onClick={onPick} className={sideRow(active)}>
                  {page.nav}
                </SiteLink>
              </li>
            );
          })}
        </SideGroup>
      ))}
    </nav>
  );
}
