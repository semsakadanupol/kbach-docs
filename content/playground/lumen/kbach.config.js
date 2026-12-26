/** @type {import('@kbach/react').KbachConfig} */
module.exports = {
  darkMode: 'class',
  extend: {
    colors: {
      // paper and ink swap places in dark mode; volt stays the same
      paper: { light: '#f3f1ea', dark: '#0c0c0b' },
      ink: { light: '#0c0c0b', dark: '#f3f1ea' },
      dim: { light: 'stone-7', dark: 'stone-5' },
      rule: { light: 'stone-3', dark: 'stone-10' },
      card: { light: '#ffffff', dark: '#161614' },
      volt: '#c8f53c',
    },
    fontFamily: {
      display: 'Anton, Impact, sans-serif',
      sans: '"Space Grotesk", system-ui, sans-serif',
      mono: '"JetBrains Mono", ui-monospace, monospace',
    },
    keyframes: {
      ticker: { to: { transform: 'translateX(-50%)' } },
      tick: { from: { transform: 'translateY(-30%)', opacity: 0 } },
    },
    animation: {
      ticker: 'ticker 24s linear infinite',
      tick: 'tick 400ms cubic-bezier(0.2, 0.9, 0.3, 1.3)',
      'spin-slow': 'spin 18s linear infinite',
    },
  },
  // pointer-coarse: is a finger: there a button is at least 44px tall, and tap grows a small
  // link's hit area past its edges without moving anything (an ::after)
  compose: {
    tap: 'relative after:absolute after:-inset-3',
    label: 'font-mono text-[11px] tracking-[0.18em] uppercase',
    'btn-volt': [
      'inline-flex items-center gap-2 rounded-full bg-volt px-6 py-3 font-semibold text-black',
      'transition hover:(-rotate-2 scale-105) active:scale-95',
    ],
  },
};
