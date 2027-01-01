import { useCallback, type ComponentProps } from 'react';
import { clsx } from 'kbach-react';
import { leave } from '../lib/leave';
import { CloseIcon } from './icons';
import { PlaygroundGuide } from './PlaygroundGuide';
import { StyleGuide } from './StyleGuide';

/** The guide's two parts: how to use the playground, and writing your own styles in it. */
export type GuidePart = 'use' | 'styles';
const PARTS: { id: GuidePart; label: string; about: string }[] = [
  { id: 'use', label: 'The playground', about: 'How to use the playground' },
  { id: 'styles', label: 'Your own styles', about: 'How to write your own styles' },
];

/** The beginner's guide, beside the code so each step can be done while reading it. */
export function Guide({ part, onPart, onClose, use, styles }: { part: GuidePart; onPart: (part: GuidePart) => void; onClose: () => void; use: ComponentProps<typeof PlaygroundGuide>; styles: ComponentProps<typeof StyleGuide> }) {
  // (the focus comes here from the button that opened it: the keyboard and a screen reader go on in the guide)
  const root = useCallback((el: HTMLElement | null) => {
    el?.focus({ preventScroll: true });
    return leave(el);
  }, []);
  return (
    <aside
      ref={root}
      data-leave="pop"
      tabIndex={-1}
      aria-label={PARTS.find((p) => p.id === part)!.about}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        e.preventDefault();
        onClose();
      }}
      className="flex min-h-0 min-w-0 flex-1 flex-col bg-card text-sm outline-none"
    >
      <div className="flex h-12 shrink-0 items-center gap-1 border-b border-line bg-page pr-2 pl-1">
        <div role="tablist" aria-label="Guide" className="flex h-full min-w-0 flex-1">
          {PARTS.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={part === p.id}
              onClick={() => onPart(p.id)}
              className={clsx('flex h-full items-center border-b-2 px-3 text-[13px] font-medium whitespace-nowrap transition-colors', part === p.id ? 'border-gold text-ink' : 'border-transparent text-muted hover:text-ink active:text-ink')}
            >
              {p.label}
            </button>
          ))}
        </div>
        <button type="button" onClick={onClose} aria-label="Close the guide" className="grid size-8 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-raised hover:text-ink active:bg-raised active:text-ink pointer-coarse:size-11">
          <CloseIcon />
        </button>
      </div>
      {/* (a new one for each part and kind: it starts at the top) */}
      <div key={part + styles.mode} className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-4 py-4 leading-relaxed text-pretty text-muted">
        {part === 'use' ? <PlaygroundGuide {...use} /> : <StyleGuide {...styles} />}
      </div>
    </aside>
  );
}
