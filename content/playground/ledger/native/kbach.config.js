/** @type {import('@kbach/react-native').KbachConfig} */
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
    // On a phone a font file is one weight, so each has a name of its own: font-sans-semibold, not
    // font-semibold. App.tsx loads them.
    fontFamily: {
      sans: 'Geist_400Regular',
      'sans-medium': 'Geist_500Medium',
      'sans-semibold': 'Geist_600SemiBold',
      mono: 'GeistMono_400Regular',
      'mono-medium': 'GeistMono_500Medium',
    },
  },
  compose: {
    card: 'rounded-2xl border border-line bg-surface',
    'icon-btn': 'size-11 items-center justify-center rounded-xl active:bg-raised',
    // a button in a row of choices (6M / 12M, the status tabs)
    segment: 'h-11 min-w-11 items-center justify-center rounded-lg px-3',
    caption: 'font-sans-medium text-sm leading-5 text-muted',
    small: 'font-sans text-xs leading-4 text-muted',
  },
};
