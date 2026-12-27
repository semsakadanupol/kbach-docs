'use client';

import { Fragment, useState } from 'react';
import { clsx } from '@kbach/react';
import { highlight, type TokenType } from '../markdown/highlight';
import type { CodeBlock as CodeBlockData } from '../markdown/parse';
import { FileIcon, TerminalIcon } from './icons';
import { CopyButton } from './CopyButton';
import { scrollStrip } from '../lib/scrollStrip';
import { BrandIcon, brandForTab } from './BrandIcon';

// Token colors: deep ones for the light paper code background, and the
// light ones (as before) for the dark slate one.
export const TOKEN: Record<TokenType, string> = {
  plain: '',
  comment: clsx('text-[#66737a] italic dark:text-[#7f9198]'),
  string: clsx('text-[#3f6a1d] dark:text-[#b9d08f]'),
  keyword: clsx('text-[#875a14] dark:text-[#e2c27f]'),
  number: clsx('text-[#a5461f] dark:text-[#e6a58f]'),
  fn: clsx('text-[#1d6b88] dark:text-[#8fc7d9]'),
  tag: clsx('text-[#a24f27] dark:text-[#e5a07e]'),
  attr: clsx('text-[#764aa8] dark:text-[#c9b0ea]'),
  prop: clsx('text-[#1c6a5f] dark:text-[#9fd3c7]'),
  punct: clsx('text-[#5f6b71] dark:text-[#8e9ea5]'),
  cmd: clsx('text-[#875a14] font-medium dark:text-[#e2c27f]'),
  flag: clsx('text-[#1d6b88] dark:text-[#8fc7d9]'),
  add: clsx('text-[#2f7a31] dark:text-[#a6dba1]'),
  del: clsx('text-[#b23a3a] dark:text-[#ee9f9f]'),
};

const LANG_LABEL: Record<string, string> = {
  sh: 'Terminal',
  bash: 'Terminal',
  shell: 'Terminal',
  tsx: 'TSX',
  ts: 'TypeScript',
  js: 'JavaScript',
  jsx: 'JSX',
  css: 'CSS',
  html: 'HTML',
  json: 'JSON',
  diff: 'Diff',
  text: 'Text',
};

// In its own file (CopyButton.tsx), so a page with a copy button but no code block (the home
// page) doesn't load the highlighter with it. Re-exported here for existing imports.
export { CopyButton };

/**
 * Wrap mode keeps each run of non-space characters whole, so a line wraps only at a space, not
 * inside a class like dark:divide-gray-9. Runs over 60 characters and addresses (`://`) may still
 * break.
 */
function Runs({ text, mark }: { text: string; mark?: Set<string> }) {
  return (
    <>
      {text.split(mark ? /([\s"()]+)/ : /(\s+)/).map((part, i) =>
        mark?.has(part) ? (
          <mark key={i} className="rounded-[4px] bg-gold/25 px-0.5 font-semibold whitespace-nowrap text-inherit dark:bg-gold/20">
            {part}
          </mark>
        ) :
        part.includes('://') ? (
          // an address breaks after a "/" where it has to, not in the middle of a name
          <Fragment key={i}>
            {part.split(/(?<=\/)/).map((piece, j) => (
              <Fragment key={j}>
                {j > 0 && <wbr />}
                {piece}
              </Fragment>
            ))}
          </Fragment>
        ) : part === '' || /^\s/.test(part) || part.length > 60 ? (
          part
        ) : (
          <span key={i} className="whitespace-nowrap">
            {part}
          </span>
        ),
      )}
    </>
  );
}

/**
 * Highlighted code, one row per line. With wrap, a wrapped line continues 2 characters in from its
 * own indentation, as in VS Code. `mark`: class names to mark (with wrap).
 */
export function CodeLines({ code, lang, highlightLines, wrap = false, mark }: { code: string; lang: string; highlightLines?: Set<number>; wrap?: boolean; mark?: string[] }) {
  const lines = highlight(code, lang);
  const marked = highlightLines ?? new Set<number>();
  const source = code.split('\n');
  const names = mark?.length ? new Set(mark) : undefined;
  return (
    <pre className={clsx('m-0 py-4 font-mono text-[13px] leading-6 text-snippet-ink', wrap ? 'whitespace-pre-wrap' : 'overflow-x-auto')}>
      <code className={clsx('grid', !wrap && 'min-w-max')}>
        {lines.map((tokens, n) => {
          // the hanging indent: the line's own indent plus 2, in characters
          const hang = (source[n]?.match(/^ */)?.[0].length ?? 0) + 2;
          return (
          <span
            key={n}
            style={wrap ? { paddingLeft: 'calc(1.25rem + ' + hang + 'ch)', textIndent: '-' + hang + 'ch' } : undefined}
            className={clsx(
              'px-5 border-l-2',
              wrap && '[overflow-wrap:anywhere]',
              marked.has(n + 1) ? 'bg-gold/10 border-gold' : 'border-transparent',
              lang === 'diff' && tokens[0]?.type === 'add' && 'bg-green-6/10',
              lang === 'diff' && tokens[0]?.type === 'del' && 'bg-red-6/10',
            )}
          >
            {/* an empty line still needs one line of height: a space, not a newline (which would make two) */}
            {tokens.length === 0
              ? ' '
              : tokens.map((t, k) => {
                  const text = wrap ? <Runs text={t.text} mark={t.type === 'string' ? names : undefined} /> : t.text;
                  return t.type === 'plain' ? <span key={k}>{text}</span> : <span key={k} className={TOKEN[t.type]}>{text}</span>;
                })}
          </span>
          );
        })}
      </code>
    </pre>
  );
}

export function CodeBlock({ block }: { block: CodeBlockData }) {
  const isShell = ['sh', 'bash', 'shell'].includes(block.lang);
  const label = block.title ?? LANG_LABEL[block.lang] ?? block.lang.toUpperCase();
  return (
    <div className="group/code my-6 overflow-hidden rounded-xl border border-line bg-snippet shadow-sm dark:shadow-none">
      <div className="flex h-10 items-center gap-2 border-b border-line bg-snippet-bar pr-2 pl-4 dark:border-white/5">
        {isShell ? <TerminalIcon className="text-sm text-snippet-muted" /> : <FileIcon className="text-sm text-snippet-muted" />}
        <span className="truncate font-mono text-xs text-snippet-muted">{label}</span>
        <CopyButton text={block.code} tone="page" className="ml-auto" />
      </div>
      <CodeLines code={block.code} lang={block.lang} highlightLines={block.highlight} />
    </div>
  );
}

export function CodeTabs({ items }: { items: CodeBlockData[] }) {
  const [active, setActive] = useState(0);
  const block = items[active];
  return (
    <div className="my-6 overflow-hidden rounded-xl border border-line bg-snippet shadow-sm dark:shadow-none">
      <div className="flex h-11 items-center gap-1 border-b border-line bg-snippet-bar pr-2 dark:border-white/5">
        {/* the tabs scroll sideways in their own row, the copy button beside it. Logos show only
            when the row has room (a container query). The row is the tablist: a tablist may hold
            only tabs. */}
        <div ref={scrollStrip} role="tablist" className="@container flex h-full min-w-0 flex-1 items-center overflow-x-auto pl-1 [scrollbar-width:none] sm:pl-2">
          {items.map((it, n) => (
            <button
              key={it.tab}
              type="button"
              role="tab"
              aria-selected={n === active}
              onClick={() => setActive(n)}
              className={clsx(
                'relative flex h-full shrink-0 items-center gap-1 px-1.5 text-[13px] font-medium whitespace-nowrap transition-colors sm:gap-1.5 sm:px-3',
                n === active
                  ? 'text-snippet-ink after:absolute after:inset-x-1.5 after:bottom-0 after:h-0.5 after:rounded-full after:bg-gold sm:after:inset-x-3'
                  : 'text-snippet-muted hover:text-snippet-ink active:text-snippet-ink',
              )}
            >
              {/* npm, pnpm, yarn, bun, Expo, React Native CLI: their logos */}
              {brandForTab(it.tab) && <BrandIcon brand={brandForTab(it.tab)!} className="hidden text-[14px] @min-[14.5rem]:block" />}
              {it.tab}
            </button>
          ))}
        </div>
        {block.title && <span className="mr-1 hidden max-w-[40%] shrink truncate font-mono text-xs text-snippet-muted sm:block">{block.title}</span>}
        <CopyButton text={block.code} tone="page" className="shrink-0" />
      </div>
      <CodeLines code={block.code} lang={block.lang} highlightLines={block.highlight} />
    </div>
  );
}
