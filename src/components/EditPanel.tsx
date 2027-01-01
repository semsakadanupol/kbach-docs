import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { clsx } from 'kbach-react';
import { cssForClass, isKnownClass, suggestFor } from '../playground/engine';
import type { Trail } from '../playground/sourceMap';
import { ElementTree, type PageNode } from './ElementTree';
import { Splitter } from './PlaygroundParts';
import { ChevronDownIcon, CloseIcon, CodeIcon, ResetIcon } from './icons';

type Sides = { t: number; r: number; b: number; l: number };

/** What the canvas says about the selected element (canvas-runtime.js, info()). */
export interface InspectInfo {
  trail: Trail | null;
  /** its number in the page's tree */
  node: number;
  tag: string;
  id: string;
  classes: string[];
  /** classes switched off here, for now */
  off: string[];
  width: number;
  height: number;
  box: { margin: Sides; border: Sides; padding: Sides };
  styles: Record<string, string>;
  ancestors: { name: string; trail: Trail }[];
  children: number;
  text: string;
  /** a React Native element: its classes are only in the code, so none can be switched off in the page */
  native?: boolean;
}

// values that say nothing about an element: left out of the computed list
const DULL = new Set(['none', 'normal', 'auto', '0px', 'static', 'visible', 'rgba(0, 0, 0, 0)', 'start', 'row', 'stretch', '0px none rgb(0, 0, 0)']);
const COLOR = /(?:rgba?|oklch|hsla?)\([^)]*\)|#[0-9a-f]{3,8}\b/i;

function n(v: number) {
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
}

/** The box model as nested boxes: margin, border, padding, content. */
function BoxModel({ info }: { info: InspectInfo }) {
  const { margin: m, border: b, padding: p } = info.box;
  const contentW = info.width - b.l - b.r - p.l - p.r;
  const contentH = info.height - b.t - b.b - p.t - p.b;
  const ring = (label: string, s: Sides, cls: string, inner: ReactNode) => (
    <div className={clsx('relative rounded-sm border border-dashed px-6 py-4 text-center', cls)}>
      <span className="absolute top-0.5 left-1.5 text-[10px] text-ink/60">{label}</span>
      <span className="absolute top-0.5 left-1/2 -translate-x-1/2">{n(s.t)}</span>
      <span className="absolute top-1/2 right-1.5 -translate-y-1/2">{n(s.r)}</span>
      <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2">{n(s.b)}</span>
      <span className="absolute top-1/2 left-1.5 -translate-y-1/2">{n(s.l)}</span>
      {inner}
    </div>
  );
  return (
    <div className="font-mono text-[11px] text-ink">
      {ring(
        'margin',
        m,
        'border-amber-6/50 bg-amber-6/12',
        ring(
          'border',
          b,
          'border-yellow-6/60 bg-yellow-4/20',
          ring(
            'padding',
            p,
            'border-emerald-6/50 bg-emerald-6/15',
            <div className="mx-auto rounded-sm border border-sky-6/50 bg-sky-6/20 px-2 py-1.5 whitespace-nowrap">
              {n(contentW)} × {n(contentH)}
            </div>,
          ),
        ),
      )}
    </div>
  );
}

function ClassRow({
  cls,
  on,
  editable,
  canToggle,
  onToggle,
  onRemove,
  onFix,
}: {
  cls: string;
  on: boolean;
  editable: boolean;
  canToggle: boolean;
  onToggle: (on: boolean) => void;
  onRemove: () => void;
  onFix: (fix: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const known = isKnownClass(cls);
  const fix = known ? null : suggestFor(cls);
  const css = known ? cssForClass(cls) : '';
  return (
    <li className="group/row">
      <div className="flex items-center gap-2 rounded-md px-1.5 py-1 pointer-coarse:min-h-11 hover:bg-raised/60 active:bg-raised/60">
        {canToggle && <input
          type="checkbox"
          checked={on}
          onChange={(e) => onToggle(e.target.checked)}
          aria-label={(on ? 'Turn off ' : 'Turn on ') + cls + ' (just here, for now)'}
          title="Turn it off and on, here only: the code stays as it is"
          className="size-4 shrink-0 cursor-pointer accent-gold pointer-coarse:size-5"
        />}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          disabled={!css}
          aria-expanded={css ? open : undefined}
          className={clsx(
            'min-w-0 flex-1 truncate text-left font-mono text-[12.5px] disabled:cursor-default',
            !on && 'line-through opacity-50',
            known ? 'text-accent' : 'text-red-7 dark:text-red-4',
          )}
          title={css ? 'Show its CSS' : 'No Kbach class by this name'}
        >
          {cls}
        </button>
        {!known &&
          (fix && editable ? (
            <button
              type="button"
              onClick={() => onFix(fix)}
              className="shrink-0 rounded border border-amber-6/40 bg-amber-6/10 px-1.5 font-mono text-[11px] text-amber-8 hover:bg-amber-6/20 dark:text-amber-4 active:bg-amber-6/20"
              title={'Replace with ' + fix + ' in the code'}
            >
              → {fix}
            </button>
          ) : (
            <span className="shrink-0 rounded bg-red-6/10 px-1.5 text-[11px] text-red-7 dark:text-red-4">unknown</span>
          ))}
        {css && <ChevronDownIcon className={clsx('shrink-0 text-xs text-faint transition-transform', open && 'rotate-180')} />}
        {editable && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={'Remove ' + cls + ' from the code'}
            title="Remove it from the code"
            className="grid size-6 shrink-0 place-items-center rounded text-faint opacity-0 transition hover:bg-raised hover:text-ink group-hover/row:opacity-100 focus-visible:opacity-100 pointer-coarse:size-9 pointer-coarse:opacity-100 active:bg-raised active:text-ink"
          >
            <CloseIcon className="text-[11px]" />
          </button>
        )}
      </div>
      {open && css && <pre className="mx-1.5 mb-1 whitespace-pre-wrap [overflow-wrap:anywhere] rounded-md bg-code px-3 py-2 font-mono text-[11.5px] leading-5 text-[#9fd3c7]">{css}</pre>}
    </li>
  );
}

/** What an element is, in a word anyone knows. */
function plainName(tag: string): string {
  const t = tag.toLowerCase();
  if (/^h[1-6]$/.test(t)) return 'Heading';
  if (t === 'button' || t === 'pressable' || t.startsWith('touchable')) return 'Button';
  if (t === 'a') return 'Link';
  if (t === 'img' || t === 'image' || t === 'picture' || t === 'imagebackground') return 'Picture';
  if (t === 'svg' || t === 'path' || t === 'kb-icon' || t === 'kb-brand') return 'Icon';
  if (t === 'input' || t === 'textarea' || t === 'select' || t === 'textinput') return 'Field';
  if (t === 'li') return 'List item';
  if (t === 'ul' || t === 'ol' || t === 'flatlist') return 'List';
  if (/^(p|span|strong|em|b|i|small|label|code|text|blockquote|figcaption|dt|dd|time)$/.test(t)) return 'Text';
  if (/^(header|nav|main|section|footer|aside|article|form)$/.test(t)) return 'Section';
  return 'Box';
}

type InspectTab = 'elements' | 'styles' | 'console';
const TABS: { id: InspectTab; label: string }[] = [
  { id: 'elements', label: 'Elements' },
  { id: 'styles', label: 'Styles' },
  { id: 'console', label: 'Console' },
];

/**
 * The Inspect panel, laid out like a browser's dev tools: the page's elements as a tree, and the
 * picked one: its classes one by one with their CSS (switched off and on, added, removed: in the code
 * too), its size and spacing, and what the browser made of them. On a phone or a tablet (`tabs`)
 * they're tabs, with the console as the last; elsewhere the tree is above the rest.
 */
export function EditPanel({
  info,
  tree,
  tabs,
  console,
  errors,
  onPickNode,
  onPointNode,
  inSource,
  onDone,
  onUndo,
  onSelect,
  onHover,
  onToggleClass,
  onAddClass,
  onRemoveClass,
  onReplaceClass,
  onGoToCode,
  sourceFile,
  readOnlyReason,
}: {
  /** the picked element (null: none yet) */
  info: InspectInfo | null;
  /** the page's elements, and which run of the page they're from (null: not here yet) */
  tree: { gen: number; root: PageNode } | null;
  /** one part at a time: a small or a touch screen */
  tabs: boolean;
  /** the console, for its tab */
  console: ReactNode;
  /** errors in the console */
  errors: number;
  onPickNode: (id: number) => void;
  /** pointing at an element in the tree */
  onPointNode: (id: number | null) => void;
  /** whether the element's classes can be changed in the code */
  inSource: boolean;
  /** the file its classes are in */
  sourceFile: string;
  /** why they can't be changed, when they can't */
  readOnlyReason: string;
  onDone: () => void;
  /** takes back the last change made here (null: there's none, or the code was changed since) */
  onUndo: (() => void) | null;
  onSelect: (trail: Trail) => void;
  onHover: (trail: Trail | null) => void;
  onToggleClass: (cls: string, on: boolean) => void;
  onAddClass: (cls: string) => void;
  onRemoveClass: (cls: string) => void;
  onReplaceClass: (from: string, to: string) => void;
  onGoToCode: () => void;
}) {
  const [adding, setAdding] = useState('');
  const [tab, setTab] = useState<InspectTab>('elements');
  // the tree's part of the panel, in % of its height
  const [treeShare, setTreeShare] = useState(38);
  const aside = useRef<HTMLElement>(null);
  const shareFrom = useRef(treeShare);
  const moveTree = (px: number) => setTreeShare(Math.min(75, Math.max(15, shareFrom.current + (px / (aside.current?.clientHeight || 1)) * 100)));
  // picked in the page: its styles come up; picked in the tree: the tree stays
  const fromTree = useRef(false);
  const [last, setLast] = useState<number | null>(null);
  if ((info?.node ?? null) !== last) {
    setLast(info?.node ?? null);
    // eslint-disable-next-line react-hooks/refs -- set by the tap that led to this pick
    if (info && !fromTree.current) setTab('styles');
    // eslint-disable-next-line react-hooks/refs
    fromTree.current = false;
  }
  const classes = info ? [...info.classes, ...info.off.filter((c) => !info.classes.includes(c))] : [];
  const parent = info && info.ancestors.length > 1 ? info.ancestors[info.ancestors.length - 1] : null;
  const styles = info ? Object.entries(info.styles).filter(([k, v]) => k === 'display' || k === 'position' || !DULL.has(v)) : [];
  const newClass = adding.trim();
  const wrong = newClass.split(/\s+/).find((c) => c && !isKnownClass(c));
  const add = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || !newClass) return;
    for (const c of newClass.split(/\s+/)) onAddClass(c);
    setAdding('');
  };
  const small = clsx('flex min-h-8 items-center gap-1.5 rounded-lg px-2 text-[13px] text-muted transition-colors enabled:hover:bg-raised enabled:hover:text-ink enabled:active:bg-raised enabled:active:text-ink disabled:opacity-40 pointer-coarse:min-h-10');
  const heading = clsx('mb-2 text-[13px] font-medium text-ink');

  const showTree = !tabs || tab === 'elements';
  const showStyles = !tabs || tab === 'styles';
  const title = (
    <h2 className="min-w-0 flex-1 truncate text-[15px] font-semibold text-ink">
      {info ? plainName(info.tag) : 'Inspect'}
      {info && <span className="ml-2 text-[13px] font-normal text-faint">{'<' + info.tag + '>'}</span>}
    </h2>
  );

  return (
    <aside ref={aside} aria-label="Inspect" className="flex min-h-0 min-w-0 flex-1 flex-col bg-card text-sm">
      <div className={clsx('flex h-12 shrink-0 items-center gap-1 border-b border-line bg-page pr-2', tabs ? 'pl-1' : 'pl-4')}>
        {tabs ? (
          <div role="tablist" aria-label="Inspect" className="flex h-full min-w-0 flex-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={clsx('relative flex h-full items-center gap-1.5 border-b-2 px-3 text-[13px] font-medium transition-colors @max-[22rem]:px-2', tab === t.id ? 'border-gold text-ink' : 'border-transparent text-muted active:text-ink')}
              >
                {t.label}
                {t.id === 'console' && errors > 0 && <span className="min-w-5 rounded-full bg-red-6 px-1 text-center font-mono text-[11px] leading-5 text-white">{errors}</span>}
              </button>
            ))}
          </div>
        ) : (
          title
        )}
        {onUndo && (
          <button type="button" onClick={onUndo} aria-label="Undo" className={clsx(small, tabs && 'pointer-coarse:min-w-10 justify-center')}>
            <ResetIcon /> {!tabs && 'Undo'}
          </button>
        )}
        <button type="button" onClick={onDone} className={clsx(small, 'font-medium')}>
          Done
        </button>
      </div>

      {showTree && (
        <div style={tabs ? undefined : { height: treeShare + '%' }} className={clsx('flex min-h-0 flex-col', tabs ? 'flex-1' : 'shrink-0')}>
          {tabs && !info && <p className="shrink-0 border-b border-line px-4 py-2 text-[13px] text-muted">Pick something in the result, or here.</p>}
          {tree ? (
            <ElementTree
              key={tree.gen}
              root={tree.root}
              picked={info?.node ?? null}
              touch={tabs}
              onPick={(id) => {
                fromTree.current = id !== info?.node;
                onPickNode(id);
              }}
              onPoint={onPointNode}
            />
          ) : (
            <p className="p-4 text-[13px] text-muted">Reading the page…</p>
          )}
        </div>
      )}
      {!tabs && <Splitter apart vertical={false} label="Resize the elements and the styles" value={treeShare} onStart={() => (shareFrom.current = treeShare)} onMove={moveTree} onEnd={() => {}} onStep={(dir) => setTreeShare((s) => Math.min(75, Math.max(15, s + dir * 4)))} />}

      {tabs && tab === 'console' && <div className="flex min-h-0 flex-1 flex-col bg-code">{console}</div>}

      {!showStyles ? null : !info ? (
        <div className="grid min-h-0 flex-1 content-center justify-items-center gap-2 overflow-y-auto px-8 py-6 text-center">
          <p className="text-base font-medium text-ink">Pick something in the result</p>
          <p className="max-w-64 text-pretty text-muted">{tabs ? 'Or in Elements.' : 'Or in the list above.'} Its classes, size and spacing show up here. Add or remove a class, and your code changes too.</p>
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {tabs && <div className="px-4 pt-3">{title}</div>}
          <div className="flex items-center gap-1 border-b border-line px-2 py-1">
            <button type="button" onClick={onGoToCode} disabled={!inSource} title={inSource ? 'Show it in ' + sourceFile : undefined} className={small}>
              <CodeIcon /> Show in code
            </button>
            {parent && parent.trail.length > 0 && (
              <button type="button" onClick={() => onSelect(parent.trail)} onPointerEnter={() => onHover(parent.trail)} onPointerLeave={() => onHover(null)} title={'Pick ' + parent.name} className={small}>
                Pick what’s around it
              </button>
            )}
          </div>
          {!inSource && <p className="border-b border-line bg-violet-6/8 px-4 py-3 text-[13px] text-pretty text-violet-8 dark:text-violet-3">{readOnlyReason}</p>}

          <div className="space-y-6 px-4 py-4">
            <section>
              <h3 className={heading}>Classes</h3>
              {classes.length === 0 ? (
                <p className="text-muted">No classes yet.</p>
              ) : (
                <ul className="-mx-1.5">
                  {classes.map((cls) => (
                    <ClassRow
                      key={cls}
                      cls={cls}
                      on={!info.off.includes(cls)}
                      editable={inSource}
                      canToggle={!info.native}
                      onToggle={(on) => onToggleClass(cls, on)}
                      onRemove={() => onRemoveClass(cls)}
                      onFix={(fix) => onReplaceClass(cls, fix)}
                    />
                  ))}
                </ul>
              )}
              {inSource && (
                <>
                  <input
                    value={adding}
                    onChange={(e) => setAdding(e.target.value)}
                    onKeyDown={add}
                    placeholder="Add a class, then Enter"
                    aria-label="Add a class to this element in the code"
                    spellCheck={false}
                    autoCapitalize="off"
                    className={clsx(
                      'mt-2 h-9 w-full rounded-lg border bg-transparent px-3 font-mono text-[13px] text-ink outline-none placeholder:font-sans placeholder:text-faint focus:ring-2 pointer-coarse:h-11',
                      wrong ? 'border-amber-6/60 focus:ring-amber-6/20' : 'border-line focus:border-gold focus:ring-gold/20',
                    )}
                  />
                  {wrong && <p className="mt-1.5 text-[12.5px] text-amber-8 dark:text-amber-4">Not a Kbach class{suggestFor(wrong) ? ': did you mean ' + suggestFor(wrong) + '?' : ''}</p>}
                </>
              )}
            </section>

            <section>
              <h3 className={heading}>Where it is</h3>
              <nav aria-label="Element path" className="flex flex-wrap items-center gap-x-1 gap-y-0.5 font-mono text-[12px] text-muted">
                {info.ancestors.map((a, i) => (
                  <span key={i} className="flex min-w-0 items-center gap-1">
                    <button
                      type="button"
                      disabled={a.trail.length === 0}
                      onClick={() => onSelect(a.trail)}
                      onPointerEnter={() => a.trail.length && onHover(a.trail)}
                      onPointerLeave={() => onHover(null)}
                      className="max-w-40 truncate rounded px-0.5 enabled:hover:bg-raised enabled:hover:text-ink enabled:active:bg-raised enabled:active:text-ink"
                    >
                      {a.name}
                    </button>
                    <span aria-hidden="true">›</span>
                  </span>
                ))}
                <span className="font-semibold text-ink">{info.tag}</span>
              </nav>
            </section>

            <section>
              <h3 className={heading}>
                Size and space <span className="font-normal text-faint">{n(info.width) + ' × ' + n(info.height)}</span>
              </h3>
              <BoxModel info={info} />
            </section>

            <section>
              <h3 className={heading}>What the browser uses</h3>
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 font-mono text-[12px]">
                {styles.map(([k, v]) => {
                  const color = COLOR.exec(v)?.[0];
                  return (
                    <div key={k} className="contents">
                      <dt className="text-faint">{k}</dt>
                      <dd className="m-0 min-w-0 truncate text-ink" title={v}>
                        {color && <span aria-hidden="true" style={{ background: color }} className="mr-1.5 inline-block size-2.5 -translate-y-px rounded-sm align-middle ring-1 ring-black/15 dark:ring-white/20" />}
                        {v}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </section>
          </div>
        </div>
      )}
    </aside>
  );
}
