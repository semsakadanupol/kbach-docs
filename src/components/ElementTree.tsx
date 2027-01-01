'use client';

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { clsx } from 'kbach-react';
import { ChevronRightIcon } from './icons';

/** An element of the page, as the canvas lists it (canvas-runtime.js, pageTree). */
export interface PageNode {
  /** its number in the canvas */
  id: number;
  tag: string;
  /** its id attribute */
  name: string;
  classes: string;
  /** its text, when it has no elements inside */
  text: string;
  kids: PageNode[];
}

interface Row {
  node: PageNode;
  depth: number;
  open: boolean;
  parent: PageNode | null;
  /** an open element's closing tag, under what's in it */
  end?: true;
}

/** HTML's elements with no closing tag. */
const VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;

/** The ids from the root down to an element, itself left out; null: it isn't in there. */
function pathTo(node: PageNode, id: number): number[] | null {
  if (node.id === id) return [];
  for (const k of node.kids) {
    const rest = pathTo(k, id);
    if (rest) return [node.id, ...rest];
  }
  return null;
}

/**
 * The page's elements as a tree, as a browser's dev tools show them: a row picks its element, the
 * arrow in front of it opens it, and pointing at a row shows the element in the page. What's picked
 * in the page is opened up to and scrolled into view. Arrow keys move through it.
 */
export function ElementTree({ root, picked, touch, onPick, onPoint }: { root: PageNode; picked: number | null; touch: boolean; onPick: (id: number) => void; onPoint: (id: number | null) => void }) {
  // what the reader opened or closed; the rest starts open two levels down (a box with
  // only one thing in it isn't counted: an app starts with a few of those)
  const [turned, setTurned] = useState<ReadonlyMap<number, boolean>>(() => new Map());
  const [shownFor, setShownFor] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);

  // a new pick: everything around it opens (asked again while the tree doesn't have it yet)
  if (picked !== shownFor) {
    const around = picked === null ? [] : pathTo(root, picked);
    if (around) {
      setShownFor(picked);
      if (around.length) setTurned(new Map([...turned, ...around.map((id) => [id, true] as const)]));
    }
  }

  // the elements, and the lines drawn: theirs and the closing tags
  const rows: Row[] = [];
  const lines: Row[] = [];
  const add = (node: PageNode, depth: number, level: number, parent: PageNode | null) => {
    const open = node.kids.length > 0 && (turned.get(node.id) ?? level < 2);
    const row = { node, depth, open, parent };
    rows.push(row);
    lines.push(row);
    if (open) for (const k of node.kids) add(k, depth + 1, node.kids.length > 1 ? level + 1 : level, node);
    if (open) lines.push({ node, depth, open, parent, end: true });
  };
  add(root, 0, 0, null);

  useLayoutEffect(() => {
    const el = box.current;
    const row = el?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!el || !row) return;
    // (this box alone: scrollIntoView would move the panes around it too)
    if (row.offsetTop < el.scrollTop || row.offsetTop + row.offsetHeight > el.scrollTop + el.clientHeight) el.scrollTop = row.offsetTop - el.clientHeight / 2;
    // (sideways: its name in view, far in or scrolled past)
    const name = row.querySelector<HTMLElement>('[data-element]')?.offsetLeft ?? 0;
    if (name < el.scrollLeft || name > el.scrollLeft + el.clientWidth * 0.7) el.scrollLeft = Math.max(0, name - 60);
  }, [shownFor]);

  const turn = (node: PageNode, open: boolean) => setTurned(new Map(turned).set(node.id, open));
  // (the page's <body> holds the rest: it opens and closes, and isn't picked)
  const pick = (r: Row) => (r.node === root ? turn(r.node, !r.open) : onPick(r.node.id));
  const onKeyDown = (e: KeyboardEvent) => {
    const at = rows.findIndex((r) => r.node.id === picked);
    const row = rows[at];
    const go = (r: Row | undefined) => r && r.node !== root && onPick(r.node.id);
    if (e.key === 'ArrowDown') go(rows[Math.max(at, 0) + 1]);
    else if (e.key === 'ArrowUp') go(rows[at - 1]);
    else if (e.key === 'ArrowRight' && row?.node.kids.length) {
      if (row.open) go(rows[at + 1]);
      else turn(row.node, true);
    } else if (e.key === 'ArrowLeft' && row) {
      if (row.open) turn(row.node, false);
      else go(rows.find((r) => r.node === row.parent));
    } else return;
    e.preventDefault();
  };
  const step = touch ? 10 : 12;
  const closing = (tag: string) => (
    <>
      <span className="text-faint">{'</'}</span>
      <span className="font-semibold text-accent">{tag}</span>
      <span className="text-faint">{'>'}</span>
    </>
  );
  const attribute = (name: string, value: string) => (
    <>
      <span className="text-faint">{' ' + name + '="'}</span>
      <span className={name === 'id' ? 'text-ink' : 'text-muted'}>{value}</span>
      <span className="text-faint">{'"'}</span>
    </>
  );

  return (
    <div
      ref={box}
      role="tree"
      aria-label="Elements"
      tabIndex={0}
      aria-activedescendant={picked === null ? undefined : 'element-' + picked}
      onKeyDown={onKeyDown}
      onPointerLeave={() => onPoint(null)}
      className="relative min-h-0 flex-1 overflow-auto overscroll-contain py-1 [scrollbar-width:thin] font-mono text-[12px] outline-none focus-visible:ring-1 focus-visible:ring-gold focus-visible:ring-inset"
    >
      {/* (as wide as its longest row: a long one is scrolled to, not cut) */}
      <div className="w-max min-w-full">
      {lines.map((r) => {
        const { node, depth, open } = r;
        const on = node.id === picked;
        if (r.end)
          return (
            // (a second way to the same element: not one more in the tree)
            <div
              key={'end-' + node.id}
              aria-hidden="true"
              onClick={() => node !== root && onPick(node.id)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && onPoint(node === root ? null : node.id)}
              style={{ paddingLeft: Math.min(depth, 14) * step }}
              className={clsx('flex h-6 cursor-default items-center pr-3 whitespace-nowrap select-none pointer-coarse:h-11', on ? 'bg-accent/8' : 'hover:bg-raised/70 active:bg-raised/70')}
            >
              <span className="w-5 shrink-0 pointer-coarse:w-11" />
              <span data-element-end>{closing(node.tag)}</span>
            </div>
          );
        // (a component with nothing in it is written <View />)
        const empty = !node.kids.length && !node.text;
        const alone = empty && /^[A-Z]/.test(node.tag);
        return (
          <div
            key={node.id}
            id={'element-' + node.id}
            role="treeitem"
            aria-level={depth + 1}
            aria-selected={on}
            aria-expanded={node.kids.length ? open : undefined}
            onClick={() => pick(r)}
            onPointerEnter={(e) => e.pointerType === 'mouse' && onPoint(node === root ? null : node.id)}
            style={{ paddingLeft: Math.min(depth, 14) * step }}
            className={clsx('flex h-6 cursor-default items-center pr-3 whitespace-nowrap select-none pointer-coarse:h-11', on ? 'bg-accent/15' : 'hover:bg-raised/70 active:bg-raised/70')}
          >
            {node.kids.length ? (
              <button
                type="button"
                tabIndex={-1}
                aria-label={(open ? 'Close ' : 'Open ') + node.tag}
                onClick={(e) => {
                  e.stopPropagation();
                  turn(node, !open);
                }}
                className="grid h-full w-5 shrink-0 place-items-center text-[11px] text-faint hover:text-ink active:text-ink pointer-coarse:w-11 pointer-coarse:text-sm"
              >
                <ChevronRightIcon className={clsx('transition-transform', open && 'rotate-90')} />
              </button>
            ) : (
              <span className="w-5 shrink-0 pointer-coarse:w-11" />
            )}
            <span data-element>
              <span className="text-faint">{'<'}</span>
              <span className="font-semibold text-accent">{node.tag}</span>
              {node.name && attribute('id', node.name)}
              {node.classes && attribute('class', node.classes)}
              <span className="text-faint">{alone ? ' />' : '>'}</span>
              {node.text && <span className="text-ink">{node.text}</span>}
              {node.kids.length > 0 && !open && <span className="text-faint">…</span>}
              {!open && !alone && !VOID.test(node.tag) && closing(node.tag)}
            </span>
          </div>
        );
      })}
      </div>
    </div>
  );
}
