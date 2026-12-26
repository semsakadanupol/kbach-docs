import { Icon } from '@kbach/icons/react';
import { KEYS } from '../lib/amount';

/** A phone's number pad: twelve keys in rows of three. */
export function Keypad({ onKey }: { onKey: (key: string) => void }) {
  return (
    <div className="grid grid-cols-3">
      {KEYS.map((k) => (
        <button
          key={k}
          onClick={() => onKey(k)}
          aria-label={k === '⌫' ? 'Delete' : k}
          className="grid h-14 place-items-center rounded-2xl text-2xl font-bold transition hover:bg-hush/60 active:(scale-90 bg-hush)"
        >
          {k === '⌫' ? <Icon name="backspace" className="size-7" /> : k}
        </button>
      ))}
    </div>
  );
}
