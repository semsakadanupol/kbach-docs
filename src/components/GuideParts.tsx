import type { ReactNode } from 'react';

// What the playground's two guides are written with (PlaygroundGuide.tsx, StyleGuide.tsx).

/** A name or a bit of code in a sentence. */
export function C({ children }: { children: string }) {
  return <code className="rounded bg-raised px-1 py-px font-mono text-[12px] break-words text-ink">{children}</code>;
}

export function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li data-step={n} className="space-y-3">
      <h3 className="flex items-center gap-2.5 text-[15px] font-semibold text-ink">
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-[12px] text-accent-ink" aria-hidden="true">
          {n}
        </span>
        {title}
      </h3>
      {children}
    </li>
  );
}

export function Do({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="min-h-9 rounded-lg border border-line bg-page px-3 text-[13px] font-medium text-ink transition-colors hover:bg-raised active:bg-raised pointer-coarse:min-h-11">
      {children}
    </button>
  );
}

export function More({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section data-more={id} className="space-y-3 border-t border-line pt-5">
      <h3 className="text-[15px] font-semibold text-ink">{title}</h3>
      {children}
    </section>
  );
}
