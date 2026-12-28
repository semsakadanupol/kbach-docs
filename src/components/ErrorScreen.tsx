import { useState } from 'react';
import { clsx } from '@kbach/react';
import { codeFrame, errorHelp, errorText, errorTitle, type ErrorFrame, type PageError } from '../playground/errors';
import { AlertIcon, ArrowLeftIcon, ChevronRightIcon, CloseIcon, CopyIcon } from './icons';

// The screen over the result when the code has an error, as a React project's dev server shows it:
// what went wrong, the code it's on, and how it got there. A click on a file opens it at the line.
// It goes when the code runs, or when it's closed (then ErrorPill, below, brings it back).

const small = clsx('grid size-9 shrink-0 place-items-center rounded-lg text-base text-muted transition-colors hover:bg-raised hover:text-ink active:bg-raised active:text-ink disabled:opacity-40 pointer-coarse:size-11');

export function ErrorScreen({
  errors,
  native,
  sourceOf,
  onOpen,
  onCopied,
  onClose,
}: {
  errors: PageError[];
  native: boolean;
  /** a file's text now; null when there's no such file (any more) */
  sourceOf: (file: string) => string | null;
  /** to the code, at the line */
  onOpen: (file: string, line: number | null) => void;
  onCopied: (ok: boolean) => void;
  onClose: () => void;
}) {
  const [picked, setPicked] = useState(0);
  const at = Math.min(picked, errors.length - 1);
  const error = errors[at];
  const source = error.file ? sourceOf(error.file) : null;
  const frame = source !== null && error.line ? codeFrame(source, error.line, error.column, error.message) : null;
  const help = errorHelp(error, native);
  const own = error.stack.filter((f) => f.file);
  const copy = () =>
    void navigator.clipboard?.writeText(errorText(error, source)).then(
      () => onCopied(true),
      () => onCopied(false),
    );

  return (
    <section
      aria-label="Error"
      className="@container absolute inset-0 z-20 flex flex-col overflow-hidden border-t-4 border-red-6 bg-page motion-safe:animate-[kbd-fade_150ms_ease-out]"
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        e.stopPropagation();
        onClose();
      }}
    >
      <div className="flex shrink-0 items-center gap-1 px-2 py-2 pl-4 @min-[36rem]:pr-4 @min-[36rem]:pl-6">
        <p className="mr-auto flex min-w-0 items-center gap-2 text-sm font-semibold text-red-7 dark:text-red-4">
          <AlertIcon className="shrink-0 text-base" />
          <span className="truncate">{error.stage === 'compile' ? 'The code doesn’t compile' : 'The code stopped with an error'}</span>
        </p>
        {errors.length > 1 && (
          <div role="group" aria-label="Errors" className="flex shrink-0 items-center">
            <button type="button" onClick={() => setPicked(at - 1)} disabled={at === 0} aria-label="The error before" className={small}>
              <ArrowLeftIcon />
            </button>
            <span className="text-[13px] whitespace-nowrap text-muted tabular-nums">
              {at + 1} of {errors.length}
            </span>
            <button type="button" onClick={() => setPicked(at + 1)} disabled={at === errors.length - 1} aria-label="The next error" className={small}>
              <ArrowLeftIcon className="rotate-180" />
            </button>
          </div>
        )}
        <button type="button" onClick={copy} aria-label="Copy the error" title="Copy the error" className={small}>
          <CopyIcon />
        </button>
        <button type="button" onClick={onClose} aria-label="Close the error" title="Close, and see the page" className={small}>
          <CloseIcon />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-8 @min-[36rem]:px-6">
        <div className="max-w-3xl">
          <h2 role="alert" className="font-mono text-[15px] leading-6 font-semibold break-words whitespace-pre-wrap text-ink @min-[36rem]:text-lg @min-[36rem]:leading-7">
            {errorTitle(error)}
          </h2>
          {help && <p className="mt-2 text-sm leading-6 text-pretty text-muted">{help}</p>}

          {error.file && (
            <div className="mt-5 overflow-hidden rounded-xl bg-code">
              <button
                type="button"
                onClick={() => onOpen(error.file!, error.line)}
                title="Open it in the code"
                className="flex min-h-11 w-full items-center gap-2 border-b border-white/10 px-4 text-left font-mono text-[13px] text-[#cfd6d8] transition-colors hover:bg-white/5 active:bg-white/5"
              >
                <span className="min-w-0 flex-1 truncate">
                  {error.file}
                  {error.line ? ':' + error.line : ''}
                </span>
                <span className="shrink-0 font-sans font-medium text-gold">Open</span>
              </button>
              {frame && frame.lines.length > 0 && (
                <pre aria-label="The code around it" className="m-0 overflow-x-auto py-3 font-mono text-[13px] leading-6 text-[#9aa8ae]">
                  <code className="block w-max min-w-full">
                    {frame.lines.map((l) => (
                      <span key={l.n} data-at={l.at ? '' : undefined} className={clsx('block pr-4', l.at && 'bg-red-6/20 text-[#f3ede0]')}>
                        <span aria-hidden="true" className={clsx('inline-block w-14 pr-4 text-right select-none', l.at ? 'text-[#ee9f9f]' : 'text-[#5f7077]')}>
                          {l.at ? '› ' : ''}
                          {l.n}
                        </span>
                        {l.at && frame.caret ? (
                          <>
                            {l.text.slice(0, frame.caret.from)}
                            <mark className="rounded-xs bg-transparent text-inherit underline decoration-[#ee6f6f] decoration-wavy decoration-from-font underline-offset-4">
                              {l.text.slice(frame.caret.from, frame.caret.from + frame.caret.length) || ' '}
                            </mark>
                            {l.text.slice(frame.caret.from + frame.caret.length)}
                          </>
                        ) : (
                          l.text || ' '
                        )}
                      </span>
                    ))}
                  </code>
                </pre>
              )}
            </div>
          )}

          <Frames title="In these components" frames={error.components} component onOpen={onOpen} />
          <Frames title="How it got there" frames={own} all={error.stack} onOpen={onOpen} />
          <p className="mt-6 text-[13px] leading-5 text-muted">This closes by itself once the code runs without the error.</p>
        </div>
      </div>
    </section>
  );
}

/** The project's own steps, each a way to its line; the libraries' only when asked for. */
function Frames({ title, frames, all = frames, component = false, onOpen }: { title: string; frames: ErrorFrame[]; all?: ErrorFrame[]; component?: boolean; onOpen: (file: string, line: number | null) => void }) {
  const [every, setEvery] = useState(false);
  const hidden = all.length - frames.length;
  if (!all.length) return null;
  return (
    <div className="mt-6">
      <h3 className="text-[13px] font-semibold text-ink">{title}</h3>
      <ul className="mt-1">
        {(every ? all : frames).map((f, i) => {
          const name = <span className={clsx('min-w-0 truncate', f.file ? 'text-ink' : 'text-muted')}>{component ? '<' + f.name + '>' : f.name || '(unnamed function)'}</span>;
          return (
            <li key={i} className="font-mono text-[13px]">
              {f.file ? (
                <button type="button" onClick={() => onOpen(f.file!, f.line)} title="Open it in the code" className="-mx-2 flex min-h-8 w-[calc(100%+1rem)] items-center gap-3 rounded-lg px-2 text-left transition-colors hover:bg-raised active:bg-raised pointer-coarse:min-h-11">
                  {name}
                  <span className="ml-auto shrink-0 text-muted">
                    {f.file.split('/').pop()}
                    {f.line ? ':' + f.line : ''}
                  </span>
                </button>
              ) : (
                <span className="flex min-h-8 items-center gap-3">
                  {name}
                  <span className="ml-auto shrink-0 text-muted">{f.lib ?? 'the browser'}</span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {hidden > 0 && (
        <button type="button" aria-expanded={every} onClick={() => setEvery(!every)} className="-ml-1 inline-flex min-h-8 items-center gap-1 rounded-lg px-1 text-[13px] text-muted hover:text-ink active:text-ink pointer-coarse:min-h-11">
          <ChevronRightIcon className={clsx('transition-transform', every && 'rotate-90')} />
          {every ? 'Only my code' : hidden + (hidden === 1 ? ' step' : ' steps') + ' in libraries'}
        </button>
      )}
    </div>
  );
}

/** The error screen, closed: a way back to it. */
export function ErrorPill({ count, onOpen }: { count: number; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="absolute top-3 right-3 z-20 flex min-h-9 items-center gap-2 rounded-full bg-red-7 px-3.5 text-[13px] font-semibold text-white shadow-lg transition-colors hover:bg-red-8 active:bg-red-8 motion-safe:animate-[kbd-fade-up_200ms_cubic-bezier(0.22,1,0.36,1)] pointer-coarse:min-h-11"
    >
      <AlertIcon />
      {count === 1 ? 'Show the error' : 'Show ' + count + ' errors'}
    </button>
  );
}
