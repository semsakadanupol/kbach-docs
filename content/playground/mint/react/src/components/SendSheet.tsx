import { useEffect, useState } from 'react';
import { clsx } from '@kbach/react';
import { Icon } from '@kbach/icons/react';
import { typed } from '../lib/amount';
import { CONTACTS } from '../lib/data';
import { money } from '../lib/money';
import { Keypad } from './Keypad';

/**
 * Send money: pick a person, type the amount (the keypad, or a keyboard), send. Then a check mark,
 * and the sheet closes itself. It rises from a phone's bottom edge, and is a dialog in the middle of
 * a wide screen. It's always in the page, moved out of sight (inert), so it can slide away too.
 */
export function SendSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [to, setTo] = useState(0);
  const [amount, setAmount] = useState('');
  const [sent, setSent] = useState(false);
  const value = Number(amount) || 0;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (/^[\d.]$/.test(e.key)) setAmount((a) => typed(a, e.key));
      else if (e.key === 'Backspace') setAmount((a) => typed(a, '⌫'));
    };
    addEventListener('keydown', onKey);
    const page = document.documentElement;
    page.style.overflow = 'hidden';
    return () => {
      removeEventListener('keydown', onKey);
      page.style.overflow = '';
    };
  }, [open, onClose]);

  const send = () => {
    setSent(true);
    setTimeout(onClose, 1400);
    // (once it has slid away)
    setTimeout(() => {
      setSent(false);
      setAmount('');
    }, 1800);
  };

  return (
    <div
      inert={!open}
      className={clsx(
        'fixed inset-0 z-20 flex items-end justify-center transition-[visibility] duration-300 sm:items-center',
        !open && 'invisible',
      )}
    >
      <div
        onClick={onClose}
        className={clsx(
          'absolute inset-0 bg-black/50 backdrop-blur-sm transition duration-300',
          !open && 'opacity-0',
        )}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Send money"
        className={clsx(
          'relative max-h-dvh w-full overflow-y-auto rounded-t-[32px] bg-panel px-safe-or-5 pt-3 pb-safe-or-5 shadow-2xl transition duration-300 ease-out sm:max-w-md sm:rounded-[32px] sm:pt-6',
          !open && 'translate-y-full sm:(translate-y-8 opacity-0)',
        )}
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-hush sm:hidden" />
        {sent ? (
          <div className="flex flex-col items-center gap-3 py-24">
            <span className="grid size-20 animate-zoom-in place-items-center rounded-full bg-mint text-white dark:text-black">
              <Icon name="check" animate="draw" variant="solid" className="size-10" />
            </span>
            <p className="text-2xl font-extrabold">{money(value)} sent</p>
            <p className="text-sm font-semibold text-dim">to {CONTACTS[to].name}, just now</p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h2 className="heading">Send money</h2>
              <button
                onClick={onClose}
                aria-label="Close"
                className="grid size-11 place-items-center rounded-full bg-hush text-dim transition hover:text-ink active:scale-95"
              >
                <Icon name="close" className="size-5" />
              </button>
            </div>
            <div className="mt-5 flex gap-4">
              {CONTACTS.map((c, i) => (
                <button
                  key={c.name}
                  onClick={() => setTo(i)}
                  aria-pressed={i === to}
                  className="group flex flex-col items-center gap-1.5 text-xs font-bold text-dim aria-pressed:text-ink"
                >
                  <span
                    className={clsx(
                      'grid size-14 place-items-center rounded-full text-sm font-extrabold text-black/70 ring-mint ring-offset-2 ring-offset-panel transition group-aria-pressed:ring-[3px]',
                      c.tone === 'amber' && 'bg-amber-4',
                      c.tone === 'sky' && 'bg-sky-4',
                      c.tone === 'rose' && 'bg-rose-4',
                      c.tone === 'violet' && 'bg-violet-4',
                    )}
                  >
                    {c.initials}
                  </span>
                  {c.name}
                </button>
              ))}
            </div>
            <p
              className={clsx(
                'mt-6 text-center text-5xl font-extrabold tracking-tight tabular-nums',
                !amount && 'text-dim/40',
              )}
            >
              ${amount || '0'}
            </p>
            <p className="mt-1 text-center text-xs font-semibold text-dim">
              from Everyday •••• 4021
            </p>
            <div className="mt-4">
              <Keypad onKey={(key) => setAmount((a) => typed(a, key))} />
            </div>
            <button
              disabled={value === 0}
              onClick={send}
              className="mt-4 w-full rounded-2xl bg-mint py-4 font-extrabold text-white transition hover:opacity-90 active:scale-[0.98] disabled:(bg-hush text-dim) dark:text-black"
            >
              {value ? `Send ${money(value)} to ${CONTACTS[to].name}` : 'Type an amount'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
