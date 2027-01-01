import { useEffect, useRef, useState } from 'react';
import { SearchIcon } from './icons';

/** `p-*` as a test for a whole class: p-4 is one. */
const asPattern = (name: string) => new RegExp('^' + name.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.+') + '$');

/**
 * Shows only the table rows with every word of `query` in them, or whose class the query is (`p-4`
 * finds `p-*`), under their own headings. Returns how many. The tables are plain Markdown, drawn once,
 * so hiding their rows by hand doesn't get in React's way.
 */
function filterTables(page: HTMLElement, query: string): number {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const blocks = [...page.children] as HTMLElement[];
  let total = 0;
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].tagName !== 'H2') {
      // what comes before the first section, except the box itself
      blocks[i].hidden = words.length > 0 && !blocks[i].matches('[data-table-filter], :has([data-table-filter])');
      continue;
    }
    const heading = blocks[i];
    const section: HTMLElement[] = [];
    while (blocks[i + 1] && blocks[i + 1].tagName !== 'H2') section.push(blocks[++i]);
    let found = 0;
    for (const block of section) {
      const rows = [...block.querySelectorAll<HTMLTableRowElement>('tbody tr')];
      let here = 0;
      for (const row of rows) {
        const text = (heading.textContent + ' ' + row.textContent).toLowerCase();
        const names = [...(row.cells[0]?.querySelectorAll('code') ?? [])].map((c) => c.textContent ?? '');
        const match = words.every((w) => text.includes(w)) || (words.length === 1 && names.some((n) => asPattern(n).test(words[0])));
        row.hidden = !match;
        if (match) here++;
      }
      block.hidden = words.length > 0 && here === 0;
      found += here;
    }
    heading.hidden = words.length > 0 && found === 0;
    total += found;
  }
  return total;
}

/** "::filter Find a class: padding, round…": a box that searches the page's tables. */
export function TableFilter({ hint }: { hint: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [found, setFound] = useState<number | null>(null);
  const [label, examples] = hint.split(/:\s*/);

  useEffect(() => {
    const page = box.current?.closest<HTMLElement>('[data-prose]');
    if (!page) return;
    const n = filterTables(page, query);
    setFound(query.trim() ? n : null);
  }, [query]);

  return (
    <div ref={box} data-table-filter="" className="my-6">
      <label className="relative block max-w-[38rem]">
        <span className="sr-only">{label}</span>
        <SearchIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-lg text-faint" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={label + ': ' + examples}
          className="h-12 w-full rounded-xl border border-line bg-card pr-4 pl-11 text-base text-ink placeholder:text-faint focus:border-gold focus:outline-2 focus:outline-gold/30"
        />
      </label>
      <p role="status" className="mt-2 min-h-6 text-sm text-muted">
        {found === null ? '' : found === 0 ? 'Nothing found. Try another word, or Search at the top, which looks through every page.' : found === 1 ? '1 row' : found + ' rows'}
      </p>
    </div>
  );
}
