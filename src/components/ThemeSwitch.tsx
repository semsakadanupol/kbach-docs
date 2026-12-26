import { clsx, useTheme, type ThemeMode } from '@kbach/react';
import { iconButton } from './site/iconButton';
import { MonitorIcon, MoonIcon, SunIcon } from './icons';

const OPTIONS: { mode: ThemeMode; label: string; icon: typeof SunIcon }[] = [
  { mode: 'light', label: 'Light', icon: SunIcon },
  { mode: 'system', label: 'System', icon: MonitorIcon },
  { mode: 'dark', label: 'Dark', icon: MoonIcon },
];

/**
 * Light / system / dark, through useTheme() from @kbach/react. `compact` is 32px tall, to fit the
 * playground's header row.
 */
export function ThemeSwitch({ compact = false }: { compact?: boolean }) {
  const { mode, setMode } = useTheme();
  return (
    <div role="radiogroup" aria-label="Color theme" className="flex items-center gap-0.5 rounded-full border border-line bg-panel p-0.5">
      {OPTIONS.map(({ mode: m, label, icon: Icon }) => (
        <button
          key={m}
          type="button"
          role="radio"
          aria-checked={mode === m}
          aria-label={label}
          title={label}
          onClick={() => setMode(m)}
          className={clsx(
            'grid place-items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-gold',
            compact ? 'size-[26px] text-[14px]' : 'size-7 text-[15px] pointer-coarse:size-9',
            mode === m ? 'bg-card text-accent shadow-xs ring-1 ring-line' : 'text-faint hover:text-ink active:text-ink',
          )}
        >
          <Icon />
        </button>
      ))}
    </div>
  );
}

/** The header's: one button that goes round the three, showing the one that's on. */
export function ThemeButton() {
  const { mode, setMode } = useTheme();
  const at = OPTIONS.findIndex((o) => o.mode === mode);
  const next = OPTIONS[(at + 1) % OPTIONS.length];
  const { label, icon: Icon } = OPTIONS[at];
  const name = 'Theme: ' + label + '. Switch to ' + next.label;
  return (
    <button type="button" onClick={() => setMode(next.mode)} aria-label={name} title={name} className={iconButton}>
      <Icon />
    </button>
  );
}
