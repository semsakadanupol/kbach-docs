/** @type {import('@kbach/react-native').KbachConfig} */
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
    // On a phone a font file is one weight, so each has a name of its own: font-sans-semibold, not
    // font-semibold. App.tsx loads them.
    fontFamily: {
      display: 'Anton_400Regular',
      sans: 'SpaceGrotesk_400Regular',
      'sans-semibold': 'SpaceGrotesk_600SemiBold',
      mono: 'JetBrainsMono_400Regular',
      'mono-semibold': 'JetBrainsMono_600SemiBold',
    },
  },
  compose: {
    label: 'font-mono text-[11px] leading-4 tracking-[2px] text-dim uppercase',
    title: 'font-display text-6xl leading-[90px] text-ink uppercase',
    small: 'font-sans text-sm leading-5 text-dim',
  },
};
