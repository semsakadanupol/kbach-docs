/** @type {import('@kbach/react').KbachConfig} */
module.exports = {
  darkMode: 'class',
  extend: {
    colors: {
      // each follows light and dark mode by itself: no dark: classes needed for them
      canvas: { light: '#f6f6f3', dark: '#0d0e10' },
      surface: { light: '#ffffff', dark: '#16181b' },
      raised: { light: 'stone-1', dark: '#1e2024' },
      ink: { light: '#16181b', dark: '#f2f2ef' },
      muted: { light: 'stone-7', dark: 'stone-5' },
      line: { light: '#e8e7e2', dark: '#26292d' },
      brand: { light: 'emerald-7', dark: 'emerald-4' },
      gain: { light: 'emerald-7', dark: 'emerald-4' },
      loss: { light: 'rose-7', dark: 'rose-4' },
    },
    fontFamily: {
      sans: 'Geist, system-ui, sans-serif',
      mono: '"Geist Mono", ui-monospace, monospace',
    },
  },
  // pointer-coarse: is a finger (a phone, a tablet): there a button is at least 44px
  compose: {
    card: 'rounded-2xl border border-line bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.04)]',
    'icon-btn':
      'grid size-9 place-items-center rounded-xl text-muted transition hover:(bg-raised text-ink) pointer-coarse:size-11',
    // a button in a row of choices (6M / 12M, the status tabs)
    segment: 'rounded-lg px-3 py-1.5 text-muted transition pointer-coarse:(min-h-11 min-w-11)',
  },
};
